// Wave 46 Gate:
//   1. Zero-AI Blank Writing Scaffolds (sentence-frames): list & Paragraph Frame shapes, 0 AI calls, student-pack empty guard
//   2. SentenceFramesView manual blank authoring: + Add your first prompt, + Add prompt, remove prompt, mode switch, editable word bank
//   3. All 3 host files expose 'sentence-frames' in window.__alloBlankStartTypes and auto-enable setIsEditingScaffolds(true)
//   4. Lesson Map Grab & Go exposes zero-AI Open blank (no AI) on Writing Scaffolds honoring selected frameType
//   5. All newly added Grab & Go, Blank FAQ, Blank Scaffolds, and Seed-Sibling i18n keys are registered in ui_strings.js
//   6. Mirror parity & 3-host browser delivery manifest parity + 0 stale 8-hex ?v= pins
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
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
let SentenceFramesView;
let LessonMapView;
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
  loadAlloModule('view_sentence_frames_module.js');
  SentenceFramesView = window.AlloModules.SentenceFramesView;
  loadAlloModule('view_lesson_map_module.js');
  LessonMapView = window.AlloModules.LessonMapView;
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

describe('Wave 46: Zero-AI Blank Writing Scaffolds (sentence-frames)', () => {
  it.each([
    ['Sentence Starters', 'list'],
    ['Discussion Prompts', 'list'],
    ['Paragraph Frame', 'paragraph'],
  ])('creates blank sentence-frames (%s -> %s mode) with 0 AI calls and omits unfilled drafts from student packs', async (frameType, expectedMode) => {
    const saved = [];
    const callGemini = vi.fn();
    const deps = new Proxy({
      gradeLevel: '5th Grade', history: [], inputText: '', activeUnitId: 'lesson',
      selectedReadingSourceId: '', differentiationRange: 'None', leveledTextLanguage: 'English',
      selectedLanguages: [], studentInterests: [], guidedMode: false, guidedStep: 0,
      standardsInput: '', targetStandards: [], standardsPromptString: '', sourceTopic: '',
      currentUiLanguage: 'English', generatedContent: null, audioRef: { current: null },
      alloBotRef: { current: null }, GUIDED_STEPS: [], callGemini, frameType,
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
      'sentence-frames', null, false, null,
      { rethrowErrors: true, frameType, seed: { kind: 'blank' } },
      true,
      deps
    );
    expect(callGemini).not.toHaveBeenCalled();
    const item = saved.find(x => x && x.type === 'sentence-frames');
    expect(item).toBeTruthy();
    expect(item.data.mode).toBe(expectedMode);
    expect(item.data.frameType).toBe(frameType);
    expect(dispatcher.hasMinimumContent('sentence-frames', item.data)).toBe(false);
    const unfilled = window.AlloModules.LiveAac.serializeResourceForStudentPack(item, {
      sanitizeHistoryForCloud: (items) => items.map(e => ({ ...e })),
      stripUndefined: (v) => v,
    });
    expect(unfilled).toBeNull();
    const filled = expectedMode === 'paragraph'
      ? { ...item.data, text: 'First, [claim] because [evidence].' }
      : { ...item.data, items: [{ text: 'One reason is ___ because ___.' }] };
    expect(dispatcher.hasMinimumContent('sentence-frames', filled)).toBe(true);
  });

  it('SentenceFramesView lets teachers author from blank: add first prompt, remove prompt, switch to Paragraph Frame, and edit word bank', () => {
    const handleScaffoldTextChange = vi.fn();
    const baseProps = {
      t: () => '',
      generatedContent: { id: 'sf-blank', type: 'sentence-frames', title: 'Writing Scaffolds', data: dispatcher.blankResourceContent('sentence-frames') },
      isTeacherMode: true,
      isEditingScaffolds: true,
      handleScaffoldChange: vi.fn(),
      handleScaffoldTextChange,
      handleToggleIsEditingScaffolds: vi.fn(),
      leveledTextLanguage: 'English',
      studentResponses: {},
      handleStudentInput: vi.fn(),
    };

    const el = mountComp(SentenceFramesView, baseProps);
    // Inline empty-state CTA adds the first prompt
    const addFirst = el.querySelector('[data-scaffolds-add-first]');
    expect(addFirst).toBeTruthy();
    act(() => { addFirst.click(); });
    expect(handleScaffoldTextChange).toHaveBeenCalledWith('items', [{ text: '' }]);

    // Mode toggle switches to Paragraph Frame
    act(() => { el.querySelector('[data-scaffolds-mode="paragraph"]').click(); });
    expect(handleScaffoldTextChange).toHaveBeenCalledWith('mode', 'paragraph');

    // Editable word bank parses comma-separated terms cleanly on blur
    const wbInput = el.querySelector('[data-scaffolds-edit-wordbank]');
    expect(wbInput).toBeTruthy();
    act(() => {
      wbInput.focus();
      wbInput.value = 'claim, evidence, reasoning';
      wbInput.blur();
    });
    expect(handleScaffoldTextChange).toHaveBeenCalledWith('wordBank', ['claim', 'evidence', 'reasoning']);

    // When items exist, remove button removes that item
    const elWithItems = mountComp(SentenceFramesView, {
      ...baseProps,
      generatedContent: {
        ...baseProps.generatedContent,
        data: { mode: 'list', frameType: 'Sentence Starters', items: [{ text: 'First, ___' }, { text: 'Second, ___' }], wordBank: [], rubric: '' },
      },
    });
    act(() => { elWithItems.querySelector('[data-scaffolds-remove="0"]').click(); });
    expect(handleScaffoldTextChange).toHaveBeenCalledWith('items', [{ text: 'Second, ___' }], { removedIndex: 0 });
  });

  it('wires blank sentence-frames edit-mode auto-entry across all 3 hosts and Lesson Map Grab & Go Open blank button', async () => {
    for (const hostPath of HOST_FILES) {
      const src = readFileSync(hostPath, 'utf8');
      expect(src, hostPath).toContain("window.__alloBlankStartTypes = ['quiz', 'glossary', 'timeline', 'concept-sort', 'anchor-chart', 'faq', 'note-taking', 'memory-aid', 'sentence-frames', 'lesson-plan', 'brainstorm', 'outline'];");
      expect(src, hostPath).toContain("generatedContent.type === 'sentence-frames' && typeof setIsEditingScaffolds === 'function') setIsEditingScaffolds(true);");
    }

    const handleGenerate = vi.fn(async () => ({ id: 'sf-1' }));
    const onOpenViewer = vi.fn();
    const el = mountComp(LessonMapView, {
      t: (k) => k, isTeacherMode: true, isParentMode: false, isIndependentMode: false,
      inputText: '', setInputText: vi.fn(), sourceTopic: '', setSourceTopic: vi.fn(),
      gradeLevel: '5th Grade', setGradeLevel: vi.fn(), leveledTextLanguage: 'English',
      setLeveledTextLanguage: vi.fn(), selectedLanguages: [], setSelectedLanguages: vi.fn(),
      textFormat: 'Standard Text', setTextFormat: vi.fn(), studentInterests: [], setStudentInterests: vi.fn(),
      history: [], isProcessing: false, aiTextAvailable: false, handleGenerate,
      handleGenerateSource: vi.fn(), addToast: vi.fn(), onOpenViewer,
    });
    act(() => el.querySelector('[data-lesson-map-branch="grab"]').click());
    act(() => el.querySelector('[data-lesson-map-grab-tool="sentence-frames"]').click());
    const subtypeSel = el.querySelector('[data-lesson-map-grab-options="sentence-frames"] [data-lesson-map-subtype="sentence-frames"]');
    expect(subtypeSel).toBeTruthy();
    act(() => {
      subtypeSel.value = 'Paragraph Frame';
      subtypeSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const blankBtn = el.querySelector('[data-lesson-map-grab-blank="sentence-frames"]');
    expect(blankBtn).toBeTruthy();
    expect(blankBtn.disabled).toBe(false);
    await act(async () => { blankBtn.click(); });
    expect(handleGenerate).toHaveBeenCalledWith(
      'sentence-frames', null, false, null,
      expect.objectContaining({ rethrowErrors: true, frameType: 'Paragraph Frame', seed: { kind: 'blank' } })
    );
    expect(onOpenViewer).toHaveBeenCalledTimes(1);
  });
});

describe('Wave 46: i18n Key Registration, Mirror Parity & Zero Stale Pins', () => {
  it('registers all Wave 44-46 Grab & Go, Blank FAQ, Blank Scaffolds, and Seed-Sibling keys in ui_strings.js', () => {
    const strings = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
    const lmSrc = readFileSync('view_lesson_map_source.jsx', 'utf8');
    const grabKeys = [...new Set([...lmSrc.matchAll(/t[rx]\(\s*'lesson_map\.((?:grab_[a-z0-9_]+|open_word_sounds|open_directions_composer|open_blank_no_ai))'/g)].map(m => m[1]))];
    expect(grabKeys.length).toBeGreaterThanOrEqual(60);
    expect(grabKeys.filter(k => typeof strings.lesson_map?.[k] !== 'string')).toEqual([]);

    for (const k of ['empty_edit_hint', 'add_first_question']) {
      expect(typeof strings.faq?.[k], `faq.${k}`).toBe('string');
    }
    for (const k of ['add_prompt', 'add_first_prompt', 'mode_list', 'mode_paragraph', 'edit_word_bank_label', 'remove_prompt']) {
      expect(typeof strings.scaffolds?.[k], `scaffolds.${k}`).toBe('string');
    }
    for (const k of ['seed_also_quiz', 'seed_also_faq', 'seed_also_memory_aid_words', 'word_list_memory_aid_notice']) {
      expect(typeof strings.common?.[k], `common.${k}`).toBe('string');
    }
  });

  it('keeps mirrors, 8-hex ?v= pins, and all 3 host browser delivery manifests in lockstep', () => {
    const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
    const deliverables = [
      'generate_dispatcher_module.js',
      'view_sentence_frames_module.js',
      'view_sidebar_panels_module.js',
      'view_lesson_map_module.js',
      'ui_strings.js',
    ];
    for (const file of deliverables) {
      const rootHash = sha(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
    const pinRe = /([A-Za-z0-9_./-]+\.(?:js|css|html|json))\?v=([0-9a-f]{8})\b/g;
    const releaseIds = new Set();
    for (const hostPath of HOST_FILES) {
      const src = readFileSync(hostPath, 'utf8');
      const embedded = manifestTool.readEmbeddedManifest(src);
      const expected = manifestTool.buildManifest({ fallbackCommit: embedded.fallbackCommit });
      expect(embedded.releaseId, hostPath).toBe(expected.releaseId);
      releaseIds.add(embedded.releaseId);
      pinRe.lastIndex = 0;
      let pm;
      while ((pm = pinRe.exec(src)) !== null) {
        const rel = pm[1].replace(/^\/+/, '');
        if (existsSync(rel)) {
          expect(pm[2], `${hostPath} stale pin for ${rel}`).toBe(sha(rel).slice(0, 8));
        }
      }
    }
  }, 60000);
});
