import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { loadAlloModule } from './setup.js';

const REPO = process.cwd().replace(/\\/g, '/');
const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require(REPO + '/tests/helpers/glossary_media_fixture.cjs');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

beforeAll(() => {
  window.React = React;
  delete window.AlloModules?.GlossaryView;
  new Function(readFileSync('view_glossary_module.js', 'utf8'))();
  loadAlloModule('glossary_helpers_module.js');
  loadAlloModule('phase_k_helpers_module.js');
});

const cleanups = [];
afterEach(() => {
  cleanups.splice(0).reverse().forEach((fn) => fn());
  vi.restoreAllMocks();
});

const sampleData = [
  {
    entryId: 'proceso',
    term: 'proceso',
    termLanguage: 'Spanish',
    definitionLanguage: 'Spanish',
    def: 'Una serie de pasos o acciones que ocurren para lograr un resultado.',
    tier: 'Academic',
    image: 'data:image/png;base64,AAAA',
    imageSource: 'ai-generated',
    contextSentence: 'La fotosíntesis es el proceso que usan las plantas.',
    contextSentenceLanguage: 'Spanish',
    translations: {
      English: 'process: A series of actions or steps taken in order to achieve a particular end.',
      Chinese: '过程：为实现特定结果而进行的一系列步骤。',
      Arabic: 'عملية: سلسلة من الخطوات لتحقيق نتيجة معينة.',
    },
  },
  {
    entryId: 'hipotesis',
    term: 'hipótesis',
    termLanguage: 'Spanish',
    definitionLanguage: 'Spanish',
    def: 'Una explicación posible que se puede probar.',
    tier: 'Domain-Specific',
    translations: {
      English: 'hypothesis',
      Chinese: 'https://example.org/guide',
      Arabic: 'فرضية',
    },
  },
];

function mount(extra = {}) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = ReactDOMClient.createRoot(container);
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
  const props = glossaryMediaProps({
    generatedContent: { id: 'g-card', type: 'glossary', config: { language: 'Spanish' }, data: sampleData },
    filteredGlossaryData: sampleData.map((item, i) => ({ ...item, _originalIdx: i })),
    displayLanguages: ['English'],
    selectedLanguages: ['English'],
    ...extra,
  });
  act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props)));
  cleanups.push(() => { act(() => root.unmount()); container.remove(); quiet.mockRestore(); });
  return container;
}

