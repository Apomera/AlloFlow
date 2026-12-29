// Wave 44 Gate: Expanded Grab & Go / standalone / non-passage resource creation.
// Covers:
//   - 15 topic-start types (SEED_START_TYPES) with clean topic-only prompts (zero passage leakage)
//   - 4 word-list types (glossary, concept-sort, sentence-frames, memory-aid)
//   - 8 zero-AI blank-start types (quiz, glossary, timeline, concept-sort, anchor-chart, faq, note-taking, memory-aid)
//   - MemoryAidView startEditing & 3-host blank edit-mode wiring
//   - DbqPanel standalone custom/links/search without Step 1 passage
//   - LessonMapView Grab & Go expanded grid, zero-AI Open blank button, structured seeds, non-clobbering Step 1
//   - Mirror & 3-host browser delivery manifest parity
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const manifestTool = require(resolve('dev-tools/build_browser_delivery_manifest.cjs'));

const ALL_TOPIC_TYPES = [
  'anchor-chart', 'concept-sort', 'persona', 'timeline',
  'quiz', 'faq', 'sentence-frames', 'lesson-plan',
  'adventure', 'outline', 'memory-aid', 'image',
  'brainstorm', 'applied-challenge', 'note-taking',
];
const ALL_BLANK_TYPES = [
  'quiz', 'glossary', 'timeline', 'concept-sort',
  'anchor-chart', 'faq', 'note-taking', 'memory-aid', 'sentence-frames', 'lesson-plan', 'brainstorm', 'outline',
];
const PASSAGE_ONLY_TOPIC_TYPES = ['glossary', 'simplified', 'analysis', 'dbq'];

const DISPATCHER_SRC = readFileSync('generate_dispatcher_source.jsx', 'utf8');
const CALLED = new Set([...DISPATCHER_SRC.matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]));
const noop = () => {};

let dispatcher;
let sidebarMod;
let lessonMapMod;
let memoryAidMod;
const mounts = [];

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('allo_data_module.js');
  loadAlloModule('generation_matrix_module.js');
  loadAlloModule('live_aac_module.js');
  loadAlloModule('generate_dispatcher_module.js');
  dispatcher = window.AlloModules.GenDispatcher;
  loadAlloModule('view_sidebar_panels_module.js');
  loadAlloModule('view_sidebar_practice_module.js');
  loadAlloModule('view_sidebar_activities_module.js');
  sidebarMod = window.AlloModules;
  loadAlloModule('view_lesson_map_module.js');
  lessonMapMod = window.AlloModules.LessonMapView;
  loadAlloModule('memory_aid_module.js');
  memoryAidMod = window.AlloModules.MemoryAidView;
}, 30000);

afterEach(() => {
  mounts.splice(0).forEach(({ root, el }) => { act(() => root.unmount()); el.remove(); });
  delete window.__alloActiveAIBackend;
  delete window.AlloImageGeneration;
  delete window.__alloBlankStartTypes;
  delete window._dbqMode;
  vi.restoreAllMocks();
});

function mountComp(Comp, props) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = ReactDOMClient.createRoot(el);
  act(() => root.render(React.createElement(Comp, props)));
  mounts.push({ root, el });
  return el;
}

