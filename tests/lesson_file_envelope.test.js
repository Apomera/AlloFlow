import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const Envelope = require('../lesson_file_envelope_module.js');
const Handoff = require('../lesson_file_handoff_module.js');
const cryptoApi = require('../allo_crypto_module.js');

function loadModuleIntoWindow(filename) {
  new Function('React', 'window', readFileSync(filename, 'utf8'))(React, window);
}

function makeLoadDeps(overrides = {}) {
  const noop = vi.fn();
  return {
    setStudentProgressLog: noop,
    setStudentProjectSettings: noop,
    setIsIndependentMode: vi.fn(),
    setIsTeacherMode: vi.fn(),
    setIsParentMode: vi.fn(),
    setIsStudentLinkMode: vi.fn(),
    setAdventureDifficulty: noop,
    setAdventureInputMode: noop,
    setAdventureLanguageMode: noop,
    setAdventureCustomInstructions: noop,
    setAdventureChanceMode: noop,
    setAdventureFreeResponseEnabled: noop,
    setAdventureTypingPaceEnabled: noop,
    setAdventureFluencyEnabled: noop,
    setAdventureConsistentCharacters: noop,
    setIsAdventureStoryMode: noop,
    setIsSocialStoryMode: noop,
    setSocialStoryFocus: noop,
    setAdventureArtStyle: noop,
    setAdventureCustomArtStyle: noop,
    setUseLowQualityVisuals: noop,
    setEnableFactionResources: noop,
    setFactionResourceMode: noop,
    setStudentNickname: noop,
    setAdventureState: noop,
    setHasSavedAdventure: noop,
    setGameCompletions: noop,
    setLabelChallengeResults: noop,
    setSocraticMessages: noop,
    setWordSoundsHistory: noop,
    setWordSoundsFamilies: noop,
    setWordSoundsAudioLibrary: noop,
    setWordSoundsBadges: noop,
    setPhonemeMastery: noop,
    setWordSoundsDailyProgress: noop,
    setWordSoundsConfusionPatterns: noop,
    setFluencyAssessments: noop,
    setFlashcardEngagement: noop,
    setTimeOnTask: noop,
    setGlobalPoints: noop,
    setPointHistory: noop,
    setCompletedActivities: noop,
    setProbeHistory: noop,
    setInterventionLogs: noop,
    setSurveyResponses: noop,
    setFidelityLog: noop,
    setSessionCounter: noop,
    setExternalCBMScores: noop,
    setResearchMode: noop,
    setHistory: vi.fn(),
    setSourceTopic: vi.fn(),
    setGeneratedContent: vi.fn(),
    setActiveView: vi.fn(),
    setIsMapLocked: noop,
    setIsFullscreen: noop,
    setLeftWidth: noop,
    projectFileInputRef: { current: { value: 'picked' } },
    t: (k) => k,
    addToast: vi.fn(),
    warnLog: vi.fn(),
    hydrateHistory: (h) => h,
    normalizeArtifactInstanceIds: (h) => h,
    setStickers: noop,
    setConceptMasteryLocal: noop,
    bankImportedConceptMastery: noop,
    ...overrides,
  };
}

function makeSaveDeps(overrides = {}) {
  return {
    saveFileName: 'American Revolution',
    saveType: 'teacher',
    saveFormat: 'html',
    teacherSaveScope: 'full',
    sourceTopic: 'American Revolution Causes',
    gradeLevel: '5th Grade',
    leveledTextLanguage: 'English',
    history: [
      { id: 'r1', type: 'simplified', title: 'Adapted Reading', data: 'Colonists protested taxes.' },
      { id: 'r2', type: 'fluency-record', title: 'Student Oral Fluency', data: { audioRecording: 'data:audio/webm;base64,AAA' } },
      { id: 'r3', type: 'persona-reflection', title: 'Student Reflection', data: { text: 'Private reflection' } },
      { id: 'r3b', type: 'persona-session-read-aloud', title: 'Student Persona Audio', data: { transcript: 'Private chat' } },
      { id: 'r4', type: 'storyforge-submission', title: 'Story Submission', data: { text: 'Student story' } },
      { id: 'r5', type: 'quiz', title: 'Copy Submission', data: { submissionCopy: true, questions: [] } },
      { id: 'r6', type: 'adventure', title: 'Adventure Blueprint', data: { prompt: 'Explore Boston', snapshot: { xp: 400, turnCount: 4 } } },
      { id: 'r7', type: 'adventure', title: 'Student Offline Adventure', data: { kind: 'offline-adventure', text: 'student run' } },
      { id: 'r8', type: 'word-sounds', title: 'Word Sounds Deck', data: { words: ['cat'], audioRecording: 'data:audio/wav;base64,BBB', attempts: [{ ok: true }] } },
    ],
    studentProgressLog: [{ xp: 200 }],
    studentResponses: { q1: { 0: 'A' } },
    studentNickname: 'StarFox42',
    studentProjectSettings: { nickname: 'StarFox42' },
    adventureState: { level: 3, xp: 250, energy: 90, turnCount: 4 },
    escapeRoomState: {},
    completedActivities: new Map([['r1', true]]),
    socraticMessages: [{ role: 'user', text: 'Help me' }],
    fluencyAssessments: [{ wpm: 112 }],
    flashcardEngagement: { seen: 5 },
    timeOnTask: { total: 420 },
    pointHistory: [{ delta: 50 }],
    probeHistory: [{ score: 88 }],
    interventionLogs: [{ note: 'Tier 2' }],
    surveyResponses: [{ q: 'safe', a: 'yes' }],
    fidelityLog: [{ step: 1 }],
    externalCBMScores: [{ wpm: 100 }],
    gameCompletions: { g1: true },
    labelChallengeResults: [{ score: 10 }],
    wordSoundsHistory: [{ word: 'cat' }],
    wordSoundsBadges: { first: true },
    phonemeMastery: { sh: 0.9 },
    wordSoundsDailyProgress: { today: 3 },
    wordSoundsConfusionPatterns: { b_d: 2 },
    wordSoundsFamilies: {},
    wordSoundsAudioLibrary: {},
    wordSoundsScore: { total: 10 },
    globalPoints: 250,
    sessionCounter: 3,
    stickers: [{ id: 's1' }],
    addToast: vi.fn(),
    warnLog: vi.fn(),
    t: (k) => k,
    setStudentProgressLog: vi.fn(),
    setLastJsonFileSave: vi.fn(),
    setIsSaveActionPulsing: vi.fn(),
    setShowSaveModal: vi.fn(),
    getFocusRatio: () => null,
    ...overrides,
  };
}

