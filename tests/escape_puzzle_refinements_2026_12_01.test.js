import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { loadAlloModule } from './setup.js';
import * as cerEngine from '../connected_escape_room_engine.js';
import * as cerQuality from '../connected_escape_room_quality.js';
import * as cerSolo from '../connected_escape_room_solo.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const { source: cerSource, makeRoom: makeCerRoom } = require('../dev-tools/fixtures/connected_escape_room.cjs');

const en = JSON.parse(fs.readFileSync('ui_strings.js', 'utf8'));
const t = (key, params = {}) => {
  let val = key.split('.').reduce((acc, part) => acc?.[part], en);
  if (typeof val !== 'string') val = params?.defaultValue || key;
  for (const [k, v] of Object.entries(params || {})) {
    if (k !== 'defaultValue') val = val.replaceAll(`{${k}}`, String(v));
  }
  return val;
};

let host, root, write, api;

function makeSampleConnectedRoom(overrides = {}) {
  return {
    version: 1,
    title: 'Greenhouse Mystery',
    setting: 'A glass botanical station.',
    goal: 'Restore sunlight and water flow to unlock the conservatory door.',
    exitNodeId: 'exit',
    areas: [
      { id: 'a1', name: 'Potting Bench', summary: 'Seeds and water logs.' },
      { id: 'a2', name: 'Control Deck', summary: 'Valves and exit lock.' },
    ],
    nodes: [
      {
        id: 'n1', areaId: 'a1', type: 'inspect', name: 'Water Log',
        description: 'A laminated chart.', text: 'Plants need water and light to make glucose.',
        requires: [], revealsClue: { id: 'c1', title: 'Inputs', text: 'Sunlight + water -> glucose' },
        givesItem: { id: 'i1', name: 'Valve Key', description: 'Turns the main irrigation dial.' },
        hints: ['Read the chart carefully.'],
        source: { quote: 'A: Plants need water and light to make glucose.' },
      },
      {
        id: 'n2', areaId: 'a2', type: 'configure', name: 'Climate Dial',
        description: 'Set the missing input.', requires: ['c1'],
        controls: [{ label: 'Primary energy source', options: ['Sunlight', 'Sand', 'Salt'] }],
        solution: { values: [0] },
        explanation: 'Chloroplasts capture sunlight to drive photosynthesis.',
        hints: ['Think about what powers photosynthesis.', 'Check the Inputs clue.', 'Choose Sunlight.'],
        source: { quote: 'Q: Sunlight drives photosynthesis.' },
      },
      {
        id: 'n3', areaId: 'a2', type: 'use-tool', name: 'Irrigation Valve',
        description: 'Open the water line.', requires: ['i1'],
        toolId: 'i1',
        prompt: 'Which action restores turgor pressure?',
        options: ['Open the water valve', 'Drain the tank', 'Seal the roof'],
        solution: { index: 0 },
        explanation: 'Water intake restores cell turgor and supplies electrons.',
        hints: ['Use the Valve Key.', 'Plants need water.', 'Choose Open the water valve.'],
        source: { quote: 'Answer: Water restores turgor pressure.' },
      },
      {
        id: 'exit', areaId: 'a2', type: 'unlock', name: 'Conservatory Door',
        description: 'Unlocks when systems are restored.', requires: ['n2', 'n3'],
        hints: ['Finish the dial and valve first.'],
      },
    ],
    ...overrides,
  };
}

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t });
  window.UiLanguageSelector = () => null;
  write = vi.fn(async () => {});
  window.__alloShared = { db: {}, warnLog() {} };
  window.__alloFirebase = { doc: (_db, ...parts) => parts.join('/'), updateDoc: (...args) => write(...args) };
  window._fbDoc = window.__alloFirebase.doc;
  window._fbUpdateDoc = (...args) => write(...args);
  window.__alloHooks = { useFocusTrap() {} };
  loadAlloModule('escape_room_module.js');
  loadAlloModule('connected_escape_room_module.js');
  loadAlloModule('teacher_module.js');
  api = window.AlloModules;
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  host = root = null;
  write.mockReset();
  write.mockResolvedValue(undefined);
  localStorage.clear();
});

