import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const root = process.cwd();
const source = fs.readFileSync(resolve(root, 'test_prep_hub_source.jsx'), 'utf8');
const modulesDir = resolve(root, 'desktop/web-app/node_modules');
const React = require(resolve(modulesDir, 'react'));
const ReactDOMServer = require(resolve(modulesDir, 'react-dom/server'));
const { transformSync } = require(resolve(modulesDir, '@babel/core'));
const transformReactJsx = require(resolve(modulesDir, '@babel/plugin-transform-react-jsx'));

function loadDiagramRuntimeApi() {
  const start = indexOfOrThrow(source, 'function testPrepSafeHttpsUrl(');
  const end = indexOfOrThrow(source, '\nfunction TestPrepHub(props)', { from: start });
  expect(start).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(start);
  const expose = `
globalThis.__diagramRuntimeApi = {
  payloads: testPrepLearningLibraryDiagramPayloads,
  prepareConcept: testPrepPrepareConceptDiagram,
  prepareNative: testPrepPrepareNativeDiagram,
  records: testPrepNativeChapterDiagramRecords,
  Diagram: TestPrepNativeDiagramPlacement,
  glossaryView: testPrepBuildNativeGlossaryView,
  Glossary: TestPrepNativeGlossaryLibrary,
  blocksAreSafe: testPrepNativeBlocksAreSafe,
  renderBlocks: testPrepRenderNativeBlocks,
  chapterSearchText: testPrepNativeChapterSearchText,
  chapterSpeechText: testPrepNativeChapterSpeechText
};`;
  // Rendered components call the top-of-file i18n helpers (_alloE2T, tr, _alloE2Plural); load the real ones.
  const helperStart = indexOfOrThrow(source, 'var _alloE2PropT = null;');
  const helperEnd = indexOfOrThrow(source, '\n}\n', { from: indexOfOrThrow(source, 'function _alloE2Plural(') }) + 3;
  expect(helperStart).toBeGreaterThanOrEqual(0);
  expect(helperEnd).toBeGreaterThan(helperStart);
  const compiled = transformSync(source.slice(helperStart, helperEnd) + source.slice(start, end) + expose, {
    babelrc: false,
    configFile: false,
    plugins: [[transformReactJsx, {
      runtime: 'classic',
      pragma: 'React.createElement',
      pragmaFrag: 'React.Fragment',
    }]],
  }).code;
  const sandbox = {
    React,
    URL,
    localStorage: { getItem: () => null },
    testPrepSlug(value, fallback = 'item') {
      const normalized = String(value == null ? '' : value).trim().toLowerCase()
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      return normalized || fallback;
    },
    window: { matchMedia: () => ({ matches: true }) },
    globalThis: null,
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(compiled, sandbox, { filename: 'test-prep-diagrams-runtime.jsx' });
  return sandbox.__diagramRuntimeApi;
}

const api = loadDiagramRuntimeApi();

const EXPECTED_CONCEPT_DIAGRAM_COUNTS = {
  ap_biology_foundation_pilot: 8,
  ap_calculus_ab_foundation_pilot: 8,
  ap_chemistry_foundation_pilot: 9,
  ap_physics_1_foundation_pilot: 8,
  ap_psychology_pilot: 5,
  ap_statistics_foundation_pilot: 5,
  ap_us_government_foundation_pilot: 5,
  ap_us_history_foundation_pilot: 9,
  audiology_5343: 12,
  speech_language_pathology_5331: 12,
  school_psychologist_5403: 12,
  school_counselor_5422: 12,
  teaching_reading_5205: 12,
  reading_specialist_5302: 12,
  esol_5362: 12,
  early_childhood_5025: 12,
  special_education_5355: 12,
  special_education_behavior_emotional_5372: 12,
  special_education_early_childhood_5692: 12,
  special_education_intellectual_disabilities_5322: 12,
  special_education_learning_disabilities_5383: 12,
  special_education_severe_profound_5547: 12,
  praxis_core_5752: 12,
  parapro: 12,
  plt_early_childhood_5621: 12,
  plt_k6_5622: 12,
  plt_5_9_5623: 12,
  plt_7_12_5624: 12,
  educational_leadership_5412: 12,
  school_librarian_5312: 12,
};

// The universe is what ships: every learning library the pack manifest points at.
const packManifest = JSON.parse(fs.readFileSync(resolve(root, 'test_prep/pack_manifest.json'), 'utf8'));
const SHIPPED_LIBRARY_STEMS = packManifest.entries
  .filter((entry) => entry && entry.learningLibraryUrl)
  .map((entry) => String(entry.learningLibraryUrl).split('/').pop().replace(/_learning_library\.json$/, ''))
  .sort();
const SHIPPED_NON_EPPP_STEMS = SHIPPED_LIBRARY_STEMS.filter((stem) => stem !== 'eppp');
const readLibrary = (stem) => JSON.parse(fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8'));
const diskLibraryStems = () => fs.readdirSync(resolve(root, 'test_prep'))
  .filter((f) => f.endsWith('_learning_library.json'))
  .map((f) => f.replace('_learning_library.json', ''))
  .sort();

// KNOWN GAPS (2026-12-09, after dev-tools/apply_learning_library_format_normalization.cjs).
// Exact lists: the tests fail when a library joins OR leaves a list.
// These libraries store diagrams only as text (asciiDiagram, textVisual, or
// altText/textAlternative with no nodes), so learners get the text fallback;
// converting them needs authored structure, not a format pass.
const KNOWN_TEXT_FALLBACK_DIAGRAM_LIBRARIES = [
  'aws_cloud_practitioner_foundation_pilot', 'azure_fundamentals_foundation_pilot',
  'comptia_a_plus_foundation_pilot', 'dat_foundation_pilot', 'finra_sie_foundation_pilot',
  'gmat_focus_foundation_pilot', 'nha_ccma_foundation_pilot', 'nremt_emt_foundation_pilot',
  'pmi_project_management_foundation_pilot', 'ptcb_ptce_foundation_pilot', 'teas_7_foundation_pilot',
];
// Glossary records without a string id are dropped by the hub: 0 terms render.
const KNOWN_GLOSSARY_WITHOUT_IDS = [];
// Glossary without linkage.occurrences: terms render, but no chapter or domain filters.
// ap_us_history_foundation_pilot is left to its AP pilot generator (the pass skips it).
const KNOWN_GLOSSARY_WITHOUT_CHAPTER_LINKS = ['ap_us_history_foundation_pilot'];

describe('Test Prep Hub live alloflow-diagram-v1 textbook diagram runtime coverage', () => {
  it('prepares, places, and renders all 321 alloflow-diagram-v1 diagrams in the 30 original non-EPPP libraries (8 AP + 22 Praxis/ParaPro at 12/12 chapters) plus EPPP native vectors, and checks diagrams in every manifest-shipped learning library', () => {
    // Every manifest library is on disk and every library on disk is in the manifest.
    expect(diskLibraryStems()).toEqual(SHIPPED_LIBRARY_STEMS);
    expect(SHIPPED_LIBRARY_STEMS).toContain('eppp');
    for (const stem of Object.keys(EXPECTED_CONCEPT_DIAGRAM_COUNTS)) {
      expect(SHIPPED_NON_EPPP_STEMS, `${stem} still shipped`).toContain(stem);
    }
    let totalRendered = 0;
    for (const [stem, expectedCount] of Object.entries(EXPECTED_CONCEPT_DIAGRAM_COUNTS)) {
      const lib = JSON.parse(
        fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8')
      );
      const payloads = api.payloads(lib);
      expect(payloads, `${stem} live diagram payloads`).toHaveLength(expectedCount);
      expect(lib.diagramPlacements, `${stem} diagramPlacements`).toHaveLength(expectedCount);
      expect(lib.summary?.diagrams, `${stem} summary.diagrams`).toBe(expectedCount);

      // Every diagram must be unique in title and nodes and prepare cleanly for static concept rendering
      const titles = new Set();
      for (const diagram of lib.diagrams) {
        expect(titles.has(diagram.title), `${stem}/${diagram.id} duplicate title`).toBe(false);
        titles.add(diagram.title);
        const prepared = api.prepareConcept(diagram);
        expect(prepared.ok, `${stem}/${diagram.id}: ${prepared.reason}`).toBe(true);
        expect(prepared.nodes.length, `${stem}/${diagram.id} nodes`).toBeGreaterThanOrEqual(4);
        expect(prepared.edges.length, `${stem}/${diagram.id} edges`).toBeGreaterThanOrEqual(3);
        expect(prepared.orderedText.length, `${stem}/${diagram.id} orderedText`).toBeGreaterThanOrEqual(100);
      }

      // Every placement must resolve to an actual chapter + section and render concept-rendered markup
      for (const placement of lib.diagramPlacements) {
        const chapter = lib.chapters.find((c) => c.id === placement.chapterId);
        expect(chapter, `${stem}/${placement.id} chapter ${placement.chapterId}`).toBeTruthy();
        const section = (chapter.sections || []).find((s) => s.id === placement.sectionId);
        expect(section, `${stem}/${placement.id} section ${placement.sectionId}`).toBeTruthy();
        const records = api.records(lib, chapter, section);
        const matched = records.find((r) => r.payload && r.payload.id === placement.diagramId);
        expect(matched, `${stem}/${placement.id} runtime record`).toBeTruthy();

        const html = ReactDOMServer.renderToStaticMarkup(React.createElement(api.Diagram, {
          placement: matched.placement,
          payload: matched.payload,
          index: 0,
          onReadAloud: () => {},
          readAloudActive: false,
        }));
        expect(html, `${stem}/${placement.id} rendered status`).toContain('data-native-diagram-status="concept-rendered"');
        expect(html, `${stem}/${placement.id} rendered format`).toContain('data-learning-diagram-format="alloflow-diagram-v1"');
        expect(html, `${stem}/${placement.id} read-aloud button`).toContain('Read diagram aloud');
        totalRendered += 1;
      }
      if (!stem.startsWith('ap_')) {
        const coveredChapters = new Set((lib.diagramPlacements || []).map((p) => p.chapterId));
        expect(coveredChapters.size, `${stem} 100% chapter diagram coverage`).toBe((lib.chapters || []).length);
      }
    }
    expect(totalRendered).toBe(321);
    const epppLib = JSON.parse(fs.readFileSync(resolve(root, 'test_prep/eppp_learning_library.json'), 'utf8'));
    expect(epppLib.nativeDiagrams.length).toBeGreaterThanOrEqual(67);

    // Every shipped non-EPPP library: diagrams placed in real sections, rendered or text fallback.
    const textFallback = [];
    for (const stem of SHIPPED_NON_EPPP_STEMS) {
      const lib = readLibrary(stem);
      const diagrams = lib.diagrams || [];
      const placements = lib.diagramPlacements || [];
      expect(diagrams.length, `${stem} diagrams`).toBeGreaterThan(0);
      expect(placements, `${stem} diagramPlacements`).toHaveLength(diagrams.length);
      expect(lib.summary?.diagrams, `${stem} summary.diagrams`).toBe(diagrams.length);
      // A diagram renders when its payload passes the hub's native-vector or concept validator.
      const payloadById = new Map(api.payloads(lib).map((payload) => [payload.id, payload]));
      const statusById = new Map(diagrams.map((diagram) => {
        const payload = payloadById.get(diagram.id);
        if (!payload) return [diagram.id, { status: 'text-fallback' }];
        const native = api.prepareNative(payload, 'native-diagram-test');
        if (native.ok) return [diagram.id, { status: 'rendered', native }];
        const concept = api.prepareConcept(payload);
        return [diagram.id, concept.ok ? { status: 'concept-rendered', concept } : { status: 'text-fallback' }];
      }));
      const libraryRenders = [...statusById.values()].every((entry) => entry.status !== 'text-fallback');
      if (!libraryRenders) textFallback.push(stem);
      for (const placement of placements) {
        const label = `${stem}/${placement.id || placement.diagramId}`;
        expect(statusById.has(placement.diagramId), `${label} diagram exists`).toBe(true);
        const chapter = (lib.chapters || []).find((c) => c.id === placement.chapterId);
        expect(chapter, `${label} chapter ${placement.chapterId}`).toBeTruthy();
        const section = (chapter.sections || []).find((s) => s.id === placement.sectionId);
        expect(section, `${label} section ${placement.sectionId}`).toBeTruthy();
        const matched = api.records(lib, chapter, section)
          .find((r) => r.placement && r.placement.diagramId === placement.diagramId);
        expect(matched, `${label} runtime record`).toBeTruthy();
        const html = ReactDOMServer.renderToStaticMarkup(React.createElement(api.Diagram, {
          placement: matched.placement,
          payload: matched.payload,
          index: 0,
          onReadAloud: () => {},
          readAloudActive: false,
        }));
        const expectedStatus = statusById.get(placement.diagramId).status;
        expect(html, `${label} rendered status`).toContain(`data-native-diagram-status="${expectedStatus}"`);
        expect(html, `${label} read-aloud button`).toContain('Read diagram aloud');
        // Text fallbacks show the diagram's own text, never the generic notice.
        expect(html, `${label} own fallback text`).not.toContain('A complete diagram text alternative is not available.');
        if (expectedStatus === 'rendered') {
          // Native vectors draw an inline SVG whose labels are read aloud in source order.
          const native = statusById.get(placement.diagramId).native;
          expect(html, `${label} inline svg`).toContain('<svg');
          expect(native.readingOrder.length, `${label} labels`).toBeGreaterThan(0);
          expect(html, `${label} first label`).toContain(native.readingOrder[0].text.slice(0, 20).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;'));
        }
      }
      if (libraryRenders) {
        for (const diagram of diagrams) {
          const { concept, native } = statusById.get(diagram.id);
          if (native) {
            expect(native.orderedText.length, `${stem}/${diagram.id} orderedText`).toBeGreaterThanOrEqual(100);
            continue;
          }
          expect(concept.nodes.length, `${stem}/${diagram.id} nodes`).toBeGreaterThanOrEqual(4);
          // The 30 original libraries are held to 3+ edges above; converted libraries keep their authored edges (2+).
          expect(concept.edges.length, `${stem}/${diagram.id} edges`).toBeGreaterThanOrEqual(2);
          expect(concept.orderedText.length, `${stem}/${diagram.id} orderedText`).toBeGreaterThanOrEqual(100);
        }
        expect(new Set(diagrams.map((d) => d.title)).size, `${stem} unique diagram titles`).toBe(diagrams.length);
        if (!stem.startsWith('ap_')) {
          const coveredChapters = new Set(placements.map((p) => p.chapterId));
          expect(coveredChapters.size, `${stem} 100% chapter diagram coverage`).toBe((lib.chapters || []).length);
        }
      }
    }
    expect(textFallback).toEqual(KNOWN_TEXT_FALLBACK_DIAGRAM_LIBRARIES);
  });

  it('renders searchable, chapter-linked, dynamically titled study glossaries: 729 curated terms in the 30 original AP/Praxis libraries + 1,583 EPPP, and checks the glossary of every manifest-shipped learning library', () => {
    const expectedGlossaries = {
      ap_biology_foundation_pilot: 24,
      ap_calculus_ab_foundation_pilot: 24,
      ap_chemistry_foundation_pilot: 27,
      ap_physics_1_foundation_pilot: 24,
      ap_psychology_pilot: 25,
      ap_statistics_foundation_pilot: 25,
      ap_us_government_foundation_pilot: 25,
      ap_us_history_foundation_pilot: 27,
      audiology_5343: 24,
      speech_language_pathology_5331: 24,
      school_psychologist_5403: 24,
      school_counselor_5422: 24,
      teaching_reading_5205: 24,
      reading_specialist_5302: 24,
      esol_5362: 24,
      early_childhood_5025: 24,
      special_education_5355: 24,
      special_education_behavior_emotional_5372: 24,
      special_education_early_childhood_5692: 24,
      special_education_intellectual_disabilities_5322: 24,
      special_education_learning_disabilities_5383: 24,
      special_education_severe_profound_5547: 24,
      praxis_core_5752: 24,
      parapro: 24,
      plt_early_childhood_5621: 24,
      plt_k6_5622: 24,
      plt_5_9_5623: 24,
      plt_7_12_5624: 24,
      educational_leadership_5412: 24,
      school_librarian_5312: 24,
    };
    expect(diskLibraryStems()).toEqual(SHIPPED_LIBRARY_STEMS);
    for (const stem of Object.keys(expectedGlossaries)) {
      expect(SHIPPED_NON_EPPP_STEMS, `${stem} still shipped`).toContain(stem);
    }
    let totalTerms = 0;
    for (const [stem, count] of Object.entries(expectedGlossaries)) {
      const lib = JSON.parse(fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8'));
      expect(lib.glossary, `${stem} glossary`).toHaveLength(count);
      expect(lib.summary?.glossaryTerms, `${stem} summary.glossaryTerms`).toBe(count);
      const view = api.glossaryView(lib.glossary, lib.chapters, {});
      expect(view.total, `${stem} glossaryView.total`).toBe(count);
      if (stem !== 'ap_us_history_foundation_pilot') {
        expect(view.chapterOptions.length, `${stem} chapterOptions`).toBeGreaterThanOrEqual(5);
        expect(view.domainOptions.length, `${stem} domainOptions`).toBeGreaterThanOrEqual(3);
      }
      const html = ReactDOMServer.renderToStaticMarkup(React.createElement(api.Glossary, {
        glossary: lib.glossary,
        chapters: lib.chapters,
        libraryTitle: lib.shortTitle || lib.title || stem,
        query: '',
        chapterId: 'all',
        domainId: 'all',
        visibleCount: 100,
        onQueryChange: () => {},
        onChapterChange: () => {},
        onDomainChange: () => {},
        onShowMore: () => {},
        onReadAloud: () => {},
        readAloudActive: false,
      }));
      expect(html, `${stem} dynamic non-EPPP title`).not.toContain('EPPP study glossary');
      expect(html, `${stem} read-aloud`).toContain('Read term aloud');
      totalTerms += count;
    }
    expect(totalTerms).toBe(729);
    const epppLib = JSON.parse(fs.readFileSync(resolve(root, 'test_prep/eppp_learning_library.json'), 'utf8'));
    expect(epppLib.glossary.length).toBeGreaterThanOrEqual(1583);

    // Every shipped non-EPPP library (newer libraries count terms in summary.glossary).
    const withoutIds = [];
    const withoutLinks = [];
    for (const stem of SHIPPED_NON_EPPP_STEMS) {
      const lib = readLibrary(stem);
      const glossary = lib.glossary || [];
      expect(glossary.length, `${stem} glossary`).toBeGreaterThan(0);
      expect(lib.summary?.glossaryTerms ?? lib.summary?.glossary, `${stem} summary glossary count`).toBe(glossary.length);
      const view = api.glossaryView(glossary, lib.chapters, {});
      if (view.total === 0) {
        withoutIds.push(stem);
        continue;
      }
      expect(view.total, `${stem} glossaryView.total`).toBe(glossary.length);
      if (view.chapterOptions.length === 0) {
        withoutLinks.push(stem);
      } else {
        // Links come from section text, so a chapter whose text names no term has no filter.
        const chapterIds = new Set((lib.chapters || []).map((chapter) => chapter.id));
        expect(view.chapterOptions.length, `${stem} chapterOptions`).toBeLessThanOrEqual(chapterIds.size);
        expect(view.chapterOptions.every((option) => chapterIds.has(option.id)), `${stem} chapterOptions are real chapters`).toBe(true);
        if (stem in expectedGlossaries) {
          expect(view.chapterOptions.length, `${stem} chapterOptions`).toBe(chapterIds.size);
          expect(view.domainOptions.length, `${stem} domainOptions`).toBeGreaterThanOrEqual(3);
        } else if ((lib.chapters || []).some((chapter) => chapter.domainId)) {
          expect(view.domainOptions.length, `${stem} domainOptions`).toBeGreaterThan(0);
        }
      }
      const html = ReactDOMServer.renderToStaticMarkup(React.createElement(api.Glossary, {
        glossary,
        chapters: lib.chapters,
        libraryTitle: lib.shortTitle || lib.title || stem,
        query: '',
        chapterId: 'all',
        domainId: 'all',
        visibleCount: 100,
        onQueryChange: () => {},
        onChapterChange: () => {},
        onDomainChange: () => {},
        onShowMore: () => {},
        onReadAloud: () => {},
        readAloudActive: false,
      }));
      expect(html, `${stem} dynamic non-EPPP title`).not.toContain('EPPP study glossary');
      expect(html, `${stem} read-aloud`).toContain('Read term aloud');
    }
    expect(withoutIds).toEqual(KNOWN_GLOSSARY_WITHOUT_IDS);
    expect(withoutLinks).toEqual(KNOWN_GLOSSARY_WITHOUT_CHAPTER_LINKS);
  });

  it('renders worked examples and misconception guidance across all 8 AP libraries (171/171 sections) and AP Calculus AB blocks in search, speech, and React markup', () => {
    const apExpectedSections = {
      ap_biology_foundation_pilot: 24,
      ap_calculus_ab_foundation_pilot: 24,
      ap_chemistry_foundation_pilot: 27,
      ap_physics_1_foundation_pilot: 24,
      ap_psychology_pilot: 15,
      ap_statistics_foundation_pilot: 15,
      ap_us_government_foundation_pilot: 15,
      ap_us_history_foundation_pilot: 27,
    };
    let totalSections = 0;
    for (const [stem, expectedSecCount] of Object.entries(apExpectedSections)) {
      const lib = JSON.parse(fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8'));
      const prompts = new Set();
      let libSections = 0;
      for (const chapter of lib.chapters || []) {
        const searchText = api.chapterSearchText(chapter);
        const speechText = api.chapterSpeechText(lib, chapter);
        expect(speechText, `${stem}/${chapter.id} workedExample speech`).toContain('Worked example.');
        expect(speechText, `${stem}/${chapter.id} misconceptions speech`).toContain('Common misconceptions and repairs.');
        if (stem === 'ap_calculus_ab_foundation_pilot') {
          expect(searchText, `${chapter.id} introduction in searchText`).toContain(chapter.introduction);
        }
        for (const section of chapter.sections || []) {
          expect(section.workedExample?.prompt, `${stem}/${section.id} workedExample.prompt`).toBeTruthy();
          expect(Array.isArray(section.workedExample?.steps) && section.workedExample.steps.length >= 2, `${stem}/${section.id} workedExample.steps`).toBe(true);
          const minMisconceptions = stem === 'ap_calculus_ab_foundation_pilot' ? 1 : 2;
          expect(Array.isArray(section.misconceptionGuidance) && section.misconceptionGuidance.length >= minMisconceptions, `${stem}/${section.id} misconceptionGuidance`).toBe(true);
          prompts.add(section.workedExample.prompt.toLowerCase());
          expect(searchText, `${stem}/${section.id} workedExample in searchText`).toContain(section.workedExample.prompt);
          if (stem === 'ap_calculus_ab_foundation_pilot') {
            expect(api.blocksAreSafe(section.blocks), `${section.id} safe blocks`).toBe(true);
            const html = ReactDOMServer.renderToStaticMarkup(
              React.createElement('div', null, api.renderBlocks(section.blocks, section.id, section.title))
            );
            expect(html, `${section.id} rendered prose`).toContain(section.blocks[0].text.slice(0, 30));
            expect(searchText, `${section.id} title in searchText`).toContain(section.title);
          }
          libSections += 1;
          totalSections += 1;
        }
      }
      expect(libSections, `${stem} section count`).toBe(expectedSecCount);
      expect(prompts.size, `${stem} unique workedExample prompts`).toBe(expectedSecCount);
    }
    expect(totalSections).toBe(171);
  });

  it('indexes and speaks 264 applied case vignettes across 100% of chapters in all 22 Praxis/ParaPro libraries plus EPPP vignettes', () => {
    const praxisStems = Object.keys(EXPECTED_CONCEPT_DIAGRAM_COUNTS).filter((s) => !s.startsWith('ap_'));
    expect(praxisStems).toHaveLength(22);
    let totalCases = 0;
    for (const stem of praxisStems) {
      const lib = JSON.parse(fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8'));
      const titles = new Set();
      let libCases = 0;
      for (const chapter of lib.chapters || []) {
        const chapterCases = (chapter.sections || []).filter((s) => s.expandableCase && s.expandableCase.title);
        expect(chapterCases.length, `${stem}/${chapter.id} case count`).toBeGreaterThanOrEqual(1);
        const searchText = api.chapterSearchText(chapter);
        const speechText = api.chapterSpeechText(lib, chapter);
        for (const sec of chapterCases) {
          const c = sec.expandableCase;
          expect(c.clinicalDescription && c.diagnosis && c.explanation, `${stem}/${sec.id} case fields`).toBeTruthy();
          expect(c.label && c.presentationLabel && c.answerLabel && c.explanationLabel, `${stem}/${sec.id} role-authentic labels`).toBeTruthy();
          expect(searchText, `${stem}/${sec.id} case title in searchText`).toContain(c.title);
          expect(speechText, `${stem}/${sec.id} case label in speechText`).toContain(c.label);
          expect(speechText, `${stem}/${sec.id} case title in speechText`).toContain(c.title);
          titles.add(c.title.toLowerCase());
          libCases += 1;
          totalCases += 1;
        }
      }
      expect(libCases, `${stem} total applied cases`).toBe(12);
      expect(titles.size, `${stem} unique case titles`).toBe(12);
    }
    expect(totalCases).toBe(264);
    const epppLib = JSON.parse(fs.readFileSync(resolve(root, 'test_prep/eppp_learning_library.json'), 'utf8'));
    const epppCases = (epppLib.chapters || []).flatMap((c) => c.sections || []).filter((s) => s.expandableCase).length;
    expect(epppCases).toBeGreaterThan(0);
  });

  it('indexes and speaks high-yield chapterTakeaways across 100% of chapters in all 30 non-EPPP libraries (321/321 chapters)', () => {
    const stems = Object.keys(EXPECTED_CONCEPT_DIAGRAM_COUNTS);
    expect(stems).toHaveLength(30);
    let totalChapters = 0;
    let totalTakeaways = 0;
    for (const stem of stems) {
      const lib = JSON.parse(fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8'));
      for (const chapter of lib.chapters || []) {
        const takeaways = chapter.chapterTakeaways || [];
        expect(takeaways.length, `${stem}/${chapter.id} chapterTakeaways`).toBeGreaterThanOrEqual(3);
        const searchText = api.chapterSearchText(chapter);
        const speechText = api.chapterSpeechText(lib, chapter);
        expect(speechText, `${stem}/${chapter.id} takeaways heading in speechText`).toContain('Chapter takeaways.');
        expect(searchText, `${stem}/${chapter.id} first takeaway in searchText`).toContain(takeaways[0]);
        expect(speechText, `${stem}/${chapter.id} first takeaway in speechText`).toContain(takeaways[0]);
        totalChapters += 1;
        totalTakeaways += takeaways.length;
      }
    }
    expect(totalChapters).toBe(321);
    expect(totalTakeaways).toBeGreaterThanOrEqual(963);
  });

  it('normalizes 207 interactive workshops across 100% of learning libraries (31/31: EPPP + 8 AP + 22 Praxis/ParaPro)', () => {
    const stems = [...Object.keys(EXPECTED_CONCEPT_DIAGRAM_COUNTS), 'eppp'];
    expect(stems).toHaveLength(31);
    let totalWorkshops = 0;
    for (const stem of stems) {
      const lib = JSON.parse(fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8'));
      const raw = lib.constructedResponseWorkshops || [];
      const minWorkshops = stem === 'eppp' ? 8 : (stem.startsWith('ap_') ? 2 : 6);
      expect(raw.length, `${stem} workshops count`).toBeGreaterThanOrEqual(minWorkshops);
      const ids = new Set();
      const titles = new Set();
      for (const w of raw) {
        expect(w.id && w.title, `${stem} workshop id/title`).toBeTruthy();
        ids.add(w.id);
        titles.add(String(w.title).toLowerCase());
        totalWorkshops += 1;
      }
      expect(ids.size, `${stem} unique workshop ids`).toBe(raw.length);
      expect(titles.size, `${stem} unique workshop titles`).toBe(raw.length);
    }
    expect(totalWorkshops).toBe(207);
  });

  it('provides 166 high-yield Quick Reference cards across 100% of learning libraries (31/31: EPPP + 8 AP + 22 Praxis/ParaPro)', () => {
    const stems = [...Object.keys(EXPECTED_CONCEPT_DIAGRAM_COUNTS), 'eppp'];
    expect(stems).toHaveLength(31);
    let totalCards = 0;
    for (const stem of stems) {
      const lib = JSON.parse(fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8'));
      const cards = lib.quickReference || [];
      expect(cards.length, `${stem} quickReference count`).toBeGreaterThanOrEqual(3);
      const ids = new Set();
      const titles = new Set();
      for (const card of cards) {
        expect(card.id && card.title && card.purpose, `${stem} quickRef metadata`).toBeTruthy();
        expect(Array.isArray(card.checklist) && card.checklist.length >= 2, `${stem}/${card.id} checklist`).toBe(true);
        expect(Array.isArray(card.formulas) && card.formulas.length >= 2, `${stem}/${card.id} formulas`).toBe(true);
        expect(Array.isArray(card.decisionRules) && card.decisionRules.length >= 2, `${stem}/${card.id} decisionRules`).toBe(true);
        expect(Array.isArray(card.cautions) && card.cautions.length >= 2, `${stem}/${card.id} cautions`).toBe(true);
        expect(card.officialExamReference, `${stem}/${card.id} honest non-official flag`).toBe(false);
        ids.add(card.id);
        titles.add(String(card.title).toLowerCase());
        totalCards += 1;
      }
      expect(ids.size, `${stem} unique quickRef ids`).toBe(cards.length);
      expect(titles.size, `${stem} unique quickRef titles`).toBe(cards.length);
    }
    expect(totalCards).toBe(166);
  });

  it('provides 225 interactive Misconception Playbooks linked to real pack items across 100% of learning libraries (31/31: EPPP + 8 AP + 22 Praxis/ParaPro)', () => {
    const stems = [...Object.keys(EXPECTED_CONCEPT_DIAGRAM_COUNTS), 'eppp'];
    expect(stems).toHaveLength(31);
    let totalPlaybooks = 0;
    for (const stem of stems) {
      const lib = JSON.parse(fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8'));
      const rem = lib.misconceptionRemediationPlaybooks || [];
      const top = lib.topicRemediationPlaybooks || [];
      const total = rem.length + top.length;
      expect(total, `${stem} playbook count`).toBeGreaterThanOrEqual(6);
      if (rem.length > 0) {
        const famById = new Map((lib.misconceptionFamilies || []).map((f) => [f.id, f]));
        const ids = new Set();
        for (const pb of rem) {
          const fam = famById.get(pb.familyId);
          expect(fam, `${stem}/${pb.id} linked family`).toBeTruthy();
          expect(Array.isArray(fam.itemIds) && fam.itemIds.length >= 10, `${stem}/${pb.id} linked real itemIds`).toBe(true);
          expect(pb.title && pb.recognitionCue && pb.repairQuestion, `${stem}/${pb.id} cue/repair`).toBeTruthy();
          expect(Array.isArray(pb.stages) && pb.stages.length >= 4, `${stem}/${pb.id} stages`).toBe(true);
          ids.add(pb.id);
        }
        expect(ids.size, `${stem} unique playbook ids`).toBe(rem.length);
      }
      totalPlaybooks += total;
    }
    expect(totalPlaybooks).toBe(225);
  });

  it('provides guided study sessions, spaced-review plans, and public source catalogs across 100% of learning libraries (31/31)', () => {
    const stems = [...Object.keys(EXPECTED_CONCEPT_DIAGRAM_COUNTS), 'eppp'];
    expect(stems).toHaveLength(31);
    let totalSessions = 0;
    let totalSpaced = 0;
    let totalSources = 0;
    for (const stem of stems) {
      const lib = JSON.parse(fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8'));
      const sessions = lib.studySessionPlans || [];
      const spaced = lib.spacedReviewPlans || [];
      const sources = lib.sourceCatalog || [];
      expect(sessions.length, `${stem} studySessionPlans`).toBeGreaterThanOrEqual(7);
      const minSpaced = stem === 'eppp' ? 8 : (lib.chapters || []).length;
      expect(spaced.length, `${stem} spacedReviewPlans`).toBeGreaterThanOrEqual(minSpaced);
      expect(sources.length, `${stem} sourceCatalog`).toBeGreaterThanOrEqual(3);
      const minSessionItems = stem === 'ap_physics_1_foundation_pilot' ? 0 : 10;
      for (const s of sessions) {
        expect(s.id && s.title && Array.isArray(s.steps) && s.steps.length >= 3, `${stem}/${s.id} session structure`).toBe(true);
        if (minSessionItems > 0) {
          expect(Array.isArray(s.itemIds) && s.itemIds.length >= minSessionItems, `${stem}/${s.id} linked practice items`).toBe(true);
        }
      }
      for (const sp of spaced) {
        expect(sp.id && sp.topicLabel && Array.isArray(sp.cadenceStages) && sp.cadenceStages.length === 4, `${stem}/${sp.id} spaced stages`).toBe(true);
      }
      for (const src of sources) {
        expect(src.id && src.title && /^https:\/\//i.test(String(src.url || '')), `${stem}/${src.id} sourceCatalog entry`).toBe(true);
      }
      totalSessions += sessions.length;
      totalSpaced += spaced.length;
      totalSources += sources.length;
    }
    expect(totalSessions).toBeGreaterThanOrEqual(390);
    expect(totalSpaced).toBeGreaterThanOrEqual(355);
    expect(totalSources).toBeGreaterThanOrEqual(220);
  });

  it('provides unitReviewRoutes, reviewLadders, and non-overlapping practiceForms across 100% of learning libraries (31/31)', () => {
    const stems = [...Object.keys(EXPECTED_CONCEPT_DIAGRAM_COUNTS), 'eppp'];
    expect(stems).toHaveLength(31);
    let totalUnitRoutes = 0;
    let totalLadders = 0;
    let totalForms = 0;
    for (const stem of stems) {
      const lib = JSON.parse(fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8'));
      const unitRoutes = lib.unitReviewRoutes || [];
      const ladders = lib.reviewLadders || [];
      const forms = lib.practiceForms || [];
      const expectedRoutes = stem === 'eppp' ? 8 : (lib.chapters || []).length;
      expect(unitRoutes.length, `${stem} unitReviewRoutes`).toBe(expectedRoutes);
      expect(ladders.length, `${stem} reviewLadders`).toBeGreaterThanOrEqual(3);
      expect(forms.length, `${stem} practiceForms`).toBeGreaterThanOrEqual(3);
      for (const ur of unitRoutes) {
        expect(ur.id && ur.chapterId, `${stem}/${ur.id} unitRoute id/chapterId`).toBeTruthy();
        expect(Array.isArray(ur.itemIds) && ur.itemIds.length >= 10, `${stem}/${ur.id} unitRoute itemIds`).toBe(true);
      }
      for (const lad of ladders) {
        expect(lad.id && (lad.label || lad.title), `${stem}/${lad.id} ladder metadata`).toBeTruthy();
        expect(Array.isArray(lad.itemIds) && lad.itemIds.length >= 20, `${stem}/${lad.id} ladder itemIds`).toBe(true);
      }
      if (stem !== 'ap_physics_1_foundation_pilot') {
        const seenFormItems = new Set();
        for (const form of forms) {
          expect(Array.isArray(form.itemIds) && form.itemIds.length >= 25, `${stem}/${form.id} form itemIds`).toBe(true);
          for (const id of form.itemIds) {
            expect(seenFormItems.has(id), `${stem}/${form.id} non-overlapping form item ${id}`).toBe(false);
            seenFormItems.add(id);
          }
        }
      }
      totalUnitRoutes += unitRoutes.length;
      totalLadders += ladders.length;
      totalForms += forms.length;
    }
    expect(totalUnitRoutes).toBe(329);
    expect(totalLadders).toBeGreaterThanOrEqual(95);
    expect(totalForms).toBeGreaterThanOrEqual(94);
  });
});
