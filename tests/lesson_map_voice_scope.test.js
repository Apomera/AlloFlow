import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, host, root, AC, LM;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('allo_commands_module.js');
  loadAlloModule('view_lesson_map_module.js');
  AC = window.AlloModules.AlloCommands;
  LM = {
    LessonMapView: window.AlloModules.LessonMapView,
    LessonMapRail: window.AlloModules.LessonMapRail,
    formatLessonMapPlanForSpeech: window.AlloModules.formatLessonMapPlanForSpeech,
    applyLessonMapPlanVoiceRefinement: window.AlloModules.applyLessonMapPlanVoiceRefinement,
    createLessonMapVoiceAdapter: window.AlloModules.createLessonMapVoiceAdapter,
  };
  if (!AC || !LM.LessonMapView) throw new Error('Required modules failed to load');
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
});

function mount(Component, props = {}) {
  // 2026-12-10: the map keeps a work draft and a pack-run record in this browser now (what was typed to AlloBot, a plan not
  // yet approved, the pack's boxes, the Single Tool list, an unfinished pack). tests/lesson_map_work_autosave_2026_12_10.test.js
  // covers that. Every mount in this file stands for a first visit, so both are put away before it.
  try { localStorage.removeItem('alloflow_lesson_map_work_draft'); localStorage.removeItem('alloflow_lesson_map_pack_run'); } catch (_) {}
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(React.createElement(Component, props)); });
  return host;
}

describe('Lesson Map spoken plan formatting & deterministic voice refinement', () => {
  it('formats connected lesson, grab-and-go, and offline packets plans concisely for speech', () => {
    const lessonSpeech = LM.formatLessonMapPlanForSpeech({
      branch: 'lesson',
      topic: 'Photosynthesis',
      gradeLevel: '5th Grade',
      language: 'Spanish',
      boxes: ['simplified', 'glossary', 'quiz'],
    });
    expect(lessonSpeech).toContain('5th Grade Photosynthesis lesson');
    expect(lessonSpeech).toContain('in Spanish');
    expect(lessonSpeech).toContain('Adapted Reading');
    expect(lessonSpeech).toContain('Vocabulary Glossary');
    expect(lessonSpeech).toContain('Say build it');

    const grabSpeech = LM.formatLessonMapPlanForSpeech({
      branch: 'grab',
      grabTool: 'glossary',
      gradeLevel: '3rd Grade',
    });
    expect(grabSpeech).toContain('Quick Single Tool');
    expect(grabSpeech).toContain('Vocabulary Glossary');

    const packetSpeech = LM.formatLessonMapPlanForSpeech({ branch: 'packets' });
    expect(packetSpeech).toContain('Offline Packets');
  });

  it('refines grade, language, format, and box membership cleanly from spoken phrases', () => {
    const base = {
      branch: 'lesson',
      topic: 'Water Cycle',
      gradeLevel: '5th Grade',
      language: 'English',
      boxes: ['simplified', 'glossary', 'quiz'],
      interests: [],
    };
    const gradeRes = LM.applyLessonMapPlanVoiceRefinement(base, 'change grade to 3rd');
    expect(gradeRes.updatedPlan.gradeLevel).toBe('3rd Grade');

    const langRes = LM.applyLessonMapPlanVoiceRefinement(gradeRes.updatedPlan, 'switch language to Spanish');
    expect(langRes.updatedPlan.language).toBe('Spanish');

    const fmtRes = LM.applyLessonMapPlanVoiceRefinement(langRes.updatedPlan, 'make it a narrative story');
    expect(fmtRes.updatedPlan.textFormat).toBe('Narrative Story');

    const addRes = LM.applyLessonMapPlanVoiceRefinement(fmtRes.updatedPlan, 'add sentence frames');
    expect(addRes.updatedPlan.boxes).toContain('sentence-frames');

    const remRes = LM.applyLessonMapPlanVoiceRefinement(addRes.updatedPlan, 'remove quiz');
    expect(remRes.updatedPlan.boxes).not.toContain('quiz');
  });
});

