'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { File } = require('node:buffer');
const root = path.resolve(__dirname, '..');
const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
function section(text, start, end) {
  const a = text.indexOf(start), b = text.indexOf(end, a + start.length);
  assert.ok(a >= 0 && b > a, start);
  return text.slice(a, b);
}
function deferred() {
  let resolve, reject;
  const promise = new Promise((a, b) => { resolve = a; reject = b; });
  return { promise, resolve, reject };
}
test('a canceled project does not clear the current Document Builder draft while decoding its replacement', async () => {
  const source = section(read('host_handlers_source.jsx'), 'const _restoreBuilderDraftFromProject =', '// Own-source lesson research settings');
  const pending = deferred(), old = { html: 'Current edits' }, win = { __alloBuilderEditedPack: old };
  const restore = new Function('window', '__d', source + '\nreturn _restoreBuilderDraftFromProject;')(win, {
    selectBuilderResources: () => ({ready: true, ids: ['resource']}),
    _getBuilderHistorySignature: () => 'test',
    _unpackBuilderProjectDraft: () => pending.promise,
    _sanitizeBuilderProjectDraft: html => ({ html }),
    addToast() {}, t: key => key,
  });
  const owner = new AbortController();
  const restoring = restore({version: 1}, [], {signal: owner.signal});
  owner.abort();
  pending.resolve('Canceled changes');
  assert.equal(await restoring, false);
  assert.strictEqual(win.__alloBuilderEditedPack, old);
  let commit;
  const next = new AbortController();
  assert.equal(await restore(null, [], { signal: next.signal, deferCommit: fn => { commit = fn; } }), true);
  assert.strictEqual(win.__alloBuilderEditedPack, old);
  next.abort();
  commit();
  assert.strictEqual(win.__alloBuilderEditedPack, old);
  assert.equal(await restore({ version: 1 }, [], { deferCommit: fn => { commit = fn; } }), true);
  assert.strictEqual(win.__alloBuilderEditedPack, old);
  commit();
  assert.equal(win.__alloBuilderEditedPack.html, 'Canceled changes');
  assert.equal(await restore(null, []), true);
  assert.equal(win.__alloBuilderEditedPack, null);
});

function identity(host) {
  const code = section(read(host), '// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY');
  return new Function('window', code + '\nreturn window.AlloArtifactIdentity;')({});
}
function harness(host, options = {}) {
  const readers = [], state = { responses: options.initialResponses || {}, restores: [], invalidations: 0, history: [] };
  class ControlledReader {
    constructor() { readers.push(this); }
    readAsText(file) { this.file = file; }
    async deliver(text) { await this.onload({ target: { result: text === undefined ? await this.file.text() : text } }); }
    abort() { if (this.onabort) this.onabort(); }
  }
  const window = { AlloModules: {}, AlloArtifactIdentity: identity(host), dispatchEvent() {},
    localStorage: options.local, sessionStorage: options.session, __alloSharedDevice: options.shared };
  // Run the shipped importer, including its real per-file ownership/lifecycle manager.
  // Plus its top-of-file helpers (_miscStudentStorage is called unguarded since fec534c0da): the real lines.
  const importerText = read(options.compiled === false ? 'misc_handlers_source.jsx' : 'misc_handlers_module.js');
  const importer = new Function('window', 'FileReader', 'AbortController', 'localStorage', 'CustomEvent',
    section(importerText, 'const _miscIsBlockedKey = ', 'const _MISC_MIB = ')
    + section(importerText, 'function _createProjectLoadOperationManager', 'function handleRestoreView')
    + '\nreturn { handleLoadProject, cancelProjectLoad };')(
      window, ControlledReader, AbortController, options.local || { setItem() {} }, class CustomEvent {});
  window.AlloModules.MiscHandlers = importer;
  const hostText = read(host);
  assert.ok(hostText.includes('const handleLoadProject = (...__a) => _alloHostHandlers().handleLoadProject(...__a);'), host + ' must delegate handleLoadProject');
  const handlerFile = options.compiled === false ? 'host_handlers_source.jsx' : 'host_handlers_module.js';
  const handlerText = read(handlerFile);
  const source = section(
    handlerText,
    options.compiled === false ? 'const handleLoadProject = (e, loadOptions) => {' : 'const handleLoadProject=(e,loadOptions)=>{',
    options.compiled === false ? 'const handleStartAdventure =' : 'const handleStartAdventure='
  );
  const resetSource = section(hostText, '  const resetAllMathRuntimeState = React.useCallback(', '  const mathSelfGradeContextKey =');
  const scope = Object.fromEntries([...new Set((source + resetSource).match(/\bset[A-Z]\w*/g))].map(name => [name, () => {}]));
  Object.assign(scope, {
    window, React: { useCallback: callback => callback },
    mathSelfGradeSubmissionRef: { current: 'prior-math-work' }, mathSelfGradeContextRef: { current: 'prior-math-context' },
    _restoreBuilderDraftFromProject: options.restore || (async () => true),
    GUIDED_STEP_IDS: [], normalizeGuidedPlanBrief: value => value,
    projectFileInputRef: { current: { value: '' } },
    t: key => key, addToast() {}, warnLog() {}, hydrateHistory: value => value,
    ...identity(host), isCanvas: false,
    canvasRecoveryMutationInProgressRef: { current: false },
    canvasRecoveryImportPreviousIdRef: { current: null },
    canvasRecoveryCurrentIdRef: { current: 'previous-workspace' },
    canvasRecoverySaveTokenRef: { current: 0 }, canvasRecoveryPendingSaveCountRef: { current: 0 },
    canvasRecoveryStoreRef: { current: { snapshots: [] } },
    ALLO_WORKSPACE_RECOVERY: { newId: () => 'import-' + state.invalidations },
    _alloLearningWebWorkspaceKey: 'workspace', safeSetItem() {},
    invalidateLocalDataHydration() { state.invalidations++; },
    studentWorkLatestRef: { current: state.responses },
    importedStudentProjectRef: { current: false },
    setStudentNickname(value) { state.nickname = value; },
    stickersMapRef: { current: {} }, prevResourceIdRef: { current: null },
    setStickers(value) { state.stickers = value; },
    setStudentProgressLog(value) { state.progressLog = value; },
    setProbeHistory(value) { state.probeHistory = typeof value === 'function' ? value(state.probeHistory) : value; },
    setSurveyResponses(value) { state.surveys = value; },
    setInterventionLogs(value) { state.interventions = value; },
    setExternalCBMScores(value) { state.cbm = value; },
    setFidelityLog(value) { state.fidelity = value; },
    setSessionCounter(value) { state.sessions = value; },
    setHistory(value) { state.history = value; },
    setGeneratedContent(value) { state.content = value; },
    setStudentResponses(value) { assert.equal(typeof value, 'object'); state.responses = value; state.restores.push(value); },
    _alloAwaitModules: async () => {},
  });
  // Execute the real reset callback: it clears the shared response map too.
  scope.resetAllMathRuntimeState = new Function(...Object.keys(scope), resetSource + '\nreturn resetAllMathRuntimeState;')(...Object.values(scope));
  const load = new Function('window', '__d', source + '\nreturn handleLoadProject;')(window, scope);
  return {
    state, scope, readers, importer,
    load(project, options) {
      const file = new File([JSON.stringify(project)], 'saved-student-project.json', { type: 'application/json' });
      return load({ target: { files: [file], value: 'selected' } }, options);
    },
  };
}
const project = responses => ({
  mode: 'student', studentNickname: 'Local Test Learner',
  history: [
    { id: 'notes', type: 'note-taking', title: 'Decision record', data: { templateType: 'cornell-notes' } },
    { id: 'exit', type: 'quiz', title: 'Exit check', data: { questions: [{ type: 'short-answer', question: 'Why?' }] } },
  ],
  ...(responses === undefined ? {} : { responses }),
});
const savedResponses = {
  notes: { studio: { schemaVersion: 1, notes: [{ id: 'row1', content: 'Evidence B keeps the shelf route clear.' }], summary: 'Our group revised the layout.' } },
  exit: { 0: 'I changed my proposal after hearing the route concern.' },
};
const nextTurn = () => new Promise(resolve => setImmediate(resolve));

