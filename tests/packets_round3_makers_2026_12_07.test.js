// Packets round 3, makers track (2026-12-07).
//   1. Math Practice teaches a missed fact: a card after all 3 tries are missed ("Let's look at this one"),
//      a maker switch, and a one-page teacher routine.
//   2. Read Along names its help choices as the other makers do (saved values unchanged).
//   3. Read Along makes a Teacher script (read-aloud) from the teacher's own passage and questions.
import { afterAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

// PACKETS_ROUND3_ROOT: another copy of the files to run these tests against. It was used once to see every
// test here fail on the files as they were before this work. Unset, the tests read the repo.
const ROOT = process.env.PACKETS_ROUND3_ROOT || process.cwd();
const require = createRequire(resolve(ROOT, 'package.json'));
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

const g = { crypto: webcrypto };
g.window = g;
new Function('window', read('word_sounds_take_home_loader.js')).call(g, g);
const TH = g.AlloWordSoundsTakeHome;
const MP = require('./packet_math_practice_builder.js');
const RA = require('./packet_read_along_builder.js');
const PC = require('./packet_check_builder.js');
const reader = require('./packets_results_reader.js');

const X = String.fromCharCode(0xD7), MINUS = String.fromCharCode(0x2212), DIVIDE = String.fromCharCode(0xF7);
const squash = (text) => String(text).replace(/\s+/g, ' ').trim();
const sleep = (ms = 10) => new Promise((r) => setTimeout(r, ms));
const lessonOf = (html) => JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
const scriptOf = (html) => [...new JSDOM(html).window.document.querySelectorAll('script')].find((node) => !node.type).textContent;
const build = (input, extra = {}) => MP.buildMathPracticePacket({ lesson: MP.lessonFromMathPractice({ loader: TH, ...input }), loader: TH, ...extra });
const until = async (condition, what) => {
  for (let i = 0; i < 1500; i++) { if (condition()) return; await sleep(15); }
  throw new Error('Timed out waiting for ' + what);
};

const opened = [];
afterAll(() => { opened.forEach((w) => { try { w.close(); } catch (_) {} }); });

// ---------------------------------------------------------------------------
// A built Math Practice file, played in jsdom with the controls a learner taps.
// plan: { cardIndex: wrong answers from memory }. 3 is every try missed.
// ---------------------------------------------------------------------------
async function playMath(html, plan = {}) {
  const saved = [];
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/facts.html', beforeParse(w) {
    w.Audio = class { play() { return Promise.resolve(); } pause() {} };
    w.Blob = class { constructor(blobParts, opts) { this.body = blobParts.join(''); this.type = opts && opts.type; } };
    w.URL.createObjectURL = (blob) => { saved.push(blob); return 'blob:results'; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};
  } });
  const w = dom.window, d = w.document;
  opened.push(w);
  const q = (selector) => d.querySelector(selector);
  const seen = (node) => !!node && !node.hidden && !node.closest('[hidden]');
  const button = (text) => [...d.querySelectorAll('#app button')].filter(seen).find((b) => b.textContent === text);
  const press = (key) => q('[data-key="' + key + '"]').click();
  const type = (digits) => { String(digits).split('').forEach(press); press('next'); };
  const phase = () => (seen(q('[data-cover]')) ? 'look' : seen(q('[data-pad]')) ? 'pad' : 'done');
  d.getElementById('learner-name').value = 'BlueHeron7';
  button('Start').click();
  const items = lessonOf(html).blocks[0].items, cards = [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i], wrongs = plan[i] || 0;
    let early = false;
    if (phase() === 'look') q('[data-cover]').click();
    for (let m = 0; m < wrongs && phase() === 'pad'; m++) {
      type(Number(it.answer) + 1);
      if (m < 2 && q('[data-math-teach]')) early = true;
      if (m < 2 && phase() === 'pad') type(it.answer); // typed while looking, then it is covered again
    }
    if (phase() === 'pad') type(it.answer);
    const card = q('[data-math-teach]');
    const part = (name) => (card && card.querySelector('[' + name + ']') ? card.querySelector('[' + name + ']').textContent : '');
    cards.push({ id: it.id, word: it.word, answer: it.answer, wrongs, early, card: !!card,
      title: card ? card.querySelector('p').textContent : '', fact: part('data-math-teach-fact'), line: part('data-math-teach-line'), also: part('data-math-teach-also'),
      dots: card ? [...card.querySelectorAll('[data-dot]')].map((n) => n.getAttribute('data-dot')).join('') : '',
      rows: card ? card.querySelectorAll('[data-dot-row]').length : 0 });
    (button('Next') || button('See my results')).click();
    await sleep(2);
  }
  const finish = d.getElementById('app').textContent.replace(/Supports used:[^.]*\./, '').replace(/sha256-[A-Za-z0-9+/=]+/g, 'sha256-X');
  q('[data-save-json]').click();
  const jsonText = saved[saved.length - 1].body;
  q('[data-save-csv]').click();
  const csvText = saved[saved.length - 1].body;
  const fromJson = (await reader.read(jsonText, { name: 'facts.json', lastModified: Date.UTC(2026, 11, 7) })).sessions[0];
  const fromCsv = (await reader.read(csvText, { name: 'facts.csv', lastModified: Date.UTC(2026, 11, 7) })).sessions[0];
  return { cards, finish, json: JSON.parse(jsonText), fromJson, fromCsv };
}

