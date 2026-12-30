// 2026-12-08 (round 6): "Use another word" in the Word Sounds maker (packets-make.html, step 3, the panel "Words for
// the check after teaching"). The teacher sets a real follow-up word aside; the page keeps the words in
// state.followUpSkip, hands them to the builder as options.skipFollowUpWords, and draws what the builder reports:
//   followUps.sounds[i].words[j].left  how many other words could take this real word's place (0: none)
//   followUps.swapped                  [{ sound, from, to, passed }], one row for each place that holds another word
// The maker's own functions are lifted from packets-make.js and run with a state of our own, on the page's own HTML.
import { beforeEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');
const MAKER = read('packets-make.js');
const PAGE = read('packets-make.html');
const reopen = require('../packets_reopen.js');

// A whole function of the page, by name (two-space indent, ends at the first line that is only its closing brace).
const fn = (name) => {
  const start = indexOfOrThrow(MAKER, '\n  function ' + name + '(');
  expect([name, start > 0]).toEqual([name, true]);
  return MAKER.slice(start, indexOfOrThrow(MAKER, '\n  }\n', { from: start }) + 4);
};
// A one-line statement of the page that starts with these words.
const line = (starts) => {
  const start = indexOfOrThrow(MAKER, '\n  ' + starts);
  expect([starts, start > 0]).toEqual([starts, true]);
  return MAKER.slice(start, indexOfOrThrow(MAKER, '\n', { from: start + 1 }) + 1);
};
const count = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));
const listed = (names) => (names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names.join(''));
const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text != null) node.textContent = text; return node; };
const show = (id, on) => { const node = $(id); if (node) node.hidden = !on; };
const setText = (id, text) => { const node = $(id); if (node) node.textContent = text; };
const seen = (id) => !!$(id) && !$(id).hidden && !$(id).closest('[hidden]');
const openPage = () => {
  document.body.innerHTML = PAGE.slice(indexOfOrThrow(PAGE, '<body'), PAGE.lastIndexOf('</body>')).replace(/^<body[^>]*>/, '');
  for (const id of ['step-1', 'step-2', 'step-3']) $(id).hidden = false;
};

const OPTION_FNS = () => line('var SEG_CHIP_COUNTS = ') + line('var MAX_SKIP_WORDS = ')
  + ['currentHelpPlan', 'cleanSkipWords', 'segChipCount', 'extraOptionsOffered', 'addExtraOptions', 'keepExtraOptions', 'recallExtraOptions', 'extraOptionParts'].map(fn).join('\n');
// [help mode, format, teaches after a miss]. "Choose myself" teaches only with "help after a miss" on.
const MODES = [
  ['standard', 'graduated', {}, false], ['practice', 'graduated', {}, true], ['dynamic', 'graduated', {}, true], ['dynamic', 'sandwich', {}, true],
  ['check', 'graduated', {}, false], ['check', 'sandwich', {}, false], ['custom', 'graduated', { helpAfterMiss: true }, true], ['custom', 'graduated', { helpAfterMiss: false }, false],
];
const stateOf = (over) => Object.assign({ activities: ['isolation', 'blending', 'segmentation'], helpMode: 'dynamic', dynamicFormat: 'graduated', helpBefore: false, helpAfterMiss: true, helpAfterItem: true,
  helpShort: false, hideEndScore: false, segExtraChips: '', matchedRetest: false, followUpSkip: [], tracing: 'both', choices: 'medium', mode: 'own', homeLanguages: [], bilingualGlossary: {}, includeAttribution: true }, over || {});

// The page's own packetOptions, with stand-ins for what it does not need here.
// 2026-12-12 (c241805296, word-start review): packetOptions also asks filterStartsOn() and wordStartReview(). The
// stand-ins are a fresh packet's own answers: the filter on (the builder's default too) and no word kept by review.
const optionsFor = (state, activities) => new Function('state', 'cleanHomeLanguages', 'cleanGlossaryObj', 'loader', 'autoQrCtrl', 'core', 'dictionary', 'wordlist', 'toWav', 'toMp3', 'symbols',
  'getStrictMatcher', 'CHOICE_LEVELS', 'teachFocus', 'previewOmit', 'previewSeeds', '$', 'window', 'count', 'filterStartsOn', 'wordStartReview',
  OPTION_FNS() + fn('packetOptions') + 'return packetOptions;')(state, () => [], () => ({}), {}, null, {}, {}, {}, null, null, null, () => null, ['easy', 'medium', 'all'],
  { sound: '', confused: '', script: false }, {}, {}, () => null, {}, count, () => true, () => ({ acts: [], words: [], key: '', kept: false, pending: false }))({ words: ['ship', 'shop'], activities: activities || ['isolation', 'blending'], seed: 1, title: 'T', picked: null }, {}, null, null, '');

// The panel's functions, with the page's remember and makeSoon replaced: makeSoon puts the panel away (as clearBuilt
// does) and, as a browser does when the focused button is hidden, the keyboard focus goes back to the page.
const PANEL = () => line('var SOUND_NAMES = ') + line('function soundName(') + line('var FOLLOW_UP_KINDS = ') + line('var MAX_SKIP_WORDS = ') + line('var USE_ANOTHER_SAID = ') + line('var followUpAsk = ')
  + ['currentHelpPlan', 'cleanSkipWords', 'extraOptionsOffered', 'soundSlash', 'followUpLines', 'followUpSwaps', 'followUpChangeSaid', 'followUpChangeParts', 'followUpSkipNote', 'followUpPressSaid',
    'followUpFocus', 'useAnotherWord', 'putBackFollowUps', 'followUpPressed', 'followUpLostFocus', 'problem', 'drawFollowUps'].map(fn).join('\n');