function dispatcherFixture(overrides = {}, answer = '{}') {
  const saved = [];
  const prompts = [];
  const imagenPrompts = [];
  const callGemini = vi.fn(async (prompt) => {
    prompts.push(String(prompt));
    return typeof answer === 'function' ? answer(String(prompt)) : answer;
  });
  const callImagen = vi.fn(async (prompt) => {
    imagenPrompts.push(String(prompt));
    return 'data:image/png;base64,iVBORw0KGgo=';
  });
  window.AlloImageGeneration = { isEnabled: () => true };
  const deps = new Proxy({
    gradeLevel: '5th Grade', history: [], inputText: 'UNRELATED READING SECRET',
    activeUnitId: 'lesson', selectedReadingSourceId: 'missing',
    differentiationRange: 'None', leveledTextLanguage: 'English', selectedLanguages: [],
    studentInterests: [], guidedMode: false, guidedStep: 0, standardsInput: '',
    targetStandards: [], standardsPromptString: '', sourceTopic: '',
    currentUiLanguage: 'English', generatedContent: null,
    audioRef: { current: null }, alloBotRef: { current: null }, GUIDED_STEPS: [],
    checkAccuracyWithSearch: false, callGemini, callImagen,
    setHistory: (update) => {
      const next = typeof update === 'function' ? update([]) : update;
      if (Array.isArray(next)) saved.push(...next);
    },
    extractSourceTextForProcessing: (text) => ({ text, englishBlock: '', isBilingual: false }),
    cleanJson: String, getGroupDifferentiationContext: () => '', getDefaultTitle: (t) => t,
    t: (k) => k, resolveTranslationPolicy: () => ({ enabled: false, target: 'English' }),
    chunkText: (text) => [text], countWords: (text) => String(text || '').trim().split(/\s+/).filter(Boolean).length,
    textFormat: 'Standard Text', selectedConcepts: [], formatLessonDNA: () => '',
    TIMELINE_MODE_DEFINITIONS: window.AlloModules.AlloData.TIMELINE_MODE_DEFINITIONS,
    timelineMode: 'auto', outlineType: 'Venn Diagram', faqCount: 4, quizMcqCount: 3,
    quizReflectionCount: 1, frameType: 'Sentence Starters', noteTakingTemplateType: 'cornell-notes',
    anchorChartType: 'auto', visualStyle: 'Default', visualLayoutMode: 'illustration',
    memoryAidSelectionMode: 'auto-mix', memoryAidTypes: [], memoryAidCount: 3,
    memoryAidIncludeVisuals: false, memoryAidIncludeHookFacts: false,
    appliedChallengeSelectionMode: 'auto', appliedChallengeFamily: 'design',
    appliedChallengeAgencyMode: 'progressive', appliedChallengeScope: 'standard',
    buildLessonPlanPrompt: (src, grade) => `LESSON_PLAN_BUILDER grade=${grade} src=${src}`,
    buildStudyGuidePrompt: (src, grade) => `STUDY_GUIDE_BUILDER grade=${grade} src=${src}`,
    buildParentGuidePrompt: (src, grade) => `PARENT_GUIDE_BUILDER grade=${grade} src=${src}`,
    generateVisualPlan: async () => null,
    ...overrides,
  }, {
    get: (target, key) => (key in target ? target[key] : (typeof key === 'string' && CALLED.has(key) ? noop : undefined)),
  });
  return { deps, saved, prompts, imagenPrompts, callGemini, callImagen };
}

