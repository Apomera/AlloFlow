// Hide/show translations across Writing Scaffolds (toggle + teacher lock + export parity),
// Adapted Text, Visual Organizer (Flow Chart + Structured Outline), Timeline (+ Sequencer game), and FAQ.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const t = (key, opts) => (opts && opts.defaultValue) || key;

let root, host, pipeline, getSideBySideContent, pure, phase, api;

async function renderEl(element) {
  if (!root) {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  }
  await act(async () => root.render(element));
}
const click = async (el) => {
  expect(el).toBeTruthy();
  await act(async () => el.click());
};

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloT = t;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  for (const mod of [
    'instructional_context_module.js',
    'text_pipeline_helpers_module.js',
    'pure_helpers_module.js',
    'phase_n_misc_helpers_module.js',
    'view_sentence_frames_module.js',
    'view_simplified_module.js',
    'view_renderers_module.js',
    'view_timeline_module.js',
    'view_faq_module.js',
    'games_module.js',
    'doc_pipeline_module.js',
    'firestore_sync_module.js',
    'live_aac_module.js',
  ]) {
    loadAlloModule(mod);
  }
  api = window.AlloModules.InstructionalContext;
  pure = window.AlloModules.PureHelpers;
  phase = window.AlloModules.PhaseNHelpers;
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: async () => { throw Error('Local export only'); },
    callGeminiVision: async () => { throw Error('Local export only'); },
    callImagen: async () => null,
    addToast() {},
    t: (key) => key,
    isRtlLang: () => false,
    updateExportPreview() {},
    getDefaultTitle: () => 'Writing Scaffolds',
    state: { leveledTextLanguage: 'French', currentUiLanguage: 'English', exportConfig: {} },
  });
  const hostSource = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
  const start = hostSource.indexOf('const getSideBySideContent = (text) => {');
  expect(start).toBeGreaterThan(-1);
  getSideBySideContent = new Function(hostSource.slice(start, indexOfOrThrow(hostSource, 'const pcmToWav = ', { from: start })) + '\nreturn getSideBySideContent;')();
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = host = null;
  document.body.innerHTML = '';
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

