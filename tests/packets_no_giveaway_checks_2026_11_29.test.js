// @vitest-environment jsdom
// 2026-11-29: a check must not give its answers away (review of the same day, High 2 and 7, Medium 8 and 9).
// Run on REAL built student files in jsdom.
// 1. The end screen of a check shows each answer only when it is opened with the teacher code. A try begun after
//    that, on the same device, carries the flag after_review in its results. Without a code no answer is shown, so
//    nothing is marked.
// 2. Read-along questions: the choices are in a fixed mixed order (the right answer was nearly always first), and a
//    "put in order" question never starts solved, starts the same way each time, and keeps no answer in the page.
// 3. Sound Skills Check, student mode: the prompt is said, not printed. It is printed when the device cannot say it,
//    and in adult-led mode.
// 4. Sound Skills Check content: the right answer of a "say it without" item is never the only choice that is not a
//    word, and "how many sounds" is not always 3.
import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const PC = require(path.join(ROOT, 'packet_check_builder.js'));
const RA = require(path.join(ROOT, 'packet_read_along_builder.js'));
const SC = require(path.join(ROOT, 'packet_sound_check_builder.js'));
const VERIFY = require(path.join(ROOT, 'packets_verify_core.js'));

const settle = (ms = 25) => new Promise((r) => setTimeout(r, ms));
const until = async (test, ms = 20000) => { const end = Date.now() + ms; while (!test()) { if (Date.now() > end) throw new Error('timed out waiting'); await settle(25); } };
const opened = [];
afterEach(() => { while (opened.length) { try { opened.pop().close(); } catch (_) {} } });

// ---------------------------------------------------------------------------------------------------------------
// 1. The end screen of a check
// ---------------------------------------------------------------------------------------------------------------
const FACTS = PC.lessonFromMathProblems({ title: 'Facts to 20', problems: PC.parseProblems('7+8,12-5,6x4'), timeLimitS: null });
const RIGHT = { add: (p) => p.a + p.b, sub: (p) => p.a - p.b, mul: (p) => p.a * p.b };
const problems = FACTS.blocks[0].items;
const NO_CODE_LINE = 'To see each answer, make the check with a teacher code, or open the saved results file.';

// Opens a built check with its script running; the test holds both clocks (an answer within 250 ms is not counted).
function openCheck(html, storage) {
  const saved = [];
  const time = { t: 1000, wall: Date.UTC(2026, 10, 29, 14, 0, 0) };
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/check.html', beforeParse(w) {
    w.Audio = class { play() { return Promise.resolve(); } pause() {} };
    w.Blob = class { constructor(parts) { this.body = parts.join(''); } };
    w.URL.createObjectURL = (blob) => { saved.push(blob); return 'blob:results'; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};
    Object.defineProperty(w.performance, 'now', { configurable: true, value: () => time.t });
    w.Date.now = () => time.wall;
    Object.keys(storage || {}).forEach((k) => w.localStorage.setItem(k, storage[k]));
  } });
  const w = dom.window, d = w.document;
  opened.push(w);
  const q = (s) => d.querySelector(s);
  const button = (text) => [...d.querySelectorAll('#app button')].filter((b) => !b.closest('[hidden]')).find((b) => b.textContent === text);
  const press = (key) => q('[data-key="' + key + '"]').click();
  const t = {
    w, d, q, button,
    heading: () => q('#app h2').textContent,
    // From the start screen to the end screen, every problem answered right.
    take(name) {
      d.getElementById('learner-name').value = name;
      button('Next').click();
      q('[data-check-begin]').click();
      problems.forEach((p) => {
        time.t += 400; time.wall += 400;
        String(RIGHT[p.op](p)).split('').forEach(press);
        press('next');
      });
      expect(t.heading()).toBe('You finished. Thank you.');
    },
    startOver() {
      q('[data-check-again]').click();
      const yes = q('[data-check-again-yes]');
      if (yes && !yes.closest('[hidden]')) yes.click();
    },
    saveJson() { q('[data-save-json]').click(); return JSON.parse(saved[saved.length - 1].body); },
    saveCsv() { q('[data-save-csv]').click(); return saved[saved.length - 1].body; },
    storage: () => Object.fromEntries(Object.keys(w.localStorage).map((k) => [k, w.localStorage.getItem(k)])),
    async unlock(code) {
      q('#teacher-code').value = code;
      q('[data-teacher-show]').click();
      await until(() => !!q('[data-review]'));
    },
    reviewHead: () => [...d.querySelectorAll('[data-review] thead th')].map((th) => th.textContent),
    reviewLines: () => [...d.querySelectorAll('[data-review] li')].map((li) => li.textContent),
  };
  return t;
}
const scoreFlags = (csv) => /"flags=([^"]*)"/.exec(csv.split('\r\n').find((line) => line.startsWith('"#score"')))[1];

