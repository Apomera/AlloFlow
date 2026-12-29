import { sidebarView } from './helpers/workspace_sidebar.js';
import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';

// Lesson Map fixes, 2026-12-07, host side. Each block slices the real code out of
// AlloFlowANTI.txt / udl_chat_source.jsx and runs it against a small fake host.

// LM_SHELL_HOST points a control run at another copy of the shell (for example one with a fix removed).
const host = fs.readFileSync(process.env.LM_SHELL_HOST || 'AlloFlowANTI.txt', 'utf8').replace(/\r\n/g, '\n');
const chat = fs.readFileSync('udl_chat_source.jsx', 'utf8').replace(/\r\n/g, '\n');
const headerModule = fs.readFileSync('view_header_module.js', 'utf8');

function slice(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  if (from < 0 || to <= from) throw new Error(`Missing anchors: ${start} -> ${end}`);
  return source.slice(from, to);
}
const run = (code, ctx, result) => new Function(...Object.keys(ctx), `${code}\nreturn ${result};`)(...Object.values(ctx));

describe('unit-filtered "Clear all built" removes only the listed resources', () => {
  const code = slice(host, '  const handleClearHistoryItems = (items) => {', "  // The History panel's Clear empties");
  const identity = run(slice(host, '// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY'), { window: {} }, 'window.AlloArtifactIdentity');
  function setup(history, generatedContent = null, answers = {}, marks = {}, checklists = {}) {
    const state = { history: history.slice(), answers, checklists };
    const ctx = {
      ...identity,
      _alloLegacyResponseId: identity.legacyResponseId,
      _alloMathWorkForHistory: identity.mathWorkForHistory,
      _resourceMutationStateRef: { current: state },
      workspaceReplacementGenerationRef: { current: 1 },
      studentWorkHydrationGenerationRef: { current: 1 },
      studentWorkActorRef: { current: 'teacher' },
      studentResponses: answers,
      setStudentResponses: update => { state.answers = update(state.answers); },
      directionsProgress: checklists,
      setDirectionsProgress: update => { state.checklists = update(state.checklists); },
      stickersMapRef: { current: marks },
      hydratedAnnoIdsRef: { current: new Set() },
      clearMathResourceState: vi.fn(), getMathStoredProblemKeys: () => [],
      setGradingSession: vi.fn(),
      history: state.history,
      generatedContent,
      setGeneratedContent: vi.fn(),
      setActiveView: vi.fn(),
      setHistory: vi.fn(update => { state.history = typeof update === 'function' ? update(state.history) : update; }),
    };
    return { state, ctx, clear: run(code, ctx, 'handleClearHistoryItems') };
  }
  const a = { id: 'a', unitId: 'u1' }, b = { id: 'b', unitId: 'u2' }, c = { id: 'c', unitId: 'u1' }, d = { id: 'd', unitId: 'u2' };

  it('keeps every other unit and reports how many went', () => {
    const { state, clear } = setup([a, b, c, d]);
    const res = clear([a, c]);
    expect(res.removed).toBe(2);
    expect(state.history).toEqual([b, d]);
  });
  it('undo puts the resources back in their original places', () => {
    const { state, clear } = setup([a, b, c, d]);
    const res = clear([c, a]);
    res.undo();
    expect(state.history).toEqual([a, b, c, d]);
    res.undo();
    expect(state.history).toEqual([a, b, c, d]);
  });
  it('closes the open resource only when it was one of those removed', () => {
    const open = setup([a, b, c], { id: 'c' });
    open.clear([a, c]);
    expect(open.ctx.setGeneratedContent).toHaveBeenCalledWith(null);
    expect(open.ctx.setActiveView).toHaveBeenCalledWith('input');
    const other = setup([a, b, c], { id: 'b' });
    other.clear([a, c]);
    expect(other.ctx.setGeneratedContent).not.toHaveBeenCalled();
  });
  it('matches by id when the caller passes copies, and does nothing for an empty or unknown list', () => {
    const copies = setup([a, b, c]);
    expect(copies.clear([{ id: 'b' }]).removed).toBe(1);
    expect(copies.state.history).toEqual([a, c]);
    const none = setup([a, b]);
    expect(none.clear([]).removed).toBe(0);
    expect(none.clear([{ id: 'zzz' }]).removed).toBe(0);
    expect(none.ctx.setHistory).not.toHaveBeenCalled();
  });
  it('keeps the other unit open for duplicate IDs and ignores ambiguous or stale selections', () => {
    const [first, second] = identity.normalizeArtifactInstanceIds([a, { ...b, id: a.id }].map(row => ({ ...row })));
    const { state, ctx, clear } = setup([first, second], { ...second });
    expect(clear([{ id: a.id }]).removed).toBe(0);
    expect(clear([{ ...first, _artifactInstanceId: 'artifact-stale-resource' }]).removed).toBe(0);
    expect(clear([{ ...first }]).removed).toBe(1);
    expect(state.history).toEqual([second]);
    expect(ctx.setGeneratedContent).not.toHaveBeenCalled();
    expect(ctx.setActiveView).not.toHaveBeenCalled();
    const same = setup([first, second], { ...first });
    expect(same.clear([first]).removed).toBe(1);
    expect(same.ctx.setGeneratedContent).toHaveBeenCalledWith(null);
  });
  it('moves the answers and annotations with their unit if a new copy is added before Undo', () => {
    const rows = identity.normalizeArtifactInstanceIds(['u1', 'u2'].map(unitId => ({ id: 'repeat', type: 'quiz', unitId })));
    const other = identity.getArtifactResponseId(rows[1]);
    const { state, ctx, clear } = setup(rows, rows[1], { repeat: { 0: 'first' }, [other]: { 0: 'second' } },
      { repeat: ['first mark'], [other]: ['second mark'] });
    const action = clear([rows[0]]);
    expect(state.answers).toEqual({ [other]: { 0: 'second' } });
    expect(ctx.stickersMapRef.current).toEqual({ [other]: ['second mark'] });
    state.history = identity.normalizeArtifactInstanceIds([...state.history, { id: 'repeat', type: 'quiz', unitId: 'u3' }], state.history);
    state.answers.repeat = { 0: 'new' };
    ctx.stickersMapRef.current.repeat = ['new mark'];
    action.undo();
    action.undo();
    expect(state.history.map(row => state.answers[identity.getArtifactResponseId(row)]?.[0])).toEqual(['first', 'second', 'new']);
    expect(state.history.map(row => ctx.stickersMapRef.current[identity.getArtifactResponseId(row)])).toEqual([['first mark'], ['second mark'], ['new mark']]);
  });
  it('keeps checklists with their unit when another copy arrives before Undo', () => {
    const rows = identity.normalizeArtifactInstanceIds(['u1', 'u2'].map(unitId => ({ id: 'same', type: 'directions', unitId })));
    const other = identity.getArtifactResponseId(rows[1]);
    const saved = { same: { choice: 'a' }, [other]: { choice: 'b' }, _visited: { a: true } };
    const { state, clear } = setup(rows, rows[1], {}, {}, saved);
    const result = clear([rows[0]]);
    expect(state.checklists).toEqual({ [other]: { choice: 'b' }, _visited: { a: true } });
    state.history = identity.normalizeArtifactInstanceIds([...state.history, { id: 'same', type: 'directions', unitId: 'u3' }], state.history);
    state.checklists.same = { choice: 'c' };
    result.undo();
    expect(state.history.map(row => state.checklists[identity.getArtifactResponseId(row)]?.choice)).toEqual(['a', 'b', 'c']);
  });
  it('clears an older worksheet’s legacy answers and restores them only to its copy', () => {
    const rows = identity.normalizeArtifactInstanceIds(['u1', 'u2'].map(unitId => ({ id: 'math', type: 'math', unitId, data: { problems: [{ id: 'p' }] } })));
    const [first, second] = rows.map(identity.getArtifactResponseId);
    const { state, ctx, clear } = setup(rows, rows[1], { math: { p: 'zero' }, [second]: { p: 'one' } }, { math: ['old'] });
    const action = clear([rows[0]]);
    expect(state.answers).toEqual({ [second]: { p: 'one' } });
    expect(ctx.stickersMapRef.current).toEqual({});
    action.undo();
    expect(state.answers).toEqual({ [first]: { p: 'zero' }, [second]: { p: 'one' } });
    expect(ctx.stickersMapRef.current).toEqual({ [first]: ['old'] });
  });
  it('cannot undo a unit clear in a replacement project or duplicate an already restored row', () => {
    const rows = identity.normalizeArtifactInstanceIds([{ ...a }, { ...b }]);
    const { state, ctx, clear } = setup(rows, null, { a: 'old answer' }, { a: ['old note'] });
    const action = clear([rows[0]]);
    ctx.workspaceReplacementGenerationRef.current++;
    state.history = [{ ...c }];
    action.undo();
    expect(state.history).toEqual([c]);
    expect(state.answers).toEqual({});
    expect(ctx.stickersMapRef.current).toEqual({});
    const restored = setup(rows);
    const otherAction = restored.clear([rows[0]]);
    restored.state.history = [{ ...rows[0], title: 'edited' }, rows[1]];
    otherAction.undo();
    expect(restored.state.history).toEqual([{ ...rows[0], title: 'edited' }, rows[1]]);
  });
  it('the Lesson Map passes its filtered list through; no list still clears the workspace', () => {
    expect(host).toContain('onClearBuiltResources: (items) => Array.isArray(items) ? handleClearHistoryItems(items) : handleClearHistory(),');
  });
});

