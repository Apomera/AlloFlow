import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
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
    expect(css).toContain('@media print{[data-glossary-word-list] tbody>tr{break-inside:avoid;page-break-inside:avoid;}}');
    expect(css).toContain('var(--allo-rt-surface-hover)');
    expect(css).toContain('[data-glossary-tier-badge]');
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
});