describe('the end screen of a check: the answers are behind the teacher code, and a later try says so', () => {
  const plain = PC.buildCheckPacket({ lesson: FACTS, loader });
  const coded = PC.buildCheckPacket({ lesson: FACTS, loader, teacherCode: 'tulip-47' });

  it('no code: the screen anyone can open has no Expected column and no item at all, and says where the answers are', () => {
    const t = openCheck(plain.html);
    t.take('Ana');
    t.q('[data-teacher-open]').click();
    expect(t.heading()).toBe('Results for the teacher');
    expect(t.q('[data-review]').getAttribute('data-review')).toBe('score-only');
    expect(t.d.querySelectorAll('#app table, #app th, #app td')).toHaveLength(0);
    const screen = t.q('[data-review]').textContent;
    for (const word of ['Expected', 'Response', 'right', 'wrong']) expect(screen, word).not.toContain(word);
    expect(t.reviewLines()).toContain('Items correct: 3 of 3 attempted (3 given).');
    expect(t.reviewLines().pop()).toBe(NO_CODE_LINE);
    // The saved results file is where the teacher reads each answer (Add up results).
    t.button('Close the results').click();
    expect(t.saveJson().items.map((it) => it.target)).toEqual(problems.map((p) => String(RIGHT[p.op](p))));
  });

  it('no code: no answer was shown, so a second try is a new try and nothing more', () => {
    const t = openCheck(plain.html);
    t.take('Ana');
    t.q('[data-teacher-open]').click();
    t.button('Close the results').click();
    t.startOver();
    t.take('Ana');
    const file = t.saveJson();
    expect(file.score.attempt).toBe(2);
    expect(file.score.flags).not.toContain('after_review');
    expect(JSON.stringify(t.storage())).not.toContain('reviewed');
  });

  it('with a code: the review is as before, with its Expected column', async () => {
    const t = openCheck(coded.html);
    t.take('Ana');
    expect(t.q('[data-teacher-open]')).toBeNull();
    await t.unlock('tulip-47');
    expect(t.q('[data-review]').getAttribute('data-review')).toBe('');
    expect(t.reviewHead()).toEqual(['No.', 'Item', 'Response', 'Result', 'Expected', 'Time (s)']);
    const rows = [...t.d.querySelectorAll('[data-review] tbody tr')].map((tr) => [...tr.children].map((td) => td.textContent));
    expect(rows.map((r) => r[4])).toEqual(problems.map((p) => String(RIGHT[p.op](p))));
    expect(rows.map((r) => r[3])).toEqual(['right', 'right', 'right']);
    // The try whose answers are on screen is not marked: it was taken before they were shown.
    expect(t.reviewLines().join(' ')).not.toMatch(/Flags:/);
    t.button('Close the results').click();
    expect(t.saveJson().score.flags).toEqual([]);
  });

  it('with a code: a try begun after the answers were shown carries after_review, under any name, in both files and on the screen', async () => {
    const first = openCheck(coded.html);
    first.take('Ana');
    expect(first.saveJson().score.flags).toEqual([]);
    await first.unlock('tulip-47');
    first.button('Close the results').click();
    // The same device later (the file opened again): the finished try, then Start over under another name.
    const again = openCheck(coded.html, first.storage());
    expect(again.heading()).toBe('You finished. Thank you.');
    again.startOver();
    again.take('Ben');
    const file = again.saveJson();
    expect(file.score.attempt).toBe(1);
    expect(file.score.flags).toEqual(['after_review']);
    expect(scoreFlags(again.saveCsv())).toBe('after_review');
    await again.unlock('tulip-47');
    expect(again.reviewLines()).toContain('Flags: this try was started after the answers were shown on this device.');
    // And the try after that one, too: it stays for the device and the file.
    again.button('Close the results').click();
    again.startOver();
    again.take('Ana');
    const third = again.saveJson();
    expect(third.score.attempt).toBe(2);
    expect(third.score.flags).toEqual(['after_review']);
  });

  it('with a code that was never used: a second try is not marked', () => {
    const t = openCheck(coded.html);
    t.take('Ana');
    t.startOver();
    t.take('Ana');
    const file = t.saveJson();
    expect(file.score.attempt).toBe(2);
    expect(file.score.flags).toEqual([]);
  });

  it('the file says what it keeps: in its manifest, and in About this file when there is a code', () => {
    const until2 = 'the browser storage is cleared; Start over keeps only the learner label, the count of tries and whether the answers screen was opened';
    expect(coded.manifest.stores[0].until).toBe(until2);
    expect(plain.manifest.stores[0].until).toBe(until2);
    const line = 'If the answers screen is opened with the teacher code, a try started after that on this device is marked.';
    const about = (html) => { const t = openCheck(html); return t.q('#app').textContent; };
    expect(about(coded.html)).toContain(line);
    expect(about(plain.html)).not.toContain(line);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// 2. Read-along questions
// ---------------------------------------------------------------------------------------------------------------
const mp3 = (text) => 'data:audio/mpeg;base64,' + Buffer.from('ID3' + text).toString('base64');
const PASSAGE = 'The red fox ran across the field. He hid in the tall grass. Then the rain began to fall. He found a dry hollow log.';
// As a teacher types them: the right answer first, and "right answer" left at A.
const MC = [
  ['Where did the fox hide first?', ['In the tall grass', 'In a deep river', 'In a warm barn', 'Up a tall tree']],
  ['What began to fall?', ['Rain', 'Snow', 'Leaves', 'Night']],
  ['What did the fox find?', ['A dry hollow log', 'A red ball', 'A small boat', 'A tall ladder']],
  ['What color was the fox?', ['Red', 'Blue', 'Green', 'White']],
  ['Where did the fox run?', ['Across the field', 'Along the road', 'Over the bridge', 'Into the town']],
  ['How was the log?', ['Dry', 'Wet', 'Cold', 'Loud']],
  ['Who is the story about?', ['A fox', 'A hen', 'A frog', 'A goat']],
  ['What was the grass like?', ['Tall', 'Short', 'Brown', 'Gone']],
].map(([prompt, choices], i) => ({ id: 'q' + (i + 1), prompt, kind: 'mc', choices, answer: 0 }));
const madeWith = (questions, extra) => {
  const sentences = RA.splitPassage(PASSAGE);
  return RA.lessonFromReadAlong(Object.assign({ loader, title: 'Fox in the rain', sentences, clips: Object.fromEntries(sentences.map((r) => [RA.clipKey(r.text), mp3(r.text)])), questions }, extra || {}));
};
const storedQuestions = (made) => made.lesson.blocks[0].items.flatMap((item) => item.questions || []);

function openReadAlong(html, storage) {
  const downloads = [];
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/ra.html', beforeParse(w) {
    w.Audio = class { constructor(src) { this.src = src || ''; this.paused = true; } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } };
    w.Blob = class { constructor(parts) { this.body = parts.join(''); } };
    w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob:x/' + downloads.length; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};
    w.Element.prototype.scrollIntoView = function () {};
    Object.keys(storage || {}).forEach((k) => w.localStorage.setItem(k, storage[k]));
  } });
  const w = dom.window, d = w.document;
  opened.push(w);
  const q = (s) => d.querySelector(s);
  const qa = (s) => [...d.querySelectorAll(s)];
  return {
    w, d, q, qa,
    // To the page that has the questions (they sit on the last page unless a question names another).
    async start(name = 'Bold Fox') {
      d.getElementById('learner-name').value = name;
      qa('.card button.primary').find((b) => !b.hidden).click();
      await settle();
      for (let i = 0; i < 6 && !q('[data-read-along-checks]'); i++) { q('[data-read-along-done]').click(); await settle(); }
      expect(q('[data-read-along-checks]')).toBeTruthy();
    },
    choices: (qid) => qa('[data-check-q="' + qid + '"] [data-check-choice]'),
    orderTexts: (qid) => qa('[data-check-order="' + qid + '"] .ra-chk-order-text').map((n) => n.textContent),
    // Every answer line of the saved results, whichever page it was given on.
    async savedLines() {
      for (let i = 0; i < 6 && !q('[data-save-json]'); i++) { q('[data-read-along-done]').click(); await settle(); }
      q('[data-save-json]').click();
      await settle();
      return JSON.parse(downloads[downloads.length - 1].body).items.flatMap((it) => it.responses);
    },
  };
}

