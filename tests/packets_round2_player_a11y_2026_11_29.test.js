// @vitest-environment jsdom
// 2026-11-29 (round 2): five small accessibility and robustness fixes to Packets student files, run on REAL built
// files in jsdom, and on the read-aloud helper alone with a clock the test turns.
// 1. Read aloud (takeHomeReadAloud / takeHomeDeviceVoice) counts a reading only once the voice has started. A voice
//    that never starts gives the button back and shows "That sound did not play", and nothing is counted.
// 2. A clip the file does not hold shows that same note and counts soundFailed (before, nothing happened).
// 3. The SEL focus timer and step timer are no longer live regions that change every second. The start, each whole
//    minute left, 10 seconds left and the end are said through the one polite status line (#live).
// 4. Manipulatives and STEM Lab say a message once (before, a live readout or the status line AND ctx.announce).
// 5. The Life Skills timetable and calendar are one tab stop each: a grid moved in with the arrow keys.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const stem = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
const life = require(path.join(ROOT, 'packet_life_skills_builder.js'));
const manip = require(path.join(ROOT, 'packet_manipulative_builder.js'));
const sel = require(path.join(ROOT, 'packet_sel_builder.js'));
const core = new Function(readFileSync(path.join(ROOT, 'word_sounds_core.js'), 'utf8') + ';return createWordSoundsCore();')();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const LOCAL_VOICE = { name: 'Local English', lang: 'en-US', localService: true };
const FAILED = 'That sound did not play. Try again, or ask your teacher.';

// A device voice that keeps each utterance, so a test can send its start, word, end and error events by hand.
function voiceMock() {
  const utterances = [];
  let cancels = 0;
  const synth = {
    speaking: false,
    pending: false,
    getVoices: () => [LOCAL_VOICE],
    speak(u) { utterances.push(u); synth.speaking = true; },
    cancel() { cancels += 1; synth.speaking = false; },
    addEventListener() {},
    removeEventListener() {},
  };
  return { synth, utterances, cancels: () => cancels, last: () => utterances[utterances.length - 1], Utterance: class { constructor(text) { this.text = String(text || ''); } } };
}

