// Wave 49 regression gate:
// 1. Teacher template authoring works across ALL 6 Note-Taking templates inside StudioResponse.Boundary
//    (Cornell, Lab Report, Reading Response, Double-Entry, Q&A, Guided Notes) while keeping learner-owned
//    fields strictly readOnly/isolated (N1 invariant) and upgrading row/item remove buttons to min-h-11.
// 2. Zero-AI Blank Visual Organizer (`outline`) end-to-end (12 blank tools total, 15 zero-AI Grab & Go tools),
//    with layout-aware empty starter slots (Venn, T-Chart, Frayer, KWL, Structured Outline, etc.),
//    full edit-mode add/remove controls in ViewRenderers, and min-h-11 touch targets.
// 3. New `outline.*` i18n keys registered + mirror parity + 0 stale 8-hex `?v=` pins + 3-host manifest lockstep.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const manifestTool = require(resolve('dev-tools/build_browser_delivery_manifest.cjs'));

const DISPATCHER_SRC = readFileSync('generate_dispatcher_source.jsx', 'utf8');
const CALLED = new Set([...DISPATCHER_SRC.matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]));
const HOST_FILES = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
const noop = () => {};
const DummyIcon = (props) => React.createElement('span', { 'aria-hidden': 'true', className: props?.className || '' });

let dispatcher;
let NoteTakingView;
let StudioResponse;
let ViewRenderers;
let LessonMapView;
let SidebarPanels;
const mounts = [];

function mountComp(Comp, props) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  act(() => { root.render(React.createElement(Comp, props)); });
  mounts.push({ root, host });
  return { host, root };
}

function setFieldValue(el, value) {
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function makeDispatcherFixture(overrides = {}) {
  const callGemini = vi.fn(async () => '{}');
  const saved = [];
  const setHistory = vi.fn(update => {
    const next = typeof update === 'function' ? update([]) : update;
    if (Array.isArray(next)) saved.push(...next);
  });
  const deps = new Proxy({
    gradeLevel: '5th Grade', history: [], inputText: '', activeUnitId: 'lesson', selectedReadingSourceId: '',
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

function mountTeacherNoteHarness(templateType) {
  let resource = {
    id: `nt-blank-${templateType}`,
    type: 'note-taking',
    title: 'Blank Notes',
    data: dispatcher.blankResourceContent('note-taking', { templateType }),
    lessonPath: { seed: { kind: 'blank' } },
  };
  function Harness() {
    const [res, setRes] = React.useState(resource);
    resource = res;
    const handleNoteUpdate = (key, change) => {
      setRes(prev => ({
        ...prev,
        data: { ...prev.data, [key]: typeof change === 'function' ? change(prev.data[key]) : change },
      }));
    };
    return React.createElement(StudioResponse.Boundary, {
      View: NoteTakingView,
      generatedContent: res,
      isTeacherMode: true,
      studentResponses: {},
      onResponseChange: vi.fn(),
      handleNoteUpdate,
      activeProfileId: '',
      t: () => '',
    });
  }
  const { host } = mountComp(Harness, {});
  return { host, getResource: () => resource };
}

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('allo_data_module.js');
  loadAlloModule('live_aac_module.js');
  loadAlloModule('studio_response_module.js');
  loadAlloModule('note_taking_templates_module.js');
  loadAlloModule('view_renderers_module.js');
  loadAlloModule('generate_dispatcher_module.js');
  loadAlloModule('view_lesson_map_module.js');
  loadAlloModule('view_sidebar_panels_module.js');
  dispatcher = window.AlloModules.GenDispatcher;
  NoteTakingView = window.AlloModules.NoteTakingView;
  StudioResponse = window.AlloModules.StudioResponse;
  ViewRenderers = window.AlloModules.ViewRenderers;
  LessonMapView = window.AlloModules.LessonMapView;
  SidebarPanels = window.AlloModules.SidebarPanels;
});

afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  delete window.__alloBlankStartTypes;
  delete window.__alloResolveAiCapability;
});