describe('read-along questions: the right answer is not always the first choice', () => {
  const made = madeWith(MC);
  const stored = storedQuestions(made);

  it('the choices go into the file in a mixed order, and the stored right answer is still the right one', () => {
    expect(stored).toHaveLength(MC.length);
    stored.forEach((q, i) => {
      expect(q.choices.slice().sort(), q.id).toEqual(MC[i].choices.slice().sort());
      expect(q.choices[q.answer], q.id).toBe(MC[i].choices[0]);
    });
    const places = stored.map((q) => q.answer);
    // Before: every one of them 0.
    expect(new Set(places).size).toBeGreaterThan(1);
    expect(places.filter((p) => p === 0).length).toBeLessThan(MC.length / 2);
    // The teacher's own list (the maker page, the printed pages) keeps the order it was typed in.
    expect(made.questions.map((q) => [q.choices[0], q.answer])).toEqual(MC.map((q) => [q.choices[0], 0]));
  });

  it('the order is the same every time the file is made, however the choices were typed, and after a saved file is opened again', () => {
    expect(storedQuestions(madeWith(MC))).toEqual(stored);
    expect(made.lesson.revision).toBe(madeWith(MC).lesson.revision);
    // The same question typed with the right answer last.
    const turned = MC.map((q) => Object.assign({}, q, { choices: q.choices.slice(1).concat(q.choices[0]), answer: q.choices.length - 1 }));
    expect(storedQuestions(madeWith(turned)).map((q) => [q.choices, q.answer])).toEqual(stored.map((q) => [q.choices, q.answer]));
    // Opened again on the maker page and made again: the same file order.
    const back = RA.readBack(VERIFY.readParts(RA.buildReadAlongPacket({ made, loader }).html));
    expect(back.ok).toBe(true);
    expect(storedQuestions(madeWith(back.questions)).map((q) => [q.choices, q.answer])).toEqual(stored.map((q) => [q.choices, q.answer]));
  });

  it('a choice that points at the others stays last; True / False keeps its order', () => {
    const qs = storedQuestions(madeWith([
      { id: 'q1', prompt: 'Which of these did the fox do?', kind: 'mc', choices: ['All of the above', 'Ran', 'Hid', 'Found a log'], answer: 0 },
      { id: 'q2', prompt: 'Which is true?', kind: 'mc', choices: ['The fox hid', 'The fox flew', 'None of these'], answer: 0 },
      { id: 'q3', prompt: 'The fox hid in the tall grass.', kind: 'tf', answer: 0 },
      { id: 'q4', prompt: 'The fox swam in a lake.', kind: 'tf', answer: 1 },
    ]));
    expect(qs[0].choices[3]).toBe('All of the above');
    expect(qs[0].answer).toBe(3);
    expect(qs[1].choices[2]).toBe('None of these');
    expect(qs[1].choices[qs[1].answer]).toBe('The fox hid');
    expect(qs[2]).toMatchObject({ choices: ['True', 'False'], answer: 0 });
    expect(qs[3]).toMatchObject({ choices: ['True', 'False'], answer: 1 });
  });

  it('in the student file the right choice is still scored right, and the results name the words picked', async () => {
    const t = openReadAlong(RA.buildReadAlongPacket({ made, loader }).html);
    await t.start();
    stored.forEach((q) => expect(t.choices(q.id).map((b) => b.textContent), q.id).toEqual(q.choices));
    // Not the same button for every question.
    expect(new Set(stored.map((q) => t.choices(q.id).findIndex((b) => b.textContent === MC[stored.indexOf(q)].choices[0]))).size).toBeGreaterThan(1);
    const pick = (qid, words) => t.choices(qid).find((b) => b.textContent === words).click();
    pick('q1', 'In the tall grass');
    expect(t.q('[data-check-feedback="q1"]').getAttribute('data-ok')).toBe('1');
    pick('q2', 'Snow');
    expect(t.q('[data-check-feedback="q2"]').getAttribute('data-ok')).toBe('0');
    pick('q2', 'Rain');
    expect(t.q('[data-check-feedback="q2"]').getAttribute('data-ok')).toBe('1');
    const lines = await t.savedLines();
    expect(lines).toContain('1: In the tall grass (right)');
    expect(lines).toContain('2: Rain (right, try 2)');
  });

  it('"Fewer choices" leaves the answer and a wrong choice that is not picked by its place', async () => {
    const help = madeWith(MC, { helpPlan: { mode: 'dynamic' } });
    const qs = storedQuestions(help);
    const t = openReadAlong(RA.buildReadAlongPacket({ made: help, loader }).html);
    await t.start();
    const keptWrongAt = [];
    for (const q of qs) {
      const wrong = q.choices.filter((c, i) => i !== q.answer);
      for (const words of wrong) t.choices(q.id).find((b) => b.textContent === words).click();
      expect(t.q('[data-check-help-box="' + q.id + '"]').getAttribute('data-help-step'), q.id).toBe('fewer_choices');
      const left = t.choices(q.id).map((b, i) => [i, b.disabled]).filter(([, off]) => !off).map(([i]) => i);
      expect(left, q.id).toHaveLength(2);
      expect(left, q.id).toContain(q.answer);
      keptWrongAt.push(left.find((i) => i !== q.answer));
    }
    // Before: always the first wrong one, so with the choices mixed the pair told which one was right.
    const firstWrong = qs.map((q) => (q.answer === 0 ? 1 : 0));
    expect(keptWrongAt).not.toEqual(firstWrong);
  });

  it('in check mode a pick is saved with no right or wrong, and is still recorded right', async () => {
    const check = madeWith(MC.slice(0, 2), { helpPlan: { mode: 'check' } });
    const t = openReadAlong(RA.buildReadAlongPacket({ made: check, loader }).html);
    await t.start();
    t.choices('q1').find((b) => b.textContent === 'In the tall grass').click();
    t.choices('q2').find((b) => b.textContent === 'Leaves').click();
    expect(t.q('[data-check-feedback="q1"]').textContent).toBe('Answer saved.');
    expect(t.q('[data-check-feedback="q2"]').textContent).toBe('Answer saved.');
    expect(t.q('[data-check-feedback="q1"]').hasAttribute('data-ok')).toBe(false);
    const lines = await t.savedLines();
    expect(lines).toContain('1: In the tall grass (right)');
    expect(lines).toContain('2: Leaves (not right)');
  });
});

