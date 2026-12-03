import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const PersonaRigor = require('../persona_rigor_module.js');
const React = require(path.resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(path.resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

const personaSource = fs.readFileSync(path.resolve('personas_source.jsx'), 'utf8');
const viewPersonaChatSource = fs.readFileSync(path.resolve('view_persona_chat_source.jsx'), 'utf8');
const phaseKSource = fs.readFileSync(path.resolve('phase_k_helpers_source.jsx'), 'utf8');

describe('PersonaRigor pure engine', () => {
  it('normalizes defaults to Standard rigor, Content Only (0%) conventions, and Summary Only coaching', () => {
    expect(PersonaRigor.normalizePersonaRigorConfig()).toEqual({
      rigorLevel: 'standard',
      conventionsPolicy: 'content_only',
      choiceCoachingMode: 'summary_only',
    });
    expect(PersonaRigor.normalizePersonaRigorConfig({
      rigorLevel: 'Cross-Examination',
      conventionsPolicy: 'strict',
      choiceCoachingMode: 'post_turn_tip',
    })).toEqual({
      rigorLevel: 'cross_exam',
      conventionsPolicy: 'strict',
      choiceCoachingMode: 'post_turn_tip',
    });
  });

  it('indexes paragraphs deterministically with [¶N] tags and expands source window up to 14,000 chars', () => {
    const longMiddle = 'MIDDLE_PRIMARY_CLAIM_1843_UNIQUE';
    const raw = 'First paragraph about Ada.\n\n' + 'A'.repeat(4000) + '\n\n' + longMiddle + '\n\n' + 'Z'.repeat(4000);
    const expanded = PersonaRigor.createExpandedSourceExcerpt(raw);
    expect(expanded).toContain(longMiddle);
    expect(expanded.length).toBeLessThanOrEqual(PersonaRigor.MAX_PERSONA_SOURCE_CHARS);

    const indexed = PersonaRigor.indexSourceParagraphs('Para one about steam.\n\nPara two about gears.\n\nPara three about looms.');
    expect(indexed.paragraphs).toHaveLength(3);
    expect(indexed.paragraphs[1].tag).toBe('¶2');
    expect(indexed.numberedText).toContain('[¶2] Para two about gears.');
    expect(PersonaRigor.extractParagraphRefs('In [¶2] and paragraph 3, she explains...', 3)).toEqual([2, 3]);
  });

  it('audits Haladyna choice giveaways (length skew, buzzwords, cartoon off-topic) and strips giveaway prefixes', () => {
    expect(PersonaRigor.sanitizeChoiceText('(Good): Why did you support that treaty?')).toBe('Why did you support that treaty?');
    expect(PersonaRigor.sanitizeChoiceText('Weak - Do you like cake?')).toBe('Do you like cake?');

    const skewed = [
      { text: 'Could you critically evaluate the primary source and elaborate on your nuanced historical perspective regarding the economic tradeoffs?', tier: 'good' },
      { text: 'How would you corroborate the textual evidence from the archive to justify the constitutional compromise you defended?', tier: 'good' },
      { text: 'When did that happen?', tier: 'neutral' },
      { text: 'Who was there?', tier: 'neutral' },
      { text: 'Do you like cake?', tier: 'poor' },
      { text: 'Cool story?', tier: 'poor' },
    ];
    const badAudit = PersonaRigor.auditChoiceGiveaways(skewed, '8th Grade', 'Constitutional debate in 1787.');
    expect(badAudit.passed).toBe(false);
    expect(badAudit.issues.some((i) => i.startsWith('length_skew'))).toBe(true);
    expect(badAudit.issues).toContain('academic_buzzword_giveaway');
    expect(badAudit.issues).toContain('cartoon_offtopic_distractor');
    expect(badAudit.nextTurnDirective.length).toBeGreaterThan(20);

    const balanced = [
      { text: 'Why did you believe small states needed equal votes in the Senate?', tier: 'good' },
      { text: 'How did the delegates weigh fair representation against keeping states united?', tier: 'good' },
      { text: 'Which city hosted the delegates during the summer meetings in 1787?', tier: 'neutral' },
      { text: 'Who wrote down the main plan that started the convention debates?', tier: 'neutral' },
      { text: 'Did every delegate agree immediately with the first plan presented there?', tier: 'poor' },
      { text: 'Why did delegates use phones to call governors back in 1787?', tier: 'poor' },
    ];
    const goodAudit = PersonaRigor.auditChoiceGiveaways(balanced, '8th Grade', 'Constitutional debate in 1787.');
    expect(goodAudit.passed).toBe(true);
    expect(goodAudit.issues).toEqual([]);
  });

  it('clamps choice-tier scoring deterministically without penalizing disrespect-free learners', () => {
    const poor = PersonaRigor.clampChoiceTurnScoring({
      mode: 'single',
      pickedTier: 'poor',
      rawRapportDelta: 15,
      rawHarmonyDelta: 12,
      rawCompletedQuestId: 'q1',
      flawType: 'closed_leading',
    });
    expect(poor.rapportDelta).toBe(0);
    expect(poor.harmonyDelta).toBe(0);
    expect(poor.completedQuestId).toBeNull();
    expect(poor.clamped).toBe(true);
    expect(poor.coachingNote).toContain('Closed or leading premise');

    const neutral = PersonaRigor.clampChoiceTurnScoring({
      mode: 'single',
      pickedTier: 'neutral',
      rawRapportDelta: 15,
      rawCompletedQuestId: 'q2',
      questDifficulty: 50,
    });
    expect(neutral.rapportDelta).toBe(5);
    expect(neutral.completedQuestId).toBeNull();

    const good = PersonaRigor.clampChoiceTurnScoring({
      mode: 'single',
      pickedTier: 'good',
      rawRapportDelta: 2,
      rawCompletedQuestId: 'q2',
      questDifficulty: 50,
    });
    expect(good.rapportDelta).toBe(5);
    expect(good.completedQuestId).toBe('q2');
  });

  it('protects brief ELL questions in Pass-0 preflight while intercepting blatant non-effort filler', () => {
    expect(PersonaRigor.preflightFreeResponseQuestion('idk', { gradeLevel: '8th Grade' }).pass).toBe(false);
    expect(PersonaRigor.preflightFreeResponseQuestion('hi', { gradeLevel: '8th Grade' }).pass).toBe(false);
    expect(PersonaRigor.preflightFreeResponseQuestion('asdf', { gradeLevel: '8th Grade' }).pass).toBe(false);
    expect(PersonaRigor.preflightFreeResponseQuestion('Why leave?', { gradeLevel: '5th Grade' }).pass).toBe(true);
    expect(PersonaRigor.preflightFreeResponseQuestion('Who helped?', { gradeLevel: '3rd Grade' }).pass).toBe(true);
    expect(PersonaRigor.preflightFreeResponseQuestion('ماذا فعلت؟', { gradeLevel: '6th Grade' }).pass).toBe(true);
  });

  it('classifies free-response inquiry moves and caps sycophantic rapport on vague filler', () => {
    const evidenceMove = PersonaRigor.classifyFreeResponseInquiryMove(
      'In [¶1] it says the engine could follow patterns — how did that change your view?',
      { mode: 'single', sourceExcerpt: 'The engine could follow patterns like a loom.', rawRapportDelta: 10 }
    );
    expect(evidenceMove.move).toBe('evidence_probe');
    expect(evidenceMove.hasEvidence).toBe(true);
    expect(evidenceMove.paraRefs).toEqual([1]);

    const vague = PersonaRigor.classifyFreeResponseInquiryMove('tell me more', { mode: 'single', rawRapportDelta: 15 });
    expect(vague.isVague).toBe(true);
    expect(vague.rapportDelta).toBe(3);
  });

  it('computes weighted analytic reflection scores, honors 4-tier conventions weights, and caps inflated ungrounded scores', () => {
    const contentWeights = PersonaRigor.getCriterionWeights('content_only');
    expect(contentWeights.conventions).toBe(0);
    expect(Number((contentWeights.insight + contentWeights.evidence + contentWeights.perspective).toFixed(2))).toBe(1);

    const strictWeights = PersonaRigor.getCriterionWeights('strict');
    expect(strictWeights.conventions).toBe(0.3);

    // Inflated AI rating on a 5-word ungrounded platitude gets deterministically calibrated down
    const calibrated = PersonaRigor.normalizeReflectionRubricResult({
      criteria: {
        insight: { score: 4, note: 'Great' },
        evidence: { score: 4, note: 'Good' },
        perspective: { score: 3, note: 'Ok' },
        conventions: null,
      },
      feedback: 'Nice job!',
      xpBonus: 30,
    }, {
      studentText: 'She was very smart.',
      sourceExcerpt: 'Ada Lovelace published notes on the Analytical Engine in 1843.',
      chatHistory: [{ role: 'model', text: 'The Analytical Engine could compute Bernoulli numbers.' }],
      conventionsPolicy: 'content_only',
      gradeLevel: '8th Grade',
      revisionCount: 0,
    });
    expect(calibrated.calibrated).toBe(true);
    expect(calibrated.criteria.evidence.score).toBeLessThanOrEqual(2);
    expect(calibrated.score).toBeLessThan(70);
    expect(calibrated.canRevise).toBe(true);

    // Strong grounded reflection with strict conventions scores accurately
    const grounded = PersonaRigor.normalizeReflectionRubricResult({
      criteria: {
        insight: { score: 4, note: 'Clear historical takeaway.' },
        evidence: { score: 4, note: 'Verified source quote and ¶1 citation.' },
        perspective: { score: 4, note: 'Analyzes visionary limits.' },
        conventions: { score: 3, note: 'Clear mechanics with minor comma issue.' },
      },
      strengths: ['Grounded claim in ¶1'],
      nextStep: 'Check comma placement.',
      feedback: 'Strong analytical synthesis.',
      xpBonus: 30,
    }, {
      studentText: 'In [¶1], Ada Lovelace argued that the Analytical Engine could go beyond numbers because "it could act upon other things besides number" and compute Bernoulli numbers, showing how her perspective anticipated general-purpose computing even though Victorian engineers viewed machines strictly as calculators.',
      sourceExcerpt: 'Ada Lovelace wrote in 1843 that the Analytical Engine could act upon other things besides number.',
      chatHistory: [{ role: 'model', text: 'The Analytical Engine could compute Bernoulli numbers.' }],
      conventionsPolicy: 'strict',
      gradeLevel: '8th Grade',
      revisionCount: 0,
    });
    expect(grounded.calibrated).toBe(false);
    expect(grounded.evidenceCheck.hasGroundedEvidence).toBe(true);
    expect(grounded.evidenceCheck.citedParagraphs).toEqual([1]);
    // 0.70 * 4 + 0.30 * 3 = 3.7 / 4 = 93%
    expect(grounded.score).toBe(93);
    expect(grounded.proficiencyBand).toBe('Exemplary');
    expect(grounded.canRevise).toBe(false);
  });

  it('aggregates ONLY submitted Persona deliverables (never private transcripts) for Teacher Dashboard', () => {
    const summary = PersonaRigor.summarizePersonaDeliverables([
      {
        type: 'persona-reflection',
        config: {
          score: 84,
          revisionCount: 1,
          revisionDelta: 14,
          rubric: {
            score: 84,
            criteria: { insight: { score: 3 }, evidence: { score: 4 }, perspective: { score: 3 } },
            evidenceCheck: { hasGroundedEvidence: true },
          },
          questionCraft: { good: 3, neutral: 1, poor: 0, coached: 0, freeform: 2 },
        },
      },
      {
        type: 'persona-reflection',
        config: {
          kind: 'role-swap',
          roleSwap: { entries: [{ speaker: 'Ada', answer: '...', evidenceInSource: true }] },
        },
      },
      {
        // Unrelated/private type must be ignored completely
        type: 'persona-transcript',
        config: { score: 10, questionCraft: { good: 0, neutral: 0, poor: 99 } },
      },
    ]);
    expect(summary.reflectionCount).toBe(1);
    expect(summary.avgReflectionScore).toBe(84);
    expect(summary.evidenceRatePct).toBe(100);
    expect(summary.revisedCount).toBe(1);
    expect(summary.avgRevisionDelta).toBe(14);
    expect(summary.roleSwapCount).toBe(1);
    expect(summary.strongChoicePct).toBe(75);
    expect(summary.questionCraft.poor).toBe(0);
  });
});

describe('PersonaRigor runtime integration with personas_source.jsx', () => {
  function createPersonaHarness({ callGemini, isPersonaFreeResponse = false, suggestions = [], rigorLevel = 'cross_exam', choiceCoachingMode = 'post_turn_tip' }) {
    const character = {
      name: 'Ada Lovelace',
      role: 'Mathematician',
      year: '1843',
      context: 'Wrote the first algorithm for the Analytical Engine.',
      rapport: 20,
      accumulatedXP: 0,
      quests: [{ id: 'q1', text: 'Ask about symbolic computing', difficulty: 25, isCompleted: false }],
      suggestedQuestions: [],
    };
    const resource = {
      id: 'res-rigor-1',
      type: 'persona',
      title: 'Interview Mode Options',
      config: {
        personaSource: {
          kind: 'input',
          topic: 'Analytical Engine',
          excerpt: 'In 1843, Ada Lovelace published notes explaining that the Analytical Engine could weave algebraic patterns just as the Jacquard loom weaves flowers and leaves.',
        },
        personaRigor: { rigorLevel, conventionsPolicy: 'content_only', choiceCoachingMode },
      },
      data: [{ ...character }],
    };
    let state = {
      mode: 'single',
      selectedCharacter: { ...character },
      selectedCharacters: [],
      chatHistory: [{ role: 'model', text: 'Welcome to my study.' }],
      suggestions,
      panelSuggestions: [],
      isLoading: false,
      harmonyScore: 10,
      earnedBadges: [],
      questionCraft: { good: 0, neutral: 0, poor: 0, coached: 0, freeform: 0 },
      preflightNudge: null,
      lastTurnCoaching: null,
      lastChoiceAudit: null,
    };
    const win = {
      AlloModules: { PersonaRigor },
      callGemini,
    };
    vm.runInNewContext(personaSource, {
      window: win, console, setTimeout, clearTimeout, Date, Math, JSON, Promise,
    });
    const liveRef = { current: {} };
    const setPersonaState = (next) => {
      state = typeof next === 'function' ? next(state) : next;
      liveRef.current.personaState = state;
    };
    Object.assign(liveRef.current, {
      personaState: state,
      personaInput: '',
      generatedContent: resource,
      history: [resource],
      sourceTopic: 'Analytical Engine',
      gradeLevel: '8th Grade',
      targetStandards: ['CCSS.ELA-LITERACY.RH.6-8.1'],
      dokLevel: 'DOK 3',
      personaRigorLevel: rigorLevel,
      personaChoiceCoachingMode: choiceCoachingMode,
      leveledTextLanguage: 'English',
      selectedLanguages: ['English'],
      currentUiLanguage: 'English',
      personaTurnHintsViewed: false,
      isPersonaFreeResponse,
      apiKey: 'test-key',
      showPersonaHintsRef: { current: false },
      setPersonaState,
      setPersonaInput: vi.fn(),
      setGeneratedContent: vi.fn(),
      setHistory: vi.fn(),
      setIsPersonaChatOpen: vi.fn(),
      setIsProcessing: vi.fn(),
      setPersonaReflectionInput: vi.fn(),
      setReflectionFeedback: vi.fn(),
      setIsPersonaDefining: vi.fn(),
      setIsGradingReflection: vi.fn(),
      setIsGeneratingReflectionPrompt: vi.fn(),
      setPanelTtsPending: vi.fn(),
      setShowPersonaHints: vi.fn(),
      setPersonaTurnHintsViewed: vi.fn(),
      setIsPersonaReflectionOpen: vi.fn(),
      setPlayingContentId: vi.fn(),
      setPlaybackState: vi.fn(),
      setPersonaAutoRead: vi.fn(),
      stopPlayback: vi.fn(),
      lastReadPersonaIndexRef: { current: -1 },
      personaDefinitionCache: { current: new Map() },
      alloBotRef: { current: null },
      addToast: vi.fn(),
      t: (k) => k,
      handleScoreUpdate: vi.fn(),
      playSound: vi.fn(),
      handleAiSafetyFlag: vi.fn(),
      callImagen: vi.fn(),
      resilientJsonParse: async (txt) => JSON.parse(txt),
    });
    const api = win.AlloModules.createPersonas({
      liveRef,
      warnLog: vi.fn(),
      debugLog: vi.fn(),
      cleanJson: (x) => x,
      safeJsonParse: JSON.parse,
      fisherYatesShuffle: (arr) => arr,
      SafetyContentChecker: { aiCheck: vi.fn(), check: () => [] },
    });
    return { api, liveRef, get state() { return state; } };
  }

  it('clamps poor Choice picks to 0 rapport/XP/no quest while still delivering the full curriculum reply & post-turn tip', async () => {
    const poorChoice = {
      text: 'Did everyone in 1843 already agree that machines could compose music?',
      tier: 'poor',
      flawType: 'closed_leading',
      coachingTip: 'That leading yes/no assumes agreement — try asking why critics doubted symbolic computing.',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce(JSON.stringify({
        response: 'Not at all — many engineers saw the engine strictly as a calculator for arithmetic tables.',
        rapportChange: 15,
        completedQuestId: 'q1',
      }))
      .mockResolvedValueOnce(JSON.stringify([
        { text: 'Why did you compare the Analytical Engine to the Jacquard loom in your notes?', tier: 'good' },
        { text: 'How did your view of symbolic operations differ from Charles Babbage’s main focus?', tier: 'good' },
        { text: 'When did you first read Menabrea’s article describing the proposed engine design?', tier: 'neutral' },
        { text: 'Which mechanical parts handled instructions inside the Analytical Engine blueprint?', tier: 'neutral' },
        { text: 'Did Charles Babbage finish building the Analytical Engine during your lifetime?', tier: 'poor', flawType: 'closed_leading' },
        { text: 'Was your 1843 publication about weaving real silk flowers on factory looms?', tier: 'poor', flawType: 'presentism_assumption' },
      ]));

    const h = createPersonaHarness({ callGemini, isPersonaFreeResponse: false, suggestions: [poorChoice] });
    await h.api.handlePersonaChatSubmit(poorChoice.text, true);
    await new Promise((r) => setTimeout(r, 0));

    expect(callGemini).toHaveBeenCalledTimes(2);
    // Prompt carries standards, DOK, Cross-Exam rigor, and [¶1] numbered evidence
    const turnPrompt = callGemini.mock.calls[0][0];
    expect(turnPrompt).toContain('CCSS.ELA-LITERACY.RH.6-8.1');
    expect(turnPrompt).toContain('DOK 3');
    expect(turnPrompt).toContain('CROSS-EXAMINATION');
    expect(turnPrompt).toContain('[¶1]');

    // Poor chip was clamped: 0 rapport gain, 0 XP, quest NOT completed, full reply preserved
    expect(h.state.selectedCharacter.rapport).toBe(20);
    expect(h.state.selectedCharacter.accumulatedXP).toBe(0);
    expect(h.state.selectedCharacter.quests[0].isCompleted).toBe(false);
    expect(h.state.chatHistory.at(-1).text).toContain('calculator');
    expect(h.state.lastTurnCoaching).toMatchObject({ kind: 'choice', tier: 'poor' });
    expect(h.state.questionCraft.poor).toBe(1);
    expect(h.state.lastChoiceAudit.passed).toBe(true);
  });

  it('intercepts non-effort free-response input in Pass-0 preflight without calling Gemini', async () => {
    const callGemini = vi.fn();
    const h = createPersonaHarness({ callGemini, isPersonaFreeResponse: true });
    await h.api.handlePersonaChatSubmit('idk', false);

    expect(callGemini).not.toHaveBeenCalled();
    expect(h.state.preflightNudge).not.toBeNull();
    expect(h.state.preflightNudge.stems.length).toBeGreaterThanOrEqual(2);
  });
});

describe('PersonaChatView Phase 1–3 UI contracts', () => {
  let PersonaChatView;
  let root = null;
  let host = null;

  beforeAll(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    globalThis.React = window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => React.createElement('span'), has: () => true });
    window.AlloModules = { PersonaRigor };
    const viewModule = fs.readFileSync(path.resolve('view_persona_chat_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(viewModule)();
    PersonaChatView = window.AlloModules.PersonaChatView;
  });

  afterEach(async () => {
    if (root) await act(async () => root.unmount());
    root = null;
    host?.remove();
    host = null;
    document.body.innerHTML = '';
    delete window.__alloAiUsable;
    delete window.callGemini;
  });

  it('renders [¶N] source drawer, strike-through choices with zero tier leakage, and Teacher-only Tier Inspector', async () => {
    window.__alloAiUsable = () => true;
    window.callGemini = vi.fn();
    const propNames = [...new Set([...viewPersonaChatSource.matchAll(/var \w+ = props\.(\w+)/g)].map((m) => m[1]))];
    const makeProps = (overrides) => {
      const props = {};
      for (const name of propNames) props[name] = /^(handle|set|generate|stop)/.test(name) ? vi.fn() : /Ref$/.test(name) ? React.createRef() : false;
      return {
        ...props,
        t: (k) => k,
        appId: 'rigor-ui-app',
        studentNickname: 'learner',
        theme: 'light',
        ErrorBoundary: ({ children }) => children,
        CharacterColumn: () => null,
        HarmonyMeter: () => null,
        studentProjectSettings: { allowPersonaFreeResponse: true },
        generatedContent: {
          id: 'res-ui-1',
          type: 'persona',
          config: {
            personaSource: { excerpt: 'Paragraph one about Ada.\n\nParagraph two about Jacquard looms.' },
          },
          data: [{ name: 'Ada', year: '1843', role: 'Mathematician', context: 'Computing', quests: [] }],
        },
        personaInput: '',
        isPersonaFreeResponse: false,
        playbackState: {},
        panelTtsPending: [],
        personaReflectionInput: '',
        formatInteractiveText: (txt) => txt,
        splitTextToSentences: (txt) => [txt],
        personaState: {
          mode: 'single',
          selectedCharacter: { name: 'Ada', year: '1843', role: 'Mathematician', context: 'Computing', quests: [], rapport: 20, accumulatedXP: 0 },
          selectedCharacters: [],
          chatHistory: [{ role: 'model', text: 'Greetings!' }],
          suggestions: [
            { text: 'Option A', tier: 'good', inquiryMove: 'evidence_probe', coachingTip: 'Strong evidence move.' },
            { text: 'Option B', tier: 'poor', flawType: 'closed_leading', coachingTip: 'Closed yes/no.' },
          ],
          panelSuggestions: [],
          earnedBadges: [],
          isLoading: false,
          lastChoiceAudit: { passed: true, metrics: { lengthRatio: 1.05 } },
        },
        ...overrides,
      };
    };

    // Student mode: Teacher Tier Inspector MUST NOT render; Source Drawer & Strike-through DO render
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root.render(React.createElement(PersonaChatView, makeProps({ isTeacherMode: false }))); });

    expect(host.querySelector('[data-teacher-tier-inspector]')).toBeNull();
    expect(host.innerHTML).not.toContain('data-tier');

    const sourceBtn = host.querySelector('[data-persona-source-toggle]');
    expect(sourceBtn).not.toBeNull();
    await act(async () => { sourceBtn.click(); });
    expect(host.querySelector('[data-persona-source-drawer]')?.textContent).toContain('¶2');

    const elimBtn = host.querySelector('[data-persona-eliminate-choice="single:0"]');
    expect(elimBtn).not.toBeNull();
    expect(elimBtn.getAttribute('aria-pressed')).toBe('false');
    await act(async () => { elimBtn.click(); });
    expect(elimBtn.getAttribute('aria-pressed')).toBe('true');

    // Teacher mode: Teacher Tier Inspector DOES render
    await act(async () => { root.render(React.createElement(PersonaChatView, makeProps({ isTeacherMode: true }))); });
    expect(host.querySelector('[data-teacher-tier-inspector]')).not.toBeNull();
    expect(host.querySelector('[data-teacher-tier-inspector]').textContent).toContain('Haladyna parity OK');
  });

  it('preserves PhaseK reflection analytic rubric contract and executes Revise & Resubmit end-to-end', async () => {
    expect(phaseKSource).toContain('numberedLessonSource:');
    expect(phaseKSource).toContain('conventionsPolicy: activeConventionsPolicy');
    expect(phaseKSource).toContain('normalizeReflectionRubricResult');
    expect(phaseKSource).toContain('revisionDelta');

    window.AlloModules = { PersonaRigor };
    const phaseKMod = fs.readFileSync(path.resolve('phase_k_helpers_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(phaseKMod)();
    const PhaseKHelpers = window.AlloModules.PhaseKHelpers;

    let history = [];
    let feedback = null;
    const scoreUpdates = [];
    const callGemini = vi.fn()
      .mockResolvedValueOnce(JSON.stringify({
        criteria: {
          insight: { score: 2, note: 'Good start on computing.' },
          evidence: { score: 2, note: 'Add a direct citation from ¶1.' },
          perspective: { score: 3, note: 'Notes historical context.' },
          conventions: null,
        },
        strengths: ['Identified Ada Lovelace'],
        nextStep: 'Cite a specific phrase from ¶1 to back up your claim.',
        feedback: 'Solid start; add direct textual evidence from ¶1.',
        xpBonus: 15,
      }))
      .mockResolvedValueOnce(JSON.stringify({
        criteria: {
          insight: { score: 4, note: 'Clear nuanced insight.' },
          evidence: { score: 4, note: 'Verified quote and ¶1 anchor.' },
          perspective: { score: 4, note: 'Connects Victorian assumptions to general computing.' },
          conventions: null,
        },
        strengths: ['Strong ¶1 citation and synthesis'],
        nextStep: '',
        feedback: 'Excellent revision backed by primary-source evidence!',
        xpBonus: 30,
      }));

    const baseDeps = {
      personaState: {
        mode: 'single',
        selectedCharacter: { name: 'Ada Lovelace', context: 'Analytical Engine' },
        selectedCharacters: [],
        chatHistory: [
          { role: 'user', text: 'Why did you compare the engine to a loom?' },
          { role: 'model', text: 'Because the Analytical Engine could weave algebraic patterns just like a Jacquard loom.' },
        ],
        earnedBadges: [],
        questionCraft: { good: 2, neutral: 1, poor: 0, coached: 0, freeform: 1 },
      },
      generatedContent: {
        id: 'persona-res-phase2',
        type: 'persona',
        config: {
          personaSource: {
            kind: 'input',
            topic: 'Analytical Engine',
            excerpt: 'In 1843, Ada Lovelace explained that the Analytical Engine could weave algebraic patterns just as the Jacquard loom weaves flowers and leaves.',
          },
        },
      },
      history,
      setHistory: (updater) => { history = typeof updater === 'function' ? updater(history) : updater; baseDeps.history = history; },
      personaReflectionInput: 'Ada Lovelace thought the Analytical Engine was important for patterns and computing.',
      dynamicReflectionQuestion: 'How did Ada Lovelace envision machines going beyond simple calculation?',
      personaConventionsPolicy: 'content_only',
      gradeLevel: '8th Grade',
      targetStandards: ['CCSS.ELA-LITERACY.RH.6-8.1'],
      dokLevel: 'DOK 3',
      currentUiLanguage: 'English',
      callGemini,
      cleanJson: (x) => x,
      setIsGradingReflection: vi.fn(),
      setReflectionFeedback: (val) => { feedback = val; },
      setPersonaState: vi.fn(),
      handleScoreUpdate: (...args) => scoreUpdates.push(args),
      addToast: vi.fn(),
      playSound: vi.fn(),
      warnLog: vi.fn(),
      t: (k) => k,
    };

    await PhaseKHelpers.handleSaveReflection(baseDeps);
    expect(history).toHaveLength(1);
    expect(feedback.proficiencyBand).toBe('Developing');
    expect(feedback.canRevise).toBe(true);
    expect(feedback.criteria.conventions).toBeNull();
    expect(history[0].config.questionCraft).toEqual({ good: 2, neutral: 1, poor: 0, coached: 0, freeform: 1 });

    // Trigger Revision pass — updates the SAME history record in place with positive revisionDelta
    window.__alloPersonaReflectionRevision = {
      score: feedback.score,
      nextStep: feedback.nextStep,
      revisionCount: 1,
      itemId: feedback.itemId,
    };
    baseDeps.personaReflectionInput = 'In [¶1], Ada Lovelace argued that the Analytical Engine could "weave algebraic patterns just as the Jacquard loom weaves flowers and leaves," showing she envisioned general-purpose symbolic computing far beyond Victorian arithmetic calculators.';
    await PhaseKHelpers.handleSaveReflection(baseDeps);

    expect(history).toHaveLength(1);
    expect(feedback.score).toBe(100);
    expect(feedback.proficiencyBand).toBe('Exemplary');
    expect(feedback.canRevise).toBe(false);
    expect(feedback.revisionCount).toBe(1);
    expect(feedback.revisionDelta).toBeGreaterThan(20);
    expect(history[0].config.revisionCount).toBe(1);
    expect(history[0].config.revisionDelta).toBe(feedback.revisionDelta);
    delete window.__alloPersonaReflectionRevision;
  });

  it('exports Persona Reflections, Reflection Avg, and Role Swaps in Teacher Dashboard CSV without leaking private transcripts', () => {
    const teacherBuilt = fs.readFileSync(path.resolve('teacher_module.js'), 'utf8');
    window.React = React;
    globalThis.React = React;
    window.AlloModules = { PersonaRigor };
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    window.__alloT = (k) => k;
    window.AlloIcons = new Proxy({}, { get: () => () => React.createElement('span'), has: () => true });
    if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:stub';
    if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};
    // eslint-disable-next-line no-new-func
    new Function(teacherBuilt)();
    const TeacherDashboard = window.AlloModules.TeacherDashboard;

    const student = {
      id: 'st-persona-1',
      studentNickname: 'Curious Finch',
      timestamp: '2026-12-01T12:00:00.000Z',
      history: [
        {
          id: 'pr-1',
          type: 'persona-reflection',
          title: 'Reflection: Ada Lovelace',
          config: {
            score: 88,
            revisionCount: 1,
            revisionDelta: 12,
            rubric: { score: 88, evidenceCheck: { hasGroundedEvidence: true } },
            questionCraft: { good: 3, neutral: 1, poor: 0, coached: 0, freeform: 2 },
          },
        },
        {
          id: 'rs-1',
          type: 'persona-reflection',
          title: 'Role Swap: Ada Lovelace',
          config: { kind: 'role-swap', roleSwap: { entries: [{ speaker: 'Ada', answer: '...', evidenceInSource: true }] } },
        },
      ],
      stats: { totalXP: 240 },
    };

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root.render(React.createElement(TeacherDashboard, {
        onClose: () => {},
        dashboardData: [student],
        setDashboardData: () => {},
        addToast: () => {},
        setSelectedStudentId: () => {},
        selectedStudentId: null,
        setDashboardView: () => {},
        dashboardView: 'list',
        generateResourceHTML: () => '',
        onOpenBehaviorLens: () => {},
        callGemini: async () => '',
      }));
    });

    // Roster Persona badge renders
    expect(host.querySelector('[data-testid="teacher-roster-persona-badge"]')?.textContent).toContain('88/100');

    // CSV export includes the 3 new Persona columns with accurate counts
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });
    const exportBtn = host.querySelector('[data-help-key="dashboard_export_csv_btn"]');
    act(() => { exportBtn.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    const csv = blobs[blobs.length - 1];
    const [headerLine, rowLine] = csv.split('\r\n');
    const headers = headerLine.split(',').map((h) => h.replace(/"/g, '').trim());
    const cells = (rowLine.match(/"[^"]*"|[^,]+/g) || []).map((c) => c.replace(/"/g, ''));
    expect(cells[headers.indexOf('Persona Reflections')]).toBe('1');
    expect(cells[headers.indexOf('Persona Reflection Avg')]).toBe('88/100');
    expect(cells[headers.indexOf('Persona Role Swaps')]).toBe('1');
  });
});

