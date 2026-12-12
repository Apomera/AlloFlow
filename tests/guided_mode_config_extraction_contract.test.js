import { sidebarView } from './helpers/workspace_sidebar.js';
import { describe, expect, it } from 'vitest';
// Host files (ANTI, its mirror, App.jsx) come back with the code moved out of them (host_handlers_source.jsx,
// allo_command_context_source.js, CDN view sources) put back; every other file reads unchanged.
import { readFileSync } from './helpers/host_source.js';
import { resolve } from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = file => readFileSync(resolve(ROOT, file), 'utf8');
const source = read('guided_mode_config_source.jsx');
const moduleCode = read('guided_mode_config_module.js');
const host = read('AlloFlowANTI.txt');

function moduleApi() {
  const window = { AlloModules: {} };
  vm.runInNewContext(moduleCode, { window, console, Set, Object, Array, Number, Math, String }, { filename: 'guided_mode_config_module.js' });
  return window.AlloModules.GuidedModeConfig;
}

function hostFallbacks() {
  const start = host.indexOf('  const GUIDED_STEP_IDS =');
  const end = host.indexOf('  // Cross-refresh resume:', start);
  if (start < 0 || end < 0) throw new Error('Guided persistence fallback markers missing');
  return new Function(host.slice(start, end) + '\nreturn { GUIDED_STEP_IDS, GUIDED_DELIVERY_EVIDENCE_KEYS, normalizeGuidedPlanBrief, normalizeGuidedProgress };')();
}

describe('GuidedModeConfig extraction contract', () => {
  it('registers the complete declarative and normalization API', () => {
    expect(Object.keys(moduleApi()).sort()).toEqual([
      'GUIDED_STEP_IDS', 'GUIDED_DELIVERY_EVIDENCE_KEYS', 'GUIDED_PHASES',
      'GUIDED_DELIVERY_GROUPS', 'GUIDED_STEPS', 'GUIDED_PRESETS', 'GUIDED_TOUR_MAP',
      'normalizeGuidedPlanBrief', 'normalizeGuidedProgress', 'generateGuidedPlanFromGoal',
      'guidedLinkFingerprint', 'createGuidedLessonMatcher', 'guidedLearnerResources', 'resolveGuidedLearnerLink',
    ].sort());
  });

  it('restores only route-specific review results and completion keys, without persisting document contents', () => {
    const { normalizeGuidedProgress, guidedLinkFingerprint } = moduleApi();
    const key = guidedLinkFingerprint('lesson selection');
    const saved = normalizeGuidedProgress({ deliveryEvidence: {
      documentReviews: { print: { key, hasKey: true, html: 'private copy' }, lms: { key: 'obsolete', hasKey: false } },
      documentExports: { print: key, lms: false },
    } }).deliveryEvidence;
    expect(saved.documentReviews).toEqual({ print: { key, hasKey: true } });
    expect(saved.documentExports).toEqual({ print: key });
    expect(JSON.stringify(saved)).not.toContain('private copy');
  });
  it('runs AI planning only through injected dependencies and retains the local fallback', async () => {
    const api = moduleApi();
    let capturedPrompt = '';
    const aiPlan = await api.generateGuidedPlanFromGoal(
      'Build an accessible science lesson about the water cycle.',
      null,
      {
        callGemini: async prompt => {
          capturedPrompt = prompt;
          return JSON.stringify({
            title: 'Water cycle path',
            summary: 'A visual, accessible lesson.',
            stepIds: ['analysis', 'image', 'quiz'],
            estimatedMinutes: 25,
            deliverySetting: 'live',
            deliveryPriority: 'accessible',
          });
        },
        cleanJson: value => value,
      },
    );
    expect(capturedPrompt).toContain('SUPPORTED OPTIONAL STEPS');
    expect(aiPlan).toMatchObject({ source: 'ai', stepIds: ['analysis', 'image', 'quiz'] });

    const fallback = await api.generateGuidedPlanFromGoal(
      'Build an offline science lesson about the water cycle.',
      null,
      { callGemini: async () => { throw new Error('throttled'); }, cleanJson: value => value },
    );
    expect(fallback).toMatchObject({ source: 'fallback', deliverySetting: 'print' });
    expect(fallback.fallbackReason).toContain('local goal-matched plan');
  });

  it('keeps catalog IDs, phases, presets, and tour anchors internally aligned', () => {
    const api = moduleApi();
    expect(api.GUIDED_STEP_IDS).toEqual(api.GUIDED_STEPS.map(step => step.id));
    const phases = new Set(api.GUIDED_PHASES.map(phase => phase.id));
    expect(api.GUIDED_STEPS.every(step => phases.has(step.phase))).toBe(true);
    const ids = new Set(api.GUIDED_STEP_IDS);
    for (const preset of api.GUIDED_PRESETS) {
      expect(preset.stepIds === null || preset.stepIds.every(id => ids.has(id))).toBe(true);
    }
    expect(Object.keys(api.GUIDED_TOUR_MAP)).toEqual(api.GUIDED_STEP_IDS);
    const renderedShell = host + read('view_full_pack_run_source.jsx');
    for (const domId of Object.values(api.GUIDED_TOUR_MAP)) {
      expect(renderedShell.includes(`id="${domId}"`) || renderedShell.includes(`id='${domId}'`), domId).toBe(true);
    }
  });

  it('keeps synchronous cold-start sanitizers behaviorally aligned with the module', () => {
    const local = hostFallbacks();
    const remote = moduleApi();
    expect(local.GUIDED_STEP_IDS).toEqual(remote.GUIDED_STEP_IDS);
    expect(local.GUIDED_DELIVERY_EVIDENCE_KEYS).toEqual(remote.GUIDED_DELIVERY_EVIDENCE_KEYS);
    const raw = {
      guidedStep: 99,
      selectedIds: ['quiz', 'unknown', 'quiz'],
      completedSteps: ['analysis', 'unknown'],
      skippedIds: ['faq', 'unknown'],
      deliveryEvidence: { exportCreated: true, privateValue: true },
      planBrief: { title: '  My lesson  ', stepReasons: { quiz: ' Check learning ', unknown: 'discard' } },
    };
    expect(local.normalizeGuidedProgress(raw)).toEqual(remote.normalizeGuidedProgress(raw));
    expect(local.normalizeGuidedPlanBrief(raw.planBrief)).toEqual(remote.normalizeGuidedPlanBrief(raw.planBrief));
  });

  it('keeps only a resilient bridge, synchronous sanitizer fallback, and recovery UI in every shell', () => {
    for (const file of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const shell = read(file);
      expect(shell, file).toContain("loadModule('GuidedModeConfig'");
      expect(shell, file).toContain("'HistoryPanel', 'GuidedModeConfig'");
      expect(shell, file).toContain('const _alloGuidedModeConfig = () =>');
      expect(sidebarView(shell, 'WorkspaceSidebarHeader'), file).toContain('guidedMode && !guidedModeConfigReady');
      expect(sidebarView(shell, 'WorkspaceSidebarHeader'), file).toContain('Guided Mode needs one more tool');
      expect(sidebarView(shell, 'WorkspaceSidebarHeader'), file).toContain('Retry loading');
      expect(sidebarView(shell, 'WorkspaceSidebarHeader'), file).toContain('Exit Guided Mode');
      expect(shell, file).toContain('const normalizeGuidedProgress');
      expect(shell, file).not.toContain('const GUIDED_PHASES = [');
      expect(shell, file).not.toContain('const GUIDED_STEPS = [');
      expect(shell, file).not.toContain('const GUIDED_PRESETS = [');
      expect(shell, file).not.toContain('const GUIDED_TOUR_MAP = {');
    }
  });

  it('is build-managed and keeps root/public module bytes identical', () => {
    expect(read('build.js')).toContain("filename: 'guided_mode_config_module.js'");
    expect(read('build.js')).toContain("require('./_build_guided_mode_config_module.js').buildGuidedModeConfigModule(src)");
    expect(read('desktop/web-app/public/guided_mode_config_module.js')).toBe(moduleCode);
    expect(source).toContain('window.AlloModules.GuidedModeConfig = {');
  });
});