describe('read-along "put in order" questions never start solved', () => {
  const EVENTS = [
    ['Ran across the field', 'Hid in the grass', 'Found a log'],
    ['Woke up', 'Ate breakfast', 'Walked to school', 'Read a book'],
    ['Planted a seed', 'Watered it', 'Saw a sprout'],
    ['Mixed the batter', 'Poured it in a pan', 'Baked it', 'Ate the cake'],
    ['Saw a cloud', 'Felt a drop', 'Opened an umbrella'],
    ['Found an egg', 'Kept it warm', 'Heard a crack', 'Met a chick'],
    ['Drew a line', 'Cut the paper', 'Folded it'],
    ['Packed a bag', 'Rode the bus', 'Climbed the hill', 'Ate lunch'],
    ['Filled the tub', 'Washed the dog', 'Dried the dog'],
    ['Put on socks', 'Put on shoes', 'Tied the laces', 'Ran outside'],
  ];
  const orderQs = (tag) => EVENTS.map((events, i) => ({ id: 'q' + (i + 1), prompt: 'Put the events in order. ' + tag + (i + 1), kind: 'order', events }));
  const fileFor = (tag) => RA.buildReadAlongPacket({ made: madeWith(orderQs(tag)), loader }).html;

  it('the start is mixed for each question, never the right order, and the same each time the file is opened', async () => {
    const starts = [];
    for (const tag of ['Story ', 'Set ', 'Part ']) {
      const html = fileFor(tag);
      const t = openReadAlong(html);
      await t.start();
      const first = EVENTS.map((events, i) => t.orderTexts('q' + (i + 1)));
      first.forEach((shown, i) => {
        expect(shown.slice().sort(), tag + i).toEqual(EVENTS[i].slice().sort());
        expect(shown, tag + i).not.toEqual(EVENTS[i]);
        starts.push(shown.map((text) => EVENTS[i].indexOf(text)).join(''));
      });
      const second = openReadAlong(html);
      await second.start();
      expect(EVENTS.map((events, i) => second.orderTexts('q' + (i + 1)))).toEqual(first);
    }
    // Before: two starts in all, 120 for three events and 2031 for four.
    expect(new Set(starts).size).toBeGreaterThan(4);
    expect(starts.filter((s) => s === '120' || s === '2031').length).toBeLessThan(starts.length / 2);
  });

  it('the page holds no answer: an event carries its place on screen and nothing else', async () => {
    const t = openReadAlong(fileFor('Story '));
    await t.start();
    expect(t.qa('[data-order-ev]')).toHaveLength(0);
    const rows = t.qa('[data-check-order] li');
    expect(rows).toHaveLength(EVENTS.reduce((n, e) => n + e.length, 0));
    rows.forEach((li, i) => {
      expect([...li.attributes].map((a) => a.name).sort()).toEqual(['class', 'data-order-pos']);
      expect(li.getAttribute('data-order-pos')).toBe(String([...li.parentNode.children].indexOf(li)));
    });
  });

  it('putting the events in order is still marked right, and the start as it stands is not', async () => {
    const t = openReadAlong(fileFor('Story '));
    await t.start();
    const submit = (qid) => t.q('[data-check-order-submit="' + qid + '"]').click();
    submit('q1');
    expect(t.q('[data-check-feedback="q1"]').getAttribute('data-ok')).toBe('0');
    // Sort q2 with the Move up buttons, as a student would.
    const want = EVENTS[1];
    for (let pass = 0; pass < 12 && t.orderTexts('q2').join('|') !== want.join('|'); pass++) {
      const now = t.orderTexts('q2');
      const at = now.findIndex((text, pos) => pos > 0 && want.indexOf(text) < want.indexOf(now[pos - 1]));
      t.q('[data-check-q="q2"] [data-order-up="' + at + '"]').click();
    }
    expect(t.orderTexts('q2')).toEqual(want);
    submit('q2');
    expect(t.q('[data-check-feedback="q2"]').getAttribute('data-ok')).toBe('1');
    expect(await t.savedLines()).toContain('2: ' + want.join(' -> ') + ' (right)');
  });
});

