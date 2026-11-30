// @vitest-environment jsdom
// 2026-11-30: recordings made ahead of time (Kokoro) for
//   A. the vocabulary check's Get ready lines ("Hear the directions") and the Adaptive Word Reading Check's printed
//      instruction lines (played in student mode; the word's own timing untouched);
//   B. the shared Read aloud (takeHomeReadAloud): a file may carry recordings keyed by the words on screen. When every
//      piece of the screen has one they play in order; otherwise the device voice reads the whole screen, as before.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const cat = require(path.join(ROOT, 'packet_cat_builder.js'));
const vocab = require(path.join(ROOT, 'packet_vocab_builder.js'));
const life = require(path.join(ROOT, 'packet_life_skills_builder.js'));
const directions = require(path.join(ROOT, 'packets_check_directions.js'));

const LOCAL_VOICE = { name: 'Local English', lang: 'en-US', localService: true };
const tick = () => new Promise((r) => setTimeout(r, 0));
const uri = (n) => 'data:audio/mpeg;base64,QUFB' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[n % 26];

function speechMock(voices) {
  const spoken = [];
  const synth = {
    speaking: false, pending: false, voices: voices || [LOCAL_VOICE],
    getVoices() { return synth.voices; }, speak(u) { spoken.push(u.text); }, cancel() {},
    addEventListener() {}, removeEventListener() {},
  };
  return { synth, spoken, Utterance: class { constructor(text) { this.text = String(text || ''); } } };
}
// An Audio stand-in: each new Audio() is kept; play() resolves; end(i) "finishes" clip i.
function audioMock() {
  const made = [];
  const Audio = function () { made.push(this); this.paused = true; this.pause = () => { this.paused = true; }; this.play = () => { this.paused = false; return Promise.resolve(); }; };
  return { Audio, made, srcs: () => made.map((a) => a.src) };
}

