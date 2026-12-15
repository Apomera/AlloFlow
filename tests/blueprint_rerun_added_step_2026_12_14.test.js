// After a Blueprint has finished, the teacher adds one step and chooses Run plan again.
// Question: are generator (AI) calls made only for the new step?
//
// Level: the real handleExecuteBlueprint -> executeOneBlueprint in the built
// phase_o_misc_handlers_module.js, the real Generation Matrix, and a plan made by
// the real Blueprint service. Only the generator is a fake. It counts calls and
// saves each resource the way the dispatcher does: config.generationIdentity =
// { key, type } (generate_dispatcher_source.jsx, "Artifact provenance" block).
// Not covered: the real dispatcher, the Blueprint card UI, a live AI run.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';

let C, BlueprintService, PhaseO, matrix;

beforeAll(() => {
  loadAlloModule('generation_matrix_module.js');
  loadAlloModule('agent_core_contracts_module.js');
  loadAlloModule('agent_core_blueprint_service_module.js');
  loadAlloModule('udl_chat_module.js');
  loadAlloModule('phase_o_misc_handlers_module.js');
  C = window.AlloModules.AgentCoreContracts;
  BlueprintService = window.AlloModules.AgentCoreBlueprintService;
  PhaseO = window.AlloModules.PhaseOHandlers;
  matrix = window.AlloModules.GenerationMatrix;
});

// The runner waits one second between steps.
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

const SOURCE = 'Roots absorb water from the soil. Leaves use sunlight to make food for the plant.';
const FIRST_RUN = ['analysis', 'simplified', 'glossary', 'quiz']; // the service adds the adapted text step

const settle = async (pending) => {
  let settled = false, value, failure;
  pending.then((v) => { settled = true; value = v; }, (e) => { settled = true; failure = e; });
  for (let i = 0; i < 400 && !settled; i++) await vi.advanceTimersByTimeAsync(1000);
  if (failure) throw failure;
  if (!settled) throw new Error('Blueprint run did not finish');
  return value;
};

// history stands in for the workspace: the dispatcher adds each new resource to it.
const makeWorkspace = () => {
  const history = [];
  let count = 0;
  const generate = vi.fn(async (type, language, _keep, text, cfg, _unused, snapshot) => {
    const item = {
      id: `${type}-${++count}`, type,
      data: type === 'analysis' ? { originalText: text, concepts: ['Plants'] }
        : (type === 'glossary' ? [{ term: 'root', def: 'The part that takes in water.' }] : { title: type }),
      config: {
        grade: cfg.grade || (snapshot && snapshot.gradeLevel) || '',
        language: language || (snapshot && snapshot.leveledTextLanguage) || 'English',
        customInstructions: cfg.customInstructions || '',
        generationIdentity: cfg.generationIdentity ? { key: cfg.generationIdentity, type } : null,
        sourceFingerprint: cfg.sourceFingerprint || '',
        contextFingerprint: cfg.contextFingerprint || '',
        contextInputsFingerprint: cfg.contextInputsFingerprint || '',
        generationConfig: cfg.generationConfig || null,
        generationConfigFingerprint: cfg.generationConfigFingerprint || '',
        variantKey: cfg.variantKey || '',
        explicitVariantKey: cfg.explicitVariantKey || null,
        variantKeyDerived: cfg.variantKeyDerived === true,
      },
    };
    history.push(item);
    return item;
  });
  return { history, generate };
};

const runPlan = async (activeBlueprint, workspace, inputText = SOURCE) => {
  let run = null;
  const applyRun = (next) => { run = typeof next === 'function' ? next(run) : next; };
  const noop = () => {};
  const before = workspace.generate.mock.calls.length;
  await settle(PhaseO.handleExecuteBlueprint({
    activeBlueprint, gradeLevel: '5th Grade', leveledTextLanguage: 'English', currentUiLanguage: 'English',
    selectedLanguages: [], studentInterests: [], standardsInput: '', targetStandards: [], dokLevel: '',
    differentiationRange: 'None', differentiationTypes: [], differentiationCustomGrades: [],
    sourceTopic: '', inputText, history: workspace.history.slice(),
    setGradeLevel: noop, setSourceTone: noop, applyDetailedAutoConfig: noop,
    setIsExecutingBlueprint: noop, setBlueprintExecutionResult: applyRun,
    setGuidedFlowState: noop, setUdlMessages: noop, setIsProcessing: noop,
    setPersistedLessonDNA: noop, handleGenerate: workspace.generate,
    addToast: noop, warnLog: noop, t: () => undefined,
  }));
  return { run, calls: workspace.generate.mock.calls.slice(before).map((call) => call[0]) };
};

const newPlan = async () => {
  const service = BlueprintService.createBlueprintService({
    contracts: C, generationMatrix: matrix,
    autoConfigure: vi.fn(async () => ({ resourcePlan: [
      { tool: 'analysis', uiId: 'step-analysis' },
      { tool: 'glossary', uiId: 'step-glossary', directive: 'Key plant terms.' },
      { tool: 'quiz', uiId: 'step-quiz', directive: 'Check understanding.' },
    ] })),
  });
  const bp = await service.createDraft({ blueprintId: 'bp-rerun', sourceText: SOURCE, gradeLevel: '5th Grade', language: 'English' });
  return { service, bp, legacy: C.toLegacyConfig(bp) };
};

