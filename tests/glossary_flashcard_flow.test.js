import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { beforeAll, afterEach, describe, it, expect, vi } from 'vitest';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { loadAlloModule } from './setup.js';
const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');

// Exercise the actual shell effect so same-card retries cannot silently empty the choices.
const shell = readFileSync('AlloFlowANTI.txt', 'utf8').replace(/\r\n/g, '\n');
const effectGuard = shell.indexOf("      if (!isInteractiveFlashcards || !isFlashcardQuizMode || !generatedContent");
const effectStart = shell.lastIndexOf('  useEffect(() => {', effectGuard);
const effectEnd = shell.indexOf('}, [isInteractiveFlashcards, isFlashcardQuizMode, flashcardIndex, generatedContent, flashcardMode, flashcardLang]);', effectGuard);
const shellChoicesEffect = new Function('useEffect', 'isInteractiveFlashcards', 'isFlashcardQuizMode', 'generatedContent', 'flashcardIndex', 'flashcardMode', 'flashcardLang', 'flashcardCorrectAnswer', 'fisherYatesShuffle', 'FLASHCARD_NO_ANSWER', 'setFlashcardOptions', 'setFlashcardFeedback', 'setQuizSelectedOption', shell.slice(effectStart, shell.indexOf(';', effectEnd) + 1));

let unmount;
// Mutation runs load a scratch export copy so a mutant never reaches the shared file.
beforeAll(() => { window.React = React; loadAlloModule('view_glossary_module.js'); loadAlloModule('host_handlers_module.js'); if (process.env.FLASHCARD_EXPORT) new Function(readFileSync(process.env.FLASHCARD_EXPORT, 'utf8'))(); else loadAlloModule('export_module.js'); });
afterEach(() => { unmount?.(); unmount = null; vi.useRealTimers(); vi.restoreAllMocks(); });
function mount(extra = {}, entryOverrides = {}, customDeck = null, instance = '') {
  const base = glossaryMediaProps();
  const data = ['Leaf', 'Root', 'Seed'].map((term, i) => ({ ...base.generatedContent.data[0], entryId: String(i), term, def: 'Definition ' + i, ...entryOverrides }));
  const resource = { ...base.generatedContent, data: customDeck || data };
  if (customDeck) resource.id = 'glossary-evidence';
  if (instance) resource._artifactInstanceId = instance;
  const container = document.createElement('div'); document.body.append(container);
  const root = ReactDOMClient.createRoot(container); let latest, update;
  function App() {
    const [state, set] = React.useState({ isInteractiveFlashcards: true, flashcardIndex: 0, isFlashcardFlipped: false, flashcardMode: 'standard', standardDeckLang: 'English Only', flashcardLang: 'French', isFlashcardQuizMode: false, flashcardOptions: [], flashcardScore: 0, flashcardFeedback: null, quizSelectedOption: null, showFlashcardImages: true, ...extra });
    update = set;
    const props = glossaryMediaProps({ ...state, generatedContent: resource, flashcardCorrectAnswer: item => item.def, closeInteractiveFlashcards: () => set(p => ({ ...p, isInteractiveFlashcards: false })) });
    for (const name of ['FlashcardOptions', 'FlashcardIndex', 'IsFlashcardFlipped', 'FlashcardMode', 'StandardDeckLang', 'FlashcardLang', 'IsFlashcardQuizMode', 'FlashcardScore', 'FlashcardFeedback', 'QuizSelectedOption']) {
      const key = name[0].toLowerCase() + name.slice(1); props['set' + name] = value => set(p => ({ ...p, [key]: typeof value === 'function' ? value(p[key]) : value }));
    }
    if (customDeck) {
      props.filteredGlossaryData = customDeck.map((entry, _originalIdx) => ({ ...entry, _originalIdx }));
      if (extra.flashcardCorrectAnswer) props.flashcardCorrectAnswer = extra.flashcardCorrectAnswer;
      props.setStudentResponses = value => set(p => ({ ...p, studentResponses: value(p.studentResponses || {}) }));
    }
    shellChoicesEffect(React.useEffect, state.isInteractiveFlashcards, state.isFlashcardQuizMode, resource, state.flashcardIndex, state.flashcardMode, state.flashcardLang, props.flashcardCorrectAnswer, value => value, 'Translation unavailable', props.setFlashcardOptions, props.setFlashcardFeedback, props.setQuizSelectedOption);
    props.handleQuizOptionClick = window.AlloModules.createHostHandlers({ ...props, playSound() {}, handleScoreUpdate() {} }).handleQuizOptionClick;
    latest = state;
    return React.createElement(window.AlloModules.GlossaryView, props);
  }
  act(() => root.render(React.createElement(App)));
  unmount = () => { act(() => root.unmount()); container.remove(); };
  return { container, resource, state: () => latest, update: value => act(() => update(p => ({ ...p, ...value }))) };
}
const click = async el => { expect(el).toBeTruthy(); await act(async () => el.click()); };
const advance = async ms => { await act(async () => vi.advanceTimersByTime(ms)); };
const button = (view, text) => [...view.container.querySelectorAll('button')].find(el => el.textContent.trim() === text);
const summary = view => view.container.querySelector('[data-flashcard-summary]');
const counts = view => [...summary(view).querySelectorAll('dd')].map(el => Number(el.textContent));

