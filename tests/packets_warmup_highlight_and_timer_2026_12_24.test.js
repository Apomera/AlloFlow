// 2026-12-24: Behavioral Vitest suite for:
//   1. Phonics Sound Warm-up target-letter highlight (word_sounds_packet_builder.js + word_sounds_take_home_loader.js)
//   2. SEL Focus & Break Timer editable custom duration + optional gentle Web Audio ring + Task Chunks step timer (packet_sel_builder.js + packets-sel.html + packets-sel.js)
import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const makeParts = require(path.join(ROOT, 'dev-tools', 'make_word_sounds_packet.cjs')).loadParts();
const selBuilder = require(path.join(ROOT, 'packet_sel_builder.js'));

const tinyWav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const openDoms = [];

afterEach(() => {
  while (openDoms.length) {
    try { openDoms.pop().window.close(); } catch (_) {}
  }
});

function createAudioContextSpy() {
  const oscCalls = [];
  class FakeAudioContext {
    constructor() {
      this.currentTime = 0;
      this.state = 'running';
      this.destination = {};
      this.closed = false;
    }
    resume() { return Promise.resolve(); }
    close() { this.closed = true; return Promise.resolve(); }
    createOscillator() {
      const rec = { type: 'sine', frequency: { setValueAtTime(v) { rec.freq = v; } }, started: false, stopped: false };
      oscCalls.push(rec);
      return {
        set type(v) { rec.type = v; },
        get type() { return rec.type; },
        frequency: rec.frequency,
        connect() {},
        start() { rec.started = true; },
        stop() { rec.stopped = true; },
      };
    }
    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          linearRampToValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
      };
    }
  }
  return { FakeAudioContext, oscCalls };
}

function mountTakeHomeHtml(html, { FakeAudioContext, onInterval } = {}) {
  const played = [];
  const intervals = [];
  const dom = new JSDOM(html, {
    url: 'https://packets.test/take-home.html',
    runScripts: 'dangerously',
    beforeParse(win) {
      win.Audio = class extends win.EventTarget {
        constructor(src) {
          super();
          this.src = src || '';
          this.paused = true;
        }
        play() {
          this.paused = false;
          played.push(this.src);
          setTimeout(() => {
            if (!this.paused) {
              this.dispatchEvent(new win.Event('ended'));
              if (typeof this.onended === 'function') this.onended();
            }
          }, 0);
          return Promise.resolve();
        }
        pause() { this.paused = true; }
      };
      if (FakeAudioContext) {
        win.AudioContext = FakeAudioContext;
        win.webkitAudioContext = FakeAudioContext;
      }
      if (onInterval) {
        const origSetInterval = win.setInterval.bind(win);
        const origClearInterval = win.clearInterval.bind(win);
        let nextId = 1000;
        const active = new Map();
        win.setInterval = (fn, ms) => {
          if (ms === 1000) {
            const id = ++nextId;
            active.set(id, fn);
            intervals.push({ id, fn, active });
            onInterval(fn, id, active);
            return id;
          }
          return origSetInterval(fn, ms);
        };
        win.clearInterval = (id) => {
          if (active.has(id)) active.delete(id);
          else origClearInterval(id);
        };
      }
    },
  });
  openDoms.push(dom);
  return { dom, win: dom.window, doc: dom.window.document, played, intervals };
}