describe('Phase 1: Writing Scaffolds hide translations & teacher lock', () => {
  const listContent = (extraData = {}) => ({
    id: 'sf-list-1',
    type: 'sentence-frames',
    title: 'Solar Scaffolds',
    data: {
      mode: 'list',
      items: [
        { text: 'Un panneau solaire est comme un filet...', text_en: 'COMPANION starter one' },
        { text: 'Le silicium est important car...', text_en: 'COMPANION starter two' },
      ],
      ...extraData,
    },
  });
  const paraContent = (extraData = {}) => ({
    id: 'sf-para-1',
    type: 'sentence-frames',
    title: 'Solar Paragraph',
    data: {
      mode: 'paragraph',
      text: 'Le silicium est [un semiconducteur] qui capte la lumière.',
      text_en: 'COMPANION paragraph translation',
      ...extraData,
    },
  });
  const sfProps = (extra = {}) => ({
    t,
    isTeacherMode: true,
    isParentMode: false,
    isIndependentMode: false,
    isEditingScaffolds: false,
    leveledTextLanguage: 'French',
    generatedContent: listContent(),
    studentResponses: {},
    handleStudentInput: vi.fn(),
    handleScaffoldChange: vi.fn(),
    handleScaffoldTextChange: vi.fn(),
    handleToggleIsEditingScaffolds: vi.fn(),
    getRows: () => 2,
    renderFormattedText: (v) => v,
    ...extra,
  });

  it('toggles translations in list and paragraph modes without mutating content or storage', async () => {
    for (const content of [listContent(), paraContent()]) {
      const props = sfProps({ generatedContent: content });
      const before = JSON.stringify(props.generatedContent);
      await renderEl(React.createElement(window.AlloModules.SentenceFramesView, props));
      const toggle = () => host.querySelector('[data-scaffolds-translation-toggle]');
      expect(toggle().textContent).toContain('Hide translations');
      expect(host.textContent).toContain('COMPANION');
      await click(toggle());
      expect(host.textContent).not.toContain('COMPANION');
      expect(toggle().textContent).toContain('Show translations');
      await click(toggle());
      expect(host.textContent).toContain('COMPANION');
      expect(JSON.stringify(props.generatedContent)).toBe(before);
      expect(JSON.stringify(Object.entries(localStorage))).not.toMatch(/translation/i);
    }
  });

  it('keeps translation edit boxes and hides the view toggle in Edit Scaffolds', async () => {
    const props = sfProps();
    await renderEl(React.createElement(window.AlloModules.SentenceFramesView, props));
    await click(host.querySelector('[data-scaffolds-translation-toggle]'));
    expect(host.textContent).not.toContain('COMPANION');
    await renderEl(React.createElement(window.AlloModules.SentenceFramesView, { ...props, isEditingScaffolds: true }));
    expect(host.querySelector('[data-scaffolds-translation-toggle]')).toBeNull();
    expect([...host.querySelectorAll('textarea')].map((el) => el.value)).toContain('COMPANION starter one');
  });

  it('omits the toggle and lock checkbox when there are no translations', async () => {
    const plain = listContent({ items: [{ text: 'Plain starter...', text_en: '' }] });
    await renderEl(React.createElement(window.AlloModules.SentenceFramesView, sfProps({ generatedContent: plain })));
    expect(host.querySelector('[data-scaffolds-translation-toggle]')).toBeNull();
    await renderEl(React.createElement(window.AlloModules.SentenceFramesView, sfProps({ generatedContent: plain, isEditingScaffolds: true })));
    expect(host.querySelector('[data-scaffolds-hide-translations-toggle]')).toBeNull();
  });

  it('exposes the teacher lock checkbox inside Edit Scaffolds and preserves other deliverySettings', async () => {
    const handleScaffoldTextChange = vi.fn();
    const content = listContent({ deliverySettings: { customFlag: 'keep' } });
    await renderEl(React.createElement(window.AlloModules.SentenceFramesView, sfProps({
      generatedContent: content,
      isEditingScaffolds: true,
      handleScaffoldTextChange,
    })));
    const box = host.querySelector('[data-scaffolds-hide-translations-toggle]');
    expect(box).toBeTruthy();
    expect(box.checked).toBe(false);
    expect(document.getElementById(box.getAttribute('aria-describedby')).textContent).toContain('relies on translations');
    await click(box);
    expect(handleScaffoldTextChange).toHaveBeenCalledWith('deliverySettings', { customFlag: 'keep', hideTranslations: true });
  });

  it('locks translations off for students while letting teachers peek and showing a status badge', async () => {
    const locked = listContent({ deliverySettings: { hideTranslations: true } });
    // Student and independent views: hidden and no toggle button.
    for (const role of [{ isTeacherMode: false }, { isTeacherMode: false, isIndependentMode: true }]) {
      await renderEl(React.createElement(window.AlloModules.SentenceFramesView, sfProps({ generatedContent: locked, ...role })));
      expect(host.textContent).toContain('Un panneau solaire');
      expect(host.textContent).not.toContain('COMPANION');
      expect(host.querySelector('[data-scaffolds-translation-toggle]')).toBeNull();
    }
    // Teacher view starts hidden with a locked badge, and can still click Show translations.
    await renderEl(React.createElement(window.AlloModules.SentenceFramesView, sfProps({ generatedContent: locked, isTeacherMode: true })));
    expect(host.textContent).not.toContain('COMPANION');
    expect(host.querySelector('[data-scaffolds-translations-locked]')).toBeTruthy();
    await click(host.querySelector('[data-scaffolds-translation-toggle]'));
    expect(host.textContent).toContain('COMPANION starter one');
  });

  it('omits companion translations in student HTML exports when locked, and includes them when unlocked', () => {
    const config = { includeTeacherKey: false, includeOriginalReading: false };
    for (const make of [listContent, paraContent]) {
      const lockedHtml = pipeline.generateResourceHTML(make({ deliverySettings: { hideTranslations: true } }), false, {}, config);
      const unlockedHtml = pipeline.generateResourceHTML(make({ deliverySettings: { hideTranslations: false } }), false, {}, config);
      expect(lockedHtml).not.toContain('COMPANION');
      expect(lockedHtml).toContain('silicium');
      expect(unlockedHtml).toContain('COMPANION');
    }
  });
});

