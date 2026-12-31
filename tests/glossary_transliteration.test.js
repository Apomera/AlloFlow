import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';

const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let GlossaryView;
const cleanups = [];

beforeAll(() => {
  window.React = React;
  new Function(readFileSync('read_aloud_audio_service_source.jsx', 'utf8'))();
  delete window.AlloModules?.GlossaryView;
  new Function(readFileSync('view_glossary_module.js', 'utf8'))();
  GlossaryView = window.AlloModules.GlossaryView;
}, 60000);

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanups.splice(0).reverse().forEach(fn => fn());
  vi.restoreAllMocks();
  localStorage.clear();
});

const hebrewItem = {
  entryId: 'shalom',
  term: 'Shalom',
  def: 'Hello, goodbye, peace, and wholeness.',
  tier: 'Domain-Specific',
  phoneticSpelling: 'sha-LOM',
  translations: {
    Hebrew: {
      term: 'שָׁלוֹם',
      definition: 'שלום, שלמות וברכת פתיחה או פרידה.',
      transliteration: 'sha-LOM',
    },
  },
};

function mount(data = [hebrewItem], overrides = {}) {
  const handleSpeak = vi.fn();
  const handleDownloadAudio = vi.fn();
  const handleGlossaryChange = vi.fn();
  const base = glossaryMediaProps({
    generatedContent: { id: 'g-translit', type: 'glossary', config: { language: 'English' }, data },
    filteredGlossaryData: data.map((item, _originalIdx) => ({ ...item, _originalIdx })),
    displayLanguages: ['Hebrew'],
    selectedLanguages: ['Hebrew'],
    handleSpeak,
    handleDownloadAudio,
    handleGlossaryChange,
    ...overrides,
  });
  const container = document.createElement('div');
  document.body.append(container);
  const root = ReactDOMClient.createRoot(container);
  act(() => root.render(React.createElement(GlossaryView, base)));
  cleanups.push(() => { act(() => root.unmount()); container.remove(); });
  return { container, props: base, handleSpeak, handleDownloadAudio, handleGlossaryChange };
}

