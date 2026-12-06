import { beforeAll, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';

let AC;

beforeAll(() => {
  const noop = () => {};
  vi.stubGlobal('React', {
    createElement: noop,
    useState: () => [undefined, noop],
    useEffect: noop,
    useRef: () => ({ current: null }),
    useMemo: noop,
    useCallback: (f) => f,
  });
  loadAlloModule('allo_commands_module.js');
  AC = window.AlloModules.AlloCommands;
  if (!AC) throw new Error('AlloCommands failed to register');
});

const CREATOR_FLOW_COMMANDS = [
  'open_lesson_map',
  'start_lesson_walkthrough',
  'start_lesson_blueprint',
  'run_lesson_blueprint',
  'plan_full_pack',
  'generate_full_pack',
  'rebuild_lesson_step',
];

const TEACHER_ONLY_SCHOOL_COMMANDS = [
  'open_class_session',
  'open_live_session_center',
  'open_roster',
  'open_class_analytics',
  'open_submission_inbox',
  'open_share_collect',
  'open_group_tools',
  'open_educator_hub',
  'open_leadership_hub',
  'open_lesson_revision',
];

const ctxForAudience = (audience) => ({
  commandAudience: audience,
  isTeacherMode: audience !== 'student',
  isParentMode: audience === 'parent',
  isIndependentMode: audience === 'independent',
  isStudentLinkMode: audience === 'student',
  hasSourceOrAnalysis: true,
  hasActiveBlueprint: true,
  commandResourceCount: 3,
  canReviseLesson: true,
  openLessonMap: vi.fn(() => true),
  startLessonWalkthrough: vi.fn(() => ({ ok: true, narration: 'Step 1 of 3.' })),
  startLessonFlow: vi.fn(),
  runBlueprint: vi.fn(),
  planFullPack: vi.fn(),
  generateFullPack: vi.fn(),
  rebuildBlueprintStep: vi.fn(),
  startLessonRevision: vi.fn(() => true),
});

describe('Teacher / Family / Independent voice flow parity', () => {
  describe.each(['teacher', 'parent', 'independent'])('%s audience reaches unified Lesson Map + Walkthrough + Blueprint commands', (audience) => {
    it.each(CREATOR_FLOW_COMMANDS)('%s is available', (id) => {
      const ids = AC.buildAlloCommands(ctxForAudience(audience)).map(c => c.id);
      expect(ids).toContain(id);
    });
  });

  it('keeps creator Lesson Map + Walkthrough + Blueprint authoring commands out of student mode', () => {
    const studentIds = AC.buildAlloCommands(ctxForAudience('student'), { includeGated: true }).map(c => c.id);
    for (const id of CREATOR_FLOW_COMMANDS) {
      expect(studentIds).not.toContain(id);
    }
  });

  describe.each(['parent', 'independent', 'student'])('%s audience never gains school-staff or live classroom broadcast commands', (audience) => {
    it.each(TEACHER_ONLY_SCHOOL_COMMANDS)('%s stays teacher-only', (id) => {
      const ids = AC.buildAlloCommands(ctxForAudience(audience), { includeGated: true }).map(c => c.id);
      expect(ids).not.toContain(id);
    });
  });

  it('allows direct spoken role entry on LaunchPad (onboardingStage: path) and dispatches live caption narration events', async () => {
    const chooseOnboardingRole = vi.fn();
    const receivedEvents = [];
    const onNarration = (ev) => receivedEvents.push(ev?.detail?.text || '');
    window.addEventListener('alloflow:command-narration', onNarration);
    try {
      const ctx = {
        onboardingStage: 'path',
        chooseOnboardingRole,
        describeCurrentScreen: () => 'AlloFlow launch pad. Say teach a class, help my child, learn independently, or student.',
      };
      const kernel = AC.createCommandKernel(() => ctx, { channel: 'voice' });

      const desc = await kernel.handleUtterance('where am I', { channel: 'voice' });
      expect(desc.handled).toBe(true);
      expect(desc.narration).toContain('launch pad');
      expect(receivedEvents.some(t => t.includes('launch pad'))).toBe(true);

      for (const [phrase, expectedRole] of [
        ['teach a class', 'teacher'],
        ['help my child', 'parent'],
        ['learn independently', 'independent'],
        ['student', 'student'],
        ['soy maestro', 'teacher'],
        ['aprender por mi cuenta', 'independent'],
      ]) {
        chooseOnboardingRole.mockClear();
        const offer = await kernel.handleUtterance(phrase, { channel: 'voice' });
        expect(offer.handled, `expected "${phrase}" to be offered on LaunchPad`).toBe(true);
        expect(offer.confirmationRequired).toBe(true);
        expect(chooseOnboardingRole).not.toHaveBeenCalled();
        const confirm = await kernel.handleUtterance('yes', { channel: 'voice' });
        expect(confirm.handled).toBe(true);
        expect(chooseOnboardingRole).toHaveBeenCalledWith(expectedRole);
      }

      // Explicit "command" accelerator strips prefix via createVoiceLoop and acts immediately
      chooseOnboardingRole.mockClear();
      const stripped = AC.stripExplicitCommandPrefix('command learn independently');
      expect(stripped).toBe('learn independently');
      const direct = await kernel.handleUtterance(stripped, { channel: 'voice', explicitCommand: true });
      expect(direct.handled).toBe(true);
      expect(chooseOnboardingRole).toHaveBeenCalledWith('independent');
    } finally {
      window.removeEventListener('alloflow:command-narration', onNarration);
    }
  });

  it('routes "lesson map" unambiguously to open_lesson_map (not open_mind_map) and supports "what can I say" discovery', async () => {
    const ctx = Object.assign(ctxForAudience('teacher'), {
      openMindMap: vi.fn(),
      listCurrentActions: vi.fn(() => ['plan a lesson', 'preview my lesson']),
    });
    const kernel = AC.createCommandKernel(() => ctx, { channel: 'voice' });

    const lmRes = await kernel.handleUtterance('lesson map', { channel: 'voice', explicitCommand: true });
    expect(lmRes.handled).toBe(true);
    expect(lmRes.commandId).toBe('open_lesson_map');
    expect(ctx.openLessonMap).toHaveBeenCalledOnce();
    expect(ctx.openMindMap).not.toHaveBeenCalled();

    for (const helpPhrase of ['what can I say', 'voice help', 'que puedo decir']) {
      ctx.listCurrentActions.mockClear();
      const h = await kernel.handleUtterance(helpPhrase, { channel: 'voice' });
      expect(h.handled, `expected "${helpPhrase}" to invoke list_current_actions`).toBe(true);
      expect(h.commandId).toBe('list_current_actions');
      expect(ctx.listCurrentActions).toHaveBeenCalledOnce();
    }
  });
});
