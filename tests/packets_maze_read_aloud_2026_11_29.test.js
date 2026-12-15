// Maze read aloud, practice files only (approved 2026-11-29). The maker can turn on one Read aloud button at the
// current blank: the sentence of that blank (a recording made ahead of time, else the device voice), then the three
// choices in their order on screen. Off by default; a check never gets it; a practice file without it is unchanged.
// Stand-in recordings only (fake MP3 data addresses); nothing is recorded here.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const maze = require(path.join(ROOT, 'packet_maze_builder.js'));
const verifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const read = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const PASSAGE = [
  'Morning dew sparkles on the meadow grass before sunrise.',
  'Small rabbits hop quietly across the damp clover while birds sing from wooden fence posts.',
  'Soon warm sunlight dries the soft leaves and bright butterflies drift between tall yellow flowers near the garden gate.',
].join(' ');

// A stand-in MP3 data address of about `chars` characters that says which clip it is.
function fakeClip(tag, chars = 400) {
  const bytes = Math.max(3, Math.floor((chars - 23) * 3 / 4));
  return 'data:audio/mpeg;base64,' + Buffer.from(('#' + tag + '#').padEnd(bytes, 'x')).toString('base64');
}
function tagOf(uri) {
  const m = /#([^#]+)#/.exec(Buffer.from(String(uri).split(',')[1] || '', 'base64').toString('latin1'));
  return m ? m[1] : '?';
}
function standIns(input, { skipSentences = [], skipWords = [], sentenceChars, wordChars } = {}) {
  const sentences = {}, words = {};
  maze.readAloudTexts(input).forEach((t, i) => { if (!skipSentences.includes(i)) sentences[t] = fakeClip('s' + i, sentenceChars); });
  maze.readAloudWords(input).forEach((w) => { if (!skipWords.includes(w)) words[w] = fakeClip('w:' + w, wordChars); });
  return { sentences, words };
}

// The student file in a DOM: a stand-in player that records what it is given, and (optionally) a device voice.
function bootFile(html, { voices = null } = {}) {
  const played = [];
  const spoken = [];
  let audio = null;
  const dom = new JSDOM(html, {
    url: 'https://packets.local/maze-practice.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      win.Audio = class FakeAudio {
        constructor() { this._src = ''; this.currentTime = 0; this.duration = 1; this.paused = true; audio = this; }
        get src() { return this._src; }
        set src(v) { this._src = v; this.currentTime = 0; }
        play() { played.push(tagOf(this._src)); this.paused = false; return Promise.resolve(); }
        pause() { this.paused = true; }
      };
      win.URL.createObjectURL = () => 'blob:x';
      win.URL.revokeObjectURL = () => {};
      if (voices) {
        win.SpeechSynthesisUtterance = function (text) { this.text = text; };
        win.speechSynthesis = {
          speaking: false, pending: false,
          getVoices: () => voices,
          speak(u) { spoken.push(u.text); setTimeout(() => { if (u.onstart) u.onstart(); setTimeout(() => { if (u.onend) u.onend(); }, 20); }, 10); },
          cancel() {},
          addEventListener() {}, removeEventListener() {},
        };
      }
    },
  });
  const win = dom.window, doc = win.document;
  const state = () => {
    for (let i = 0; i < win.localStorage.length; i++) {
      const k = win.localStorage.key(i);
      if (/^alloflow-take-home:/.test(k)) return JSON.parse(win.localStorage.getItem(k));
    }
    return null;
  };
  return {
    win, doc, played, spoken, state,
    audio: () => audio,
    // The player's clip has started (time moves on), then ends.
    startClip() { audio.currentTime = 0.3; if (audio.ontimeupdate) audio.ontimeupdate(); },
    endClip() { audio.currentTime = 0.9; if (audio.onended) audio.onended(); },
    button: () => doc.querySelector('[data-mz-read-aloud]'),
    marked: () => [...doc.querySelectorAll('[data-mz-choice]')].map((b) => b.getAttribute('data-hearing')),
    supports: (i) => ((state() || {}).items || [])[i]?.supports || {},
    start(name = 'Robin5') {
      const inp = doc.getElementById('learner-name');
      if (inp) inp.value = name;
      doc.querySelector('button.primary').click();
    },
  };
}

