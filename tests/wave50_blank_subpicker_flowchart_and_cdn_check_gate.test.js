// Wave 50 Track B regression gate:
// 1. Sidebar Blank-Resource sub-picker (Note-Taking 6 templates, Visual Organizer
//    9 layouts, Writing Scaffolds 2 formats) preserved through normalizeGenerationSeed
//    -> blankResourceContent with 0 AI calls.
// 2. Blank Flow Chart opens with 3 editable starter steps + full min-h-11
//    + Add step / Remove step / + Add detail / Remove detail controls in
//    FlowTopologyBoard + full add/remove controls in static Venn Diagram edit mode.
// 3. Read-only CDN ?v= pin hygiene checker (`dev-tools/cache_bust_module_urls.cjs --check`
//    and `--strict-freshness`).
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { loadAlloModule } from './setup.js';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';

const require = createRequire(import.meta.url);
const cacheBustTool = require('../dev-tools/cache_bust_module_urls.cjs');

const DISPATCHER_SRC = readFileSync('generate_dispatcher_source.jsx', 'utf8');
const CALLED = new Set([...DISPATCHER_SRC.matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]));
const noop = () => {};
const DummyIcon = (props) => React.createElement('span', { 'aria-hidden': 'true', className: props?.className || '' });

let dispatcher;
let SidebarPanels;
let ViewRenderers;
const mounts = [];
const tempDirs = [];

function mountComp(Comp, props) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  act(() => { root.render(React.createElement(Comp, props)); });
  mounts.push({ root, host });
  return { host, root };
}

function makeDispatcherFixture(overrides = {}) {
  const callGemini = vi.fn(async () => '{}');
  const saved = [];
  const setHistory = vi.fn(update => {
    const next = typeof update === 'function' ? update([]) : update;
    if (Array.isArray(next)) saved.push(...next);
  });
  const deps = new Proxy({
    gradeLevel: '6th Grade', history: [], inputText: '', activeUnitId: 'lesson', selectedReadingSourceId: '',
    differentiationRange: 'None', leveledTextLanguage: 'English', selectedLanguages: [], studentInterests: [],
    guidedMode: false, guidedStep: 0, standardsInput: '', targetStandards: [], standardsPromptString: '',
    sourceTopic: '', currentUiLanguage: 'English', generatedContent: null,
    audioRef: { current: null }, alloBotRef: { current: null },
    GUIDED_STEPS: [], callGemini, setHistory, callImagen: vi.fn(),
    extractSourceTextForProcessing: text => ({ text, englishBlock: '', isBilingual: false }), cleanJson: String,
    getGroupDifferentiationContext: () => '', getDefaultTitle: type => type, t: key => key,
    resolveTranslationPolicy: () => ({ enabled: false, target: 'English' }), chunkText: text => [text],
    countWords: text => text.trim().split(/\s+/).length, formatLessonDNA: () => '', selectedConcepts: [],
    TIMELINE_MODE_DEFINITIONS: window.AlloModules.AlloData.TIMELINE_MODE_DEFINITIONS,
    ...overrides,
  }, { get: (target, key) => (key in target ? target[key] : (typeof key === 'string' && CALLED.has(key) ? noop : undefined)) });
  return { deps, callGemini, saved };
}

