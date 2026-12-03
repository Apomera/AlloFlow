import { beforeAll, afterEach, describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';
import * as engine from '../lesson_board_engine.js';
import { makeWaterworksBoard, WATERWORKS_SOURCE } from '../lesson_board_demo.js';
import { selectRetrievalCandidate } from '../lesson_board_retrieval.js';
import { cleanQuote } from '../lesson_board_strings.js';
import { recordResponses, recordReveal } from '../lesson_board_responses.js';
import * as quality from '../lesson_board_quality.js';
import { prepareReplay } from '../lesson_board_replay.js';

const require = createRequire(import.meta.url);
const { makeBoard, source } = require('../dev-tools/fixtures/lesson_board.cjs');
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

let UI, QuizView, root, host;

const find = selector => host.querySelector(selector);
const all = selector => [...host.querySelectorAll(selector)];
const click = async selector => {
  const node = typeof selector === 'string' ? find(selector) : selector;
  expect(node, String(selector)).toBeTruthy();
  await act(async () => {
    node.click();
    await new Promise(resolve => setTimeout(resolve, 0));
  });
};

function solveMove(board, run, id, { wrongFirst = false, dice = [6, 6] } = {}) {
  if (engine.stepOf(run).phase === 'review') {
    if (engine.fieldOpportunity(board, run)?.pending) run = engine.merge(run, engine.chooseFieldOpportunity(board, run, 'collect'));
    run = engine.merge(run, engine.advance(board, run));
  }
  run = engine.merge(run, engine.begin(board, run, id));
  if (engine.stepOf(run).phase === 'answer') {
    const node = board.locations.find(item => item.id === id);
    const right = engine.solution(node);
    const wrong = right === '0' ? '1' : '0';
    if (wrongFirst) {
      run = engine.merge(run, engine.processAction(board, run, { attemptId: 'r', requestId: engine.requestId(run, 'a'), turn: run.turn, kind: 'answer', targetId: id, value: wrong }, 'solo', { attemptId: 'r', active: true }));
      run = engine.merge(run, engine.resolve(board, run, { solo: {} }, { dice }));
      run = engine.merge(run, engine.retry(board, run));
    }
    run = engine.merge(run, engine.processAction(board, run, { attemptId: 'r', requestId: engine.requestId(run, 'a'), turn: run.turn, kind: 'answer', targetId: id, value: right }, 'solo', { attemptId: 'r', active: true }));
    run = engine.merge(run, engine.resolve(board, run, { solo: {} }, { dice }));
  }
  return run;
}

async function mount(Component, props = {}) {
  if (!root) {
    host = document.createElement('div');
    host.className = 'lb';
    document.body.append(host);
    root = createRoot(host);
  }
  await act(async () => root.render(React.createElement(Component, { t: key => key, ...props })));
}

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t: key => key });
  window.UiLanguageSelector = () => null;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  window.__alloHooks = { useFocusTrap() {} };
  window.__alloFirebase = { db: {}, doc: (_, ...parts) => parts.join('/'), getDoc: vi.fn(), updateDoc: vi.fn() };
  window.__alloShared = { db: {}, warnLog() {} };
  const code = require('node:child_process').execFileSync(process.execPath, [
    '-e',
    "process.stdout.write(require('esbuild').buildSync({stdin:{contents:\"export {BoardView,Activity,Styles} from './lesson_board_ui.jsx';export {ConstructionFundingPicker} from './lesson_board_funding_ui.jsx';export {FieldEncounter} from './lesson_board_encounters_ui.jsx';export {TeacherLearningReview} from './lesson_board_review.jsx';export {IndependentPractice} from './lesson_board_play_extras.jsx';export {AdaptiveReplay} from './lesson_board_replay_ui.jsx';export {LessonBoardSetup,LessonBoardStudent} from './lesson_board_source.jsx';\",resolveDir:process.cwd()},bundle:true,write:false,format:'iife',globalName:'RefineUI',jsxFactory:'React.createElement',jsxFragment:'React.Fragment'}).outputFiles[0].text)"
  ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  UI = new Function(code + ';return RefineUI;')();
  loadAlloModule('view_quiz_module.js');
  QuizView = window.AlloModules.QuizView;
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = host = null;
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

describe('Phase 1 & 2 Lesson Board refinements', () => {
  it('renders clickable answer cards for choice and settings and keeps list controls synced', async () => {
    const board = makeBoard();
    let value = '';
    const onChange = vi.fn(next => { value = next; });
    await mount(UI.Activity, { node: board.locations[0], value, onChange });
    expect(all('[data-board-choice-card]')).toHaveLength(board.locations[0].options.length);
    await click('[data-board-choice-card="1"]');
    expect(onChange).toHaveBeenCalledWith('1');
    await mount(UI.Activity, { node: board.locations[0], value, onChange });
    expect(find('[data-board-choice-card="1"]').getAttribute('aria-pressed')).toBe('true');
    expect(find('[data-board-choice]').value).toBe('1');

    // Settings node uses clickable option cards per control without erasing siblings.
    const settingsNode = board.locations.find(node => node.kind === 'settings');
    value = engine.initialDraft(settingsNode);
    onChange.mockClear();
    await mount(UI.Activity, { node: settingsNode, value, onChange });
    await click('[data-board-control-card="0_1"]');
    expect(onChange).toHaveBeenCalledWith('1,');
    await mount(UI.Activity, { node: settingsNode, value, onChange });
    await click('[data-board-control-card="1_0"]');
    expect(onChange).toHaveBeenCalledWith('1,0');
    await mount(UI.Activity, { node: settingsNode, value, onChange });
    expect(find('[data-board-control="0"]').value).toBe('1');
    expect(find('[data-board-control="1"]').value).toBe('0');
  });

  it('unlocks lesson evidence progressively after Hint 2, strips Answer key lines, and unlocks immediately on retry', async () => {
    const board = makeBoard();
    board.locations[0].sourceQuote = 'Water evaporates when heated.\nAnswer key: Evaporation\nChoices (including distractors): Condensation; Evaporation';
    expect(cleanQuote(board.locations[0].sourceQuote)).toBe('Water evaporates when heated.');

    const run = engine.merge(engine.emptyRun(), engine.begin(board, engine.emptyRun(), 'heater'));
    await mount(UI.BoardView, { board, run, role: 'solo', uid: 'solo', onAnswer: vi.fn() });

    // Fresh attempt: Hint 1 is collapsed, Hint 2 not yet unlocked, evidence locked until Hint 2 is opened.
    expect(find('[data-board-hint="1"]').open).toBe(false);
    expect(find('[data-board-hint="2"]')).toBeNull();
    expect(find('[data-board-evidence-shown]')).toBeNull();
    expect(find('[data-evidence-locked]')).toBeTruthy();
    expect(find('[data-board-hints]').textContent).not.toContain('Water evaporates when heated');

    await click('[data-hint-reveal="1"]');
    expect(find('[data-board-hint="2"]')).toBeTruthy();
    expect(find('[data-evidence-locked]')).toBeTruthy();

    await click('[data-hint-reveal="2"]');
    expect(find('[data-evidence-locked]')).toBeNull();
    expect(find('[data-hint-reveal="evidence"]')).toBeTruthy();

    await click('[data-hint-reveal="evidence"]');
    const shown = find('[data-board-evidence-shown]');
    expect(shown).toBeTruthy();
    expect(shown.textContent).toContain('Water evaporates when heated.');
    expect(shown.textContent).not.toContain('Answer key:');

    // On a retry round, Hint 1, Hint 2, and the lesson evidence unlock are already available.
    let missed = engine.merge(run, engine.processAction(board, run, { attemptId: 'a', turn: 0, requestId: engine.requestId(run, 'a'), kind: 'answer', targetId: 'heater', value: '0' }, 'solo', { attemptId: 'a', active: true }));
    missed = engine.merge(missed, engine.resolve(board, missed, { solo: {} }));
    const retried = engine.merge(missed, engine.retry(board, missed));
    await mount(UI.BoardView, { board, run: retried, role: 'solo', uid: 'solo', onAnswer: vi.fn() });
    expect(find('[data-board-hint="2"]')).toBeTruthy();
    expect(find('[data-hint-reveal="evidence"]')).toBeTruthy();
  });

  it('offers non-revealing retry evidence and withholds solution reveal from live students', async () => {
    const board = makeBoard();
    let run = engine.merge(engine.emptyRun(), engine.begin(board, engine.emptyRun(), 'heater'));
    run = engine.merge(run, engine.processAction(board, run, { attemptId: 'a', turn: 0, requestId: engine.requestId(run, 'a'), kind: 'answer', targetId: 'heater', value: '0' }, 'student-1', { attemptId: 'a', active: true }));
    run = engine.merge(run, engine.resolve(board, run, { 'student-1': { name: 'Sam' } }));

    const onReveal = vi.fn();
    await mount(UI.BoardView, { board, run, role: 'solo', uid: 'student-1', onReveal });
    expect(find('details[data-board-source-quote]')).toBeNull();
    const retryEvidence = find('details[data-board-retry-evidence]');
    expect(retryEvidence).toBeTruthy();
    expect(retryEvidence.textContent).toContain(board.locations[0].sourceQuote);
    expect(onReveal).not.toHaveBeenCalled();
    expect(find('details[data-board-reveal]')).toBeTruthy();

    // Live student cannot silently peek at solution before teacher opens retry/reveal.
    await mount(UI.BoardView, { board, run, role: 'student', uid: 'student-1', roster: { 'student-1': { name: 'Sam' } }, onReveal });
    expect(find('details[data-board-retry-evidence]')).toBeTruthy();
    expect(find('details[data-board-reveal]')).toBeNull();
    expect(find('[data-student-reveal-held]')).toBeTruthy();
    expect(find('[data-student-more-tools]')).toBeTruthy();
    expect(find('[data-open-planning]')).toBeNull();
  });

  it('hides encounter banners during answering, surfaces Momentum in TabletopHud, and expands answer focus', async () => {
    const board = { ...makeBoard(), playStyle: 'tabletop', chance: true, goal: 'expedition' };
    let run = solveMove(board, solveMove(board, engine.emptyRun(), 'heater', { dice: [1, 1] }), 'cloud', { dice: [1, 1] });
    run = engine.merge(run, engine.chooseFieldOpportunity(board, run, 'prepare'));
    run = engine.merge(run, engine.advance(board, run));

    // In choose phase: Momentum is 2/2 ready, and active preparation banner is visible.
    await mount(UI.BoardView, { board, run, role: 'solo', uid: 'solo', onMove: vi.fn() });
    expect(find('[data-tabletop-momentum="2"]')).toBeTruthy();
    expect(find('[data-tabletop-momentum="2"]').textContent).toContain('Momentum ready');
    expect(find('.lb-current [data-field-preparation]')).toBeTruthy();

    // Enter answer phase: encounter banner hidden so question gets full focus, expand toggle works.
    const answering = engine.merge(run, engine.begin(board, run, 'rain'));
    await mount(UI.BoardView, { board, run: answering, role: 'solo', uid: 'solo', onAnswer: vi.fn() });
    expect(find('.lb-current [data-field-preparation]')).toBeNull();
    expect(find('[data-answer-focus-toggle]')).toBeTruthy();
    expect(find('[data-board-play]').getAttribute('data-answer-expanded')).toBeNull();
    await click('[data-answer-focus-toggle]');
    expect(find('[data-board-play]').getAttribute('data-answer-expanded')).toBe('true');
  });

  it('offers optional zero-penalty tabletop Retrieval Checkpoints during travel turns', async () => {
    const board = { ...makeBoard(), playStyle: 'tabletop', goal: 'expedition' };
    let run = solveMove(board, engine.emptyRun(), 'heater', { wrongFirst: true });
    run = solveMove(board, run, 'cloud');
    // Travel back to explored heater -> triggers cleared-space travel review.
    run = engine.merge(run, engine.advance(board, run));
    run = engine.merge(run, engine.begin(board, run, 'heater'));
    const before = JSON.stringify(run);

    // Candidate prioritizes earlier visited stops (other than arrival stop heater -> cloud, or retried stops when available).
    const candidate = selectRetrievalCandidate(board, run, 'solo', []);
    expect(candidate).toBeTruthy();
    expect(candidate.original.id).toBe('cloud');

    const onAdvance = vi.fn();
    await mount(UI.BoardView, { board, run, role: 'solo', uid: 'solo', onAdvance });
    expect(find('[data-retrieval-checkpoint="ready"]')).toBeTruthy();
    expect(find('[data-board-next]').disabled).toBe(false);

    await click('[data-retrieval-start]');
    expect(find('[data-retrieval-checkpoint="open"]')).toBeTruthy();

    // Solve the retrieval activity (cloud is settings) and check memory.
    const cloudNode = candidate.node;
    for (let i = 0; i < cloudNode.controls.length; i++) {
      await click('[data-retrieval-checkpoint] [data-board-control-card="' + i + '_' + cloudNode.controls[i].answer + '"]');
    }
    await click('[data-retrieval-check]');
    expect(find('[data-retrieval-result="correct"]')).toBeTruthy();
    expect(find('[data-retrieval-count]').textContent).toContain('Quick memory checks completed: 1');
    expect(JSON.stringify(run)).toBe(before);

    // Next move button stays completely unblocked.
    await click('[data-board-next]');
    expect(onAdvance).toHaveBeenCalledTimes(1);
  });

  it('folds advanced encounter tactics in Relaxed play while keeping all 9 available and open in Strategic play', async () => {
    const base = { ...makeBoard(), playStyle: 'tabletop', chance: true, goal: 'expedition' };
    const relaxedRun = solveMove(base, solveMove(base, engine.emptyRun(), 'heater', { dice: [1, 1] }), 'cloud', { dice: [6, 6] });

    await mount(UI.FieldEncounter, { board: base, run: relaxedRun, onChoose: vi.fn() });
    const more = find('details[data-more-approaches]');
    expect(more).toBeTruthy();
    expect(more.open).toBe(false);
    expect(find('[data-field-approach="collect"]').closest('details')).toBeNull();
    expect(find('[data-field-approach="prepare"]').closest('details')).toBeNull();
    expect(find('[data-field-approach="crew"]').closest('details')).toBeNull();
    expect(find('[data-field-approach="trade"]').closest('details[data-more-approaches]')).toBe(more);

    // Selecting a tactical option auto-opens the tactics disclosure.
    await click('[data-field-approach="trade"]');
    expect(find('details[data-more-approaches]').open).toBe(true);

    // Strategic mode shows all approaches directly without folding.
    const strategic = engine.withChallenge(base, 'strategic');
    const strategicRun = solveMove(strategic, solveMove(strategic, engine.emptyRun(), 'heater', { dice: [1, 1] }), 'cloud', { dice: [6, 6] });
    await mount(UI.FieldEncounter, { board: strategic, run: strategicRun, onChoose: vi.fn() });
    expect(find('details[data-more-approaches]')).toBeNull();
    expect(find('[data-field-approach="trade"]')).toBeTruthy();
  });

  it('fixes standard completion-reserve copy, mounts ChallengeReview in practice, and surfaces ResponsePatterns live for teachers', async () => {
    // 1. Standard payment blocked by completion-reserve says "building this now", not "this exchange".
    const raw = makeBoard();
    [[1, 1], [1, 1], [1, 1], [1, 1], [1, 0], [1, 0], [0, 1], [0, 1]].forEach((reward, i) => { raw.locations[i].reward = reward; });
    raw.projects[0].cost = [3, 3]; raw.projects[1].cost = [2, 1]; raw.projects[2].cost = [1, 2];
    const tight = engine.prepareBoard({ ...raw, playStyle: 'tabletop', goal: 'expedition' }, source);
    let run = engine.emptyRun();
    for (const id of ['heater', 'cloud', 'river', 'lake', 'rain', 'sequence', 'cooler', 'weather', 'cloud']) run = solveMove(tight, run, id, { dice: [1, 1] });
    run = engine.merge(run, engine.advance(tight, run));
    run = engine.merge(run, engine.begin(tight, run, 'network', 'research'));
    run = engine.merge(run, engine.advance(tight, run));
    run = engine.merge(run, engine.begin(tight, run, 'heater'));
    run = engine.merge(run, engine.advance(tight, run));
    const research = tight.projects.find(p => p.id === 'research');
    await mount(UI.ConstructionFundingPicker, { board: tight, run, project: research, value: 'standard', onChange: vi.fn() });
    const standardOption = find('[data-funding-option="standard"]');
    expect(standardOption.textContent).toContain('building this now would leave too little to finish the mission');
    expect(standardOption.textContent).not.toContain('this exchange');

    // 2. TeacherLearningReview surfaces live ResponsePatterns and assisted flags.
    const board = engine.prepareBoard(makeBoard(), source);
    const roster = { a: { name: 'Amina' } };
    let classRun = engine.merge(engine.emptyRun(), engine.begin(board, engine.emptyRun(), 'heater'));
    classRun = engine.merge(classRun, engine.processAction(board, classRun, { attemptId: 'live-1', turn: 0, requestId: engine.requestId(classRun, 'a'), kind: 'answer', targetId: 'heater', value: '0' }, 'a', { attemptId: 'live-1', active: true }));
    classRun = engine.merge(classRun, engine.resolve(board, classRun, roster));
    classRun = engine.merge(classRun, engine.retry(board, classRun));
    classRun = engine.merge(classRun, engine.processAction(board, classRun, { attemptId: 'live-1', turn: 0, requestId: engine.requestId(classRun, 'a'), kind: 'answer', targetId: 'heater', value: '1' }, 'a', { attemptId: 'live-1', active: true }));
    classRun = engine.merge(classRun, engine.resolve(board, classRun, roster));
    const ctx = { appId: 'app-x', owner: 'teacher-1', attemptId: 'live-1', mode: 'teacher' };
    recordResponses(localStorage, ctx, 'heater', { a: '0' });
    recordReveal(localStorage, ctx, 'heater', '*');
    recordResponses(localStorage, ctx, 'heater', { a: '1' });
    await mount(UI.TeacherLearningReview, { board, run: classRun, roster, reportContext: ctx });
    expect(find('[data-response-patterns]').textContent).toContain('Heating station: Condensation (1)');
    expect(find('[data-learner-assisted="a"]')).toBeTruthy();

    // 3. ChallengeReview appears in IndependentPractice for spatial challenges.
    const waterworks = makeWaterworksBoard();
    const classifyStop = waterworks.locations.find(n => n.kind === 'classify');
    await mount(UI.IndependentPractice, { board: waterworks, Activity: UI.Activity, plan: [{ id: classifyStop.id, name: classifyStop.name, reason: 'revisit' }] });
    await click('[data-board-practice] > summary');
    for (let i = 0; i < classifyStop.items.length; i++) {
      const sel = find('[data-challenge-select="' + i + '"]');
      await act(async () => { sel.value = '0'; sel.dispatchEvent(new Event('change', { bubbles: true })); });
    }
    await click('[data-practice-check]');
    expect(find('[data-practice-result] [data-challenge-feedback]')).toBeTruthy();
  });

  it('folds setup customization once a board opens and enables tabletop FirstBuildGuide', async () => {
    await mount(UI.LessonBoardSetup, { appId: 'setup-1', activeSessionCode: '', user: { uid: 't' }, inputText: source, language: 'English', allowLive: false, onClose: vi.fn() });
    expect(find('details[data-board-customize]').open).toBe(true);
    await click('[data-board-sample]');
    expect(find('details[data-board-customize]').open).toBe(false);
    expect(find('[data-board-play-solo]')).toBeTruthy();

    // Tabletop board offers the opt-in FirstBuildGuide.
    const waterworks = makeWaterworksBoard();
    await mount(UI.BoardView, { board: waterworks, run: engine.emptyRun(), role: 'solo', uid: 'solo', onMove: vi.fn() });
    expect(find('[data-start-board-guide]')).toBeTruthy();
    await click('[data-start-board-guide]');
    expect(find('[data-board-guide="explore"]')).toBeTruthy();
  });

  it('auto-groups Review Board by concept when concept labels exist and supports re-opening flagged items & copying notes', async () => {
    const questions = [
      { type: 'mcq', question: 'Q1 cell', options: ['Nucleus', 'Wall'], correctAnswer: 'Nucleus', conceptLabel: 'cells', dok: 1 },
      { type: 'mcq', question: 'Q2 mass', options: ['Kilogram', 'Metre'], correctAnswer: 'Kilogram', conceptLabel: 'mass', dok: 1 },
      { type: 'mcq', question: 'Q3 cell part', options: ['Membrane', 'Rock'], correctAnswer: 'Membrane', conceptLabel: 'cells', dok: 2 }
    ];
    const baseCategories = [{ name: 'General', questions: questions.map((q, idx) => ({ ...q, originalIndex: idx, points: (idx + 1) * 100 })) }];
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });

    function ReviewHarness() {
      const [game, setGame] = React.useState({ claimed: new Set(), activeQuestion: null, showAnswer: false });
      const content = React.useMemo(() => ({ id: 'rv-concept-default', type: 'quiz', data: { questions } }), []);
      const close = claim => setGame(prev => {
        const next = new Set(prev.claimed);
        if (claim && prev.activeQuestion) next.add(prev.activeQuestion.originalIndex);
        return { claimed: next, activeQuestion: null, showAnswer: false };
      });
      return React.createElement(QuizView, {
        t: (k, o) => o?.defaultValue || ({ 'review_game.title': 'Review', 'review_game.reveal_answer': 'Reveal answer', 'review_game.no_points': 'No points', 'common.close': 'Close' }[k] || k),
        isTeacherMode: true, isParentMode: false, isIndependentMode: false, isPresentationMode: false, isReviewGame: true, isEditingQuiz: false,
        showQuizAnswers: false, escapeRoomState: { isActive: false }, activeSessionCode: '', sessionData: null, user: { uid: 't' },
        generatedContent: content, getReviewCategories: () => baseCategories,
        reviewGameState: game, setReviewGameState: setGame,
        handleReviewTileClick: (q, pts) => setGame(prev => ({ ...prev, activeQuestion: { ...q, points: pts }, showAnswer: false })),
        closeReviewModal: close, handleAwardPoints: () => close(true),
        gameTeams: [{ id: 1, name: 'Team A', score: 100, color: 'bg-blue-500' }], setGameTeams: vi.fn(),
        scoreAnimation: {}, soundEnabled: false, setSoundEnabled: vi.fn(), setConfirmDialog: vi.fn(),
        handleManualScore: vi.fn(), handleAddTeam: vi.fn(), handleRemoveTeam: vi.fn(),
        formatInlineText: s => s, renderFormattedText: s => s, getRows: () => 2, playSound: vi.fn(), addToast: vi.fn()
      });
    }

    await mount(ReviewHarness);
    // Defaults straight into By Concept (2 categories: Cells, Mass) without extra clicks!
    expect(find('[data-review-group-btn="concept"]').getAttribute('aria-pressed')).toBe('true');
    expect(find('[data-review-progress]').textContent).toContain('2 categories');

    // Answer Q0 with No points (auto-flagged), Q1 awarded cleanly.
    await click('[data-review-tile="0"]');
    await click('button[aria-label="Reveal answer"]');
    await click([...host.querySelectorAll('button')].find(b => b.textContent.trim() === 'No points'));
    await click('[data-review-tile="1"]');
    await click('button[aria-label="Reveal answer"]');
    await click([...host.querySelectorAll('button')].find(b => b.textContent.trim() === 'Team A'));

    expect(find('[data-review-tile="0"]').disabled).toBe(true);
    expect(find('[data-review-tile="1"]').disabled).toBe(true);

    // Copy revisit notes copies formatted text.
    await click('[data-review-copy-notes]');
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toContain('cells: Q1 cell');

    // Re-open flagged items unlocks ONLY Q0 while keeping Q1 completed.
    await click('[data-review-reopen-flagged]');
    expect(find('[data-review-tile="0"]').disabled).toBe(false);
    expect(find('[data-review-tile="1"]').disabled).toBe(true);

    // Pre-reveal "Show clue" toggles non-leaking clue banner without exposing answer guide.
    await click('[data-review-tile="0"]');
    expect(find('[data-review-clue-panel]')).toBeNull();
    await click('[data-review-show-clue]');
    expect(find('[data-review-clue-panel]').textContent).toContain('cells');
    expect(find('[data-review-answer-guide]')).toBeNull();
    await click('[data-review-show-clue]');
    expect(find('[data-review-clue-panel]')).toBeNull();
  });

  it('gives non-leaking per-part feedback for settings and order activities', async () => {
    const board = makeBoard();
    // 1. Settings partial match (1 of 2 correct) during keyHidden retry review.
    let run = engine.merge(engine.emptyRun(), engine.begin(board, engine.emptyRun(), 'cloud'));
    run = engine.merge(run, engine.processAction(board, run, { attemptId: 's', turn: 0, requestId: engine.requestId(run, 'a'), kind: 'answer', targetId: 'cloud', value: '1,1' }, 'solo', { attemptId: 's', active: true }));
    run = engine.merge(run, engine.resolve(board, run, { solo: {} }));
    await mount(UI.BoardView, { board, run, role: 'solo', uid: 'solo' });
    const settingsFb = find('[data-settings-feedback]');
    expect(settingsFb).toBeTruthy();
    expect(settingsFb.textContent).toContain('1/2 settings fit the lesson.');
    expect(settingsFb.querySelectorAll('[data-part-fit="true"]')).toHaveLength(1);
    expect(settingsFb.querySelectorAll('[data-part-fit="false"]')).toHaveLength(1);

    // 2. Order partial match (2 of 4 in right position) during keyHidden retry review.
    const seqBoard = makeBoard();
    seqBoard.starts = ['sequence', 'cloud'];
    let seqRun = engine.merge(engine.emptyRun(), engine.begin(seqBoard, engine.emptyRun(), 'sequence'));
    // Correct order is [2,3,0,1]; submit [2,3,1,0] -> 2/4 exact positions!
    seqRun = engine.merge(seqRun, engine.processAction(seqBoard, seqRun, { attemptId: 'o', turn: 0, requestId: engine.requestId(seqRun, 'a'), kind: 'answer', targetId: 'sequence', value: '2,3,1,0' }, 'solo', { attemptId: 'o', active: true }));
    seqRun = engine.merge(seqRun, engine.resolve(seqBoard, seqRun, { solo: {} }));
    await mount(UI.BoardView, { board: seqBoard, run: seqRun, role: 'solo', uid: 'solo' });
    const orderFb = find('[data-order-feedback]');
    expect(orderFb).toBeTruthy();
    expect(orderFb.textContent).toContain('2/4 steps are in the right position.');
    expect(orderFb.querySelector('[data-order-pairs]')).toBeTruthy();
  });

  it('rotates choice card display order on retry, supports arrow-key navigation, and uses hint-first feedback in AdaptiveReplay', async () => {
    const board = makeBoard();
    let run = engine.merge(engine.emptyRun(), engine.begin(board, engine.emptyRun(), 'heater'));
    await mount(UI.BoardView, { board, run, role: 'solo', uid: 'solo', onAnswer: vi.fn() });
    const initialCards = all('[data-board-choice-card]').map(btn => btn.dataset.boardChoiceCard);
    expect(initialCards).toEqual(['0', '1', '2']);
    expect(find('[data-choice-shuffled]')).toBeNull();

    // ArrowDown moves focus smoothly to the next choice card.
    const firstCard = find('[data-board-choice-card="0"]');
    firstCard.focus();
    await act(async () => { firstCard.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); });
    expect(document.activeElement).toBe(find('[data-board-choice-card="1"]'));

    // After a miss and retry, choice cards rotate visually while keeping canonical indices.
    run = engine.merge(run, engine.processAction(board, run, { attemptId: 'c', turn: 0, requestId: engine.requestId(run, 'a'), kind: 'answer', targetId: 'heater', value: '0' }, 'solo', { attemptId: 'c', active: true }));
    run = engine.merge(run, engine.resolve(board, run, { solo: {} }));
    run = engine.merge(run, engine.retry(board, run));
    await mount(UI.BoardView, { board, run, role: 'solo', uid: 'solo', onAnswer: vi.fn() });
    expect(find('[data-choice-shuffled]')).toBeTruthy();
    const retryCards = all('.lb-current [data-board-choice-card]').map(btn => btn.dataset.boardChoiceCard);
    expect(retryCards).toEqual(['1', '2', '0']);
    // Clicking the Evaporation card (canonical index 1) still submits canonical '1'.
    await click('.lb-current [data-board-choice-card="1"]');
    expect(find('.lb-current [data-board-choice]').value).toBe('1');

    // Hint-first AdaptiveReplay: wrong check keeps Solution folded behind details[data-replay-reveal].
    let done = engine.emptyRun();
    for (const id of ['heater', 'cloud', 'bridge', 'river', 'research']) {
      done = solveMove(board, done, id);
    }
    expect(engine.derive(board, done).complete).toBe(true);
    let replayStateVal = prepareReplay(board, done, { started: true, targetIds: ['heater', 'river', 'rain'], events: [] });
    const updateReplay = next => { replayStateVal = next; };
    await mount(UI.AdaptiveReplay, { board, run: done, uid: 'solo', Activity: UI.Activity, value: replayStateVal, onChange: updateReplay });
    // Pick the wrong option on the rotated replay variant.
    const wrongIdx = find('[data-replay-activity] [data-board-choice-card="0"]').textContent.includes('Evaporation') ? '1' : '0';
    await click('[data-replay-activity] [data-board-choice-card="' + wrongIdx + '"]');
    await mount(UI.AdaptiveReplay, { board, run: done, uid: 'solo', Activity: UI.Activity, value: replayStateVal, onChange: updateReplay });
    await click('[data-check-replay]');
    await mount(UI.AdaptiveReplay, { board, run: done, uid: 'solo', Activity: UI.Activity, value: replayStateVal, onChange: updateReplay });
    expect(find('[data-replay-hints]')).toBeTruthy();
    expect(find('[data-replay-evidence-quote]')).toBeTruthy();
    const reveal = find('details[data-replay-reveal]');
    expect(reveal).toBeTruthy();
    expect(reveal.open).toBe(false);
  });

  it('adds TabletopHud goal & home-jump shortcuts, Finale discovery field notes, and extended quality audits', async () => {
    // 1. TabletopHud "Show on board" inspects next goal locally without committing.
    const tBoard = { ...makeBoard(), playStyle: 'tabletop', chance: true, discoveries: [{ id: 'vapor', title: 'Steam clue', text: 'Water evaporates when heated.', sourceQuote: 'Water evaporates when heated.', reward: [1, 0] }] };
    const onMove = vi.fn();
    await mount(UI.BoardView, { board: tBoard, run: engine.emptyRun(), role: 'solo', uid: 'solo', onMove });
    const goalBtn = find('[data-next-goal-inspect]');
    expect(goalBtn).toBeTruthy();
    await click(goalBtn);
    expect(onMove).not.toHaveBeenCalled();

    // 2. TabletopHud "Inspect Home camp" shortcut appears when objectiveReady is true.
    let ttRun = engine.emptyRun();
    for (const id of ['heater', 'cloud', 'heater', 'bridge', 'sequence', 'heater', 'research']) {
      ttRun = solveMove(tBoard, ttRun, id, { dice: [1, 1] });
    }
    ttRun = engine.merge(ttRun, engine.advance(tBoard, ttRun));
    expect(engine.derive(tBoard, ttRun).objectiveReady).toBe(true);
    await mount(UI.BoardView, { board: tBoard, run: ttRun, role: 'solo', uid: 'solo', onMove });
    expect(find('[data-tabletop-jump-home]')).toBeTruthy();
    await click('[data-tabletop-jump-home]');
    expect(onMove).not.toHaveBeenCalled();

    // 3. Finale shows live concept-connection indicator and collected Discovery Cards field notes.
    const classicDone = { ...tBoard, playStyle: undefined };
    let done = engine.emptyRun();
    for (const id of ['heater', 'cloud', 'bridge', 'river', 'research']) {
      done = solveMove(classicDone, done, id, { dice: [18, 18] });
    }
    expect(engine.derive(classicDone, done).complete).toBe(true);
    expect(engine.derive(classicDone, done).discovered).toContain('vapor');
    await mount(UI.BoardView, { board: classicDone, run: done, role: 'solo', uid: 'solo' });
    await click('[data-start-finale]');
    expect(find('[data-finale-concept-status]').dataset.finaleConceptStatus).toBe('needed');
    expect(find('details[data-finale-discoveries]').textContent).toContain('Steam clue');
    const sel0 = find('[data-finale-evidence="0"]');
    await act(async () => { sel0.value = 'heater'; sel0.dispatchEvent(new Event('change', { bubbles: true })); });
    const sel1 = find('[data-finale-evidence="1"]');
    await act(async () => { sel1.value = 'river'; sel1.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(find('[data-finale-concept-status]').dataset.finaleConceptStatus).toBe('ready');

    // 4. Extended boardQuality checks catch hint_leak, duplicate_hints, lazy_explanation, settings giveaway, and monotony
    // while keeping makeWaterworksBoard() completely clean.
    expect(quality.boardQuality(makeWaterworksBoard(), WATERWORKS_SOURCE)).toEqual([]);
    const noisy = makeBoard();
    noisy.locations[0].hints = ['Evaporation happens here.', 'Evaporation happens here.'];
    noisy.locations[0].explanation = noisy.locations[0].sourceQuote;
    noisy.locations[1].instruction = 'Choose Heat for Chamber A and keep it simple.';
    const findings = quality.boardQuality(noisy, source).map(item => item.code);
    expect(findings).toEqual(expect.arrayContaining(['hint_leak', 'duplicate_hints', 'lazy_explanation', 'giveaway']));
    expect(quality.answerInInstruction(noisy.locations[1])).toBe(true);

    const mono = makeBoard();
    mono.locations = mono.locations.map((node, i) => ({ ...mono.locations[0], id: node.id, name: 'Stop ' + i, instruction: 'Question ' + i + '?' }));
    expect(quality.boardQuality(mono, source).map(item => item.code)).toContain('monotony');
  });
});