describe('Lesson Map surface rules in the host', () => {
  const START = "  const _lmHiddenByDashboard = activeView === 'dashboard'";
  const code = slice(host, START, '  const [isOutputHeaderCollapsed, setIsOutputHeaderCollapsed]');

  // Renders the slice repeatedly like React would: refs persist, effects run after each pass.
  function makeHost(initial) {
    const refs = [];
    const calls = {
      setIsZenMode: vi.fn(), setLessonMapSurface: vi.fn(), setActiveView: vi.fn(), exitLessonWalkthrough: vi.fn(),
      setGuidedMode: vi.fn(), setIsFullscreen: vi.fn(), setIsOutputHeaderCollapsed: vi.fn(),
    };
    let modeUpdate = null;
    let state = {
      activeView: 'input', isParentMode: false, isIndependentMode: false, lessonMapMode: true, lessonMapSurface: 'map',
      isZenMode: false, walkthroughActive: false, sourceViewOpen: false, isProcessing: false, isGeneratingSource: false,
      generatedContent: null, ...initial,
    };
    let toggle = null;
    const render = (patch = {}) => {
      state = { ...state, ...patch };
      let refIndex = 0;
      const effects = [];
      const ctx = {
        ...state, ...calls,
        React: { useCallback: fn => fn },
        useRef: value => { if (refs.length <= refIndex) refs.push({ current: value }); return refs[refIndex++]; },
        useEffect: effect => { effects.push(effect); },
        setLessonMapMode: update => { modeUpdate = update; },
        localStorage: { setItem: vi.fn() },
      };
      toggle = run(code, ctx, 'handleToggleLessonMap');
      effects.forEach(effect => effect());
    };
    render();
    Object.values(calls).forEach(fn => fn.mockClear());
    return { render, calls, toggle: () => { toggle(); return modeUpdate; } };
  }

  it('returning to the map ends Focus mode', () => {
    const h = makeHost({ lessonMapSurface: 'viewer', isZenMode: true, activeView: 'simplified' });
    h.render({ lessonMapSurface: 'map' });
    expect(h.calls.setIsZenMode).toHaveBeenCalledWith(false);
    expect(h.calls.exitLessonWalkthrough).not.toHaveBeenCalled();
  });
  it('returning to the map ends a running walkthrough without bouncing the surface', () => {
    const h = makeHost({ lessonMapSurface: 'viewer', walkthroughActive: true, isZenMode: true, activeView: 'quiz' });
    h.render({ lessonMapSurface: 'map' });
    expect(h.calls.exitLessonWalkthrough).toHaveBeenCalledWith({ returnToMap: false });
    expect(h.calls.setIsZenMode).toHaveBeenLastCalledWith(false);
  });
  it('leaves Focus mode alone while a resource is on screen, or outside the Lesson Map', () => {
    const viewing = makeHost({ lessonMapSurface: 'map', activeView: 'simplified' });
    viewing.render({ lessonMapSurface: 'viewer', isZenMode: true });
    viewing.render({ isZenMode: true, activeView: 'quiz' });
    expect(viewing.calls.setIsZenMode).not.toHaveBeenCalled();
    const fullWorkspace = makeHost({ lessonMapMode: false, lessonMapSurface: 'viewer', isZenMode: true });
    fullWorkspace.render({ lessonMapSurface: 'map' });
    expect(fullWorkspace.calls.setIsZenMode).not.toHaveBeenCalled();
  });

  it('a viewer left with nothing to show goes back to the map', () => {
    const deleted = makeHost({ lessonMapSurface: 'viewer', activeView: 'simplified' });
    deleted.render({ activeView: 'input' });
    expect(deleted.calls.setLessonMapSurface).toHaveBeenCalledWith('map');
    const sourceClosed = makeHost({ lessonMapSurface: 'viewer', activeView: 'input', sourceViewOpen: true });
    sourceClosed.render({ sourceViewOpen: false });
    expect(sourceClosed.calls.setLessonMapSurface).toHaveBeenCalledWith('map');
  });
  it('does not pull the viewer away while something is opening, loading or showing the source', () => {
    const opening = makeHost({ lessonMapSurface: 'map', activeView: 'input' });
    opening.render({ lessonMapSurface: 'viewer' });
    opening.render({ activeView: 'word-sounds-generator' });
    expect(opening.calls.setLessonMapSurface).not.toHaveBeenCalled();
    const source = makeHost({ lessonMapSurface: 'map', activeView: 'simplified' });
    source.render({ lessonMapSurface: 'viewer', activeView: 'input', sourceViewOpen: true });
    expect(source.calls.setLessonMapSurface).not.toHaveBeenCalled();
    const generating = makeHost({ lessonMapSurface: 'viewer', activeView: 'simplified' });
    generating.render({ activeView: 'input', isProcessing: true });
    expect(generating.calls.setLessonMapSurface).not.toHaveBeenCalled();
    const fullWorkspace = makeHost({ lessonMapMode: false, lessonMapSurface: 'viewer', activeView: 'simplified' });
    fullWorkspace.render({ activeView: 'input' });
    expect(fullWorkspace.calls.setLessonMapSurface).not.toHaveBeenCalled();
  });

  it.each([
    ['Family', { isParentMode: true }],
    ['self-study', { isIndependentMode: true }],
  ])('the header button opens the map from the %s dashboard instead of silently switching it off', (_, role) => {
    const h = makeHost({ ...role, activeView: 'dashboard', lessonMapMode: true });
    const update = h.toggle();
    expect(h.calls.setActiveView).toHaveBeenCalledWith('input');
    expect(update(true)).toBe(true);
    expect(update(false)).toBe(true);
    expect(h.calls.setLessonMapSurface).toHaveBeenCalledWith('map');
  });
  it('still toggles for a teacher, whose dashboard keeps the workspace mounted', () => {
    const h = makeHost({ activeView: 'dashboard' });
    const update = h.toggle();
    expect(h.calls.setActiveView).not.toHaveBeenCalled();
    expect(update(true)).toBe(false);
    expect(update(false)).toBe(true);
  });
  it('shows the header button as "open the map" while the dashboard hides it', () => {
    expect(host).toContain('lessonMapMode={lessonMapMode && !_lmHiddenByDashboard}');
  });
  it('declares every state the new effects read before them', () => {
    // Dependency arrays and render-time expressions are read during render: a later `const` would throw.
    const at = host.indexOf(START);
    // Focus now combines the manual setting with the learner's current activity and dismissal.
    const focus = host.indexOf('const isZenMode =');
    for (const input of ['const [manualZenMode,', 'const studentActivityFocus =', 'const [studentFocusDismissed,']) {
      const declared = host.indexOf(input);
      expect(declared, input).toBeGreaterThan(-1);
      expect(declared, input).toBeLessThan(focus);
    }
    expect(focus).toBeLessThan(at);
    for (const decl of ['const [sourceViewOpen,', 'const [isProcessing,', 'const [isGeneratingSource,', 'const [walkthroughActive,', 'const [activeView,', 'const [isParentMode,', 'const [isIndependentMode,', 'const [lessonMapSurface,']) {
      const declared = host.indexOf(decl);
      expect(declared, decl).toBeGreaterThan(-1);
      expect(declared, decl).toBeLessThan(at);
    }
  });
});