describe('Phonics Sound Warm-up target-letter highlight', () => {
  const wavTag = (b) => 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAA' + b;
  const makeBanks = () => ({
    words: { hop: wavTag('AQ=='), pan: wavTag('Ag=='), ship: wavTag('Aw=='), cat: wavTag('BA=='), sun: wavTag('BQ==') },
    phonemes: { h: wavTag('Bg=='), o: wavTag('Bw=='), p: wavTag('CA=='), a: wavTag('CQ=='), n: wavTag('Cg=='), sh: wavTag('Cw=='), i: wavTag('DA=='), k: wavTag('DQ=='), t: wavTag('Dg=='), s: wavTag('Dw=='), u: wavTag('EA==') },
    instructions: { inst_spelling_bee: tinyWav, inst_missing_letter: tinyWav, mapping: tinyWav },
    isolation: {}, teach: {}, nonwords: {},
  });

  const buildWarmup = (words, soundWarmupSounds) => makeParts.builder.buildPacket({
    core: makeParts.core,
    dictionary: makeParts.dictionary,
    wordlist: makeParts.wordlist,
    loader: makeParts.loader,
    words,
    activities: ['spelling_bee'],
    title: 'Warm-up Highlight Test',
    seed: 11,
    soundWarmup: true,
    soundWarmupSounds,
    banks: makeBanks(),
  });

  it('prefers first-sound words (pan over hop) and computes exact highlightRange for ho+p and sh+ip', async () => {
    // When both hop and pan are in the lesson, /p/ prefers pan ([0,1]) over hop ([2,3])
    const preferFirst = await buildWarmup(['hop', 'pan'], ['p']);
    const firstRow = preferFirst.lesson.soundWarmup.sounds[0];
    expect(firstRow.example).toBe('pan');
    expect(firstRow.highlightRange).toEqual([0, 1]);
    expect(firstRow.highlightText).toBe('p');

    // When only hop and ship are in the lesson, /p/ highlights trailing p ([2,3]) and /sh/ highlights sh ([0,2])
    const exact = await buildWarmup(['hop', 'ship'], ['p', 'sh']);
    const [pRow, shRow] = exact.lesson.soundWarmup.sounds;
    expect(pRow.example).toBe('hop');
    expect(pRow.highlightRange).toEqual([2, 3]);
    expect(pRow.highlightText).toBe('p');
    expect(shRow.example).toBe('ship');
    expect(shRow.highlightRange).toEqual([0, 2]);
    expect(shRow.highlightText).toBe('sh');
  });

  it('renders <mark class="warmup-hl" data-sound-warmup-hl="1"> in exported standalone HTML with minimal audio and zero innerHTML', async () => {
    const made = await buildWarmup(['hop', 'ship'], ['p', 'sh']);
    expect(made.html).toContain('.warmup-hl{');
    expect(made.html).toContain('forced-colors:active');

    const { doc, played } = mountTakeHomeHtml(made.html);
    // Enter student code name and submit cover screen to enter Sound Warm-up
    const nameInput = doc.querySelector('input[type="text"]');
    if (nameInput) nameInput.value = 'Sam';
    const startBtn = [...doc.querySelectorAll('button')].find((b) => /Start|Begin|Continue/i.test(b.textContent));
    if (startBtn && !doc.querySelector('[data-sound-warmup="1"]')) startBtn.click();

    // Card 1: /p/ as in ho<mark>p</mark>
    expect(doc.querySelector('[data-sound-warmup="1"]')).toBeTruthy();
    const ex1 = doc.querySelector('[data-sound-warmup-example="1"]');
    const hl1 = ex1.querySelector('mark.warmup-hl[data-sound-warmup-hl="1"]');
    expect(hl1).toBeTruthy();
    expect(hl1.textContent).toBe('p');
    expect(ex1.textContent).toBe('As in: hop');
    expect(ex1.childNodes[0].textContent).toBe('As in: ho');

    // Minimal audio: clicking Hear sound plays only [soundClip, exClip] (2 clips in exact order, zero extra ordinal TTS)
    const hearBtn = doc.querySelector('[data-sound-warmup-hear="1"]');
    expect(hearBtn).toBeTruthy();
    played.length = 0;
    hearBtn.click();
    await new Promise((r) => setTimeout(r, 40));
    expect(played).toEqual([wavTag('CA=='), wavTag('AQ==')]);

    // Card 2: /sh/ as in <mark>sh</mark>ip
    doc.querySelector('[data-sound-warmup-next="1"]').click();
    const ex2 = doc.querySelector('[data-sound-warmup-example="1"]');
    const hl2 = ex2.querySelector('mark.warmup-hl[data-sound-warmup-hl="1"]');
    expect(hl2).toBeTruthy();
    expect(hl2.textContent).toBe('sh');
    expect(ex2.textContent).toBe('As in: ship');
    expect(ex2.childNodes[2].textContent).toBe('ip');

    // Static check: renderSoundWarmup uses pure DOM el() with zero innerHTML/outerHTML
    const loaderSrc = read('word_sounds_take_home_loader.js');
    const startIdx = loaderSrc.indexOf('var renderSoundWarmup = function');
    const endIdx = loaderSrc.indexOf('var hasVocabPreview = function', startIdx);
    const warmupSlice = loaderSrc.slice(startIdx, endIdx);
    expect(warmupSlice).not.toMatch(/\binnerHTML\b|\bouterHTML\b/);
  });
});

