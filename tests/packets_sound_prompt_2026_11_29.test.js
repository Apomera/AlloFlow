// 2026-11-29: the Sound Skills Check prompt on the student's screen. Bundle patch 0013 (no slash notation a child
// cannot read) and the device-voice part of 0017 (only a voice that runs on the device), ported onto the local work
// of the same day, where a student-mode prompt is said and not printed. Aaron's choice: keep that; when the device
// has no voice of its own, or the voice fails or does not start within 4 s, print the prompt in the readable form
// ("m · a · p", the sound "s") with a note that an adult reads it aloud. The adult's screen keeps the notation.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const sc = require('../packet_sound_check_builder.js');
const read = (f) => readFileSync(f, 'utf8');
const flush = async (n = 10) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const DOT = String.fromCharCode(0xb7);
const open = [];
afterEach(() => { while (open.length) { try { open.pop().close(); } catch (_) { /* closed */ } } });
const quietConsole = () => { const vc = new VirtualConsole(); vc.on('jsdomError', () => {}); return vc; };

const MAP = 'Put these sounds together: /m/ - /a/ - /p/.';
const MAP_READ = 'Put these sounds together: m ' + DOT + ' a ' + DOT + ' p.';
const LOCAL = { name: 'On-device English', lang: 'en-US', localService: true };
const CLOUD = { name: 'Cloud English', lang: 'en-US', localService: false };

function speechMock(voices) {
  const said = [];
  return { said, synth: { getVoices: () => voices, speak(u) { said.push(u); }, cancel() {} }, Utterance: class { constructor(t) { this.text = String(t || ''); } } };
}
// Installs the mock (or takes speech away) and holds the 4-second "did the voice start" wait for the test to run.
function stage(w, speech) {
  if (speech) { w.speechSynthesis = speech.synth; w.SpeechSynthesisUtterance = speech.Utterance; }
  else { delete w.speechSynthesis; delete w.SpeechSynthesisUtterance; }
  const waits = [], disarms = [];
  const realSet = w.setTimeout.bind(w);
  w.setTimeout = (fn, ms, ...rest) => { if (ms === 4000) { waits.push(fn); return 0; } if (ms === 6000) { disarms.push(fn); return 0; } return realSet(fn, ms, ...rest); };
  return { runWaits() { waits.splice(0).forEach((fn) => fn()); }, runDisarms() { disarms.splice(0).forEach((fn) => fn()); } };
}