// ---------------------------------------------------------------------------
// 1. Math Practice: teach a missed fact
// ---------------------------------------------------------------------------
describe('Math Practice: the teaching data beside the cards (2026-12-07)', () => {
  it('has one row for each fact, and leaves the cards, the file id and the revision as they were', () => {
    for (const mode of ['ccc', 'rehearsal']) {
      const on = build({ mode, factSet: 'mul-7' }), off = build({ mode, factSet: 'mul-7', teachMissed: false });
      const lOn = lessonOf(on.html), lOff = lessonOf(off.html);
      const cards = lOn.blocks[0].items;
      expect(lOn.teachFacts.rows).toHaveLength(new Set(cards.map((c) => c.word)).size);
      expect(Object.keys(lOn.teachFacts.by)).toEqual(cards.map((c) => c.id));
      // Every card points at the row of its own fact.
      cards.forEach((c) => {
        const row = lOn.teachFacts.rows[lOn.teachFacts.by[c.id]];
        expect(row.a + ' ' + X + ' ' + row.b).toBe(c.word);
      });
      expect(lOff.teachFacts).toBeUndefined();
      const without = { ...lOn }; delete without.teachFacts;
      expect(without).toEqual(lOff);
      expect([lOn.lessonId, lOn.revision]).toEqual([lOff.lessonId, lOff.revision]);
      // Off is the file with the teaching data left out and nothing else changed.
      const cut = (html) => scriptOf(html).replace(/var lesson=.*;\n/, '');
      expect(cut(on.html)).toBe(cut(off.html));
      // Off where the lesson is made and off where the file is built are the same file.
      expect(build({ mode, factSet: 'mul-7' }, { teachMissed: false }).html).toBe(off.html);
    }
  });

  it('the fact that goes with a missed fact is never a card of the same file', () => {
    const rowsOf = (input) => {
      const lesson = MP.lessonFromMathPractice({ loader: TH, ...input });
      return { lesson, by: (word) => lesson.teachFacts.rows[lesson.teachFacts.by[lesson.blocks[0].items.find((c) => c.word === word).id]] };
    };
    const seven = rowsOf({ mode: 'ccc', factSet: 'mul-7' });
    expect(seven.by('7 ' + X + ' 8').also).toEqual({ word: '8 ' + X + ' 7', answer: '56' });
    expect(seven.by('7 ' + X + ' 7').also).toBeUndefined(); // its own turnaround
    const pair = rowsOf({ mode: 'ccc', facts: '7 x 8, 8 x 7' });
    expect(pair.by('7 ' + X + ' 8').also).toBeUndefined();
    expect(pair.by('8 ' + X + ' 7').also).toBeUndefined();
    const mixed = rowsOf({ mode: 'ccc', facts: '9 - 4, 9 - 5, 4 + 5, 12 - 5, 24 / 4' });
    expect(mixed.by('9 ' + MINUS + ' 4').also).toBeUndefined(); // 4 + 5 and 9 - 5 are cards
    expect(mixed.by('9 ' + MINUS + ' 5').also).toBeUndefined();
    expect(mixed.by('4 + 5').also).toEqual({ word: '5 + 4', answer: '9' });
    expect(mixed.by('12 ' + MINUS + ' 5').also).toEqual({ word: '5 + 7', answer: '12' });
    expect(mixed.by('24 ' + DIVIDE + ' 4').also).toEqual({ word: '4 ' + X + ' 6', answer: '24' });
    for (const factSet of ['add-make-10', 'add-doubles', 'sub-from-10', 'mul-squares', 'div-7']) {
      for (const mode of ['ccc', 'rehearsal']) {
        let lesson;
        try { lesson = MP.lessonFromMathPractice({ loader: TH, mode, factSet }); } catch (_) { continue; } // a set with too few known facts
        const words = new Set(lesson.blocks[0].items.map((c) => c.word));
        lesson.teachFacts.rows.forEach((row) => { if (row.also) expect(words.has(row.also.word)).toBe(false); });
      }
    }
  });
});