for (const host of hosts) {
  for (const destination of ['class lesson', 'teacher backup', 'independent', 'history array']) {
    test(host + ': leaving a student file for a ' + destination + ' drops the prior learner’s private activity', async () => {
      const h = harness(host, { compiled: destination !== 'independent' });
      const source = read(host);
      const begin = section(source, '  const startLearnerWorkspace = ', '  const clearCanvasWorkspaceState = ');
      const keys = section(source, 'const getWordSoundsMasteryScopeKey = ', '// Live AAC bridge extracted');
      const state = {};
      const context = {
        importedStudentProjectRef: h.scope.importedStudentProjectRef, resettingLearnerActivityRef: { current: false },
        pendingWordSoundsSessionConfigRef: { current: null }, user: { uid: 'local-device' }, ADVENTURE_INITIAL: {},
        wsDispatch: action => { if (action.field) state[action.field] = action.value; },
      };
      for (const name of new Set(begin.match(/\bset[A-Z]\w*/g))) {
        const original = h.scope[name];
        context[name] = h.scope[name] = value => {
          state[name] = typeof value === 'function' ? value(state[name]) : value;
          original?.(value);
        };
      }
      h.scope.startLearnerWorkspace = new Function(...Object.keys(context),
        keys + begin + '\nreturn startLearnerWorkspace;')(...Object.values(context));
      const load = async (data, options) => {
        const owner = h.load(data, options);
        await h.readers.at(-1).deliver();
        assert.equal((await owner.completion).success, true);
      };
      const marker = 'Private note for Finch';
      const privateRows = [{ text: marker }];
      const active = {
        ...project(savedResponses), studentNickname: 'Finch', globalPoints: 77,
        progressLog: privateRows, gameCompletions: { game: privateRows },
        socraticChatHistory: { messages: privateRows }, labelChallengeResults: privateRows,
        pointHistory: privateRows, completedActivities: [['notes', marker]],
        probeHistory: { Finch: privateRows }, interventionLogs: { Finch: privateRows },
        externalCBMScores: { Finch: privateRows }, surveyResponses: [{ respondent: 'Finch', text: marker }],
        fidelityLog: [{ student: 'Finch', text: marker }],
        wordSoundsState: { history: [{ learnerId: 'Finch', correct: false, language: 'es', text: marker }],
          phonemeMastery: { sh: { total: 1, note: marker } } },
      };
      await load(active, { preserveMode: destination === 'teacher backup' });
      assert.equal(state.setGlobalPoints, 77);
      assert.deepEqual(state.setSocraticMessages, privateRows);
      assert.equal(state.setFileMasteryStore.scopes[state.wordSoundsMasteryScopeKey].sh.note, marker);
      assert.equal(state.wordSoundsLanguage, 'es');
      // A switch without another answer leaves the history in Spanish. The
      // saved English selection and the earlier Spanish work both survive.
      await load({ ...active, wordSoundsState: {
        ...active.wordSoundsState, masteryLanguage: 'en', phonemeMastery: {},
        otherLanguageMastery: { es: active.wordSoundsState.phonemeMastery, en: { stale: true },
          'invalid key': { stale: true }, fr: [], de: null }
      } }, { preserveMode: destination === 'teacher backup' });
      assert.equal(state.wordSoundsLanguage, 'en');
      const key = new Function(keys + '\nreturn getWordSoundsMasteryScopeKey;')();
      assert.deepEqual(state.setFileMasteryStore.scopes, {
        [key('local-device', 'en')]: {}, [key('local-device', 'es')]: active.wordSoundsState.phonemeMastery
      });
      assert.deepEqual(h.state.probeHistory.Finch, privateRows);
      const studentView = destination === 'class lesson' || destination === 'history array';
      h.scope.isTeacherMode = !studentView;
      h.scope.isStudentLinkMode = studentView;
      const incoming = destination === 'teacher backup' ? {
        probeHistory: { Wren: [{ wcpm: 12 }] }, progressLog: [{ xp: 2 }],
        wordSoundsState: { history: [{ correct: true, word: 'nest' }] },
      } : {};
      await load(destination === 'history array' ? project().history : {
        mode: destination === 'independent' ? 'independent' : 'teacher', history: project().history,
        studentNickname: 'Wren', ...incoming,
      });
      assert.equal(h.scope.importedStudentProjectRef.current, studentView);
      assert.equal(h.state.nickname, destination === 'history array' ? '' : 'Wren');
      assert.deepEqual(h.state.progressLog, incoming.progressLog || []);
      assert.deepEqual(h.state.probeHistory, incoming.probeHistory || {});
      assert.deepEqual(state.setWordSoundsHistory, incoming.wordSoundsState?.history || []);
      assert.equal(state.setGlobalPoints, 0);
      assert.equal(state.setCompletedActivities.size, 0);
      assert.equal(JSON.stringify(state).includes(marker), false);
      assert.equal(state.setPhonemeMasteryStore, undefined, 'opening a learner file must not replace device sound records');
    });
  }

  test(host + ': portable sound mastery omits other learners, device identifiers and empty languages', () => {
    const keys = section(read(host), 'const getWordSoundsMasteryScopeKey = ', '// Live AAC bridge extracted');
    const [key, portable] = new Function(keys + '\nreturn [getWordSoundsMasteryScopeKey, getWordSoundsFileLanguages];')();
    const current = key('Finch', 'es');
    const en = { sh: { correct: 2, total: 3 } };
    const store = { version: 2, scopes: {
      [current]: { rr: { total: 1 } }, [key('Finch', 'en')]: en, [key('Finch', 'fr')]: {},
      [key('Wren', 'en')]: { private: true }, [key('Wren', 'de')]: { private: true }
    } };
    assert.deepEqual(portable(store, current, 'Finch'), { masteryLanguage: 'es', otherLanguageMastery: { en } });
    assert.deepEqual(portable(null, current, 'Finch'), {});
    assert.deepEqual(portable(store, current, 'Wren'), { phonemeMastery: {} });
  });

  test(host + ': a full teacher backup can replace a prior source with an empty one without erasing device preferences', async () => {
    const h = harness(host);
    const source = { InputText: 'Previous source', SourceTopic: 'Previous lesson', SourceReplacement: { status: 'change-pending' } };
    const writes = [];
    for (const field of ['SourceTopic', 'InputText', 'SourceRecord', 'SourceReplacement', 'SourceCheckText', 'SourceViewOpen', 'PersistedLessonDNAState']) {
      h.scope['set' + field] = value => { source[field] = value; };
    }
    let revision = 0;
    h.scope.sourceStampSeenRef = { current: new Set(['previous']) };
    h.scope.setSourceProjectRevision = update => { revision = update(revision); };
    h.scope.setPersistedLessonDNA = value => writes.push(value);
    const load = async data => {
      const operation = h.load({ mode: 'teacher', history: project().history, ...data });
      await h.readers.at(-1).deliver();
      assert.equal((await operation.completion).success, true);
    };
    await load({ sourceTopic: '' });
    assert.equal(source.InputText, '');
    assert.equal(source.SourceTopic, '');
    assert.equal(source.SourceReplacement, null);
    assert.equal(source.SourceRecord, null);
    assert.equal(source.PersistedLessonDNAState, null);
    assert.equal(h.scope.sourceStampSeenRef.current, null);
    assert.equal(revision, 1);
    await load({ inputText: 'New reading', sourceTopic: 'Birds' });
    assert.equal(source.InputText, 'New reading');
    assert.equal(source.SourceTopic, 'Birds');
    assert.equal(revision, 2);
    await load({ allopack: { title: 'Lesson pack' } });
    assert.equal(source.InputText, 'New reading');
    assert.equal(source.SourceTopic, 'Lesson pack');
    assert.deepEqual(writes, []);
  });

  test(host + ': opening student work replaces lesson context without writing device settings', async () => {
    const h = harness(host);
    h.scope.textUndoRef = { current: {} };
    const source = {}, writes = [];
    for (const field of ['SourceTopic', 'InputText', 'SourceRecord', 'SourceReplacement', 'SourceCheckText', 'SourceViewOpen', 'PersistedLessonDNAState']) {
      assert.ok(read(host).includes('get set' + field + '()'), 'Missing host setter ' + field);
      h.scope['set' + field] = value => { source[field] = value; };
    }
    h.scope.setPersistedLessonDNA = value => writes.push(value);
    const lesson = { ...project(), sourceTopic: 'Prior lesson', inputText: 'Previous passage', persistedLessonDNA: { topic: 'Garden' } };
    const teacher = h.load({ ...lesson, mode: 'teacher' });
    await h.readers[0].deliver();
    assert.equal((await teacher.completion).success, true);
    assert.deepEqual(writes, [lesson.persistedLessonDNA]);
    assert.equal(source.SourceTopic, lesson.sourceTopic);
    assert.equal(source.InputText, lesson.inputText);

    const first = h.load({ ...lesson, persistedLessonDNA: { topic: 'Fractions' } });
    await h.readers[1].deliver();
    assert.equal((await first.completion).success, true);
    assert.deepEqual(source.PersistedLessonDNAState, { topic: 'Fractions' });
    const next = h.load({ ...project(), studentNickname: 'Second learner' });
    await h.readers[2].deliver();
    assert.equal((await next.completion).success, true);
    assert.deepEqual(source, { SourceTopic: '', InputText: '', SourceRecord: null, SourceReplacement: null,
      SourceCheckText: null, SourceViewOpen: false, PersistedLessonDNAState: null });
    assert.equal(source.SourceTopic || h.state.content.title, 'Exit check');
    assert.deepEqual(writes, [lesson.persistedLessonDNA]);
    assert.equal(h.scope.textUndoRef.current.resetForProject, true);

    const prior = h.load(lesson);
    await h.readers[3].deliver();
    assert.equal((await prior.completion).success, true);
    assert.equal(source.InputText, 'Previous passage');
    h.scope.textUndoRef.current.resetForProject = false;
    const newClass = h.load({ mode: 'teacher', history: lesson.history });
    await h.readers[4].deliver();
    assert.equal((await newClass.completion).success, true);
    assert.deepEqual(source, { SourceTopic: '', InputText: '', SourceRecord: null, SourceReplacement: null,
      SourceCheckText: null, SourceViewOpen: false, PersistedLessonDNAState: null });
    assert.equal(h.scope.textUndoRef.current.resetForProject, true);
    assert.deepEqual(writes, [lesson.persistedLessonDNA]);
  });

  test(host + ': old shared-device files restore just the learner and never replace other local assessments', async () => {
    const h = harness(host);
    const active = 'Local Test Learner';
    const entries = { [active]: [{ wcpm: 24 }], 'Other learner': [{ wcpm: 40 }] };
    const owner = h.load({
      ...project(savedResponses), probeHistory: entries, externalCBMScores: entries, interventionLogs: entries,
      progressLog: [{ xp: 10 }], sessionCounter: 44,
      surveyResponses: [{ respondent: active }, { respondent: 'Other learner' }, { type: 'teacher', respondent: active }],
      fidelityLog: [{ student: active }, { student: 'Other learner' }],
    });
    await h.readers[0].deliver();
    assert.equal((await owner.completion).success, true);
    for (const rows of [h.state.probeHistory, h.state.interventions, h.state.cbm]) {
      assert.deepEqual(rows, { [active]: [{ wcpm: 24 }] });
    }
    assert.deepEqual(h.state.surveys, [{ respondent: active }]);
    assert.deepEqual(h.state.fidelity, [{ student: active }]);
    assert.equal(h.state.sessions, 0);
    assert.deepEqual(h.state.progressLog, [{ xp: 10 }]);
    const storage = new Map([['alloflow_probe_history', JSON.stringify({ 'Other learner': [{ wcpm: 80 }] })]]);
    const save = new Function('localStorage', 'setProbeHistory', 'isTeacherMode',
      section(read(host), '  const saveProbeResult = ', '  // A study-bundle import') + '\nreturn saveProbeResult;')(
        { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) }, h.scope.setProbeHistory, false);
    save(active, { wcpm: 30 });
    assert.deepEqual(h.state.probeHistory, { [active]: [{ wcpm: 24 }, { wcpm: 30 }] });
    assert.deepEqual(JSON.parse(storage.get('alloflow_probe_history')), { ...h.state.probeHistory, 'Other learner': [{ wcpm: 80 }] });
    const blank = h.load({ ...project(), studentNickname: 'Next learner' });
    await h.readers[1].deliver();
    assert.equal((await blank.completion).success, true);
    assert.equal(h.scope.importedStudentProjectRef.current, true);
    assert.deepEqual(h.state.probeHistory, {});
    assert.deepEqual(h.state.interventions, {});
    assert.deepEqual(h.state.cbm, {});
    assert.deepEqual(h.state.progressLog, []);
    assert.deepEqual(h.state.surveys, []);
    assert.deepEqual(h.state.fidelity, []);
  });

  test(host + ': an older student file without optional fields starts without the previous learner’s activity', async () => {
    const h = harness(host), captured = {};
    const fields = ['GameCompletions', 'LabelChallengeResults', 'SocraticMessages', 'ConceptMasteryLocal', 'FluencyAssessments',
      'FlashcardEngagement', 'TimeOnTask', 'GlobalPoints', 'PointHistory', 'CompletedActivities', 'WordSoundsHistory',
      'WordSoundsScore', 'WordSoundsBadges', 'WordSoundsFamilies', 'WordSoundsAudioLibrary', 'WordSoundsConfusionPatterns',
      'WordSoundsDailyProgress', 'PhonemeMastery'];
    for (const key of fields) h.scope['set' + key] = value => { captured[key] = value; };
    const marker = 'Saved work of prior student';
    const rows = [{ text: marker }], obj = { saved: marker };
    h.scope.setImportedConceptMastery = () => {};
    const owner = h.load({ ...project(savedResponses), globalPoints: 89, gameCompletions: { match: rows },
      socraticChatHistory: { messages: rows }, labelChallengeResults: rows, fluencyAssessments: rows,
      flashcardEngagement: obj, timeOnTask: obj, pointHistory: rows, completedActivities: [['item', marker]],
      conceptMastery: { attempts: obj },
      wordSoundsState: { history: rows, sessionScore: { correct: 2, total: 3, streak: 2 }, badges: [marker],
        families: obj, audioLibrary: obj, confusionPatterns: obj, dailyProgress: obj, phonemeMastery: obj },
    });
    await h.readers[0].deliver();
    assert.equal((await owner.completion).success, true);
    assert.equal(captured.GlobalPoints, 89);
    assert.equal(captured.SocraticMessages[0].text, marker);
    assert.equal(captured.CompletedActivities.get('item'), marker);
    for (const key of fields) assert.ok(Object.hasOwn(captured, key), 'fixture did not restore ' + key);
    const blank = h.load({ ...project(), studentNickname: 'New learner' });
    await h.readers[1].deliver();
    assert.equal((await blank.completion).success, true);
    assert.deepEqual(fields.filter(key => JSON.stringify(captured[key]).includes(marker)), []);
    assert.equal(captured.GlobalPoints, 0);
    assert.equal(captured.CompletedActivities.size, 0);
    assert.deepEqual(captured.WordSoundsScore, {correct: 0, total: 0, streak: 0});
  });

  test(host + ': saving after reopening an old student file keeps later measurements on the same device', () => {
    const student = 'Heron', earlier = {timestamp: 1, wcpm: 8}, later = {timestamp: 2, wcpm: 14};
    const incoming = {timestamp: 3, wcpm: 18};
    let state = { [student]: [earlier] };
    let saved = JSON.stringify({ [student]: [earlier, later], Other: [{wcpm: 99}] });
    const save = new Function('localStorage', 'setProbeHistory', 'isTeacherMode',
      section(read(host), '  const saveProbeResult = ', '  // A study-bundle import') + '\nreturn saveProbeResult;')(
        { getItem: () => saved, setItem: (_key, value) => { saved = value; } }, update => { state = update(state); }, false);
    save(student, incoming);
    assert.deepEqual(JSON.parse(saved), { [student]: [earlier, later, incoming], Other: [{wcpm: 99}] });
    assert.deepEqual(state, { [student]: [earlier, incoming] });
  });

  test(host + ': portable student project restores notes and quiz in a fresh profile only after success', async () => {
    const waiting = deferred();
    const h = harness(host, { restore: () => waiting.promise });
    const owner = h.load(project(savedResponses));
    const delivering = h.readers[0].deliver();
    await nextTurn();
    assert.deepEqual(h.state.responses, {});
    assert.equal(h.state.restores.length, 0);
    waiting.resolve(true);
    await delivering;
    assert.equal((await owner.completion).success, true);
    assert.deepEqual(h.state.responses, savedResponses);
    assert.strictEqual(h.scope.studentWorkLatestRef.current, h.state.responses);
    assert.equal(h.state.restores.length, 2); // math reset, then imported responses
    assert.deepEqual(h.state.restores[0], {});
    assert.deepEqual(h.state.history.map(item => item.id), ['notes', 'exit']);
  });
  test(host + ': replacement discards prior learner answers and a response-free lesson clears them', async () => {
    const h = harness(host, { initialResponses: { prior: { 0: 'Do not carry this learner forward' } } });
    let owner = h.load(project(savedResponses));
    await h.readers[0].deliver();
    assert.equal((await owner.completion).success, true);
    assert.deepEqual(h.state.responses, savedResponses);
    owner = h.load(project());
    await h.readers[1].deliver();
    assert.equal((await owner.completion).success, true);
    assert.deepEqual(h.state.responses, {});
    assert.deepEqual(h.scope.studentWorkLatestRef.current, {});
  });
  for (const compiled of [false, true]) {
    test(host + (compiled ? ' compiled' : ' source') + ': a student import replaces session activity without changing permanent device records', async () => {
      const storage = (initial) => {
        const entries = new Map(Object.entries(initial));
        return {
          get length() { return entries.size; }, key: i => Array.from(entries.keys())[i] ?? null,
          getItem: key => entries.get(key) ?? null, setItem: (key, v) => entries.set(key, String(v)),
          removeItem: key => entries.delete(key), all: () => Object.fromEntries(entries),
        };
      };
      const device = {
        'alloflow_sel_streak': 'device streak', 'alloflow_sel_tool_usage': 'device usage',
        'alloflow_student_progress_summary': 'device summary', 'alloflow_student_artifacts': 'device artifacts',
        'alloSelOlder': 'device tool', 'birdLab.lifeList.v1': 'forest', 'birdLab.badges.v1': 'device badge',
        'statsLab.state.v1': 'device practice', 'allo_student_file_ids': '{}', 'unrelated': 'keep',
      };
      for (const shared of [false, true]) {
        const local = storage(device);
        const session = storage({ ...device, 'sel_older': 'previous session tool' });
        const h = harness(host, { compiled, local, session, shared });
        const owner = h.load({
          ...project(), studentFileId: 'student-file-0001', studentProgressSummary: { overview: {globalPoints: 2} },
          studentArtifacts: [{ title: 'My work' }], birdLab: { lifeList: ['Robin'] },
          selEngagement: { streak: { count: 3 } }, selToolData: { next: { _lsKey: 'alloSelNext', _lsValue: 'New value' } },
        });
        await h.readers[0].deliver();
        assert.equal((await owner.completion).success, true);
        assert.deepEqual(local.all(), device, 'permanent storage changed on loading a student project');
        assert.equal(session.getItem('birdLab.lifeList.v1'), '["Robin"]');
        assert.equal(session.getItem('alloflow_sel_streak'), '{"count":3}');
        assert.equal(session.getItem('alloSelNext'), '"New value"');
        assert.equal(session.getItem('alloflow_student_artifacts'), '[{"title":"My work"}]');
        assert.equal(session.getItem('alloflow_student_progress_summary'), '{"overview":{"globalPoints":2}}');
        assert.ok(session.getItem('allo_student_file_ids').includes('student-file-0001'));
        for (const key of ['statsLab.state.v1', 'birdLab.badges.v1', 'alloSelOlder', 'sel_older', 'alloflow_sel_tool_usage']) {
          assert.equal(session.getItem(key), null, key + ' should not survive a project change');
        }
        const second = h.load({ ...project(), studentNickname: 'Next learner' });
        await h.readers[1].deliver();
        assert.equal((await second.completion).success, true);
        assert.deepEqual(local.all(), device);
        for (const key of ['alloflow_sel_streak', 'alloSelNext', 'birdLab.lifeList.v1', 'alloflow_student_progress_summary']) {
          assert.equal(session.getItem(key), null, key + ' should not follow the next learner');
        }
        assert.equal(session.getItem('unrelated'), 'keep');
      }
    });

    test(host + (compiled ? ' compiled' : ' source') + ': annotation overlays follow the selected copy on load and preview', async () => {
      const h = harness(host, { compiled });
      const api = identity(host);
      const history = api.normalizeArtifactInstanceIds(['first', 'last'].map(title =>
        ({ id: 'notes', type: 'simplified', title, data: 'Plants' })));
      const key = api.getArtifactResponseId(history[1]);
      const first = [{ text: 'Note A', author: 'student' }], second = [{ text: 'Note B', author: 'student' }];
      const file = { ...project(), history, stickers: first, stickersByResource: { notes: first, [key]: second } };
      const owner = h.load(file);
      await h.readers[0].deliver();
      assert.equal((await owner.completion).success, true);
      assert.equal(h.state.content.title, 'last');
      assert.equal(h.scope.prevResourceIdRef.current, key);
      assert.deepEqual(h.state.stickers, second);
      const preview = new Function('generatedContent', 'activeResponseId', 'stickersMapRef', 'stickers',
        section(read(host), 'const activeResourceId = ', 'const cfgWithSubmissionKey = ') + 'return annotationsByResource;');
      assert.deepEqual(preview(h.state.content, key, h.scope.stickersMapRef, []), { notes: first, [key]: [] });
      const noSecond = h.load({ ...file, stickersByResource: { notes: first } });
      await h.readers[1].deliver();
      assert.equal((await noSecond.completion).success, true);
      assert.deepEqual(h.state.stickers, []);
    });

    test(host + (compiled ? ' compiled' : ' source') + ': cancelled restoration preserves coherent history, content, responses and workspace identity', async () => {
      for (const cancellation of ['malformed replacement', 'explicit cancellation']) {
        const waiting = deferred();
        const previousResponses = { existing: { 0: 'Synthetic prior answer' } };
        const h = harness(host, { initialResponses: previousResponses, restore: () => waiting.promise, compiled });
        const previousContent = { id: 'existing', type: 'quiz', data: { title: 'Original workspace' } };
        const previousHistory = [previousContent];
        let selectedUnit = 'unit1';
        h.scope.setActiveUnitId = next => { selectedUnit = next; };
        h.state.history = previousHistory;
        h.state.content = previousContent;
        const priorProbes = { Otter: [{ wcpm: 37 }] };
        const priorLog = [{ xp: 92 }];
        const priorMarks = [{ text: 'Review' }];
        h.state.nickname = 'Otter';
        h.state.probeHistory = priorProbes;
        h.state.progressLog = priorLog;
        h.state.stickers = priorMarks;
        const workspaceId = h.scope.canvasRecoveryCurrentIdRef.current;
        const a = h.load({ ...project(savedResponses), progressLog: [{ xp: 77 }], stickers: [{ text: 'Later' }] });
        const deliveringA = h.readers[0].deliver();
        await nextTurn();
        assert.equal(h.state.invalidations, 1, 'A reached awaited restoration');
        if (cancellation === 'malformed replacement') {
          const b = h.load({});
          await h.readers[1].deliver('{malformed');
          assert.equal((await b.completion).success, false);
        } else h.importer.cancelProjectLoad({ notifyLifecycle: true });
        assert.equal((await a.completion).cancelled, true);
        const assertCoherent = () => {
          assert.equal(selectedUnit, 'unit1', cancellation + ': unit filter');
          assert.strictEqual(h.state.history, previousHistory, cancellation + ': history');
          assert.strictEqual(h.state.content, previousContent, cancellation + ': content');
          assert.strictEqual(h.state.responses, previousResponses, cancellation + ': responses');
          assert.equal(h.state.nickname, 'Otter', cancellation + ': current learner');
          assert.strictEqual(h.state.probeHistory, priorProbes, cancellation + ': reading history');
          assert.strictEqual(h.state.progressLog, priorLog, cancellation + ': progress log');
          assert.strictEqual(h.state.stickers, priorMarks, cancellation + ': active stickers');
          assert.equal(h.scope.importedStudentProjectRef.current, false, cancellation + ': storage context');
          assert.strictEqual(h.scope.studentWorkLatestRef.current, previousResponses);
          assert.equal(h.scope.canvasRecoveryCurrentIdRef.current, workspaceId, cancellation + ': workspace identity');
          assert.equal(h.scope.canvasRecoveryMutationInProgressRef.current, false);
        };
        assertCoherent();
        waiting.resolve(true);
        await deliveringA;
        assertCoherent();
        assert.equal(h.state.restores.length, 0, 'cancelled A never publishes responses');
      }
    });
  }
  test(host + ': invalid maps and prototype keys fail before invalidating the current workspace', async () => {
    const invalid = [null, [], 'text', { notes: 'not a response record' },
      JSON.parse('{"__proto__":{"polluted":true}}'),
      JSON.parse('{"notes":{"studio":{"constructor":{"polluted":true}}}}'),
      JSON.parse('{"notes":{"studio":{"rows":[{"prototype":true}]}}}')];
    for (const responses of invalid) {
      const previous = { prior: { 0: 'Keep existing work' } };
      const h = harness(host, { initialResponses: previous });
      const owner = h.load(project(responses));
      await h.readers[0].deliver();
      assert.equal((await owner.completion).success, false);
      assert.strictEqual(h.state.responses, previous);
      assert.equal(h.state.invalidations, 0);
      assert.equal(h.state.restores.length, 0);
    }
    assert.equal({}.polluted, undefined);
  });
  test(host + ': cancelled and superseded imports never restore an older response map', async () => {
    for (const supersede of [false, true]) {
      const waiting = deferred(); let restores = 0;
      const previous = { prior: { 0: 'Existing work' } };
      const h = harness(host, { initialResponses: previous, restore: () => ++restores === 1 ? waiting.promise : Promise.resolve(true) });
      const oldOwner = h.load(project(savedResponses));
      const delivering = h.readers[0].deliver();
      await nextTurn();
      const latest = { exit: { 0: 'Newer file wins' } };
      if (supersede) {
        const nextOwner = h.load(project(latest));
        await h.readers[1].deliver();
        assert.equal((await nextOwner.completion).success, true);
      } else h.importer.cancelProjectLoad({ notifyLifecycle: true });
      assert.equal((await oldOwner.completion).cancelled, true);
      waiting.resolve(true);
      await delivering;
      assert.deepEqual(h.state.responses, supersede ? latest : previous);
      assert.equal(h.state.restores.length, supersede ? 2 : 0);
    }
  });
  test(host + ': read, malformed JSON, and asynchronous restore failures preserve current responses', async () => {
    for (const failure of ['read', 'parse', 'restore']) {
      const previous = { prior: { 0: 'Retained after failure' } };
      const h = harness(host, { initialResponses: previous, restore: failure === 'restore' ? async () => { throw new Error('restore failed'); } : undefined });
      h.scope.setActiveUnitId = value => { h.state.filter = value; };
      const owner = h.load(project(savedResponses));
      if (failure === 'read') h.readers[0].onerror();
      else await h.readers[0].deliver(failure === 'parse' ? '{invalid' : undefined);
      assert.equal((await owner.completion).success, false);
      assert.strictEqual(h.state.responses, previous);
      assert.equal(h.state.filter, undefined, 'An unsuccessful file load must not reset the unit filter');
      assert.equal(h.state.restores.length, 0);
    }
  });
}