function makeOutlineDeps(data, handleOutlineChange = vi.fn()) {
  return {
    generatedContent: { id: 'ol-w50', type: 'outline', title: 'Blank Organizer', data },
    isEditingOutline: true,
    isTeacherMode: true,
    handleOutlineChange,
    leveledTextLanguage: 'English',
    vennGameData: { setA: [], setB: [], shared: [] },
    t: () => '',
    Plus: DummyIcon, X: DummyIcon, Layout: DummyIcon, Gamepad2: DummyIcon, Sparkles: DummyIcon,
    ErrorBoundary: ({ children }) => children,
    KeyConceptMapView: () => null,
    VennGame: () => null,
    TChartSortGame: () => null,
    PipelineBuilderGame: () => null,
    OutlineSortGame: () => null,
    ConceptMapSortGame: () => null,
    FishboneSortGame: () => null,
    ProblemSolutionSortGame: () => null,
    CauseEffectSortGame: () => null,
    FrayerSortGame: () => null,
    SeeThinkWonderSortGame: () => null,
    StoryMapSortGame: () => null,
    MemoryPalaceView: () => null,
    ConceptSpace3DView: () => null,
  };
}

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('allo_data_module.js');
  loadAlloModule('generate_dispatcher_module.js');
  loadAlloModule('view_sidebar_panels_module.js');
  loadAlloModule('view_renderers_module.js');
  dispatcher = window.AlloModules.GenDispatcher;
  SidebarPanels = window.AlloModules.SidebarPanels;
  ViewRenderers = window.AlloModules.ViewRenderers;
});

afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  while (tempDirs.length) rmSync(tempDirs.pop(), { recursive: true, force: true });
  delete window.__alloBlankStartTypes;
});

describe('Wave 50 Track B: Blank subtype preservation & Flow Chart starter steps', () => {
  it('gives blank Flow Charts and Process Flow / Sequence 3 editable starter steps (0 AI calls)', async () => {
    const flow = dispatcher.blankResourceContent('outline', { outlineType: 'Flow Chart' });
    expect(flow.structureType).toBe('Flow Chart');
    expect(flow.branches).toHaveLength(3);
    expect(dispatcher.hasMinimumContent('outline', flow)).toBe(false);

    const proc = dispatcher.blankResourceContent('outline', { outlineType: 'Process Flow / Sequence' });
    expect(proc.branches).toHaveLength(3);

    const f1 = makeDispatcherFixture();
    await dispatcher.handleGenerate('outline', null, false, null, {
      seed: { kind: 'blank', outlineType: 'Flow Chart' },
      rethrowErrors: true,
    }, true, f1.deps);
    expect(f1.callGemini).not.toHaveBeenCalled();
    const savedFlow = f1.saved.find(x => x && x.type === 'outline');
    expect(savedFlow.data.structureType).toBe('Flow Chart');
    expect(savedFlow.data.branches).toHaveLength(3);
    expect(savedFlow.lessonPath).toEqual({ seed: { kind: 'blank', outlineType: 'Flow Chart' } });

    const f2 = makeDispatcherFixture();
    await dispatcher.handleGenerate('note-taking', null, false, null, {
      seed: { kind: 'blank', templateType: 'guided-notes' },
      rethrowErrors: true,
    }, true, f2.deps);
    expect(f2.callGemini).not.toHaveBeenCalled();
    const savedNotes = f2.saved.find(x => x && x.type === 'note-taking');
    expect(savedNotes.data.templateType).toBe('guided-notes');
    expect(savedNotes.lessonPath).toEqual({ seed: { kind: 'blank', templateType: 'guided-notes' } });

    const f3 = makeDispatcherFixture();
    await dispatcher.handleGenerate('sentence-frames', null, false, null, {
      seed: { kind: 'blank', frameType: 'Paragraph Frame' },
      rethrowErrors: true,
    }, true, f3.deps);
    expect(f3.callGemini).not.toHaveBeenCalled();
    const savedFrames = f3.saved.find(x => x && x.type === 'sentence-frames');
    expect(savedFrames.data.frameType).toBe('Paragraph Frame');
    expect(savedFrames.lessonPath).toEqual({ seed: { kind: 'blank', frameType: 'Paragraph Frame' } });
  });
});

