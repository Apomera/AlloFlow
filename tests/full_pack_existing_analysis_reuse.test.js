import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';

// A saved analysis of the current reading must be reused by the real Full Pack
// planner. The planner always gives the analysis row a directive, which the
// analysis generator never reads; that directive used to mark the saved
// analysis "refresh" and every pack added a second copy of it.
loadAlloModule('instructional_context_module.js');
loadAlloModule('generation_matrix_module.js');
loadAlloModule('generation_helpers_source.jsx');
const Matrix = window.AlloModules.GenerationMatrix;
const FullPack = window.AlloModules.GenerationHelpers;

const SOURCE = 'Photosynthesis is how plants make food from sunlight, water and carbon dioxide.';

const makeDeps = (overrides = {}) => Object.assign({
  isProcessing: false, fullPackTargetGroup: 'none', rosterKey: null,
  gradeLevel: '5th Grade', leveledTextLanguage: 'English', translationMode: 'auto', currentUiLanguage: 'English',
  studentInterests: [], dokLevel: '', leveledTextCustomInstructions: '', selectedLanguages: [],
  differentiationRange: 'None', differentiationTypes: ['simplified'], differentiationCustomGrades: [],
  targetStandards: [], useEmojis: false, textFormat: 'Standard Text', imageGenerationStyle: 'Auto', imageAspectRatio: '16:9',
  aiProviderProfile: { backend: 'gemini', model: 'gemini-test', imageProvider: 'auto', imageModel: 'imagen-test', isLocal: false },
  history: [], inputText: SOURCE, sourceTopic: 'Photosynthesis', standardsInput: '', standardsContext: null,
  instructionalContext: { primaryTextPolicy: 'preserve-primary', adaptedTextPolicy: 'omit', adaptedTextPolicySource: 'educator' },
  resourceCount: 'Auto', isAutoConfigEnabled: true,
  setIsProcessing: vi.fn(), setGenerationStep: vi.fn(), setFullPackTargetGroup: vi.fn(), setGradeLevel: vi.fn(),
  setLeveledTextLanguage: vi.fn(), setStudentInterests: vi.fn(), setDokLevel: vi.fn(), setLeveledTextCustomInstructions: vi.fn(),
  setSelectedLanguages: vi.fn(), setTargetStandards: vi.fn(), setUseEmojis: vi.fn(), setTextFormat: vi.fn(),
  setPersistedLessonDNA: vi.fn(), setError: vi.fn(), addToast: vi.fn(), t: key => key, warnLog: vi.fn(),
  handleApplyRosterGroup: vi.fn(),
  // The real planner prompt asks for analysis first and writes a directive for every row.
  autoConfigureSettings: vi.fn(async () => ({ resourcePlan: [
    { tool: 'analysis', directive: 'Analyze the text for key ideas and vocabulary.' },
    { tool: 'quiz', directive: 'Check understanding of how plants make food.' },
  ] })),
  applyDetailedAutoConfig: vi.fn(), getGroupDifferentiationContext: vi.fn(() => ''), getAssetManifest: vi.fn(() => []),
  getDifferentiationGrades: vi.fn(grade => [grade]),
  handleGenerate: vi.fn(async type => ({ id: 'resource-' + type, type, data: {} })),
}, overrides);

async function plan(history, overrides = {}) {
  let run = null;
  await FullPack.handlePlanFullPack(makeDeps(Object.assign({
    history, setFullPackRun: next => { run = typeof next === 'function' ? next(run) : next; },
  }, overrides)));
  expect(run && run.status, 'the plan should be ready for review').toBe('ready');
  return run;
}
const analysisCells = run => run.preflight.selected
  .filter(row => row.type === 'analysis').flatMap(row => row.generationVariants || []);

// Shape the dispatcher stores on an analysis: identity, fingerprints and the
// projected config, from a matrix call with the Analyze button's empty directive.
function savedAnalysis(id, directive, settings) {
  const cell = Matrix.resolveGenerationMatrix({ type: 'analysis', directive }, Object.assign({}, settings, { sourceText: SOURCE })).variants[0];
  const stamp = {
    generationIdentity: { key: cell.generationIdentity, type: 'analysis', sourceFingerprint: cell.sourceFingerprint },
    sourceFingerprint: cell.sourceFingerprint,
    generationConfig: JSON.parse(JSON.stringify(cell.generationConfig)),
    generationConfigFingerprint: cell.generationConfigFingerprint,
  };
  return Object.assign({ id, type: 'analysis', title: 'Source Analysis', data: { originalText: SOURCE } }, stamp, { config: stamp });
}

