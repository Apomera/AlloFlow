// 2026-12-07 (round 4): three choices the Word Sounds maker hands to the builder, the follow-up words it shows in
// step 3, and two starter packs for a kindergarten-level student who speaks Brazilian Portuguese.
//   hideEndScore  -> options.hideEndScore = true        (every help mode except Check)           link part hidescore=1
//   segExtraChips -> options.segExtraChips = 1|2|3|5     (Break it Down chosen, never in Check)   link part chips=<n>
//   matchedRetest -> options.matchedRetest = true        (Dynamic practice, Try, teach, try again)  link part matched=1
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
const SP = require('../packets_starter_packs.js');
const wordlist = require('../word_sounds_wordlist_en.js');
const handoff = require('../packets_handoff.js');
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
// The page's body, with nothing run: the elements the functions below work on are the real ones.
// The three steps are opened by the page's script; here all three are open at once.
const openPage = () => {
  document.body.innerHTML = PAGE.slice(indexOfOrThrow(PAGE, '<body'), PAGE.lastIndexOf('</body>')).replace(/^<body[^>]*>/, '');
  for (const id of ['step-1', 'step-2', 'step-3']) $(id).hidden = false;
};

// Round 6 (2026-12-08, "Use another word") added helpers that the functions below now call. They are taken when the
// page has them, so these tests read the same on a copy of the page from before round 6. The round-6 tests are in
// packets_maker_round6_swap_2026_12_08.test.js.
const has = (starts) => MAKER.indexOf('\n  ' + starts) > 0;
const lineIf = (starts) => (has(starts) ? line(starts) : '');
const fnIf = (name) => (has('function ' + name + '(') ? fn(name) : '');
const OPTION_FNS = () => line('var SEG_CHIP_COUNTS = ') + lineIf('var MAX_SKIP_WORDS = ') + fnIf('cleanSkipWords') + fn('currentHelpPlan')
  + ['segChipCount', 'extraOptionsOffered', 'addExtraOptions', 'keepExtraOptions', 'recallExtraOptions', 'extraOptionParts'].map(fn).join('\n');
// What the panel of follow-up words needs since round 6, beside its two own functions.
const PANEL_ROUND6 = () => lineIf('var MAX_SKIP_WORDS = ') + lineIf('var USE_ANOTHER_SAID = ') + lineIf('var followUpAsk = ')
  + ['cleanSkipWords', 'followUpSwaps', 'followUpChangeSaid', 'followUpPressSaid', 'followUpFocus'].map(fnIf).join('\n');
const MODES = [
  ['standard', 'graduated'], ['practice', 'graduated'], ['dynamic', 'graduated'], ['dynamic', 'sandwich'], ['check', 'graduated'], ['check', 'sandwich'], ['custom', 'graduated'], ['custom', 'sandwich'],
];
const stateOf = (over) => Object.assign({ activities: ['isolation', 'blending', 'segmentation'], helpMode: 'standard', dynamicFormat: 'graduated', helpBefore: false, helpAfterMiss: true, helpAfterItem: true,
  helpShort: false, hideEndScore: false, segExtraChips: '', matchedRetest: false, tracing: 'both', choices: 'medium', mode: 'own', homeLanguages: [], bilingualGlossary: {}, includeAttribution: true }, over || {});

// The page's own packetOptions, with stand-ins for what it does not need here.
// 2026-12-12 (c241805296, word-start review): packetOptions also asks filterStartsOn() and wordStartReview(). The
// stand-ins are a fresh packet's own answers: the filter on (the builder's default too) and no word kept by review.
const optionsFor = (state, activities) => new Function('state', 'cleanHomeLanguages', 'cleanGlossaryObj', 'loader', 'autoQrCtrl', 'core', 'dictionary', 'wordlist', 'toWav', 'toMp3', 'symbols',
  'getStrictMatcher', 'CHOICE_LEVELS', 'teachFocus', 'previewOmit', 'previewSeeds', '$', 'window', 'count', 'filterStartsOn', 'wordStartReview',
  OPTION_FNS() + fn('packetOptions') + 'return packetOptions;')(state, () => [], () => ({}), {}, null, {}, {}, {}, null, null, null, () => null, ['easy', 'medium', 'all'],
  { sound: '', confused: '', script: false }, {}, {}, () => null, {}, count, () => true, () => ({ acts: [], words: [], key: '', kept: false, pending: false }))({ words: ['ship', 'shop'], activities, seed: 1, title: 'T', picked: null }, {}, null, null, '');

