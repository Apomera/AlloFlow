import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { loadAlloModule } from './setup.js';
import { startLanHarness } from './helpers/desktop_lan_harness.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const babel = require('@babel/core');

const cqEngine = require('../concept_quest_engine.js');
const soloEngine = require('../concept_quest_solo_engine.js');

const sampleQuestions = [
  {
    type: 'mcq',
    question: 'Which process converts sunlight into chemical energy?',
    options: ['Respiration', 'Photosynthesis', 'Fermentation', 'Osmosis'],
    correctAnswer: 'Photosynthesis',
    concept: 'Photosynthesis',
    hint: 'Think about how plant leaves capture light.',
    factCheck: '[[KEY:Photosynthesis]] **Verified Correct Answer:** Plants use chlorophyll to turn light into glucose.',
  },
  {
    type: 'mcq',
    question: 'Where does photosynthesis mainly happen in a plant cell?',
    options: ['Mitochondria', 'Chloroplast', 'Ribosome'],
    correctAnswer: 'Chloroplast',
    concept: 'Cell Organelles',
    explanation: '[[KEY:Chloroplast]] Chloroplasts house chlorophyll and light reactions.',
  },
  {
    type: 'numeric-response',
    question: 'What is 3/4 as a decimal?',
    correctValue: 0.75,
    unit: 'units',
    concept: 'Fractions',
  },
];