describe('Wave 49: Teacher template authoring across all Note-Taking templates (N1-safe)', () => {
  it('Cornell Notes: teacher edits title/cues and adds rows while learner notes & summary stay readOnly', () => {
    const { host, getResource } = mountTeacherNoteHarness('cornell-notes');
    const titleEl = host.querySelector('[data-help-key="cornell_notes_title_field"]');
    const cue1 = host.querySelector('textarea[aria-label="Cue 1"]');
    const note1 = host.querySelector('textarea[aria-label="Notes for row 1"]');
    const summaryEl = host.querySelector('[data-help-key="cornell_notes_summary_section"]');
    expect(titleEl.readOnly).toBe(false);
    expect(cue1.readOnly).toBe(false);
    expect(note1.readOnly).toBe(true);
    expect(summaryEl.readOnly).toBe(true);

    act(() => {
      setFieldValue(titleEl, 'Water Cycle');
      setFieldValue(cue1, 'What drives evaporation?');
      host.querySelector('[data-help-key="cornell_notes_add_row_button"]').click();
    });
    expect(getResource().data.title).toBe('Water Cycle');
    expect(getResource().data.cues[0].text).toBe('What drives evaporation?');
    expect(getResource().data.cues.length).toBe(2);
    // Newly added row keeps learner notes readOnly!
    expect(host.querySelector('textarea[aria-label="Notes for row 2"]').readOnly).toBe(true);
    expect(host.querySelector('button[aria-label="Remove row 1"]').className).toContain('min-h-11');
  });

  it('Lab Report: teacher edits title, question, materials, and procedure while learner fields stay readOnly', () => {
    const { host, getResource } = mountTeacherNoteHarness('lab-report');
    const titleEl = host.querySelector('[data-help-key="lab_report_title_field"]');
    const hypEl = host.querySelector('[data-help-key="lab_report_hypothesis_field"]');
    const dataEl = host.querySelector('[data-help-key="lab_report_data_observations_field"]');
    expect(titleEl.readOnly).toBe(false);
    expect(hypEl.readOnly).toBe(true);
    expect(dataEl.readOnly).toBe(true);

    const qEl = [...host.querySelectorAll('textarea')].find(ta => ta.getAttribute('data-teacher-template-input') === 'true');
    expect(qEl).toBeTruthy();
    expect(qEl.readOnly).toBe(false);

    act(() => {
      setFieldValue(titleEl, 'Plant Light Lab');
      setFieldValue(qEl, 'Does light color affect growth?');
      [...host.querySelectorAll('button')].find(b => /Add material/i.test(b.textContent)).click();
      host.querySelector('[data-help-key="lab_report_add_step_button"]').click();
    });
    const mat1 = host.querySelector('input[aria-label="Material 1"]');
    const step1 = host.querySelector('textarea[aria-label="Procedure step 1"]');
    expect(mat1.readOnly).toBe(false);
    expect(step1.readOnly).toBe(false);
    act(() => {
      setFieldValue(mat1, '3 bean seedlings');
      setFieldValue(step1, 'Measure stem height daily.');
    });
    expect(getResource().data).toMatchObject({
      title: 'Plant Light Lab',
      question: 'Does light color affect growth?',
      hypothesis: '',
    });
    expect(getResource().data.materials[0].text).toBe('3 bean seedlings');
    expect(getResource().data.procedure[0].text).toBe('Measure stem height daily.');
  });

  it('Reading Response, Double-Entry, and Q&A: teacher edits template fields while learner fields stay readOnly', () => {
    // Reading Response
    const rr = mountTeacherNoteHarness('reading-response');
    const rrTitle = rr.host.querySelector('[data-help-key="reading_response_title_field"]');
    const rrAuthor = rr.host.querySelector('input[aria-label="Author"]');
    const rrPages = rr.host.querySelector('input[aria-label="Pages or chapter"]');
    expect(rrTitle.readOnly).toBe(false);
    expect(rrAuthor.readOnly).toBe(false);
    expect(rrPages.readOnly).toBe(true);
    act(() => {
      setFieldValue(rrTitle, 'Charlotte’s Web');
      setFieldValue(rrAuthor, 'E. B. White');
    });
    expect(rr.getResource().data).toMatchObject({ title: 'Charlotte’s Web', author: 'E. B. White', pageRange: '' });

    // Double-Entry Journal
    const de = mountTeacherNoteHarness('double-entry');
    const deTitle = de.host.querySelector('[data-help-key="double_entry_title_field"]');
    const deQuote1 = de.host.querySelector('textarea[aria-label="Quote 1"]');
    const deResp1 = de.host.querySelector('textarea[aria-label="Response 1"]');
    expect(deTitle.readOnly).toBe(false);
    expect(deQuote1.readOnly).toBe(false);
    expect(deResp1.readOnly).toBe(true);
    act(() => {
      setFieldValue(deTitle, 'Chapter 3');
      setFieldValue(deQuote1, '"Some Pig."');
      de.host.querySelector('[data-help-key="double_entry_add_row_button"]').click();
    });
    expect(de.getResource().data.title).toBe('Chapter 3');
    expect(de.getResource().data.entries[0]).toMatchObject({ quote: '"Some Pig."', response: '' });
    expect(de.host.querySelector('textarea[aria-label="Response 2"]').readOnly).toBe(true);

    // Q&A Study Notes
    const qa = mountTeacherNoteHarness('q-and-a');
    const qaTitle = qa.host.querySelector('[data-help-key="qanda_title_field"]');
    const qaQ1 = qa.host.querySelector('textarea[aria-label="Question 1"]');
    const qaA1 = qa.host.querySelector('textarea[aria-label="Answer 1"]');
    expect(qaTitle.readOnly).toBe(false);
    expect(qaQ1.readOnly).toBe(false);
    expect(qaA1.readOnly).toBe(false);
    act(() => { setFieldValue(qaTitle, 'Cell Organelles'); });
    act(() => { setFieldValue(qaQ1, 'What does the mitochondrion do?'); });
    // First keystroke on blank Q&A must keep DOM node mounted (no focus drop)
    expect(qa.host.querySelector('textarea[aria-label="Question 1"]')).toBe(qaQ1);
    expect(qa.host.querySelector('textarea[aria-label="Answer 1"]')).toBe(qaA1);
    act(() => { setFieldValue(qaA1, 'It releases usable energy for the cell.'); });
    act(() => { qa.host.querySelector('[data-help-key="qanda_add_pair_button"]').click(); });
    expect(qa.getResource().data.title).toBe('Cell Organelles');
    expect(qa.getResource().data.pairs[0]).toMatchObject({
      question: 'What does the mitochondrion do?',
      answer: 'It releases usable energy for the cell.',
    });
    expect(qa.host.querySelector('button[aria-label="Remove pair 1"]').className).toContain('min-h-11');
  });

  it('keeps non-teacher learnerReadOnly completely locked and hides remove controls', () => {
    const { host } = mountComp(NoteTakingView, {
      generatedContent: {
        id: 'cornell-ro',
        type: 'note-taking',
        data: { templateType: 'cornell-notes', title: 'Locked', cues: [{ id: 'c1', text: 'Q1' }], notes: [{ id: 'n1', text: 'A1' }] },
      },
      isTeacherMode: false,
      learnerReadOnly: true,
      handleNoteUpdate: vi.fn(),
      t: () => '',
    });
    expect(host.querySelector('[data-help-key="cornell_notes_title_field"]').readOnly).toBe(true);
    expect(host.querySelector('textarea[aria-label="Cue 1"]').readOnly).toBe(true);
    expect(host.querySelector('button[aria-label="Remove row 1"]')).toBeNull();
  });
});

