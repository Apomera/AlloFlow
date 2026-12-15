// Wave 39 — 2026-12-13:
// 1. Offline Take-Home Read-Aloud, Keypad & Quick Naming (word_sounds_take_home_loader.js):
//    scale takeHomeReadAloud device-voice wait timeout by Math.max(0.5, rate) so 0.6x/0.8x slow speech never times out mid-sentence;
//    ignore Ctrl/Cmd/Alt+Enter in takeHomeKeypad and symbol_runner textInput.
// 2. My Words Editor Panel (packets-words.js): Enter saves letters, Escape cancels sound editing, audio clears on onended/onerror, and pagehide releases mic/audio.
// 3. Feedback Inbox (packets-feedback.js): Escape cancels an in-flight feedback POST, pagehide aborts cleanly, and selectedIndex is guarded while keeping strict no-storage privacy.
// 4. 4-copy SHA-256 mirror parity for all 3 Wave 39 deliverables.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const opened = [];
afterEach(() => {
  vi.useRealTimers();
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wait = (ms = 15) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, ms = 2000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (fn()) return true;
    await wait(15);
  }
  return !!fn();
}

describe('Wave 39 — Slow Read-Aloud timeout scaling, My Words editor/mic lifecycle, and Feedback Escape cancel', () => {
  it('1. takeHomeReadAloud scales slow-speech timeout by rate; takeHomeKeypad & symbol_runner guard modified Enter', () => {
    vi.useFakeTimers();
    require(resolve(ROOT, 'word_sounds_take_home_loader.js'));
    const loader = globalThis.AlloWordSoundsTakeHome;

    // 1a. takeHomeReadAloud slow-rate (0.6x) timeout scaling
    const dom = new JSDOM('<!doctype html><html lang="en"><body><div id="app"><div id="root"><p class="q">Check the slow sentence carefully.</p></div></div></body></html>', { pretendToBeVisual: true });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.setTimeout = globalThis.setTimeout.bind(globalThis);
    w.clearTimeout = globalThis.clearTimeout.bind(globalThis);
    const utterances = [];
    let cancelled = 0;
    w.speechSynthesis = {
      speaking: false,
      pending: false,
      getVoices: () => [{ name: 'Local English', lang: 'en-US', localService: true }],
      speak(u) { w.speechSynthesis.speaking = true; utterances.push(u); },
      cancel() { cancelled++; w.speechSynthesis.speaking = false; },
      addEventListener() {},
      removeEventListener() {},
    };
    w.SpeechSynthesisUtterance = class {
      constructor(t) { this.text = String(t || ''); }
    };
    const el = (tag, attrs, children) => {
      const node = d.createElement(tag);
      Object.keys(attrs || {}).forEach((k) => {
        if (attrs[k] === false || attrs[k] == null) return;
        if (k === 'on') Object.keys(attrs.on).forEach((ev) => node.addEventListener(ev, attrs.on[ev]));
        else if (k === 'text') node.textContent = attrs.text;
        else if (k === 'hidden') node.hidden = !!attrs.hidden;
        else node.setAttribute(k, attrs[k]);
      });
      (children || []).forEach((c) => {
        if (c == null || c === false) return;
        node.appendChild(typeof c === 'string' ? d.createTextNode(c) : c);
      });
      return node;
    };

    const root = d.getElementById('root');
    const sampleText = 'Read this careful thirty character sentence aloud.';
    const unscaledMs = 2000 + sampleText.length * 130; // 8500 ms
    const scaledMs = Math.ceil(unscaledMs / 0.6); // 14167 ms
    const src = read('word_sounds_take_home_loader.js');

    const ctx = {
      el,
      root,
      L: {},
      speedRate: () => 0.6,
      announce() {},
      support() {},
    };
    loader._readAloud(ctx, loader._deviceVoice, { getText: () => sampleText });
    const btn = root.querySelector('[data-read-aloud-btn]');
    const failNote = root.querySelector('[data-read-aloud-failed]');
    btn.click();
    expect(utterances).toHaveLength(1);
    expect(utterances[0].rate).toBe(0.6);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    const cancelledAtStart = cancelled;

    // Past the old unscaled 1.0x timeout (unscaledMs + 500ms), slow 0.6x speech MUST NOT have failed yet!
    vi.advanceTimersByTime(unscaledMs + 500);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(failNote.hidden).toBe(true);
    expect(cancelled).toBe(cancelledAtStart);

    // Past the scaled slow timeout (scaledMs), a voice that never fired onstart cleanly fails & resets the button.
    vi.advanceTimersByTime(scaledMs - unscaledMs);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(failNote.hidden).toBe(false);
    expect(cancelled).toBeGreaterThan(cancelledAtStart);

    // 1b. takeHomeKeypad modifier-Enter guard
    const submitted = [];
    const pad = loader._keypad(el, w, {}, { onNext: (val) => submitted.push(val) });
    d.body.appendChild(pad.node);
    pad.set('42');
    pad.input.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    pad.input.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', metaKey: true, bubbles: true, cancelable: true }));
    pad.input.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', altKey: true, bubbles: true, cancelable: true }));
    expect(submitted).toEqual([]);
    pad.input.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(submitted).toEqual(['42']);

    // 1c. symbol_runner textInput checks ctrlKey/metaKey/altKey BEFORE Enter
    expect(src).toMatch(/textInput\.addEventListener\('keydown',\s*function\s*\(e\)\s*\{\s*if\s*\(e\.repeat\s*\|\|\s*e\.isComposing\s*\|\|\s*e\.keyCode\s*===\s*229\s*\|\|\s*e\.ctrlKey\s*\|\|\s*e\.metaKey\s*\|\|\s*e\.altKey\)\s*return;/);
    expect(loader).toBeTruthy();
  });

  it('2. My Words editor (packets-words.js) saves on Enter, cancels on Escape, clears finished Audio, and stops mic on pagehide', async () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-make.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;

    let audioInstances = [];
    w.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.paused = false;
        audioInstances.push(this);
      }
      play() { return Promise.resolve(); }
      pause() { this.paused = true; }
    };
    let tracksStopped = 0;
    Object.defineProperty(w.navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: () => Promise.resolve({
          getTracks: () => [{ stop() { tracksStopped++; } }],
        }),
      },
    });
    w.MediaRecorder = class FakeRecorder {
      constructor() { this.state = 'inactive'; }
      start() { this.state = 'recording'; }
      stop() { this.state = 'inactive'; }
    };

    w.eval(read('packets-words.js'));
    const savedCalls = [];
    const store = {
      available: async () => true,
      put: async (_word, patch) => {
        savedCalls.push(patch);
        return { word: 'cat', sounds: patch.sounds };
      },
      get: async () => null,
      LIMITS: { sounds: 24, clipBytes: 409600 },
    };
    const kit = w.AlloPacketWordPanel.create({
      document: d,
      store,
      core: {
        alignGraphemes: (word, sounds) => sounds.map((s, i) => ({ text: word[i] || s, start: i, size: 1, at: i })),
        dictionarySounds: () => ({ sounds: ['k', 'a', 't'] }),
      },
      inventory: ['k', 'a', 't', 's', 'sh'],
      bankClip: () => 'data:audio/wav;base64,UklGRg==',
      bankNote: () => 'Built-in recording',
    });

    const host = d.getElementById('host');
    const p = kit.open(host, 'cat', { openEditor: true });
    expect(await waitUntil(() => !!p.root.querySelector('input[type="text"]'))).toBe(true);

    const lettersInput = p.root.querySelector('input[type="text"]');
    expect(lettersInput).toBeTruthy();

    // Ctrl+Enter & repeat Enter & IME Enter must NOT save
    lettersInput.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    lettersInput.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true }));
    lettersInput.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
    await wait(15);
    expect(savedCalls).toHaveLength(0);

    // Genuine Escape cancels the sound editor and closes it
    const escEv = new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    lettersInput.dispatchEvent(escEv);
    expect(escEv.defaultPrevented).toBe(true);
    expect(p.busy()).toBe(false);

    // Re-open sound editor and press genuine Enter in letters input -> saves sounds!
    p.openSoundsEditor();
    const lettersInput2 = p.root.querySelector('input[type="text"]');
    expect(lettersInput2).toBeTruthy();
    lettersInput2.value = 'c a t';
    lettersInput2.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(await waitUntil(() => savedCalls.length === 1 && !p.busy())).toBe(true);
    expect(p.busy()).toBe(false);

    // Play built-in clip: onended releases audio handler cleanly
    const hearBtn = p.root.querySelector('[data-wp="play"]');
    expect(hearBtn).toBeTruthy();
    hearBtn.click();
    expect(await waitUntil(() => audioInstances.length === 1)).toBe(true);
    expect(typeof audioInstances[0].onended).toBe('function');
    audioInstances[0].onended();
    expect(audioInstances[0].onended).toBeNull();

    // Start recording and fire pagehide -> microphone tracks are released!
    const recBtn = p.root.querySelector('[data-wp="record"]');
    expect(recBtn).toBeTruthy();
    recBtn.click();
    expect(await waitUntil(() => !!p.root.querySelector('[data-wp="stop"]'))).toBe(true);
    w.dispatchEvent(new w.Event('pagehide'));
    expect(tracksStopped).toBeGreaterThanOrEqual(1);
    expect(p.busy()).toBe(false);
    p.destroy();
  });

  it('3. Feedback Inbox (packets-feedback.js) cancels in-flight POST on genuine Escape, aborts on pagehide, and keeps zero storage/innerHTML', async () => {
    expect(read('packets-feedback.js')).not.toMatch(/localStorage|sessionStorage|indexedDB|innerHTML/);

    const dom = new JSDOM(read('packets-feedback.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/site/packets-feedback.html#from-packets-make',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;

    let fetchCount = 0;
    let lastSignal = null;
    w.fetch = (_url, opts) => {
      fetchCount++;
      lastSignal = opts && opts.signal;
      return new Promise((_res, rej) => {
        if (lastSignal) {
          lastSignal.addEventListener('abort', () => {
            const err = new Error('Aborted');
            err.name = 'AbortError';
            rej(err);
          });
        }
      });
    };

    for (const s of d.querySelectorAll('script[src]')) w.eval(read(s.getAttribute('src')));
    await wait(15);

    const kindRadio = d.querySelector('input[name="fb-kind"][value="idea"]');
    kindRadio.checked = true;
    kindRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const msg = d.getElementById('fb-message');
    msg.value = 'Clearer audio speed labels on tablets.';
    msg.dispatchEvent(new w.Event('input', { bubbles: true }));
    const readBox = d.getElementById('fb-read');
    readBox.checked = true;
    readBox.dispatchEvent(new w.Event('change', { bubbles: true }));

    const sendBtn = d.getElementById('fb-send');
    const saidEl = d.getElementById('fb-said');
    sendBtn.click();
    expect(fetchCount).toBe(1);
    expect(sendBtn.disabled).toBe(true);
    expect(saidEl.textContent).toBe('Sending.');
    expect(lastSignal && lastSignal.aborted).toBe(false);

    // Repeat and IME Escape do NOT cancel the send.
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    expect(lastSignal.aborted).toBe(false);
    expect(sendBtn.disabled).toBe(true);

    // Genuine Escape aborts fetch, re-enables Send, and announces "Cancelled. Nothing was sent."
    const escEv = new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    d.dispatchEvent(escEv);
    expect(escEv.defaultPrevented).toBe(true);
    expect(lastSignal.aborted).toBe(true);
    expect(sendBtn.disabled).toBe(false);
    expect(saidEl.textContent).toBe('Cancelled. Nothing was sent.');

    // Subsequent Escape when idle is ignored.
    const idleEsc = new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    d.dispatchEvent(idleEsc);
    expect(idleEsc.defaultPrevented).toBe(false);

    // Start a second send and verify pagehide aborts it cleanly.
    sendBtn.click();
    expect(fetchCount).toBe(2);
    expect(lastSignal.aborted).toBe(false);
    w.dispatchEvent(new w.Event('pagehide'));
    expect(lastSignal.aborted).toBe(true);
    expect(sendBtn.disabled).toBe(false);
  });

  it('4. maintains 4-copy SHA-256 mirror parity for all Wave 39 deliverables', () => {
    const files = [
      'word_sounds_take_home_loader.js',
      'packets-words.js',
      'packets-feedback.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of files) {
      const rootHash = sha256(rel);
      for (const dir of mirrors) {
        const dest = `${dir}/${rel}`;
        expect(existsSync(resolve(ROOT, dest)), `missing ${dest}`).toBe(true);
        expect(sha256(dest), `mismatch ${dest}`).toBe(rootHash);
      }
    }
  });
});
