// 2026-11-30: the Branching Sound Skills Check plays recordings made ahead of time (packets_sound_check_audio.js, made by
// dev-tools/build_packets_sound_check_audio.cjs) instead of the device's voice, which read "/m/ - /a/ - /p/" as the
// letter names "m, a, p". A prompt is a list of clips: its words in a machine voice (Kokoro), its speech sounds as the
// recorded sound clips of audio_bank.json. Each answer choice has a Hear button. The device voice is used only when a
// clip is missing or cannot play. The downloaded file carries the clips of its own form only.
import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { JSDOM, VirtualConsole } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const SC = require('../packet_sound_check_builder.js');
const VERIFY = require('../packets_verify_core.js');
const read = (f) => readFileSync(f, 'utf8');
const flush = async (n = 6) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const quiet = () => { const vc = new VirtualConsole(); vc.on('jsdomError', () => {}); return vc; };
const opened = [];
afterEach(() => { while (opened.length) { try { opened.pop().close(); } catch (_) { /* closed */ } } });

const ALL = ['A', 'B', 'C'].flatMap((f) => [1, 2, 3, 4, 5, 6, 7].flatMap((lv) => SC.formItems(f, lv).map((it) => ({ form: f, ...it }))));
const SOUNDS = 's m t n p b f v sh d g k a e i o u r l w h j y'.split(' ');
const uriOf = (key) => 'data:audio/mpeg;base64,' + Buffer.from('ID3 ' + key).toString('base64');
const keyOf = (uri) => Buffer.from(String(uri).split(',')[1] || '', 'base64').toString().slice(4);
// A bank like the generated one, with a stand-in clip for every key the check needs.
function fakeBank(drop = []) {
  const k = SC.audioKeys();
  const bank = { voice: 'test voice', sounds: 'test sounds', humanReviewed: false, clips: {}, ms: {}, lead: {}, tail: {} };
  [...new Set(k.prompts.concat(k.choices))].filter((key) => !drop.includes(key)).forEach((key) => {
    bank.clips[key] = uriOf(key); bank.ms[key] = 500; bank.lead[key] = 20; bank.tail[key] = 30;
  });
  return bank;
}

// An audio element stand-in: one log of the clips played, in order; the test ends a clip when it likes.
function audioKit(opts = {}) {
  const kit = { played: [], elements: [], pauses: 0, reject: !!opts.reject };
  kit.Audio = class {
    constructor() { this.src = ''; this.paused = true; kit.elements.push(this); }
    play() { kit.played.push(keyOf(this.src)); this.paused = false; return kit.reject ? Promise.reject(new Error('NotAllowedError')) : Promise.resolve(); }
    pause() { this.paused = true; kit.pauses++; }
  };
  kit.el = () => kit.elements[kit.elements.length - 1];
  return kit;
}
// A clock and timers the test holds.
function clockOn(w) {
  const c = { now: Date.UTC(2026, 10, 30, 15, 0, 0), q: [], n: 0 };
  w.Date.now = () => c.now;
  w.setTimeout = (fn, ms) => { const t = { id: ++c.n, fn, ms: Number(ms) || 0 }; c.q.push(t); return t.id; };
  w.clearTimeout = (id) => { c.q = c.q.filter((t) => t.id !== id); };
  w.setInterval = () => 0;
  w.clearInterval = () => {};
  c.run = (test) => { const due = c.q.filter((t) => test(t.ms)); c.q = c.q.filter((t) => !due.includes(t)); due.forEach((t) => t.fn()); return due.length; };
  c.gaps = () => c.run((ms) => ms < 1000);
  c.has = (test) => c.q.some((t) => test(t.ms));
  return c;
}
function speechMock() {
  const said = [];
  return { said, synth: { getVoices: () => [{ name: 'Local', lang: 'en-US', localService: true }], speak(u) { said.push(u); }, cancel() {} }, Utterance: class { constructor(t) { this.text = String(t || ''); } } };
}
function saving(w) {
  const saved = [], blobs = new Map();
  w.Blob = function (parts) { this.text = parts.join(''); };
  w.URL.createObjectURL = (b) => { const u = 'blob:' + blobs.size; blobs.set(u, b.text); return u; };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { if (this.download) saved.push({ name: this.download, text: blobs.get(this.href) }); };
  return saved;
}
function stage(w, kit, speech) {
  w.Audio = kit.Audio;
  w.speechSynthesis = speech.synth;
  w.SpeechSynthesisUtterance = speech.Utterance;
  return clockOn(w);
}