// Opens a built file with its script running.
function boot(html, { speech = voiceMock(), url = 'https://packets.local/student.html', beforeParse } = {}) {
  const dom = new JSDOM(html, { url, runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(win) {
    win.speechSynthesis = speech.synth;
    win.SpeechSynthesisUtterance = speech.Utterance;
    win.URL.createObjectURL = () => 'blob:test-url';
    win.URL.revokeObjectURL = () => {};
    win.HTMLElement.prototype.scrollIntoView = function () {};
    if (beforeParse) beforeParse(win);
  } });
  const win = dom.window, doc = win.document;
  const start = (name = 'Tester') => {
    doc.getElementById('learner-name').value = name;
    doc.querySelector('#app button.primary').click();
    const begin = doc.querySelector('[data-check-begin]');
    if (begin) begin.click();
  };
  const q = (s) => doc.querySelector(s);
  const qa = (s) => [...doc.querySelectorAll(s)];
  const stored = () => { const key = Object.keys(win.localStorage).find((k) => k.startsWith('alloflow-take-home:')); return key ? JSON.parse(win.localStorage.getItem(key)) : null; };
  // Every sentence the file sends to its one polite status line (#live), in order. A sentence said twice is in twice.
  const said = [];
  const listen = () => {
    const live = doc.getElementById('live');
    new win.MutationObserver(() => { if (live.textContent) said.push(live.textContent); }).observe(live, { childList: true, characterData: true, subtree: true });
    return said;
  };
  // The text of every OTHER live region of the page (a status, an alert or an aria-live element).
  const otherLive = () => qa('[aria-live],[role="status"],[role="alert"]').filter((n) => n.id !== 'live' && n.getAttribute('aria-live') !== 'off').map((n) => n.textContent);
  const key = (node, k) => node.dispatchEvent(new win.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  return { dom, win, doc, speech, start, q, qa, stored, said, listen, otherLive, key };
}

// A file whose timers the test turns by hand: ticks(n) runs the newest setInterval callback n times.
function timerBoot(html) {
  let tick = null;
  const t = boot(html, { beforeParse(win) { win.setInterval = (fn) => { tick = fn; return 1; }; win.clearInterval = () => {}; } });
  return Object.assign(t, { ticks: (n) => { for (let i = 0; i < n; i++) tick(); } });
}

describe('1. Read aloud counts a reading that started, and says so when the voice never starts', () => {
  // The helper alone, with the smallest ctx it needs and a clock the test turns (advance).
  const alone = (options, labels) => {
    const dom = new JSDOM('<!doctype html><html lang="en"><body><div id="app"><div id="root"><p class="q">Q</p></div></div></body></html>', { pretendToBeVisual: true });
    const win = dom.window, doc = win.document;
    let now = 0, seq = 0;
    const timers = new Map();
    win.setTimeout = (fn, ms) => { const id = ++seq; timers.set(id, { at: now + (Number(ms) || 0), fn }); return id; };
    win.clearTimeout = (id) => { timers.delete(id); };
    const advance = (ms) => {
      const end = now + ms;
      for (;;) {
        let pick = null;
        timers.forEach((t, id) => { if (t.at <= end && (!pick || t.at < pick.t.at)) pick = { id, t }; });
        if (!pick) break;
        timers.delete(pick.id);
        now = pick.t.at;
        pick.t.fn();
      }
      now = end;
    };
    const speech = voiceMock();
    win.speechSynthesis = speech.synth;
    win.SpeechSynthesisUtterance = speech.Utterance;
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
    const supports = [], announced = [];
    const ctx = { root: doc.getElementById('root'), L: labels || {}, el, support: (name) => supports.push(name), announce: (text) => announced.push(text) };
    loader._readAloud(ctx, loader._deviceVoice, Object.assign({ getText: () => 'Read me.' }, options || {}));
    return { win, doc, speech, supports, announced, advance, btn: doc.querySelector('[data-read-aloud-btn]'), note: doc.querySelector('[data-read-aloud-failed]') };
  };
  const WAIT = 2000 + 'Read me.'.length * 130; // the wait the vocabulary files give a sentence (takeHomeVocab)

  it('counts the reading when the voice starts, not when the button is pressed, and only once', () => {
    const t = alone();
    t.btn.click();
    expect(t.speech.last().text).toBe('Read me.');
    expect(t.btn.textContent).toBe('Stop reading');
    expect(t.supports).toEqual([]);
    t.speech.last().onstart();
    expect(t.supports).toEqual(['readAloud']);
    t.speech.last().onboundary({ name: 'word', charIndex: 5 });
    t.speech.last().onend();
    expect(t.supports).toEqual(['readAloud']);
    expect(t.btn.textContent).toBe('Read aloud');
    expect(t.btn.getAttribute('aria-pressed')).toBe('false');
    expect(t.note.hidden).toBe(true);
    t.advance(60000);
    expect(t.note.hidden).toBe(true);
    expect(t.announced).toEqual([]);
    t.win.close();
  });

  it('a slowed reading is counted as slow audio at the same moment', () => {
    const t = alone();
    t.doc.documentElement.setAttribute('data-audio-speed', 'slow');
    t.btn.click();
    expect(t.supports).toEqual([]);
    t.speech.last().onstart();
    expect(t.supports).toEqual(['readAloud', 'slowAudio']);
    t.win.close();
  });

  it('a voice that never starts: after the wait the button comes back, the note shows and is said, and nothing is counted', () => {
    const t = alone();
    expect(t.note.hidden).toBe(true);
    expect(t.note.textContent).toBe(FAILED);
    expect(t.note.className).toBe('status warn');
    expect(t.note.parentNode).toBe(t.btn.parentNode);
    t.btn.click();
    t.advance(WAIT - 1);
    expect(t.btn.textContent).toBe('Stop reading');
    expect(t.note.hidden).toBe(true);
    t.advance(1);
    expect(t.btn.textContent).toBe('Read aloud');
    expect(t.btn.getAttribute('aria-pressed')).toBe('false');
    expect(t.note.hidden).toBe(false);
    expect(t.announced).toEqual([FAILED]);
    expect(t.supports).toEqual([]);
    expect(t.speech.cancels()).toBeGreaterThan(0);
    // A start that comes after the voice was stopped counts nothing.
    t.speech.last().onstart();
    expect(t.supports).toEqual([]);
    // Trying again hides the note, and a reading that starts is counted.
    t.btn.click();
    expect(t.note.hidden).toBe(true);
    t.speech.last().onstart();
    expect(t.supports).toEqual(['readAloud']);
    t.advance(WAIT);
    expect(t.note.hidden).toBe(true);
    t.win.close();
  });

  it('a voice that fails before it starts shows the note; one that fails after it started does not', () => {
    const t = alone();
    t.btn.click();
    t.speech.last().onerror({ error: 'synthesis-failed' });
    expect(t.btn.textContent).toBe('Read aloud');
    expect(t.note.hidden).toBe(false);
    expect(t.supports).toEqual([]);
    t.btn.click();
    expect(t.note.hidden).toBe(true);
    t.speech.last().onstart();
    t.speech.last().onerror({ error: 'audio-busy' });
    expect(t.btn.textContent).toBe('Read aloud');
    expect(t.note.hidden).toBe(true);
    expect(t.supports).toEqual(['readAloud']);
    t.win.close();
  });

  it('an engine with no start event: its first word, or its clean end, counts the reading', () => {
    const byWord = alone();
    byWord.btn.click();
    byWord.speech.last().onboundary({ name: 'word', charIndex: 0 });
    expect(byWord.supports).toEqual(['readAloud']);
    byWord.advance(WAIT);
    expect(byWord.note.hidden).toBe(true);
    byWord.win.close();

    const byEnd = alone();
    byEnd.btn.click();
    expect(byEnd.supports).toEqual([]);
    byEnd.speech.last().onend();
    expect(byEnd.supports).toEqual(['readAloud']);
    expect(byEnd.btn.textContent).toBe('Read aloud');
    expect(byEnd.note.hidden).toBe(true);
    byEnd.win.close();
  });

  it('a voice that started and never says it ended: the button is freed once the voice is silent, with no note', () => {
    const t = alone();
    t.btn.click();
    t.speech.last().onstart();
    t.advance(WAIT);
    expect(t.btn.textContent).toBe('Stop reading'); // still talking (speechSynthesis.speaking)
    t.advance(5000);
    expect(t.btn.textContent).toBe('Stop reading');
    t.speech.synth.speaking = false;
    t.advance(1000);
    expect(t.btn.textContent).toBe('Read aloud');
    expect(t.note.hidden).toBe(true);
    expect(t.supports).toEqual(['readAloud']);
    t.win.close();
  });

  it('a reading the student stops before it starts counts nothing and shows no note', () => {
    const t = alone();
    t.btn.click();
    t.btn.click();
    expect(t.btn.textContent).toBe('Read aloud');
    t.advance(WAIT * 2);
    expect(t.note.hidden).toBe(true);
    expect(t.supports).toEqual([]);
    expect(t.announced).toEqual([]);
    t.win.close();
  });

  it('the note uses the file\'s own words (sound_failed, already in every language pack)', () => {
    const t = alone(null, { sound_failed: 'Ese sonido no se oyó.' });
    expect(t.note.textContent).toBe('Ese sonido no se oyó.');
    t.win.close();
  });

  it('the device voice still tells a read-along its words and its end (no onStart given)', () => {
    const dom = new JSDOM('<!doctype html><html lang="en"><body></body></html>', { pretendToBeVisual: true });
    const speech = voiceMock();
    dom.window.speechSynthesis = speech.synth;
    dom.window.SpeechSynthesisUtterance = speech.Utterance;
    const words = [], ends = [];
    const dv = loader._deviceVoice(dom.window, 'en');
    expect(dv.speak('one two three', (ok) => ends.push(ok), (wi) => words.push(wi))).toBe(true);
    speech.last().onstart();
    speech.last().onboundary({ name: 'word', charIndex: 4 });
    speech.last().onend();
    expect(words).toEqual([0, 1]);
    expect(ends).toEqual([true]);
    dom.window.close();
  });

  it('in a built file: the reading is written into the results only once the voice has started', () => {
    const st = stem.starterById('circuit_series_basics');
    const html = stem.buildStemLabPacket({ loader, activity: st.activity, title: st.title, items: [st.items[0]], datasetCsv: st.datasetCsv, unit: st.unit }).html;
    const t = boot(html);
    t.start();
    const btn = t.q('[data-read-aloud-btn]'), note = t.q('[data-read-aloud-failed]');
    expect(note.hidden).toBe(true);
    expect(note.parentNode).toBe(btn.parentNode);
    btn.click();
    expect(btn.textContent).toBe('Stop reading');
    expect(t.stored().items[0].supports.readAloud).toBeUndefined();
    t.speech.last().onstart();
    expect(t.stored().items[0].supports.readAloud).toBe(1);
    t.speech.last().onend();
    expect(btn.textContent).toBe('Read aloud');
    expect(t.stored().items[0].supports.readAloud).toBe(1);
    t.win.close();
  });
});

describe('2. A clip the file does not hold is a sound that did not play', () => {
  // A small Word Sounds file (two multiple-choice items), as tests/word_sounds_take_home_player_safety.test.js builds it.
  const wav = (tag) => { const b = Buffer.alloc(64); b.write('RIFF'); b.write('WAVE', 8); b.write(String(tag).slice(0, 8), 44); return b.toString('base64'); };
  const uri = (tag) => 'data:audio/wav;base64,' + wav(tag);
  const BANKS = {
    isolation: { '1st': uri('q1'), '2nd': uri('q2'), '3rd': uri('q3') },
    phonemes: { k: uri('k'), a: uri('a'), t: uri('t'), m: uri('m'), p: uri('p'), s: uri('s') },
    instructions: { fb_great_job: uri('gj'), fb_try_again_listen: uri('ta') },
  };
  const word = (w, position, correct, options) => ({ word: w, targetWord: w, term: w, _ttsAssets: { [w]: { mime: 'audio/wav', base64: wav(w) } },
    activityItems: { isolation: { position, correctSound: correct, options } } });
  const open = (change) => {
    const lesson = loader.lessonFromPack([word('cat', 0, 'k', ['k', 'a', 't', 'm']), word('map', 2, 'p', ['m', 'a', 'p', 's'])], { core, banks: BANKS, title: 'Short a', lessonId: 'L-round2-' + (change ? 'gone' : 'whole') }).lesson;
    // 2026-12-09: letters hidden starts Read the choices On; here a clip plays only when a button is pressed.
    lesson.defaultTools = { choices: 0 };
    if (change) change(lesson);
    const dom = new JSDOM(loader.buildHtml(lesson, { core }), { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://take-home.test/', beforeParse(w) {
      // Every clip that is in the file plays and ends at once.
      w.Audio = class { constructor() { this.src = ''; } play() { setTimeout(() => { if (this.onended) this.onended(); }, 0); return Promise.resolve(); } pause() {} };
      w.HTMLElement.prototype.scrollIntoView = function () {};
    } });
    const w = dom.window, d = w.document;
    d.getElementById('learner-name').value = 'Tester';
    d.querySelector('#app button.primary').click();
    const button = (text) => [...d.querySelectorAll('#app button')].filter((b) => !b.closest('[hidden]')).find((b) => b.textContent === text);
    const stored = () => JSON.parse(w.localStorage.getItem(Object.keys(w.localStorage).find((x) => x.startsWith('alloflow-take-home:'))));
    return { w, d, button, stored };
  };

  it('a choice whose clip is missing: the note shows on the item, it is said, and soundFailed is counted', async () => {
    // The file loses the four clips of the first item's choices. Its word and its question keep theirs.
    const t = open((lesson) => { lesson.blocks[0].items[0].choices.forEach((c) => { delete lesson.audio[c.audio]; }); });
    await wait(60);
    expect(t.d.querySelector('[data-sound-failed]')).toBeNull();
    expect(t.stored().items[0].supports.soundFailed).toBeUndefined();
    t.d.querySelector('#app button[aria-label="Listen to the circle"]').click(); // 2026-12-11: Find Sounds' shapes, not numbers
    await wait(60);
    const note = t.d.querySelector('[data-sound-failed]');
    expect(note).toBeTruthy();
    expect(note.textContent).toBe(FAILED);
    expect(note.className).toBe('status warn');
    expect(t.d.getElementById('live').textContent).toBe('This sound could not play.');
    expect(t.stored().items[0].supports.soundFailed).toBe(1);
    // A second missing clip counts again and keeps the one note.
    t.d.querySelector('#app button[aria-label="Listen to the square"]').click();
    await wait(60);
    expect(t.d.querySelectorAll('[data-sound-failed]')).toHaveLength(1);
    expect(t.stored().items[0].supports.soundFailed).toBe(2);
    // A clip that plays takes the note away, as it does after a clip that failed to play.
    t.button('Hear the word').click();
    await wait(60);
    expect(t.d.querySelector('[data-sound-failed]')).toBeNull();
    t.w.close();
  });

  it('a whole file never shows the note, on opening or on hearing a choice', async () => {
    const t = open();
    await wait(60);
    t.d.querySelector('#app button[aria-label="Listen to the circle"]').click(); // 2026-12-11: Find Sounds' shapes, not numbers
    t.button('Hear the word').click();
    await wait(60);
    expect(t.d.querySelector('[data-sound-failed]')).toBeNull();
    expect(t.stored().items[0].supports.soundFailed).toBeUndefined();
    t.w.close();
  });
});