// ---------------------------------------------------------------------------------------------------------------
describe('takeHomeReadAloud with recordings (B)', () => {
  const run = ({ options, clips, voices, html } = {}) => {
    const dom = new JSDOM(html || '<!doctype html><html lang="en"><body><div id="app"><div id="root"><p data-q>Which one is a mammal?</p><button data-c>A whale</button><button data-c>A shark</button><button id="other" data-stop-audio>Stop audio</button></div></div></body></html>', { pretendToBeVisual: true });
    const win = dom.window, doc = win.document;
    const speech = speechMock(voices);
    win.speechSynthesis = speech.synth;
    win.SpeechSynthesisUtterance = speech.Utterance;
    const audio = audioMock();
    win.Audio = audio.Audio;
    const el = (tag, attrs, children) => {
      const node = doc.createElement(tag);
      Object.keys(attrs || {}).forEach((k) => {
        if (k === 'on') Object.keys(attrs.on).forEach((ev) => node.addEventListener(ev, attrs.on[ev]));
        else if (k === 'text') node.textContent = attrs.text;
        else if (k === 'hidden') node.hidden = !!attrs.hidden;
        else node.setAttribute(k, attrs[k]);
      });
      (children || []).forEach((c) => { if (c) node.appendChild(c); });
      return node;
    };
    const support = [];
    const ctx = { root: doc.getElementById('root'), L: {}, el, support: (k) => support.push(k), announce() {} };
    const handle = loader._readAloud(ctx, loader._deviceVoice, Object.assign({
      getParts: () => ['Which one is a mammal?', 'Pick one'],
      getText: () => 'Which one is a mammal? Pick one.',
      getChoices: () => ['A whale', 'A shark'],
    }, options || {}), clips);
    const btn = doc.querySelector('[data-read-aloud-btn]');
    return { dom, win, doc, speech, audio, support, handle, btn };
  };
  const FULL = { 'Which one is a mammal?': uri(1), 'Pick one': uri(2), 'Choice 1 of 2': uri(3), 'A whale': uri(4), 'Choice 2 of 2': uri(5), 'A shark': uri(6) };

  it('plays every piece in order, outlines each as it plays, counts the reading once, and frees the button at the end', async () => {
    const t = run({ clips: FULL });
    t.btn.click();
    expect(t.speech.spoken).toEqual([]);
    expect(t.btn.getAttribute('aria-pressed')).toBe('true');
    const order = [uri(1), uri(2), uri(3), uri(4), uri(5), uri(6)];
    for (let i = 0; i < order.length; i++) {
      expect(t.audio.made[i].src).toBe(order[i]);
      if (i === 0) expect(t.doc.querySelector('[data-q]').hasAttribute('data-read-aloud-now')).toBe(true);
      if (i === 2 || i === 3) expect(t.doc.querySelectorAll('[data-c]')[0].hasAttribute('data-read-aloud-now')).toBe(true);
      await tick();
      t.audio.made[i].onended();
      await new Promise((r) => setTimeout(r, 330));
    }
    expect(t.audio.made).toHaveLength(6);
    expect(t.support).toEqual(['readAloud']);
    expect(t.btn.getAttribute('aria-pressed')).toBe('false');
    expect(t.doc.querySelector('[data-read-aloud-now]')).toBe(null);
    t.dom.window.close();
  });

  it('stops the recordings on Stop reading, Escape, a stop-audio button and when the screen goes (handle.stop)', async () => {
    for (const how of ['button', 'escape', 'stopaudio', 'handle']) {
      const t = run({ clips: FULL });
      t.btn.click();
      await tick();
      const a = t.audio.made[0];
      if (how === 'button') t.btn.click();
      if (how === 'escape') t.doc.dispatchEvent(new t.win.KeyboardEvent('keydown', { key: 'Escape' }));
      if (how === 'stopaudio') t.doc.getElementById('other').click();
      if (how === 'handle') t.handle.stop();
      expect(a.paused).toBe(true);
      expect(t.btn.getAttribute('aria-pressed')).toBe('false');
      expect(t.doc.querySelector('[data-read-aloud-now]')).toBe(null);
      if (a.onended) a.onended();
      await new Promise((r) => setTimeout(r, 350));
      expect(t.audio.made).toHaveLength(1);
      t.dom.window.close();
    }
  });

  it('reads the WHOLE screen with the device voice when any piece has no recording (never two voices in one reading)', () => {
    const some = Object.assign({}, FULL);
    delete some['A shark'];
    const t = run({ clips: some });
    t.btn.click();
    expect(t.audio.made).toHaveLength(0);
    expect(t.speech.spoken).toEqual(['Which one is a mammal? Pick one. Choice 1 of 2: A whale. Choice 2 of 2: A shark.']);
    t.dom.window.close();
  });

  it('without recordings it reads exactly as before, and parts that do not join to getText are one piece', () => {
    const t = run({});
    t.btn.click();
    expect(t.audio.made).toHaveLength(0);
    expect(t.speech.spoken).toEqual(['Which one is a mammal? Pick one. Choice 1 of 2: A whale. Choice 2 of 2: A shark.']);
    t.dom.window.close();
    const u = run({ clips: FULL, options: { getParts: () => ['Something else'] } });
    u.btn.click();
    expect(u.audio.made).toHaveLength(0);
    expect(u.speech.spoken).toHaveLength(1);
    u.dom.window.close();
  });

  it('shows the button on a device with no voice when the screen has every recording, and not otherwise', () => {
    const t = run({ clips: FULL, voices: [] });
    expect(t.btn.hidden).toBe(false);
    t.btn.click();
    expect(t.audio.made).toHaveLength(1);
    t.dom.window.close();
    const u = run({ clips: { 'A whale': uri(1) }, voices: [] });
    expect(u.btn.hidden).toBe(true);
    u.dom.window.close();
  });

  it('a recording that does not play ends the reading with the note, and is not finished by the device voice', async () => {
    const t = run({ clips: FULL });
    t.btn.click();
    await tick();
    t.audio.made[0].onerror();
    expect(t.btn.getAttribute('aria-pressed')).toBe('false');
    expect(t.doc.querySelector('[data-read-aloud-failed]').hidden).toBe(false);
    expect(t.speech.spoken).toEqual([]);
    t.dom.window.close();
  });

  it('keys: spaces made single, the last full stop or colon left off; the player\'s copy is the same rule', () => {
    expect(loader.readAloudClipKey('  Wash  your hands. ')).toBe('Wash your hands');
    expect(loader.readAloudClipKey('Choice 1 of 3:')).toBe('Choice 1 of 3');
    expect(loader.readAloudClipKey('Is it safe?')).toBe('Is it safe?');
    expect(String(loader._readAloud)).toContain("var clipKey = function (s) { return clean(s).replace(/[.:]$/, '').trim(); };");
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe('pickReadAloudClips and the maker files (B)', () => {
  const store = { clips: { 'Wash your hands': uri(1), 'Choice 1 of 3': uri(2), 'Choice 1 of 9': uri(3), 'Sign: EXIT': uri(4), 'Fly to the moon': uri(5), 'Less than': uri(6) },
    modes: { 'Less than': 'p' }, glue: ['Sign'] };
  it('carries a recording only when the file could say it, never a practice-only one in a check, in sorted order', () => {
    const lesson = { blocks: [{ activity: 'x', items: [{ prompt: 'Wash your hands', signTitle: 'EXIT', choices: ['a', 'b', 'c'] }] }] };
    const picked = loader.pickReadAloudClips(lesson, { hear_all_now: 'Choice {n} of {total}', x: 'less than' }, store, true);
    expect(Object.keys(picked)).toEqual(['Choice 1 of 3', 'Sign: EXIT', 'Wash your hands']);
    const practice = loader.pickReadAloudClips(lesson, { x: 'less than' }, store, false);
    expect(Object.keys(practice)).toContain('Less than');
    expect(loader.pickReadAloudClips(lesson, {}, null, false)).toBe(null);
  });

  it('a Life Skills file made with no recordings is the file made before (no map, device voice)', () => {
    const a = life.buildLifeSkillsPacket({ loader, starterId: 'ls_money_change', activity: 'life_money', mode: 'practice', readAloudClips: false }).html;
    expect(JSON.parse(/\nvar lesson=(.*);\nvar labels=/.exec(a)[1]).readAloudClips).toBe(undefined);
    expect(a).toContain('kit.readAloud=');
    const prev = globalThis.AlloPacketReadAloudClips;
    delete globalThis.AlloPacketReadAloudClips;
    try {
      const b = life.buildLifeSkillsPacket({ loader, starterId: 'ls_money_change', activity: 'life_money', mode: 'practice' }).html;
      expect(b).toBe(a);
    } finally { if (prev) globalThis.AlloPacketReadAloudClips = prev; }
  });

  const FILES = { life_skills: 'packets_read_aloud_life_skills.js', manipulatives: 'packets_read_aloud_manipulatives.js', stem_lab: 'packets_read_aloud_stem_lab.js' };
  const have = Object.values(FILES).every((f) => existsSync(path.join(ROOT, f)));
  const tool = require(path.join(ROOT, 'dev-tools/build_packets_read_aloud_audio.cjs'));

  // Every starter file of each maker, check and practice: every screen is read from the recordings, none by the device.
  for (const id of Object.keys(FILES)) {
    it.skipIf(!have)('every screen of every ' + id.replace(/_/g, ' ') + ' starter file plays recordings (full coverage)', async () => {
      const store2 = require(path.join(ROOT, FILES[id]));
      expect(store2.humanReviewed).toBe(false);
      let screens = 0, files = 0;
      for (const f of tool.MAKERS[id].files()) {
        const built = f.build({ readAloudClips: store2 });
        if (!/kit\.readAloud=/.test(built.html)) continue;
        files++;
        const speech = speechMock();
        const audio = audioMock();
        const dom = new JSDOM(built.html, { url: 'https://packets.local/s.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(win) {
          win.speechSynthesis = speech.synth; win.SpeechSynthesisUtterance = speech.Utterance; win.Audio = audio.Audio;
          win.URL.createObjectURL = () => 'blob:x'; win.URL.revokeObjectURL = () => {};
        } });
        const doc = dom.window.document;
        doc.getElementById('learner-name').value = 'Tester';
        doc.querySelector('#app button.primary').click();
        for (let guard = 0; guard < 40; guard++) {
          const begin = doc.querySelector('[data-check-begin]');
          if (begin) { begin.click(); continue; }
          const btn = doc.querySelector('[data-read-aloud-btn]');
          if (btn) {
            const before = audio.made.length, said = speech.spoken.length;
            btn.click();
            const where = { file: f.name, screen: (doc.querySelector('#app h2') || {}).textContent };
            expect(Object.assign({ deviceVoice: speech.spoken.slice(said)[0] || null }, where)).toEqual(Object.assign({ deviceVoice: null }, where));
            expect(audio.made.length).toBe(before + 1);
            btn.click();
            screens++;
          }
          const skip = doc.querySelector('[data-skip]');
          const next = doc.querySelector('[data-next]');
          if (skip) { await new Promise((r) => setTimeout(r, 270)); skip.click(); }
          else if (next) { next.hidden = false; next.click(); }
          else break;
        }
        dom.window.close();
      }
      expect(files).toBeGreaterThan(5);
      expect(screens).toBeGreaterThan(20);
    }, 240000);
  }
});

// ---------------------------------------------------------------------------------------------------------------
describe('vocabulary check: Hear the directions (A)', () => {
  const fakeLesson = (activity, practiceFirst) => ({ mode: 'probe', timeLimitS: null, blocks: [{ activity, items: [{ id: 's', practice: practiceFirst }, { id: 'a' }] }] });
  const lines = (act) => [loader.CHECK_ADAPTERS[act].labels[act + '_directions'], loader.CHECK_LABELS.check_ready_untimed, loader.CHECK_LABELS.check_ready_one_try];

  it('the five vocabulary directions lines have recordings of exactly their words in packets_check_directions.js', () => {
    ['vocab_blank', 'vocab_meaning', 'vocab_picture', 'vocab_picture_word', 'vocab_word'].forEach((act) => {
      lines(act).forEach((l) => expect(directions.clips[l], l).toMatch(/^data:audio\/mpeg;base64,/));
    });
  });

  it('picks the Get ready screen\'s own three lines; none for a translated line, a missing recording, a timed or a practice file', () => {
    const got = vocab.vocabDirections(fakeLesson('vocab_meaning', true), loader, directions, null);
    expect(got.lines).toEqual(lines('vocab_meaning'));
    expect(got.clips.every((u) => /^data:audio\/mpeg;base64,/.test(u))).toBe(true);
    expect(vocab.vocabDirections(fakeLesson('vocab_meaning', true), loader, directions, { vocab_meaning_directions: 'Lee la palabra.' })).toBe(null);
    const less = { clips: Object.assign({}, directions.clips) };
    delete less.clips[lines('vocab_word')[0]];
    expect(vocab.vocabDirections(fakeLesson('vocab_word', true), loader, less, null)).toBe(null);
    expect(vocab.vocabDirections(Object.assign(fakeLesson('vocab_word'), { timeLimitS: 60 }), loader, directions, null)).toBe(null);
    expect(vocab.vocabDirections(Object.assign(fakeLesson('vocab_word'), { mode: 'practice' }), loader, directions, null)).toBe(null);
  });

  it('a vocabulary check made with the recordings has Hear the directions, which plays its three lines; practice has none', async () => {
    const vbank = require(path.join(ROOT, 'tests/fixtures/packets_vocab_bank_fixture.js'));
    await vbank.load();
    const rows = vocab.draftRows({ words: vocab.parseWords('habitat, predator, prey, cell, bat, adapt').words, bank: vbank });
    const make = (mode) => {
      const lesson = vocab.lessonFromVocab({ loader, rows, types: ['meaning', 'word'], mode });
      return vocab.buildVocabPacket({ lesson, loader, rows, bank: vbank, directions });
    };
    const check = make('check');
    expect(check.manifest.speech.directions.recordings).toBe(3);
    expect(check.manifest.attributions.join(' ')).toContain('Recordings of the directions');
    const plays = [];
    const dom = new JSDOM(check.html, { url: 'https://packets.local/v.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(win) {
      win.Audio = function () { this.pause = () => {}; this.play = () => { plays.push(this.src); if (this.onended) setTimeout(() => this.onended(), 0); return Promise.resolve(); }; };
      win.URL.createObjectURL = () => 'blob:x'; win.URL.revokeObjectURL = () => {};
    } });
    const doc = dom.window.document;
    doc.getElementById('learner-name').value = 'Tester';
    doc.querySelector('#app button.primary').click();
    // The sample questions come first; the Get ready screen follows them.
    for (let i = 0; i < 12 && !doc.querySelector('[data-check-hear]'); i++) {
      const choice = doc.querySelector('#app .card button:not([data-read-aloud-btn])');
      if (choice) choice.click();
      const next = doc.querySelector('[data-next], #app button.primary');
      if (next) next.click();
      await tick();
    }
    const hear = doc.querySelector('[data-check-hear]');
    expect(hear).not.toBe(null);
    hear.click();
    for (let i = 0; i < 10; i++) await tick();
    // The Get ready screen says the directions of the check's first kind of question.
    expect(plays.slice(0, 3)).toEqual(lines(check.lesson.blocks[0].activity).map((l) => directions.clips[l]));
    dom.window.close();
    expect(make('practice').html).not.toContain('data-check-hear');
  });

  it('the vocabulary page loads the recordings and passes them for a check only', () => {
    const html = read('packets-vocab.html');
    expect(html.indexOf('packets_check_directions.js')).toBeGreaterThan(0);
    expect(html.indexOf('packets_check_directions.js')).toBeLessThan(html.indexOf('packet_vocab_builder.js'));
    expect(read('packets-vocab.js')).toContain("if (state.mode === 'check' && window.AlloPacketCheckDirections) packetOpts.directions = window.AlloPacketCheckDirections;");
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe('Adaptive Word Reading Check: recorded instruction lines (A)', () => {
  const pool = JSON.parse(read('packets_cat_pools/pool-04.json'));
  it('every printed instruction line has a recording of exactly its words, and the file and page print those words', () => {
    const say = cat.instructionClips(directions);
    expect(Object.keys(say).sort()).toEqual(['main', 'nosound', 'retry', 'warm']);
    const off = cat.buildOfflineHtml({ pool, startTier: 3, mode: 'student', studentCode: 'Amber Otter', instructions: directions }).html;
    const page = read('packets-cat.js');
    ['main', 'warm', 'retry'].forEach((k) => { expect(off).toContain(cat.INSTRUCTION_LINES[k]); expect(page).toContain(cat.INSTRUCTION_LINES[k]); });
    expect(read('packets-cat.html')).toContain('id="cat-hear-ins"');
    expect(read('packets-cat.html').indexOf('packets_check_directions.js')).toBeLessThan(read('packets-cat.html').indexOf('packet_cat_builder.js'));
  });

  it('an adult-led file and a file made without the recordings have no button and no instruction audio', () => {
    expect(cat.buildOfflineHtml({ pool, startTier: 3, mode: 'adult', instructions: directions }).html).not.toContain('"say":{');
    const plain = cat.buildOfflineHtml({ pool, startTier: 3, mode: 'student' }).html;
    expect(plain).toContain('"say":null');
    expect(cat.instructionClips({ clips: {} })).toBe(null);
  });

  const boot = (off) => {
    let now = 1000000;
    const audios = [];
    const plays = [];
    const saved = [];
    const dom = new JSDOM(off, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(win) {
      win.Date.now = () => now;
      win.Audio = function () { audios.push(this); this.pause = () => {}; this.play = () => { plays.push(this.src); return Promise.resolve(); }; };
      const blobs = new Map();
      win.Blob = function (parts) { this.text = parts.join(''); };
      win.URL.createObjectURL = (b) => { const u = 'blob:' + blobs.size; blobs.set(u, b.text); return u; };
      win.URL.revokeObjectURL = () => {};
      win.__blobs = blobs;
    } });
    const win = dom.window, doc = win.document;
    win.HTMLAnchorElement.prototype.click = function () { if (this.download) saved.push(win.__blobs.get(this.href)); };
    return { dom, win, doc, $: (id) => doc.getElementById(id), audios, plays, saved, advance: (ms) => { now += ms; } };
  };

  it('student mode: the main line plays at Start, then the word; one audio element; the word is still timed from its own end', async () => {
    const say = cat.instructionClips(directions);
    const off = cat.buildOfflineHtml({ pool, startTier: 3, mode: 'student', studentCode: 'Amber Otter', instructions: directions }).html;
    const t = boot(off);
    t.$('b-start').click();
    expect(t.$('b-hear-ins')).not.toBe(null);
    expect(t.$('b-hear-ins').textContent).toBe(cat.HEAR_INSTRUCTIONS);
    expect(t.plays).toEqual([say.main]);
    await tick();
    t.audios[0].onended();
    expect(t.plays).toHaveLength(2);
    expect(t.plays[1]).not.toBe(say.main);
    expect(t.audios).toHaveLength(1);
    // Hear directions again in the warm-up: its two lines in screen order.
    t.$('b-hear-ins').click();
    expect(t.plays.slice(2)).toEqual([say.warm]);
    await tick();
    t.audios[0].onended();
    expect(t.plays.slice(3)).toEqual([say.main]);
    // A wrong warm-up answer: the retry line, then the word again.
    const wrong = [...t.doc.querySelectorAll('#r-choices button')].find((b) => b.textContent !== cat.createCatEngine({ pool, startTier: 3, mode: 'student' }).warmupItem().item.word);
    t.advance(300);
    wrong.click();
    expect(t.plays[t.plays.length - 1]).toBe(say.retry);
    await tick();
    t.audios[0].onended();
    expect(t.plays[t.plays.length - 1]).not.toBe(say.retry);
    // Into the scored words: no instruction plays before them (only at Start), and the time counts from the word's end.
    t.$('b-skip-warm').click();
    const n = t.plays.length;
    expect(t.plays[n - 1]).not.toBe(say.main);
    t.advance(1200);
    t.audios[0].onended();
    t.advance(900);
    // Hear directions again after the word ended: the main line only, the word is not played again.
    t.$('b-hear-ins').click();
    expect(t.plays.slice(n)).toEqual([say.main]);
    await tick();
    t.audios[0].onended();
    expect(t.plays.slice(n)).toEqual([say.main]);
    t.advance(900);
    const first = [...t.doc.querySelectorAll('#r-choices button')][0];
    first.click();
    t.$('b-stop').click(); t.advance(1000); t.$('b-stop').click();
    t.$('b-json').click();
    const item = JSON.parse(t.saved[0]).items[0];
    expect(item.ms).toBe(1800);
    t.dom.window.close();
  });

  it('Hear directions again during the first playing of a word plays the line, then the word again (so its clock starts at its end)', async () => {
    const say = cat.instructionClips(directions);
    const off = cat.buildOfflineHtml({ pool, startTier: 3, mode: 'student', studentCode: 'Amber Otter', instructions: directions }).html;
    const t = boot(off);
    t.$('b-start').click();
    await tick();
    t.audios[0].onended();
    t.$('b-skip-warm').click();
    const word = t.plays[t.plays.length - 1];
    t.$('b-hear-ins').click();
    expect(t.plays[t.plays.length - 1]).toBe(say.main);
    await tick();
    t.audios[0].onended();
    expect(t.plays[t.plays.length - 1]).toBe(word);
    t.dom.window.close();
  });

  it('a word that does not play: the note shows and its recording plays (student mode)', async () => {
    const say = cat.instructionClips(directions);
    const off = cat.buildOfflineHtml({ pool, startTier: 3, mode: 'student', studentCode: 'Amber Otter', instructions: directions }).html;
    const t = boot(off);
    t.$('b-start').click();
    await tick();
    t.audios[0].onended();
    t.$('b-skip-warm').click();
    t.audios[0].onerror();
    expect(t.$('r-sound').hidden).toBe(false);
    expect(t.plays[t.plays.length - 1]).toBe(say.nosound);
    t.dom.window.close();
  });

  it('without the recordings the word plays at Start as before', () => {
    const off = cat.buildOfflineHtml({ pool, startTier: 3, mode: 'student', studentCode: 'Amber Otter' }).html;
    const t = boot(off);
    t.$('b-start').click();
    expect(t.$('b-hear-ins')).toBe(null);
    expect(t.plays).toHaveLength(1);
    expect(t.plays[0]).toMatch(/^data:audio\//);
    expect(Object.values(cat.instructionClips(directions))).not.toContain(t.plays[0]);
    t.dom.window.close();
  });
});