const world = (state) => {
  const calls = { remember: 0, makeSoon: [] };
  const remember = () => { calls.remember++; };
  const makeSoon = (delay) => { calls.makeSoon.push(delay); show('follow-ups', false); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); };
  const api = new Function('state', '$', 'el', 'show', 'setText', 'count', 'listed', 'remember', 'makeSoon',
    PANEL() + 'return { draw: drawFollowUps, lines: followUpLines, pressed: followUpPressed, use: useAnotherWord, parts: followUpChangeParts, note: followUpSkipNote, problem: problem,'
    + ' ask: function () { return followUpAsk; }, age: function (ms) { if (followUpAsk) followUpAsk.at -= ms; } };')(state, $, el, show, setText, count, listed, remember, makeSoon);
  if ($('follow-ups')) $('follow-ups').addEventListener('click', api.pressed);
  return Object.assign(api, { calls });
};
const items = () => [...$('follow-ups-list').children].map((li) => li.textContent);
const buttons = () => [...$('follow-ups-list').querySelectorAll('button')];
const button = (word) => buttons().find((b) => b.getAttribute('data-swap-word') === word);
const lineOf = (sound) => [...$('follow-ups-list').children].find((li) => li.getAttribute('data-sound') === sound);

// What a round-6 builder reports. /h/ has two close words and no different word (contract, section B); "hit" is
// listed for two activities; "hug" has no other word left; the made-up words have no "left" that counts.
const FIRST = () => ({ matched: false, missing: [], thin: [], swapped: [], sounds: [
  { sound: 'h', words: [
    { word: 'hit', kind: 'near', activity: 'isolation', left: 2 }, { word: 'hit', kind: 'near', activity: 'blending', left: 2 },
    { word: 'hug', kind: 'near', activity: 'isolation', left: 0 }, { word: 'heb', kind: 'made-up', activity: 'isolation', left: 3 }] },
  { sound: 'sh', words: [{ word: 'shev', kind: 'made-up', activity: 'isolation' }, { word: 'shop', kind: 'near', activity: 'isolation', left: 1 }, { word: 'fish', kind: 'farther', activity: 'isolation', left: 4 }] },
  { sound: 'dh', words: [{ word: 'this', kind: 'near', activity: 'isolation' }] },
] });
// After "Use another word" on hit: hum holds its place.
const AFTER_HIT = () => {
  const made = FIRST();
  made.sounds[0].words = [{ word: 'hum', kind: 'near', activity: 'isolation', left: 1 }, { word: 'hum', kind: 'near', activity: 'blending', left: 1 },
    { word: 'hug', kind: 'near', activity: 'isolation', left: 0 }, { word: 'heb', kind: 'made-up', activity: 'isolation' }];
  made.swapped = [{ sound: 'h', from: 'hit', to: 'hum', passed: ['hit'] }];
  return made;
};
// After "Use another word" on hum as well: hat is the last word for the place.
const AFTER_HUM = () => {
  const made = AFTER_HIT();
  made.sounds[0].words = [{ word: 'hat', kind: 'near', activity: 'isolation', left: 0 }, { word: 'hug', kind: 'near', activity: 'isolation', left: 0 }, { word: 'heb', kind: 'made-up', activity: 'isolation' }];
  made.swapped = [{ sound: 'h', from: 'hit', to: 'hat', passed: ['hit', 'hum'] }];
  return made;
};
// A result from before round 6: no "left", no "swapped".
const OLD = () => ({ matched: false, missing: [], sounds: [
  { sound: 'h', words: [{ word: 'hit', kind: 'near', activity: 'isolation' }, { word: 'hug', kind: 'near', activity: 'isolation' }, { word: 'heb', kind: 'made-up', activity: 'isolation' }] },
  { sound: 'sh', words: [{ word: 'shop', kind: 'near', activity: 'isolation' }, { word: 'fish', kind: 'farther', activity: 'isolation' }] },
] });

describe('the words set aside reach the builder only for a file that teaches, and only when there are some', () => {
  it('skipFollowUpWords is passed with teaching after a miss, never in Check, the usual help, or with that teaching off', () => {
    for (const [helpMode, dynamicFormat, extra, teaches] of MODES) {
      const options = optionsFor(stateOf(Object.assign({ helpMode, dynamicFormat, followUpSkip: ['hit', 'hug'] }, extra)));
      expect([helpMode, dynamicFormat, extra.helpAfterMiss, options.skipFollowUpWords]).toEqual([helpMode, dynamicFormat, extra.helpAfterMiss, teaches ? ['hit', 'hug'] : undefined]);
      if (!teaches) expect([helpMode, 'skipFollowUpWords' in options]).toEqual([helpMode, false]);
    }
  });

  it('with no word set aside, the options are exactly what they were: no new key in any mode', () => {
    for (const [helpMode, dynamicFormat, extra] of MODES) {
      const empty = optionsFor(stateOf(Object.assign({ helpMode, dynamicFormat, followUpSkip: [] }, extra)));
      expect([helpMode, 'skipFollowUpWords' in empty]).toEqual([helpMode, false]);
      // A state kept before round 6 has no list at all: the same keys, in the same order.
      const before = stateOf(Object.assign({ helpMode, dynamicFormat }, extra));
      delete before.followUpSkip;
      expect([helpMode, Object.keys(empty)]).toEqual([helpMode, Object.keys(optionsFor(before))]);
      // And nothing but that one key is added when there is a word.
      const withWord = optionsFor(stateOf(Object.assign({ helpMode, dynamicFormat, followUpSkip: ['hit'] }, extra)));
      expect([helpMode, Object.keys(withWord).filter((key) => !(key in empty))]).toEqual([helpMode, 'skipFollowUpWords' in withWord ? ['skipFollowUpWords'] : []]);
    }
  });

  it('the list is cleaned as the builder cleans it: lower case, letters only, no repeats, at most 60', () => {
    const passed = (list) => optionsFor(stateOf({ followUpSkip: list })).skipFollowUpWords;
    expect(passed(['Hit', ' hug ', 'hit', 'x1', 'two words', '', 7, null, ['hum'], 'a'.repeat(25), 'b'.repeat(24)])).toEqual(['hit', 'hug', 'b'.repeat(24)]);
    for (const junk of ['hit', 7, null, undefined, {}, [], [3, '<b>']]) expect([String(junk), passed(junk)]).toEqual([String(junk), undefined]);
    const many = Array.from({ length: 70 }, (_, i) => 'w' + String.fromCharCode(97 + (i % 26)) + String.fromCharCode(97 + Math.floor(i / 26)));
    expect(new Set(many).size).toBe(70);
    expect(passed(many)).toEqual(many.slice(0, 60));
    // The page's own copy of the list is not changed by the cleaning.
    const state = stateOf({ followUpSkip: ['Hit', 'hit'] });
    optionsFor(state);
    expect(state.followUpSkip).toEqual(['Hit', 'hit']);
    // One file and one file per student are both made through packetOptions.
    expect(fn('packetOptions')).toContain('addExtraOptions(options, plan.activities);');
    expect(fn('addExtraOptions')).toContain('if (offered.skipFollowUpWords && skip.length) options.skipFollowUpWords = skip;');
  });
});

