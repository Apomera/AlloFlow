import { withLiveRouting } from './helpers/live_session_routing.js';
import { sliceBetween } from './helpers/anchored_slice.js';
// Live Quiz Modes, Transport Parity, Student Overlay, Teacher Controls & P2P Bridge Refinements (2026-12-02)
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { startLanHarness } from './helpers/desktop_lan_harness.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const modulesDir = resolve(ROOT, 'desktop/web-app/node_modules');
const uiStrings = JSON.parse(readFileSync(resolve(ROOT, 'ui_strings.js'), 'utf8'));

let lan;
let U;
let React;
let ReactDOMClient;
let act;
let root;
let host;
let api;
const writes = [];

const t = (key, params = {}) => {
  let value = String(key).split('.').reduce((node, part) => node && node[part], uiStrings);
  if (typeof value !== 'string') return params?.defaultValue || key;
  Object.keys(params || {}).forEach((name) => {
    value = value.replace('{' + name + '}', params[name]);
  });
  return value;
};

beforeAll(async () => {
  lan = await startLanHarness({ code: 'QUIZLAN', students: ['A', 'B'] });
  U = lan.uids;
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = React);
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t });
  window.UiLanguageSelector = () => null;
  window.__alloShared = { db: {}, warnLog() {} };
  window.__alloHooks = { useFocusTrap() {} };
  window.__alloFirebase = {
    doc: (_db, ...parts) => parts.join('/'),
    updateDoc: async (ref, patch) => { writes.push({ ref, patch }); },
  };
  window._fbDoc = window.__alloFirebase.doc;
  window._fbUpdateDoc = window.__alloFirebase.updateDoc;
  loadAlloModule('quiz_live_aggregators.js');
  loadAlloModule('ui_modals_module.js');
  loadAlloModule('teacher_module.js');
  api = window.AlloModules;
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  host?.remove();
  host = null;
  writes.length = 0;
  delete window.__alloQuizChannelSend;
  vi.restoreAllMocks();
});

afterAll(async () => {
  if (lan) await lan.stop();
});

async function mount(element) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  await act(async () => {
    root.render(element);
    await Promise.resolve();
  });
}

describe('1. Desktop LAN live quiz receipt and team validation parity', () => {
  it('accepts valid presentation & assessment responseReceipts and rejects malformed or cross-user ones', async () => {
    await lan.seed({
      mode: 'sync',
      roster: { [U.A]: { name: 'A', status: 'active' }, [U.B]: { name: 'B', status: 'active' } },
      quizState: { isActive: true, responseReceipts: {}, teams: {} },
    });
    const presentationReceipt = {
      activityId: 'quiz:QUIZLAN:r1',
      questionIndex: 0,
      submittedAt: 1700000000001,
      flow: 'presentation',
    };
    const assessmentReceipt = {
      activityId: 'quiz:QUIZLAN:r1',
      questionIndex: 2,
      questionIndexes: [0, 1, 2],
      submittedAt: 1700000000002,
      flow: 'assessment',
    };
    expect((await lan.studentPatch('A', { [`quizState.responseReceipts.${U.A}`]: presentationReceipt })).status).toBe(200);
    expect((await lan.studentPatch('A', { [`quizState.responseReceipts.${U.A}`]: assessmentReceipt })).status).toBe(200);
    expect((await lan.stored()).quizState.responseReceipts[U.A]).toEqual(assessmentReceipt);

    for (const bad of [
      { [`quizState.responseReceipts.${U.B}`]: presentationReceipt },
      { [`quizState.responseReceipts.${U.A}`]: { ...presentationReceipt, answer: 'A' } },
      { [`quizState.responseReceipts.${U.A}`]: { ...presentationReceipt, questionIndexes: [0] } }, // presentation cannot carry questionIndexes
      { [`quizState.responseReceipts.${U.A}`]: { ...assessmentReceipt, questionIndexes: [0, 1] } }, // missing questionIndex
      { [`quizState.responseReceipts.${U.A}`]: { ...assessmentReceipt, questionIndexes: [2, 2] } }, // duplicate index
      { [`quizState.responseReceipts.${U.A}.submittedAt`]: 1700000000999 }, // nested path
    ]) {
      expect((await lan.studentPatch('A', bad)).status, JSON.stringify(bad)).toBe(403);
    }
  });

  it('validates quizState.teams.{uid} strictly as an exact valid team leaf', async () => {
    await lan.seed({
      mode: 'sync',
      roster: { [U.A]: { name: 'A', status: 'active' } },
      quizState: { isActive: true, teams: {} },
    });
    expect((await lan.studentPatch('A', { [`quizState.teams.${U.A}`]: 'Blue' })).status).toBe(200);
    expect((await lan.stored()).quizState.teams[U.A]).toBe('Blue');
    for (const bad of [
      { [`quizState.teams.${U.A}`]: 'Purple' },
      { [`quizState.teams.${U.A}`]: { color: 'Red' } },
      { [`quizState.teams.${U.A}.color`]: 'Red' },
      { [`quizState.teams.${U.B}`]: 'Red' },
    ]) {
      expect((await lan.studentPatch('A', bad)).status, JSON.stringify(bad)).toBe(403);
    }
  });
});

