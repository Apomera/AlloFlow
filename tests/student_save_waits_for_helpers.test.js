// Student Save File must wait for what the save needs (live bug found 2026-11-06).
//
// The save module refuses a student save until SessionTransport, LiveAac and the FirestoreSync
// sanitizers exist. Those load from a background queue that parks behind the launch pad and nearly
// stops while someone clicks or types, and the host waited only for the save module. On the live
// app a student who pressed Save File early got "Reload AlloFlow" and no file, and a reload only
// restarted the wait. These tests run the host's real save code, cut from AlloFlowANTI.txt, against
// the real student-boundary modules.

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
// Host files are read through the helper so handlers moved to host_handlers_source.jsx
// (wave 6, 2026-11-16) are found where they used to be.
import { readFileSync } from './helpers/host_source.js';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));

const REAL = {
  FirestoreSync: 'firestore_sync_module.js',
  SessionTransportModule: 'session_transport_module.js',
  LiveAac: 'live_aac_module.js',
  InstructionalContext: 'instructional_context_module.js',
  ViewBrainstormModule: 'view_brainstorm_module.js',
};
// These only change what the file holds, and are large, so a marker stands in for them here.
const MARKERS = { ViewQuizModule: 'QuizView', GenDispatcherModule: 'GenDispatcher', ResourceReadAloudModule: 'ResourceReadAloud', MemoryAidModule: 'MemoryAid' };
const REQUIRED = ['FirestoreSync', 'LiveAac', 'SessionTransportModule'];
const CONTENT = ['InstructionalContext', 'ViewBrainstormModule', 'ViewQuizModule', 'GenDispatcherModule', 'ResourceReadAloudModule', 'MemoryAidModule'];
// 21b28ef641: every project save (teacher or student) also waits for the lesson-file envelope.
const ENVELOPE = ['LessonFileEnvelope'];
const WINDOW_HELPERS = ['stripUndefined', 'sanitizeHistoryForCloud', 'hydrateHistory', 'estimateJsonBytes', 'prepareSessionResourcesForWrite', 'sanitizeMemoryAidResourceForBoundary', 'sanitizeStudentResearchResource', 'sanitizeSessionValue'];
const FAILED_LOAD = 'Could not finish loading';

let anti, hostSource, hostT, downloads, blobs, toasts, click, ensured, failing;

const slice = (from, to) => {
  const a = anti.indexOf(from), b = anti.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error('host anchor missing: ' + from);
  return anti.slice(a, b);
};
const loadFile = (file) => new Function(readFileSync(resolve(process.cwd(), file), 'utf8'))();
const loadModule = (name) => {
  if (REAL[name]) return loadFile(REAL[name]);
  window.AlloModules[MARKERS[name]] = {};
  window.AlloModules[name] = true;
};

const saveDeps = (over = {}) => ({
  saveFileName: 'student-file', saveType: 'student',
  history: [{ id: 's1', type: 'simplified', title: 'Reading', data: 'The cat sat.' }, { id: 'p1', type: 'lesson-plan', title: 'TEACHERPLAN', data: { hook: 'x' } }],
  studentProgressLog: [], studentResponses: {}, studentNickname: 'Learner', studentProjectSettings: {},
  adventureState: {}, escapeRoomState: {}, completedActivities: new Map(), socraticMessages: [], fluencyAssessments: [],
  flashcardEngagement: {}, timeOnTask: {}, pointHistory: [], probeHistory: [], interventionLogs: [], surveyResponses: [],
  fidelityLog: [], externalCBMScores: [], gameCompletions: {}, labelChallengeResults: [], wordSoundsHistory: [],
  wordSoundsBadges: {}, phonemeMastery: {}, wordSoundsDailyProgress: {}, wordSoundsConfusionPatterns: {},
  wordSoundsFamilies: {}, wordSoundsAudioLibrary: {}, wordSoundsScore: {}, globalPoints: 0, sessionCounter: 1,
  addToast: (m, t) => toasts.push({ m: String(m), t }), warnLog() {}, t: (k) => k,
  setStudentProgressLog() {}, setLastJsonFileSave() {}, setIsSaveActionPulsing() {}, setShowSaveModal() {},
  getFocusRatio: () => null, ...over,
});

// The host's own executeSaveFile + _alloAwaitModules, with the component state it closes over.
const makeContext = (deps, open = true) => ({ values: [open, deps.saveType, deps.saveFileName, deps.saveEncryptPassword || ''], getDeps: () => deps });
const hostSave = (deps, contextRef = { current: makeContext(deps) }) => {
  // The region also holds the save dialog's password checks, which read the dialog state
  // directly: saveType as the dialog has it, both password fields at useState('') unless set.
  // _alloAwaitModules words its "getting ready" notice through the host translator (hostT).
  const make = new Function('React', 'addToast', 'warnLog', 'setIsProjectSaving', 'projectSaveBusyRef', 'projectSaveContextRef', 'projectSaveRequestRef',
    'saveType', 'saveEncryptPassword', 'saveEncryptPasswordConfirm', 't', hostSource);
  return make(React, deps.addToast, () => {}, () => {}, { current: false }, contextRef, { current: 0 },
    deps.saveType, deps.saveEncryptPassword || '', deps.saveEncryptPasswordConfirm || '', hostT)();
};
const savedFile = async () => JSON.parse(await downloads.at(-1).blob.text());