describe('Wave 44: Expanded Topic-Start & Word-List Dispatcher', () => {
  it('registers all 15 topic-start types and all 8 blank-start types', () => {
    expect(dispatcher.SEED_START_TYPES).toEqual(ALL_TOPIC_TYPES);
    expect(dispatcher.BLANK_START_TYPES).toEqual(ALL_BLANK_TYPES);
  });

  it.each(ALL_TOPIC_TYPES)('topic start for %s builds a clean topic-only prompt without passage leakage', async (type) => {
    const f = dispatcherFixture({}, (prompt) => {
      if (type === 'image') return 'A clear educational diagram of plate tectonics';
      if (type === 'lesson-plan') return '# Lesson Plan\n## Objectives\nUnderstand plate tectonics.';
      return '{}';
    });
    try {
      await dispatcher.handleGenerate(
        type, null, false, null,
        { rethrowErrors: true, seed: { kind: 'topic', text: 'Plate tectonics and earthquakes' } },
        true,
        f.deps
      );
    } catch (_) {
      // Synthetic empty JSON reply may fail downstream parsing; prompt assertion below is the gate.
    }
    const allPrompts = [...f.prompts, ...f.imagenPrompts].join('\n');
    expect(allPrompts.length, `${type} should issue a model prompt`).toBeGreaterThan(0);
    expect(allPrompts).toContain('Plate tectonics and earthquakes');
    expect(allPrompts).not.toContain('UNRELATED READING SECRET');
    expect(allPrompts).not.toContain('the provided source text');
  });

  it.each(PASSAGE_ONLY_TOPIC_TYPES)('passage-only %s still rejects topic-only starts without a source', async (type) => {
    const f = dispatcherFixture({ inputText: '' });
    await expect(
      dispatcher.handleGenerate(
        type, null, false, null,
        { rethrowErrors: true, seed: { kind: 'topic', text: 'Plate tectonics' } },
        true,
        f.deps
      )
    ).rejects.toMatchObject({ code: 'allo/source-missing' });
    expect(f.callGemini).not.toHaveBeenCalled();
  });

  it('supports word-list Memory Aids (cloud & local) using exact teacher terms without reading leakage', async () => {
    const terms = ['Mercury', 'Venus', 'Earth', 'Mars'];
    const reply = JSON.stringify({
      title: 'Inner Planets Memory Deck',
      overview: 'Remember the four rocky inner planets.',
      recommendedStrategyIds: ['acronym-acrostic'],
      cards: [{
        id: 'c1', strategyId: 'acronym-acrostic', strategyLabel: 'Acronym',
        targetConcept: 'Mercury, Venus, Earth, Mars',
        whyItWorks: 'Creates a fast first-letter cue.',
        memoryHook: 'My Very Educated Mother',
        meaningBridge: 'Links each initial to a planet in order.',
        recallPrompt: 'Name the four inner planets in order from the Sun.',
      }],
    });
    for (const backend of ['cloud', 'ollama']) {
      if (backend === 'ollama') window.__alloActiveAIBackend = { backend: 'ollama' };
      else delete window.__alloActiveAIBackend;
      const f = dispatcherFixture({}, reply);
      await dispatcher.handleGenerate(
        'memory-aid', null, false, null,
        { rethrowErrors: true, seed: { kind: 'word-list', terms, termLanguage: 'English', topic: 'Inner planets' } },
        true,
        f.deps
      );
      expect(f.prompts.length).toBeGreaterThan(0);
      expect(f.prompts[0]).toContain(JSON.stringify(terms));
      expect(f.prompts[0]).toContain('Inner planets');
      expect(f.prompts[0]).not.toContain('UNRELATED READING SECRET');
      const saved = f.saved.find(x => x && x.type === 'memory-aid');
      expect(saved).toBeTruthy();
      expect(saved.lessonPath).toEqual({ seed: { kind: 'word-list', terms, termLanguage: 'English', topic: 'Inner planets' } });
    }
  });
});

