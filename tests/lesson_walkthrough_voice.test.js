import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync as readSourceFile } from './helpers/host_source.js';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, host, root, AC, LiveRun;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('allo_commands_module.js');
  loadAlloModule('view_live_lesson_run_module.js');
  AC = window.AlloModules.AlloCommands;
  LiveRun = window.AlloModules.LiveLessonRun;
  if (!AC || !LiveRun) throw new Error('Required modules failed to load');
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
});

function mount(Component, props = {}) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(React.createElement(Component, props)); });
  return host;
}

describe('Spoken Lesson Walkthrough sequence & transition helpers (LiveLessonRun reuse)', () => {
  const sampleHistory = [
    { id: 'r-read', type: 'simplified', title: 'Photosynthesis Reading', gradeLevel: '5th Grade', language: 'Spanish', data: { text: 'Plants turn sunlight into glucose using chlorophyll. Oxygen is released.' } },
    { id: 'r-plan', type: 'lesson-plan', title: 'Teacher UDL Plan', gradeLevel: '5th Grade', data: { summary: 'Warm-up, modeling, guided practice.' } },
    { id: 'r-gloss', type: 'glossary', title: 'Key Vocabulary', gradeLevel: '5th Grade', data: { terms: [{ term: 'Chlorophyll' }, { term: 'Stomata' }] } },
    { id: 'r-quiz', type: 'quiz', title: 'Exit Ticket', gradeLevel: '5th Grade', data: { questions: [{ q: 'Q1' }, { q: 'Q2' }, { q: 'Q3' }] } },
  ];
  const studentSafeFilter = items => items.filter(it => it.type !== 'lesson-plan');

  it('binds navigation, teacher controls and auto-preview to the latest host state', () => {
    const hostSource = readSourceFile('AlloFlowANTI.txt', 'utf8');
    expect(hostSource).toContain('React.createElement(StageBar, StageBar.createHostProps({');
    const steps = LiveRun.buildWalkthroughSequence(sampleHistory, studentSafeFilter);
    const state = {
      _getWalkthroughSteps: all => all ? sampleHistory.map(s => ({ ...s, studentSafe: s.type !== 'lesson-plan' })) : steps,
      walkthroughIndex: 1, isTeacherMode: true, alloVoiceActive: false,
      navigateWalkthrough: vi.fn(), walkthroughAutoPlayRef: { current: false },
      setWalkthroughAutoPlay: vi.fn(), scheduleWalkthroughAutoAdvance: vi.fn(),
      exitLessonWalkthrough: vi.fn(), setShowSessionStartOptions: vi.fn(),
    };
    const controls = LiveRun.LessonWalkthroughStageBar.createHostProps(state);
    expect(controls.hasTeacherOnlySteps).toBe(true);
    controls.onNext();
    expect(state.navigateWalkthrough).toHaveBeenCalledWith(2, { stepsOverride: steps, speakViaLoop: false });
    controls.onToggleAutoPlay();
    expect(state.walkthroughAutoPlayRef.current).toBe(true);
    expect(state.setWalkthroughAutoPlay).toHaveBeenCalledWith(true);
    expect(state.scheduleWalkthroughAutoAdvance).toHaveBeenCalledWith(2500);
    controls.onTeachLive();
    expect(state.exitLessonWalkthrough).toHaveBeenCalledWith({ returnToMap: false });
    expect(state.setShowSessionStartOptions).toHaveBeenCalledWith(true);
    const learner = LiveRun.LessonWalkthroughStageBar.createHostProps({ ...state, isIndependentMode: true, walkthroughIndex: 99 });
    expect(learner.currentIndex).toBe(steps.length - 1);
    expect(learner.onTeachLive).toBeNull();
    expect(learner.onToggleStudentViewOnly).toBeNull();
  });

  it('builds student-safe sequence by default and tags teacher-only items privately when requested', () => {
    const safeOnly = LiveRun.buildWalkthroughSequence(sampleHistory, studentSafeFilter);
    expect(safeOnly.map(s => s.id)).toEqual(['r-read', 'r-gloss', 'r-quiz']);
    expect(safeOnly.every(s => s.studentSafe === true)).toBe(true);

    const withTeacher = LiveRun.buildWalkthroughSequence(sampleHistory, studentSafeFilter, { includeTeacherResources: true });
    expect(withTeacher.map(s => s.id)).toEqual(['r-read', 'r-plan', 'r-gloss', 'r-quiz']);
    expect(withTeacher[1].studentSafe).toBe(false);
    expect(withTeacher[0].studentSafe).toBe(true);
  });

  it('narrates transitions using private presenter cues first, then teaching script, then auto-summary', () => {
    const withTeacher = LiveRun.buildWalkthroughSequence(sampleHistory, studentSafeFilter, { includeTeacherResources: true });

    const step1 = LiveRun.buildWalkthroughTransitionNarration(withTeacher[0], 0, 4, {
      presenterCuesByResourceId: { 'r-read': { sayAsk: 'Ask students what plants need to grow.', nextMove: 'Pair-share for 2 minutes.' } },
    });
    expect(step1).toContain('Step 1 of 4: Photosynthesis Reading (5th Grade, Spanish).');
    expect(step1).toContain('Transition cue: Ask students what plants need to grow.');
    expect(step1).toContain('Next move: Pair-share for 2 minutes.');
    expect(step1).toContain('Say read this');

    const step2 = LiveRun.buildWalkthroughTransitionNarration(withTeacher[1], 1, 4, {});
    expect(step2).toContain('Teacher-only resource, not shown to students.');

    const step3 = LiveRun.buildWalkthroughTransitionNarration(withTeacher[2], 2, 4, {});
    expect(step3).toContain('2 vocabulary terms.');

    const step4 = LiveRun.buildWalkthroughTransitionNarration(withTeacher[3], 3, 4, {});
    expect(step4).toContain('3 questions.');
    expect(step4).toContain('last step');
  });

  it('renders LessonWalkthroughStageBar with private cue editor for teachers and hides cue controls for non-teachers', () => {
    const steps = LiveRun.buildWalkthroughSequence(sampleHistory, studentSafeFilter);
    const onNext = vi.fn();
    const onPrev = vi.fn();
    const onReadAloud = vi.fn();
    const onExit = vi.fn();
    const onChangePresenterCue = vi.fn();

    mount(LiveRun.LessonWalkthroughStageBar, {
      steps,
      currentIndex: 0,
      presenterCuesByResourceId: { 'r-read': { sayAsk: 'Start with a quick visual check.' } },
      onChangePresenterCue,
      onPrev,
      onNext,
      onReadAloud,
      onExit,
      isTeacher: true,
    });

    expect(host.querySelector('[data-lesson-walkthrough-bar="true"]')).toBeTruthy();
    expect(host.textContent).toContain('Private Preview · 1/3');
    expect(host.textContent).toContain('Start with a quick visual check.');
    expect(host.querySelector('[data-walkthrough-cue-toggle="true"]')).toBeTruthy();
    expect(host.querySelector('[data-walkthrough-prev="true"]').disabled).toBe(true);
    expect(host.querySelector('[data-walkthrough-next="true"]').disabled).toBe(false);

    // Non-teacher (parent / independent) omits teacher-only private cue editor
    act(() => root.unmount());
    root = null;
    mount(LiveRun.LessonWalkthroughStageBar, { steps, currentIndex: 1, onPrev, onNext, onExit, isTeacher: false });
    expect(host.querySelector('[data-walkthrough-cue-toggle="true"]')).toBeNull();
  });
});