async function mount(Component, props) {
  if (!root) {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  }
  await act(async () => {
    root.render(React.createElement(Component, props));
  });
}

async function click(selectorOrEl) {
  const el = typeof selectorOrEl === 'string' ? host.querySelector(selectorOrEl) : selectorOrEl;
  expect(el, `clickable element ${String(selectorOrEl)}`).toBeTruthy();
  await act(async () => el.click());
  return el;
}

describe('1. Assess Games Menu & Host Wiring Refinements', () => {
  it('splits Escape Room and Puzzle Challenge into distinct cards with clear live labels and livePublished guard', () => {
    const viewQuiz = fs.readFileSync('view_quiz_source.jsx', 'utf8');
    expect(viewQuiz).toContain('data-open-connected-room');
    expect(viewQuiz).toContain('data-open-puzzle-challenge');
    expect(viewQuiz).toContain("Puzzle Challenge (Live)");
    expect(viewQuiz).toContain("!escapeRoomState.livePublished");
    expect(viewQuiz).toContain("['connected-room', 'lesson-board', 'concept-quest'].includes");
  });

  it('keeps all three host copies wired with isIndependentMode, deferPreview, and drift-free clock deps', () => {
    for (const file of ['AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx', 'desktop/web-app/src/AlloFlowANTI.txt']) {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('getState: () => ({ isTeacherMode, isIndependentMode, escapeRoomState');
      expect(src).toContain('loadEscapeRoomFromConfig(embedded, { silent: true, deferPreview: true })');
      expect(src).toContain('[isEscapeTimerRunning, escapeRoomState.wrongAttempts, escapeRoomState.maxTime');
      expect(src).toContain('isIndependentMode={isIndependentMode}');
    }
  });
});