describe('2. Firestore rules & host launch reset parity', () => {
  it('allows optional assessment questionIndexes in firestore.rules and mirrors desktop copy byte-for-byte', () => {
    const rootRules = readFileSync(resolve(ROOT, 'firestore.rules'), 'utf8');
    const desktopRules = readFileSync(resolve(ROOT, 'desktop/web-app/firestore.rules'), 'utf8');
    expect(desktopRules).toBe(rootRules);
    expect(rootRules).toContain("'questionIndexes'");
    expect(rootRules).toContain('receipt.questionIndex in receipt.questionIndexes');
  });

  it('uses activeSessionAppId fallback and clears stale game/release state on handleStartLiveSession', () => {
    const handlers = readFileSync(resolve(ROOT, 'host_handlers_source.jsx'), 'utf8');
    const startBlock = sliceBetween(handlers, 'const handleStartLiveSession', '\nconst ', { file: 'host_handlers_source.jsx' });
    expect(startBlock).toContain('__d.activeSessionAppId || __d.appId');
    expect(startBlock).toContain('"quizState.bossStats": null');
    expect(startBlock).toContain('"quizState.teamScores": {}');
    expect(startBlock).toContain('"quizState.lastRoundStats": {}');
    expect(startBlock).toContain('"quizState.classExplainer": null');
    expect(startBlock).toContain('"quizState.assessmentFeedbackRelease": null');
  });
});

describe('3. StudentQuizOverlay refinements', () => {
  it('matches exact numeric option text before numeric index fallback', async () => {
    window.__alloQuizChannelSend = vi.fn(() => true);
    const question = {
      type: 'mcq',
      question: 'What is 1 + 1?',
      options: ['1', '2', '3', '4'],
      correctAnswer: '2',
    };
    const sessionData = {
      quizState: { isActive: true, mode: 'live-pulse', currentQuestionIndex: 0, phase: 'revealed', responses: { s1: 1 }, teams: {} },
      roster: {},
    };
    await mount(React.createElement(api.StudentQuizOverlay, {
      sessionData,
      generatedContent: { type: 'quiz', data: { questions: [question] } },
      user: { uid: 's1' },
      activeSessionCode: 'ROOM1',
      targetAppId: 'app-1',
    }));
    const buttons = Array.from(host.querySelectorAll('button[data-help-key="quiz_student_answer_option"]'));
    expect(buttons[1].className).toContain('bg-green-700');
    expect(buttons[2].className).not.toContain('bg-green-700');
    expect(buttons[1].getAttribute('aria-label')).toContain('2');
    expect(buttons[1].getAttribute('aria-label')).toContain('Correct answer');
  });

  it('suppresses false grading on disputed keys and renders teacher note + Team Showdown scoreboard', async () => {
    const question = {
      type: 'mcq',
      question: 'Disputed item?',
      options: ['Yes', 'No'],
      correctAnswer: 'Yes',
      keyCheck: { status: 'disputed' },
    };
    const sessionData = {
      quizState: {
        isActive: true,
        mode: 'team-showdown',
        currentQuestionIndex: 0,
        phase: 'revealed',
        responses: { s1: 1 },
        teams: { s1: 'Blue' },
        teamScores: { Red: 800, Blue: 1000, Green: 600, Yellow: 400 },
        lastRoundStats: { Blue: { points: 500, responded: 2, teamSize: 2 } },
        classExplainer: { text: 'Let us compare evidence together.' },
      },
      roster: {},
    };
    await mount(React.createElement(api.StudentQuizOverlay, {
      sessionData,
      generatedContent: { type: 'quiz', data: { questions: [question] } },
      user: { uid: 's1' },
      activeSessionCode: 'ROOM1',
      targetAppId: 'app-1',
    }));
    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.querySelector('[data-live-team-scoreboard="true"]')?.textContent).toContain('1000 pts');
    expect(dialog.querySelector('[data-live-team-scoreboard="true"]')?.textContent).toContain('+500 this round');
    expect(dialog.querySelector('[data-quiz-answer-review="true"]')?.textContent).toContain('Your teacher is reviewing this answer key.');
    expect(dialog.querySelector('[data-live-class-explainer="true"]')?.textContent).toContain('Let us compare evidence together.');
    expect(dialog.textContent).not.toContain(uiStrings.quiz.status.result_incorrect);
  });

  it('shows scoring-paused copy in Boss Battle and avoids duplicate no-response cards on unanswered advanced items', async () => {
    const mcq = { type: 'mcq', question: 'Q?', options: ['A', 'B'], correctAnswer: 'A' };
    await mount(React.createElement(api.StudentQuizOverlay, {
      sessionData: {
        quizState: {
          isActive: true,
          mode: 'boss-battle',
          currentQuestionIndex: 0,
          phase: 'revealed',
          responses: { s1: 0 },
          teams: {},
          bossStats: { maxHP: 100, currentHP: 100, classMaxHP: 100, classHP: 100, lastDamage: 0, lastClassDamage: 0, roundFeedback: { scoringPaused: true } },
        },
        roster: {},
      },
      generatedContent: { type: 'quiz', data: { questions: [mcq] } },
      user: { uid: 's1' },
      activeSessionCode: 'ROOM1',
      targetAppId: 'app-1',
    }));
    expect(host.textContent).toContain('Battle scoring paused — no health changed.');

    await act(async () => { root.unmount(); });
    root = null;
    host.remove();

    await mount(React.createElement(api.StudentQuizOverlay, {
      sessionData: {
        quizState: { isActive: true, mode: 'live-pulse', currentQuestionIndex: 0, phase: 'revealed', responses: {}, teams: {} },
        roster: {},
      },
      generatedContent: { type: 'quiz', data: { questions: [{ type: 'multi-select', question: 'Pick all', options: ['1', '2'], correctAnswers: ['1'] }] } },
      user: { uid: 's1' },
      activeSessionCode: 'ROOM1',
      targetAppId: 'app-1',
    }));
    expect(host.textContent).toContain('No answer was submitted for this question.');
    expect(host.textContent).not.toContain('No response was submitted.');
  });
});