describe('glossary evidence by meaning and language', () => {
  const deck = [
    { entryId: 'river', term: 'bank', def: 'The edge of a river.', example: 'We sat on the bank and watched the boats.', translations: { French: 'rive: Bord de rivière' } },
    { entryId: 'money', term: 'Bank', def: 'A place that keeps money.', translations: { French: 'banque: Établissement financier' } },
    { entryId: 'cloud', term: 'cloud', def: 'Tiny drops of water in the sky.', translations: { French: 'nuage: Gouttes dans le ciel' } }
  ];
  const study = { isTeacherMode: false, selectedLanguages: [], displayLanguages: [], isInteractiveFlashcards: false };
  const quiz = { isInteractiveFlashcards: true, isFlashcardQuizMode: true, isFlashcardFlipped: true };
  const internals = () => window.AlloModules.TeacherAdventureWritingInternals;
  const audit = v => internals().auditGlossary(v.resource, v.state().studentResponses);
  const pick = (v, text) => [...v.container.querySelectorAll('[data-flashcard-quiz-option]')].find(b => b.textContent.includes(text));
  beforeAll(() => { loadAlloModule('teacher_module.js'); });

  it('keeps each choice legible and identifies both answers when a check is missed', async () => {
    vi.useFakeTimers();
    const cards = [...deck, { entryId: 'rock', term: 'rock', def: 'A solid piece of stone.' }];
    const v = mount({ ...study, ...quiz }, {}, cards);
    const chosen = pick(v, deck[2].def);
    expect(chosen.classList.contains('bg-white')).toBe(true);
    expect(chosen.classList.contains('text-slate-900')).toBe(true);
    await click(chosen);
    const choice = state => v.container.querySelector('[data-flashcard-quiz-state="' + state + '"]');
    expect(choice('wrong').querySelector('[data-quiz-option-result]').textContent).toContain('your answer');
    expect(choice('correct').querySelector('[data-quiz-option-result]').textContent).toContain('correct answer');
    expect(choice('dimmed').classList.contains('border-dashed')).toBe(true);
    for (const state of ['correct', 'wrong', 'dimmed']) {
      expect(choice(state).disabled).toBe(true);
      expect(choice(state).className).not.toMatch(/\bopacity-(?:[0-9]{1,2})\b/);
    }
  });

  it('keeps confidence separate and checks only one bank, even on a fast double pick', async () => {
    vi.useFakeTimers();
    const v = mount({ ...study, studentResponses: { elsewhere: { keep: 3 } } }, {}, deck);
    await click(v.container.querySelector('[data-glossary-inline-study]'));
    await click(v.container.querySelector('[data-glossary-reveal-all]'));
    await click(v.container.querySelector('[data-glossary-mark-got-it="entry:river"]'));
    const selfOnly = v.state().studentResponses;
    expect(audit(v)).toMatchObject({ confidentCount: 1, masteredCount: 0, checkedCount: 0, accuracyPct: null });
    v.update(quiz);
    expect(pick(v, deck[1].def)).toBeUndefined();
    expect(v.container.querySelector('[data-flashcard-face="back"] [data-glossary-example-sentence]')?.textContent).toContain('watched the boats');
    expect(v.container.querySelector('[data-flashcard-action-bar] button[aria-keyshortcuts="1"]')).toBeNull();
    expect(button(v, 'Correct')).toBeUndefined();
    const wrong = pick(v, deck[2].def);
    await act(async () => { wrong.click(); pick(v, deck[0].def).click(); });
    expect(v.state().flashcardFeedback).toBe('incorrect');
    const missed = v.state().studentResponses;
    expect(missed.elsewhere).toEqual({ keep: 3 });
    expect(missed[v.resource.id].glossaryMastery.masteredTerms).toEqual([]);
    expect(JSON.stringify(missed)).not.toContain(deck[2].def);
    expect(audit(v)).toMatchObject({ checkedCount: 1, checkedTermCount: 1, masteredCount: 0, firstCorrectCount: 0, accuracyPct: 0, reviewCount: 1 });
    expect(audit(v).entries.map(e => e.missed)).toEqual([true, false, false]);
    const group = responses => internals().aggregateClassCrossTool(responses.map(r => ({ history: [v.resource], responses: r })));
    expect(group([{}, selfOnly])).toMatchObject({ glossaryStudentCount: 0, avgGlossaryCheckAccuracyPct: null });
    expect(group([{}, selfOnly, missed])).toMatchObject({ glossaryStudentCount: 1, avgGlossaryCheckAccuracyPct: 0 });
    v.update({ isInteractiveFlashcards: false, isFlashcardQuizMode: false });
    expect(v.container.querySelector('[data-glossary-check-cue]')?.textContent).toContain('last quiz miss');
    v.update(quiz);
    await click(pick(v, deck[0].def));
    expect(audit(v)).toMatchObject({ checkedCount: 1, firstCorrectCount: 0, correctedCount: 1, accuracyPct: 100, reviewCount: 0 });
    expect(group([{}, missed, v.state().studentResponses])).toMatchObject({ glossaryStudentCount: 2, avgGlossaryCheckAccuracyPct: 50 });
    const reordered = { ...v.resource, data: [deck[1], deck[0], deck[2]] };
    expect(internals().auditGlossary(reordered, v.state().studentResponses).entries.map(e => e.mastered)).toEqual([false, true, false]);
    const edited = { ...v.resource, data: [{ ...deck[0], def: 'A new meaning.' }, deck[1], deck[2]] };
    expect(internals().auditGlossary(edited, v.state().studentResponses).checkedCount).toBe(0);
  });

  it('keeps first and latest results on their own imported copies even when every entry is identical', async () => {
    vi.useFakeTimers();
    const copies = ['artifact-glossary-one', 'artifact-glossary-two'].map(_artifactInstanceId =>
      ({ id: 'glossary-evidence', type: 'glossary', _artifactInstanceId, data: deck }));
    const openCopy = (index, studentResponses = {}) => mount({ ...study, ...quiz, history: copies, studentResponses }, {}, deck, copies[index]._artifactInstanceId);
    const report = (index, responses, history = copies) => internals().auditGlossary(copies[index], responses, history);

    const a = openCopy(0);
    await click(pick(a, deck[2].def));
    const first = a.state().studentResponses;
    expect(report(0, first)).toMatchObject({ checkedCount: 1, reviewCount: 1, accuracyPct: 0 });
    expect(report(1, first)).toMatchObject({ checkedCount: 0, accuracyPct: null });
    const unscoped = JSON.parse(JSON.stringify(first));
    delete unscoped['glossary-evidence'].glossaryMastery.instanceId;
    expect(report(0, unscoped, [copies[0]]).checkedCount).toBe(1);
    expect(report(0, unscoped).checkedCount).toBe(0);
    expect(report(1, unscoped).checkedCount).toBe(0);
    unmount();
    const b = openCopy(1, first);
    await click(pick(b, deck[0].def));
    const both = b.state().studentResponses;
    expect(report(1, both)).toMatchObject({ checkedCount: 1, firstCorrectCount: 1, accuracyPct: 100 });
    expect(report(0, both)).toMatchObject({ checkedCount: 1, firstCorrectCount: 0, reviewCount: 1, accuracyPct: 0 });
    expect(report(1, first).checkedCount).toBe(0);
    expect(JSON.stringify(both)).not.toContain(deck[0].def);
    unmount();
    const again = openCopy(0, both);
    await click(pick(again, deck[0].def));
    const corrected = again.state().studentResponses;
    expect(report(0, corrected)).toMatchObject({ firstCorrectCount: 0, correctedCount: 1, accuracyPct: 100 });
    expect(report(1, corrected)).toMatchObject({ firstCorrectCount: 1, correctedCount: 0 });
  });

  it('keeps device confidence ratings on their own copy', async () => {
    vi.useFakeTimers();
    const openCopy = instance => mount({ ...study, isInteractiveFlashcards: true }, {}, deck, instance);
    const original = openCopy('artifact-ratings-one');
    await click(button(original, 'Known'));
    unmount();
    const second = openCopy('artifact-ratings-two');
    expect(second.container.querySelector('[data-flashcard-progress-dots] button').getAttribute('aria-label')).toContain('Not rated');
    unmount();
    const reopened = openCopy('artifact-ratings-one');
    expect(reopened.container.querySelector('[data-flashcard-progress-dots] button').getAttribute('aria-label')).toContain('Known');
  });

  const meanings = '[data-flashcard-meanings]';
  const pairedDeck = [deck[0], { ...deck[1], example: 'My bank keeps my coins safe.' }];
  const chooseSentence = (v, part) => [...v.container.querySelectorAll('[data-meaning-choice]')].find(el => el.textContent.includes(part));
  it.each([
    ['already fits', 260, 515, 0],
    ['feedback below the card window', 380, 636, 100],
    ['long response would hide the choice', 80, 900, 72],
  ])('reveals feedback in the card without losing the choice when %s', async (_, choiceTop, responseBottom, scroll) => {
    vi.useFakeTimers();
    const v = mount({ ...study, isInteractiveFlashcards: true, isFlashcardFlipped: true }, {}, pairedDeck);
    const details = v.container.querySelector(meanings);
    await click(details.querySelector('summary'));
    const dialog = details.closest('[data-glossary-flashcard-dialog]');
    const response = details.querySelector('[data-meaning-response]');
    const selected = chooseSentence(v, 'boats');
    vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 544 });
    vi.spyOn(selected, 'getBoundingClientRect').mockReturnValue({ top: choiceTop, bottom: choiceTop + 70 });
    vi.spyOn(response, 'getBoundingClientRect').mockReturnValue({ bottom: responseBottom });
    const before = JSON.stringify(v.state());
    selected.focus();
    await click(selected);
    expect(response.textContent).toContain(deck[0].def);
    expect(document.activeElement).toBe(selected);
    expect(dialog.scrollTop).toBe(scroll);
    expect(JSON.stringify(v.state())).toBe(before);
    await click(details.querySelector('[data-meaning-swap]'));
    expect(response.textContent).toBe('');
    expect(document.activeElement).toBe(details.querySelector('[data-meaning-prompt]'));
    expect(dialog.scrollTop).toBe(scroll);
  });

  it('offers optional practice only after the scored answer and leaves even an earlier miss unchanged', async () => {
    vi.useFakeTimers();
    const handleSpeak = vi.fn();
    const v = mount({ ...study, ...quiz, handleSpeak }, {}, [...pairedDeck, deck[2]]);
    const find = selector => v.container.querySelector(selector);
    expect(find(meanings)).toBeNull();
    await click(pick(v, deck[2].def));
    await advance(15);
    const snapshot = JSON.stringify(v.state());
    expect(document.activeElement).toBe(find(meanings + ' summary'));
    await click(find(meanings + ' summary'));
    expect(v.state().isFlashcardFlipped).toBe(true);
    expect(find('[data-meaning-prompt]').textContent).toContain(deck[1].def);
    await click(chooseSentence(v, 'boats'));
    expect(find('[data-meaning-response]').textContent).toContain(deck[0].def);
    await click(chooseSentence(v, 'coins'));
    expect(find('[data-meaning-response]').textContent).toContain('helped you decide');
    expect(chooseSentence(v, 'coins').getAttribute('aria-pressed')).toBe('true');
    await click(find('[data-meaning-swap]'));
    expect(find('[data-meaning-response]').textContent).toBe('');
    expect(document.activeElement).toBe(find('[data-meaning-prompt]'));
    expect(find('[data-meaning-prompt]').textContent).toContain(deck[0].def);
    await click(find('[data-meaning-listen]'));
    const [text, , , , language] = handleSpeak.mock.calls.at(-1);
    expect(text).toContain(deck[0].def);
    for (const row of pairedDeck) expect(text).toContain(row.example);
    expect(language).toBe('English');
    await click(chooseSentence(v, 'boats'));
    expect(JSON.stringify(v.state())).toBe(snapshot);
    expect(audit(v)).toMatchObject({ checkedCount: 1, firstCorrectCount: 0, reviewCount: 1, accuracyPct: 0 });
    v.update({ flashcardMode: 'language', flashcardLang: 'French' });
    expect(find(meanings)).toBeNull();
  });

  it('keeps a same-word-only deck usable without a score, rating, flip, or stray keyboard navigation', async () => {
    vi.useFakeTimers();
    const v = mount({ ...study, ...quiz }, {}, pairedDeck);
    const details = v.container.querySelector(meanings);
    expect(details).toBeTruthy();
    await click(details.querySelector('summary'));
    const choice = chooseSentence(v, 'coins');
    await click(choice);
    for (const key of ['1', '2', ' ', 'ArrowRight', 'p']) {
      act(() => { choice.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); });
    }
    await advance(500);
    expect(v.state()).toMatchObject({ flashcardIndex: 0, isFlashcardFlipped: true, flashcardScore: 0 });
    expect(v.state().studentResponses).toBeUndefined();
    expect(audit(v).checkedCount).toBe(0);
    expect(v.container.querySelectorAll('[data-flashcard-quiz-option]')).toHaveLength(0);
    v.update({ flashcardIndex: 1 });
    expect(v.container.querySelector(meanings).open).toBe(false);
    expect(v.container.querySelector('[data-meaning-response]').textContent).toBe('');
  });

  it('shows the comparison on the study back only, including when both examples are optional', async () => {
    vi.useFakeTimers();
    const v = mount({ ...study, isInteractiveFlashcards: true }, {}, deck);
    expect(v.container.querySelector(meanings)).toBeNull();
    v.update({ isFlashcardFlipped: true });
    const box = v.container.querySelector(meanings);
    expect(box.textContent).toContain('draw an example');
    expect([...box.querySelectorAll('li')].map(el => el.textContent)).toEqual(deck.slice(0, 2).map(row => row.def));
    expect(box.querySelector('[data-meaning-choice]')).toBeNull();
    v.update({ isFlashcardFlipped: false });
    expect(v.container.querySelector(meanings)).toBeNull();
  });

  it.each([
    ['identical example', { example: 'WE sat on the BANK   and watched the boats!' }, true],
    ['missing target', { example: 'The banker put the coins in a box.' }, true],
    ['quote in another language', { example: '', contextSentence: 'Die Bank ist klein.', contextSentenceLanguage: 'German' }, true],
    ['duplicate definition', { def: 'THE EDGE OF A RIVER!' }, false],
    ['different definition language', { definitionLanguage: 'German' }, false],
    ['same spelling in a different language', { termLanguage: 'German', definitionLanguage: 'English' }, false],
    ['unusable definition', { def: ' ' }, false]
  ])('does not offer a choice with %s', (_case, changes, stillComparable) => {
    const v = mount({ ...study, isInteractiveFlashcards: true, isFlashcardFlipped: true }, {}, [pairedDeck[0], { ...pairedDeck[1], ...changes }]);
    expect(!!v.container.querySelector(meanings)).toBe(stillComparable);
    expect(v.container.querySelector('[data-meaning-choice]')).toBeNull();
  });

  it('ends unscorable rounds in study mode without a zero, a retry loop or changed evidence', async () => {
    vi.useFakeTimers();
    const v = mount({ ...study, ...quiz, flashcardIndex: 1 }, {}, pairedDeck);
    await click(v.container.querySelector('[data-help-key="flashcard_next"]'));
    expect(summary(v).querySelector('[data-flashcard-unscored]')).toBeTruthy();
    expect(summary(v).querySelector('h2').textContent).toBe('No score this round');
    expect(summary(v).textContent).not.toMatch(/%|Start again|Review cards needing practice/);
    expect(summary(v).querySelector('[role="progressbar"]')).toBeNull();
    await click(summary(v).querySelector('[data-flashcard-study-unmatched]'));
    expect(v.state()).toMatchObject({ isFlashcardQuizMode: false, isFlashcardFlipped: false, flashcardIndex: 0 });
    expect(audit(v).checkedCount).toBe(0);
  });

  it('uses only checked answers in a partial round and still offers the skipped cards', async () => {
    vi.useFakeTimers();
    const v = mount({ ...study, ...quiz, flashcardIndex: 2 }, {}, deck);
    await click(pick(v, deck[2].def));
    await advance(2000);
    expect(counts(v)).toEqual([1, 0, 2]);
    expect(summary(v).querySelector('[data-flashcard-checked-total]').textContent).toContain('1 out of 1');
    expect(summary(v).textContent).not.toMatch(/%/);
    expect(summary(v).querySelector('[data-flashcard-summary-mastered]')).toBeNull();
    expect(summary(v).textContent).toContain('Review cards needing practice (2)');
    expect(audit(v)).toMatchObject({ checkedCount: 1, accuracyPct: 100 });
  });

  it('clarifies an unanswered round and keeps a retry available if choices exist', async () => {
    vi.useFakeTimers();
    const v = mount({ ...study, ...quiz, flashcardIndex: 2 }, {}, deck);
    await click(v.container.querySelector('[data-help-key="flashcard_next"]'));
    expect(summary(v).querySelector('[data-flashcard-checked-total]').textContent).toContain('No answers were checked');
    expect(summary(v).textContent).not.toMatch(/%/);
    expect(summary(v).textContent).toContain('Review cards needing practice (3)');
  });

  it('reports unavailable speech inside the open card, preserving focus, answers and a retry', async () => {
    vi.useFakeTimers();
    const handleSpeak = vi.fn().mockResolvedValueOnce({ audioUnavailable: true }).mockResolvedValueOnce(undefined);
    const v = mount({ ...study, isInteractiveFlashcards: true, handleSpeak }, {}, deck);
    await advance(5);
    const front = v.container.querySelector('[data-flashcard-face="front"] button[data-flashcard-speech-btn]');
    const status = v.container.querySelector('[data-flashcard-speech-status]');
    front.focus();
    await click(front);
    expect(status.textContent).toContain('try again');
    expect(document.activeElement).toBe(front);
    expect(v.state().isFlashcardFlipped).toBe(false);
    await click(front);
    expect(status.textContent).toBe('');
    expect(handleSpeak).toHaveBeenCalledTimes(2);
    expect(audit(v).checkedCount).toBe(0);
  });

  it('shows a late playback error only on the requesting card and can replay in place', async () => {
    vi.useFakeTimers();
    let fail;
    const playbackDone = new Promise(resolve => { fail = resolve; });
    const handleSpeak = vi.fn().mockResolvedValueOnce({ playbackDone }).mockResolvedValueOnce({ playbackDone: Promise.resolve() });
    const v = mount({ ...study, isInteractiveFlashcards: true, handleSpeak }, {}, deck);
    await advance(5);
    const front = v.container.querySelector('[data-flashcard-face="front"] button[data-flashcard-speech-btn]');
    const status = v.container.querySelector('[data-flashcard-speech-status]');
    front.focus();
    await click(front);
    expect(status.textContent).toBe('');
    await act(async () => { fail({ audioUnavailable: true }); });
    expect(status.textContent).toContain('try again');
    expect(document.activeElement).toBe(front);
    await click(front);
    expect(status.textContent).toBe('');
    expect(handleSpeak).toHaveBeenCalledTimes(2);
    expect(audit(v).checkedCount).toBe(0);
  });

  it('ignores the old recording after the same Listen button is used again', async () => {
    vi.useFakeTimers();
    let fail;
    const first = new Promise(resolve => { fail = resolve; });
    const handleSpeak = vi.fn().mockResolvedValueOnce({ playbackDone: first }).mockResolvedValueOnce({ playbackDone: Promise.resolve() });
    const v = mount({ ...study, isInteractiveFlashcards: true, handleSpeak }, {}, deck);
    const front = v.container.querySelector('[data-flashcard-face="front"] button[data-flashcard-speech-btn]');
    await click(front);
    await click(front);
    await act(async () => { fail({ audioUnavailable: true }); });
    expect(v.container.querySelector('[data-flashcard-speech-status]').textContent).toBe('');
    expect(v.state().flashcardIndex).toBe(0);
  });

  it('does not announce a delayed audio failure on the next card or after a successful request', async () => {
    vi.useFakeTimers();
    let complete;
    const handleSpeak = vi.fn().mockReturnValueOnce(new Promise(resolve => { complete = resolve; }));
    const stopPlayback = vi.fn();
    const v = mount({ ...study, isInteractiveFlashcards: true, handleSpeak, stopPlayback }, {}, deck);
    const front = v.container.querySelector('[data-flashcard-face="front"] button[data-flashcard-speech-btn]');
    await click(front);
    stopPlayback.mockClear();
    await click(v.container.querySelector('[data-help-key="flashcard_next"]'));
    expect(stopPlayback).toHaveBeenCalled();
    await advance(200);
    expect(v.state().flashcardIndex).toBe(1);
    await act(async () => complete({ audioUnavailable: true }));
    expect(v.container.querySelector('[data-flashcard-speech-status]').textContent).toBe('');
    expect(audit(v).checkedCount).toBe(0);
  });

  it('does not count an unsupported or ambiguous quiz, or map an older mark to two meanings', async () => {
    vi.useFakeTimers();
    const v = mount({ ...study, ...quiz }, {}, deck.slice(0, 2));
    expect(v.container.querySelectorAll('[data-flashcard-quiz-option]')).toHaveLength(0);
    expect(v.container.querySelector('[data-flashcard-quiz-feedback]').textContent).toContain('No fair match');
    expect(audit(v).checkedCount).toBe(0);
    const old = { [v.resource.id]: { glossaryMastery: { masteredTerms: ['bank'] } } };
    expect(internals().auditGlossary(v.resource, old).masteredCount).toBe(0);
  });

  it('reopens a reordered deck with the missed meaning still in the review queue despite a confidence mark', async () => {
    vi.useFakeTimers();
    const v = mount({ ...study, ...quiz }, {}, deck);
    await click(pick(v, deck[2].def));
    v.update({ isInteractiveFlashcards: false, isFlashcardQuizMode: false });
    v.update({ isInteractiveFlashcards: true, isFlashcardFlipped: false });
    await click(button(v, 'Known'));
    expect(audit(v)).toMatchObject({ confidentCount: 1, reviewCount: 1, accuracyPct: 0 });
    const previous = v.state().studentResponses;
    unmount();
    const reopened = mount({ ...study, isInteractiveFlashcards: true, studentResponses: previous }, {}, [deck[1], deck[2], deck[0]]);
    for (let n = 0; n < 3; n++) {
      await click(reopened.container.querySelector('[data-help-key="flashcard_next"]'));
      await advance(220);
    }
    expect(counts(reopened)).toEqual([0, 1, 2]);
    expect(reopened.container.querySelector('[data-flashcard-review-cue]')?.textContent).toContain('last quiz');
  });

  it('keeps a missed definition and a correct translation separate and ignores a replaced translation', async () => {
    vi.useFakeTimers();
    const getAnswer = (item, mode, lang) => mode === 'language' ? item.translations[lang].split(': ')[1] : item.def;
    const v = mount({ ...study, ...quiz, flashcardCorrectAnswer: getAnswer }, {}, deck);
    await click(pick(v, deck[2].def));
    v.update({ flashcardMode: 'language', flashcardLang: 'French' });
    await click(pick(v, 'Bord de rivière'));
    expect(audit(v)).toMatchObject({ checkedTermCount: 1, checkedCount: 2, correctCount: 1, reviewCount: 1, accuracyPct: 50 });
    const changed = { ...v.resource, data: [{ ...deck[0], translations: { French: 'rive: Rive du fleuve' } }, ...deck.slice(1)] };
    expect(internals().auditGlossary(changed, v.state().studentResponses)).toMatchObject({ checkedCount: 1, correctCount: 0 });
    const holder = document.createElement('div');
    const review = ReactDOMClient.createRoot(holder);
    try {
      act(() => review.render(React.createElement(window.AlloModules.GlossaryReviewCard,
        { item: v.resource, studentName: 'Example', studentId: 'practice', studentResponses: v.state().studentResponses })));
      expect(holder.querySelector('[data-glossary-review-summary]').textContent).toContain('Terms checked 1/3');
      expect(holder.querySelector('[data-glossary-review-summary]').textContent).toContain('1/2 (50%)');
      expect(holder.querySelector('[data-glossary-review-entry]').textContent).toContain('Review next');
      expect(holder.querySelector('[data-glossary-review-entry]').textContent).toContain('French');
      const snapshot = v.state().studentResponses;
      const portfolio = internals().buildStudentMasterPortfolioHtml({ studentNickname: 'Example', history: [v.resource], responses: snapshot }, {});
      expect(portfolio).toContain('Terms checked 1/3');
      expect(portfolio).toContain('Correct on first check 1/2');
      expect(portfolio).toContain('Correct on latest check 1/2 (50%)');

      let captured;
      vi.spyOn(URL, 'createObjectURL').mockImplementation(blob => { captured = blob; return 'blob:study-sheet'; });
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
      await click(holder.querySelector('[data-testid="teacher-glossary-export-html"]'));
      // FileReader uses the browser event loop, outside the timed quiz interactions.
      vi.useRealTimers();
      const html = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(captured);
      });
      const sheet = new DOMParser().parseFromString(html, 'text/html');
      expect(sheet.body.textContent).toContain('Terms checked 1/3');
      expect(sheet.body.textContent).toContain('Correct on latest check 1/2 (50%)');
      const rows = sheet.querySelectorAll('tbody tr');
      expect(rows[0].textContent).toContain('Definition — Missed on latest check');
      expect(rows[0].textContent).toContain('French — Correct on first and latest check');
      expect(rows[1].textContent).toContain('No quiz check yet');
      expect(v.state().studentResponses).toBe(snapshot);
    } finally { act(() => review.unmount()); }
  });
});