describe('Focused reading path and saved-progress compatibility', () => {
  it('keeps reading essentials and delivery while leaving extra tools available', () => {
    const api = moduleApi();
    const preset = api.GUIDED_PRESETS.find(item => item.id === 'reading-access');
    const progress = api.normalizeGuidedProgress({ selectedIds: preset.stepIds });
    const active = api.GUIDED_STEP_IDS.filter(id => progress.selectedIds.includes(id));
    expect(active).toEqual(['source-input', 'analysis', 'glossary', 'simplified', 'directions', 'package-deliver', '_final']);
    expect(api.GUIDED_STEP_IDS).toEqual(expect.arrayContaining(['image', 'outline', 'sentence-frames', 'quiz', 'lesson-plan']));
  });

  it('resumes an existing longer reading path without resetting or removing work', () => {
    const api = moduleApi();
    const oldSteps = ['analysis', 'glossary', 'simplified', 'outline', 'image', 'sentence-frames', 'quiz', 'lesson-plan', 'directions'];
    const progress = api.normalizeGuidedProgress({ selectedIds: oldSteps, stepId: 'image',
      completedSteps: ['analysis', 'glossary', 'simplified', 'outline'], createdHistoryIds: ['saved-reading'],
      deliveryEvidence: { exportCreated: true } });
    const active = api.GUIDED_STEP_IDS.filter(id => progress.selectedIds.includes(id));
    expect(active).toHaveLength(12);
    expect(active[progress.guidedStep]).toBe('image');
    expect(progress.completedSteps).toEqual(['analysis', 'glossary', 'simplified', 'outline']);
    expect(progress.createdHistoryIds).toEqual(['saved-reading']);
    expect(progress.deliveryEvidence.exportCreated).toBe(true);
  });
});