describe('Phase 2: Adapted Text hide translations toggle', () => {
  const SPANISH = 'Las plantas necesitan luz para crecer.';
  const ENGLISH = 'COMPANION Plants need light to grow.';
  const mountReader = async (bilingual = true, extra = {}) => {
    const adapted = {
      id: bilingual ? 'rd-bi' : 'rd-mono',
      type: 'simplified',
      data: bilingual ? SPANISH + '\n\n--- ENGLISH TRANSLATION ---\n\n' + ENGLISH : SPANISH,
      instructionalText: { form: 'adapted', role: 'supplemental' },
      config: { language: 'Spanish' },
    };
    const handleSpeak = vi.fn();
    const props = {
      ComplexityGauge: () => null,
      t: (k) => k,
      generatedContent: adapted,
      history: [adapted],
      isTeacherMode: false,
      isZenMode: false,
      isCompareMode: false,
      isEditingLeveledText: false,
      interactionMode: 'read',
      readingLearnerKey: 'student',
      leveledTextLanguage: 'Spanish',
      selectedVoice: 'Kore',
      voiceSpeed: 1,
      textEditorRef: React.createRef(),
      splitTextToSentences: (text) => pure.splitTextToSentences(text, {}),
      getSideBySideContent,
      cursorStyles: {},
      getContentDirection: () => 'ltr',
      isRtlLang: () => false,
      renderFormattedText: (text) => text,
      formatInteractiveText: (text, cloze) => phase.formatInteractiveText(text, cloze, false, { highlightGlossaryTerms: (v) => v, latestGlossary: [], MathSymbol: () => null }),
      SourceReferencesPanel: () => null,
      playbackState: { currentIdx: -1 },
      highlightGlossaryTerms: (text) => text,
      latestGlossary: [],
      setFocusedParagraphIndex: () => {},
      onReadOriginal: vi.fn(),
      onOpenReadingArtifact: vi.fn(),
      setIsCompareMode: vi.fn(),
      setInteractionMode: vi.fn(),
      setReadingTheme: vi.fn(),
      handleSpeak,
      stopPlayback: vi.fn(),
      closeDefinition: () => {},
      closePhonics: () => {},
      closeRevision: () => {},
      setGeneratedContent: () => {},
      setHistory: () => {},
      ...extra,
    };
    await renderEl(React.createElement(window.AlloModules.SimplifiedView, props));
    return { handleSpeak };
  };

  it('hides and restores the companion translation block and reads only visible primary text aloud', async () => {
    const { handleSpeak } = await mountReader(true);
    const toggle = () => host.querySelector('[data-reading-translation-toggle]');
    expect(toggle().textContent).toContain('Hide translations');
    expect(host.querySelector('[data-reading-translation-columns]')).toBeTruthy();
    expect(host.textContent).toContain('COMPANION');
    await click(toggle());
    expect(host.textContent).not.toContain('COMPANION');
    expect(host.textContent).toContain('Las plantas necesitan luz');
    expect(host.querySelector('[data-reading-translation-columns]')).toBeNull();
    expect(toggle().textContent).toContain('Show translations');
    await click(host.querySelector('[data-reader-listen]'));
    expect(handleSpeak).toHaveBeenCalledWith(SPANISH, 'simplified-main', 0, false, 'Spanish');
    await click(toggle());
    expect(host.textContent).toContain('COMPANION');
    expect(host.querySelector('[data-reading-translation-columns]')).toBeTruthy();
  });

  it('does not show the toggle for a monolingual reading', async () => {
    await mountReader(false);
    expect(host.querySelector('[data-reading-translation-toggle]')).toBeNull();
  });
});

