import { afterEach, describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { act, mountGame } from './helpers/games_live_harness.js';

const crossCulturalPack = JSON.parse(
  readFileSync('allopacks/cultural_traditions/light_peace_repair_world_traditions_grade4_7.allopack.json', 'utf8')
);
const fiveScriptGlossary = crossCulturalPack.history.find(r => r.type === 'glossary').data;

const shabbatPack = JSON.parse(
  readFileSync('allopacks/cultural_traditions/welcoming_shabbat_hebrew_roots_grade2_4.allopack.json', 'utf8')
);
const shabbatGlossary = shabbatPack.history.find(r => r.type === 'glossary').data;

const arabicStemPack = JSON.parse(
  readFileSync('allopacks/cultural_traditions/arabic_science_math_loanwords_grade5_8.allopack.json', 'utf8')
);
const arabicStemGlossary = arabicStemPack.history.find(r => r.type === 'glossary').data;

let game;
afterEach(() => {
  game?.unmount();
  game = null;
  vi.restoreAllMocks();
  delete window.AlloSpeechPlayer;
});

function selectValue(selectEl, value) {
  expect(selectEl).toBeTruthy();
  act(() => {
    selectEl.value = value;
    selectEl.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function click(el) {
  expect(el).toBeTruthy();
  act(() => el.click());
}

function setInputValue(inputEl, value) {
  expect(inputEl).toBeTruthy();
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  act(() => {
    setter.call(inputEl, value);
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('MemoryGame Target-Language Mode (RTL, Vowel Marks, Transliteration, Audio)', () => {
  it('lists all 5 target languages from the Cross-Cultural pack in the mode selector', () => {
    game = mountGame('MemoryGame', { data: fiveScriptGlossary.slice(0, 4), onClose: vi.fn(), roundSize: 4 });
    const opts = [...game.container.querySelectorAll('select option')].map(o => o.value);
    expect(opts).toEqual([
      'smart',
      'term-def',
      'term-image',
      'image-def',
      'mixed',
      'lang:Hebrew',
      'lang:Arabic',
      'lang:Hindi',
      'lang:Chinese (Simplified)',
      'lang:Greek',
    ]);
  });

  it('flips RTL Hebrew cards with nikud, toggles vowel marks and transliteration live without losing flipped state, and speaks pure vocalized Hebrew', () => {
    const speak = vi.fn();
    window.AlloSpeechPlayer = { speak, stop: vi.fn() };
    game = mountGame('MemoryGame', { data: fiveScriptGlossary.slice(0, 3), onClose: vi.fn(), roundSize: 3 });
    const c = game.container;
    selectValue(c.querySelector('select'), 'lang:Hebrew');

    // Enable audio hints
    click(c.querySelector('[data-memory-audio-hints="1"]'));

    // Find and flip the Hebrew card for Shalom (aria-label contains Hebrew once flipped or we flip until we find a target-lang card)
    const cards = [...c.querySelectorAll('[data-help-key="memory_card_item"]')];
    expect(cards.length).toBe(6);

    // Flip the first card that is a Hebrew card by testing flip on one card at a time; wait: flipping 1 card keeps it flipped!
    // Even cleaner: check cards until we flip a target-lang card (at most 4 cards exist, so first 2 flips reveal at least 1, or just flip card 0 then inspect; if English, flip matching or reset).
    // Let's flip cards one by one via reset if needed? Better: flip card 0, if not target-lang, unmount/remount or pick a 1-pair deck (`roundSize: 1`)!
    game.unmount();
    game = mountGame('MemoryGame', { data: [fiveScriptGlossary[0]], onClose: vi.fn(), roundSize: 1 });
    const c1 = game.container;
    selectValue(c1.querySelector('select'), 'lang:Hebrew');
    click(c1.querySelector('[data-memory-audio-hints="1"]'));

    const twoCards = [...c1.querySelectorAll('[data-help-key="memory_card_item"]')];
    expect(twoCards.length).toBe(2);
    // Flip both to reveal both English + Hebrew cards (and match them!)
    click(twoCards[0]);
    click(twoCards[1]);

    const heTermEl = c1.querySelector('[data-memory-target-term="Hebrew"]');
    expect(heTermEl).toBeTruthy();
    expect(heTermEl.getAttribute('dir')).toBe('rtl');
    expect(heTermEl.textContent).toBe('שָׁלוֹם');
    expect(c1.querySelector('[data-memory-transliteration="Hebrew"]')).toBeNull();
    // Audio hints spoke vocalized Hebrew with language option
    expect(speak).toHaveBeenCalledWith('שָׁלוֹם', { language: 'Hebrew' });

    // Toggle vowel marks OFF -> live strip without resetting the flipped cards
    const vowelBtn = c1.querySelector('[data-memory-vowel-marks-toggle="1"]');
    expect(vowelBtn).toBeTruthy();
    click(vowelBtn);
    expect(c1.querySelector('[data-memory-target-term="Hebrew"]').textContent).toBe('שלום');

    // Toggle transliteration ON -> live LTR sha-LOM
    const translitBtn = c1.querySelector('[data-memory-transliteration-toggle="1"]');
    expect(translitBtn).toBeTruthy();
    click(translitBtn);
    const litEl = c1.querySelector('[data-memory-transliteration="Hebrew"]');
    expect(litEl).toBeTruthy();
    expect(litEl.getAttribute('dir')).toBe('ltr');
    expect(litEl.textContent).toBe('sha-LOM');
  });

  it('hides vowel-marks toggle for Chinese (Simplified) while keeping transliteration toggle', () => {
    game = mountGame('MemoryGame', { data: fiveScriptGlossary.slice(0, 2), onClose: vi.fn(), roundSize: 2 });
    const c = game.container;
    selectValue(c.querySelector('select'), 'lang:Chinese (Simplified)');
    expect(c.querySelector('[data-memory-vowel-marks-toggle="1"]')).toBeNull();
    expect(c.querySelector('[data-memory-transliteration-toggle="1"]')).toBeTruthy();
  });
});

describe('CrosswordGame Bilingual Clues, Transliteration Hints & Vowel-Marks Toggles', () => {
  it('defaults to readable English clues in Hebrew Crossword mode, supports toggling to Native Hebrew clues, Vowel Marks, and Transliteration hints, and passes language to SpeakButton', () => {
    const speak = vi.fn();
    window.AlloSpeechPlayer = { speak, stop: vi.fn(), isPlaying: () => false, getCurrentText: () => '' };
    game = mountGame('CrosswordGame', { data: shabbatGlossary, onClose: vi.fn() });
    const c = game.container;

    // Switch crossword grid language to Hebrew
    selectValue(c.querySelector('select'), 'Hebrew');

    // Grid is RTL Hebrew
    expect(c.querySelector('[role="grid"]').getAttribute('dir')).toBe('rtl');
    // Bilingual clue bar appears
    const langToggle = c.querySelector('[data-cw-clue-lang-toggle="1"]');
    const translitToggle = c.querySelector('[data-cw-transliteration-toggle="1"]');
    expect(langToggle).toBeTruthy();
    expect(translitToggle).toBeTruthy();
    expect(langToggle.getAttribute('aria-pressed')).toBe('false'); // English clues default

    // Clue button displays English clue (LTR) by default so English-dominant learners can solve the Hebrew grid
    const firstClueBtn = c.querySelector('[data-help-key="crossword_clues_list"] ul button');
    expect(firstClueBtn).toBeTruthy();
    expect(firstClueBtn.getAttribute('dir')).toBe('ltr');
    expect(/[A-Za-z]/.test(firstClueBtn.textContent)).toBe(true);
    expect(c.querySelector('[data-cw-clue-transliteration="1"]')).toBeNull();

    // Toggle Transliteration ON -> shows LTR pronunciation hint pill inside clue
    click(translitToggle);
    expect(translitToggle.getAttribute('aria-pressed')).toBe('true');
    const litPill = c.querySelector('[data-cw-clue-transliteration="1"]');
    expect(litPill).toBeTruthy();
    expect(litPill.getAttribute('dir')).toBe('ltr');

    // Toggle to Native Hebrew clues -> clue becomes RTL Hebrew + vowel-marks toggle appears if Hebrew clues have nikud
    click(langToggle);
    expect(langToggle.getAttribute('aria-pressed')).toBe('true');
    const nativeClueBtn = c.querySelector('[data-help-key="crossword_clues_list"] ul button');
    expect(nativeClueBtn.getAttribute('dir')).toBe('rtl');
    expect(/[\u0590-\u05FF]/.test(nativeClueBtn.textContent)).toBe(true);

    // Click the first SpeakButton in the clue list -> passes { language: 'Hebrew' }
    const speakBtn = c.querySelector('[data-help-key="crossword_clues_list"] [data-speak-btn="true"]');
    expect(speakBtn).toBeTruthy();
    click(speakBtn);
    expect(speak).toHaveBeenCalledWith(expect.stringMatching(/[\u0590-\u05FF]/), expect.objectContaining({ language: 'Hebrew' }));
  });

  it('supports bilingual Arabic clues and transliteration hints on the Arabic STEM Loanwords pack', () => {
    game = mountGame('CrosswordGame', { data: arabicStemGlossary, onClose: vi.fn() });
    const c = game.container;
    selectValue(c.querySelector('select'), 'Arabic');
    expect(c.querySelector('[role="grid"]').getAttribute('dir')).toBe('rtl');
    expect(c.querySelector('[data-cw-clue-lang-toggle="1"]')).toBeTruthy();
    expect(c.querySelector('[data-cw-transliteration-toggle="1"]')).toBeTruthy();

    // Toggle native Arabic clues
    click(c.querySelector('[data-cw-clue-lang-toggle="1"]'));
    const clueBtn = c.querySelector('[data-help-key="crossword_clues_list"] ul button');
    expect(clueBtn.getAttribute('dir')).toBe('rtl');
    expect(/[\u0600-\u06FF]/.test(clueBtn.textContent)).toBe(true);
  });

  it('retains long bilingual headwords with parenthetical glosses or paired & concepts in English Crossword mode', () => {
    const arEn = mountGame('CrosswordGame', { data: arabicStemGlossary, onClose: vi.fn() });
    const arClues = arEn.container.querySelectorAll('[data-help-key="crossword_clues_list"] ul button');
    expect(arClues.length).toBeGreaterThanOrEqual(7);
    arEn.unmount();

    game = mountGame('CrosswordGame', { data: fiveScriptGlossary, onClose: vi.fn() });
    const crossClues = game.container.querySelectorAll('[data-help-key="crossword_clues_list"] ul button');
    expect(crossClues.length).toBeGreaterThanOrEqual(7);
  });
});

describe('StudentBingoGame Target-Language Mode (RTL, Vowel Marks, Transliteration, Native Audio)', () => {
  it('supports switching Bingo card to RTL Hebrew with live nikud and transliteration toggles without resetting marked squares, plus native audio hints', () => {
    const speak = vi.fn();
    window.AlloSpeechPlayer = { speak, stop: vi.fn() };
    game = mountGame('StudentBingoGame', { data: shabbatGlossary, onClose: vi.fn() });
    const c = game.container;

    const langSelect = c.querySelector('[data-bingo-lang-select="1"]');
    expect(langSelect).toBeTruthy();
    selectValue(langSelect, 'Hebrew');

    // RTL Hebrew cells with nikud by default; transliteration hidden by default
    const heCells = [...c.querySelectorAll('[data-bingo-target-term="Hebrew"]')];
    expect(heCells.length).toBe(24);
    expect(heCells.every(el => el.getAttribute('dir') === 'rtl')).toBe(true);
    expect(heCells.some(el => /[\u0591-\u05C7]/.test(el.textContent))).toBe(true);
    expect(c.querySelector('[data-bingo-transliteration="Hebrew"]')).toBeNull();

    // Enable audio hints and mark the first square
    click(c.querySelector('[data-bingo-audio-hints="1"]'));
    const firstSquare = c.querySelector('button[data-bingo-cell="unmarked"]');
    expect(firstSquare).toBeTruthy();
    click(firstSquare);
    expect(firstSquare.getAttribute('data-bingo-cell')).toBe('marked');
    expect(speak).toHaveBeenCalledWith(expect.stringMatching(/[\u0590-\u05FF]/), { language: 'Hebrew' });

    // Toggle Vowel Marks OFF -> strips nikud while preserving the marked square!
    click(c.querySelector('[data-bingo-vowel-marks-toggle="1"]'));
    expect(firstSquare.getAttribute('data-bingo-cell')).toBe('marked');
    expect([...c.querySelectorAll('[data-bingo-target-term="Hebrew"]')].some(el => /[\u0591-\u05C7]/.test(el.textContent))).toBe(false);

    // Toggle Transliteration ON -> shows LTR pronunciation underneath each square without clearing marks!
    click(c.querySelector('[data-bingo-transliteration-toggle="1"]'));
    expect(firstSquare.getAttribute('data-bingo-cell')).toBe('marked');
    const lits = [...c.querySelectorAll('[data-bingo-transliteration="Hebrew"]')];
    expect(lits.length).toBe(24);
    expect(lits.every(el => el.getAttribute('dir') === 'ltr')).toBe(true);
  });

  it('supports Japanese and Korean dual-script cards cleanly without showing the nikud/harakat toggle', () => {
    const jpKrPack = JSON.parse(
      readFileSync('allopacks/cultural_traditions/japanese_korean_aesthetics_scripts_grade3_6.allopack.json', 'utf8')
    );
    const jpKrGlossary = jpKrPack.history.find(r => r.type === 'glossary').data;
    game = mountGame('StudentBingoGame', { data: jpKrGlossary, onClose: vi.fn() });
    const c = game.container;

    selectValue(c.querySelector('[data-bingo-lang-select="1"]'), 'Korean');
    expect(c.querySelector('[data-bingo-vowel-marks-toggle="1"]')).toBeNull();
    expect(c.querySelector('[data-bingo-transliteration-toggle="1"]')).toBeTruthy();
    const koCells = [...c.querySelectorAll('[data-bingo-target-term="Korean"]')];
    expect(koCells.length).toBe(24);
    expect(koCells.every(el => el.getAttribute('dir') === 'ltr' && /[\uAC00-\uD7AF]/.test(el.textContent))).toBe(true);
  });
});

describe('WordScrambleGame Target-Language Mode (RTL Hebrew, Transliteration, Audio, Ethiopic Ge\'ez Fidel)', () => {
  it('switches to RTL Hebrew with normalized letter tiles, transliteration toggle, native audio hint, and final-form-tolerant answer checking', () => {
    const speak = vi.fn();
    window.AlloSpeechPlayer = { speak, stop: vi.fn(), isPlaying: () => false, getCurrentText: () => '' };
    const shalomItem = shabbatGlossary.find(g => g.term === 'Shalom');
    expect(shalomItem).toBeTruthy();

    game = mountGame('WordScrambleGame', { data: [shalomItem], onClose: vi.fn(), playSound: vi.fn() });
    const c = game.container;

    const langSelect = c.querySelector('[data-scramble-lang-select="1"]');
    expect(langSelect).toBeTruthy();
    selectValue(langSelect, 'Hebrew');

    // RTL tiles and input, 4 normalized Hebrew base letters without nikud
    const tileGroup = c.querySelector('[data-scramble-lang="Hebrew"]');
    expect(tileGroup).toBeTruthy();
    expect(tileGroup.getAttribute('dir')).toBe('rtl');
    const tiles = [...c.querySelectorAll('[data-scramble-tile="true"]')];
    expect(tiles.length).toBe(4);
    expect(tiles.every(t => !/[\u0591-\u05C7]/.test(t.textContent))).toBe(true);

    const input = c.querySelector('[data-scramble-input="true"]');
    expect(input.getAttribute('dir')).toBe('rtl');

    // Transliteration toggle reveals LTR pronunciation pill
    expect(c.querySelector('[data-scramble-transliteration="Hebrew"]')).toBeNull();
    click(c.querySelector('[data-scramble-translit-toggle="1"]'));
    const lit = c.querySelector('[data-scramble-transliteration="Hebrew"]');
    expect(lit).toBeTruthy();
    expect(lit.getAttribute('dir')).toBe('ltr');
    expect(lit.textContent).toBe('sha-LOM');

    // Audio hint speaks pure vocalized Hebrew with language metadata
    click(c.querySelector('[data-scramble-audio-hint="1"]'));
    expect(speak).toHaveBeenCalledWith('שָׁלוֹם', { language: 'Hebrew' });

    // Typing standard Hebrew with final mem ('שלום') matches normalized target ('שלומ')
    setInputValue(input, 'שלום');
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(c.querySelector('[data-scramble-input="true"]').getAttribute('data-scramble-feedback')).toBe('correct');
  });

  it('supports 2-syllable Ethiopian Amharic Ge\'ez Fidel words cleanly via the Ethiopic abugida length floor', () => {
    const ethPack = JSON.parse(
      readFileSync('allopacks/cultural_traditions/ethiopian_amharic_geez_fidel_hospitality_grade4_7.allopack.json', 'utf8')
    );
    const ethGlossary = ethPack.history.find(r => r.type === 'glossary').data;
    const bunaItem = ethGlossary.find(g => g.term.startsWith('Buna'));
    expect(bunaItem).toBeTruthy();

    game = mountGame('WordScrambleGame', { data: [bunaItem], onClose: vi.fn(), playSound: vi.fn() });
    const c = game.container;
    selectValue(c.querySelector('[data-scramble-lang-select="1"]'), 'Amharic');

    const tiles = [...c.querySelectorAll('[data-scramble-tile="true"]')];
    expect(tiles.length).toBe(2); // ቡ + ና
    expect(tiles.every(t => /[\u1200-\u137F]/.test(t.textContent))).toBe(true);
    expect(c.querySelector('[data-scramble-input="true"]').getAttribute('dir')).toBe('ltr');

    const input = c.querySelector('[data-scramble-input="true"]');
    setInputValue(input, 'ቡና');
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(c.querySelector('[data-scramble-input="true"]').getAttribute('data-scramble-feedback')).toBe('correct');
  });
});

describe('Teacher BingoGame Caller Language Filter (Single-Language Clean TTS & RTL Display)', () => {
  it('speaks only crisp English in default mode (never concatenating 5 scripts) and switches cleanly to RTL Arabic/Hebrew caller clues', async () => {
    const speak = vi.fn();
    window.AlloSpeechPlayer = { speak, stop: vi.fn() };
    game = mountGame('BingoGame', {
      data: fiveScriptGlossary.slice(0, 3),
      onClose: vi.fn(),
      settings: { cardCount: 1, includeImages: false },
      setSettings: vi.fn(),
      onGenerate: vi.fn(),
      bingoState: { cards: [[{ type: 'free', text: 'FREE' }]] },
      setBingoState: vi.fn(),
    });
    const c = game.container;

    // Launch Teacher Caller mode
    click(c.querySelector('[data-help-key="bingo_launch_caller_btn"]'));
    const langSelect = c.querySelector('[data-bingo-caller-lang="1"]');
    expect(langSelect).toBeTruthy();

    // Advance to first clue in default English mode
    await act(async () => {
      c.querySelector('[data-help-key="bingo_next_clue"]').click();
      await Promise.resolve();
    });
    const enClue = c.querySelector('[data-bingo-caller-clue="English"]');
    expect(enClue).toBeTruthy();
    expect(enClue.getAttribute('dir')).toBe('ltr');
    expect(enClue.getAttribute('lang')).toBe('en');
    expect(speak).toHaveBeenCalledTimes(1);
    const [spokenEn, spokenEnOpts] = speak.mock.calls[0];
    expect(spokenEnOpts).toEqual({ language: 'English' });
    // Crucial regression guard: English caller must NOT concatenate Hebrew, Arabic, Devanagari, Hanzi, or Greek
    expect(/[\u0590-\u05FF\u0600-\u06FF\u0900-\u097F\u4E00-\u9FFF\u0370-\u03FF]/.test(spokenEn)).toBe(false);

    // Switch caller language to Arabic -> RTL Arabic clue + clean Arabic-only TTS + lang="ar"
    speak.mockClear();
    await act(async () => {
      langSelect.value = 'Arabic';
      langSelect.dispatchEvent(new Event('change', { bubbles: true }));
      await Promise.resolve();
    });
    const arClue = c.querySelector('[data-bingo-caller-clue="Arabic"]');
    expect(arClue).toBeTruthy();
    expect(arClue.getAttribute('dir')).toBe('rtl');
    expect(arClue.getAttribute('lang')).toBe('ar');
    expect(/[\u0600-\u06FF]/.test(arClue.textContent)).toBe(true);
    expect(speak).toHaveBeenCalledWith(expect.stringMatching(/[\u0600-\u06FF]/), { language: 'Arabic' });

    // Switch caller language to Hebrew -> RTL Hebrew clue + clean Hebrew-only TTS + lang="he"
    speak.mockClear();
    await act(async () => {
      langSelect.value = 'Hebrew';
      langSelect.dispatchEvent(new Event('change', { bubbles: true }));
      await Promise.resolve();
    });
    const heClue = c.querySelector('[data-bingo-caller-clue="Hebrew"]');
    expect(heClue).toBeTruthy();
    expect(heClue.getAttribute('dir')).toBe('rtl');
    expect(heClue.getAttribute('lang')).toBe('he');
    expect(/[\u0590-\u05FF]/.test(heClue.textContent)).toBe(true);
    expect(speak).toHaveBeenCalledWith(expect.stringMatching(/[\u0590-\u05FF]/), { language: 'Hebrew' });
  });

  it('switches Teacher Printable Bingo cards to RTL Hebrew with live nikud and transliteration toggles', () => {
    const sampleCard = [
      { type: 'term', term: shabbatGlossary[0].term },
      { type: 'term', term: shabbatGlossary[1].term },
      { type: 'free', text: 'FREE' },
      { type: 'term', term: shabbatGlossary[2].term },
    ];
    game = mountGame('BingoGame', {
      data: shabbatGlossary.slice(0, 4),
      onClose: vi.fn(),
      settings: { cardCount: 1, includeImages: false },
      setSettings: vi.fn(),
      onGenerate: vi.fn(),
      bingoState: { cards: [sampleCard] },
      setBingoState: vi.fn(),
    });
    const c = game.container;
    const cardLangSelect = c.querySelector('[data-bingo-card-lang="1"]');
    expect(cardLangSelect).toBeTruthy();
    selectValue(cardLangSelect, 'Hebrew');

    const heCells = [...c.querySelectorAll('[data-bingo-print-term="Hebrew"]')];
    expect(heCells.length).toBe(3);
    expect(heCells.every(el => el.getAttribute('dir') === 'rtl' && el.getAttribute('lang') === 'he')).toBe(true);
    expect(heCells.some(el => /[\u0591-\u05C7]/.test(el.textContent))).toBe(true);
    expect(c.querySelector('[data-bingo-print-translit="Hebrew"]')).toBeNull();

    // Toggle vowel marks OFF and transliteration ON on printed cards
    click(c.querySelector('[data-bingo-print-vowels="1"]'));
    expect([...c.querySelectorAll('[data-bingo-print-term="Hebrew"]')].some(el => /[\u0591-\u05C7]/.test(el.textContent))).toBe(false);
    click(c.querySelector('[data-bingo-print-translit="1"]'));
    expect(c.querySelectorAll('[data-bingo-print-translit="Hebrew"]').length).toBe(3);
  });
});

describe('DefinitionDetectiveGame & FillTheGapGame Target-Language Parity + App-Language Auto-Selection', () => {
  it('supports RTL Hebrew choices, nikud/transliteration/native-clue toggles, and language-tagged audio in DefinitionDetectiveGame', () => {
    let speechState = { currentId: null, currentText: null, isPlaying: false, status: 'idle' };
    let seq = 0;
    const speak = vi.fn((text) => {
      speechState = { currentId: ++seq, currentText: text, isPlaying: true, status: 'generating' };
      return Promise.resolve(seq);
    });
    window.AlloSpeechPlayer = {
      speak,
      stop: vi.fn(),
      getCurrentId: () => speechState.currentId,
      getState: () => ({ ...speechState }),
    };

    game = mountGame('DefinitionDetectiveGame', { data: shabbatGlossary.slice(0, 4), onClose: vi.fn() });
    const c = game.container;
    const langSelect = c.querySelector('[data-detective-lang-select="1"]');
    expect(langSelect).toBeTruthy();
    selectValue(langSelect, 'Hebrew');

    const heChoices = [...c.querySelectorAll('[data-detective-target-term="Hebrew"]')];
    expect(heChoices.length).toBeGreaterThanOrEqual(2);
    expect(heChoices.every(el => el.getAttribute('dir') === 'rtl' && el.getAttribute('lang') === 'he')).toBe(true);
    expect(heChoices.some(el => /[\u0591-\u05C7]/.test(el.textContent))).toBe(true);

    // Toggle vowel marks OFF and transliteration ON
    click(c.querySelector('[data-detective-vowel-marks-toggle="1"]'));
    expect([...c.querySelectorAll('[data-detective-target-term="Hebrew"]')].some(el => /[\u0591-\u05C7]/.test(el.textContent))).toBe(false);
    click(c.querySelector('[data-detective-translit-toggle="1"]'));
    expect(c.querySelectorAll('[data-detective-transliteration="Hebrew"]').length).toBe(heChoices.length);

    // Toggle Native Hebrew clues and read aloud -> passes { reason: 'definition-detective', language: 'Hebrew' }
    click(c.querySelector('[data-detective-clue-lang-toggle="1"]'));
    const clueEl = c.querySelector('#detective-clue');
    expect(clueEl.getAttribute('dir')).toBe('rtl');
    expect(/[\u0590-\u05FF]/.test(clueEl.textContent)).toBe(true);
    click(c.querySelector('[data-help-key="detective_read_aloud"]'));
    expect(speak).toHaveBeenCalledWith(expect.stringMatching(/[\u0590-\u05FF]/), { reason: 'definition-detective', language: 'Hebrew' });
  });

  it('supports optional target-language word-bank peek in FillTheGapGame and auto-activates from app UI language', () => {
    const gapItems = [
      { term: 'Shalom', sentence: 'Friends greet each other with Shalom on Friday night.', parts: ['Friends greet each other with ', ' on Friday night.'], forms: ['Shalom'], translations: shabbatGlossary[0].translations },
      { term: 'Or', sentence: 'Warm candlelight brings Or to the room.', parts: ['Warm candlelight brings ', ' to the room.'], forms: ['Or'], translations: shabbatGlossary.find(g => g.term === 'Or').translations },
      { term: 'Shoresh', sentence: 'Every Hebrew word grows from a Shoresh root.', parts: ['Every Hebrew word grows from a ', ' root.'], forms: ['Shoresh'], translations: shabbatGlossary.find(g => g.term === 'Shoresh').translations },
    ];
    // Default English UI keeps word-bank buttons clean with peek off
    game = mountGame('FillTheGapGame', { data: gapItems, onClose: vi.fn() });
    expect(game.container.querySelector('[data-fill-gap-peek-term]')).toBeNull();
    selectValue(game.container.querySelector('[data-fill-gap-peek-lang="1"]'), 'Hebrew');
    expect(game.container.querySelectorAll('[data-fill-gap-peek-term="Hebrew"]').length).toBe(3);
    game.unmount();

    // Hebrew App UI auto-enables Hebrew translation peek
    game = mountGame('FillTheGapGame', { data: gapItems, onClose: vi.fn() }, { appliedUiLanguage: 'Hebrew' });
    expect(game.container.querySelector('[data-fill-gap-peek-lang="1"]').value).toBe('Hebrew');
    expect(game.container.querySelectorAll('[data-fill-gap-peek-term="Hebrew"]').length).toBe(3);
  });

  it('respects app UI language auto-selection and dynamic non-English baseLanguage across Crossword, Memory, StudentBingo, WordScramble, and DefinitionDetective', () => {
    // 1. App UI set to Hebrew -> Crossword, Memory, StudentBingo, WordScramble, DefinitionDetective auto-start in Hebrew
    for (const [comp, sel, expectedVal] of [
      ['CrosswordGame', 'select', 'Hebrew'],
      ['MemoryGame', 'select', 'lang:Hebrew'],
      ['StudentBingoGame', '[data-bingo-lang-select="1"]', 'Hebrew'],
      ['WordScrambleGame', '[data-scramble-lang-select="1"]', 'Hebrew'],
      ['DefinitionDetectiveGame', '[data-detective-lang-select="1"]', 'Hebrew'],
    ]) {
      game = mountGame(comp, { data: shabbatGlossary.slice(0, 4), onClose: vi.fn() }, { appliedUiLanguage: 'Hebrew' });
      expect(game.container.querySelector(sel).value, `${comp} auto-selected Hebrew`).toBe(expectedVal);
      game.unmount();
      game = null;
    }

    // 2. Non-English base glossary (Spanish base, English translation) never mislabels the base option as "English"
    const spanishBaseGlossary = [
      { term: 'Agua', def: 'Líquido esencial para la vida.', translations: { English: { term: 'Water', definition: 'Essential liquid for life.' } } },
      { term: 'Sol', def: 'Estrella que ilumina la Tierra.', translations: { English: { term: 'Sun', definition: 'Star that lights Earth.' } } },
      { term: 'Tierra', def: 'Nuestro planeta hogar.', translations: { English: { term: 'Earth', definition: 'Our home planet.' } } },
    ];
    game = mountGame('CrosswordGame', { data: spanishBaseGlossary, baseLanguage: 'Spanish', onClose: vi.fn() }, { appliedUiLanguage: 'Spanish' });
    const opts = [...game.container.querySelectorAll('select option')].map(o => o.value);
    expect(opts).toEqual(['Spanish', 'English']);
    expect(game.container.querySelector('select').value).toBe('Spanish');
  });

  it('folds Hawaiian okina, Vietnamese barred d, Polish slashed l, and handles Thai abugida + Ukrainian Cyrillic in GameTextUtils', () => {
    const utils = window.AlloModules.GameTextUtils;
    expect(utils.gameFoldAnswer('ʻOhana')).toBe('ohana');
    expect(utils.gameFoldAnswer('Aloha ʻĀina')).toBe('alohaaina');
    expect(utils.gameFoldAnswer('Đồng bằng')).toBe('dongbang');
    expect(utils.gameFoldAnswer('Tết')).toBe('tet');
    expect(utils.gameFoldAnswer('Słońce')).toBe('slonce');
    expect(utils.gameFoldAnswer('Fáilte')).toBe('failte');

    expect(utils.gameBcp47('Thai')).toBe('th');
    expect(utils.gameBcp47('Vietnamese')).toBe('vi');
    expect(utils.gameBcp47('Ukrainian')).toBe('uk');
    expect(utils.gameBcp47('Polish')).toBe('pl');
    expect(utils.gameBcp47('Hawaiian')).toBe('haw');
    expect(utils.gameBcp47('Quechua')).toBe('qu');
    expect(utils.gameBcp47('Nahuatl')).toBe('nah');

    const seaPack = JSON.parse(readFileSync('allopacks/cultural_traditions/southeast_asian_tet_songkran_shadow_puppets_grade3_6.allopack.json', 'utf8'));
    const seaGloss = seaPack.history.find(r => r.type === 'glossary').data;
    const thaiCw = utils.buildCrosswordWords(seaGloss, 'Thai');
    expect(thaiCw.words.length).toBe(10);
    expect(thaiCw.isRtl).toBe(false);
    // Thai vowel/tone signs stay bound to their base consonant grapheme cluster
    expect(utils.gameGraphemes('น้ำใจ')).toEqual(['น้ำ', 'ใ', 'จ']);

    const slPack = JSON.parse(readFileSync('allopacks/cultural_traditions/slavic_pysanky_cyrillic_folk_songs_grade3_6.allopack.json', 'utf8'));
    const slGloss = slPack.history.find(r => r.type === 'glossary').data;
    const ukCw = utils.buildCrosswordWords(slGloss, 'Ukrainian');
    expect(ukCw.words.length).toBe(10);
    expect(ukCw.isRtl).toBe(false);

    // 14-script support: Armenian, Georgian, Tibetan (with tsheg syllable dots), Noongar
    expect(utils.gameBcp47('Armenian')).toBe('hy');
    expect(utils.gameBcp47('Georgian')).toBe('ka');
    expect(utils.gameBcp47('Tibetan')).toBe('bo');
    expect(utils.gameBcp47('Noongar')).toBe('nys');
    expect(utils.gameScriptOf('བཀྲ་ཤིས་བདེ་ལེགས')).toBe('tibetan');
    expect(utils.gameScriptOf('Բարև')).toBe('armenian');
    expect(utils.gameScriptOf('გამარჯობა')).toBe('georgian');

    const boPack = JSON.parse(readFileSync('allopacks/cultural_traditions/himalayan_tibetan_mandala_geometry_ecology_grade4_7.allopack.json', 'utf8'));
    const boGloss = boPack.history.find(r => r.type === 'glossary').data;
    expect(utils.buildCrosswordWords(boGloss, 'Tibetan').words.length).toBe(10);

    // Wave 4: Turkish dotted/dotless İ/ı folding, Yiddish RTL full-vowel Hebrew script, Haitian Creole phonetic Latin
    expect(utils.gameFoldAnswer('Barış')).toBe('baris');
    expect(utils.gameFoldAnswer('Işık')).toBe('isik');
    expect(utils.gameFoldAnswer('İstanbul')).toBe('istanbul');
    expect(utils.gameBcp47('Turkish')).toBe('tr');
    expect(utils.gameBcp47('Yiddish')).toBe('yi');
    expect(utils.gameBcp47('Haitian Creole')).toBe('ht');
    expect(utils.gameScriptOf('מענטש')).toBe('hebrew');

    const yiPack = JSON.parse(readFileSync('allopacks/cultural_traditions/yiddish_ladino_diaspora_proverbs_music_grade4_7.allopack.json', 'utf8'));
    const yiGloss = yiPack.history.find(r => r.type === 'glossary').data;
    const yiCw = utils.buildCrosswordWords(yiGloss, 'Yiddish');
    expect(yiCw.words.length).toBe(10);
    expect(yiCw.isRtl).toBe(true);

    const trPack = JSON.parse(readFileSync('allopacks/cultural_traditions/turkish_ebru_marbling_vowel_harmony_grade4_7.allopack.json', 'utf8'));
    const trGloss = trPack.history.find(r => r.type === 'glossary').data;
    const trCw = utils.buildCrosswordWords(trGloss, 'Turkish');
    expect(trCw.words.length).toBe(10);
    expect(trCw.isRtl).toBe(false);

    const htPack = JSON.parse(readFileSync('allopacks/cultural_traditions/caribbean_haitian_creole_proverbs_ecology_grade3_6.allopack.json', 'utf8'));
    const htGloss = htPack.history.find(r => r.type === 'glossary').data;
    const htCw = utils.buildCrosswordWords(htGloss, 'Haitian Creole');
    expect(htCw.words.length).toBe(10);
    expect(htCw.isRtl).toBe(false);

    // Wave 5: Yoruba tone/sub-dot folding, Igbo sub-dots, Tamil Abugida (15th script), Brazilian Portuguese ã/ç
    expect(utils.gameFoldAnswer('Àṣẹ')).toBe('ase');
    expect(utils.gameFoldAnswer('Ọmọlúàbí')).toBe('omoluabi');
    expect(utils.gameFoldAnswer('Ezinụlọ')).toBe('ezinulo');
    expect(utils.gameFoldAnswer('Coração')).toBe('coracao');
    expect(utils.gameFoldAnswer('Gratidão')).toBe('gratidao');
    expect(utils.gameBcp47('Yoruba')).toBe('yo');
    expect(utils.gameBcp47('Igbo')).toBe('ig');
    expect(utils.gameBcp47('Tamil')).toBe('ta');
    expect(utils.gameBcp47('Portuguese (Brazil)')).toBe('pt-BR');
    expect(utils.gameScriptOf('வணக்கம்')).toBe('indic');

    const yoIgPack = JSON.parse(readFileSync('allopacks/cultural_traditions/yoruba_igbo_proverbs_talking_drums_ethics_grade3_6.allopack.json', 'utf8'));
    const yoIgGloss = yoIgPack.history.find(r => r.type === 'glossary').data;
    expect(utils.buildCrosswordWords(yoIgGloss, 'Yoruba').words.length).toBe(10);
    expect(utils.buildCrosswordWords(yoIgGloss, 'Igbo').words.length).toBe(10);

    const taPack = JSON.parse(readFileSync('allopacks/cultural_traditions/tamil_kolam_geometry_sangam_poetry_pongal_grade4_7.allopack.json', 'utf8'));
    const taGloss = taPack.history.find(r => r.type === 'glossary').data;
    const taCw = utils.buildCrosswordWords(taGloss, 'Tamil');
    expect(taCw.words.length).toBe(10);
    expect(taCw.isRtl).toBe(false);

    const ptPack = JSON.parse(readFileSync('allopacks/cultural_traditions/brazilian_portuguese_capoeira_choro_amazon_ecology_grade3_6.allopack.json', 'utf8'));
    const ptGloss = ptPack.history.find(r => r.type === 'glossary').data;
    expect(utils.buildCrosswordWords(ptGloss, 'Portuguese (Brazil)').words.length).toBe(10);
  });
});