describe('Phase 1 structured transliteration in GlossaryView', () => {
  it('renders Hebrew RTL text separately from LTR transliteration and keeps TTS pure native script', async () => {
    const view = mount();
    const transCell = view.container.querySelector('[data-glossary-translation]');
    expect(transCell?.getAttribute('data-glossary-trans-dir')).toBe('rtl');
    const translitEl = view.container.querySelector('[data-glossary-translation-transliteration="Hebrew"]');
    expect(translitEl).toBeTruthy();
    expect(translitEl.getAttribute('dir')).toBe('ltr');
    expect(translitEl.textContent).toBe('sha-LOM');

    // TTS must receive ONLY native Hebrew script, never Latin transliteration
    const toolbar = view.container.querySelector('[role="toolbar"][aria-label*="Hebrew"]');
    const speakBtn = toolbar?.querySelectorAll('button')[0];
    expect(speakBtn).toBeTruthy();
    await act(async () => speakBtn.click());
    expect(view.handleSpeak).toHaveBeenCalledWith(
      'שָׁלוֹם: שלום, שלמות וברכת פתיחה או פרידה.',
      'trans-0-Hebrew',
      0,
      false,
      'Hebrew'
    );
  });

  it('provides a UDL scaffold-fading toggle only when transliterations exist', async () => {
    const view = mount();
    const toggle = view.container.querySelector('[data-glossary-transliteration-toggle]');
    expect(toggle).toBeTruthy();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(view.container.querySelector('[data-glossary-translation-transliteration="Hebrew"]')).toBeTruthy();

    await act(async () => toggle.click());
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(view.container.querySelector('[data-glossary-translation-transliteration="Hebrew"]')).toBeNull();

    await act(async () => toggle.click());
    expect(view.container.querySelector('[data-glossary-translation-transliteration="Hebrew"]')?.textContent).toBe('sha-LOM');

    // Glossaries without transliterations stay uncluttered
    const plain = mount([{ entryId: 'leaf', term: 'Leaf', def: 'Part of a plant.', translations: { French: 'Feuille: Partie de la plante.' } }], { displayLanguages: ['French'], selectedLanguages: ['French'] });
    expect(plain.container.querySelector('[data-glossary-transliteration-toggle]')).toBeNull();
  });

  it('shows transliteration in language flashcards and keeps native-script audio clean', async () => {
    const view = mount([hebrewItem], {
      isInteractiveFlashcards: true,
      flashcardMode: 'language',
      flashcardLang: 'Hebrew',
      isFlashcardFlipped: true,
      isFlashcardQuizMode: false,
    });
    const backTranslit = view.container.querySelector('[data-flashcard-translation-transliteration="Hebrew"]');
    expect(backTranslit).toBeTruthy();
    expect(backTranslit.getAttribute('dir')).toBe('ltr');
    expect(backTranslit.textContent).toBe('sha-LOM');

    const fcToggle = view.container.querySelector('[data-flashcard-transliteration-toggle="true"]');
    expect(fcToggle).toBeTruthy();
    await act(async () => fcToggle.click());
    expect(view.container.querySelector('[data-flashcard-translation-transliteration="Hebrew"]')).toBeNull();
  });

  it('supports editing non-Latin transliteration without losing native translation text', () => {
    const helpers = GlossaryView.helpers;
    expect(helpers.glossaryLanguageUsesNonLatinScript('Hebrew')).toBe(true);
    expect(helpers.glossaryLanguageUsesNonLatinScript('Arabic')).toBe(true);
    expect(helpers.glossaryLanguageUsesNonLatinScript('Chinese (Simplified)')).toBe(true);
    expect(helpers.glossaryLanguageUsesNonLatinScript('Spanish')).toBe(false);

    const updatedText = helpers.glossaryUpdateTranslationWithText(hebrewItem.translations.Hebrew, 'שָׁלוֹם: שלום וברכה.');
    expect(updatedText).toEqual({ term: 'שָׁלוֹם', definition: 'שלום וברכה.', transliteration: 'sha-LOM' });

    const updatedTranslit = helpers.glossaryUpdateTranslationTransliteration('שַׁבָּת: יום מנוחה.', 'shah-BAHT');
    expect(updatedTranslit).toEqual({ term: 'שַׁבָּת', definition: 'יום מנוחה.', transliteration: 'shah-BAHT' });

    const cleared = helpers.glossaryUpdateTranslationTransliteration(hebrewItem.translations.Hebrew, '');
    expect(cleared.transliteration).toBeUndefined();
    expect(cleared.term).toBe('שָׁלוֹם');

    const view = mount([hebrewItem], { isEditingGlossary: true });
    const translitInput = view.container.querySelector('input[data-glossary-edit-transliteration-lang="Hebrew"]');
    expect(translitInput).toBeTruthy();
    expect(translitInput.value).toBe('sha-LOM');
  });

  it('renders and toggles transliteration on printable study sheets without leaking onto self-quiz', () => {
    const build = (options, extra = {}) => GlossaryView.helpers.glossaryBuildStudySheetHtml({
      title: 'Hebrew Words',
      items: [hebrewItem],
      options,
      ...extra,
    });
    const withTranslit = build({ transliteration: true });
    expect(withTranslit).toContain('class="tr-translit" dir="ltr" lang="en">sha-LOM<');

    const withoutTranslit = build({ transliteration: false });
    expect(withoutTranslit).not.toContain('class="tr-translit"');

    const selfQuiz = build({ transliteration: true, translations: true }, { selfCheck: true });
    expect(selfQuiz).not.toContain('sha-LOM');
    expect(selfQuiz).not.toContain('שָׁלוֹם');
  });

  it('toggles Hebrew nikud and Arabic harakat visually without mutating stored data or TTS audio', async () => {
    const helpers = GlossaryView.helpers;
    expect(helpers.glossaryHasVowelMarks('שָׁלוֹם')).toBe(true);
    expect(helpers.glossaryStripVowelMarks('שָׁלוֹם')).toBe('שלום');
    expect(helpers.glossaryStripVowelMarks('בֵּית־סֵפֶר')).toBe('בית־ספר');
    expect(helpers.glossaryHasVowelMarks('سَلَامٌ')).toBe(true);
    expect(helpers.glossaryStripVowelMarks('سَلَامٌ')).toBe('سلام');
    expect(helpers.glossaryHasVowelMarks('Photosynthesis')).toBe(false);

    const view = mount();
    const vmToggle = view.container.querySelector('[data-glossary-vowel-marks-toggle]');
    expect(vmToggle).toBeTruthy();
    expect(vmToggle.getAttribute('aria-pressed')).toBe('true');
    expect(view.container.querySelector('[data-glossary-translation-text]')?.textContent).toContain('שָׁלוֹם');

    // Toggle vowel marks OFF: visual display strips nikud, stored item and TTS stay vocalized
    await act(async () => vmToggle.click());
    expect(vmToggle.getAttribute('aria-pressed')).toBe('false');
    const strippedDisplay = view.container.querySelector('[data-glossary-translation-text]')?.textContent || '';
    expect(strippedDisplay).toContain('שלום');
    expect(strippedDisplay).not.toContain('שָׁלוֹם');
    expect(hebrewItem.translations.Hebrew.term).toBe('שָׁלוֹם');

    const toolbar = view.container.querySelector('[role="toolbar"][aria-label*="Hebrew"]');
    const speakBtn = toolbar?.querySelectorAll('button')[0];
    await act(async () => speakBtn.click());
    expect(view.handleSpeak).toHaveBeenCalledWith(
      'שָׁלוֹם: שלום, שלמות וברכת פתיחה או פרידה.',
      'trans-0-Hebrew',
      0,
      false,
      'Hebrew'
    );

    // Toggle back ON restores nikud visually
    await act(async () => vmToggle.click());
    expect(view.container.querySelector('[data-glossary-translation-text]')?.textContent).toContain('שָׁלוֹם');

    // Non-vocalized glossary hides the vowel-marks toggle
    const plain = mount([{ entryId: 'leaf', term: 'Leaf', def: 'Part of a plant.', translations: { French: 'Feuille: Partie de la plante.' } }], { displayLanguages: ['French'], selectedLanguages: ['French'] });
    expect(plain.container.querySelector('[data-glossary-vowel-marks-toggle]')).toBeNull();

    // Language flashcards also provide the vowel-marks toggle
    const fcView = mount([hebrewItem], {
      isInteractiveFlashcards: true,
      flashcardMode: 'language',
      flashcardLang: 'Hebrew',
      isFlashcardFlipped: true,
      isFlashcardQuizMode: false,
    });
    const fcVmToggle = fcView.container.querySelector('[data-flashcard-vowel-marks-toggle="true"]');
    expect(fcVmToggle).toBeTruthy();
    await act(async () => fcVmToggle.click());
    expect(fcView.container.querySelector('[data-flashcard-translation-text]')?.textContent).toBe('שלום');

    // Printable study sheet respects options.vowelMarks
    const withMarks = helpers.glossaryBuildStudySheetHtml({ title: 'Hebrew', items: [hebrewItem], options: { vowelMarks: true } });
    const withoutMarks = helpers.glossaryBuildStudySheetHtml({ title: 'Hebrew', items: [hebrewItem], options: { vowelMarks: false } });
    expect(withMarks).toContain('שָׁלוֹם');
    expect(withoutMarks).toContain('שלום');
    expect(withoutMarks).not.toContain('שָׁלוֹם');
  });
});