describe('the words set aside are kept with the draft and read back from a file opened again', () => {
  const api = (state) => new Function('state', 'count', OPTION_FNS() + 'return { keep: keepExtraOptions, recall: recallExtraOptions };')(state, count);

  it('a draft keeps the list only when it has a word, cleaned, whatever the help mode; and restores it cleaned', () => {
    expect(api(stateOf()).keep({ v: 1 })).toEqual({ v: 1 });
    expect(api(stateOf({ followUpSkip: ['hit', 'HUG', 'hit', '<b>'] })).keep({ v: 1 })).toEqual({ v: 1, followUpSkip: ['hit', 'hug'] });
    // Kept in Check too, as the other choices are: it comes back with the help mode.
    expect(api(stateOf({ helpMode: 'check', followUpSkip: ['hit'] })).keep({})).toEqual({ followUpSkip: ['hit'] });
    const fresh = stateOf();
    api(fresh).recall(fresh, JSON.parse(JSON.stringify({ v: 1, followUpSkip: ['hit', 'Hug', 'hit', 'no way', 9, null, 'x'.repeat(30)] })));
    expect(fresh.followUpSkip).toEqual(['hit', 'hug']);
    for (const junk of [{ followUpSkip: 'hit' }, { followUpSkip: { 0: 'hit' } }, { followUpSkip: [] }, { followUpSkip: [1, 2] }, {}, null]) {
      const state = stateOf();
      api(state).recall(state, junk);
      expect([JSON.stringify(junk), state.followUpSkip]).toEqual([JSON.stringify(junk), []]);
    }
    const long = stateOf();
    api(long).recall(long, { followUpSkip: Array.from({ length: 80 }, (_, i) => 'w' + String.fromCharCode(97 + (i % 26)) + String.fromCharCode(97 + Math.floor(i / 26))) });
    expect(long.followUpSkip).toHaveLength(60);
  });

  it('the page starts with none, and saving, loading and "Open a file I made" go through the same two functions', () => {
    expect(fn('defaults')).toMatch(/followUpSkip: \[\] \};/);
    expect(fn('remember')).toContain('keepExtraOptions(payload);');
    expect(fn('recall')).toContain('recallExtraOptions(fresh, saved);');
    expect(fn('applyReopen')).toContain('recallExtraOptions(fresh, result);');
    // A first-visit draft is saved with no new key.
    expect(fn('remember')).not.toMatch(/followUpSkip|skipFollowUpWords/);
  });

  const lessonOf = () => ({ title: 'T', blocks: [{ activity: 'isolation', items: [{ id: 'a', word: 'ship' }, { id: 'b', word: 'shop' }] }] });
  const readBack = (builderPart) => reopen.read('x', { verify: { readParts: () => ({ ok: true, kind: 'packet', lesson: lessonOf(), manifest: builderPart === null ? {} : { builder: Object.assign({ seed: 1 }, builderPart || {}) } }) },
    wordSounds: ['segmentation', 'isolation', 'blending'], activities: ['segmentation', 'isolation', 'blending'] });

  it('packets_reopen.js reads builder.skipFollowUpWords from the file, cleaned; a file with none reads back as none', () => {
    expect(readBack().skipFollowUpWords).toEqual([]);
    expect(readBack(null).skipFollowUpWords).toEqual([]);
    expect(readBack({ skipFollowUpWords: ['hit', 'hug'] }).skipFollowUpWords).toEqual(['hit', 'hug']);
    expect(readBack({ skipFollowUpWords: ['Hug', 'hit', 'hug', 'two words', '<img>', 5, null, ['x'], 'y'.repeat(25)] }).skipFollowUpWords).toEqual(['hug', 'hit']);
    for (const junk of ['hit', 3, true, { length: 2, 0: 'hit', 1: 'hug' }]) expect([String(junk), readBack({ skipFollowUpWords: junk }).skipFollowUpWords]).toEqual([String(junk), []]);
    const many = Array.from({ length: 75 }, (_, i) => 'w' + String.fromCharCode(97 + (i % 26)) + String.fromCharCode(97 + Math.floor(i / 26)));
    expect(readBack({ skipFollowUpWords: many }).skipFollowUpWords).toEqual(many.slice(0, 60));
    // The other choices of the file are read as before.
    const r = readBack({ skipFollowUpWords: ['hit'], segExtraChips: 2 });
    expect([r.ok, r.words, r.segExtraChips]).toEqual([true, ['ship', 'shop'], 2]);
    // What the page does with it: the list goes into the state under the page's own name.
    const fresh = stateOf();
    api(fresh).recall(fresh, readBack({ skipFollowUpWords: ['Hit', 'hug'] }));
    expect(fresh.followUpSkip).toEqual(['hit', 'hug']);
  });

  it('the note of a file opened again names the words it was made without, and says how to undo it', () => {
    openPage();
    const note = (over) => world(stateOf(over)).note();
    expect(note({ followUpSkip: ['hit'] })).toBe('The check after teaching does not use hit, as in the file. To undo this, open Words for the check after teaching in step 3 and press Put back the first words.');
    expect(note({ followUpSkip: ['hit', 'hug', 'ship'] })).toMatch(/^The check after teaching does not use hit, hug or ship, as in the file\. /);
    expect(note({ followUpSkip: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] })).toMatch(/^The check after teaching does not use 8 words \(a, b, c, d, e, f and 2 more\), as in the file\. /);
    // Nothing is said with no word, or for a file that has no check after teaching.
    expect(note({ followUpSkip: [] })).toBe('');
    expect(note({ helpMode: 'check', followUpSkip: ['hit'] })).toBe('');
    expect(note({ helpMode: 'standard', followUpSkip: ['hit'] })).toBe('');
    const body = fn('applyReopen');
    expect(body).toContain('if (followUpSkipNote()) items.push(followUpSkipNote());');
    expect(body.indexOf('state = fresh;')).toBeLessThan(body.indexOf('followUpSkipNote()'));
    // The name the note gives the panel and the button are the ones on the page.
    expect($('follow-ups-fold').querySelector('.more-name').textContent).toBe('Words for the check after teaching');
    expect($('follow-ups-reset').textContent).toBe('Put back the first words');
  });
});

