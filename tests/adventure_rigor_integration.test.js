import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const { renderToStaticMarkup } = require2(resolve(MODULES_DIR, 'react-dom/server'));
const { act } = require2(resolve(MODULES_DIR, 'react-dom/test-utils'));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const ROOT = process.cwd();
const LONG_READING = [
  'The watershed receives snowmelt each spring, recharging the upper reservoir before irrigation begins.',
  'Wetland marshes along the eastern bend filter agricultural runoff and reduce nitrate loads by forty percent.',
  ...Array.from({ length: 30 }, (_, i) => `Background hydrological observation ${i + 1}: seasonal monitoring logs confirm that downstream flow depends on soil permeability, riparian shade, and timed sluice releases.`),
  'CRITICAL LATE PARAGRAPH: In August, the thermal sensor at Weir Four recorded 26 degrees Celsius, proving that unshaded diversion channels overheat juvenile salmon habitats unless riparian buffers remain intact.'
].join('\n\n');

const roots = [];

afterEach(() => {
  while (roots.length) {
    const r = roots.pop();
    try { act(() => r.root.unmount()); } catch (_) {}
    try { r.container.remove(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

function loadAdventureRuntimeWindow() {
  const win = {
    AlloModules: {},
    React,
    URL: { createObjectURL: () => 'blob:test', revokeObjectURL: () => {} },
    localStorage: window.localStorage
  };
  // Load shipped StandardsProvider + CCSS snapshot if available
  const rubricCode = fs.readFileSync(resolve(ROOT, 'adventure_rubric_module.js'), 'utf8');
  const handlersCode = fs.readFileSync(resolve(ROOT, 'adventure_handlers_module.js'), 'utf8');
  const sessionCode = fs.readFileSync(resolve(ROOT, 'adventure_session_handlers_module.js'), 'utf8');
  new Function('window', rubricCode)(win);
  new Function('window', handlersCode)(win);
  new Function('window', sessionCode)(win);
  return win;
}

function makeAdventureHarness({
  win,
  rigorConfig = { rigorMode: 'standards', conventionsPolicy: 'coaching_0', executionMode: 'two_pass', allowRevision: true },
  inputMode = 'choice',
  gradeLevel = '8th Grade',
  isSocialStoryMode = false,
  sourceText = LONG_READING,
  standardsInput = 'CCSS.ELA-LITERACY.W.8.1',
  dokLevel = 3,
  aiQueue = []
} = {}) {
  let state = {
    currentScene: {
      text: 'The council must decide whether to widen the unshaded diversion channel before August.',
      options: [],
      writingTask: {
        archetype: 'evidence_citation',
        archetypeLabel: 'Evidence Citation',
        dokLevel: 3,
        standardCodes: ['W.8.1', 'RI.8.1'],
        prompt: 'Explain whether the council should widen the diversion channel, citing at least one detail from the reading.',
        requiredMoves: [
          { id: 'claim', label: 'State a clear decision' },
          { id: 'evidence', label: 'Cite a specific paragraph or fact from the reading' },
          { id: 'reasoning', label: 'Explain why that evidence supports your decision' }
        ],
        expectedSourceAnchors: ['Weir Four', '26 degrees Celsius', 'riparian buffers'],
        targetConcepts: ['riparian buffers', 'thermal pollution'],
        suggestedLength: '3–5 sentences'
      }
    },
    history: [],
    inventory: [],
    systemResources: [],
    imageCache: [],
    voiceMap: {},
    energy: 100,
    xp: 0,
    xpToNextLevel: 100,
    level: 1,
    gold: 0,
    turnCount: 1,
    stats: { successes: 0, failures: 0, decisions: 0, conceptsFound: [] },
    climax: { isActive: false, masteryScore: 0, attempts: 0 },
    debateMomentum: 50,
    activeXpMultiplier: 1,
    activeRollModifier: 0,
    activeGoldBuffTurns: 0,
    lastKeyItemTurn: 0,
    rigorConfig
  };

  let pending = null;
  let textInput = '';
  const calls = [];
  const savedHistory = [];
  const toasts = [];
  const errors = [];

  const baseDeps = {
    get adventureState() { return state; },
    get pendingAdventureUpdate() { return pending; },
    get adventureTextInput() { return textInput; },
    adventureInputMode: inputMode,
    adventureFreeResponseEnabled: true,
    adventureRigorConfig: rigorConfig,
    adventureChanceMode: false,
    adventureDifficulty: 'Normal',
    adventureLanguageMode: 'English',
    adventureCustomInstructions: '',
    adventureConsistentCharacters: false,
    adventureArtStyle: 'auto',
    adventureProtagonistAge: 'auto',
    history: [],
    inputText: sourceText,
    sourceTopic: 'Watershed Management',
    gradeLevel,
    standardsInput,
    standardsContext: {
      framework: 'CCSS',
      gradeBand: '6-8',
      standards: [{ code: 'W.8.1', text: 'Write arguments to support claims with clear reasons and relevant evidence.' }]
    },
    dokLevel,
    studentInterests: [],
    selectedLanguages: [],
    isTeacherMode: true,
    isIndependentMode: false,
    isAdventureStoryMode: false,
    isSocialStoryMode,
    isDictationMode: false,
    factionResourceMode: 'ai',
    enableFactionResources: false,
    globalPoints: 0,
    alloBotRef: { current: null },
    lastTurnSnapshot: { current: null },
    lastReadTurnRef: { current: null },
    pdfPreviewRef: { current: null },
    exportPreviewRef: { current: null },
    t: (k) => k,
    stopPlayback: () => {},
    cleanJson: (s) => s,
    resilientJsonParse: async (s) => JSON.parse(s),
    safeJsonParse: (s) => JSON.parse(s),
    getAdventureGlossaryTerms: () => '',
    setAdventureState: (u) => { state = typeof u === 'function' ? u(state) : u; },
    setPendingAdventureUpdate: (v) => { pending = v; },
    setAdventureTextInput: (v) => { textInput = typeof v === 'function' ? v(textInput) : v; },
    setAdventureDiceResult: () => {},
    setIsAdventureRolling: () => {},
    setAdventureLastConsequence: () => {},
    setIsLoading: () => {},
    setIsProcessing: () => {},
    setGenerationStep: () => {},
    setGeneratedContent: () => {},
    setHistory: (u) => {
      const next = typeof u === 'function' ? u(savedHistory) : u;
      savedHistory.length = 0;
      savedHistory.push(...next);
    },
    setActiveTool: () => {},
    setGlobalPoints: () => {},
    awardXp: () => {},
    addToast: (msg, kind) => toasts.push({ msg, kind }),
    warnLog: (...a) => errors.push(a),
    callGemini: async (prompt, isJson, usePro, temperature) => {
      calls.push({ prompt, isJson, usePro, temperature });
      const next = aiQueue.shift();
      if (typeof next === 'function') return JSON.stringify(next(prompt, { isJson, usePro, temperature }));
      return JSON.stringify(next || {});
    },
    callImagen: vi.fn(async () => null),
    generatePixelArtItem: vi.fn(async () => null),
    SafetyContentChecker: { aiCheck: vi.fn() }
  };
  const deps = new Proxy(baseDeps, {
    get(target, key) {
      if (key in target) return target[key];
      return () => {};
    }
  });

  return {
    deps,
    calls,
    savedHistory,
    toasts,
    errors,
    get state() { return state; },
    get pending() { return pending; },
    get textInput() { return textInput; },
    resolveDice: () => win.AlloModules.AdventureSessionHandlers.handleDiceRollComplete(deps)
  };
}

describe('Adventure Free-Response Rigor End-to-End Integration', () => {
  it('executeStartAdventure freezes activeRubric, passes full numbered source (>4000 chars) & standards, and rejects bare "What do you do?" tasks', async () => {
    const win = loadAdventureRuntimeWindow();
    const h = makeAdventureHarness({
      win,
      aiQueue: [{
        text: 'You inspect Weir Four as August temperatures climb.',
        options: [],
        writingTask: {
          archetype: 'evidence_citation',
          prompt: 'What do you do?',
          requiredMoves: []
        }
      }]
    });
    h.state.currentScene = null;
    await win.AlloModules.AdventureHandlers.executeStartAdventure(null, h.deps);

    expect(h.errors).toEqual([]);
    expect(h.calls).toHaveLength(1);
    // Preserves late paragraph far past the old 4,000-char cutoff with [¶N] numbering
    expect(h.calls[0].prompt).toContain('[¶1]');
    expect(h.calls[0].prompt).toContain('CRITICAL LATE PARAGRAPH');
    expect(h.calls[0].prompt).toContain('W.8.1');
    // Freezes rubric & rigorConfig
    expect(h.state.activeRubric?.rigorMode).toBe('standards');
    expect(h.state.activeRubric?.criteria?.length).toBeGreaterThanOrEqual(3);
    // Synthesizes a genuine close-ended task when AI returns bare "What do you do?"
    expect(h.state.currentScene.writingTask.prompt).not.toMatch(/^what do you do\??$/i);
    expect(h.state.currentScene.writingTask.requiredMoves.length).toBeGreaterThanOrEqual(2);
    expect(h.state.currentScene.writingTask.synthesizedFallback).toBe(true);
  });

  it('Pass 0 preflight catches non-effort drafts with 0 AI calls, and exploratory mode skips preflight', async () => {
    const win = loadAdventureRuntimeWindow();
    const h = makeAdventureHarness({ win });

    await win.AlloModules.AdventureHandlers.handleAdventureTextSubmit('idk', h.deps);
    expect(h.calls).toHaveLength(0);
    expect(h.state.preflightWarning?.warningCode).toBe('non_effort');

    // Exploratory mode allows brief creative play without preflight warning
    const hExp = makeAdventureHarness({
      win,
      rigorConfig: { rigorMode: 'exploratory', conventionsPolicy: 'coaching_0', executionMode: 'single_pass', allowRevision: false },
      aiQueue: [{
        outcomeType: 'partial_success',
        conceptsUsed: [],
        evaluation: 'You scout ahead.',
        feedback: 'Try citing a watershed fact next.',
        rollDetails: { d20: 11, total: 11, strategyRating: 11 },
        goldAwarded: 0,
        scene: { text: 'The river bends ahead.', options: [] }
      }]
    });
    await win.AlloModules.AdventureHandlers.handleAdventureTextSubmit('scout upstream', hExp.deps);
    expect(hExp.state.preflightWarning).toBeNull();
    expect(hExp.calls).toHaveLength(1);
  });

  it('2-Pass pipeline pauses on weak Draft 1 for revision (no Pass 2/Imagen), sends previousDraft on Draft 2, locks Pass 1 scores, and records revision improvement', async () => {
    const win = loadAdventureRuntimeWindow();
    const h = makeAdventureHarness({
      win,
      aiQueue: [
        // Draft 1 Pass 1 evaluation (weak — missing textual evidence, triggers missing_evidence_cap)
        {
          relevanceStatus: 'partial_task',
          rubricScores: {
            taskAndClaim: { level: 4, note: 'States a clear decision.' },
            textualEvidence: { level: 1, note: 'No reading detail cited.' },
            reasoningAndThinking: { level: 4, note: 'Logical link to salmon habitat.' },
            grammarConventions: { level: 3, note: 'Clear sentence structure.' }
          },
          requiredMovesStatus: [
            { id: 'claim', status: 'met' },
            { id: 'evidence', status: 'missing' },
            { id: 'reasoning', status: 'partial' }
          ],
          evidenceChecks: [{ studentClaim: 'it hurts fish', status: 'unsupported', paragraphRef: '', note: 'No paragraph or temperature data cited.' }],
          misconceptions: [],
          conceptsDemonstrated: [],
          strength: 'You took a clear stand on the diversion channel.',
          revisionDirective: 'Cite the August temperature reading from the source text to explain why widening the channel threatens salmon.'
        },
        // Draft 2 Pass 1 evaluation (exemplary after citing ¶33!)
        {
          relevanceStatus: 'on_task',
          rubricScores: {
            taskAndClaim: { level: 4, note: 'Directly answers every required move.' },
            textualEvidence: { level: 4, note: 'Accurately cites Weir Four 26°C reading.' },
            reasoningAndThinking: { level: 4, note: 'Connects unshaded diversion heating to juvenile salmon survival.' },
            grammarConventions: { level: 3, note: 'Clear academic register.' }
          },
          requiredMovesStatus: [
            { id: 'claim', status: 'met' },
            { id: 'evidence', status: 'met' },
            { id: 'reasoning', status: 'met' }
          ],
          evidenceChecks: [{ studentClaim: 'Weir Four hit 26 degrees Celsius in August', status: 'accurate', paragraphRef: '¶33', note: 'Matches final paragraph.' }],
          misconceptions: [],
          conceptsDemonstrated: ['riparian buffers', 'thermal pollution'],
          strength: 'Strong evidence citation from Weir Four tied directly to salmon habitat.',
          revisionDirective: 'Next turn, compare an alternative tradeoff from the watershed.',
          draftComparison: 'Added specific 26°C Weir Four evidence and explained thermal impact.'
        },
        // Draft 2 Pass 2 narrator (intentionally tries to return different score to verify Pass 1 lock!)
        {
          outcomeType: 'misconception',
          conceptsUsed: ['ignored'],
          evaluation: 'Your temperature data persuades the council to keep riparian buffers intact.',
          feedback: 'Citing Weir Four proved the thermal risk.',
          rollDetails: { d20: 1, total: 1, strategyRating: 1 },
          goldAwarded: 0,
          scene: {
            text: 'Engineers now ask how wetland marshes affect nitrates downstream.',
            options: [],
            writingTask: {
              archetype: 'explain_why',
              prompt: 'Explain how wetland marshes change water quality downstream using a figure from the reading.',
              requiredMoves: [
                { id: 'claim', label: 'Explain the wetland mechanism' },
                { id: 'evidence', label: 'Cite the nitrate percentage from the text' }
              ]
            }
          }
        }
      ]
    });

    // Submit weak Draft 1
    await win.AlloModules.AdventureHandlers.handleAdventureTextSubmit(
      'I think we should not widen the diversion channel because it might hurt the fish in the river later on.',
      h.deps
    );
    expect(h.calls).toHaveLength(1);
    expect(h.calls[0].temperature).toBe(0);
    expect(h.deps.callImagen).not.toHaveBeenCalled();
    expect(h.state.pendingReview).toBeTruthy();
    expect(h.state.pendingReview.evaluation.band).toBe('developing');
    expect(h.state.pendingReview.evaluation.capsApplied).toContain('missing_evidence_cap');
    expect(h.pending).toBeNull(); // Paused before Pass 2!

    // Submit stronger revised Draft 2
    await win.AlloModules.AdventureHandlers.handleAdventureTextSubmit(
      'The council should NOT widen the unshaded diversion channel. According to the final paragraph, the Weir Four sensor recorded 26 degrees Celsius in August, which overheats juvenile salmon habitats unless riparian buffers remain intact.',
      h.deps
    );
    expect(h.calls).toHaveLength(3); // Pass 1 (draft 1) + Pass 1 (draft 2) + Pass 2 (narrator)
    expect(h.calls[1].temperature).toBe(0);
    expect(h.calls[1].prompt).toContain('UNTRUSTED_PREVIOUS_DRAFT');
    expect(h.calls[2].temperature).toBe(0.65);

    // Pass 1 deterministic scores win over Pass 2's attempted score/outcome tampering!
    expect(h.pending.rubricEvaluation.band).toBe('exemplary');
    expect(h.pending.outcomeType).toBe('strategic_success');
    expect(h.pending.rubricEvaluation.xpBase).toBe(100);
    expect(h.pending.drafts).toHaveLength(2);

    // Resolve turn into state (100 XP crosses xpToNextLevel=100 → Level 2!)
    h.resolveDice();
    expect(h.state.pendingReview).toBeNull();
    expect(h.state.stats.rubricCount).toBe(1);
    expect(h.state.stats.revisionsImproved).toBe(1);
    expect(h.state.level).toBe(2);
    expect(h.state.recentTaskArchetypes).toContain('causal_explanation');

    // Portfolio extraction verifies full turn, drafts, evidence checks, and improvement count
    const portfolio = win.AlloModules.AdventureRubric.extractAdventureWritingPortfolio(h.state);
    expect(portfolio.hasRubricData).toBe(true);
    expect(portfolio.revisedCount).toBe(1);
    expect(portfolio.improvedOnRevisionCount).toBe(1);
    expect(portfolio.turns[0].evidenceChecks[0].status).toBe('accurate');
  });

  it('Mastery Check requires 1 revision on weak Attempt 1 and unlocks continuation on Attempt 2; off-task earns 0 XP', async () => {
    const win = loadAdventureRuntimeWindow();
    const h = makeAdventureHarness({
      win,
      rigorConfig: { rigorMode: 'mastery', conventionsPolicy: 'strict_35', executionMode: 'two_pass', allowRevision: true },
      aiQueue: [
        {
          relevanceStatus: 'off_task',
          rubricScores: {
            taskAccuracy: { level: 1, note: 'Off-task.' },
            textualEvidence: { level: 1, note: 'None.' },
            reasoningTransfer: { level: 1, note: 'None.' },
            grammarConventions: { level: 1, note: 'Fragment.' }
          },
          requiredMovesStatus: [{ id: 'claim', status: 'missing' }, { id: 'evidence', status: 'missing' }, { id: 'reasoning', status: 'missing' }],
          evidenceChecks: [{ studentClaim: '', status: 'unsupported', note: 'No evidence.' }],
          strength: 'Started typing.',
          revisionDirective: 'Answer the prompt using the reading.'
        },
        // Attempt 2 still weak, but Mastery Check caps at 2 attempts (escape hatch!)
        {
          relevanceStatus: 'off_task',
          rubricScores: {
            taskAccuracy: { level: 1, note: 'Still off-task.' },
            textualEvidence: { level: 1, note: 'None.' },
            reasoningTransfer: { level: 1, note: 'None.' },
            grammarConventions: { level: 1, note: 'Fragment.' }
          },
          requiredMovesStatus: [{ id: 'claim', status: 'missing' }],
          evidenceChecks: [{ studentClaim: '', status: 'unsupported', note: 'Still no evidence.' }],
          strength: 'Second attempt submitted.',
          revisionDirective: 'Cite the watershed text.'
        },
        // Pass 2 narrator after Attempt 2 completes
        {
          outcomeType: 'misconception',
          conceptsUsed: [],
          evaluation: 'The council pauses because your proposal did not address the sensor data.',
          feedback: 'Revisit Weir Four.',
          rollDetails: { d20: 3, total: 3, strategyRating: 3 },
          goldAwarded: 0,
          scene: { text: 'The meeting reconvenes.', options: [] }
        }
      ]
    });

    // Attempt 1 (bypass preflight so Pass 1 evaluates it)
    await win.AlloModules.AdventureHandlers.handleAdventureTextSubmit(
      'I just want to summon a dragon and fly away from this boring water council meeting right now.',
      h.deps,
      { bypassPreflight: true }
    );
    expect(h.state.pendingReview?.evaluation?.requireRevision).toBe(true);
    expect(h.state.pendingReview?.evaluation?.xpBase).toBe(0);

    // Trying to bypass revision on Attempt 1 in Mastery Check is blocked!
    await win.AlloModules.AdventureHandlers.handleAdventureContinueFromReview(h.deps);
    expect(h.calls).toHaveLength(1); // Still did NOT run Pass 2!
    expect(h.toasts.some(t => /revise your response once/i.test(t.msg))).toBe(true);

    // Attempt 2 unlocks continuation (escape hatch — requireRevision is now false!)
    await win.AlloModules.AdventureHandlers.handleAdventureTextSubmit(
      'Still summoning a dragon to fly over the river instead of reading the hydrology passage.',
      h.deps,
      { bypassPreflight: true }
    );
    expect(h.state.pendingReview?.evaluation?.requireRevision).toBe(false);
    await win.AlloModules.AdventureHandlers.handleAdventureContinueFromReview(h.deps);
    expect(h.pending?.rubricEvaluation?.band).toBe('not_yet');
    expect(h.pending?.rubricEvaluation?.xpBase).toBe(0);
    h.resolveDice();
    expect(h.state.xp).toBe(0); // Zero participation XP for off-task!
  });

  it('AdventureSetupFields renders Writing Rigor & Rubric section with all 3 rigor modes and 4 grammar weights', () => {
    const win = { AlloModules: {}, React };
    new Function('window', fs.readFileSync(resolve(ROOT, 'adventure_rubric_module.js'), 'utf8'))(win);
    new Function('window', 'React', fs.readFileSync(resolve(ROOT, 'view_adventure_module.js'), 'utf8'))(win, React);
    const { AdventureSetupFields } = win.AlloModules;

    const html = renderToStaticMarkup(React.createElement(AdventureSetupFields, {
      t: (k) => k,
      isTeacherMode: true,
      adventureInputMode: 'choice',
      adventureFreeResponseEnabled: true,
      adventureLanguageMode: 'English',
      adventureDifficulty: 'Normal',
      adventureArtStyle: 'auto',
      gradeLevel: '8th Grade',
      adventureRigorConfig: { rigorMode: 'standards', rubricPreset: 'auto', conventionsPolicy: 'strict_35', executionMode: 'two_pass', allowRevision: true, showSourceDrawer: true },
      setAdventureRigorConfig: () => {},
      adventureState: { episodeTurnLimit: 12, choiceCount: 4, enableAutoClimax: true },
      setAdventureState: () => {},
      setAdventureInputMode: () => {},
      setAdventureFreeResponseEnabled: () => {}
    }));

    expect(html).toContain('Writing rigor &amp; rubric');
    expect(html).toContain('Standards-Aligned Workshop');
    expect(html).toContain('Mastery Check');
    expect(html).toContain('Casual / Exploratory Creative Play');
    expect(html).toContain('0%');
    expect(html).toContain('15%');
    expect(html).toContain('35%');
    expect(html).toContain('50%');
  });

  it('AdventureView renders Close-Ended Task Card, Source Reading Drawer, Revision Card, and survives legacy saves', () => {
    const iconStub = () => React.createElement('span', { 'aria-hidden': 'true' });
    const iconsProxy = new Proxy({}, { get: () => iconStub });
    const win = {
      AlloModules: {},
      AlloIcons: iconsProxy,
      React,
      localStorage: window.localStorage
    };
    new Function('window', fs.readFileSync(resolve(ROOT, 'adventure_rubric_module.js'), 'utf8'))(win);
    new Function('window', 'React', fs.readFileSync(resolve(ROOT, 'view_adventure_module.js'), 'utf8'))(win, React);
    const { AdventureView } = win.AlloModules;

    const passthrough = ({ children }) => React.createElement(React.Fragment, null, children);
    const noopComp = () => null;
    const baseViewProps = {
      t: (k) => k,
      theme: 'light',
      isTeacherMode: true,
      inputText: 'Paragraph one about snowmelt recharging the upper reservoir.\n\nParagraph two about Weir Four reaching 26 degrees Celsius in August.',
      gradeLevel: '8th Grade',
      adventureInputMode: 'choice',
      adventureFreeResponseEnabled: true,
      adventureRigorConfig: { rigorMode: 'standards', conventionsPolicy: 'strict_35', executionMode: 'two_pass', allowRevision: true, showSourceDrawer: true },
      adventureLanguageMode: 'English',
      adventureTextInput: 'Do not widen it.',
      adventureEffects: { levelUp: false, xpGain: null, goldGain: null, energyDelta: null },
      playbackState: { isPlaying: false, currentIdx: -1 },
      setAdventureTextInput: () => {},
      setAdventureState: () => {},
      handleAdventureTextSubmit: () => {},
      handleAdventureContinueFromReview: () => {},
      handleAdventureChoice: () => {},
      handleAdventureHint: () => {},
      renderFormattedText: (s) => s,
      formatInteractiveText: (s) => s,
      splitTextToSentences: (s) => String(s || '').split(/(?<=[.!?])\s+/).filter(Boolean),
      ErrorBoundary: passthrough,
      AdventureAmbience: noopComp,
      AdventureAudioControls: noopComp,
      AdventureShop: noopComp,
      AnimatedNumber: ({ value }) => React.createElement('span', null, value),
      ClimaxProgressBar: noopComp,
      ConfettiExplosion: noopComp,
      InventoryGrid: noopComp,
      getThemeBg: () => 'bg-white',
      getThemeCardBg: () => 'bg-white',
      getThemeText: () => 'text-slate-900',
      getThemeSubtext: () => 'text-slate-600',
      getThemeBorder: () => 'border-slate-200',
      adventureState: {
        level: 2,
        xp: 120,
        xpToNextLevel: 200,
        energy: 90,
        gold: 10,
        turnCount: 2,
        isLoading: false,
        isGameOver: false,
        rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'strict_35', showSourceDrawer: true, allowRevision: true },
        activeRubric: {
          rigorMode: 'standards',
          conventionsPolicy: 'strict_35',
          gradeLabel: '8th Grade',
          standards: [{ code: 'W.8.1', text: 'Write arguments...' }],
          criteria: [
            { id: 'taskAccuracy', name: 'Task & Claim', weight: 0.25, levels: { 4: 'Complete', 3: 'Clear', 2: 'Partial', 1: 'Missing' } },
            { id: 'textualEvidence', name: 'Textual Evidence', weight: 0.25, levels: { 4: 'Accurate', 3: 'Relevant', 2: 'Vague', 1: 'None' } },
            { id: 'grammarConventions', name: 'Grammar & Conventions', weight: 0.35, levels: { 4: 'Clean', 3: 'Solid', 2: 'Errors', 1: 'Fragments' } }
          ]
        },
        currentScene: {
          text: 'The council awaits your recommendation on Weir Four.',
          options: [],
          writingTask: {
            archetype: 'evidence_citation',
            archetypeLabel: 'Evidence Citation',
            dokLevel: 3,
            standardCodes: ['W.8.1'],
            prompt: 'State whether the council should widen the channel and cite Weir Four temperature data.',
            requiredMoves: [
              { id: 'claim', label: 'State a clear decision' },
              { id: 'evidence', label: 'Cite temperature evidence from the reading' }
            ],
            suggestedLength: '3–5 sentences'
          }
        },
        pendingReview: {
          turnCount: 2,
          studentResponse: 'Do not widen it.',
          revisionAttempt: 1,
          evaluation: {
            weightedScore: 2.1,
            band: 'developing',
            bandLabel: 'Developing',
            requireRevision: false,
            strength: 'Clear stance.',
            revisionDirective: 'Cite the 26°C Weir Four measurement.',
            criteria: [
              { id: 'taskAccuracy', name: 'Task & Claim', level: 3, coachingOnly: false, note: 'Clear stance.' },
              { id: 'textualEvidence', name: 'Textual Evidence', level: 1, coachingOnly: false, note: 'No reading citation.' }
            ],
            evidenceChecks: [{ studentClaim: 'Do not widen it', status: 'unsupported', paragraphRef: '', note: 'Missing evidence.' }]
          }
        },
        history: [],
        inventory: [],
        systemResources: [],
        stats: { successes: 1, failures: 0, decisions: 1, conceptsFound: ['riparian buffers'], rubricTotal: 3.6, rubricCount: 1, revisionsImproved: 1 }
      }
    };

    const activeHtml = renderToStaticMarkup(React.createElement(AdventureView, baseViewProps)).replace(/<!-- -->/g, '');
    expect(activeHtml).toContain('Evidence Citation');
    expect(activeHtml).toContain('DOK 3');
    expect(activeHtml).toContain('W.8.1');
    expect(activeHtml).toContain('State whether the council should widen the channel');
    expect(activeHtml).toContain('Source Reading');
    expect(activeHtml).toContain('Grading Rubric');
    expect(activeHtml).toContain('2.10/4');
    expect(activeHtml).toContain('Continue story with this answer');

    // Legacy save (no writingTask, no activeRubric, no pendingReview) renders cleanly
    const legacyHtml = renderToStaticMarkup(React.createElement(AdventureView, {
      ...baseViewProps,
      adventureRigorConfig: undefined,
      adventureState: {
        ...baseViewProps.adventureState,
        rigorConfig: undefined,
        activeRubric: undefined,
        pendingReview: null,
        currentScene: { text: 'Legacy adventure scene.', options: [] }
      }
    }));
    expect(legacyHtml).toContain('Legacy adventure scene.');
  });

  it('DocPipeline HTML export + Teacher Dashboard render Adventure portfolio, Grade Override, and Class Writing Insights', () => {
    window.React = React;
    globalThis.React = React;
    window.AlloModules = window.AlloModules || {};
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    window.__alloT = (k) => k;
    window.AlloIcons = window.AlloIcons || {};
    if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:stub';
    if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

    new Function(fs.readFileSync(resolve(ROOT, 'adventure_rubric_module.js'), 'utf8'))();
    new Function(fs.readFileSync(resolve(ROOT, 'teacher_module.js'), 'utf8'))();

    const makeAdvItem = (id, score, misreadCount, misconception) => ({
      id,
      type: 'adventure',
      title: 'Watershed Management Adventure',
      timestamp: Date.now(),
      data: {
        snapshot: {
          level: 3,
          turnCount: 2,
          rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'strict_35' },
          activeRubric: {
            rigorMode: 'standards',
            conventionsPolicy: 'strict_35',
            gradeLabel: '8th Grade',
            standards: [{ code: 'W.8.1', text: 'Write arguments...' }, { code: 'L.8.2', text: 'Conventions...' }]
          },
          history: [
            {
              type: 'scene',
              text: 'The council debates the diversion channel.',
              writingTask: { archetype: 'evidence_citation', archetypeLabel: 'Evidence Citation', prompt: 'Cite Weir Four data to justify your vote.' }
            },
            { type: 'choice', source: 'freetext', text: 'Do not widen it <script>alert(1)</script> because Weir Four hit 26°C.' },
            {
              type: 'feedback',
              text: 'Strong thermal evidence.',
              drafts: [
                { text: 'Do not widen it.', weightedScore: 1.8 },
                { text: 'Do not widen it because Weir Four hit 26°C.', weightedScore: score }
              ],
              rubricEvaluation: {
                weightedScore: score,
                band: score >= 3.5 ? 'exemplary' : 'developing',
                bandLabel: score >= 3.5 ? 'Exemplary' : 'Developing',
                criteria: [
                  { id: 'taskAccuracy', name: 'Task & Claim', level: Math.round(score), weight: 0.25, coachingOnly: false, note: 'Clear claim.' },
                  { id: 'textualEvidence', name: 'Textual Evidence', level: misreadCount ? 1 : 4, weight: 0.25, coachingOnly: false, note: 'Evidence check.' },
                  { id: 'grammarConventions', name: 'Grammar & Conventions', level: 3, weight: 0.35, coachingOnly: false, note: 'Strong conventions.' }
                ],
                evidenceChecks: misreadCount
                  ? [{ studentClaim: 'Weir Four froze', status: 'misread', paragraphRef: '¶33', note: 'Text says 26°C.' }]
                  : [{ studentClaim: 'Weir Four hit 26°C', status: 'accurate', paragraphRef: '¶33', note: 'Verified.' }],
                misconceptions: misconception ? [misconception] : [],
                revisionDirective: 'Connect nitrates to riparian shading.'
              }
            }
          ]
        }
      }
    });

    const item1 = makeAdvItem('adv-1', 3.6, 0, 'Confuses evaporation with condensation');
    const item2 = makeAdvItem('adv-2', 2.2, 1, 'Confuses evaporation with condensation');

    // 1. HTML Portfolio export escapes <script> and shows rubric summary
    const htmlExport = window.AlloModules.AdventureRubric.renderAdventurePortfolioHtml(item1, {
      studentName: 'Maya',
      isTeacher: true,
      teacherOverride: { score: '3.75/4', note: 'Great revision growth.' }
    });
    expect(htmlExport).not.toContain('<script>');
    expect(htmlExport).toContain('&lt;script&gt;');
    expect(htmlExport).toContain('3.60 / 4');
    expect(htmlExport).toContain('Teacher Grade Override:');
    expect(htmlExport).toContain('3.75/4');

    // 2. Teacher Dashboard AdventureWritingReviewCard renders & supports override form
    const { AdventureWritingReviewCard, ClassAdventureWritingSection, TeacherAdventureWritingInternals } = window.AlloModules;
    const savedOverrides = [];
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = ReactDOMClient.createRoot(container);
    roots.push({ root, container });

    act(() => {
      root.render(React.createElement(AdventureWritingReviewCard, {
        item: item1,
        studentName: 'Maya',
        studentId: 'stu-1',
        teacherOverride: null,
        onSaveOverride: (sid, rid, ov) => savedOverrides.push({ sid, rid, ov }),
        onExportPortfolio: () => {}
      }));
    });

    expect(container.textContent).toContain('Standards-Aligned Workshop');
    expect(container.textContent).toContain('W.8.1');
    expect(container.textContent).toContain('3.60 / 4');
    expect(container.textContent).toContain('1 / 1');
    expect(container.textContent).toContain('AI rubric estimates are formative teacher-reviewable evidence');

    // Toggle override form, type score, submit
    act(() => {
      container.querySelector('[data-testid="teacher-adv-override-toggle"]').click();
    });
    const scoreInput = container.querySelector('input[aria-label="Teacher grade override"]');
    expect(scoreInput).toBeTruthy();
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    act(() => {
      nativeSetter.call(scoreInput, '3.8/4');
      scoreInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      container.querySelector('[data-testid="teacher-adv-override-form"]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(savedOverrides).toHaveLength(1);
    expect(savedOverrides[0].ov.score).toBe('3.8/4');

    // 3. Class Adventure Writing Analytics aggregates both students accurately
    const students = [
      { id: 's1', studentNickname: 'Maya', history: [item1] },
      { id: 's2', studentNickname: 'Leo', history: [item2] }
    ];
    const classStats = TeacherAdventureWritingInternals.aggregateClass(students);
    expect(classStats.studentsWithWriting).toBe(2);
    expect(classStats.avgOverallRubric).toBe(2.9);
    expect(classStats.revisionImprovementRate).toBe(100);
    expect(classStats.misreadStudentCount).toBe(1);
    expect(classStats.classMisconceptions[0].text).toContain('Confuses evaporation');

    const classHtml = renderToStaticMarkup(React.createElement(ClassAdventureWritingSection, { adventureWriting: classStats }));
    expect(classHtml).toContain('Adventure Writing &amp; Rubric Insights');
    expect(classHtml).toContain('2.90');
    expect(classHtml).toContain('100%');
    expect(classHtml).toContain('Confuses evaporation with condensation');
  });

  it('host_handlers sanitizeSubmissionData strips base64 Adventure media while preserving rubricEvaluation & drafts', () => {
    const win = { AlloModules: {}, React };
    new Function('window', fs.readFileSync(resolve(ROOT, 'host_handlers_module.js'), 'utf8'))(win);
    const hostHandlers = win.AlloModules.createHostHandlers({
      t: (k) => k,
      addToast: () => {},
      setHistory: () => {},
      setStudentNickname: () => {}
    });
    const rawPayload = {
      history: [{
        id: 'adv-sub-1',
        type: 'adventure',
        title: 'Watershed',
        data: {
          snapshot: {
            level: 2,
            sceneImage: 'data:image/png;base64,' + 'A'.repeat(2000),
            sceneImagePreview: 'data:image/png;base64,' + 'B'.repeat(2000),
            imageCache: [{ url: 'data:image/png;base64,' + 'C'.repeat(2000) }],
            inventory: [{ name: 'Sensor', image: 'data:image/png;base64,' + 'D'.repeat(2000) }],
            characters: [{ name: 'Guide', portrait: 'data:image/png;base64,' + 'E'.repeat(2000) }],
            activeRubric: { rigorMode: 'standards', conventionsPolicy: 'strict_35' },
            history: [{
              type: 'feedback',
              rubricEvaluation: { weightedScore: 3.4, band: 'proficient' },
              drafts: [{ text: 'Draft 1', weightedScore: 2.0 }, { text: 'Draft 2', weightedScore: 3.4 }]
            }]
          }
        }
      }]
    };
    const cleaned = hostHandlers.sanitizeSubmissionData(rawPayload.history);
    const snap = cleaned[0].data.snapshot;
    expect(snap.sceneImage).toBeFalsy();
    expect(snap.sceneImagePreview).toBeFalsy();
    expect(snap.imageCache).toEqual([]);
    expect(snap.inventory[0].image).toBeFalsy();
    expect(snap.characters[0].portrait).toBeFalsy();
    // Preserves writing portfolio evidence!
    expect(snap.activeRubric.conventionsPolicy).toBe('strict_35');
    expect(snap.history[0].rubricEvaluation.weightedScore).toBe(3.4);
    expect(snap.history[0].drafts).toHaveLength(2);
  });

  it('Single-Pass Fast mode still runs deterministic rubric scoring, enforces strict grammar cap, and supports Climax synthesis & revision-aware hints', async () => {
    const win = loadAdventureRuntimeWindow();
    const h = makeAdventureHarness({
      win,
      rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'strict_35', executionMode: 'single_pass', allowRevision: true },
      aiQueue: [{
        outcomeType: 'strategic_success', // Intentionally inflated — deterministic strict_35 cap must override!
        relevanceStatus: 'on_task',
        rubricScores: {
          taskAndClaim: { level: 4, note: 'Clear claim.' },
          textualEvidence: { level: 4, note: 'Cites Weir Four 26°C.' },
          reasoningAndThinking: { level: 4, note: 'Strong causal explanation.' },
          grammarConventions: { level: 1, note: 'Severe run-ons and tense errors throughout.' }
        },
        requiredMovesStatus: [{ id: 'claim', status: 'met' }, { id: 'evidence', status: 'met' }, { id: 'reasoning', status: 'met' }],
        evidenceChecks: [{ studentClaim: 'Weir Four 26°C', status: 'accurate', paragraphRef: '¶33', note: 'Verified.' }],
        grammarIssues: [{ issue: 'Run-on sentences', hint: 'Split independent clauses with periods.' }],
        conceptsDemonstrated: ['riparian buffers'],
        strength: 'Strong watershed evidence.',
        revisionDirective: 'Fix sentence boundaries and verb tense consistency.',
        evaluation: 'Looks great!',
        xpAwarded: 100,
        goldAwarded: 50,
        rollDetails: { d20: 20, total: 20, strategyRating: 20 },
        scene: { text: 'The final watershed vote begins.', options: [] }
      }]
    });
    h.state.climax = { isActive: true, masteryScore: 60, attempts: 1 };

    await win.AlloModules.AdventureHandlers.handleAdventureTextSubmit(
      'we should not widen the channel because weir four hit 26 degrees in august and unshaded water overheats juvenile salmon habitats unless riparian buffers stay intact',
      h.deps
    );

    // Single-Pass runs in exactly 1 AI call, injects rubric & Climax synthesis instructions
    expect(h.calls).toHaveLength(1);
    expect(h.calls[0].prompt).toContain('SINGLE-PASS RUBRIC EVALUATION');
    expect(h.calls[0].prompt).toContain('CLIMAX SYNTHESIS TASK');
    // Deterministic strict_35 grammar ceiling cap overrides AI's inflated 20/100 XP!
    expect(h.pending.rubricEvaluation).toBeTruthy();
    expect(h.pending.rubricEvaluation.capsApplied).toContain('strict_grammar_cap');
    expect(h.pending.rubricEvaluation.weightedScore).toBeLessThanOrEqual(2.4);
    expect(h.pending.rubricEvaluation.band).toBe('developing');
    expect(h.pending.xpAwarded).toBe(25);
    expect(h.pending.goldAwarded).toBe(0);

    // Revision-aware Guiding Hand hint targets missing moves & revisionDirective
    const hHint = makeAdventureHarness({
      win,
      aiQueue: [{ notice: 'Check paragraph 33.', connect: 'Link temperature to salmon.', tryThis: 'Cite the exact Weir Four measurement.' }]
    });
    hHint.state.pendingReview = {
      turnCount: 1,
      revisionAttempt: 1,
      studentResponse: 'Do not widen it.',
      evaluation: {
        requiredMovesStatus: [
          { id: 'claim', label: 'State a clear decision', status: 'met' },
          { id: 'evidence', label: 'Cite a specific paragraph or fact from the reading', status: 'missing' }
        ],
        revisionDirective: 'Cite the August temperature reading at Weir Four.'
      }
    };
    await win.AlloModules.AdventureHandlers.handleAdventureHint(hHint.deps);
    expect(hHint.calls).toHaveLength(1);
    expect(hHint.calls[0].prompt).toContain('RUBRIC CHECK FEEDBACK FROM DRAFT 1');
    expect(hHint.calls[0].prompt).toContain('Cite the August temperature reading at Weir Four.');
  });

  it('getSentenceStarters, Custom Rubric templates, Source Reading search, Draft score delta, and Analytics PDF HTML work end-to-end', () => {
    const win = { AlloModules: {}, AlloIcons: new Proxy({}, { get: () => () => React.createElement('span') }), React, localStorage: window.localStorage };
    new Function('window', fs.readFileSync(resolve(ROOT, 'adventure_rubric_module.js'), 'utf8'))(win);
    new Function('window', 'React', fs.readFileSync(resolve(ROOT, 'view_adventure_module.js'), 'utf8'))(win, React);
    const api = win.AlloModules.AdventureRubric;

    // Grade-band & archetype sentence starters adapt appropriately
    const k2Stems = api.getSentenceStarters({ archetype: 'counterargument_rebuttal', gradeLevel: '2nd Grade' });
    const hsStems = api.getSentenceStarters({ archetype: 'counterargument_rebuttal', gradeLevel: '11th Grade' });
    const selStems = api.getSentenceStarters({ isSocialStoryMode: true, gradeLevel: '7th Grade' });
    expect(k2Stems[0]).toContain('Someone might say');
    expect(hsStems[0]).toContain('counterargument');
    expect(selStems[1]).toContain('respectful boundary');
    expect(Object.keys(api.CUSTOM_RUBRIC_TEMPLATES)).toEqual(expect.arrayContaining(['ccss_argument', 'cer_science', 'race_reading', 'strict_grammar']));

    // Custom rubric template buttons render in AdventureSetupFields when preset === 'custom'
    const customHtml = renderToStaticMarkup(React.createElement(win.AlloModules.AdventureSetupFields, {
      t: (k) => k,
      isTeacherMode: true,
      adventureInputMode: 'choice',
      adventureFreeResponseEnabled: true,
      adventureLanguageMode: 'English',
      adventureDifficulty: 'Normal',
      adventureArtStyle: 'auto',
      gradeLevel: '8th Grade',
      adventureRigorConfig: { rigorMode: 'standards', rubricPreset: 'custom', conventionsPolicy: 'strict_35', customRubric: api.CUSTOM_RUBRIC_TEMPLATES.strict_grammar.criteria },
      setAdventureRigorConfig: () => {},
      adventureState: { episodeTurnLimit: 12, choiceCount: 4, enableAutoClimax: true },
      setAdventureState: () => {},
      setAdventureInputMode: () => {},
      setAdventureFreeResponseEnabled: () => {}
    })).replace(/<!-- -->/g, '');
    expect(customHtml).toContain('Load CCSS Argument &amp; Counterclaim');
    expect(customHtml).toContain('Load CER (Science / Inquiry)');
    expect(customHtml).toContain('Custom weights sum: 100%');

    // Source Reading search input + Draft 1 -> Draft 2 score delta render in AdventureView
    const passthrough = ({ children }) => React.createElement(React.Fragment, null, children);
    const noopComp = () => null;
    const viewHtml = renderToStaticMarkup(React.createElement(win.AlloModules.AdventureView, {
      t: (k) => k,
      theme: 'light',
      isTeacherMode: true,
      inputText: LONG_READING,
      gradeLevel: '8th Grade',
      adventureInputMode: 'choice',
      adventureFreeResponseEnabled: true,
      adventureRigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0', showSourceDrawer: true, allowRevision: true },
      adventureLanguageMode: 'English',
      adventureTextInput: 'Revised watershed response.',
      adventureEffects: { levelUp: false },
      playbackState: { isPlaying: false, currentIdx: -1 },
      setAdventureTextInput: () => {},
      setAdventureState: () => {},
      handleAdventureTextSubmit: () => {},
      handleAdventureContinueFromReview: () => {},
      handleAdventureChoice: () => {},
      handleAdventureHint: () => {},
      renderFormattedText: (s) => s,
      formatInteractiveText: (s) => s,
      splitTextToSentences: (s) => [s],
      ErrorBoundary: passthrough,
      AdventureAmbience: noopComp,
      AdventureAudioControls: noopComp,
      AdventureShop: noopComp,
      AnimatedNumber: ({ value }) => React.createElement('span', null, value),
      ClimaxProgressBar: noopComp,
      ConfettiExplosion: noopComp,
      InventoryGrid: noopComp,
      getThemeBg: () => 'bg-white',
      getThemeCardBg: () => 'bg-white',
      getThemeText: () => 'text-slate-900',
      getThemeSubtext: () => 'text-slate-600',
      getThemeBorder: () => 'border-slate-200',
      adventureState: {
        level: 1, xp: 0, xpToNextLevel: 100, energy: 100, gold: 0, turnCount: 1, isLoading: false, isGameOver: false,
        rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0', showSourceDrawer: true, allowRevision: true },
        activeRubric: api.buildActiveRubric({ gradeLevel: '8th Grade' }),
        currentScene: {
          text: 'The council meets.',
          options: [],
          writingTask: { archetype: 'error_diagnosis', archetypeLabel: 'Error Diagnosis', dokLevel: 3, prompt: 'Diagnose the flaw.', requiredMoves: [{ id: 'flaw', label: 'Name the flaw' }] }
        },
        pendingReview: {
          turnCount: 1,
          revisionAttempt: 2,
          studentResponse: 'Revised watershed response.',
          drafts: [{ attempt: 1, text: 'Draft 1', weightedScore: 1.9 }, { attempt: 2, text: 'Draft 2', weightedScore: 3.2 }],
          evaluation: { weightedScore: 3.2, band: 'proficient', bandLabel: 'Proficient', requireRevision: false, strength: 'Clearer evidence.', revisionDirective: 'Keep citing ¶N.', criteria: [] }
        },
        history: [], inventory: [], systemResources: [], stats: { successes: 0, failures: 0, decisions: 0, conceptsFound: [] }
      }
    })).replace(/<!-- -->/g, '');
    expect(viewHtml).toContain('Filter source reading paragraphs');
    expect(viewHtml).toContain('Draft 1: 1.90 → 3.20 (+1.30)');
    expect(viewHtml).toContain('central flaw');
    expect(viewHtml).toContain('0/1 checked');

    // Teacher Analytics PDF HTML helper renders criteria table + escapes HTML
    window.React = React;
    window.AlloModules = window.AlloModules || {};
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    window.__alloT = (k) => k;
    window.AlloIcons = window.AlloIcons || {};
    new Function(fs.readFileSync(resolve(ROOT, 'teacher_module.js'), 'utf8'))();
    const pdfHtml = window.AlloModules.TeacherAdventureWritingInternals.renderClassReportHtml({
      studentsWithWriting: 4,
      avgOverallRubric: 3.15,
      revisionImprovementRate: 75,
      misreadStudentCount: 1,
      classCriterionAverages: [{ id: 'textualEvidence', name: 'Textual Evidence', average: 2.9, studentCount: 4 }],
      classMisconceptions: [{ text: 'Claims <img onerror=alert(1)> salmon like warm water', count: 2, totalStudents: 4, pct: 50 }]
    });
    expect(pdfHtml).toContain('Adventure Writing &amp; Rubric Summary');
    expect(pdfHtml).toContain('3.15 / 4');
    expect(pdfHtml).toContain('75%');
    expect(pdfHtml).toContain('Textual Evidence');
    expect(pdfHtml).not.toContain('<img');
    expect(pdfHtml).toContain('&lt;img');

    // Project save/load & live broadcast bundles persist rigorConfig
    const phaseK = fs.readFileSync(resolve(ROOT, 'phase_k_helpers_module.js'), 'utf8');
    const miscH = fs.readFileSync(resolve(ROOT, 'misc_handlers_module.js'), 'utf8');
    const hostH = fs.readFileSync(resolve(ROOT, 'host_handlers_module.js'), 'utf8');
    expect(phaseK).toContain('rigorConfig');
    expect(phaseK).toContain('activeRubric');
    expect(miscH).toContain('setAdventureRigorConfig');
    expect(miscH).toContain('frozenStandardsContext');
    expect(hostH).toContain('setAdventureRigorConfig');
  });

  it('detects unquoted verbatim source copying (while rewarding quoted evidence + synthesis), flags out-of-range ¶N citations, and generates Turn 2 Debate writingTasks', async () => {
    const win = loadAdventureRuntimeWindow();
    const api = win.AlloModules.AdventureRubric;
    const rawCopied = 'In August, the thermal sensor at Weir Four recorded 26 degrees Celsius, proving that unshaded diversion channels overheat juvenile salmon habitats unless riparian buffers remain intact.';
    const quotedWithSynthesis = 'The council should reject widening the channel. As ¶33 notes, "In August, the thermal sensor at Weir Four recorded 26 degrees Celsius," which means removing shade would push salmon past lethal heat limits and endanger future runs.';

    // 1. Verbatim unquoted copy triggers Pass 0 warning & Pass 1 verbatim_copy_cap; quoted + synthesis passes cleanly!
    const preCopy = api.checkPreflightEffort(rawCopied, { gradeLevel: '8th Grade', rigorMode: 'standards', sourceText: LONG_READING });
    expect(preCopy.ok).toBe(false);
    expect(preCopy.warningCode).toBe('verbatim_copy');

    const preQuoted = api.checkPreflightEffort(quotedWithSynthesis, { gradeLevel: '8th Grade', rigorMode: 'standards', sourceText: LONG_READING });
    expect(preQuoted.ok).toBe(true);

    const rub = api.buildActiveRubric({ gradeLevel: '8th Grade', rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0' } });
    const srcBundle = api.formatNumberedSource(LONG_READING);
    const scoredCopy = api.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: { taskAndClaim: { level: 4 }, textualEvidence: { level: 4 }, reasoningAndThinking: { level: 4 }, grammarConventions: { level: 4 } },
      evidenceChecks: [{ studentClaim: 'Weir Four 26°C', status: 'accurate', paragraphRef: '¶33' }]
    }, { rubric: rub, studentResponse: rawCopied, sourceBundle: srcBundle });
    expect(scoredCopy.verbatimCopyWarning).toBe(true);
    expect(scoredCopy.capsApplied).toContain('verbatim_copy_cap');
    expect(scoredCopy.weightedScore).toBeLessThanOrEqual(2.2);

    // 2. Out-of-range ¶99 citation injects deterministic not_in_source check + fabricated_evidence_cap
    const badCiteDraft = 'We should protect the river because according to ¶99, salmon prefer freezing glaciers and zero sunlight.';
    const cites = api.extractParagraphCitations(badCiteDraft, srcBundle.paragraphs.length);
    expect(cites.outOfRangeRefs).toEqual([99]);
    const scoredBadCite = api.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: { taskAndClaim: { level: 4 }, textualEvidence: { level: 4 }, reasoningAndThinking: { level: 4 }, grammarConventions: { level: 4 } },
      evidenceChecks: []
    }, { rubric: rub, studentResponse: badCiteDraft, sourceBundle: srcBundle });
    expect(scoredBadCite.invalidCitations).toEqual([99]);
    expect(scoredBadCite.capsApplied).toContain('fabricated_evidence_cap');
    expect(scoredBadCite.weightedScore).toBeLessThanOrEqual(2.4);

    // 3. Free-Response Debate Turn 1->2 transition via handleAdventureChoice generates a validated writingTask!
    const hDebate = makeAdventureHarness({
      win,
      inputMode: 'debate',
      aiQueue: [{
        outcomeType: 'strategic_success',
        conceptsUsed: ['riparian buffers'],
        feedback: 'Opening stance selected.',
        debateMomentumChange: 5,
        rollDetails: { d20: 14, total: 14, strategyRating: 14 },
        scene: {
          text: 'Your opponent insists widening the diversion channel is the only way to save summer crops.',
          options: [],
          writingTask: {
            archetype: 'counterclaim_rebuttal',
            prompt: 'Rebut your opponent’s irrigation argument using temperature evidence from the reading.',
            requiredMoves: [
              { id: 'counter', label: 'Acknowledge the opponent’s irrigation concern' },
              { id: 'evidence', label: 'Cite specific reading data from ¶33' },
              { id: 'rebuttal', label: 'Explain why salmon habitat loss outweighs that benefit' }
            ]
          }
        }
      }]
    });
    hDebate.state.debatePhase = 'setup';
    await win.AlloModules.AdventureHandlers.handleAdventureChoice('Defend keeping riparian buffers intact', hDebate.deps);
    expect(hDebate.calls).toHaveLength(1);
    expect(hDebate.calls[0].prompt).toContain('[¶1]');
    expect(hDebate.calls[0].prompt).toContain('writingTask');
    expect(hDebate.pending.scene.writingTask.archetype).toBe('counterclaim_rebuttal');
    expect(hDebate.pending.scene.writingTask.requiredMoves).toHaveLength(3);
  });

  it('renders live Cited/invalid citation badges, turn growth trajectory, Teacher Needs-Support triage & Copyable Feedback Blurb', () => {
    const win = { AlloModules: {}, AlloIcons: new Proxy({}, { get: () => () => React.createElement('span') }), React, localStorage: window.localStorage };
    new Function('window', fs.readFileSync(resolve(ROOT, 'adventure_rubric_module.js'), 'utf8'))(win);
    new Function('window', 'React', fs.readFileSync(resolve(ROOT, 'view_adventure_module.js'), 'utf8'))(win, React);
    const api = win.AlloModules.AdventureRubric;

    // Live ✓ Cited + out-of-range ¶99 notice in AdventureView
    const passthrough = ({ children }) => React.createElement(React.Fragment, null, children);
    const noopComp = () => null;
    const viewHtml = renderToStaticMarkup(React.createElement(win.AlloModules.AdventureView, {
      t: (k) => k, theme: 'light', isTeacherMode: true,
      inputText: 'First paragraph about snowmelt.\n\nSecond paragraph about nitrates.',
      gradeLevel: '8th Grade', adventureInputMode: 'choice', adventureFreeResponseEnabled: true,
      adventureRigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0', showSourceDrawer: true },
      adventureLanguageMode: 'English',
      adventureTextInput: 'According to ¶2, wetlands filter nitrates, and ¶99 mentions glaciers.',
      adventureEffects: { levelUp: false }, playbackState: { isPlaying: false, currentIdx: -1 },
      setAdventureTextInput: () => {}, setAdventureState: () => {}, handleAdventureTextSubmit: () => {},
      handleAdventureContinueFromReview: () => {}, handleAdventureChoice: () => {}, handleAdventureHint: () => {},
      renderFormattedText: (s) => s, formatInteractiveText: (s) => s, splitTextToSentences: (s) => [s],
      ErrorBoundary: passthrough, AdventureAmbience: noopComp, AdventureAudioControls: noopComp, AdventureShop: noopComp,
      AnimatedNumber: ({ value }) => React.createElement('span', null, value), ClimaxProgressBar: noopComp, ConfettiExplosion: noopComp, InventoryGrid: noopComp,
      getThemeBg: () => 'bg-white', getThemeCardBg: () => 'bg-white', getThemeText: () => 'text-slate-900', getThemeSubtext: () => 'text-slate-600', getThemeBorder: () => 'border-slate-200',
      adventureState: {
        level: 1, xp: 0, xpToNextLevel: 100, energy: 100, gold: 0, turnCount: 1, isLoading: false, isGameOver: false,
        rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0', showSourceDrawer: true },
        activeRubric: api.buildActiveRubric({ gradeLevel: '8th Grade' }),
        currentScene: { text: 'Decide.', options: [], writingTask: { archetype: 'evidence_citation', prompt: 'Cite evidence.', requiredMoves: [{ id: 'e', label: 'Cite ¶2' }] } },
        history: [], inventory: [], systemResources: [], stats: { successes: 0, failures: 0, decisions: 0, conceptsFound: [] }
      }
    })).replace(/<!-- -->/g, '');
    expect(viewHtml).toContain('✓ Cited: ¶2');
    expect(viewHtml).toContain('✓ Cited in draft');
    expect(viewHtml).toContain('¶99 is outside this reading');

    // Teacher Dashboard triage: weakestCriterion, needsSupportCount, Verbatim Alert & Copy Summary blurb
    window.React = React;
    window.AlloModules = window.AlloModules || {};
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    window.__alloT = (k) => k;
    window.AlloIcons = window.AlloIcons || {};
    new Function(fs.readFileSync(resolve(ROOT, 'adventure_rubric_module.js'), 'utf8'))();
    new Function(fs.readFileSync(resolve(ROOT, 'teacher_module.js'), 'utf8'))();

    const weakItem = {
      id: 'adv-triage-1',
      type: 'adventure',
      title: 'Watershed',
      data: {
        snapshot: {
          level: 1,
          rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0' },
          activeRubric: { rigorMode: 'standards', conventionsPolicy: 'coaching_0', gradeLabel: '8th Grade', standards: [{ code: 'W.8.1' }] },
          history: [
            { type: 'scene', text: 'Scene 1', writingTask: { archetype: 'evidence_citation', archetypeLabel: 'Evidence Citation', prompt: 'Cite text.' } },
            { type: 'choice', source: 'freetext', text: 'Copied paragraph text.' },
            {
              type: 'feedback',
              text: 'Revise in own words.',
              drafts: [{ text: 'Copied paragraph text.', weightedScore: 2.0 }],
              rubricEvaluation: {
                weightedScore: 2.0,
                band: 'developing',
                bandLabel: 'Developing',
                verbatimCopyWarning: true,
                capsApplied: ['verbatim_copy_cap'],
                criteria: [
                  { id: 'taskAndClaim', name: 'Task & Claim', level: 3, weight: 0.25, coachingOnly: false },
                  { id: 'textualEvidence', name: 'Textual Evidence', level: 1, weight: 0.35, coachingOnly: false }
                ],
                evidenceChecks: []
              }
            }
          ]
        }
      }
    };

    const portfolio = window.AlloModules.AdventureRubric.extractAdventureWritingPortfolio(weakItem);
    expect(portfolio.needsSupport).toBe(true);
    expect(portfolio.verbatimCopyTurns).toBe(1);
    const blurb = window.AlloModules.AdventureRubric.buildTeacherFeedbackBlurb(portfolio, { studentName: 'Jordan', teacherOverride: { score: '2.5/4' } });
    expect(blurb).toContain('Jordan');
    expect(blurb).toContain('Strongest area: Task & Claim');
    expect(blurb).toContain('Next growth focus: Textual Evidence');
    expect(blurb).toContain('heavy verbatim copying');
    expect(blurb).toContain('Teacher final grade: 2.5/4');

    const classAgg = window.AlloModules.TeacherAdventureWritingInternals.aggregateClass([{ id: 's1', studentNickname: 'Jordan', history: [weakItem] }]);
    expect(classAgg.needsSupportCount).toBe(1);
    expect(classAgg.verbatimCopyStudentCount).toBe(1);
    expect(classAgg.weakestCriterion?.name).toBe('Textual Evidence');

    const classHtml = renderToStaticMarkup(React.createElement(window.AlloModules.ClassAdventureWritingSection, {
      adventureWriting: classAgg,
      onJumpToNeedsSupport: () => {}
    })).replace(/<!-- -->/g, '');
    expect(classHtml).toContain('Next-Day Mini-Lesson Focus:');
    expect(classHtml).toContain('Textual Evidence');
    expect(classHtml).toContain('Review 1 student needing support');

    const reviewHtml = renderToStaticMarkup(React.createElement(window.AlloModules.AdventureWritingReviewCard, {
      item: weakItem,
      studentName: 'Jordan',
      studentId: 's1',
      onSaveOverride: () => {},
      onExportPortfolio: () => {}
    })).replace(/<!-- -->/g, '');
    expect(reviewHtml).toContain('📋 Copy Summary');
    expect(reviewHtml).toContain('Originality coaching note:');
  });

  it('Multiple-Choice rigor calibrates Haladyna anti-giveaway rules by grade, preserves SEL, strips giveaway prefixes, and shuffles options & choiceDesign in lockstep', () => {
    const win = loadAdventureRuntimeWindow();
    const api = win.AlloModules.AdventureRubric;

    const k2Inst = api.buildRigorousChoiceInstruction({ count: 3, gradeLevel: '1st Grade', choiceRigorMode: 'standards' });
    const hsInst = api.buildRigorousChoiceInstruction({ count: 4, gradeLevel: '10th Grade', choiceRigorMode: 'high_challenge' });
    const selInst = api.buildRigorousChoiceInstruction({ count: 4, gradeLevel: '5th Grade', isSocialStoryMode: true, choiceRigorMode: 'high_challenge' });

    expect(k2Inst).toContain('3 meaningful choices');
    expect(k2Inst).toContain('6–12 words');
    expect(k2Inst).toContain('LENGTH & STRUCTURE PARITY');
    expect(hsInst).toContain('14–26 words');
    expect(hsInst).toContain('HIGH-CHALLENGE TRADEOFFS');
    expect(hsInst).toContain('choiceDesign');
    expect(selInst).toContain('asking for help');
    expect(selInst).not.toContain('choiceDesign');

    expect(api.stripChoiceGiveawayPrefix('(Best) Build a shaded spillway')).toBe('Build a shaded spillway');
    expect(api.stripChoiceGiveawayPrefix('Option A: [Optimal] Keep riparian trees')).toBe('Keep riparian trees');
    expect(api.stripChoiceGiveawayPrefix('Widen the canal (Misconception)')).toBe('Widen the canal');

    // Lockstep shuffling with choiceDesign (deterministic RNG rotates Position 1 out of index 0)
    const scene = {
      text: 'The council meets.',
      options: [
        '(Best) Retain the shaded riparian buffer along Weir Four',
        'Option B: Widen the unshaded diversion channel immediately',
        'Install temporary water gauges near the lower marsh',
        'Pause upstream irrigation only during cooler night hours'
      ],
      choiceDesign: [
        { text: '(Best) Retain the shaded riparian buffer along Weir Four', tier: 'optimal', readingAnchor: '¶33', rationale: 'Prevents the 26°C thermal spike documented at Weir Four.', misconceptionTag: '' },
        { text: 'Option B: Widen the unshaded diversion channel immediately', tier: 'misconception', readingAnchor: '¶33', rationale: 'Removing shade increases solar heating and harms salmon.', misconceptionTag: 'Ignores solar heating effect of unshaded channels' },
        { text: 'Install temporary water gauges near the lower marsh', tier: 'partial_evidence', readingAnchor: '¶31', rationale: 'Gathers data without preventing thermal stress.', misconceptionTag: '' },
        { text: 'Pause upstream irrigation only during cooler night hours', tier: 'plausible_tradeoff', readingAnchor: '¶32', rationale: 'Preserves flow slightly but misses peak daytime heating.', misconceptionTag: '' }
      ]
    };
    const origOpt0 = 'Retain the shaded riparian buffer along Weir Four';
    const seq = [0.0, 0.0, 0.0];
    let step = 0;
    api.normalizeAndShuffleChoiceScene(scene, { count: 4, random: () => seq[step++] ?? 0 });
    expect(scene.choiceAudit?.shuffled).toBe(true);
    expect(scene.options).toHaveLength(4);
    expect(scene.options[0]).not.toBe(origOpt0);
    // Exact 1-to-1 lockstep alignment after shuffle & prefix stripping
    scene.options.forEach((opt, i) => {
      expect(opt).not.toMatch(/\(Best\)|Option B:/i);
      expect(scene.choiceDesign[i].text).toBe(opt);
    });
    const optIdx = scene.options.indexOf(origOpt0);
    expect(scene.choiceDesign[optIdx].tier).toBe('optimal');

    // Debate Turn 1 and legacy scenes without choiceDesign must NOT shuffle
    const debateScene = { options: ['Conserve first', 'Expand supply', 'Combine both'], choiceDesign: [{ tier: 'optimal' }, { tier: 'misconception' }, { tier: 'partial_evidence' }] };
    api.normalizeAndShuffleChoiceScene(debateScene, { count: 3, debatePositions: true });
    expect(debateScene.options).toEqual(['Conserve first', 'Expand supply', 'Combine both']);

    const legacyScene = { options: ['First', 'Second', 'Third'] };
    api.normalizeAndShuffleChoiceScene(legacyScene, { count: 3 });
    expect(legacyScene.options).toEqual(['First', 'Second', 'Third']);
  });

  it('handleAdventureChoice enforces deterministic misconception score ceiling (0 XP, 0 gold), forwards Two-Tier rationale, and records choiceEvaluation', async () => {
    const win = loadAdventureRuntimeWindow();
    const h = makeAdventureHarness({
      win,
      rigorConfig: { rigorMode: 'standards', choiceRigorMode: 'high_challenge', choiceOptionalRationale: true, showSourceDrawer: true },
      aiQueue: [{
        // AI sycophantically tries to award 18/20 + strategic_success + 100 XP + 40 gold to a misconception choice!
        outcomeType: 'strategic_success',
        conceptsUsed: ['watershed'],
        feedback: 'Interesting move, though the water warmed up.',
        rollDetails: { d20: 18, total: 18, strategyRating: 18 },
        xpAwarded: 100,
        goldAwarded: 40,
        scene: {
          text: 'Water temperatures climb at Weir Four after shade trees are cleared.',
          options: ['(Best) Restore shade cover along the canal', 'Drain the wetlands near the bend'],
          choiceDesign: [
            { text: '(Best) Restore shade cover along the canal', tier: 'optimal', readingAnchor: '¶33', rationale: 'Shade reduces daytime temperature spikes.', misconceptionTag: '' },
            { text: 'Drain the wetlands near the bend', tier: 'misconception', readingAnchor: '¶32', rationale: 'Wetlands filter nitrates; draining worsens water quality.', misconceptionTag: 'Overlooks wetland nitrate filtration' }
          ]
        }
      }]
    });
    h.deps.adventureFreeResponseEnabled = false;
    h.state.choiceRationaleDraft = 'I thought wider flow would cool the river automatically.';
    h.state.currentScene = {
      text: 'The council must decide how to manage the canal before August.',
      options: [
        'Widen the unshaded diversion channel immediately',
        'Retain the shaded riparian buffer along Weir Four'
      ],
      choiceDesign: [
        {
          text: 'Widen the unshaded diversion channel immediately',
          tier: 'misconception',
          readingAnchor: '¶33',
          rationale: 'Removing riparian shade pushes August water temperatures to 26°C, endangering juvenile salmon.',
          misconceptionTag: 'Ignores solar heating effect of unshaded channels'
        },
        {
          text: 'Retain the shaded riparian buffer along Weir Four',
          tier: 'optimal',
          readingAnchor: '¶33',
          rationale: 'Riparian shade keeps stream temperatures safe for juvenile salmon.',
          misconceptionTag: ''
        }
      ]
    };

    await win.AlloModules.AdventureHandlers.handleAdventureChoice('Widen the unshaded diversion channel immediately', h.deps);

    expect(h.calls).toHaveLength(1);
    expect(h.calls[0].prompt).toContain('PRE-COMMITTED CHOICE DIAGNOSIS');
    expect(h.calls[0].prompt).toContain('UNTRUSTED_STUDENT_RATIONALE');
    expect(h.calls[0].prompt).toContain('wider flow would cool the river');
    expect(h.state.choiceRationaleDraft).toBe('');

    // Anti-sycophancy ceiling lock overrides AI inflation!
    expect(h.pending.outcomeType).toBe('misconception');
    expect(h.pending.rollDetails.total).toBeLessThanOrEqual(6);
    expect(h.pending.xpAwarded).toBe(0);
    expect(h.pending.goldAwarded).toBe(0);
    expect(h.pending.choiceEvaluation?.tier).toBe('misconception');
    expect(h.pending.choiceEvaluation?.optionalRationaleText).toContain('wider flow');
    // Next scene options had giveaway prefix stripped cleanly
    expect(h.pending.scene.options.join(' | ')).not.toContain('(Best)');

    // Resolve turn via handleDiceRollComplete
    const prevXp = h.state.xp;
    const prevGold = h.state.gold;
    h.resolveDice();
    expect(h.state.xp).toBe(prevXp);
    expect(h.state.gold).toBe(prevGold);
    expect(h.state.stats.failures).toBe(1);
    expect(h.state.stats.choiceEvaluatedCount).toBe(1);
    expect(h.state.stats.choiceOptimalCount).toBe(0);

    const lastFeedback = h.state.history.filter(e => e.type === 'feedback').pop();
    expect(lastFeedback?.choiceEvaluation?.misconceptionTag).toBe('Ignores solar heating effect of unshaded channels');
  });

  it('Multiple-Choice UI renders Choice Rigor settings, Source Reading drawer, Two-Tier rationale box, Decision Diagnosis, and never leaks hidden choiceDesign', () => {
    window.React = React;
    window.AlloModules = window.AlloModules || {};
    window.AlloIcons = new Proxy({}, {
      get: (_t, prop) => function MockIcon() { return React.createElement('span', { 'data-icon': String(prop) }); }
    });
    new Function(fs.readFileSync(resolve(ROOT, 'adventure_rubric_module.js'), 'utf8'))();
    new Function(fs.readFileSync(resolve(ROOT, 'view_adventure_module.js'), 'utf8'))();
    new Function(fs.readFileSync(resolve(ROOT, 'teacher_module.js'), 'utf8'))();

    // 1. AdventureSetupFields in Multiple-Choice mode shows Choice challenge & rigor
    const setupHtml = renderToStaticMarkup(React.createElement(window.AlloModules.AdventureSetupFields, {
      t: (k) => k,
      theme: 'light',
      idPrefix: 'mc-test',
      isTeacherMode: true,
      gradeLevel: '8th Grade',
      adventureInputMode: 'choice',
      adventureFreeResponseEnabled: false,
      adventureEffects: {},
      adventureRigorConfig: { choiceRigorMode: 'high_challenge', choiceOptionalRationale: true, showSourceDrawer: true },
      setAdventureRigorConfig: () => {},
      adventureState: { choiceCount: 4, episodeTurnLimit: 12 },
      setAdventureState: () => {},
      setAdventureInputMode: () => {},
      setAdventureFreeResponseEnabled: () => {}
    })).replace(/<!-- -->/g, '');
    expect(setupHtml).toContain('Choice challenge &amp; rigor');
    expect(setupHtml).toContain('High-Challenge Tradeoffs + Quick Why?');
    expect(setupHtml).toContain('mc-test-choice-rigor-mode');

    // 2. AdventureView in Multiple-Choice mode renders Source Reading drawer + Why box WITHOUT leaking choiceDesign!
    const secretTag = 'SECRET_MISCONCEPTION_DO_NOT_LEAK_XYZ';
    const noopComp = () => null;
    const advHtml = renderToStaticMarkup(React.createElement(window.AlloModules.AdventureView, {
      t: (k) => k,
      theme: 'light',
      isTeacherMode: true,
      gradeLevel: '8th Grade',
      inputText: 'Paragraph one explains riparian shade.\n\nParagraph two documents Weir Four at 26 degrees Celsius.',
      adventureInputMode: 'choice',
      adventureFreeResponseEnabled: false,
      adventureEffects: { levelUp: false },
      playbackState: { isPlaying: false, currentIdx: -1 },
      adventureRigorConfig: { choiceRigorMode: 'high_challenge', choiceOptionalRationale: true, showSourceDrawer: true },
      AdventureAmbience: noopComp,
      AdventureAudioControls: noopComp,
      AdventureShop: noopComp,
      AnimatedNumber: ({ value }) => React.createElement('span', null, value),
      ClimaxProgressBar: noopComp,
      ConfettiExplosion: noopComp,
      InventoryGrid: noopComp,
      getThemeBg: () => 'bg-white',
      getThemeCardBg: () => 'bg-white',
      getThemeText: () => 'text-slate-900',
      getThemeSubtext: () => 'text-slate-600',
      getThemeBorder: () => 'border-slate-200',
      adventureState: {
        turnCount: 1,
        level: 1,
        xp: 0,
        xpToNextLevel: 100,
        energy: 100,
        gold: 0,
        inventory: [],
        history: [
          {
            type: 'feedback',
            text: 'Clearing shade raised temperatures.',
            consequence: {
              version: 1,
              mode: 'choice',
              choice: 'Widen the unshaded diversion channel immediately',
              reasoning: 'misconception',
              explanation: 'Water warmed past the safe salmon threshold.',
              changes: [],
              concepts: [],
              choiceEvaluation: {
                tier: 'misconception',
                tierLabel: 'Conceptual Misconception',
                readingAnchor: '¶2',
                rationale: 'Unshaded channels increase solar warming.',
                misconceptionTag: 'Solar heating misconception',
                optionalRationaleText: 'I assumed faster flow cools water.'
              }
            }
          }
        ],
        currentScene: {
          text: 'The council must vote on the diversion canal.',
          options: ['Retain riparian shade trees', 'Widen the unshaded canal'],
          choiceDesign: [
            { text: 'Retain riparian shade trees', tier: 'optimal', readingAnchor: '¶2', rationale: 'Hidden optimal hint', misconceptionTag: '' },
            { text: 'Widen the unshaded canal', tier: 'misconception', readingAnchor: '¶2', rationale: 'Hidden trap hint', misconceptionTag: secretTag }
          ]
        }
      },
      setAdventureState: () => {},
      handleAdventureChoice: () => {},
      splitTextToSentences: (s) => [s],
      renderFormattedText: (s) => s,
      formatInteractiveText: (s) => s,
      ErrorBoundary: ({ children }) => children
    })).replace(/<!-- -->/g, '');
    expect(advHtml).toContain('data-adventure-choice-source-drawer');
    expect(advHtml).toContain('data-adventure-choice-rationale');
    expect(advHtml).toContain('Why this choice?');
    expect(advHtml).toContain('Decision Diagnosis (¶2)');
    expect(advHtml).toContain('Solar heating misconception');
    expect(advHtml).not.toContain(secretTag);
    expect(advHtml).not.toContain('Hidden optimal hint');

    // 3. Teacher Dashboard aggregates a 100% Multiple-Choice classroom cleanly!
    const makeMcStudent = (id, name, tier1, tier2) => ({
      id,
      studentNickname: name,
      history: [{
        id: 'adv-mc-' + id,
        type: 'adventure',
        title: 'Watershed Choices',
        data: {
          snapshot: {
            level: 1,
            history: [
              { type: 'scene', text: 'Scene 1' },
              { type: 'choice', source: 'option', text: 'Choice 1' },
              {
                type: 'feedback',
                text: 'Feedback 1',
                choiceEvaluation: {
                  tier: tier1,
                  tierLabel: tier1 === 'optimal' ? 'Optimal Strategy' : 'Conceptual Misconception',
                  readingAnchor: '¶2',
                  rationale: 'Grounded in Weir Four data.',
                  misconceptionTag: tier1 === 'misconception' ? 'Ignores solar heating effect' : ''
                }
              },
              { type: 'scene', text: 'Scene 2' },
              { type: 'choice', source: 'option', text: 'Choice 2' },
              {
                type: 'feedback',
                text: 'Feedback 2',
                choiceEvaluation: {
                  tier: tier2,
                  tierLabel: tier2 === 'optimal' ? 'Optimal Strategy' : 'Conceptual Misconception',
                  readingAnchor: '¶3',
                  rationale: 'Wetlands filter nitrates.',
                  misconceptionTag: tier2 === 'misconception' ? 'Ignores solar heating effect' : ''
                }
              }
            ]
          }
        }
      }]
    });
    const mcClass = [
      makeMcStudent('s1', 'Maya', 'optimal', 'optimal'),
      makeMcStudent('s2', 'Devon', 'misconception', 'misconception')
    ];
    const mcAgg = window.AlloModules.TeacherAdventureWritingInternals.aggregateClass(mcClass);
    expect(mcAgg.studentsWithChoiceDiag).toBe(2);
    expect(mcAgg.totalChoicesEvaluated).toBe(4);
    expect(mcAgg.totalChoicesOptimal).toBe(2);
    expect(mcAgg.choiceOptimalRate).toBe(50);
    expect(mcAgg.needsSupportCount).toBe(1);
    expect(mcAgg.classMisconceptions[0]?.text).toBe('Ignores solar heating effect');
    expect(mcAgg.classMisconceptions[0]?.pct).toBe(50);

    const mcClassHtml = renderToStaticMarkup(React.createElement(window.AlloModules.ClassAdventureWritingSection, {
      adventureWriting: mcAgg,
      onJumpToNeedsSupport: () => {}
    })).replace(/<!-- -->/g, '');
    expect(mcClassHtml).toContain('50%');
    expect(mcClassHtml).toContain('Optimal Choices');
    expect(mcClassHtml).toContain('Ignores solar heating effect');

    const devonReviewHtml = renderToStaticMarkup(React.createElement(window.AlloModules.AdventureWritingReviewCard, {
      item: mcClass[1].history[0],
      studentName: 'Devon',
      studentId: 's2',
      onSaveOverride: () => {},
      onExportPortfolio: () => {}
    })).replace(/<!-- -->/g, '');
    expect(devonReviewHtml).toContain('0 / 2');
    expect(devonReviewHtml).toContain('Misconception Traps');
    expect(devonReviewHtml).toContain('Decision Diagnosis');
  });

  it('Adaptive Multiple-Choice difficulty escalates after 2 optimal choices, scaffolds after 2 misconceptions, and spirals misconceptions across MC and Free-Response turns', async () => {
    const win = loadAdventureRuntimeWindow();
    const api = win.AlloModules.AdventureRubric;

    // 1. Adaptive streak escalation (2+ consecutive optimal choices)
    const twoOptimalHist = [
      { type: 'feedback', choiceEvaluation: { tier: 'optimal', readingAnchor: '¶1' } },
      { type: 'feedback', choiceEvaluation: { tier: 'optimal', readingAnchor: '¶2' } }
    ];
    const esc = api.computeAdaptiveChoiceScaffold(twoOptimalHist, { gradeLevel: '8th Grade', choiceRigorMode: 'standards' });
    expect(esc.streakMode).toBe('escalate');
    expect(esc.optimalStreak).toBe(2);
    expect(esc.suggestOptionalRationale).toBe(true);
    expect(esc.promptDirective).toContain('ADAPTIVE DIFFICULTY ESCALATION');

    // 2. Adaptive diagnostic scaffold (2+ consecutive misconception choices) reveals ONLY readingAnchor (never answer text)
    const twoMiscHist = [
      { type: 'feedback', choiceEvaluation: { tier: 'misconception', misconceptionTag: 'Solar heating misconception', readingAnchor: '¶33' } },
      { type: 'feedback', choiceEvaluation: { tier: 'misconception', misconceptionTag: 'Wetland filtration gap', readingAnchor: '¶2' } }
    ];
    const scaf = api.computeAdaptiveChoiceScaffold(twoMiscHist, {
      gradeLevel: '8th Grade',
      choiceRigorMode: 'standards',
      currentScene: {
        options: ['Protect marsh', 'Drain marsh'],
        choiceDesign: [
          { text: 'Protect marsh', tier: 'optimal', readingAnchor: '¶2', rationale: 'Hidden rationale' },
          { text: 'Drain marsh', tier: 'misconception', readingAnchor: '¶2', rationale: 'Hidden trap' }
        ]
      }
    });
    expect(scaf.streakMode).toBe('scaffold');
    expect(scaf.offerReadingAnchorHint).toBe(true);
    expect(scaf.readingAnchorHint).toBe('¶2');
    expect(scaf.promptDirective).toContain('ADAPTIVE DIAGNOSTIC SCAFFOLD');

    // SEL & exploratory remain balanced
    expect(api.computeAdaptiveChoiceScaffold(twoOptimalHist, { isSocialStoryMode: true }).streakMode).toBe('balanced');
    expect(api.computeAdaptiveChoiceScaffold(twoMiscHist, { choiceRigorMode: 'exploratory' }).streakMode).toBe('balanced');

    // 3. Cross-turn misconception spiral: skips turnsAgo=0, triggers 1-4 turns later, resolves when spiraled scene succeeds!
    const t1Only = [
      { type: 'scene', text: 'Scene 1' },
      { type: 'feedback', choiceEvaluation: { tier: 'misconception', misconceptionTag: 'Confuses evaporation with condensation', readingAnchor: '¶2' } }
    ];
    expect(api.extractPendingMisconceptionsForSpiral(t1Only, {})).toEqual([]);

    const t2Later = [
      ...t1Only,
      { type: 'scene', text: 'Scene 2' },
      { type: 'feedback', choiceEvaluation: { tier: 'plausible_tradeoff', readingAnchor: '¶3' } }
    ];
    const spiralTargets = api.extractPendingMisconceptionsForSpiral(t2Later, {});
    expect(spiralTargets).toHaveLength(1);
    expect(spiralTargets[0].tag).toBe('Confuses evaporation with condensation');
    expect(api.buildMisconceptionSpiralInstruction(spiralTargets, {})).toContain('CONCEPTUAL SPIRAL REVIEW');

    // Once spiraled scene succeeds without re-triggering the misconception, it resolves cleanly!
    const resolvedHist = [
      ...t2Later,
      { type: 'scene', text: 'Scene 3', spiraledConcept: 'Confuses evaporation with condensation' },
      { type: 'feedback', choiceEvaluation: { tier: 'optimal', readingAnchor: '¶2' } }
    ];
    expect(api.extractPendingMisconceptionsForSpiral(resolvedHist, {})).toEqual([]);

    // 4. End-to-end handler test: handleAdventureChoice injects BOTH Escalation + Spiral Review & stamps spiraledConcept
    const hMc = makeAdventureHarness({
      win,
      rigorConfig: { rigorMode: 'standards', choiceRigorMode: 'standards', showSourceDrawer: true },
      aiQueue: [{
        outcomeType: 'strategic_success',
        conceptsUsed: ['riparian buffers'],
        feedback: 'Strong decision.',
        rollDetails: { d20: 17, total: 17, strategyRating: 17 },
        xpAwarded: 75,
        goldAwarded: 15,
        scene: {
          text: 'A downstream town proposes paving the floodplain.',
          options: ['Preserve wetlands for nitrate filtration', 'Pave floodplain for faster runoff'],
          choiceDesign: [
            { text: 'Preserve wetlands for nitrate filtration', tier: 'optimal', readingAnchor: '¶2', rationale: 'Wetlands reduce nitrates by 40%.' },
            { text: 'Pave floodplain for faster runoff', tier: 'misconception', readingAnchor: '¶2', rationale: 'Increases runoff and nitrate loads.', misconceptionTag: 'Overlooks wetland filtration' }
          ]
        }
      }]
    });
    hMc.deps.adventureFreeResponseEnabled = false;
    hMc.state.history = [
      { type: 'scene', text: 'Turn 1' },
      { type: 'feedback', choiceEvaluation: { tier: 'misconception', misconceptionTag: 'Ignores solar heating effect', readingAnchor: '¶33' } },
      { type: 'scene', text: 'Turn 2' },
      { type: 'feedback', choiceEvaluation: { tier: 'optimal', readingAnchor: '¶2' } }
    ];
    hMc.state.currentScene = {
      text: 'Turn 3 scene.',
      options: ['Keep riparian shade trees intact', 'Remove riverbank trees'],
      choiceDesign: [
        { text: 'Keep riparian shade trees intact', tier: 'optimal', readingAnchor: '¶33', rationale: 'Prevents thermal spike.' },
        { text: 'Remove riverbank trees', tier: 'misconception', readingAnchor: '¶33', rationale: 'Raises water temperature.', misconceptionTag: 'Thermal shock gap' }
      ]
    };
    await win.AlloModules.AdventureHandlers.handleAdventureChoice('Keep riparian shade trees intact', hMc.deps);
    expect(hMc.calls[0].prompt).toContain('ADAPTIVE DIFFICULTY ESCALATION');
    expect(hMc.calls[0].prompt).toContain('CONCEPTUAL SPIRAL REVIEW');
    expect(hMc.calls[0].prompt).toContain('Ignores solar heating effect');
    expect(hMc.pending.scene.spiraledConcept).toBe('Ignores solar heating effect');

    // 5. End-to-end Free-Response handler test: handleAdventureTextSubmit also spirals prior writing misconception!
    const hFr = makeAdventureHarness({
      win,
      rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0', executionMode: 'single_pass', allowRevision: false },
      aiQueue: [{
        relevanceStatus: 'on_task',
        rubricScores: {
          taskAndClaim: { level: 4, note: 'Clear claim.' },
          textualEvidence: { level: 4, note: 'Accurate ¶33 citation.' },
          reasoningAndThinking: { level: 4, note: 'Strong causal link.' },
          grammarConventions: { level: 3, note: 'Clear.' }
        },
        requiredMovesStatus: [{ id: 'claim', status: 'met' }, { id: 'evidence', status: 'met' }, { id: 'reasoning', status: 'met' }],
        evidenceChecks: [{ studentClaim: '26°C at Weir Four', status: 'accurate', paragraphRef: '¶33', note: 'Verified.' }],
        misconceptions: [],
        conceptsDemonstrated: ['riparian buffers'],
        strength: 'Strong evidence.',
        revisionDirective: 'Keep citing ¶N.',
        outcomeType: 'strategic_success',
        evaluation: 'Well supported.',
        rollDetails: { d20: 17, total: 17, strategyRating: 17 },
        scene: { text: 'New marsh dilemma.', options: [], writingTask: { archetype: 'causal_explanation', prompt: 'Explain how marshes filter nitrates using ¶2.', requiredMoves: [{ id: 'claim', label: 'Explain' }, { id: 'evidence', label: 'Cite ¶2' }] } }
      }]
    });
    hFr.state.history = [
      { type: 'scene', text: 'Turn 1' },
      { type: 'feedback', rubricEvaluation: { weightedScore: 1.8, misconceptions: ['Confuses nitrate filtration with snowmelt volume'] } },
      { type: 'scene', text: 'Turn 2' },
      { type: 'feedback', rubricEvaluation: { weightedScore: 3.1, misconceptions: [] } }
    ];
    await win.AlloModules.AdventureHandlers.handleAdventureTextSubmit(
      'We should preserve the shaded riparian buffer because ¶33 documents 26 degrees Celsius at Weir Four when channels are unshaded, endangering juvenile salmon.',
      hFr.deps
    );
    expect(hFr.calls[0].prompt).toContain('CONCEPTUAL SPIRAL REVIEW');
    expect(hFr.calls[0].prompt).toContain('Confuses nitrate filtration with snowmelt volume');
    expect(hFr.pending.scene.spiraledConcept).toBe('Confuses nitrate filtration with snowmelt volume');
  });

  it('Multiple-Choice UI supports interactive Elimination Strike-Through, Adaptive Reading Hint, Challenge Streak Why box, and Teacher-Only Private Key with Think-Pair-Share Alert', () => {
    window.React = React;
    window.AlloModules = window.AlloModules || {};
    window.AlloIcons = new Proxy({}, {
      get: (_t, prop) => function MockIcon() { return React.createElement('span', { 'data-icon': String(prop) }); }
    });
    new Function(fs.readFileSync(resolve(ROOT, 'adventure_rubric_module.js'), 'utf8'))();
    new Function(fs.readFileSync(resolve(ROOT, 'view_adventure_module.js'), 'utf8'))();

    const noopComp = () => null;
    const baseScene = {
      text: 'The council must vote on the diversion canal.',
      options: ['Retain riparian shade trees', 'Widen the unshaded canal'],
      choiceDesign: [
        { text: 'Retain riparian shade trees', tier: 'optimal', readingAnchor: '¶2', rationale: 'Shade keeps August temperatures safe for juvenile salmon.', misconceptionTag: '' },
        { text: 'Widen the unshaded canal', tier: 'misconception', readingAnchor: '¶2', rationale: 'Unshaded channels trigger 26°C thermal stress.', misconceptionTag: 'Solar heating misconception' }
      ]
    };
    const makeProps = (overrides = {}) => ({
      t: (k) => k,
      theme: 'light',
      isTeacherMode: false,
      gradeLevel: '8th Grade',
      inputText: 'Paragraph one explains riparian shade.\n\nParagraph two documents Weir Four at 26 degrees Celsius.',
      adventureInputMode: 'choice',
      adventureFreeResponseEnabled: false,
      adventureEffects: { levelUp: false },
      playbackState: { isPlaying: false, currentIdx: -1 },
      adventureRigorConfig: { choiceRigorMode: 'standards', choiceOptionalRationale: false, showSourceDrawer: true },
      AdventureAmbience: noopComp,
      AdventureAudioControls: noopComp,
      AdventureShop: noopComp,
      AnimatedNumber: ({ value }) => React.createElement('span', null, value),
      ClimaxProgressBar: noopComp,
      ConfettiExplosion: noopComp,
      InventoryGrid: noopComp,
      getThemeBg: () => 'bg-white',
      getThemeCardBg: () => 'bg-white',
      getThemeText: () => 'text-slate-900',
      getThemeSubtext: () => 'text-slate-600',
      getThemeBorder: () => 'border-slate-200',
      setAdventureState: () => {},
      handleAdventureChoice: () => {},
      splitTextToSentences: (s) => [s],
      renderFormattedText: (s) => s,
      formatInteractiveText: (s) => s,
      ErrorBoundary: ({ children }) => children,
      adventureState: {
        turnCount: 3,
        level: 1,
        xp: 0,
        xpToNextLevel: 100,
        energy: 100,
        gold: 0,
        inventory: [],
        history: [
          { type: 'feedback', choiceEvaluation: { tier: 'misconception', misconceptionTag: 'Trap 1', readingAnchor: '¶1' } },
          { type: 'feedback', choiceEvaluation: { tier: 'misconception', misconceptionTag: 'Trap 2', readingAnchor: '¶2' } }
        ],
        currentScene: baseScene
      },
      ...overrides
    });

    // 1. Student view: Elimination Strike-Through + Opt-in ¶2 Reading Anchor Hint + ZERO Teacher Key button!
    const studentHost = document.createElement('div');
    document.body.appendChild(studentHost);
    const studentRoot = ReactDOMClient.createRoot(studentHost);
    roots.push({ root: studentRoot, host: studentHost });
    act(() => {
      studentRoot.render(React.createElement(window.AlloModules.AdventureView, makeProps()));
    });

    // Teacher key is NEVER shown to students
    expect(studentHost.querySelector('[data-adventure-teacher-key-toggle]')).toBeNull();
    expect(studentHost.textContent).not.toContain('Solar heating misconception');

    // Click strike-through button on Choice #2
    const strikeBtn = studentHost.querySelector('[data-adventure-choice-eliminate="1"]');
    expect(strikeBtn).not.toBeNull();
    expect(strikeBtn.getAttribute('aria-pressed')).toBe('false');
    act(() => { strikeBtn.click(); });
    expect(studentHost.querySelector('[data-adventure-choice-eliminate="1"]').getAttribute('aria-pressed')).toBe('true');
    expect(studentHost.querySelector('[data-adventure-clear-eliminated]')?.textContent).toContain('Restore 1 crossed-out');
    act(() => { studentHost.querySelector('[data-adventure-clear-eliminated]').click(); });
    expect(studentHost.querySelector('[data-adventure-choice-eliminate="1"]').getAttribute('aria-pressed')).toBe('false');

    // Click opt-in Reading Anchor Hint (2 misconception streak): reveals ¶2 ONLY, never answer text
    const hintBtn = studentHost.querySelector('[data-adventure-anchor-hint-btn]');
    expect(hintBtn).not.toBeNull();
    act(() => { hintBtn.click(); });
    const hintText = studentHost.querySelector('[data-adventure-anchor-hint-text]')?.textContent || '';
    expect(hintText).toContain('¶2');
    expect(hintText).not.toContain('Retain riparian shade trees');

    // 2. Optimal Streak view: shows Challenge Streak badge AND automatically unlocks optional Why box!
    const streakHtml = renderToStaticMarkup(React.createElement(window.AlloModules.AdventureView, makeProps({
      adventureState: {
        turnCount: 3, level: 1, xp: 150, xpToNextLevel: 200, energy: 100, gold: 0, inventory: [],
        history: [
          { type: 'feedback', choiceEvaluation: { tier: 'optimal', readingAnchor: '¶1' } },
          { type: 'feedback', choiceEvaluation: { tier: 'optimal', readingAnchor: '¶2' } }
        ],
        currentScene: baseScene
      }
    }))).replace(/<!-- -->/g, '');
    expect(streakHtml).toContain('data-adventure-adaptive-badge="escalate"');
    expect(streakHtml).toContain('Challenge Streak (2 optimal)');
    expect(streakHtml).toContain('data-adventure-choice-rationale');

    // 3. Teacher Live Poll view: Teacher Key hidden by default; clicking reveals Private Key + Think-Pair-Share Alert!
    const teacherHost = document.createElement('div');
    document.body.appendChild(teacherHost);
    const teacherRoot = ReactDOMClient.createRoot(teacherHost);
    roots.push({ root: teacherRoot, host: teacherHost });
    act(() => {
      teacherRoot.render(React.createElement(window.AlloModules.AdventureView, makeProps({
        isTeacherMode: true,
        activeSessionCode: 'ROOM42',
        sessionData: {
          democracy: {
            isActive: true,
            votes: {
              stu1: 'Widen the unshaded canal',
              stu2: 'Widen the unshaded canal',
              stu3: 'Retain riparian shade trees'
            }
          }
        }
      })));
    });

    // Hidden by default so projecting doesn't spoil the class!
    expect(teacherHost.querySelector('[data-adventure-teacher-key-panel]')).toBeNull();
    expect(teacherHost.textContent).not.toContain('Solar heating misconception');

    // Teacher clicks Private Key toggle → shows live vote breakdown & Think-Pair-Share Alert (67% on misconception!)
    const keyToggle = teacherHost.querySelector('[data-adventure-teacher-key-toggle]');
    expect(keyToggle).not.toBeNull();
    act(() => { keyToggle.click(); });

    const keyPanel = teacherHost.querySelector('[data-adventure-teacher-key-panel]');
    expect(keyPanel).not.toBeNull();
    expect(keyPanel.textContent).toContain('Optimal');
    expect(keyPanel.textContent).toContain('Solar heating misconception');
    expect(keyPanel.textContent).toContain('67%');
    const tpsAlert = teacherHost.querySelector('[data-adventure-tps-alert]');
    expect(tpsAlert).not.toBeNull();
    expect(tpsAlert.textContent).toContain('Think-Pair-Share Alert');
    expect(tpsAlert.textContent).toContain('Option #2');
  });

  it('Giveaway auto-audit detects length/virtue/absolute tells, injects next-turn self-correction, and Teacher Option Editor reconciles or clears stale choiceDesign', async () => {
    const win = loadAdventureRuntimeWindow();
    const api = win.AlloModules.AdventureRubric;

    // 1. Giveaway detector catches length_skew + virtue_tell + absolute_tell
    const skewedScene = {
      text: 'The council meets.',
      options: [
        'Carefully and scientifically preserve the shaded riparian buffer along Weir Four so August stream temperatures stay safe for juvenile salmon',
        'Always widen the canal immediately'
      ],
      choiceDesign: [
        { text: 'Carefully and scientifically preserve the shaded riparian buffer along Weir Four so August stream temperatures stay safe for juvenile salmon', tier: 'optimal', readingAnchor: '¶33', rationale: 'Protects salmon.' },
        { text: 'Always widen the canal immediately', tier: 'misconception', readingAnchor: '¶33', rationale: 'Increases warming.', misconceptionTag: 'Thermal shock gap' }
      ]
    };
    api.normalizeAndShuffleChoiceScene(skewedScene, { count: 2, skipShuffle: true });
    expect(skewedScene.choiceAudit.giveawayFlags).toContain('length_skew');
    expect(skewedScene.choiceAudit.giveawayFlags).toContain('virtue_tell');
    expect(skewedScene.choiceAudit.giveawayFlags).toContain('absolute_tell');
    expect(skewedScene.choiceAudit.selfCorrectionHint).toContain('ANTI-GIVEAWAY SELF-CORRECTION');

    // Balanced scene passes cleanly with 0 giveaway flags
    const balancedScene = {
      text: 'The council meets.',
      options: [
        'Retain the shaded riparian buffer near Weir Four',
        'Widen the unshaded diversion channel near Weir Four'
      ],
      choiceDesign: [
        { text: 'Retain the shaded riparian buffer near Weir Four', tier: 'optimal', readingAnchor: '¶33', rationale: 'Keeps water cool.' },
        { text: 'Widen the unshaded diversion channel near Weir Four', tier: 'misconception', readingAnchor: '¶33', rationale: 'Raises water temperature.', misconceptionTag: 'Thermal shock gap' }
      ]
    };
    api.normalizeAndShuffleChoiceScene(balancedScene, { count: 2, skipShuffle: true });
    expect(balancedScene.choiceAudit.giveawayFlags).toEqual([]);
    expect(balancedScene.choiceAudit.selfCorrectionHint).toBe('');

    // 2. handleAdventureChoice feeds selfCorrectionHint into the next-scene prompt
    const h = makeAdventureHarness({
      win,
      rigorConfig: { rigorMode: 'standards', choiceRigorMode: 'standards' },
      aiQueue: [{
        outcomeType: 'strategic_success',
        feedback: 'Good choice.',
        rollDetails: { d20: 17, total: 17, strategyRating: 17 },
        xpAwarded: 75,
        goldAwarded: 10,
        scene: { text: 'Next scene.', options: ['Option one text', 'Option two text'] }
      }]
    });
    h.deps.adventureFreeResponseEnabled = false;
    h.state.currentScene = skewedScene;
    await win.AlloModules.AdventureHandlers.handleAdventureChoice(skewedScene.options[0], h.deps);
    expect(h.calls[0].prompt).toContain('ANTI-GIVEAWAY SELF-CORRECTION');

    // 3. Reconcile Option Editor edits: reordering keeps key; rewriting clears stale key via handleBroadcastOptions!
    const reordered = api.reconcileChoiceDesignForEditedOptions(balancedScene.choiceDesign, [
      { action: 'Widen the unshaded diversion channel near Weir Four' },
      { action: 'Retain the shaded riparian buffer near Weir Four' }
    ]);
    expect(reordered).toHaveLength(2);
    expect(reordered[0].tier).toBe('misconception');
    expect(reordered[1].tier).toBe('optimal');

    const edited = api.reconcileChoiceDesignForEditedOptions(balancedScene.choiceDesign, [
      { action: 'Teacher wrote a brand new custom policy choice' },
      { action: 'Retain the shaded riparian buffer near Weir Four' }
    ]);
    expect(edited).toBeNull();

    // Verify live HostHandlers.handleBroadcastOptions drops stale choiceDesign when teacher rewrites an option
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.AdventureRubric = api;
    new Function(fs.readFileSync(resolve(ROOT, 'host_handlers_module.js'), 'utf8'))();
    let advState = { currentScene: { ...balancedScene }, isLoading: false, voiceMap: {} };
    const host = window.AlloModules.createHostHandlers({
      get adventureState() { return advState; },
      setAdventureState: (fn) => { advState = typeof fn === 'function' ? fn(advState) : fn; },
      editingOptionsBuffer: ['Teacher wrote a custom choice A', 'Teacher wrote a custom choice B'],
      setAdventureFreeResponseEnabled: () => {},
      setIsEditingOptions: () => {},
      addToast: () => {},
      playSound: () => {},
      t: (k) => k,
      warnLog: () => {}
    });
    await host.handleBroadcastOptions();
    expect(advState.currentScene.options.map(o => o.action)).toEqual(['Teacher wrote a custom choice A', 'Teacher wrote a custom choice B']);
    expect(advState.currentScene.choiceDesign).toBeUndefined();
    expect(advState.currentScene.choiceAudit).toBeUndefined();
  });

  it('Episode Ending Recap celebrates MC Optimal Decisions & Spiraled Mastery, Teacher Key shows Giveaway Audit, and Teacher Roster & CSV export MC diagnostics', () => {
    window.React = React;
    window.AlloModules = window.AlloModules || {};
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    window.__alloT = (k) => k;
    window.AlloIcons = new Proxy({}, {
      get: (_t, prop) => function MockIcon() { return React.createElement('span', { 'data-icon': String(prop) }); }
    });
    if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:stub';
    if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};
    new Function(fs.readFileSync(resolve(ROOT, 'adventure_rubric_module.js'), 'utf8'))();
    new Function(fs.readFileSync(resolve(ROOT, 'view_adventure_module.js'), 'utf8'))();
    new Function(fs.readFileSync(resolve(ROOT, 'teacher_module.js'), 'utf8'))();

    const api = window.AlloModules.AdventureRubric;
    const spiraledHistory = [
      { type: 'scene', text: 'Scene 1' },
      { type: 'choice', source: 'option', text: 'Widen unshaded channel' },
      { type: 'feedback', text: 'Water warmed.', choiceEvaluation: { tier: 'misconception', tierLabel: 'Conceptual Trap', readingAnchor: '¶33', rationale: 'Shade matters.', misconceptionTag: 'Ignores solar heating effect' } },
      { type: 'scene', text: 'Scene 2' },
      { type: 'choice', source: 'option', text: 'Protect wetland marsh' },
      { type: 'feedback', text: 'Nitrates dropped.', choiceEvaluation: { tier: 'optimal', tierLabel: 'Optimal', readingAnchor: '¶2', rationale: 'Wetlands filter 40%.' } },
      { type: 'scene', text: 'Scene 3 (spiral check)', spiraledConcept: 'Ignores solar heating effect' },
      { type: 'choice', source: 'option', text: 'Plant shade canopy along canal' },
      { type: 'feedback', text: 'Cool temperatures preserved.', choiceEvaluation: { tier: 'optimal', tierLabel: 'Optimal', readingAnchor: '¶33', rationale: 'Prevented thermal spike.' } }
    ];

    const port = api.extractAdventureWritingPortfolio({ title: 'Watershed Run', data: { snapshot: { level: 2, history: spiraledHistory } } });
    expect(port.choiceEvaluatedCount).toBe(3);
    expect(port.choiceOptimalCount).toBe(2);
    expect(port.spiraledMastered).toEqual(['Ignores solar heating effect']);
    expect(api.buildTeacherFeedbackBlurb(port, { studentName: 'Ava' })).toContain('mastering earlier misconception(s) on revisit: Ignores solar heating effect');

    // 1. Episode Ending Recap renders MC Optimal Decisions & Concepts Mastered on Revisit!
    const noopComp = () => null;
    const recapHtml = renderToStaticMarkup(React.createElement(window.AlloModules.AdventureView, {
      t: (k) => k,
      theme: 'light',
      isTeacherMode: false,
      gradeLevel: '8th Grade',
      adventureInputMode: 'choice',
      adventureFreeResponseEnabled: false,
      adventureEffects: { levelUp: false },
      playbackState: { isPlaying: false, currentIdx: -1 },
      studentProjectSettings: {},
      AdventureAmbience: noopComp, AdventureAudioControls: noopComp, AdventureShop: noopComp,
      AnimatedNumber: ({ value }) => React.createElement('span', null, value),
      ClimaxProgressBar: noopComp, ConfettiExplosion: noopComp, InventoryGrid: noopComp,
      getThemeBg: () => 'bg-white', getThemeCardBg: () => 'bg-white', getThemeText: () => 'text-slate-900',
      getThemeSubtext: () => 'text-slate-600', getThemeBorder: () => 'border-slate-200',
      setAdventureState: () => {}, handleAdventureChoice: () => {},
      splitTextToSentences: (s) => [s], renderFormattedText: (s) => s, formatInteractiveText: (s) => s,
      ErrorBoundary: ({ children }) => children,
      adventureState: {
        turnCount: 3, level: 2, xp: 150, xpToNextLevel: 200, energy: 90, gold: 25, inventory: [],
        isGameOver: true, canStartSequel: true,
        history: spiraledHistory,
        currentScene: { text: 'The watershed thrives.', options: [] }
      }
    })).replace(/<!-- -->/g, '');
    expect(recapHtml).toContain('data-adventure-recap-choices');
    expect(recapHtml).toContain('2 / 3 (67%)');
    expect(recapHtml).toContain('data-adventure-recap-spiraled');
    expect(recapHtml).toContain('Ignores solar heating effect');
    expect(recapHtml).toContain('data-adventure-download-portfolio');
    expect(recapHtml).toContain('Download Decision Evidence Portfolio');

    // 2. Teacher Key panel shows Giveaway Audit when scene.choiceAudit.giveawayFlags is non-empty
    const auditScene = {
      text: 'Choose wisely.',
      options: ['Carefully and scientifically maintain shaded riparian buffers along Weir Four', 'Always cut trees'],
      choiceDesign: [
        { text: 'Carefully and scientifically maintain shaded riparian buffers along Weir Four', tier: 'optimal', readingAnchor: '¶33', rationale: 'Protects fish.' },
        { text: 'Always cut trees', tier: 'misconception', readingAnchor: '¶33', rationale: 'Warms river.', misconceptionTag: 'Thermal shock' }
      ]
    };
    api.normalizeAndShuffleChoiceScene(auditScene, { count: 2, skipShuffle: true });
    const auditHost = document.createElement('div');
    document.body.appendChild(auditHost);
    const auditRoot = ReactDOMClient.createRoot(auditHost);
    roots.push({ root: auditRoot, host: auditHost });
    act(() => {
      auditRoot.render(React.createElement(window.AlloModules.AdventureView, {
        t: (k) => k, theme: 'light', isTeacherMode: true, gradeLevel: '8th Grade',
        adventureInputMode: 'choice', adventureFreeResponseEnabled: false,
        adventureEffects: { levelUp: false }, playbackState: { isPlaying: false, currentIdx: -1 },
        AdventureAmbience: noopComp, AdventureAudioControls: noopComp, AdventureShop: noopComp,
        AnimatedNumber: ({ value }) => React.createElement('span', null, value),
        ClimaxProgressBar: noopComp, ConfettiExplosion: noopComp, InventoryGrid: noopComp,
        getThemeBg: () => 'bg-white', getThemeCardBg: () => 'bg-white', getThemeText: () => 'text-slate-900',
        getThemeSubtext: () => 'text-slate-600', getThemeBorder: () => 'border-slate-200',
        setAdventureState: () => {}, handleAdventureChoice: () => {},
        splitTextToSentences: (s) => [s], renderFormattedText: (s) => s, formatInteractiveText: (s) => s,
        ErrorBoundary: ({ children }) => children,
        adventureState: { turnCount: 1, level: 1, xp: 0, xpToNextLevel: 100, energy: 100, gold: 0, inventory: [], history: [], currentScene: auditScene }
      }));
    });
    act(() => { auditHost.querySelector('[data-adventure-teacher-key-toggle]').click(); });
    expect(auditHost.querySelector('[data-adventure-teacher-giveaway-audit]')?.textContent).toContain('Item Quality Audit');

    // 3. TeacherDashboard Roster shows MC optimal badge, Needs Adventure Support, and exports Adventure Optimal Choices to CSV!
    const students = [
      {
        id: 'mc1', studentNickname: 'Ava', timestamp: '2026-12-01T12:00:00.000Z',
        history: [{ id: 'a1', type: 'adventure', title: 'Watershed', data: { snapshot: { level: 2, history: spiraledHistory } } }]
      },
      {
        id: 'mc2', studentNickname: 'Leo', timestamp: '2026-12-01T12:05:00.000Z',
        history: [{
          id: 'a2', type: 'adventure', title: 'Watershed',
          data: {
            snapshot: {
              level: 1,
              history: [
                { type: 'scene', text: 'S1' }, { type: 'choice', source: 'option', text: 'Trap 1' },
                { type: 'feedback', text: 'Oops', choiceEvaluation: { tier: 'misconception', misconceptionTag: 'Trap A' } },
                { type: 'scene', text: 'S2' }, { type: 'choice', source: 'option', text: 'Trap 2' },
                { type: 'feedback', text: 'Oops 2', choiceEvaluation: { tier: 'misconception', misconceptionTag: 'Trap B' } }
              ]
            }
          }
        }]
      }
    ];

    const dashHost = document.createElement('div');
    document.body.appendChild(dashHost);
    const dashRoot = ReactDOMClient.createRoot(dashHost);
    roots.push({ root: dashRoot, host: dashHost });
    act(() => {
      dashRoot.render(React.createElement(window.AlloModules.TeacherDashboard, {
        onClose: () => {}, dashboardData: students, setDashboardData: () => {}, addToast: () => {},
        setSelectedStudentId: () => {}, selectedStudentId: null, setDashboardView: () => {}, dashboardView: 'list',
        generateResourceHTML: () => '', onOpenBehaviorLens: () => {}, callGemini: async () => ''
      }));
    });

    const mcBadges = Array.from(dashHost.querySelectorAll('[data-testid="teacher-roster-mc-badge"]')).map(el => el.textContent);
    expect(mcBadges.join(' | ')).toContain('2/3 optimal');
    expect(mcBadges.join(' | ')).toContain('0/2 optimal');
    expect(dashHost.textContent).toContain('Needs Adventure Support (1)');

    // Capture Export CSV blob and verify Adventure Optimal Choices + Needs Support columns!
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });
    const realCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      const el = realCreate(tag);
      if (String(tag).toLowerCase() === 'a') Object.defineProperty(el, 'click', { value: () => {}, writable: true });
      return el;
    });
    act(() => { dashHost.querySelector('[data-help-key="dashboard_export_csv_btn"]').click(); });
    const csv = blobs[blobs.length - 1] || '';
    expect(csv).toContain('Adventure Optimal Choices');
    expect(csv).toContain('2/3 (67%)');
    expect(csv).toContain('0/2 (0%)');
    // Leo triggered 2 misconception traps → Adventure Needs Support = "Yes"!
    const leoRow = csv.split(/\r?\n/).find(line => line.includes('"Leo"')) || '';
    expect(leoRow).toContain('"Yes"');

    // Detail view renders spiraled mastery growth note for Ava!
    const avaDetailHtml = renderToStaticMarkup(React.createElement(window.AlloModules.AdventureWritingReviewCard, {
      item: students[0].history[0], studentName: 'Ava', studentId: 'mc1', onSaveOverride: () => {}, onExportPortfolio: () => {}
    })).replace(/<!-- -->/g, '');
    expect(avaDetailHtml).toContain('teacher-adv-spiraled-mastered');
    expect(avaDetailHtml).toContain('Ignores solar heating effect');
  });

  it('Climax Mode deterministically locks masteryScore and climaxResult against AI sycophancy in both Multiple-Choice and Free-Response', async () => {
    const win = loadAdventureRuntimeWindow();

    // 1. Multiple-Choice Climax: AI sycophantically grants victory (100) on a misconception choice -> locked to 85 - 20 = 65, null!
    const hMc = makeAdventureHarness({
      win,
      rigorConfig: { rigorMode: 'standards', choiceRigorMode: 'standards' },
      aiQueue: [{
        outcomeType: 'strategic_success',
        feedback: 'Miraculously you win anyway!',
        masteryScore: 100,
        climaxResult: 'victory',
        rollDetails: { d20: 20, total: 20, strategyRating: 20 },
        xpAwarded: 100,
        goldAwarded: 50,
        scene: { text: 'The finale continues.', options: ['Option A', 'Option B'] }
      }]
    });
    hMc.deps.adventureFreeResponseEnabled = false;
    hMc.state.climax = { isActive: true, archetype: 'Catastrophe', masteryScore: 85 };
    hMc.state.currentScene = {
      text: 'Final levee vote.',
      options: ['Widen unshaded channel', 'Retain riparian buffer'],
      choiceDesign: [
        { text: 'Widen unshaded channel', tier: 'misconception', readingAnchor: '¶33', rationale: 'Heats river.', misconceptionTag: 'Thermal shock' },
        { text: 'Retain riparian buffer', tier: 'optimal', readingAnchor: '¶33', rationale: 'Protects salmon.' }
      ]
    };
    await win.AlloModules.AdventureHandlers.handleAdventureChoice('Widen unshaded channel', hMc.deps);
    expect(hMc.pending.masteryScore).toBe(65);
    expect(hMc.pending.climaxResult).toBeNull();

    // 2. Free-Response Climax: exemplary answer at masteryScore 85 -> deterministic +20 = 100 & victory!
    const hFr = makeAdventureHarness({
      win,
      rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0', executionMode: 'single_pass', allowRevision: false },
      aiQueue: [{
        relevanceStatus: 'on_task',
        rubricScores: {
          taskAndClaim: { level: 4, note: 'Clear.' },
          textualEvidence: { level: 4, note: 'Exact ¶33 + ¶2 citations.' },
          reasoningAndThinking: { level: 4, note: 'Synthesizes both constraints.' },
          grammarConventions: { level: 4, note: 'Polished.' }
        },
        requiredMovesStatus: [{ id: 'claim', status: 'met' }, { id: 'evidence', status: 'met' }, { id: 'reasoning', status: 'met' }],
        evidenceChecks: [{ studentClaim: 'Weir Four hit 26°C', status: 'accurate', paragraphRef: '¶33', note: 'Matches text.' }],
        strength: 'Synthesized thermal and nitrate evidence.',
        revisionDirective: 'Complete.',
        outcomeType: 'strategic_success',
        masteryScore: 50,
        climaxResult: null,
        rollDetails: { d20: 18, total: 18, strategyRating: 18 },
        scene: { text: 'The watershed stabilizes.', options: [] }
      }]
    });
    hFr.state.climax = { isActive: true, archetype: 'Catastrophe', masteryScore: 85 };
    await win.AlloModules.AdventureHandlers.handleAdventureTextSubmit(
      'We must retain riparian shade buffers and preserve eastern wetlands because ¶33 shows Weir Four reached 26 degrees Celsius without shade while ¶2 shows marshes cut nitrate loads by forty percent.',
      hFr.deps
    );
    expect(hFr.pending.masteryScore).toBe(100);
    expect(hFr.pending.climaxResult).toBe('victory');
  });
});
