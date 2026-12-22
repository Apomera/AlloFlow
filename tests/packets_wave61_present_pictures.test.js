// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { fakeIndexedDB } from './helpers/packets_fake_indexeddb.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

const openedDoms = [];
afterEach(() => {
  while (openedDoms.length) {
    try { openedDoms.pop().window.close(); } catch (_) {}
  }
});
const trackDom = (dom) => { openedDoms.push(dom); return dom; };

const SAMPLE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

function bootPresentExport({ udlSeed = null, perPageFont = null } = {}) {
  const dom = trackDom(new JSDOM(read('packets-present-export.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-present-export.html',
  }));
  const w = dom.window;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}) });
  if (udlSeed) w.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify(udlSeed));
  if (perPageFont) w.localStorage.setItem('alloflow-packets-present-font/1', JSON.stringify(perPageFont));
  const downloads = [];
  w.Blob = class FakeBlob {
    constructor(parts, opts) {
      this.body = parts.map((p) => String(p)).join('');
      this.type = opts && opts.type;
    }
  };
  w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob://pe-' + downloads.length; };
  w.URL.revokeObjectURL = () => {};
  for (const f of ['word_picture_matcher.js', 'word_practice_core.js', 'word_practice_media.js', 'word_practice_ui.js', 'packets_word_starters.js', 'packets-present-export.js']) {
    w.eval(read(f));
  }
  return { dom, w, d: w.document, downloads };
}

function bootPictures({ hash = '', udlSeed = null, withMatcher = true, withCanvas = false, idb = fakeIndexedDB() } = {}) {
  const dom = trackDom(new JSDOM(read('packets-pictures.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-pictures.html' + hash,
  }));
  const w = dom.window;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.HTMLElement.prototype.scrollIntoView = () => {};
  Object.defineProperty(w, 'indexedDB', { value: idb, configurable: true });
  if (udlSeed) w.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify(udlSeed));
  const downloads = [];
  w.Blob = class FakeBlob {
    constructor(parts, opts) {
      this.body = parts.map((p) => String(p)).join('');
      this.type = opts && opts.type;
    }
  };
  w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob://ww-' + downloads.length; };
  w.URL.revokeObjectURL = () => {};
  if (withCanvas) {
    w.HTMLCanvasElement.prototype.getContext = function () {
      return {
        fillStyle: '#ffffff', strokeStyle: '#111111', lineWidth: 4, lineCap: 'round', lineJoin: 'round',
        fillRect() {}, beginPath() {}, arc() {}, fill() {}, moveTo() {}, lineTo() {}, stroke() {}, drawImage() {},
        getImageData: () => ({ data: new Uint8ClampedArray(4) }),
        putImageData() {},
      };
    };
    w.HTMLCanvasElement.prototype.toDataURL = () => SAMPLE_PNG;
  } else {
    w.HTMLCanvasElement.prototype.getContext = () => null;
  }
  if (withMatcher) w.eval(read('word_picture_matcher.js'));
  for (const f of ['packets-page.js', 'packets_my_words.js', 'packets-pictures.js']) {
    w.eval(read(f));
  }
  return { dom, w, d: w.document, idb, downloads, store: w.AlloPacketMyWords };
}

// Every `@media print{...}` block (balanced braces) of a built file's <style> elements.
function printBlocksOf(html) {
  const css = (html.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) || []).join('\n');
  const blocks = [];
  for (let at = css.indexOf('@media print'); at >= 0; at = css.indexOf('@media print', at + 1)) { // allow-raw-slice: loop terminates on at >= 0
    let depth = 0;
    let end = css.indexOf('{', at);
    for (; end >= 0 && end < css.length; end += 1) {
      if (css[end] === '{') depth += 1;
      else if (css[end] === '}' && --depth === 0) break;
    }
    blocks.push(css.slice(at, end + 1));
  }
  return blocks;
}
const sixDigitHex = (c) => {
  const hex = c.toLowerCase();
  return hex.length === 4 ? '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3] : hex;
};

