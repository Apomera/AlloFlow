// Wave 45 Gate:
//   1. NoteTakingHostView binds props.t cleanly (no ReferenceError: t is not defined across all 3 hosts)
//   2. Blank FAQ empty state offers an inline "+ Add your first question" CTA in edit mode
//   3. Blank Note-Taking Q&A (q-and-a) creates an empty deterministic notebook with 0 AI calls & empty guard
//   4. Lesson Map Grab & Go filter chips (All / No AI / Word list / Topic AI) + instant offline Word Sounds & Directions tiles
//   5. Packet handoff window.open uses 'noopener,noreferrer' across all 3 hosts & print popups isolate opener = null
//   6. Mirror, 8-hex ?v= pin freshness, and 3-host browser delivery manifest parity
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

const HOST_FILES = [
  'AlloFlowANTI.txt',
  'desktop/web-app/src/AlloFlowANTI.txt',
  'desktop/web-app/src/App.jsx',
];

const DISPATCHER_SRC = readFileSync('generate_dispatcher_source.jsx', 'utf8');
const CALLED = new Set([...DISPATCHER_SRC.matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]));
const noop = () => {};

let dispatcher;
let FaqView;
let LessonMapView;
let parseLessonMapIntent;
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
  loadAlloModule('view_faq_module.js');
  FaqView = window.AlloModules.FaqView;
  loadAlloModule('view_lesson_map_module.js');
  LessonMapView = window.AlloModules.LessonMapView;
  parseLessonMapIntent = window.AlloModules.parseLessonMapIntent;
}, 30000);