function practice(input, extra = {}) {
  return maze.buildMazePacket(Object.assign({ title: 'Meadow Practice', mode: 'practice', loader }, input, extra));
}

describe('readAloudTexts: the sentences to record', () => {
  it('writes every blank of a sentence as ___, never a choice, once per sentence, the same way each time', () => {
    let sentences = 0, blanks = 0;
    for (const p of maze.passages()) {
      const input = { passage: p.passage, everyN: p.everyN };
      const texts = maze.readAloudTexts(input);
      expect(maze.readAloudTexts(input), p.id).toEqual(texts);
      expect(new Set(texts).size, p.id + ' no repeats').toBe(texts.length);
      const plan = maze.readAloudPlan(input);
      const gen = maze.generateMaze(p.passage, { everyN: p.everyN });
      expect(plan.blanks).toHaveLength(gen.items.length);
      const flat = p.passage.replace(/\s+/g, ' ').trim();
      let underscores = 0;
      for (const t of texts) {
        expect(t, p.id).toBe(t.replace(/\s+/g, ' ').trim());
        expect(t.match(/_+/g).every((run) => run === '___'), t).toBe(true);
        underscores += t.match(/___/g).length;
        // Putting each blank's answer back, in order, gives the passage's own words: the blanks are where the answers
        // are, and no answer stands in a blank.
        const mine = plan.blanks.filter((b) => b.sentence === t).map((b) => gen.items[plan.blanks.indexOf(b)].answer);
        expect(t.match(/___/g).length, t).toBe(mine.length);
        let k = 0;
        expect(flat, t).toContain(t.replace(/___/g, () => mine[k++]));
      }
      expect(underscores, p.id + ' every blank in exactly one sentence').toBe(gen.items.length);
      sentences += texts.length;
      blanks += gen.items.length;
    }
    expect(sentences).toBeGreaterThan(4000);
    expect(blanks).toBeGreaterThan(10000);
  });

  it('takes the maker\'s generated blanks as they are, and lists every choice word in lower case once', () => {
    const gen = maze.generateMaze(PASSAGE, { everyN: 7 });
    expect(maze.readAloudTexts({ generated: gen })).toEqual(maze.readAloudTexts({ passage: PASSAGE, everyN: 7 }));
    const words = maze.readAloudWords({ generated: gen });
    const want = [...new Set(gen.items.flatMap((it) => it.choices.map((c) => c.toLowerCase())))];
    expect(words).toEqual(want);
    // The first sentence never has a blank, so it is never recorded.
    const texts = maze.readAloudTexts({ passage: PASSAGE, everyN: 7 });
    expect(texts.every((t) => t.includes('___'))).toBe(true);
    expect(texts.some((t) => t.startsWith('Morning dew'))).toBe(false);
  });
});

