// Load Project · an AlloPack opens on its directions, not its last resource.
//
// Found 2026-09-22 in Chromium: a teacher who loaded any Crew Launch pack landed on resource 10 of 10
// (the challenge), because Load Project always showed the LAST history item. Every AlloPack puts its
// directions (the run sheet, goals and quest map) first. A saved teacher project without an
// AlloPack keeps its last inline page. A student can save a specific place in their own copy.
//
// Drives the real handleLoadProject from misc_handlers_source.jsx (as project_load_async_ownership
// does) with a real Crew pack file. MISC_SOURCE_PATH points it at a copy for mutation runs.
import { describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(process.env.MISC_SOURCE_PATH ? resolve(process.env.MISC_SOURCE_PATH) : resolve(process.cwd(), 'misc_handlers_source.jsx'), 'utf8');
const runtimeStart = indexOfOrThrow(source, 'function _createProjectLoadOperationManager', { file: 'misc_handlers_source.jsx' });
const runtimeEnd = indexOfOrThrow(source, 'const detectClimaxArchetype', { from: runtimeStart, file: 'misc_handlers_source.jsx' });
// The loader calls the file's top-of-file helpers (_miscStudentStorage, unguarded since fec534c0da): the real lines.
const helpersStart = indexOfOrThrow(source, 'const _miscIsBlockedKey = ', { file: 'misc_handlers_source.jsx' });
const helpersEnd = indexOfOrThrow(source, 'const _MISC_MIB = ', { from: helpersStart, file: 'misc_handlers_source.jsx' });
const crewPack = readFileSync(resolve(process.cwd(), 'allopacks/current/crew_norms_grade6_8.allopack.json'), 'utf8');

function makeRuntime() {
  class ImmediateFileReader {
    readAsText(file) { this.onload({ target: { result: file.contents } }); }
    abort() {}
  }
  return new Function('window', 'FileReader', 'AbortController', 'localStorage', 'CustomEvent',
    source.slice(helpersStart, helpersEnd) + source.slice(runtimeStart, runtimeEnd) + '\nreturn { handleLoadProject };',
  )(window, ImmediateFileReader, AbortController, localStorage, CustomEvent);
}

async function load(contents, options = {}) {
  const { handleLoadProject } = makeRuntime();
  const state = {};
  const done = [];
  const deps = {
    // setStudentNickname: the host always passes it; every load now sets or clears the nickname.
    setStudentProjectSettings: vi.fn(), setStudentNickname: vi.fn(), warnLog: vi.fn(),
    stickersMapRef: { current: {} }, setStickers: value => { state.stickers = value; },
    setIsTeacherMode: value => { state.teacher = value; },
    setIsStudentLinkMode: value => { state.student = value; },
    setIsFullscreen: value => { state.fullscreen = value; },
    setGameCompletions: vi.fn(), setLabelChallengeResults: vi.fn(), setSocraticMessages: vi.fn(),
    setFluencyAssessments: vi.fn(), setFlashcardEngagement: vi.fn(), setTimeOnTask: vi.fn(),
    setGlobalPoints: vi.fn(), setPointHistory: vi.fn(), setCompletedActivities: vi.fn(),
    setStudentProgressLog: vi.fn(), setProbeHistory: vi.fn(), setInterventionLogs: vi.fn(),
    setSurveyResponses: vi.fn(), setFidelityLog: vi.fn(), setSessionCounter: vi.fn(), setExternalCBMScores: vi.fn(),
    setWordSoundsHistory: vi.fn(), setWordSoundsFamilies: vi.fn(), setWordSoundsAudioLibrary: vi.fn(),
    setWordSoundsBadges: vi.fn(), setPhonemeMastery: vi.fn(), setWordSoundsDailyProgress: vi.fn(),
    setWordSoundsConfusionPatterns: vi.fn(),
    setHistory: (history) => { state.history = history; },
    hydrateHistory: (history) => history.map((item) => ({ ...item })),
    restoreBuilderDraft: async () => true,
    setGeneratedContent: (value) => { state.generatedContent = value; },
    setActiveView: (value) => { state.activeView = value; },
    setIsMapLocked: (value) => { state.mapLocked = value; },
    projectFileInputRef: { current: { value: 'x' } },
    addToast: () => {}, t: (key) => key,
    onProjectLoadStart: () => {}, onProjectLoadComplete: (p) => done.push(p),
    ...options,
  };
  handleLoadProject({ target: { files: [{ contents }] } }, deps);
  await vi.waitFor(() => expect(done.length).toBe(1));
  expect(done[0].success).toBe(true);
  return state;
}

describe('Portable learner files start on directions or an exact saved activity', () => {
  const history = [
    { id: 'd', type: 'directions', data: { resourceOrder: [{ resourceRef: 'r' }, { resourceRef: 'i' }] } },
    { id: 'r', type: 'simplified', data: 'Read this first.' },
    { id: 'i', type: 'image', data: { alt: 'A reference illustration' } },
  ];
  const bookmark = { resourceRef: 'r', type: 'simplified' };
  const student = (patch = {}, options) => load(JSON.stringify({ mode: 'student', history, ...patch }), options);

  it('opens a new handout on its instructions without sorting the collection or dropping teacher order', async () => {
    const state = await student();
    expect(state).toMatchObject({ activeView: 'directions', teacher: false, student: true, fullscreen: true });
    expect(state.history).toEqual(history);
    expect(state.generatedContent).toEqual(history[0]);
  });

  it('opens the saved resource and restores only its own stickers', async () => {
    const state = await student({ learnerResume: bookmark, stickers: ['old'], stickersByResource: { r: ['star'], i: ['heart'] } });
    expect(state.generatedContent).toEqual(history[1]);
    expect(state.stickers).toEqual(['star']);
  });

  it('uses the same instance id as saved answers for two copies of a reading', async () => {
    const items = ['copy1', 'copy2'].map(instanceId => ({ ...history[1], instanceId }));
    const state = await student({ history: [...history, ...items], learnerResume: { ...bookmark, resourceRef: 'copy2' } },
      { getArtifactResponseId: item => item.instanceId ?? item.id });
    expect(state.generatedContent.instanceId).toBe('copy2');
  });

  it.each([
    ['removed', { ...bookmark, resourceRef: 'gone' }],
    ['changed type', { ...bookmark, type: 'quiz' }],
    ['object id', { ...bookmark, resourceRef: ['r'] }],
    ['empty', {}],
    ['ambiguous', bookmark, history[1]],
    ['prototype', { ...bookmark, resourceRef: '__proto__' }, { ...history[1], id: '__proto__' }],
    ['oversize', { ...bookmark, resourceRef: 'x'.repeat(257) }, { ...history[1], id: 'x'.repeat(257) }],
    ['overlay', { resourceRef: 'extra', type: 'aac-board' }, { id: 'extra', type: 'aac-board' }],
    ['staff view', { resourceRef: 'extra', type: 'dashboard' }, { id: 'extra', type: 'dashboard' }],
  ])('ignores a %s position', async (_, learnerResume, extra) => {
    const state = await student({ learnerResume, history: extra ? [...history, extra] : history });
    expect(state.generatedContent.id).toBe('d');
  });

  it('keeps legacy flat annotations attached to their existing page', async () => {
    const state = await student({ stickers: ['star'] });
    expect(state.generatedContent.id).toBe('i');
    expect(state.stickers).toEqual(['star']);
  });

  it('keeps the last inline page when a lesson has no directions', async () => {
    const state = await student({ history: [history[1], { id: 'a', type: 'aac-board' }] });
    expect(state.generatedContent.id).toBe('r');
  });

  it('ignores learner positions for a teacher open or a teacher preserving their view', async () => {
    for (const state of [await student({ mode: 'teacher', learnerResume: bookmark }),
      await student({ learnerResume: bookmark }, { preserveMode: true })]) {
      expect(state.generatedContent.id).toBe('i');
      expect(state.teacher).toBeUndefined();
    }
  });
});

describe('Load Project opens an AlloPack on its directions', () => {
  it('a Crew pack opens on the directions, not the challenge at the end', async () => {
    const pack = JSON.parse(crewPack);
    expect(pack.history[0].type).toBe('directions');
    // The illustrated edition ends on the challenge's visual-reference image, after the challenge.
    expect(pack.history[pack.history.length - 1].type).toBe('image');
    expect(pack.history[pack.history.length - 2].type).toBe('applied-challenge');
    const state = await load(crewPack);
    expect(state.history).toHaveLength(pack.history.length);
    expect(state.activeView).toBe('directions');
    expect(state.generatedContent.type).toBe('directions');
    expect(state.generatedContent.title).toBe(pack.history[0].title);
  });

  it('a saved project without an allopack block still reopens where the work left off', async () => {
    const state = await load(JSON.stringify({
      mode: 'teacher',
      history: [{ id: 'd', type: 'directions', data: { body: 'x', objectives: [] } }, { id: 'q', type: 'quiz', data: { questions: [] } }],
    }));
    expect(state.activeView).toBe('quiz');
    expect(state.generatedContent.id).toBe('q');
  });

  it('an AlloPack with no directions item falls back to the last resource', async () => {
    const pack = JSON.parse(crewPack);
    pack.history = pack.history.filter((r) => r.type !== 'directions');
    const state = await load(JSON.stringify(pack));
    // The last resource is the challenge's visual-reference image in the illustrated edition.
    expect(pack.history[pack.history.length - 1].id).toMatch(/-challenge-visual-reference$/);
    expect(state.activeView).toBe('image');
    expect(state.generatedContent.id).toBe(pack.history[pack.history.length - 1].id);
  });
});