describe('Phase 2: Visual Organizer (Flow Chart & Structured Outline) translation mode parity & teacher lock', () => {
  const makeOrg = (type, extraData = {}) => ({
    id: 'org-' + type,
    type: 'outline',
    title: 'Solar Organizer',
    data: {
      type,
      structureType: type,
      main: 'Énergie solaire',
      main_en: 'COMPANION main title',
      branches: [
        { title: 'Étape 1', title_en: 'COMPANION step one', items: ['Capte la lumière'], items_en: ['COMPANION captures light'] },
        { title: 'Étape 2', title_en: 'COMPANION step two', items: ['Crée du courant'], items_en: ['COMPANION creates current'] },
        { title: 'Commun', title_en: 'COMPANION shared', items: ['Énergie propre'], items_en: ['COMPANION clean energy'] },
      ],
      ...extraData,
    },
  });
  const renderOrg = async (type, outlineTranslationMode, extra = {}, extraData = {}) => {
    const generatedContent = makeOrg(type, extraData);
    const node = window.AlloModules.ViewRenderers.renderOutlineContent({
      t,
      generatedContent,
      leveledTextLanguage: 'French',
      outlineTranslationMode,
      setOutlineTranslationMode: vi.fn(),
      isTeacherMode: true,
      isEditingOutline: false,
      isInteractiveVenn: false,
      isVennPlaying: false,
      isProcessing: false,
      handleOutlineChange: vi.fn(),
      ErrorBoundary: (p) => p.children,
      ...extra,
    });
    await renderEl(node);
  };

  it.each(['Flow Chart', 'Structured Outline'])('%s hides companion translations in target-only mode and shows them in bilingual mode', async (type) => {
    await renderOrg(type, 'bilingual');
    expect(host.textContent).toContain('COMPANION step one');
    expect(host.textContent).toContain('COMPANION captures light');
    await renderOrg(type, 'target');
    expect(host.textContent).toContain('Étape 1');
    expect(host.textContent).not.toContain('COMPANION');
  });

  it('exposes the teacher lock checkbox in Edit Text, locks student view and VennGame, and omits translations from student exports', async () => {
    const handleOutlineChange = vi.fn();
    await renderOrg('Structured Outline', 'bilingual', { isEditingOutline: true, handleOutlineChange });
    const box = host.querySelector('[data-outline-hide-translations-toggle]');
    expect(box).toBeTruthy();
    expect(box.checked).toBe(false);
    await click(box);
    expect(handleOutlineChange).toHaveBeenCalledWith(null, 'deliverySettings', { hideTranslations: true });

    // Student view with lock on: no translations and no language selector.
    await renderOrg('Structured Outline', 'bilingual', { isTeacherMode: false }, { deliverySettings: { hideTranslations: true } });
    expect(host.textContent).toContain('Étape 1');
    expect(host.textContent).not.toContain('COMPANION');
    expect(host.querySelector('[data-outline-translation-mode]')).toBeNull();

    // Teacher view with lock on shows locked badge.
    await renderOrg('Structured Outline', 'bilingual', { isTeacherMode: true }, { deliverySettings: { hideTranslations: true } });
    expect(host.querySelector('[data-outline-translations-locked]')).toBeTruthy();

    // Student VennGame receives stripped data and titles when locked.
    const VennGame = vi.fn(() => null);
    await renderOrg(
      'Venn Diagram',
      'bilingual',
      {
        isTeacherMode: false,
        isVennPlaying: true,
        VennGame,
        vennGameData: {
          setA: [{ text: 'Silicium', trans: 'COMPANION silicon' }],
          setB: [{ text: 'Onduleur', trans: 'COMPANION inverter' }],
          shared: [{ text: 'Énergie', trans: 'COMPANION energy' }, { text: 'Soleil', trans: 'COMPANION sun' }],
        },
      },
      { deliverySettings: { hideTranslations: true } }
    );
    const vennProps = VennGame.mock.calls.at(-1)[0];
    expect(JSON.stringify(vennProps.data)).not.toContain('COMPANION');
    expect(JSON.stringify(vennProps.titles)).not.toContain('COMPANION');

    // Student HTML export omits translations when locked, includes them when unlocked.
    const config = { includeTeacherKey: false, includeOriginalReading: false };
    for (const orgType of ['Structured Outline', 'Venn Diagram']) {
      const lockedHtml = pipeline.generateResourceHTML(makeOrg(orgType, { deliverySettings: { hideTranslations: true } }), false, {}, config);
      const unlockedHtml = pipeline.generateResourceHTML(makeOrg(orgType, { deliverySettings: { hideTranslations: false } }), false, {}, config);
      expect(lockedHtml).not.toContain('COMPANION');
      expect(lockedHtml).toContain('Étape 1');
      expect(unlockedHtml).toContain('COMPANION');
    }
  });
});

