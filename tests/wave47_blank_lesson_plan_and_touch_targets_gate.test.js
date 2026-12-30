// Wave 47 regression gate:
// 1. Zero-AI Blank Lesson Plan (`lesson-plan`) end-to-end (dispatcher, hasMinimumContent,
//    student-pack guard, LessonPlanView inline editing from empty, 3 hosts, Sidebar, Lesson Map Grab & Go).
// 2. WCAG 2.2 44px (`min-h-11`) touch targets on SentenceFramesView mode toggle,
//    LessonMapView Grab & Go filter chips, and LessonPlanView jump chips.
// 3. New `lesson_plan.placeholder_*` i18n keys registered in `ui_strings.js`.
// 4. Mirror parity + 0 stale 8-hex `?v=` pins + 3-host delivery manifest lockstep.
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

let dispatcher;
let LessonPlanView;
let SentenceFramesView;
let LessonMapView;
let SidebarPanels;
const mounts = [];

const DummyIcon = (props) => React.createElement('span', { 'aria-hidden': 'true', className: props?.className || '' });

function mountComp(Comp, props) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  act(() => { root.render(React.createElement(Comp, props)); });
  mounts.push({ root, host });
  return host;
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

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('allo_data_module.js');
  loadAlloModule('live_aac_module.js');
  loadAlloModule('generate_dispatcher_module.js');
  loadAlloModule('view_lesson_plan_module.js');
  loadAlloModule('view_sentence_frames_module.js');
  loadAlloModule('view_lesson_map_module.js');
  loadAlloModule('view_sidebar_panels_module.js');
  dispatcher = window.AlloModules.GenDispatcher;
  LessonPlanView = window.AlloModules.LessonPlanView;
  SentenceFramesView = window.AlloModules.SentenceFramesView;
  LessonMapView = window.AlloModules.LessonMapView;
  SidebarPanels = window.AlloModules.SidebarPanels;
});

afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  delete window.__alloBlankStartTypes;
  delete window.__alloResolveAiCapability;
});