// The live page with a bank (or none).
async function openPage(mode, { bank = fakeBank(), kit = audioKit(), start = 5, autoPlayVoice = true } = {}) {
  const dom = new JSDOM(read('packets-sound-check.html'), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/packets-sound-check.html', virtualConsole: quiet() });
  const w = dom.window, d = w.document;
  opened.push(w);
  const speech = speechMock();
  const clock = stage(w, kit, speech);
  const saved = saving(w);
  if (bank) w.AlloSoundCheckAudio = bank;
  w.eval(read('packet_sound_check_builder.js'));
  w.eval(read('packets-sound-check.js'));
  const $ = (id) => d.getElementById(id);
  d.querySelector('input[name="sc-mode"][value="' + mode + '"]').checked = true;
  if ($('sc-autoplay-setup')) {
    $('sc-autoplay-setup').checked = autoPlayVoice;
    $('sc-autoplay-setup').dispatchEvent(new w.Event('change'));
  }
  $('sc-form').value = 'A';
  $('sc-start').value = String(start);
  $('sc-adj').value = 'Calm'; $('sc-animal').value = 'Otter';
  $('sc-begin').click();
  await flush();
  return {
    w, d, $, kit, clock, speech, saved,
    meta: () => $('sc-run-meta').textContent,
    answers: () => [...d.querySelectorAll('#sc-student-choices button.sc-choice-btn')],
    hears: () => [...d.querySelectorAll('#sc-student-choices button.sc-hear-btn')],
    answer: (label) => [...d.querySelectorAll('#sc-student-choices button.sc-choice-btn')].find((b) => b.textContent === label),
    replay: () => $('sc-speak').click(),
    async json() {
      $('sc-stop').click(); clock.now += 1000; $('sc-stop').click();
      $('sc-save-json').click();
      return JSON.parse(saved[saved.length - 1].text);
    },
  };
}
// The downloaded file, built with a bank (or none).
async function openFile(mode, { bank = fakeBank(), kit = audioKit(), start = 5, form = 'A', autoPlayVoice = true } = {}) {
  const speech = speechMock();
  let clock, saved;
  const built = SC.buildOfflineHtml({ form, startLevel: start, mode, autoPlayVoice, studentCode: 'Calm Otter', audio: bank });
  const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: quiet(), beforeParse(w) { clock = stage(w, kit, speech); } });
  const w = dom.window, d = w.document;
  opened.push(w);
  saved = saving(w);
  const $ = (id) => d.getElementById(id);
  $('b-start').click();
  await flush();
  return {
    w, d, $, kit, clock, speech, saved, html: built.html,
    meta: () => $('r-meta').textContent,
    answers: () => [...d.querySelectorAll('#r-choices button:not(.hear)')],
    hears: () => [...d.querySelectorAll('#r-choices button.hear')],
    answer: (label) => [...d.querySelectorAll('#r-choices button:not(.hear)')].find((b) => b.textContent === label),
    replay: () => $('b-speak').click(),
    async json() {
      $('b-stop').click(); clock.now += 1000; $('b-stop').click();
      $('b-json').click();
      return JSON.parse(saved[saved.length - 1].text);
    },
  };
}
// Plays the whole prompt: each clip starts and ends, and the silence between clips passes.
async function playThrough(t) {
  for (let guard = 0; guard < 20; guard++) {
    const before = t.kit.played.length;
    const a = t.kit.el();
    if (a.onplaying) a.onplaying();
    if (a.onended) a.onended();
    await flush(2);
    t.clock.gaps();
    await flush(2);
    if (t.kit.played.length === before) return;
  }
}