describe('opening a resource from anywhere shows it instead of leaving it behind the map', () => {
  const code = slice(host, '  const handleRestoreView = (item, options = {}) => {', '  // BEGIN LEARNING_WEB_RESOURCE_OPEN_BRIDGE');
  function open({ lessonMapMode, result, quiet = 0 }) {
    const setLessonMapSurface = vi.fn();
    const restore = run(code, {
      supportDraftSessionRef: { current: null },
      requestReadingSupportTransition: vi.fn(),
      window: { AlloModules: { MiscHandlers: { handleRestoreView: () => result } } },
      _alloMiscHandlersDeps: () => ({}),
      pendingQrAssignmentOpenGenerationRef: { current: 0 },
      setPendingQrAssignmentResource: vi.fn(),
      handleOpenHistoryResource: vi.fn(),
      lessonMapMode, setLessonMapSurface, lessonMapNavRef: { current: { own: 0, quiet } },
    }, 'handleRestoreView');
    restore({ id: 'r1', type: 'quiz' });
    return setLessonMapSurface;
  }
  it('switches the Lesson Map to the viewer after a successful open', () => {
    expect(open({ lessonMapMode: true, result: undefined })).toHaveBeenCalledWith('viewer');
  });
  it('stays put when the open was refused or the Lesson Map is off', () => {
    expect(open({ lessonMapMode: true, result: false })).not.toHaveBeenCalled();
    expect(open({ lessonMapMode: false, result: undefined })).not.toHaveBeenCalled();
  });
  it('a resource re-opened by a project load or workspace restore leaves the map up', () => {
    expect(open({ lessonMapMode: true, result: undefined, quiet: 1 })).not.toHaveBeenCalled();
  });
});

