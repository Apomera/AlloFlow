// @vitest-environment jsdom
// Wave 37 (2026-12-13):
// 1. Offline Vocabulary slow-speech timeout scaling + hung-synth cancel & Reading Tools contentEditable/repeat guards (word_sounds_take_home_loader.js)
// 2. Picture Finder offline Enter built-in diagram search + Draw/Crop Studio & confirm Escape repeat guards (packets-pictures.js)
// 3. QR Scanner & Key page Escape camera shutoff + public-key Enter submit (packets-qr.js)
// 4. 4-copy SHA-256 mirror parity across all Wave 37 deliverables
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (p) => crypto.createHash('sha256').update(readFileSync(p)).digest('hex');

require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;

function mountPage(htmlFile, extraInit, skipScripts = []) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  w.URL.createObjectURL = () => 'blob:w37-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  if (typeof extraInit === 'function') extraInit(w, d);
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src) || skipScripts.includes(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d };
}

describe('Wave 37: Vocab Slow-Speech Timeout Scaling, Offline Pictures Enter Search & QR Camera Escape', () => {
  it('1. takeHomeVocab scales sayTimer for slow speech rates and cancels hung speechSynthesis on timeout; takeHomeTools guards contentEditable & repeat Escape', () => {
    vi.useFakeTimers();
    try {
      const dom = new JSDOM('<!doctype html><html lang="en"><body><div id="root"></div></body></html>', {
        url: 'https://packets.test/vocab.html',
      });
      const w = dom.window;
      const d = w.document;
      const root = d.getElementById('root');

      let cancelCount = 0;
      const spoken = [];
      w.SpeechSynthesisUtterance = function MockUtt(text) {
        this.text = text;
        this.rate = 1;
        this.lang = 'en-US';
        this.onend = null;
        this.onerror = null;
      };
      w.speechSynthesis = {
        getVoices: () => [{ lang: 'en-US', localService: true, name: 'Local English' }],
        cancel: () => { cancelCount++; },
        speak: (u) => { spoken.push(u); },
      };

      const ctx = {
        root,
        L: {
          vocab_meaning_question: 'Which meaning matches this word?',
          vocab_meaning_read: 'Read aloud',
          vocab_meaning_hear: 'Hear it',
          vocab_meaning_read_choice: 'Hear choice {n}',
          vocab_meaning_correct: 'Correct.',
          vocab_meaning_retry: 'Try again.',
          vocab_meaning_missed: 'Here is the answer.',
        },
        el(tag, attrs, children) {
          const n = d.createElement(tag);
          Object.keys(attrs || {}).forEach((k) => {
            if (k === 'text') n.textContent = attrs[k];
            else if (k === 'on') Object.keys(attrs.on).forEach((ev) => n.addEventListener(ev, attrs.on[ev]));
            else if (k === 'hidden') n.hidden = !!attrs[k];
            else n.setAttribute(k, attrs[k]);
          });
          (children || []).forEach((c) => {
            if (c == null) return;
            n.appendChild(typeof c === 'string' ? d.createTextNode(c) : c);
          });
          return n;
        },
        fmt: (s, m) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (m && m[k] != null ? m[k] : '')),
        speedRate: () => 0.6,
        isDone: () => false,
        support: () => {},
        announce: () => {},
        stop: () => {},
        answer: () => 'correct',
      };

      const item = {
        id: 'v1',
        word: 'photosynthesis',
        ask: 'photosynthesis in plants making glucose from sunlight',
        lang: 'en',
        read: true,
        answer: 'making food with light',
        choices: [{ text: 'making food with light' }, { text: 'sleeping in winter' }],
      };

      const handle = TH._vocabChoice(item, ctx, 'vocab_meaning_', false);
      const readBtn = root.querySelector('[data-read-aloud="question"]');
      expect(readBtn).toBeTruthy();
      expect(readBtn.hidden).toBe(false);

      cancelCount = 0;
      readBtn.click();
      expect(spoken.length).toBe(1);
      // baseRate at 0.6x = Math.round(0.6 * 0.975 * 100) / 100 = 0.59
      expect(spoken[0].rate).toBeLessThan(0.65);

      const spokenLen = spoken[0].text.length;
      const oldUnscaledMs = 2000 + spokenLen * 130;
      const cancelBeforeWait = cancelCount;

      // Advance past OLD unscaled timeout -> slow speech must NOT be prematurely cut off!
      vi.advanceTimersByTime(oldUnscaledMs + 1500);
      expect(cancelCount).toBe(cancelBeforeWait);

      // Advance past rate-scaled timeout -> hung speechSynthesis IS cancelled cleanly!
      vi.advanceTimersByTime(oldUnscaledMs);
      expect(cancelCount).toBeGreaterThan(cancelBeforeWait);
      handle.stop(true);

      // Source contract for takeHomeTools contentEditable + repeat Escape guards
      const loaderSrc = read('word_sounds_take_home_loader.js');
      expect(loaderSrc).toMatch(/p\.focus === 3 && !\(e\.target && \(\/\^\(INPUT\|TEXTAREA\|SELECT\)\$\/\.test\(e\.target\.tagName\) \|\| e\.target\.isContentEditable\)\)/);
      expect(loaderSrc).toMatch(/!e\.repeat && \/\^Esc\/\.test\(String\(e\.key \|\| ''\)\) && p\.lens/);
    } finally {
      vi.useRealTimers();
    }
  });

  it('2. packets-pictures.js triggers built-in offline diagram search on Enter when offline and guards Studio/confirm Escape against key repeat', async () => {
    const searchCalls = [];
    const { w, d } = mountPage('packets-pictures.html', (win) => {
      win.AlloPacketMyWords = {
        available: () => Promise.resolve(true),
        normalizeWord: (s) => String(s || '').trim().toLowerCase(),
        list: () => Promise.resolve([]),
        get: () => Promise.resolve(null),
        put: (_w, v) => Promise.resolve(v),
        onChange: () => {},
      };
      win.AlloWordPictureMatcher = {
        searchSymbolsWithDiagrams(word) {
          searchCalls.push(word);
          return [{ word: 'fraction', label: 'Fraction Pie', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>' }];
        },
      };
    }, ['packets_my_words.js']);

    await new Promise((r) => setTimeout(r, 30));
    const wordInp = d.getElementById('word');
    expect(wordInp).toBeTruthy();

    wordInp.value = 'fraction';
    wordInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 30));
    searchCalls.length = 0;

    // IME Enter and repeat Enter must NOT run offline diagram search
    wordInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }));
    wordInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));
    await new Promise((r) => setTimeout(r, 30));
    expect(searchCalls.length).toBe(0);

    // Genuine Enter while offline runs searchOfflineDiagrams() and renders the diagram card
    wordInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await new Promise((r) => setTimeout(r, 40));
    expect(searchCalls).toEqual(['fraction']);
    expect(d.querySelectorAll('#pics-offline .pic').length).toBe(1);

    // Open Draw/Crop Studio: repeat Escape keeps it open; genuine Escape closes it
    const openStudioBtn = d.getElementById('open-studio');
    expect(openStudioBtn).toBeTruthy();
    openStudioBtn.click();
    expect(d.querySelector('[role="dialog"]')).toBeTruthy();
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true }));
    expect(d.querySelector('[role="dialog"]')).toBeTruthy();
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(d.querySelector('[role="dialog"]')).toBeNull();
  });

  it('3. packets-qr.js submits #pub-only-input on Enter (with IME/repeat guards) and stops active camera on Escape', async () => {
    let trackStopped = false;
    const { w, d } = mountPage('packets-qr.html', (win) => {
      win.AlloPacketQrScan = { decode: () => null };
      Object.defineProperty(win.navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: () => Promise.resolve({
            getTracks: () => [{ stop: () => { trackStopped = true; } }],
          }),
        },
      });
    });

    const kp = w.AlloPacketQrCrypto.generateKeyPair();
    const pubInp = d.getElementById('pub-only-input');
    const keyStatus = d.getElementById('key-status');
    expect(pubInp && keyStatus).toBeTruthy();

    pubInp.value = kp.publicKey;
    // IME & repeat Enter ignored
    pubInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }));
    pubInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));
    expect(keyStatus.textContent).not.toContain('Loaded public key only');

    // Genuine Enter loads public key
    pubInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(keyStatus.textContent).toContain('Loaded public key only');

    // Start camera using a valid QR unlock password
    const pw = d.getElementById('unlock-password');
    pw.value = 'blue river lantern';
    pw.dispatchEvent(new w.Event('input', { bubbles: true }));
    const camToggle = d.getElementById('cam-toggle');
    const camVideo = d.getElementById('cam-video');
    camVideo.play = () => Promise.resolve();
    camVideo.pause = () => {};
    camToggle.click();
    await new Promise((r) => setTimeout(r, 30));
    expect(camToggle.textContent).toBe('Stop camera');

    // Repeat Escape and Escape inside a dialog must NOT stop camera
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true }));
    expect(trackStopped).toBe(false);
    const dlg = d.createElement('div');
    dlg.setAttribute('role', 'dialog');
    d.body.appendChild(dlg);
    dlg.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(trackStopped).toBe(false);
    dlg.remove();

    // Genuine Escape stops camera, resets button text, announces status, and returns focus
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(trackStopped).toBe(true);
    expect(camToggle.textContent).toBe('Start camera');
    expect(d.getElementById('collect-status').textContent).toBe('Camera stopped.');
    expect(d.activeElement).toBe(camToggle);
  });

  it('4. All 3 Wave 37 modified files maintain strict 4-copy SHA-256 mirror parity', () => {
    const files = [
      'word_sounds_take_home_loader.js',
      'packets-pictures.js',
      'packets-qr.js',
    ];
    const dirs = presentCopies([
      '',
      path.join('desktop', 'web-app', 'public'),
      path.join('desktop', 'web-app', 'build'),
      path.join('desktop', 'app-build'),
    ]);
    for (const file of files) {
      const hashes = dirs.map((dir) => sha256(path.join(ROOT, dir, file)));
      expect(new Set(hashes).size, `Mirror hash mismatch for ${file}`).toBe(1);
    }
  });
});