describe('the three choices reach the builder only where the contract allows (packets-make.js packetOptions)', () => {
  const WITH_SEG = ['isolation', 'blending', 'segmentation'], NO_SEG = ['isolation', 'blending'];

  it('with all three turned on, each one is passed in its own modes and in no other', () => {
    for (const [helpMode, dynamicFormat] of MODES) {
      for (const acts of [WITH_SEG, NO_SEG]) {
        const options = optionsFor(stateOf({ helpMode, dynamicFormat, activities: acts, hideEndScore: true, segExtraChips: 3, matchedRetest: true, repeatMissed: true }), acts);
        const got = { hideEndScore: options.hideEndScore, segExtraChips: options.segExtraChips, matchedRetest: options.matchedRetest };
        const want = {
          hideEndScore: helpMode !== 'check' ? true : undefined,
          segExtraChips: helpMode !== 'check' && acts === WITH_SEG ? 3 : undefined,
          matchedRetest: helpMode === 'dynamic' && dynamicFormat === 'sandwich' ? true : undefined,
        };
        expect([helpMode, dynamicFormat, acts.length, got]).toEqual([helpMode, dynamicFormat, acts.length, want]);
        // Check gets none of them, not even as a false value.
        if (helpMode === 'check') for (const key of ['hideEndScore', 'segExtraChips', 'matchedRetest']) expect([key, key in options]).toEqual([key, false]);
        // The model option is still passed as before.
        expect(options.repeatMissed).toBe(helpMode === 'check' ? undefined : true);
      }
    }
  });

  it('with none turned on, the options have none of the three keys in any mode (the file is made as before)', () => {
    for (const [helpMode, dynamicFormat] of MODES) {
      const options = optionsFor(stateOf({ helpMode, dynamicFormat }), WITH_SEG);
      for (const key of ['hideEndScore', 'segExtraChips', 'matchedRetest']) expect([helpMode, key, key in options]).toEqual([helpMode, key, false]);
    }
  });

  it('the number of extra chips is 1, 2, 3 or 5, as a number; anything else is "by level" and is not passed', () => {
    const passed = (value) => optionsFor(stateOf({ segExtraChips: value }), WITH_SEG).segExtraChips;
    expect([1, 2, 3, 5, '2', '5'].map(passed)).toEqual([1, 2, 3, 5, 2, 5]);
    expect(['', 0, 4, 6, '4', 'x', true, null, undefined, 2.5, -1, [3]].map(passed)).toEqual(new Array(12).fill(undefined));
    // The file's own activities decide, not the ones checked in step 1 (the batch makes each version from its plan).
    expect(optionsFor(stateOf({ segExtraChips: 2, activities: WITH_SEG }), NO_SEG).segExtraChips).toBeUndefined();
  });

  it('both ways of making a file go through packetOptions, which adds the three after "missed questions once more"', () => {
    const body = fn('packetOptions');
    const at = body.indexOf("if (state.repeatMissed && !(helpPlan && helpPlan.mode === 'check')) options.repeatMissed = true;");
    expect(at).toBeGreaterThan(0);
    expect(body.indexOf('addExtraOptions(options, plan.activities);')).toBeGreaterThan(at);
    expect(MAKER.split('builder.buildPacket(packetOptions(').length - 1).toBe(2);
  });
});

describe('the three choices are kept, restored and read from a link', () => {
  const world = (state) => {
    const calls = { remember: 0 };
    const api = new Function('state', 'remember', 'window', 'count', OPTION_FNS() + fn('parseHashSegments') + fn('applyOptionsHash')
      + 'return { keep: keepExtraOptions, recall: recallExtraOptions, link: applyOptionsHash, parts: extraOptionParts, offered: extraOptionsOffered };')(state, () => { calls.remember++; }, { location: { hash: '' } }, count);
    return Object.assign(api, { calls });
  };

  it('a draft keeps each choice only when it is set, and restores it; anything else in a saved draft is ignored', () => {
    const plain = world(stateOf()).keep({ v: 1 });
    expect(plain).toEqual({ v: 1 });
    const payload = world(stateOf({ hideEndScore: true, segExtraChips: 5, matchedRetest: true })).keep({ v: 1 });
    expect(payload).toEqual({ v: 1, hideEndScore: true, segExtraChips: 5, matchedRetest: true });
    // Kept whatever the help mode is now, as "missed questions once more" is: the teacher's choice comes back with the mode.
    expect(world(stateOf({ helpMode: 'check', hideEndScore: true, segExtraChips: 2, matchedRetest: true })).keep({})).toEqual({ hideEndScore: true, segExtraChips: 2, matchedRetest: true });
    const fresh = stateOf();
    world(fresh).recall(fresh, JSON.parse(JSON.stringify(payload)));
    expect([fresh.hideEndScore, fresh.segExtraChips, fresh.matchedRetest]).toEqual([true, 5, true]);
    const junk = stateOf();
    world(junk).recall(junk, { hideEndScore: 'yes', segExtraChips: 4, matchedRetest: 1 });
    expect([junk.hideEndScore, junk.segExtraChips, junk.matchedRetest]).toEqual([false, '', false]);
    world(junk).recall(junk, null);
    expect([junk.hideEndScore, junk.segExtraChips, junk.matchedRetest]).toEqual([false, '', false]);
  });

  it('the page starts with all three off, and saving, loading and "Open a file I made" each use those two functions', () => {
    expect(fn('defaults')).toMatch(/hideEndScore: false, segExtraChips: '', matchedRetest: false/);
    expect(fn('remember')).toContain('keepExtraOptions(payload);');
    expect(fn('recall')).toContain('recallExtraOptions(fresh, saved);');
    expect(fn('applyReopen')).toContain('recallExtraOptions(fresh, result);');
    // A first-visit draft is saved with no new key: none of them is in the list of keys that are always written.
    expect(fn('remember')).not.toMatch(/hideEndScore|segExtraChips|matchedRetest/);
  });

  it('link parts: hidescore=1, chips=<n> and matched=1 turn the choices on; other values change nothing', () => {
    const state = stateOf();
    const w = world(state);
    expect(w.link('#help=dynamic&format=sandwich&hidescore=1&chips=3&matched=1')).toEqual({ hideEndScore: true, segExtraChips: 3, matchedRetest: true, any: true });
    expect([state.hideEndScore, state.segExtraChips, state.matchedRetest]).toEqual([true, 3, true]);
    expect(w.calls.remember).toBe(1);
    // The link sets the three choices only: the help mode is the business of help= and format=.
    expect([state.helpMode, state.dynamicFormat]).toEqual(['standard', 'graduated']);
    const other = stateOf({ segExtraChips: 2 });
    const o = world(other);
    for (const hash of ['', '#', '#sound=sh', '#hidescore=0&chips=4&matched=yes', '#hidescore=true', '#chips=', '#chips=12', '#chips=%3Cb%3E', '#matched=11']) {
      expect([hash, o.link(hash)]).toEqual([hash, { hideEndScore: false, segExtraChips: 0, matchedRetest: false, any: false }]);
    }
    expect([other.hideEndScore, other.segExtraChips, other.matchedRetest]).toEqual([false, 2, false]);
    expect(o.calls.remember).toBe(0);
    expect(o.link('#chips=5').segExtraChips).toBe(5);
    expect(other.segExtraChips).toBe(5);
    // The page reads the link when it opens, and takes the parts out of the address.
    const open = fn('openPage');
    expect(open).toContain('applyOptionsHash(initialHash)');
    expect(open.indexOf('applyOptionsHash(initialHash)')).toBeLessThan(open.indexOf('window.history.replaceState'));
  });

  it('what step 3 and the note of an opened file say: only the choices in force for this help mode and these activities', () => {
    const all = { hideEndScore: true, segExtraChips: 3, matchedRetest: true };
    expect(world(stateOf(Object.assign({ helpMode: 'dynamic', dynamicFormat: 'sandwich' }, all))).parts()).toEqual(['No score shown at the end', 'Break it Down: 3 extra sound chips', 'Matched second try']);
    expect(world(stateOf(Object.assign({ helpMode: 'practice' }, all))).parts()).toEqual(['No score shown at the end', 'Break it Down: 3 extra sound chips']);
    expect(world(stateOf(Object.assign({ helpMode: 'standard', activities: ['blending'] }, all))).parts()).toEqual(['No score shown at the end']);
    expect(world(stateOf(Object.assign({ helpMode: 'standard', segExtraChips: 1 }))).parts()).toEqual(['Break it Down: 1 extra sound chip']);
    expect(world(stateOf(Object.assign({ helpMode: 'check', dynamicFormat: 'sandwich' }, all))).parts()).toEqual([]);
    expect(world(stateOf()).parts()).toEqual([]);
    expect(fn('renderStep3Output')).toContain('extraOptionParts()');
    expect(fn('applyReopen')).toContain('extraOptionParts()');
  });
});