describe('Phase 2: Timeline & Sequencer Game hide translations toggle & teacher lock', () => {
  const makeTimeline = (extraData = {}) => ({
    id: 'tl-1',
    type: 'timeline',
    title: 'Solar Steps',
    data: {
      progressionLabel: 'Ordre chronologique',
      progressionLabel_en: 'COMPANION progression',
      items: [
        { date: 'Étape 1', date_en: 'COMPANION date one', event: 'La lumière frappe le panneau.', event_en: 'COMPANION event one' },
        { date: 'Étape 2', date_en: 'COMPANION date two', event: 'Les électrons circulent.', event_en: 'COMPANION event two' },
      ],
      ...extraData,
    },
  });
  const tlProps = (extra = {}) => ({
    t,
    isTeacherMode: true,
    isIndependentMode: false,
    isEditingTimeline: false,
    isTimelineGame: false,
    leveledTextLanguage: 'French',
    generatedContent: makeTimeline(),
    handleSetIsTimelineGameToTrue: vi.fn(),
    handleToggleIsEditingTimeline: vi.fn(),
    handleTimelineChange: vi.fn(),
    closeTimeline: vi.fn(),
    playSound: vi.fn(),
    ErrorBoundary: (p) => p.children,
    TimelineGame: window.AlloModules.TimelineGame,
    ...extra,
  });

  it('hides and shows date/event translations in the timeline and passes hideTranslations to TimelineGame', async () => {
    const props = tlProps();
    await renderEl(React.createElement(window.AlloModules.TimelineView, props));
    const toggle = () => host.querySelector('[data-timeline-translation-toggle]');
    expect(toggle().textContent).toContain('Hide translations');
    expect(host.textContent).toContain('COMPANION date one');
    expect(host.textContent).toContain('COMPANION event one');
    await click(toggle());
    expect(host.textContent).not.toContain('COMPANION');
    expect(toggle().textContent).toContain('Show translations');
    // Launching TimelineGame while hidden suppresses translations inside the game too.
    await renderEl(React.createElement(window.AlloModules.TimelineView, { ...props, isTimelineGame: true }));
    expect(host.textContent).not.toContain('COMPANION');
    expect(host.textContent).toContain('La lumière frappe le panneau.');
    // Edit mode removes the toggle and keeps translation inputs visible.
    await renderEl(React.createElement(window.AlloModules.TimelineView, { ...props, isEditingTimeline: true }));
    expect(host.querySelector('[data-timeline-translation-toggle]')).toBeNull();
    expect([...host.querySelectorAll('input')].map((el) => el.value)).toContain('COMPANION event one');
  });

  it('locks translations behind Edit Sequence for students, Sequencer Game, and student exports while letting teachers peek', async () => {
    const handleTimelineChange = vi.fn();
    await renderEl(React.createElement(window.AlloModules.TimelineView, tlProps({ isEditingTimeline: true, handleTimelineChange })));
    const box = host.querySelector('[data-timeline-hide-translations-toggle]');
    expect(box).toBeTruthy();
    expect(box.checked).toBe(false);
    await click(box);
    expect(handleTimelineChange).toHaveBeenCalledWith(null, 'deliverySettings', { hideTranslations: true });

    const locked = makeTimeline({ deliverySettings: { hideTranslations: true } });
    // Independent student view: hidden, no toggle, game locked.
    await renderEl(React.createElement(window.AlloModules.TimelineView, tlProps({ generatedContent: locked, isTeacherMode: false, isIndependentMode: true })));
    expect(host.textContent).toContain('La lumière frappe le panneau.');
    expect(host.textContent).not.toContain('COMPANION');
    expect(host.querySelector('[data-timeline-translation-toggle]')).toBeNull();
    await renderEl(React.createElement(window.AlloModules.TimelineView, tlProps({ generatedContent: locked, isTeacherMode: false, isIndependentMode: true, isTimelineGame: true })));
    expect(host.textContent).not.toContain('COMPANION');

    // Teacher view starts hidden with locked badge, and can peek.
    await renderEl(React.createElement(window.AlloModules.TimelineView, tlProps({ generatedContent: locked, isTeacherMode: true })));
    expect(host.textContent).not.toContain('COMPANION');
    expect(host.querySelector('[data-timeline-translations-locked]')).toBeTruthy();
    await click(host.querySelector('[data-timeline-translation-toggle]'));
    expect(host.textContent).toContain('COMPANION event one');

    // Student HTML export strips event_en on student strips when locked.
    const config = { includeTeacherKey: false, includeOriginalReading: false };
    const lockedHtml = pipeline.generateResourceHTML(locked, false, {}, config);
    const unlockedHtml = pipeline.generateResourceHTML(makeTimeline({ deliverySettings: { hideTranslations: false } }), false, {}, config);
    const stripOnly = (html) => html.split('alloflow-tl-answer-key')[0];
    expect(stripOnly(lockedHtml)).not.toContain('COMPANION');
    expect(stripOnly(lockedHtml)).toContain('La lumière frappe le panneau.');
    expect(stripOnly(unlockedHtml)).toContain('COMPANION event one');
  });
});