describe('Wave 61 — 1. Classroom Projector / Presentation Export Upgrade', () => {
  it('enforces zero inline style="", zero raw URLs, strict byte budget, and seeds #f-present-font from UDL defaults', async () => {
    const html = read('packets-present-export.html');
    const js = read('packets-present-export.js');
    const doc = new JSDOM(html).window.document;
    // Re-pinned 2026-12-14 from 115000 (131,705 B): 12-12/13 DI word-card script, Drive handoff and studio links; same cap as
    // packets_present_shared_setup_2026_11_16.test.js, which holds the history and the "no builder copies" assertions.
    expect(Buffer.byteLength(js, 'utf8')).toBeLessThan(138500);
    for (const node of doc.querySelectorAll('*')) {
      expect(node.hasAttribute('style'), node.tagName).toBe(false);
    }
    expect(html).not.toMatch(/https?:\/\/|(?<!\\)\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(js).not.toMatch(/https?:\/\/|(?<!\\)\/\/[a-z0-9.-]+\.[a-z]{2,}/i);

    const fontSel = doc.getElementById('f-present-font');
    expect(fontSel).toBeTruthy();
    expect(doc.querySelector('label[for="f-present-font"]')).toBeTruthy();
    expect([...fontSel.options].map((o) => o.value)).toEqual(['arial', 'lexend', 'atkinson', 'opendyslexic', 'andika']);

    // Gently seeded from shared UDL defaults when no per-page preference exists
    const seeded = bootPresentExport({ udlSeed: { fontFamily: 'opendyslexic' } });
    await tick(20);
    expect(seeded.d.getElementById('f-present-font').value).toBe('opendyslexic');
    expect(seeded.d.getElementById('present-export-host').getAttribute('data-present-font')).toBe('opendyslexic');

    // Per-page preference takes precedence over shared UDL seed
    const own = bootPresentExport({ udlSeed: { fontFamily: 'opendyslexic' }, perPageFont: { fontFamily: 'lexend' } });
    await tick(20);
    expect(own.d.getElementById('f-present-font').value).toBe('lexend');

    // Forget my choices resets per-page font preference back to arial
    own.d.getElementById('pe-clear-local').click();
    expect(own.w.localStorage.getItem('alloflow-packets-present-font/1')).toBeNull();
    expect(own.d.getElementById('f-present-font').value).toBe('arial');
  }, 20000);

  it('embeds chosen offline-safe dyslexia font stacks, connect-src none, and monochrome print CSS into Presentation HTML', async () => {
    const { w, d, downloads } = bootPresentExport();
    await tick(20);
    const pack = {
      title: 'Solar System',
      language: 'en',
      words: [
        { word: 'orbit', definition: 'The curved path of a planet around a star.', example: 'Earth completes one orbit each year.' },
        { word: 'glacier', definition: 'A slowly moving river of ice.', example: 'A glacier carved the valley.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: false, includePictures: false },
    };

    const stacks = [
      ['arial', 'Arial, Helvetica, sans-serif'],
      ['lexend', 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif'],
      ['atkinson', '"Atkinson Hyperlegible", Verdana, sans-serif'],
      ['opendyslexic', 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif'],
      ['andika', 'Andika, Verdana, sans-serif'],
    ];
    for (const [id, cssStack] of stacks) {
      const out = w.AlloPacketsPresentExport.buildPresentationHtml(pack, { fontId: id });
      expect(out, id).toContain('data-present-font="' + id + '"');
      expect(out, id).toContain(cssStack);
      expect(out, id).toContain("connect-src 'none'");
      // 2026-12-14: 47369aed58 inlined the player's whiteboard, whose script names the SVG namespace (an identifier
      // for createElementNS, never fetched). Only that exact string is set aside; any other URL still fails.
      expect(out.split('http://www.w3.org/2000/svg').join(''), id).not.toMatch(/@font-face|https?:\/\//i);
      // 2026-12-14: since 47369aed58 the shared player CSS has a print block of its own ahead of this page's, and the
      // inlined player script holds whiteboard pen colors, so "everything after the first @media print" is no longer
      // print CSS. Read every @media print block of the <style> instead; #fff and #000 count as their 6-digit forms.
      const printBlocks = printBlocksOf(out);
      expect(printBlocks.some((block) => block.includes('.pe-curtain-mask')), id).toBe(true);
      const printHex = [...new Set((printBlocks.join('\n').match(/#[0-9a-f]{3,8}\b/gi) || []).map(sixDigitHex))];
      expect(printHex, id).toEqual(expect.arrayContaining(['#000000', '#ffffff']));
      for (const hex of printHex) expect(['#000000', '#ffffff', '#808080'], id).toContain(hex);
    }

    // Clicking "Download HTML" in the presenter honors #f-present-font
    d.getElementById('f-present-font').value = 'atkinson';
    d.getElementById('f-present-font').dispatchEvent(new w.Event('change', { bubbles: true }));
    const dlBtn = [...d.querySelectorAll('#present-export-host .awp-delivery button')].find((b) => /Download HTML/i.test(b.textContent));
    expect(dlBtn).toBeTruthy();
    dlBtn.click();
    await tick(20);
    expect(downloads.length).toBeGreaterThanOrEqual(1);
    const downloadedHtml = downloads[downloads.length - 1].body;
    expect(downloadedHtml).toContain('data-present-font="atkinson"');
    expect(downloadedHtml).toContain('"Atkinson Hyperlegible", Verdana, sans-serif');
  }, 20000);

  it('runs Spotlight Answer-Reveal Curtain (Show/Hide Answer + A & Space keys) and strict localService-only Read Aloud + 0.75x slow toggle', async () => {
    const { w } = bootPresentExport();
    await tick(20);
    const html = w.AlloPacketsPresentExport.buildPresentationHtml({
      title: 'Vocab Deck',
      language: 'en',
      words: [
        { word: 'habitat', definition: 'The natural home of a plant or animal.', example: 'A pond is a frog habitat.' },
        { word: 'fossil', definition: 'Preserved traces of ancient life in rock.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: false, includePictures: false },
    }, { fontId: 'lexend' });

    let voices = [{ name: 'Cloud Narrator', lang: 'en-US', localService: false }];
    const spoken = [];
    const voiceListeners = [];
    const playDom = trackDom(new JSDOM(html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://packet.test/vocab-deck.html',
      beforeParse(win) {
        win.SpeechSynthesisUtterance = class FakeUtterance {
          constructor(text) { this.text = text; this.rate = 1; this.lang = 'en-US'; this.voice = null; }
        };
        win.speechSynthesis = {
          getVoices: () => voices,
          speak: (u) => { spoken.push(u); if (typeof u.onend === 'function') u.onend(); },
          cancel: () => {},
          addEventListener: (ev, fn) => { if (ev === 'voiceschanged') voiceListeners.push(fn); },
        };
      },
    }));
    const pd = playDom.window.document;
    const pw = playDom.window;

    // 1. Curtain starts hidden ("Show Answer")
    const curtainBtn = pd.getElementById('pe-curtain-toggle');
    const stage = pd.querySelector('.awp-stage');
    const mask = pd.querySelector('[data-pe-curtain="true"]');
    expect(curtainBtn).toBeTruthy();
    expect(curtainBtn.textContent).toBe('Show Answer');
    expect(curtainBtn.getAttribute('aria-pressed')).toBe('false');
    expect(stage.getAttribute('data-answer-curtain')).toBe('hidden');
    expect(mask.hidden).toBe(false);

    // Clicking Show Answer lifts curtain and reveals definition
    curtainBtn.click();
    expect(curtainBtn.textContent).toBe('Hide Answer');
    expect(curtainBtn.getAttribute('aria-pressed')).toBe('true');
    expect(stage.getAttribute('data-answer-curtain')).toBe('shown');
    expect(mask.hidden).toBe(true);
    const defNode = pd.querySelector('.awp-definition');
    expect(defNode).toBeTruthy();
    expect(defNode.classList.contains('pe-curtain-masked')).toBe(false);

    // Pressing 'a' hides answer behind spotlight curtain
    pd.dispatchEvent(new pw.KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
    expect(curtainBtn.textContent).toBe('Show Answer');
    expect(stage.getAttribute('data-answer-curtain')).toBe('hidden');
    expect(defNode.classList.contains('pe-curtain-masked')).toBe(true);
    expect(defNode.getAttribute('aria-hidden')).toBe('true');
    expect(mask.hidden).toBe(false);

    // Pressing Space toggles curtain open without skipping to Card 2
    pd.dispatchEvent(new pw.KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true }));
    expect(curtainBtn.textContent).toBe('Hide Answer');
    expect(stage.getAttribute('data-answer-curtain')).toBe('shown');
    expect(pd.querySelector('.awp-progress').textContent).toBe('Card 1 of 2');

    // 2. Strict localService === true Read Aloud: cloud-only voice stays disabled & never speaks
    const readBtn = pd.getElementById('pe-read-aloud');
    const slowBtn = pd.getElementById('pe-read-slow');
    expect(readBtn.disabled).toBe(true);
    expect(slowBtn.disabled).toBe(true);
    readBtn.click();
    expect(spoken).toHaveLength(0);

    // voiceschanged delivers an on-device voice -> buttons enable cleanly
    voices = [
      { name: 'Cloud Narrator', lang: 'en-US', localService: false },
      { name: 'On-Device English', lang: 'en-US', localService: true, default: true },
    ];
    voiceListeners.forEach((fn) => fn());
    expect(readBtn.disabled).toBe(false);
    expect(slowBtn.disabled).toBe(false);

    // Speak at 1.0x
    readBtn.click();
    expect(spoken).toHaveLength(1);
    expect(spoken[0].voice.localService).toBe(true);
    expect(spoken[0].voice.name).toBe('On-Device English');
    expect(spoken[0].rate).toBe(1);
    expect(spoken[0].text).toContain('habitat');

    // Toggle 0.75x slow and re-hide answer: must speak at 0.75x and NOT leak hidden definition
    pd.dispatchEvent(new pw.KeyboardEvent('keydown', { key: 'A', bubbles: true, cancelable: true }));
    slowBtn.click();
    expect(slowBtn.getAttribute('aria-pressed')).toBe('true');
    readBtn.click();
    expect(spoken).toHaveLength(2);
    expect(spoken[1].voice.localService).toBe(true);
    expect(spoken[1].rate).toBe(0.75);
    expect(spoken[1].text).toContain('habitat');
    expect(spoken[1].text).not.toContain('natural home');
  }, 20000);
});

describe('Wave 61 — 2. Find a Picture: Homograph Warnings, Draw/Crop Studio & Printable Word Wall', () => {
  it('enforces zero inline style="" on packets-pictures.html and exposes studio + word wall controls', () => {
    const html = read('packets-pictures.html');
    const doc = new JSDOM(html).window.document;
    for (const node of doc.querySelectorAll('*')) {
      expect(node.hasAttribute('style'), node.tagName).toBe(false);
    }
    expect(doc.getElementById('open-studio')?.getAttribute('type')).toBe('button');
    expect(doc.getElementById('download-word-wall')?.getAttribute('type')).toBe('button');
    expect(doc.getElementById('f-pic-font')).toBeTruthy();
    expect(doc.getElementById('f-pic-page-size')).toBeTruthy();
    expect(doc.querySelector('label[for="f-pic-font"]')).toBeTruthy();
    expect(doc.querySelector('label[for="f-pic-page-size"]')).toBeTruthy();
    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(html.replace(csp, '')).not.toMatch(/https?:\/\/|\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
  });

  it('shows accessible "Multiple meanings" homograph badges for bat/bank (not cat) and clears them once a custom picture is saved', async () => {
    const { w, d } = bootPictures({ hash: '#word=bat', withMatcher: true, withCanvas: false });
    await tick(40);

    const warn = d.querySelector('[data-homograph-warn="true"]');
    expect(warn).toBeTruthy();
    expect(warn.textContent).toContain('Multiple meanings');
    expect(warn.getAttribute('title')).toBe('This word has more than one meaning — double-check the picture or draw/upload your own.');

    // Another homograph ("bank") also triggers warning
    d.getElementById('word').value = 'bank';
    d.getElementById('word').dispatchEvent(new w.Event('input', { bubbles: true }));
    await tick(20);
    expect(d.querySelector('[data-homograph-warn="true"]')).toBeTruthy();

    // Concrete unambiguous word ("cat") has NO homograph warning
    d.getElementById('word').value = 'cat';
    d.getElementById('word').dispatchEvent(new w.Event('input', { bubbles: true }));
    await tick(20);
    expect(d.querySelector('[data-homograph-warn="true"]')).toBeNull();

    // Switch back to "bat", open Draw / Crop Studio, save custom picture -> homograph warning clears
    d.getElementById('word').value = 'bat';
    d.getElementById('word').dispatchEvent(new w.Event('input', { bubbles: true }));
    await tick(20);
    expect(d.querySelector('[data-homograph-warn="true"]')).toBeTruthy();

    d.getElementById('open-studio').click();
    const saveBtn = d.getElementById('studio-save');
    expect(saveBtn).toBeTruthy();
    saveBtn.click();
    await tick(50);

    expect(d.querySelector('#word-homograph-warn [data-homograph-warn="true"]')).toBeNull();
    expect(d.querySelector('#mine-list [data-homograph-warn="true"]')).toBeNull();
    const saved = await w.AlloPacketMyWords.get('bat');
    expect(saved && saved.picture && saved.picture.credit).toEqual({ own: true });
    expect(saved.picture.dataUri).toMatch(/^data:image\/png;base64,/);
  });

  it('opens strict-CSP Draw / Crop Studio modal (JSDOM-safe getContext guard, swatches, sizes, undo, clear, crop sliders, Escape close)', async () => {
    const { w, d } = bootPictures({ hash: '#word=sun', withCanvas: false });
    await tick(30);

    const openBtn = d.getElementById('open-studio');
    openBtn.click();
    const modal = d.getElementById('studio-modal');
    expect(modal).toBeTruthy();
    expect(modal.getAttribute('role')).toBe('dialog');
    expect(modal.getAttribute('aria-modal')).toBe('true');

    // Draw tab: 360x360 canvas, 4 ink swatches, 3 brush sizes, Eraser, Undo, Clear
    const drawCanvas = d.getElementById('studio-draw-canvas');
    expect(drawCanvas.width).toBe(360);
    expect(drawCanvas.height).toBe(360);
    const colors = [...modal.querySelectorAll('[data-studio-color]')].map((b) => b.getAttribute('data-studio-color'));
    expect(colors).toEqual(['#111111', '#1d4ed8', '#b91c1c', '#15803d']);
    expect(modal.querySelectorAll('[data-studio-size]')).toHaveLength(3);
    expect(d.getElementById('studio-eraser')).toBeTruthy();
    expect(d.getElementById('studio-undo').disabled).toBe(true);

    // Drawing stroke pushes onto undo stack even with null 2D context in JSDOM
    drawCanvas.dispatchEvent(new w.MouseEvent('mousedown', { clientX: 20, clientY: 20, bubbles: true }));
    drawCanvas.dispatchEvent(new w.MouseEvent('mousemove', { clientX: 60, clientY: 60, bubbles: true }));
    drawCanvas.dispatchEvent(new w.MouseEvent('mouseup', { bubbles: true }));
    expect(d.getElementById('studio-undo').disabled).toBe(false);
    d.getElementById('studio-undo').click();
    expect(d.getElementById('studio-undo').disabled).toBe(true);
    d.getElementById('studio-clear').click();
    expect(d.getElementById('studio-undo').disabled).toBe(false);

    // Switch to Crop / Frame tab: file input, Zoom 1.0-3.0, Pan X/Y sliders
    d.getElementById('studio-tab-crop').click();
    expect(d.getElementById('studio-panel-crop').hidden).toBe(false);
    expect(d.getElementById('studio-panel-draw').hidden).toBe(true);
    expect(d.getElementById('studio-crop-file')).toBeTruthy();
    const zoom = d.getElementById('studio-zoom');
    expect([zoom.min, zoom.max]).toEqual(['1', '3']);
    expect(d.getElementById('studio-pan-x')).toBeTruthy();
    expect(d.getElementById('studio-pan-y')).toBeTruthy();

    // Escape closes modal and restores focus to #open-studio
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(d.getElementById('studio-modal')).toBeNull();
    expect(d.activeElement).toBe(openBtn);
  });

  it('seeds Word Wall font/page size from UDL defaults and downloads strictly monochrome 4-per-page A4 OpenDyslexic HTML', async () => {
    const idb = fakeIndexedDB();
    const myWords = require('../packets_my_words.js').create({ indexedDB: idb });
    for (const word of ['apple', 'boat', 'cloud', 'drum', 'eagle']) {
      await myWords.put(word, { picture: { dataUri: SAMPLE_PNG, credit: { own: true } } });
    }

    const { d, downloads } = bootPictures({
      idb,
      udlSeed: { fontFamily: 'opendyslexic', pageSize: 'a4' },
    });
    await tick(50);

    expect(d.getElementById('f-pic-font').value).toBe('opendyslexic');
    expect(d.getElementById('f-pic-page-size').value).toBe('a4');

    d.getElementById('download-word-wall').click();
    await tick(50);
    expect(downloads).toHaveLength(1);
    const wallHtml = downloads[0].body;

    expect(wallHtml).toContain("script-src 'none'");
    expect(wallHtml).not.toMatch(/<script\b/i);
    expect(wallHtml).not.toMatch(/\sstyle="/i);
    expect(wallHtml).not.toMatch(/https?:\/\/|\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(wallHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(wallHtml).toContain('OpenDyslexic, "Comic Sans MS", Arial, sans-serif');

    // Strictly monochrome hex colors (#000000, #ffffff, #808080 only)
    const styleBlock = wallHtml.slice(indexOfOrThrow(wallHtml, '<style>'), indexOfOrThrow(wallHtml, '</style>'));
    const hexes = [...new Set((styleBlock.match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase()))];
    expect(hexes.length).toBeGreaterThan(0);
    for (const hex of hexes) {
      expect(['#000000', '#ffffff', '#808080']).toContain(hex);
    }

    // 5 saved words chunked 4-per-page -> 2 pages (4 cards + 1 card)
    const wallDoc = new JSDOM(wallHtml).window.document;
    const pages = [...wallDoc.querySelectorAll('.ww-page')];
    expect(pages).toHaveLength(2);
    expect(pages[0].querySelectorAll('.ww-card')).toHaveLength(4);
    expect(pages[1].querySelectorAll('.ww-card')).toHaveLength(1);
  });
});