describe('"Open a file I made" reads the three choices back from the file (packets_reopen.js)', () => {
  const lessonOf = (extra) => Object.assign({ title: 'T', blocks: [{ activity: 'segmentation', items: [{ id: 'a', word: 'ship' }, { id: 'b', word: 'shop' }] }] }, extra);
  const readBack = (lesson, builderPart) => reopen.read('x', { verify: { readParts: () => ({ ok: true, kind: 'packet', lesson, manifest: { builder: Object.assign({ seed: 1 }, builderPart || {}) } }) },
    wordSounds: ['segmentation', 'isolation', 'blending'], activities: ['segmentation', 'isolation', 'blending'] });

  it('a file made with none of them reads back with none', () => {
    const r = readBack(lessonOf());
    expect([r.ok, r.words]).toEqual([true, ['ship', 'shop']]);
    expect([r.hideEndScore, r.segExtraChips, r.matchedRetest]).toEqual([false, 0, false]);
  });

  it('each is read from the lesson, the way "missed questions once more" is; a value that is not one of the choices is not', () => {
    const r = readBack(lessonOf({ hideEndScore: true, segExtraChips: 5, matchedRetest: true, repeatMissed: true }));
    expect([r.repeatMissed, r.hideEndScore, r.segExtraChips, r.matchedRetest]).toEqual([true, true, 5, true]);
    const junk = readBack(lessonOf({ hideEndScore: 1, segExtraChips: 4, matchedRetest: 'true' }));
    expect([junk.hideEndScore, junk.segExtraChips, junk.matchedRetest]).toEqual([false, 0, false]);
    // The manifest's builder part is read too, for a builder that notes a choice there and not in the lesson.
    const noted = readBack(lessonOf(), { hideEndScore: true, segExtraChips: 2, matchedRetest: true });
    expect([noted.hideEndScore, noted.segExtraChips, noted.matchedRetest]).toEqual([true, 2, true]);
  });
});