describe('the panel: "Use another word" beside a real word that has another word to take its place', () => {
  beforeEach(openPage);

  it('a button for each real word with words left, a note for one with none left, and nothing for a made-up word', () => {
    const w = world(stateOf());
    w.draw(FIRST());
    expect(seen('follow-ups')).toBe(true);
    expect(items()).toEqual([
      '/h/: hit (close word) Use another word, hug (close word, no other word is left), heb (made-up word)',
      '/sh/: shop (close word) Use another word, fish (different word) Use another word, shev (made-up word)',
      '/th (voiced)/: this (close word)',
    ]);
    // Two close words and no different word for /h/ (contract, section B): both are listed, each once.
    expect(w.lines(FIRST()).lines[0]).toBe('/h/: hit (close word), hug (close word, no other word is left), heb (made-up word)');
    expect(buttons().map((b) => [b.getAttribute('data-swap-word'), b.getAttribute('data-swap-sound')])).toEqual([['hit', 'h'], ['shop', 'sh'], ['fish', 'sh']]);
    for (const b of buttons()) {
      expect([b.tagName, b.type, b.disabled, b.getAttribute('tabindex'), b.textContent]).toEqual(['BUTTON', 'button', false, null, 'Use another word']);
      // The name starts with the words on the button, then says which word and which sound.
      expect(b.getAttribute('aria-label').indexOf(b.textContent)).toBe(0);
    }
    expect(buttons().map((b) => b.getAttribute('aria-label'))).toEqual([
      'Use another word instead of hit, for the sound /h/',
      'Use another word instead of shop, for the sound /sh/',
      'Use another word instead of fish, for the sound /sh/',
    ]);
    // Each button sits right after its own word.
    expect(button('fish').previousSibling.textContent).toBe('fish (different word) ');
    // The word and its button are one block (a phone never splits them); the comma between blocks is for a screen
    // reader only.
    expect(button('fish').parentNode.className).toBe('follow-up-word');
    expect(button('fish').parentNode.previousSibling.className).toBe('sr-only');
    expect(button('fish').parentNode.previousSibling.textContent).toBe(', ');
    // The line that explains the button shows while there is one; nothing is said to be changed yet.
    expect(seen('follow-ups-swap-hint')).toBe(true);
    expect($('follow-ups-swap-hint').textContent).toBe('If a word does not suit your student, press Use another word beside it. Only that word changes. Made-up words cannot be changed.');
    expect([$('follow-ups-changed').hidden, $('follow-ups-said').textContent, $('follow-ups-now').textContent]).toEqual([true, '', '3 sounds']);
  });

  it('a result from before round 6 (no left, no swapped) is the list alone: no button, no note, nothing said', () => {
    const w = world(stateOf({ followUpSkip: ['hit'] }));
    w.draw(OLD());
    expect(items()).toEqual(['/h/: hit (close word), hug (close word), heb (made-up word)', '/sh/: shop (close word), fish (different word)']);
    expect($('follow-ups').querySelectorAll('#follow-ups-list button, #follow-ups-list span')).toHaveLength(0);
    expect([$('follow-ups-swap-hint').hidden, $('follow-ups-changed').hidden, $('follow-ups-said').textContent, $('follow-ups-now').textContent]).toEqual([true, true, '', '2 sounds']);
    expect(w.parts(OLD())).toEqual([]);
    // Values that are not a count of words left give no button either.
    const odd = FIRST();
    odd.sounds = [{ sound: 'h', words: [{ word: 'hit', kind: 'near', left: '2' }, { word: 'hug', kind: 'near', left: -1 }, { word: 'hum', kind: 'near', left: NaN }, { word: 'Hat', kind: 'near', left: 1.9 }, { word: 'h-m', kind: 'near', left: 2 }] }];
    w.draw(odd);
    expect(items()).toEqual(['/h/: hit (close word), hug (close word), hum (close word), Hat (close word) Use another word, h-m (close word)']);
    expect(buttons().map((b) => b.getAttribute('aria-label'))).toEqual(['Use another word instead of hat, for the sound /h/']);
  });

  it('pressing it sets the word aside, keeps the draft and makes the file again; then says what changed and puts the keyboard on the new word', () => {
    const state = stateOf();
    const w = world(state);
    w.draw(FIRST());
    $('follow-ups-fold').open = true;
    button('hit').focus();
    button('hit').click();
    expect(state.followUpSkip).toEqual(['hit']);
    expect([w.calls.remember, w.calls.makeSoon]).toEqual([1, [0]]);
    expect([$('follow-ups').hidden, document.activeElement === document.body]).toEqual([true, true]);
    // The file is made again with the word in the options.
    expect(optionsFor(state).skipFollowUpWords).toEqual(['hit']);
    w.draw(AFTER_HIT());
    expect(items()[0]).toBe('/h/: hum (close word) Use another word, hug (close word, no other word is left), heb (made-up word)');
    const said = $('follow-ups-said');
    expect([said.getAttribute('role'), said.className, said.textContent]).toEqual(['status', 'sr-only', 'Changed: hit to hum.']);
    expect(document.activeElement).toBe(button('hum'));
    expect(document.activeElement.getAttribute('aria-label')).toBe('Use another word instead of hum, for the sound /h/');
    // In the panel: what was changed, and the way back. The top line of the fold says how many.
    expect(seen('follow-ups-changed')).toBe(true);
    expect($('follow-ups-changed-line').textContent).toBe('1 word was changed: hit to hum.');
    expect($('follow-ups-now').textContent).toBe('3 sounds, 1 word changed');
    expect(w.parts(AFTER_HIT())).toEqual(['1 follow-up word changed']);
    expect(w.ask()).toBe(null);

    // A second press, on the new word: the row still names the first word, and the press is said as it was made.
    button('hum').click();
    expect(state.followUpSkip).toEqual(['hit', 'hum']);
    expect([w.calls.remember, w.calls.makeSoon]).toEqual([2, [0, 0]]);
    expect(said.textContent).toBe('');
    w.draw(AFTER_HUM());
    expect(said.textContent).toBe('Changed: hum to hat.');
    expect($('follow-ups-changed-line').textContent).toBe('1 word was changed: hit to hat.');
    // The new word has no other word left, so it has no button: the keyboard goes to the line of that sound.
    expect(items()[0]).toBe('/h/: hat (close word, no other word is left), hug (close word, no other word is left), heb (made-up word)');
    expect(document.activeElement).toBe(lineOf('h'));
    expect(lineOf('h').getAttribute('tabindex')).toBe('-1');
    // Drawn again with no press (another choice was changed): nothing is said again and the keyboard stays put.
    $('f-title').focus();
    w.draw(AFTER_HUM());
    expect([said.textContent, document.activeElement === $('f-title')]).toEqual(['', true]);
  });

  it('when no other word was left, it says the word was taken out and nothing replaced it', () => {
    const state = stateOf();
    const w = world(state);
    w.draw(FIRST());
    $('follow-ups-fold').open = true;
    button('shop').click();
    const gone = FIRST();
    gone.sounds[1].words = [{ word: 'shev', kind: 'made-up', activity: 'isolation' }, { word: 'fish', kind: 'farther', activity: 'isolation', left: 4 }];
    gone.swapped = [{ sound: 'sh', from: 'shop', to: '', passed: ['shop'] }];
    w.draw(gone);
    expect($('follow-ups-said').textContent).toBe('No other word was left for /sh/, so shop was taken out and nothing replaced it.');
    expect($('follow-ups-changed-line').textContent).toBe('1 word was taken out and nothing replaced it: shop for /sh/.');
    expect(document.activeElement).toBe(lineOf('sh'));
    expect($('follow-ups-now').textContent).toBe('3 sounds, 1 word changed');
    // Several places: each kind is counted from the builder's rows.
    gone.swapped = [{ sound: 'sh', from: 'shop', to: '', passed: ['shop'] }, { sound: 'h', from: 'hit', to: 'hum', passed: ['hit'] }, { sound: 'dh', from: 'this', to: 'that', passed: ['this'] },
      { sound: '<b>', from: 'bad', to: 'row' }, { sound: 'h', from: 'Bad Row', to: 'x' }, null];
    w.draw(gone);
    expect($('follow-ups-changed-line').textContent).toBe('2 words were changed: hit to hum and this to that. 1 word was taken out and nothing replaced it: shop for /sh/.');
    expect($('follow-ups-now').textContent).toBe('3 sounds, 3 words changed');
    expect(w.parts(gone)).toEqual(['3 follow-up words changed']);
    // A builder that names no "passed" list: the first word of the place is the one that was pressed.
    const state2 = stateOf();
    openPage();
    const w2 = world(state2);
    w2.draw(FIRST());
    button('hit').click();
    const plain = AFTER_HIT();
    delete plain.swapped[0].passed;
    w2.draw(plain);
    expect($('follow-ups-said').textContent).toBe('Changed: hit to hum.');
    // The builder did not change the word after all: the page says so and claims no change.
    openPage();
    const w3 = world(stateOf());
    w3.draw(FIRST());
    button('fish').click();
    w3.draw(FIRST());
    expect($('follow-ups-said').textContent).toBe('The word fish was not changed.');
    expect($('follow-ups-changed-line').textContent).toBe('You asked for another word in place of fish. This file would not use it anyway.');
  });

  it('the keyboard is not taken from a teacher who has gone on to something else, and an old press is not answered', () => {
    const w = world(stateOf());
    w.draw(FIRST());
    button('hit').click();
    $('f-title').focus();
    w.draw(AFTER_HIT());
    expect(document.activeElement).toBe($('f-title'));
    // The change is still said.
    expect($('follow-ups-said').textContent).toBe('Changed: hit to hum.');
    $('f-title').blur();
    button('hum').click();
    w.age(5 * 60 * 1000);
    w.draw(AFTER_HUM());
    expect([$('follow-ups-said').textContent, document.activeElement === document.body, w.ask()]).toEqual(['', true, null]);
  });

  it('"Put back the first words" empties the list, keeps the draft and makes the file again', () => {
    const state = stateOf({ followUpSkip: ['hit', 'hum'] });
    const w = world(state);
    w.draw(AFTER_HUM());
    $('follow-ups-fold').open = true;
    const back = $('follow-ups-reset');
    expect([back.tagName, back.type, back.textContent, seen('follow-ups-reset')]).toEqual(['BUTTON', 'button', 'Put back the first words', true]);
    expect($('follow-ups-fold').contains(back)).toBe(true);
    back.focus();
    back.click();
    expect(state.followUpSkip).toEqual([]);
    expect([w.calls.remember, w.calls.makeSoon]).toEqual([1, [0]]);
    expect('skipFollowUpWords' in optionsFor(state)).toBe(false);
    w.draw(FIRST());
    expect($('follow-ups-said').textContent).toBe('The first words are back.');
    expect([$('follow-ups-changed').hidden, $('follow-ups-changed-line').textContent, $('follow-ups-now').textContent]).toEqual([true, '', '3 sounds']);
    expect(items()[0]).toBe('/h/: hit (close word) Use another word, hug (close word, no other word is left), heb (made-up word)');
    // The button is gone, so the keyboard goes to the top line of the panel.
    expect(document.activeElement).toBe($('follow-ups-fold').querySelector('summary'));
  });

  it('words set aside for an earlier file that this file would not use: said plainly, with the way to put them back', () => {
    const w = world(stateOf({ followUpSkip: ['zap', 'zip'] }));
    w.draw(FIRST());
    expect($('follow-ups-changed').hidden).toBe(false);
    expect($('follow-ups-changed-line').textContent).toBe('You asked for another word in place of zap and zip. This file would not use them anyway.');
    expect($('follow-ups-now').textContent).toBe('3 sounds');
    expect(w.parts(FIRST())).toEqual([]);
    const one = world(stateOf({ followUpSkip: ['zap'] }));
    one.draw(FIRST());
    expect($('follow-ups-changed-line').textContent).toBe('You asked for another word in place of zap. This file would not use it anyway.');
    // A word that is already set aside is not added twice, and the page asks for no new file.
    one.use('zap', 'z');
    expect(one.calls.makeSoon).toEqual([]);
  });

  it('the panel still opens when a change left no line to show, so the first words can be put back', () => {
    const state = stateOf({ followUpSkip: ['shop'] });
    const w = world(state);
    w.draw({ matched: false, sounds: [], missing: ['sh'], thin: [], swapped: [{ sound: 'sh', from: 'shop', to: '', passed: ['shop'] }] });
    expect([seen('follow-ups'), $('follow-ups-fold').hidden, $('follow-ups-list').hidden, $('follow-ups-changed').hidden]).toEqual([true, false, true, false]);
    expect($('follow-ups-now').textContent).toBe('1 word changed');
    expect($('follow-ups-missing').textContent).toMatch(/^No follow-up words for \/sh\/\. /);
    $('follow-ups-reset').click();
    expect([state.followUpSkip, w.calls.makeSoon]).toEqual([[], [0]]);
    // With nothing changed and no line, the fold is not drawn empty (as before round 6).
    w.draw({ matched: false, sounds: [], missing: ['sh'], thin: [], swapped: [] });
    expect([seen('follow-ups'), $('follow-ups-fold').hidden]).toEqual([true, true]);
  });

  it('nothing can be set aside in Check, and at most 60 words are kept', () => {
    const check = stateOf({ helpMode: 'check' });
    const c = world(check);
    c.draw(FIRST());
    expect($('follow-ups').hidden).toBe(true);
    c.use('hit', 'h');
    expect([check.followUpSkip, c.calls.makeSoon]).toEqual([[], []]);
    expect(c.parts(AFTER_HIT())).toEqual([]);
    const many = Array.from({ length: 60 }, (_, i) => 'w' + String.fromCharCode(97 + (i % 26)) + String.fromCharCode(97 + Math.floor(i / 26)));
    const full = stateOf({ followUpSkip: many.slice() });
    const w = world(full);
    w.draw(FIRST());
    button('hit').click();
    expect([full.followUpSkip, w.calls.remember, w.calls.makeSoon]).toEqual([many, 0, []]);
    const said = 'This page keeps at most 60 changed words. Press Put back the first words to start over.';
    expect([$('follow-ups-said').textContent, $('follow-ups-changed-line').textContent, $('follow-ups-changed').hidden]).toEqual([said, said, false]);
    // A press that is not on one of the panel's buttons does nothing.
    $('follow-ups-list').click();
    w.use('<b>', 'h');
    w.use('', 'h');
    expect(w.calls.makeSoon).toEqual([]);
  });

  it('when the file cannot be made after a press, the keyboard goes to the first button of the message', () => {
    const w = world(stateOf());
    w.draw(FIRST());
    button('hit').click();
    expect(document.activeElement).toBe(document.body);
    w.problem('The file could not be put together (no reason was given). Your choices are still here.', 'retry');
    expect([$('build-problem').hidden, document.activeElement === $('retry')]).toEqual([false, true]);
    // With no press waiting, a problem leaves the keyboard where it is.
    openPage();
    const quiet = world(stateOf());
    quiet.problem('There is nothing to make yet. Choose at least one activity and one word.', 'change');
    expect(document.activeElement).toBe(document.body);
    expect(fn('problem')).toContain("if (typeof followUpLostFocus === 'function') followUpLostFocus();");
  });
});