describe('Phase 3 structured transliteration in exports and Word Practice', () => {
  it('exports transliteration cleanly in HTML/Paper flashcards, dynamic CSV columns, and Anki notes', () => {
    delete window.AlloModules.Export;
    new Function(readFileSync('export_module.js', 'utf8'))();
    const createExport = window.AlloModules.createExport;

    const runExport = (data, format, back) => {
      const files = [];
      vi.stubGlobal('Blob', class { constructor(parts) { this.text = parts.join(''); files.push(this); } });
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:phase3');
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
      const api = createExport({ liveRef: { current: { generatedContent: { type: 'glossary', title: 'Shabbat', data }, t: k => k, addToast: vi.fn() } }, escapeXml: String });
      if (format === 'language' || format === 'standard') api.handleExportFlashcards(format, { includeAudio: false, useReadingSettings: false });
      else api.handleExportGlossaryFile(format, { back });
      vi.unstubAllGlobals();
      return files.at(-1)?.text || '';
    };

    const langHtml = runExport([hebrewItem], 'language');
    const langDoc = new DOMParser().parseFromString(langHtml, 'text/html');
    expect(langDoc.querySelector('[data-fc-toggle-field="transliteration"]')).toBeTruthy();
    expect(langDoc.querySelector('[data-fc-action="toggle-vowel-marks"]')).toBeTruthy();
    const cardTranslit = langDoc.querySelector('.back .card-translit[data-fc-field="transliteration"]');
    expect(cardTranslit?.getAttribute('dir')).toBe('ltr');
    expect(cardTranslit?.textContent).toBe('sha-LOM');

    // Also verify Arabic harakat deck gets the Vowel marks toggle in exported flashcards
    const arabicItem = {
      entryId: 'salam', term: 'Salam', def: 'Peace and greeting.', tier: 'Domain-Specific',
      translations: { Arabic: { term: 'سَلَام', definition: 'الأَمَانُ وَالوِئَامُ.', transliteration: 'sah-LAHM' } }
    };
    const arHtml = runExport([arabicItem], 'language');
    const arDoc = new DOMParser().parseFromString(arHtml, 'text/html');
    expect(arDoc.querySelector('[data-fc-action="toggle-vowel-marks"]')).toBeTruthy();
    expect(arDoc.querySelector('.back .card-translit')?.textContent).toBe('sah-LAHM');

    const stdHtml = runExport([hebrewItem], 'standard');
    const stdDoc = new DOMParser().parseFromString(stdHtml, 'text/html');
    expect(stdDoc.querySelector('.front .card-translit')?.textContent).toBe('sha-LOM');

    // Non-transliterated / non-vocalized decks keep sparse toggles and sparse CSV columns
    const frenchOnly = [{ entryId: 'leaf', term: 'Leaf', def: 'Plant part.', tier: 'Core', translations: { French: 'Feuille: Partie de la plante.' } }];
    const frDoc = new DOMParser().parseFromString(runExport(frenchOnly, 'language'), 'text/html');
    expect(frDoc.querySelector('[data-fc-toggle-field="transliteration"]')).toBeNull();
    expect(frDoc.querySelector('[data-fc-action="toggle-vowel-marks"]')).toBeNull();
    const frCsv = runExport(frenchOnly, 'csv');
    expect(frCsv).not.toContain('Transliteration');

    // Hebrew CSV adds dynamic Hebrew Transliteration column
    const heCsv = runExport([hebrewItem], 'csv');
    expect(heCsv).toContain('Hebrew Transliteration');
    expect(heCsv).toContain('sha-LOM');

    // Anki notes include transliteration when Hebrew is selected as back side
    const heAnki = runExport([hebrewItem], 'anki', 'Hebrew');
    expect(heAnki).toContain('Transliteration: sha-LOM');
  });

  it('preserves transliteration and toggles vowel marks in Word Practice without polluting screen-reader announcements', async () => {
    delete window.AlloModules?.WordPractice;
    delete window.AlloWordPracticeCore;
    new Function(readFileSync('word_practice_module.js', 'utf8'))();
    const core = window.AlloWordPracticeCore;
    const wp = window.AlloModules.WordPractice;
    expect(core).toBeTruthy();

    const normalized = core.normalizeInput({
      items: [{
        word: 'Shalom',
        definition: 'Peace and greeting.',
        translations: { Hebrew: { term: 'שָׁלוֹם', definition: 'שלום וברכה.', transliteration: 'sha-LOM' } }
      }]
    });
    expect(normalized.items[0].translations).toEqual([
      { language: 'Hebrew', text: 'שָׁלוֹם: שלום וברכה.', transliteration: 'sha-LOM' }
    ]);

    // Mount live Word Practice Presenter via wp.mount() and verify transliteration + Vowel Marks toggle
    const host = document.createElement('div');
    document.body.append(host);
    const ctrl = wp.mount(host, { words: normalized.items, options: { mode: 'vocabulary', repetitions: 1, includeTranslations: true } });
    cleanups.push(() => { try { ctrl?.close?.(); } catch (_) {} host.remove(); });
    const presentBtn = [...host.querySelectorAll('button')].find(b => b.textContent === 'Present');
    expect(presentBtn).toBeTruthy();
    presentBtn.click();
    await vi.waitFor(() => expect(host.querySelector('.awp-player')).toBeTruthy());

    const showMeaningBtn = [...host.querySelectorAll('button')].find(b => b.textContent === 'Show meaning' && !b.parentElement.closest('[hidden]'));
    expect(showMeaningBtn).toBeTruthy();
    showMeaningBtn.click();
    expect(host.querySelector('.awp-translation')?.textContent).toContain('שָׁלוֹם');
    expect(host.querySelector('.awp-transliteration')?.textContent).toBe('sha-LOM');
    expect(host.querySelector('.awp-transliteration')?.getAttribute('dir')).toBe('ltr');
    const vmBtn = host.querySelector('[data-awp-vowel-marks-toggle="1"]');
    expect(vmBtn).toBeTruthy();
    expect(vmBtn.hidden).toBe(false);
    expect(vmBtn.getAttribute('aria-pressed')).toBe('true');

    // Toggle vowel marks OFF: visible card strips nikud, live announcement keeps full vocalized text without Latin transliteration
    vmBtn.click();
    expect(vmBtn.getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('.awp-translation')?.textContent).toContain('שלום');
    expect(host.querySelector('.awp-translation')?.textContent).not.toContain('שָׁלוֹם');
    const srText = host.querySelector('.awp-player .awp-announced-word')?.parentElement?.textContent || '';
    expect(srText).toContain('שָׁלוֹם');
    expect(srText).not.toContain('sha-LOM');

    // Toggle back ON restores nikud
    vmBtn.click();
    expect(host.querySelector('.awp-translation')?.textContent).toContain('שָׁלוֹם');

    // Non-vocalized pack hides the vowel-marks button
    const plainHost = document.createElement('div');
    document.body.append(plainHost);
    const sparse = core.normalizeInput({ items: [{ word: 'Leaf', translations: { Spanish: 'Hoja' } }] });
    expect(sparse.items[0].translations).toEqual([{ language: 'Spanish', text: 'Hoja' }]);
    expect('transliteration' in sparse.items[0].translations[0]).toBe(false);
    const plainCtrl = wp.mount(plainHost, { words: sparse.items, options: { mode: 'vocabulary', repetitions: 1, includeTranslations: true } });
    cleanups.push(() => { try { plainCtrl?.close?.(); } catch (_) {} plainHost.remove(); });
    [...plainHost.querySelectorAll('button')].find(b => b.textContent === 'Present').click();
    await vi.waitFor(() => expect(plainHost.querySelector('.awp-player')).toBeTruthy());
    expect(plainHost.querySelector('[data-awp-vowel-marks-toggle="1"]')?.hidden).toBe(true);

    // recallClue masks the target word inside transliteration too
    const clue = core.recallClue({
      word: 'shalom',
      definition: 'A greeting.',
      example: '',
      translations: [{ language: 'Hebrew', text: 'שָׁלוֹם', transliteration: 'shalom greeting' }]
    }, 'Picture');
    expect(clue.translations[0].transliteration).not.toContain('shalom');
  });
});