describe('3. SEL timers: the countdown is not a live region, and the useful moments are said once', () => {
  it('focus timer: start, each whole minute, the heads-ups, 10 seconds and the end are said; a plain second is not', async () => {
    const t = timerBoot(sel.buildSelPacket({ loader, activity: 'sel_focus_timer', items: [{ id: 'tm1', focusMinutes: 3, breakMinutes: 1 }] }).html);
    t.start();
    const said = t.listen();
    const readout = t.q('[data-tm-readout]'), clock = t.q('[data-tm-clock]');
    expect(readout.hasAttribute('aria-live')).toBe(false);
    expect(readout.hasAttribute('role')).toBe(false);
    expect(clock.hasAttribute('aria-live')).toBe(false);
    t.q('[data-tm-toggle]').click();
    await wait(60);
    expect(said).toEqual(['Focus timer started for 03:00.']);

    // A plain second: the clock and the line change on screen, no live region changes, and nothing is said.
    const before = t.otherLive();
    t.ticks(1);
    await wait(60);
    expect(clock.textContent).toBe('02:59');
    expect(readout.textContent).toBe('Running: 02:59 remaining.');
    expect(t.otherLive()).toEqual(before);
    expect(said).toHaveLength(1);

    t.ticks(59);
    await wait(60);
    expect(clock.textContent).toBe('02:00');
    expect(readout.textContent).toBe('Running: 02:00 remaining.');
    expect(said[1]).toBe('2 minutes left.');
    t.ticks(60);
    await wait(60);
    expect(said[2]).toBe('Heads-up: 1 minute left in this focus block.');
    expect(readout.textContent).toBe(said[2]);
    t.ticks(30);
    await wait(60);
    expect(said[3]).toBe('Heads-up: 30 seconds left. Get ready to wrap up.');
    t.ticks(20);
    await wait(60);
    expect(clock.textContent).toBe('00:10');
    expect(readout.textContent).toBe('Running: 00:10 remaining.');
    expect(said[4]).toBe('10 seconds left.');
    t.ticks(10);
    await wait(60);
    expect(said[5]).toBe('Focus block finished. You can take a 1-minute break now.');
    expect(said).toHaveLength(6);
    expect(t.otherLive().join('|')).not.toMatch(/Focus block finished|minutes? left|seconds left/);
    t.win.close();
  });

  it('step timer: the same moments, said once each, and its status line is not a live region', async () => {
    const t = timerBoot(sel.buildSelPacket({ loader, activity: 'sel_task_chunks', items: [{ id: 'ck1', taskTitle: 'Essay', steps: [{ text: 'Write the draft', minutes: 3 }, { text: 'Check it', minutes: 1 }] }] }).html);
    t.start();
    const said = t.listen();
    const status = t.q('[data-ck-timer-status]'), clock = t.q('[data-ck-clock]');
    expect(status.hasAttribute('aria-live')).toBe(false);
    expect(status.hasAttribute('role')).toBe(false);
    expect(clock.textContent).toBe('03:00');
    t.q('[data-ck-timer-toggle]').click();
    await wait(60);
    expect(said).toEqual(['Step 1 timer started for 03:00.']);
    expect(status.textContent).toBe(said[0]);

    const before = t.otherLive();
    t.ticks(1);
    await wait(60);
    expect(clock.textContent).toBe('02:59');
    expect(t.otherLive()).toEqual(before);
    expect(said).toHaveLength(1);

    t.ticks(59);
    await wait(60);
    expect(said[1]).toBe('2 minutes left.');
    expect(status.textContent).toBe('Step 1 timer started for 03:00.'); // the screen is as it was
    t.ticks(30);
    await wait(60);
    expect(said[2]).toBe('Halfway through Step 1 timer (01:30 left). Steady pace.');
    t.ticks(30);
    await wait(60);
    expect(said[3]).toBe('1 minute left on Step 1 timer.');
    t.ticks(30);
    await wait(60);
    expect(said[4]).toBe('30 seconds left on Step 1 timer.');
    t.ticks(20);
    await wait(60);
    expect(said[5]).toBe('10 seconds left.');
    t.ticks(10);
    await wait(60);
    expect(said[6]).toBe('Step 1 timer finished. Check off this chunk when ready or take a quick breath.');
    expect(said).toHaveLength(7);
    t.win.close();
  });
});