describe('Phase 2: FAQ hide translations toggle & teacher lock', () => {
  const makeFaq = (extra = {}) => ({
    id: 'faq-1',
    type: 'faq',
    title: 'Solar FAQ',
    data: [
      { question: 'Comment fonctionne un panneau solaire ?', question_en: 'COMPANION faq question', answer: 'Il transforme la lumière en électricité.', answer_en: 'COMPANION faq answer' },
    ],
    ...extra,
  });
  const faqProps = (extra = {}) => ({
    t,
    isTeacherMode: true,
    isEditingFaq: false,
    leveledTextLanguage: 'French',
    generatedContent: makeFaq(),
    history: [],
    splitTextToSentences: (s) => [s],
    formatInteractiveText: (s) => s,
    renderFormattedText: (s) => s,
    getRows: () => 2,
    handleToggleIsEditingFaq: vi.fn(),
    handleFaqChange: vi.fn(),
    ...extra,
  });

  it('hides and shows question/answer translations and keeps edit boxes while editing', async () => {
    const props = faqProps();
    await renderEl(React.createElement(window.AlloModules.FaqView, props));
    // Expand the card first so translations are visible when shown.
    await click(host.querySelector('[data-faq-toggle-all]'));
    expect(host.textContent).toContain('COMPANION faq question');
    expect(host.textContent).toContain('COMPANION faq answer');
    const toggle = () => host.querySelector('[data-faq-translation-toggle]');
    await click(toggle());
    expect(host.textContent).not.toContain('COMPANION');
    expect(toggle().textContent).toContain('Show translations');
    await click(toggle());
    expect(host.textContent).toContain('COMPANION faq question');
    // Edit mode hides the toggle and preserves translation textareas.
    await renderEl(React.createElement(window.AlloModules.FaqView, { ...props, isEditingFaq: true }));
    expect(host.querySelector('[data-faq-translation-toggle]')).toBeNull();
    expect([...host.querySelectorAll('textarea')].map((el) => el.value)).toContain('COMPANION faq question');
  });

  it('locks translations behind Edit FAQ for students and student exports while letting teachers peek', async () => {
    const handleFaqChange = vi.fn();
    await renderEl(React.createElement(window.AlloModules.FaqView, faqProps({ isEditingFaq: true, handleFaqChange })));
    const box = host.querySelector('[data-faq-hide-translations-toggle]');
    expect(box).toBeTruthy();
    expect(box.checked).toBe(false);
    await click(box);
    expect(handleFaqChange).toHaveBeenCalledWith('__deliverySettings__', { hideTranslations: true });

    const locked = makeFaq({ config: { deliverySettings: { hideTranslations: true } } });
    // Student view: expanded card has no translations and no toggle.
    await renderEl(React.createElement(window.AlloModules.FaqView, faqProps({ generatedContent: locked, isTeacherMode: false })));
    await click(host.querySelector('[data-faq-toggle-all]'));
    expect(host.textContent).toContain('Comment fonctionne un panneau solaire');
    expect(host.textContent).not.toContain('COMPANION');
    expect(host.querySelector('[data-faq-translation-toggle]')).toBeNull();

    // Teacher view starts hidden with locked badge and can peek (already expanded from above).
    await renderEl(React.createElement(window.AlloModules.FaqView, faqProps({ generatedContent: locked, isTeacherMode: true })));
    expect(host.textContent).not.toContain('COMPANION');
    expect(host.querySelector('[data-faq-translations-locked]')).toBeTruthy();
    await click(host.querySelector('[data-faq-translation-toggle]'));
    expect(host.textContent).toContain('COMPANION faq answer');

    // Student HTML export omits translations in both accordion and flat modes when locked.
    for (const faqAccordion of [true, false]) {
      const cfg = { includeTeacherKey: false, includeOriginalReading: false, faqAccordion };
      const lockedHtml = pipeline.generateResourceHTML(locked, false, {}, cfg);
      const unlockedHtml = pipeline.generateResourceHTML(makeFaq({ config: { deliverySettings: { hideTranslations: false } } }), false, {}, cfg);
      expect(lockedHtml).not.toContain('COMPANION');
      expect(lockedHtml).toContain('Comment fonctionne un panneau solaire');
      expect(unlockedHtml).toContain('COMPANION faq answer');
    }
  });

  it('does not offer the toggle when FAQs have no translations', async () => {
    const plain = { id: 'faq-plain', type: 'faq', data: [{ question: 'One?', answer: 'Yes.' }] };
    await renderEl(React.createElement(window.AlloModules.FaqView, faqProps({ generatedContent: plain })));
    expect(host.querySelector('[data-faq-translation-toggle]')).toBeNull();
  });
});