describe('glossary flashcard review rounds', () => {
  it('announces positions within a practice retry round', async () => {
    vi.useFakeTimers(); const v = mount();
    // 2026-10-19: the self-rating buttons use the summary's words ("Known" / "Needs practice").
    await click(button(v, 'Known')); await advance(200);
    await click(v.container.querySelector('[data-help-key="flashcard_next"]')); await advance(200);
    await click(v.container.querySelector('[data-help-key="flashcard_next"]'));
    await click(button(v, 'Review cards needing practice (2)'));
    expect(v.container.querySelector('#flashcard-live-status').textContent).toContain('1 of 2: Root');
    await click(v.container.querySelector('[data-help-key="flashcard_next"]')); await advance(200);
    expect(v.container.querySelector('#flashcard-live-status').textContent).toContain('2 of 2: Seed');
  });
  it.each([
    ['Feuille: Une partie de la plante: elle capte la lumière.', 'Une partie de la plante: elle capte la lumière.'],
    ['Une partie de la plante qui capte la lumière.', 'Une partie de la plante qui capte la lumière.'],
  ])('shows and reads the full translated definition for %s', async (translation, definition) => {
    const handleSpeak = vi.fn();
    const v = mount({ isFlashcardFlipped: true, standardDeckLang: 'French', handleSpeak }, { translations: { French: translation } });
    const read = v.container.querySelector('[data-flashcard-face="back"] button[aria-label="Read translated definition: French"]');
    expect(read.textContent).toBe(definition);
    await click(read);
    // Speech now names the deck language so the French voice reads it.
    expect(handleSpeak).toHaveBeenCalledWith(definition, 'fc-back-def-French', 0, false, 'French');
  });
  it('summarizes rated and skipped cards, reviews only remaining cards, and restarts the full deck', async () => {
    vi.useFakeTimers(); const v = mount();
    await click(button(v, 'Known')); await advance(200); expect(v.state().flashcardIndex).toBe(1);
    await click(button(v, 'Needs practice')); await advance(200); expect(v.state().flashcardIndex).toBe(2);
    await click(v.container.querySelector('[data-help-key="flashcard_next"]'));
    expect(counts(v)).toEqual([1, 1, 1]); expect(document.activeElement).toBe(summary(v).querySelector('h2'));
    await click(button(v, 'Review cards needing practice (2)')); expect(v.state().flashcardIndex).toBe(1);
    expect(v.container.querySelector('[data-help-key="flashcard_prev"]').disabled).toBe(true);
    await click(button(v, 'Known')); await advance(200); expect(v.state().flashcardIndex).toBe(2);
    await click(button(v, 'Known')); expect(counts(v)).toEqual([3, 0, 0]);
    expect(button(v, 'Review cards needing practice (0)')).toBeUndefined();
    await click(button(v, 'Start again')); expect(summary(v)).toBeNull(); expect(v.state().flashcardIndex).toBe(0); expect(v.state().showFlashcardImages).toBe(true);
    await click(v.container.querySelector('[data-help-key="flashcard_next"]')); await advance(200);
    await click(v.container.querySelector('[data-help-key="flashcard_next"]')); await advance(200);
    await click(v.container.querySelector('[data-help-key="flashcard_next"]')); expect(counts(v)).toEqual([0, 0, 3]);
  });
  it('routes quiz completion into the summary and keeps a focused retry round inside its selected cards', async () => {
    vi.useFakeTimers(); const v = mount({ isFlashcardQuizMode: true, isFlashcardFlipped: true });
    // 2026-10-19: a wrong pick no longer moves on by itself; it waits for Next
    // so the student can read the right answer.
    await click(button(v, 'Definition 1')); await advance(1500); await advance(200);
    expect(v.state().flashcardIndex).toBe(0); expect(v.state().flashcardFeedback).toBe('incorrect');
    await click(v.container.querySelector('[data-help-key="flashcard_next"]')); await advance(200);
    expect(v.state().flashcardIndex).toBe(1); expect(v.state().quizSelectedOption).toBeNull();
    v.update({ isFlashcardFlipped: true }); await click(button(v, 'Definition 1')); await advance(1500); await advance(200);
    v.update({ isFlashcardFlipped: true }); await click(button(v, 'Definition 2')); await advance(1500);
    expect(counts(v)).toEqual([2, 1, 0]);
    await click(button(v, 'Review cards needing practice (1)')); expect(v.state().flashcardIndex).toBe(0);
    v.update({ isFlashcardFlipped: true }); await click(button(v, 'Definition 0')); await advance(1500);
    expect(counts(v)).toEqual([3, 0, 0]); expect(v.state().flashcardIndex).toBe(0);
    await click(button(v, 'Start again')); v.update({ isFlashcardFlipped: true });
    expect(v.state().flashcardOptions).toContain('Definition 0');
    await click(button(v, 'Definition 0')); expect(v.state().flashcardFeedback).toBe('correct');
  });
  it('ignores delayed quiz navigation after closing the deck', async () => {
    vi.useFakeTimers(); const v = mount({ isFlashcardQuizMode: true, isFlashcardFlipped: true });
    await click(button(v, 'Definition 1')); await click(v.container.querySelector('[role="dialog"] button[aria-label="Close"]'));
    await advance(2000); expect(v.state().flashcardIndex).toBe(0); expect(v.container.querySelector('[role="dialog"]')).toBeNull();
  });
  it('shows only the active face and clears a completed round when the deck reopens', async () => {
    vi.useFakeTimers(); const v = mount({ flashcardIndex: 2 });
    expect(v.container.querySelector('[data-flashcard-face="front"]').style.display).toBe('flex');
    expect(v.container.querySelector('[data-flashcard-face="back"]').style.display).toBe('none');
    await click(button(v, 'Definition'));
    expect(v.container.querySelector('[data-flashcard-face="front"]').style.display).toBe('none');
    await click(v.container.querySelector('[data-help-key="flashcard_next"]')); expect(summary(v)).toBeTruthy();
    v.update({ isInteractiveFlashcards: false }); v.update({ isInteractiveFlashcards: true, flashcardIndex: 0 }); expect(summary(v)).toBeNull();
  });
});