describe('4. Manipulatives and STEM Lab say a message once', () => {
  const manipOne = (starterId, itemIndex, extra) => {
    const s = manip.findStarter(starterId);
    return manip.buildManipulativePacket(Object.assign({ loader, activity: s.activity, starterId, items: [s.items[itemIndex]] }, extra || {})).html;
  };
  const stemOne = (starterId, itemIndex, extra) => {
    const st = stem.starterById(starterId);
    return stem.buildStemLabPacket(Object.assign({ loader, activity: st.activity, title: st.title, items: [st.items[itemIndex]], datasetCsv: st.datasetCsv, unit: st.unit }, extra || {})).html;
  };

  it('base-ten blocks: adding a block says the new total once, and the readout on screen is not a live region', async () => {
    const t = boot(manipOne('b10_place_value_g2', 0));
    t.start();
    const said = t.listen();
    const readout = t.q('[data-b10-readout]');
    expect(readout.hasAttribute('aria-live')).toBe(false);
    t.q('[data-b10-inc="o"]').click();
    await wait(60);
    const line = readout.textContent;
    expect(line).toMatch(/1 ones/);
    expect(said).toEqual([line]);
    expect(t.otherLive().filter((text) => text.indexOf(line) >= 0)).toEqual([]);
    t.win.close();
  });

  it('none of the six manipulative readouts is a live region', () => {
    const readouts = { b10_place_value_g2: 'b10', frac_equiv_g4: 'fb', nl_add_sub_g2: 'nl', bal_one_step_g6: 'bal', clk_tell_time_g2: 'clk', am_arrays_partial_g4: 'am' };
    Object.keys(readouts).forEach((starterId) => {
      const t = boot(manipOne(starterId, 0));
      t.start();
      const readout = t.q('[data-' + readouts[starterId] + '-readout]');
      expect(readout, starterId).toBeTruthy();
      expect(readout.hasAttribute('aria-live'), starterId).toBe(false);
      expect(readout.hasAttribute('role'), starterId).toBe(false);
      expect(readout.textContent.length, starterId).toBeGreaterThan(0);
      t.win.close();
    });
  });

  const EMPTY = 'Enter or select an answer first.';
  it('STEM practice: the "answer first" message is said once, by the feedback line (a status region)', async () => {
    const t = boot(stemOne('data_plant_growth', 0));
    t.start();
    const said = t.listen();
    t.q('[data-dat-submit]').click();
    await wait(60);
    const line = t.q('[data-feedback]');
    expect(line.textContent).toBe(EMPTY);
    expect(line.getAttribute('role')).toBe('status');
    expect(said).toEqual([]);
    expect(t.otherLive().filter((text) => text.indexOf(EMPTY) >= 0)).toHaveLength(1);
    t.win.close();
  });

  it('STEM check: the note on screen is not a status region there, so the message is said once through #live', async () => {
    const t = boot(stemOne('data_plant_growth', 0, { mode: 'probe', form: 'Form A' }));
    t.start();
    const said = t.listen();
    t.q('[data-dat-submit]').click();
    await wait(60);
    const note = t.q('[data-dat-local-note]');
    expect(note.hidden).toBe(false);
    expect(note.textContent).toBe(EMPTY);
    expect(note.hasAttribute('role')).toBe(false);
    expect(said).toEqual([EMPTY]);
    expect(t.otherLive().filter((text) => text.indexOf(EMPTY) >= 0)).toEqual([]);
    t.win.close();
  });

  it('STEM circuit: the readout stays a live region, because nothing else says the state of the circuit', async () => {
    const t = boot(stemOne('circuit_series_basics', 0));
    t.start();
    const said = t.listen();
    expect(t.q('[data-cir-readout]').getAttribute('role')).toBe('status');
    const before = t.q('[data-cir-readout]').textContent;
    expect(before).toContain('Status: Open');
    // Every switch is closed, one at a time (the board is drawn again after each).
    t.qa('[data-cir-sw]').map((b) => b.getAttribute('data-cir-sw')).forEach((id) => t.q('[data-cir-sw="' + id + '"]').click());
    await wait(60);
    expect(t.q('[data-cir-readout]').textContent).toContain('Status: Closed');
    expect(said).toEqual([]);
    t.win.close();
  });
});

