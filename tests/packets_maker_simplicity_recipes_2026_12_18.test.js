// 2026-12-18: Read-Along Quick-Start recipes, Math Check Quick-Start recipes, and Phonics Maker Simple view toggle.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const read = (file) => readFileSync(file, 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const SOUND_URLS = [
  'audio_bank/phonemes.json',
  'audio_bank/isolation.json',
  'audio_bank/instructions.json',
  'word_audio_kokoro_bank.json',
  'audio_bank_kokoro.json'
];
const tiny = (p) => 'data:audio/webm;base64,' + Buffer.from('clip ' + p).toString('base64');
const shrink = (value, p) => typeof value === 'string'
  ? (value.startsWith('data:audio') ? tiny(p) : value)
  : (value && typeof value === 'object'
    ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shrink(v, p + '/' + k)]))
    : value);
const SOUNDS = Object.fromEntries(SOUND_URLS.map((url) => {
  const txt = read(url);
  return [url, JSON.stringify(shrink(JSON.parse(txt.charCodeAt(0) === 0xFEFF ? txt.slice(1) : txt), url))];
}));

function waitFor(fn, ms = 12000) {
  const end = Date.now() + ms;
  return new Promise((resolve, reject) => {
    const tick = () => {
      try {
        if (fn()) return resolve();
      } catch (_) {}
      if (Date.now() > end) return reject(new Error('Timed out waiting for condition'));
      setTimeout(tick, 30);
    };
    tick();
  });
}

describe('Read-Along #ra-quick-recipes strip', () => {
  it('mounts 4 1-click recipes at the top of Step 1 and loads real title/passage/language controls', () => {
    const css = read('packets-read-along.css');
    expect(css).toContain('.ra-quick-btn:focus-visible');
    expect(css).toContain('forced-colors: active');

    const dom = new JSDOM(read('packets-read-along.html'), {
      url: 'https://packets.test/packets-read-along.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true
    });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:ra-recipe';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded'));

    const box = d.getElementById('ra-quick-recipes');
    expect(box).toBeTruthy();
    const btns = box.querySelectorAll('button[data-ra-recipe]');
    expect(btns).toHaveLength(4);

    // 1. Gr 1-2 Story
    box.querySelector('[data-ra-recipe="g12-story"]').click();
    expect(d.getElementById('f-title').value).toBe('The Garden Seed');
    expect(d.getElementById('f-text').value.length).toBeGreaterThan(40);
    expect(d.getElementById('f-lang').value).toBe('en');
    expect(box.querySelector('[data-ra-recipe="g12-story"]').getAttribute('aria-pressed')).toBe('true');

    // 2. Gr 3-4 Science
    box.querySelector('[data-ra-recipe="g34-science"]').click();
    expect(d.getElementById('f-title').value).toBe('How Rain Clouds Form');
    expect(box.querySelector('[data-ra-recipe="g12-story"]').getAttribute('aria-pressed')).toBe('false');

    // 3. Gr 5-6 Informational
    box.querySelector('[data-ra-recipe="g56-info"]').click();
    expect(d.getElementById('f-title').value).toBe('Life Near Deep Ocean Vents');

    // 4. EL Spanish read-along
    box.querySelector('[data-ra-recipe="el-highlight"]').click();
    expect(d.getElementById('f-title').value).toBe('El jardín de la escuela');
    expect(d.getElementById('f-lang').value).toBe('es');
    expect(d.getElementById('ra-quick-recipes-status').textContent).toContain('EL Read-Along');
  });
});

describe('Math Check #chk-quick-recipes strip', () => {
  it('mounts 4 1-click timed recipes inside #step-1 with zero extra inputs and updates real check controls', () => {
    const dom = new JSDOM(read('packets-check.html'), {
      url: 'https://packets.test/packets-check.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true
    });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:chk-recipe';
    w.URL.revokeObjectURL = () => {};
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    const box = d.getElementById('chk-quick-recipes');
    expect(box).toBeTruthy();
    expect(d.querySelectorAll('#step-1 input')).toHaveLength(4);
    expect(box.querySelectorAll('button[data-chk-recipe]')).toHaveLength(4);

    for (const [id, wantFirst] of [
      ['add-20', '2 + 5'],
      ['sub-20', '9 - 4'],
      ['mul-facts', '2 x 3'],
      ['mixed-ops', '6 + 7']
    ]) {
      box.querySelector(`[data-chk-recipe="${id}"]`).click();
      expect(d.querySelector('input[name="check"][value="own"]').checked).toBe(true);
      expect(d.getElementById('f-problems').value.split('\n')).toHaveLength(20);
      expect(d.getElementById('f-problems').value).toContain(wantFirst);
      expect(d.querySelector('input[name="time"][value="60"]').checked).toBe(true);
      expect(box.querySelector(`[data-chk-recipe="${id}"]`).getAttribute('aria-pressed')).toBe('true');
      expect(d.getElementById('chk-quick-recipes-status').textContent).toContain('20 problems, 1 minute');
    }
  });
});

describe('Phonics Maker opt-in Simple view toggle', () => {
  it('defaults off, toggles .make-simple-view on <main>, collapses open secondary <details> folds, and restores cleanly', async () => {
    const css = read('packets-make.css');
    expect(css).toContain('main.make-simple-view');
    expect(css).toContain('.make-simple-toggle:focus-visible');

    const dom = new JSDOM(read('packets-make.html'), {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true
    });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:mk-simple';
    w.URL.revokeObjectURL = () => {};
    w.Blob = class FakeBlob { constructor(parts, opts) { this.parts = parts; this.type = opts && opts.type || ''; } };
    w.OfflineAudioContext = class {
      constructor() { this.length = 1; this.sampleRate = 24000; }
      decodeAudioData() { return Promise.resolve({ duration: 0.2, sampleRate: 24000, length: 4800, numberOfChannels: 1, getChannelData: () => new Float32Array(4800) }); }
    };
    w.fetch = async (url) => {
      const clean = String(url || '').replace(/^\.\//, '');
      if (Object.prototype.hasOwnProperty.call(SOUNDS, clean)) {
        return { ok: true, status: 200, text: async () => SOUNDS[clean], json: async () => JSON.parse(SOUNDS[clean]), headers: { get: () => null } };
      }
      return { ok: false, status: 404, text: async () => '', json: async () => ({}), headers: { get: () => null } };
    };
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    await waitFor(() => !!d.getElementById('make-simple-view-toggle'));
    const toggle = d.getElementById('make-simple-view-toggle');
    const main = d.querySelector('main');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(main.classList.contains('make-simple-view')).toBe(false);

    // Open secondary folds first so we confirm Simple view closes them
    d.getElementById('more-2').open = true;
    d.getElementById('glossary-fold').open = true;
    d.getElementById('more-3').open = true;

    toggle.click();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.textContent).toBe('Simple view: on');
    expect(main.classList.contains('make-simple-view')).toBe(true);
    expect(d.getElementById('more-2').open).toBe(false);
    expect(d.getElementById('glossary-fold').open).toBe(false);
    expect(d.getElementById('more-3').open).toBe(false);
    expect(d.getElementById('make-quick-recipes-status').textContent).toBe('Simple view on: showing core 3-step controls only.');

    toggle.click();
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(toggle.textContent).toBe('Simple view: off');
    expect(main.classList.contains('make-simple-view')).toBe(false);
    expect(d.getElementById('make-quick-recipes-status').textContent).toBe('Simple view off: showing all controls.');
  }, 30000);
});