// ---------------------------------------------------------------------------------------------------------------
// 3. Sound Skills Check: the prompt is said, not printed
// ---------------------------------------------------------------------------------------------------------------
const LISTEN = 'Listen. Then pick your answer.';
const VOICE = { name: 'Local English', lang: 'en-US', localService: true };
// A device voice stand-in: each prompt said is kept, so the test can say when it started, ended or failed.
function speechMock(voices = [VOICE]) {
  const said = [];
  let cancels = 0;
  return {
    said,
    cancels: () => cancels,
    synth: { getVoices: () => voices, speak(u) { said.push(u); }, cancel() { cancels++; } },
    Utterance: class { constructor(text) { this.text = String(text || ''); } },
  };
}
// Installs the mock, a clock the test holds, and the 4-second "did the voice start" wait as something the test can run.
function stage(w, speech, time) {
  if (speech) { w.speechSynthesis = speech.synth; w.SpeechSynthesisUtterance = speech.Utterance; }
  else { delete w.speechSynthesis; delete w.SpeechSynthesisUtterance; }
  w.Date.now = () => time.now;
  const waits = new Map();
  let n = 0;
  const realSet = w.setTimeout.bind(w), realClear = w.clearTimeout.bind(w);
  w.setTimeout = (fn, ms, ...rest) => { if (ms === 4000) { waits.set(++n, fn); return 'wait' + n; } return realSet(fn, ms, ...rest); };
  w.clearTimeout = (id) => { if (typeof id === 'string' && id.startsWith('wait')) waits.delete(Number(id.slice(4))); else realClear(id); };
  return { waits, runWaits() { const fns = [...waits.values()]; waits.clear(); fns.forEach((fn) => fn()); } };
}

