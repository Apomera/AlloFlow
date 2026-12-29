// Wave 48 regression gate:
// 1. Blank Guided Notes (`note-taking`: `guided-notes`) no longer silently falls back to Cornell Notes,
//    and GuidedNotesView supports teacher-safe inline blank authoring inside StudioResponse.Boundary
//    without violating N1 (learner fields remain isolated/readOnly).
// 2. Zero-AI Blank Activities & Discussions (`brainstorm`) end-to-end (11 blank tools total), including
//    quick-add Activity / Discussion Kit / Jigsaw buttons in BrainstormView and Grab & Go (`No AI / Blank` = 14).
// 3. WCAG 2.2 44px (`min-h-11` / `44px`) touch targets on Sidebar starting-point & Tool Catalog controls,
//    plus all new i18n keys registered in `ui_strings.js`.
// 4. Mirror parity, 0 stale 8-hex `?v=` pins, and 3-host browser delivery manifest lockstep.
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
let BrainstormView;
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

function setInputValue(el, value) {
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function makeDispatcherFixture(overrides = {}) {
  const callGemini = vi.fn(async () => '[]');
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
  loadAlloModule('studio_response_module.js');
  loadAlloModule('note_taking_templates_module.js');
  loadAlloModule('generate_dispatcher_module.js');
  loadAlloModule('view_brainstorm_module.js');
  loadAlloModule('view_lesson_map_module.js');
  loadAlloModule('view_sidebar_panels_module.js');
  dispatcher = window.AlloModules.GenDispatcher;
  NoteTakingView = window.AlloModules.NoteTakingView;
  StudioResponse = window.AlloModules.StudioResponse;
  BrainstormView = window.AlloModules.BrainstormView;
  LessonMapView = window.AlloModules.LessonMapView;
  SidebarPanels = window.AlloModules.SidebarPanels;
});

afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  delete window.__alloBlankStartTypes;
  delete window.__alloResolveAiCapability;
});