describe('2. Connected Escape Room Enhancements & Live Governance', () => {
  it('cleans metadata prefixes, redacts learner-mode answer keys, audits bias, and rebalances option positions', () => {
    expect(cerQuality.cleanQuote('Answer key: Chloroplast\nPrompt: Plants need sunlight.')).toBe('Plants need sunlight.');
    expect(cerQuality.cleanQuote('Explanation: Sunlight powers photosynthesis.')).toBe('Sunlight powers photosynthesis.');

    const rawSource = 'Plants absorb sunlight.\nAnswer key: Option B is correct\nWater moves through xylem.';
    const learnerSafe = cerQuality.sanitizeSourceForDisplay(rawSource, true);
    expect(learnerSafe).toContain('Plants absorb sunlight.');
    expect(learnerSafe).not.toContain('Option B is correct');

    const biasedRoom = makeCerRoom();
    const device = biasedRoom.nodes.find((n) => n.id === 'device');
    device.controls.forEach((c) => { c.correctIndex = 0; });
    device.sourceQuote = 'Answer key: leaked metadata';
    const audit = cerQuality.auditRoomQuality(biasedRoom);
    expect(audit.issues.some((i) => i.code === 'quote-metadata-leak')).toBe(true);

    const expectedLabels = device.controls.map((c) => c.options[c.correctIndex]);
    const balanced = cerQuality.balanceRoomOptionPositions(biasedRoom);
    const balancedDevice = balanced.nodes.find((n) => n.id === 'device');
    expect(balancedDevice.controls.map((c) => c.options[c.correctIndex])).toEqual(expectedLabels);
    expect(balancedDevice.controls.some((c) => c.correctIndex !== 0)).toBe(true);
  });

  it('auto-repairs missing version, stringified ints, missing use-tool toolId, and exitNodeId', () => {
    const raw = makeCerRoom();
    delete raw.version;
    delete raw.exitNodeId;
    const device = raw.nodes.find((n) => n.id === 'device');
    device.controls[0].correctIndex = '1';
    const wall = raw.nodes.find((n) => n.id === 'wall');
    wall.requires = []; // missing toolId in requires
    const { room: repaired, fixes } = cerEngine.autoRepairRoom(raw, cerSource);
    expect(repaired.version).toBe(1);
    expect(repaired.exitNodeId).toBe('door');
    expect(repaired.nodes.find((n) => n.id === 'device').controls[0].correctIndex).toBe(1);
    expect(repaired.nodes.find((n) => n.id === 'wall').requires).toContain(wall.toolId);
    expect(fixes.length).toBeGreaterThan(0);
    expect(cerEngine.validateRoom(repaired, cerSource)).toEqual([]);
  });

  it('prevents concurrent student hint cascade and enforces teacher hintPolicy (after-try / teacher-only)', () => {
    const room = makeCerRoom();
    let base = cerEngine.emptyProgress();
    const baseCtx = { attemptId: 'attempt_1', active: true, paused: false };
    for (const id of ['lens', 'notes', 'ledger', 'wall']) {
      const req = { attemptId: 'attempt_1', requestId: cerEngine.identity('act'), nodeId: id, kind: 'interact', value: cerEngine.solutionValue(room, room.nodes.find((n) => n.id === id)) };
      base = cerEngine.mergeProgress(base, cerEngine.planRequest(room, base, req, 'u1', baseCtx));
    }

    // Open policy: two simultaneous level-1 hint requests (value: '1') do NOT cascade to level 2!
    const h1Req = { attemptId: 'attempt_1', requestId: 'h1_a', nodeId: 'device', kind: 'hint', value: '1' };
    const p1 = cerEngine.mergeProgress(base, cerEngine.planRequest(room, base, h1Req, 'u1', { ...baseCtx, hintPolicy: 'open' }));
    expect(cerEngine.hintLevel(p1, 'device')).toBe(1);
    const h1DupReq = { attemptId: 'attempt_1', requestId: 'h1_b', nodeId: 'device', kind: 'hint', value: '1' };
    const p1Dup = cerEngine.mergeProgress(p1, cerEngine.planRequest(room, p1, h1DupReq, 'u2', { ...baseCtx, hintPolicy: 'open' }));
    expect(cerEngine.hintLevel(p1Dup, 'device')).toBe(1);
    expect(p1Dup.receipts.h1_b.code).toBe('hint-already');

    // After-try policy: blocks hint before first wrong attempt, allows after 1 attempt
    const blockedReq = { attemptId: 'attempt_1', requestId: 'at_1', nodeId: 'device', kind: 'hint', value: '1' };
    const pBlocked = cerEngine.mergeProgress(base, cerEngine.planRequest(room, base, blockedReq, 'u1', { ...baseCtx, hintPolicy: 'after-try' }));
    expect(cerEngine.hintLevel(pBlocked, 'device')).toBe(0);
    expect(pBlocked.receipts.at_1.code).toBe('try-first');

    const wrongReq = { attemptId: 'attempt_1', requestId: 'at_try', nodeId: 'device', kind: 'interact', value: '0,1' };
    const pTried = cerEngine.mergeProgress(base, cerEngine.planRequest(room, base, wrongReq, 'u1', { ...baseCtx, hintPolicy: 'after-try' }));
    expect(pTried.attempts?.device).toBe(1);
    const okReq = { attemptId: 'attempt_1', requestId: 'at_2', nodeId: 'device', kind: 'hint', value: '1' };
    const pAllowed = cerEngine.mergeProgress(pTried, cerEngine.planRequest(room, pTried, okReq, 'u1', { ...baseCtx, hintPolicy: 'after-try' }));
    expect(cerEngine.hintLevel(pAllowed, 'device')).toBe(1);

    // Teacher-only policy: blocks student hints
    const toReq = { attemptId: 'attempt_1', requestId: 'to_1', nodeId: 'device', kind: 'hint', value: '1' };
    const pTeacherOnly = cerEngine.mergeProgress(base, cerEngine.planRequest(room, base, toReq, 'u1', { ...baseCtx, hintPolicy: 'teacher-only' }));
    expect(cerEngine.hintLevel(pTeacherOnly, 'device')).toBe(0);
    expect(pTeacherOnly.receipts.to_1.code).toBe('hints-teacher-only');
  });

  it('stores compact roomHash instead of full serialized room in solo progress and still restores legacy saves', () => {
    const room = makeCerRoom();
    const fresh = cerSolo.restoreSolo(room, null);
    expect(fresh.roomHash).toBeTruthy();
    expect(fresh.room).toBeUndefined();
    const saved = { ...fresh, progress: { ...fresh.progress, solved: { lens: true }, attempts: { lens: 2 } } };
    const restored = cerSolo.restoreSolo(room, saved);
    expect(restored.attemptId).toBe(fresh.attemptId);
    expect(restored.progress.solved.lens).toBe(true);
    expect(restored.progress.attempts.lens).toBe(2);

    // Legacy save with full serialized room JSON still restores
    const legacy = { version: 1, attemptId: fresh.attemptId, room: JSON.stringify(room), progress: saved.progress };
    const legacyRestored = cerSolo.restoreSolo(room, legacy);
    expect(legacyRestored.progress.solved.lens).toBe(true);
  });

  it('renders tactile option cards, immediate Why it worked card, and debrief retrieval check in solo play', async () => {
    const room = makeCerRoom();
    await mount(api.ConnectedEscapeRoomSolo, { room, t });
    const goToNode = async (id) => {
      const n = room.nodes.find((item) => item.id === id);
      await click(`[data-area-id="${n.areaId}"]`);
      await click(`[data-object="${id}"]`);
      return n;
    };

    // Inspect lens, notes, ledger across their areas
    for (const id of ['lens', 'notes', 'ledger']) {
      await goToNode(id);
      await click(`[data-submit-object="${id}"]`);
    }

    // Use-tool node renders tactile tool cards
    await goToNode('wall');
    const toolCard = host.querySelector('[data-tool-card]');
    expect(toolCard).toBeTruthy();
    await click(toolCard);
    await click('[data-submit-object="wall"]');

    // Configure node renders tactile option cards + immediate Why it worked card
    const device = await goToNode('device');
    expect(host.querySelectorAll('[data-control-card]').length).toBeGreaterThan(0);
    for (let cIdx = 0; cIdx < device.controls.length; cIdx += 1) {
      await click(`[data-control-card="${cIdx}-${device.controls[cIdx].correctIndex}"]`);
    }
    await click('[data-submit-object="device"]');
    const conceptCard = host.querySelector('[data-solved-concept-card]');
    expect(conceptCard).toBeTruthy();
    expect(conceptCard.textContent).toContain(device.explanation);

    // Solve remaining sequence + door to verify debrief Key concepts & QuickRetrievalCheck
    const seqNode = room.nodes.find((n) => n.type === 'sequence');
    if (seqNode) {
      await goToNode(seqNode.id);
      // Arrange sequence using Move up buttons until matching seqNode.order
      const targetOrder = seqNode.order;
      for (let pos = 0; pos < targetOrder.length; pos += 1) {
        const wantedIdx = targetOrder[pos];
        for (let guard = 0; guard < 10; guard += 1) {
          const items = [...host.querySelectorAll('.cer-sequence li')];
          const curPos = items.findIndex((li) => li.querySelector(`[data-move-up="${wantedIdx}"]`));
          if (curPos <= pos) break;
          await click(`[data-move-up="${wantedIdx}"]`);
        }
      }
      await click(`[data-submit-object="${seqNode.id}"]`);
    }
    await goToNode(room.exitNodeId);
    await click(`[data-submit-object="${room.exitNodeId}"]`);
    expect(host.textContent).toMatch(/Key concepts unlocked/i);
    const retrieval = host.querySelector('[data-debrief-retrieval]');
    expect(retrieval).toBeTruthy();
    const firstChoice = retrieval.querySelector('[data-retrieval-option]');
    expect(firstChoice).toBeTruthy();
    await click(firstChoice);
    expect(retrieval.querySelector('[role="status"]')).toBeTruthy();
  });
});