describe('glossary structured dictionary card layout and typography', () => {
  it('uses reading-settings-proportional text-xl headwords and matched text-lg bilingual definitions', () => {
    const c = mount();
    const row = c.querySelector('tr[data-glossary-entry-key="entry:proceso"]');
    const term = row.querySelector('[data-glossary-term-text]');
    const defProse = row.querySelector('[data-glossary-definition] [data-glossary-prose]');
    const transProse = row.querySelector('[data-glossary-translation-text]');

    expect(term.classList.contains('text-xl')).toBe(true);
    expect(defProse.classList.contains('text-lg')).toBe(true);
    expect(transProse.classList.contains('text-lg')).toBe(true);
  });

  it('bolds translated headwords before colons while preserving exact textContent and skipping URLs or bare terms', () => {
    const c = mount({ displayLanguages: ['English', 'Chinese', 'Arabic'], selectedLanguages: ['English', 'Chinese', 'Arabic'] });
    const withColons = c.querySelector('tr[data-glossary-entry-key="entry:proceso"]');
    const transNodes = [...withColons.querySelectorAll('[data-glossary-translation-text]')];
    expect(transNodes).toHaveLength(3);

    expect(transNodes[0].querySelector('[data-glossary-translation-headword]')?.textContent).toBe('process');
    expect(transNodes[0].textContent).toBe(sampleData[0].translations.English);

    expect(transNodes[1].querySelector('[data-glossary-translation-headword]')?.textContent).toBe('过程');
    expect(transNodes[1].textContent).toBe(sampleData[0].translations.Chinese);

    expect(transNodes[2].querySelector('[data-glossary-translation-headword]')?.textContent).toBe('عملية');
    expect(transNodes[2].textContent).toBe(sampleData[0].translations.Arabic);

    const bareOrUrl = c.querySelector('tr[data-glossary-entry-key="entry:hipotesis"]');
    const bareNodes = [...bareOrUrl.querySelectorAll('[data-glossary-translation-text]')];
    expect(bareNodes[0].querySelector('[data-glossary-translation-headword]')).toBeNull();
    expect(bareNodes[0].textContent).toBe('hypothesis');
    expect(bareNodes[1].querySelector('[data-glossary-translation-headword]')).toBeNull();
    expect(bareNodes[1].textContent).toBe('https://example.org/guide');
  });

  it('sets responsive card layout attributes for image presence, language count, row span, and column dividers', () => {
    const c = mount({ displayLanguages: ['English', 'Chinese', 'Arabic'], selectedLanguages: ['English', 'Chinese', 'Arabic'] });
    const imgRow = c.querySelector('tr[data-glossary-entry-key="entry:proceso"]');
    const textRow = c.querySelector('tr[data-glossary-entry-key="entry:hipotesis"]');

    expect(imgRow.getAttribute('data-glossary-has-image')).toBe('true');
    expect(imgRow.getAttribute('data-glossary-lang-count')).toBe('multi');
    expect(imgRow.getAttribute('data-glossary-editing')).toBe('false');
    expect(imgRow.style.getPropertyValue('--allo-glossary-rows')).toBe('2');

    expect(textRow.getAttribute('data-glossary-has-image')).toBe('false');
    expect(textRow.getAttribute('data-glossary-lang-count')).toBe('multi');

    const transCols = [...imgRow.querySelectorAll('td[data-glossary-translation]')].map((td) => td.getAttribute('data-glossary-trans-col'));
    expect(transCols).toEqual(['right', 'left', 'right']);
  });

  it('aligns translation audio toolbars beside translation prose in view mode to match definitions', () => {
    const c = mount();
    const row = c.querySelector('tr[data-glossary-entry-key="entry:proceso"]');
    const transText = row.querySelector('[data-glossary-translation-text]');
    const transToolbar = row.querySelector('[data-glossary-translation] [role="toolbar"]');
    expect(transToolbar).not.toBeNull();
    expect(transToolbar.parentElement.contains(transText)).toBe(true);
  });

  it('keeps screen-only container-query card styles, reading-theme tokens, and print break-inside rules', () => {
    const styleEl = document.getElementById('allo-glossary-hover-styles');
    expect(styleEl).not.toBeNull();
    const css = styleEl.textContent || '';
    expect(css).toContain('container-type:inline-size');
    expect(css).toContain('@container (min-width:40rem)');
    expect(css).toContain('@container (min-width:54rem)');
    expect(css).toContain('@media print{[data-glossary-word-list] tbody>tr{break-inside:avoid;page-break-inside:avoid;}');
    expect(css).toContain('[data-glossary-word-list] thead{display:table-header-group !important;}');
    expect(css).toContain('var(--allo-rt-surface-hover)');
    expect(css).toContain('button[data-glossary-image-zoom]');
  });

  it('masks translations alongside definitions in Self-test mode and reveals both together', () => {
    const c = mount();
    const selfTestBtn = c.querySelector('[data-glossary-inline-study]');
    expect(selfTestBtn).not.toBeNull();
    act(() => selfTestBtn.click());

    const row = c.querySelector('tr[data-glossary-entry-key="entry:proceso"]');
    expect(row.querySelector('[data-glossary-definition-text]')).toBeNull();
    expect(row.querySelector('[data-glossary-translation-text]')).toBeNull();
    const revealTrans = row.querySelector('[data-glossary-reveal-translation="entry:proceso"]');
    expect(revealTrans).not.toBeNull();
    expect(revealTrans.textContent).toContain('Reveal');

    act(() => revealTrans.click());
    expect(row.querySelector('[data-glossary-definition-text]')).not.toBeNull();
    expect(row.querySelector('[data-glossary-translation-text]')?.textContent).toBe(sampleData[0].translations.English);
  });

  it('opens an accessible click-to-enlarge image lightbox in view mode, hides definition while unrevealed in self-test, and skips wrapping in edit mode', () => {
    const c = mount();
    const zoomBtn = c.querySelector('[data-glossary-image-zoom="entry:proceso"]');
    expect(zoomBtn).not.toBeNull();

    act(() => zoomBtn.click());
    let lightbox = c.querySelector('[data-glossary-image-lightbox="true"]');
    expect(lightbox).not.toBeNull();
    expect(lightbox.querySelector('[role="dialog"]').getAttribute('aria-modal')).toBe('true');
    expect(lightbox.querySelector('#glossary-image-lightbox-title').textContent).toContain('proceso');
    expect(lightbox.querySelector('[data-glossary-lightbox-definition]')?.textContent).toContain('Una serie de pasos');

    // Escape closes the lightbox cleanly.
    act(() => {
      lightbox.querySelector('[role="dialog"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(c.querySelector('[data-glossary-image-lightbox="true"]')).toBeNull();

    // During unrevealed self-test, zooming an image does not spoil the hidden definition.
    act(() => c.querySelector('[data-glossary-inline-study]').click());
    act(() => c.querySelector('[data-glossary-image-zoom="entry:proceso"]').click());
    lightbox = c.querySelector('[data-glossary-image-lightbox="true"]');
    expect(lightbox).not.toBeNull();
    expect(lightbox.querySelector('[data-glossary-lightbox-definition]')).toBeNull();

    // Edit mode does not wrap the image in a zoom button (avoiding nested interactive controls).
    const editContainer = mount({ isEditingGlossary: true, canEditGlossary: true });
    expect(editContainer.querySelector('[data-glossary-image-zoom]')).toBeNull();
    expect(editContainer.querySelector('td img')).not.toBeNull();
  });

  it('groups result count with Clear filters on the left and context toggle with Self-test on the right', () => {
    const c = mount({ glossaryFilter: 'academic' });
    const bar = c.querySelector('[data-glossary-search-feedback]');
    expect(bar).not.toBeNull();
    const groups = [...bar.children].filter((el) => el.tagName === 'DIV');
    expect(groups).toHaveLength(2);
    expect(groups[0].querySelector('[data-glossary-result-count]')).not.toBeNull();
    expect([...groups[0].querySelectorAll('button')].some((b) => b.textContent.includes('Clear filters'))).toBe(true);
    expect(groups[1].querySelector('[data-glossary-context-toggle]')).not.toBeNull();
    expect(groups[1].querySelector('[data-glossary-inline-study]')).not.toBeNull();
  });

  it('tracks Self-test mastery progress, sets per-card mastery accents, lets learners re-hide a single card, and resets progress', () => {
    const c = mount();
    act(() => c.querySelector('[data-glossary-inline-study]').click());

    const bar = c.querySelector('[data-glossary-study-progress] [role="progressbar"]');
    expect(bar).not.toBeNull();
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('2');
    expect(c.querySelector('[data-glossary-study-reset]')).toBeNull();

    // Reveal and mark first card Got it.
    act(() => c.querySelector('[data-glossary-reveal-term="entry:proceso"]').click());
    act(() => c.querySelector('[data-glossary-mark-got-it="entry:proceso"]').click());
    const row = c.querySelector('tr[data-glossary-entry-key="entry:proceso"]');
    expect(row.getAttribute('data-glossary-study-mark')).toBe('got-it');
    expect(c.querySelector('[data-glossary-study-progress] [role="progressbar"]').getAttribute('aria-valuenow')).toBe('1');
    expect(c.querySelector('[data-glossary-study-reset]')).not.toBeNull();

    // Per-card Hide button masks the entry again without hiding everything else.
    act(() => c.querySelector('[data-glossary-hide-term="entry:proceso"]').click());
    expect(row.querySelector('[data-glossary-definition-text]')).toBeNull();
    expect(row.querySelector('[data-glossary-translation-text]')).toBeNull();

    // Reset clears marks and progress back to 0.
    act(() => c.querySelector('[data-glossary-study-reset]').click());
    expect(row.getAttribute('data-glossary-study-mark')).toBeNull();
    expect(c.querySelector('[data-glossary-study-progress] [role="progressbar"]').getAttribute('aria-valuenow')).toBe('0');
  });

  it('marks the active audio card and exact playing pane during playback', () => {
    const c = mount({ playingContentId: 'trans-0-English' });
    const row0 = c.querySelector('tr[data-glossary-entry-key="entry:proceso"]');
    const row1 = c.querySelector('tr[data-glossary-entry-key="entry:hipotesis"]');
    expect(row0.getAttribute('data-glossary-playing')).toBe('true');
    expect(row1.getAttribute('data-glossary-playing')).toBeNull();
    expect(row0.querySelector('td[data-glossary-term]').getAttribute('data-glossary-pane-playing')).toBeNull();
    expect(row0.querySelector('td[data-glossary-definition]').getAttribute('data-glossary-pane-playing')).toBeNull();
    expect(row0.querySelector('td[data-glossary-translation]').getAttribute('data-glossary-pane-playing')).toBe('true');
  });

  it('highlights search matches cleanly with mark elements while preserving exact textContent', () => {
    const c = mount({ glossarySearchTerm: 'proc' });
    const row = c.querySelector('tr[data-glossary-entry-key="entry:proceso"]');
    const termMarks = row.querySelectorAll('[data-glossary-term-text] mark[data-glossary-search-match]');
    const transMarks = row.querySelectorAll('[data-glossary-translation-text] mark[data-glossary-search-match]');
    expect(termMarks.length).toBeGreaterThan(0);
    expect(transMarks.length).toBeGreaterThan(0);
    expect(row.querySelector('[data-glossary-term-text]').textContent).toBe('proceso');
    expect(row.querySelector('[data-glossary-translation-text]').textContent).toBe(sampleData[0].translations.English);
  });

  it('supports bilingual captions, term audio, and gallery next/previous navigation inside the image lightbox', () => {
    const twoImages = sampleData.map((item) => ({ ...item, image: 'data:image/png;base64,AAAA' }));
    const c = mount({
      generatedContent: { id: 'g-gallery', type: 'glossary', config: { language: 'Spanish' }, data: twoImages },
      filteredGlossaryData: twoImages.map((item, i) => ({ ...item, _originalIdx: i })),
    });
    act(() => c.querySelector('[data-glossary-image-zoom="entry:proceso"]').click());
    const lightbox = c.querySelector('[data-glossary-image-lightbox="true"]');
    expect(lightbox.querySelector('[data-glossary-lightbox-speak]')).not.toBeNull();
    expect(lightbox.querySelector('[data-glossary-lightbox-translation="English"]')?.textContent).toContain('process');
    expect(lightbox.querySelector('[data-glossary-lightbox-counter]')?.textContent).toBe('1 / 2');

    act(() => lightbox.querySelector('[data-glossary-lightbox-next]').click());
    expect(lightbox.querySelector('#glossary-image-lightbox-title').textContent).toContain('hipótesis');
    expect(lightbox.querySelector('[data-glossary-lightbox-counter]')?.textContent).toBe('2 / 2');

    act(() => {
      lightbox.querySelector('[role="dialog"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    });
    expect(lightbox.querySelector('#glossary-image-lightbox-title').textContent).toContain('proceso');
    expect(lightbox.querySelector('[data-glossary-lightbox-counter]')?.textContent).toBe('1 / 2');
  });

  it('toggles between Comfortable and Compact glossary card density and persists the choice', () => {
    localStorage.removeItem('allo_glossary_density');
    try {
      const c = mount();
      const list = c.querySelector('[data-glossary-word-list]');
      const toggle = c.querySelector('[data-glossary-density-toggle]');
      expect(list.getAttribute('data-glossary-density')).toBe('comfortable');
      expect(toggle.getAttribute('aria-pressed')).toBe('false');

      act(() => toggle.click());
      expect(list.getAttribute('data-glossary-density')).toBe('compact');
      expect(toggle.getAttribute('aria-pressed')).toBe('true');
      expect(localStorage.getItem('allo_glossary_density')).toBe('compact');

      const remounted = mount();
      expect(remounted.querySelector('[data-glossary-word-list]').getAttribute('data-glossary-density')).toBe('compact');

      act(() => remounted.querySelector('[data-glossary-density-toggle]').click());
      expect(localStorage.getItem('allo_glossary_density')).toBe('comfortable');
    } finally {
      localStorage.removeItem('allo_glossary_density');
    }
  });

  it('harmonizes Interactive Flashcards with Reading Themes, displays bold bilingual back headwords, and supports keyboard navigation', () => {
    vi.useFakeTimers();
    try {
      const styleEl = document.getElementById('allo-glossary-hover-styles');
      const css = styleEl?.textContent || '';
      expect(css).toContain('[data-glossary-flashcard-dialog="true"] [data-flashcard-face="front"]');
      expect(css).toContain('[data-glossary-flashcard-dialog="true"] [data-flashcard-face="back"]');
      expect(css).toContain('button[data-flashcard-speech-btn="true"]');
      expect(css).toContain('[data-glossary-word-list][data-glossary-density="compact"]');

      const setFlashcardIndex = vi.fn();
      const setIsFlashcardFlipped = vi.fn();
      const c = mount({
        isInteractiveFlashcards: true,
        isFlashcardFlipped: true,
        flashcardIndex: 0,
        flashcardMode: 'standard',
        standardDeckLang: 'English',
        setFlashcardIndex,
        setIsFlashcardFlipped,
        setQuizSelectedOption: vi.fn(),
        setFlashcardFeedback: vi.fn(),
        setFlashcardScore: vi.fn(),
        setFlashcardOptions: vi.fn(),
        setIsFlashcardQuizMode: vi.fn(),
        setStandardDeckLang: vi.fn(),
      });

      const dialog = c.querySelector('[data-glossary-flashcard-dialog="true"]');
      expect(dialog).not.toBeNull();
      expect(dialog.querySelector('[data-flashcard-back-headword]')?.textContent).toBe('proceso');
      expect(dialog.querySelector('[data-flashcard-back-trans-term]')?.textContent).toBe('process');
      expect(dialog.querySelector('[data-flashcard-face="back"] [data-flashcard-translation-text]')?.textContent).toBe(
        'A series of actions or steps taken in order to achieve a particular end.'
      );
      expect(dialog.querySelector('[data-flashcard-action-bar="true"]')).not.toBeNull();
      expect(dialog.querySelector('[data-flashcard-progress-dots="true"]')).not.toBeNull();

      // ArrowRight advances to the next card; Space on the dialog container flips it.
      act(() => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      });
      act(() => { vi.advanceTimersByTime(200); });
      expect(setFlashcardIndex).toHaveBeenCalledWith(1);

      act(() => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
      });
      expect(setIsFlashcardFlipped).toHaveBeenCalledWith(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('emits zero console.error or React warnings across list, compact, self-test, lightbox, edit, and flashcard modes', () => {
    const errors = [];
    const warns = [];
    const errSpy = vi.spyOn(console, 'error').mockImplementation((...args) => errors.push(args.join(' ')));
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation((...args) => warns.push(args.join(' ')));
    const mountClean = (extra = {}) => {
      const container = document.createElement('div');
      document.body.append(container);
      const root = ReactDOMClient.createRoot(container);
      const props = glossaryMediaProps({
        generatedContent: { id: 'g-audit', type: 'glossary', config: { language: 'Spanish' }, data: sampleData },
        filteredGlossaryData: sampleData.map((item, i) => ({ ...item, _originalIdx: i })),
        displayLanguages: ['English'],
        selectedLanguages: ['English'],
        setFlashcardIndex: vi.fn(),
        setIsFlashcardFlipped: vi.fn(),
        setQuizSelectedOption: vi.fn(),
        setFlashcardFeedback: vi.fn(),
        setFlashcardScore: vi.fn(),
        setFlashcardOptions: vi.fn(),
        setIsFlashcardQuizMode: vi.fn(),
        setStandardDeckLang: vi.fn(),
        ...extra,
      });
      act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props)));
      cleanups.push(() => { act(() => root.unmount()); container.remove(); });
      return container;
    };
    try {
      const c = mountClean({ glossarySearchTerm: 'proc', playingContentId: 'def-0' });
      act(() => c.querySelector('[data-glossary-density-toggle]').click());
      act(() => c.querySelector('[data-glossary-image-zoom="entry:proceso"]').click());
      act(() => c.querySelector('[data-glossary-inline-study]').click());
      mountClean({ isEditingGlossary: true, canEditGlossary: true });
      mountClean({ isInteractiveFlashcards: true, isFlashcardFlipped: false, standardDeckLang: 'English' });
      mountClean({ isInteractiveFlashcards: true, isFlashcardFlipped: true, standardDeckLang: 'English' });
      mountClean({ isInteractiveFlashcards: true, isFlashcardFlipped: true, flashcardMode: 'language', flashcardLang: 'English' });
      mountClean({ isInteractiveFlashcards: true, isFlashcardFlipped: true, isFlashcardQuizMode: true, flashcardOptions: [sampleData[0].def, sampleData[1].def] });
      expect(errors).toEqual([]);
      expect(warns).toEqual([]);
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('prevents Self-test spoiler leaks on Word roots, collapses view-mode thead, aligns RTL translation rows, and themes Phonics popups', () => {
    const withRoots = [
      {
        ...sampleData[0],
        etymology: 'From Latin processus, meaning forward movement.',
        roots: [{ root: 'pro-', lang: 'Latin', meaning: 'forward' }],
      },
      sampleData[1],
    ];
    const c = mount({
      generatedContent: { id: 'g-edge', type: 'glossary', config: { language: 'Spanish' }, data: withRoots },
      filteredGlossaryData: withRoots.map((item, i) => ({ ...item, _originalIdx: i })),
      displayLanguages: ['English', 'Arabic'],
      selectedLanguages: ['English', 'Arabic'],
      phonicsData: {
        word: 'photosynthesis',
        x: 100,
        y: 100,
        data: { phoneticSpelling: 'foh-toh-SIN-thuh-sis', ipa: '/ˌfoʊ.toʊˈsɪn.θə.sɪs/', syllables: ['pho', 'to', 'syn', 'the', 'sis'] },
      },
    });

    // View-mode thead is marked collapsed on screen; Phonics popup has solid-surface marker.
    expect(c.querySelector('thead').getAttribute('data-glossary-thead-visible')).toBe('false');
    expect(c.querySelector('[data-glossary-phonics-popup="true"]')).not.toBeNull();
    expect(c.querySelectorAll('[data-glossary-phonics-popup="true"] [data-phonics-panel="true"]').length).toBeGreaterThanOrEqual(3);

    // Arabic translation flex wrapper uses dir="rtl" so text starts flush right and audio sits at logical end.
    const transCells = [...c.querySelectorAll('tr[data-glossary-entry-key="entry:proceso"] td[data-glossary-translation]')];
    expect(transCells[0].querySelector('[data-glossary-translation-text]').parentElement.getAttribute('dir')).toBe('ltr');
    expect(transCells[1].querySelector('[data-glossary-translation-text]').parentElement.getAttribute('dir')).toBe('rtl');

    // Definition Word roots disclosure is visible before Self-test, hidden while unrevealed, and returns after reveal.
    expect(c.querySelector('[data-help-key="glossary_etymology_info"]')).not.toBeNull();
    act(() => c.querySelector('[data-glossary-inline-study]').click());
    expect(c.querySelector('[data-help-key="glossary_etymology_info"]')).toBeNull();
    act(() => c.querySelector('[data-glossary-reveal-term="entry:proceso"]').click());
    expect(c.querySelector('[data-help-key="glossary_etymology_info"]')).not.toBeNull();

    // Edit mode keeps thead visible for the bulk-select checkbox.
    const editC = mount({ isEditingGlossary: true, canEditGlossary: true });
    expect(editC.querySelector('thead').getAttribute('data-glossary-thead-visible')).toBe('true');

    // CSS includes Phonics/image-dialog solid surfaces, collapsed view thead, and dimmed quiz contrast.
    const css = document.getElementById('allo-glossary-hover-styles')?.textContent || '';
    expect(css).toContain('[data-glossary-phonics-popup="true"]');
    expect(css).toContain('dialog[data-glossary-image-dialog="true"]');
    expect(css).toContain('thead[data-glossary-thead-visible="false"]');
    expect(css).toContain('[data-flashcard-quiz-state="dimmed"]{opacity:1 !important;border-style:dashed !important;}');
    expect(css).toContain('.theme-contrast [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-option]{background-color:#000000 !important;color:#ffff00 !important;');
    expect(css).toContain('button[data-flashcard-quiz-option] span{color:inherit !important;}');
  });

  it('formats bold translated headwords, RTL direction, and print row guards in offline Study Sheet HTML without spoiling Self-Quiz HTML', () => {
    const studyHtml = window.AlloModules.GlossaryView.helpers.glossaryBuildStudySheetHtml({
      title: 'Bilingual Study Sheet',
      items: sampleData,
      selfCheck: false,
    });
    // 674ad195a5: the policy also allows data: images (and closes object-src).
    expect(studyHtml).toContain("default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; object-src 'none';");
    expect(studyHtml).toContain('tr{break-inside:avoid;page-break-inside:avoid}');
    // 2026-12-10: the translated word sits under the English word, marked in its own language and direction.
    expect(studyHtml).toMatch(/<strong[^>]* dir="ltr">process<\/strong>/);
    expect(studyHtml).toMatch(/<strong lang="ar" dir="rtl">عملية<\/strong>/);
    expect(studyHtml).not.toMatch(/<strong[^>]*>https:?<\/strong>/);

    const quizHtml = window.AlloModules.GlossaryView.helpers.glossaryBuildStudySheetHtml({
      title: 'Bilingual Self-Quiz',
      items: sampleData,
      selfCheck: true,
    });
    expect(quizHtml).toContain('Spoiler-Free Self-Quiz');
    expect(quizHtml).not.toContain('A series of actions');
    expect(quizHtml).not.toContain('عملية');
  });

  it('supports Flashcard Shuffle, P audio shortcut, Round Summary mastery meter, and Self-test mastery celebration', () => {
    vi.useFakeTimers();
    try {
      const setFlashcardIndex = vi.fn();
      const handleCardAudioSequence = vi.fn();
      const launchInteractiveFlashcards = vi.fn();

      // 1. Flashcard Shuffle & P shortcut
      const fc = mount({
        isInteractiveFlashcards: true,
        flashcardIndex: 0,
        flashcardMode: 'standard',
        setFlashcardIndex,
        handleCardAudioSequence,
        setIsFlashcardFlipped: vi.fn(),
        setQuizSelectedOption: vi.fn(),
        setFlashcardFeedback: vi.fn(),
        setFlashcardScore: vi.fn(),
        setFlashcardOptions: vi.fn(),
        setIsFlashcardQuizMode: vi.fn(),
        setStandardDeckLang: vi.fn(),
      });
      const shuffleBtn = fc.querySelector('[data-flashcard-shuffle="true"]');
      expect(shuffleBtn).not.toBeNull();
      expect(shuffleBtn.getAttribute('aria-pressed')).toBe('false');
      act(() => shuffleBtn.click());
      expect(shuffleBtn.getAttribute('aria-pressed')).toBe('true');
      expect(setFlashcardIndex).toHaveBeenCalledWith(1);
      act(() => shuffleBtn.click());
      expect(shuffleBtn.getAttribute('aria-pressed')).toBe('false');
      expect(setFlashcardIndex).toHaveBeenCalledWith(0);

      const dialog = fc.querySelector('[data-glossary-flashcard-dialog="true"]');
      act(() => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', bubbles: true, cancelable: true }));
      });
      expect(handleCardAudioSequence).toHaveBeenCalledTimes(1);

      // 2. Round Summary mastery progress bar & 100% mastered badge
      const summaryView = mount({
        isInteractiveFlashcards: true,
        flashcardIndex: 1,
        flashcardMode: 'standard',
        setFlashcardIndex: vi.fn(),
        setIsFlashcardFlipped: vi.fn(),
        setQuizSelectedOption: vi.fn(),
        setFlashcardFeedback: vi.fn(),
        setFlashcardScore: vi.fn(),
        setFlashcardOptions: vi.fn(),
        setIsFlashcardQuizMode: vi.fn(),
        setStandardDeckLang: vi.fn(),
      });
      act(() => summaryView.querySelector('[data-help-key="flashcard_next"]').click());
      const summaryBar = summaryView.querySelector('[data-flashcard-summary-progress="true"] [role="progressbar"]');
      expect(summaryBar).not.toBeNull();
      expect(summaryBar.getAttribute('aria-valuemax')).toBe('2');
      expect(summaryView.querySelectorAll('[data-flashcard-summary-stat]')).toHaveLength(3);

      // 3. Self-test mastery celebration banner & Flashcards handoff
      const st = mount({ launchInteractiveFlashcards });
      act(() => st.querySelector('[data-glossary-inline-study]').click());
      act(() => st.querySelector('[data-glossary-reveal-all]').click());
      act(() => st.querySelector('[data-glossary-mark-got-it="entry:proceso"]').click());
      expect(st.querySelector('[data-glossary-study-complete="true"]')).toBeNull();
      act(() => st.querySelector('[data-glossary-mark-got-it="entry:hipotesis"]').click());
      const complete = st.querySelector('[data-glossary-study-complete="true"]');
      expect(complete).not.toBeNull();
      expect(complete.textContent).toContain('You marked all 2 words familiar.');
      act(() => complete.querySelector('[data-glossary-study-launch-flashcards="true"]').click());
      expect(launchInteractiveFlashcards).toHaveBeenCalledWith('standard');
    } finally {
      vi.useRealTimers();
    }
  });

  it('themes inline Word Search grid cells and shows progress bar + completion banner when solved', () => {
    const wsData = {
      grid: [
        ['C', 'A', 'T'],
        ['X', 'Y', 'Z'],
      ],
      words: ['CAT'],
      wordLocations: { CAT: ['0-0', '0-1', '0-2'] },
      solutions: ['0-0', '0-1', '0-2'],
      isRtl: false,
    };
    const c = mount({ gameMode: 'wordsearch', gameData: wsData });
    const ws = c.querySelector('[data-glossary-word-search="true"]');
    expect(ws).not.toBeNull();
    expect(ws.querySelector('[data-ws-progress="true"][role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('0');
    expect(ws.querySelector('[data-ws-complete="true"]')).toBeNull();
    expect(ws.querySelector('#word-search-cell-0-0').getAttribute('data-ws-state')).toBe('idle');

    // Click first and last letter of CAT to solve it.
    act(() => ws.querySelector('#word-search-cell-0-0').click());
    expect(ws.querySelector('#word-search-cell-0-0').getAttribute('data-ws-state')).toBe('path');
    act(() => ws.querySelector('#word-search-cell-0-2').click());
    expect(ws.querySelector('#word-search-cell-0-0').getAttribute('data-ws-state')).toBe('found');
    expect(ws.querySelector('[data-ws-word-found="true"]')?.textContent).toContain('CAT');
    expect(ws.querySelector('[data-ws-complete="true"]')?.textContent).toContain('All 1 words found!');

    const css = document.getElementById('allo-glossary-hover-styles')?.textContent || '';
    expect(css).toContain('[data-glossary-word-search="true"] [data-ws-state="found"]');
    expect(css).toContain('[data-glossary-word-list] [role="toolbar"]');
  });

  it('supports / quick search focus, Copy word list, Flashcard 1/2 and Quiz 1-4 shortcuts, Lightbox def audio + example, and smart Self-test empty states', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn(() => Promise.resolve());
    const origClipboard = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    try {
      const withExample = [
        { ...sampleData[0], example: 'El proceso de fotosíntesis produce oxígeno.' },
        sampleData[1],
      ];
      const handleSpeak = vi.fn();
      const c = mount({
        generatedContent: { id: 'g-w6', type: 'glossary', config: { language: 'Spanish' }, data: withExample },
        filteredGlossaryData: withExample.map((item, i) => ({ ...item, _originalIdx: i })),
        handleSpeak,
      });

      // 1. Pressing '/' focuses the glossary search input cleanly.
      const searchInput = c.querySelector('input[type="search"]');
      expect(document.activeElement).not.toBe(searchInput);
      act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true }));
      });
      expect(document.activeElement).toBe(searchInput);

      // 2. Copy word list inside Tools/Practice panel copies formatted bilingual plain text.
      act(() => c.querySelector('[data-glossary-tools-toggle]').click());
      const copyBtn = c.querySelector('[data-glossary-copy-list="true"]');
      expect(copyBtn).not.toBeNull();
      await act(async () => { copyBtn.click(); });
      expect(writeText).toHaveBeenCalledTimes(1);
      const copied = writeText.mock.calls[0][0];
      // The headword line carries part of speech / syllables / phonetics, but not the tier (dropped in e2aed17cf4).
      expect(copied).toContain('proceso — Una serie de pasos');
      expect(copied).not.toContain('(Academic)');
      expect(copied).toContain('El proceso de fotosíntesis produce oxígeno.');
      expect(copied).toContain('English: process: A series of actions');
      expect(c.querySelector('[data-glossary-copy-status="true"]')?.textContent).toContain('Copied 2 words');

      // 3. Lightbox shows definition audio button and example sentence.
      act(() => c.querySelector('[data-glossary-image-zoom="entry:proceso"]').click());
      const lb = c.querySelector('[data-glossary-image-lightbox="true"]');
      expect(lb.querySelector('[data-glossary-lightbox-example]')?.textContent).toContain('El proceso de fotosíntesis');
      const lbDefSpeak = lb.querySelector('[data-glossary-lightbox-speak-def]');
      expect(lbDefSpeak).not.toBeNull();
      act(() => lbDefSpeak.click());
      expect(handleSpeak).toHaveBeenCalled();
      act(() => lb.querySelector('button[aria-label="common.close"]').click());

      // 4. Smart Self-test empty filter message when all words are mastered and Review again is selected.
      act(() => c.querySelector('[data-glossary-inline-study]').click());
      act(() => c.querySelector('[data-glossary-reveal-all]').click());
      act(() => c.querySelector('[data-glossary-mark-got-it="entry:proceso"]').click());
      act(() => c.querySelector('[data-glossary-mark-got-it="entry:hipotesis"]').click());
      act(() => c.querySelector('[data-glossary-study-filter="review"]').click());
      expect(c.querySelector('[data-glossary-study-empty="true"]')?.textContent).toContain('You marked every word familiar');

      // 5. Flashcard 1/2 rating in Flip mode & 1-4 selection in Quiz mode.
      const setFlashcardIndex = vi.fn();
      const fcFlip = mount({
        isInteractiveFlashcards: true,
        flashcardIndex: 0,
        flashcardMode: 'standard',
        setFlashcardIndex,
        setIsFlashcardFlipped: vi.fn(),
        setQuizSelectedOption: vi.fn(),
        setFlashcardFeedback: vi.fn(),
        setFlashcardScore: vi.fn(),
        setFlashcardOptions: vi.fn(),
        setIsFlashcardQuizMode: vi.fn(),
        setStandardDeckLang: vi.fn(),
      });
      act(() => {
        fcFlip.querySelector('[data-glossary-flashcard-dialog="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true }));
      });
      act(() => { vi.advanceTimersByTime(200); });
      expect(setFlashcardIndex).toHaveBeenCalledWith(1);

      const handleQuizOptionClick = vi.fn();
      const fcQuiz = mount({
        isInteractiveFlashcards: true,
        isFlashcardQuizMode: true,
        isFlashcardFlipped: true,
        flashcardIndex: 0,
        flashcardOptions: [sampleData[0].def, sampleData[1].def],
        flashcardCorrectAnswer: (item) => item.def,
        handleQuizOptionClick,
        setFlashcardIndex: vi.fn(),
        setIsFlashcardFlipped: vi.fn(),
        setQuizSelectedOption: vi.fn(),
        setFlashcardFeedback: vi.fn(),
        setFlashcardScore: vi.fn(),
        setFlashcardOptions: vi.fn(),
        setIsFlashcardQuizMode: vi.fn(),
        setStandardDeckLang: vi.fn(),
      });
      act(() => {
        fcQuiz.querySelector('[data-glossary-flashcard-dialog="true"]').dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
      });
      expect(handleQuizOptionClick).toHaveBeenCalledTimes(1);
      expect(handleQuizOptionClick.mock.calls[0][1]).toBe(sampleData[1].def);

      // 6. Health Check & Edit panels override light gradients cleanly in Reading Themes and Dark mode.
      const css = document.getElementById('allo-glossary-hover-styles')?.textContent || '';
      expect(css).toContain('[data-help-key="glossary_health_check"]');
      expect(css).toContain('background-image:none !important');
    } finally {
      Object.defineProperty(navigator, 'clipboard', { value: origClipboard, configurable: true });
      vi.useRealTimers();
    }
  });

  it('uses a uniform image-synced left rail, opens Word roots by default in comfortable mode (collapsing in compact), unifies eyebrow labels, aligns single-audio buttons, and resolves simple -s plural syllables', () => {
    const prevSyl = window.AlloModules?.SyllableTableEn;
    const prevStress = window.AlloModules?.SyllableStressEn;
    const prevIcons = window.AlloIcons;
    localStorage.removeItem('allo_glossary_density');
    try {
      window.AlloIcons = { ...(prevIcons || {}), Volume2: (p) => React.createElement('svg', { 'data-icon': 'volume2', ...p }) };
      new Function(readFileSync('syllable_table_en.js', 'utf8'))();
      new Function(readFileSync('syllable_stress_en.js', 'utf8'))();
      const entries = [
        {
          entryId: 'adapt',
          term: 'adaptation',
          def: 'A specific body part or feature that helps a living thing survive.',
          tier: 'Academic',
          pos: 'noun',
          image: 'data:image/png;base64,AAAA',
          example: 'A polar bear has thick white fur as an adaptation.',
          etymology: 'From Latin adaptare (to fit to), from ad- (to) + aptare (to fit).',
          etymologyByLang: {
            English: 'From Latin adaptare (to fit to), from ad- (to) + aptare (to fit).',
            Spanish: 'Del latín adaptare (ajustar).',
          },
          roots: [{ root: 'aptare', lang: 'Latin', meaning: 'to fit' }],
          translations: { Spanish: 'adaptación: Un rasgo que ayuda a sobrevivir.' },
        },
        {
          entryId: 'herb',
          term: 'herbivores',
          def: 'Animals that feed only on plants.',
          tier: 'Domain-Specific',
          pos: 'noun',
          image: 'data:image/png;base64,AAAA',
          example: 'Rabbits are herbivores that eat plants.',
          etymology: 'From Latin herba (plant) + vorare (to eat).',
          roots: [{ root: 'herba', lang: 'Latin', meaning: 'plant' }],
          translations: { Spanish: 'herbívoros: Animales que comen solo plantas.' },
        },
      ];

      const c = mount({
        generatedContent: { id: 'g-refine', type: 'glossary', language: 'English', data: entries },
        filteredGlossaryData: entries.map((item, i) => ({ ...item, _originalIdx: i })),
        displayLanguages: [],
        selectedLanguages: [],
        glossaryImageSize: 192,
      });

      const list = c.querySelector('[data-glossary-word-list]');
      expect(list.style.getPropertyValue('--allo-glossary-img-size')).toBe('192px');

      const css = document.getElementById('allo-glossary-hover-styles')?.textContent || '';
      expect(css).not.toContain('minmax(220px,max-content)');
      expect(css).not.toContain('minmax(160px,max-content)');
      expect(css).toContain('clamp(296px,calc(var(--allo-glossary-img-size,192px) + 108px),368px) minmax(0,1fr)');
      expect(css).toContain('[data-glossary-section-label]');
      expect(css).toContain('[data-glossary-single-audio="true"]{margin-inline-end:2.875rem;}');
      expect(css).toContain('padding-bottom:5rem;');

      // Primary Word roots are expanded by default in comfortable mode, with readable non-italic prose and root audio cue.
      const primaryDetails = [...c.querySelectorAll('details[data-glossary-etymology-read="true"]')];
      expect(primaryDetails).toHaveLength(2);
      expect(primaryDetails.every((el) => el.open)).toBe(true);
      const firstProse = primaryDetails[0].querySelector('p');
      expect(firstProse.classList.contains('text-sm')).toBe(true);
      expect(firstProse.classList.contains('italic')).toBe(false);
      expect(primaryDetails[0].querySelector('[data-glossary-etymology-speak="true"]')?.getAttribute('data-glossary-single-audio')).toBe('true');
      expect(primaryDetails[0].querySelector('[data-glossary-root-chip="true"] svg')).not.toBeNull();

      // Example sentence eyebrow label strips trailing colon and aligns its single audio button.
      const exLabel = c.querySelector('[data-glossary-example-sentence] [data-glossary-section-label="true"]');
      expect(exLabel).not.toBeNull();
      expect(exLabel.textContent.trim().endsWith(':')).toBe(false);
      expect(c.querySelector('[data-glossary-example-sentence] button')?.getAttribute('data-glossary-single-audio')).toBe('true');

      // Plural -s syllable fallback resolves herbivores -> her·biv·ores with stress on her.
      const herbRow = c.querySelector('tr[data-glossary-entry-key="entry:herb"]');
      const herbSyl = herbRow.querySelector('[data-glossary-syllables]');
      expect(herbSyl?.textContent).toBe('her·biv·ores');
      expect(herbSyl?.querySelector('[data-glossary-stressed="true"]')?.textContent).toBe('her');

      // Toggling Compact mode collapses Word roots by default; toggling back re-opens them.
      act(() => c.querySelector('[data-glossary-density-toggle]').click());
      expect([...c.querySelectorAll('details[data-glossary-etymology-read="true"]')].every((el) => !el.open)).toBe(true);
      act(() => c.querySelector('[data-glossary-density-toggle]').click());
      expect([...c.querySelectorAll('details[data-glossary-etymology-read="true"]')].every((el) => el.open)).toBe(true);

      // Bilingual (1 translation) keeps translation Word roots open; multi-language collapses translation roots by default.
      const bilingual = mount({
        generatedContent: { id: 'g-bi', type: 'glossary', language: 'English', data: entries },
        filteredGlossaryData: entries.map((item, i) => ({ ...item, _originalIdx: i })),
        displayLanguages: ['Spanish'],
        selectedLanguages: ['Spanish'],
      });
      expect(bilingual.querySelector('td[data-glossary-translation] details[data-glossary-etymology-read="true"]')?.open).toBe(true);

      const multi = mount({
        generatedContent: { id: 'g-multi', type: 'glossary', language: 'English', data: entries },
        filteredGlossaryData: entries.map((item, i) => ({ ...item, _originalIdx: i })),
        displayLanguages: ['Spanish', 'French'],
        selectedLanguages: ['Spanish', 'French'],
      });
      expect(multi.querySelector('td[data-glossary-translation] details[data-glossary-etymology-read="true"]')?.open).toBe(false);

      // UI string clarifies Phonics vs Read Aloud speaker.
      const ui = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
      expect(ui.glossary.pronounce_term).toBe('Phonics');
      expect(ui.glossary.label_tier2).toBe('Academic');
      expect(ui.glossary.label_tier3).toBe('Subject');
      expect(ui.glossary.edit_tier_academic).toBe('Academic vocabulary');
      expect(ui.glossary.edit_tier_domain).toBe('Subject vocabulary');
    } finally {
      localStorage.removeItem('allo_glossary_density');
      if (prevIcons === undefined) delete window.AlloIcons; else window.AlloIcons = prevIcons;
      if (window.AlloModules) {
        if (prevSyl === undefined) delete window.AlloModules.SyllableTableEn; else window.AlloModules.SyllableTableEn = prevSyl;
        if (prevStress === undefined) delete window.AlloModules.SyllableStressEn; else window.AlloModules.SyllableStressEn = prevStress;
      }
    }
  });

  it('places Self-test actions after Word roots, suppresses redundant language sub-labels, spans odd multilingual rows, declutters Edit mode, upgrades Flashcard/Lightbox parity, and normalizes root chip aliases', () => {
    const prevIcons = window.AlloIcons;
    const prevSyl = window.AlloModules?.SyllableTableEn;
    try {
      window.AlloIcons = {
        ...(prevIcons || {}),
        Volume2: (p) => React.createElement('svg', { 'data-icon': 'volume2', ...p }),
        FileText: (p) => React.createElement('svg', { 'data-icon': 'filetext', ...p }),
        ListChecks: (p) => React.createElement('svg', { 'data-icon': 'listchecks', ...p }),
        Copy: (p) => React.createElement('svg', { 'data-icon': 'copy', ...p }),
        ArrowDown: (p) => React.createElement('svg', { 'data-icon': 'arrowdown', ...p }),
      };
      new Function(readFileSync('syllable_table_en.js', 'utf8'))();
      const entries = [
        {
          entryId: 'adapt',
          term: 'adaptation',
          def: 'A specific body part or feature that helps a living thing survive.',
          tier: 'Academic',
          pos: 'noun',
          image: 'data:image/png;base64,AAAA',
          example: 'A polar bear has thick white fur as an adaptation.',
          etymology: 'From Latin adaptare (to fit to).',
          etymologyByLang: {
            English: 'From Latin adaptare (to fit to).',
            Spanish: 'Del latín adaptare (ajustar).',
          },
          roots: [{ root: 'aptare', lang: 'Latin', meaning: 'to fit', related: ['adapt', 'aptitude'] }],
          translations: {
            Spanish: 'adaptación: Un rasgo que ayuda a sobrevivir.',
            Arabic: 'التكيّف: سمة تساعد الكائن الحي على البقاء.',
          },
        },
        {
          entryId: 'photo',
          term: 'photosynthesis',
          def: 'How plants make food using sunlight.',
          tier: 'Domain-Specific',
          pos: 'noun',
          translations: {
            Spanish: 'fotosíntesis: Cómo las plantas producen alimento.',
            Arabic: 'التمثيل الضوئي: كيف تصنع النباتات غذاءها.',
          },
        },
      ];

      // 1. Multilingual + RTL spanning, redundant ENGLISH suppression, sr-only mobile hint, and clean Practice Mode buttons
      const multi = mount({
        generatedContent: { id: 'g-w2', type: 'glossary', language: 'English', data: entries },
        filteredGlossaryData: entries.map((item, i) => ({ ...item, _originalIdx: i })),
        displayLanguages: ['Spanish', 'Arabic'],
        selectedLanguages: ['Spanish', 'Arabic'],
        isRtlLang: (l) => l === 'Arabic',
      });
      const adaptRow = multi.querySelector('tr[data-glossary-entry-key="entry:adapt"]');
      const etyDiv = adaptRow.querySelector('details[data-glossary-etymology-read="true"] > div');
      expect(etyDiv.textContent).not.toMatch(/^\s*English\b/i);
      const transCells = [...adaptRow.querySelectorAll('td[data-glossary-translation]')];
      expect(transCells[0].getAttribute('data-glossary-trans-span')).toBeNull();
      expect(transCells[1].getAttribute('data-glossary-trans-span')).toBe('full');
      expect(transCells[1].getAttribute('data-glossary-trans-dir')).toBe('rtl');
      expect(multi.querySelector('#glossary-table-layout-hint')?.classList.contains('sr-only')).toBe(true);

      act(() => multi.querySelector('[data-glossary-tools-toggle]').click());
      const studyBtn = multi.querySelector('[data-glossary-download-study="true"]');
      const quizBtn = multi.querySelector('[data-glossary-download-selfquiz="true"]');
      const copyBtn = multi.querySelector('[data-glossary-copy-list="true"]');
      expect(studyBtn.textContent.trim()).toBe('Study Sheet');
      expect(quizBtn.textContent.trim()).toBe('Download Self-Quiz');
      expect(copyBtn.textContent.trim()).toBe('Copy word list');
      expect(studyBtn.querySelector('svg[data-icon="filetext"]')).not.toBeNull();
      expect(quizBtn.querySelector('svg[data-icon="listchecks"]')).not.toBeNull();
      expect(copyBtn.querySelector('svg[data-icon="copy"]')).not.toBeNull();

      // 2. Self-test rating buttons appear AFTER Word roots (footer order)
      act(() => multi.querySelector('[data-glossary-inline-study]').click());
      act(() => multi.querySelector('[data-glossary-reveal-term="entry:adapt"]').click());
      const etyEl = adaptRow.querySelector('details[data-glossary-etymology-read="true"]');
      const studyActions = adaptRow.querySelector('[data-glossary-study-actions]');
      expect(studyActions).not.toBeNull();
      expect(!!(etyEl.compareDocumentPosition(studyActions) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);

      // 3. Edit mode places reorder controls inside td[data-glossary-selection] and omits scroll emoji
      const editView = mount({
        generatedContent: { id: 'g-edit2', type: 'glossary', language: 'English', data: entries },
        filteredGlossaryData: entries.map((item, i) => ({ ...item, _originalIdx: i })),
        displayLanguages: ['Spanish'],
        selectedLanguages: ['Spanish'],
        isEditingGlossary: true,
        canEditGlossary: true,
        handleMoveGlossaryItem: vi.fn(),
      });
      const editRow = editView.querySelector('tr[data-glossary-entry-key="entry:adapt"]');
      expect(editRow.querySelector('td[data-glossary-selection] [data-glossary-move="up"]')).not.toBeNull();
      expect(editRow.querySelector('td[data-glossary-selection] [data-glossary-move="down"]')).not.toBeNull();
      expect(editRow.querySelector('[data-glossary-term-actions] [data-glossary-move]')).toBeNull();
      expect(editRow.querySelector('[data-glossary-etymology-editor] summary')?.textContent).not.toContain('📜');

      // 4. Flashcard back renders root chips + audio icon on Word roots without scroll emoji; Lightbox renders details & etymology
      const fc = mount({
        generatedContent: { id: 'g-fc2', type: 'glossary', language: 'English', data: entries },
        filteredGlossaryData: entries.map((item, i) => ({ ...item, _originalIdx: i })),
        displayLanguages: ['Spanish'],
        selectedLanguages: ['Spanish'],
        isInteractiveFlashcards: true,
        isFlashcardFlipped: true,
        flashcardIndex: 0,
        flashcardMode: 'standard',
        standardDeckLang: 'Spanish',
        setFlashcardIndex: vi.fn(),
        setIsFlashcardFlipped: vi.fn(),
        setQuizSelectedOption: vi.fn(),
        setFlashcardFeedback: vi.fn(),
        setFlashcardScore: vi.fn(),
        setFlashcardOptions: vi.fn(),
        setIsFlashcardQuizMode: vi.fn(),
        setStandardDeckLang: vi.fn(),
      });
      const fcBack = fc.querySelector('[data-flashcard-face="back"]');
      expect(fcBack.textContent).not.toContain('📜');
      expect(fcBack.querySelectorAll('[data-flashcard-root-chip="true"]')).toHaveLength(1);
      expect(fcBack.querySelector('[data-flashcard-roots="true"]')?.textContent).toContain('aptare');
      expect(fcBack.querySelector('[data-flashcard-roots="true"]')?.textContent).toContain('aptitude');

      // Lightbox shows syllables/POS and Word roots when revealed
      const lbHost = mount({
        generatedContent: { id: 'g-lb2', type: 'glossary', language: 'English', data: entries },
        filteredGlossaryData: entries.map((item, i) => ({ ...item, _originalIdx: i })),
        displayLanguages: ['Spanish'],
        selectedLanguages: ['Spanish'],
      });
      act(() => lbHost.querySelector('[data-glossary-image-zoom="entry:adapt"]').click());
      const lb = lbHost.querySelector('[data-glossary-image-lightbox="true"]');
      expect(lb.querySelector('[data-glossary-details]')?.textContent).toContain('ad·ap·ta·tion');
      expect(lb.querySelector('[data-glossary-lightbox-etymology="true"]')?.textContent).toContain('From Latin adaptare');
      expect(lb.querySelector('[data-glossary-lightbox-etymology="true"]')?.textContent).toContain('aptare');

      // 5. Dispatcher normalizes root field aliases (language/gloss) and string-formatted roots cleanly
      const dispSrc = readFileSync('generate_dispatcher_source.jsx', 'utf8');
      const dispHarness = new Function(dispSrc.slice(0, indexOfOrThrow(dispSrc, 'const handleGenerate')) + '\nreturn { normalizeGlossaryTerms, parseWordListGlossary };')();
      const normalized = dispHarness.normalizeGlossaryTerms([
        {
          term: 'adaptation',
          def: 'A trait helping survival.',
          tier: 'Academic',
          roots: [
            { root: 'aptare', language: 'Latin', gloss: 'to fit', related: ['adapt'] },
            'ad- (Latin: to, toward)',
          ],
        },
      ], '');
      expect(normalized[0].roots).toEqual([
        { root: 'aptare', lang: 'Latin', meaning: 'to fit', related: ['adapt'] },
        { root: 'ad-', lang: 'Latin', meaning: 'to, toward' },
      ]);
    } finally {
      if (prevIcons === undefined) delete window.AlloIcons; else window.AlloIcons = prevIcons;
      if (window.AlloModules) {
        if (prevSyl === undefined) delete window.AlloModules.SyllableTableEn; else window.AlloModules.SyllableTableEn = prevSyl;
      }
    }
  });
});