function makeFakeFile(content, name = 'lesson.html', type = 'text/html', overrideSize = null) {
  const file = new File([content], name, { type });
  if (typeof overrideSize === 'number') {
    Object.defineProperty(file, 'size', { value: overrideSize, configurable: true });
  }
  return file;
}

describe('One-click HTML lesson files (AlloFlow spec — all 9 automated checks)', () => {
  let clickSpy;
  let downloads;
  let blobs;

  beforeEach(() => {
    window.AlloModules = {
      LessonFileEnvelope: Envelope,
      LessonFileHandoff: Handoff,
      AlloCrypto: cryptoApi,
    };
    window.__alloflowSelToolData = null;
    window.__alloflowSelProgress = null;
    window.__alloflowSelSnapshots = null;
    window.__alloflowStudentArtifacts = null;
    window.__alloflowSelStations = null;
    window.__alloflowBirdLab = null;
    window.__alloflowPetsLab = null;
    window.__alloflowOpticsLab = null;
    window.__alloflowStatsLab = null;
    window.__alloflowWeldLab = null;
    window.__alloflowRenewablesLab = null;
    window.__alloflowFirstResponse = null;
    window.__alloflowThrowLab = null;
    window.__alloflowPlayLab = null;
    window.__alloflowRoadReady = null;
    window.__alloflowAssessmentLiteracy = null;
    delete window.AlloFlowUX;

    globalThis.React = React;
    loadModuleIntoWindow('misc_handlers_module.js');
    loadModuleIntoWindow('phase_k_helpers_module.js');
    ['firestore_sync_module.js', 'instructional_context_module.js', 'session_transport_module.js', 'live_aac_module.js'].forEach((file) => {
      new Function(readFileSync(file, 'utf8'))();
    });

    downloads = [];
    blobs = [];
    URL.createObjectURL = vi.fn((blob) => {
      blobs.push(blob);
      return 'blob:lesson-file-test';
    });
    URL.revokeObjectURL = vi.fn();
    clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      downloads.push({ name: this.download, blob: blobs.at(-1) });
    });
  });

  afterEach(() => {
    clickSpy.mockRestore();
    vi.useRealTimers();
    delete window.AlloFlowUX;
  });

  // ── 1. Round trip ──────────────────────────────────────────────────────────
  describe('1. Round trip (catalog lesson + hostile strings + pure-JS SHA-256)', () => {
    it('round-trips a real catalog .allopack.json lesson identically', () => {
      const catalogText = readFileSync(resolve('allopacks/current/american_revolution_causes_grade5.allopack.json'), 'utf8');
      const html = Envelope.build(catalogText, {
        kind: 'lesson',
        title: 'American Revolution Causes',
        app: 'https://alloflow.dev/app/',
      });
      const res = Envelope.read(html);
      expect(res.ok).toBe(true);
      expect(JSON.parse(res.text)).toEqual(JSON.parse(catalogText));
      expect(res.meta.format).toBe('alloflow-lesson-file');
      expect(res.meta.v).toBe(1);
      expect(res.meta.app).toBe('https://alloflow.dev/app/');
    });

    it('safely escapes </script>, <!--, U+2028, U+2029, and emoji across build → read', () => {
      const tricky = {
        mode: 'teacher',
        history: [{
          id: 'tricky-1',
          type: 'simplified',
          title: 'Breakout </script><script>alert(1)</script> <!-- comment --> 🌍📚',
          data: 'Line\u2028Sep\u2029End </SCRIPT> <!-- tricky --> 🚀',
        }],
      };
      const html = Envelope.build(JSON.stringify(tricky), { title: 'Tricky </script> Title 🌍' });
      const dataTag = html.match(/<script type="application\/json" id="alloflow-lesson">([\s\S]*?)<\/script>/);
      expect(dataTag).not.toBeNull();
      expect(dataTag[1]).not.toMatch(/<\/script>/i);
      expect(dataTag[1]).not.toContain('<!--');
      expect(dataTag[1]).not.toContain('\u2028');
      expect(dataTag[1]).not.toContain('\u2029');

      const res = Envelope.read(html);
      expect(res.ok).toBe(true);
      expect(JSON.parse(res.text)).toEqual(tricky);
    });

    it('pure-JS SHA-256 matches Node crypto SHA-256 on ASCII, UTF-8 emoji, and large strings', () => {
      for (const sample of ['', 'abc', 'AlloFlow 📚🌍 \u2028', 'x'.repeat(10000)]) {
        const expected = createHash('sha256').update(sample, 'utf8').digest('hex');
        expect(Envelope._pureSha256Hex(sample)).toBe(expected);
        expect(Envelope.computeSha256Hex(sample)).toBe(expected);
      }
    });
  });

  // ── 2. Import ──────────────────────────────────────────────────────────────
  describe('2. Import (handleLoadProject with .html, .json, and invalid/tampered files)', () => {
    it('loads .html lesson file to identical history as plain .json, restores sourceTopic, and plain .json keeps working', async () => {
      const lessonObj = {
        mode: 'teacher',
        sourceTopic: 'Fractions Unit 2',
        history: [{ id: 'item-1', type: 'simplified', title: 'Fractions', data: '1/2 + 1/2 = 1' }],
      };
      const jsonText = JSON.stringify(lessonObj);
      const htmlText = Envelope.build(jsonText, { title: 'Fractions Unit 2' });

      const jsonDeps = makeLoadDeps();
      const jsonOwner = window.AlloModules.MiscHandlers.handleLoadProject(
        { target: { files: [makeFakeFile(jsonText, 'fractions.json', 'application/json')] } },
        jsonDeps
      );
      expect(await jsonOwner.completion).toEqual({ success: true });

      const htmlDeps = makeLoadDeps();
      const htmlOwner = window.AlloModules.MiscHandlers.handleLoadProject(
        { target: { files: [makeFakeFile(htmlText, 'fractions - AlloFlow lesson.html', 'text/html')] } },
        htmlDeps
      );
      expect(await htmlOwner.completion).toEqual({ success: true });
      expect(htmlDeps.setHistory.mock.calls[0][0]).toEqual(jsonDeps.setHistory.mock.calls[0][0]);
      expect(htmlDeps.setSourceTopic).toHaveBeenCalledWith('Fractions Unit 2');
    });

    it('refuses a printable HTML page without meta[name="alloflow-lesson-file"]', async () => {
      const printableHtml = '<!doctype html><html><head><title>Worksheet</title></head><body><h1>Print me</h1></body></html>';
      const d = makeLoadDeps();
      const owner = window.AlloModules.MiscHandlers.handleLoadProject(
        { target: { files: [makeFakeFile(printableHtml, 'worksheet.html', 'text/html')] } },
        d
      );
      const res = await owner.completion;
      expect(res.success).toBe(false);
      expect(d.setHistory).not.toHaveBeenCalled();
      expect(d.addToast).toHaveBeenCalledWith(
        'This is a printable page, not a lesson file. Choose the lesson file or a .json project.',
        'error'
      );
    });

    it('refuses a newer meta.v with clear update prompt', async () => {
      const html = Envelope.build(JSON.stringify({ mode: 'teacher', history: [] }), { title: 'Future' });
      const futureHtml = html.replace('"v":1', '"v":99');
      const d = makeLoadDeps();
      const owner = window.AlloModules.MiscHandlers.handleLoadProject(
        { target: { files: [makeFakeFile(futureHtml, 'future.html', 'text/html')] } },
        d
      );
      expect((await owner.completion).success).toBe(false);
      expect(d.addToast).toHaveBeenCalledWith(
        'This lesson file was made by a newer AlloFlow. Update AlloFlow, then try again.',
        'error'
      );
    });

    it('refuses tampered sha256 or wrong byte count as damaged', async () => {
      const html = Envelope.build(JSON.stringify({ mode: 'teacher', history: [{ id: '1', type: 'simplified', data: 'ok' }] }), { title: 'Tampered' });
      const tampered = html.replace('"data":"ok"', '"data":"NO"');
      const d = makeLoadDeps();
      const owner = window.AlloModules.MiscHandlers.handleLoadProject(
        { target: { files: [makeFakeFile(tampered, 'tampered.html', 'text/html')] } },
        d
      );
      expect((await owner.completion).success).toBe(false);
      expect(d.addToast).toHaveBeenCalledWith(
        'This lesson file is damaged or incomplete. Ask for a new copy.',
        'error'
      );
    });

    it('refuses files over 55 MB and rejects __proto__ keys inside HTML lesson JSON', async () => {
      const bigDeps = makeLoadDeps();
      window.AlloModules.MiscHandlers.handleLoadProject(
        { target: { files: [makeFakeFile('<html></html>', 'huge.html', 'text/html', 56 * 1024 * 1024)] } },
        bigDeps
      );
      expect(bigDeps.addToast).toHaveBeenCalledWith('This lesson file exceeds the 55 MB safety limit.', 'error');

      const protoPayload = '{"mode":"teacher","history":[],"__proto__":{"polluted":true}}';
      const protoHtml = Envelope.build(protoPayload, { title: 'Unsafe' });
      const protoDeps = makeLoadDeps();
      const owner = window.AlloModules.MiscHandlers.handleLoadProject(
        { target: { files: [makeFakeFile(protoHtml, 'unsafe.html', 'text/html')] } },
        protoDeps
      );
      expect((await owner.completion).success).toBe(false);
      expect(protoDeps.setHistory).not.toHaveBeenCalled();
    });

    it('preserves teacher mode when preserveMode is set (teacher lesson handoff never flips to student mode)', async () => {
      const studentLike = Envelope.build(JSON.stringify({ mode: 'student', history: [{ id: 'a', type: 'simplified', data: 'text' }] }), { title: 'Mode check' });
      const d = makeLoadDeps({ preserveMode: true });
      const owner = window.AlloModules.MiscHandlers.handleLoadProject(
        { target: { files: [makeFakeFile(studentLike, 'lesson.html', 'text/html')] } },
        d
      );
      expect(await owner.completion).toEqual({ success: true });
      expect(d.setIsTeacherMode).not.toHaveBeenCalledWith(false);
      expect(d.setIsStudentLinkMode).not.toHaveBeenCalledWith(true);
    });
  });

  // ── 3. Encrypted lesson inside .html ───────────────────────────────────────
  describe('3. Encrypted lesson inside .html', () => {
    it('encrypts with AES-GCM inside .enc.html and prompts for password on import', async () => {
      const dSave = makeSaveDeps({
        saveFileName: 'Private Plan',
        saveType: 'teacher',
        saveFormat: 'html',
        teacherSaveScope: 'lesson',
        saveEncryptPassword: 'secret-passphrase-123',
      });
      const saveRes = await window.AlloModules.PhaseKHelpers.executeSaveFile(dSave);
      expect(saveRes).toMatchObject({ ok: true, format: 'html', kind: 'lesson' });
      expect(downloads).toHaveLength(1);
      expect(downloads[0].name).toBe('Private Plan.enc.html');

      const savedHtml = await downloads[0].blob.text();
      expect(savedHtml).not.toContain('Colonists protested taxes');

      window.AlloFlowUX = {
        prompt: vi.fn().mockResolvedValue('secret-passphrase-123'),
      };
      const dLoad = makeLoadDeps();
      const owner = window.AlloModules.MiscHandlers.handleLoadProject(
        { target: { files: [makeFakeFile(savedHtml, downloads[0].name, 'text/html')] } },
        dLoad
      );
      expect(await owner.completion).toEqual({ success: true });
      expect(window.AlloFlowUX.prompt).toHaveBeenCalledTimes(1);
      const loadedHistory = dLoad.setHistory.mock.calls[0][0];
      expect(loadedHistory.map((item) => item.id)).toEqual(['r1', 'r6', 'r8']);
    });
  });

  // ── 4. Lesson-only export allowlist vs Full Teacher Backup & Student Project ─
  describe('4. Lesson-only export (strict allowlist) & clickable HTML defaults', () => {
    it('strips ALL student/class data and student-work history entries when teacherSaveScope is "lesson"', async () => {
      window.__alloflowSelStations = [{ id: 'st1', title: 'Calm Corner' }];
      window.__alloflowSelToolData = { journal: { entry: 'Private student journal' } };
      window.__alloflowSelProgress = { st1: { completed: true } };
      window.__alloflowSelSnapshots = [{ id: 'snap1' }];
      window.__alloflowStudentArtifacts = [{ id: 'art1' }];
      window.__alloflowBirdLab = { lifeList: ['robin'] };
      window.__alloflowPetsLab = { badges: ['vet'] };
      window.__alloflowOpticsLab = { mastery: {} };

      const d = makeSaveDeps({
        saveFileName: 'American Revolution - AlloFlow lesson',
        saveType: 'teacher',
        saveFormat: 'html',
        teacherSaveScope: 'lesson',
        isHostUnreachable: true,
      });
      const res = await window.AlloModules.PhaseKHelpers.executeSaveFile(d);
      expect(res).toMatchObject({ ok: true, format: 'html', kind: 'lesson' });
      expect(downloads[0].name).toBe('American Revolution - AlloFlow lesson.html');

      const html = await downloads[0].blob.text();
      const extracted = Envelope.read(html);
      expect(extracted.ok).toBe(true);
      expect(extracted.meta.kind).toBe('lesson');
      expect(extracted.meta.app).toBe('https://alloflow.dev/app/');
      expect(extracted.meta.launcher).toBe('https://alloflow.dev/launch.html');

      const parsed = JSON.parse(extracted.text);
      // Strict allowlist keys only
      expect(Object.keys(parsed).sort()).toEqual(['allopack', 'builderDraft', 'history', 'mode', 'selStations', 'sourceTopic', 'timestamp']);
      // Forbidden student/class fields completely absent
      for (const forbidden of [
        'responses', 'progressLog', 'studentNickname', 'probeHistory', 'interventionLogs',
        'surveyResponses', 'fidelityLog', 'externalCBMScores', 'selEngagement', 'selProgress',
        'selToolData', 'selSnapshots', 'studentProgressSummary', 'studentArtifacts',
        'wordSoundsState', 'birdLab', 'petsLab', 'opticsLab', 'stickers',
      ]) {
        expect(Object.prototype.hasOwnProperty.call(parsed, forbidden)).toBe(false);
      }
      // Student-work items stripped from history, teacher materials kept & scrubbed
      expect(parsed.history.map((h) => h.id)).toEqual(['r1', 'r6', 'r8']);
      expect(parsed.history.find((h) => h.id === 'r6').data.snapshot).toBeUndefined();
      expect(parsed.history.find((h) => h.id === 'r8').data.audioRecording).toBeUndefined();
      expect(parsed.history.find((h) => h.id === 'r8').data.attempts).toBeUndefined();
      expect(parsed.selStations).toEqual([{ id: 'st1', title: 'Calm Corner' }]);
    });

    it('exports clickable .html for Full Teacher Backup (default) and Student Project', async () => {
      window.AlloFlowUX = { confirm: vi.fn().mockResolvedValue(true) };
      const fullRes = await window.AlloModules.PhaseKHelpers.executeSaveFile(makeSaveDeps({
        saveFileName: 'Backup-2026',
        saveType: 'teacher',
        saveFormat: 'html',
        teacherSaveScope: 'full',
      }));
      expect(fullRes).toMatchObject({ ok: true, format: 'html', kind: 'backup', confidential: true });
      expect(downloads[0].name).toBe('Backup-2026_CONFIDENTIAL.html');
      const fullParsed = JSON.parse(Envelope.read(await downloads[0].blob.text()).text);
      expect(fullParsed.responses).toEqual({ q1: { 0: 'A' } });
      expect(fullParsed.studentNickname).toBe('StarFox42');

      const studentRes = await window.AlloModules.PhaseKHelpers.executeSaveFile(makeSaveDeps({
        saveFileName: 'Student-Work',
        saveType: 'student',
        saveFormat: 'html',
        history: [{ id: 's1', type: 'simplified', title: 'Reading', data: 'Clean text' }],
      }));
      expect(studentRes).toMatchObject({ ok: true, format: 'html', kind: 'student' });
      expect(downloads[1].name).toBe('Student-Work.html');
      const stuExtracted = Envelope.read(await downloads[1].blob.text());
      expect(stuExtracted.meta.kind).toBe('student');
      expect(JSON.parse(stuExtracted.text).mode).toBe('student');
    });
  });

  // ── 5. App handoff protocol ────────────────────────────────────────────────
  describe('5. App handoff (LessonFileHandoff.startLessonFileHandoff)', () => {
    function makeMockWin({ hash = '', opener = null } = {}) {
      const listeners = new Set();
      const replaceState = vi.fn((_state, _title, url) => {
        const hashIdx = String(url).indexOf('#');
        mockWin.location.hash = hashIdx >= 0 ? String(url).slice(hashIdx) : '';
      });
      const mockWin = {
        location: { pathname: '/app/', search: '', hash },
        opener,
        history: { replaceState },
        addEventListener: vi.fn((type, fn) => { if (type === 'message') listeners.add(fn); }),
        removeEventListener: vi.fn((type, fn) => { if (type === 'message') listeners.delete(fn); }),
        dispatchMessage(event) {
          Array.from(listeners).forEach((fn) => fn(event));
        },
        listenerCount: () => listeners.size,
      };
      return mockWin;
    }

    it('does NOT register any message listener when hash or opener is missing', () => {
      const noHash = makeMockWin({ hash: '', opener: { postMessage: vi.fn() } });
      expect(Handoff.startLessonFileHandoff({ win: noHash }).active).toBe(false);
      expect(noHash.addEventListener).not.toHaveBeenCalled();

      const noOpener = makeMockWin({ hash: '#allo_lesson_handoff=abcdefgh12345678', opener: null });
      expect(Handoff.startLessonFileHandoff({ win: noOpener }).active).toBe(false);
      expect(noOpener.addEventListener).not.toHaveBeenCalled();
    });

    it('sends ready, clears fragment, ignores bad source/nonce/2nd msg, confirms, and loads', async () => {
      const opener = { postMessage: vi.fn() };
      const otherWin = { postMessage: vi.fn() };
      const nonce = 'nonce_1234567890abcdef';
      const mockWin = makeMockWin({ hash: '#allo_lesson_handoff=' + nonce, opener });
      const confirmLoad = vi.fn().mockResolvedValue(true);
      const loadProjectFromText = vi.fn().mockResolvedValue({ success: true });
      const onSettled = vi.fn();

      const handle = Handoff.startLessonFileHandoff({
        win: mockWin,
        hasUnsavedWork: () => true,
        confirmLoad,
        loadProjectFromText,
        onSettled,
      });
      expect(handle.active).toBe(true);
      expect(mockWin.history.replaceState).toHaveBeenCalledWith(null, '', '/app/');
      expect(mockWin.location.hash).toBe('');
      expect(opener.postMessage).toHaveBeenCalledWith({ type: 'alloflow-lesson-ready', v: 1, nonce }, '*');

      // Wrong source ignored
      mockWin.dispatchMessage({ source: otherWin, data: { type: 'alloflow-lesson', v: 1, nonce, text: '{}' } });
      // Wrong nonce ignored
      mockWin.dispatchMessage({ source: opener, data: { type: 'alloflow-lesson', v: 1, nonce: 'wrong_nonce_999', text: '{}' } });
      expect(confirmLoad).not.toHaveBeenCalled();
      expect(mockWin.listenerCount()).toBe(1);

      // Valid message triggers confirm + single-use detach
      mockWin.dispatchMessage({
        source: opener,
        data: { type: 'alloflow-lesson', v: 1, nonce, name: 'bio.html', kind: 'lesson', title: 'Cell Mitosis', text: '{"history":[]}' },
      });
      expect(mockWin.listenerCount()).toBe(0);

      // Second message is ignored
      mockWin.dispatchMessage({
        source: opener,
        data: { type: 'alloflow-lesson', v: 1, nonce, name: 'second.html', kind: 'lesson', title: 'Second', text: '{"history":[]}' },
      });

      await vi.waitFor(() => expect(loadProjectFromText).toHaveBeenCalledTimes(1));
      expect(confirmLoad).toHaveBeenCalledTimes(1);
      expect(confirmLoad.mock.calls[0][0].message).toContain('Cell Mitosis');
      expect(confirmLoad.mock.calls[0][0].message).toContain('unsaved work');
      expect(loadProjectFromText).toHaveBeenCalledWith('{"history":[]}', 'bio.html', {
        kind: 'lesson',
        title: 'Cell Mitosis',
        fromHandoff: true,
        preserveMode: true,
      });
      expect(opener.postMessage).toHaveBeenLastCalledWith({
        type: 'alloflow-lesson-received',
        v: 1,
        nonce,
        ok: true,
        reason: undefined,
      }, '*');
      expect(onSettled).toHaveBeenCalledWith({ status: 'loaded', ok: true });
    });

    it('leaves workspace untouched on Cancel and expires listener after 60 seconds', async () => {
      vi.useFakeTimers();
      const opener = { postMessage: vi.fn() };
      const nonce = 'cancel_nonce_12345678';
      const mockWin = makeMockWin({ hash: '#allo_lesson_handoff=' + nonce, opener });
      const loadProjectFromText = vi.fn();

      Handoff.startLessonFileHandoff({
        win: mockWin,
        confirmLoad: vi.fn().mockResolvedValue(false),
        loadProjectFromText,
      });
      mockWin.dispatchMessage({
        source: opener,
        data: { type: 'alloflow-lesson', v: 1, nonce, kind: 'student', title: 'Alex Project', text: '{"history":[]}' },
      });
      await vi.runAllTimersAsync();
      expect(loadProjectFromText).not.toHaveBeenCalled();
      expect(opener.postMessage).toHaveBeenLastCalledWith({
        type: 'alloflow-lesson-received',
        v: 1,
        nonce,
        ok: false,
        reason: 'Opening was cancelled in AlloFlow.',
      }, '*');

      // 60-second expiry
      const lateOpener = { postMessage: vi.fn() };
      const lateWin = makeMockWin({ hash: '#allo_lesson_handoff=late_nonce_12345678', opener: lateOpener });
      const lateConfirm = vi.fn();
      Handoff.startLessonFileHandoff({ win: lateWin, confirmLoad: lateConfirm, loadProjectFromText });
      expect(lateWin.listenerCount()).toBe(1);
      vi.advanceTimersByTime(60001);
      expect(lateWin.listenerCount()).toBe(0);
      lateWin.dispatchMessage({
        source: lateOpener,
        data: { type: 'alloflow-lesson', v: 1, nonce: 'late_nonce_12345678', text: '{}' },
      });
      expect(lateConfirm).not.toHaveBeenCalled();
    });
  });

  // ── 6. File opener script ──────────────────────────────────────────────────
  describe('6. File opener script (origin/window/nonce verification, blocked popup, 20s timeout, non-https)', () => {
    function mountOpenerHtml(html) {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      document.body.innerHTML = doc.body.innerHTML;
      const scripts = Array.from(document.body.querySelectorAll('script:not([type="application/json"])'));
      expect(scripts).toHaveLength(1);
      new Function(scripts[0].textContent)();
    }

    it('opens target with nonce, ignores wrong origin/window/nonce, posts ONLY to meta.app origin', () => {
      const html = Envelope.build(JSON.stringify({ mode: 'teacher', history: [{ id: '1' }] }), {
        title: 'Fractions',
        app: 'https://alloflow.dev/app/',
      });
      mountOpenerHtml(html);

      const openBtn = document.getElementById('open');
      expect(openBtn.hidden).toBe(false);
      expect(document.getElementById('static-help').hidden).toBe(true);

      const childWin = { postMessage: vi.fn() };
      const wrongWin = { postMessage: vi.fn() };
      const openSpy = vi.spyOn(window, 'open').mockReturnValue(childWin);

      openBtn.click();
      expect(openSpy).toHaveBeenCalledTimes(1);
      const [openedUrl, target, features] = openSpy.mock.calls[0];
      expect(openedUrl).toMatch(/^https:\/\/alloflow\.dev\/app\/#allo_lesson_handoff=[A-Za-z0-9_-]{8,}$/);
      expect(target).toBe('_blank');
      expect(features).toBeUndefined(); // MUST NOT pass noopener
      const nonce = openedUrl.split('#allo_lesson_handoff=')[1];

      // Wrong origin ignored
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://evil.example',
        source: childWin,
        data: { type: 'alloflow-lesson-ready', v: 1, nonce },
      }));
      // Wrong source ignored
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://alloflow.dev',
        source: wrongWin,
        data: { type: 'alloflow-lesson-ready', v: 1, nonce },
      }));
      // Wrong nonce ignored
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://alloflow.dev',
        source: childWin,
        data: { type: 'alloflow-lesson-ready', v: 1, nonce: 'badnonce1234' },
      }));
      expect(childWin.postMessage).not.toHaveBeenCalled();

      // Exact match sends lesson strictly to https://alloflow.dev
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://alloflow.dev',
        source: childWin,
        data: { type: 'alloflow-lesson-ready', v: 1, nonce },
      }));
      expect(childWin.postMessage).toHaveBeenCalledTimes(1);
      expect(childWin.postMessage.mock.calls[0][1]).toBe('https://alloflow.dev');
      expect(childWin.postMessage.mock.calls[0][0]).toMatchObject({
        type: 'alloflow-lesson',
        v: 1,
        nonce,
        kind: 'lesson',
        title: 'Fractions',
      });

      // Receive ack updates status
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://alloflow.dev',
        source: childWin,
        data: { type: 'alloflow-lesson-received', v: 1, nonce, ok: true },
      }));
      expect(document.getElementById('status').textContent).toContain('Opened in AlloFlow');
      openSpy.mockRestore();
    });

    it('handles blocked pop-up, 20-second silence fallback, and non-https meta.app cleanly', () => {
      vi.useFakeTimers();
      const html = Envelope.build(JSON.stringify({ mode: 'teacher', history: [] }), {
        title: 'Timeout Test',
        app: 'https://alloflow.dev/app/',
      });
      mountOpenerHtml(html);

      // Blocked pop-up
      const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
      document.getElementById('open').click();
      expect(document.getElementById('status').textContent).toContain('blocked the new tab');
      expect(document.getElementById('status').querySelector('a')?.href).toBe('https://alloflow.dev/app/');

      // 20s silence fallback
      const childWin = { postMessage: vi.fn() };
      openSpy.mockReturnValue(childWin);
      document.getElementById('open').click();
      vi.advanceTimersByTime(20001);
      expect(document.getElementById('status').textContent).toContain('Load Project');
      openSpy.mockRestore();

      // Gemini link updates status with Load Project guidance
      const geminiLink = document.getElementById('gemini-link');
      expect(geminiLink.hidden).toBe(false);
      expect(geminiLink.href).toBe('https://alloflow.dev/launch.html');
      geminiLink.click();
      expect(document.getElementById('status').textContent).toContain('Load Project');

      // Download raw .json fallback works
      const rawJsonBtn = document.getElementById('download-json');
      expect(rawJsonBtn.hidden).toBe(false);
      const prevDlCount = downloads.length;
      rawJsonBtn.click();
      expect(downloads.length).toBe(prevDlCount + 1);
      expect(downloads.at(-1).name).toMatch(/\.json$/);

      // Download raw .json fallback preserves .enc.json for encrypted lesson files
      const encHtml = Envelope.build(JSON.stringify({ encrypted: true }), {
        title: 'Secret Lesson',
        fileName: 'Secret Lesson.enc.html',
        app: 'https://alloflow.dev/app/',
      });
      mountOpenerHtml(encHtml);
      const prevEncDlCount = downloads.length;
      document.getElementById('download-json').click();
      expect(downloads.length).toBe(prevEncDlCount + 1);
      expect(downloads.at(-1).name).toBe('Secret-Lesson.enc.json');

      // Non-https meta.app refuses to show Open button and keeps static Load Project guidance visible
      const httpHtml = Envelope.build(JSON.stringify({ mode: 'teacher', history: [] }), {
        title: 'Insecure Target',
        app: 'javascript:alert(1)',
      });
      mountOpenerHtml(httpHtml);
      expect(document.getElementById('open').hidden).toBe(true);
      expect(document.getElementById('static-help').hidden).toBe(false);
      expect(document.getElementById('static-help').textContent).toContain('Load Project');
    });
  });

  // ── 7. Rendering XSS safety ────────────────────────────────────────────────
  describe('7. Rendering safety (XSS payloads stay inert text in file AND after handoff)', () => {
    it('escapes <script> and <img onerror=...> in launcher file AND renders them as inert text after handoff', async () => {
      const ReactDOMServer = require(resolve('desktop/web-app/node_modules/react-dom/server'));
      const xssPayload = '<script>window.__xss=1</script><img src=x onerror="window.__xss=2">';
      const lessonJson = JSON.stringify({
        mode: 'teacher',
        sourceTopic: xssPayload,
        history: [{ id: 'xss-1', type: 'simplified', title: xssPayload, data: 'Passage: ' + xssPayload }],
      });
      const html = Envelope.build(lessonJson, { title: xssPayload });

      // 1) Static launcher file safety
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const h1 = doc.getElementById('lesson-title');
      expect(h1.textContent).toBe(xssPayload);
      expect(h1.querySelector('script')).toBeNull();
      expect(h1.querySelector('img')).toBeNull();
      expect(doc.querySelectorAll('script')).toHaveLength(3);

      // 2) End-to-end handoff -> handleLoadProject -> PhaseKHelpers.formatInlineText rendering safety
      const extracted = Envelope.read(html);
      expect(extracted.ok).toBe(true);
      const loadDeps = makeLoadDeps();
      const owner = window.AlloModules.MiscHandlers.handleLoadProject(
        { target: { files: [makeFakeFile(extracted.text, 'xss.json', 'application/json')] } },
        loadDeps
      );
      expect(await owner.completion).toEqual({ success: true });
      const loadedItem = loadDeps.setHistory.mock.calls[0][0][0];
      expect(loadedItem.data).toContain(xssPayload);

      const renderedNodes = window.AlloModules.PhaseKHelpers.formatInlineText(loadedItem.data, false, false, {
        history: [loadedItem],
        t: (k) => k,
        warnLog: vi.fn(),
        MathSymbol: ({ text }) => React.createElement('span', null, text),
      });
      const renderedHtml = ReactDOMServer.renderToStaticMarkup(React.createElement('div', null, renderedNodes));
      const container = document.createElement('div');
      container.innerHTML = renderedHtml;
      expect(container.textContent).toContain('<script>window.__xss=1</script>');
      expect(container.textContent).toContain('<img src=x onerror="window.__xss=2">');
      expect(container.querySelector('script')).toBeNull();
      expect(container.querySelector('img')).toBeNull();
      expect(window.__xss).toBeUndefined();
    });
  });

  // ── 8. Static page (scripts disabled) ──────────────────────────────────────
  describe('8. Static page fallback (when scripts do not run)', () => {
    it('shows title, not-a-worksheet note, and static Load Project help with #open hidden', () => {
      const html = Envelope.build(JSON.stringify({ mode: 'teacher', history: [] }), {
        title: 'Photosynthesis Lab',
        kind: 'lesson',
      });
      const doc = new DOMParser().parseFromString(html, 'text/html');
      expect(doc.querySelector('meta[name="alloflow-lesson-file"]')?.getAttribute('content')).toBe('1');
      expect(doc.getElementById('lesson-title')?.textContent).toBe('Photosynthesis Lab');
      expect(doc.getElementById('not-worksheet')?.textContent).toContain('not a printable worksheet');
      expect(doc.getElementById('static-help')?.hidden).toBe(false);
      expect(doc.getElementById('static-help')?.textContent).toContain('Load Project');
      expect(doc.getElementById('open')?.hidden).toBe(true);
    });
  });

  // ── 9. Script hash matches CSP ─────────────────────────────────────────────
  describe('9. Script hash matches Content-Security-Policy meta tag', () => {
    it('pins the exact SHA-256 base64 digest of the inline opener <script> in script-src', () => {
      const html = Envelope.build(JSON.stringify({ mode: 'teacher', history: [] }), { title: 'CSP Check' });
      const cspMatch = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
      expect(cspMatch).not.toBeNull();
      const csp = cspMatch[1];
      expect(csp).toContain("default-src 'none'");
      expect(csp).toContain("base-uri 'none'");
      expect(csp).toContain("form-action 'none'");

      const hashMatch = csp.match(/script-src 'sha256-([A-Za-z0-9+/=]+)'/);
      expect(hashMatch).not.toBeNull();

      const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/);
      expect(scriptMatch).not.toBeNull();
      const actualDigest = createHash('sha256').update(scriptMatch[1], 'utf8').digest('base64');
      expect(hashMatch[1]).toBe(actualDigest);
      expect(Envelope.OPENER_SCRIPT_SHA256).toBe(actualDigest);
    });
  });

  // ── Bonus: URL resolution rules ────────────────────────────────────────────
  describe('URL resolution defaults (alloflow.dev/app/ fallback vs hosted district copy)', () => {
    it('uses https://alloflow.dev/app/ for Canvas/localhost/unreachable and captures real hosted origins', () => {
      expect(Envelope.resolveCurrentAppUrl({ isHostUnreachable: true, locationHref: 'https://scf.usercontent.goog/index.html' }))
        .toBe('https://alloflow.dev/app/');
      expect(Envelope.resolveCurrentAppUrl({ locationHref: 'http://localhost:3000/' }))
        .toBe('https://alloflow.dev/app/');
      expect(Envelope.resolveCurrentAppUrl({ locationHref: 'https://alloflow-cdn.pages.dev/app/index.html?x=1' }))
        .toBe('https://alloflow-cdn.pages.dev/app/');
      expect(Envelope.resolveCurrentAppUrl({ locationHref: 'https://district-alloflow.web.app/' }))
        .toBe('https://district-alloflow.web.app/');
      expect(Envelope.resolveCurrentAppUrl({
        isHostUnreachable: true,
        configuredAppUrl: 'https://district-alloflow.web.app/app/',
        locationHref: 'https://scf.usercontent.goog/index.html',
      })).toBe('https://district-alloflow.web.app/app/');
    });
  });
});
