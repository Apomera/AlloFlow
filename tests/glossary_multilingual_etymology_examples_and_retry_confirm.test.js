import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';

const REPO = process.cwd().replace(/\\/g, '/');
const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require(REPO + '/tests/helpers/glossary_media_fixture.cjs');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function loadScript(relPath) {
  new Function(readFileSync(REPO + '/' + relPath, 'utf8'))();
}

beforeAll(() => {
  window.React = React;
  if (!window.lucide) {
    const icon = () => React.createElement('span', { 'aria-hidden': 'true' });
    window.lucide = new Proxy({}, { get: () => icon });
  }
  loadScript('text_pipeline_helpers_module.js');
  loadScript('syllable_table_en.js');
  loadScript('word_sounds_pronunciations.js');
  loadScript('games_module.js');
  loadScript('glossary_helpers_module.js');
  loadScript('generate_dispatcher_module.js');
  loadScript('host_handlers_module.js');
  loadScript('view_sidebar_panels_module.js');
  loadScript('view_sidebar_practice_module.js');
  loadScript('view_glossary_module.js');
}, 60000);

const cleanups = [];
afterEach(() => {
  cleanups.splice(0).reverse().forEach((fn) => fn());
  delete window.__alloStudentAiDisabled;
  delete window.__alloQrStudentMode;
  delete window.AlloModules.canRetrySource;
  vi.restoreAllMocks();
});

function mount(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = ReactDOMClient.createRoot(container);
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
  act(() => root.render(element));
  cleanups.push(() => { act(() => root.unmount()); container.remove(); quiet.mockRestore(); });
  return {
    container,
    rerender(next) { act(() => root.render(next)); },
  };
}