describe('what the file carries', () => {
  const input = { passage: PASSAGE, everyN: 7 };
  const clips = standIns(input);

  it('a check ignores read aloud entirely: the same bytes with or without it', () => {
    for (const extra of [{}, { untimed: true, includeWarmup: false }]) {
      const plain = maze.buildMazePacket(Object.assign({ title: 'Meadow Check', mode: 'probe', loader, passage: PASSAGE }, extra));
      const asked = maze.buildMazePacket(Object.assign({ title: 'Meadow Check', mode: 'probe', loader, passage: PASSAGE, readAloud: clips }, extra));
      expect(asked.html).toBe(plain.html);
      expect(asked.readAloud).toBeUndefined();
      // 2026-12-07: every file's CSS now names [data-mz-read-aloud] (forced-colors rule, 2026-12-07), so the bare name
      // can no longer tell the files apart. The button's own code ('data-mz-read-aloud': in the renderer) still does.
      expect(asked.html).not.toContain("'data-mz-read-aloud':");
    }
  });

  it('a practice file without it is what it was: the same renderer, no recordings, no device voice', () => {
    const plain = practice(input);
    for (const off of [undefined, null, false, 'yes', []]) expect(practice(input, { readAloud: off }).html).toBe(plain.html);
    expect(plain.html).toContain('"maze_reading":function renderMazeReading(');
    expect(plain.html).not.toContain("'data-mz-read-aloud':");
    expect(plain.html).not.toContain('kit.deviceVoice=');
    const lesson = verifyCore.readParts(plain.html).lesson;
    expect(lesson.audio).toEqual({});
    expect(lesson.mazeMeta.readAloud).toBeUndefined();
    expect(lesson.blocks[0].items.some((it) => 'say' in it || 'choiceAudio' in it)).toBe(false);
    expect(plain.readAloud).toBeUndefined();
    expect(maze.readMazePacket(plain.html, verifyCore).readAloud).toBe(false);
  });

  it('a practice file with it: each blank names its sentence and clips; no device voice when every sentence is recorded', () => {
    const on = practice(input, { readAloud: clips });
    const lesson = verifyCore.readParts(on.html).lesson;
    const texts = maze.readAloudTexts(input);
    const items = lesson.blocks[0].items;
    for (const it of items) {
      expect(texts).toContain(it.say);
      expect(lesson.audio[it.sayAudio]).toBe(clips.sentences[it.say]);
      expect(it.choiceAudio.map((id) => tagOf(lesson.audio[id]))).toEqual(it.choices.map((c) => 'w:' + c.toLowerCase()));
    }
    expect(on.html).not.toContain('kit.deviceVoice=');
    expect(on.readAloud).toMatchObject({ sentences: texts.length, recorded: texts.length, deviceVoice: false });
    expect(on.readAloud.clipBytes).toBeGreaterThan(0);
    expect(maze.readMazePacket(on.html, verifyCore).readAloud).toBe(true);
    expect(verifyCore.verifyPacket(on.html).result).toBe('closed');
  });
});

