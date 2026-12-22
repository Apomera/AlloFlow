// 2026-12-09 (owner): "Fewer words on screen" in the student files of the Word Sounds maker, and seven wording fixes
// that are in every file. Real files are built with the repo's builder and player and opened headless. What a student
// SEES is read through the file's own style sheet (seen(), seenText()): with Fewer words, the words and the icon of a
// choice are both on the page, and the style sheet shows one of them.
import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const read = (file) => readFileSync(file, 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Stand-in sounds: every key has a clip.
const clip = (tag) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(String(tag))]).toString('base64');
const bank = (name) => new Proxy({}, {
  get: (_, key) => (typeof key === 'string' ? clip(name + '/' + key) : undefined),
  getOwnPropertyDescriptor: (_, key) => (typeof key === 'string' ? { value: clip(name + '/' + key), enumerable: true, configurable: true, writable: false } : undefined),
});
const BANKS = { words: bank('words'), phonemes: bank('phonemes'), isolation: bank('isolation'), instructions: bank('instructions') };
const KNOWN = ['cat', 'dog', 'sun', 'pig', 'bed', 'hat', 'map', 'cup', 'pen', 'top', 'sit', 'fan', 'hop', 'red', 'run', 'mug', 'bat', 'rat', 'man', 'log', 'hen', 'net', 'lip', 'bug', 'rug'];
const WORDS = ['cat', 'dog', 'sun', 'pig', 'bed'];
const lessonOf = (html) => JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
async function build(activities, over = {}) {
  const made = await builder.buildPacket({ words: WORDS, activities, title: 'Five words', seed: 7, core, dictionary, banks: BANKS, loader, wordlist, knownWords: KNOWN,
    createdAt: '2026-12-09T00:00:00.000Z', fewerWords: true, showLetters: false, ...over });
  return made.html;
}
// A file of one activity the maker does not offer (the app makes those), with an item of our own.
async function appFile(activity, item, over = {}) {
  const lesson = lessonOf(await build(['counting'], over));
  const id = Object.keys(lesson.audio)[0];
  const withClip = JSON.parse(JSON.stringify(item).split('"CLIP"').join(JSON.stringify(id)));
  lesson.blocks = [{ activity, items: [Object.assign({ id: 'q1', word: 'cat' }, withClip)] }];
  delete lesson.sequence;
  return loader.buildHtml(lesson, { core });
}

const opened = [];
afterEach(() => { while (opened.length) { try { opened.pop().close(); } catch (_) { /* closed */ } } });
function open(html, before) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.test/file.html', beforeParse(w) {
    w.Audio = class { constructor(src) { this.src = src || ''; } play() { setTimeout(() => this.onended && this.onended(), 0); return Promise.resolve(); } pause() {} };
    if (before) Object.keys(before).forEach((k) => w.localStorage.setItem(k, before[k]));
  } });
  opened.push(dom.window);
  return { w: dom.window, d: dom.window.document };
}
function begin(run) {
  const name = run.d.getElementById('learner-name');
  if (name) name.value = 'Ana';
  run.d.querySelector('#app button.primary').click();
  const skip = run.d.querySelector('[data-name-prompt-skip]');
  if (skip && !skip.closest('[hidden]')) skip.click();
  return run;
}
const placeKey = (w) => Object.keys({ ...w.localStorage }).find((k) => /^alloflow-take-home:/.test(k));
// A file opened again: the same name, and on from where it was. The kept place, as another visit has it.
const keptOf = (run) => { const kept = JSON.parse(run.w.localStorage.getItem(placeKey(run.w))); delete kept.tab; return kept; };
async function resume(html, key, kept) {
  const run = open(html, { [key]: JSON.stringify(kept) });
  await sleep(30);
  run.d.querySelector('[data-continue]').click();
  await sleep(30);
  return run;
}
// The file open at the question with this place (0 is the first).
async function at(html, index) {
  const first = begin(open(html));
  await sleep(30);
  if (!index) return first;
  return resume(html, placeKey(first.w), { ...keptOf(first), index });
}
// Where an activity's questions start in a file of blocks.
const startOf = (html, activity) => { let n = 0; for (const b of lessonOf(html).blocks) { if (b.activity === activity) return n; n += b.items.length; } return -1; };