function setInputValue(el, value) {
  const proto = el.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, value);
  else el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('Option C glossary etymology, bilingual examples, retry confirmation, and [Glossary] error tags', () => {
  it('buildNativeGlossaryPrompt & buildWordListGlossaryPrompt request companion exampleByLang, etymologyByLang, localized roots, and non-cognate bridge', () => {
    const gd = window.AlloModules.GenDispatcher;
    const nativePrompt = gd.buildNativeGlossaryPrompt({
      languagePlan: { baseLanguage: 'French', translationLanguages: ['English'] },
      includeExampleSentence: true,
      includeEtymology: true,
      text: 'Le loup-garou est un lycanthrope.',
    });
    expect(nativePrompt).toContain('"exampleByLang"');
    expect(nativePrompt).toContain('"English":"One clear sentence in English');
    expect(nativePrompt).toContain('"etymologyByLang":{"French"');
    expect(nativePrompt).toContain('"English":"Prose in English"');
    expect(nativePrompt).toContain('"langByLocale":{"French"');
    expect(nativePrompt).toContain('"meaningByLang":{"French"');
    expect(nativePrompt).toContain('"relatedByLang"');
    expect(nativePrompt).toContain('not a cognate');

    const seed = { kind: 'word-list', terms: ['loup-garou'], termLanguage: 'French' };
    const wlPrompt = gd.buildWordListGlossaryPrompt(seed, {
      languagePlan: { baseLanguage: 'French', translationLanguages: ['English'] },
      includeExampleSentence: true,
      includeEtymology: true,
    });
    expect(wlPrompt).toContain('"exampleByLang"');
    expect(wlPrompt).toContain('"relatedByLang"');
    expect(wlPrompt).toContain('not a cognate');

    const parsed = gd.parseWordListGlossary([
      {
        id: 0,
        term: 'loup-garou',
        def: 'Un humain qui se transforme en loup.',
        tier: 'Domain-Specific',
        translations: { English: 'werewolf: A human who turns into a wolf.' },
        example: 'Le loup-garou hurle sous la pleine lune.',
        exampleByLang: { English: 'The werewolf howls under the full moon.' },
        etymology: 'Du latin lupus et du francique werwolf.',
        etymologyByLang: {
          French: 'Du latin lupus et du francique werwolf.',
          English: 'French loup-garou combines Latin lupus (wolf) with Frankish werwolf — the same Germanic root as English werewolf.',
        },
        roots: [
          {
            root: 'lupus',
            lang: 'Latin',
            meaning: 'loup',
            related: ['louve'],
            langByLocale: { French: 'latin', English: 'Latin' },
            meaningByLang: { French: 'loup', English: 'wolf' },
            relatedByLang: { French: ['louve'], English: ['lupine'] },
          },
        ],
      },
    ], seed, {
      languagePlan: { baseLanguage: 'French', translationLanguages: ['English'] },
      includeExampleSentence: true,
      includeEtymology: true,
    });

    expect(parsed[0].exampleByLang).toEqual({ English: 'The werewolf howls under the full moon.' });
    expect(parsed[0].roots[0].relatedByLang).toEqual({ French: ['louve'], English: ['lupine'] });
  });

  it('GlossaryView labels non-cognate companion roots with primary term, never leaks untranslated primary glosses, and renders bilingual exampleByLang', () => {
    const GlossaryView = window.AlloModules.GlossaryView;
    const handleSpeak = vi.fn();
    let resource = {
      id: 'gl-bilingual',
      type: 'glossary',
      baseLanguage: 'French',
      data: [
        {
          entryId: 'e-lycan',
          term: 'lycanthrope',
          termLanguage: 'French',
          definitionLanguage: 'French',
          def: 'Un humain qui peut se transformer en animal.',
          example: 'Le lycanthrope est connu dans les contes.',
          exampleByLang: { English: 'The lycanthrope is well known in fantasy tales.' },
          etymology: 'Composé du grec lykos et anthropos.',
          etymologyByLang: {
            French: 'Composé du grec lykos et anthropos.',
          },
          // Deliberately omit meaningByLang.English and relatedByLang.English to verify zero French leak!
          roots: [
            { root: 'lykos', lang: 'Greek', meaning: 'loup', related: ['lycanthropie'] },
            { root: 'anthropos', lang: 'Greek', meaning: 'homme', related: ['anthropologie'] },
          ],
          translations: { English: 'lycanthrope: A human who can transform into an animal.' },
        },
        {
          entryId: 'e-lg',
          term: 'loup-garou',
          termLanguage: 'French',
          definitionLanguage: 'French',
          def: 'Un membre célèbre des lycanthropes.',
          example: 'Le loup-garou apparaît la nuit.',
          exampleByLang: { English: 'The werewolf appears at night.' },
          etymology: 'Du latin lupus et du francique werwolf.',
          etymologyByLang: {
            French: 'Du latin lupus et du francique werwolf.',
            English: 'French loup-garou blends Latin lupus (wolf) with Frankish werwolf, related to English werewolf.',
          },
          roots: [
            {
              root: 'lupus',
              lang: 'Latin',
              meaning: 'loup',
              related: ['louve'],
              langByLocale: { French: 'latin', English: 'Latin' },
              meaningByLang: { French: 'loup', English: 'wolf' },
              relatedByLang: { French: ['louve'], English: ['lupine'] },
            },
          ],
          translations: { English: 'werewolf: A famous member of the lycanthrope group.' },
        },
      ],
    };

    const hostHandlers = window.AlloModules.createHostHandlers({
      get generatedContent() { return resource; },
      setGeneratedContent: (next) => { resource = next; },
      setHistory: () => {},
    });

    const base = glossaryMediaProps({
      isTeacherMode: true,
      isEditingGlossary: false,
      includeEtymology: true,
      includeExampleSentence: true,
      displayLanguages: ['English'],
      selectedLanguages: ['English'],
      handleSpeak,
    });

    const buildProps = (overrides = {}) => ({
      ...base,
      activeView: 'glossary',
      generatedContent: resource,
      filteredGlossaryData: resource.data.map((item, idx) => ({ ...item, _originalIdx: idx })),
      handleGlossaryChange: (...args) => hostHandlers.handleGlossaryChange(...args),
      ...overrides,
    });

    const { container, rerender } = mount(React.createElement(GlossaryView, buildProps()));

    const rows = container.querySelectorAll('tbody tr[data-glossary-entry-key]');
    expect(rows).toHaveLength(2);

    // Row 0 (cognate lycanthrope / lycanthrope):
    // 1. Primary French column localizes 'Greek' -> 'grec'
    const row0PrimaryChips = rows[0].querySelectorAll('[data-glossary-definition] [data-glossary-root-chip="true"]');
    expect(row0PrimaryChips[0].textContent.toLowerCase()).toContain('grec');
    // 2. Companion English column renders English example sentence
    const row0EnExample = rows[0].querySelector('[data-glossary-translation] [data-glossary-example-sentence="English"]');
    expect(row0EnExample).not.toBeNull();
    expect(row0EnExample.textContent).toContain('The lycanthrope is well known in fantasy tales.');
    // 3. Companion English column does NOT leak French glosses '= loup' / '= homme' or 'anthropologie'
    const row0TransCell = rows[0].querySelector('[data-glossary-translation]');
    expect(row0TransCell.textContent).not.toContain('= loup');
    expect(row0TransCell.textContent).not.toContain('= homme');
    expect(row0TransCell.textContent).not.toContain('anthropologie');
    // 4. Cognate heading does NOT add redundant '(lycanthrope)'
    const row0EnSummary = row0TransCell.querySelector('details[data-glossary-etymology-read="true"] summary');
    expect(row0EnSummary.textContent).not.toContain('(lycanthrope)');

    // Row 1 (non-cognate loup-garou / werewolf):
    const row1TransCell = rows[1].querySelector('[data-glossary-translation]');
    const row1EnExample = row1TransCell.querySelector('[data-glossary-example-sentence="English"]');
    expect(row1EnExample.textContent).toContain('The werewolf appears at night.');
    const row1EnSummary = row1TransCell.querySelector('details[data-glossary-etymology-read="true"] summary');
    expect(row1EnSummary.textContent).toContain('(loup-garou)');
    expect(row1TransCell.textContent).toContain('= wolf');
    expect(row1TransCell.textContent).toContain('lupine');
    expect(row1TransCell.textContent).not.toContain('louve');

    // Companion example audio button speaks in English
    const enAudioBtn = row1EnExample.querySelector('button');
    act(() => enAudioBtn.click());
    expect(handleSpeak).toHaveBeenCalledWith('The werewolf appears at night.', 'example-1-English', 0, false, 'English');

    // Edit mode supports editing companion exampleByLang
    rerender(React.createElement(GlossaryView, buildProps({ isEditingGlossary: true })));
    const enExampleInput = container.querySelector('[data-glossary-edit-example-lang="English"]');
    expect(enExampleInput).not.toBeNull();
    act(() => setInputValue(enExampleInput, 'A legend says the lycanthrope changes at midnight.'));
    expect(resource.data[0].exampleByLang.English).toBe('A legend says the lycanthrope changes at midnight.');
  });

  it('handleGenerateTermExampleSentence populates exampleByLang for translations and logs [Glossary] on error', async () => {
    const gh = window.AlloModules.GlossaryHelpers;
    let state = {
      id: 'g-ex',
      type: 'glossary',
      baseLanguage: 'French',
      data: [{
        entryId: 'e1',
        term: 'loup-garou',
        def: 'Un humain qui se transforme en loup.',
        translations: { English: 'werewolf: A human who turns into a wolf.' },
      }],
    };
    const callGemini = vi.fn().mockResolvedValue(JSON.stringify({
      example: 'Le loup-garou court dans la forêt.',
      exampleByLang: { English: 'The werewolf runs through the forest.' },
    }));
    const setGeneratedContent = vi.fn((updater) => { state = typeof updater === 'function' ? updater(state) : updater; });
    const deps = {
      get generatedContent() { return state; },
      gradeLevel: '5th Grade',
      setIsGeneratingExampleSentence: vi.fn(),
      setGeneratedContent,
      setHistory: vi.fn(),
      callGemini,
      warnLog: vi.fn(),
      addToast: vi.fn(),
      t: () => '',
    };
    await gh.handleGenerateTermExampleSentence(0, 'loup-garou', deps);
    expect(callGemini.mock.calls[0][0]).toContain('exampleByLang');
    expect(state.data[0].example).toBe('Le loup-garou court dans la forêt.');
    expect(state.data[0].exampleByLang).toEqual({ English: 'The werewolf runs through the forest.' });

    // Error path emits [Glossary]-tagged console.error
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    callGemini.mockRejectedValueOnce(new Error('network timeout'));
    await gh.handleGenerateTermExampleSentence(0, 'loup-garou', deps);
    expect(errSpy).toHaveBeenCalledWith('[Glossary] Example sentence generation failed:', 'Error', 'network timeout');
  });

  it('SourceInputShellView asks for confirmation before Retry generation when source is inUse, while staying one-click on drafts', () => {
    const SourceInputShellView = window.AlloModules.SidebarPanels.SourceInputShellView;
    const PASSAGE = 'Plants use sunlight and water to make sugar through photosynthesis.';
    window.AlloModules.canRetrySource = (_setter, text) => text === PASSAGE;

    const makeProps = (overrides = {}) => {
      const icon = () => React.createElement('span', { 'aria-hidden': 'true' });
      return {
        BookOpen: icon, CheckSquare: icon, ChevronDown: icon, ChevronUp: icon, ClipboardList: icon,
        FileDown: icon, FileText: icon, Globe: icon, Layout: icon, Link: icon, RefreshCw: icon,
        Sparkles: icon, Upload: icon, X: icon,
        activeView: 'input', addToast: vi.fn(), aiStandardQuery: '', aiStandardRegion: 'US',
        apiKey: 'k', canStartBlank: () => false, closeSourceResearchReview: vi.fn(),
        currentUiLanguage: 'English', deleteOwnSource: vi.fn(), dokLevel: '', documentsOnly: false,
        expandedTools: ['input'], toggleTool: vi.fn(), isGuidedToolVisible: () => true,
        extractFromFile: vi.fn(), fileInputRef: { current: null }, findRelatedHistoryItem: vi.fn(),
        generatedContent: null, generationStep: '', gradeLevel: '5th Grade',
        handleAnalyzeSource: vi.fn(), handleGenerateSource: vi.fn(), handleOpenLibrary: vi.fn(),
        handlePdfUpload: vi.fn(), handleShowBooks: vi.fn(), handleUrlImport: vi.fn(),
        hasSourceOrAnalysis: true, history: [], includeSourceCitations: false,
        inputText: PASSAGE, isExtracting: false, isGeneratingSource: false, isIndependentMode: false,
        isParentMode: false, isProcessing: false, isTeacherMode: true,
        openSourceResearchReview: vi.fn(), ownSources: [], researchReview: null,
        selectedOwnSourceIds: [], setActiveView: vi.fn(), setAiStandardQuery: vi.fn(),
        setAiStandardRegion: vi.fn(), setDocumentsOnly: vi.fn(), setDokLevel: vi.fn(),
        setIncludeSourceCitations: vi.fn(), setInputText: vi.fn(), setSelectedOwnSourceIds: vi.fn(),
        setShowSourceGen: vi.fn(), setShowUrlInput: vi.fn(), setSourceCustomInstructions: vi.fn(),
        setSourceLength: vi.fn(), setSourceLevel: vi.fn(), setSourceReplacement: vi.fn(),
        setSourceTone: vi.fn(), setSourceTopic: vi.fn(), setSourceVocabulary: vi.fn(),
        setStandardsInput: vi.fn(), setUrlInput: vi.fn(), setUseOwnSources: vi.fn(),
        showSourceGen: false, showUrlInput: false, sourceCustomInstructions: '', sourceLength: '250',
        sourceLevel: '5th Grade', sourceRecord: { inUse: null }, sourceReplacement: null,
        sourceTone: 'Informative', sourceTopic: 'Photosynthesis', sourceVocabulary: '',
        standardsInput: '', t: (k) => k, targetStandards: [], urlInput: '', useOwnSources: false,
        ...overrides,
      };
    };

    // 1. Draft (not inUse): one-click Retry generation
    const draftRetry = vi.fn();
    const { container, rerender } = mount(React.createElement(SourceInputShellView, makeProps({
      sourceRecord: { inUse: null },
      handleGenerateSource: draftRetry,
    })));
    const draftBtn = container.querySelector('[data-source-retry]');
    expect(draftBtn).not.toBeNull();
    act(() => draftBtn.click());
    expect(draftRetry).toHaveBeenCalledWith({ retryGeneration: true });
    expect(container.querySelector('[data-source-retry-confirm]')).toBeNull();

    // 2. In-use (resources exist in pack): clicking Retry generation opens inline confirmation first
    const inUseRetry = vi.fn();
    rerender(React.createElement(SourceInputShellView, makeProps({
      sourceRecord: { inUse: { text: PASSAGE, version: 2 } },
      handleGenerateSource: inUseRetry,
    })));
    const retryBtn = container.querySelector('[data-source-retry]');
    expect(retryBtn).not.toBeNull();
    act(() => retryBtn.click());
    expect(inUseRetry).not.toHaveBeenCalled();
    const dialog = container.querySelector('[data-source-retry-confirm]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('role')).toBe('alertdialog');
    expect(dialog.textContent).toContain('version 2');

    // Cancel keeps source without retrying
    act(() => container.querySelector('[data-source-retry-keep]').click());
    expect(inUseRetry).not.toHaveBeenCalled();
    expect(container.querySelector('[data-source-retry-confirm]')).toBeNull();

    // Confirm invokes retry
    act(() => container.querySelector('[data-source-retry]').click());
    act(() => container.querySelector('[data-source-retry-go]').click());
    expect(inUseRetry).toHaveBeenCalledWith({ retryGeneration: true });
    expect(container.querySelector('[data-source-retry-confirm]')).toBeNull();
  });
});