describe('lesson-walkthrough semantic command scope (priority 65) & safety invariants', () => {
  it('supports stepping, jumping, reading, cues, edit-in-flow, confirmation-gated regenerate, and exit', async () => {
    let idx = 0;
    let active = true;
    const invoke = vi.fn(async (action, params) => {
      if (action === 'next') { idx += 1; return `Step ${idx + 1} of 3.`; }
      if (action === 'previous') { idx -= 1; return `Step ${idx + 1} of 3.`; }
      if (action === 'jump') { idx = (params.position || 1) - 1; return `Jumped to step ${idx + 1}.`; }
      if (action === 'read') return { ok: true, suppressVoiceReply: true, narration: '' };
      if (action === 'set_cue') return `Saved cue: ${params.text}`;
      if (action === 'tweak_current') return `Adjusted to ${params.grade || params.language}.`;
      if (action === 'regenerate_current') return 'Regenerated current resource.';
      if (action === 'deliver') return `Opened ${params.destination}.`;
      if (action === 'exit') { active = false; return 'Exited private lesson preview.'; }
      return false;
    });

    const unregister = AC.registerCommandScope(AC.createLessonWalkthroughCommandAdapter({
      id: 'lesson-walkthrough-test',
      priority: 65,
      getState: () => ({ active, index: idx, total: 3, currentTitle: 'Reading', currentType: 'simplified', audience: 'teacher' }),
      invoke,
    }));

    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true, commandAudience: 'teacher' }), { channel: 'voice' });

      const nextRes = await kernel.handleUtterance('next step', { channel: 'voice' });
      expect((nextRes.pending ? await nextRes.completion : nextRes).narration).toBe('Step 2 of 3.');

      const jumpRes = await kernel.handleUtterance('jump to step 3', { channel: 'voice' });
      expect((jumpRes.pending ? await jumpRes.completion : jumpRes).narration).toBe('Jumped to step 3.');

      const cueRes = await kernel.handleUtterance('add presenter cue ask learners to trace the chlorophyll diagram', { channel: 'voice' });
      expect((cueRes.pending ? await cueRes.completion : cueRes).narration).toContain('ask learners to trace the chlorophyll diagram');

      const tweakRes = await kernel.handleUtterance('make this 3rd grade', { channel: 'voice' });
      expect((tweakRes.pending ? await tweakRes.completion : tweakRes).narration).toContain('3rd grade');

      // Regenerate MUST require spoken confirmation first
      const regenPrompt = await kernel.handleUtterance('regenerate this resource', { channel: 'voice' });
      expect(regenPrompt.confirmationRequired).toBe(true);
      expect(invoke).not.toHaveBeenCalledWith('regenerate_current', expect.anything(), expect.anything());
      const regenConfirm = await kernel.handleUtterance('yes', { channel: 'voice' });
      expect((regenConfirm.pending ? await regenConfirm.completion : regenConfirm).narration).toBe('Regenerated current resource.');

      const exitRes = await kernel.handleUtterance('exit preview', { channel: 'voice' });
      expect((exitRes.pending ? await exitRes.completion : exitRes).narration).toBe('Exited private lesson preview.');
      expect(active).toBe(false);
    } finally {
      unregister();
    }
  });

  it('enforces suppressLiveFollow: true in AlloFlowANTI walkthrough navigation and zero .click() in walkthrough adapter', () => {
    const anti = readSourceFile('AlloFlowANTI.txt', 'utf8');
    const navStart = indexOfOrThrow(anti, 'const navigateWalkthrough =', { file: 'AlloFlowANTI.txt' });
    const navEnd = indexOfOrThrow(anti, 'const startLessonWalkthrough =', { from: navStart, file: 'AlloFlowANTI.txt' });
    expect(navStart).toBeGreaterThan(0);
    expect(navEnd).toBeGreaterThan(navStart);
    expect(anti.slice(navStart, navEnd)).toContain('handleRestoreView(step, { suppressLiveFollow: true })');

    const cmdSrc = readSourceFile('allo_commands_source.jsx', 'utf8');
    expect(sliceBetween(cmdSrc, 'function createLessonWalkthroughCommandAdapter', 'function _listActiveCommandScopeRegistrations', { file: 'allo_commands_source.jsx' })).not.toMatch(/\.click\s*\(/);
  });

  it('keeps announceProgress silent when voice loop is inactive or paused', () => {
    const loop = AC.createVoiceLoop(() => ({ voiceSpeakReplies: true }));
    expect(typeof loop.announceProgress).toBe('function');
    expect(loop.announceProgress('Step 1 ready')).toBe(false);
  });

  it('parses Auto-Preview, background build stop, share review, Spanish aliases, and leaves Read This Page commands unshadowed', async () => {
    const invoke = vi.fn(async (action, params) => ({ ok: true, narration: `${action}:${JSON.stringify(params || {})}` }));
    const adapter = AC.createLessonWalkthroughCommandAdapter({
      id: 'lesson-walkthrough',
      priority: 65,
      getState: () => ({ active: true, index: 0, total: 3, audience: 'teacher', autoPlay: false, backgroundBuildRunning: true }),
      invoke,
    });

    expect(adapter.parse('play walkthrough')).toEqual({ commandId: 'walkthrough_autoplay', params: { mode: 'start' } });
    expect(adapter.parse('pause walkthrough')).toEqual({ commandId: 'walkthrough_autoplay', params: { mode: 'pause' } });
    expect(adapter.parse('reproducir la vista previa')).toEqual({ commandId: 'walkthrough_autoplay', params: { mode: 'start' } });
    expect(adapter.parse('stop building')).toEqual({ commandId: 'walkthrough_stop_build', params: {} });
    expect(adapter.parse('share assignment')).toEqual({ commandId: 'walkthrough_deliver', params: { destination: 'share' } });
    expect(adapter.parse('siguiente paso')).toEqual({ commandId: 'walkthrough_next', params: {} });
    expect(adapter.parse('paso anterior')).toEqual({ commandId: 'walkthrough_previous', params: {} });
    expect(adapter.parse('salir de la vista previa')).toEqual({ commandId: 'walkthrough_exit', params: {} });
    // Read This Page controls must pass through cleanly to global commands
    expect(adapter.parse('pause reading')).toBeNull();
    expect(adapter.parse('stop reading')).toBeNull();
    expect(adapter.parse('resume reading')).toBeNull();
  });

  it('renders Auto-Preview, Teacher-only Teach Live, background build pill, keyboard nav, and voice strip on LessonWalkthroughStageBar', () => {
    const onNext = vi.fn();
    const onPrev = vi.fn();
    const onExit = vi.fn();
    const onToggleAutoPlay = vi.fn();
    const onTeachLive = vi.fn();
    const onStopBackgroundBuild = vi.fn();
    const steps = [
      { id: 'r1', type: 'simplified', title: 'Step One' },
      { id: 'r2', type: 'quiz', title: 'Step Two' },
    ];

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      act(() => {
        root.render(React.createElement(LiveRun.LessonWalkthroughStageBar, {
          steps,
          currentIndex: 0,
          onNext,
          onPrev,
          onExit,
          autoPlayActive: false,
          onToggleAutoPlay,
          onTeachLive,
          backgroundBuildProgress: { running: true, completedCount: 1, totalCount: 3 },
          onStopBackgroundBuild,
          alloVoiceActive: true,
          voiceWhisperAvailable: true,
          lastVoiceNarration: 'Step 1 of 2: Step One.',
          onToggleVoiceStandby: vi.fn(),
          onVoiceQuickCommand: vi.fn(),
          isTeacher: true,
        }));
      });

      expect(host.querySelector('[data-walkthrough-autoplay="true"]')).toBeTruthy();
      expect(host.querySelector('[data-walkthrough-teach-live="true"]')).toBeTruthy();
      expect(host.querySelector('[data-walkthrough-bg-build="true"]')).toBeTruthy();
      expect(host.querySelector('[data-walkthrough-voice-strip="true"]')).toBeTruthy();

      act(() => host.querySelector('[data-walkthrough-autoplay="true"]').click());
      expect(onToggleAutoPlay).toHaveBeenCalledOnce();
      act(() => host.querySelector('[data-walkthrough-teach-live="true"]').click());
      expect(onTeachLive).toHaveBeenCalledOnce();
      act(() => host.querySelector('[data-walkthrough-stop-bg="true"]').click());
      expect(onStopBackgroundBuild).toHaveBeenCalledOnce();

      // ArrowRight advances; Escape exits
      act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
      expect(onNext).toHaveBeenCalledOnce();
      act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
      expect(onExit).toHaveBeenCalledOnce();
    } finally {
      act(() => root.unmount());
      host.remove();
    }
  });

  it('builds spoken readiness summaries and supports readiness check, cue review/clear, first/last jump, and confirmed step removal', async () => {
    const steps = [
      { id: 'r1', type: 'simplified', title: 'Photosynthesis Reading', gradeLevel: '5th Grade', language: 'Spanish', studentSafe: true },
      { id: 'r2', type: 'quiz', title: 'Exit Check', gradeLevel: '5th Grade', language: 'English', studentSafe: true },
      { id: 'r3', type: 'lesson-plan', title: 'Teacher Guide', studentSafe: false },
    ];
    const cues = { r1: { sayAsk: 'Ask what plants need to grow.', nextMove: 'Open vocabulary cards.' } };

    const teacherReady = LiveRun.buildWalkthroughReadinessSummary(steps, cues, { isTeacher: true });
    expect(teacherReady).toContain('3 steps ready');
    expect(teacherReady).toContain('2 student-facing and 1 teacher-only');
    expect(teacherReady).toContain('1 step has private presenter cues');
    expect(teacherReady).toContain('5th Grade');
    expect(teacherReady).toContain('Spanish');
    expect(teacherReady).toContain('teach live');

    const familyReady = LiveRun.buildWalkthroughReadinessSummary(steps.slice(0, 2), cues, { isTeacher: false });
    expect(familyReady).toContain('2 steps ready');
    expect(familyReady).not.toContain('teach live');
    expect(familyReady).not.toContain('presenter cues');

    const invoke = vi.fn(async (action, params) => ({ ok: true, narration: `${action}:${JSON.stringify(params || {})}` }));
    const unregister = AC.registerCommandScope(AC.createLessonWalkthroughCommandAdapter({
      id: 'lesson-walkthrough-phase6',
      priority: 65,
      getState: () => ({ active: true, index: 1, total: 3, audience: 'teacher' }),
      invoke,
    }));

    try {
      const kernel = AC.createCommandKernel(() => ({ walkthroughActive: true, isTeacherMode: true, commandAudience: 'teacher' }), { channel: 'voice' });

      const readyRes = await kernel.handleUtterance('readiness check', { channel: 'voice' });
      expect((readyRes.pending ? await readyRes.completion : readyRes).narration).toBe('readiness_check:{}');

      const cuesRes = await kernel.handleUtterance('read all cues', { channel: 'voice' });
      expect((cuesRes.pending ? await cuesRes.completion : cuesRes).narration).toBe('list_cues:{}');

      const clearCueRes = await kernel.handleUtterance('clear cue', { channel: 'voice' });
      expect((clearCueRes.pending ? await clearCueRes.completion : clearCueRes).narration).toBe('clear_cue:{}');

      const firstRes = await kernel.handleUtterance('first step', { channel: 'voice' });
      expect((firstRes.pending ? await firstRes.completion : firstRes).narration).toBe('jump:{"position":1}');

      const lastRes = await kernel.handleUtterance('last step', { channel: 'voice' });
      expect((lastRes.pending ? await lastRes.completion : lastRes).narration).toBe('jump:{"position":-1}');

      const esLastRes = await kernel.handleUtterance('ultimo paso', { channel: 'voice' });
      expect((esLastRes.pending ? await esLastRes.completion : esLastRes).narration).toBe('jump:{"position":-1}');

      // Destructive step removal must require spoken confirmation first
      const remPrompt = await kernel.handleUtterance('remove this step', { channel: 'voice' });
      expect(remPrompt.confirmationRequired).toBe(true);
      expect(invoke).not.toHaveBeenCalledWith('remove_current', expect.anything(), expect.anything());
      const remConfirm = await kernel.handleUtterance('yes', { channel: 'voice' });
      expect((remConfirm.pending ? await remConfirm.completion : remConfirm).narration).toBe('remove_current:{}');
    } finally {
      unregister();
    }

    // Verify Readiness Check button renders and fires on LessonWalkthroughStageBar
    const onReadinessCheck = vi.fn();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      act(() => {
        root.render(React.createElement(LiveRun.LessonWalkthroughStageBar, {
          steps,
          currentIndex: 0,
          onNext: vi.fn(),
          onPrev: vi.fn(),
          onExit: vi.fn(),
          onReadinessCheck,
          isTeacher: true,
        }));
      });
      const readyBtn = host.querySelector('[data-walkthrough-readiness="true"]');
      expect(readyBtn).toBeTruthy();
      act(() => readyBtn.click());
      expect(onReadinessCheck).toHaveBeenCalledOnce();
    } finally {
      act(() => root.unmount());
      host.remove();
    }
  });

  it('supports spoken step reordering (up, down, first, last, EN + ES) and stage-bar reorder buttons', async () => {
    const invoke = vi.fn(async (action, params) => ({ ok: true, narration: `${action}:${JSON.stringify(params || {})}` }));
    const adapter = AC.createLessonWalkthroughCommandAdapter({
      id: 'lesson-walkthrough-reorder',
      priority: 65,
      getState: () => ({ active: true, index: 1, total: 3, audience: 'teacher' }),
      invoke,
    });

    expect(adapter.parse('move this step up')).toEqual({ commandId: 'walkthrough_move_step', params: { direction: 'up' } });
    expect(adapter.parse('move this step down')).toEqual({ commandId: 'walkthrough_move_step', params: { direction: 'down' } });
    expect(adapter.parse('move this step first')).toEqual({ commandId: 'walkthrough_move_step', params: { direction: 'first' } });
    expect(adapter.parse('move this step last')).toEqual({ commandId: 'walkthrough_move_step', params: { direction: 'last' } });
    expect(adapter.parse('mover este paso arriba')).toEqual({ commandId: 'walkthrough_move_step', params: { direction: 'up' } });
    expect(adapter.parse('mover este paso abajo')).toEqual({ commandId: 'walkthrough_move_step', params: { direction: 'down' } });

    const onMoveStep = vi.fn();
    const steps = [
      { id: 'r1', type: 'simplified', title: 'Reading' },
      { id: 'r2', type: 'glossary', title: 'Vocab' },
      { id: 'r3', type: 'quiz', title: 'Quiz' },
    ];
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      act(() => {
        root.render(React.createElement(LiveRun.LessonWalkthroughStageBar, {
          steps,
          currentIndex: 1,
          onNext: vi.fn(),
          onPrev: vi.fn(),
          onMoveStep,
          onExit: vi.fn(),
          isTeacher: true,
        }));
      });
      const upBtn = host.querySelector('[data-walkthrough-move-up="true"]');
      const downBtn = host.querySelector('[data-walkthrough-move-down="true"]');
      expect(upBtn).toBeTruthy();
      expect(downBtn).toBeTruthy();
      act(() => upBtn.click());
      expect(onMoveStep).toHaveBeenCalledWith('up');
      act(() => downBtn.click());
      expect(onMoveStep).toHaveBeenCalledWith('down');
    } finally {
      act(() => root.unmount());
      host.remove();
    }
  });

  it('supports teacher Student-View filter voice commands (EN + ES) and stage-bar toggle pill', () => {
    const adapter = AC.createLessonWalkthroughCommandAdapter({
      id: 'lesson-walkthrough-student-filter',
      priority: 65,
      getState: () => ({ active: true, index: 0, total: 3, audience: 'teacher' }),
      invoke: vi.fn(),
    });
    expect(adapter.parse('student view only')).toEqual({ commandId: 'walkthrough_student_filter', params: { studentOnly: true } });
    expect(adapter.parse('vista de estudiantes')).toEqual({ commandId: 'walkthrough_student_filter', params: { studentOnly: true } });
    expect(adapter.parse('include teacher notes')).toEqual({ commandId: 'walkthrough_student_filter', params: { studentOnly: false } });
    expect(adapter.parse('incluir notas del maestro')).toEqual({ commandId: 'walkthrough_student_filter', params: { studentOnly: false } });

    const onToggleStudentViewOnly = vi.fn();
    const steps = [{ id: 'r1', type: 'simplified', title: 'Reading', studentSafe: true }];
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      act(() => {
        root.render(React.createElement(LiveRun.LessonWalkthroughStageBar, {
          steps,
          currentIndex: 0,
          onNext: vi.fn(),
          onPrev: vi.fn(),
          onExit: vi.fn(),
          studentViewOnly: true,
          hasTeacherOnlySteps: true,
          onToggleStudentViewOnly,
          isTeacher: true,
        }));
      });
      const filterBtn = host.querySelector('[data-walkthrough-student-filter="true"]');
      expect(filterBtn).toBeTruthy();
      expect(filterBtn.getAttribute('aria-pressed')).toBe('true');
      act(() => filterBtn.click());
      expect(onToggleStudentViewOnly).toHaveBeenCalledOnce();
    } finally {
      act(() => root.unmount());
      host.remove();
    }
  });

  it('parses Auto-Read Walkthrough and preview pacing commands (EN + ES) and renders Pause Auto-Read label', () => {
    const adapter = AC.createLessonWalkthroughCommandAdapter({
      id: 'lesson-walkthrough-autoread',
      priority: 65,
      getState: () => ({ active: true, index: 0, total: 3, audience: 'teacher' }),
      invoke: vi.fn(),
    });
    expect(adapter.parse('read whole lesson')).toEqual({ commandId: 'walkthrough_autoplay', params: { mode: 'auto-read' } });
    expect(adapter.parse('auto read walkthrough')).toEqual({ commandId: 'walkthrough_autoplay', params: { mode: 'auto-read' } });
    expect(adapter.parse('leer toda la leccion')).toEqual({ commandId: 'walkthrough_autoplay', params: { mode: 'auto-read' } });
    expect(adapter.parse('slower preview')).toEqual({ commandId: 'walkthrough_autoplay', params: { mode: 'pace', pace: 'slower' } });
    expect(adapter.parse('faster preview')).toEqual({ commandId: 'walkthrough_autoplay', params: { mode: 'pace', pace: 'faster' } });
    expect(adapter.parse('normal preview speed')).toEqual({ commandId: 'walkthrough_autoplay', params: { mode: 'pace', pace: 'normal' } });

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      act(() => {
        root.render(React.createElement(LiveRun.LessonWalkthroughStageBar, {
          steps: [
            { id: 'r1', type: 'simplified', title: 'Reading' },
            { id: 'r2', type: 'quiz', title: 'Quiz' },
          ],
          currentIndex: 0,
          onNext: vi.fn(),
          onPrev: vi.fn(),
          onExit: vi.fn(),
          autoPlayActive: true,
          autoReadActive: true,
          onToggleAutoPlay: vi.fn(),
        }));
      });
      const autoBtn = host.querySelector('[data-walkthrough-autoplay="true"]');
      expect(autoBtn).toBeTruthy();
      expect(autoBtn.textContent).toContain('Pause Auto-Read');
    } finally {
      act(() => root.unmount());
      host.remove();
    }
  });
});