describe('the student file', () => {
  const input = { passage: PASSAGE, everyN: 7 };
  const gen = maze.generateMaze(PASSAGE, { everyN: 7 });

  it('reads the sentence, then the three choices in their order on screen, and stops on a second press', async () => {
    const built = practice(input, { readAloud: standIns(input) });
    const app = bootFile(built.html);
    app.start();
    const btn = app.button();
    expect(btn).toBeTruthy();
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.textContent).toBe('Read aloud');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    // At the current blank: below the passage, above the keyboard tip.
    const row = btn.closest('[data-mz-read-row]');
    // 2026-12-13 (311a3ff572): a practice file keeps its retry cue for a missed blank between the two. It is
    // hidden until a miss, so the button still shows directly below the passage.
    const cue = row.previousElementSibling;
    expect([cue.matches('[data-maze-context-cue]'), cue.hidden]).toEqual([true, true]);
    expect(cue.previousElementSibling.matches('.mz-passage')).toBe(true);
    expect(row.nextElementSibling.matches('.mz-hint')).toBe(true);

    const texts = maze.readAloudTexts(input);
    const plan = maze.readAloudPlan(input);
    const s0 = 's' + texts.indexOf(plan.blanks[0].sentence);
    const onScreen = [...app.doc.querySelectorAll('[data-mz-choice]')].map((b) => 'w:' + b.getAttribute('data-mz-word').toLowerCase());
    expect(onScreen.map((t) => t.slice(2))).toEqual(gen.items[0].choices.map((c) => c.toLowerCase()));

    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent).toBe('Stop reading');
    expect(app.played).toEqual([s0]);
    await wait(120);
    expect(app.supports(0).readAloud, 'not counted before the sound is heard').toBeUndefined();
    app.startClip();
    await wait(150);
    expect(app.supports(0).readAloud).toBe(1);
    app.endClip();
    for (let i = 0; i < 3; i++) {
      await wait(520);
      expect(app.marked(), 'choice ' + (i + 1) + ' outlined').toEqual([0, 1, 2].map((j) => (j === i ? String(i + 1) : null)));
      expect(app.played.at(-1)).toBe(onScreen[i]);
      expect(app.doc.querySelector('[data-mz-read-now]').textContent).toBe('Choice ' + (i + 1) + ' of 3');
      app.endClip();
    }
    await wait(520);
    expect(app.played).toEqual([s0, ...onScreen]);
    expect(app.marked()).toEqual([null, null, null]);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toBe('Read aloud');
    expect(app.supports(0).readAloud).toBe(1);

    // Pressed and stopped before anything was heard: not counted.
    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toBe('Read aloud');
    await wait(150);
    expect(app.supports(0).readAloud).toBe(1);

    // Heard again, then stopped part way through the choices: counted once more, outline gone.
    btn.click();
    app.startClip();
    app.endClip();
    await wait(520);
    expect(app.marked()[0]).toBe('1');
    btn.click();
    expect(app.marked()).toEqual([null, null, null]);
    const count = app.played.length;
    await wait(700);
    expect(app.played).toHaveLength(count);
    expect(app.supports(0).readAloud).toBe(2);
  });

  it('a choice picked or the next blank stops it, and the next blank has its own button', async () => {
    const built = practice(input, { readAloud: standIns(input) });
    const app = bootFile(built.html);
    app.start();
    app.button().click();
    app.startClip();
    await wait(150);
    expect(app.button().getAttribute('aria-pressed')).toBe('true');
    app.doc.querySelector(`[data-mz-word="${gen.items[0].answer}"]`).click();
    expect(app.button().getAttribute('aria-pressed')).toBe('false');
    // Read again after answering, then go on: the reading ends with the screen.
    app.button().click();
    app.startClip();
    await wait(150);
    const first = app.button();
    app.doc.querySelector('[data-next]').click();
    expect(first.getAttribute('aria-pressed')).toBe('false');
    const count = app.played.length;
    await wait(700);
    expect(app.played).toHaveLength(count);
    expect(app.button()).not.toBe(first);
    expect(app.button().getAttribute('aria-pressed')).toBe('false');
    expect(app.supports(0).readAloud).toBe(2);
    expect(app.supports(1).readAloud).toBeUndefined();
    // The keys 1, 2, 3 and Esc stop it too.
    app.button().click();
    app.doc.dispatchEvent(new app.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(app.button().getAttribute('aria-pressed')).toBe('false');
  });

  it('a choice word with no recording is outlined and skipped', async () => {
    const skip = gen.items[0].choices[1].toLowerCase();
    const built = practice(input, { readAloud: standIns(input, { skipWords: [skip] }) });
    const app = bootFile(built.html);
    app.start();
    app.button().click();
    app.startClip();
    app.endClip();
    await wait(520);
    app.endClip();
    await wait(520);
    expect(app.marked()).toEqual([null, '2', null]);
    expect(app.played.at(-1)).toBe('w:' + gen.items[0].choices[0].toLowerCase());
    await wait(800);
    expect(app.marked()).toEqual([null, null, '3']);
    expect(app.played.at(-1)).toBe('w:' + gen.items[0].choices[2].toLowerCase());
  });

  it('a sentence with no recording is read by the device voice, which the file then carries; "blank" is said, no answer', async () => {
    const plan = maze.readAloudPlan(input);
    const texts = maze.readAloudTexts(input);
    const first = texts.indexOf(plan.blanks[0].sentence);
    const built = practice(input, { readAloud: standIns(input, { skipSentences: [first] }) });
    expect(built.html).toContain('kit.deviceVoice=');
    expect(built.readAloud).toMatchObject({ recorded: texts.length - 1, deviceVoice: true });
    expect(verifyCore.readParts(built.html).manifest.speech).toMatchObject({ engine: 'speechSynthesis', localOnly: true });

    const app = bootFile(built.html, { voices: [{ name: 'Test', lang: 'en-US', localService: true }] });
    app.start();
    app.button().click();
    expect(app.spoken).toHaveLength(1);
    expect(app.spoken[0]).toContain('... blank...');
    expect(app.spoken[0]).not.toContain('___');
    expect(app.spoken[0]).not.toMatch(new RegExp('\\b' + gen.items[0].answer + '\\b'));
    expect(app.played).toEqual([]);
    await wait(80);
    expect(app.supports(0).readAloud).toBe(1);
    await wait(520);
    expect(app.marked()[0]).toBe('1');
    expect(app.played).toEqual(['w:' + gen.items[0].choices[0].toLowerCase()]);
  });

  it('no recording and no voice on the device: the player\'s "did not play" note, nothing counted', async () => {
    const plan = maze.readAloudPlan(input);
    const texts = maze.readAloudTexts(input);
    const built = practice(input, { readAloud: standIns(input, { skipSentences: [texts.indexOf(plan.blanks[0].sentence)] }) });
    const app = bootFile(built.html, { voices: [] });
    app.start();
    app.button().click();
    await wait(60);
    expect(app.button().getAttribute('aria-pressed')).toBe('false');
    const note = app.doc.querySelector('[data-sound-failed]');
    expect(note).toBeTruthy();
    expect(note.textContent).toContain('That sound did not play');
    expect(app.supports(0).readAloud).toBeUndefined();
    expect(app.played).toEqual([]);
  });

  it('a slower voice speed in the reading tools is counted once per press, as slowAudio', async () => {
    const built = practice(input, { readAloud: standIns(input) });
    const app = bootFile(built.html);
    app.start();
    const slower = app.doc.querySelector('[data-tool="speed-1"]');
    expect(slower, 'the voice speed tool is in the file').toBeTruthy();
    slower.click();
    app.button().click();
    app.startClip();
    await wait(150);
    app.endClip();
    for (let i = 0; i < 3; i++) { await wait(520); app.endClip(); }
    await wait(520);
    expect(app.supports(0).readAloud).toBe(1);
    expect(app.supports(0).slowAudio).toBe(1);
    expect(app.audio().playbackRate).toBeLessThan(1);
  });
});