describe('3. Classic Puzzle Challenge Core & Live Transport Parity', () => {
  it('blocks independent learners from seeing Teacher Answer-Key Preview and defers preview on History hydration', async () => {
    let state = {
      isTeacherMode: true,
      isIndependentMode: true,
      inputText: 'Photosynthesis converts sunlight into chemical energy in plant chloroplasts.',
      escapeRoomState: { isActive: false, difficulty: 'normal', puzzleCount: 1 },
      escapeTimeLeft: 300,
      isEscapeTimerRunning: false,
      generatedContent: { id: 'q1', type: 'quiz', data: {} },
    };
    const setEscapeRoomState = (u) => { state.escapeRoomState = typeof u === 'function' ? u(state.escapeRoomState) : u; };
    const engine = api.createEscapeRoomEngine({
      getState: () => state,
      setState: { setEscapeRoomState, setEscapeTimeLeft: (v) => { state.escapeTimeLeft = v; }, setIsEscapeTimerRunning: (v) => { state.isEscapeTimerRunning = v; } },
      t, callGemini: vi.fn(), addToast: vi.fn(), playSound: vi.fn(),
    });

    // deferPreview: true hydrates into draft without opening preview modal
    const ok = engine.loadEscapeRoomFromConfig({
      difficulty: 'normal',
      config: {
        room: { theme: 'Lab', description: 'Explore.' },
        objects: [{ id: 'o1', emoji: '🔬', name: 'Microscope' }],
        puzzles: [{ id: 'p1', type: 'mcq', linkedObjectId: 'o1', question: 'Where?', options: ['Chloroplast', 'Nucleus'], correctIndex: 0, hint: 'Green.' }],
      },
    }, { silent: true, deferPreview: true });
    expect(ok).toBe(true);
    expect(state.escapeRoomState.isPreview).toBe(false);
    expect(state.escapeRoomState.puzzles).toHaveLength(1);

    // Preview dialog itself refuses to mount when isIndependentMode is true
    await mount(api.EscapeRoomDialogs, {
      mode: 'preview',
      isIndependentMode: true,
      escapeRoomState: { ...state.escapeRoomState, isPreview: true },
      setEscapeRoomState,
      handlers: engine,
      t,
    });
    expect(host.querySelector('[role="dialog"]')).toBeNull();
  });

  it('publishes Classic live sessions with mode:"escape-room" (Mailbox/LAN/Firestore parity), co-op toggle, and lives selector', async () => {
    const baseRoom = {
      room: { theme: 'Cell Lab', description: 'Solve the clues.' },
      objects: [{ id: 'o1', emoji: '🔬', name: 'Slide' }],
      puzzles: [{ id: 'p1', type: 'mcq', linkedObjectId: 'o1', question: 'Powerhouse?', options: ['Mitochondria', 'Ribosome'], correctIndex: 0, hint: 'ATP.' }],
      solvedPuzzles: new Set(),
      liveCoopMode: true,
      liveLivesMode: 'unlimited',
      timerEnabled: true,
    };
    const state = {
      activeSessionCode: 'ROOM1', activeSessionAppId: 'app', user: { uid: 'host' },
      sessionData: { roster: {} },
      escapeRoomState: baseRoom,
    };
    const engine = api.createEscapeRoomEngine({
      getState: () => state,
      setState: { setEscapeRoomState: (u) => { state.escapeRoomState = typeof u === 'function' ? u(state.escapeRoomState) : u; } },
      firebase: { db: {}, doc: () => 'session-ref', updateDoc: write },
      t, callGemini: vi.fn(), addToast: vi.fn(), playSound: vi.fn(),
    });
    const launched = await engine.publishEscapeRoomLive();
    expect(launched).toBe(true);
    const published = write.mock.calls[0][1].escapeRoomState;
    expect(published.mode).toBe('escape-room');
    expect(published.isCoopMode).toBe(true);
    expect(Object.keys(published.teamProgress)).toEqual(['All']);
    expect(published.teamProgress.All.maxLives).toBe(99);
    expect(state.escapeRoomState.livePublished).toBe(true);
  });

  it('formats sequence answers using correctOrder in Learning Debrief and renders on Game Over', async () => {
    const seqPuzzle = {
      id: 'p1', type: 'sequence', linkedObjectId: 'o1',
      question: 'Order plant growth',
      items: ['Flower', 'Seed', 'Sprout'],
      correctOrder: [1, 2, 0],
      explanation: 'Plants grow from seed to sprout to flower.',
    };
    await mount(api.EscapeRoomGameplay, {
      escapeRoomState: {
        isActive: true, isGameOver: true, gameOverReason: 'lives', isEscaped: false,
        room: { theme: 'Garden', description: 'Grow.' },
        objects: [{ id: 'o1', emoji: '🌱', name: 'Pot' }],
        puzzles: [seqPuzzle],
        totalPuzzles: 1,
        solvedPuzzles: new Set(),
        wrongAttempts: 3, totalHintsUsed: 0, xpEarned: 0, runScore: 0,
      },
      setEscapeRoomState: vi.fn(),
      escapeTimeLeft: 120, isEscapeTimerRunning: false, setIsEscapeTimerRunning: vi.fn(),
      handlers: { resetEscapeRoom: vi.fn() }, t, soundEnabled: false, setSoundEnabled: vi.fn(),
    });
    const debrief = host.querySelector('[data-escape-room-debrief="true"]');
    expect(debrief).toBeTruthy();
    expect(debrief.textContent).toContain('Seed → Sprout → Flower');
    expect(debrief.textContent).toContain('Plants grow from seed to sprout to flower.');
  });
});