describe('SEL Focus & Break Timer editable duration, gentle ring, and Task Chunks timer', () => {
  it('exports playGentleTimerRing and safely plays a 3-note harmonic triad via Web Audio API', () => {
    expect(typeof selBuilder.playGentleTimerRing).toBe('function');
    const { FakeAudioContext, oscCalls } = createAudioContextSpy();
    expect(selBuilder.playGentleTimerRing({ AudioContext: FakeAudioContext })).toBe(true);
    expect(oscCalls).toHaveLength(3);
    expect(oscCalls.every((o) => o.started && o.stopped)).toBe(true);
    expect(selBuilder.playGentleTimerRing({})).toBe(false);
  });

  it('supports custom editable duration (7m 30s, 0m 45s via Enter, 45m 0s, 5s-60:00 clamp), Gentle Ring toggle, Test ring, and completion ring in exported Focus Timer HTML', () => {
    const built = selBuilder.buildSelPacket({
      loader: makeParts.loader,
      activity: 'sel_focus_timer',
      title: 'Calm Timer Check',
      skipStartScreen: true,
      items: [{
        id: 'tm-1',
        title: 'Focus & Break Timer',
        prompt: 'Pick a time and start when ready.',
        focusMinutes: 45,
        breakMinutes: 15,
        ringOnDone: true,
      }],
    });
    const { FakeAudioContext, oscCalls } = createAudioContextSpy();
    let tickFn = null;
    const { win, doc } = mountTakeHomeHtml(built.html, {
      FakeAudioContext,
      onInterval(fn) { tickFn = fn; },
    });

    const clock = () => doc.querySelector('.tm-clock').textContent.trim();
    expect(clock()).toBe('45:00');

    const minInp = doc.querySelector('[data-tm-custom-min="1"]');
    const secInp = doc.querySelector('[data-tm-custom-sec="1"]');
    const setBtn = doc.querySelector('[data-tm-set-custom="1"]');
    expect(doc.querySelector('[data-tm-custom-form="1"]')).toBeTruthy();

    // Set 7m 30s via button click
    minInp.value = '7';
    secInp.value = '30';
    setBtn.click();
    expect(clock()).toBe('07:30');

    // Set 0m 45s via Enter keydown on seconds input
    minInp.value = '0';
    secInp.value = '45';
    secInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(clock()).toBe('00:45');

    // Clamping: below 5s clamps to 00:05; above 60m clamps to 60:00
    minInp.value = '0';
    secInp.value = '1';
    setBtn.click();
    expect(clock()).toBe('00:05');

    minInp.value = '99';
    secInp.value = '30';
    setBtn.click();
    expect(clock()).toBe('60:00');

    // Test ring plays 3 oscillators
    oscCalls.length = 0;
    doc.querySelector('[data-tm-ring-test="1"]').click();
    expect(oscCalls).toHaveLength(3);

    // Set to 00:05, start timer, tick 5s -> hits 00:00 and plays gentle completion ring
    minInp.value = '0';
    secInp.value = '5';
    setBtn.click();
    oscCalls.length = 0;
    doc.querySelector('[data-tm-toggle]').click();
    for (let i = 0; i < 5; i++) tickFn();
    expect(clock()).toBe('00:00');
    expect(oscCalls).toHaveLength(3);

    // Mute Gentle Ring, set 00:05, run to 00:00 -> 0 oscillators played
    const ringToggle = doc.querySelector('[data-tm-ring-toggle="1"]');
    expect(ringToggle.getAttribute('aria-pressed')).toBe('true');
    ringToggle.click();
    expect(ringToggle.getAttribute('aria-pressed')).toBe('false');
    expect(ringToggle.textContent).toContain('Off');

    minInp.value = '0';
    secInp.value = '5';
    setBtn.click();
    oscCalls.length = 0;
    doc.querySelector('[data-tm-toggle]').click();
    for (let i = 0; i < 5; i++) tickFn();
    expect(clock()).toBe('00:00');
    expect(oscCalls).toHaveLength(0);
  });

  it('supports Task Chunks -1/+1 min step adjustment and optional completion ring', () => {
    const built = selBuilder.buildSelPacket({
      loader: makeParts.loader,
      activity: 'sel_task_chunks',
      title: 'Step Chunks Check',
      skipStartScreen: true,
      items: [{
        id: 'ck-1',
        title: 'Task Chunks',
        prompt: 'One small step at a time.',
        ringOnDone: true,
        steps: [
          { text: 'Read the directions', minutes: 1 },
          { text: 'Try item one', minutes: 2 },
        ],
      }],
    });
    const { FakeAudioContext, oscCalls } = createAudioContextSpy();
    let tickFn = null;
    const { doc } = mountTakeHomeHtml(built.html, {
      FakeAudioContext,
      onInterval(fn) { tickFn = fn; },
    });

    const ckClock = () => doc.querySelector('.ck-clock').textContent.trim();
    expect(ckClock()).toBe('01:00');

    // +1 min -> 02:00, -1 min -> 01:00
    doc.querySelector('[data-ck-timer-adj="1"]').click();
    expect(ckClock()).toBe('02:00');
    doc.querySelector('[data-ck-timer-adj="-1"]').click();
    expect(ckClock()).toBe('01:00');

    // Start step timer, tick 60s -> hits 00:00 and plays gentle ring
    oscCalls.length = 0;
    doc.querySelector('[data-ck-timer-toggle]').click();
    for (let i = 0; i < 60; i++) tickFn();
    expect(ckClock()).toBe('00:00');
    expect(oscCalls).toHaveLength(3);

    // Mute ring, reset, start, tick 60s -> stays silent (0 oscillators)
    const ckRing = doc.querySelector('[data-ck-ring-toggle="1"]');
    ckRing.click();
    expect(ckRing.getAttribute('aria-pressed')).toBe('false');
    doc.querySelector('[data-ck-timer-reset]').click();
    oscCalls.length = 0;
    doc.querySelector('[data-ck-timer-toggle]').click();
    for (let i = 0; i < 60; i++) tickFn();
    expect(ckClock()).toBe('00:00');
    expect(oscCalls).toHaveLength(0);
  });

  it('wires #f-tm-focus (max 60), #f-tm-break (max 30), and #f-tm-ring in packets-sel.html and packets-sel.js', () => {
    const html = read('packets-sel.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-sel.html', runScripts: 'outside-only' });
    openDoms.push(dom);
    const doc = dom.window.document;

    const focusInp = doc.getElementById('f-tm-focus');
    const breakInp = doc.getElementById('f-tm-break');
    const ringChk = doc.getElementById('f-tm-ring');
    expect(focusInp).toBeTruthy();
    expect(focusInp.getAttribute('min')).toBe('1');
    expect(focusInp.getAttribute('max')).toBe('60');
    expect(breakInp).toBeTruthy();
    expect(breakInp.getAttribute('min')).toBe('1');
    expect(breakInp.getAttribute('max')).toBe('30');
    expect(ringChk).toBeTruthy();
    expect(ringChk.checked).toBe(true);

    const js = read('packets-sel.js');
    expect(js).toContain("if ($('f-tm-ring')) $('f-tm-ring').checked = state.timer.ringOnDone !== false;");
    expect(js).toContain("if ($('f-tm-ring')) $('f-tm-ring').addEventListener('change'");
    expect(js).toContain('ringOnDone: tm.ringOnDone !== false');
  });
});

