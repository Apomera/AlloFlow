// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

const read = (f) => readFileSync(resolve(f), 'utf8');
const roots = [];

function mount(Component, props) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  roots.push(root);
  act(() => root.render(React.createElement(Component, props)));
  return { host, rerender: (p) => act(() => root.render(React.createElement(Component, p))) };
}

const t = (key, opts) => (opts && opts.defaultValue) || key;

beforeAll(() => {
  globalThis.React = window.React = React;
  globalThis.ReactDOM = window.ReactDOM = require(resolve('desktop/web-app/node_modules/react-dom'));
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const noopIcon = (p) => React.createElement('span', { 'aria-hidden': 'true', className: p && p.className });
  window.AlloIcons = new Proxy({}, { get: () => noopIcon });
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloT = t;
  new Function('window', read('quiz_mode_strategies.js'))(window);
  for (const file of [
    'view_glossary_module.js',
    'view_word_sounds_preview_module.js',
    'view_quiz_module.js',
  ]) {
    new Function(read(file))();
  }
});

afterEach(() => {
  roots.splice(0).forEach((root) => act(() => root.unmount()));
  document.body.innerHTML = '';
  delete window.__alloOpenReadingSettings;
  delete window.__alloOpenWordPractice;
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

describe('Wave B: Glossary clarity fixes', () => {
  it('registers clear English strings in ui_strings.js and fixes Flashcard Edit Drawer & Quiz toggle labels', () => {
    const uiStrings = JSON.parse(read('ui_strings.js'));
    expect(uiStrings.glossary.vocab_tier_label).toBe('Vocabulary tier');
    expect(uiStrings.glossary.open_in_glossary).toBe('Show in glossary');
    expect(uiStrings.flashcards.quiz_mode_on).toBe('Self-quiz: On');
    expect(uiStrings.flashcards.quiz_mode_off).toBe('Self-quiz: Off');

    const src = read('view_glossary_source.jsx');
    expect(src).toContain("glossaryText('glossary.vocab_tier_label', 'Vocabulary tier')");
    expect(src).toContain("glossaryText('glossary.open_in_glossary', 'Show in glossary')");
    expect(src).toContain("glossaryText('flashcards.quiz_mode_on', 'Self-quiz: On')");
    expect(src).toContain("glossaryText('flashcards.quiz_mode_off', 'Self-quiz: Off')");
    expect(src).toContain('data-glossary-shared-scope-note="true"');
  });

  it('highlights open Games/More tools sub-panels and shows shared filtered word-pool note', () => {
    const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');
    const glossaryProps = glossaryMediaProps({
      t,
      isTeacherMode: true,
      isEditingGlossary: false,
      glossaryFilter: 'all',
      glossarySearchTerm: '',
      glossarySort: 'lesson',
      setGlossarySort: vi.fn(),
      ErrorBoundary: ({ children }) => children,
      generatedContent: {
        id: 'gl-waveb',
        type: 'glossary',
        data: [
          { term: 'Evaporation', def: 'Liquid turns to vapor.', tier: 'Domain-Specific' },
          { term: 'Analyze', def: 'Examine closely.', tier: 'Academic' },
        ],
      },
      filteredGlossaryData: [
        { term: 'Evaporation', def: 'Liquid turns to vapor.', tier: 'Domain-Specific', _originalIdx: 0 },
      ],
    });
    const { host } = mount(window.AlloModules.GlossaryView, glossaryProps);
    const toolsBtn = host.querySelector('[data-glossary-tools-toggle]');
    act(() => toolsBtn.click());
    expect(toolsBtn.className).toContain('bg-indigo-700');

    const gamesBtn = host.querySelector('[aria-controls="glossary-games-tools"]');
    act(() => gamesBtn.click());
    expect(gamesBtn.className).toContain('bg-indigo-700');

    const exportBtn = host.querySelector('[data-glossary-export-toggle]');
    act(() => exportBtn.click());
    const scopeSelect = host.querySelector('#glossary-export-tools select');
    act(() => {
      scopeSelect.value = 'filtered';
      scopeSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const note = host.querySelector('[data-glossary-shared-scope-note="true"]');
    expect(note).not.toBeNull();
    expect(note.textContent).toContain('1 of 2');
  });
});

describe('Wave B: Word Sounds Preview clarity fixes', () => {
  it('promotes primary launch actions above Preview Words, Present & Export, and Audio Check, and expands >30 words', () => {
    window.__alloOpenWordPractice = vi.fn();
    const words35 = Array.from({ length: 35 }, (_, i) => ({ word: 'word' + (i + 1), phonemes: ['w'] }));
    const { host } = mount(window.AlloModules.WordSoundsPreviewView, {
      t,
      isTeacherMode: true,
      wsActivitySequence: ['counting'],
      wordSoundsAudioCoverage: { complete: false, ready: 5, total: 10, embedded: 5, online: 3, deviceOnly: 2 },
      setWordSoundsActivity: vi.fn(),
      setIsWordSoundsMode: vi.fn(),
      setWordSoundsAutoReview: vi.fn(),
      prepareWordSoundsSession: vi.fn(),
      requestIncompleteAudioConfirmation: vi.fn(),
      generatedContent: {
        id: 'ws-waveb',
        type: 'word-sounds',
        title: 'Short Vowels',
        data: words35,
      },
    });

    const primaryLaunch = host.querySelector('[data-ws-primary-launch="true"]');
    const previewWords = host.querySelector('[data-ws-preview-words="true"]');
    const readinessSection = host.querySelector('section[aria-label="Ready for students: audio check"]');
    expect(primaryLaunch).not.toBeNull();
    expect(previewWords).not.toBeNull();
    expect(readinessSection).not.toBeNull();
    // Primary launch precedes preview words and audio check in DOM order
    expect(Boolean(primaryLaunch.compareDocumentPosition(previewWords) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(Boolean(primaryLaunch.compareDocumentPosition(readinessSection) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);

    // Clarified teacher preview subtitle & plain-language audio counts
    expect(primaryLaunch.textContent).toContain('Preview or run the student activity on this device');
    expect(readinessSection.textContent).toContain('saved in pack');
    expect(readinessSection.textContent).not.toContain('online dependencies');

    // Only Present & Export button points to presentation help text
    const worksheetBtn = host.querySelector('[data-ws-worksheet-btn="true"]');
    const packetBtn = host.querySelector('[data-testid="word-sounds-send-packet"]');
    expect(worksheetBtn.hasAttribute('aria-describedby')).toBe(false);
    expect(packetBtn.hasAttribute('aria-describedby')).toBe(false);

    // Expandable word list >30
    expect(host.querySelectorAll('[data-ws-preview-word]')).toHaveLength(30);
    const showAllBtn = host.querySelector('[data-ws-preview-show-all="true"]');
    expect(showAllBtn).not.toBeNull();
    expect(showAllBtn.textContent).toContain('Show all 35 words');
    act(() => showAllBtn.click());
    expect(host.querySelectorAll('[data-ws-preview-word]')).toHaveLength(35);
    expect(showAllBtn.textContent).toContain('Show fewer words');
  });
});

describe('Wave B: Quiz clarity, font scaling & Aa Reading Settings in modals', () => {
  it('has zero hardcoded text-[Npx] classes and replaces internal jargon in view_quiz_source.jsx & ui_strings.js', () => {
    const src = read('view_quiz_source.jsx');
    expect(src.match(/text-\[\d+px\]/g) || []).toEqual([]);
    expect(src).toContain('Sharing & export readiness');
    expect(src).toContain('Reset to correct order');
    expect(src).toContain('_quizReadableTypeLabel');

    const uiStrings = JSON.parse(read('ui_strings.js'));
    expect(uiStrings.quiz.ui.delivery_preflight).toBe('Sharing & export readiness');
    expect(uiStrings.quiz.ui.reset_to_canonical).toBe('Reset to correct order');
  });

  it('surfaces a live Access & delivery summary and wires Aa Reading settings into Quiz fullscreen modals', () => {
    const openReading = vi.fn();
    window.__alloOpenReadingSettings = openReading;
    const baseProps = {
      t,
      isTeacherMode: true,
      isParentMode: false,
      isIndependentMode: false,
      studentProjectSettings: {},
      activeSessionCode: null,
      sessionData: {},
      isPresentationMode: false,
      isReviewGame: false,
      isEditingQuiz: false,
      escapeRoomState: { isActive: false },
      presentationState: {},
      reviewGameState: {},
      isFactChecking: {},
      showQuizAnswers: false,
      leveledTextLanguage: 'English',
      generatedContent: {
        id: 'quiz-waveb',
        type: 'quiz',
        data: {
          title: 'Ecosystems Check',
          questions: [
            { type: 'mcq', question: 'What makes food in plants?', options: ['Chloroplast', 'Rock'], correctAnswer: 'Chloroplast' },
          ],
          deliverySettings: { profile: 'flexible', pacing: 'all-at-once', timeLimitMinutes: 0, allowFlagging: true, showProgress: true, feedbackTiming: 'after-submit' },
        },
      },
      formatInlineText: (v) => v,
      renderFormattedText: (v) => v,
      getReviewCategories: () => [],
      getRows: () => 1,
      playSound: vi.fn(),
      addToast: vi.fn(),
      onResourceComplete: vi.fn(),
      handleQuizQuestionAction: vi.fn(),
      handleToggleIsPresentationMode: vi.fn(),
      ErrorBoundary: ({ children }) => children,
      TeacherLiveQuizControls: () => null,
      ConfettiExplosion: () => null,
      Stamp: () => null,
    };

    const { host, rerender } = mount(window.AlloModules.QuizView, baseProps);
    const drawerToggle = host.querySelector('[data-assessment-settings-toggle]');
    act(() => drawerToggle.click());
    const summary = host.querySelector('[data-assessment-delivery-summary="true"]');
    expect(summary).not.toBeNull();
    expect(summary.textContent).toContain('All questions visible');
    expect(summary.textContent).toContain('Untimed');
    expect(summary.textContent).toContain('Flagging on');

    // Switch to Student mode and open Review dialog -> Aa button appears and triggers __alloOpenReadingSettings
    rerender({ ...baseProps, isTeacherMode: false });
    const reviewBtn = [...host.querySelectorAll('button')].find((b) => b.textContent.includes('Review & submit'));
    expect(reviewBtn).toBeTruthy();
    act(() => reviewBtn.click());
    const aaBtn = host.querySelector('[role="dialog"] [data-quiz-reading-settings="true"]');
    expect(aaBtn).not.toBeNull();
    act(() => aaBtn.click());
    expect(openReading).toHaveBeenCalledTimes(1);
  });
});