describe('Wave 47: Zero-AI Blank Lesson Plan end-to-end', () => {
  it('creates blank lesson-plan with 0 AI calls, validates hasMinimumContent, and blocks unfilled student packs', async () => {
    expect(dispatcher.BLANK_START_TYPES).toContain('lesson-plan');
    expect(dispatcher.BLANK_START_TYPES.length).toBe(12);

    const f = makeDispatcherFixture();
    await dispatcher.handleGenerate('lesson-plan', null, false, null, { seed: { kind: 'blank' }, rethrowErrors: true }, true, f.deps);
    expect(f.callGemini).not.toHaveBeenCalled();

    const item = f.saved.find(x => x && x.type === 'lesson-plan');
    expect(item).toBeTruthy();
    expect(item.lessonPath).toEqual({ seed: { kind: 'blank' } });
    expect(item.data).toEqual({
      title: '',
      essentialQuestion: '',
      objectives: [],
      materialsNeeded: [],
      hook: '',
      directInstruction: '',
      guidedPractice: '',
      independentPractice: '',
      closure: '',
      successCriteria: [],
      extensions: [],
    });
    expect(dispatcher.hasMinimumContent('lesson-plan', item.data)).toBe(false);
    expect(dispatcher.hasMinimumContent('lesson-plan', {})).toBe(false);
    expect(dispatcher.hasMinimumContent('lesson-plan', { ...item.data, objectives: ['   '] })).toBe(false);

    // Filled in any core field -> true
    expect(dispatcher.hasMinimumContent('lesson-plan', { ...item.data, essentialQuestion: 'How do plants make food?' })).toBe(true);
    expect(dispatcher.hasMinimumContent('lesson-plan', { ...item.data, objectives: ['Explain photosynthesis'] })).toBe(true);
    expect(dispatcher.hasMinimumContent('lesson-plan', { ...item.data, materialsNeeded: ['Hand lens'] })).toBe(true);
    expect(dispatcher.hasMinimumContent('lesson-plan', { ...item.data, hook: { en: 'Show a wilted leaf.' } })).toBe(true);
    expect(dispatcher.hasMinimumContent('lesson-plan', 'Legacy plain text plan')).toBe(true);

    // Student pack omits unfilled blank lesson-plan and includes once filled
    const pack = res => window.AlloModules.LiveAac.serializeResourceForStudentPack(res, {
      sanitizeHistoryForCloud: items => items.map(e => ({ ...e })),
      stripUndefined: v => v,
    });
    expect(pack(item)).toBe(null);
    const filledItem = { ...item, data: { ...item.data, essentialQuestion: 'How do fractions compare to 1/2?' } };
    expect(pack(filledItem)).toBeTruthy();
  });

  it('renders a blank LessonPlanView in edit mode with placeholders, list editors, and no empty extensions card', () => {
    const handleLessonPlanChange = vi.fn();
    const blankData = dispatcher.blankResourceContent('lesson-plan');
    const el = mountComp(LessonPlanView, {
      activeView: 'lesson-plan',
      isTeacherMode: true,
      generatedContent: { id: 'lp-blank-1', type: 'lesson-plan', title: 'Blank Lesson Plan', data: blankData, lessonPath: { seed: { kind: 'blank' } } },
      isEditingLessonPlan: true,
      setIsEditingLessonPlan: vi.fn(),
      handleLessonPlanChange,
      handleCopyToClipboard: vi.fn(),
      handleExportPDF: vi.fn(),
      handleActivateNextLesson: vi.fn(),
      handleGenerateExtensionGuide: vi.fn(),
      isGeneratingExtensionGuide: {},
      isIndependentMode: false,
      isParentMode: false,
      gradeLevel: '5th Grade',
      sourceTopic: '',
      history: [],
      t: (k) => k,
      renderFormattedText: (v) => v,
      BilingualFieldRenderer: ({ text }) => React.createElement('span', null, typeof text === 'string' ? text : ''),
      normalizeMaterialItem: (v) => String(v || ''),
      getRows: () => 3,
      ClipboardList: DummyIcon, CheckCircle2: DummyIcon, Pencil: DummyIcon, Copy: DummyIcon,
      Printer: DummyIcon, Backpack: DummyIcon, Lightbulb: DummyIcon, Flag: DummyIcon,
      Sparkles: DummyIcon, BookOpen: DummyIcon, Users: DummyIcon, PenTool: DummyIcon,
      ListChecks: DummyIcon, RefreshCw: DummyIcon, ArrowRight: DummyIcon,
    });

    // Core 6 textareas render with helpful placeholders
    const textareas = [...el.querySelectorAll('textarea')];
    expect(textareas.length).toBeGreaterThanOrEqual(6);
    const placeholders = textareas.map(ta => ta.getAttribute('placeholder') || '').filter(Boolean);
    expect(placeholders.length).toBeGreaterThanOrEqual(6);

    // Materials & Objectives list editors render and allow adding an item
    const objEditor = el.querySelector('[data-lesson-list="objectives"]');
    const matEditor = el.querySelector('[data-lesson-list="materialsNeeded"]');
    expect(objEditor).toBeTruthy();
    expect(matEditor).toBeTruthy();
    act(() => { objEditor.querySelector('button').click(); });
    expect(handleLessonPlanChange).toHaveBeenCalledWith('objectives', expect.any(Function), null);
    const updater = handleLessonPlanChange.mock.calls[0][1];
    expect(updater([])).toEqual(['']);

    // Empty extensions array does NOT render a stray Extensions header
    expect(el.textContent).not.toContain('lesson_headers.extensions_header');
  });

  it('wires blank lesson-plan across all 3 hosts, SourceStartingPointChooser, and Lesson Map Grab & Go', async () => {
    for (const hostPath of HOST_FILES) {
      const src = readFileSync(hostPath, 'utf8');
      expect(src, hostPath).toContain("window.__alloBlankStartTypes = ['quiz', 'glossary', 'timeline', 'concept-sort', 'anchor-chart', 'faq', 'note-taking', 'memory-aid', 'sentence-frames', 'lesson-plan', 'brainstorm', 'outline'];");
      expect(src, hostPath).toContain("generatedContent.type === 'lesson-plan' && typeof setIsEditingLessonPlan === 'function') setIsEditingLessonPlan(true);");
    }

    // Lesson Map Grab & Go offers zero-AI Open blank button offline for lesson-plan
    const handleGenerate = vi.fn(async () => ({ id: 'lp-1' }));
    const onOpenViewer = vi.fn();
    const lm = mountComp(LessonMapView, {
      t: (k) => k, isTeacherMode: true, isParentMode: false, isIndependentMode: false,
      inputText: '', setInputText: vi.fn(), sourceTopic: '', setSourceTopic: vi.fn(),
      gradeLevel: '5th Grade', setGradeLevel: vi.fn(), leveledTextLanguage: 'English',
      setLeveledTextLanguage: vi.fn(), selectedLanguages: [], setSelectedLanguages: vi.fn(),
      textFormat: 'Standard Text', setTextFormat: vi.fn(), studentInterests: [], setStudentInterests: vi.fn(),
      history: [], isProcessing: false, aiTextAvailable: false, handleGenerate,
      handleGenerateSource: vi.fn(), addToast: vi.fn(), onOpenViewer,
    });
    act(() => lm.querySelector('[data-lesson-map-branch="grab"]').click());
    act(() => lm.querySelector('[data-lesson-map-grab-filter="no-ai"]').click());
    const lessonPlanTile = lm.querySelector('[data-lesson-map-grab-tool="lesson-plan"]');
    expect(lessonPlanTile).toBeTruthy();
    act(() => lessonPlanTile.click());
    const blankBtn = lm.querySelector('[data-lesson-map-grab-blank="lesson-plan"]');
    expect(blankBtn).toBeTruthy();
    expect(blankBtn.disabled).toBe(false);
    await act(async () => { blankBtn.click(); });
    expect(handleGenerate).toHaveBeenCalledWith('lesson-plan', null, false, null, expect.objectContaining({ seed: { kind: 'blank' } }));
    expect(onOpenViewer).toHaveBeenCalledTimes(1);

    // Sidebar SourceInputShellView (containing SourceStartingPointChooser) includes lesson-plan under Blank start
    window.__alloBlankStartTypes = dispatcher.BLANK_START_TYPES.slice();
    const icons = Object.fromEntries(['BookOpen', 'CheckSquare', 'ChevronDown', 'ChevronUp', 'ClipboardList', 'FileDown', 'FileText', 'Globe', 'Layout', 'Link', 'RefreshCw', 'Sparkles', 'Upload', 'X'].map(n => [n, DummyIcon]));
    const sbGenerate = vi.fn(async () => ({ id: 'lp-sb' }));
    const sb = mountComp(SidebarPanels.SourceInputShellView, {
      ...icons, activeView: 'input', isGuidedToolVisible: () => true,
      isTeacherMode: true, isParentMode: false, isIndependentMode: false, guidedMode: false,
      expandedTools: ['source-input'], inputText: '',
      sourceRecord: { inUse: null, versions: [], pending: null }, sourceReplacement: null,
      history: [], fileInputRef: { current: { click: vi.fn() } },
      isProcessing: false, isExtracting: false, isGeneratingSource: false,
      showSourceGen: false, showUrlInput: false, searchOptions: [],
      sourceVocabulary: '', sourceTopic: '', gradeLevel: '5th Grade',
      t: (k) => k, handleGenerate: sbGenerate, handleGenerateSource: vi.fn(), handleSourceFileUpload: vi.fn(),
      setInputText: vi.fn(), setSourceRecord: vi.fn(), setSourceReplacement: vi.fn(),
      setSourceTopic: vi.fn(), setSourceVocabulary: vi.fn(), openSourceView: vi.fn(),
      setExpandedTools: vi.fn(), setShowSourceGen: vi.fn(), setShowUrlInput: vi.fn(),
      toggleTool: vi.fn(), addToast: vi.fn(),
    });
    const otherWaysToggle = sb.querySelector('[data-source-other-ways-toggle]');
    if (otherWaysToggle) act(() => otherWaysToggle.click());
    const chooserEl = sb.querySelector('[data-source-start-chooser]');
    expect(chooserEl).toBeTruthy();
    const blankChoice = [...chooserEl.querySelectorAll('button')].find(b => /blank/i.test(b.textContent || ''));
    expect(blankChoice).toBeTruthy();
    act(() => blankChoice.click());
    const sel = chooserEl.querySelector('select');
    const values = [...sel.options].map(o => o.value);
    expect(values).toContain('lesson-plan');
  });
});