beforeAll(() => {
  anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
  hostSource = slice('const _alloAwaitModules = (mods', '\n  const generateBilingualText') + '\n'
    // Use the regular dialog path through the live-class save wrapper.
    + 'const showSaveModal = true, studentClassSwitchRef = { current: { save: null } };\n'
    + slice('const executeSaveFile = async ', '\n  const _studentSavePrivateFilenameTokens')
    + '\nreturn executeSaveFile;';
  // The host's own translator, run with no language pack and no registered strings: a key
  // resolves to its fallback argument, or to undefined so the caller's `|| 'English'` applies.
  hostT = new Function('languagePack', 'UI_STRINGS', 'WORD_SOUNDS_STRINGS', 'const useCallback = fn => fn; '
    + slice('  const t = useCallback((keyString, paramsOrFallback = {}, maybeParams) => {', '  return { t, isTranslating,') + '\nreturn t;')(null, {}, {});
  globalThis.React = React;
  window.React = React;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
});

beforeEach(() => {
  // What the student has at that moment: the save module and nothing from the background queue.
  window.AlloModules = {};
  const identity = new Function('window', slice('// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY')
    + '\nreturn window.AlloArtifactIdentity;')({});
  vi.stubGlobal('AlloArtifactIdentity', identity);
  WINDOW_HELPERS.forEach((key) => { delete window[key]; });
  window.__alloflowSelToolData = null;
  loadFile('phase_k_helpers_module.js');
  downloads = []; blobs = []; toasts = []; ensured = []; failing = new Set();
  window.__alloModuleRegistry = {};
  window.__alloModuleWaitToasts = {};
  window.__alloPromoteModule = () => true;
  window.__alloEnsureLazyModule = async (name, _loader, readyKey) => {
    ensured.push(name);
    await Promise.resolve();
    if (failing.has(name)) throw Object.assign(new Error(name + ' could not be loaded.'), { code: 'allo-lazy-module-failed' });
    loadModule(name);
    if (!window.AlloModules[readyKey]) throw new Error(name + ' did not provide ' + readyKey);
    return window.AlloModules[readyKey];
  };
  vi.stubGlobal('Blob', class { constructor(parts) { this.parts = parts; } async text() { return this.parts.join(''); } });
  URL.createObjectURL = vi.fn((blob) => { blobs.push(blob); return 'blob:x'; });
  URL.revokeObjectURL = vi.fn();
  click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { downloads.push({ name: this.download, blob: blobs.at(-1) }); });
});

afterEach(() => {
  click.mockRestore();
  vi.unstubAllGlobals();
  delete window.__alloEnsureLazyModule;
  delete window.__alloPromoteModule;
  delete window.__alloModuleRegistry;
});