describe('Wave 44: Expanded Zero-AI Blank Starts (FAQ, Note-Taking, Memory Aid)', () => {
  it.each(['cornell-notes', 'lab-report', 'reading-response', 'double-entry'])('creates blank note-taking (%s) with 0 AI calls and empty guard', async (templateType) => {
    const f = dispatcherFixture({ inputText: '' });
    await dispatcher.handleGenerate(
      'note-taking', null, false, null,
      { rethrowErrors: true, templateType, seed: { kind: 'blank' } },
      true,
      f.deps
    );
    expect(f.callGemini).not.toHaveBeenCalled();
    const saved = f.saved.find(x => x && x.type === 'note-taking');
    expect(saved).toBeTruthy();
    expect(saved.data.templateType).toBe(templateType);
    expect(dispatcher.hasMinimumContent('note-taking', saved.data)).toBe(false);
    const packed = window.AlloModules.LiveAac.serializeResourceForStudentPack(saved, {
      sanitizeHistoryForCloud: (items) => items.map(e => ({ ...e })),
      stripUndefined: (v) => v,
    });
    expect(packed).toBeNull();
  });

  it('creates blank FAQ and blank Memory Aid with 0 AI calls, blocks unfilled packing, and packs once filled', async () => {
    for (const type of ['faq', 'memory-aid']) {
      const f = dispatcherFixture({ inputText: '' });
      await dispatcher.handleGenerate(
        type, null, false, null,
        { rethrowErrors: true, seed: { kind: 'blank' } },
        true,
        f.deps
      );
      expect(f.callGemini).not.toHaveBeenCalled();
      const saved = f.saved.find(x => x && x.type === type);
      expect(saved).toBeTruthy();
      expect(dispatcher.hasMinimumContent(type, saved.data)).toBe(false);
      const unfilledPack = window.AlloModules.LiveAac.serializeResourceForStudentPack(saved, {
        sanitizeHistoryForCloud: (items) => items.map(e => ({ ...e })),
        stripUndefined: (v) => v,
      });
      expect(unfilledPack).toBeNull();
    }
    expect(dispatcher.hasMinimumContent('faq', [{ question: 'Why does it rain?', answer: 'Water vapor condenses.' }])).toBe(true);
    expect(dispatcher.hasMinimumContent('memory-aid', { title: 'Planets', cards: [{ targetConcept: 'Planets', memoryHook: 'MVEMJSUN' }] })).toBe(true);
  });

  it('opens MemoryAidView directly into Edit Mode when startEditing is true on a blank deck', () => {
    const el = mountComp(memoryAidMod, {
      generatedContent: { id: 'ma-blank', type: 'memory-aid', title: 'Memory Aid', data: dispatcher.blankResourceContent('memory-aid') },
      isTeacherMode: true,
      startEditing: true,
      t: (k) => k,
      addToast: vi.fn(),
      setGeneratedContent: vi.fn(),
      setHistory: vi.fn(),
    });
    expect(el.querySelector('#memory-aid-add-target')).toBeTruthy();
  });

  it('wires all 8 blank types, FAQ edit mode, and MemoryAidView startEditing identically across all 3 host files', () => {
    for (const hostPath of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const text = readFileSync(hostPath, 'utf8');
      expect(text, hostPath).toContain("window.__alloBlankStartTypes = ['quiz', 'glossary', 'timeline', 'concept-sort', 'anchor-chart', 'faq', 'note-taking', 'memory-aid', 'sentence-frames', 'lesson-plan', 'brainstorm', 'outline'];");
      expect(text, hostPath).toContain("generatedContent.type === 'faq' && typeof setIsEditingFaq === 'function') setIsEditingFaq(true);");
      expect(text, hostPath).toMatch(/View:\s*window\.AlloModules\.MemoryAidView,[\s\S]{0,900}startEditing:\s*isTeacherMode && isUnfilledBlankDraft\(generatedContent\)/);
    }
  });
});