describe('Wave 50 Track B: Sidebar SourceStartingPointChooser blank sub-pickers', () => {
  function mountChooser(handleGenerate = vi.fn(async () => {})) {
    window.__alloBlankStartTypes = dispatcher.BLANK_START_TYPES.slice();
    const icons = Object.fromEntries(['BookOpen', 'CheckSquare', 'ChevronDown', 'ChevronUp', 'ClipboardList', 'FileDown', 'FileText', 'Globe', 'Layout', 'Link', 'RefreshCw', 'Sparkles', 'Upload', 'X'].map(n => [n, DummyIcon]));
    const { host } = mountComp(SidebarPanels.SourceInputShellView, {
      ...icons, activeView: 'input', isGuidedToolVisible: () => true,
      isTeacherMode: true, isParentMode: false, isIndependentMode: false, guidedMode: false,
      expandedTools: ['source-input'], inputText: '',
      sourceRecord: { inUse: null, versions: [], pending: null }, sourceReplacement: null,
      history: [], fileInputRef: { current: { click: vi.fn() } },
      isProcessing: false, isExtracting: false, isGeneratingSource: false,
      showSourceGen: false, showUrlInput: false, searchOptions: [],
      sourceVocabulary: '', sourceTopic: '', gradeLevel: '6th Grade',
      t: () => '', handleGenerate, handleGenerateSource: vi.fn(), handleSourceFileUpload: vi.fn(),
      setInputText: vi.fn(), setSourceRecord: vi.fn(), setSourceReplacement: vi.fn(),
      setSourceTopic: vi.fn(), setSourceVocabulary: vi.fn(), openSourceView: vi.fn(),
      setExpandedTools: vi.fn(), setShowSourceGen: vi.fn(), setShowUrlInput: vi.fn(),
      toggleTool: vi.fn(), addToast: vi.fn(),
    });
    act(() => host.querySelector('[data-source-other-ways-toggle]').click());
    const chooser = host.querySelector('[data-source-start-chooser]');
    act(() => [...chooser.querySelectorAll('button')].find(b => /Blank resource/i.test(b.textContent || '')).click());
    return { chooser, handleGenerate };
  }

  it('shows sub-pickers for Note-Taking (6), Visual Organizer (9), and Writing Scaffolds (2) and submits chosen subtype', async () => {
    const handleGenerate = vi.fn(async () => {});
    const { chooser } = mountChooser(handleGenerate);
    const resSelect = chooser.querySelector('select[id$="-blank-resource"]');

    // 1. Note-Taking -> 6 templates
    act(() => { resSelect.value = 'note-taking'; resSelect.dispatchEvent(new Event('change', { bubbles: true })); });
    const noteSel = chooser.querySelector('[data-blank-note-template]');
    expect(noteSel).toBeTruthy();
    expect(noteSel.className).toContain('min-h-11');
    expect(noteSel.options).toHaveLength(6);
    act(() => { noteSel.value = 'lab-report'; noteSel.dispatchEvent(new Event('change', { bubbles: true })); });
    await act(async () => { chooser.querySelector('button[type="submit"]').click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('note-taking', null, false, null, expect.objectContaining({
      seed: { kind: 'blank', templateType: 'lab-report' },
    }));

    // 2. Visual Organizer -> 9 layouts
    act(() => { resSelect.value = 'outline'; resSelect.dispatchEvent(new Event('change', { bubbles: true })); });
    const outSel = chooser.querySelector('[data-blank-outline-layout]');
    expect(outSel).toBeTruthy();
    expect(outSel.className).toContain('min-h-11');
    expect(outSel.options).toHaveLength(9);
    act(() => { outSel.value = 'Flow Chart'; outSel.dispatchEvent(new Event('change', { bubbles: true })); });
    await act(async () => { chooser.querySelector('button[type="submit"]').click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('outline', null, false, null, expect.objectContaining({
      seed: { kind: 'blank', outlineType: 'Flow Chart' },
    }));

    // 3. Writing Scaffolds -> 2 formats
    act(() => { resSelect.value = 'sentence-frames'; resSelect.dispatchEvent(new Event('change', { bubbles: true })); });
    const frameSel = chooser.querySelector('[data-blank-frame-type]');
    expect(frameSel).toBeTruthy();
    expect(frameSel.className).toContain('min-h-11');
    expect(frameSel.options).toHaveLength(2);
    act(() => { frameSel.value = 'Paragraph Frame'; frameSel.dispatchEvent(new Event('change', { bubbles: true })); });
    await act(async () => { chooser.querySelector('button[type="submit"]').click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('sentence-frames', null, false, null, expect.objectContaining({
      seed: { kind: 'blank', frameType: 'Paragraph Frame' },
    }));

    // 4. Plain blank tool (quiz) -> no sub-picker, sends { kind: 'blank' }
    act(() => { resSelect.value = 'quiz'; resSelect.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(chooser.querySelector('[data-blank-note-template]')).toBeNull();
    expect(chooser.querySelector('[data-blank-outline-layout]')).toBeNull();
    expect(chooser.querySelector('[data-blank-frame-type]')).toBeNull();
    await act(async () => { chooser.querySelector('button[type="submit"]').click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('quiz', null, false, null, expect.objectContaining({
      seed: { kind: 'blank' },
    }));
  });
});

describe('Wave 50 Track B: Flow Chart & Venn Diagram full editing controls (min-h-11)', () => {
  function OutlineHarness({ data, onChange }) {
    return ViewRenderers.renderOutlineContent(makeOutlineDeps(data, onChange));
  }

  it('FlowTopologyBoard renders + Add step, Remove step, + Add detail, Remove detail with min-h-11 targets', () => {
    const onChange = vi.fn();
    const { host } = mountComp(OutlineHarness, {
      data: dispatcher.blankResourceContent('outline', { outlineType: 'Flow Chart' }),
      onChange,
    });
    const addStep = host.querySelector('[data-flow-add-step="true"]');
    const removeStep = host.querySelector('[data-flow-remove-step="0"]');
    const addDetail = host.querySelector('[data-flow-add-item="0"]');
    const removeDetail = host.querySelector('[data-flow-remove-item="0-0"]');
    expect(addStep && addStep.className).toContain('min-h-11');
    expect(removeStep && removeStep.className).toContain('min-h-11');
    expect(addDetail && addDetail.className).toContain('min-h-11');
    expect(removeDetail && removeDetail.className).toContain('min-h-11');

    act(() => addStep.click());
    expect(onChange).toHaveBeenCalledWith(null, 'add-branch', '');
    act(() => removeStep.click());
    expect(onChange).toHaveBeenCalledWith(0, 'remove-branch');
    act(() => addDetail.click());
    expect(onChange).toHaveBeenCalledWith(0, 'add-item', '');
    act(() => removeDetail.click());
    expect(onChange).toHaveBeenCalledWith(0, 'remove-item', null, 0);

    // Empty 0-step Flow Chart shows explicit empty state with + Add step
    const onEmpty = vi.fn();
    const { host: hEmpty } = mountComp(OutlineHarness, {
      data: { main: '', structureType: 'Flow Chart', branches: [] },
      onChange: onEmpty,
    });
    expect(hEmpty.querySelector('[data-flow-blank-empty="true"]')).toBeTruthy();
    const emptyAdd = hEmpty.querySelector('[data-flow-add-step-empty="true"]');
    expect(emptyAdd && emptyAdd.className).toContain('min-h-11');
    act(() => emptyAdd.click());
    expect(onEmpty).toHaveBeenCalledWith(null, 'add-branch', '');
  });

  it('Static Venn Diagram edit mode renders min-h-11 + Add item and Remove item across all 3 circles', () => {
    const onChange = vi.fn();
    const { host } = mountComp(OutlineHarness, {
      data: dispatcher.blankResourceContent('outline', { outlineType: 'Venn Diagram' }),
      onChange,
    });
    for (const idx of [0, 1, 2]) {
      const addBtn = host.querySelector(`[data-outline-add-item="${idx}"]`);
      const remBtn = host.querySelector(`[data-outline-remove-item="${idx}-0"]`);
      expect(addBtn && addBtn.className, `Venn add ${idx}`).toContain('min-h-11');
      expect(remBtn && remBtn.className, `Venn remove ${idx}`).toContain('min-h-11');
    }
    act(() => host.querySelector('[data-outline-add-item="2"]').click());
    expect(onChange).toHaveBeenCalledWith(2, 'add-item', '');
    act(() => host.querySelector('[data-outline-remove-item="1-0"]').click());
    expect(onChange).toHaveBeenCalledWith(1, 'remove-item', null, 0);
  });
});

describe('Wave 50 Track B: CDN pin hygiene checker (--check & --strict-freshness)', () => {
  function makePinFixture({ desktopContent = null, pinA = 'abcdef1', pinB = '1234567' } = {}) {
    const root = mkdtempSync(join(tmpdir(), 'alloflow-cdn-check-'));
    tempDirs.push(root);
    const canonical = [
      `loadModule('ModA', 'https://alloflow-cdn.pages.dev/mod_a_module.js?v=${pinA}');`,
      `loadModule('ModB', 'https://alloflow-cdn.pages.dev/mod_b_module.js?v=${pinB}');`,
      '',
    ].join('\n');
    const desktop = desktopContent !== null ? desktopContent : [
      `loadModule('ModA', './mod_a_module.js');`,
      `loadModule('ModB', 'https://alloflow-cdn.pages.dev/mod_b_module.js?v=${pinB}');`,
      '',
    ].join('\n');
    writeFileSync(join(root, 'mod_a_module.js'), '// mod a\n', 'utf8');
    writeFileSync(join(root, 'mod_b_module.js'), '// mod b\n', 'utf8');
    cacheBustTool.LOADER_FILES.forEach((rel, idx) => {
      const target = join(root, rel);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, idx === 0 ? canonical : desktop, 'utf8');
    });
    return root;
  }

  it('passes on synced hosts, warns on stale pins, and fails on mirror drift or --strict-freshness', () => {
    const cleanRoot = makePinFixture();
    const okReport = cacheBustTool.run({
      root: cleanRoot,
      argv: ['--check'],
      log: () => {},
      resolveCommit: (h) => `${h}${'0'.repeat(40 - h.length)}`,
      diffStaleModules: () => new Set(),
      getHeadShort: () => 'deadbeef1234',
    });
    expect(okReport.ok).toBe(true);
    expect(okReport.parityErrors).toEqual([]);
    expect(okReport.staleModules).toEqual([]);
    expect(okReport.desktopLocalCount).toBe(1);
    expect(okReport.desktopCdnMatchedCount).toBe(1);

    // Stale pin: non-blocking warning in --check, hard fail in --strict-freshness
    const warnReport = cacheBustTool.run({
      root: cleanRoot,
      argv: ['--check'],
      log: () => {},
      resolveCommit: (h) => `${h}${'0'.repeat(40 - h.length)}`,
      diffStaleModules: (commit, mods) => new Set(mods.filter(m => m === 'mod_a_module.js')),
      getHeadShort: () => 'deadbeef1234',
    });
    expect(warnReport.ok).toBe(true);
    expect(warnReport.staleModules).toEqual(['mod_a_module.js']);
    expect(warnReport.suggestedCommand).toContain('--hash=deadbeef1234 mod_a_module.js');

    expect(() => cacheBustTool.run({
      root: cleanRoot,
      argv: ['--check', '--strict-freshness'],
      log: () => {},
      resolveCommit: (h) => `${h}${'0'.repeat(40 - h.length)}`,
      diffStaleModules: (commit, mods) => new Set(mods.filter(m => m === 'mod_a_module.js')),
      getHeadShort: () => 'deadbeef1234',
    })).toThrow(/strict-freshness/i);

    // Mirror pin mismatch: hard error even without --strict-freshness
    const driftedRoot = makePinFixture({
      desktopContent: [
        `loadModule('ModA', './mod_a_module.js');`,
        `loadModule('ModB', 'https://alloflow-cdn.pages.dev/mod_b_module.js?v=9999999');`,
        '',
      ].join('\n'),
    });
    expect(() => cacheBustTool.run({
      root: driftedRoot,
      argv: ['--check'],
      log: () => {},
      resolveCommit: (h) => `${h}${'0'.repeat(40 - h.length)}`,
      diffStaleModules: () => new Set(),
      getHeadShort: () => 'deadbeef1234',
    })).toThrow(/mirror parity error/i);
  });
});