describe('pressing Save File before the background queue has finished', () => {
  it.each(['student', 'teacher'])('isolates assessment records on shared devices for a %s save', async saveType => {
    const studentNickname = 'Green Fox';
    const other = 'Other-Learner';
    const shared = {
      probeHistory: { [studentNickname]: [{ wcpm: 94 }], [other]: [{ wcpm: 33 }] },
      interventionLogs: { [studentNickname]: [{ activity: 'practice' }], [other]: [{ activity: 'unrelated' }] },
      externalCBMScores: { [studentNickname]: [{ score: 0 }], [other]: [{ score: 89 }] },
      surveyResponses: {
        ['student_' + studentNickname]: [{ type: 'student', respondent: studentNickname, ease: 4 }],
        ['student_' + other]: [{ type: 'student', respondent: other, ease: 2 }],
        teacher_Mr: [{ type: 'teacher', respondent: 'Mr', notes: 'Teacher-only' }],
      },
      fidelityLog: [{ student: studentNickname, duration: 10 }, { student: other, duration: 8 }],
      sessionCounter: 41,
    };
    const before = JSON.stringify(shared);
    const result = await hostSave(saveDeps({ saveType, studentNickname, ...shared }));
    expect(result.ok).toBe(true);
    const file = await savedFile();
    expect(JSON.stringify(shared)).toBe(before);
    if (saveType === 'teacher') {
      expect(file).toMatchObject(shared);
      return;
    }
    expect.soft(Object.keys(file.probeHistory)).toEqual([studentNickname]);
    expect.soft(Object.keys(file.interventionLogs)).toEqual([studentNickname]);
    expect.soft(Object.keys(file.externalCBMScores)).toEqual([studentNickname]);
    expect.soft(file.fidelityLog).toEqual([shared.fidelityLog[0]]);
    expect.soft(file.surveyResponses).toEqual({ ['student_' + studentNickname]: shared.surveyResponses['student_' + studentNickname] });
    expect.soft(file.sessionCounter).not.toBe(shared.sessionCounter);
    expect(JSON.stringify(file)).not.toContain(other);
  });

  const mixedWordSounds = {
    user: { uid: 'learner-3' },
    wordSoundsHistory: [
      { learnerId: 'Other', correct: true, word: 'drum' },
      { learnerId: 'learner-3', isCorrect: true, word: 'clap' },
      { learnerId: 'Learner', correct: false, word: 'stomp' },
      { learnerId: 'learner-3', correct: true, practiceOnly: true, word: 'jump' },
      { learnerId: 'Other', correct: true, word: 'skip' },
    ],
    wordSoundsScore: { correct: 17, total: 17, streak: 17 },
    wordSoundsBadges: ['Other'], wordSoundsDailyProgress: { yesterday: { words: 17 } },
    wordSoundsConfusionPatterns: { 'Other': 9 },
  };

  it.each(['student', 'teacher'])('keeps shared Word Sounds totals separate on a %s save', async saveType => {
    const before = JSON.stringify(mixedWordSounds);
    expect((await hostSave(saveDeps({ ...mixedWordSounds, saveType }))).ok).toBe(true);
    const file = await savedFile();
    expect(JSON.stringify(mixedWordSounds)).toBe(before);
    if (saveType === 'teacher') {
      expect(file.wordSoundsState).toMatchObject({ history: mixedWordSounds.wordSoundsHistory,
        badges: ['Other'], sessionScore: mixedWordSounds.wordSoundsScore });
      return;
    }
    expect(file.wordSoundsState.history.map(row => row.word)).toEqual(['clap', 'stomp', 'jump']);
    expect.soft(file.studentProgressSummary.academic).toMatchObject({ wordSoundsWords: 3, wordSoundsGradedAttempts: 2,
      wordSoundsAccuracy: 50, wordSoundsBestStreak: 0, wordSoundsBadges: 0, wordSoundsPracticeDays: 0 });
    expect.soft(file.wordSoundsState.sessionScore.total).toBe(0);
    expect(JSON.stringify(file.wordSoundsState)).not.toContain('Other');
  });

  it('does not promote a different learner’s session score when no rows belong to the saver', async () => {
    expect((await hostSave(saveDeps({ ...mixedWordSounds, user: null, studentNickname: 'Heron' }))).ok).toBe(true);
    const file = await savedFile();
    expect(file.wordSoundsState.history).toEqual([]);
    expect(file.studentProgressSummary.academic).toMatchObject({ wordSoundsWords: 0, wordSoundsGradedAttempts: 0,
      wordSoundsAccuracy: null, wordSoundsBestStreak: 0 });
    expect(file.wordSoundsState.sessionScore.total).toBe(0);
  });

  it('can reopen both UID and nickname attempts under the same name on a different device', async () => {
    expect((await hostSave(saveDeps(mixedWordSounds))).ok).toBe(true);
    const saved = await savedFile();
    const scoped = { ...saved, ...window.AlloArtifactIdentity.learnerAssessmentRecords(saved, saved.studentNickname) };
    const history = window.AlloModules.PhaseKHelpers.filterWordSoundsHistoryForLearner(scoped.wordSoundsState.history, ['new-device', saved.studentNickname]);
    expect(history.map(row => row.word)).toEqual(['clap', 'stomp', 'jump']);
  });

  it.each(['__alloQrStudentMode', '__alloSharedDevice'])('does not assume anonymous ownership on %s', async flag => {
    vi.stubGlobal(flag, true);
    expect((await hostSave(saveDeps({ ...mixedWordSounds, user: null, studentNickname: '' }))).ok).toBe(true);
    const file = await savedFile();
    expect(file.wordSoundsState.history).toEqual([]);
    expect(file.studentProgressSummary.academic.wordSoundsGradedAttempts).toBe(0);
    expect(JSON.stringify(file.wordSoundsState)).not.toContain('Other');
  });

  it.each([
    { name: 'changed order', readings: [{ wcpm: 42, timestamp: '2026-12-12' }, { wcpm: '9', date: '2026-12-04' }],
      labels: [{ score: 0 }, { score: '100' }], latest: 42, scores: [9, 42], average: 50, attempts: 2 },
    { name: 'zero and unscored', readings: [{ wcpm: 0 }, { wcpm: 44, noScore: 'untimed' }, null, { wcpm: '' }],
      labels: [{ score: '0' }, null, { score: 90, noScore: true }, { score: ' ' }, { score: 101 }], latest: 0, scores: [0], average: 0, attempts: 1 },
    { name: 'no evidence', readings: [{ wcpm: false }, { wcpm: -1 }], labels: [{ score: null }, { score: false }],
      latest: null, scores: [], average: null, attempts: 0 },
  ])('saves and syncs measured reading and Label Challenge scores for $name', async ({ readings, labels, latest, scores, average, attempts }) => {
    const setDoc = vi.fn(), warnLog = vi.fn();
    const deps = saveDeps({ fluencyAssessments: readings, labelChallengeResults: labels, history: [],
      activeSessionCode: 'local-test', appId: 'local', db: {}, doc: () => 'local-only', setDoc, debugLog: vi.fn(), warnLog,
      setIsProgressSyncing: vi.fn(), setLastProgressSync: vi.fn(), getFocusRatio: () => 1, focusData: {}, pasteEvents: [],
    });
    const before = JSON.stringify([readings, labels]);
    expect((await hostSave(deps)).ok).toBe(true);
    const saved = await savedFile();
    expect.soft(saved.studentProgressSummary.academic).toMatchObject({ fluencyWCPM: latest, fluencyAssessments: scores.length });
    expect.soft(saved.studentProgressSummary.gameplay).toMatchObject({ labelChallengeAverage: average, labelChallengeAttempts: attempts });
    expect(saved.fluencyAssessments).toEqual(readings);
    expect(saved.labelChallengeResults).toEqual(labels);
    expect(saved.studentProgressSummary.overview.totalActivities).toBe(scores.length + attempts);
    warnLog.mockClear(); // The file download logs a successful handoff.
    await window.AlloModules.PhaseKHelpers.syncProgressToFirestore(deps);
    expect(warnLog).not.toHaveBeenCalled();
    expect(setDoc).toHaveBeenCalledTimes(1);
    const payload = setDoc.mock.calls[0][1];
    expect(payload.stats).toMatchObject({ fluencyWCPM: latest, fluencyCount: scores.length, labelChallengeAvg: average, labelChallengeAttempts: attempts });
    expect(payload.stats.totalActivities).toBe(scores.length + attempts);
    expect(payload.fluencyHistory.map(row => row.wcpm)).toEqual(scores);
    expect(payload.fluencyHistory.every(row => row.date !== undefined)).toBe(true);
    expect(JSON.stringify([readings, labels])).toBe(before);
  });

  it.each(['Learner', 'Heron'])('syncs Word Sounds attempts only for %s', async studentNickname => {
    const setDoc = vi.fn(), warnLog = vi.fn(), matching = studentNickname === 'Learner';
    await window.AlloModules.PhaseKHelpers.syncProgressToFirestore(saveDeps({
      ...mixedWordSounds, studentNickname, user: matching ? mixedWordSounds.user : null, history: [],
      activeSessionCode: 'offline-test', appId: 'local', db: {}, doc: () => 'local-only', setDoc, debugLog: vi.fn(), warnLog,
      setIsProgressSyncing: vi.fn(), setLastProgressSync: vi.fn(), getFocusRatio: () => 1, focusData: {}, pasteEvents: [],
    }));
    expect(warnLog).not.toHaveBeenCalled();
    expect(setDoc).toHaveBeenCalledTimes(1);
    expect(setDoc.mock.calls[0][1].stats).toMatchObject(matching
      ? { wsAccuracy: 50, wsGradedAttempts: 2, wsWordsCompleted: 3, totalActivities: 1 }
      : { wsAccuracy: null, wsGradedAttempts: 0, wsWordsCompleted: 0, totalActivities: 0 });
  });

  it.each(['student', 'teacher'])('saves the active annotations under the correct repeated item in a %s file', async saveType => {
    const api = new Function('window', slice('// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY')
      + '\nreturn window.AlloArtifactIdentity;')({});
    vi.stubGlobal('AlloArtifactIdentity', api);
    const history = api.normalizeArtifactInstanceIds(['One', 'Two'].map(title => ({ id: 'copy', type: 'simplified', title, data: 'Plants' })));
    const key = api.getArtifactResponseId(history[1]);
    const first = [{ text: 'First note' }], second = [{ text: 'Updated note' }];
    const result = await hostSave(saveDeps({ history, saveType, generatedContent: history[1], stickers: second,
      stickersMapRef: { current: { copy: first, [key]: [{ text: 'Old note' }] } } }));
    expect(result.ok).toBe(true);
    expect((await savedFile()).stickersByResource).toEqual({ copy: first, [key]: second });
  });

  it('exports only the current student resources without erasing other open answers or marks', async () => {
    const api = new Function('window', slice('// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY')
      + '\nreturn window.AlloArtifactIdentity;')({});
    vi.stubGlobal('AlloArtifactIdentity', api);
    const [old, active] = api.normalizeArtifactInstanceIds(['Old', 'Current'].map(title =>
      ({ id: 'page', type: 'simplified', title, data: 'Plants' })));
    const key = api.getArtifactResponseId(active);
    const responses = { [old.id]: { 0: 'old answer' }, [key]: { 0: 'current' }, deleted: { 0: 'deleted answer' } };
    const current = [{ text: 'current note', author: 'student' }];
    const map = { page: [{ text: 'old note' }], deleted: [{ text: 'removed note' }] };
    const result = await hostSave(saveDeps({ history: [active], generatedContent: active, studentResponses: responses,
      stickers: current, stickersMapRef: { current: map } }));
    expect(result.ok).toBe(true);
    const saved = await savedFile();
    expect(saved.responses).toEqual({ [key]: { 0: 'current' } });
    expect(saved.stickersByResource).toEqual({ [key]: current });
    expect(saved.stickers).toEqual(current);
    expect(responses.page[0]).toBe('old answer');
    expect(map.deleted[0].text).toBe('removed note');
  });

  it.each(['legacy', 'assessment'])('counts only the attempted quiz copy in the %s progress summary and log', async kind => {
    const api = new Function('window', slice('// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY')
      + '\nreturn window.AlloArtifactIdentity;')({});
    vi.stubGlobal('AlloArtifactIdentity', api);
    loadFile('quiz_live_aggregators.js');
    const history = api.normalizeArtifactInstanceIds(['Red', 'Blue'].map(correctAnswer => ({
      id: 'color', type: 'quiz', data: { questions: [{ type: 'mcq', question: 'Which?', correctAnswer, options: ['Red', 'Blue'] }] },
    })));
    const key = api.getArtifactResponseId(history[1]);
    const work = kind === 'legacy' ? { 0: 1 } : {
      assessmentDraft: { answered: 1, total: 1, items: [{ number: 1, answered: true, answer: { optionIdx: 1, optionText: 'Blue' }, response: 'Blue' }] }
    };
    const result = await hostSave(saveDeps({ history, studentResponses: { [key]: work } }));
    expect(result.ok).toBe(true);
    const saved = await savedFile();
    expect(saved.studentProgressSummary.academic).toMatchObject({ quizCount: 1, quizzesAnswered: 1, quizAverage: 100 });
    expect(saved.progressLog.at(-1).quizAverage).toBe(100);
    expect(api.normalizeArtifactInstanceIds(saved.history).map(api.getArtifactResponseId)).toEqual(['color', key]);
  });

  it('distinguishes polls, submitted blanks and an actual zero in the saved progress log', async () => {
    loadFile('quiz_live_aggregators.js');
    const question = { type: 'mcq', options: ['Red', 'Blue'], correctAnswer: 'Red' };
    const history = [
      { type: 'quiz', id: 'poll', data: { questions: [{ ...question, type: 'opinion-mcq' }] } },
      { type: 'quiz', id: 'final', data: { questions: [question, question] } },
      { type: 'quiz', id: 'zero', data: { questions: [question] } },
    ];
    const item = optionIdx => ({ answered: true, answer: { optionIdx } });
    const studentResponses = {
      poll: { assessmentSubmitted: { items: [item(1)] } },
      final: { assessmentSubmitted: { items: [item(0), { answered: false, answer: null }] } },
      zero: { assessmentSubmitted: { items: [item(1)] } },
    };
    expect((await hostSave(saveDeps({ history, studentResponses }))).ok).toBe(true);
    const saved = await savedFile();
    expect(saved.studentProgressSummary.academic).toMatchObject({ quizCount: 2, quizzesAnswered: 3, quizAverage: 25 });
    expect(saved.progressLog.at(-1)).toMatchObject({ quizAverage: 25, quizCount: 2 });
  });

  it.each([false, true])('builds a progress update for repeated quizzes, DBQs and game records (grouped=%s)', async grouped => {
    const api = new Function('window', slice('// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY')
      + '\nreturn window.AlloArtifactIdentity;')({});
    vi.stubGlobal('AlloArtifactIdentity', api);
    const quiz = { id: 'q', type: 'quiz', data: { questions: [{ options: ['Right', 'Wrong'], correctAnswer: 'Right' }] } };
    const dbq = { id: 'd', type: 'dbq', data: { title: 'Trees', documents: [] } };
    const history = api.normalizeArtifactInstanceIds([quiz, { ...quiz }, dbq, { ...dbq }]);
    const responses = { q: { 0: 0 }, d: { _essayText: 'One' }, [api.getArtifactResponseId(history[3])]: { _essayText: 'Three green leaves' } };
    const setDoc = vi.fn(), warnLog = vi.fn();
    const games = [{ score: 70, game: 'match' }, { score: 90, game: 'sort' }];
    const gameCompletions = grouped ? { match: [{ score: 70 }], sort: [{ score: 90 }], memory: [] } : games;
    await window.AlloModules.PhaseKHelpers.syncProgressToFirestore(saveDeps({
      activeSessionCode: 'offline-test', appId: 'local', db: {}, doc: () => 'local-only', setDoc, debugLog: vi.fn(), warnLog,
      setIsProgressSyncing: vi.fn(), setLastProgressSync: vi.fn(), getFocusRatio: () => 1, focusData: {}, pasteEvents: [],
      gameCompletions, history, studentResponses: responses,
    }));
    expect(warnLog).not.toHaveBeenCalled();
    expect(setDoc).toHaveBeenCalledTimes(1);
    const record = setDoc.mock.calls[0][1];
    expect(record.stats).toMatchObject({ quizAvg: 100, quizCount: 1, gamesPlayed: 2, totalActivities: 6, dbqProgress: { essayWords: 3 } });
    expect(record.gameScoreHistory).toEqual(games);
    expect(JSON.stringify(record)).not.toContain('Three green leaves');
  });

  it.each([
    ['sentence-frames', { mode: 'list', items: [{ text: 'I found ___.' }] }],
    ['timeline', { items: [{ date: 'Day 1', event: 'A seed' }] }],
    ['brainstorm', [{ kind: 'discussion', title: 'Plants', openingQuestion: 'What do plants need?' }]],
  ])('keeps the correct answers when saving two imported %s activities', async (type, data) => {
    const api = new Function('window', slice('// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY')
      + '\nreturn window.AlloArtifactIdentity;')({});
    const history = api.normalizeArtifactInstanceIds(['One', 'Two'].map(title => ({ id: 'shared', type, title, data })));
    const [a, b] = history.map(api.getArtifactResponseId);
    expect(a).not.toBe(b);
    const responses = { [a]: { 0: 'first' }, [b]: { 0: 'other' } };
    expect((await hostSave(saveDeps({ history: history.reverse(), studentResponses: responses }))).ok).toBe(true);
    const saved = await savedFile();
    expect(saved.history.map(item => item.id)).toEqual(['shared', 'shared']);
    const restored = api.normalizeArtifactInstanceIds(saved.history);
    expect(restored.map(row => saved.responses[api.getArtifactResponseId(row)]?.[0])).toEqual(['other', 'first']);
  });

  it('waits for the helpers and then saves, instead of refusing', async () => {
    const result = await hostSave(saveDeps());
    expect(result.reason).toBeUndefined();
    expect(result.ok).toBe(true);
    expect(downloads).toHaveLength(1);
    expect(toasts.some((x) => /could not be prepared/i.test(x.m))).toBe(false);
  });

  it('asks for every module the student file depends on, not just the ones it refuses without', async () => {
    await hostSave(saveDeps());
    expect([...ensured].sort()).toEqual([...REQUIRED, ...CONTENT, ...ENVELOPE].sort());
  });

  it('still keeps teacher-only resources out of the file it waited to write', async () => {
    await hostSave(saveDeps());
    const saved = await savedFile();
    expect(saved.mode).toBe('student');
    expect(saved.history.map((item) => item.id)).toEqual(['s1']);
    expect(JSON.stringify(saved)).not.toMatch(/TEACHERPLAN/);
  });

  it('tells the student it is getting ready while it waits', async () => {
    await hostSave(saveDeps());
    expect(toasts.some((x) => /Getting project save ready/.test(x.m))).toBe(true);
  });
});