afterEach(() => {
  mounts.splice(0).forEach(({ root, el }) => { act(() => root.unmount()); el.remove(); });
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

describe('Wave 45: NoteTakingHostView crash fix across all 3 host files', () => {
  it('binds props.t safely inside NoteTakingHostView in every host copy', () => {
    for (const hostPath of HOST_FILES) {
      const src = readFileSync(hostPath, 'utf8');
      const start = src.indexOf('const NoteTakingHostView = React.memo(function NoteTakingHostView(props) {');
      const end = src.indexOf('// NOTE_TAKING_HOST_READINESS_END', start);
      expect(start, hostPath).toBeGreaterThan(-1);
      expect(end, hostPath).toBeGreaterThan(start);
      const block = src.slice(start, end);
      expect(block, hostPath).toContain("const tr = (key, fallback) => { const v = typeof props?.t === 'function' ? props.t(key) : ''; return (v && v !== key) ? v : fallback; };");
    }
  });
});

describe('Wave 45: Blank FAQ empty-state CTA and Blank Note-Taking Q&A', () => {
  it('FaqView renders inline "+ Add your first question" CTA when empty in edit mode and preserves non-edit empty hint', () => {
    const handleFaqChange = vi.fn();
    handleFaqChange.supportsList = true;
    const baseProps = {
      t: () => '',
      generatedContent: { id: 'faq-blank', type: 'faq', title: 'FAQ', data: [] },
      isTeacherMode: true,
      isEditingFaq: true,
      handleFaqChange,
      handleToggleIsEditingFaq: vi.fn(),
      leveledTextLanguage: 'English',
      splitTextToSentences: (s) => (s ? [s] : []),
      getRows: () => 2,
      formatInteractiveText: (s) => s,
    };

    const editEl = mountComp(FaqView, baseProps);
    const addFirstBtn = editEl.querySelector('[data-faq-add-first]');
    expect(addFirstBtn).toBeTruthy();
    expect(editEl.querySelector('[data-faq-empty]').textContent).toContain('Start building your Q&A cards below.');
    act(() => { addFirstBtn.click(); });
    expect(handleFaqChange).toHaveBeenCalledWith('__list__', null, [{ question: '', answer: '' }]);

    // When NOT editing, keeps existing non-edit copy and does not show the edit-only add button
    const viewEl = mountComp(FaqView, { ...baseProps, isEditingFaq: false });
    expect(viewEl.querySelector('[data-faq-add-first]')).toBeNull();
    expect(viewEl.querySelector('[data-faq-empty]').textContent).toContain('Generate the FAQ again to create questions.');
  });

  it('creates blank note-taking (q-and-a) with 0 AI calls, empty guard, and student-pack omission until filled', async () => {
    const saved = [];
    const callGemini = vi.fn();
    const deps = new Proxy({
      gradeLevel: '5th Grade', history: [], inputText: '', activeUnitId: 'lesson',
      selectedReadingSourceId: '', differentiationRange: 'None', leveledTextLanguage: 'English',
      selectedLanguages: [], studentInterests: [], guidedMode: false, guidedStep: 0,
      standardsInput: '', targetStandards: [], standardsPromptString: '', sourceTopic: '',
      currentUiLanguage: 'English', generatedContent: null, audioRef: { current: null },
      alloBotRef: { current: null }, GUIDED_STEPS: [], callGemini,
      setHistory: (update) => {
        const next = typeof update === 'function' ? update([]) : update;
        if (Array.isArray(next)) saved.push(...next);
      },
      extractSourceTextForProcessing: (text) => ({ text, englishBlock: '', isBilingual: false }),
      cleanJson: String, getGroupDifferentiationContext: () => '', getDefaultTitle: (t) => t,
      t: (k) => k, resolveTranslationPolicy: () => ({ enabled: false, target: 'English' }),
      chunkText: (text) => [text], countWords: (text) => String(text || '').trim().split(/\s+/).filter(Boolean).length,
      formatLessonDNA: () => '', selectedConcepts: [],
      TIMELINE_MODE_DEFINITIONS: window.AlloModules.AlloData.TIMELINE_MODE_DEFINITIONS,
    }, { get: (target, key) => (key in target ? target[key] : (typeof key === 'string' && CALLED.has(key) ? noop : undefined)) });

    await dispatcher.handleGenerate(
      'note-taking', null, false, null,
      { rethrowErrors: true, templateType: 'q-and-a', seed: { kind: 'blank' } },
      true,
      deps
    );
    expect(callGemini).not.toHaveBeenCalled();
    const item = saved.find(x => x && x.type === 'note-taking');
    expect(item).toBeTruthy();
    expect(item.data).toEqual(dispatcher.blankResourceContent('note-taking', { templateType: 'q-and-a' }));
    expect(dispatcher.hasMinimumContent('note-taking', item.data)).toBe(false);
    const unfilled = window.AlloModules.LiveAac.serializeResourceForStudentPack(item, {
      sanitizeHistoryForCloud: (items) => items.map(e => ({ ...e })),
      stripUndefined: (v) => v,
    });
    expect(unfilled).toBeNull();
    expect(dispatcher.hasMinimumContent('note-taking', { ...item.data, pairs: [{ question: 'Why does water evaporate?', answer: 'Heat energy breaks surface bonds.' }] })).toBe(true);
  });
});

describe('Wave 45: Lesson Map Grab & Go filters & zero-AI Word Sounds / Directions tiles', () => {
  function lmProps(extra = {}) {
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
      aiTextAvailable: false,
      handleGenerate: vi.fn(async () => ({ id: 'g1' })),
      handleGenerateSource: vi.fn(),
      addToast: vi.fn(),
      onOpenViewer: vi.fn(),
      onLaunchMathFluency: vi.fn(),
      onLaunchFluencyMaze: vi.fn(),
      onOpenWordSounds: vi.fn(),
      onOpenDirectionsComposer: vi.fn(),
      ...extra,
    };
  }

  it('filters Grab & Go cleanly across All, No AI / Blank, Word list, and Topic AI, and launches Word Sounds & Directions offline', () => {
    const props = lmProps();
    const el = mountComp(LessonMapView, props);
    act(() => el.querySelector('[data-lesson-map-branch="grab"]').click());

    // All 20 teacher Grab & Go tools visible initially
    expect(el.querySelectorAll('[data-lesson-map-grab-tool]').length).toBe(20);
    expect(el.querySelector('[data-lesson-map-grab-tool="ui-tool-wordsounds"]')).toBeTruthy();
    expect(el.querySelector('[data-lesson-map-grab-tool="directions"]')).toBeTruthy();

    // Filter to Word list -> exactly 4 tools (glossary, concept-sort, sentence-frames, memory-aid)
    act(() => el.querySelector('[data-lesson-map-grab-filter="word-list"]').click());
    const wordTools = [...el.querySelectorAll('[data-lesson-map-grab-tool]')].map(b => b.getAttribute('data-lesson-map-grab-tool')).sort();
    expect(wordTools).toEqual(['concept-sort', 'glossary', 'memory-aid', 'sentence-frames']);

    // Filter to No AI / Blank -> all 12 blank tools + 3 instant offline tools = 15 tools
    act(() => el.querySelector('[data-lesson-map-grab-filter="no-ai"]').click());
    const noAiTools = [...el.querySelectorAll('[data-lesson-map-grab-tool]')].map(b => b.getAttribute('data-lesson-map-grab-tool')).sort();
    expect(noAiTools).toEqual([
      'anchor-chart', 'brainstorm', 'concept-sort', 'directions', 'faq', 'glossary', 'lesson-plan',
      'math-fluency-probe', 'memory-aid', 'note-taking', 'outline', 'quiz', 'sentence-frames', 'timeline', 'ui-tool-wordsounds',
    ]);

    // Click Word Sounds tile and launch offline
    act(() => el.querySelector('[data-lesson-map-grab-tool="ui-tool-wordsounds"]').click());
    act(() => el.querySelector('[data-lesson-map-grab-instant-run="ui-tool-wordsounds"]').click());
    expect(props.onOpenWordSounds).toHaveBeenCalledTimes(1);

    // Click Assignment Directions tile and launch offline
    act(() => el.querySelector('[data-lesson-map-grab-tool="directions"]').click());
    act(() => el.querySelector('[data-lesson-map-grab-instant-run="directions"]').click());
    expect(props.onOpenDirectionsComposer).toHaveBeenCalledTimes(1);

    // Intent parser normalizes phonics & directions aliases cleanly
    expect(parseLessonMapIntent({ branch: 'grab', grabTool: 'phonics' }).grabTool).toBe('ui-tool-wordsounds');
    expect(parseLessonMapIntent({ branch: 'grab', grabTool: 'assignment directions' }).grabTool).toBe('directions');
  });
});

describe('Wave 45: Popup Isolation, Pin Freshness & 3-Host Manifest Parity', () => {
  const deliverables = [
    'generate_dispatcher_module.js',
    'view_faq_module.js',
    'view_lesson_map_module.js',
  ];
  const mirrorDirs = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);

  const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

  it('isolates packet tabs and verifies the export module across all hosts and mirrors', () => {
    const packetSource = readFileSync('packet_exports_source.js', 'utf8');
    expect(packetSource).toContain("window.open(resolvePacketsPageUrl(targetHref), '_blank', 'noopener,noreferrer');");
    expect(packetSource).toContain("openPacket('packets-read-along.html#import-draft', title)");
    const file = 'packet_exports_module.js';
    const integrity = 'sha384-' + createHash('sha384').update(readFileSync(file)).digest('base64');
    for (const hostPath of HOST_FILES) {
      const src = readFileSync(hostPath, 'utf8');
      expect(src, hostPath).not.toMatch(/window\.open\([^)]*,\s*['"]_blank['"]\s*,\s*['"]noopener['"]\s*\)/);
      expect(src, hostPath).toContain(`packet_exports_module.js?v=${sha('packet_exports_module.js').slice(0, 8)}`);
      expect(manifestTool.readEmbeddedManifest(src).assets[file].integrity).toBe(integrity);
    }
    for (const dir of mirrorDirs) expect(sha(dir + '/' + file)).toBe(sha(file));
  }, 60000);

  it('keeps the FAQ pin, shared manifests and deliverables in sync', () => {
    const faqPin8 = sha('view_faq_module.js').slice(0, 8);
    const releaseIds = new Set();

    for (const hostPath of HOST_FILES) {
      const src = readFileSync(hostPath, 'utf8');
      expect(src, hostPath).toContain(`view_faq_module.js?v=${faqPin8}`);
      const embedded = manifestTool.readEmbeddedManifest(src);
      const expectedManifest = manifestTool.buildManifest({ fallbackCommit: embedded.fallbackCommit });
      expect(embedded && embedded.releaseId, hostPath).toBe(expectedManifest.releaseId);
      releaseIds.add(embedded.releaseId);
    }
    expect(releaseIds.size).toBe(1);

    for (const file of deliverables) {
      const rootHash = sha(file);
      for (const dir of mirrorDirs) {
        expect(sha(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  }, 60000);

  it('verifies all print/preview blank window.open popups null out opener across core studio sources', () => {
    const printPopupSources = [
      'applied_challenge_source.jsx',
      'export_source.jsx',
      'games_source.jsx',
      'memory_aid_source.jsx',
      'note_taking_templates_source.jsx',
      'story_forge_source.jsx',
    ];
    for (const file of printPopupSources) {
      const lines = readFileSync(file, 'utf8').split('\n');
      lines.forEach((line, idx) => {
        if (/window\.open\(\s*['"](?:|about:blank)['"]/.test(line) && !/^\s*\/\//.test(line)) {
          // 674ad195a5 put a blocked-popup download fallback between window.open and the
          // opener reset (applied_challenge_source.jsx). Check that opener is nulled before the
          // popup document is first written, instead of within a fixed 8 lines.
          let writeAt = lines.findIndex((l, j) => j >= idx && /\.document\.write\(/.test(l));
          if (writeAt < 0 || writeAt > idx + 40) writeAt = Math.min(lines.length - 1, idx + 7);
          const ctx = lines.slice(idx, writeAt + 1).join('\n');
          expect(ctx, `${file}:${idx + 1} missing opener = null`).toMatch(/\.opener\s*=\s*null/);
        }
      });
    }
  });
});
