// Packets direct-instruction flow, Teacher script and maker (2026-12-07).
// Part 1: the Teacher script says only what is true of the word and of the built file, in lines a teacher can read
// aloud. Part 2 (lower in this file): the maker page, its links and its hand-offs.
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { TextDecoder, TextEncoder } from 'node:util';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const squash = (text) => String(text || '').replace(/\s+/g, ' ').trim();

const cards = require('../packets-print-cards.js');

let prevTeach, prevL1;
beforeAll(() => {
  prevTeach = globalThis.AlloSoundTeachLines;
  prevL1 = globalThis.AlloPacketL1Phonology;
  globalThis.AlloSoundTeachLines = require('../packets_sound_teach_lines_en.js');
  globalThis.AlloPacketL1Phonology = require('../packets_l1_phonology.js');
});
afterAll(() => {
  globalThis.AlloSoundTeachLines = prevTeach;
  globalThis.AlloPacketL1Phonology = prevL1;
});

const openDoms = [];
afterEach(() => { while (openDoms.length) { try { openDoms.pop().window.close(); } catch (_) {} } });

// One Find Sounds question as the Word Sounds builder writes it: position is a number; positionName is there only
// when the file has a recording that says "last" or "middle".
const iso = (word, phonemes, position, target, positionName) => Object.assign({ word, phonemes, position, target }, positionName ? { positionName } : {});
const blend = (word, phonemes) => ({ word, phonemes, target: word });

const SH_LESSON = () => ({
  teach: { sounds: { sh: {} } },
  transferPool: {
    i: [{ activity: 'isolation', transferType: 'near', item: { word: 'big' } }],
    sh: [
      { activity: 'isolation', transferType: 'near', item: { word: 'shirt' } },
      { activity: 'isolation', transferType: 'farther', item: { word: 'cash' } },
      { activity: 'isolation', transferType: 'made-up', item: { word: 'shib' } },
    ],
  },
  blocks: [
    { activity: 'isolation', items: [
      iso('ship', ['sh', 'i', 'p'], 0, 'sh'), iso('shop', ['sh', 'o', 'p'], 0, 'sh'), iso('shell', ['sh', 'e', 'l'], 2, 'l', 'last'),
      iso('fish', ['f', 'i', 'sh'], 2, 'sh', 'last'), iso('brush', ['b', 'r', 'u', 'sh'], 1, 'r'),
    ] },
    { activity: 'blending', items: [blend('ship', ['sh', 'i', 'p']), blend('fish', ['f', 'i', 'sh']), blend('brush', ['b', 'r', 'u', 'sh'])] },
  ],
});
const SH_STATE = (extra) => Object.assign({
  title: 'sh words', sound: 'sh', helpMode: 'dynamic', dynamicFormat: 'graduated',
  words: ['ship', 'shop', 'shell', 'fish', 'brush', 'wish'], activities: ['isolation', 'blending'], lesson: SH_LESSON(),
}, extra || {});

const section = (model, id) => model.sections.find((s) => s.id === id);
const turn = (sec, label) => sec.turns.find((t) => t.label === label).lines.map((l) => (l.cue ? l.cue + ': ' : '') + l.say);
const rowOf = (sec, word) => sec.items.find((it) => it.primary === word).secondary;

