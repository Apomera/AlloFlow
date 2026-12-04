import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { act, mountGame } from './helpers/games_live_harness.js';

const DATA = [
  { term: 'Planet', def: 'A world orbiting a star.' },
  { term: 'Orbit', def: 'A curved path around another object.' },
  { term: 'Star', def: 'A sphere of hot gas that produces light.' },
];

const FILL_GAP_DATA = [
  { term: 'Planet', sentence: 'Earth is a rocky planet.', parts: ['Earth is a rocky ', '.'], forms: ['planet'] },
  { term: 'Orbit', sentence: 'The moon stays in orbit around Earth.', parts: ['The moon stays in ', ' around Earth.'], forms: ['orbit'] },
  { term: 'Star', sentence: 'The sun is our closest star.', parts: ['The sun is our closest ', '.'], forms: ['star'] },
];

const cleanups = [];
const mount = (name, props = {}) => {
  const game = mountGame(name, { onClose: vi.fn(), ...props });
  cleanups.push(game.unmount);
  return game;
};

beforeAll(() => {
  new Function(readFileSync('ui_font_library_module.js', 'utf8'))();
});

afterEach(() => {
  cleanups.splice(0).reverse().forEach(fn => fn());
  delete window.__alloOpenReadingSettings;
  delete window.__alloReadingSettings;
  delete window.AlloSpeechPlayer;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function installReadingHost() {
  window.__alloOpenReadingSettings = vi.fn();
  window.__alloReadingSettings = {
    get: () => ({ fontId: 'default', fontFamily: '', fontClass: '', baseFontSize: 16, lineHeight: 1.6, letterSpacing: 0, colorOverlay: 'none', readingRuler: false, fonts: [] }),
    set: vi.fn(),
    subscribe: () => () => {},
  };
}

describe('Wave 7: Glossary Games Reading-Theme Harmonization & Ergonomics', () => {
  it.each(['CrosswordGame', 'StudentBingoGame', 'FillTheGapGame', 'DefinitionDetectiveGame', 'WordScrambleGame'])(
    '%s renders exactly one Aa Reading Settings button even when host publishes __alloOpenReadingSettings',
    (gameName) => {
      installReadingHost();
      const { container } = mount(gameName, { data: gameName === 'FillTheGapGame' ? FILL_GAP_DATA : DATA });
      const aaButtons = [...container.querySelectorAll('button')].filter(b => b.textContent.trim() === 'Aa');
      expect(aaButtons).toHaveLength(1);
      expect(aaButtons[0].getAttribute('data-reading-settings-button')).toBe('true');
    },
  );

  it('GAME_HOVER_CSS includes Reading-Theme and High-Contrast rules for headers and semantic game states', () => {
    const css = window.AlloModules.GameTextUtils.GAME_HOVER_CSS;
    expect(css).toContain('[data-game-header="true"][class]');
    expect(css).toContain('[data-help-key="detective_choice"][data-answer-state="correct"]');
    expect(css).toContain('[data-cw-cell="true"][data-cw-state="active-word"]');
    expect(css).toContain('[data-cw-clue-active="true"][type="button"]');
    expect(css).toContain('[data-fill-gap-word][data-fg-state="correct"]');
    expect(css).toContain('[data-bingo-cell="marked"][aria-pressed="true"]');
    expect(css).toContain('[data-memory-face="back"][class]');
    expect(css).toContain('[data-help-key="matching_term_item"][data-matching-selected="true"]');
    expect(css).toContain('[data-scramble-tile="true"][class]');
    expect(css).toContain('[data-game-review="true"] [data-review-row="correct"]');
  });

  it('WordScrambleGame provides clickable letter tiles, used-tile dimming, clear button, progress bar, and theme toggle', () => {
    const { container } = mount('WordScrambleGame', { data: [DATA[0]] });
    const progress = container.querySelector('progress');
    expect(progress).toBeTruthy();
    expect(progress.max).toBe(1);
    expect(progress.value).toBe(0);

    const tiles = [...container.querySelectorAll('button[data-scramble-tile="true"]')];
    expect(tiles.length).toBe('Planet'.length);
    const input = container.querySelector('input[data-scramble-input="true"]');
    expect(input.value).toBe('');
    expect(container.querySelector('[data-scramble-clear="true"]')).toBeNull();

    // Tap first two tiles to build guess
    act(() => tiles[0].click());
    act(() => tiles[1].click());
    expect(input.value).toBe(tiles[0].textContent + tiles[1].textContent);
    expect(container.querySelectorAll('button[data-scramble-tile-used="true"]').length).toBeGreaterThanOrEqual(2);

    // Clear button resets input
    const clearBtn = container.querySelector('button[data-scramble-clear="true"]');
    expect(clearBtn).toBeTruthy();
    act(() => clearBtn.click());
    expect(input.value).toBe('');
    expect(container.querySelectorAll('button[data-scramble-tile-used="true"]')).toHaveLength(0);

    // Theme toggle present alongside Close without duplicate Aa
    const themeToggle = [...container.querySelectorAll('button')].find(b => /Light|Dark|Hi-Con|Toggle theme/i.test(b.textContent + ' ' + (b.getAttribute('aria-label') || '')));
    expect(themeToggle).toBeTruthy();
  });

  it('DefinitionDetectiveGame supports 1-4 answer shortcuts, Enter/ArrowRight next, and P read-aloud without changing choice textContent', () => {
    let seq = 0;
    let state = { currentId: null, currentText: null, isPlaying: false, status: 'idle' };
    window.AlloSpeechPlayer = {
      getCurrentId: () => state.currentId,
      getState: () => ({ ...state }),
      speak: vi.fn((text) => {
        state = { currentId: ++seq, currentText: text, isPlaying: true, status: 'playing' };
        return Promise.resolve(seq);
      }),
      stop: vi.fn(() => {
        state = { currentId: null, currentText: null, isPlaying: false, status: 'idle' };
      }),
    };

    const { container } = mount('DefinitionDetectiveGame', { data: DATA });
    const dialog = container.querySelector('[role="dialog"]');
    const choices = [...container.querySelectorAll('[data-help-key="detective_choice"]')];
    expect(choices).toHaveLength(3);
    choices.forEach((btn, i) => {
      expect(btn.getAttribute('aria-keyshortcuts')).toBe(String(i + 1));
      expect(DATA.some(d => d.term === btn.textContent)).toBe(true);
    });
    expect(container.querySelector('header[data-game-header="true"]')).toBeTruthy();
    expect(container.querySelector('[data-detective-shortcuts="true"]')).toBeTruthy();

    // Press P to read aloud
    act(() => dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', bubbles: true, cancelable: true })));
    expect(window.AlloSpeechPlayer.speak).toHaveBeenCalledTimes(1);

    // Press '1' to pick first choice
    const firstClue = container.querySelector('#detective-clue').textContent;
    act(() => dialog.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true })));
    expect(container.querySelector('#detective-feedback-title')).toBeTruthy();

    // Press Enter while focused on feedback heading to advance to next clue
    act(() => container.querySelector('#detective-feedback-title').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })));
    expect(container.querySelector('#detective-feedback-title')).toBeNull();
    expect(container.querySelector('#detective-clue').textContent).not.toBe(firstClue);
  });

  it('FillTheGapGame supports 1-9 word-bank shortcuts, P read-aloud, ArrowRight next, and semantic data-fg-state attributes', () => {
    window.AlloSpeechPlayer = { speak: vi.fn(), stop: vi.fn(), isPlaying: () => false, getCurrentText: () => '' };
    const { container } = mount('FillTheGapGame', { data: FILL_GAP_DATA });
    const dialog = container.querySelector('[role="dialog"]');
    expect(container.querySelector('header[data-game-header="true"]')).toBeTruthy();

    const bankBtns = [...container.querySelectorAll('[data-fill-gap-word]')];
    expect(bankBtns).toHaveLength(3);
    bankBtns.forEach((b, i) => {
      expect(b.getAttribute('aria-keyshortcuts')).toBe(String(i + 1));
      expect(b.getAttribute('data-fg-state')).toBe('idle');
    });

    // Press P to read sentence aloud
    act(() => dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', bubbles: true, cancelable: true })));
    expect(window.AlloSpeechPlayer.speak).toHaveBeenCalledTimes(1);

    // Pick the right answer by pressing its digit shortcut
    const sentenceText = container.querySelector('[data-fill-gap-sentence]').textContent;
    const matchEntry = FILL_GAP_DATA.find(item => sentenceText.includes(item.parts[0]));
    const rightIdx = bankBtns.findIndex(b => b.getAttribute('data-fill-gap-word') === matchEntry.term);
    act(() => dialog.dispatchEvent(new KeyboardEvent('keydown', { key: String(rightIdx + 1), bubbles: true, cancelable: true })));
    expect(container.querySelector(`[data-fill-gap-word="${matchEntry.term}"]`).getAttribute('data-fg-state')).toBe('correct');

    // ArrowRight advances to next sentence
    act(() => dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })));
    expect(container.querySelector('[data-fill-gap-progress]').textContent).toContain('2');
  });

  it('CrosswordGame and StudentBingoGame emit semantic Reading-Theme state attributes', () => {
    const cw = mount('CrosswordGame', { data: [DATA[0]] });
    expect(cw.container.querySelector('[data-game-header="true"]')).toBeTruthy();
    const cell0 = cw.container.querySelector('#crossword-cell-0-0');
    const cell1 = cw.container.querySelector('#crossword-cell-0-1');
    expect(cell0.getAttribute('data-cw-cell')).toBe('true');
    expect(cell0.getAttribute('data-cw-state')).toBe('selected');
    expect(cell1.getAttribute('data-cw-state')).toBe('active-word');
    expect(cw.container.querySelector('[data-cw-clue-active="true"]')).toBeTruthy();
    act(() => cell1.click());
    expect(cell1.getAttribute('data-cw-state')).toBe('selected');
    expect(cell0.getAttribute('data-cw-state')).toBe('active-word');

    const bingo = mount('StudentBingoGame', { data: [DATA[0]] });
    expect(bingo.container.querySelector('[data-game-header="true"]')).toBeTruthy();
    expect(bingo.container.querySelector('[data-bingo-cell="free"]')).toBeTruthy();
    const firstSquare = bingo.container.querySelector('button[data-bingo-cell="unmarked"]');
    expect(firstSquare).toBeTruthy();
    act(() => firstSquare.click());
    expect(firstSquare.getAttribute('data-bingo-cell')).toBe('marked');
  });
});