// Seen on screen: no display:none on the way up, and not a one-pixel line for screen readers.
const seen = (w, node) => {
  for (let n = node; n && n.nodeType === 1; n = n.parentElement) {
    const c = w.getComputedStyle(n);
    if (n.hidden || c.display === 'none' || (c.position === 'absolute' && c.width === '1px')) return false;
  }
  return !!node;
};
const seenText = (w, root) => {
  const out = [], walk = w.document.createTreeWalker(root, 4);
  let n;
  while ((n = walk.nextNode())) if (n.nodeValue.trim() && seen(w, n.parentElement)) out.push(n.nodeValue);
  return out.join(' ').replace(/\s+/g, ' ').trim();
};
const card = (run) => run.d.querySelector('[data-question-card]');
const press = (run, toolId) => run.d.querySelector('[data-tool="' + toolId + '"]').click();
const OLD_HOW = { segmentation: 'Tap a sound to pick it up', mapping: 'Tap a spelling to pick it up', word_scramble: 'Tap a letter to pick it up' };

describe('Fewer words: how to play shows on an activity\'s first question, then folds behind a ?', () => {
  it.each(Object.keys(OLD_HOW))('%s', async (activity) => {
    const html = await build(['counting', activity]);
    const first = startOf(html, activity);
    // The first question of the activity (not of the file): all the words, no button.
    const one = await at(html, first);
    expect(seenText(one.w, card(one))).toContain(OLD_HOW[activity]);
    expect(one.d.querySelector('.fw-q')).toBeNull();
    // The second: the button alone, and the direction that is always there.
    const two = await at(html, first + 1);
    const direction = card(two).querySelector('p.letters');
    expect(seen(two.w, direction) && direction.textContent.length).toBeGreaterThan(5);
    expect(seenText(two.w, card(two))).not.toContain(OLD_HOW[activity]);
    const ask = two.d.querySelector('.fw-q');
    expect([ask.textContent, ask.getAttribute('aria-label'), ask.getAttribute('aria-expanded'), seen(two.w, ask)]).toEqual(['?', 'How to play', 'false', true]);
    ask.click();
    expect(ask.getAttribute('aria-expanded')).toBe('true');
    expect(seenText(two.w, card(two))).toContain(OLD_HOW[activity]);
    ask.click();
    expect(seenText(two.w, card(two))).not.toContain(OLD_HOW[activity]);
    // All the words again, at once, with the reading tool off: as before 2026-12-09.
    press(two, 'fewer-0');
    expect(seenText(two.w, card(two))).toContain(OLD_HOW[activity]);
    expect(seen(two.w, two.d.querySelector('.fw-q'))).toBe(false);
  });

  it('Break it Down keeps its line under the boxes, and an empty box pressed with nothing held still says how', async () => {
    const html = await build(['segmentation']);
    const run = await at(html, 1);
    const say = run.d.querySelector('[data-seg-say]');
    run.d.querySelector('[data-seg-tile]').click();
    expect(seen(run.w, say)).toBe(true);
    expect(say.textContent).toMatch(/picked up\. Now choose a box/);
    run.d.querySelector('[data-seg-tile]').click();
    run.d.querySelector('[data-seg-box]').click();
    expect(say.textContent).toContain(OLD_HOW.segmentation);
  });

  it('nothing folds in a check (help mode Check)', async () => {
    const html = await build(['segmentation'], { helpPlan: { mode: 'check', before: false, afterMiss: false, afterItem: false, ladder: 'none' } });
    const run = await at(html, 1);
    expect(run.d.querySelector('.fw-q')).toBeNull();
    expect(seenText(run.w, card(run))).toContain(OLD_HOW.segmentation);
  });
});