// The row the Blueprint card writes for a new or edited step (persona_ui syncChanges):
// no reviewed matrix, so the runner has to resolve it.
const cardRow = (tool, directive, uiId) => ({
  tool, directive, uiId, instructionalText: null,
  generationAction: null, generationIdentity: null, generationVariants: [], existingArtifactId: null,
  variantKey: null, explicitVariantKey: null, variantKeyDerived: false,
});

const finishFirstRun = async () => {
  const plan = await newPlan();
  const workspace = makeWorkspace();
  const first = await runPlan(plan.legacy, workspace);
  expect(first.calls).toEqual(FIRST_RUN);
  expect(first.run.status).toBe('completed');
  const firstIds = Object.fromEntries(Object.values(first.run.rows).map((row) => [row.uiId, row.resourceId]));
  return { ...plan, workspace, firstIds };
};

const expectReused = (run, firstIds, uiIds) => {
  uiIds.forEach((uiId) => {
    expect(run.rows[uiId]).toMatchObject({ status: 'landed', generationAction: 'reuse', resourceId: firstIds[uiId] });
    expect(run.rows[uiId].variantResults).toEqual([expect.objectContaining({ action: 'reuse', status: 'landed', attempts: 0 })]);
  });
};

describe('Blueprint re-run after a finished run', () => {
  it('calls the generator only for a step added with Add step', async () => {
    const { legacy, workspace, firstIds } = await finishFirstRun();
    const edited = { ...legacy, resourcePlan: [...legacy.resourcePlan, cardRow('timeline', 'Order the steps.', 'new-1')] };

    const second = await runPlan(edited, workspace);

    expect(second.calls).toEqual(['timeline']);
    expect(second.run.status).toBe('completed');
    expectReused(second.run, firstIds, Object.keys(firstIds));
    expect(second.run.rows['new-1']).toMatchObject({ status: 'landed', generationAction: 'generate' });
    expect(workspace.history.map((item) => item.type)).toEqual([...FIRST_RUN, 'timeline']);
  });

  it('calls the generator only for a step added through the Blueprint service', async () => {
    const { service, bp, workspace, firstIds } = await finishFirstRun();
    const revised = service.revise(bp, { addTools: ['timeline'] });
    expect(revised.ok).toBe(true);
    const added = revised.value.plan.find((row) => row.tool === 'timeline');

    const second = await runPlan(C.toLegacyConfig(revised.value), workspace);

    expect(second.calls).toEqual(['timeline']);
    expectReused(second.run, firstIds, Object.keys(firstIds));
    expect(second.run.rows[added.uiId]).toMatchObject({ status: 'landed', generationAction: 'generate' });
  });

  it('makes no generator calls for an unchanged plan and hands back the stored resources', async () => {
    const { legacy, workspace, firstIds } = await finishFirstRun();

    const second = await runPlan(legacy, workspace);

    expect(second.calls).toEqual([]);
    expectReused(second.run, firstIds, Object.keys(firstIds));
    const out = await settle(PhaseO.executeOneBlueprint(legacy, {
      handleGenerate: workspace.generate, historyOverride: workspace.history.slice(), initialSourceText: SOURCE,
    }));
    expect(workspace.generate).toHaveBeenCalledTimes(FIRST_RUN.length);
    expect(out.items).toHaveLength(FIRST_RUN.length);
    out.items.forEach((item, index) => expect(item).toBe(workspace.history[index]));
  });

  it('generates every step again when the source text was changed', async () => {
    const { legacy, workspace, firstIds } = await finishFirstRun();
    const edited = { ...legacy, resourcePlan: [...legacy.resourcePlan, cardRow('timeline', 'Order the steps.', 'new-1')] };

    const second = await runPlan(edited, workspace, SOURCE + ' Stems carry water upward.');

    expect(second.calls).toEqual([...FIRST_RUN, 'timeline']);
    expect(second.run.sourceSelection).toMatchObject({ selectedSource: 'current-editor', divergentFromLatestAnalysis: true });
    Object.keys(firstIds).forEach((uiId) => {
      expect(second.run.rows[uiId]).toMatchObject({ status: 'landed', generationAction: 'generate', sourceChanged: true });
      expect(second.run.rows[uiId].resourceId).not.toBe(firstIds[uiId]);
    });
  });

  it.each([
    ['quiz', 'step-quiz', 'Ask about leaves only.'],
    ['glossary', 'step-glossary', 'Only three terms.'],
  ])('generates again only the %s step whose directive was edited', async (tool, uiId, directive) => {
    const { legacy, workspace, firstIds } = await finishFirstRun();
    const edited = { ...legacy, resourcePlan: legacy.resourcePlan.map((row) => row.uiId === uiId ? cardRow(tool, directive, uiId) : row) };

    const second = await runPlan(edited, workspace);

    expect(second.calls).toEqual([tool]);
    expectReused(second.run, firstIds, Object.keys(firstIds).filter((id) => id !== uiId));
    expect(second.run.rows[uiId]).toMatchObject({ status: 'landed', generationAction: 'generate' });
    expect(second.run.rows[uiId].resourceId).not.toBe(firstIds[uiId]);
  });

  it('limit: a saved resource without its generation identity is generated again', async () => {
    const { legacy, workspace, firstIds } = await finishFirstRun();
    workspace.history.forEach((item) => { item.config = { ...item.config, generationIdentity: null }; });

    const second = await runPlan(legacy, workspace);

    // The source check is matched by its exact saved text, so it is still reused.
    expect(second.calls).toEqual(['simplified', 'glossary', 'quiz']);
    expectReused(second.run, firstIds, ['step-analysis']);
  });
});