// FirestoreSync landing fires an upgrade event. It used to give `history` a new array even when nothing
// had changed, and the save reads any change as "a different project", so on the real app the save
// stopped with no file and no message. A REAL change during the wait must still discard the save.
describe('project state that changes while the save waits', () => {
  // The real upgrade handler + the real helpers it calls, cut from AlloFlowANTI.txt.
  const upgrade = (history, hydrateHistory = (items) => items) => {
    const helpers = slice('function _alloRehydrateShimHistory(items) {', '\n// Shim for safety_checker_module.js')
      + slice("const ALLO_ARTIFACT_INSTANCE_ID_FIELD = '_artifactInstanceId';", 'const sameArtifactInstance = (left, right)');
    const handler = slice('const onFirestoreSyncUpgraded = () => _setHistory(prev => {', "\n    window.addEventListener('allo-firestore-sync-upgraded'");
    const ref = { current: null };
    let result;
    const setHistory = (fn) => { result = fn(history); };
    new Function('hydrateHistory', '_setHistory', 'bootHistoryHydrationRef', helpers + '\n' + handler + '\nonFirestoreSyncUpgraded();')(hydrateHistory, setHistory, ref);
    return { result, hydration: ref.current };
  };

  it('an upgrade that changes nothing keeps the same history array, so a save in progress is not disturbed', () => {
    const history = [{ id: 'q1', type: 'quiz', data: { questions: [] }, _artifactInstanceId: 'artifact-unchanged1' }, { id: 's1', type: 'simplified', data: 'Text', dataEncoding: 'text/v1', _artifactInstanceId: 'artifact-unchanged2' }];
    const { result, hydration } = upgrade(history);
    expect(result).toBe(history);
    expect(hydration).toBe(null);
  });

  it('an upgrade that really hydrates something still replaces history', () => {
    const history = [{ id: 'q1', type: 'quiz', data: '{"questions":[]}', _artifactInstanceId: 'artifact-hydrating1' }];
    const hydrated = [{ id: 'q1', type: 'quiz', data: { questions: [] }, _artifactInstanceId: 'artifact-hydrating1' }];
    const { result, hydration } = upgrade(history, () => hydrated);
    expect(result).not.toBe(history);
    expect(result[0].data).toEqual({ questions: [] });
    expect(hydration).toEqual({ previous: history, current: result });
  });

  it('an upgrade that repairs a duplicate id still replaces history', () => {
    const history = [{ id: 'a', type: 'quiz', data: {}, _artifactInstanceId: 'artifact-duplicate1' }, { id: 'b', type: 'quiz', data: {}, _artifactInstanceId: 'artifact-duplicate1' }];
    const { result } = upgrade(history);
    expect(result).not.toBe(history);
    expect(result[0]._artifactInstanceId).not.toBe(result[1]._artifactInstanceId);
  });

  // A first learner download can be the event that loads FirestoreSync.
  // Run the component's context update while the real handler awaits it.
  function renderStudentSave(deps, ref, hydration = null, over = {}) {
    const scope = {
      projectSaveContextRef: ref, _alloPhaseKHelpersDeps: () => deps,
      bootHistoryHydrationRef: { current: hydration }, projectSaveBusyRef: { current: !!hydration },
      showSaveModal: true, saveEncryptPassword: '', saveEncryptPasswordConfirm: '', teacherSaveScope: 'full',
      inputText: '', generatedContent: deps.history.at(-1), isTeacherMode: false, isIndependentMode: false,
      activeSessionCode: 'TEST1', activeSessionAppId: 'class', ...deps, ...over,
    };
    const update = slice('  const projectSaveContext = [showSaveModal,', '  useEffect(() => () => { ++projectSaveRequestRef.current;');
    new Function(...Object.keys(scope), update)(...Object.values(scope));
  }

  it('saves the current live answer on the first click as an unmarked reading is hydrated', async () => {
    const activity = { id: 'frame', type: 'sentence-frames', title: 'Sentence', data: { text: 'A tree uses [word].' }, _artifactInstanceId: 'artifact-frame001' };
    const history = [{ id: 'text', type: 'simplified', data: 'A tree uses light.', _artifactInstanceId: 'artifact-text0001' }, activity];
    const responses = { frame: { 0: 'light' } };
    const deps = saveDeps({ history, studentResponses: responses });
    const ref = { current: null };
    renderStudentSave(deps, ref);
    const ensure = window.__alloEnsureLazyModule;
    window.__alloEnsureLazyModule = async (name, loader, readyKey) => {
      const value = await ensure(name, loader, readyKey);
      if (name === 'FirestoreSync') {
        const { result, hydration } = upgrade(history, window.hydrateHistory);
        expect(result).not.toBe(history);
        expect(result[0].dataEncoding).toBe('text/v1');
        renderStudentSave({ ...deps, history: result }, ref, hydration);
      }
      return value;
    };
    const result = await hostSave(deps, ref);
    expect(result).toMatchObject({ ok: true });
    expect(downloads).toHaveLength(1);
    const file = await savedFile();
    expect(file.history.map(item => item.id)).toEqual(['text', 'frame']);
    expect(file.responses).toEqual(responses);
  });

  it.each([
    ['filename', { saveFileName: 'other-file' }],
    ['learner', { studentNickname: 'Another' }],
    ['class', { activeSessionCode: 'OTHER' }],
    ['dialog', { showSaveModal: false }],
    ['resource', { generatedContent: { id: 'other' } }],
  ])('still cancels on a changed %s during the startup conversion', (label, edit) => {
    const deps = saveDeps();
    const ref = { current: null };
    renderStudentSave(deps, ref);
    const before = ref.current;
    const hydrated = [...deps.history];
    renderStudentSave({ ...deps, history: hydrated }, ref, { previous: deps.history, current: hydrated }, edit);
    expect(ref.current).not.toBe(before);
  });

  it('a real change during the wait discards the stale save, says so, and the next press saves', async () => {
    const deps = saveDeps();
    const ref = { current: makeContext(deps) };
    const ensure = window.__alloEnsureLazyModule;
    window.__alloEnsureLazyModule = async (name, loader, readyKey) => {
      const value = await ensure(name, loader, readyKey);
      if (name === 'FirestoreSync') ref.current = makeContext(deps);
      return value;
    };
    const result = await hostSave(deps, ref);
    expect(result).toMatchObject({ ok: false, cancelled: true, reason: 'save-context-changed' });
    expect(downloads).toEqual([]);
    expect(toasts.some((x) => /Save again/.test(x.m))).toBe(true);
    expect((await hostSave(deps, ref)).ok).toBe(true);
    expect(downloads).toHaveLength(1);
  });

  it('closing the dialog during the wait cancels quietly with no file', async () => {
    const deps = saveDeps();
    const ref = { current: makeContext(deps) };
    const ensure = window.__alloEnsureLazyModule;
    window.__alloEnsureLazyModule = async (name, loader, readyKey) => {
      const value = await ensure(name, loader, readyKey);
      ref.current = makeContext(deps, false);
      return value;
    };
    const result = await hostSave(deps, ref);
    expect(result).toMatchObject({ ok: false, cancelled: true, reason: 'save-context-changed' });
    expect(downloads).toEqual([]);
    expect(toasts.some((x) => /Save cancelled/.test(x.m))).toBe(false);
  });

  it('a change that still stops the save, with the dialog open, says so instead of doing nothing', async () => {
    Object.keys(REAL).forEach(loadModule);
    Object.keys(MARKERS).forEach(loadModule);
    const deps = saveDeps();
    const ref = { current: makeContext(deps) };
    // Mid-save, after the host has read the project: the dialog stays open but the context moves on.
    const realGetDeps = deps;
    ref.current.getDeps = () => { ref.current = makeContext(realGetDeps); return realGetDeps; };
    const result = await hostSave(deps, ref);
    expect(result).toMatchObject({ ok: false, cancelled: true, reason: 'save-context-changed' });
    expect(toasts.some((x) => /Save again/.test(x.m))).toBe(true);
  });
});