describe('Lesson Map workspace actions', () => {
  const compiled = fs.readFileSync('view_lesson_map_module.js', 'utf8');
  const binding = slice(host, '...View.createWorkspaceActions({', '                      onOpenWordSounds:');
  function setup(overrides = {}) {
    const win = { React: {}, __alloLazyMathFluency: vi.fn(), __alloPromoteModule: vi.fn() };
    const fetch = vi.fn();
    const storage = { setItem: vi.fn() };
    new Function('window', 'fetch', 'localStorage', compiled)(win, fetch, storage);
    const env = {
      View: win.AlloModules.LessonMapView, gradeLevel: '4th Grade', t: () => '', inputText: '',
      _isCanvasEnv: false, showUDLGuide: false, isExecutingBlueprint: false,
      ...overrides,
    };
    const deps = new Proxy(env, {
      has: () => true,
      get: (obj, key) => typeof key === 'string' ? (obj[key] ??= vi.fn()) : undefined,
    });
    const actions = new Function('env', 'with (env) { return {' + binding + '}; }')(deps);
    return { actions, env, win, storage, fetch };
  }

  it('reports a missing or rejected example without navigating away', async () => {
    const { actions, env, fetch } = setup({ _isCanvasEnv: true, loadProjectFromJson: vi.fn().mockResolvedValue({ success: false }) });
    fetch.mockRejectedValueOnce(Error('offline')).mockResolvedValueOnce({ ok: true, json: async () => ({ history: [] }) });
    expect(await actions.onLoadFinishedExample()).toEqual({ ok: false });
    expect(await actions.onLoadFinishedExample()).toEqual({ ok: false });
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(env.loadProjectFromJson).toHaveBeenCalledOnce();
    expect(env.setLessonMapSurface).not.toHaveBeenCalled();
  });

  it('loads the teacher example with the source check and returns to the map', async () => {
    const { actions, env, fetch } = setup({ loadProjectFromJson: vi.fn().mockResolvedValue({ success: true }) });
    const pack = { sampleSourceCheck: { type: 'analysis' }, history: [{ type: 'simplified', data: 'sample passage' }] };
    fetch.mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true, json: async () => pack });
    expect(await actions.onLoadFinishedExample()).toEqual({ ok: true });
    expect(fetch).toHaveBeenLastCalledWith('../allopacks/current/photosynthesis_grade7.allopack.json', { credentials: 'omit', referrerPolicy: 'no-referrer' });
    expect(env.loadProjectFromJson).toHaveBeenCalledWith({ ...pack, history: [pack.sampleSourceCheck, ...pack.history] }, 'Photosynthesis is ready. Choose an activity to preview it.');
    expect(env.addToast).not.toHaveBeenCalled();
    expect(env.setInputText).toHaveBeenCalledWith('sample passage');
    expect(env.setLessonMapSurface).toHaveBeenCalledWith('map');
  });

  it.each([['onLaunchMathFluency', 'math-fluency-probe'], ['onLaunchFluencyMaze', 'math-fluency-maze']])('opens %s with matching history and viewer state', (key, type) => {
    const { actions, env, win } = setup();
    actions[key]();
    expect(win.__alloLazyMathFluency).toHaveBeenCalledOnce();
    const [item] = env.setHistory.mock.calls[0][0]([]);
    expect(item).toMatchObject({ type, config: { grade: env.gradeLevel } });
    expect(env.setGeneratedContent).toHaveBeenCalledWith({ type, id: item.id, data: item.data, config: item.config });
    expect(env.setActiveView).toHaveBeenCalledWith(type);
    expect(env.setLessonMapSurface).toHaveBeenCalledWith('viewer');
  });

  it('waits for a real reader open before leaving the map, even with nonempty input', () => {
    const { actions, env } = setup({ inputText: 'Read this.' });
    actions.onReadOriginal();
    expect(env.setLessonMapSurface).not.toHaveBeenCalled();
    const [source, { onOpened }] = env.handleReadOriginal.mock.calls[0];
    expect(source).toBeNull();
    onOpened();
    expect(env.setLessonMapSurface).toHaveBeenCalledWith('viewer');
  });

  it('respects empty reading input and workspace preferences', () => {
    const { actions, env, storage } = setup();
    actions.onReadOriginal();
    expect(env.handleReadOriginal).toHaveBeenCalledOnce();
    expect(env.setLessonMapSurface).not.toHaveBeenCalled();
    actions.onExitToFullWorkspace();
    expect(env.setLessonMapMode).toHaveBeenCalledWith(false);
    expect(storage.setItem).toHaveBeenCalledWith('alloflow_teacher_workspace', 'full');
  });

  it('preserves reviewed execution, preview and cancellation guards', () => {
    const { actions, env, win } = setup({ activeBlueprint: { title: 'Animals' } });
    actions.blueprint.onExecute();
    expect(env.handleExecuteBlueprint).toHaveBeenCalledOnce();
    win.AlloModules.UdlChat = { supportsReviewedBlueprintExecution: true };
    actions.blueprint.onExecute();
    expect(env.handleSendUDLMessage).toHaveBeenCalledWith({ action: 'command-approved-blueprint', blueprint: env.activeBlueprint });
    actions.blueprint.onPreviewStep(3);
    expect(env.setShowUDLGuide).toHaveBeenCalledWith(true);
    expect(env.handlePreviewBlueprintStep).toHaveBeenCalledWith(3);
    actions.blueprint.onCancel();
    expect(env.archiveLivePlan).toHaveBeenCalledBefore(env.setActiveBlueprint);
    const busy = setup({ isExecutingBlueprint: true });
    busy.actions.blueprint.onCancel();
    expect(busy.env.setActiveBlueprint).not.toHaveBeenCalled();
  });
});