describe('Teacher script: what it says about a word is true', () => {
  it('names the position the file asks for, never "first" by default', () => {
    const model = cards.buildDirectInstructionScriptModel(SH_STATE());
    const find = section(model, 'test_isolation');
    expect(rowOf(find, 'ship')).toContain('first: /sh/');
    expect(rowOf(find, 'shell')).toContain('last: /l/');
    expect(rowOf(find, 'fish')).toContain('last: /sh/');
    // The file has no recording that names this position, so it says the ordinal, and so does the script.
    expect(rowOf(find, 'brush')).toContain('second: /r/');
    const text = cards.directInstructionScriptToText(model);
    expect(text).not.toMatch(/first sound in shell is \/l\//);
    expect(text).not.toMatch(/first sound in brush is \/r\//);
    expect(text).not.toMatch(/first sound in fish is \/sh\//);
  });

  it('gives one spoken question for each position, so no question sits above rows it does not fit', () => {
    const find = section(cards.buildDirectInstructionScriptModel(SH_STATE()), 'test_isolation');
    expect(turn(find, 'Your turn')).toEqual([
      'Rows labeled "first": Listen: ship. What is the first sound?',
      'Rows labeled "second": Listen: brush. What is the second sound?',
      'Rows labeled "last": Listen: shell. What is the last sound?',
    ]);
    // One position only: one question and no "Rows labeled" cue.
    const allFirst = cards.buildDirectInstructionScriptModel({ words: ['ship', 'shop'], activities: ['isolation'],
      lesson: { blocks: [{ activity: 'isolation', items: [iso('ship', ['sh', 'i', 'p'], 0, 'sh'), iso('shop', ['sh', 'o', 'p'], 0, 'sh')] }] } });
    expect(turn(section(allFirst, 'test_isolation'), 'Your turn')).toEqual(['Listen: ship. What is the first sound?']);
  });

  it('reads a position given as a word, and an item with no position, without guessing "first"', () => {
    const model = cards.buildDirectInstructionScriptModel({ words: ['fish', 'bridge'], activities: ['isolation'],
      lesson: { blocks: [{ activity: 'isolation', items: [
        { word: 'fish', target: 'sh', position: 'last', phonemes: ['f', 'i', 'sh'] },
        { word: 'bridge', target: 'j', phonemes: ['b', 'r', 'i', 'j'] },
      ] }] } });
    const find = section(model, 'test_isolation');
    expect(rowOf(find, 'fish')).toContain('last: /sh/');
    expect(rowOf(find, 'bridge')).toContain('last: /j/');
  });
});

describe('Teacher script: the sound the words were picked for', () => {
  it('names only that sound in the objective, and shows it in every My turn and Together line', () => {
    const model = cards.buildDirectInstructionScriptModel(SH_STATE());
    expect(model.focusSound).toBe('sh');
    expect(model.objective).toBe('The student can hear and say /sh/ in these 6 words. Activities: Find Sounds, Blend Sounds. The file counts how many are right on the first try.');
    expect(model.objective).not.toMatch(/\/i\/|\/o\/|\/e\//);
    const find = section(model, 'test_isolation');
    // Words where the file asks for /sh/ come first; then a word that has /sh/, shown for /sh/.
    expect(turn(find, 'My turn')).toEqual([
      'My turn. Listen: ship. The first sound in ship is /sh/.',
      'My turn. Listen: shop. The first sound in shop is /sh/.',
    ]);
    expect(turn(find, 'Together')).toEqual([
      'Together. Fish. What is the last sound? /sh/.',
      'Together. Shell. What is the first sound? /sh/.',
    ]);
    // shell is shown for /sh/ but the file asks its last sound: that row is not marked as already shown.
    expect(rowOf(find, 'shell')).not.toMatch(/\[(My turn|Together)\]/);
    expect(rowOf(find, 'fish')).toContain('[Together]');
    expect(section(model, 'warmup').items[0].primary).toBe('/sh/');
  });

  it('ignores a picked sound that no word has, and then names the sounds that come up most', () => {
    const model = cards.buildDirectInstructionScriptModel(SH_STATE({ sound: 'zh' }));
    expect(model.focusSound).toBe('');
    expect(model.objective).toContain('The student can work with the sounds in these 6 words. Sounds that come up most: /sh/');
  });
});

describe('Teacher script: it matches the file', () => {
  it('gives each activity its own My turn, Together and Your turn lines', () => {
    const model = cards.buildDirectInstructionScriptModel(SH_STATE());
    expect(model.sections.map((s) => s.id)).toEqual(['warmup', 'test_isolation', 'test_blending', 'correction', 'close']);
    const blending = section(model, 'test_blending');
    expect(blending.turns.map((t) => t.label)).toEqual(['My turn', 'Together', 'Your turn']);
    expect(turn(blending, 'My turn')[0]).toBe('My turn. Listen: /sh/ ... /i/ ... /p/. Ship.');
    expect(turn(blending, 'Together')[0]).toBe('Together. /b/ ... /r/ ... /u/ ... /sh/. What word? Brush.');
    expect(turn(blending, 'Your turn')).toEqual(['Listen: /sh/ ... /i/ ... /p/. What word?']);
    // No Find Sounds line under Blend Sounds.
    expect(turn(blending, 'My turn').join(' ')).not.toMatch(/first sound|last sound/);
  });

  it('lists under each activity only the words the file has for it, and says which are left out', () => {
    const model = cards.buildDirectInstructionScriptModel(SH_STATE());
    const find = section(model, 'test_isolation');
    const blending = section(model, 'test_blending');
    expect(find.items.map((it) => it.primary)).toEqual(['ship', 'shop', 'shell', 'fish', 'brush']);
    expect(find.intent).toBe('The file has 5 words for this activity. Not in the file here: wish.');
    expect(blending.items.map((it) => it.primary)).toEqual(['ship', 'fish', 'brush']);
    expect(blending.intent).toBe('The file has 3 words for this activity. Not in the file here: shop, shell, wish.');
    // No file yet: every word, and the script says so.
    const noFile = cards.buildDirectInstructionScriptModel({ words: ['ship', 'shop'], activities: ['blending'] });
    expect(section(noFile, 'test_blending').items.map((it) => it.primary)).toEqual(['ship', 'shop']);
    expect(noFile.caveats.join(' ')).toContain('The file was not made when this script was written, so each activity lists every word.');
  });

  it('prints the follow-up words in a box that says not to pre-teach them', () => {
    const model = cards.buildDirectInstructionScriptModel(SH_STATE());
    expect(model.followUp.title).toBe('Follow-up words. Do not pre-teach these: the file uses them to check.');
    // The picked sound first; a made-up word is marked.
    expect(model.followUp.entries).toEqual(['/sh/: shirt, cash, shib*', '/i/: big']);
    expect(model.followUp.foot).toBe('* a made-up word.');
    // None in Check mode (the file teaches nothing there), and none when the file has no follow-up items.
    expect(cards.buildDirectInstructionScriptModel(SH_STATE({ helpMode: 'check' })).followUp).toBeNull();
    const plain = SH_LESSON(); delete plain.transferPool;
    expect(cards.buildDirectInstructionScriptModel(SH_STATE({ lesson: plain })).followUp).toBeNull();
  });

  it('sets no "in a row" goal: the objective says what the file counts', () => {
    const model = cards.buildDirectInstructionScriptModel(SH_STATE());
    const text = cards.directInstructionScriptToText(model);
    expect(text).not.toMatch(/in a row/i);
    expect(model.mastery).toBeUndefined();
    expect(model.objective).toContain('The file counts how many are right on the first try.');
  });

  it('uses the names the maker uses for what the file does on a miss', () => {
    const note = (extra) => section(cards.buildDirectInstructionScriptModel(SH_STATE(extra)), 'correction').notes.join(' ');
    expect(note()).toContain('What the file does (Dynamic check: Help as they go)'); // 2026-12-09: Dynamic check name (owner)
    expect(note({ dynamicFormat: 'sandwich' })).toContain('What the file does (Dynamic check: Try, teach, try again)'); // 2026-12-09: Dynamic check name (owner)
    expect(note({ helpMode: 'practice' })).toContain('What the file does (Guided practice)');
    expect(note({ helpMode: 'custom' })).toContain('What the file does (Choose myself)');
    expect(note({ helpMode: 'standard' })).toContain('What the file does (Standard practice)');
    // Teaching on a miss needs Find Sounds, Blend Sounds or Break it Down: the script does not promise it without one.
    const counting = cards.buildDirectInstructionScriptModel({ words: ['ship', 'shop'], activities: ['counting'], helpMode: 'dynamic' });
    expect(section(counting, 'correction').notes.join(' ')).toContain('None of them is in this file, so the file does not teach on a miss.');
    const all = ['', { dynamicFormat: 'sandwich' }, { helpMode: 'practice' }, { helpMode: 'custom' }, { helpMode: 'standard' }, { helpMode: 'check' }]
      .map((extra) => cards.directInstructionScriptToText(cards.buildDirectInstructionScriptModel(SH_STATE(extra || {})))).join('\n');
    expect(all).not.toMatch(/Dynamic Practice|Dynamic practice|Dynamic teaching|teaching check|graduated prompts|\bsandwich\b|Practice with help|help ladder|Custom help|teaching round|transfer items|transfer checks|pretest|posttest/); // 2026-12-09: Dynamic check name (owner)
  });
});

describe('Teacher script: lines a teacher can read aloud', () => {
  it('writes speech, not notation', () => {
    const text = cards.directInstructionScriptToText(cards.buildDirectInstructionScriptModel(SH_STATE()));
    expect(text).toContain('"My turn. Listen: /sh/ ... /i/ ... /p/. Ship."');
    expect(text).not.toMatch(/→|->|\bCVC\b|\bB2\b|MODEL|LEAD/);
    // Labels that are not their own spelling get a key word, in every line.
    const odd = cards.directInstructionScriptToText(cards.buildDirectInstructionScriptModel({ words: ['book', 'this'], activities: ['segmentation'],
      lesson: { blocks: [{ activity: 'segmentation', items: [{ word: 'book', phonemes: ['b', 'oo_short', 'k'] }, { word: 'this', phonemes: ['dh', 'i', 's'] }] }] } }));
    expect(odd).toContain('/b/ ... /oo/ (as in book) ... /k/');
    expect(odd).toContain('/th/ (as in this) ... /i/ ... /s/');
    expect(odd).not.toMatch(/oo_short|\/dh\//);
  });

  it('fills in the fix for a missed sound with the picked sound and its usual mix-up', () => {
    const fix = section(cards.buildDirectInstructionScriptModel(SH_STATE()), 'correction');
    const sound = fix.groups.find((g) => g.kind === 'sound');
    expect(sound.label).toBe('A missed sound (Find Sounds)');
    expect(sound.steps.map((st) => st.say)).toEqual([
      'My turn. That sound is /sh/. Listen: /sh/.',
      'Listen to both: /sh/ ... /ch/. This one is /sh/.',
      'Say it with me: /sh/.',
      'Your turn. What sound?',
    ]);
    expect(sound.steps[1].note).toBe('Use this when the student says /ch/. That is the usual mix-up.');
    expect(JSON.stringify(fix)).not.toMatch(/____|\[sound\]|<sound>/);
  });

  it('uses the sound the student picked when a link names it, and only if it is a plain sound name', () => {
    const steps = (confused) => section(cards.buildDirectInstructionScriptModel(SH_STATE({ confused })), 'correction').groups[0].steps;
    expect(steps('s')[1].say).toBe('Listen to both: /sh/ ... /s/. This one is /sh/.');
    expect(steps('s')[1].note).toBe('The student picked /s/ last time.');
    for (const bad of ['<img src=x onerror=1>', 'S H', '../etc', 'aaaaaaaaaaaaaaaa', 'sh']) {
      const got = steps(bad)[1];
      expect(got.say, bad).toBe('Listen to both: /sh/ ... /ch/. This one is /sh/.');
    }
  });

  it('fixes a missed word as a word: shown, done together, then asked alone', () => {
    const fix = section(cards.buildDirectInstructionScriptModel(SH_STATE()), 'correction');
    const word = fix.groups.find((g) => g.kind === 'blend');
    expect(word.label).toBe('A missed word (Blend Sounds)');
    expect(word.steps.map((st) => st.say)).toEqual([
      'My turn. Listen: /sh/ ... /i/ ... /p/. Ship.',
      'Say it with me: /sh/ ... /i/ ... /p/. Ship.',
      'Your turn. /sh/ ... /i/ ... /p/. What word?',
    ]);
    expect(fix.teacherDoes).toEqual(['After every fix, go back two words and ask them again. This checks that the fix held.']);
    const seg = cards.buildDirectInstructionScriptModel({ words: ['ship'], activities: ['segmentation', 'counting'] });
    expect(section(seg, 'correction').groups.map((g) => g.label)).toEqual(['Missed sounds in a word (Break it Down and Sound Counting)']);
  });

  it('explains the two tally boxes in one line', () => {
    const model = cards.buildDirectInstructionScriptModel(SH_STATE());
    const text = cards.directInstructionScriptToText(model);
    expect(section(model, 'test_isolation').tallyKey).toMatch(/^Mark one box for each word: \+ right on the first try, . missed\./);
    expect(text).toContain('Mark one box for each word');
    expect(text).not.toContain('[B2]');
  });

  it('prints a home-language note only for a sound that is in the list', () => {
    const o = cards.buildDirectInstructionScriptModel({ words: ['top', 'hot', 'pot'], activities: ['isolation'], homeLanguages: ['es'],
      lesson: { blocks: [{ activity: 'isolation', items: [iso('top', ['t', 'o', 'p'], 0, 't'), iso('hot', ['h', 'o', 't'], 0, 'h'), iso('pot', ['p', 'o', 't'], 0, 'p')] }] } });
    // "cat / cot" is a note about /a/. This list has /o/ but no /a/, so no note is printed at all.
    expect(o.l1Note).toBeNull();
    expect(cards.directInstructionScriptToText(o)).not.toMatch(/cat \/ cot|Home-language/i);
    const a = cards.buildDirectInstructionScriptModel({ words: ['cat', 'map', 'bat'], activities: ['isolation'], homeLanguages: ['es'],
      lesson: { blocks: [{ activity: 'isolation', items: [iso('cat', ['k', 'a', 't'], 0, 'k'), iso('map', ['m', 'a', 'p'], 0, 'm'), iso('bat', ['b', 'a', 't'], 0, 'b')] }] } });
    expect(a.l1Note.patterns.map((p) => p.examplePair)).toEqual(['cat / cot']);
  });
});

describe('Teacher script: how to say a sound', () => {
  const warm = (words, blocks) => section(cards.buildDirectInstructionScriptModel({ words, activities: ['segmentation'], lesson: { blocks: [{ activity: 'segmentation', items: blocks }] } }), 'warmup').items;
  it('holds a short vowel and does not also say to keep it short', () => {
    const items = warm(['sit', 'sat', 'set'], [{ word: 'sit', phonemes: ['s', 'i', 't'] }, { word: 'sat', phonemes: ['s', 'a', 't'] }, { word: 'set', phonemes: ['s', 'e', 't'] }]);
    for (const vowel of ['/i/', '/a/', '/e/']) {
      const line = items.find((it) => it.primary === vowel).secondary;
      expect(line.startsWith('Hold it.'), vowel).toBe(true);
      expect(line, vowel).not.toMatch(/\b(short|quick|quickly|crisp|clip)\b/i);
    }
    expect(items.find((it) => it.primary === '/t/').secondary.startsWith('Say it quickly. Do not add "uh".')).toBe(true);
  });

  it('tells the teacher to slide through /w/ and /y/, not to clip them', () => {
    const items = warm(['wet', 'win', 'yes', 'yet'], [{ word: 'wet', phonemes: ['w', 'e', 't'] }, { word: 'win', phonemes: ['w', 'i', 'n'] }, { word: 'yes', phonemes: ['y', 'e', 's'] }, { word: 'yet', phonemes: ['y', 'e', 't'] }]);
    for (const glide of ['/w/', '/y/']) {
      const line = items.find((it) => it.primary === glide).secondary;
      expect(line.startsWith('Say it quickly and slide into the next sound.'), glide).toBe(true);
      expect(line, glide).not.toMatch(/Clip cleanly|quick stop|Hold it/);
    }
  });
});

describe('Teacher script: length, print and the three views', () => {
  const LONG_WORDS = ['ship', 'shop', 'shell', 'shed', 'shut', 'wish', 'fish', 'dish', 'chin', 'chop', 'chat', 'much', 'thin', 'then', 'bath', 'cat', 'map', 'sun', 'bed', 'pig'];

  it('says near the top when the script is long, and starts each later activity on a new page', () => {
    const long = cards.buildDirectInstructionScriptModel({ words: LONG_WORDS, activities: ['isolation', 'blending', 'segmentation', 'counting'], helpMode: 'dynamic' });
    expect(long.estimatedMinutes).toBeGreaterThan(25);
    expect(long.longNote).toBe('This is a long script: about ' + long.estimatedMinutes + ' minutes. Teach it over 4 days, one activity a day, or pick fewer words. Each activity starts on its own page.');
    expect(long.sections.map((s) => !!s.breakBefore)).toEqual([false, false, true, true, true, false, false]);
    const text = cards.directInstructionScriptToText(long);
    expect(text.indexOf('This is a long script')).toBeLessThan(text.indexOf('1. SOUND WARM-UP'));
    const html = cards.buildDirectInstructionScriptHtml(long);
    expect(html.match(/class="di-sec di-break"/g)).toHaveLength(3);
    // A short script has no such note and no forced page break.
    const short = cards.buildDirectInstructionScriptModel(SH_STATE());
    expect(short.longNote).toBe('');
    expect(short.sections.some((s) => s.breakBefore)).toBe(false);
    expect(cards.buildDirectInstructionScriptHtml(short)).not.toContain('class="di-sec di-break"');
  });

  it('keeps a heading with the lines under it, in the printable file and in the page style sheet', () => {
    const html = cards.buildDirectInstructionScriptHtml(cards.buildDirectInstructionScriptModel(SH_STATE()));
    const doc = new JSDOM(html).window.document;
    for (const sec of doc.querySelectorAll('section.di-sec')) {
      const keep = sec.querySelector(':scope > .di-keep');
      expect(keep && keep.querySelector('h2')).toBeTruthy();
      // The heading is never the only thing in its keep-together block.
      expect(keep.children.length).toBeGreaterThan(1);
    }
    expect(html).toMatch(/\.di-keep,\.di-group\{break-inside:avoid/);
    expect(html).toMatch(/\.di-sec h2,\.di-box h2\{[^}]*break-after:avoid/);
    const css = read('packets-print-cards.css');
    expect(css).toMatch(/\.pc-di-keep[^{]*\{[^}]*break-inside:\s*avoid/);
    expect(css).toMatch(/\.pc-di-break\s*\{[^}]*break-before:\s*page/);
    // A whole activity may still split across pages (a long list must): only the short blocks are kept whole.
    expect(css).not.toMatch(/\.pc-di-sec\s*\{[^}]*break-inside:\s*avoid/);
  });

  it('carries the same lines in the page view, the printable file and the plain text', () => {
    const state = SH_STATE({ homeLanguages: ['es'] });
    const model = cards.buildDirectInstructionScriptModel(state);
    const text = cards.directInstructionScriptToText(model);
    const fileText = squash(new JSDOM(cards.buildDirectInstructionScriptHtml(model)).window.document.body.textContent);
    const dom = new JSDOM('<!doctype html><html><body><main><button type="button" id="print-di-script">Teacher script</button></main></body></html>', { pretendToBeVisual: true });
    openDoms.push(dom);
    dom.window.scrollTo = () => {};
    const api = cards.create(dom.window.document, dom.window);
    api.openDirectInstructionScript(state);
    const viewText = squash(api.diScriptView().textContent);
    const said = [];
    for (const sec of model.sections) {
      for (const t of sec.turns || []) for (const l of t.lines) said.push(l.say);
      for (const g of sec.groups || []) for (const st of g.steps) said.push(st.say, st.note);
      for (const l of sec.teacherSays || []) said.push(l);
      for (const l of sec.teacherDoes || []) said.push(l);
      for (const n of sec.notes || []) said.push(n);
      for (const it of sec.items || []) said.push(it.primary, it.secondary);
      if (sec.intent) said.push(sec.intent);
    }
    said.push(model.objective, model.tagline, model.howTo, model.followUp.lead, ...model.followUp.entries, ...model.caveats);
    expect(model.l1Note).toBeTruthy();
    said.push(model.l1Note.guardrail, model.l1Note.patterns[0].label);
    expect(said.length).toBeGreaterThan(60);
    const textFlat = squash(text);
    // The box title (the plain text writes titles in capitals).
    expect(textFlat).toContain(model.followUp.title.toUpperCase());
    expect(fileText).toContain(model.followUp.title);
    expect(viewText).toContain(model.followUp.title);
    for (const line of said) {
      const want = squash(line);
      expect(textFlat.includes(want), 'plain text: ' + want).toBe(true);
      expect(fileText.includes(want), 'printable file: ' + want).toBe(true);
      expect(viewText.includes(want), 'page view: ' + want).toBe(true);
    }
    // Headings too (the plain text writes them in capitals).
    for (const sec of model.sections) {
      expect(fileText).toContain(sec.title);
      expect(viewText).toContain(sec.title);
      expect(text).toContain(sec.title.toUpperCase());
    }
  });

  it('says one honest line when there are no words', () => {
    const empty = cards.buildDirectInstructionScriptModel({ words: [], title: 'Empty' });
    expect(empty.empty).toBe(true);
    expect(empty.sections).toEqual([]);
    const text = cards.directInstructionScriptToText(empty);
    expect(text).toContain(empty.emptyMessage);
    expect(empty.emptyMessage.length).toBeGreaterThan(10);
    expect(text).not.toMatch(/OBJECTIVE|WARM-UP|undefined/);
    const html = cards.buildDirectInstructionScriptHtml(empty);
    expect(html).toContain('class="di-empty"');
    const body = html.slice(indexOfOrThrow(html, '<body>'));
    expect(body).not.toMatch(/undefined|di-sec|di-box/);
    expect(body).toContain(empty.emptyMessage);
  });

  it('never writes list text as HTML', () => {
    const html = cards.buildDirectInstructionScriptHtml(cards.buildDirectInstructionScriptModel({ title: '<img src=x onerror=alert(1)>', words: ['ship'], activities: ['isolation'], confused: '<b>' }));
    expect(html).not.toMatch(/<img|<b>/);
    expect(html).not.toMatch(/<script/i);
  });
});

describe("Teacher script: the teacher's own sounds", () => {
  it('takes them as an object by word, or from a function', () => {
    const own = { ship: { sounds: { sounds: ['s', 'h', 'i', 'p'] } } };
    const asObject = cards.buildDirectInstructionScriptModel({ words: ['ship'], activities: ['segmentation'], own });
    expect(asObject.wordList[0].sounds).toEqual(['s', 'h', 'i', 'p']);
    const asMapFn = cards.buildDirectInstructionScriptModel({ words: ['ship'], activities: ['segmentation'], own: () => own });
    expect(asMapFn.wordList[0].sounds).toEqual(['s', 'h', 'i', 'p']);
    const perWord = cards.buildDirectInstructionScriptModel({ words: ['ship'], activities: ['segmentation'], own: (w) => (w === 'ship' ? { phonemes: ['s', 'h', 'i', 'p'] } : null) });
    expect(perWord.wordList[0].sounds).toEqual(['s', 'h', 'i', 'p']);
  });

  it('draws at once when the function answers later, then again with the sounds it gave', async () => {
    const dom = new JSDOM('<!doctype html><html><body><main></main></body></html>', { pretendToBeVisual: true });
    openDoms.push(dom);
    dom.window.scrollTo = () => {};
    const api = cards.create(dom.window.document, dom.window);
    let asked = 0;
    const own = () => { asked += 1; return Promise.resolve({ ship: { sounds: { sounds: ['s', 'h', 'i', 'p'] } } }); };
    api.openDirectInstructionScript({ words: ['ship'], activities: ['segmentation'], own });
    const view = api.diScriptView();
    expect(view.hidden).toBe(false);
    expect(squash(view.textContent)).toContain('/sh/ ... /i/ ... /p/');
    await Promise.resolve(); await Promise.resolve();
    expect(asked).toBe(1);
    expect(squash(view.textContent)).toContain('/s/ ... /h/ ... /i/ ... /p/');
    // A function that throws, or answers with nothing, leaves the script as it was.
    api.openDirectInstructionScript({ words: ['ship'], activities: ['segmentation'], own: () => { throw new Error('no'); } });
    expect(squash(view.textContent)).toContain('/sh/ ... /i/ ... /p/');
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Part 2: the maker page (packets-make.html), its links from Results, its hand-offs, the bundle and the sound check.
// ---------------------------------------------------------------------------------------------------------------
const RETIRED_NAMES = /Dynamic Practice|Dynamic practice|Dynamic teaching|teaching check|graduated prompts|\bsandwich\b|Practice with help|help ladder|Custom help|teaching round|transfer items|transfer checks|pretest|posttest/; // 2026-12-09: Dynamic check name (owner)
const handoff = require('../packets_handoff.js');
const soundCheck = require('../packet_sound_check_builder.js');

const SOUND_URLS = ['audio_bank/phonemes.json', 'audio_bank/isolation.json', 'audio_bank/instructions.json', 'word_audio_kokoro_bank.json', 'audio_bank_kokoro.json', 'audio_bank_teach.json', 'audio_bank_nonwords.json'];
const tinyClip = (p) => 'data:audio/webm;base64,' + Buffer.from('clip ' + p).toString('base64');
const shrinkSounds = (v, p) => (typeof v === 'string'
  ? (v.startsWith('data:audio') ? tinyClip(p) : v)
  : (v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.entries(v).map(([k, inner]) => [k, shrinkSounds(inner, p + '/' + k)]))
    : v));
let soundBodies = null;
const sounds = () => {
  if (!soundBodies) {
    soundBodies = Object.fromEntries(SOUND_URLS.map((url) => {
      const text = read(url);
      return [url, JSON.stringify(shrinkSounds(JSON.parse(text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text), url))];
    }));
  }
  return soundBodies;
};
class FakeOfflineAudioContext {
  constructor(channels, length, rate) { this.length = length; this.sampleRate = rate; this.destination = {}; this.played = null; }
  decodeAudioData(buffer, done) { done({ duration: 0.004, bytes: new Uint8Array(buffer) }); }
  createBufferSource() { const self = this; return { connect() {}, start() {}, set buffer(value) { self.played = value; } }; }
  startRendering() {
    const from = (this.played && this.played.bytes) || new Uint8Array(4);
    const samples = new Float32Array(this.length);
    for (let i = 0; i < samples.length; i++) samples[i] = from[from.length - 1 - (i % from.length)] / 128 - 1;
    return Promise.resolve({ getChannelData: () => samples });
  }
}
const until = async (pred, ms, label) => {
  const start = Date.now();
  while (Date.now() - start < ms) { if (pred()) return true; await new Promise((r) => setTimeout(r, 20)); }
  throw new Error('timed out waiting for ' + label);
};
// The real page with its real scripts. hash: what follows the page address. before(w): runs after every script but
// the page's own (packets-make.js), so a hand-off can be put in place before the page starts.
function mountMaker({ hash = '', before = null } = {}) {
  const html = read('packets-make.html');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://site.test/packets-make.html' + hash });
  openDoms.push(dom);
  const w = dom.window, d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:di-flow';
  w.URL.revokeObjectURL = () => {};
  w.OfflineAudioContext = FakeOfflineAudioContext;
  const asked = [];
  w.fetch = async (url) => {
    asked.push(String(url));
    let body = sounds()[String(url)];
    // The other files the page asks this site for (recordings of longer words, picture sets) come from the repo as they are.
    const rel = String(url).split('?')[0];
    if (!body && /^[a-z0-9_/.-]+$/i.test(rel) && !rel.includes('..') && existsSync(path.join(ROOT, rel))) body = read(rel);
    if (!body) return { ok: false, status: 404, headers: { get: () => null }, text: async () => '' };
    return { ok: true, status: 200, headers: { get: () => null }, text: async () => body };
  };
  const scripts = [...d.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
  for (const src of scripts.filter((s) => s !== 'packets-make.js')) w.eval(read(src));
  if (before) before(w);
  w.eval(read('packets-make.js'));
  const $ = (id) => d.getElementById(id);
  const ticked = () => [...d.querySelectorAll('#strands input[type="checkbox"]:checked')].map((box) => box.value);
  const radio = (name) => { const on = d.querySelector('input[name="' + name + '"]:checked'); return on ? on.value : ''; };
  const ready = () => until(() => $('loading').hidden, 10000, 'the page to start');
  return { w, d, $, ticked, radio, ready, asked };
}

describe('maker page: the help choices use one name each and say what they do', () => {
  const doc = new JSDOM(read('packets-make.html')).window.document;
  const labelOf = (value) => squash(doc.querySelector('input[name="help-mode"][value="' + value + '"]').closest('label').textContent);

  it('names the five help modes as the contract does', () => {
    expect(labelOf('dynamic')).toBe('Dynamic check Teaches, then sees what stuck. No help at first. On a miss the file gives help one step at a time, teaches the missed sound, then checks it with new words. Not a standardized test.'); // 2026-12-09: Dynamic check name (owner)
    // Guided practice says plainly that it also teaches a missed sound and adds follow-up questions.
    expect(labelOf('practice')).toBe('Guided practice The file shows how before each word. On a miss it gives help one step at a time, teaches the missed sound, then checks it with a few new words, as Dynamic check does.'); // 2026-12-09: Dynamic check name (owner)
    expect(labelOf('standard').startsWith('Standard practice')).toBe(true);
    expect(labelOf('check').startsWith('Check')).toBe(true);
    expect(labelOf('custom').startsWith('Choose myself')).toBe(true);
    expect(squash(doc.querySelector('#f-help-after-miss').closest('label').textContent)).toContain('The file also teaches the missed sound and checks it with a few new words.');
    const formats = [...doc.querySelectorAll('input[name="dynamic-format"]')].map((input) => squash(input.closest('label').textContent));
    expect(formats[0].startsWith('Help as they go')).toBe(true);
    expect(formats[1].startsWith('Try, teach, try again')).toBe(true);
  });

  it('uses no retired name, and no em dash, anywhere in the help choices', () => {
    const box = squash(doc.getElementById('help-mode-box').textContent);
    expect(RETIRED_NAMES.exec(box)).toBeNull();
    expect(box.includes('—')).toBe(false);
    // Sound Swap cannot be made yet, so the hint does not offer it.
    expect(squash(doc.getElementById('help-mode-hint').textContent)).not.toContain('Sound Swap');
  });

  it('has a live line under the help choices, and names and explains the Teacher script once', () => {
    const line = doc.getElementById('help-applies');
    expect(line.getAttribute('aria-live')).toBe('polite');
    expect(doc.getElementById('help-mode-radios').nextElementSibling === line || doc.getElementById('help-mode-radios').compareDocumentPosition(line) & 4).toBeTruthy();
    const button = doc.getElementById('print-di-script');
    expect(squash(button.textContent)).toBe('Teacher script');
    expect(button.getAttribute('aria-describedby')).toBe('di-script-hint');
    expect(squash(doc.getElementById('di-script-hint').textContent)).toBe('Teacher script: a page for you. What to say and do to teach these words before students open the file. A Direct Instruction script: I do, we do, you do.');
    expect(squash(doc.body.textContent).split('I do, we do, you do').length - 1).toBe(1);
    expect(squash(doc.getElementById('bundle-hint').textContent)).toContain('the Teacher script');
    expect(squash(doc.body.textContent)).not.toContain('Print Direct Instruction script');
  });
});

describe('maker page: the line that says what the teaching applies to', { timeout: 60000 }, () => {
  it('counts the chosen activities the teaching on a miss works with, and says when none do', async () => {
    const page = mountMaker();
    await page.ready();
    const { $, d, w } = page;
    const line = () => ($('help-applies').hidden ? '' : $('help-applies').textContent);
    const tick = (id, on) => {
      const box = d.querySelector('#strands input[type="checkbox"][value="' + id + '"]');
      expect(box, id).toBeTruthy();
      if (box.checked !== on) { box.checked = on; box.dispatchEvent(new w.Event('change', { bubbles: true })); }
    };
    const choose = (name, value) => {
      const input = d.querySelector('input[name="' + name + '"][value="' + value + '"]');
      input.checked = true;
      input.dispatchEvent(new w.Event('change', { bubbles: true }));
    };
    const only = (ids) => { for (const box of d.querySelectorAll('#strands input[type="checkbox"]')) tick(box.value, ids.includes(box.value)); };
    // Standard practice teaches nothing on a miss: no line.
    choose('help-mode', 'standard');
    only(['counting', 'rhyming']);
    expect(line()).toBe('');
    choose('help-mode', 'dynamic');
    expect(line()).toBe('None of your activities use teaching on a miss. It works with Find Sounds, Blend Sounds and Break it Down.');
    only(['counting', 'rhyming', 'isolation']);
    expect(line()).toBe('Teaching on a miss applies to 1 of your 3 activities: Find Sounds.');
    only(['counting', 'isolation', 'blending']);
    expect(line()).toBe('Teaching on a miss applies to 2 of your 3 activities: Find Sounds and Blend Sounds.');
    only(['segmentation']);
    expect(line()).toBe('Teaching on a miss applies to your activity: Break it Down.');
    // Guided practice and Choose myself (with help after a miss) teach too; Check does not.
    only(['counting']);
    choose('help-mode', 'practice');
    expect(line()).toContain('None of your activities use teaching on a miss.');
    choose('help-mode', 'custom');
    expect(line()).toContain('None of your activities use teaching on a miss.');
    const afterMiss = $('f-help-after-miss');
    afterMiss.checked = false;
    afterMiss.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(line()).toBe('');
    choose('help-mode', 'check');
    expect(line()).toBe('');
    // In Check mode the Teacher script button and its explanation are both hidden.
    expect($('print-di-script').hidden).toBe(true);
    expect($('di-script-hint').hidden).toBe(true);
    choose('help-mode', 'dynamic');
    expect($('print-di-script').hidden).toBe(false);
    expect($('di-script-hint').hidden).toBe(false);
  });
});

describe('maker page: a link from Results', { timeout: 90000 }, () => {
  it('reads sound, help, format, confused and activity, checks each one, and says what it set', async () => {
    const page = mountMaker({ hash: '#sound=sh&help=dynamic&format=sandwich&confused=ch&activity=blending,isolation,bogus,%3Cimg%3E&nonsense=%3Cscript%3E' });
    await page.ready();
    const { $, d } = page;
    expect(page.radio('help-mode')).toBe('dynamic');
    expect(page.radio('dynamic-format')).toBe('sandwich');
    expect($('f-sound').value).toBe('sh');
    // The link's activities replace what was ticked, in the page's own order; ids the page does not know are dropped.
    expect(page.ticked().sort()).toEqual(['blending', 'isolation']);
    expect($('reopen-line').textContent).toBe('Pre-selected from Results: target sound /sh/ (picked /ch/ instead) with Dynamic check (Try, teach, try again).'); // 2026-12-09: Dynamic check name (owner)
    expect(squash($('reopen-list').textContent)).toContain('2 activities:');
    // A first visit starts at Kindergarten, first part, which has no word with /sh/. The link must not land on
    // "No words fit": the grade level is set to any, the note says so, and step 2 has words.
    expect(squash($('reopen-list').textContent)).toContain('Grade level set to any, because the choices from last time had no words with /sh/. Change this in step 2.');
    expect($('step-2').hidden).toBe(false);
    expect($('pick-line').textContent).toMatch(/^\d+ words fit\.$/);
    expect(d.querySelectorAll('#pick-chips li').length).toBeGreaterThan(3);
    expect(d.querySelector('#reopen-note img, #reopen-note script')).toBeNull();
    expect(d.location.hash).toBe('');
    expect(RETIRED_NAMES.exec($('reopen-line').textContent)).toBeNull();
  });

  it('leaves the grade level and pattern alone when they have words with the sound', async () => {
    const page = mountMaker({ hash: '#sound=sh&help=dynamic', before: (w) => { w.localStorage.setItem('alloflow-packets-maker/1', JSON.stringify({ v: 1, mode: 'pick', shape: 'CVC', stage: '' })); } });
    await page.ready();
    expect(squash(page.$('reopen-list').textContent)).not.toMatch(/set to any/);
    expect(page.$('pick-line').textContent).toMatch(/^\d+ words fit\.$/);
    expect([...page.d.querySelectorAll('#f-shapes input[data-shape]:checked')].map((box) => box.value)).toEqual(['CVC']);
  });

  it('ignores a confused sound, an activity or a script flag it cannot check', async () => {
    const page = mountMaker({ hash: '#sound=sh&help=dynamic&confused=%3Cimg%20src%3Dx%3E&activity=bogus&script=yes' });
    await page.ready();
    expect(page.$('reopen-line').textContent).toBe('Pre-selected from Results: target sound /sh/ with Dynamic check.'); // 2026-12-09: Dynamic check name (owner)
    // No known activity in the link: what was ticked before (nothing, on a first visit) is left as it was.
    expect(page.ticked()).toEqual([]);
    expect(squash(page.$('reopen-list').textContent)).not.toMatch(/Teacher script/);
    // A confused sound that is the target sound itself is not a mix-up.
    const same = mountMaker({ hash: '#sound=sh&help=dynamic&confused=sh' });
    await same.ready();
    expect(same.$('reopen-line').textContent).toBe('Pre-selected from Results: target sound /sh/ with Dynamic check.'); // 2026-12-09: Dynamic check name (owner)
  });

  it('names Results only when the link carries a target sound or the script (the hub and About links carry the help alone)', async () => {
    const hub = mountMaker({ hash: '#help=dynamic' });
    await hub.ready();
    expect(hub.$('reopen-line').textContent).toBe('Pre-selected: Dynamic check.'); // 2026-12-09: Dynamic check name (owner)
    expect(hub.$('step-1').hidden).toBe(false);
    const format = mountMaker({ hash: '#help=dynamic&format=sandwich' });
    await format.ready();
    expect(format.$('reopen-line').textContent).toBe('Pre-selected: Dynamic check (Try, teach, try again).'); // 2026-12-09: Dynamic check name (owner)
    const script = mountMaker({ hash: '#help=dynamic&script=1' });
    await script.ready();
    expect(script.$('reopen-line').textContent).toBe('Pre-selected from Results: Dynamic check.'); // 2026-12-09: Dynamic check name (owner)
  });

  it('with script=1 makes the file and then opens the Teacher script for that sound, once', async () => {
    const page = mountMaker({ hash: '#sound=sh&help=dynamic&confused=ch&activity=isolation,blending&script=1' });
    await page.ready();
    const { $, d } = page;
    expect(squash($('reopen-list').textContent)).toContain('The Teacher script opens when the file is made (step 3).');
    await until(() => { const view = d.getElementById('print-di-script-view'); return !!view && !view.hidden; }, 30000, 'the Teacher script to open');
    const said = squash(d.getElementById('print-di-script-view').textContent);
    expect(said).toContain('Teacher script');
    expect(said).toMatch(/The student can hear and say \/sh\/ in these \d+ words\. Activities: Find Sounds, Blend Sounds\./);
    // The sound picked instead reaches the correction lines.
    expect(said).toContain('Listen to both: /sh/ ... /ch/. This one is /sh/.');
    expect(said).toContain('The student picked /ch/ last time.');
    // The built lesson reaches the script: it lists what the file has, and the file's follow-up words.
    expect(said).toMatch(/The file has \d+ words? for this activity\./);
    expect(said).toContain('Follow-up words. Do not pre-teach these: the file uses them to check.');
    expect(said).not.toContain('The file was not made when this script was written');
    expect(said).toContain('What the file does (Dynamic check: Help as they go)'); // 2026-12-09: Dynamic check name (owner)
    // The summary names the mode the same way.
    expect($('sum-help-mode').textContent).toBe('Help: Dynamic check (Help as they go).'); // 2026-12-09: Dynamic check name (owner)
    // Closing it and making the file again does not open it a second time.
    d.dispatchEvent(new page.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(d.getElementById('print-di-script-view').hidden).toBe(true);
    $('retry').click();
    await until(() => !$('summary-more').hidden && /The file is ready/.test($('making-said').textContent), 30000, 'the file to be made again');
    expect(d.getElementById('print-di-script-view').hidden).toBe(true);
  });

  it('does not open a Teacher script in Check mode, and says so', async () => {
    const page = mountMaker({ hash: '#sound=sh&help=check&script=1' });
    await page.ready();
    expect(squash(page.$('reopen-list').textContent)).toContain('There is no Teacher script with Check.');
    expect(page.$('step-2').hidden).toBe(false);
    expect(page.d.getElementById('print-di-script-view')).toBeNull();
  });
});

describe('maker page: a hand-off keeps its help mode', { timeout: 90000 }, () => {
  const draftPage = async (draft) => {
    const page = mountMaker({ hash: handoff.DRAFT_HASH, before: (w) => { w.AlloPacketHandoff.takeDraft = () => Promise.resolve(draft); } });
    await page.ready();
    await until(() => !page.$('reopen-note').hidden, 10000, 'the hand-off note');
    return page;
  };

  it('the draft sanitizer keeps the format, the target sound and the sound picked instead, when they are plain', () => {
    const clean = handoff.sanitizeDraft({ kind: 'word_sounds', words: ['ship', 'shop'], activities: ['isolation'], helpMode: 'dynamic', dynamicFormat: 'sandwich', sound: 'sh', confused: 'ch' });
    expect(clean).toMatchObject({ helpMode: 'dynamic', dynamicFormat: 'sandwich', sound: 'sh', confused: 'ch' });
    const dirty = handoff.sanitizeDraft({ kind: 'word_sounds', words: ['ship'], helpMode: 'dynamic', dynamicFormat: 'other', sound: '<img src=x>', confused: 'c h' });
    expect(dirty.helpMode).toBe('dynamic');
    expect('dynamicFormat' in dirty).toBe(false);
    expect('sound' in dirty).toBe(false);
    expect('confused' in dirty).toBe(false);
  });

  it('a Word Sounds draft sets the help mode, the format and the target sound, and the Teacher script uses them', async () => {
    const draft = handoff.sanitizeDraft({ kind: 'word_sounds', title: 'After the check', words: ['ship', 'shop', 'fish', 'dish', 'shed', 'wish'], activities: ['isolation', 'blending'],
      helpMode: 'dynamic', dynamicFormat: 'sandwich', sound: 'sh', confused: 'ch' });
    const page = await draftPage(draft);
    const { $, d } = page;
    expect(page.radio('help-mode')).toBe('dynamic');
    expect(page.radio('dynamic-format')).toBe('sandwich');
    expect(page.ticked().sort()).toEqual(['blending', 'isolation']);
    const items = [...$('reopen-list').querySelectorAll('li')].map((li) => li.textContent);
    expect(items).toContain('Help: Dynamic check (Try, teach, try again).'); // 2026-12-09: Dynamic check name (owner)
    expect(items).toContain('Target sound: /sh/ (picked /ch/ instead).');
    await until(() => !$('summary-more').hidden && /The file is ready/.test($('making-said').textContent), 30000, 'the file to be made');
    expect($('sum-help-mode').textContent).toBe('Help: Dynamic check (Try, teach, try again).'); // 2026-12-09: Dynamic check name (owner)
    // A hand-off does not open the script by itself; the button does.
    expect(d.getElementById('print-di-script-view')).toBeNull();
    $('print-di-script').click();
    const said = squash(d.getElementById('print-di-script-view').textContent);
    expect(said).toMatch(/The student can hear and say \/sh\/ in these \d+ words\./);
    expect(said).toContain('The student picked /ch/ last time.');
    expect(said).toContain('What the file does (Dynamic check: Try, teach, try again)'); // 2026-12-09: Dynamic check name (owner)
  });

  it('a draft with no help mode leaves Standard practice, and an unknown sound is dropped', async () => {
    const page = await draftPage(handoff.sanitizeDraft({ kind: 'word_sounds', words: ['ship', 'shop', 'fish'], activities: ['isolation'], sound: 'qq' }));
    expect(page.radio('help-mode')).toBe('standard');
    expect(squash(page.$('reopen-list').textContent)).not.toMatch(/Help:|Target sound/);
  });

  it('the nonsense-word follow-up draft keeps a help mode too', async () => {
    const page = await draftPage({ kind: 'cbm_nwf', words: ['map', 'sit', 'hop'], helpMode: 'practice' });
    expect(page.radio('help-mode')).toBe('practice');
    expect([...page.$('reopen-list').querySelectorAll('li')].map((li) => li.textContent)).toContain('Help: Guided practice.');
  });
});

describe('classroom bundle: the README gives the lesson order', () => {
  const files = [
    { name: '01-Interactive-Packet.html', role: 'Student digital', note: 'x' },
    { name: '09-Teacher-Script.html', role: 'Teacher script', note: 'y' },
  ];
  it('says teach, then the file, then a Check, when the bundle has a Teacher script', () => {
    const text = handoff.buildBundleReadme({ title: 'sh words', maker: 'Word Sounds Maker', mode: 'practice', files });
    const lines = text.split('\r\n');
    const at = lines.indexOf('LESSON ORDER'); // allow-raw-slice: array index lookup
    expect(at).toBeGreaterThan(lines.indexOf('FILES IN THIS BUNDLE'));
    expect(at).toBeLessThan(lines.indexOf('DISTRIBUTION TIPS'));
    expect(lines.slice(at + 2, at + 5)).toEqual([
      '1. Teach with the Teacher script (09-Teacher-Script.html).',
      '2. Students do the file (01-Interactive-Packet.html).',
      '3. Re-check with a Check form. Make one in the maker: choose Check in step 1.',
    ]);
  });
  it('leaves the order out when there is no Teacher script, and in Check mode', () => {
    expect(handoff.buildBundleReadme({ title: 't', mode: 'practice', files: files.slice(0, 1) })).not.toContain('LESSON ORDER');
    expect(handoff.buildBundleReadme({ title: 't', mode: 'probe', files })).not.toContain('LESSON ORDER');
  });
  it('the maker puts the script in the bundle under its one name', () => {
    const maker = read('packets-make.js');
    expect(maker).toContain("zip.add('09-Teacher-Script' + ext, diHtml);");
    expect(maker).toContain("role: 'Teacher script'");
    expect(maker).not.toContain('09-Direct-Instruction-Script');
  });
});

describe('Sound Skills Check: the Sound swaps level points to sound activities', () => {
  it('recommends activities the teaching on a miss works with, not three spelling activities', () => {
    const level7 = soundCheck.LEVELS.find((l) => l.level === 7);
    expect(level7.shortName).toBe('Sound swaps');
    expect(level7.activities).toEqual(['isolation', 'segmentation', 'blending']);
    expect(level7.activityNames).toEqual(['Find Sounds', 'Break it Down', 'Blend Sounds']);
    expect(level7.helpMode).toBe('dynamic');
    // Only this level asks for Dynamic practice: it is the one whose activities all get the teaching.
    expect(soundCheck.LEVELS.filter((l) => l.helpMode).map((l) => l.level)).toEqual([7]);
    // The names are the ones the other levels already use for the same activities.
    const names = {};
    for (const l of soundCheck.LEVELS) l.activities.forEach((id, i) => { (names[id] = names[id] || new Set()).add(l.activityNames[i]); });
    for (const id of Object.keys(names)) expect([...names[id]], id).toHaveLength(1);
  });
});

// 2026-12-07 round 3: a Results link can name the student's home language (l1=<code>).
describe('maker page: a link with a home language', { timeout: 60000 }, () => {
  it('chooses a home language this page offers, turns the sound bridge on, and says so', async () => {
    const page = mountMaker({ hash: '#sound=sh&help=dynamic&l1=es' });
    await page.ready();
    const { $ } = page;
    expect($('f-l1-lang').value).toBe('es');
    expect($('f-l1-bridge').checked).toBe(true);
    expect($('f-l1-bridge').disabled).toBe(false);
    const chosen = $('f-l1-lang').options[$('f-l1-lang').selectedIndex].textContent;
    expect(chosen).toMatch(/^Spanish/);
    expect($('reopen-line').textContent).toBe('Pre-selected from Results: target sound /sh/ with Dynamic check.'); // 2026-12-09: Dynamic check name (owner)
    expect(squash($('reopen-list').textContent)).toContain('Home language: ' + chosen + '. The home-language sound bridge is on for teaching moments. Change this in step 1.');
    // The link is used once: the address no longer carries it.
    expect(page.w.location.hash).toBe('');
  });

  it('ignores a code the page does not offer, and anything that is not a code', async () => {
    for (const hash of ['#sound=sh&help=dynamic&l1=xx', '#sound=sh&help=dynamic&l1=%3Cimg%20src%3Dx%3E', '#sound=sh&help=dynamic&l1=', '#sound=sh&help=dynamic&l1=es%22%3E']) {
      const page = mountMaker({ hash });
      await page.ready();
      expect(page.$('f-l1-lang').value, hash).toBe('');
      expect(page.$('f-l1-bridge').checked, hash).toBe(false);
      expect(squash(page.$('reopen-list').textContent), hash).not.toContain('Home language');
      expect(page.d.querySelector('#reopen-note img'), hash).toBeNull();
    }
  });

  it('with Check, sets the language but says the bridge needs a mode that teaches', async () => {
    const page = mountMaker({ hash: '#sound=sh&help=check&l1=es' });
    await page.ready();
    expect(page.$('f-l1-lang').value).toBe('es');
    expect(page.$('f-l1-bridge').disabled).toBe(true);
    expect(squash(page.$('reopen-list').textContent)).toContain('The home-language sound bridge works with Guided practice and Dynamic check.'); // 2026-12-09: Dynamic check name (owner)
  });

  it('a link with the home language alone still says where it came from', async () => {
    const page = mountMaker({ hash: '#l1=es' });
    await page.ready();
    expect(page.$('f-l1-lang').value).toBe('es');
    expect(page.$('reopen-line').textContent).toBe('Pre-selected from Results.');
    expect(squash(page.$('reopen-list').textContent)).toContain('Home language: Spanish');
  });
});