describe('Fewer words: a speaker and a big number on choices with no letters', () => {
  const LISTEN = ['blending', 'rhyming', 'word_families', 'sound_sort'];
  it.each(LISTEN)('%s: the picture is seen and the names for screen readers stay', async (activity) => {
    const run = await at(await build([activity]), 0);
    const choices = [...run.d.querySelectorAll('li.choice')];
    expect(choices.length).toBeGreaterThan(1);
    choices.forEach((li, i) => {
      const [listen, choose] = li.querySelectorAll('button');
      expect([listen.getAttribute('aria-label'), choose.getAttribute('aria-label')]).toEqual(['Listen to option ' + (i + 1), 'Choose option ' + (i + 1)]);
      expect([seenText(run.w, listen), seenText(run.w, choose)]).toEqual(['', '']);
      expect([seen(run.w, listen.querySelector('.fw-spk')), seen(run.w, choose.querySelector('.fw-num')), choose.querySelector('.fw-num').getAttribute('data-n')]).toEqual([true, true, String(i + 1)]);
      // They look different: only the one that answers is a filled button.
      expect([listen.classList.contains('primary'), choose.classList.contains('primary')]).toEqual([false, true]);
    });
    press(run, 'fewer-0');
    const [listen, choose] = choices[0].querySelectorAll('button');
    expect([seenText(run.w, listen), seenText(run.w, choose)]).toEqual(['▶ Listen', 'Option 1']);
    expect([...run.d.querySelectorAll('.fw-ic')].some((n) => seen(run.w, n))).toBe(false);
  });

  it('Syllable Blend and Sound Swap too', async () => {
    const syl = await at(await build(['syllable_blending'], { words: ['rabbit', 'napkin', 'sunset', 'picnic'] }), 0);
    const swap = await at(await appFile('manipulation', MANIP), 0);
    for (const run of [syl, swap]) {
      const [listen, choose] = run.d.querySelectorAll('li.choice button');
      expect([listen.getAttribute('aria-label'), choose.getAttribute('aria-label'), seenText(run.w, listen), seenText(run.w, choose)]).toEqual(['Listen to option 1', 'Choose option 1', '', '']);
      expect(seen(run.w, choose.querySelector('.fw-num'))).toBe(true);
    }
  });

  it('Find Sounds too, and its words come back with the tool off', async () => {
    // 2026-12-11 (owner: numbers "could be confusing ... maybe different colors"): Find Sounds marks each sound with a
    // colored shape, with the tool on or off; the shape's name is for screen readers.
    const run = await at(await build(['isolation']), 0);
    const [listen, choose] = run.d.querySelectorAll('li.choice button');
    expect([listen.getAttribute('aria-label'), choose.getAttribute('aria-label'), seenText(run.w, listen), seenText(run.w, choose)]).toEqual(['Listen to the circle', 'Choose the circle', '', '']);
    expect([seen(run.w, listen.querySelector('.fw-spk')), seen(run.w, choose.querySelector('.snd-mk-big'))]).toEqual([true, true]);
    expect(choose.querySelector('.fw-num')).toBeNull();
    press(run, 'fewer-0');
    expect(seenText(run.w, listen)).toBe('▶ Listen');
    expect(seenText(run.w, choose)).toBe('');
    expect(choose.querySelector('.snd-mk-big').getAttribute('data-shape')).toBe('0');
    const lettersOn = await at(await build(['isolation'], { showLetters: true }), 0);
    expect(lettersOn.d.querySelector('li.choice .fw-ic')).toBeNull();
  });

  it('with letters on, the choices show their words as before', async () => {
    const run = await at(await build(['blending'], { showLetters: true }), 0);
    expect(run.d.querySelector('li.choice .fw-ic')).toBeNull();
    const [listen, choose] = run.d.querySelectorAll('li.choice button');
    expect(seenText(run.w, listen)).toBe('▶ Listen');
    expect(seenText(run.w, choose)).toMatch(/^[a-z]+$/);
  });
});