describe('AlloBot chat crisis gate sees Blueprint text sent as an object', () => {
  const code = slice(chat, 'const _UDL_CRITICAL_SAFETY_CATS', 'const _generateStandardChatResponse');
  const api = run(code, { window: {} }, '{ gate: _runUdlLearnerCrisisGate, text: _udlBlueprintActionText }');
  const learner = () => ({ isIndependentMode: true, setUdlMessages: vi.fn(), setUdlInput: vi.fn() });

  it('reads the focus of a create request and the instruction of a revise request', () => {
    expect(api.text({ action: 'lesson-map-create-blueprint', focus: 'more visuals' })).toBe('more visuals');
    expect(api.text({ action: 'lesson-map-revise-blueprint', instruction: 'swap the quiz' })).toBe('swap the quiz');
    expect(api.text({ action: 'command-choice', value: 'x' })).toBe('');
    expect(api.text(null)).toBe('');
  });
  it('pauses a learner whose Blueprint focus or refinement is a crisis disclosure', () => {
    for (const input of [
      { action: 'lesson-map-create-blueprint', focus: 'I want to kill myself' },
      { action: 'lesson-map-revise-blueprint', instruction: 'i want to kill myself' },
    ]) {
      const deps = learner();
      expect(api.gate(api.text(input), deps).blocked).toBe(true);
      expect(deps.setUdlMessages).toHaveBeenCalled();
    }
    expect(api.gate(api.text({ action: 'lesson-map-create-blueprint', focus: 'more visuals' }), learner()).blocked).toBe(false);
  });
  it('both chat entry points pass object requests through that reader', () => {
    const send = slice(chat, 'const handleSendUDLMessage = async', '_handleStoreRecognitionBoundary');
    expect(send).toContain('(manualText == null ? deps?.udlInput : _udlBlueprintActionText(manualText))');
    const plan = slice(chat, 'async function planAndSendUdlMessage', '_isApprovedBlueprintAction');
    expect(plan).toContain(": _udlBlueprintActionText(recognitionCandidate));");
  });
});