describe('4. Classic Live Overlay & Teacher Controls Refinements', () => {
  const baseLiveState = (patch = {}) => ({
    mode: 'escape-room',
    isActive: true,
    isPaused: false,
    isGameOver: false,
    startedAt: 1000,
    endsAt: Date.now() + 300000,
    timeRemaining: 300,
    timerEnabled: true,
    room: { theme: 'Ecosystem Lab', description: 'Work together.' },
    objects: [
      { id: 'o1', emoji: '🧪', name: 'Beaker' },
      { id: 'o2', emoji: '📜', name: 'Scroll' },
      { id: 'o3', emoji: '🔤', name: 'Tiles' },
    ],
    puzzles: [
      { id: 'p1', type: 'mcq', linkedObjectId: 'o1', question: 'Primary producer?', options: ['Algae', 'Shark'], correctIndex: 0, hint: 'Uses sunlight.', hintSteps: ['Found at the base of food webs.'], explanation: 'Algae make food via photosynthesis.' },
      { id: 'p2', type: 'cipher', linkedObjectId: 'o2', question: 'Solve the riddle', encodedText: 'I carry water up from roots.', answer: 'Xylem', wordbank: ['Xylem', 'Phloem'], hint: 'Water vessel.', explanation: 'Xylem transports water upward.' },
      { id: 'p3', type: 'scramble', linkedObjectId: 'o3', question: 'Unscramble the process', scrambledWord: 'ECYLC RETAW', answer: 'WATER CYCLE', displayLetters: ['W','A','T','E','R','C','Y','C','L','E'], hint: 'Evaporation and rain.' },
    ],
    teams: { s1: 'Yellow', s2: 'Red', s3: 'Blue', s4: 'Green' },
    teamProgress: {
      Red: { progressVersion: 2, maxLives: 3, maxHints: 3, solved: {}, misses: {}, revealedHints: {}, supportSteps: {} },
      Blue: { progressVersion: 2, maxLives: 3, maxHints: 3, solved: {}, misses: {}, revealedHints: {}, supportSteps: {} },
      Green: { progressVersion: 2, maxLives: 3, maxHints: 3, solved: {}, misses: {}, revealedHints: {}, supportSteps: {} },
      Yellow: { progressVersion: 2, maxLives: 3, maxHints: 3, solved: {}, misses: {}, revealedHints: {}, supportSteps: {} },
    },
    ...patch,
  });

  it('matches multi-word scrambles, acceptableAnswers, and loose punctuation in alloLiveEscapeAnswer', () => {
    const h = api.LiveEscapeRoomInternals;
    expect(h.answer({ answer: 'WATER CYCLE' }, 'watercycle', 'scramble')).toBe(true);
    expect(h.answer({ answer: 'mitosis', acceptableAnswers: ['cell division'] }, 'the cell division!', 'fillin')).toBe(true);
    expect(h.answer({ answer: 'xylem' }, 'phloem', 'cipher')).toBe(false);
  });

  it('shows inline wrong-answer alert, keeps streak on live hints, renders cipher wordbank & scramble tiles, and uses WCAG AA Yellow badge', async () => {
    const state = baseLiveState();
    await mount(api.StudentEscapeRoomOverlay, {
      sessionData: { escapeRoomState: state },
      user: { uid: 's1' }, activeSessionCode: 'LIVE', targetAppId: 'app', t,
    });

    // Yellow badge uses dark text on yellow-400 (WCAG AA contrast)
    const teamBadge = host.querySelector('[data-help-key="escape_room_team"]');
    expect(teamBadge.className).toContain('bg-yellow-400');
    expect(teamBadge.className).toContain('text-slate-950');

    // Open MCQ puzzle, request a hint -> does NOT write hintedAt or streak:0
    await click(host.querySelectorAll('[data-help-key="escape_room_object"]')[0]);
    await click('[data-help-key="escape_room_hint_button"]');
    const hintPatch = write.mock.calls[0][1];
    expect(Object.keys(hintPatch).some((k) => k.includes('hintedAt') || k.includes('streak'))).toBe(false);

    // Click wrong option -> inline wrong-answer alert appears!
    const mcqOpts = host.querySelectorAll('[data-help-key="escape_room_mcq_option"]');
    await click(mcqOpts[1]);
    const wrongAlert = host.querySelector('[data-live-puzzle-wrong-feedback]');
    expect(wrongAlert).toBeTruthy();
    expect(wrongAlert.textContent).toContain('2 lives left');

    // Open Cipher puzzle -> renders clickable wordbank buttons!
    await click('[data-help-key="escape_room_close_btn"]');
    await click(host.querySelectorAll('[data-help-key="escape_room_object"]')[1]);
    const wordOpts = host.querySelectorAll('[data-help-key="escape_room_cipher_wordbank_option"]');
    expect(wordOpts.length).toBe(2);
    await click(wordOpts[0]);
    await click('[data-help-key="escape_room_cipher_submit"]');
    expect(write.mock.calls.at(-1)[1]).toMatchObject({ 'escapeRoomState.teamProgress.Yellow.solved.p2': 'p2' });

    // Open Scramble puzzle -> renders interactive tappable letter tiles!
    await click(host.querySelectorAll('[data-help-key="escape_room_object"]')[2]);
    const tiles = host.querySelectorAll('[data-scramble-tile]');
    expect(tiles.length).toBe(10);
    await click(tiles[0]);
    expect(host.querySelector('[data-help-key="escape_room_scramble_input"]').value).toBe('W');
  });

  it('assigns new live students to the least-populated team instead of clustering randomly', async () => {
    const state = baseLiveState({
      teams: { a: 'Red', b: 'Red', c: 'Blue', d: 'Green' }, // Yellow has 0 members!
    });
    await mount(api.StudentEscapeRoomOverlay, {
      sessionData: { escapeRoomState: state },
      user: { uid: 'new_student' }, activeSessionCode: 'LIVE', targetAppId: 'app', t,
    });
    expect(write).toHaveBeenCalledWith('artifacts/app/public/data/sessions/LIVE', {
      'escapeRoomState.teams.new_student': 'Yellow',
    });
  });

  it('renders live student debrief on Victory and Game Over screens', async () => {
    const escapedState = baseLiveState({
      teamProgress: {
        Yellow: { progressVersion: 2, maxLives: 3, maxHints: 3, solved: { p1: 'p1', p2: 'p2', p3: 'p3' }, misses: {}, revealedHints: {} },
      },
    });
    await mount(api.StudentEscapeRoomOverlay, {
      sessionData: { escapeRoomState: escapedState },
      user: { uid: 's1' }, activeSessionCode: 'LIVE', targetAppId: 'app', t,
    });
    const debrief = host.querySelector('[data-live-escape-debrief]');
    expect(debrief).toBeTruthy();
    expect(debrief.textContent).toContain('Algae make food via photosynthesis.');
    expect(debrief.textContent).toContain('Xylem transports water upward.');
  });

  it('gives teachers Revive Team, Push Free Hint, Reopen after timeout, Roster Reassign, and Answer Key controls', async () => {
    const state = baseLiveState({
      isGameOver: true,
      gameOverReason: 'time',
      timeRemaining: 0,
      endsAt: Date.now() - 1000,
      teamProgress: {
        Red: { progressVersion: 2, maxLives: 3, maxHints: 3, solved: {}, misses: { m1: 1, m2: 2, m3: 3 }, revealedHints: {}, supportSteps: {} },
        Blue: { progressVersion: 2, maxLives: 3, maxHints: 3, solved: {}, misses: {}, revealedHints: {}, supportSteps: {} },
      },
      teams: { s1: 'Red', s2: 'Blue' },
    });
    await mount(api.EscapeRoomTeacherControls, {
      sessionData: { escapeRoomState: state, roster: { s1: { name: 'Maya' }, s2: { name: 'Leo' } } },
      activeSessionCode: 'LIVE', appId: 'app', t,
    });

    // Revive eliminated Red team (+1 life)
    await click('[data-escape-revive-team="Red"]');
    expect(write.mock.calls[0][1]).toMatchObject({
      'escapeRoomState.teamProgress.Red.maxLives': 4,
      'escapeRoomState.teamProgress.Red.isGameOver': false,
    });

    // Push free hint to Blue team (bumps maxHints so budget isn't drained)
    await click('[data-escape-push-hint="Blue"]');
    expect(write.mock.calls[1][1]).toMatchObject({
      'escapeRoomState.teamProgress.Blue.supportSteps.p1.step1': true,
      'escapeRoomState.teamProgress.Blue.revealedHints.p1': true,
      'escapeRoomState.teamProgress.Blue.maxHints': 4,
    });

    // Reopen timed-out room (+5 min)
    await click('[data-escape-reopen-time]');
    expect(write.mock.calls[2][1]).toMatchObject({
      'escapeRoomState.isGameOver': false,
      'escapeRoomState.gameOverReason': null,
      'escapeRoomState.timeRemaining': 300,
    });

    // Collapsible roster reassign and answer key are present
    expect(host.querySelector('[data-escape-teacher-roster]').textContent).toContain('Maya');
    expect(host.querySelector('[data-escape-teacher-key]').textContent).toContain('Algae make food via photosynthesis.');
  });
});