describe('Wire, .allopack, and PPTX export translation lockdown', () => {
  const lockedResources = () => [
    {
      id: 'q-lock',
      type: 'quiz',
      title: 'Quiz',
      data: {
        deliverySettings: { hideTranslations: true },
        questions: [{ type: 'mcq', question: '¿Qué absorben?', question_en: 'COMPANION q', options: ['Agua'], options_en: ['COMPANION water'], correctAnswer: 'Agua' }],
        reflections: [{ text: 'Reflexión', text_en: 'COMPANION reflection' }],
      },
    },
    {
      id: 'sf-lock',
      type: 'sentence-frames',
      title: 'Scaffolds',
      data: {
        mode: 'list',
        deliverySettings: { hideTranslations: true },
        text: 'Paragraphe...',
        text_en: 'COMPANION para',
        items: [{ tier: 'emerging', text: 'Un panneau...', text_en: 'COMPANION frame' }],
      },
    },
    {
      id: 'org-lock',
      type: 'outline',
      title: 'Organizer',
      data: {
        type: 'Structured Outline',
        deliverySettings: { hideTranslations: true },
        main: 'Énergie',
        main_en: 'COMPANION main',
        branches: [{ title: 'Étape 1', title_en: 'COMPANION branch', items: ['Lumière'], items_en: ['COMPANION item'] }],
      },
    },
    {
      id: 'tl-lock',
      type: 'timeline',
      title: 'Timeline',
      data: {
        deliverySettings: { hideTranslations: true },
        progressionLabel: 'Ordre',
        progressionLabel_en: 'COMPANION prog',
        items: [{ date: 'Étape 1', date_en: 'COMPANION date', event: 'Capte', event_en: 'COMPANION event' }],
      },
    },
    {
      id: 'faq-lock',
      type: 'faq',
      title: 'FAQ',
      config: { deliverySettings: { hideTranslations: true } },
      data: [{ question: 'Comment ?', question_en: 'COMPANION faq q', answer: 'Lumière.', answer_en: 'COMPANION faq a' }],
    },
  ];

  it('strips companion *_en fields in firestore_sync_module.js when locked while preserving deliverySettings and unlocked/simplified resources', () => {
    const locked = lockedResources();
    const prepared = window.prepareSessionResourcesForWrite(locked).resources;
    expect(prepared).toHaveLength(locked.length);
    for (const item of prepared) {
      expect(JSON.stringify(item)).not.toContain('COMPANION');
      const settings = item.type === 'faq' ? item.config?.deliverySettings : item.data?.deliverySettings;
      expect(settings?.hideTranslations).toBe(true);
    }

    // Stringified JSON data is stripped too.
    const stringified = {
      id: 'sf-str',
      type: 'sentence-frames',
      data: JSON.stringify({ deliverySettings: { hideTranslations: true }, items: [{ text: 'Bonjour', text_en: 'COMPANION hello' }] }),
    };
    const outStr = window.withholdHiddenTranslations(stringified);
    expect(outStr.data).not.toContain('COMPANION');
    expect(outStr.data).toContain('Bonjour');

    // Unlocked resources keep translations intact, and Adapted Text (simplified) is untouched.
    const unlockedFaq = { id: 'faq-open', type: 'faq', config: { deliverySettings: { hideTranslations: false } }, data: [{ question: 'Q?', question_en: 'COMPANION open', answer: 'A.' }] };
    const adapted = { id: 'simp-1', type: 'simplified', data: { text: 'Texte', text_en: 'COMPANION adapted', deliverySettings: { hideTranslations: true } } };
    expect(JSON.stringify(window.withholdHiddenTranslations(unlockedFaq))).toContain('COMPANION open');
    expect(JSON.stringify(window.withholdHiddenTranslations(adapted))).toContain('COMPANION adapted');
  });

  it('strips companion *_en fields in live_aac_module.js offline student packs when locked, preserving them when unlocked', () => {
    const serialize = window.AlloModules.LiveAac.serializeResourceForStudentPack;
    const deps = { sanitizeHistoryForCloud: window.sanitizeHistoryForCloud, stripUndefined: (v) => v };
    for (const item of lockedResources()) {
      const packed = serialize(item, deps);
      expect(packed).toBeTruthy();
      expect(JSON.stringify(packed)).not.toContain('COMPANION');
      const settings = item.type === 'faq' ? packed.config?.deliverySettings : packed.data?.deliverySettings;
      expect(settings?.hideTranslations).toBe(true);
    }
    const unlockedSf = {
      id: 'sf-open',
      type: 'sentence-frames',
      data: { mode: 'list', deliverySettings: { hideTranslations: false }, items: [{ text: 'Un panneau...', text_en: 'COMPANION open frame' }] },
    };
    const packedOpen = serialize(unlockedSf, deps);
    expect(packedOpen).toBeTruthy();
    expect(JSON.stringify(packedOpen)).toContain('COMPANION open frame');
  });

  it('gates PPTX Writing Scaffolds translations on hideScaffoldTranslations in export_module.js', () => {
    const exportSrc = readFileSync(resolve(process.cwd(), 'export_module.js'), 'utf8');
    expect(exportSrc).toMatch(/hideScaffoldTranslations\s*=\s*!showSlideAnswerKey\s*&&/);
    expect(exportSrc).toMatch(/!hideScaffoldTranslations\s*&&\s*sf\.text_en/);
    expect(exportSrc).toMatch(/!hideScaffoldTranslations\s*&&\s*typeof entry\s*===\s*['"]object['"]/);
  });
});