describe('header Lesson Map button', () => {
  it('names its action and no longer also claims a pressed state', () => {
    const marker = '"data-header-lesson-map-toggle": ""';
    const first = headerModule.indexOf(marker);
    const second = headerModule.indexOf(marker, first + 1);
    expect(first).toBeGreaterThan(-1);
    expect(second).toBeGreaterThan(first);
    for (const at of [first, second]) {
      const block = headerModule.slice(at - 400, at + 900);
      expect(block).toContain('Switch to Full Workspace');
      expect(block).not.toContain('aria-pressed');
    }
  });
});

describe('one rule decides when the viewer replaces the Lesson Map', () => {
  const setterCode = slice(host, '  const setActiveView = useCallback((value, generationOwner = null) => {', '  const [showReadThisPage, setShowReadThisPage]');
  const ruleCode = slice(host, "  // The map's own builds (own) and project loads (quiet) keep the map;", '  // A screen change that unmounts the focused control drops focus');

  function setup({ lessonMapMode = true } = {}) {
    const state = { view: 'input', surface: 'map' };
    const ctx = {
      useRef: value => ({ current: value }),
      useCallback: fn => fn,
      generationViewOwnerRef: { current: null },
      generationDisplayStateRef: { current: { view: 'input' } },
      supportDraftSessionRef: { current: null },
      requestReadingSupportTransition: fn => fn(),
      _setActiveView: update => { state.view = typeof update === 'function' ? update(state.view) : update; },
    };
    const first = run(setterCode, ctx, '{ setActiveView }');
    const second = run(ruleCode, {
      useRef: ctx.useRef,
      generationDisplayStateRef: ctx.generationDisplayStateRef,
      lessonMapMode,
      setLessonMapSurface: value => { state.surface = value; },
    }, '{ _lmKeepMap, lessonMapNavRef }');
    return { state, ctx, nav: second.lessonMapNavRef.current, setActiveView: first.setActiveView, keepMap: second._lmKeepMap };
  }
  const settle = () => new Promise(resolve => setTimeout(resolve, 0));

  it('a view opened from anywhere while the map is up shows the viewer', () => {
    for (const view of ['image', 'quiz', 'word-sounds-generator', 'adventure']) {
      const app = setup();
      app.setActiveView(view);
      expect(app.state.view).toBe(view);
      expect(app.state.surface).toBe('viewer');
    }
  });
  it('closing a view, an updater call, or the dashboard overlay does not pull the map away', () => {
    const app = setup();
    app.setActiveView('input');
    app.setActiveView(null);
    app.setActiveView(previous => previous);
    app.setActiveView('dashboard');
    expect(app.state.surface).toBe('map');
  });
  it('does nothing outside the Lesson Map', () => {
    const app = setup({ lessonMapMode: false });
    app.setActiveView('quiz');
    expect(app.ctx.generationDisplayStateRef.current.showPane).toBeNull();
    expect(app.state.surface).toBe('map');
  });
  it('a generation result from outside the map shows the viewer; a stale one is ignored entirely', () => {
    const app = setup();
    const owner = {};
    app.ctx.generationViewOwnerRef.current = owner;
    app.setActiveView('quiz', {});
    expect(app.state.view).toBe('input');
    expect(app.state.surface).toBe('map');
    app.setActiveView('quiz', owner);
    expect(app.state.view).toBe('quiz');
    expect(app.state.surface).toBe('viewer');
  });
  it("the map's own build keeps the map up until the build has finished", async () => {
    const app = setup();
    let finish;
    const build = app.keepMap('own', () => new Promise(resolve => { finish = resolve; }));
    const running = build('quiz');
    app.setActiveView('quiz');
    expect(app.state.surface).toBe('map');
    expect(app.nav.own).toBe(1);
    finish('done');
    expect(await running).toBe('done');
    await settle();
    expect(app.nav.own).toBe(0);
    app.setActiveView('glossary');
    expect(app.state.surface).toBe('viewer');
  });
  it('a build that throws or rejects still releases the map', async () => {
    const app = setup();
    expect(() => app.keepMap('own', () => { throw new Error('boom'); })()).toThrow('boom');
    expect(app.nav.own).toBe(0);
    await app.keepMap('own', () => Promise.reject(new Error('later')))().catch(() => {});
    await settle();
    expect(app.nav.own).toBe(0);
  });
  it('a project load stays quiet until its completion settles, then a short while longer', async () => {
    vi.useFakeTimers();
    try {
      const app = setup();
      let applied;
      const load = app.keepMap('quiet', () => ({ completion: new Promise(resolve => { applied = resolve; }) }), 300);
      load({ target: { files: [] } });
      app.setActiveView('simplified');
      expect(app.state.surface).toBe('map');
      applied({ success: true });
      await vi.advanceTimersByTimeAsync(0);
      // The loader restores the open resource on a zero-delay timer after completion.
      app.setActiveView('glossary');
      expect(app.state.surface).toBe('map');
      expect(app.nav.quiet).toBe(1);
      await vi.advanceTimersByTimeAsync(300);
      expect(app.nav.quiet).toBe(0);
      app.setActiveView('quiz');
      expect(app.state.surface).toBe('viewer');
    } finally { vi.useRealTimers(); }
  });
  it('the host wires the rule to the map build, the Blueprint run and both loaders', () => {
    expect(host).toContain("callGemini, handleGenerate: _lmKeepMap('own', handleGenerate), handleGenerateSource,");
    expect(host).toContain("await _lmKeepMap('own', deps => _m.handleExecuteBlueprint(deps))(");
    // Every way the shell hands out the project loader goes through the quiet wrapper.
    expect(host).toContain("const handleLoadProjectKeepMap = _lmKeepMap('quiet', handleLoadProject, 300);");
    expect(host).toContain('get handleLoadProject() { return handleLoadProjectKeepMap; }');
    expect(sidebarView(host, 'WorkspaceHistory')).toContain('handleLoadProject={handleLoadProjectKeepMap}');
    expect(host).toContain('onChange={handleLoadProjectKeepMap}');
    expect(host).not.toMatch(/[={(] ?handleLoadProject[})]/);
    expect(host).toContain("const restoreCanvasWorkspaceSnapshotKeepMap = _lmKeepMap('quiet', restoreCanvasWorkspaceSnapshot, 300);");
    expect(host).toContain('await restoreCanvasWorkspaceSnapshotKeepMap(snapshot)');
    expect(host).toContain('restoreCanvasWorkspaceSnapshot: restoreCanvasWorkspaceSnapshotKeepMap,');
    // The delegate lines themselves stay in their plain shape: other suites inline thin wrappers by that shape.
    expect(host).toContain('const handleLoadProject = (...__a) => _alloHostHandlers().handleLoadProject(...__a);');
    expect(host).toContain('const restoreCanvasWorkspaceSnapshot = async (...__a) => _alloHostHandlers().restoreCanvasWorkspaceSnapshot(...__a);');
    // The ref is declared before the setter that reads it, and the helper before its first use.
    expect(host.indexOf('const generationDisplayStateRef = useRef(')).toBeLessThan(host.indexOf('const setActiveView = useCallback('));
    expect(host.indexOf('const lessonMapNavRef = useRef(')).toBeLessThan(host.indexOf('const _lmKeepMap = '));
    expect(host).toContain("if (result !== false && lessonMapMode && !lessonMapNavRef.current.quiet) setLessonMapSurface('viewer');");
    expect(host.indexOf('const _lmKeepMap = ')).toBeLessThan(host.indexOf("_lmKeepMap('quiet'"));
    expect(host.indexOf('const _lmKeepMap = ')).toBeLessThan(host.indexOf("_lmKeepMap('own'"));
  });
});