describe('Concept Quest engine & solo engine refinements (2026-12-01)', () => {
  it('Insight Lens never leaks explanation or [[KEY:...]] markers in live or solo mode', () => {
    // With authored hint -> Insight Lens returns authored hint without leaking explanation/[[KEY:...]]
    const base = cqEngine.createSession({ title: 'Bio Quest', questions: [sampleQuestions[0]] });
    const inBattle = cqEngine.resolveTravel(base, {}, 'room-2').quest;
    inBattle.inventory = [{ id: 'lens-1', name: 'Insight Lens', emoji: '🔎', description: 'Reveal a concept clue.', effect: { type: 'clue', amount: 1 } }];
    const used = cqEngine.useItem(inBattle, 0);
    expect(used.error).toBeUndefined();
    const clueDesc = used.quest.activeEvent.description;
    expect(clueDesc).not.toContain('[[KEY:');
    expect(clueDesc).not.toContain('chlorophyll');
    expect(clueDesc).toContain('plant leaves');

    // Without an authored hint, a 3+ option MCQ eliminates a wrong distractor instead of spoiling explanation
    const noHintQ = { type: 'mcq', question: 'Capital of France?', options: ['Berlin', 'Paris', 'Madrid'], correctAnswer: 'Paris', explanation: 'Paris is on the Seine.' };
    const noHintBattle = cqEngine.resolveTravel(cqEngine.createSession({ questions: [noHintQ] }), {}, 'room-2').quest;
    noHintBattle.inventory = [{ id: 'lens-2', name: 'Insight Lens', emoji: '🔎', description: 'Reveal a concept clue.', effect: { type: 'clue', amount: 1 } }];
    const noHintUsed = cqEngine.useItem(noHintBattle, 0);
    expect(noHintUsed.quest.activeEvent.description).not.toContain('Seine');
    expect(noHintUsed.quest.activeEvent.description).not.toContain('Paris');
    expect(noHintUsed.quest.activeEvent.description).toMatch(/rule out|focus/i);

    // Solo useItem also routes Insight Lens through non-spoiler soloClue
    const soloBase = soloEngine.createSession(cqEngine, { id: 'solo-lens', title: 'Bio', data: { questions: [sampleQuestions[0]] } });
    const soloBattle = soloEngine.travel(cqEngine, soloBase, 'room-2').quest;
    soloBattle.inventory = [{ id: 'lens-3', name: 'Insight Lens', emoji: '🔎', description: 'Clue', effect: { type: 'clue', amount: 1 } }];
    const soloUsed = soloEngine.useItem(cqEngine, soloBattle, 0);
    expect(soloUsed.error).toBeUndefined();
    expect(soloUsed.quest.activeEvent.description).not.toContain('[[KEY:');
    expect(soloUsed.quest.activeEvent.description).not.toContain('chlorophyll');
    expect(soloUsed.quest.activeEvent.description).toContain('plant leaves');
  });

  it('disambiguates duplicate room names when fewer than 6 source questions exist', () => {
    const quest = cqEngine.createSession({ questions: [sampleQuestions[0]] });
    const names = quest.rooms.slice(1, 7).map(r => r.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('records anonymous optionCounts, assist breakdown, cleaned explanations, and debrief missedQuestions', () => {
    const base = cqEngine.createSession({ title: 'Bio Quest', questions: [sampleQuestions[0], sampleQuestions[1]] });
    const inBattle = cqEngine.resolveTravel(base, {}, 'room-2').quest;
    const activeChallenge = cqEngine.getRoom(inBattle, inBattle.currentRoomId).challenge;
    const tk = cqEngine.getTurnKey(inBattle);
    const res = cqEngine.resolveBattle(inBattle, {
      u1: { abilityId: 'analyze', roleId: 'analyst', answerIndex: 0, submittedAt: 1, turnKey: tk },
      u2: { abilityId: 'connect', roleId: 'connector', answerIndex: 1, submittedAt: 2, turnKey: tk, supportId: 'guard', supportTargetUid: 'u1' },
      u3: { abilityId: 'explain', roleId: 'explainer', answerIndex: 0, submittedAt: 3, turnKey: tk },
    }, { u1: 'analyst', u2: 'connector', u3: 'explainer' });
    const expectedCounts = activeChallenge.options.map((_, i) => (i === 0 ? 2 : i === 1 ? 1 : 0));
    expect(res.quest.lastRound.optionCounts).toEqual(expectedCounts);
    expect(res.quest.lastRound.correctIndex).toBe(activeChallenge.correctIndex);
    expect(res.quest.lastRound.assists).toEqual({ clarify: 0, guard: 1, encourage: 0 });
    expect(res.quest.lastRound.explanation).not.toContain('[[KEY:');
    expect(res.quest.lastRound.explanation).not.toContain('Verified Correct Answer');
    expect(res.quest.coverageSummary).toMatchObject({ attempted: 1, total: 2 });

    const debrief = cqEngine.createDebrief(res.quest);
    expect(debrief.needsReviewList.length).toBeGreaterThanOrEqual(1);
    expect(debrief.missedQuestions.length).toBeGreaterThanOrEqual(1);
    expect(debrief.missedQuestions[0].explanation).not.toContain('[[KEY:');
  });

  it('solo parseNumeric rejects malformed expressions while accepting valid numbers, fractions, and units', () => {
    expect(soloEngine.parseNumeric('0.5/2')).toBeNull();
    expect(soloEngine.parseNumeric('0.5 + 10')).toBeNull();
    expect(soloEngine.parseNumeric('0.5.99')).toBeNull();
    expect(soloEngine.parseNumeric('3/4').value).toBeCloseTo(0.75);
    expect(soloEngine.parseNumeric('1/-2').value).toBeCloseTo(-0.5);
    expect(soloEngine.parseNumeric('12.5 m')).toMatchObject({ value: 12.5, unit: 'm' });
    expect(soloEngine.parseNumeric('42%')).toMatchObject({ value: 42, unit: '%' });
  });

  it('solo resolveTurn prioritizes selfReview needs-practice items and preserves diagnostic details', () => {
    const items = [
      { type: 'mcq', question: '2 + 2 = ?', options: ['3', '4'], correctAnswer: '4', concept: 'Math' },
      { type: 'self-explanation', question: 'Explain osmosis.', rubric: 'Water moves across a membrane.', concept: 'Osmosis' },
    ];
    const q = soloEngine.createSession(cqEngine, { id: 'solo-retry', title: 'Retry', data: { questions: items } });
    const inRoom = soloEngine.travel(cqEngine, q, 'room-2').quest;
    const t1 = soloEngine.resolveTurn(cqEngine, inRoom, { roleId: 'analyst', abilityId: 'analyze', response: { answerIndex: 1 } });
    const inRoomNext = t1.quest.phase === 'battle' ? t1.quest : soloEngine.travel(cqEngine, t1.quest, 'room-3').quest;
    const t2 = soloEngine.resolveTurn(cqEngine, inRoomNext, { roleId: 'explainer', abilityId: 'explain', response: { text: 'Water moves.', guideRevealed: true, selfReview: 'needs-practice' } });
    // After seeing all 2 items (item 0 correct, item 1 needs-practice), repeat scheduling MUST prioritize item 1!
    expect(t2.quest.solo.currentIndex).toBe(1);

    const multi = { type: 'multi-select', question: 'Pick evens.', options: ['2', '3', '4'], correctAnswers: ['2', '4'], concept: 'Numbers' };
    const q2 = soloEngine.createSession(cqEngine, { id: 'solo-diag', title: 'Diag', data: { questions: [multi] } });
    const inRoom2 = soloEngine.travel(cqEngine, q2, 'room-2').quest;
    const tDiag = soloEngine.resolveTurn(cqEngine, inRoom2, { roleId: 'analyst', abilityId: 'analyze', response: { selectedIndices: [0, 1] } });
    expect(tDiag.summary.details).toMatchObject({ selectedCorrect: 1, selectedWrong: 1, expectedCount: 2 });
    expect(tDiag.quest.lastRound.details).toMatchObject({ selectedCorrect: 1, selectedWrong: 1, expectedCount: 2 });
  });
});

describe('Solo GM spoiler filtering & UI refinements (2026-12-01)', () => {
  let host, root;
  beforeAll(() => {
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.ConceptQuestEngine = cqEngine;
    loadAlloModule('concept_quest_solo_module.js');
  });
  afterEach(async () => {
    if (root) await act(async () => root.unmount());
    host?.remove();
    root = host = null;
    localStorage.clear();
  });

  it('rejects short-answer leaks (<3 chars) in both battle and explore phases and hides disputed factCheck', () => {
    const gm = window.AlloModules.ConceptQuestSoloGMHelpers;
    const shortQ = { type: 'short-answer', prompt: 'Chemical symbol for sodium?', expectedAnswer: 'Na' };
    const leakyPayload = (text) => JSON.stringify({
      narrative: text,
      character: null,
      feedback: '',
      evidence: '',
      choices: [{ intent: 'investigate', label: 'Inspect', prompt: 'I inspect.' }],
      memory: 'Short summary.',
    });
    expect(() => gm.parseResponse(leakyPayload('The answer is "Na" on the periodic table.'), { quest: { phase: 'battle' }, room: { challenge: shortQ } })).toThrow('answer-reveal');
    expect(() => gm.parseResponse(leakyPayload('Remember the answer is "Na" before entering.'), { quest: { phase: 'explore' }, room: { challenge: shortQ } })).toThrow('answer-reveal');

    const disputedQ = { type: 'mcq', question: 'Pick one', options: ['A', 'B'], correctAnswer: 'A', factCheck: '[[KEY:DISPUTED]] SECRET_DISPUTED_KEY' };
    const disputedContent = { id: 'disputed-test', title: 'Disputed', data: { questions: [disputedQ] } };
    const disputedQuest = soloEngine.createSession(cqEngine, disputedContent);
    const ctx = gm.context(disputedQuest, disputedContent, '');
    const builtPrompt = gm.prompt(ctx, null, null);
    expect(builtPrompt).not.toContain('SECRET_DISPUTED_KEY');
  });

  it('renders Sigils HUD card, concept pill, and collapsible non-spoiler strategy clue <details>', async () => {
    const { ConceptQuestSolo } = window.AlloModules;
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    await act(async () => root.render(React.createElement(ConceptQuestSolo, {
      generatedContent: { id: 'cq-solo-ui', title: 'Bio Review', data: { questions: [sampleQuestions[0], sampleQuestions[2]] } },
      onClose: vi.fn(),
      t: k => k,
    })));
    const startBtn = [...host.querySelectorAll('button')].find(b => /Start solo adventure/i.test(b.textContent));
    expect(startBtn).toBeTruthy();
    await act(async () => startBtn.click());
    expect(host.textContent).toContain('Sigils0/2');

    const travelBtn = host.querySelector('button[data-solo-travel="room-2"]');
    expect(travelBtn).toBeTruthy();
    await act(async () => travelBtn.click());
    expect(host.querySelector('[data-solo-concept-pill]')).toBeTruthy();
    const hintBox = host.querySelector('[data-solo-hint-box]');
    expect(hintBox).toBeTruthy();
    expect(hintBox.tagName).toBe('DETAILS');
    expect(hintBox.textContent).not.toContain('[[KEY:');
    expect(hintBox.textContent).not.toContain('chlorophyll');
  });
});

describe('Live Teacher, Student, Launch, LAN redaction, and Practice Games policy (2026-12-01)', () => {
  let host, root, StudentOverlay;
  const studentWrite = vi.fn(async () => {});
  const fbMocks = {
    doc: (_db, ...parts) => ({ path: parts.join('/') }),
    setDoc: vi.fn(async () => {}),
    updateDoc: vi.fn(async () => {}),
    onSnapshot: vi.fn(() => () => {}),
  };

  beforeAll(() => {
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.ConceptQuestEngine = cqEngine;
    window.__alloShared = { db: {}, warnLog: vi.fn() };
    window.__alloFirebase = {
      doc: (...args) => fbMocks.doc(...args),
      setDoc: (...args) => fbMocks.setDoc(...args),
      updateDoc: (...args) => fbMocks.updateDoc(...args),
      onSnapshot: (...args) => fbMocks.onSnapshot(...args),
    };
    delete window.AlloModules.ConceptQuestTeacherControls;
    delete window.AlloModules.ConceptQuestTeacherModule;
    loadAlloModule('concept_quest_teacher_module.js');
    loadAlloModule('escape_room_module.js');
    loadAlloModule('view_quiz_module.js');

    const src = fs.readFileSync('teacher_source.jsx', 'utf8');
    const start = src.indexOf('const StudentConceptQuestOverlay =');
    const end = src.indexOf('// Leaf writes keep simultaneous teammates', start);
    const compiled = babel.transformSync(src.slice(start, end), {
      plugins: [['@babel/plugin-transform-react-jsx', { useBuiltIns: false }]],
      babelrc: false,
      configFile: false,
    }).code;
    StudentOverlay = new Function('React', 'doc', 'db', 'updateDoc', 'warnLog',
      'const {useState,useEffect,useRef}=React;\n' + compiled + '\nreturn StudentConceptQuestOverlay;')(
      React, (_db, ...parts) => parts.join('/'), {}, (...args) => studentWrite(...args), () => {},
    );
  });

  afterEach(async () => {
    if (root) await act(async () => root.unmount());
    host?.remove();
    root = host = null;
    studentWrite.mockClear();
    fbMocks.setDoc = vi.fn(async () => {});
    fbMocks.updateDoc = vi.fn(async () => {});
    fbMocks.onSnapshot = vi.fn(() => () => {});
    vi.restoreAllMocks();
  });

  it('StudentConceptQuestOverlay populates peer support from quest.partyRoster on Mailbox/LAN, omits empty support keys, and shows cleaned personal feedback', async () => {
    const base = cqEngine.createSession({ title: 'Live Bio', questions: [sampleQuestions[0]] });
    const inBattle = cqEngine.resolveTravel(base, {}, 'room-2').quest;
    inBattle.partyRoster = [
      { uid: 'stu1', name: 'Alex' },
      { uid: 'stu2', name: 'Jordan' },
    ];
    const publicQ = cqEngine.publicQuestState(inBattle);
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);

    const makeProps = (questObj) => ({
      sessionData: {
        escapeRoomState: {
          isActive: true,
          mode: 'concept-quest',
          isPaused: false,
          conceptQuest: questObj,
          teams: { stu1: 'All' },
          teamProgress: { All: { questVotes: {}, questVoteTurns: {}, questActions: {}, questRoles: { stu1: 'analyst' } } },
        },
        roster: {}, // Redacted on Class Mailbox & LAN!
      },
      user: { uid: 'stu1' },
      activeSessionCode: 'LIVE1',
      targetAppId: 'app',
      t: k => k,
    });

    await act(async () => root.render(React.createElement(StudentOverlay, makeProps(publicQ))));
    const peerBox = host.querySelector('[data-cq-peer-support]');
    expect(peerBox).toBeTruthy();
    expect(peerBox.textContent).toContain('Jordan');
    expect(peerBox.textContent).not.toContain('Alex');
    expect(host.querySelector('[data-cq-role-synergy-badge]')).toBeTruthy();

    // Commit turn without choosing a teammate: supportId & supportTargetUid MUST be omitted
    const radios = host.querySelectorAll('input[type="radio"]');
    await act(async () => radios[1].click());
    const commitBtn = [...host.querySelectorAll('button')].find(b => b.textContent === 'Commit turn');
    expect(commitBtn.className).toContain('bg-emerald-700');
    await act(async () => commitBtn.click());
    const writtenAction = studentWrite.mock.calls[0][1]['escapeRoomState.teamProgress.All.questActions.stu1'];
    expect(writtenAction).toBeTruthy();
    expect('supportId' in writtenAction).toBe(false);
    expect('supportTargetUid' in writtenAction).toBe(false);

    // Resolve round on host and deliver updated publicQuest -> student sees personal feedback & cleaned explanation
    const resolved = cqEngine.resolveBattle(inBattle, { stu1: writtenAction }, { stu1: 'analyst' }).quest;
    await act(async () => root.render(React.createElement(StudentOverlay, makeProps(cqEngine.publicQuestState(resolved)))));
    const personal = host.querySelector('[data-cq-personal-feedback]');
    expect(personal).toBeTruthy();
    expect(personal.textContent).toContain('correct');
    expect(host.textContent).not.toContain('[[KEY:');
  });

  it('ConceptQuestTeacherControls shows live choice distribution, projector-safe key, defeat Rally guidance, and auto-reconciles hostAhead drift', async () => {
    const base = cqEngine.createSession({ title: 'Teacher Bio', questions: [sampleQuestions[0]] });
    const inBattle = cqEngine.resolveTravel(base, {}, 'room-2').quest;
    inBattle.gmRevision = 4;
    const stalePublic = cqEngine.publicQuestState({ ...inBattle, gmRevision: 3 });

    let snapCb;
    const updateDocMock = vi.fn(async () => {});
    fbMocks.updateDoc = updateDocMock;
    fbMocks.onSnapshot = vi.fn((_ref, cb) => { snapCb = cb; return () => {}; });
    const { ConceptQuestTeacherControls } = window.AlloModules;

    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);

    const tk = cqEngine.getTurnKey(inBattle);
    const makeSession = (questObj) => ({
      escapeRoomState: {
        isActive: true,
        mode: 'concept-quest',
        isPaused: false,
        conceptQuest: questObj,
        teams: { s1: 'All' },
        teamProgress: {
          All: {
            questVotes: {},
            questVoteTurns: {},
            questActions: { s1: { abilityId: 'analyze', roleId: 'analyst', answerIndex: 1, submittedAt: 1, turnKey: tk } },
            questRoles: { s1: 'analyst' },
          },
        },
      },
      roster: { s1: { name: 'Sam' } },
    });

    await act(async () => root.render(React.createElement(ConceptQuestTeacherControls, {
      sessionData: makeSession(stalePublic),
      activeSessionCode: 'TCH1',
      appId: 'app',
      addToast: vi.fn(),
      t: k => k,
    })));
    expect(typeof snapCb).toBe('function');
    // Deliver ahead hostQuest (rev 4 > public rev 3) -> auto-reconcile updateDoc fires!
    await act(async () => snapCb({ data: () => ({ quest: inBattle }) }));
    expect(updateDocMock).toHaveBeenCalled();
    const reconcilePatch = updateDocMock.mock.calls[0][1];
    expect(reconcilePatch['escapeRoomState.conceptQuest'].gmRevision).toBe(4);

    // Re-render with reconciled rev 4 -> live choices and projector-safe key appear
    await act(async () => root.render(React.createElement(ConceptQuestTeacherControls, {
      sessionData: makeSession(cqEngine.publicQuestState(inBattle)),
      activeSessionCode: 'TCH1',
      appId: 'app',
      addToast: vi.fn(),
      t: k => k,
    })));
    expect(host.querySelector('[data-cq-live-choices]')).toBeTruthy();
    const keyDetails = host.querySelector('[data-cq-teacher-key]');
    expect(keyDetails).toBeTruthy();
    expect(keyDetails.open).toBe(false);
    expect(keyDetails.textContent).toContain('Photosynthesis');
    expect(keyDetails.textContent).not.toContain('[[KEY:');

    // Defeat guidance mentions Rally +3 HP
    const defeated = { ...inBattle, phase: 'defeat', party: { ...inBattle.party, hp: 0 } };
    await act(async () => snapCb({ data: () => ({ quest: defeated }) }));
    await act(async () => root.render(React.createElement(ConceptQuestTeacherControls, {
      sessionData: makeSession(cqEngine.publicQuestState(defeated)),
      activeSessionCode: 'TCH1',
      appId: 'app',
      addToast: vi.fn(),
      t: k => k,
    })));
    const defeatBox = host.querySelector('[data-cq-defeat-guidance]');
    expect(defeatBox).toBeTruthy();
    expect(defeatBox.textContent).toMatch(/Rally \+3 HP/i);
  });

  it('launchConceptQuest aborts on transient host write failure and keeps local isActive false on success', async () => {
    const updateDoc = vi.fn(async () => {});
    const setDoc = vi.fn()
      .mockRejectedValueOnce(Object.assign(new Error('network'), { code: 'unavailable' }))
      .mockResolvedValueOnce(undefined);
    let localState = { isActive: false };
    const addToast = vi.fn();
    const engine = window.AlloModules.createEscapeRoomEngine({
      getState: () => ({
        activeSessionCode: 'CQ1',
        activeSessionAppId: 'app',
        generatedContent: { title: 'Bio', data: { questions: sampleQuestions.slice(0, 2) } },
        sessionData: { roster: { u1: { displayName: 'Maya' } } },
        user: { uid: 'teacher' },
      }),
      setState: {
        setEscapeRoomState: fn => { localState = typeof fn === 'function' ? fn(localState) : fn; },
        setIsEscapeTimerRunning: vi.fn(),
        setEscapeTimeLeft: vi.fn(),
        setEarnedBadges: vi.fn(),
      },
      firebase: {
        db: {},
        doc: (_db, ...parts) => ({ path: parts.join('/') }),
        setDoc,
        updateDoc,
      },
      shared: { warnLog: vi.fn() },
      t: k => k,
      addToast,
      playSound: vi.fn(),
    });

    // First launch fails transiently on host write -> must NOT call updateDoc with unstripped keys
    await engine.launchConceptQuest();
    expect(updateDoc).not.toHaveBeenCalled();

    // Second launch succeeds -> publicQuest written with partyRoster, local isActive stays false!
    await engine.launchConceptQuest();
    expect(updateDoc).toHaveBeenCalledTimes(1);
    const published = updateDoc.mock.calls[0][1].escapeRoomState.conceptQuest;
    expect(published.partyRoster).toEqual([{ uid: 'u1', name: 'Maya' }]);
    expect(published.assessmentBank).toBeUndefined();
    expect(localState.isActive).toBe(false);
    expect(localState.livePublished).toBe(true);
  });

  it.each([[false], [true]])('a class quest carries translations unless the teacher hides them from students (hidden: %s)', async hideTranslations => {
    const updateDoc = vi.fn(async () => {}), setDoc = vi.fn(async () => {}), addToast = vi.fn();
    const questions = sampleQuestions.slice(0, 2).map(q => ({ ...q, question_en: 'COMPANION question', options_en: q.options.map(() => 'COMPANION option') }));
    const engine = window.AlloModules.createEscapeRoomEngine({
      getState: () => ({ activeSessionCode: 'CQ2', activeSessionAppId: 'app', generatedContent: { title: 'Bio', data: { questions, deliverySettings: { hideTranslations } } }, sessionData: { roster: {} }, user: { uid: 'teacher' } }),
      setState: { setEscapeRoomState: vi.fn(), setIsEscapeTimerRunning: vi.fn(), setEscapeTimeLeft: vi.fn(), setEarnedBadges: vi.fn() },
      firebase: {
        db: {},
        doc: (_db, ...parts) => ({ path: parts.join('/') }),
        setDoc,
        updateDoc,
      },
      shared: { warnLog: vi.fn() },
      t: k => k,
      addToast,
      playSound: vi.fn(),
    });
    await engine.launchConceptQuest();
    expect(updateDoc).toHaveBeenCalledTimes(1);
    const everything = JSON.stringify([updateDoc.mock.calls, setDoc.mock.calls]);
    if (hideTranslations) expect(everything).not.toContain('COMPANION');
    else expect(everything).toContain('COMPANION question');
    expect(questions[0].question_en).toBe('COMPANION question');
  });

  it('QuizView hides Practice Games for independent learners when feedbackTiming is teacher-graded or unreleased teacher-release', async () => {
    const t = (key, opts) => opts?.defaultValue || key;
    window.AlloLanguageContext = React.createContext({ t });
    window.__alloT = t;
    window.AlloIcons = {};
    const makeQuizProps = (feedbackTiming) => ({
      t,
      isTeacherMode: false,
      isParentMode: false,
      isIndependentMode: true,
      studentProjectSettings: {},
      activeSessionCode: null,
      sessionData: {},
      isPresentationMode: false,
      isReviewGame: false,
      isEditingQuiz: false,
      escapeRoomState: { isActive: false },
      presentationState: {},
      reviewGameState: {},
      isFactChecking: {},
      showQuizAnswers: false,
      leveledTextLanguage: 'English',
      generatedContent: {
        id: 'graded-policy-' + feedbackTiming,
        type: 'quiz',
        data: { questions: sampleQuestions.slice(0, 1), deliverySettings: { feedbackTiming } },
      },
      formatInlineText: v => v,
      renderFormattedText: v => v,
      getReviewCategories: () => [],
      getRows: () => 1,
      playSound: vi.fn(),
      addToast: vi.fn(),
      ErrorBoundary: ({ children }) => children,
      TeacherLiveQuizControls: () => null,
      ConfettiExplosion: () => null,
      Stamp: () => null,
    });
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);

    await act(async () => root.render(React.createElement(window.AlloModules.QuizView, makeQuizProps('teacher-graded'))));
    expect(host.querySelector('[data-quiz-games-toggle]')).toBeNull();

    await act(async () => root.render(React.createElement(window.AlloModules.QuizView, makeQuizProps('teacher-release'))));
    expect(host.querySelector('[data-quiz-games-toggle]')).toBeNull();

    await act(async () => root.render(React.createElement(window.AlloModules.QuizView, makeQuizProps('immediate'))));
    expect(host.querySelector('[data-quiz-games-toggle]')).toBeTruthy();
  });
});