describe('Lesson Map semantic command scope (priority 50, zero DOM .click)', () => {
  it('routes spoken planning, long prompts (>200 chars), refinement, approval, and walkthrough through commandKernel', async () => {
    let pendingPlan = null;
    const invoke = vi.fn(async (action, params) => {
      if (action === 'planGoal') {
        pendingPlan = {
          branch: 'lesson',
          topic: 'Volcanoes',
          gradeLevel: '5th Grade',
          language: 'Spanish',
          boxes: ['simplified', 'glossary', 'quiz'],
          summary: '5th grade Volcanoes pack in Spanish.',
        };
        return { ok: true, narration: LM.formatLessonMapPlanForSpeech(pendingPlan) };
      }
      if (action === 'refinePlan') {
        const refined = LM.applyLessonMapPlanVoiceRefinement(pendingPlan, params.instruction);
        pendingPlan = refined.updatedPlan;
        return { ok: true, narration: `Updated ${refined.changeSummary}.` };
      }
      if (action === 'approveBuild') {
        pendingPlan = null;
        return { ok: true, narration: 'Your 3-resource lesson is ready. Say walk me through it.' };
      }
      if (action === 'startWalkthrough') {
        return { ok: true, narration: 'Step 1 of 3: Adapted Reading.' };
      }
      return true;
    });

    const unregister = AC.registerCommandScope(LM.createLessonMapVoiceAdapter({
      id: 'lesson-map-test',
      priority: 50,
      isMapActive: (ctx) => !!(ctx.lessonMapMode && ctx.lessonMapSurface === 'map'),
      getState: () => ({
        roleKey: 'teacher',
        branch: 'lesson',
        hasMaterial: true,
        pendingBotPlan: pendingPlan,
        builtCount: 3,
        latestByType: { simplified: { id: 'r1', type: 'simplified' } },
      }),
      invoke,
    }));

    try {
      const ctx = { isTeacherMode: true, lessonMapMode: true, lessonMapSurface: 'map', commandAudience: 'teacher' };
      const kernel = AC.createCommandKernel(() => ctx, { channel: 'voice' });

      // Long natural-language spoken goal (>200 chars) still routes to lesson-map scope
      const longPrompt = 'Plan a 5th grade lesson about volcanoes and tectonic plates in Spanish with adapted reading, key vocabulary glossary, sentence frames for writing, and a 4-question formative comprehension check for my mixed-ability science class';
      expect(longPrompt.length).toBeGreaterThan(200);
      const planned = await kernel.handleUtterance(longPrompt, { channel: 'voice' });
      expect(planned?.handled).toBe(true);
      expect(planned?.commandId).toBe('lesson_map_plan_goal');
      const plannedDone = planned.pending ? await planned.completion : planned;
      expect(plannedDone.narration).toContain('Volcanoes');

      const refined = await kernel.handleUtterance('change grade to 3rd', { channel: 'voice' });
      const refinedDone = refined.pending ? await refined.completion : refined;
      expect(refinedDone.commandId).toBe('lesson_map_refine_plan');
      expect(pendingPlan.gradeLevel).toBe('3rd Grade');

      const built = await kernel.handleUtterance('build it', { channel: 'voice' });
      const builtDone = built.pending ? await built.completion : built;
      expect(builtDone.commandId).toBe('lesson_map_approve_build');
      expect(builtDone.narration).toContain('walk me through it');

      const wt = await kernel.handleUtterance('walk me through my lesson', { channel: 'voice' });
      const wtDone = wt.pending ? await wt.completion : wt;
      expect(wtDone.commandId).toBe('lesson_map_start_walkthrough');
      expect(wtDone.narration).toContain('Step 1 of 3');
    } finally {
      unregister();
    }
  });

  it('mounts Hands-Free Voice toggle and Preview Walkthrough controls and registers/cleans up scope without DOM clicks', async () => {
    const onToggleVoiceAccess = vi.fn();
    const onStartWalkthrough = vi.fn(() => ({ ok: true, narration: 'Step 1 of 2: Reading.' }));
    const onVoiceBuildProgress = vi.fn();
    const onVoiceBuildComplete = vi.fn();
    const lessonMapVoiceSurfaceRef = { current: null };

    mount(LM.LessonMapView, {
      isTeacherMode: true,
      inputText: 'Photosynthesis converts sunlight into food inside plant leaves using chlorophyll and water.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      aiTextAvailable: true,
      callGemini: vi.fn(async () => JSON.stringify({
        branch: 'lesson',
        sourceMode: 'keep',
        topic: 'Photosynthesis',
        gradeLevel: '5th Grade',
        language: 'Spanish',
        boxes: ['simplified', 'glossary'],
        summary: 'Drafted 5th grade Photosynthesis pack.',
      })),
      handleGenerate: vi.fn(async () => {}),
      history: [
        { id: 'res-1', type: 'simplified', title: 'Photosynthesis Reading' },
        { id: 'res-2', type: 'glossary', title: 'Photosynthesis Vocab' },
      ],
      alloVoiceActive: true,
      voiceAvailable: true,
      voiceStandbyActive: true,
      onToggleVoiceAccess,
      onStartWalkthrough,
      lessonMapVoiceSurfaceRef,
      onVoiceBuildProgress,
      onVoiceBuildComplete,
    });

    const voiceBtn = host.querySelector('[data-lesson-map-voice-toggle]');
    expect(voiceBtn).toBeTruthy();
    expect(voiceBtn.getAttribute('aria-pressed')).toBe('true');
    expect(voiceBtn.textContent).toContain('Hey Allo');

    const wtBtn = host.querySelector('[data-lesson-map-walkthrough]');
    expect(wtBtn).toBeTruthy();

    expect(lessonMapVoiceSurfaceRef.current).toBeTruthy();
    expect(lessonMapVoiceSurfaceRef.current.getState().builtCount).toBe(2);

    // Execute spoken plan + build directly via registered scope (zero pointer/keyboard DOM clicks)
    const activeScopes = AC.listActiveCommandScopes({ lessonMapMode: true, lessonMapSurface: 'map', walkthroughActive: false });
    expect(activeScopes.some(s => s.id === 'lesson-map')).toBe(true);

    let planRes;
    await act(async () => {
      planRes = await lessonMapVoiceSurfaceRef.current.invoke('planGoal', { query: '5th grade photosynthesis in Spanish with reading and vocab' });
    });
    expect(planRes.ok).toBe(true);
    expect(planRes.narration).toContain('Photosynthesis');

    await act(async () => {
      await lessonMapVoiceSurfaceRef.current.invoke('approveBuild', {});
    });
    expect(onVoiceBuildProgress).toHaveBeenCalled();
    expect(onVoiceBuildComplete).toHaveBeenCalled();

    // Unmount cleans up ref and command scope
    act(() => root.unmount());
    root = null;
    expect(lessonMapVoiceSurfaceRef.current).toBeNull();
    const afterUnmount = AC.listActiveCommandScopes({ lessonMapMode: true, lessonMapSurface: 'map', walkthroughActive: false });
    expect(afterUnmount.some(s => s.id === 'lesson-map')).toBe(false);
  });

  it('uses zero DOM .click() simulation inside Lesson Map voice adapter source', () => {
    const src = readFileSync(resolve('view_lesson_map_source.jsx'), 'utf8');
    const start = indexOfOrThrow(src, 'function createLessonMapVoiceAdapter', { file: 'view_lesson_map_source.jsx' });
    const end = indexOfOrThrow(src, 'function _lmTx(', { from: start, file: 'view_lesson_map_source.jsx' });
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    expect(src.slice(start, end)).not.toMatch(/\.click\s*\(/);
  });

  it('supports multi-box, topic, bilingual, interest, and Spanish voice plan refinements', () => {
    const base = {
      branch: 'lesson',
      topic: 'Photosynthesis',
      gradeLevel: '5th Grade',
      language: 'English',
      boxes: ['simplified'],
      interests: [],
    };
    const multiAdd = LM.applyLessonMapPlanVoiceRefinement(base, 'add vocabulary and a quiz');
    expect(multiAdd.updatedPlan.boxes).toEqual(['simplified', 'glossary', 'quiz']);

    const topicSwap = LM.applyLessonMapPlanVoiceRefinement(multiAdd.updatedPlan, 'change topic to fractions');
    expect(topicSwap.updatedPlan.topic).toBe('fractions');

    const bi = LM.applyLessonMapPlanVoiceRefinement(topicSwap.updatedPlan, 'make it bilingual');
    expect(bi.updatedPlan.packAction).toBe('bilingual-pair');
    expect(bi.updatedPlan.language).toBe('Spanish');

    const interest = LM.applyLessonMapPlanVoiceRefinement(bi.updatedPlan, 'connect it to soccer');
    expect(interest.updatedPlan.interests).toContain('soccer');

    const esGrade = LM.applyLessonMapPlanVoiceRefinement(interest.updatedPlan, 'cambiar grado a 3');
    expect(esGrade.updatedPlan.gradeLevel).toBe('3rd Grade');

    const esRemove = LM.applyLessonMapPlanVoiceRefinement(esGrade.updatedPlan, 'quitar vocabulario y cuestionario');
    expect(esRemove.updatedPlan.boxes).toEqual(['simplified']);
  });

  it('supports sample loading, default grade/language updates, offline AI guidance, Spanish phrases, and live voice strip', async () => {
    const setGradeLevel = vi.fn();
    const setLeveledTextLanguage = vi.fn();
    const setInputText = vi.fn();
    const setSourceTopic = vi.fn();
    const onOpenAiSettings = vi.fn();
    const onLoadFinishedExample = vi.fn(async () => {});
    const onVoiceQuickCommand = vi.fn();
    const lessonMapVoiceSurfaceRef = { current: null };

    mount(LM.LessonMapView, {
      isTeacherMode: true,
      inputText: '',
      setInputText,
      setSourceTopic,
      gradeLevel: '5th Grade',
      setGradeLevel,
      leveledTextLanguage: 'English',
      setLeveledTextLanguage,
      aiTextAvailable: false,
      onOpenAiSettings,
      onLoadFinishedExample,
      history: [],
      alloVoiceActive: true,
      voiceAvailable: true,
      voiceWhisperAvailable: true,
      voiceStandbyActive: false,
      lastVoiceNarration: 'Ready for your lesson goal.',
      onToggleVoiceStandby: vi.fn(),
      onVoiceQuickCommand,
      onToggleVoiceAccess: vi.fn(),
      lessonMapVoiceSurfaceRef,
    });

    const strip = host.querySelector('[data-voice-live-strip="true"]');
    expect(strip).toBeTruthy();
    expect(strip.textContent).toContain('Ready for your lesson goal.');
    expect(host.querySelector('[data-voice-standby-toggle="true"]')).toBeTruthy();

    const firstChip = host.querySelector('[data-voice-quick-chip]');
    expect(firstChip).toBeTruthy();
    act(() => firstChip.click());
    expect(onVoiceQuickCommand).toHaveBeenCalled();

    const ctx = { isTeacherMode: true, lessonMapMode: true, lessonMapSurface: 'map', walkthroughActive: false, commandAudience: 'teacher' };
    const kernel = AC.createCommandKernel(() => ctx, { channel: 'voice' });

    const setDef = await kernel.handleUtterance('set grade to 4th', { channel: 'voice' });
    const setDefDone = setDef.pending ? await setDef.completion : setDef;
    expect(setDefDone.commandId).toBe('lesson_map_set_defaults');
    expect(setGradeLevel).toHaveBeenCalledWith('4th Grade');

    const sampleRes = await kernel.handleUtterance('try a sample', { channel: 'voice' });
    const sampleDone = sampleRes.pending ? await sampleRes.completion : sampleRes;
    expect(sampleDone.commandId).toBe('lesson_map_load_sample');
    expect(setInputText).toHaveBeenCalled();

    const finRes = await kernel.handleUtterance('ver una lección de ejemplo', { channel: 'voice' });
    const finDone = finRes.pending ? await finRes.completion : finRes;
    expect(finDone.commandId).toBe('lesson_map_load_sample');
    expect(onLoadFinishedExample).toHaveBeenCalled();

    const planRes = await kernel.handleUtterance('plan a 5th grade volcanoes lesson with reading and quiz', { channel: 'voice' });
    await (planRes.pending ? planRes.completion : planRes);
    const offlineBuild = await kernel.handleUtterance('construir', { channel: 'voice' });
    const offlineDone = offlineBuild.pending ? await offlineBuild.completion : offlineBuild;
    expect(offlineDone.ok).toBe(false);
    expect(offlineDone.narration).toMatch(/AI is not connected|load finished example|open AI settings/i);

    const aiSettingsRes = await kernel.handleUtterance('open ai settings', { channel: 'voice' });
    await (aiSettingsRes.pending ? aiSettingsRes.completion : aiSettingsRes);
    expect(onOpenAiSettings).toHaveBeenCalled();
  });

  it('supports spoken source text dictation, appending, readback, and confirmed clearing (EN + ES)', async () => {
    let sourceText = '';
    const setInputText = vi.fn((val) => { sourceText = typeof val === 'function' ? val(sourceText) : val; });
    const lessonMapVoiceSurfaceRef = { current: null };

    const renderView = () => {
      act(() => {
        root.render(React.createElement(LM.LessonMapView, {
          isTeacherMode: true,
          inputText: sourceText,
          setInputText,
          gradeLevel: '5th Grade',
          leveledTextLanguage: 'English',
          aiTextAvailable: true,
          history: [],
          alloVoiceActive: true,
          voiceAvailable: true,
          onToggleVoiceAccess: vi.fn(),
          lessonMapVoiceSurfaceRef,
        }));
      });
    };

    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    renderView();

    const ctx = { isTeacherMode: true, lessonMapMode: true, lessonMapSurface: 'map', walkthroughActive: false, commandAudience: 'teacher' };
    const kernel = AC.createCommandKernel(() => ctx, { channel: 'voice' });

    const setRes = await kernel.handleUtterance('set source text to Plants use sunlight and water to make food', { channel: 'voice' });
    const setDone = setRes.pending ? await setRes.completion : setRes;
    expect(setDone.commandId).toBe('lesson_map_set_source');
    expect(sourceText).toBe('Plants use sunlight and water to make food');
    renderView();

    const appendRes = await kernel.handleUtterance('add to source text They release oxygen too', { channel: 'voice' });
    const appendDone = appendRes.pending ? await appendRes.completion : appendRes;
    expect(appendDone.commandId).toBe('lesson_map_set_source');
    expect(sourceText).toContain('Plants use sunlight and water to make food');
    expect(sourceText).toContain('They release oxygen too');
    renderView();

    const readRes = await kernel.handleUtterance('read my source', { channel: 'voice' });
    const readDone = readRes.pending ? await readRes.completion : readRes;
    expect(readDone.commandId).toBe('lesson_map_read_source');
    expect(readDone.narration).toContain('Plants use sunlight');

    const esReadRes = await kernel.handleUtterance('leer mi texto', { channel: 'voice' });
    const esReadDone = esReadRes.pending ? await esReadRes.completion : esReadRes;
    expect(esReadDone.commandId).toBe('lesson_map_read_source');
    expect(esReadDone.narration).toContain('Plants use sunlight');

    // Destructive clear must require explicit confirmation first
    const clearPrompt = await kernel.handleUtterance('clear source text', { channel: 'voice' });
    expect(clearPrompt.confirmationRequired).toBe(true);
    expect(sourceText).not.toBe('');

    const clearConfirm = await kernel.handleUtterance('yes', { channel: 'voice' });
    const clearDone = clearConfirm.pending ? await clearConfirm.completion : clearConfirm;
    expect(clearDone.ok).toBe(true);
    expect(sourceText).toBe('');
    renderView();

    const esSetRes = await kernel.handleUtterance('usar este texto Las plantas usan luz solar', { channel: 'voice' });
    const esSetDone = esSetRes.pending ? await esSetRes.completion : esSetRes;
    expect(esSetDone.commandId).toBe('lesson_map_set_source');
    expect(sourceText).toBe('Las plantas usan luz solar');
  });

  it('passes open-ended pedagogical questions through instead of hijacking into planGoal, and supports zero-AI offline tools', async () => {
    const onOpenWordSounds = vi.fn();
    const onLaunchMathFluency = vi.fn();
    const onLaunchFluencyMaze = vi.fn();
    const lessonMapVoiceSurfaceRef = { current: null };

    mount(LM.LessonMapView, {
      isTeacherMode: true,
      inputText: 'Photosynthesis converts sunlight into food inside plant leaves.',
      gradeLevel: '4th Grade',
      leveledTextLanguage: 'English',
      aiTextAvailable: false,
      history: [],
      onOpenWordSounds,
      onLaunchMathFluency,
      onLaunchFluencyMaze,
      alloVoiceActive: true,
      voiceAvailable: true,
      onToggleVoiceAccess: vi.fn(),
      lessonMapVoiceSurfaceRef,
    });

    const adapter = AC.listActiveCommandScopes({ lessonMapMode: true, lessonMapSurface: 'map', walkthroughActive: false })
      .find(s => s.id === 'lesson-map');
    expect(adapter).toBeTruthy();

    // Interrogative questions must NOT be hijacked into lesson_map_plan_goal
    expect(adapter.parse('why do students need vocabulary support for this passage?')).toBeNull();
    expect(adapter.parse('what UDL scaffolds would make this reading easier for 4th graders?')).toBeNull();
    expect(adapter.parse('how can I support struggling readers with this text?')).toBeNull();
    expect(adapter.parse('por que necesitan vocabulario para esta lectura')).toBeNull();

    // Explicit planning goals still route cleanly
    expect(adapter.parse('plan a 4th grade reading lesson with vocabulary')?.commandId).toBe('lesson_map_plan_goal');

    // Zero-AI offline tools route and execute directly by voice
    const ctx = { isTeacherMode: true, lessonMapMode: true, lessonMapSurface: 'map', walkthroughActive: false, commandAudience: 'teacher' };
    const kernel = AC.createCommandKernel(() => ctx, { channel: 'voice' });

    const wsRes = await kernel.handleUtterance('open word sounds', { channel: 'voice' });
    expect((wsRes.pending ? await wsRes.completion : wsRes).commandId).toBe('lesson_map_open_offline_tool');
    expect(onOpenWordSounds).toHaveBeenCalledOnce();

    const mfRes = await kernel.handleUtterance('open math fluency', { channel: 'voice' });
    expect((mfRes.pending ? await mfRes.completion : mfRes).commandId).toBe('lesson_map_open_offline_tool');
    expect(onLaunchMathFluency).toHaveBeenCalledOnce();

    const fmRes = await kernel.handleUtterance('open fluency maze', { channel: 'voice' });
    expect((fmRes.pending ? await fmRes.completion : fmRes).commandId).toBe('lesson_map_open_offline_tool');
    expect(onLaunchFluencyMaze).toHaveBeenCalledOnce();

    const ogRes = await kernel.handleUtterance('open offline glossary', { channel: 'voice' });
    expect((ogRes.pending ? await ogRes.completion : ogRes).narration).toMatch(/Built-in Dictionary Glossary/i);

    const esWsRes = await kernel.handleUtterance('abrir sonidos de palabras', { channel: 'voice' });
    expect((esWsRes.pending ? await esWsRes.completion : esWsRes).commandId).toBe('lesson_map_open_offline_tool');
    expect(onOpenWordSounds).toHaveBeenCalledTimes(2);
  });

  it('supports direct Lesson Map delivery, library/catalog/directions, standards search, and LessonMapRail live voice strip', async () => {
    const onSaveLessonFile = vi.fn();
    const openExportPreview = vi.fn();
    const setShowSessionStartOptions = vi.fn();
    const onOpenReadingLibrary = vi.fn();
    const onOpenCommunityCatalog = vi.fn();
    const onOpenDirectionsComposer = vi.fn();
    const onFindStandards = vi.fn(async () => {});
    const lessonMapVoiceSurfaceRef = { current: null };

    mount(LM.LessonMapView, {
      isTeacherMode: true,
      inputText: 'Photosynthesis converts sunlight into food inside plant leaves.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      aiTextAvailable: true,
      history: [{ id: 'r1', type: 'simplified', title: 'Photosynthesis Reading' }],
      onSaveLessonFile,
      openExportPreview,
      setShowSessionStartOptions,
      onOpenReadingLibrary,
      onOpenCommunityCatalog,
      onOpenDirectionsComposer,
      onFindStandards,
      alloVoiceActive: true,
      voiceAvailable: true,
      onToggleVoiceAccess: vi.fn(),
      lessonMapVoiceSurfaceRef,
    });

    const ctx = { isTeacherMode: true, lessonMapMode: true, lessonMapSurface: 'map', walkthroughActive: false, commandAudience: 'teacher' };
    const kernel = AC.createCommandKernel(() => ctx, { channel: 'voice' });

    const libRes = await kernel.handleUtterance('open reading library', { channel: 'voice' });
    expect((libRes.pending ? await libRes.completion : libRes).commandId).toBe('lesson_map_open_surface');
    expect(onOpenReadingLibrary).toHaveBeenCalledOnce();

    const catRes = await kernel.handleUtterance('open community catalog', { channel: 'voice' });
    expect((catRes.pending ? await catRes.completion : catRes).commandId).toBe('lesson_map_open_surface');
    expect(onOpenCommunityCatalog).toHaveBeenCalledOnce();

    const dirRes = await kernel.handleUtterance('open assignment directions', { channel: 'voice' });
    expect((dirRes.pending ? await dirRes.completion : dirRes).commandId).toBe('lesson_map_open_surface');
    expect(onOpenDirectionsComposer).toHaveBeenCalledOnce();

    const stdRes = await kernel.handleUtterance('find standards for photosynthesis', { channel: 'voice' });
    expect((stdRes.pending ? await stdRes.completion : stdRes).commandId).toBe('lesson_map_find_standards');
    expect(onFindStandards).toHaveBeenCalledWith('photosynthesis', '5th Grade');

    const saveRes = await kernel.handleUtterance('save lesson file', { channel: 'voice' });
    expect((saveRes.pending ? await saveRes.completion : saveRes).commandId).toBe('lesson_map_deliver');
    expect(onSaveLessonFile).toHaveBeenCalledOnce();

    const expRes = await kernel.handleUtterance('print or export', { channel: 'voice' });
    expect((expRes.pending ? await expRes.completion : expRes).commandId).toBe('lesson_map_deliver');
    expect(openExportPreview).toHaveBeenCalledWith('print');

    const liveRes = await kernel.handleUtterance('teach live', { channel: 'voice' });
    expect((liveRes.pending ? await liveRes.completion : liveRes).narration).toMatch(/Nothing has been sent to students yet/i);
    expect(setShowSessionStartOptions).toHaveBeenCalledWith(true);

    // Verify LessonMapRail renders live voice strip when Voice Access is active
    act(() => root.unmount());
    root = null;
    host.remove();
    host = null;
    const onVoiceQuickCommand = vi.fn();
    mount(LM.LessonMapRail, {
      history: [{ id: 'r1', type: 'simplified', title: 'Photosynthesis Reading' }],
      activeResourceId: 'r1',
      alloVoiceActive: true,
      voiceSessionStatus: { state: 'listening' },
      lastVoiceNarration: 'Opened Photosynthesis Reading.',
      onVoiceQuickCommand,
    });
    const railStrip = host.querySelector('[data-lesson-map-rail-voice-strip="true"]');
    expect(railStrip).toBeTruthy();
    expect(railStrip.textContent).toContain('Opened Photosynthesis Reading.');
    const backChip = host.querySelector('[data-rail-voice-chip="Back to Lesson Map"]');
    expect(backChip).toBeTruthy();
    act(() => backChip.click());
    expect(onVoiceQuickCommand).toHaveBeenCalledWith('Back to Lesson Map');
  });

  it('supports unit listing/switching, read original passage, auto-read walkthrough trigger, and confirmed built-resource removal', async () => {
    const setActiveUnitId = vi.fn();
    const onReadOriginal = vi.fn();
    const onDeleteBuiltResource = vi.fn();
    const onStartWalkthrough = vi.fn(() => ({ ok: true, narration: 'Auto-read started.' }));
    const lessonMapVoiceSurfaceRef = { current: null };

    mount(LM.LessonMapView, {
      isTeacherMode: true,
      inputText: 'Ecosystems balance producers, consumers, and decomposers.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      aiTextAvailable: true,
      units: [
        { id: 'u1', name: 'Ecosystems' },
        { id: 'u2', name: 'Fractions' },
      ],
      activeUnitId: 'all',
      setActiveUnitId,
      onReadOriginal,
      onDeleteBuiltResource,
      onStartWalkthrough,
      history: [
        { id: 'r1', type: 'simplified', title: 'Ecosystems Reading' },
        { id: 'r2', type: 'quiz', title: 'Ecosystems Quiz' },
      ],
      alloVoiceActive: true,
      voiceAvailable: true,
      onToggleVoiceAccess: vi.fn(),
      lessonMapVoiceSurfaceRef,
    });

    const ctx = { isTeacherMode: true, lessonMapMode: true, lessonMapSurface: 'map', walkthroughActive: false, commandAudience: 'teacher' };
    const kernel = AC.createCommandKernel(() => ctx, { channel: 'voice' });

    const listU = await kernel.handleUtterance('list units', { channel: 'voice' });
    expect((listU.pending ? await listU.completion : listU).narration).toContain('Ecosystems, Fractions');

    const switchU = await kernel.handleUtterance('switch to unit Ecosystems', { channel: 'voice' });
    expect((switchU.pending ? await switchU.completion : switchU).ok).toBe(true);
    expect(setActiveUnitId).toHaveBeenCalledWith('u1');

    const allU = await kernel.handleUtterance('show all resources', { channel: 'voice' });
    expect((allU.pending ? await allU.completion : allU).ok).toBe(true);
    expect(setActiveUnitId).toHaveBeenCalledWith('all');

    const orig = await kernel.handleUtterance('read original passage', { channel: 'voice' });
    expect((orig.pending ? await orig.completion : orig).ok).toBe(true);
    expect(onReadOriginal).toHaveBeenCalledOnce();

    const autoRead = await kernel.handleUtterance('read whole lesson', { channel: 'voice' });
    expect((autoRead.pending ? await autoRead.completion : autoRead).ok).toBe(true);
    expect(onStartWalkthrough).toHaveBeenCalledWith(expect.objectContaining({ autoPlay: true, autoRead: true }));

    // Removing a built resource from Lesson Map MUST require confirmation
    const remOffer = await kernel.handleUtterance('remove built quiz', { channel: 'voice' });
    expect(remOffer.confirmationRequired).toBe(true);
    expect(onDeleteBuiltResource).not.toHaveBeenCalled();
    const remConfirm = await kernel.handleUtterance('yes', { channel: 'voice' });
    expect((remConfirm.pending ? await remConfirm.completion : remConfirm).ok).toBe(true);
    expect(onDeleteBuiltResource).toHaveBeenCalledWith(expect.objectContaining({ id: 'r2', type: 'quiz' }));
  });
});
