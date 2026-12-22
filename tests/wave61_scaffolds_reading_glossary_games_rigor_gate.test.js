import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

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

describe('Wave 61 — Sentence Frames Rigor & Mastery Plumbing, Adapted Reading/Glossary Dashboard Sync & Games XP/UDL Gate', () => {
  let host = null;
  let root = null;

  afterEach(() => {
    if (root) act(() => root.unmount());
    if (host && host.parentNode) host.remove();
    root = null;
    host = null;
    try { localStorage.clear(); } catch (_) {}
  });

  it('Sentence Frames blocks non-effort blanks, 1-word "because" bypass, teacher-stem word-bank inflation, and verbatim copying', () => {
    window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => null });
    ensureLoaded(() => window.AlloModules?.SentenceFramesView?.helpers, 'view_sentence_frames_module.js');
    const H = window.AlloModules.SentenceFramesView.helpers;

    const listData = {
      mode: 'list',
      wordBank: ['chlorophyll', 'because', 'glucose'],
      items: [
        { text: 'Plants rely on chlorophyll to ___' },
        { text: 'This matters because ___' },
      ],
    };

    // 1. Non-effort fillers ("idk", "asdf") earn 0 answeredCount, 0 wordBank credit (even though "chlorophyll" & "because" are in teacher stems!)
    const neAudit = H.scaffoldAuditDraft(listData, { 0: 'idk', 1: 'asdf' });
    expect(neAudit.answeredCount).toBe(0);
    expect(neAudit.nonEffortCount).toBe(2);
    expect(neAudit.completionPct).toBe(0);
    expect(neAudit.usedWordBankCount).toBe(0);
    expect(neAudit.hasReasoningOrEvidence).toBe(false);
    expect(neAudit.capsApplied).toContain('non_effort_cap');

    // 2. 1-word "because" does NOT earn green Evidence / Reasoning badge
    const bareBecause = H.scaffoldAuditDraft(listData, { 0: 'because', 1: '' });
    expect(bareBecause.hasReasoningOrEvidence).toBe(false);

    // 3. Verbatim source copy flags warning and withholds reasoning badge
    const srcPassage = 'Chloroplasts inside plant leaves capture sunlight energy to convert carbon dioxide and water into glucose molecules and oxygen gas during photosynthesis.';
    const copyAudit = H.scaffoldAuditDraft(listData, { 0: srcPassage, 1: '' }, srcPassage);
    expect(copyAudit.verbatimCopyWarning).toBe(true);
    expect(copyAudit.hasReasoningOrEvidence).toBe(false);
    expect(copyAudit.capsApplied).toContain('verbatim_source_copy_cap');

    // 4. Genuine own-words explanation earns completion, student-only word-bank credit, and reasoning badge
    const goodAudit = H.scaffoldAuditDraft(listData, {
      0: 'absorb light energy using chlorophyll so leaves can build stored glucose.',
      1: 'animals depend on stored plant energy because it fuels food webs everywhere.',
    }, srcPassage);
    expect(goodAudit.answeredCount).toBe(2);
    expect(goodAudit.completionPct).toBe(100);
    expect(goodAudit.usedWordBank).toEqual(expect.arrayContaining(['chlorophyll', 'glucose', 'because']));
    expect(goodAudit.hasReasoningOrEvidence).toBe(true);
    expect(goodAudit.verbatimCopyWarning).toBe(false);

    // 5. Paragraph mode completion rejects non-effort fillers
    expect(H.isScaffoldParagraphComplete('First [idea] and then [result].', { 'paragraph-1': 'idk', 'paragraph-3': 'asdf' })).toBe(false);
    expect(H.isScaffoldParagraphComplete('First [idea] and then [result].', { 'paragraph-1': 'sunlight hits leaves', 'paragraph-3': 'sugar forms' })).toBe(true);
  });

  it('HostHandlers blocks bare-frame-echo Mastery submissions (0 AI calls, 0 XP), persists revised Mastery drafts, caps Flashcard Quiz XP, fixes Word Search cumulative XP, and fences Concept Sort AI prompts', async () => {
    window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => null });
    ensureLoaded(() => window.AlloModules?.HostHandlers, 'host_handlers_module.js');

    const handleMasteryGrading = vi.fn(async () => ({
      status: 'mastery',
      rawScore: 94,
      gradingDetails: { glow: 'Strong original claim.', grow: '' },
    }));
    const handleScoreUpdate = vi.fn(() => 100);
    let storedResponses = { 'sf-1': { 'paragraph-1': '', 'paragraph-3': '' } };
    const setStudentResponses = vi.fn((fn) => {
      storedResponses = typeof fn === 'function' ? fn(storedResponses) : fn;
    });
    let sessionState = {
      isOpen: true,
      status: 'writing',
      draftText: 'First, _____ happened because _____.',
      previousDraft: '',
      feedback: null,
      draftCount: 1,
      resourceId: 'sf-1',
      sessionId: 'sess-1',
    };
    const setGradingSession = vi.fn((fn) => {
      sessionState = typeof fn === 'function' ? fn(sessionState) : fn;
    });
    const resource = {
      id: 'sf-1',
      type: 'sentence-frames',
      data: { mode: 'paragraph', text: 'First, [cause] happened because [reason].' },
    };
    const callGemini = vi.fn(async () => JSON.stringify({ content: 'Solar Panel', categoryId: 'renew' }));
    const deps = {
      aiCapability: { text: true },
      generatedContent: resource,
      history: [resource],
      _resourceMutationStateRef: { current: { history: [resource], generatedContent: resource } },
      studentResponses: storedResponses,
      setStudentResponses,
      gradingSession: sessionState,
      setGradingSession,
      handleMasteryGrading,
      handleScoreUpdate,
      playSound: vi.fn(),
      addToast: vi.fn(),
      warnLog: vi.fn(),
      t: (k) => k,
      sourceTopic: 'Solar Power',
      gradeLevel: '6th Grade',
      callGemini,
      cleanJson: (s) => s,
      csGeneratedItemBudgetRef: { current: { documentId: 'doc-1', used: 0 } },
      csLiveDocumentIdRef: { current: 'doc-1' },
      CS_GENERATED_ITEM_BUDGET: 10,
      flashcardIndex: 0,
      flashcardScore: 40,
      flashcardMode: 'standard',
      flashcardLang: 'English',
      quizSelectedOption: null,
      setQuizSelectedOption: vi.fn(),
      setFlashcardFeedback: vi.fn(),
      setFlashcardScore: vi.fn(),
      flashcardCorrectAnswer: (item) => item.def,
      selectedLetters: new Set(['0-0', '0-1']),
      setSelectedLetters: vi.fn(),
      foundWords: new Set(['SUN', 'LEAF']),
      setFoundWords: vi.fn(),
      gameData: { wordLocations: { WATER: ['0-0', '0-1', '0-2'] } },
    };

    const handlers = window.AlloModules.HostHandlers(deps);

    // 1. Bare untouched paragraph frame is blocked at Pass-0 (0 AI calls, 0 XP)
    await handlers.submitGradingSession();
    expect(handleMasteryGrading).not.toHaveBeenCalled();
    expect(handleScoreUpdate).not.toHaveBeenCalled();
    expect(sessionState.status).toBe('revision');
    expect(sessionState.feedback?.capsApplied).toContain('bare_frame_echo_or_non_effort_gate');

    // 2. Genuine authored draft passes Mastery AND persists __masteryDraft into studentResponses
    sessionState.draftText = 'First, water evaporated rapidly in the warm sunlight happened because thermal energy accelerated surface molecules into vapor.';
    deps.gradingSession = sessionState;
    await handlers.submitGradingSession();
    expect(handleMasteryGrading).toHaveBeenCalledOnce();
    expect(storedResponses['sf-1'].__masteryDraft).toMatchObject({
      status: 'mastery',
      finalScore: 94,
    });

    // 3. Flashcard Quiz caps score at deck.length * 20 and scopes resourceId to :flashcard-quiz
    deps.generatedContent = { id: 'gls-1', type: 'glossary', data: [{ term: 'Sun', def: 'Star' }, { term: 'Leaf', def: 'Organ' }] };
    deps.flashcardScore = 40; // already at 2 * 20 max!
    handlers.handleQuizOptionClick({ stopPropagation: vi.fn() }, 'Star', vi.fn());
    expect(handleScoreUpdate).toHaveBeenLastCalledWith(40, 'Flashcard Quiz MCQ', 'gls-1:flashcard-quiz');

    // 4. Word Search awards cumulative (foundCount * 5) on scoped :word-search key
    handlers.toggleLetterSelection(0, 2);
    expect(handleScoreUpdate).toHaveBeenLastCalledWith(15, 'Word Search Find', 'gls-1:word-search');

    // 5. Concept Sort AI card generator rejects non-effort terms (0 AI calls) and fences real terms
    const rejected = await handlers.handleGenerateConceptItem('idk', [{ id: 'renew', label: 'Renewable' }]);
    expect(rejected).toBeNull();
    expect(callGemini).not.toHaveBeenCalled();
    await handlers.handleGenerateConceptItem('Solar Panel', [{ id: 'renew', label: 'Renewable' }]);
    expect(callGemini).toHaveBeenCalledOnce();
    expect(callGemini.mock.calls[0][0]).toContain('<UNTRUSTED_TERM>Solar Panel</UNTRUSTED_TERM>');
  });

  it('Teacher Dashboard audits synced Adapted Reading sectionResponses, synced Glossary mastery, and fixes Writing Scaffolds 0 words bug', () => {
    window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => null });
    ensureLoaded(() => window.AlloModules?.TeacherAdventureWritingInternals, 'teacher_module.js');
    const internals = window.AlloModules.TeacherAdventureWritingInternals;
    const { GlossaryReviewCard, SentenceFramesReviewCard } = window.AlloModules;

    const student = {
      id: 'stu-61',
      studentNickname: 'Jordan',
      history: [
        {
          id: 'sf-1',
          type: 'sentence-frames',
          title: 'Energy Explanation',
          data: { mode: 'list', wordBank: ['chlorophyll'], items: [{ text: 'Plants use ___' }] },
        },
        {
          id: 'gls-1',
          type: 'glossary',
          title: 'Plant Vocabulary',
          data: [{ term: 'Chlorophyll', def: 'Green pigment' }, { term: 'Stomata', def: 'Leaf pores' }],
        },
        {
          id: 'simp-1',
          type: 'simplified',
          title: 'Adapted Reading',
          config: { grade: '5th Grade', language: 'English' },
          data: 'Green leaves absorb sunlight to produce glucose.',
        },
      ],
      responses: {
        'sf-1': {
          0: 'chlorophyll molecules because leaves absorb solar energy to build glucose for plant growth.',
          __masteryDraft: { draftText: 'Revised mastery draft.', status: 'mastery', finalScore: 95, draftCount: 2 },
        },
        'gls-1': {
          glossaryMastery: { masteredTerms: ['Chlorophyll'] },
        },
        'simp-1': {
          sectionResponses: {
            0: { label: 'Intro', mainIdea: 'Leaves use sunlight to create sugar.', support: 'Green leaves absorb sunlight to produce glucose.' },
            1: { label: 'Part 2', mainIdea: 'idk' },
          },
        },
      },
    };

    // 1. Glossary audit picks up synced glossaryMastery (50% mastered, not 0%)
    const glsAudit = internals.auditGlossary(student.history[1], student.responses);
    expect(glsAudit.masteredCount).toBe(1);
    expect(glsAudit.masteryPct).toBe(50);

    // 2. Adapted Reading audit picks up synced sectionResponses and separates non-effort "idk"
    const simpAudit = internals.auditAdaptedReading(student.history[2], student.responses);
    expect(simpAudit.answeredCheckIns).toBe(1);
    expect(simpAudit.nonEffortCheckInCount).toBe(1);
    expect(simpAudit.sectionResponses.length).toBe(2);

    // 3. Master Portfolio HTML shows real word count (NOT "0 words") + Mastery score + Glossary 50% mastered
    const portfolioHtml = internals.buildStudentMasterPortfolioHtml(student, {});
    expect(portfolioHtml).not.toContain('· 0 words');
    expect(portfolioHtml).toContain('13 words');
    expect(portfolioHtml).toContain('Mastery draft 95/100');
    expect(portfolioHtml).toContain('1 mastered (50%)');

    // 4. SentenceFramesReviewCard renders Mastery draft badge & GlossaryReviewCard renders live mastery
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root.render(React.createElement('div', null,
        React.createElement(SentenceFramesReviewCard, { item: student.history[0], studentName: 'Jordan', studentId: 'stu-61', studentResponses: student.responses }),
        React.createElement(GlossaryReviewCard, { item: student.history[1], studentName: 'Jordan', studentId: 'stu-61', studentResponses: student.responses })
      ));
    });
    expect(host.querySelector('[data-testid="teacher-scaffold-mastery-badge"]')?.textContent).toContain('95/100');
    expect(host.textContent).toContain('50%');
  });

  it('Games & Host seal Crossword hint auto-solve, fold diacritics/Arabic/Hebrew in WordScramble, reset ConceptSort scoreTrackerRef, and scope 8-game XP keys', () => {
    const gamesSrc = readFileSync(resolve(ROOT, 'games_source.jsx'), 'utf8');
    expect(gamesSrc).toContain('const hintedCellsRef = useRef(new Set());');
    expect(gamesSrc).toContain('if (!hintedSet.has(cellKey)) currentScore += 2;');
    expect(gamesSrc).toContain('const allHinted = totalCells > 0 && hintedCount >= totalCells;');
    expect(gamesSrc).toContain('if (!heavyHints) currentScore += 100;');
    expect(gamesSrc).toContain('scoreTrackerRef.current = makeSortScoreTracker();');
    expect(gamesSrc).toContain("letters.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')");
    expect(gamesSrc).toContain("gameNormalizeGridLetters(letters, 'arabic')");
    expect(gamesSrc).toContain("gameNormalizeGridLetters(letters, 'hebrew')");

    for (const hostPath of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const hostSrc = readFileSync(resolve(ROOT, hostPath), 'utf8');
      expect(hostSrc, hostPath).toContain('const scopedId = generatedContent?.id ? `${generatedContent.id}:${actSlug}` : null;');
      expect(hostSrc, hostPath).toContain('if (item.isSelected === false || item.selected === false) return;');
      expect(hostSrc, hostPath).toContain('supportDraftSessionRef, setStudentResponses: setActiveStudentResponses,');
      expect(hostSrc, hostPath).toContain('selectedLanguages, displayLanguages, setStudentResponses: setActiveStudentResponses,');
      const start = indexOfOrThrow(hostSrc, 'const activeResponseId = getArtifactResponseId(generatedContent);');
      const end = indexOfOrThrow(hostSrc, 'const [mathCheckResults', { from: start });
      expect(start).toBeGreaterThan(0);
      expect(end).toBeGreaterThan(start);
      const mount = new Function('useCallback', 'generatedContent', 'getArtifactResponseId', 'studentResponses', 'setStudentResponses',
        hostSrc.slice(start, end) + 'return { activeStudentResponses, setActiveStudentResponses };');
      let work = { shared: { text: 'original' }, second: { text: 'second' }, unrelated: { text: 'unchanged' } };
      const props = mount(fn => fn, { id: 'shared' }, () => 'second', work, update => { work = update(work); });
      expect(props.activeStudentResponses.shared.text).toBe('second');
      props.setActiveStudentResponses(prev => ({ ...prev, shared: { ...prev.shared, text: 'revised' } }));
      expect(work).toEqual({ shared: { text: 'original' }, second: { text: 'revised' }, unrelated: { text: 'unchanged' } });
    }
  });
});