describe('Fewer words: the top of a question, and Syllable Claps', () => {
  it('the title of the file is for screen readers on a question, and seen on the start and end screens', async () => {
    const html = await build(['counting', 'blending']);
    const start = open(html);
    expect(seen(start.w, start.d.querySelector('h1'))).toBe(true);
    const run = await at(html, 0);
    expect([run.d.querySelector('h1').textContent, seen(run.w, run.d.querySelector('h1'))]).toEqual(['Five words', false]);
    // One count: the heading's. The other stays for screen readers.
    const count = run.d.querySelector('[data-progress]');
    expect(count.textContent).toBe('Question 1 of 10 in all');
    expect(seen(run.w, count)).toBe(false);
    expect(seenText(run.w, run.d.querySelector('#app h2'))).toBe('Sound Counting: 1 of 5');
    press(run, 'fewer-0');
    expect([seen(run.w, run.d.querySelector('h1')), seen(run.w, count)]).toEqual([true, true]);
    // The end screen.
    const kept = keptOf(run);
    delete kept.tools;
    kept.index = 9;
    kept.items.slice(0, 9).forEach((r) => { r.done = true; r.attempts = 1; });
    const last = await resume(html, placeKey(run.w), kept);
    last.d.querySelectorAll('li.choice button.primary')[0].click();
    if (last.d.querySelector('[data-next]').hidden) [...last.d.querySelectorAll('li.choice button.primary:not([aria-disabled="true"])')][0].click();
    last.d.querySelector('[data-next]').click();
    await sleep(30);
    expect(last.d.querySelector('#app h2').textContent).toBe('You finished!');
    expect(last.d.documentElement.getAttribute('data-lt-fewer')).toBe('1');
    expect(seen(last.w, last.d.querySelector('h1'))).toBe(true);
  });

  it('a mixed file: the line with the activity\'s name again is not seen', async () => {
    const run = await at(await build(['counting', 'blending'], { order: 'mixed' }), 0);
    expect(run.d.querySelector('[data-progress]').textContent).toMatch(/^Question 1 of 10 \(/);
    expect(seen(run.w, run.d.querySelector('[data-progress]'))).toBe(false);
  });

  it('Syllable Claps: the number and the dots; the line that says it again is for screen readers', async () => {
    const run = await at(await build(['syllable_counting']), 0);
    await sleep(60);
    const line = card(run).querySelector('p[role="status"].muted');
    [...card(run).querySelectorAll('button')].find((b) => /👏/.test(b.textContent)).click();
    expect(line.textContent).toMatch(/You tapped 1 time/);
    expect(line.getAttribute('aria-live')).toBe('polite');
    expect(seen(run.w, line)).toBe(false);
    expect(run.d.querySelectorAll('[data-clap-pips] span').length).toBe(1);
    press(run, 'fewer-0');
    expect(seen(run.w, line)).toBe(true);
  });
});

describe('Fewer words: the reading tool', () => {
  it('starts as the teacher set it, changes the screen at once and is kept like the other tools', async () => {
    const html = await build(['segmentation']);
    const run = await at(html, 1);
    const group = run.d.querySelector('[data-tool-group="fewer"]');
    expect([group.hidden, group.querySelector('.lt-l').textContent, [...group.querySelectorAll('button')].map((b) => b.textContent + ' ' + b.getAttribute('aria-pressed'))])
      .toEqual([false, 'Fewer words', ['Off false', 'On true']]);
    // The answer in progress stays.
    run.d.querySelector('[data-seg-tile]').click();
    run.d.querySelector('[data-seg-box]').click();
    const placed = run.d.querySelector('[data-seg-box]').getAttribute('aria-label');
    press(run, 'fewer-0');
    expect(run.d.querySelector('[data-seg-box]').getAttribute('aria-label')).toBe(placed);
    expect(JSON.parse(run.w.localStorage.getItem(placeKey(run.w))).tools).toEqual({ fewer: 0 });
    press(run, 'fewer-1');
    expect(JSON.parse(run.w.localStorage.getItem(placeKey(run.w))).tools).toBeUndefined();
  });

  it('a file made with it off, or by a page that does not say, starts with all its words; the tool turns it on', async () => {
    for (const fewerWords of [false, undefined]) {
      const html = await build(['blending', 'segmentation'], { fewerWords });
      expect(lessonOf(html).fewerWords).toBe(fewerWords);
      const run = await at(html, 0);
      expect(run.d.documentElement.hasAttribute('data-lt-fewer')).toBe(false);
      expect(seen(run.w, run.d.querySelector('h1'))).toBe(true);
      expect(seen(run.w, run.d.querySelector('[data-progress]'))).toBe(true);
      const [listen, choose] = run.d.querySelectorAll('li.choice button');
      expect([seenText(run.w, listen), seenText(run.w, choose)]).toEqual(['▶ Listen', 'Option 1']);
      press(run, 'fewer-1');
      expect(seen(run.w, run.d.querySelector('h1'))).toBe(false);
    }
  });

  it('the first direction of every activity is seen, on the second question too', async () => {
    const acts = ['isolation', 'segmentation', 'counting', 'mapping', 'missing_letter', 'orthography', 'word_scramble', 'spelling_bee', 'blending', 'rhyming', 'word_families', 'sound_sort', 'syllable_counting'];
    const html = await build(acts);
    for (const activity of acts) {
      const run = await at(html, startOf(html, activity) + 1);
      const first = [...card(run).querySelectorAll('p')].find((p) => p.textContent.trim().length > 8);
      expect([activity, first && seen(run.w, first)]).toEqual([activity, true]);
    }
  }, 60000);

  it('not offered in a file with no phonics activity', async () => {
    const run = open(loader.buildHtml({ ...lessonOf(await build(['counting'])), blocks: [{ activity: 'vocab_word', items: [{ id: 'v', word: 'cat', ask: 'cat', choices: [{ text: 'a pet' }, { text: 'a hat' }], answer: 'a pet', read: false, lang: 'en' }] }] },
      { core, adapters: loader.CHECK_ADAPTERS }));
    expect(run.d.querySelector('[data-tool-group="fewer"]').hidden).toBe(true);
  });
});

const MANIP = { type: 'substitution', target: 'hat', instructionText: 'Change /k/ to /h/.', instruction: ['CLIP'], wordAudio: 'CLIP', answerAudio: [], choices: [{ text: 'hat', audio: 'CLIP' }, { text: 'cap', audio: 'CLIP' }, { text: 'cot', audio: 'CLIP' }] };
const SENTENCE = { before: 'The ', answer: 'cat', after: ' sat.', target: 'cat', options: ['cat', 'dog', 'sun'], prompt: 'CLIP', introAudio: [], answerAudio: [] };
const PASSAGE = { lines: [{ text: 'We have a pet.' }, { before: 'The ', answer: 'cat', after: ' sat.' }], target: 'cat', options: ['cat', 'dog', 'sun'], prompt: 'CLIP', introAudio: [], answerAudio: [] };

describe('in every file: one direction, one answer, no adult words', () => {
  it('Sound Swap has one direction line', async () => {
    for (const [type, words] of [['substitution', 'Swap the sound to make a new word!'], ['deletion', 'Take away a sound']]) {
      const run = await at(await appFile('manipulation', { ...MANIP, type }, { fewerWords: false }), 0);
      const lines = [...card(run).querySelectorAll('p')].filter((p) => seen(run.w, p) && p.textContent && !p.hasAttribute('data-hear-now')).map((p) => p.textContent);
      expect(lines).toEqual([words]);
      expect(card(run).textContent).not.toContain('Listen to the instruction');
    }
  });

  it('Read the sentence and Read the story ask once', async () => {
    const run = await at(await appFile('read_sentence', SENTENCE, { fewerWords: false }), 0);
    expect(seenText(run.w, card(run))).toContain('Which word finishes');
    expect(seenText(run.w, card(run))).not.toContain('Choose the word that fits');
    expect(seenText(run.w, card(run))).toContain('The');
    const story = await at(await appFile('read_passage', PASSAGE, { fewerWords: false }), 0);
    expect(seenText(story.w, card(story))).toContain('Read the story. Which word finishes it?');
    expect(seenText(story.w, card(story))).not.toContain('Choose the word that fits');
    expect(seenText(story.w, card(story))).toContain('We have a pet.');
  });

  it('Sound Sort with letters on does not say its heading twice; without letters it keeps its direction', async () => {
    const on = await at(await build(['sound_sort'], { showLetters: true, fewerWords: false }), 0);
    expect(seenText(on.w, card(on)).match(/(?:Starts|Ends) with/g).length).toBe(1);
    expect(seenText(on.w, card(on))).not.toContain('Find all words that match');
    const off = await at(await build(['sound_sort']), 0);
    expect(seenText(off.w, card(off))).toContain('Press Listen to hear each word.');
  });

  it.each(['spelling_bee', 'orthography'])('%s shows the answer once after a miss, and still on a question opened again', async (activity) => {
    const html = await build([activity], { fewerWords: false });
    const run = await at(html, 1);
    const input = run.d.querySelector('#app input[type="text"]');
    const check = [...card(run).querySelectorAll('button.primary')].find((b) => /check/i.test(b.textContent));
    for (const guess of ['xyz', 'zyx']) {
      input.value = guess;
      input.dispatchEvent(new run.w.Event('input', { bubbles: true }));
      check.click();
    }
    const item = lessonOf(html).blocks[0].items[1], word = item.target || item.word;
    expect(run.d.querySelector('[data-feedback]').textContent).toBe('This is how to spell it: ' + word + '. Listen.');
    expect(seenText(run.w, card(run)).split(/[^a-z]+/).filter((w) => w === word).length).toBe(1);
    const again = await resume(html, placeKey(run.w), keptOf(run));
    expect(seenText(again.w, card(again))).toContain('The word is spelled: ' + word);
  });

  it('a right answer under the help ladder gets the activity\'s own praise; the results are the same', async () => {
    const html = await build(['blending'], { helpPlan: { mode: 'practice', before: false, afterMiss: true, afterItem: true, ladder: 'full' } });
    const run = await at(html, 0);
    const item = lessonOf(html).blocks[0].items[0];
    const n = item.choices.findIndex((c) => c.text.toLowerCase() === item.target.toLowerCase());
    run.d.querySelectorAll('li.choice')[n].querySelector('button.primary').click();
    const said = run.d.querySelector('[data-feedback]').textContent;
    expect(said).not.toMatch(/no help/i);
    expect(said).toBe(JSON.parse(/\nvar labels=(.*);\nvar matches=/.exec(html)[1]).blending_correct);
    expect(JSON.parse(run.w.localStorage.getItem(placeKey(run.w))).items[0].helpLevel).toBe(0);
  });

  it('teaching moments say nothing about scores', () => {
    const src = read('word_sounds_take_home_loader.js');
    expect(src).not.toContain('Nothing here is scored');
    expect(src).not.toContain('This is practice, not scored');
    expect(src).toContain("teach_say_note: 'Say the sound along with the voice.',");
  });

  it('no worked example in a file that hides letters; as before in one that shows them', async () => {
    const off = await build(['segmentation', 'blending'], { fewerWords: false });
    expect(off).not.toContain('kit.wsWorkedExamples={');
    expect((await at(off, 0)).d.querySelector('[data-ws-example-btn]')).toBeNull();
    const on = await at(await build(['segmentation', 'blending'], { showLetters: true }), 0);
    expect(on.d.querySelector('[data-ws-example-btn]').textContent).toBe('See worked example');
  });
});

describe('the maker: "Fewer words on screen"', () => {
  const MAKER = read('packets-make.js'), PAGE = read('packets-make.html');
  const fn = (name) => { const start = indexOfOrThrow(MAKER, '\n  function ' + name + '('); return MAKER.slice(start, indexOfOrThrow(MAKER, '\n  }\n', { from: start }) + 4); };

  it('a checkbox in step 3, on by default', () => {
    const doc = new JSDOM(PAGE).window.document, box = doc.getElementById('f-fewer-words');
    expect([box.checked, box.closest('#step-3') !== null, box.closest('label').textContent.trim()]).toEqual([true, true, 'Fewer words on screen']);
    expect(doc.getElementById(box.getAttribute('aria-describedby')).textContent)
      .toBe('Shorter directions and icon buttons. The first direction stays on screen and is read aloud. Students can turn more words back on in the file.');
    expect(fn('defaults')).toContain('fewerWords: true,');
  });

  it('goes to the builder, is kept between visits, is said when off, and a link can set it', () => {
    const run = (state, body) => new Function('state', 'segChipCount', 'cleanSkipWords', 'extraOptionsOffered', 'count', 'remember',
      ['addExtraOptions', 'keepExtraOptions', 'recallExtraOptions', 'extraOptionParts', 'optionLinkItems', 'parseHashSegments', 'applyOptionsHash'].map(fn).join('\n') + body)(
      state, () => 0, () => [], () => ({}), () => '', () => {});
    expect(run({ fewerWords: true }, 'return [addExtraOptions({}), keepExtraOptions({}), extraOptionParts()];')).toEqual([{ fewerWords: true }, {}, []]);
    expect(run({ fewerWords: false }, 'return [addExtraOptions({}), keepExtraOptions({}), extraOptionParts()];')).toEqual([{ fewerWords: false }, { fewerWords: false }, ['Fewer words on screen: off']]);
    // Kept choices, or a file opened again, that say nothing about it: on.
    expect(run({}, 'return [{}, { fewerWords: true }, { fewerWords: false }].map(function (s) { return recallExtraOptions({ fewerWords: true }, s).fewerWords; });')).toEqual([true, true, false]);
    const state = { fewerWords: true };
    expect(run(state, 'var r = applyOptionsHash("#fewer=0"); return [r.any, state.fewerWords, optionLinkItems(r)];')).toEqual([true, false, ['Fewer words on screen: off. Change this in step 3, More options.']]);
    expect(run(state, 'var r = applyOptionsHash("#fewer=maybe"); return [r.any, state.fewerWords];')).toEqual([false, false]);
  });

  it('the file carries it, and "Open a file I made" reads it back (an older file: on)', async () => {
    const reopen = require('../packets_reopen.js');
    const open2 = (html) => reopen.read(Buffer.from(html), { verify: require('../packets_verify_core.js'), creditLine: builder.creditLine, codeName: builder.codeName, activities: builder.SUPPORTED_ACTIVITIES, wordSounds: core.activityIds(), labels: dictionary.labels, seeds: { A: 1, B: 2, C: 3 } }).fewerWords;
    expect([open2(await build(['blending'])), open2(await build(['blending'], { fewerWords: false })), open2(await build(['blending'], { fewerWords: undefined }))]).toEqual([true, false, true]);
  });
});

describe('the words for it are in every language pack that has the other tool\'s words', () => {
  it('Fewer words and How to play sit with Read the choices', () => {
    const { readdirSync } = require('node:fs');
    const packs = readdirSync('lang').filter((f) => /\.js$/.test(f)).map((f) => 'lang/' + f).concat('ui_strings.js', 'ui_strings_core.js');
    let n = 0;
    for (const f of packs) {
      const s = read(f);
      if (!s.includes('"take_home_player_tools_choices_hint"')) continue;
      n++;
      expect([f, s.split('"take_home_player_tools_fewer": "').length, s.split('"take_home_player_how_to_play": "').length]).toEqual([f, 2, 2]);
    }
    expect(n).toBeGreaterThanOrEqual(61);
    expect(loader.DEFAULT_LABELS).toMatchObject({ tools_fewer: 'Fewer words', how_to_play: 'How to play' });
  }, 60000);
});