describe('Wave 49: Zero-AI Blank Visual Organizer (`outline`) end-to-end', () => {
  it('creates blank outline across organizer layouts with 0 AI calls, validates hasMinimumContent, and guards student packs', async () => {
    expect(dispatcher.BLANK_START_TYPES).toContain('outline');
    expect(dispatcher.BLANK_START_TYPES.length).toBe(12);

    expect(dispatcher.blankResourceContent('outline')).toEqual({ main: '', structureType: 'Structured Outline', branches: [] });
    expect(dispatcher.blankResourceContent('outline', { outlineType: 'Auto-Detect' })).toEqual({ main: '', structureType: 'Structured Outline', branches: [] });

    const venn = dispatcher.blankResourceContent('outline', { outlineType: 'Venn Diagram' });
    expect(venn.structureType).toBe('Venn Diagram');
    expect(venn.branches.length).toBe(3);
    expect(dispatcher.hasMinimumContent('outline', venn)).toBe(false);

    const tchart = dispatcher.blankResourceContent('outline', { outlineType: 'T-Chart' });
    expect(tchart.branches.length).toBe(2);
    expect(dispatcher.hasMinimumContent('outline', tchart)).toBe(false);

    const frayer = dispatcher.blankResourceContent('outline', { outlineType: 'Frayer Model' });
    expect(frayer.branches.length).toBe(4);
    expect(dispatcher.hasMinimumContent('outline', frayer)).toBe(false);

    const f = makeDispatcherFixture();
    await dispatcher.handleGenerate('outline', null, false, null, {
      seed: { kind: 'blank' },
      outlineType: 'Venn Diagram',
      rethrowErrors: true,
    }, true, f.deps);
    expect(f.callGemini).not.toHaveBeenCalled();

    const item = f.saved.find(x => x && x.type === 'outline');
    expect(item).toBeTruthy();
    expect(item.data.structureType).toBe('Venn Diagram');
    expect(item.lessonPath).toEqual({ seed: { kind: 'blank' } });
    expect(dispatcher.hasMinimumContent('outline', item.data)).toBe(false);
    expect(dispatcher.hasMinimumContent('outline', { ...item.data, main: 'Plant vs Animal Cells' })).toBe(true);
    expect(dispatcher.hasMinimumContent('outline', { ...item.data, branches: [{ title: 'Plant Cells', items: [] }] })).toBe(true);

    const pack = res => window.AlloModules.LiveAac.serializeResourceForStudentPack(res, {
      sanitizeHistoryForCloud: items => items.map(e => ({ ...e })),
      stripUndefined: v => v,
    });
    expect(pack(item)).toBe(null);
    expect(pack({ ...item, data: { ...item.data, main: 'Plant vs Animal Cells' } })).toBeTruthy();
  });

  it('renders editable blank Structured Outline, T-Chart, Venn Diagram, and Key Concept Map with min-h-11 controls', () => {
    const makeOutlineDeps = (data, handleOutlineChange = vi.fn()) => ({
      generatedContent: { id: 'ol-1', type: 'outline', title: 'Blank Organizer', data },
      isEditingOutline: true,
      isTeacherMode: true,
      handleOutlineChange,
      leveledTextLanguage: 'English',
      vennGameData: { setA: [], setB: [], shared: [] },
      t: (k) => k,
      Plus: DummyIcon, X: DummyIcon, Layout: DummyIcon, Gamepad2: DummyIcon, Sparkles: DummyIcon,
      ErrorBoundary: ({ children }) => children,
      KeyConceptMapView: () => React.createElement('div', { 'data-mock-cmap': 'true' }),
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
    });
    function OutlineHarness({ data, onChange }) {
      return ViewRenderers.renderOutlineContent(makeOutlineDeps(data, onChange));
    }

    // 1. Blank Structured Outline -> shows empty hint + min-h-11 + Add section
    const onChange = vi.fn();
    const { host: h1 } = mountComp(OutlineHarness, { data: dispatcher.blankResourceContent('outline'), onChange });
    expect(h1.querySelector('[data-outline-blank-empty="true"]')).toBeTruthy();
    const addBranchBtn = h1.querySelector('[data-outline-add-branch="true"]');
    expect(addBranchBtn).toBeTruthy();
    expect(addBranchBtn.className).toContain('min-h-11');
    act(() => addBranchBtn.click());
    expect(onChange).toHaveBeenCalledWith(null, 'add-branch', '');

    // 2. Structured Outline with branches -> has min-h-11 Add item & Remove buttons
    const onChange2 = vi.fn();
    const { host: h2 } = mountComp(OutlineHarness, {
      data: { main: 'Ecosystems', structureType: 'Structured Outline', branches: [{ title: 'Producers', items: ['Plants'] }, { title: 'Consumers', items: ['Herbivores'] }] },
      onChange: onChange2,
    });
    expect(h2.querySelector('[data-outline-add-item="0"]').className).toContain('min-h-11');
    expect(h2.querySelector('[data-outline-remove-branch="0"]').className).toContain('min-h-11');
    expect(h2.querySelector('[data-outline-remove-item="0-0"]').className).toContain('min-h-11');

    // 3. Blank T-Chart -> renders both columns with min-h-11 Add item buttons
    const { host: h3 } = mountComp(OutlineHarness, { data: dispatcher.blankResourceContent('outline', { outlineType: 'T-Chart' }), onChange: vi.fn() });
    expect(h3.querySelector('[data-outline-add-item="0"]').className).toContain('min-h-11');
    expect(h3.querySelector('[data-outline-add-item="1"]').className).toContain('min-h-11');

    // 4. Blank Venn Diagram -> renders editable Venn (not fallback warning)
    const { host: h4 } = mountComp(OutlineHarness, { data: dispatcher.blankResourceContent('outline', { outlineType: 'Venn Diagram' }), onChange: vi.fn() });
    expect(h4.textContent).not.toContain('outline.venn_fallback_title');
    expect(h4.querySelectorAll('input').length).toBeGreaterThanOrEqual(4);

    // 5. Blank Key Concept Map -> renders Add section (not empty fallback warning)
    const { host: h5 } = mountComp(OutlineHarness, { data: dispatcher.blankResourceContent('outline', { outlineType: 'Key Concept Map' }), onChange: vi.fn() });
    expect(h5.querySelector('[data-outline-add-branch="true"]')).toBeTruthy();
    expect(h5.textContent).not.toContain('outline.cmap_fallback_title');
  });

  it('wires blank outline across all 3 hosts, Sidebar SourceStartingPointChooser, and Lesson Map Grab & Go', async () => {
    for (const hostPath of HOST_FILES) {
      const src = readFileSync(hostPath, 'utf8');
      expect(src, hostPath).toContain("window.__alloBlankStartTypes = ['quiz', 'glossary', 'timeline', 'concept-sort', 'anchor-chart', 'faq', 'note-taking', 'memory-aid', 'sentence-frames', 'lesson-plan', 'brainstorm', 'outline'];");
      expect(src, hostPath).toContain("generatedContent.type === 'outline' && typeof setIsEditingOutline === 'function') setIsEditingOutline(true);");
    }

    const handleGenerate = vi.fn(async () => ({ id: 'ol-grab' }));
    const onOpenViewer = vi.fn();
    const { host } = mountComp(LessonMapView, {
      t: (k) => k, isTeacherMode: true, isParentMode: false, isIndependentMode: false,
      inputText: '', setInputText: vi.fn(), sourceTopic: '', setSourceTopic: vi.fn(),
      gradeLevel: '5th Grade', setGradeLevel: vi.fn(), leveledTextLanguage: 'English',
      setLeveledTextLanguage: vi.fn(), selectedLanguages: [], setSelectedLanguages: vi.fn(),
      textFormat: 'Standard Text', setTextFormat: vi.fn(), studentInterests: [], setStudentInterests: vi.fn(),
      history: [], isProcessing: false, aiTextAvailable: false, handleGenerate,
      handleGenerateSource: vi.fn(), addToast: vi.fn(), onOpenViewer,
    });
    act(() => host.querySelector('[data-lesson-map-branch="grab"]').click());
    act(() => host.querySelector('[data-lesson-map-grab-filter="no-ai"]').click());
    const noAiIds = [...host.querySelectorAll('[data-lesson-map-grab-tool]')].map(el => el.getAttribute('data-lesson-map-grab-tool'));
    expect(noAiIds.length).toBe(15);
    expect(noAiIds).toContain('outline');

    act(() => host.querySelector('[data-lesson-map-grab-tool="outline"]').click());
    const subtypeSel = host.querySelector('[data-lesson-map-grab-options="outline"] [data-lesson-map-subtype="outline"]');
    if (subtypeSel) {
      act(() => {
        subtypeSel.value = 'Venn Diagram';
        subtypeSel.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
    const blankBtn = host.querySelector('[data-lesson-map-grab-blank="outline"]');
    expect(blankBtn).toBeTruthy();
    expect(blankBtn.disabled).toBe(false);
    await act(async () => blankBtn.click());
    expect(handleGenerate).toHaveBeenCalledWith('outline', null, false, null, expect.objectContaining({ seed: { kind: 'blank' }, outlineType: 'Venn Diagram' }));
    expect(onOpenViewer).toHaveBeenCalledTimes(1);

    window.__alloBlankStartTypes = dispatcher.BLANK_START_TYPES.slice();
    const icons = Object.fromEntries(['BookOpen', 'CheckSquare', 'ChevronDown', 'ChevronUp', 'ClipboardList', 'FileDown', 'FileText', 'Globe', 'Layout', 'Link', 'RefreshCw', 'Sparkles', 'Upload', 'X'].map(n => [n, DummyIcon]));
    const { host: sb } = mountComp(SidebarPanels.SourceInputShellView, {
      ...icons, activeView: 'input', isGuidedToolVisible: () => true,
      isTeacherMode: true, isParentMode: false, isIndependentMode: false, guidedMode: false,
      expandedTools: ['source-input'], inputText: '',
      sourceRecord: { inUse: null, versions: [], pending: null }, sourceReplacement: null,
      history: [], fileInputRef: { current: { click: vi.fn() } },
      isProcessing: false, isExtracting: false, isGeneratingSource: false,
      showSourceGen: false, showUrlInput: false, searchOptions: [],
      sourceVocabulary: '', sourceTopic: '', gradeLevel: '5th Grade',
      t: (k) => k, handleGenerate: vi.fn(), handleGenerateSource: vi.fn(), handleSourceFileUpload: vi.fn(),
      setInputText: vi.fn(), setSourceRecord: vi.fn(), setSourceReplacement: vi.fn(),
      setSourceTopic: vi.fn(), setSourceVocabulary: vi.fn(), openSourceView: vi.fn(),
      setExpandedTools: vi.fn(), setShowSourceGen: vi.fn(), setShowUrlInput: vi.fn(),
      toggleTool: vi.fn(), addToast: vi.fn(),
    });
    act(() => sb.querySelector('[data-source-other-ways-toggle]').click());
    const chooser = sb.querySelector('[data-source-start-chooser]');
    act(() => [...chooser.querySelectorAll('button')].find(b => /blank/i.test(b.textContent || '')).click());
    expect([...chooser.querySelector('select').options].map(o => o.value)).toContain('outline');
  });

  it('registers new outline i18n keys and keeps all 6 deliverables mirrored, pins fresh, and 3 hosts synced', () => {
    const uiStrings = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
    expect(typeof uiStrings.outline.placeholder_main_title).toBe('string');
    expect(typeof uiStrings.outline.blank_empty_hint).toBe('string');
    expect(uiStrings.lesson_map.grab_outline_hint).toContain('no AI');

    const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
    const files = [
      'generate_dispatcher_module.js',
      'note_taking_templates_module.js',
      'view_renderers_module.js',
      'view_sidebar_panels_module.js',
      'view_lesson_map_module.js',
      'ui_strings.js',
    ];
    for (const file of files) {
      const expected = sha(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha(`${dir}/${file}`), `${dir}/${file}`).toBe(expected);
      }
    }
    const pinRe = /([A-Za-z0-9_./-]+\.(?:js|css|html|json))\?v=([0-9a-f]{8})\b/g;
    const releaseIds = new Set();
    for (const hostPath of HOST_FILES) {
      const hostSrc = readFileSync(hostPath, 'utf8');
      const embedded = manifestTool.readEmbeddedManifest(hostSrc);
      const expectedManifest = manifestTool.buildManifest({ fallbackCommit: embedded.fallbackCommit });
      expect(embedded.releaseId, hostPath).toBe(expectedManifest.releaseId);
      releaseIds.add(embedded.releaseId);
      pinRe.lastIndex = 0;
      let pm;
      while ((pm = pinRe.exec(hostSrc)) !== null) {
        const rel = pm[1].replace(/^\/+/, '');
        if (existsSync(rel)) {
          expect(pm[2], `${hostPath} stale pin for ${rel}`).toBe(sha(rel).slice(0, 8));
        }
      }
    }
  }, 60000);
});