describe('5. Life Skills timetable and calendar: one tab stop each, moved in with the arrow keys', () => {
  const lifeOne = (starterId, itemIndex) => {
    const s = life.findStarter(starterId);
    return { item: s.items[itemIndex], html: life.buildLifeSkillsPacket({ loader, activity: s.activity, starterId, items: [s.items[itemIndex]] }).html };
  };
  const tabStops = (root) => [...root.querySelectorAll('[tabindex="0"]')];
  const AXE_RULES = ['aria-allowed-attr', 'aria-required-children', 'aria-required-parent', 'aria-roles', 'aria-valid-attr', 'aria-valid-attr-value', 'td-headers-attr', 'th-has-data-cells', 'scope-attr-valid'];
  const axeOn = async (t, node) => {
    t.win.eval(readFileSync(path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8'));
    const results = await t.win.axe.run(node, { runOnly: { type: 'rule', values: AXE_RULES } });
    // The rules did look at the grid (a run that checked nothing would also report no violations).
    expect(results.passes.map((p) => p.id)).toEqual(expect.arrayContaining(['aria-allowed-attr', 'aria-required-children']));
    return results.violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target.join(' ')).join(', '));
  };

  it('timetable: a grid with one tab stop; arrows move, Enter highlights, aria-selected says what is highlighted', async () => {
    const { item, html } = lifeOne('ls_transit_routes', 0);
    const t = boot(html);
    t.start();
    const said = t.listen();
    const box = t.q('.lt-table-wrap'), table = t.q('[data-lt-schedule]');
    const cells = item.stops.length + item.runs.length + item.runs.reduce((n, run) => n + run.times.length, 0);
    expect(cells).toBeGreaterThan(10);
    expect(table.getAttribute('role')).toBe('grid');
    expect(table.querySelector('caption').textContent).toContain('timetable');
    expect(box.hasAttribute('tabindex')).toBe(false);
    expect(box.getAttribute('role')).toBe('region');
    expect(table.querySelectorAll('thead th[scope="col"]')).toHaveLength(item.stops.length + 1);
    expect(table.querySelectorAll('tbody th[scope="row"]')).toHaveLength(item.runs.length);
    expect(table.querySelectorAll('[tabindex]')).toHaveLength(cells);
    expect(table.querySelectorAll('[aria-selected="false"]')).toHaveLength(cells);
    // One tab stop: the first stop. Before, every one of them was a tab stop, and the box was one more.
    expect(tabStops(box)).toEqual([t.q('[data-lt-col="0"]')]);

    const col0 = t.q('[data-lt-col="0"]'), cell00 = t.q('[data-lt-cell="0-0"]'), cell01 = t.q('[data-lt-cell="0-1"]'), row0 = t.q('[data-lt-row="0"]'), row1 = t.q('[data-lt-row="1"]');
    col0.focus();
    t.key(col0, 'ArrowUp'); // nothing above the stops
    t.key(col0, 'ArrowLeft'); // "Run" is a plain heading
    expect(t.doc.activeElement).toBe(col0);
    t.key(col0, 'ArrowDown');
    expect(t.doc.activeElement).toBe(cell00);
    expect(tabStops(box)).toEqual([cell00]); // the tab stop goes with the focus
    t.key(cell00, 'ArrowRight');
    expect(t.doc.activeElement).toBe(cell01);
    t.key(cell01, 'ArrowLeft');
    t.key(cell00, 'ArrowLeft');
    expect(t.doc.activeElement).toBe(row0);
    t.key(row0, 'ArrowDown');
    expect(t.doc.activeElement).toBe(row1);
    expect(tabStops(box)).toEqual([row1]);

    // Enter highlights the run, as it did, and aria-selected says so.
    t.key(row1, 'Enter');
    await wait(60);
    expect(row1.classList.contains('is-hi-row')).toBe(true);
    expect(row1.getAttribute('aria-selected')).toBe('true');
    expect(table.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
    expect(said[said.length - 1]).toMatch(/^Highlighted row: /);
    // A click on a time highlights it and takes the selection (and the tab stop, with the focus a click gives).
    cell01.click();
    cell01.focus();
    expect(cell01.classList.contains('is-hi-cell')).toBe(true);
    expect(cell01.getAttribute('aria-selected')).toBe('true');
    expect(row1.getAttribute('aria-selected')).toBe('false');
    expect(tabStops(box)).toEqual([cell01]);
    t.key(cell01, ' ');
    expect(cell01.getAttribute('aria-selected')).toBe('false');
    expect(table.querySelectorAll('[aria-selected="true"]')).toHaveLength(0);

    // The key help is there for a keyboard (the page shows it only while a key has put the focus in the table).
    const help = t.q('[data-ls-keys]');
    expect(help.textContent).toBe('Use the arrow keys to move in the table. Press Enter to highlight.');
    expect(help.previousElementSibling).toBe(box);
    expect(life.EXTRA_CSS).toContain('.ls-keys{display:none;');
    expect(life.EXTRA_CSS).toContain('.lt-table-wrap:has(:focus-visible)+.ls-keys,.lc-card:has(:focus-visible)+.ls-keys{display:block}');
    // The answer buttons are the next tab stops, as before.
    expect(t.qa('[data-ls-choice]').length).toBeGreaterThan(1);
    expect(await axeOn(t, box)).toEqual([]);
    t.win.close();
  });

  it('calendar: a grid with one tab stop; up and down move between the event rows, Enter highlights the row', async () => {
    const { item, html } = lifeOne('ls_calendar_planning', 0);
    const t = boot(html);
    t.start();
    const box = t.q('.lc-card'), table = t.q('[data-lc-calendar]');
    const rows = t.qa('[data-lc-event]');
    expect(rows).toHaveLength(item.events.length);
    expect(rows.length).toBeGreaterThan(2);
    expect(table.getAttribute('role')).toBe('grid');
    expect(box.hasAttribute('tabindex')).toBe(false);
    expect(tabStops(box)).toEqual([rows[0]]);
    expect(table.querySelectorAll('tbody tr[aria-selected="false"]')).toHaveLength(rows.length);
    rows[0].focus();
    t.key(rows[0], 'ArrowUp');
    expect(t.doc.activeElement).toBe(rows[0]);
    t.key(rows[0], 'ArrowDown');
    expect(t.doc.activeElement).toBe(rows[1]);
    expect(tabStops(box)).toEqual([rows[1]]);
    t.key(rows[1], 'Enter');
    expect(rows[1].classList.contains('is-hi-row')).toBe(true);
    expect(rows[1].getAttribute('aria-selected')).toBe('true');
    expect(rows[1].getAttribute('data-lc-selected')).toBe('1');
    t.key(rows[1], 'ArrowDown');
    t.key(rows[2], ' ');
    expect(rows[2].getAttribute('aria-selected')).toBe('true');
    expect(rows[1].getAttribute('aria-selected')).toBe('false');
    expect(table.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
    const last = rows[rows.length - 1];
    last.focus();
    t.key(last, 'ArrowDown');
    expect(t.doc.activeElement).toBe(last);
    expect(t.q('[data-ls-keys]').textContent).toBe('Use the up and down arrow keys to move in the table. Press Enter to highlight.');
    expect(await axeOn(t, box)).toEqual([]);
    t.win.close();
  });
});