describe('the maker page', () => {
  const SCRIPTS = ['packets-page.js', 'word_sounds_wordlist_en.js', 'word_sounds_take_home_loader.js', 'packet_maze_builder.js', 'packets_station_bilingual.js',
    'packets_qr_crypto.js', 'packets_verify_core.js', 'packets_handoff.js', 'packets_zip.js', 'packets-maze.js'];

  async function mount(storage) {
    const dom = new JSDOM(read('packets-maze.html'), { url: 'https://packets.local/packets-maze.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const win = dom.window, doc = win.document;
    const blobs = [];
    win.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:maze-' + blobs.length; };
    win.URL.revokeObjectURL = () => {};
    if (storage) for (const [k, v] of Object.entries(storage)) win.localStorage.setItem(k, v);
    const asked = { texts: [], words: [] };
    // A stand-in for packets_vocab_media.js: the first two sentences and every word have a recording.
    win.AlloVocabMedia = {
      meaningClips: (texts) => { asked.texts.push(texts.slice()); return Promise.resolve(Object.fromEntries(texts.slice(0, 2).map((t, i) => [t, fakeClip('s' + i, 15000)]))); },
      clips: (words) => { asked.words.push(words.slice()); return Promise.resolve(Object.fromEntries(words.map((w) => [w, fakeClip('w:' + w, 6000)]))); },
    };
    for (const s of SCRIPTS) vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
    // The page starts once, on the document's own DOMContentLoaded (a second, hand-sent one would start it twice).
    if (doc.readyState === 'loading') await new Promise((r) => doc.addEventListener('DOMContentLoaded', r));
    const $ = (id) => doc.getElementById(id);
    const mode = (v) => { const r = doc.querySelector(`input[name="mode"][value="${v}"]`); r.checked = true; r.dispatchEvent(new win.Event('change', { bubbles: true })); };
    return { win, doc, $, mode, blobs, asked };
  }

  it('the page loads the recordings helper, may fetch from this site only, and says so', () => {
    const html = read('packets-maze.html');
    const doc = new JSDOM(html).window.document;
    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(csp).toContain("connect-src 'self'");
    expect(csp).not.toMatch(/https?:/);
    const srcs = [...doc.querySelectorAll('script')].map((s) => s.getAttribute('src'));
    expect(srcs).toContain('packets_vocab_media.js');
    expect(srcs.indexOf('packets_vocab_media.js')).toBeLessThan(srcs.indexOf('packets-maze.js'));
    // merge 2026-11-29: 12, with packets_check_directions.js (bundle 0011, Hear the directions on a Maze check).
    expect(srcs).toHaveLength(12);
    expect(doc.getElementById('file-count').textContent).toBe('seventeen');
    expect(doc.querySelector('.proof-body').textContent).toContain('three stylesheets, twelve scripts, and the icon');
    for (const s of srcs) expect(fs.existsSync(path.join(ROOT, s)), s).toBe(true);
  });

  it('the box shows only for practice, starts off, is not kept, and its line says how many sentences have a recording', async () => {
    const m = await mount();
    const box = m.$('f-read-aloud');
    expect(box).toBeTruthy();
    expect(box.checked).toBe(false);
    expect(m.$('practice-opts').hidden).toBe(true); // check mode is the page's first mode
    expect(box.closest('label').textContent.trim()).toBe('Students can hear each sentence and its choices read aloud');
    expect(m.$('read-aloud-hint').textContent).toBe('Off unless you turn it on. A recorded voice reads the sentence with the blank, then the three choices. Results show when a student used it.');
    m.mode('practice');
    expect(m.$('practice-opts').hidden).toBe(false);
    expect(box.checked).toBe(false);
    expect(m.$('read-aloud-said').textContent).toBe('');
    box.checked = true;
    box.dispatchEvent(new m.win.Event('change', { bubbles: true }));
    await wait(20);
    const n = m.asked.texts[0].length;
    expect(n).toBeGreaterThan(2);
    expect(m.$('read-aloud-said').textContent).toBe(`Recorded voice for 2 of ${n} sentences. The rest use the voice built into the student's device, where it has one.`);
    // What was looked up is the builder's own list for the passage on the page.
    const st = m.win.AlloMazePrint.getState();
    expect(m.asked.texts[0]).toEqual(maze.readAloudTexts({ generated: maze.generateMaze(st.passage, { everyN: st.everyN, wordlist: m.win.createWordSoundsWordlist(), overrides: st.overrides }) }));
    const kept = JSON.parse(m.win.localStorage.getItem('alloflow-packets-maze/1'));
    expect(kept.mode).toBe('practice');
    expect('readAloud' in kept).toBe(false);

    // Step 3: the file has read aloud, and the size line says what the recordings add.
    m.$('next-1').click();
    m.$('next-2').click();
    await wait(30);
    expect(m.$('summary').hidden).toBe(false);
    expect(m.$('summary-facts').textContent).toMatch(/; the read-aloud recordings are \d+ KB of it\)/);
    expect(m.$('summary-rows').textContent).toContain(`Recorded voice for 2 of ${n} sentences`);
    const file = await m.blobs.at(-1).text();
    expect(file).toContain("'data-mz-read-aloud':");
    expect(file).toContain('kit.deviceVoice=');

    // Check mode: hidden, and the file has none.
    m.$('back-3').click();
    m.$('back-2').click();
    m.mode('probe');
    expect(m.$('practice-opts').hidden).toBe(true);
    m.$('next-1').click();
    m.$('next-2').click();
    await wait(30);
    const check = await m.blobs.at(-1).text();
    expect(check).not.toContain("'data-mz-read-aloud':");
    expect(m.$('summary-rows').textContent).not.toContain('Recorded voice');

    // A new visit with the same saved settings: practice, box off.
    const again = await mount({ 'alloflow-packets-maze/1': JSON.stringify(Object.assign({}, kept, { readAloud: true })) });
    expect(again.doc.querySelector('input[name="mode"][value="practice"]').checked).toBe(true);
    expect(again.$('f-read-aloud').checked).toBe(false);
  });
});