describe('every prompt is said as clips, with the sounds as recorded sounds', () => {
  it('the 84 prompts split into words to say and sounds to play; no letter is left for a voice to name', () => {
    expect(ALL).toHaveLength(84);
    const seenSounds = new Set();
    for (const it of ALL) {
      const parts = SC.promptParts(it.prompt);
      const marked = (it.prompt.match(/\/[a-z]+\//g) || []).map((s) => s.slice(1, -1));
      expect(parts.filter((p) => p.kind === 'sound').map((p) => p.sound), it.id).toEqual(marked);
      for (const p of parts) {
        if (p.kind === 'sound') { seenSounds.add(p.sound); continue; }
        expect(p.text, it.id).not.toMatch(/[/"]/);
        // A letter on its own would be read as its name ("m" = "em").
        expect(p.text, it.id).not.toMatch(/(^|\s)[b-hj-z](\s|[.,?!]|$)/i);
      }
      for (const c of it.choices) {
        const part = SC.choicePart(c);
        if (/^\//.test(c)) { expect(part).toEqual({ kind: 'sound', sound: c.slice(1, -1) }); seenSounds.add(part.sound); } else expect(part.kind).toBe('word');
      }
    }
    expect([...seenSounds].sort()).toEqual([...SOUNDS].sort());
    expect(SC.promptParts('Say "cat". Change /a/ to /o/.')).toEqual([
      { kind: 'say', text: 'Say cat. Change the sound' }, { kind: 'sound', sound: 'a' }, { kind: 'say', text: 'to the sound' }, { kind: 'sound', sound: 'o' }]);
    expect(SC.promptParts('Put these sounds together: /m/ - /a/ - /p/.')).toEqual([
      { kind: 'say', text: 'Put these sounds together.' }, { kind: 'sound', sound: 'm' }, { kind: 'sound', sound: 'a' }, { kind: 'sound', sound: 'p' }]);
    expect(SC.promptParts('Say "felt" without /t/.')).toEqual([{ kind: 'say', text: 'Say felt without the sound' }, { kind: 'sound', sound: 't' }]);
    expect(SC.promptParts('Say "cowboy" without "boy".')).toEqual([{ kind: 'say', text: 'Say cowboy without boy.' }]);
    expect(SC.choicePart('2')).toEqual({ kind: 'word', text: 'two' });
  });

  it('every sound has its own recorded clip in audio_bank.json (the clips the Word Sounds take-home player plays)', () => {
    const phonemes = JSON.parse(read('audio_bank.json')).phonemes;
    for (const s of SOUNDS) expect(phonemes[s], s).toMatch(/^data:audio\/[a-z0-9]+;base64,/);
  });

  it('the silence next to a sound counts the silence the clips already have', () => {
    const steps = SC.resolvePrompt('Say "stop" without /s/.', fakeBank());
    expect(steps.map((s) => [s.key, s.gap])).toEqual([['say:Say stop without the sound', 0], ['sound:s', SC.SOUND_GAP_MS - 30 - 20]]);
    expect(SC.resolvePrompt('Say "stop" without /s/.', fakeBank(['sound:s']))).toBeNull();
  });
});

const DATA = 'packets_sound_check_audio.js';
describe('the recordings (' + DATA + ')', () => {
  const have = existsSync(DATA);
  it('exist, hold every clip the 84 prompts and their choices need, and the tool --check passes', () => {
    expect(have, 'run node dev-tools/build_packets_sound_check_audio.cjs').toBe(true);
    const bank = require('../' + DATA);
    expect(bank.humanReviewed).toBe(false);
    for (const it of ALL) {
      const steps = SC.resolvePrompt(it.prompt, bank);
      expect(steps, it.id).not.toBeNull();
      for (const s of steps) {
        expect(s.uri, s.key).toMatch(/^data:audio\/mpeg;base64,/);
        expect(bank.ms[s.key], s.key).toBeGreaterThan(0);
        // The sounds come from the recorded sound clips, never from the voice.
        if (s.key.startsWith('sound:')) expect(bank.from[s.key], s.key).toBe('audio_bank.json phonemes');
        else expect(bank.from[s.key], s.key).toBe('vertex-gemini-3.8-flash-tts-kore');
      }
      for (const c of it.choices) expect(SC.resolveChoice(c, bank), it.id + ' ' + c).not.toBeNull();
    }
    const check = spawnSync(process.execPath, ['dev-tools/build_packets_sound_check_audio.cjs', '--check'], { encoding: 'utf8' });
    expect(check.status, check.stderr).toBe(0);
    for (const m of presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'])) expect(read(m + '/' + DATA) === read(DATA), m).toBe(true);
  });

  it('the page loads them on demand via packets-sound-check.js (not blocking initial load)', () => {
    // 2026-12-12: moved 2.40 MB packets_sound_check_audio.js off eager <script> onto on-demand lazy load in packets-sound-check.js (registered in build_packets_site.cjs RUNTIME).
    const html = read('packets-sound-check.html');
    const js = read('packets-sound-check.js');
    const siteBuilder = read('dev-tools/build_packets_site.cjs');
    expect(html.indexOf('<script src="' + DATA + '" defer></script>')).toBe(-1);
    expect(js).toContain("sc.src = '" + DATA + "'");
    expect(siteBuilder).toContain("'" + DATA + "'");
  });
});

for (const [name, openIt] of [['the live page', openPage], ['the downloaded file', openFile]]) {
  describe('Sound Skills Check, ' + name + ': the recorded prompt', () => {
    it('keeps the adult answer beside an adult-only prompt and the student screen free of answer keys', async () => {
      const adult = await openIt('adult', { autoPlayVoice: false });
      const label = (t) => t.$('sc-prompt-label') || t.$('r-prompt-label');
      const expected = (t) => t.$('sc-answer-hint') || t.$('r-exp');
      const handoff = (t) => t.$('sc-file-role') || t.$('s-role');
      expect(handoff(adult).textContent).toContain('Keep this screen');
      expect(label(adult).textContent).toContain('Adult only');
      expect(label(adult).hidden).toBe(false);
      expect(expected(adult).textContent).toContain(SC.formItems('A', 5)[0].answer);
      expect(expected(adult).hidden).toBe(false);
      const student = await openIt('student');
      expect(handoff(student).textContent).toContain('Student check');
      expect(label(student).hidden).toBe(true);
      expect(expected(student).hidden).toBe(true);
      expect(expected(student).textContent).toBe('');
      expect(student.answers()).toHaveLength(4);
      if (adult.$('sc-save-offline')) {
        expect(adult.$('sc-save-offline').textContent).toContain('adult-led');
        expect(student.$('sc-save-offline').textContent).toContain('student');
        expect(student.$('sc-batch-role').textContent).toContain('only their own');
        expect(student.$('sc-student-timing').hidden).toBe(false);
        expect(adult.$('sc-student-timing').hidden).toBe(true);
      }
    });

    it('plays its clips in order on one audio element, with no device voice', async () => {
      const t = await openIt('student');
      const first = SC.formItems('A', 5)[0];
      expect(first.prompt).toBe('Put these sounds together: /m/ - /a/ - /p/.');
      expect(t.kit.played).toEqual(['say:Put these sounds together.']);
      await playThrough(t);
      expect(t.kit.played).toEqual(['say:Put these sounds together.', 'sound:m', 'sound:a', 'sound:p']);
      expect(t.kit.elements).toHaveLength(1);
      expect(t.speech.said).toHaveLength(0);
    });

    it('the quick clock starts when the last clip ends', async () => {
      const t = await openIt('student');
      t.clock.now += 4000; // the clips take 4 seconds
      await playThrough(t);
      t.clock.now += 1000;
      t.answer('map').click();
      // The next prompt: answered 3 s after its last clip, not quick.
      await playThrough(t);
      t.clock.now += 3000;
      t.answer(SC.formItems('A', 5)[1].answer).click();
      const file = await t.json();
      expect(file.items.slice(0, 2).map((x) => [x.itemId, x.ms, x.msAfterAudio, x.supports.automatic])).toEqual([['A5-1', 1000, 1000, 1], ['A5-2', 3000, 3000, 0]]);
      expect(file.score.voiceFallbacks).toBe(0);
    });

    it('Hear it again plays the whole list again and counts a replay', async () => {
      const t = await openIt('student');
      await playThrough(t);
      t.replay();
      await playThrough(t);
      expect(t.kit.played).toEqual(['say:Put these sounds together.', 'sound:m', 'sound:a', 'sound:p', 'say:Put these sounds together.', 'sound:m', 'sound:a', 'sound:p']);
      t.answer('map').click();
      const file = await t.json();
      expect(file.items[0].replays).toBe(1);
    });

    it('stops on Next and on Stop: a clip of the last prompt that ends later changes nothing', async () => {
      const t = await openIt('student');
      const a = t.kit.el();
      const staleEnd = a.onended;
      const pauses = t.kit.pauses;
      t.answer('map').click();
      expect(t.kit.pauses).toBeGreaterThan(pauses);
      expect(t.kit.played[t.kit.played.length - 1]).toBe('say:Put these sounds together.');
      staleEnd();
      await flush(); t.clock.gaps();
      // The second prompt (/r/ - /e/ - /d/) goes on from its own start, not from the first one's clips.
      expect(t.kit.played.slice(-1)).toEqual(['say:Put these sounds together.']);
      const p2 = t.kit.pauses;
      t.$(t.$('sc-stop') ? 'sc-stop' : 'b-stop').click(); t.clock.now += 1000; t.$(t.$('sc-stop') ? 'sc-stop' : 'b-stop').click();
      expect(t.kit.pauses).toBeGreaterThan(p2);
    });

    it('a missing clip: the device voice says that prompt, as before', async () => {
      const t = await openIt('student', { bank: fakeBank(['say:Put these sounds together.']) });
      expect(t.kit.played).toEqual([]);
      expect(t.speech.said).toHaveLength(1);
      expect(t.speech.said[0].text).toBe(SC.spokenPrompt(SC.formItems('A', 5)[0].prompt));
    });

    it('a clip that cannot play: the device voice says the prompt, and it is counted', async () => {
      const t = await openIt('student', { kit: audioKit({ reject: true }) });
      await flush();
      expect(t.speech.said).toHaveLength(1);
      const t2 = await openIt('student');
      // No sound within the clip's length and 3 s more.
      expect(t2.clock.has((ms) => ms === 3500)).toBe(true);
      t2.clock.run((ms) => ms === 3500);
      expect(t2.speech.said).toHaveLength(1);
      t2.speech.said[0].onend();
      t2.answer('map').click();
      expect((await t2.json()).score.voiceFallbacks).toBe(1);
    });

    it('each choice has a Hear button before it: plays that choice, is not an answer, and is counted', async () => {
      const t = await openIt('student');
      await playThrough(t);
      const hears = t.hears();
      expect(hears).toHaveLength(4);
      const labels = hears.map((h) => h.getAttribute('aria-label'));
      expect(labels.sort()).toEqual(['map', 'mop', 'mat', 'nap'].map((w) => 'Hear choice: ' + w).sort());
      // Before its answer in the keyboard order, and not one of the answer keys.
      for (const h of hears) {
        expect(h.nextElementSibling.textContent).toBe(h.getAttribute('aria-label').slice('Hear choice: '.length));
        expect(h.hasAttribute('data-sc-choice') || h.hasAttribute('data-key')).toBe(false);
      }
      const meta = t.meta();
      const mop = hears.find((h) => h.getAttribute('aria-label') === 'Hear choice: mop');
      mop.click();
      expect(t.kit.played[t.kit.played.length - 1]).toBe('word:mop');
      expect(t.meta()).toBe(meta);
      mop.click();
      t.answer('map').click();
      expect(t.meta()).not.toBe(meta);
      const file = await t.json();
      expect(file.items[0].choiceListens).toBe(2);
      expect(file.score.choiceListens).toBe(2);
      expect(file.items[0].replays).toBe(0);
    });

    it('sound and number choices play the recorded sound and the number word', async () => {
      const t = await openIt('student', { start: 3 });
      await playThrough(t);
      t.hears().find((h) => h.getAttribute('aria-label') === 'Hear choice: s').click();
      expect(t.kit.played[t.kit.played.length - 1]).toBe('sound:s');
      const t5 = await openIt('student', { start: 5 });
      for (let i = 0; i < 2; i++) { await playThrough(t5); t5.answer(SC.formItems('A', 5)[i].answer).click(); }
      await playThrough(t5);
      expect(SC.formItems('A', 5)[2].prompt).toBe('How many sounds are in "shoe"?');
      t5.hears().find((h) => h.getAttribute('aria-label') === 'Hear choice: 2').click();
      expect(t5.kit.played[t5.kit.played.length - 1]).toBe('word:two');
    });

    it('with no recordings there are no Hear buttons, and the device voice says the prompt as before', async () => {
      const t = await openIt('student', { bank: null });
      expect(t.hears()).toHaveLength(0);
      expect(t.answers()).toHaveLength(4);
      expect(t.speech.said).toHaveLength(1);
      expect(t.kit.played).toEqual([]);
    });

    it('adult-led default: auto-plays the recording, holds timer until voice ends, supports Start/Stop/Restart timer, and Undo stops audio', async () => {
      const t = await openIt('adult');
      const timerEl = t.$('sc-timer') || t.$('r-timer');
      const toggleBtn = t.$('sc-timer-toggle') || t.$('b-timer-toggle');
      const resetBtn = t.$('sc-timer-reset') || t.$('b-timer-reset');
      const autoBtn = t.$('sc-autoplay') || t.$('b-autoplay');
      // Auto-play is ON by default; timer waits while prompt plays and does NOT count prompt duration.
      expect(autoBtn.getAttribute('aria-pressed')).toBe('true');
      expect(t.kit.played).toEqual(['say:Put these sounds together.']);
      expect(t.speech.said).toHaveLength(0);
      expect(timerEl.textContent).toMatch(/0\.0 s · Listening/);
      expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
      t.clock.now += 4000; // 4 seconds pass while clips play
      await playThrough(t);
      // Timer starts fresh at 0.0 s right when the last clip ends.
      expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
      expect(timerEl.textContent).toBe('0.0 s');
      // Pause after 1.2 s -> frozen at 1.2 s, Resume adds 0.8 s -> 2.0 s, Restart resets to 0.0 s and runs.
      t.clock.now += 1200;
      toggleBtn.click();
      expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
      expect(timerEl.textContent).toBe('1.2 s · Paused');
      t.clock.now += 5000; // time passes while paused -> stays frozen
      toggleBtn.click(); // resume
      t.clock.now += 800;
      toggleBtn.click(); // pause again at 2.0 s
      expect(timerEl.textContent).toBe('2.0 s · Paused');
      resetBtn.click(); // restart fresh from 0.0 s
      expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
      expect(timerEl.textContent).toBe('0.0 s');
      t.clock.now += 900;
      const quickId = t.$('sc-btn-quick') ? 'sc-btn-quick' : 'b-quick';
      t.$(quickId).click();
      // Next item auto-plays; Undo stops it cleanly.
      const pauses = t.kit.pauses;
      t.$(t.$('sc-undo') ? 'sc-undo' : 'b-undo').click();
      expect(t.kit.pauses).toBeGreaterThan(pauses);
    });

    it('adult-led with Auto-play voice Off: nothing plays by itself and timer stays Ready until Start timer or Read prompt aloud finishes', async () => {
      const t = await openIt('adult', { autoPlayVoice: false });
      const timerEl = t.$('sc-timer') || t.$('r-timer');
      const toggleBtn = t.$('sc-timer-toggle') || t.$('b-timer-toggle');
      const autoBtn = t.$('sc-autoplay') || t.$('b-autoplay');
      expect(autoBtn.getAttribute('aria-pressed')).toBe('false');
      expect(t.kit.played).toEqual([]);
      t.clock.now += 6000; // 6 seconds pass before examiner presses Start -> timer stays at 0.0 s Ready!
      expect(timerEl.textContent).toBe('0.0 s · Ready');
      expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
      // Manual Start timer starts from 0.0 s, and Read prompt aloud resets & waits until voice finishes.
      toggleBtn.click();
      expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
      t.clock.now += 1500;
      t.replay();
      expect(t.kit.played).toEqual(['say:Put these sounds together.']);
      expect(timerEl.textContent).toMatch(/0\.0 s · Listening/);
      expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
      await playThrough(t);
      expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
      expect(timerEl.textContent).toBe('0.0 s');
    });

    it('0.75x Slower audio toggle applies 0.75 playbackRate and records slowAudio in result JSON', async () => {
      const t = await openIt('adult', { autoPlayVoice: false });
      const slowBtn = t.$('sc-slow') || t.$('b-slow-audio');
      expect(slowBtn).toBeTruthy();
      expect(slowBtn.getAttribute('aria-pressed')).toBe('false');
      slowBtn.click();
      expect(slowBtn.getAttribute('aria-pressed')).toBe('true');
      t.replay();
      expect(t.kit.elements.length).toBeGreaterThan(0);
      expect(t.kit.elements[0].playbackRate).toBe(0.75);
      await playThrough(t);
      t.$(t.$('sc-btn-quick') ? 'sc-btn-quick' : 'b-quick').click();
      const res = await t.json();
      expect(res.score.slowAudioUsed).toBe(true);
      expect(res.items[0].slowAudio).toBe(true);
    });
  });
}

describe('Sound Skills Check live page persists examiner audio preferences in localStorage', () => {
  it('saves autoPlayVoice and slowAudio across reloads and clears them on Reset', async () => {
    const dom1 = new JSDOM(read('packets-sound-check.html'), { url: 'https://packets.test/packets-sound-check.html', runScripts: 'outside-only' });
    const w1 = dom1.window;
    w1.AlloSoundCheckAudio = fakeBank();
    for (const s of w1.document.querySelectorAll('script[src]')) {
      const src = s.getAttribute('src');
      if (src !== 'packets_sound_check_audio.js') w1.eval(read(src));
    }
    const autoBox1 = w1.document.getElementById('sc-autoplay-setup');
    expect(autoBox1.checked).toBe(true);
    autoBox1.checked = false;
    autoBox1.dispatchEvent(new w1.Event('change', { bubbles: true }));
    w1.document.getElementById('sc-slow').click();
    const rawSaved = w1.localStorage.getItem('alloflow_sound_check_prefs_v1');
    expect(JSON.parse(rawSaved)).toEqual({ autoPlayVoice: false, slowAudio: true });
    w1.close();

    // Fresh page load restores saved preferences cleanly
    const dom2 = new JSDOM(read('packets-sound-check.html'), { url: 'https://packets.test/packets-sound-check.html', runScripts: 'outside-only' });
    const w2 = dom2.window;
    w2.localStorage.setItem('alloflow_sound_check_prefs_v1', rawSaved);
    w2.AlloSoundCheckAudio = fakeBank();
    for (const s of w2.document.querySelectorAll('script[src]')) {
      const src = s.getAttribute('src');
      if (src !== 'packets_sound_check_audio.js') w2.eval(read(src));
    }
    expect(w2.document.getElementById('sc-autoplay-setup').checked).toBe(false);
    expect(w2.document.getElementById('sc-slow').getAttribute('aria-pressed')).toBe('true');

    // Reset (#forget) clears prefs and restores defaults (autoPlayVoice: true, slowAudio: false)
    const forgetBtn = w2.document.getElementById('forget');
    if (forgetBtn) {
      forgetBtn.click();
      expect(w2.document.getElementById('sc-autoplay-setup').checked).toBe(true);
      expect(w2.document.getElementById('sc-slow').getAttribute('aria-pressed')).toBe('false');
      expect(w2.localStorage.getItem('alloflow_sound_check_prefs_v1')).toBeNull();
    }
    w2.close();
  });
});

describe('the downloaded file carries the clips of its own form only', () => {
  const bank = fakeBank();
  const scriptOf = (html) => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const carried = (html) => new Set((html.match(/data:audio\/mpeg;base64,[A-Za-z0-9+/=]+/g) || []).map(keyOf));
  it('each form and mode: its prompts (and in student mode its choices), nothing of the other forms; it parses and is closed', () => {
    for (const form of ['A', 'B', 'C']) {
      for (const mode of ['student', 'adult']) {
        const built = SC.buildOfflineHtml({ form, startLevel: 3, mode, audio: bank });
        const scripts = scriptOf(built.html);
        expect(scripts).toHaveLength(1);
        expect(() => new Function(scripts[0])).not.toThrow();
        const rep = VERIFY.verifyPacket(built.html);
        expect(rep.result, form + mode).toBe('closed');
        expect(rep.counts.notExpected, form + mode).toBe(0);
        const want = new Set();
        ALL.filter((it) => it.form === form).forEach((it) => {
          SC.resolvePrompt(it.prompt, bank).forEach((s) => want.add(s.key));
          if (mode === 'student') it.choices.forEach((c) => want.add(SC.resolveChoice(c, bank).key));
        });
        expect([...carried(built.html)].sort(), form + mode).toEqual([...want].sort());
        const manifest = JSON.parse(built.html.match(/<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/)[1]);
        expect(manifest.recordings.clips).toBe(want.size);
        expect(manifest.recordings.humanReviewed).toBe(false);
        expect(manifest.speech.engine).toBe('speechSynthesis');
      }
    }
    // A prompt only Form B has is not in a Form A file.
    expect(carried(SC.buildOfflineHtml({ form: 'A', mode: 'student', audio: bank }).html).has('say:Say football without ball.')).toBe(false);
    // No bank: no recordings, as before.
    expect(SC.buildOfflineHtml({ form: 'A', mode: 'student', audio: null }).html).not.toMatch(/data:audio\//);
  });

  it('with the real recordings: sizes per form, each parses, and the file is closed', () => {
    if (!existsSync(DATA)) return;
    const real = require('../' + DATA);
    for (const form of ['A', 'B', 'C']) {
      for (const mode of ['student', 'adult']) {
        const built = SC.buildOfflineHtml({ form, startLevel: 3, mode, audio: real });
        expect(() => new Function(scriptOf(built.html)[0])).not.toThrow();
        expect(VERIFY.verifyPacket(built.html).result).toBe('closed');
        expect(Buffer.byteLength(built.html), form + mode).toBeLessThan(3 * 1024 * 1024);
      }
    }
  });
});

describe('the page and the file style the Hear button at least 44 px', () => {
  it('in the page stylesheet and in the file', () => {
    const css = read('packets-sound-check.css');
    expect(css).toMatch(/\.sc-hear-btn \{[^}]*min-width: 3rem;[^}]*min-height: 3\.5rem;/);
    expect(SC.buildOfflineHtml({ form: 'A', mode: 'student', audio: fakeBank() }).html).toMatch(/\.ch>button\.hear\{[^}]*min-width:48px;min-height:48px;/);
  });
});