for (const host of hosts) {
  test(host + ': opening a different project releases a stale unit filter and shows both assignments numbered zero', async () => {
    const source = read(host);
    const visible = new Function('isTeacherMode', 'history', 'activeUnitId', 'window', 'TEACHER_ONLY_TYPES',
      section(source, 'const _alloWithoutTeacherReviewCopies =', 'const _alloIsStudentSafeResource =')
      + section(source, '  const getFilteredHistory =', '  const sanitizeString =') + ';return getFilteredHistory();');
    for (const compiled of [true, false]) {
      for (const mode of ['teacher', 'student']) {
        const h = harness(host, { compiled });
        let unit = 'old-unit';
        h.scope.setActiveUnitId = value => { unit = value; };
        const history = [0, '0', 12].map((id, i) => ({ id, title: 'Quiz ' + i, unitId: 'new-unit', type: 'quiz', data: { questions: [] } }));
        const owner = h.load({ ...project({ 0: { 0: 'original' } }), mode, history });
        await h.readers[0].deliver();
        assert.equal((await owner.completion).success, true);
        assert.equal(unit, 'all');
        const rows = visible(mode === 'teacher', h.state.history, unit, h.scope.window, []);
        assert.deepEqual(rows.map(row => row.title), ['Quiz 0', 'Quiz 1', 'Quiz 2']);
        assert.equal(rows[2].id, 12, 'Keep other numeric IDs unchanged');
        assert.deepEqual(rows.map(row => h.state.responses[h.scope.getArtifactResponseId(row)]?.[0]), ['original', undefined, undefined]);
      }
    }
  });

  test(host + ': duplicate assignments persist separate work through the actual importer, including a reordered project', async () => {
    const h = harness(host);
    const row = { id: 'shared', type: 'quiz', title: 'Quiz', _artifactInstanceId: 'artifact-same-source', data: { questions: [] } };
    const file = { ...project({ shared: { 0: 'original' } }), history: [row, { ...row, title: 'Other' }] };
    const first = h.load(file);
    await h.readers[0].deliver();
    assert.equal((await first.completion).success, true);
    const keys = h.state.history.map(h.scope.getArtifactResponseId);
    assert.equal(keys[0], 'shared');
    assert.notEqual(keys[1], keys[0]);
    assert.equal(h.state.responses[keys[1]], undefined);
    assert.equal(h.scope.getArtifactResponseId(h.state.content), keys[1]);
    const second = h.load({ ...file, history: [...h.state.history].reverse(), responses: { ...h.state.responses, [keys[1]]: { 0: 'copy' } } });
    await h.readers[1].deliver();
    assert.equal((await second.completion).success, true);
    assert.deepEqual(h.state.history.map(item => h.state.responses[h.scope.getArtifactResponseId(item)][0]), ['copy', 'original']);
  });

  test(host + ': retired answers and annotations cannot attach to a later import that reuses the old id', async () => {
    const h = harness(host);
    const [removed, copy] = h.scope.normalizeArtifactInstanceIds(['Gone', 'Still here'].map(title =>
      ({ id: 'quiz', type: 'quiz', title, data: { questions: [] } })));
    const id = h.scope.getArtifactResponseId(copy);
    const note = { author: 'student', content: 'Kept' };
    const work = { [removed.id]: { 0: 'Retired' }, [id]: { 0: 'Still here' } };
    const file = { ...project(work), history: [copy], stickersByResource: {
      [removed.id]: [{ author: 'student', content: 'Former copy' }], [id]: [note] } };
    const owner = h.load(file);
    await h.readers[0].deliver();
    assert.equal((await owner.completion).success, true);
    const rows = h.scope.normalizeArtifactInstanceIds([...h.state.history,
      { id: 'quiz', type: 'quiz', title: 'New import' }], h.state.history);
    const newKey = h.scope.getArtifactResponseId(rows[1]);
    assert.equal(h.state.responses[newKey], undefined);
    assert.equal(h.scope.stickersMapRef.current[newKey], undefined);
    assert.deepEqual(h.state.responses[id], { 0: 'Still here' });
    assert.deepEqual(h.scope.stickersMapRef.current[id], [note]);
    assert.equal(file.responses.quiz[0], 'Retired');
  });

  test(host + ': math annotations follow the same owner as typed work, even with only a response snapshot', async () => {
    const h = harness(host);
    const [a, b] = h.scope.normalizeArtifactInstanceIds(['West', 'East'].map(title =>
      ({ type: 'math', id: 'repeat', title, data: { problems: [{ id: 'p', question: 'Question?' }] } })));
    const idA = 'repeat::artifact:' + a._artifactInstanceId, idB = 'repeat::artifact:' + b._artifactInstanceId;
    const west = [{ kind: 'note', author: 'student', content: 'West' }];
    const east = [{ kind: 'note', author: 'student', content: 'East' }];
    const load = async (responses, stickersByResource) => {
      const owner = h.load({ ...project(responses), history: [b, a], stickersByResource });
      await h.readers.at(-1).deliver();
      assert.equal((await owner.completion).success, true);
      assert.equal(h.scope.prevResourceIdRef.current, idA);
      assert.equal(h.scope.getArtifactResponseId(h.state.content), idA);
    };
    await load({ repeat: { p: 'one' }, [idB]: { p: 'two' } }, { repeat: west, [idB]: east });
    assert.deepEqual(h.scope.stickersMapRef.current, { [idA]: west, [idB]: east });
    assert.deepEqual(h.state.stickers, west);
    await load({ repeat: { p: 'one', annotations: west }, [idB]: { annotations: east } });
    assert.deepEqual(h.scope.stickersMapRef.current, { [idA]: west, [idB]: east });
    assert.deepEqual(h.state.stickers, west);
    await load({ [idA]: { annotations: west } }, { [idA]: [] });
    assert.deepEqual(h.state.stickers, []);
  });

  test(host + ': an untouched legacy worksheet keeps the right problem keys on import, deletion and re-import', async () => {
    const h = harness(host);
    const sheet = n => ({ type: 'math', id: 'practice', _artifactInstanceId: 'artifact-worksheet' + n, data: {
      problems: [{ id: 'p', question: 'First?' }, { question: 'Second?', answer: '7' }, { id: 'p', question: 'Third?' }],
    } });
    const first = sheet(1), second = sheet(2);
    const id = 'practice::artifact:' + first._artifactInstanceId;
    const copyId = 'practice::artifact:' + second._artifactInstanceId;
    const key = resource => {
      const seed = resource + '|Second?|7|';
      let hash = 2166136261;
      for (let i=0; i<seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
      return 'problem-' + (hash >>> 0).toString(36) + '-1';
    };
    const original = { p: 'first answer', [key('practice')]: 'anonymous', 'p-duplicate-2-1': 'third answer' };
    const expected = { p: 'first answer', [key(id)]: 'anonymous', 'p-duplicate-2-1': 'third answer' };
    const load = async (history, responses) => {
      const owner = h.load({ ...project(responses), history });
      await h.readers.at(-1).deliver();
      assert.equal((await owner.completion).success, true);
      assert.strictEqual(h.scope.studentWorkLatestRef.current, h.state.responses);
    };
    await load([first, second], { practice: original });
    assert.deepEqual(h.state.responses, { [id]: expected });
    const current = { p: 'corrected on this copy' };
    await load(h.state.history.slice().reverse(), { practice: original, [id]: current, [copyId]: { p: 'other' } });
    assert.deepEqual(h.state.responses, { [id]: current, [copyId]: { p: 'other' } });
    const remaining = h.state.history.filter(row => row._artifactInstanceId !== first._artifactInstanceId);
    await load([...remaining, sheet(3)], { [copyId]: h.state.responses[copyId] });
    assert.deepEqual(h.state.responses, { [copyId]: { p: 'other' } });
    await load([{ type: 'quiz', id: 'practice' }, sheet(4)], { practice: { 0: 'quiz only' } });
    assert.deepEqual(h.state.responses, { practice: { 0: 'quiz only' } });
  });

  test(host + ': quiz receives only the active learner response and a learner-only workspace scope', () => {
    const invocation = section(read(host), 'React.createElement(window.AlloModules.QuizView, {', 'onRecordQuizResponses:');
    const responseExpression = invocation.match(/learnerResponses:\s*([^\n]+),\n/);
    const scopeExpression = invocation.match(/learnerResponseScope:\s*([^\n]+),\n/);
    assert.ok(responseExpression, 'actual QuizView invocation must receive restored work');
    assert.ok(scopeExpression, 'quiz local storage must be scoped to the imported workspace');
    const api = identity(host);
    const render = new Function('isTeacherMode', 'isParentMode', 'studentResponses', 'generatedContent', 'canvasRecoveryCurrentIdRef', 'getArtifactResponseId',
      section(read(host), 'const activeResponseId = ', 'const activeStudentResponses = ')
      + 'return { learnerResponses: (' + responseExpression[1] + '), learnerResponseScope: (' + scopeExpression[1] + ') };');
    const propsFor = (...args) => render(...args, api.getArtifactResponseId);
    const responseMap = { exit: { assessmentDraft: { answers: ['Saved answer'] } }, unrelated: { 0: 'Another resource' } };
    const current = { id: 'exit' }, workspace = { current: 'student-project-2' };
    const learner = propsFor(false, false, responseMap, current, workspace);
    assert.strictEqual(learner.learnerResponses, responseMap.exit);
    assert.equal(learner.learnerResponseScope, 'student-project-2');
    const [, second] = api.normalizeArtifactInstanceIds([current, { id: 'exit' }]);
    const copy = propsFor(false, false, responseMap, second, workspace);
    assert.equal(copy.learnerResponses, null);
    assert.notEqual(copy.learnerResponseScope, learner.learnerResponseScope);
    for (const [teacher, parent] of [[true, false], [false, true], [true, true]]) {
      assert.deepEqual(propsFor(teacher, parent, responseMap, current, workspace), { learnerResponses: null, learnerResponseScope: '' });
    }
    assert.equal(propsFor(false, false, responseMap, { id: 'missing' }, workspace).learnerResponses, null);
    assert.equal(propsFor(false, false, responseMap, null, workspace).learnerResponses, null);
    assert.equal(propsFor(false, false, responseMap, current, { current: null }).learnerResponseScope, '');
  });
}

for (const host of hosts) {
  test(host + ': delayed quiz cleanup cannot overwrite a newer imported learner workspace', () => {
    const invocation = section(read(host), 'React.createElement(window.AlloModules.QuizView, {', '                    onClose:');
    const marker = 'onRecordQuizResponses:';
    const expression = invocation.slice(invocation.indexOf(marker) + marker.length).trim().replace(/,$/, '');
    const createCallback = new Function('canvasRecoveryCurrentIdRef', 'setStudentResponses', 'activeResponseId', 'return (' + expression + ');');
    const workspace = { current: 'learner-A' }, queued = [];
    const callbackA = createCallback(workspace, update => queued.push(update));
    callbackA('exit', 'assessmentDraft', { attemptId: 'attempt-A' });
    assert.equal(queued.length, 1);
    workspace.current = 'learner-B';
    const currentWork = { exit: { assessmentDraft: { attemptId: 'attempt-B' } }, notes: { studio: { summary: 'Learner B notes' } } };
    // Ownership can change between scheduling and applying a React updater.
    assert.strictEqual(queued.shift()(currentWork), currentWork);
    callbackA('exit', 'assessmentSubmitted', { attemptId: 'late-A' });
    assert.equal(queued.length, 0, 'retired cleanup must not schedule an update');
    const callbackB = createCallback(workspace, update => queued.push(update));
    callbackB('exit', 'assessmentSubmitted', { attemptId: 'submitted-B' });
    const updated = queued.shift()(currentWork);
    assert.deepEqual(updated.exit.assessmentSubmitted, { attemptId: 'submitted-B' });
    assert.strictEqual(updated.notes, currentWork.notes);
    assert.strictEqual(updated.exit.assessmentDraft, currentWork.exit.assessmentDraft);
    const recordCopy = createCallback(workspace, update => queued.push(update), 'copy-key');
    recordCopy('exit', 'assessmentDraft', { attemptId: 'copy-answer' });
    const both = queued.shift()(updated);
    assert.equal(both['copy-key'].assessmentDraft.attemptId, 'copy-answer');
    assert.strictEqual(both.exit, updated.exit);
  });
}