describe('standalone flashcard pictures', () => {
  it.each(['standard', 'language'])('exports pictures, escaped alt text, and credits in %s mode', async mode => {
    let captured; vi.spyOn(URL, 'createObjectURL').mockImplementation(blob => { captured = blob; return 'blob:download'; });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const base = glossaryMediaProps().generatedContent.data[0];
    const desc = 'A "leaf" & <veins>.';
    const data = [{ ...base, imageAlt: desc, imageAttribution: { set: 'Mulberry', author: 'Steve Lee', license: 'CC BY-SA 4.0' } }, { ...base, imageAlt: 'Old', imageAltHash: 'stale' }, { ...base, image: 'javascript:alert(1)' }, { ...base, image: null }];
    const escapeXml = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
    window.AlloModules.createExport({ liveRef: { current: { generatedContent: { type: 'glossary', data }, t: key => key } }, escapeXml }).handleExportFlashcards(mode);
    const html = await new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.readAsText(captured); });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    expect(doc.querySelectorAll('.card-container')).toHaveLength(4); expect(doc.querySelectorAll('img')).toHaveLength(2);
    expect(doc.querySelector('img').alt).toBe(desc); // A description written for an earlier picture is not used; the picture is named by its term (batch 2, 10-19).
    expect(doc.querySelectorAll('img')[1].alt).toBe(base.term); expect(doc.querySelectorAll('img')[1].getAttribute('role')).toBeNull();
    expect(doc.querySelector('figcaption').textContent).toContain('CC BY-SA 4.0'); expect(doc.querySelector('veins')).toBeNull(); expect(html).not.toContain('javascript:');
  });

  // 2026-09-28: the caption had set, author and licence only. CC BY/BY-SA also ask
  // for the title, the licence and source addresses, and that a change is said.
  it('puts a short credit on each card and every full credit, once, on a closing page', async () => {
    loadAlloModule('alt_text_module.js');
    let captured; vi.spyOn(URL, 'createObjectURL').mockImplementation(blob => { captured = blob; return 'blob:download'; });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const base = glossaryMediaProps().generatedContent.data[0];
    const photo = { set: 'Wikimedia Commons', title: 'Oak leaf', author: 'Kim', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', via: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Oak.jpg', modified: true };
    const symbol = { set: 'Mulberry Symbols', author: 'Steve Lee', license: 'CC BY-SA 4.0', licenseUrl: 'javascript:alert(1)' };
    const data = [{ ...base, imageAttribution: photo }, { ...base, imageAttribution: symbol }, { ...base, imageAttribution: symbol }, { ...base, image: null, imageAttribution: photo }];
    const labels = { 'flashcards.picture_credits': 'Picture credits', 'flashcards.credit_license': 'License', 'flashcards.credit_source': 'Source' };
    window.AlloModules.createExport({ liveRef: { current: { generatedContent: { type: 'glossary', data }, t: key => labels[key] || key } }, escapeXml: value => String(value) }).handleExportFlashcards('standard');
    const html = await new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.readAsText(captured); });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    expect([...doc.querySelectorAll('figcaption')].map(node => node.textContent)).toEqual([
      '"Oak leaf" by Kim, CC BY 2.0, via Wikimedia Commons, edited', 'Mulberry Symbols by Steve Lee, CC BY-SA 4.0', 'Mulberry Symbols by Steve Lee, CC BY-SA 4.0']);
    const page = doc.querySelector('[data-picture-credits]');
    expect(page.querySelector('h2').textContent).toBe('Picture credits');
    expect([...page.querySelectorAll('li')].map(node => node.textContent)).toEqual([
      '"Oak leaf" by Kim, CC BY 2.0, via Wikimedia Commons, edited (License: https://creativecommons.org/licenses/by/2.0; Source: https://commons.wikimedia.org/wiki/File:Oak.jpg)',
      'Mulberry Symbols by Steve Lee, CC BY-SA 4.0']);
    expect(html).not.toContain('javascript:');
  });

  it('adds no credits page when no picture has a credit', async () => {
    let captured; vi.spyOn(URL, 'createObjectURL').mockImplementation(blob => { captured = blob; return 'blob:download'; });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const base = glossaryMediaProps().generatedContent.data[0];
    window.AlloModules.createExport({ liveRef: { current: { generatedContent: { type: 'glossary', data: [{ ...base, imageAttribution: null }] }, t: key => key } }, escapeXml: value => String(value) }).handleExportFlashcards('standard');
    const html = await new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.readAsText(captured); });
    expect(new DOMParser().parseFromString(html, 'text/html').querySelector('[data-picture-credits]')).toBeNull();
  });
});