// The downloaded file.
function openSoundFile(mode, { speech = speechMock(), form = 'A' } = {}) {
  const saved = [];
  const time = { now: Date.UTC(2026, 10, 29, 15, 0, 0) };
  let timers;
  const built = SC.buildOfflineHtml({ form, startLevel: 3, mode, studentCode: 'Amber Otter' });
  const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) {
    timers = stage(w, speech, time);
    const blobs = new Map();
    w.Blob = function (parts) { this.text = parts.join(''); };
    w.URL.createObjectURL = (b) => { const u = 'blob:' + blobs.size; blobs.set(u, b.text); return u; };
    w.URL.revokeObjectURL = () => {};
    w.__blobs = blobs;
  } });
  const w = dom.window, d = w.document;
  opened.push(w);
  w.HTMLAnchorElement.prototype.click = function () { if (this.download) saved.push({ name: this.download, text: w.__blobs.get(this.href) }); };
  const $ = (id) => d.getElementById(id);
  return {
    w, d, $, speech, time, timers, saved, html: built.html,
    start: () => $('b-start').click(),
    screen: () => $('s-run').textContent,
    prompt: () => $('r-prompt').textContent,
    note: () => ($('r-note').hidden ? '' : $('r-note').textContent),
    choice: (label) => [...d.querySelectorAll('#r-choices button')].find((b) => b.textContent === label),
    // 2026-11-29 (bundle 0005): in student mode an adult presses Stop a second time, more than 0.7 s later.
    stop() { $('b-stop').click(); if (mode === 'student') { time.now += 1000; $('b-stop').click(); } },
    json() { this.stop(); $('b-json').click(); return JSON.parse(saved[saved.length - 1].text); },
  };
}