describe('Desktop LAN Concept Quest redaction & partyRoster parity (2026-12-01)', () => {
  let lan;
  const CODE = 'CQLAN1';
  beforeAll(async () => {
    lan = await startLanHarness({ code: CODE, students: ['Alice', 'Bob'] });
  });
  afterAll(async () => {
    if (lan) await lan.stop();
  });

  it('strips answer keys, assessmentBank, and learnerEvidence from LAN participant view while providing safe partyRoster', async () => {
    const base = cqEngine.createSession({ title: 'LAN Quest', questions: sampleQuestions.slice(0, 2) });
    const inBattle = cqEngine.resolveTravel(base, {}, 'room-2').quest;
    const tk = cqEngine.getTurnKey(inBattle);
    const afterRound = cqEngine.resolveBattle(inBattle, {
      [lan.uids.Alice]: { abilityId: 'analyze', roleId: 'analyst', answerIndex: 1, submittedAt: 1, turnKey: tk },
    }, { [lan.uids.Alice]: 'analyst' }).quest;
    await lan.seed({
      mode: 'sync',
      roster: {
        [lan.uids.Alice]: { displayName: 'Alice', status: 'active', score: 99 },
        [lan.uids.Bob]: { name: 'Bob', status: 'active', score: 42 },
      },
      escapeRoomState: {
        mode: 'concept-quest',
        isActive: true,
        isPaused: false,
        teams: { [lan.uids.Alice]: 'All', [lan.uids.Bob]: 'All' },
        conceptQuest: afterRound,
        teamProgress: { All: { questVotes: {}, questVoteTurns: {}, questActions: {}, questRoles: {} } },
      },
    });

    const studentView = await lan.studentRead('Alice');
    const cq = studentView.escapeRoomState.conceptQuest;
    expect(cq.assessmentBank).toBeUndefined();
    expect(cq.gmUndo).toBeUndefined();
    expect(cq.gmHistory).toBeUndefined();
    expect(cq.learningTotals.learners).toEqual({});
    expect(cq.roundHistory[0].learnerEvidence).toBeUndefined();
    const activeRoom = cq.rooms.find(r => r.id === cq.currentRoomId);
    if (activeRoom?.challenge) {
      expect(activeRoom.challenge.correctIndex).toBeUndefined();
      expect(activeRoom.challenge.explanation).toBeUndefined();
      expect(activeRoom.challenge.hint).toBeUndefined();
    }
    const inactiveWithChallenge = cq.rooms.filter(r => r.id !== cq.currentRoomId && r.challenge);
    expect(inactiveWithChallenge).toHaveLength(0);
    expect(cq.partyRoster).toEqual(expect.arrayContaining([
      { uid: lan.uids.Alice, name: 'Alice' },
      { uid: lan.uids.Bob, name: 'Bob' },
    ]));
    expect(JSON.stringify(cq.partyRoster)).not.toContain('score');

    const teacherView = await lan.teacherRead();
    expect(teacherView.escapeRoomState.conceptQuest.assessmentBank).toBeTruthy();
    expect(Object.keys(teacherView.escapeRoomState.conceptQuest.learningTotals.learners)).toContain(lan.uids.Alice);
  });
});