async function openPage(mode, speech) {
  const dom = new JSDOM(read('packets-sound-check.html'), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/packets-sound-check.html', virtualConsole: quietConsole() });
  const w = dom.window;
  open.push(w);
  const timers = stage(w, speech);
  w.URL.createObjectURL = () => 'blob:x';
  w.URL.revokeObjectURL = () => {};
  for (const f of ['packets-page.js', 'packets_handoff.js', 'packets_zip.js', 'packet_sound_check_builder.js', 'packets-sound-check.js']) {
    try { w.eval(read(f)); } catch (_) { /* a helper this test does not need */ }
  }
  await flush();
  const $ = (id) => w.document.getElementById(id);
  w.document.querySelector('input[name="sc-mode"][value="' + mode + '"]').checked = true;
  $('sc-form').value = 'A';
  $('sc-start').value = '5';
  $('sc-adj').selectedIndex = 1;
  $('sc-animal').selectedIndex = 1;
  $('sc-begin').click();
  await flush();
  return { $, timers, prompt: () => $('sc-prompt-text').textContent, note: () => ($('sc-run-note').hidden ? '' : $('sc-run-note').textContent) };
}

async function openFile(mode, speech) {
  let timers;
  const out = sc.buildOfflineHtml({ form: 'A', mode, startLevel: 5, studentCode: 'Amber Fox' });
  const dom = new JSDOM(out.html || out, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packets.test/offline.html', virtualConsole: quietConsole(), beforeParse(w) { timers = stage(w, speech); } });
  const w = dom.window;
  open.push(w);
  await flush();
  const $ = (id) => w.document.getElementById(id);
  $('b-start').click();
  await flush();
  return { $, timers, prompt: () => $('r-prompt').textContent, note: () => ($('r-note').hidden ? '' : $('r-note').textContent) };
}

describe('Sound Skills Check: a prompt a child can read, in the builder', () => {
  const allItems = () => ['A', 'B', 'C'].flatMap((f) => [1, 2, 3, 4, 5, 6, 7].flatMap((lv) => sc.formItems(f, lv)));

  it('every prompt prints without slashes for a student, and the adult screen, the speech and the answers are unchanged', () => {
    const items = allItems();
    expect(items.length).toBe(84);
    for (const it of items) {
      expect(sc.printedPrompt(it.prompt, 'student'), it.id).not.toMatch(/\//);
      expect(sc.printedPrompt(it.prompt, 'adult')).toBe(it.prompt);
    }
    expect(sc.printedPrompt(MAP, 'student')).toBe(MAP_READ);
    expect(sc.printedPrompt('Say "stop" without /s/.', 'student')).toBe('Say "stop" without the sound "s".');
    expect(sc.printedPrompt('Say "cat". Change /a/ to /o/.', 'student')).toBe('Say "cat". Change the sound "a" to the sound "o".');
    // Speech is as before.
    expect(sc.spokenPrompt(MAP)).toBe('Put these sounds together: m, a, p.');
    expect(sc.spokenPrompt('Say "stop" without /s/.')).toBe('Say "stop" without the sound "s".');
  });
});

for (const [name, openIt] of [['the live page', openPage], ['the downloaded file', openFile]]) {
  describe('Sound Skills Check, ' + name + ': the student hears the prompt; printed only when the device cannot say it', () => {
    it('with a voice that runs on the device: the screen says to listen and the voice says the prompt', async () => {
      const speech = speechMock([CLOUD, LOCAL]);
      const t = await openIt('student', speech);
      expect(t.prompt()).toBe(sc.LISTEN_LINE);
      expect(speech.said).toHaveLength(1);
      expect(speech.said[0].text).toBe(sc.spokenPrompt(MAP));
      expect(speech.said[0].voice).toBe(LOCAL);
      expect(t.note()).toBe('');
    });

    it('with only a cloud voice: nothing is sent to it, and the prompt is printed to read, with the adult note', async () => {
      const speech = speechMock([CLOUD]);
      const t = await openIt('student', speech);
      expect(speech.said).toHaveLength(0);
      expect(t.prompt()).toBe(MAP_READ);
      expect(t.note()).toBe('This device has no built-in voice that works offline. An adult reads the prompt aloud.');
    });

    it('with no speech at all: the readable prompt and the adult note', async () => {
      const t = await openIt('student', null);
      expect(t.prompt()).toBe(MAP_READ);
      expect(t.note()).toMatch(/An adult reads the prompt aloud\.$/);
    });

    it('when the voice fails, or does not start within 4 seconds: the readable prompt and the adult note', async () => {
      const failed = await openIt('student', speechMock([LOCAL]));
      expect(failed.prompt()).toBe(sc.LISTEN_LINE);
      const s1 = speechMock([LOCAL]);
      const f2 = await openIt('student', s1);
      s1.said[0].onerror({ error: 'synthesis-failed' });
      expect(f2.prompt()).toBe(MAP_READ);
      expect(f2.note()).toBe('The device voice could not say the prompt. An adult reads the prompt aloud.');

      const silent = await openIt('student', speechMock([LOCAL]));
      silent.timers.runWaits();
      expect(silent.prompt()).toBe(MAP_READ);
      expect(silent.note()).toBe('The device voice did not start. An adult reads the prompt aloud.');
    });

    it('a stray Stop tap does not lose the adult note: it comes back when the Stop prompt clears', async () => {
      const t = await openIt('student', null);
      const stopId = t.$('sc-stop') ? 'sc-stop' : 'b-stop';
      const adultNote = t.note();
      expect(adultNote).toMatch(/An adult reads the prompt aloud\.$/);
      t.$(stopId).click();
      expect(t.note()).toMatch(/Stop again to end/);
      t.timers.runDisarms();
      expect(t.note()).toBe(adultNote);
    });

    it('the adult screen keeps the sound notation', async () => {
      const t = await openIt('adult', speechMock([LOCAL]));
      expect(t.prompt()).toBe(MAP);
    });
  });
}