describe('Wave 47: WCAG 2.2 44px touch targets & i18n registration', () => {
  it('uses min-h-11 on SentenceFramesView mode toggle, LessonMapView filter chips, and LessonPlanView jump nav', () => {
    const sf = mountComp(SentenceFramesView, {
      activeView: 'sentence-frames',
      generatedContent: { id: 'sf-1', type: 'sentence-frames', title: 'Scaffolds', data: { mode: 'list', frameType: 'Sentence Starters', items: [], wordBank: [], rubric: '' } },
      isTeacherMode: true,
      isEditingScaffolds: true,
      setIsEditingScaffolds: vi.fn(),
      handleScaffoldTextChange: vi.fn(),
      handleCopyToClipboard: vi.fn(),
      handleExportPDF: vi.fn(),
      isPlaying: false,
      playAudio: vi.fn(),
      stopAudio: vi.fn(),
      addToast: vi.fn(),
      t: (k) => k,
      Quote: DummyIcon, CheckCircle2: DummyIcon, Pencil: DummyIcon, Copy: DummyIcon,
      Printer: DummyIcon, Volume2: DummyIcon, VolumeX: DummyIcon, Mic: DummyIcon, Sparkles: DummyIcon,
    });
    for (const btn of sf.querySelectorAll('[data-scaffolds-mode]')) {
      expect(btn.className).toContain('min-h-11');
      expect(btn.className).not.toContain('min-h-10');
    }

    const lm = mountComp(LessonMapView, {
      t: (k) => k, isTeacherMode: true, isParentMode: false, isIndependentMode: false,
      inputText: '', setInputText: vi.fn(), sourceTopic: '', setSourceTopic: vi.fn(),
      gradeLevel: '5th Grade', setGradeLevel: vi.fn(), leveledTextLanguage: 'English',
      setLeveledTextLanguage: vi.fn(), selectedLanguages: [], setSelectedLanguages: vi.fn(),
      textFormat: 'Standard Text', setTextFormat: vi.fn(), studentInterests: [], setStudentInterests: vi.fn(),
      history: [], isProcessing: false, aiTextAvailable: true, handleGenerate: vi.fn(),
      handleGenerateSource: vi.fn(), addToast: vi.fn(), onOpenViewer: vi.fn(),
    });
    act(() => lm.querySelector('[data-lesson-map-branch="grab"]').click());
    const chips = [...lm.querySelectorAll('[data-lesson-map-grab-filter]')];
    expect(chips.length).toBeGreaterThanOrEqual(4);
    for (const chip of chips) {
      expect(chip.className).toContain('min-h-11');
      expect(chip.className).not.toContain('min-h-9');
    }

    const lp = mountComp(LessonPlanView, {
      activeView: 'lesson-plan',
      isTeacherMode: true,
      generatedContent: {
        id: 'lp-filled-1',
        type: 'lesson-plan',
        title: 'Fractions',
        data: {
          essentialQuestion: 'How do we compare fractions?',
          objectives: ['Compare fractions'],
          materialsNeeded: ['Fraction strips'],
          hook: 'Share a pizza',
          directInstruction: 'Model 1/2',
          guidedPractice: 'Partner sort',
          independentPractice: 'Exit task',
          closure: 'Turn and talk',
          teachingScripts: [{ id: 's1', schemaVersion: 2, scope: 'lesson', title: 'Script', steps: [{ phase: 'hook', teacherSays: 'Look here' }] }],
        },
      },
      isEditingLessonPlan: false,
      setIsEditingLessonPlan: vi.fn(),
      handleLessonPlanChange: vi.fn(),
      handleCopyToClipboard: vi.fn(),
      handleExportPDF: vi.fn(),
      onGenerateTeachingScript: vi.fn(),
      isIndependentMode: false,
      isParentMode: false,
      gradeLevel: '4th Grade',
      sourceTopic: 'Fractions',
      history: [],
      t: (k) => k,
      renderFormattedText: (v) => v,
      BilingualFieldRenderer: ({ text }) => React.createElement('span', null, typeof text === 'string' ? text : ''),
      normalizeMaterialItem: (v) => String(v || ''),
      getRows: () => 3,
      ClipboardList: DummyIcon, CheckCircle2: DummyIcon, Pencil: DummyIcon, Copy: DummyIcon,
      Printer: DummyIcon, Backpack: DummyIcon, Lightbulb: DummyIcon, Flag: DummyIcon,
      Sparkles: DummyIcon, BookOpen: DummyIcon, Users: DummyIcon, PenTool: DummyIcon,
      ListChecks: DummyIcon, RefreshCw: DummyIcon, ArrowRight: DummyIcon,
    });
    const jumpBtns = [...lp.querySelectorAll('[data-lp-jump], [data-plan-jump-script]')];
    expect(jumpBtns.length).toBeGreaterThanOrEqual(3);
    for (const btn of jumpBtns) {
      expect(btn.className).toContain('min-h-11');
      expect(btn.className).not.toContain('min-h-9');
    }
  });

  it('registers all 6 new lesson_plan placeholder keys and updated lesson_map.grab_plan_hint in ui_strings.js', () => {
    const uiStrings = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
    for (const key of [
      'placeholder_essential_question',
      'placeholder_hook',
      'placeholder_direct_instruction',
      'placeholder_guided_practice',
      'placeholder_independent_practice',
      'placeholder_closure',
    ]) {
      expect(typeof uiStrings.lesson_plan[key], key).toBe('string');
      expect(uiStrings.lesson_plan[key].trim().length, key).toBeGreaterThan(0);
    }
    expect(uiStrings.lesson_map.grab_plan_hint).toContain('no AI');
  });
});

describe('Wave 47: Mirror parity, zero stale pins, and 3-host delivery manifest', () => {
  it('keeps all 6 modified deliverables byte-identical across root and desktop mirrors and synced in all 3 hosts', () => {
    const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
    const files = [
      'generate_dispatcher_module.js',
      'view_sentence_frames_module.js',
      'view_sidebar_panels_module.js',
      'view_lesson_plan_module.js',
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
      const expected = manifestTool.buildManifest({ fallbackCommit: embedded.fallbackCommit });
      expect(embedded.releaseId, hostPath).toBe(expected.releaseId);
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