describe('where the panel\'s new parts are on the page, and how the page uses them', () => {
  beforeEach(openPage);

  it('the line that says what a press did is a polite live region outside the panel, which is put away while the file is made', () => {
    const said = $('follow-ups-said');
    expect([said.getAttribute('role'), said.className, said.hidden, said.textContent]).toEqual(['status', 'sr-only', false, '']);
    expect($('follow-ups').contains(said)).toBe(false);
    expect($('follow-ups').nextElementSibling).toBe(said);
    expect(said.closest('#step-3')).toBe($('follow-ups').closest('#step-3'));
    // The row with "Put back the first words" and the line about the button are inside the fold, and start hidden.
    for (const id of ['follow-ups-changed', 'follow-ups-swap-hint']) expect([id, $('follow-ups-fold').contains($(id)), $(id).hidden]).toEqual([id, true, true]);
    expect($('follow-ups-changed').contains($('follow-ups-reset'))).toBe(true);
    expect($('follow-ups-changed').contains($('follow-ups-changed-line'))).toBe(true);
    // No other "Put back the first words" control was added elsewhere on the page.
    expect(PAGE.split('Put back the first words').length - 1).toBe(1);
    expect([...document.querySelectorAll('button')].filter((b) => /put back|another word/i.test(b.textContent)).map((b) => b.id)).toEqual(['follow-ups-reset']);
  });

  it('the page wires one listener on the panel, keeps the result for the summary, and forgets it with the file', () => {
    expect(fn('wire')).toContain("if ($('follow-ups')) $('follow-ups').addEventListener('click', followUpPressed);");
    // An Enter key held down after a press does not press the new word's button as well; a fresh press does.
    expect(fn('wire')).toContain("if ($('follow-ups')) $('follow-ups').addEventListener('keydown', followUpKeyHeld);");
    const held = new Function(fn('followUpKeyHeld') + 'return followUpKeyHeld;')();
    const key = (over) => { const stopped = []; held(Object.assign({ key: 'Enter', repeat: true, target: $('follow-ups-reset'), preventDefault: () => stopped.push(1) }, over)); return stopped.length; };
    expect([key({}), key({ repeat: false }), key({ key: ' ' }), key({ key: 'Tab' }), key({ target: $('follow-ups-list') })]).toEqual([1, 0, 0, 0, 0]);
    const draw = fn('drawResult');
    expect(draw).toContain('followUpMade = result.followUps || null;');
    expect(draw.indexOf('followUpMade = result.followUps || null;')).toBeLessThan(draw.indexOf('renderStep3Output('));
    expect(draw).toContain('drawFollowUps(result.followUps);');
    expect(fn('clearBuilt')).toContain('followUpMade = null;');
    // Step 3's summary names changed words only when the file has some (followUpChangeParts gives [] otherwise).
    expect(fn('renderStep3Output')).toContain('helpParts = helpParts.concat(followUpChangeParts(followUpMade));');
    // Both presses keep the draft and make the file again, the way the other controls of step 3 do.
    for (const name of ['useAnotherWord', 'putBackFollowUps']) expect([name, /remember\(\);\n\s+makeSoon\(0\);\n/.test(fn(name))]).toEqual([name, true]);
    expect(fn('applyReopen')).toContain('followUpAsk = null;');
  });

  it('the words a teacher reads are plain and American, and promise only what a swap does', () => {
    const w = world(stateOf({ followUpSkip: ['hit'] }));
    w.draw(AFTER_HIT());
    const texts = [$('follow-ups').textContent, $('follow-ups-said').textContent, w.note(), ...buttons().map((b) => b.getAttribute('aria-label')),
      ...['followUpChangeSaid', 'followUpPressSaid', 'followUpSkipNote', 'useAnotherWord', 'followUpChangeParts'].map(fn)].join(' ');
    expect(texts).not.toMatch(/\btick|colour|practise|recognis|centre|behaviour|\bwhilst\b|learnt/i);
    expect(texts).not.toMatch(/\b(test score|diagnos|pretest|posttest|transfer)\b/i);
    expect($('follow-ups-swap-hint').textContent).toMatch(/Only that word changes\. Made-up words cannot be changed\./);
  });
});