describe('Persona Interview Wave 2 enhancements', () => {
  let root = null;
  let host = null;

  afterEach(async () => {
    if (root) await act(async () => root.unmount());
    root = null;
    host?.remove();
    host = null;
    document.body.innerHTML = '';
    vi.restoreAllMocks();
    delete window.__alloAiUsable;
    delete window.callGemini;
    delete window.safeDownloadBlob;
  });

  it('computes adaptive choice escalation, flaw spiraling, cross-check prompts, and CSP-hardened portfolio HTML', () => {
    const escalated = PersonaRigor.computeAdaptiveChoiceContext({
      questionCraft: { good: 3, neutral: 0, poor: 1 },
      recentFlaws: ['presentism_assumption'],
      consecutiveGood: 2,
      mode: 'single',
    });
    expect(escalated.difficultyTier).toBe('escalated');
    expect(escalated.spiralFlaw).toBe('presentism_assumption');
    expect(escalated.promptDirective).toContain('near-miss');
    expect(escalated.promptDirective).toContain('INQUIRY-SKILL SPIRAL');

    const block = PersonaRigor.buildChoiceParityPromptBlock({
      gradeLevel: '10th Grade',
      rigorLevel: 'honors',
      mode: 'single',
      questionCraft: { good: 3, neutral: 0, poor: 1 },
      recentFlaws: ['closed_leading'],
      consecutiveGood: 2,
    });
    expect(block).toContain('ADAPTIVE CHALLENGE');
    expect(block).toContain('closed_leading');

    const q = PersonaRigor.buildEvidenceCrossCheckQuestion({
      speakerName: 'Ada Lovelace',
      quote: 'weave algebraic patterns just as the Jacquard loom',
      paragraphTag: '¶1',
      mode: 'single',
    });
    expect(q).toContain('[¶1]');
    expect(q).toContain('weave algebraic patterns');

    const html = PersonaRigor.buildInquiryPortfolioHtml({
      studentName: '<script>alert(1)</script>Ada',
      subjectName: 'Ada Lovelace',
      reflectionPrompt: 'How did she extend Babbage’s work?',
      reflectionText: 'In [¶1], she compared algebraic patterns to Jacquard looms.',
      score: 92,
      proficiencyBand: 'Exemplary',
      criteria: {
        insight: { score: 4, note: 'Strong claim.' },
        evidence: { score: 4, note: 'Cited ¶1.' },
        perspective: { score: 3, note: 'Good era context.' },
      },
      evidenceCheck: { hasGroundedEvidence: true, citedParagraphs: [1], matchedSourceQuotes: ['weave algebraic patterns'] },
      questionCraft: { good: 3, neutral: 1, poor: 0, freeform: 2 },
      revisionCount: 1,
      revisionDelta: 14,
      targetStandards: ['CCSS.ELA-LITERACY.RH.6-8.1'],
      dokLevel: 'DOK 3',
    });
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;Ada');
    expect(html).toContain('92/100');
    expect(html).toContain('¶1');
    expect(html).toContain('private local transcripts excluded');
  });

  it('upgrades Turn-1 single Multiple Choice to 6 Haladyna-balanced options and does not advance streak on failed turns', async () => {
    const personaSource = fs.readFileSync(path.resolve('personas_module.js'), 'utf8');
    const callGemini = vi.fn()
      .mockResolvedValueOnce(JSON.stringify([
        { text: 'Why did you argue that the Analytical Engine could go beyond pure arithmetic?', tier: 'good', inquiryMove: 'perspective_challenge' },
        { text: 'How did the Jacquard loom metaphor in ¶1 clarify your vision of symbolic computing?', tier: 'good', inquiryMove: 'evidence_probe' },
        { text: 'When did you first translate Menabrea’s sketch of the Analytical Engine?', tier: 'neutral' },
        { text: 'Which mechanical components controlled sequences of operations in the engine?', tier: 'neutral' },
        { text: 'Did Charles Babbage already prove that machines could write symphonies alone?', tier: 'poor', flawType: 'closed_leading' },
        { text: 'Was your 1843 essay written specifically for modern electronic laptops?', tier: 'poor', flawType: 'presentism_assumption' },
      ]))
      .mockRejectedValueOnce(new Error('network blip'));

    const character = {
      name: 'Ada Lovelace',
      year: '1843',
      role: 'Mathematician',
      context: 'Wrote foundational notes on the Analytical Engine.',
      greeting: 'Welcome to my study.',
      suggestedQuestions: ['What is the Analytical Engine?', 'Who was Babbage?', 'Why study math?'],
      quests: [{ id: 'q1', text: 'Discuss symbolic operations', difficulty: 20, isCompleted: false }],
    };
    const resource = {
      id: 'res-w2-1',
      type: 'persona',
      config: {
        personaSource: {
          excerpt: 'In 1843, Ada Lovelace explained that the Analytical Engine could weave algebraic patterns just as the Jacquard loom weaves flowers and leaves.',
        },
        personaRigor: { rigorLevel: 'standard', conventionsPolicy: 'content_only', choiceCoachingMode: 'post_turn_tip' },
      },
      data: [{ ...character }],
    };
    let state = {
      mode: 'single',
      selectedCharacter: null,
      selectedCharacters: [],
      chatHistory: [],
      suggestions: [],
      panelSuggestions: [],
      isLoading: false,
      harmonyScore: 10,
      earnedBadges: [],
      questionCraft: { good: 0, neutral: 0, poor: 0, coached: 0, freeform: 0 },
    };
    const win = { AlloModules: { PersonaRigor }, callGemini };
    vm.runInNewContext(personaSource, { window: win, console, setTimeout, clearTimeout, Date, Math, JSON, Promise });
    const liveRef = { current: {} };
    const setPersonaState = (next) => {
      state = typeof next === 'function' ? next(state) : next;
      liveRef.current.personaState = state;
    };
    Object.assign(liveRef.current, {
      personaState: state,
      personaInput: '',
      generatedContent: resource,
      history: [resource],
      sourceTopic: 'Analytical Engine',
      gradeLevel: '8th Grade',
      targetStandards: ['CCSS.ELA-LITERACY.RH.6-8.1'],
      dokLevel: 'DOK 3',
      personaRigorLevel: 'standard',
      personaChoiceCoachingMode: 'post_turn_tip',
      leveledTextLanguage: 'English',
      selectedLanguages: ['English'],
      currentUiLanguage: 'English',
      personaTurnHintsViewed: false,
      isPersonaFreeResponse: false,
      apiKey: 'test-key',
      showPersonaHintsRef: { current: false },
      setPersonaState,
      setPersonaInput: vi.fn(),
      setGeneratedContent: vi.fn(),
      setHistory: vi.fn(),
      setIsPersonaChatOpen: vi.fn(),
      setIsProcessing: vi.fn(),
      setPersonaReflectionInput: vi.fn(),
      setReflectionFeedback: vi.fn(),
      setIsPersonaDefining: vi.fn(),
      setIsGradingReflection: vi.fn(),
      setIsGeneratingReflectionPrompt: vi.fn(),
      setPanelTtsPending: vi.fn(),
      setShowPersonaHints: vi.fn(),
      setPersonaTurnHintsViewed: vi.fn(),
      setIsPersonaReflectionOpen: vi.fn(),
      setPlayingContentId: vi.fn(),
      setPlaybackState: vi.fn(),
      setPersonaAutoRead: vi.fn(),
      stopPlayback: vi.fn(),
      lastReadPersonaIndexRef: { current: -1 },
      personaDefinitionCache: { current: new Map() },
      alloBotRef: { current: null },
      addToast: vi.fn(),
      t: (k) => k,
      handleScoreUpdate: vi.fn(),
      playSound: vi.fn(),
      handleAiSafetyFlag: vi.fn(),
      callImagen: vi.fn(),
      resilientJsonParse: async (txt) => JSON.parse(txt),
    });
    const api = win.AlloModules.createPersonas({
      liveRef,
      warnLog: vi.fn(),
      debugLog: vi.fn(),
      cleanJson: (x) => x,
      safeJsonParse: JSON.parse,
      fisherYatesShuffle: (arr) => arr,
      SafetyContentChecker: { aiCheck: vi.fn(), check: () => [] },
    });

    await api.handleSelectPersona(character);
    await new Promise((r) => setTimeout(r, 0));

    // Turn-1 upgraded from 3 untiered strings to 6 Haladyna-audited choices
    expect(state.suggestions).toHaveLength(6);
    expect(state.lastChoiceAudit?.passed).toBe(true);

    // A failed turn rolls back cleanly without inflating questionCraft
    await api.handlePersonaChatSubmit(state.suggestions[0].text, true);
    expect(state.turnError).toBe(true);
    expect(state.questionCraft.good).toBe(0);
  });

  it('wires Evidence Cross-Check button and Inquiry Portfolio download in PersonaChatView', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    globalThis.React = window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => React.createElement('span'), has: () => true });
    window.__alloAiUsable = () => true;
    window.callGemini = vi.fn();
    window.AlloModules = {
      PersonaRigor,
      PersonaEvidence: {
        normalize: (ev) => (ev && ev.quote ? ev : null),
        resolve: (quote) => ({ quote, before: 'In 1843, ', after: ' like flowers.', hasBefore: false, hasAfter: false, topic: 'Loom' }),
      },
    };
    const viewModule = fs.readFileSync(path.resolve('view_persona_chat_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(viewModule)();
    const PersonaChatView = window.AlloModules.PersonaChatView;

    const setPersonaInput = vi.fn();
    const downloads = [];
    window.safeDownloadBlob = (blob, filename) => downloads.push({ blob, filename });
    const propNames = [...new Set([...viewPersonaChatSource.matchAll(/var \w+ = props\.(\w+)/g)].map((m) => m[1]))];
    const baseProps = {};
    for (const name of propNames) baseProps[name] = /^(handle|set|generate|stop)/.test(name) ? vi.fn() : /Ref$/.test(name) ? React.createRef() : false;

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(PersonaChatView, {
        ...baseProps,
        t: (k) => k,
        appId: 'w2-chat',
        studentNickname: 'Grace',
        theme: 'light',
        ErrorBoundary: ({ children }) => children,
        CharacterColumn: () => null,
        HarmonyMeter: () => null,
        studentProjectSettings: { allowPersonaFreeResponse: true },
        isPersonaFreeResponse: true,
        setPersonaInput,
        isPersonaReflectionOpen: true,
        reflectionFeedback: {
          score: 86,
          proficiencyBand: 'Proficient',
          feedback: 'Well-grounded response.',
          xpEarned: 35,
          canRevise: true,
          criteria: { insight: { score: 3, note: 'Clear.' }, evidence: { score: 4, note: 'Quoted ¶1.' }, perspective: { score: 3, note: 'Contextualized.' } },
          evidenceCheck: { hasGroundedEvidence: true, citedParagraphs: [1], matchedSourceQuotes: ['weave algebraic patterns'] },
        },
        personaReflectionInput: 'In [¶1], Ada explained how the engine could weave algebraic patterns.',
        dynamicReflectionQuestion: 'Why did Ada use the Jacquard loom analogy?',
        generatedContent: {
          id: 'res-w2-chat',
          type: 'persona',
          config: { personaSource: { excerpt: 'Ada Lovelace explained that the Analytical Engine could weave algebraic patterns.' } },
          data: [{ name: 'Ada Lovelace', year: '1843', role: 'Mathematician', context: 'Computing', quests: [] }],
        },
        personaInput: '',
        playbackState: {},
        panelTtsPending: [],
        formatInteractiveText: (txt) => txt,
        splitTextToSentences: (txt) => [txt],
        personaState: {
          mode: 'single',
          selectedCharacter: { name: 'Ada Lovelace', year: '1843', role: 'Mathematician', context: 'Computing', quests: [], rapport: 40, accumulatedXP: 30 },
          selectedCharacters: [],
          chatHistory: [{
            role: 'model',
            text: 'The Analytical Engine weaves algebraic patterns.',
            evidenceNote: 'Grounded in Ada’s 1843 Note A.',
            sourceEvidence: { quote: 'weave algebraic patterns' },
          }],
          suggestions: [],
          panelSuggestions: [],
          earnedBadges: [],
          isLoading: false,
        },
      }));
    });

    const crossCheckBtn = host.querySelector('[data-persona-evidence-crosscheck]');
    expect(crossCheckBtn).not.toBeNull();
    await act(async () => { crossCheckBtn.click(); });
    expect(setPersonaInput).toHaveBeenCalledWith(expect.stringContaining('[¶1]'));
    expect(setPersonaInput).toHaveBeenCalledWith(expect.stringContaining('weave algebraic patterns'));

    const dlBtn = host.querySelector('[data-persona-download-portfolio]');
    expect(dlBtn).not.toBeNull();
    await act(async () => { dlBtn.click(); });
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toBe('inquiry-portfolio-ada-lovelace.html');
  });

  it('renders PersonaReflectionReviewCard for both reflections and Role Swap with teacher grade override', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    globalThis.React = window.React = React;
    window.AlloModules = { PersonaRigor };
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    window.__alloT = (k) => k;
    window.AlloIcons = new Proxy({}, { get: () => () => React.createElement('span'), has: () => true });
    delete window.__teacherModuleLoaded;
    const teacherBuilt = fs.readFileSync(path.resolve('teacher_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(teacherBuilt)();
    const Card = window.AlloModules.PersonaReflectionReviewCard;
    expect(Card).toBeTruthy();

    const onSaveOverride = vi.fn();
    const reflectionItem = {
      id: 'pr-card-1',
      type: 'persona-reflection',
      title: 'Reflection: Ada Lovelace',
      config: {
        reflectionPrompt: 'Explain Ada’s metaphor.',
        reflectionText: 'She compared algebraic patterns to Jacquard weaving in ¶1.',
        score: 90,
        revisionCount: 1,
        revisionDelta: 15,
        dokLevel: 'DOK 3',
        targetStandards: ['RH.6-8.1'],
        questionCraft: { good: 3, neutral: 1, poor: 0, freeform: 2 },
        rubric: {
          score: 90,
          proficiencyBand: 'Exemplary',
          criteria: {
            insight: { score: 4, note: 'Nuanced claim.' },
            evidence: { score: 4, note: 'Verified quote.' },
            perspective: { score: 3, note: 'Historical framing.' },
          },
          evidenceCheck: { hasGroundedEvidence: true, citedParagraphs: [1], matchedSourceQuotes: ['weave algebraic patterns'] },
          nextStep: 'Compare against modern software.',
        },
      },
    };

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(Card, {
        item: reflectionItem,
        studentName: 'Grace',
        studentId: 'st-1',
        teacherOverride: null,
        onSaveOverride,
        addToast: vi.fn(),
      }));
    });

    expect(host.querySelector('[data-testid="teacher-persona-reflection-review"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="teacher-persona-rubric-grid"]')?.textContent).toContain('Claim & Insight');
    expect(host.textContent).toContain('Revised ×1 (+15 pts)');
    expect(host.textContent).toContain('weave algebraic patterns');

    // Open teacher grade override form and submit
    const toggleBtn = host.querySelector('[data-testid="teacher-persona-override-toggle"]');
    await act(async () => { toggleBtn.click(); });
    const form = host.querySelector('[data-testid="teacher-persona-override-form"]');
    expect(form).not.toBeNull();
    const scoreInput = form.querySelector('input[aria-label="Teacher persona grade override"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => {
      setter.call(scoreInput, '95/100');
      scoreInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    expect(onSaveOverride).toHaveBeenCalledWith('st-1', 'pr-card-1', { score: '95/100', note: '' });

    // Role Swap card rendering
    const roleSwapItem = {
      id: 'rs-card-1',
      type: 'persona-reflection',
      title: 'Role Swap: Ada Lovelace',
      config: {
        kind: 'role-swap',
        roleSwap: {
          mode: 'single',
          participants: ['Ada Lovelace'],
          entries: [{ speaker: 'Ada Lovelace', question: 'Why use a loom metaphor?', answer: 'Because punched cards direct patterns.', evidence: 'Jacquard loom weaves flowers', evidenceFound: true }],
          selfCheck: { inCharacter: true, usesEvidence: true, accurate: true },
        },
      },
    };
    await act(async () => {
      root.render(React.createElement(Card, {
        item: roleSwapItem,
        studentName: 'Grace',
        studentId: 'st-1',
        teacherOverride: null,
        onSaveOverride,
        addToast: vi.fn(),
      }));
    });
    expect(host.querySelector('[data-testid="teacher-persona-role-swap-entries"]')?.textContent).toContain('✓ Verified in source');
    expect(host.textContent).toContain('In character');
  });

  it('serializes Persona rigor settings in project save/load and renders [¶N] preview + starter questions in PersonaWorkspace', async () => {
    // 1. Verify project export/import serialization wiring
    const miscSource = fs.readFileSync(path.resolve('misc_handlers_source.jsx'), 'utf8');
    const hostHandlersSrc = fs.readFileSync(path.resolve('host_handlers_source.jsx'), 'utf8');
    expect(phaseKSource).toContain('personaRigorConfig:');
    expect(phaseKSource).toContain('defaultPersonaConfig:');
    expect(miscSource).toContain('rawData.settings.defaultPersonaConfig');
    expect(miscSource).toContain('rawData.personaRigorConfig');
    expect(hostHandlersSrc).toContain('setPersonaRigorLevel: __d.setPersonaRigorLevel');
    expect(hostHandlersSrc).toContain('suggestedQuestions');

    // 2. Render PersonaWorkspace with [¶1–¶2] source preview and starter-question Teacher Editor
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    globalThis.React = window.React = React;
    window.AlloModules = { PersonaRigor };
    window.AlloIcons = new Proxy({}, { get: () => () => React.createElement('span'), has: () => true });
    const wsModule = fs.readFileSync(path.resolve('view_persona_workspace_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(wsModule)();
    const PersonaWorkspaceView = window.AlloModules.PersonaWorkspace?.PersonaWorkspaceView;
    expect(typeof PersonaWorkspaceView).toBe('function');

    const StubIcon = () => React.createElement('span');
    const updatePersonaTeacherEditor = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(PersonaWorkspaceView, {
        t: (k) => k,
        History: StubIcon,
        Sparkles: StubIcon,
        MessageCircleQuestion: StubIcon,
        CheckCircle2: StubIcon,
        Plus: StubIcon,
        RefreshCw: StubIcon,
        Users: StubIcon,
        isTeacherMode: true,
        isProcessing: false,
        isGeneratingPersona: false,
        personaState: { mode: 'single', selectedCharacters: [] },
        generatedContent: {
          id: 'res-ws-1',
          type: 'persona',
          config: {
            personaSource: {
              topic: 'Analytical Engine',
              excerpt: 'Paragraph one about Ada Lovelace.\n\nParagraph two about Jacquard looms.',
            },
          },
          data: [{ name: 'Ada Lovelace', year: '1843', role: 'Mathematician', context: 'Computing', quests: [], suggestedQuestions: ['Why compare to a loom?'] }],
        },
        personaTeacherEditor: {
          index: 0,
          candidateName: 'Ada Lovelace',
          role: 'Mathematician',
          context: 'Computing',
          voice: 'Puck',
          guardrails: 'Stay grounded.',
          quests: [],
          suggestedQuestions: ['Why compare to a loom?'],
        },
        updatePersonaTeacherEditor,
        setPersonaTeacherEditor: vi.fn(),
        savePersonaTeacherEditor: vi.fn(),
        getPersonaVoiceOptions: () => ['Puck'],
        ErrorBoundary: ({ children }) => children,
      }));
    });

    expect(host.querySelector('[data-persona-workspace-source-para="1"]')?.textContent).toContain('¶1');
    expect(host.querySelector('[data-persona-workspace-source-para="2"]')?.textContent).toContain('¶2');
    expect(host.querySelector('[data-persona-starter-questions-editor]')).not.toBeNull();
    expect(host.querySelector('[data-persona-starter-question-input="0"]')?.value).toBe('Why compare to a loom?');
    await act(async () => { host.querySelector('[data-persona-add-starter-question]').click(); });
    expect(updatePersonaTeacherEditor).toHaveBeenCalledWith({ suggestedQuestions: ['Why compare to a loom?', ''] });
  });

  it('delivers Question-Craft summary, offline Role Swap portfolio download, Full Pack rigor sync, and Teacher batch Persona portfolio + CSV grade', async () => {
    // 1. Unit-test summarizeQuestionCraftFeedback & buildClassroomInquiryPortfoliosHtml
    const craft = PersonaRigor.summarizeQuestionCraftFeedback({ good: 2, neutral: 1, poor: 1, freeform: 1 }, ['closed_leading']);
    expect(craft.headline).toBe('Growing inquiry craft');
    expect(craft.takeaway).toContain('Closed or leading premise');

    const packetHtml = PersonaRigor.buildClassroomInquiryPortfoliosHtml([
      {
        studentName: '<img src=x onerror=alert(1)>Maya',
        subjectName: 'Ada Lovelace',
        kind: 'reflection',
        reflectionText: 'In [¶1], Ada compared the engine to a loom.',
        score: 91,
        proficiencyBand: 'Exemplary',
        teacherOverride: { score: '95/100', note: 'Great primary-source citation.' },
      },
      {
        studentName: 'Leo',
        subjectName: 'Role Swap: Ada Lovelace',
        kind: 'role-swap',
        roleSwapEntries: [{ speaker: 'Ada Lovelace', question: 'Why a loom?', answer: 'Punched cards guide algebra.', evidence: 'Jacquard loom', evidenceFound: true }],
      },
    ]);
    expect(packetHtml).toContain("default-src 'none'");
    expect(packetHtml).not.toContain('<img src=x');
    expect(packetHtml).toContain('Teacher Grade: 95/100');
    expect(packetHtml).toContain('✓ Verified in source');
    expect(packetHtml).toContain('page-break');

    // 2. Full Pack Persona rigor propagation contract
    const genHelpersSrc = fs.readFileSync(path.resolve('generation_helpers_source.jsx'), 'utf8');
    const hostHtmlSrc = fs.readFileSync(path.resolve('AlloFlowANTI.txt'), 'utf8');
    expect(genHelpersSrc).toContain("'personaRigorLevel'");
    expect(genHelpersSrc).toContain("'personaConventionsPolicy'");
    expect(genHelpersSrc).toContain("'personaChoiceCoachingMode'");
    expect(hostHtmlSrc).toMatch(/personaCustomInstructions,\s*\r?\n\s*personaRigorLevel,\s*\r?\n\s*personaConventionsPolicy,\s*\r?\n\s*personaChoiceCoachingMode,/);

    // 3. PersonaChatView renders Your Inquiry Craft on Reflection screen AND zero-AI Role Swap Download Portfolio
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    globalThis.React = window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => React.createElement('span'), has: () => true });
    window.AlloModules = { PersonaRigor };
    const viewModule = fs.readFileSync(path.resolve('view_persona_chat_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(viewModule)();
    const PersonaChatView = window.AlloModules.PersonaChatView;
    const downloads = [];
    window.safeDownloadBlob = (blob, filename) => downloads.push({ blob, filename });
    const propNames = [...new Set([...viewPersonaChatSource.matchAll(/var \w+ = props\.(\w+)/g)].map((m) => m[1]))];
    const baseProps = {};
    for (const name of propNames) baseProps[name] = /^(handle|set|generate|stop)/.test(name) ? vi.fn() : /Ref$/.test(name) ? React.createRef() : false;

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    // 3a. Reflection screen shows Question-Craft summary (even in default summary_only mode)
    window.__alloAiUsable = () => true;
    window.callGemini = vi.fn();
    await act(async () => {
      root.render(React.createElement(PersonaChatView, {
        ...baseProps,
        t: (k) => k,
        appId: 'w3-chat',
        studentNickname: 'Maya',
        theme: 'light',
        ErrorBoundary: ({ children }) => children,
        CharacterColumn: () => null,
        HarmonyMeter: () => null,
        studentProjectSettings: { allowPersonaFreeResponse: true },
        isPersonaReflectionOpen: true,
        reflectionFeedback: { score: 88, proficiencyBand: 'Proficient', feedback: 'Strong reflection.', xpEarned: 30, canRevise: false },
        personaReflectionInput: 'Ada connected algebraic patterns to punched cards.',
        generatedContent: { id: 'res-w3', type: 'persona', config: { personaSource: { excerpt: 'Ada Lovelace compared the Analytical Engine to a Jacquard loom.' } }, data: [{ name: 'Ada Lovelace', quests: [], suggestedQuestions: ['Why compare it to a loom?'] }] },
        personaInput: '',
        playbackState: {},
        panelTtsPending: [],
        formatInteractiveText: (txt) => txt,
        splitTextToSentences: (txt) => [txt],
        personaState: {
          mode: 'single',
          selectedCharacter: { name: 'Ada Lovelace', quests: [], suggestedQuestions: ['Why compare it to a loom?'], rapport: 50, accumulatedXP: 50 },
          selectedCharacters: [],
          chatHistory: [{ role: 'model', text: 'Welcome.' }],
          suggestions: [],
          panelSuggestions: [],
          earnedBadges: [],
          questionCraft: { good: 3, neutral: 1, poor: 0, coached: 0, freeform: 1 },
          isLoading: false,
        },
      }));
    });
    expect(host.querySelector('[data-persona-reflection-craft-summary]')?.textContent).toContain('Strong inquiry craft');
    expect(host.querySelector('[data-persona-reflection-craft-summary]')?.textContent).toContain('Strong 3');

    // 3b. Zero-AI Role Swap mode lets student download Role Swap portfolio offline
    window.__alloAiUsable = () => false;
    delete window.callGemini;
    await act(async () => {
      root.render(React.createElement(PersonaChatView, {
        ...baseProps,
        t: (k) => k,
        appId: 'w3-rs',
        studentNickname: 'Maya',
        theme: 'light',
        ErrorBoundary: ({ children }) => children,
        CharacterColumn: () => null,
        HarmonyMeter: () => null,
        studentProjectSettings: { allowPersonaFreeResponse: true },
        isPersonaReflectionOpen: false,
        generatedContent: { id: 'res-w3-rs', type: 'persona', config: { personaSource: { excerpt: 'Ada Lovelace compared the Analytical Engine to a Jacquard loom.' } }, data: [{ name: 'Ada Lovelace', quests: [], suggestedQuestions: ['Why compare it to a loom?'] }] },
        personaInput: '',
        playbackState: {},
        panelTtsPending: [],
        formatInteractiveText: (txt) => txt,
        splitTextToSentences: (txt) => [txt],
        personaState: {
          mode: 'single',
          selectedCharacter: { name: 'Ada Lovelace', quests: [], suggestedQuestions: ['Why compare it to a loom?'], rapport: 20, accumulatedXP: 0 },
          selectedCharacters: [],
          chatHistory: [{ role: 'model', text: 'Welcome.' }],
          suggestions: [],
          panelSuggestions: [],
          earnedBadges: [],
          roleSwap: {
            key: 'single:Ada Lovelace:res-w3-rs',
            active: 'Ada Lovelace::0::Why compare it to a loom?',
            answers: { 'Ada Lovelace::0::Why compare it to a loom?': { speaker: 'Ada Lovelace', question: 'Why compare it to a loom?', answer: 'Punched cards weave patterns.', evidence: 'Jacquard loom' } },
            checks: { inCharacter: true, usesEvidence: true, accurate: false },
          },
          isLoading: false,
        },
      }));
    });
    const rsDlBtn = host.querySelector('[data-role-swap-download-portfolio]');
    expect(rsDlBtn).not.toBeNull();
    expect(rsDlBtn.disabled).toBe(false);
    await act(async () => { rsDlBtn.click(); });
    expect(downloads.some((d) => d.filename === 'role-swap-portfolio-ada-lovelace.html')).toBe(true);

    // 4. Teacher Dashboard Bulk Persona Portfolio Export + Persona Teacher Grade CSV column
    delete window.__teacherModuleLoaded;
    window.AlloModules = { PersonaRigor };
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    window.__alloT = (k) => k;
    const teacherBuilt = fs.readFileSync(path.resolve('teacher_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(teacherBuilt)();
    const TeacherDashboard = window.AlloModules.TeacherDashboard;
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });
    if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:stub';
    if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

    const student = {
      id: 'st-w3-1',
      studentNickname: 'Maya',
      timestamp: '2026-12-01T12:00:00.000Z',
      history: [{
        id: 'pr-w3-1',
        type: 'persona-reflection',
        title: 'Reflection: Ada Lovelace',
        config: { score: 89, reflectionText: 'Ada envisioned symbolic computation.', rubric: { score: 89, proficiencyBand: 'Proficient' } },
      }],
      stats: { totalXP: 180 },
    };
    await act(async () => {
      root.render(React.createElement(TeacherDashboard, {
        onClose: () => {},
        dashboardData: [student],
        setDashboardData: () => {},
        addToast: vi.fn(),
        setSelectedStudentId: () => {},
        selectedStudentId: null,
        setDashboardView: () => {},
        dashboardView: 'list',
        generateResourceHTML: () => '',
        onOpenBehaviorLens: () => {},
        callGemini: async () => '',
      }));
    });
    const bulkPersonaBtn = host.querySelector('[data-testid="teacher-bulk-export-persona-portfolios"]');
    expect(bulkPersonaBtn).not.toBeNull();
    expect(bulkPersonaBtn.disabled).toBe(false);
    await act(async () => { bulkPersonaBtn.click(); });
    expect(blobs.some((b) => b.includes('Class Persona Inquiry Portfolios') && b.includes('Ada envisioned symbolic computation'))).toBe(true);

    const csvBtn = host.querySelector('[data-help-key="dashboard_export_csv_btn"]');
    await act(async () => { csvBtn.click(); });
    const csvText = blobs[blobs.length - 1];
    expect(csvText.split('\r\n')[0]).toContain('Persona Teacher Grade');
  });
});