describe('when a module cannot load', () => {
  for (const name of REQUIRED) {
    it(`${name}: no file, nothing written, and the message is about the connection rather than reloading`, async () => {
      failing.add(name);
      const result = await hostSave(saveDeps());
      expect(result).toMatchObject({ ok: false, reason: 'save-failed' });
      expect(downloads).toEqual([]);
      expect(toasts.some((x) => x.m.includes(FAILED_LOAD))).toBe(true);
      expect(toasts.some((x) => /reload/i.test(x.m))).toBe(false);
    });
  }

  for (const name of CONTENT) {
    it(`${name}: the save still goes through, because the file stays safe without it`, async () => {
      failing.add(name);
      const result = await hostSave(saveDeps());
      expect(result.ok).toBe(true);
      expect(downloads).toHaveLength(1);
      expect(toasts.some((x) => x.m.includes(FAILED_LOAD))).toBe(false);
    });
  }

  it('a project with discussion activities is still refused if the activity module is missing, rather than dropping them', async () => {
    failing.add('ViewBrainstormModule');
    const history = [{ id: 'b1', type: 'brainstorm', data: [{ kind: 'discussion', title: 'Talk' }] }];
    const result = await hostSave(saveDeps({ history }));
    expect(result).toMatchObject({ ok: false, reason: 'student-resource-projection-unavailable' });
    expect(downloads).toEqual([]);
  });

  it('a second press works once the module can load, with no reload', async () => {
    failing.add('SessionTransportModule');
    expect((await hostSave(saveDeps())).ok).toBe(false);
    failing.clear();
    expect((await hostSave(saveDeps())).ok).toBe(true);
    expect(downloads).toHaveLength(1);
  });
});