describe('Full Pack reuses the analysis the teacher already made', () => {
  it('plans one analysis row and reuses the saved analysis with no AI call', async () => {
    const first = await plan([]);
    const settings = first.preflight.generationMatrix.settings;
    const run = await plan([savedAnalysis('analysis-1', '', settings)]);
    const cells = analysisCells(run);
    expect(cells.map(cell => cell.action)).toEqual(['reuse']);
    expect(cells[0].existingArtifactId).toBe('analysis-1');
    expect(run.preflight.generationMatrix.summary.actions.reuse).toBe(1);
  });

  it('still reuses an analysis that an earlier pack saved with its directive hashed in', async () => {
    const first = await plan([]);
    const settings = first.preflight.generationMatrix.settings;
    // The pre-fix matrix is this module with no directive-free types.
    const marker = "var DIRECTIVE_FREE_TYPES = Object.freeze(['analysis']);";
    const source = readFileSync('generation_matrix_module.js', 'utf8');
    expect(source.includes(marker), 'directive-free type list').toBe(true);
    const legacyModule = { exports: {} };
    new Function('module', 'window', source.replace(marker, 'var DIRECTIVE_FREE_TYPES = Object.freeze([]);'))(legacyModule, undefined);
    const cell = legacyModule.exports.resolveGenerationMatrix({ type: 'analysis', directive: 'Essential verification step.' },
      Object.assign({}, settings, { sourceText: SOURCE })).variants[0];
    expect(cell.generationConfig.fields.customInstructions).toBe('essential verification step.');
    const stamp = { generationIdentity: cell.generationIdentity, sourceFingerprint: cell.sourceFingerprint,
      generationConfig: JSON.parse(JSON.stringify(cell.generationConfig)), generationConfigFingerprint: cell.generationConfigFingerprint };
    const legacy = Object.assign({ id: 'analysis-old', type: 'analysis', data: { originalText: SOURCE } }, stamp, { config: stamp });
    expect(analysisCells(await plan([legacy])).map(cell => [cell.action, cell.existingArtifactId]))
      .toEqual([['reuse', 'analysis-old']]);

    // 2026-11-30: an analysis is matched by its exact saved source text, and its stored
    // settings no longer decide reuse, so even a projection that does not reproduce its
    // own fingerprint is reused rather than replaced.
    const mismatched = JSON.parse(JSON.stringify(legacy));
    mismatched.generationConfigFingerprint = mismatched.config.generationConfigFingerprint = 'cfg-analysis-other';
    expect(analysisCells(await plan([mismatched])).map(cell => cell.action)).toEqual(['reuse']);
  });

  // 2026-11-30: a different model or accuracy setting no longer re-analyzes the same text;
  // only an explicit refresh does. (This used to refresh, which re-made every analysis the
  // Analyze button saved, because the button and Full Pack record different settings.)
  it('keeps the saved analysis when only generation settings differ, and refreshes it on an explicit request', async () => {
    const first = await plan([]);
    const settings = Object.assign({}, first.preflight.generationMatrix.settings, { model: 'an-older-model' });
    const saved = savedAnalysis('analysis-1', '', settings);
    const run = await plan([saved]);
    expect(analysisCells(run).map(cell => [cell.action, cell.existingArtifactId])).toEqual([['reuse', 'analysis-1']]);
    const forced = Matrix.resolveGenerationMatrix({ type: 'analysis', directive: '', forceRefresh: true },
      Object.assign({}, first.preflight.generationMatrix.settings, { sourceText: SOURCE, existingArtifacts: [saved] })).variants[0];
    expect([forced.action, forced.existingArtifactId]).toEqual(['refresh', 'analysis-1']);
  });

  it('reuses an analysis saved the way the Analyze button saves it (Canvas: backend cloud, no provider, no accuracy setting, a roster context)', async () => {
    const first = await plan([]);
    const settings = Object.assign({}, first.preflight.generationMatrix.settings, {
      backend: 'cloud', provider: '', checkAccuracyWithSearch: undefined, contextFingerprint: 'roster-context-test',
    });
    const button = savedAnalysis('analysis-button', '', settings);
    expect(button.generationConfigFingerprint).not.toBe(analysisCells(first)[0].generationConfigFingerprint);
    const run = await plan([button]);
    expect(analysisCells(run).map(cell => [cell.action, cell.existingArtifactId])).toEqual([['reuse', 'analysis-button']]);
    expect(run.preflight.generationMatrix.summary.actions.reuse).toBe(1);
  });

  // The matrix reuses an analysis only for the same saved source text. (Full Pack itself picks a
  // lone saved analysis's text as the reading when none is chosen, so this is checked at the matrix.)
  it('never reuses an analysis of different text for the current reading', async () => {
    const OTHER = 'A different reading about volcanoes and how lava cools into rock.';
    const settings = (await plan([])).preflight.generationMatrix.settings;
    const cell = Matrix.resolveGenerationMatrix({ type: 'analysis', directive: '' }, Object.assign({}, settings, { sourceText: OTHER })).variants[0];
    const stamp = { generationIdentity: { key: cell.generationIdentity, type: 'analysis', sourceFingerprint: cell.sourceFingerprint },
      sourceFingerprint: cell.sourceFingerprint, generationConfig: JSON.parse(JSON.stringify(cell.generationConfig)), generationConfigFingerprint: cell.generationConfigFingerprint };
    const other = Object.assign({ id: 'analysis-other', type: 'analysis', title: 'Source Analysis', data: { originalText: OTHER } }, stamp, { config: stamp });
    const planned = Matrix.resolveGenerationMatrix({ type: 'analysis', directive: 'Analyze the text.' },
      Object.assign({}, settings, { sourceText: SOURCE, existingArtifacts: [other] })).variants[0];
    expect([planned.action, planned.existingArtifactId]).toEqual(['generate', null]);
  });
});