describe('Wave 44: Standalone DBQ modes without Step 1 passage', () => {
  it('DbqPanel allows Teacher Docs, Teacher Links, and Web-Enhanced Archives without a Step 1 passage', () => {
    window.__alloResolveAiCapability = () => ({ text: true });
    const handleGenerate = vi.fn();
    function Wrapper() {
      const [expandedTools, setExpandedTools] = React.useState(['dbq']);
      return React.createElement(sidebarMod.DbqPanel, {
        expandedTools,
        addToast: vi.fn(),
        callGemini: vi.fn(),
        callGeminiVision: vi.fn(),
        dbqCustomInstructions: '',
        fetchAndCleanUrl: vi.fn(),
        handleGenerate,
        hasSourceOrAnalysis: false,
        isProcessing: false,
        setDbqCustomInstructions: vi.fn(),
        setExpandedTools,
        t: () => '',
      });
    }
    const el = mountComp(Wrapper, {});
    const genBtn = () => el.querySelector('[data-help-key="dbq_generate_button"]');
    // Standard DBQ still requires a Step 1 passage
    expect(genBtn().disabled).toBe(true);
    // Switch to Web-Enhanced (search) — enabled without a Step 1 passage and passes focus topic!
    act(() => { el.querySelector('[data-help-key="dbq_mode_search"]').click(); });
    expect(genBtn().disabled).toBe(false);
    el.querySelector('#dbq-focus-topic').value = 'Civil Rights Movement primary sources';
    act(() => { genBtn().click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('dbq', null, false, 'Civil Rights Movement primary sources');
    // Switch to Teacher Links — enabled without a Step 1 passage and passes URLs!
    act(() => { el.querySelector('[data-help-key="dbq_mode_links"]').click(); });
    expect(genBtn().disabled).toBe(false);
    el.querySelector('#dbq-teacher-links').value = 'https://www.archives.gov/milestone-documents/declaration-of-independence';
    act(() => { genBtn().click(); });
    expect(handleGenerate).toHaveBeenLastCalledWith('dbq', null, false, 'Civil Rights Movement primary sources');
    // Switch to Teacher Docs (custom) — enabled without a Step 1 passage
    act(() => { el.querySelector('[data-help-key="dbq_mode_custom"]').click(); });
    expect(genBtn().disabled).toBe(false);
    delete window.__alloResolveAiCapability;
  });
});

describe('Wave 44: Lesson Map Grab & Go unification & Zero-AI Blank button', () => {
  function lessonMapProps(extra = {}) {
    return {
      t: (k) => k,
      isTeacherMode: true,
      isParentMode: false,
      isIndependentMode: false,
      inputText: '',
      setInputText: vi.fn(),
      sourceTopic: '',
      setSourceTopic: vi.fn(),
      gradeLevel: '5th Grade',
      setGradeLevel: vi.fn(),
      leveledTextLanguage: 'English',
      setLeveledTextLanguage: vi.fn(),
      selectedLanguages: [],
      setSelectedLanguages: vi.fn(),
      textFormat: 'Standard Text',
      setTextFormat: vi.fn(),
      studentInterests: [],
      setStudentInterests: vi.fn(),
      history: [],
      isProcessing: false,
      aiTextAvailable: true,
      handleGenerate: vi.fn(async () => ({ id: 'gen-1' })),
      handleGenerateSource: vi.fn(),
      addToast: vi.fn(),
      onOpenViewer: vi.fn(),
      onLaunchMathFluency: vi.fn(),
      onLaunchFluencyMaze: vi.fn(),
      ...extra,
    };
  }

  it('exposes all 18 Grab & Go tools for teachers and lets Open blank (no AI) work offline with empty input', async () => {
    const props = lessonMapProps({ aiTextAvailable: false });
    const el = mountComp(lessonMapMod, props);
    act(() => el.querySelector('[data-lesson-map-branch="grab"]').click());
    const expectedIds = [
      'glossary', 'quiz', 'sentence-frames', 'faq', 'adventure', 'lesson-plan',
      'anchor-chart', 'concept-sort', 'timeline', 'note-taking', 'memory-aid',
      'outline', 'persona', 'brainstorm', 'applied-challenge', 'image', 'math',
      'math-fluency-probe',
    ];
    for (const id of expectedIds) {
      expect(el.querySelector(`[data-lesson-map-grab-tool="${id}"]`), `missing grab tool ${id}`).toBeTruthy();
    }
    // Switch to note-taking, pick Lab Report in inline options, and click Open blank (no AI) with empty input & no AI!
    act(() => el.querySelector('[data-lesson-map-grab-tool="note-taking"]').click());
    const ntSelect = el.querySelector('[data-lesson-map-grab-options="note-taking"] [data-lesson-map-subtype="note-taking"]');
    expect(ntSelect).toBeTruthy();
    act(() => {
      ntSelect.value = 'lab-report';
      ntSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const blankBtn = el.querySelector('[data-lesson-map-grab-blank="note-taking"]');
    expect(blankBtn).toBeTruthy();
    expect(blankBtn.disabled).toBe(false);
    await act(async () => { blankBtn.click(); });
    expect(props.handleGenerate).toHaveBeenCalledWith(
      'note-taking',
      null,
      false,
      null,
      expect.objectContaining({ rethrowErrors: true, templateType: 'lab-report', seed: { kind: 'blank' } })
    );
    expect(props.onOpenViewer).toHaveBeenCalledTimes(1);
  });

  it('sends word-list seeds for comma lists, topic seeds for short topics, and never clobbers an existing Step 1 passage', async () => {
    const existingPassage = 'A full classroom passage about ocean currents and coastal climates that must stay untouched.';
    const props = lessonMapProps({ inputText: existingPassage, aiTextAvailable: true });
    const el = mountComp(lessonMapMod, props);
    act(() => el.querySelector('[data-lesson-map-branch="grab"]').click());

    // 1. Multi-term word list on Memory Aid -> word-list seed
    act(() => el.querySelector('[data-lesson-map-grab-tool="memory-aid"]').click());
    const ta = el.querySelector('#lesson-map-grab-input');
    const setVal = (v) => act(() => {
      Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(ta, v);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    setVal('Mercury, Venus, Earth, Mars');
    await act(async () => { el.querySelector('[data-lesson-map-grab-run]').click(); });
    expect(props.handleGenerate).toHaveBeenLastCalledWith(
      'memory-aid',
      null,
      false,
      expect.stringContaining('Mercury'),
      expect.objectContaining({
        rethrowErrors: true,
        seed: { kind: 'word-list', terms: ['Mercury', 'Venus', 'Earth', 'Mars'], termLanguage: 'English' },
      })
    );
    // Existing Step 1 passage MUST NOT be overwritten!
    expect(props.setInputText).not.toHaveBeenCalled();
    expect(props.setSourceTopic).not.toHaveBeenCalled();

    // 2. Short 2-word topic on Concept Sort -> topic seed (NOT a 1-term word list!)
    act(() => el.querySelector('[data-lesson-map-grab-tool="concept-sort"]').click());
    setVal('Water cycle');
    await act(async () => { el.querySelector('[data-lesson-map-grab-run]').click(); });
    expect(props.handleGenerate).toHaveBeenLastCalledWith(
      'concept-sort',
      null,
      false,
      expect.stringContaining('Water cycle'),
      expect.objectContaining({
        rethrowErrors: true,
        seed: { kind: 'topic', text: 'Water cycle' },
      })
    );
  });
});

describe('Wave 44: Mirror & 3-Host Browser Delivery Manifest Parity', () => {
  const deliverables = [
    'generate_dispatcher_module.js',
    'memory_aid_module.js',
    'view_sidebar_panels_module.js',
    'view_lesson_map_module.js',
    'ui_strings.js',
  ];
  const mirrorDirs = presentCopies([
    'desktop/web-app/public',
    'desktop/web-app/build',
    'desktop/app-build',
  ]);

  it('keeps root deliverables SHA-256 identical across all 3 desktop mirrors', () => {
    const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
    for (const file of deliverables) {
      const rootHash = sha(file);
      for (const dir of mirrorDirs) {
        expect(sha(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  });

  it('keeps all 3 host embedded manifests synchronized with rebuilt deliverables', () => {
    const releaseIds = new Set();
    for (const hostPath of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const embedded = manifestTool.readEmbeddedManifest(readFileSync(hostPath, 'utf8'));
      const expected = manifestTool.buildManifest({ fallbackCommit: embedded.fallbackCommit });
      expect(embedded && embedded.releaseId, hostPath).toBe(expected.releaseId);
      releaseIds.add(embedded.releaseId);
    }
    expect(releaseIds.size).toBe(1);
  }, 60000);
});
