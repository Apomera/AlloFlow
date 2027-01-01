import { afterEach, describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { act, mountGame } from './helpers/games_live_harness.js';

const crossCulturalPack = JSON.parse(
  readFileSync('allopacks/cultural_traditions/light_peace_repair_world_traditions_grade4_7.allopack.json', 'utf8')
);
const fiveScriptGlossary = crossCulturalPack.history.find(r => r.type === 'glossary').data;

let game;
afterEach(() => {
  game?.unmount();
  game = null;
  vi.restoreAllMocks();
  delete window.AlloSpeechPlayer;
});

function mount(data = fiveScriptGlossary.slice(0, 4), extra = {}) {
  game = mountGame('MatchingGame', { data, onClose: vi.fn(), roundSize: 4, ...extra });
  return game.container;
}

function selectMode(container, value) {
  act(() => {
    const select = container.querySelector('select');
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function click(el) {
  expect(el).toBeTruthy();
  act(() => el.click());
}

const terms = c => [...c.querySelectorAll('[data-help-key="matching_term_item"]')];
const clues = c => [...c.querySelectorAll('[data-help-key="matching_def_item"]')];

describe('Target-Language Matching Game Mode (RTL, Vowel Marks, Transliteration, Native Audio)', () => {
  it('exposes Smart, Mixed Challenge, and all 5 languages from the Cross-Cultural pack alongside definitions and pictures', () => {
    const c = mount();
    const opts = [...c.querySelectorAll('select option')].map(o => o.value);
    expect(opts).toEqual([
      'definitions',
      'pictures',
      'smart',
      'mixed',
      'lang:Hebrew',
      'lang:Arabic',
      'lang:Hindi',
      'lang:Chinese (Simplified)',
      'lang:Greek',
    ]);
  });

  it('supports Smart (pictures + definitions) and Mixed Challenge (definitions + pictures + target-language cards) with live toggles and accurate grading', () => {
    const complete = vi.fn();
    const c = mount(fiveScriptGlossary.slice(0, 4), { onGameComplete: complete, roundSize: 4 });

    // Smart mode renders pictures when illustrated
    selectMode(c, 'smart');
    expect(c.querySelectorAll('[data-help-key="matching_def_item"] img').length).toBe(4);

    // Mixed Challenge mixes definition, picture, and target-language cards on the same board
    selectMode(c, 'mixed');
    const rightCards = clues(c);
    expect(rightCards.length).toBe(4);
    expect(rightCards.some(el => !!el.querySelector('img'))).toBe(true);
    expect(rightCards.some(el => !!el.querySelector('[data-matching-target-term]'))).toBe(true);
    expect(rightCards.some(el => !el.querySelector('img') && !el.querySelector('[data-matching-target-term]'))).toBe(true);
    // Live transliteration toggle works inside Mixed Challenge mode too
    const translitBtn = c.querySelector('[data-matching-transliteration-toggle="1"]');
    expect(translitBtn).toBeTruthy();
    click(translitBtn);
    expect(c.querySelector('[data-matching-transliteration]')).toBeTruthy();
    // WCAG SC 3.1.2: target-language card carries explicit BCP-47 lang attribute
    const mixedNative = c.querySelector('[data-matching-target-term]');
    expect(mixedNative.getAttribute('lang')).toMatch(/^[a-z]{2,3}/);
  });

  it('auto-selects the matching target language when the app UI language matches a glossary translation', () => {
    game = mountGame('MatchingGame', { data: fiveScriptGlossary.slice(0, 3), onClose: vi.fn(), roundSize: 3 }, { appliedUiLanguage: 'Hebrew' });
    const c = game.container;
    expect(c.querySelector('select').value).toBe('lang:Hebrew');
    const heCards = [...c.querySelectorAll('[data-matching-target-term="Hebrew"]')];
    expect(heCards.length).toBeGreaterThanOrEqual(3);
    expect(heCards.every(el => el.getAttribute('lang') === 'he')).toBe(true);
  });

  it('renders RTL Hebrew with nikud on by default, transliteration off by default, and toggles both without losing drawn connections', () => {
    const complete = vi.fn();
    const c = mount(fiveScriptGlossary.slice(0, 3), { onGameComplete: complete, roundSize: 3 });
    selectMode(c, 'lang:Hebrew');

    // RTL native script with nikud visible; transliteration hidden by default so it does not spoil matches
    const heTerms = [...c.querySelectorAll('[data-matching-target-term="Hebrew"]')];
    expect(heTerms.length).toBeGreaterThanOrEqual(3);
    expect(heTerms.every(el => el.getAttribute('dir') === 'rtl')).toBe(true);
    expect(heTerms.some(el => el.textContent.includes('שָׁלוֹם'))).toBe(true);
    expect(c.querySelector('[data-matching-transliteration="Hebrew"]')).toBeNull();

    // Pair one item before toggling scaffolds
    const peaceTerm = terms(c).find(el => el.textContent === 'Peace & Wholeness');
    const shalomClue = clues(c).find(el => el.getAttribute('aria-label').includes('שָׁלוֹם'));
    click(peaceTerm);
    click(shalomClue);
    expect(c.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('1');

    // Toggle Vowel Marks OFF -> strips nikud display without losing the 1 drawn connection
    const vowelBtn = c.querySelector('[data-matching-vowel-marks-toggle="1"]');
    expect(vowelBtn).toBeTruthy();
    expect(vowelBtn.getAttribute('aria-pressed')).toBe('true');
    click(vowelBtn);
    expect(vowelBtn.getAttribute('aria-pressed')).toBe('false');
    expect(c.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('1');
    const strippedTerms = [...c.querySelectorAll('[data-matching-target-term="Hebrew"]')];
    expect(strippedTerms.some(el => el.textContent === 'שלום')).toBe(true);
    expect(strippedTerms.some(el => /[\u0591-\u05C7]/.test(el.textContent))).toBe(false);

    // Toggle Transliteration ON -> shows LTR sha-LOM without losing the drawn connection
    const translitBtn = c.querySelector('[data-matching-transliteration-toggle="1"]');
    expect(translitBtn).toBeTruthy();
    expect(translitBtn.getAttribute('aria-pressed')).toBe('false');
    click(translitBtn);
    expect(translitBtn.getAttribute('aria-pressed')).toBe('true');
    expect(c.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('1');
    const lits = [...c.querySelectorAll('[data-matching-transliteration="Hebrew"]')];
    expect(lits.some(el => el.textContent === 'sha-LOM' && el.getAttribute('dir') === 'ltr')).toBe(true);

    // Complete remaining 2 pairs and check perfect grading
    const lightTerm = terms(c).find(el => el.textContent === 'Light & Illumination');
    const orClue = clues(c).find(el => el.getAttribute('aria-label').includes('אוֹר'));
    click(lightTerm);
    click(orClue);
    const gratTerm = terms(c).find(el => el.textContent === 'Gratitude & Thanks');
    const todahClue = clues(c).find(el => el.getAttribute('aria-label').includes('תּוֹדָה'));
    click(gratTerm);
    click(todahClue);

    click(c.querySelector('[data-help-key="matching_check_btn"]'));
    expect(complete).toHaveBeenCalledWith('matching', expect.objectContaining({
      correctMatches: 3,
      totalPairs: 3,
      isPerfect: true,
    }));
  });

  it('speaks full vocalized Arabic with { language: "Arabic" } even when harakat are visually hidden', () => {
    const speak = vi.fn();
    window.AlloSpeechPlayer = { speak, stop: vi.fn() };
    const c = mount(fiveScriptGlossary.slice(0, 3), { roundSize: 3 });
    selectMode(c, 'lang:Arabic');
    click(c.querySelector('[data-help-key="matching_audio_hints"]'));

    // Hide harakat visually
    const vowelBtn = c.querySelector('[data-matching-vowel-marks-toggle="1"]');
    expect(vowelBtn).toBeTruthy();
    click(vowelBtn);
    expect([...c.querySelectorAll('[data-matching-target-term="Arabic"]')].some(el => el.textContent === 'سلام')).toBe(true);

    // Audio hint must still receive full vocalized Arabic + language option (never Latin transliteration)
    const salamClue = clues(c).find(el => el.getAttribute('aria-label').includes('سَلَام'));
    click(salamClue);
    expect(speak).toHaveBeenCalledWith('سَلَام', { language: 'Arabic' });
  });

  it('hides the vowel-marks toggle for non-vocalized scripts (Chinese / Hindi / Greek) while keeping transliteration toggle', () => {
    const c = mount(fiveScriptGlossary.slice(0, 3), { roundSize: 3 });
    selectMode(c, 'lang:Chinese (Simplified)');
    expect(c.querySelector('[data-matching-vowel-marks-toggle="1"]')).toBeNull();
    const translitBtn = c.querySelector('[data-matching-transliteration-toggle="1"]');
    expect(translitBtn).toBeTruthy();
    click(translitBtn);
    expect([...c.querySelectorAll('[data-matching-transliteration="Chinese (Simplified)"]')].some(el => el.textContent === 'hé-píng')).toBe(true);
    expect([...c.querySelectorAll('[data-matching-target-term="Chinese (Simplified)"]')].every(el => el.getAttribute('dir') === 'ltr')).toBe(true);
  });
});