// The live page (packets-sound-check.html with its two scripts).
function openSoundPage(mode, { speech = speechMock() } = {}) {
  const time = { now: Date.UTC(2026, 10, 29, 15, 0, 0) };
  const dom = new JSDOM(read('packets-sound-check.html'), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/packets-sound-check.html' });
  const w = dom.window, d = w.document;
  opened.push(w);
  const timers = stage(w, speech, time);
  w.URL.createObjectURL = () => 'blob:x';
  w.URL.revokeObjectURL = () => {};
  w.eval(read('packet_sound_check_builder.js'));
  w.eval(read('packets-sound-check.js'));
  const $ = (id) => d.getElementById(id);
  return {
    w, d, $, speech, time, timers,
    start() {
      // 2026-11-29 (bundle 0017): the code names are the list every maker uses ("Amber" is not in it).
      $('sc-adj').value = 'Calm'; $('sc-animal').value = 'Otter';
      d.querySelector('input[name="sc-mode"][value="' + mode + '"]').checked = true;
      $('sc-begin').click();
    },
    screen: () => $('sc-run').textContent,
    prompt: () => $('sc-prompt-text').textContent,
    note: () => ($('sc-run-note').hidden ? '' : $('sc-run-note').textContent),
    choice: (label) => [...d.querySelectorAll('#sc-student-choices button')].find((b) => b.textContent === label),
  };
}

const FIRST = SC.formItems('A', 3)[0];   // What is the first sound in "sun"?
const SECOND = SC.formItems('A', 3)[1];  // What is the first sound in "map"?
const label = (c) => SC.formatChoiceLabel(c, 'student');

for (const [name, openIt] of [['the downloaded file', openSoundFile], ['the live page', openSoundPage]]) {
  describe('Sound Skills Check, ' + name + ': a listening prompt is said, not printed', () => {
    it('student mode with a device voice: the screen says to listen, the voice says the prompt, the replay button stays', () => {
      const t = openIt('student');
      t.start();
      expect(t.prompt()).toBe(LISTEN);
      expect(t.screen()).not.toContain(FIRST.prompt);
      expect(t.screen()).not.toContain('"sun"');
      expect(t.speech.said).toHaveLength(1);
      expect(t.speech.said[0].text).toBe(FIRST.prompt);
      expect(t.note()).toBe('');
      const replay = t.$('b-speak') || t.$('sc-speak');
      expect(replay.closest('[hidden]')).toBeNull();
      replay.click();
      expect(t.speech.said).toHaveLength(2);
      expect(t.prompt()).toBe(LISTEN);
      // The next question is said too, and is not printed either.
      t.speech.said[1].onstart();
      t.choice(label(FIRST.answer)).click();
      expect(t.prompt()).toBe(LISTEN);
      expect(t.speech.said).toHaveLength(3);
      expect(t.speech.said[2].text).toBe(SECOND.prompt);
      expect(t.screen()).not.toContain(SECOND.prompt);
    });

    it('the words are printed when the voice fails, and when no sound starts within 4 seconds', () => {
      const failed = openIt('student');
      failed.start();
      failed.speech.said[0].onerror({ error: 'synthesis-failed' });
      expect(failed.prompt()).toBe(FIRST.prompt);
      expect(failed.note()).toBe('The device voice could not say the prompt. An adult reads the prompt aloud.');

      const silent = openIt('student');
      silent.start();
      expect(silent.prompt()).toBe(LISTEN);
      expect(silent.timers.waits.size).toBe(1);
      silent.timers.runWaits();
      expect(silent.prompt()).toBe(FIRST.prompt);

      // A voice that did start is not waited on, and stays unprinted.
      const fine = openIt('student');
      fine.start();
      fine.speech.said[0].onstart();
      expect(fine.timers.waits.size).toBe(0);
      expect(fine.prompt()).toBe(LISTEN);
    });

    it('a prompt cut off by the next one is not a failure, and prints nothing', () => {
      const t = openIt('student');
      t.start();
      t.speech.said[0].onstart();
      t.choice(label(FIRST.answer)).click();
      // What a browser sends for the prompt that was stopped.
      t.speech.said[0].onerror({ error: 'interrupted' });
      t.speech.said[0].onend();
      expect(t.prompt()).toBe(LISTEN);
      expect(t.note()).toBe('');
      t.speech.said[1].onerror({ error: 'canceled' });
      expect(t.prompt()).toBe(LISTEN);
    });

    it('no device voice: the prompt is printed at once, so no student is left without one', () => {
      const none = openIt('student', { speech: null });
      none.start();
      expect(none.prompt()).toBe(FIRST.prompt);
      expect(none.note()).toBe('This browser has no device voice. An adult reads the prompt aloud.');

      const empty = openIt('student', { speech: speechMock([]) });
      empty.start();
      expect(empty.prompt()).toBe(FIRST.prompt);
      expect(empty.note()).toBe('This device has no built-in voice that works offline. An adult reads the prompt aloud.');
      expect(empty.speech.said).toHaveLength(0);
      // The next question too.
      empty.choice(label(FIRST.answer)).click();
      expect(empty.prompt()).toBe(SECOND.prompt);
    });

    it('adult-led mode prints the prompt for the adult to read, auto-plays by default, and stays silent when Auto-play voice is toggled Off', () => {
      const t = openIt('adult');
      t.start();
      expect(t.prompt()).toBe(FIRST.prompt);
      expect((t.$('r-exp') || t.$('sc-answer-hint')).textContent).toBe('Expected answer: ' + FIRST.answer);
      expect(t.speech.said).toHaveLength(1);
      (t.$('b-autoplay') || t.$('sc-autoplay')).click();
      (t.$('b-quick') || t.$('sc-btn-quick')).click();
      expect(t.speech.said).toHaveLength(1);
      (t.$('b-speak') || t.$('sc-speak')).click();
      expect(t.speech.said).toHaveLength(2);
      expect(t.prompt()).toBe(SECOND.prompt);
    });
  });
}

describe('Sound Skills Check: what is recorded is what was recorded before', () => {
  it('the time of an answer runs from the end of the spoken prompt, so "quick" still means quick after hearing it', () => {
    const t = openSoundFile('student');
    t.start();
    t.speech.said[0].onstart();
    t.time.now += 3000;                       // the voice takes 3 seconds
    t.speech.said[0].onend();
    t.time.now += 500;
    t.choice(label(FIRST.answer)).click();
    // Answered while the voice is still going: the time runs from when the question came up.
    t.speech.said[1].onstart();
    t.time.now += 1200;
    t.choice(label(SECOND.answer)).click();
    const file = t.json();
    expect(file.items.map((it) => [it.itemId, it.ms, it.supports.automatic])).toEqual([['A3-1', 500, 1], ['A3-2', 1200, 1]]);
    // Nothing new in the results: the same fields as the maker page's writer, and replays count presses only.
    const eng = SC.createAdaptiveEngine({ form: 'A', startLevel: 3, mode: 'student' });
    eng.record({ correct: true, ms: 500 });
    const ref = SC.buildResultsFiles(eng.summary(), { codeName: 'Amber Otter' }).json;
    expect(Object.keys(file.score).sort()).toEqual(Object.keys(ref.score).sort());
    expect(Object.keys(file.items[0]).sort()).toEqual(Object.keys(ref.items[0]).sort());
    expect(file.score.replays).toBe(0);
    expect(file.score.audioFailures).toBe(0);
  });

  it('a prompt printed because no sound started is counted with the audio failures, so the teacher sees it', () => {
    const t = openSoundFile('student');
    t.start();
    t.timers.runWaits();
    expect(t.prompt()).toBe(FIRST.prompt);
    expect(t.json().score.audioFailures).toBe(1);
  });

  it('the voice stops when the check ends, and the script in the file still parses', () => {
    const t = openSoundFile('student');
    t.start();
    const before = t.speech.cancels();
    t.stop();
    expect(t.$('s-done').hidden).toBe(false);
    expect(t.speech.cancels()).toBe(before + 1);
    expect(t.timers.waits.size).toBe(0);
    for (const mode of ['student', 'adult']) {
      const html = SC.buildOfflineHtml({ form: 'B', startLevel: 5, mode }).html;
      const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
      expect(scripts).toHaveLength(1);
      expect(() => new Function(scripts[0])).not.toThrow();
      expect(VERIFY.verifyPacket(html).result).toBe('closed');
    }
  });
});

// ---------------------------------------------------------------------------------------------------------------
// 4. Sound Skills Check content
// ---------------------------------------------------------------------------------------------------------------
describe('Sound Skills Check content: the answer does not stand out', () => {
  const FORMS = ['A', 'B', 'C'];
  // The CMU Pronouncing Dictionary (general American), stress marks left out: word -> its sounds.
  const wanted = new Set();
  FORMS.forEach((f) => [5, 6].forEach((lvl) => SC.formItems(f, lvl).forEach((it) => { wanted.add(it.word); wanted.add(it.answer); })));
  const SOUNDS = {};
  for (const line of read('data/vendor/cmudict/cmudict.dict').split('\n')) {
    const at = line.indexOf(' '); // allow-raw-slice: guarded by at > 0 on next line
    const word = at > 0 ? line.slice(0, at) : '';
    if (wanted.has(word)) SOUNDS[word] = line.slice(at + 1).replace(/#.*$/, '').trim().split(/\s+/).map((p) => p.replace(/\d/g, ''));
  }
  const COMMON = new Set(read('data/syllables/en_common_words.txt').split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter(Boolean));
  const ARPA = { s: 'S', k: 'K', f: 'F', t: 'T', d: 'D', g: 'G', p: 'P', b: 'B' };
  const deletions = FORMS.flatMap((f) => SC.formItems(f, 6));

  it('"say it without": the right answer is never the only choice that is not a word', () => {
    expect(deletions).toHaveLength(12);
    for (const it of deletions) {
      const notWords = it.choices.filter((c) => !COMMON.has(c));
      expect(notWords.length === 1 && notWords[0] === it.answer, it.id + ' ' + it.choices.join(',')).toBe(false);
      expect(COMMON.has(it.answer), it.id + ' ' + it.answer).toBe(true);
    }
    // The six that were so (the answers rog, fass, lat, lam, rin, han): every choice is now a common word.
    // B6-3 was "drum" without /d/ = "rum", a drink: now "bring" without /b/ = "ring".
    // 2026-11-29, slot plan (see the comment above FORMS): A6-4 felt -> fell, B6-2 plot -> lot, C6-2 block -> lock.
    const fixed = { 'A6-3': 'rap', 'A6-4': 'fell', 'B6-2': 'lot', 'B6-3': 'ring', 'B6-4': 'bell', 'C6-2': 'lock', 'C6-4': 'shell' };
    for (const it of deletions.filter((x) => fixed[x.id])) {
      expect(it.answer, it.id).toBe(fixed[it.id]);
      it.choices.forEach((c) => expect(COMMON.has(c), it.id + ' ' + c).toBe(true));
      expect(new Set(it.choices).size).toBe(4);
    }
    const all = deletions.flatMap((it) => it.choices);
    for (const gone of ['rog', 'fass', 'lat', 'lam', 'rin', 'han', 'rum', 'dum']) expect(all).not.toContain(gone);
  });

  it('"say it without": the answer is the word with that one sound taken out (CMU dictionary)', () => {
    for (const it of deletions) {
      const m = /^Say "([a-z]+)" without \/([a-z])\/\.$/.exec(it.prompt);
      expect(m, it.id + ' ' + it.prompt).toBeTruthy();
      expect(m[1]).toBe(it.word);
      const whole = SOUNDS[it.word], left = SOUNDS[it.answer], out = ARPA[m[2]];
      expect(whole && left && out, it.id).toBeTruthy();
      // The sound is in the word once, so the prompt can mean only one thing.
      expect(whole.filter((p) => p === out), it.id).toHaveLength(1);
      expect(whole.filter((p) => p !== out), it.id).toEqual(left);
    }
  });

  it('"how many sounds": the answers are 2 and 3 in every form (the forms stay parallel), and each is the true count', () => {
    const counting = FORMS.map((f) => SC.formItems(f, 5).filter((it) => /^How many sounds are in /.test(it.prompt)));
    counting.forEach((pair) => {
      expect(pair).toHaveLength(2);
      expect(pair[0].answer).not.toBe(pair[1].answer);
      // Parallel forms: Form A, B and C ask the same counts, so a student's results on two forms can be compared.
      expect(pair.map((it) => it.answer).sort()).toEqual(['2', '3']);
    });
    const flat = counting.flat();
    expect([...new Set(flat.map((it) => it.answer))].sort()).toEqual(['2', '3']);
    for (const it of flat) {
      expect(it.prompt).toBe('How many sounds are in "' + it.word + '"?');
      expect(SOUNDS[it.word], it.id + ' ' + it.word).toBeTruthy();
      expect(String(SOUNDS[it.word].length), it.id + ' ' + it.word).toBe(it.answer);
      expect(it.choices).toContain(it.answer);
      expect(new Set(it.choices).size).toBe(4);
      // Counting the letters does not give the answer, and the number of letters is one of the choices.
      expect(it.word.length, it.id).not.toBe(Number(it.answer));
      expect(it.choices).toContain(String(it.word.length));
    }
  });
});