// The maker and the builder together: the options are the maker's own (packetOptions), the builder and the loader are
// the real ones (the small sound bank alone, to stay quick), and the panel is drawn from what the builder gives back.
describe('with the real builder: a word set aside in the panel is replaced in the file, and only that word', () => {
  const WORDS = ['sun', 'man', 'fan', 'pen', 'ten', 'bus', 'jam', 'cat', 'map', 'dog', 'bed', 'cup', 'bag', 'ball', 'bell', 'fall'];
  const TWO = ['isolation', 'blending'];
  const verify = require('../packets_verify_core.js');
  const opened = (html) => reopen.read(html, { verify, wordSounds: ['isolation', 'blending', 'segmentation'], activities: ['isolation', 'blending', 'segmentation'] });
  const flat = (followUps) => followUps.sounds.map((row) => row.sound + ': ' + row.words.map((x) => x.word + '/' + x.kind + '/' + x.activity).join(' '));

  it('press, make again, read the change, open the file again, put the first words back', async () => {
    const tool = require('../dev-tools/make_word_sounds_packet.cjs');
    const parts = tool.loadParts();
    const banks = tool.loadBanks({ shards: false });
    const toWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');
    const make = async (state) => {
      const passed = optionsFor(state, TWO);
      const options = { seed: 1, core: parts.core, dictionary: parts.dictionary, banks, loader: parts.loader, wordlist: parts.wordlist, toWav, words: WORDS, activities: TWO };
      if (passed.helpPlan) options.helpPlan = passed.helpPlan;
      if (passed.skipFollowUpWords) options.skipFollowUpWords = passed.skipFollowUpWords;
      const built = await parts.builder.buildPacket(options);
      // 2026-12-12 (c241805296): the builder also drops a board when a choice it made sounds like a word it does not
      // use. Blending "jam" offers "dam" (nearBlocked in the word list), so that one board goes and nothing else does.
      expect(built.exceptions).toEqual([{ word: 'jam', activity: 'blending', reason: 'an answer choice sounds like a word this tool does not use' }]);
      return { passed, built };
    };
    const state = stateOf({ activities: TWO });
    const first = await make(state);
    expect('skipFollowUpWords' in first.passed).toBe(false);
    expect(first.built.followUps.swapped).toEqual([]);
    expect(opened(first.built.html).skipFollowUpWords).toEqual([]);

    openPage();
    const w = world(state);
    w.draw(first.built.followUps);
    // The page offers a button exactly for the real words the builder says have another word left.
    const real = [];
    for (const row of first.built.followUps.sounds) for (const x of row.words) if (x.kind !== 'made-up' && !real.some((r) => r.word === x.word)) real.push({ word: x.word, sound: row.sound, left: x.left });
    expect(real.every((r) => typeof r.left === 'number')).toBe(true);
    expect(buttons().map((b) => b.getAttribute('data-swap-word')).sort()).toEqual(real.filter((r) => r.left > 0).map((r) => r.word).sort());
    expect(buttons().length).toBeGreaterThan(0);
    for (const row of first.built.followUps.sounds) for (const x of row.words) if (x.kind === 'made-up') expect([x.word, button(x.word)]).toEqual([x.word, undefined]);

    // Press the first button.
    const pick = real.find((r) => r.left > 0);
    $('follow-ups-fold').open = true;
    button(pick.word).click();
    expect([state.followUpSkip, w.calls.remember, w.calls.makeSoon]).toEqual([[pick.word], 1, [0]]);
    const second = await make(state);
    expect(second.passed.skipFollowUpWords).toEqual([pick.word]);
    const rows = second.built.followUps.swapped;
    expect(rows).toHaveLength(1);
    expect([rows[0].sound, rows[0].from, rows[0].passed]).toEqual([pick.sound, pick.word, [pick.word]]);
    expect(rows[0].to).toMatch(/^[a-z]+$/);
    // Only that word changed: every other word of every sound is where it was.
    const before = flat(first.built.followUps), after = flat(second.built.followUps);
    expect(after).toEqual(before.map((text) => text.split(' ').map((bit) => (bit.indexOf(pick.word + '/') === 0 ? rows[0].to + bit.slice(pick.word.length) : bit)).join(' ')));
    expect(after.join(' ')).not.toContain(' ' + pick.word + '/');
    w.draw(second.built.followUps);
    expect($('follow-ups-said').textContent).toBe('Changed: ' + pick.word + ' to ' + rows[0].to + '.');
    expect($('follow-ups-changed-line').textContent).toBe('1 word was changed: ' + pick.word + ' to ' + rows[0].to + '.');
    expect(lineOf(pick.sound).textContent).toMatch(new RegExp('[ ,:]' + rows[0].to + ' \\('));
    expect(lineOf(pick.sound).textContent).not.toMatch(new RegExp('[ ,:]' + pick.word + ' \\('));
    expect(lineOf(pick.sound).contains(document.activeElement)).toBe(true);
    expect(w.parts(second.built.followUps)).toEqual(['1 follow-up word changed']);

    // "Open a file I made" reads the word back, and the page takes it into the draft.
    const back = opened(second.built.html);
    expect([back.ok, back.skipFollowUpWords]).toEqual([true, [pick.word]]);
    const fresh = stateOf({ activities: TWO });
    new Function('state', 'count', OPTION_FNS() + 'return recallExtraOptions;')(fresh, count)(fresh, back);
    expect(fresh.followUpSkip).toEqual([pick.word]);
    expect((await make(fresh)).built.html === second.built.html).toBe(true);

    // Put back the first words: the file is the first file again.
    $('follow-ups-reset').click();
    expect(state.followUpSkip).toEqual([]);
    const third = await make(state);
    expect(third.built.html === first.built.html).toBe(true);
    w.draw(third.built.followUps);
    expect([$('follow-ups-said').textContent, $('follow-ups-changed').hidden]).toEqual(['The first words are back.', true]);

    // Check, with the word still in the list from before: it is not passed, and the file is the one made without it.
    const checkOn = await make(stateOf({ helpMode: 'check', activities: TWO, followUpSkip: [pick.word] }));
    const checkOff = await make(stateOf({ helpMode: 'check', activities: TWO }));
    expect('skipFollowUpWords' in checkOn.passed).toBe(false);
    expect(checkOn.built.html === checkOff.built.html).toBe(true);
    expect(checkOn.built.followUps).toBe(null);
  }, 240000);
});