describe('Wave 48: Blank Guided Notes fix & teacher blank authoring', () => {
  it('creates blank guided-notes (not cornell-notes) with 0 AI calls and validates hasMinimumContent', async () => {
    const shape = dispatcher.blankResourceContent('note-taking', { templateType: 'guided-notes' });
    expect(shape).toEqual({
      templateType: 'guided-notes',
      title: '',
      blanks: [],
      notesExtra: '',
      lessonRef: { sourceTextSnippet: '', generatedAt: '' },
    });

    const f = makeDispatcherFixture();
    await dispatcher.handleGenerate('note-taking', null, false, null, {
      seed: { kind: 'blank' },
      templateType: 'guided-notes',
      rethrowErrors: true,
    }, true, f.deps);
    expect(f.callGemini).not.toHaveBeenCalled();

    const item = f.saved.find(x => x && x.type === 'note-taking');
    expect(item).toBeTruthy();
    expect(item.data.templateType).toBe('guided-notes');
    expect(dispatcher.hasMinimumContent('note-taking', item.data)).toBe(false);
    expect(dispatcher.hasMinimumContent('note-taking', { ...item.data, blanks: [{ id: 'b1', before: '', answer: '', after: '' }] })).toBe(false);
    expect(dispatcher.hasMinimumContent('note-taking', { ...item.data, blanks: [{ id: 'b1', before: 'Plants make food via ', answer: 'photosynthesis', after: '.' }] })).toBe(true);
  });

  it('lets teachers author blanks on blank Guided Notes inside StudioResponse.Boundary while keeping learner answers isolated', () => {
    let resource = {
      id: 'gn-blank-1',
      type: 'note-taking',
      title: 'Blank Guided Notes',
      data: dispatcher.blankResourceContent('note-taking', { templateType: 'guided-notes' }),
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
    expect(host.querySelector('[data-guided-notes-author-panel="true"]')).toBeTruthy();
    const addBtn = host.querySelector('[data-guided-blank-add="true"]');
    expect(addBtn).toBeTruthy();
    act(() => addBtn.click());

    const beforeInput = host.querySelector('[data-guided-blank-before="0"]');
    const answerInput = host.querySelector('[data-guided-blank-answer="0"]');
    const afterInput = host.querySelector('[data-guided-blank-after="0"]');
    expect(beforeInput.readOnly).toBe(false);
    expect(answerInput.readOnly).toBe(false);
    expect(afterInput.readOnly).toBe(false);

    act(() => {
      setInputValue(beforeInput, 'Plants make food via ');
      setInputValue(answerInput, 'photosynthesis');
      setInputValue(afterInput, '.');
    });
    expect(resource.data.blanks.length).toBe(1);
    expect(resource.data.blanks[0]).toMatchObject({
      before: 'Plants make food via ',
      answer: 'photosynthesis',
      after: '.',
      studentAnswer: '',
    });

    // Toggling Done editing blanks switches to preview with readOnly learner input (N1 preserved)
    act(() => host.querySelector('[data-guided-notes-edit-toggle="true"]').click());
    const learnerBlank = host.querySelector('input[aria-label="Blank 1"]');
    expect(learnerBlank).toBeTruthy();
    expect(learnerBlank.readOnly).toBe(true);
    expect(host.textContent).toContain('Plants make food via');
  });

  it('hides teacher authoring controls when non-teacher learnerReadOnly is true', () => {
    const { host } = mountComp(NoteTakingView, {
      generatedContent: {
        id: 'gn-ro',
        type: 'note-taking',
        data: dispatcher.blankResourceContent('note-taking', { templateType: 'guided-notes' }),
      },
      isTeacherMode: false,
      learnerReadOnly: true,
      handleNoteUpdate: vi.fn(),
      t: () => '',
    });
    expect(host.querySelector('[data-guided-notes-author-panel="true"]')).toBeNull();
    expect(host.querySelector('[data-guided-notes-edit-toggle="true"]')).toBeNull();
  });
});

describe('Wave 48: Zero-AI Blank Activities & Discussions (`brainstorm`)', () => {
  it('creates blank brainstorm with 0 AI calls, checks hasMinimumContent, and omits unfilled blank from student packs', async () => {
    expect(dispatcher.BLANK_START_TYPES).toContain('brainstorm');
    expect(dispatcher.BLANK_START_TYPES.length).toBe(12);

    const f = makeDispatcherFixture();
    await dispatcher.handleGenerate('brainstorm', null, false, null, { seed: { kind: 'blank' }, rethrowErrors: true }, true, f.deps);
    expect(f.callGemini).not.toHaveBeenCalled();

    const item = f.saved.find(x => x && x.type === 'brainstorm');
    expect(item).toBeTruthy();
    expect(item.data).toEqual([]);
    expect(item.lessonPath).toEqual({ seed: { kind: 'blank' } });
    expect(dispatcher.hasMinimumContent('brainstorm', item.data)).toBe(false);
    expect(dispatcher.hasMinimumContent('brainstorm', [{ kind: 'discussion', title: '', openingQuestion: '', questionSets: [{ depth: 'literal', questions: [''] }] }])).toBe(false);
    expect(dispatcher.hasMinimumContent('brainstorm', [{ kind: 'idea', title: 'Gallery Walk', description: 'Post claims' }])).toBe(true);
    expect(dispatcher.hasMinimumContent('brainstorm', [{ kind: 'discussion', title: '', openingQuestion: 'Why does gravity matter?' }])).toBe(true);
    expect(dispatcher.hasMinimumContent('brainstorm', [{ kind: 'jigsaw', title: '', chunks: [{ label: 'Group A', expertPacket: '' }] }])).toBe(true);

    const pack = res => window.AlloModules.LiveAac.serializeResourceForStudentPack(res, {
      sanitizeHistoryForCloud: items => items.map(e => ({ ...e })),
      stripUndefined: v => v,
    });
    expect(pack(item)).toBe(null);
    expect(pack({ ...item, data: [{ kind: 'discussion', title: 'Solar Debate', openingQuestion: 'Should we invest in solar?' }] })).toBeTruthy();
  });

  it('renders blank BrainstormView with quick-add Idea, Discussion Kit, and Jigsaw buttons', () => {
    const handleBrainstormChange = vi.fn();
    const { host } = mountComp(BrainstormView, {
      generatedContent: { id: 'bs-blank-1', type: 'brainstorm', title: 'Blank Activities', data: [], lessonPath: { seed: { kind: 'blank' } } },
      isTeacherMode: true,
      isEditingBrainstorm: true,
      handleToggleIsEditingBrainstorm: vi.fn(),
      handleBrainstormChange,
      t: (k) => k,
      CheckCircle2: DummyIcon, Pencil: DummyIcon, Lightbulb: DummyIcon, Sparkles: DummyIcon,
      ListChecks: DummyIcon, RefreshCw: DummyIcon,
    });
    expect(host.querySelector('[data-brainstorm-add-bar="true"]')).toBeTruthy();
    act(() => host.querySelector('[data-brainstorm-add-card="true"]').click());
    expect(handleBrainstormChange).toHaveBeenLastCalledWith(null, 'add-card');

    act(() => host.querySelector('[data-brainstorm-add-discussion="true"]').click());
    expect(handleBrainstormChange).toHaveBeenLastCalledWith(null, 'add-card', expect.objectContaining({ kind: 'discussion', protocol: 'think-pair-share' }));

    act(() => host.querySelector('[data-brainstorm-add-jigsaw="true"]').click());
    expect(handleBrainstormChange).toHaveBeenLastCalledWith(null, 'add-card', expect.objectContaining({ kind: 'jigsaw', groupSize: 4 }));
  });

  it('wires blank brainstorm across all 3 hosts and Lesson Map Grab & Go (14 No AI / Blank tools)', async () => {
    for (const hostPath of HOST_FILES) {
      const src = readFileSync(hostPath, 'utf8');
      expect(src, hostPath).toContain("window.__alloBlankStartTypes = ['quiz', 'glossary', 'timeline', 'concept-sort', 'anchor-chart', 'faq', 'note-taking', 'memory-aid', 'sentence-frames', 'lesson-plan', 'brainstorm', 'outline'];");
      expect(src, hostPath).toContain("generatedContent.type === 'brainstorm' && typeof setIsEditingBrainstorm === 'function') setIsEditingBrainstorm(true);");
    }

    const handleGenerate = vi.fn(async () => ({ id: 'bs-1' }));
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
    expect(noAiIds).toContain('brainstorm');

    act(() => host.querySelector('[data-lesson-map-grab-tool="brainstorm"]').click());
    const blankBtn = host.querySelector('[data-lesson-map-grab-blank="brainstorm"]');
    expect(blankBtn).toBeTruthy();
    expect(blankBtn.disabled).toBe(false);
    await act(async () => blankBtn.click());
    expect(handleGenerate).toHaveBeenCalledWith('brainstorm', null, false, null, expect.objectContaining({ seed: { kind: 'blank' } }));
    expect(onOpenViewer).toHaveBeenCalledTimes(1);
  });
});

describe('Wave 48: Sidebar 44px touch targets, i18n registration, and delivery parity', () => {
  it('uses min-h-11 / 44px on Sidebar starting-point and Tool Catalog buttons and registers all new i18n keys', () => {
    const sidebarSrc = readFileSync('view_sidebar_panels_source.jsx', 'utf8');
    expect(sidebarSrc).not.toContain("min-h-[36px]");
    expect(sidebarSrc).not.toContain("minHeight: '36px'");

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
      sourceVocabulary: '', sourceTopic: '', gradeLevel: '5th Grade',
      t: (k) => k, handleGenerate: vi.fn(), handleGenerateSource: vi.fn(), handleSourceFileUpload: vi.fn(),
      setInputText: vi.fn(), setSourceRecord: vi.fn(), setSourceReplacement: vi.fn(),
      setSourceTopic: vi.fn(), setSourceVocabulary: vi.fn(), openSourceView: vi.fn(),
      setExpandedTools: vi.fn(), setShowSourceGen: vi.fn(), setShowUrlInput: vi.fn(),
      toggleTool: vi.fn(), addToast: vi.fn(),
    });
    const toggle = host.querySelector('[data-source-other-ways-toggle]');
    expect(toggle).toBeTruthy();
    expect(toggle.style.minHeight).toBe('44px');
    act(() => toggle.click());
    const chooser = host.querySelector('[data-source-start-chooser]');
    const blankBtn = [...chooser.querySelectorAll('button')].find(b => /blank/i.test(b.textContent || ''));
    act(() => blankBtn.click());
    const options = [...chooser.querySelector('select').options].map(o => o.value);
    expect(options).toContain('brainstorm');

    const uiStrings = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
    for (const k of [
      'edit_blanks', 'done_editing_blanks', 'author_blanks_empty', 'remove_blank_n', 'remove_blank',
      'blank_before_label', 'blank_before_placeholder', 'blank_answer_label', 'blank_answer_placeholder',
      'blank_after_label', 'blank_after_placeholder', 'add_first_blank', 'add_blank',
    ]) {
      expect(typeof uiStrings.note_taking[k], `note_taking.${k}`).toBe('string');
      expect(uiStrings.note_taking[k].trim().length, `note_taking.${k}`).toBeGreaterThan(0);
    }
    expect(uiStrings.brainstorm.add_discussion_card).toContain('discussion');
    expect(uiStrings.brainstorm.add_jigsaw_card).toContain('jigsaw');
    expect(uiStrings.lesson_map.grab_note_taking_hint).toContain('Guided Notes');
    expect(uiStrings.lesson_map.grab_brainstorm_hint).toContain('no AI');
  });

  it('keeps all 6 modified deliverables mirrored, 8-hex ?v= pins fresh, and all 3 hosts synchronized', () => {
    const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
    const files = [
      'generate_dispatcher_module.js',
      'note_taking_templates_module.js',
      'view_brainstorm_module.js',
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