describe('Math Practice: the card, in a played file (2026-12-07)', () => {
  const on = build({ mode: 'ccc', factSet: 'mul-7' }), off = build({ mode: 'ccc', factSet: 'mul-7', teachMissed: false });
  const plan = { 0: 3, 1: 1, 2: 2 };

  it('shows only when all 3 tries are missed: the fact, its answer, a counting line and a dot picture', async () => {
    const run = await playMath(on.html, plan);
    expect(run.cards.map((c) => c.card)).toEqual(run.cards.map((c) => c.wrongs === 3));
    expect(run.cards.some((c) => c.early)).toBe(false); // never while a try is left
    const first = run.cards[0], row = lessonOf(on.html).teachFacts.rows[0];
    expect(first.title).toBe("Let's look at this one");
    expect(first.fact).toBe(first.word + ' = ' + first.answer);
    expect(first.line).toBe('Rows: ' + row.a + '. In each row: ' + row.b + '. In all: ' + first.answer + '.');
    expect(first.dots).toBe('a'.repeat(Number(first.answer)));
    expect(first.rows).toBe(row.a);
    expect(row.also).toBeTruthy(); // the first card of this file is not a square
    expect(first.also).toBe('This goes with it: ' + row.also.word + ' = ' + row.also.answer + '.');
    // The saved result notes it on that card and on no other.
    expect(run.json.items.map((item) => (item.supports && item.supports.taughtFact) || 0)).toEqual(run.cards.map((c) => (c.wrongs === 3 ? 1 : 0)));
  }, 60000);

  it('changes no count: the finish screen and the results are the same with the switch off, and both saved files pass the integrity check', async () => {
    const a = await playMath(on.html, plan), b = await playMath(off.html, plan);
    expect(b.cards.some((c) => c.card)).toBe(false);
    expect(lessonOf(off.html).teachFacts).toBeUndefined();
    expect(a.finish).toBe(b.finish);
    expect(a.fromJson.summary).toEqual(b.fromJson.summary);
    expect(a.fromJson.summary).toMatchObject({ itemsInFile: 10, given: 10, correct: 9, firstTry: 7 });
    expect(a.fromJson.summary.followUp).toBeFalsy(); // nothing here is a follow-up item
    expect(a.fromCsv.summary).toEqual(a.fromJson.summary);
    expect([a.fromJson.integrity, a.fromCsv.integrity, b.fromJson.integrity, b.fromCsv.integrity]).toEqual(['ok', 'ok', 'ok', 'ok']);
    expect(a.fromCsv.items[0].supports).toContain('taughtFact:1');
    expect(b.fromCsv.items[0].supports).not.toContain('taughtFact');
  }, 60000);

  it('marks the later cards of a taught fact "after teaching" (rehearsal asks a new fact again)', async () => {
    const made = build({ mode: 'rehearsal', factSet: 'mul-7' });
    const cards = lessonOf(made.html).blocks[0].items;
    const later = cards.map((c, i) => (i > 0 && c.word === cards[0].word ? i : -1)).filter((i) => i >= 0);
    expect(later.length).toBeGreaterThan(0);
    const run = await playMath(made.html, { 0: 3 });
    expect(run.cards.map((c) => c.card)).toEqual(cards.map((_, i) => i === 0));
    run.json.items.forEach((item, i) => expect((item.supports && item.supports.afterTeaching) || 0).toBe(later.indexOf(i) >= 0 ? 1 : 0));
    expect([run.fromJson.integrity, run.fromCsv.integrity]).toEqual(['ok', 'ok']);
  }, 60000);

  it('counts each operation from its own numbers, and draws no picture when the numbers are large or zero', async () => {
    const made = build({ mode: 'ccc', facts: '7 + 8, 15 - 7, 24 / 4, 6 x 0, 12 x 12' });
    const run = await playMath(made.html, { 0: 3, 1: 3, 2: 3, 3: 3, 4: 3 });
    const by = Object.fromEntries(run.cards.map((c) => [c.word, c]));
    expect(by['7 + 8']).toMatchObject({ line: '7 and 8 more make 15.', dots: 'a'.repeat(7) + 'b'.repeat(8), rows: 2, also: 'This goes with it: 8 + 7 = 15.' });
    expect(by['15 ' + MINUS + ' 7']).toMatchObject({ line: 'Start with 15. Take away 7. That leaves 8.', dots: 'a'.repeat(8) + 'x'.repeat(7), rows: 2, also: '' }); // 7 + 8 is a card of this file, so it is not shown
    expect(by['24 ' + DIVIDE + ' 4']).toMatchObject({ line: 'Put 24 in rows of 4. Count the rows: 6.', dots: 'a'.repeat(24), rows: 6 });
    expect(by['6 ' + X + ' 0']).toMatchObject({ card: true, line: 'Rows: 6. In each row: 0. In all: 0.', dots: '', rows: 0 });
    expect(by['12 ' + X + ' 12']).toMatchObject({ card: true, line: 'Rows: 12. In each row: 12. In all: 144.', dots: '' });
    expect([run.fromJson.integrity, run.fromCsv.integrity]).toEqual(['ok', 'ok']);
  }, 60000);

  it('a check never shows it: Math Practice makes no check, and a Math Check file given the same data shows nothing', async () => {
    const lesson = lessonOf(on.html);
    expect(() => MP.buildMathPracticePacket({ lesson: { ...lesson, mode: 'probe' }, loader: TH })).toThrow('needs a lesson from lessonFromMathPractice');
    // The loader's own rule (a check gives a card no teaching data), read from the source.
    expect(read('word_sounds_take_home_loader.js')).toMatch(/if \(!check && lesson\.teachFacts && lesson\.teachFacts\.by/);
    const checkLesson = PC.lessonFromMathProblems({ title: 'Sevens', problems: [{ a: 7, b: 8, op: 'mul' }, { a: 7, b: 6, op: 'mul' }] });
    checkLesson.teachFacts = { rows: [{ a: 7, b: 8, op: 'mul' }], by: Object.fromEntries(checkLesson.blocks[0].items.map((item) => [item.id, 0])) };
    const made = PC.buildCheckPacket({ lesson: checkLesson, loader: TH });
    const dom = new JSDOM(made.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/check.html' });
    const d = dom.window.document;
    opened.push(dom.window);
    d.getElementById('learner-name').value = 'Ana';
    d.querySelector('#app button.primary').click();
    d.querySelector('[data-check-begin]').click();
    for (let i = 0; i < 2; i++) {
      d.querySelector('[data-key="1"]').click();
      d.querySelector('[data-key="next"]').click();
      await sleep(5);
      expect(d.querySelector('[data-math-teach]')).toBeNull();
    }
    expect(d.getElementById('app').textContent).not.toContain("Let's look at this one");
  }, 60000);
});

// ---------------------------------------------------------------------------
// The Math Practice maker page, run in jsdom with the scripts it names.
// ---------------------------------------------------------------------------
const MATH_PAGE = 'packets-math-practice.html', MATH_KEY = 'alloflow-packets-math-practice/1';
function openMathPage(storage = {}) {
  const dom = new JSDOM(read(MATH_PAGE), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/site/' + MATH_PAGE });
  const w = dom.window, d = w.document;
  opened.push(w);
  const page = { w, d, files: [], downloads: [] };
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.fetch = async () => { throw new TypeError('Failed to fetch'); };
  w.Blob = class { constructor(blobParts, opts) { this.body = blobParts.join(''); this.type = opts && opts.type; this.size = Buffer.byteLength(this.body); } };
  w.URL.createObjectURL = (blob) => { page.files.push(blob); return 'blob:https://packets.test/' + page.files.length; };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { page.downloads.push({ name: this.getAttribute('download'), href: this.getAttribute('href') }); };
  w.HTMLElement.prototype.scrollIntoView = function () {};
  for (const [key, value] of Object.entries(storage)) w.localStorage.setItem(key, value);
  for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
  page.$ = (id) => d.getElementById(id);
  page.seen = (id) => !!page.$(id) && !page.$(id).hidden && !page.$(id).closest('[hidden]');
  page.choose = (name, value) => { const radio = d.querySelector('input[name="' + name + '"][value="' + value + '"]'); radio.checked = true; radio.dispatchEvent(new w.Event('change', { bubbles: true })); };
  page.made = () => until(() => page.seen('summary') || page.seen('build-problem'), 'the file or a problem');
  page.rows = () => Object.fromEntries([...page.$('summary-rows').querySelectorAll('dt')].map((dt) => [dt.textContent, dt.nextElementSibling.textContent]));
  page.built = () => page.files.filter((blob) => /id="packet-manifest"/.test(blob.body)).pop().body;
  page.toStep3 = async () => { page.choose('kind', 'mul'); page.choose('set', 'mul-7'); page.$('next-1').click(); page.choose('method', 'ccc'); page.$('next-2').click(); await page.made(); };
  return page;
}

describe('Make math fact practice: "After a miss, teach the fact" and the teacher routine (2026-12-07)', () => {
  it('the switch is on at first; off makes a file with the same cards and no teaching data; the choice is remembered', async () => {
    const page = openMathPage();
    page.choose('kind', 'mul'); page.choose('set', 'mul-7'); page.$('next-1').click(); page.choose('method', 'ccc');
    const box = page.$('f-teach-missed');
    expect(box.checked).toBe(true);
    expect(squash(box.closest('label').textContent)).toBe('After a miss, teach the fact');
    expect(page.$(box.getAttribute('aria-describedby')).textContent).toContain('When all 3 tries on a card are used');
    page.$('next-2').click();
    await page.made();
    const withIt = lessonOf(page.built());
    expect(withIt.teachFacts.rows).toHaveLength(10);
    expect(page.rows()['After 3 misses']).toBe('The file shows the fact with its answer and a line that counts it out. Nothing is asked on that card.');
    page.$('back-3').click();
    box.checked = false;
    box.dispatchEvent(new page.w.Event('change', { bubbles: true }));
    expect(JSON.parse(page.w.localStorage.getItem(MATH_KEY)).teachMissed).toBe(false);
    page.$('next-2').click();
    await page.made();
    const without = lessonOf(page.built());
    expect(without.teachFacts).toBeUndefined();
    expect(without.blocks).toEqual(withIt.blocks);
    expect(page.rows()['After 3 misses']).toBe('No teaching card.');
    // The next visit starts as it was left.
    const again = openMathPage({ [MATH_KEY]: page.w.localStorage.getItem(MATH_KEY) });
    again.$('next-1').click();
    expect(again.seen('step-2')).toBe(true);
    expect(again.$('f-teach-missed').checked).toBe(false);
  }, 60000);

  it('the teacher routine is one printable page of the file\'s own facts, with the counting line the file shows', async () => {
    const page = openMathPage();
    expect(page.seen('download-routine')).toBe(false);
    await page.toStep3();
    expect(page.seen('download-routine')).toBe(true);
    expect(page.$('download-routine').textContent).toBe('Download teacher routine (1 page)');
    page.$('download-routine').click();
    expect(page.downloads[page.downloads.length - 1].name).toBe('math-facts-mul-7-ccc-teacher-routine.html');
    const html = page.files[page.files.length - 1].body;
    expect(html).toContain("script-src 'none'");
    const doc = new JSDOM(html).window.document;
    expect(doc.querySelector('h1').textContent).toBe('Teacher routine for a missed fact');
    const facts = [...doc.querySelectorAll('[data-routine-facts] li')].map((li) => squash(li.textContent));
    const cards = lessonOf(page.built()).blocks[0].items;
    expect(facts).toHaveLength(10);
    cards.forEach((c, i) => expect(facts[i].startsWith(c.word + ' = ' + c.answer)).toBe(true));
    // The words to say use the file's first fact.
    expect(squash(doc.querySelector('ol').textContent)).toContain('What is ' + cards[0].word + '?');
    // The same counting line as the card in the played file.
    const run = await playMath(page.built(), { 0: 3 });
    expect(run.cards[0].line).not.toBe('');
    expect(facts[0]).toContain('Say and show: ' + run.cards[0].line);
    // The page makes no claim about how well the routine works.
    expect(squash(doc.body.textContent)).not.toMatch(/\b(?:research|evidence|proven|percent)\b/i);
  }, 60000);
});

// ---------------------------------------------------------------------------
// 2. Read Along: one set of names
// ---------------------------------------------------------------------------
const RA_PAGE = 'packets-read-along.html';
describe('Make a read-along: the help choices use the shared names (2026-12-07)', () => {
  it('names them Standard practice, Guided practice, Dynamic check and Check, and keeps the saved values', () => { // 2026-12-09: Dynamic check name (owner)
    const doc = new JSDOM(read(RA_PAGE)).window.document;
    const options = [...doc.getElementById('chk-help-mode').options].map((o) => [o.value, o.textContent]);
    expect(options.map((o) => o[0])).toEqual(['standard', 'practice', 'dynamic', 'check']);
    expect(options[0][1]).toMatch(/^Standard practice \(/);
    expect(options[1][1]).toMatch(/^Guided practice \(/);
    expect(options[2][1]).toMatch(/^Dynamic check \(/); // 2026-12-09: Dynamic check name (owner)
    expect(options[3][1]).toMatch(/^Check \(/);
    const hint = doc.getElementById('chk-help-mode-hint').textContent;
    expect(hint).toContain('Step-by-step help on a miss goes: Listen again, Look back, Fewer choices, Show me.');
    // The names the other makers stopped using are not on this page.
    expect(doc.body.textContent).not.toMatch(/Dynamic practice|Dynamic Practice|help ladder|gentle retry|Practice with help|teaching check/); // 2026-12-09: Dynamic check name (owner)
    // A value saved in an older file still means what it meant.
    expect(RA.cleanReadAlongHelpPlan({ mode: 'practice' })).toMatchObject({ mode: 'practice', afterMiss: true });
    expect(RA.cleanReadAlongHelpPlan({ mode: 'dynamic' })).toMatchObject({ mode: 'dynamic', afterMiss: true });
    expect(RA.cleanReadAlongHelpPlan({ mode: 'check' })).toMatchObject({ mode: 'check', afterMiss: false });
    expect(RA.cleanReadAlongHelpPlan({ mode: 'standard' })).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 3. Read Along: the Teacher script (read-aloud)
// ---------------------------------------------------------------------------
const THREE_PAGES = 'The red fox ran across the field. He hid in the tall grass.\n---\nThen the rain began to fall. He found a dry hollow log.\n---\nThe sun came out. The fox trotted home.';
const SENTENCES = ['The red fox ran across the field.', 'He hid in the tall grass.', 'Then the rain began to fall.', 'He found a dry hollow log.', 'The sun came out.', 'The fox trotted home.'];
const CHOICES = ['A dry hollow log', 'A tall tree', 'A deep river', 'A warm barn'];
const EVENTS = ['The fox ran across the field', 'The rain began', 'The fox trotted home'];

async function openReadAlongMaker() {
  const saved = [];
  const dom = new JSDOM(read(RA_PAGE), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/site/' + RA_PAGE });
  const w = dom.window, d = w.document;
  opened.push(w);
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  if (!w.crypto || !w.crypto.subtle) Object.defineProperty(w, 'crypto', { value: webcrypto });
  w.URL.createObjectURL = (blob) => { saved.push(blob); return 'blob:x/' + saved.length; };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { if (saved.length) saved[saved.length - 1].name = this.getAttribute('download'); };
  for (const src of ['word_sounds_take_home_loader.js', 'packet_read_along_builder.js', 'syllable_table_en.js', 'packets_voice_engine.js', 'packets_verify_core.js', 'packets_reopen.js', 'packets_handoff.js', 'packets_zip.js', 'packets-read-along.js']) w.eval(read(src));
  await sleep(20);
  const $ = (id) => d.getElementById(id);
  const kind = (value) => { $('chk-kind').value = value; $('chk-kind').dispatchEvent(new w.Event('change', { bubbles: true })); };
  const evidence = () => [...$('chk-evidence-list').querySelectorAll('input[type="checkbox"]')];
  const helpMode = (value) => { $('chk-help-mode').value = value; $('chk-help-mode').dispatchEvent(new w.Event('change', { bubbles: true })); };
  // The passage and four questions, typed as a teacher types them.
  const fill = async () => {
    $('f-title').value = 'Fox in the Rain';
    $('f-text').value = THREE_PAGES;
    $('f-text').dispatchEvent(new w.Event('input', { bubbles: true }));
    await until(() => evidence().length === 6, 'the passage to be read');
    helpMode('dynamic');
    kind('mc'); $('chk-prompt').value = 'Where did the fox go when it rained?'; $('chk-choices').value = CHOICES.join('\n'); evidence()[3].checked = true; $('chk-add').click();
    kind('tf'); $('chk-prompt').value = 'The fox hid in the tall grass.'; evidence()[1].checked = true; $('chk-add').click();
    kind('order'); $('chk-prompt').value = 'Put the story in order.'; $('chk-events').value = EVENTS.join('\n'); $('chk-add').click();
    kind('open'); $('chk-prompt').value = 'Why did the fox look for a log?'; $('chk-add').click();
    expect($('chk-said').textContent).toBe('Added check-in question 4.');
    await until(() => { const o = w.AlloReadAlongWorksheet.currentReadAloudScriptOpts(); return o.pages.length === 3 && o.questions.length === 4; }, 'the file with its 4 questions');
  };
  return { w, d, $, saved, fill, helpMode, api: () => w.AlloReadAlongWorksheet };
}

describe('Make a read-along: the Teacher script (read-aloud) (2026-12-07)', () => {
  it('is reachable from the maker and is built only from the passage and the questions the teacher typed', async () => {
    const maker = await openReadAlongMaker();
    await maker.fill();
    await until(() => !maker.$('download-script').hidden, 'the Teacher script button');
    expect(maker.$('download-script').textContent).toBe('Download Teacher script (read-aloud)');
    expect(maker.d.querySelector('#ra-paper-exports .more-now').textContent).toContain('Teacher script');
    maker.$('download-script').click();
    const file = maker.saved[maker.saved.length - 1];
    expect(file.name).toBe('Fox-in-the-Rain-teacher-script.html');
    const html = await file.text();
    expect(html).toContain("script-src 'none'");
    const doc = new JSDOM(html).window.document;
    expect([...doc.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(['Before reading', 'During reading', 'After reading']);
    // During: the passage as typed, in order, on its pages.
    expect([...doc.querySelectorAll('.passage')].map((p) => squash(p.textContent))).toEqual([SENTENCES.slice(0, 2).join(' '), SENTENCES.slice(2, 4).join(' '), SENTENCES.slice(4).join(' ')]);
    // Where to stop: after the sentence that holds each answer; a question with no sentence marked comes after the passage.
    const stops = [...doc.querySelectorAll('[data-script-stop]')].map((p) => squash(p.textContent));
    expect(stops).toEqual([
      'Stop and ask question 1: “The fox hid in the tall grass.”',
      'Stop and ask question 2: “Where did the fox go when it rained?”',
      'After the passage, ask question 3: “Put the story in order.” Then question 4: “Why did the fox look for a log?”',
    ]);
    const firstStop = doc.querySelector('[data-script-stop]');
    expect(squash(firstStop.previousElementSibling.textContent).endsWith('He hid in the tall grass.')).toBe(true);
    // After: each question, its answer and where it is.
    const block = (n) => doc.querySelector('[data-script-q="' + n + '"]');
    const part = (n, name) => squash(block(n).querySelector('[' + name + ']').textContent);
    expect(part(1, 'data-script-answer')).toBe('Answer: “True”');
    expect(part(1, 'data-script-where')).toBe('Where it is in the passage: “He hid in the tall grass.”');
    expect(part(2, 'data-script-answer')).toBe('Answer: “A dry hollow log”');
    expect(part(3, 'data-script-answer')).toBe('Answer, in order: ' + EVENTS.map((e, i) => (i + 1) + '. “' + e + '”').join(' '));
    expect(part(3, 'data-script-where')).toBe('No sentence of the passage is marked for this question.');
    expect(part(4, 'data-script-answer')).toContain('the maker has no answer for it');
    // After a miss: the student file's own steps, and only the ones that fit the kind of question.
    const steps = (n) => [...block(n).querySelectorAll('ol li strong')].map((s) => s.textContent);
    expect(steps(1)).toEqual(['Listen again.', 'Look back.', 'Show me.']);
    expect(steps(2)).toEqual(['Listen again.', 'Look back.', 'Fewer choices.', 'Show me.']);
    expect(steps(3)).toEqual(['Listen again.', 'Look back.', 'Fewer choices.', 'Show me.']);
    expect(steps(4)).toEqual(['Listen again.', 'Look back.']);
    // No invented content: every quoted line is the teacher's own (a sentence, a question, a choice, an event) or True / False.
    const own = new Set([...SENTENCES, ...CHOICES, ...EVENTS, 'True', 'False', 'Where did the fox go when it rained?', 'The fox hid in the tall grass.', 'Put the story in order.', 'Why did the fox look for a log?']);
    const quoted = [...doc.querySelectorAll('span[lang]')].map((s) => s.textContent);
    expect(quoted.length).toBeGreaterThan(20);
    quoted.forEach((text) => expect(own.has(text)).toBe(true));
    expect(squash(doc.body.textContent)).not.toMatch(/\b(?:research|evidence-based|proven|grade level|Lexile)\b/i);

    // "Fewer choices" and the mixed order are the student file's own: play the file made from the same questions.
    const made = RA.lessonFromReadAlong({ loader: TH, title: 'Fox in the Rain', sentences: RA.splitPassage(THREE_PAGES), clips: {}, pageMode: 'custom', helpPlan: { mode: 'dynamic' }, questions: [
      { id: 'q1', prompt: 'Where did the fox go when it rained?', kind: 'mc', choices: CHOICES, answer: 0, evidence: [3], source: 'teacher' },
      { id: 'q3', prompt: 'Put the story in order.', kind: 'order', events: EVENTS, source: 'teacher' },
    ] });
    const student = new JSDOM(RA.buildReadAlongPacket({ made, loader: TH }).html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/ra.html', beforeParse(w) {
      w.Audio = class { constructor(src) { this.src = src || ''; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
      w.Element.prototype.scrollIntoView = function () {};
    } });
    const sd = student.window.document;
    opened.push(student.window);
    const tap = (node) => node.dispatchEvent(new student.window.MouseEvent('click', { bubbles: true, cancelable: true }));
    sd.querySelector('#learner-name').value = 'Bold Fox';
    tap([...sd.querySelectorAll('.card button.primary')].find((b) => !b.hidden));
    await sleep(15);
    for (let i = 0; i < 2; i++) { tap(sd.querySelector('[data-read-along-done]')); await sleep(15); }
    const choice = () => [...sd.querySelectorAll('[data-check-q="q1"] [data-check-choice]')];
    expect(sd.querySelector('[data-check-q="q1"]')).toBeTruthy();
    const mixedInFile = [...sd.querySelectorAll('[data-check-order="q3"] .ra-chk-order-text')].map((n) => n.textContent);
    CHOICES.slice(1).forEach((wrong) => { const b = choice().find((x) => x.textContent === wrong && !x.disabled); if (b) tap(b); });
    expect(sd.querySelector('[data-check-help-box="q1"]').getAttribute('data-help-step')).toBe('fewer_choices');
    const leftInFile = choice().filter((b) => !b.disabled).map((b) => b.textContent);
    expect(leftInFile).toHaveLength(2);
    const fewer = [...block(2).querySelectorAll('ol li')].find((li) => li.querySelector('strong').textContent === 'Fewer choices.');
    expect([...fewer.querySelectorAll('span[lang]')].map((s) => s.textContent)).toEqual(leftInFile);
    const readOrder = [...block(3).querySelectorAll('p')].find((p) => /mixed order/.test(p.textContent));
    expect([...readOrder.querySelectorAll('span[lang]')].map((s) => s.textContent)).toEqual(mixedInFile);
    expect(mixedInFile).not.toEqual(EVENTS);
  }, 90000);

  it('is not made for a check: the button is hidden, a click saves nothing, and there is no script text', async () => {
    const maker = await openReadAlongMaker();
    await maker.fill();
    await until(() => !maker.$('download-script').hidden, 'the Teacher script button');
    maker.helpMode('check');
    await until(() => maker.$('download-script').hidden, 'the button to hide for a check');
    const api = maker.api();
    expect(api.currentReadAloudScriptOpts().mode).toBe('check');
    expect(api.buildReadAloudScriptHtml(api.currentReadAloudScriptOpts())).toBe('');
    expect(api.buildReadAloudScriptHtml({ mode: 'probe', pages: [SENTENCES], questions: [] })).toBe('');
    const before = maker.saved.length;
    maker.$('download-script').click();
    expect(maker.saved.length).toBe(before);
    maker.helpMode('practice');
    await until(() => !maker.$('download-script').hidden, 'the button to come back for Guided practice');
  }, 90000);

  it('with no questions it is the passage to read and nothing else', async () => {
    const maker = await openReadAlongMaker();
    const html = maker.api().buildReadAloudScriptHtml({ title: '', lang: 'en', pages: [SENTENCES], questions: [] });
    const doc = new JSDOM(html).window.document;
    expect([...doc.querySelectorAll('.passage')].map((p) => squash(p.textContent))).toEqual([SENTENCES.join(' ')]);
    expect(doc.querySelectorAll('[data-script-stop], [data-script-q]').length).toBe(0);
    expect(squash(doc.body.textContent)).toContain('This passage has no questions yet.');
    expect(squash(doc.body.textContent)).not.toContain('We are going to read'); // no title typed, none said
  }, 60000);
});