describe('packets-try.js DI cues editable timer & Present-Mode Think timer with gentle ring', () => {
  it('supports editable duration, Enter submit, Ring On/Off, Test ring, and completion ring in both DI cues drawer and Present Think timer', async () => {
    const { FakeAudioContext, oscCalls } = createAudioContextSpy();
    const activeIntervals = new Map();
    let nextIntId = 2000;
    const dom = new JSDOM(read('packets-try.html'), {
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/try-timer-test',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    openDoms.push(dom);
    const w = dom.window, d = w.document;
    w.AudioContext = FakeAudioContext;
    w.webkitAudioContext = FakeAudioContext;
    const origSetInt = w.setInterval.bind(w);
    const origClearInt = w.clearInterval.bind(w);
    w.setInterval = (fn, ms) => {
      if (ms === 1000) {
        const id = ++nextIntId;
        activeIntervals.set(id, fn);
        return id;
      }
      return origSetInt(fn, ms);
    };
    w.clearInterval = (id) => {
      if (activeIntervals.has(id)) activeIntervals.delete(id);
      else origClearInt(id);
    };
    const samplePacket = selBuilder.buildSelPacket({
      loader: makeParts.loader,
      activity: 'sel_focus_timer',
      title: 'DI Cues Preview Sample',
      skipStartScreen: true,
    });
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => samplePacket.html,
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/try-timer-blob';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await new Promise((r) => setTimeout(r, 40));

    // --- 1. DI cues drawer editable timer ---
    const diToggle = d.getElementById('try-di-toggle');
    expect(diToggle.hidden).toBe(false);
    diToggle.click();

    const diReadout = () => d.querySelector('[data-try-di-timer-readout="1"]').textContent.trim();
    const diStart = d.querySelector('[data-try-di-timer-toggle="1"]');
    const diMin = d.querySelector('[data-try-di-timer-min="1"]');
    const diSec = d.querySelector('[data-try-di-timer-sec="1"]');
    const diSet = d.querySelector('[data-try-di-timer-set="1"]');
    const diRing = d.querySelector('[data-try-di-timer-ring="1"]');
    const diTest = d.querySelector('[data-try-di-timer-ring-test="1"]');

    expect(diReadout()).toBe('5:00');
    expect(diStart.textContent).toBe('5m timer');

    // Set 2m 30s via Set button
    diMin.value = '2';
    diSec.value = '30';
    diSet.click();
    expect(diReadout()).toBe('2:30');
    expect(diStart.textContent).toBe('2m 30s timer');

    // Set 0m 5s via Enter keydown
    diMin.value = '0';
    diSec.value = '5';
    diSec.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(diReadout()).toBe('0:05');

    // Test ring plays 3-note triad
    oscCalls.length = 0;
    diTest.click();
    expect(oscCalls).toHaveLength(3);

    // Run 5s countdown with Ring: On -> plays completion ring
    oscCalls.length = 0;
    diStart.click();
    const diTick = [...activeIntervals.values()].at(-1);
    for (let i = 0; i < 5; i++) diTick();
    expect(diReadout()).toContain('0:00');
    expect(oscCalls).toHaveLength(3);

    // Toggle Ring: Off, set 0:05, run to 0:00 -> 0 oscillators played
    diRing.click();
    expect(diRing.getAttribute('aria-pressed')).toBe('false');
    expect(diRing.textContent).toBe('Ring: Off');
    diMin.value = '0';
    diSec.value = '5';
    diSet.click();
    oscCalls.length = 0;
    diStart.click();
    const diTick2 = [...activeIntervals.values()].at(-1);
    for (let i = 0; i < 5; i++) diTick2();
    expect(diReadout()).toContain('0:00');
    expect(oscCalls).toHaveLength(0);

    // --- 2. Present-Mode Think timer ---
    const presentBtn = d.getElementById('try-present');
    presentBtn.hidden = false;
    presentBtn.click();
    d.querySelector('[data-try-think="1"]').click();

    const thReadout = () => d.querySelector('[data-try-think-readout="1"]').textContent.trim();
    const thMin = d.querySelector('[data-try-think-custom-min="1"]');
    const thSec = d.querySelector('[data-try-think-custom-sec="1"]');
    const thSet = d.querySelector('[data-try-think-custom-set="1"]');
    const thRing = d.querySelector('[data-try-think-ring="1"]');
    const thChime = d.querySelector('[data-try-think-chime="1"]');
    const thTest = d.querySelector('[data-try-think-ring-test="1"]');

    // Custom 1m 15s via Set button
    thMin.value = '1';
    thSec.value = '15';
    thSet.click();
    expect(thReadout()).toContain('1:15');

    // Test ring plays 3 oscillators
    oscCalls.length = 0;
    thTest.click();
    expect(oscCalls).toHaveLength(3);

    // Custom 0m 5s via Enter -> starts countdown; tick 5s -> plays completion ring
    thMin.value = '0';
    thSec.value = '5';
    oscCalls.length = 0;
    thSec.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(thReadout()).toContain('0:05');
    const thTick = [...activeIntervals.values()].at(-1);
    for (let i = 0; i < 5; i++) thTick();
    expect(thReadout()).toContain('0:00');
    expect(oscCalls).toHaveLength(3);

    // Toggle Ring: Off syncs hidden Wave-45 [data-try-think-chime="1"] and silences completion ring
    thRing.click();
    expect(thRing.getAttribute('aria-pressed')).toBe('false');
    expect(thRing.textContent).toBe('Ring: Off');
    expect(thChime.getAttribute('aria-pressed')).toBe('false');
    expect(thChime.textContent).toBe('Chime: Off');

    thMin.value = '0';
    thSec.value = '5';
    oscCalls.length = 0;
    thSet.click();
    const thTick2 = [...activeIntervals.values()].at(-1);
    for (let i = 0; i < 5; i++) thTick2();
    expect(thReadout()).toContain('0:00');
    expect(oscCalls).toHaveLength(0);
  });
});