describe('the controls on the page (packets-make.html, syncExtraOptionsUi)', () => {
  beforeEach(openPage);
  const sync = (state) => new Function('state', '$', 'show', 'setText', 'count',
    OPTION_FNS() + line('var CHOICE_ACTIVITIES = ') + line('var LETTER_HINT_ACTIVITIES = ') + line('var CHOICE_NAMES = ') + line('var TRACE_NAMES = ') + line('function openMore(')
    + fn('drawMore1') + fn('syncExtraOptionsUi') + 'return syncExtraOptionsUi;')(state, $, show, setText, count)();
  const CONTROLS = [
    ['f-hide-score', 'hide-score-field', 'Do not show the score to the student at the end'],
    ['f-seg-chips', 'seg-chips-field', 'Break it Down: extra sound chips'],
    ['f-matched-retest', 'matched-retest-box', 'Matched second try: check each taught sound with as many new words as before'],
  ];

  it('each control has a real label, a hint tied to it, and can be reached with the keyboard', () => {
    for (const [id, wrap, words] of CONTROLS) {
      const control = $(id);
      expect([id, !!control]).toEqual([id, true]);
      const label = control.closest('label') || document.querySelector('label[for="' + id + '"]');
      expect([id, label && label.textContent.replace(/\s+/g, ' ').trim()]).toEqual([id, words]);
      const hint = $(control.getAttribute('aria-describedby'));
      expect([id, !!hint && hint.textContent.trim().length > 30]).toEqual([id, true]);
      expect([id, $(wrap).contains(hint), $(wrap).contains(control)]).toEqual([id, true, true]);
      expect([id, control.disabled, control.getAttribute('tabindex')]).toEqual([id, false, null]);
      expect(['INPUT', 'SELECT']).toContain(control.tagName);
    }
    expect($('f-hide-score').type).toBe('checkbox');
    expect($('f-matched-retest').type).toBe('checkbox');
    expect([...$('f-seg-chips').options].map((o) => o.value)).toEqual(['', '1', '2', '3', '5']);
    expect($('hide-score-line').textContent).toMatch(/only that they finished and the button to save\..*saved results still hold everything/);
    expect($('seg-chips-hint').textContent).toMatch(/close to the word's own sounds.*which sounds the student mixes up.*More chips means more to look through\./);
    expect($('matched-retest-hint').textContent).toMatch(/at least 2, at most 3\..*same place in the word.*made-up word.*a little larger\./);
    // Where they sit: the score with the other end-of-file choices of step 3, the chips with step 1's More options,
    // the matched second try under the formats of Dynamic practice.
    expect($('more-3').contains($('hide-score-field'))).toBe(true);
    expect($('f-repeat-missed').closest('.block').nextElementSibling.id).toBe('hide-score-field');
    expect($('more-1').contains($('seg-chips-field'))).toBe(true);
    expect($('dynamic-format-box').contains($('matched-retest-box'))).toBe(true);
    // Before the script runs, the two that depend on a choice take no room.
    expect([$('seg-chips-field').hidden, $('matched-retest-box').hidden, $('follow-ups').hidden]).toEqual([true, true, true]);
  });

  it('each is shown only where it is offered, and shows the state it was restored to', () => {
    for (const [helpMode, dynamicFormat] of MODES) {
      for (const acts of [['isolation', 'blending', 'segmentation'], ['isolation', 'blending']]) {
        show('dynamic-format-box', helpMode === 'dynamic');
        sync(stateOf({ helpMode, dynamicFormat, activities: acts, hideEndScore: true, segExtraChips: 3, matchedRetest: true }));
        expect([helpMode, dynamicFormat, acts.length, !$('hide-score-field').hidden, !$('seg-chips-field').hidden, seen('matched-retest-box')])
          .toEqual([helpMode, dynamicFormat, acts.length, helpMode !== 'check', helpMode !== 'check' && acts.length === 3, helpMode === 'dynamic' && dynamicFormat === 'sandwich']);
        expect([$('f-hide-score').checked, $('f-seg-chips').value, $('f-matched-retest').checked]).toEqual([true, '3', true]);
        // Step 1's More options says the number only while the choice is offered.
        expect($('more-1-now').textContent.includes('Break it Down: 3 extra chips')).toBe(helpMode !== 'check' && acts.length === 3);
      }
    }
    sync(stateOf());
    expect([$('f-hide-score').checked, $('f-seg-chips').value, $('f-matched-retest').checked]).toEqual([false, '', false]);
    expect($('more-1-now').textContent).not.toContain('extra chip');
  });

  it('a change is kept and the file is made again; the page wires each control and syncs them with the help mode', () => {
    const wire = fn('wire');
    expect(wire).toMatch(/\$\('f-hide-score'\)\.addEventListener\('change', function \(\) \{ state\.hideEndScore = this\.checked;[^\n]*remember\(\);[^\n]*makeSoon\(0\);/);
    expect(wire).toMatch(/\$\('f-seg-chips'\)\.addEventListener\('change', function \(\) \{ state\.segExtraChips = segChipCount\(this\.value\) \|\| '';[^\n]*remember\(\);/);
    expect(wire).toMatch(/\$\('f-matched-retest'\)\.addEventListener\('change', function \(\) \{ state\.matchedRetest = this\.checked;[^\n]*remember\(\);[^\n]*makeSoon\(0\);/);
    expect(fn('syncHelpUi')).toContain('syncExtraOptionsUi();');
    expect(fn('syncActivities')).toContain('syncExtraOptionsUi();');
    // Step 3's More options says "no score at the end" and opens by itself, except in Check.
    const more3 = fn('drawMore3');
    expect(more3).toContain("now.push('no score at the end');");
    expect(more3).toMatch(/state\.hideEndScore && state\.helpMode !== 'check'/);
  });

  it('the new words on the page are plain and American', () => {
    const added = ['hide-score-field', 'seg-chips-field', 'matched-retest-box', 'follow-ups'].map((id) => $(id).textContent).join(' ');
    expect(added).not.toMatch(/\btick|colour|practise|recognis|centre|behaviour|\bwhilst\b|learnt/i);
    expect(added).not.toMatch(/\b(test score|diagnos|pretest|posttest|transfer)\b/i);
  });
});

describe('step 3 shows the words for the check after teaching (result.followUps)', () => {
  beforeEach(openPage);
  const panel = (state) => new Function('state', '$', 'el', 'show', 'setText', 'count', 'listed',
    line('var SOUND_NAMES = ') + line('function soundName(') + line('var FOLLOW_UP_KINDS = ') + PANEL_ROUND6() + fn('soundSlash') + fn('followUpLines') + fn('drawFollowUps')
    + 'return { draw: drawFollowUps, lines: followUpLines };')(state, $, el, show, setText, count, listed);
  const HAND_MADE = () => ({
    matched: false,
    sounds: [
      { sound: 'dh', words: [{ word: 'this', kind: 'near', activity: 'isolation' }] },
      { sound: 'oo_short', words: [{ word: 'book', kind: 'near', activity: 'blending' }, { word: 'foot', kind: 'farther', activity: 'blending' }] },
      { sound: 'sh', words: [
        { word: 'shev', kind: 'made-up', activity: 'isolation' },
        { word: 'shop', kind: 'near', activity: 'isolation' },
        { word: 'fish', kind: 'farther', activity: 'isolation' },
        { word: 'shop', kind: 'near', activity: 'blending' },
        { word: 'fish', kind: 'farther', activity: 'segmentation' },
      ] },
    ],
    missing: ['zh'],
  });
  const items = () => [...$('follow-ups-list').children].map((li) => li.textContent);

  it('one line for each sound, a word listed for two activities shown once, and a warning for a sound with no word', () => {
    const p = panel(stateOf({ helpMode: 'dynamic' }));
    p.draw(HAND_MADE());
    expect(seen('follow-ups')).toBe(true);
    expect($('follow-ups').querySelector('summary').textContent).toContain('Words for the check after teaching');
    expect(items()).toEqual([
      '/th (voiced)/: this (close word)',
      '/short oo/: book (close word), foot (different word)',
      '/sh/: shop (close word), fish (different word), shev (made-up word)',
    ]);
    expect($('follow-ups-now').textContent).toBe('3 sounds');
    const warn = $('follow-ups-missing');
    expect([warn.hidden, warn.getAttribute('role')]).toEqual([false, 'status']);
    expect(warn.textContent).toBe('No follow-up words for /zh/. If this sound is taught, this file cannot check it again: check it yourself with the student.');
    // The warning is outside the fold: it is read without opening anything.
    expect($('follow-ups-fold').contains(warn)).toBe(false);
    expect($('follow-ups-matched').hidden).toBe(true);
  });

  it('no warning when every sound has a word; two missing sounds are named together; schwa is printed as the page prints it', () => {
    const p = panel(stateOf({ helpMode: 'practice' }));
    const all = HAND_MADE();
    all.missing = [];
    p.draw(all);
    expect([$('follow-ups-missing').hidden, $('follow-ups-missing').textContent]).toEqual([true, '']);
    expect(items()).toHaveLength(3);
    const two = HAND_MADE();
    two.missing = ['zh', 'schwa', 'zh'];
    p.draw(two);
    expect($('follow-ups-missing').textContent).toBe('No follow-up words for /zh/ and /schwa (uh)/. If one of these sounds is taught, this file cannot check it again: check it yourself with the student.');
    // The follow-up words never come from the teacher's own list, so the page does not say that adding a word helps.
    expect($('follow-ups-missing').textContent).not.toMatch(/adding/i);
    // Only a warning to show: the fold is not drawn empty.
    p.draw({ matched: false, sounds: [], missing: ['zh'] });
    expect([seen('follow-ups'), $('follow-ups-fold').hidden, $('follow-ups-missing').hidden, items()]).toEqual([true, true, false, []]);
    // Nothing at all to show.
    p.draw({ matched: false, sounds: [], missing: [] });
    expect($('follow-ups').hidden).toBe(true);
  });

  it('round 5: a sound whose only check is a made-up word is warned about; one real word is said on its line', () => {
    const p = panel(stateOf({ helpMode: 'dynamic' }));
    const thin = HAND_MADE();
    thin.missing = [];
    thin.thin = [{ sound: 'sh', reason: 'made-up-only' }, { sound: 'dh', reason: 'one-word' }, { sound: 'dh', reason: 'one-word' }, { sound: '<b>', reason: 'made-up-only' }, null];
    p.draw(thin);
    const warn = $('follow-ups-missing');
    expect(warn.hidden).toBe(false);
    expect(warn.textContent).toBe('The only check for /sh/ is a made-up word. You may want to check this sound yourself with a real word.');
    expect(items()[0]).toBe('/th (voiced)/: this (close word). Only one real word.');
    expect(items()[1]).toBe('/short oo/: book (close word), foot (different word)');
    // Both kinds of warning together, and two sounds named in one sentence.
    thin.missing = ['zh'];
    thin.thin = [{ sound: 'sh', reason: 'made-up-only' }, { sound: 'oo_short', reason: 'made-up-only' }];
    p.draw(thin);
    expect(warn.textContent).toBe('No follow-up words for /zh/. If this sound is taught, this file cannot check it again: check it yourself with the student. '
      + 'The only check for /sh/ and /short oo/ is a made-up word each. You may want to check these sounds yourself with real words.');
    // No thin list (an older builder): nothing new is said.
    const none = HAND_MADE();
    none.missing = [];
    p.draw(none);
    expect([warn.hidden, warn.textContent]).toEqual([true, '']);
  });

  it('says so when Matched second try is in force', () => {
    const p = panel(stateOf({ helpMode: 'dynamic', dynamicFormat: 'sandwich', matchedRetest: true }));
    const made = HAND_MADE();
    made.matched = true;
    p.draw(made);
    expect($('follow-ups-matched').hidden).toBe(false);
    expect($('follow-ups-matched').textContent).toMatch(/^Matched second try is on/);
    expect($('follow-ups-now').textContent).toBe('3 sounds, matched second try');
    // The builder's word decides, not the checkbox: an older builder that ignores the choice does not claim it.
    made.matched = false;
    p.draw(made);
    expect($('follow-ups-matched').hidden).toBe(true);
    expect($('follow-ups-now').textContent).toBe('3 sounds');
  });

  it('nothing is shown for a file with no teaching (null), an older builder (undefined), or Check', () => {
    const p = panel(stateOf({ helpMode: 'dynamic' }));
    p.draw(HAND_MADE());
    expect(seen('follow-ups')).toBe(true);
    for (const nothing of [null, undefined, 'sh', 3, []]) {
      p.draw(nothing);
      expect([String(nothing), $('follow-ups').hidden, items()]).toEqual([String(nothing), true, []]);
    }
    const check = panel(stateOf({ helpMode: 'check' }));
    check.draw(HAND_MADE());
    expect($('follow-ups').hidden).toBe(true);
    expect(check.lines(HAND_MADE())).toBe(null);
  });

  it('what the builder sends is shown as text only, and rows that are not sounds or words are left out', () => {
    const p = panel(stateOf({ helpMode: 'dynamic' }));
    p.draw({ matched: false, sounds: [
      { sound: 'sh', words: [{ word: '<img src=x onerror=1>', kind: 'near', activity: 'isolation' }, { word: 'shop', kind: 'sideways', activity: 'isolation' }, { word: 7 }, null] },
      { sound: '<b>', words: [{ word: 'bad', kind: 'near' }] },
      { sound: 'ch', words: 'chip' },
      null,
    ], missing: ['<i>', 'zh', 9] });
    expect(items()).toEqual(['/sh/: <img src=x onerror=1> (close word), shop']);
    expect($('follow-ups').querySelector('img, b, i')).toBe(null);
    expect($('follow-ups-missing').textContent).toMatch(/^No follow-up words for \/zh\/\. /);
  });

  it('the panel is drawn after each make from the builder\'s result, and put away while the next file is made', () => {
    expect(fn('drawResult')).toContain('drawFollowUps(result.followUps);');
    expect(fn('clearBuilt')).toContain("show('follow-ups', false);");
  });
});

describe('two starter packs for a kindergarten-level student who speaks Brazilian Portuguese (packets_starter_packs.js)', () => {
  const A = 'oer_word_sounds_pt_final_sounds_k2', B = 'oer_word_sounds_pt_new_sounds_k2';
  const WORDS = {
    [A]: ['sun', 'man', 'fan', 'pen', 'ten', 'mom', 'bus', 'jam', 'cat', 'map', 'dog', 'bed', 'cup', 'bag', 'ball', 'bell', 'doll', 'fall'],
    [B]: ['sun', 'man', 'pen', 'mom', 'bin', 'pin', 'win', 'fish', 'bean', 'seen', 'see', 'bee', 'ham', 'ram', 'hay', 'ray', 'hose', 'rose', 'thumb', 'sum', 'moth', 'moss'],
  };
  const NUMBER_WORDS = { Eighteen: 18, 'Twenty-two': 22 };

  it('both are in the catalog as Word Sounds drafts set to Dynamic check with Portuguese as the home language', () => { // 2026-12-09: Dynamic check name (owner)
    expect(new Set(SP.PACKS.map((p) => p.id)).size).toBe(SP.PACKS.length);
    for (const id of [A, B]) {
      const pack = SP.packById(id);
      expect([id, !!pack]).toEqual([id, true]);
      expect(pack).toMatchObject({ subject: 'Literacy', gradeBand: 'K-2', makerName: 'Phonics & Sounds', makerHref: 'packets-make.html', directDownload: false }); // 2026-12-09: plain wording (owner)
      expect(pack.draft).toMatchObject({ kind: 'word_sounds', lang: 'en', activities: ['isolation', 'blending'], helpMode: 'dynamic', homeLanguages: ['pt'] });
      expect(pack.draft.words).toEqual(WORDS[id]);
      expect(String(pack.standards).trim()).not.toBe('');
      expect(SP.SCOPE_PATHWAYS.find((pw) => pw.id === 'path_k2').packIds).toContain(id);
      // The number the description gives is the number of words.
      const said = Object.keys(NUMBER_WORDS).filter((w) => pack.summary.indexOf(w + ' short words') === 0);
      expect([id, said.map((w) => NUMBER_WORDS[w])]).toEqual([id, [pack.draft.words.length]]);
      // Every word the description names is a word of the pack.
      const named = (pack.summary.match(/\(([a-z ,;]+)\)/g) || []).join(' ').replace(/\band\b/g, ' ').match(/[a-z]+/g) || [];
      expect(named.length).toBeGreaterThan(10);
      expect([id, named.filter((w) => pack.draft.words.indexOf(w) < 0)]).toEqual([id, []]);
      // Portuguese glossary only, six terms, each with a Portuguese word.
      const gloss = pack.draft.bilingualGlossary;
      expect(Object.keys(gloss)).toHaveLength(6);
      for (const term of Object.keys(gloss)) expect([term, Object.keys(gloss[term]), gloss[term].pt.trim().length > 1]).toEqual([term, ['pt'], true]);
      // Found by a search for the language, and by its help mode.
      expect(SP.filterPacks({ query: 'portuguese' }).map((p) => p.id)).toContain(id);
      expect(SP.filterPacks({ query: 'dynamic check' }).map((p) => p.id)).toContain(id); // 2026-12-09: Dynamic check name (owner)
    }
  });

  it('what a teacher reads says what the pack is for, and does not call it a test or a diagnosis', () => {
    for (const id of [A, B]) {
      const pack = SP.packById(id);
      const text = [pack.title, pack.summary, pack.handoffReason, pack.draft.title, pack.draft.pattern].join(' ');
      expect([id, /\b(tests?|testing|diagnos\w*|screen\w*|assess\w*|disorder|deficit|errors?)\b/i.exec(text)]).toEqual([id, null]);
      expect(pack.summary).toMatch(/Brazilian Portuguese/);
      expect(pack.summary).toMatch(/new for many Portuguese speakers/);
      expect(pack.summary).toMatch(/so you can compare/);
      expect(pack.summary).toMatch(/Dynamic check/); // 2026-12-09: Dynamic check name (owner)
      expect(pack.summary).toMatch(/an expected part of learning a new language/);
      expect(text).not.toMatch(/\btick|colour|practise|recognis|centre|behaviour/i);
      // What the student sees at the top of the file does not name the student's language.
      expect(pack.draft.title).not.toMatch(/portugu/i);
      expect(pack.draft.title.length).toBeLessThanOrEqual(80);
      expect(pack.draft.pattern.length).toBeLessThanOrEqual(60);
    }
  });

  it('every word is in the word list with a recording, and is one the picker offers', () => {
    for (const id of [A, B]) {
      for (const word of WORDS[id]) {
        const row = wordlist.get(word);
        expect([id, word, !!row && row.hasClip, !!row && row.blocked]).toEqual([id, word, true, false]);
      }
    }
    // About half of each list is the comparison words: the ones with none of the pack's sounds.
    const base = ['sun', 'man', 'fan', 'pen', 'ten', 'mom', 'bus', 'jam'];
    expect(WORDS[A].filter((w) => base.indexOf(w) >= 0)).toHaveLength(8);
    expect(WORDS[B].filter((w) => base.indexOf(w) >= 0)).toEqual(['sun', 'man', 'pen', 'mom']);
  });

  it('the hand-off to the maker keeps the help mode, the activities, the home language and every word', () => {
    for (const id of [A, B]) {
      const pack = SP.packById(id);
      const clean = handoff.sanitizeDraft(JSON.parse(JSON.stringify(pack.draft)));
      expect(clean).toMatchObject({ kind: 'word_sounds', helpMode: 'dynamic', activities: ['isolation', 'blending'], homeLanguages: ['pt'], title: pack.draft.title, pattern: pack.draft.pattern });
      expect(clean.words).toEqual(WORDS[id]);
      expect(clean.bilingualGlossary).toEqual(pack.draft.bilingualGlossary);
      // Nothing in the draft is a field the hand-off drops: the pack says only what the maker reads.
      expect([id, Object.keys(pack.draft).filter((key) => !(key in clean))]).toEqual([id, []]);
    }
    // Portuguese is a language the maker has spoken directions for, so the pack's home language offers them.
    const banks = new Function('return ' + MAKER.match(/\n {2}var DIRECTION_BANKS = (\[[\s\S]*?\]);\n/)[1] + ';')();
    expect(banks.map((b) => b.lang)).toContain('pt');
    // And the maker fits these lists: at most 40 words in a file.
    expect(line('var MAX_WORDS = ')).toContain('var MAX_WORDS = 40;');
  });

  // Round 5 (2026-12-07): the packs open with the home-language sound bridge already on.
  it('round 5: both packs name Portuguese for the sound bridge, the hand-off keeps it, and only a short language code gets through', () => {
    const l1 = require('../packets_l1_phonology.js');
    for (const id of [A, B]) {
      const pack = SP.packById(id);
      expect([id, pack.draft.l1]).toEqual([id, 'pt']);
      expect(l1.getLanguage(pack.draft.l1)).toBeTruthy();
      expect(handoff.sanitizeDraft(JSON.parse(JSON.stringify(pack.draft))).l1).toBe('pt');
      expect(pack.handoffReason).toContain('Portuguese as the home language and its sound bridge turned on');
    }
    const draft = (l1Value) => handoff.sanitizeDraft({ kind: 'word_sounds', words: ['sun', 'man'], l1: l1Value });
    expect(draft(' PT ').l1).toBe('pt');
    for (const bad of ['<b>pt</b>', 'portuguese', 'p', 'pt;x', 12, null, ['pt'], '']) expect([bad, 'l1' in draft(bad)]).toEqual([bad, false]);
  });

  it('round 5: the maker turns the bridge on for a draft that names a language it has, says so, and never does in a check', () => {
    openPage();
    const sel = $('f-l1-lang');
    for (const [value, name] of [['es', 'Spanish (Español)'], ['pt', 'Portuguese (Português)']]) { const o = el('option', '', name); o.value = value; sel.appendChild(o); }
    const run = (state) => {
      const calls = [];
      const apply = new Function('$', 'state', 'syncHelpUi', 'remember', 'window', fn('applyHomeLanguage') + 'return applyHomeLanguage;')($, state, () => calls.push('sync'), () => calls.push('kept'), window);
      return { apply, calls };
    };
    let heard = 0;
    sel.addEventListener('change', () => { heard++; });
    const state = { l1Bridge: false };
    const { apply, calls } = run(state);
    expect(apply('pt')).toBe('Portuguese (Português)');
    expect([sel.value, state.l1Bridge, heard, calls]).toEqual(['pt', true, 1, ['sync', 'kept']]);
    // A language the page does not have, or a page with the panel put away: nothing is set.
    const other = { l1Bridge: false };
    expect(run(other).apply('xx')).toBe('');
    $('l1-sound-lens').hidden = true;
    expect(run(other).apply('es')).toBe('');
    expect([other.l1Bridge, sel.value]).toEqual([false, 'pt']);
    // The draft: only outside a check, and the note of what was loaded says where to change it.
    const body = fn('applyWordSoundsDraft');
    expect(body).toContain("var bridgeName = state.helpMode !== 'check' && typeof draft.l1 === 'string' ? applyHomeLanguage(draft.l1) : '';");
    expect(body).toContain("if (bridgeName) items.push('Home-language sound bridge: ' + bridgeName + '. Change this in step 2, Home language sound focus.');");
    // The draft's help mode is set before the bridge is decided.
    expect(body.indexOf('applyDraftHelp(fresh, draft)')).toBeGreaterThan(0);
    expect(body.indexOf('applyDraftHelp(fresh, draft)')).toBeLessThan(body.indexOf('var bridgeName = '));
    expect(PAGE).toContain('Home language sound focus');
  });
});

// The maker and the builder together: the options are the maker's own (packetOptions), the builder and the loader are
// the real ones, and the panel of step 3 is drawn from what the builder gives back. The words are the first pack's,
// less two whose recordings are only in the larger store (this test reads the small bank alone, to stay quick).
describe('with the real builder: what the maker passes is what the file does, and what the builder reports is what step 3 shows', () => {
  const WORDS = ['sun', 'man', 'fan', 'pen', 'ten', 'bus', 'jam', 'cat', 'map', 'dog', 'bed', 'cup', 'bag', 'ball', 'bell', 'fall'];
  const verify = require('../packets_verify_core.js');
  const three = (options) => ({ hideEndScore: options.hideEndScore, segExtraChips: options.segExtraChips, matchedRetest: options.matchedRetest });
  const opened = (html) => reopen.read(html, { verify, wordSounds: ['isolation', 'blending', 'segmentation'], activities: ['isolation', 'blending', 'segmentation'] });
  const panel = (state) => new Function('state', '$', 'el', 'show', 'setText', 'count', 'listed',
    line('var SOUND_NAMES = ') + line('function soundName(') + line('var FOLLOW_UP_KINDS = ') + PANEL_ROUND6() + fn('soundSlash') + fn('followUpLines') + fn('drawFollowUps')
    + 'return drawFollowUps;')(state, $, el, show, setText, count, listed);
  const items = () => [...$('follow-ups-list').children].map((li) => li.textContent);

  it('Dynamic check, as Try, teach, try again and as Help as they go; Break it Down with extra chips; and Check', async () => { // 2026-12-09: Dynamic check name (owner)
    const tool = require('../dev-tools/make_word_sounds_packet.cjs');
    const parts = tool.loadParts();
    const banks = tool.loadBanks({ shards: false });
    const toWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');
    const make = async (state, words, activities) => {
      const passed = optionsFor(state, activities);
      const options = Object.assign({ seed: 1, core: parts.core, dictionary: parts.dictionary, banks, loader: parts.loader, wordlist: parts.wordlist, toWav, words, activities }, three(passed));
      if (passed.helpPlan) options.helpPlan = passed.helpPlan;
      for (const key of Object.keys(options)) if (options[key] === undefined) delete options[key];
      const built = await parts.builder.buildPacket(options);
      // 2026-12-12 (c241805296): the builder also drops a board when a choice it made sounds like a word it does not
      // use. Blending "jam" offers "dam" (nearBlocked in the word list), so that one board goes and nothing else does.
      expect(built.exceptions).toEqual(words.includes('jam') && activities.includes('blending')
        ? [{ word: 'jam', activity: 'blending', reason: 'an answer choice sounds like a word this tool does not use' }] : []);
      return { passed: three(passed), built, lesson: verify.readParts(built.html).lesson };
    };
    const TWO = ['isolation', 'blending'];

    // 1. Try, teach, try again with the score hidden and a matched second try.
    const allOn = stateOf({ helpMode: 'dynamic', dynamicFormat: 'sandwich', activities: TWO, hideEndScore: true, segExtraChips: 3, matchedRetest: true });
    const sandwich = await make(allOn, WORDS, TWO);
    expect(sandwich.passed).toEqual({ hideEndScore: true, segExtraChips: undefined, matchedRetest: true });
    expect([sandwich.lesson.hideEndScore, sandwich.lesson.matchedRetest, sandwich.built.followUps.matched]).toEqual([true, true, true]);
    expect(sandwich.built.followUps.sounds.length).toBeGreaterThanOrEqual(10);
    openPage();
    panel(allOn)(sandwich.built.followUps);
    expect(seen('follow-ups')).toBe(true);
    expect(items()).toHaveLength(sandwich.built.followUps.sounds.length);
    // Every line: the sound, then two or three close words and no other kind. Since round 6 a word may be followed
    // by its "Use another word" button, or say that no other word is left.
    const CLOSE = '[a-z]+ \\(close word(, no other word is left)?\\)( Use another word)?';
    for (const text of items()) expect(text).toMatch(new RegExp('^/[a-z ()]+/: ' + CLOSE + '(, ' + CLOSE + '){1,2}$'));
    expect($('follow-ups-now').textContent).toBe(count(items().length, 'sound') + ', matched second try');
    expect($('follow-ups-matched').hidden).toBe(false);
    expect(sandwich.built.followUps.missing).toEqual([]);
    expect($('follow-ups-missing').hidden).toBe(true);
    // "Open a file I made" reads both back from the file.
    const back = opened(sandwich.built.html);
    expect([back.ok, back.hideEndScore, back.matchedRetest]).toEqual([true, true, true]);

    // 2. The same words with none of the three: the file says nothing of them, and the usual follow-up words are listed.
    const none = stateOf({ helpMode: 'dynamic', dynamicFormat: 'graduated', activities: TWO });
    const usual = await make(none, WORDS, TWO);
    expect(usual.passed).toEqual({ hideEndScore: undefined, segExtraChips: undefined, matchedRetest: undefined });
    for (const key of ['hideEndScore', 'segExtraChips', 'matchedRetest']) expect([key, key in usual.lesson]).toEqual([key, false]);
    expect(usual.built.followUps.matched).toBe(false);
    panel(none)(usual.built.followUps);
    expect(items()).toHaveLength(usual.built.followUps.sounds.length);
    expect(items().some((text) => / \(different word\)/.test(text) && / \(made-up word\)/.test(text))).toBe(true);
    expect([$('follow-ups-matched').hidden, $('follow-ups-now').textContent]).toEqual([true, count(items().length, 'sound')]);
    const backUsual = opened(usual.built.html);
    expect([backUsual.hideEndScore, backUsual.segExtraChips, backUsual.matchedRetest]).toEqual([false, 0, false]);

    // 3. Break it Down: three extra chips are three sounds more than the word has, on every board.
    const SEG = ['segmentation'], FEW = ['sun', 'man', 'pen', 'cat'];
    const chips = await make(stateOf({ helpMode: 'standard', activities: SEG, segExtraChips: 3, choices: 'all' }), FEW, SEG);
    expect(chips.passed).toEqual({ hideEndScore: undefined, segExtraChips: 3, matchedRetest: undefined });
    for (const item of chips.lesson.blocks[0].items) expect([item.word, item.chips.length]).toEqual([item.word, item.sounds.length + 3]);
    // No teaching in this file, so there is nothing to list.
    expect(chips.built.followUps).toBe(null);
    panel(stateOf())(chips.built.followUps);
    expect($('follow-ups').hidden).toBe(true);

    // 4. Check, with all three still turned on from before: none is passed, and the file is the one made with none on.
    const checkOn = await make(stateOf({ helpMode: 'check', dynamicFormat: 'sandwich', activities: SEG, hideEndScore: true, segExtraChips: 3, matchedRetest: true }), FEW, SEG);
    const checkOff = await make(stateOf({ helpMode: 'check', activities: SEG }), FEW, SEG);
    expect(checkOn.passed).toEqual({ hideEndScore: undefined, segExtraChips: undefined, matchedRetest: undefined });
    expect(checkOn.built.html === checkOff.built.html).toBe(true);
    expect(checkOn.built.followUps).toBe(null);
  }, 240000);
});