describe('4. TeacherLiveQuizControls & host P2P bridge refinements', () => {
  it('captures top misconception in Boss Battle, filters active roster in Team Showdown, and guards double-scoring', async () => {
    const q = { type: 'mcq', question: 'What powers photosynthesis?', options: ['Sunlight', 'Rocks', 'Sand'], correctAnswer: 'Sunlight' };
    const bossSession = {
      quizState: {
        isActive: true,
        activityId: 'quiz:LIVE',
        roundId: 'r-same',
        mode: 'boss-battle',
        phase: 'answering',
        currentQuestionIndex: 0,
        responses: { u1: 0, u2: 1, u3: 1 },
        responseReceipts: {},
        bossStats: { battleId: 'b1', maxHP: 1000, currentHP: 1000, classMaxHP: 100, classHP: 100, difficulty: 'normal', battleLog: [], masteryStreak: 0 },
        teams: {},
      },
      roster: { u1: { uid: 'u1', displayName: 'A' }, u2: { uid: 'u2', displayName: 'B' }, u3: { uid: 'u3', displayName: 'C' } },
      groups: {},
    };
    await mount(React.createElement(api.TeacherLiveQuizControls, {
      sessionData: bossSession,
      generatedContent: { id: 'q1', type: 'quiz', data: { questions: [q, q] } },
      activeSessionCode: 'LIVE',
      appId: 'app-1',
    }));
    expect(host.querySelector('details[data-live-quiz-roster-drawer="true"]')).toBeTruthy();
    const revealBtn = host.querySelector('[data-help-key="quiz_reveal_btn"]');
    await act(async () => { revealBtn.click(); });
    const patch = writes.at(-1)?.patch;
    expect(patch['quizState.bossStats.lastScoredRoundId']).toBe('r-same');
    expect(patch['quizState.bossStats.roundFeedback'].topMisconception).toMatchObject({ label: 'B', text: 'Rocks', count: 2 });

    // Team Showdown filters out departed student uGhost not in active roster
    await act(async () => { root.unmount(); });
    root = null;
    host.remove();
    writes.length = 0;
    const teamSession = {
      quizState: {
        isActive: true,
        activityId: 'quiz:LIVE',
        roundId: 'r-team-1',
        mode: 'team-showdown',
        phase: 'answering',
        currentQuestionIndex: 0,
        responses: { u1: 0 },
        responseReceipts: {},
        teams: { u1: 'Red', uGhost: 'Red' },
        teamScores: {},
      },
      roster: { u1: { uid: 'u1', displayName: 'A' } },
      groups: {},
    };
    await mount(React.createElement(api.TeacherLiveQuizControls, {
      sessionData: teamSession,
      generatedContent: { id: 'q1', type: 'quiz', data: { questions: [q] } },
      activeSessionCode: 'LIVE',
      appId: 'app-1',
    }));
    await act(async () => { host.querySelector('[data-help-key="quiz_reveal_btn"]').click(); });
    const teamPatch = writes.at(-1)?.patch;
    expect(teamPatch['quizState.teamScores.Red']).toBe(1000);
    expect(teamPatch['quizState.lastRoundStats.Red']).toMatchObject({ points: 1000, responded: 1, teamSize: 1 });
  });

  it('keeps P2P boss->allResponses mirror, auto-routing unwrapping, and sharedResults dialog parity across all 3 host files', () => {
    for (const file of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = withLiveRouting(readFileSync(resolve(ROOT, file), 'utf8'));
      expect(src, file).toContain('const parsedQIdx = Number(String(qIdx).split(\':\')[0]);');
      expect(src, file).toContain('const _unwrapOptionIdx = (val) => {');
      expect(src, file).toContain('const responsesMap = (quizMergedSessionData && quizMergedSessionData.quizState && quizMergedSessionData.quizState.responses) || {};');
      expect(src, file).toContain('aria-labelledby="quiz-shared-results-heading"');
      expect(src, file).toContain('if (quizSharedResults)');
    }
  });
});