describe('saves that have nothing to wait for', () => {
  it('a teacher save does not wait for the student helpers', async () => {
    const result = await hostSave(saveDeps({ saveType: 'teacher', saveFileName: 'teacher-file' }));
    expect(result.ok).toBe(true);
    expect(ensured).toEqual(ENVELOPE);
  });

  it('once everything has loaded, a student save starts straight away with no "getting ready" message', async () => {
    Object.keys(REAL).forEach(loadModule);
    Object.keys(MARKERS).forEach(loadModule);
    ENVELOPE.forEach(loadModule);
    const result = await hostSave(saveDeps());
    expect(result.ok).toBe(true);
    expect(ensured).toEqual([]);
    expect(toasts.some((x) => /Getting project save ready/.test(x.m))).toBe(false);
  });
});

describe('reaching the button', () => {
  it('the Save File panel loads in the first-action tier, not at the back of the background queue', () => {
    // With steady clicking the queue moves one module per 8 s: the button took over 400 s to appear.
    const list = slice('var FIRST_ACTION_MODULES = [', '];');
    expect(list.includes("'StudentSaveAdventurePanel'")).toBe(true);
    expect(list.includes("'PhaseKHelpersModule'")).toBe(true);
  });

  it('FirestoreSync loads early too, so its upgrade normally lands before a project is open', () => {
    expect(slice('var FIRST_ACTION_MODULES = [', '];').includes("'FirestoreSync'")).toBe(true);
  });
});

describe('the save module own messages', () => {
  it('helpers still missing (an older host page): says to wait and press again, never to reload', async () => {
    const result = await window.AlloModules.PhaseKHelpers.executeSaveFile(saveDeps());
    expect(result).toMatchObject({ ok: false, reason: 'student-resource-projection-unavailable' });
    expect(result.narration).toMatch(/Wait a moment/);
    expect(result.narration).not.toMatch(/reload/i);
    expect(toasts.at(-1)).toMatchObject({ t: 'error' });
    expect(downloads).toEqual([]);
  });

  it('a resource that fails its safety check gets its own reason and message, and no file', async () => {
    Object.keys(REAL).forEach(loadModule);
    window.AlloModules.LiveAac.serializeResourceForStudentPack = () => null;
    const result = await window.AlloModules.PhaseKHelpers.executeSaveFile(saveDeps());
    expect(result).toMatchObject({ ok: false, reason: 'student-resource-not-safe' });
    expect(result.narration).not.toMatch(/reload/i);
    expect(downloads).toEqual([]);
  });
});
