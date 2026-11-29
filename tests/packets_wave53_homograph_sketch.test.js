// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const read = (file) => readFileSync(file, 'utf8');
const WAIT = (ms = 25) => new Promise((r) => setTimeout(r, ms));

const SAMPLE_PNG_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const MOCK_SKETCH_PNG_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAEklEQVR42mNk+M9QzwAEjDAGABkGA/1m57R0AAAAAElFTkSuQmCC';

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

async function waitFor(pred, timeoutMs = 6000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (pred()) return true;
    await WAIT(20);
  }
  return false;
}

function attachSketchCanvasMock(w) {
  const drawOps = [];
  const origCreate = w.document.createElement.bind(w.document);
  w.document.createElement = function (tag, opts) {
    const node = origCreate(tag, opts);
    if (String(tag || '').toLowerCase() === 'canvas') {
      node.getBoundingClientRect = () => ({ left: 0, top: 0, width: 360, height: 360 });
      node.getContext = (kind) => {
        if (kind !== '2d') return null;
        return {
          save() {},
          restore() {},
          fillRect(x, y, rw, rh) { drawOps.push(['fillRect', x, y, rw, rh]); },
          beginPath() {},
          moveTo(x, y) { drawOps.push(['moveTo', x, y]); },
          lineTo(x, y) { drawOps.push(['lineTo', x, y]); },
          arc(x, y, r) { drawOps.push(['arc', x, y, r]); },
          stroke() { drawOps.push(['stroke']); },
          fill() { drawOps.push(['fill']); },
          drawImage(...args) { drawOps.push(['drawImage', ...args]); },
        };
      };
      node.toDataURL = (type) => (type === 'image/png' ? MOCK_SKETCH_PNG_URI : '');
    }
    return node;
  };
  w.FileReader = class MockFileReader {
    readAsDataURL(file) {
      this.result = (file && file._dataUri) || SAMPLE_PNG_URI;
      if (typeof this.onload === 'function') this.onload({ target: this });
    }
  };
  w.Image = class MockImage {
    constructor() {
      this.naturalWidth = 200;
      this.naturalHeight = 150;
      this.width = 200;
      this.height = 150;
    }
    set src(val) {
      this._src = val;
      if (typeof this.onload === 'function') this.onload();
    }
    get src() { return this._src; }
  };
  return drawOps;
}

function drawOneStroke(w, canvas, x1, y1, x2, y2) {
  canvas.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, clientX: x1, clientY: y1 }));
  canvas.dispatchEvent(new w.MouseEvent('mousemove', { bubbles: true, clientX: x2, clientY: y2 }));
  canvas.dispatchEvent(new w.MouseEvent('mouseup', { bubbles: true, clientX: x2, clientY: y2 }));
}

describe('Wave 53: Word Sounds Maker homograph warnings + Draw / Crop studio', () => {
  async function openWordSounds({ mockCanvas = true } = {}) {
    const dom = new JSDOM(read('packets-make.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-make.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:ws-wave53';
    w.URL.revokeObjectURL = () => {};
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.fetch = async (url) => {
      const s = String(url);
      if (/^symbols_en\/|^reading_symbols_ext\//.test(s)) {
        try { return { ok: true, status: 200, headers: { get: () => null }, text: async () => read(s) }; } catch (_) {}
      }
      return { ok: false, status: 404, headers: { get: () => null }, text: async () => '' };
    };

    const drawOps = mockCanvas ? attachSketchCanvasMock(w) : [];
    const putCalls = [];
    const store = Object.create(null);

    const scripts = [...d.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
    for (const src of scripts) {
      w.eval(read(src));
      if (src === 'packets_my_words.js' && w.AlloPacketMyWords) {
        w.AlloPacketMyWords.available = async () => true;
        w.AlloPacketMyWords.list = async () => Object.keys(store).map((word) => {
          const pic = store[word] && store[word].picture;
          return {
            word,
            picture: !!(pic && !pic.none),
            noPicture: !!(pic && pic.none),
            own: !!(pic && !pic.none && pic.credit && pic.credit.own),
            bytes: 128,
          };
        });
        w.AlloPacketMyWords.getMany = async (words) => {
          const out = {};
          for (const word of (words || [])) {
            const k = String(word || '').toLowerCase();
            if (store[k]) out[word] = store[k];
          }
          return out;
        };
        w.AlloPacketMyWords.put = async (word, patch) => {
          const k = String(word || '').toLowerCase();
          putCalls.push({ word: k, patch });
          if (patch && patch.picture === null) {
            if (store[k]) delete store[k].picture;
          } else if (patch && patch.picture) {
            store[k] = Object.assign({}, store[k] || { word: k }, { picture: patch.picture });
          }
          return store[k] || null;
        };
      }
    }

    const $ = (id) => d.getElementById(id);
    const fire = (node, type) => node.dispatchEvent(new w.Event(type, { bubbles: true }));
    const ready = await waitFor(() => $('loading').hidden && !$('step-1').hidden, 6000);
    expect(ready).toBe(true);
    return { w, d, $, fire, putCalls, store, drawOps };
  }

  it('surfaces homograph badges for bat/bank/spring, omits cat/apple, and clears on Draw/Crop save or Remove', async () => {
    const env = await openWordSounds({ mockCanvas: true });
    const { w, d, $, fire, putCalls } = env;

    // Step 1 -> Step 2, enter homographs + unambiguous words
    $('next-1').click();
    const ownRadio = d.querySelector('input[name="mode"][value="own"]');
    ownRadio.checked = true;
    fire(ownRadio, 'change');
    $('f-own').value = 'bat, bank, spring, cat, apple';
    fire($('f-own'), 'input');
    await waitFor(() => $('own-list').children.length === 5, 3000);

    // Step 2 own-list: homograph badge appears for bat, bank, spring; NOT for cat or apple
    const ownRow = (word) => [...$('own-list').children].find((li) => li.querySelector('.w').textContent === word);
    for (const h of ['bat', 'bank', 'spring']) {
      const badge = ownRow(h).querySelector('[data-homograph-warn="true"]');
      expect(badge, `Step 2 badge for ${h}`).toBeTruthy();
      expect(badge.textContent).toContain('Multiple meanings');
      expect(badge.getAttribute('title')).toBe('This word has more than one meaning — double-check the picture or replace it.');
      expect(ownRow(h).querySelector('[data-pic-sketch="true"]')).toBeTruthy();
    }
    for (const plain of ['cat', 'apple']) {
      expect(ownRow(plain).querySelector('[data-homograph-warn="true"]'), `No badge for ${plain}`).toBeNull();
    }

    // Step 3 picture rows (#ws-pic-rows)
    $('next-2').click();
    await waitFor(() => d.querySelectorAll('#ws-pic-rows [data-pic-row]').length === 5, 4000);

    const picRow = (word) => d.querySelector(`#ws-pic-rows [data-pic-row="${word}"]`);
    for (const h of ['bat', 'bank', 'spring']) {
      const badge = picRow(h).querySelector('[data-homograph-warn="true"]');
      expect(badge, `Step 3 badge for ${h}`).toBeTruthy();
      expect(badge.textContent).toContain('Multiple meanings');
      expect(picRow(h).querySelector('[data-pic-sketch="true"]')).toBeTruthy();
    }
    for (const plain of ['cat', 'apple']) {
      expect(picRow(plain).querySelector('[data-homograph-warn="true"]')).toBeNull();
    }

    // Remove picture for "bank" clears its homograph warning badge cleanly; Restore brings it back
    const delBank = picRow('bank').querySelector('[data-pic-delete="bank"]');
    expect(delBank).toBeTruthy();
    delBank.click();
    await WAIT(30);
    expect(putCalls.at(-1)).toEqual({ word: 'bank', patch: { picture: { none: true } } });
    expect(picRow('bank').querySelector('[data-homograph-warn="true"]')).toBeNull();
    const resBank = picRow('bank').querySelector('[data-pic-restore="bank"]');
    expect(resBank).toBeTruthy();
    resBank.click();
    await WAIT(30);
    expect(picRow('bank').querySelector('[data-homograph-warn="true"]')).toBeTruthy();

    // Open Draw / Crop studio modal for "bat"
    const batSketchBtn = picRow('bat').querySelector('[data-pic-sketch="true"]');
    batSketchBtn.click();
    const modal = d.querySelector('[data-pic-sketch-modal="true"]');
    expect(modal).toBeTruthy();
    expect(modal.getAttribute('role')).toBe('dialog');
    expect(modal.getAttribute('aria-modal')).toBe('true');

    // Verify 4 ink swatches, 3 brush sizes, Eraser, Undo, Clear
    expect([...modal.querySelectorAll('[data-sketch-color]')].map((b) => b.getAttribute('data-sketch-color')))
      .toEqual(['#111111', '#1d4ed8', '#b91c1c', '#15803d']);
    expect([...modal.querySelectorAll('[data-sketch-size]')].map((b) => b.textContent))
      .toEqual(['Thin', 'Medium', 'Thick']);
    expect(modal.querySelector('[data-sketch-eraser="true"]')).toBeTruthy();

    // Test Escape closes modal and re-open works
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(d.querySelector('[data-pic-sketch-modal="true"]')).toBeNull();

    // Re-open for "bat", draw 2 strokes, verify Undo & Clear, draw 1 stroke, and Save picture
    picRow('bat').querySelector('[data-pic-sketch="true"]').click();
    const m2 = d.querySelector('[data-pic-sketch-modal="true"]');
    const drawCanvas = m2.querySelector('[data-sketch-canvas="draw"]');
    expect(drawCanvas.width).toBe(360);
    expect(drawCanvas.height).toBe(360);
    const undoBtn = m2.querySelector('[data-sketch-undo="true"]');
    const clearBtn = m2.querySelector('[data-sketch-clear="true"]');
    expect(undoBtn.disabled).toBe(true);

    m2.querySelector('[data-sketch-color="#1d4ed8"]').click();
    m2.querySelector('[data-sketch-size="16"]').click();
    drawOneStroke(w, drawCanvas, 40, 40, 120, 120);
    drawOneStroke(w, drawCanvas, 150, 60, 220, 180);
    expect(undoBtn.disabled).toBe(false);
    expect(undoBtn.getAttribute('data-stroke-count')).toBe('2');

    undoBtn.click();
    expect(undoBtn.getAttribute('data-stroke-count')).toBe('1');
    clearBtn.click();
    expect(undoBtn.disabled).toBe(true);
    expect(undoBtn.getAttribute('data-stroke-count')).toBe('0');

    drawOneStroke(w, drawCanvas, 50, 50, 200, 200);
    m2.querySelector('[data-sketch-save-draw="true"]').click();
    await WAIT(40);

    expect(d.querySelector('[data-pic-sketch-modal="true"]')).toBeNull();
    const batSave = putCalls.find((c) => c.word === 'bat' && c.patch && c.patch.picture && c.patch.picture.dataUri);
    expect(batSave).toBeTruthy();
    expect(batSave.patch.picture.dataUri).toMatch(/^data:image\/png;base64,/);
    expect(batSave.patch.picture.credit).toEqual({ own: true });
    expect(picRow('bat').querySelector('[data-homograph-warn="true"]')).toBeNull();
    expect(picRow('bat').textContent).toContain('Your picture is set.');

    // Crop / Frame tab for "spring": load local file, adjust Zoom + Pan X/Y + drag, Save cropped square
    picRow('spring').querySelector('[data-pic-sketch="true"]').click();
    const m3 = d.querySelector('[data-pic-sketch-modal="true"]');
    m3.querySelector('[data-sketch-tab="crop"]').click();
    expect(m3.querySelector('[data-sketch-panel="crop"]').hidden).toBe(false);
    expect(m3.querySelector('[data-sketch-panel="draw"]').hidden).toBe(true);

    const cropFile = m3.querySelector('[data-sketch-crop-file="true"]');
    Object.defineProperty(cropFile, 'files', {
      configurable: true,
      value: [{ name: 'spring.png', type: 'image/png', _dataUri: SAMPLE_PNG_URI }],
    });
    fire(cropFile, 'change');
    const zoomInput = m3.querySelector('[data-sketch-zoom="true"]');
    const panXInput = m3.querySelector('[data-sketch-pan-x="true"]');
    const panYInput = m3.querySelector('[data-sketch-pan-y="true"]');
    zoomInput.value = '2.25';
    fire(zoomInput, 'input');
    panXInput.value = '25';
    fire(panXInput, 'input');
    panYInput.value = '-15';
    fire(panYInput, 'input');
    const cropCanvas = m3.querySelector('[data-sketch-canvas="crop"]');
    expect(cropCanvas.getAttribute('data-zoom')).toBe('2.25');
    expect(cropCanvas.getAttribute('data-pan-x')).toBe('25');
    expect(cropCanvas.getAttribute('data-pan-y')).toBe('-15');

    // Drag on crop canvas updates pan coordinates
    cropCanvas.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, clientX: 100, clientY: 100 }));
    cropCanvas.dispatchEvent(new w.MouseEvent('mousemove', { bubbles: true, clientX: 120, clientY: 110 }));
    cropCanvas.dispatchEvent(new w.MouseEvent('mouseup', { bubbles: true, clientX: 120, clientY: 110 }));
    expect(Number(panXInput.value)).toBeGreaterThan(25);
    expect(Number(panYInput.value)).toBeGreaterThan(-15);

    m3.querySelector('[data-sketch-save-crop="true"]').click();
    await WAIT(40);
    expect(d.querySelector('[data-pic-sketch-modal="true"]')).toBeNull();
    const springSave = putCalls.find((c) => c.word === 'spring' && c.patch && c.patch.picture && c.patch.picture.dataUri);
    expect(springSave).toBeTruthy();
    expect(springSave.patch.picture.dataUri).toMatch(/^data:image\/png;base64,/);
    expect(picRow('spring').querySelector('[data-homograph-warn="true"]')).toBeNull();
  });

  it('stays resilient in JSDOM when canvas getContext("2d") returns null', async () => {
    const env = await openWordSounds({ mockCanvas: false });
    const { w, d, $, fire, putCalls } = env;
    $('next-1').click();
    const ownRadio = d.querySelector('input[name="mode"][value="own"]');
    ownRadio.checked = true;
    fire(ownRadio, 'change');
    $('f-own').value = 'bat, cat';
    fire($('f-own'), 'input');
    await waitFor(() => $('own-list').children.length === 2, 3000);

    const sketchBtn = d.querySelector('#own-list [data-pic-sketch="true"]');
    expect(sketchBtn).toBeTruthy();
    expect(() => sketchBtn.click()).not.toThrow();
    const modal = d.querySelector('[data-pic-sketch-modal="true"]');
    const canvas = modal.querySelector('[data-sketch-canvas="draw"]');
    expect(() => drawOneStroke(w, canvas, 10, 10, 50, 50)).not.toThrow();
    expect(modal.querySelector('[data-sketch-undo="true"]').getAttribute('data-stroke-count')).toBe('1');
    modal.querySelector('[data-sketch-save-draw="true"]').click();
    await WAIT(30);
    expect(putCalls.at(-1).patch.picture.dataUri).toMatch(/^data:image\/png;base64,/);
  });
});

describe('Wave 53: Vocabulary Maker homograph warnings + Draw / Crop studio', () => {
  const VOCAB_SCRIPTS = [
    'packets-page.js', 'word_sounds_take_home_loader.js', 'packets_verify_core.js', 'packets_reopen.js',
    'packets_zip.js', 'packets_handoff.js', 'packets_my_words.js', 'packets_vocab_bank_en.js',
    'word_sounds_symbols_en.js', 'reading_symbols_ext_en.js', 'word_picture_semantic_en.js',
    'word_picture_matcher.js', 'word_sounds_packet_builder.js', 'packets_vocab_media.js',
    'packet_vocab_builder.js', 'packets-print-cards.js', 'packets_word_starters.js', 'packets-vocab.js',
  ];

  async function openVocab() {
    const dom = new JSDOM(read('packets-vocab.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-vocab.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:vocab-wave53';
    w.URL.revokeObjectURL = () => {};
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.fetch = async (url) => ({ ok: true, status: 200, text: async () => read(String(url)) });

    attachSketchCanvasMock(w);
    const putMediaCalls = [];
    const mediaStore = Object.create(null);

    for (const src of VOCAB_SCRIPTS) {
      w.eval(src === 'packets_vocab_bank_en.js' ? read('tests/fixtures/packets_vocab_bank_fixture.js') : read(src));
      if (src === 'packets_my_words.js' && w.AlloPacketMyWords) {
        w.AlloPacketMyWords.available = async () => true;
        w.AlloPacketMyWords.putMedia = async (key, patch) => {
          putMediaCalls.push({ key, patch });
          if (patch && patch.picture === null) delete mediaStore[key];
          else if (patch && patch.picture) mediaStore[key] = { picture: patch.picture };
          return mediaStore[key] || null;
        };
        w.AlloPacketMyWords.getManyMedia = async (keys) => {
          const out = {};
          for (const k of (keys || [])) if (mediaStore[k]) out[k] = mediaStore[k];
          return out;
        };
      }
    }
    await WAIT(15);
    const $ = (id) => d.getElementById(id);
    const fire = (n, t) => n.dispatchEvent(new w.Event(t, { bubbles: true }));
    return { w, d, $, fire, putMediaCalls, mediaStore };
  }

  it('shows homograph warnings for bat/bank/spring, omits cat/apple, and saves Draw & Crop PNGs via custom-picture store', async () => {
    const { w, d, $, fire, putMediaCalls } = await openVocab();
    $('f-words').value = 'bat, bank, spring, cat, apple';
    fire($('f-words'), 'input');
    await WAIT(300);

    // Step 2: homograph badges appear on bat/bank/spring, not cat/apple
    $('next-1').click();
    for (const h of ['bat', 'bank', 'spring']) {
      const badge = d.querySelector(`[data-row="${h}"] [data-homograph-warn="true"]`);
      expect(badge, `Vocab Step 2 badge for ${h}`).toBeTruthy();
      expect(badge.textContent).toContain('Multiple meanings');
      expect(badge.getAttribute('title')).toBe('This word has more than one meaning — double-check the picture or replace it.');
    }
    for (const plain of ['cat', 'apple']) {
      expect(d.querySelector(`[data-row="${plain}"] [data-homograph-warn="true"]`)).toBeNull();
    }

    // Step 3: #custom-pic-rows shows homograph badges and Draw / Crop buttons
    $('next-2').click();
    await WAIT(60);
    const customRow = (k) => d.querySelector(`[data-custom-pic-row="${k}"]`);
    for (const h of ['bat', 'bank', 'spring']) {
      expect(customRow(h).querySelector('[data-homograph-warn="true"]'), `Vocab Step 3 badge for ${h}`).toBeTruthy();
      expect(customRow(h).querySelector('[data-pic-sketch="true"]')).toBeTruthy();
    }
    for (const plain of ['cat', 'apple']) {
      expect(customRow(plain).querySelector('[data-homograph-warn="true"]')).toBeNull();
    }

    // Removing picture for "bank" clears its warning badge cleanly
    customRow('bank').querySelector('[data-hide-pic="bank"]').click();
    await WAIT(30);
    expect(customRow('bank').querySelector('[data-homograph-warn="true"]')).toBeNull();
    expect(customRow('bank').querySelector('[data-restore-pic="bank"]')).toBeTruthy();

    // Draw tab on "bat" -> Undo / Clear / Save picture -> clears homograph badge & persists via putMedia
    customRow('bat').querySelector('[data-pic-sketch="true"]').click();
    const modal = d.querySelector('[data-pic-sketch-modal="true"]');
    expect(modal).toBeTruthy();
    expect(modal.getAttribute('role')).toBe('dialog');
    expect(modal.getAttribute('aria-modal')).toBe('true');

    const drawCanvas = modal.querySelector('[data-sketch-canvas="draw"]');
    drawOneStroke(w, drawCanvas, 20, 20, 100, 100);
    drawOneStroke(w, drawCanvas, 100, 20, 20, 100);
    expect(modal.querySelector('[data-sketch-undo="true"]').getAttribute('data-stroke-count')).toBe('2');
    modal.querySelector('[data-sketch-undo="true"]').click();
    expect(modal.querySelector('[data-sketch-undo="true"]').getAttribute('data-stroke-count')).toBe('1');
    modal.querySelector('[data-sketch-save-draw="true"]').click();
    await WAIT(40);

    expect(d.querySelector('[data-pic-sketch-modal="true"]')).toBeNull();
    const batCall = putMediaCalls.find((c) => c.key === 'bat' && c.patch && c.patch.picture && c.patch.picture.dataUri);
    expect(batCall).toBeTruthy();
    expect(batCall.patch.picture.dataUri).toMatch(/^data:image\/png;base64,/);
    expect(customRow('bat').querySelector('[data-homograph-warn="true"]')).toBeNull();
    expect(customRow('bat').textContent).toContain('Your picture is set.');

    // Crop / Frame tab on "spring" -> Zoom + Pan + Save cropped square
    customRow('spring').querySelector('[data-pic-sketch="true"]').click();
    const m2 = d.querySelector('[data-pic-sketch-modal="true"]');
    m2.querySelector('[data-sketch-tab="crop"]').click();
    const cropFile = m2.querySelector('[data-sketch-crop-file="true"]');
    Object.defineProperty(cropFile, 'files', {
      configurable: true,
      value: [{ name: 'spring-coil.png', type: 'image/png', _dataUri: SAMPLE_PNG_URI }],
    });
    fire(cropFile, 'change');
    const zoom = m2.querySelector('[data-sketch-zoom="true"]');
    const panX = m2.querySelector('[data-sketch-pan-x="true"]');
    const panY = m2.querySelector('[data-sketch-pan-y="true"]');
    zoom.value = '1.8';
    fire(zoom, 'input');
    panX.value = '-30';
    fire(panX, 'input');
    panY.value = '40';
    fire(panY, 'input');
    expect(m2.querySelector('[data-sketch-canvas="crop"]').getAttribute('data-zoom')).toBe('1.80');
    expect(m2.querySelector('[data-sketch-canvas="crop"]').getAttribute('data-pan-x')).toBe('-30');
    expect(m2.querySelector('[data-sketch-canvas="crop"]').getAttribute('data-pan-y')).toBe('40');

    m2.querySelector('[data-sketch-save-crop="true"]').click();
    await WAIT(40);
    const springCall = putMediaCalls.find((c) => c.key === 'spring' && c.patch && c.patch.picture && c.patch.picture.dataUri);
    expect(springCall).toBeTruthy();
    expect(springCall.patch.picture.dataUri).toMatch(/^data:image\/png;base64,/);
    expect(customRow('spring').querySelector('[data-homograph-warn="true"]')).toBeNull();
  });
});

describe('Wave 53: CSP safety, zero raw URLs, and American English across owned files', () => {
  const OWNED = ['packets-make.js', 'packets-make.html', 'packets-vocab.js', 'packets-vocab.html'];
  const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

  it('has zero raw http(s):// or //domain URLs, zero innerHTML/inline handlers/style tags, and American English only', () => {
    for (const file of OWNED) {
      const src = read(file);
      expect(src, `${file} raw URL`).not.toMatch(/https?:\/\/|\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
      expect(BRITISH.exec(src), `${file} British spelling`).toBeNull();
      if (file.endsWith('.js')) {
        expect(src, `${file} innerHTML`).not.toMatch(/\binnerHTML\b|document\.write|\beval\s*\(|new Function/);
        expect(src, `${file} inline onclick`).not.toMatch(/\bonclick\s*=/i);
      } else {
        const doc = new JSDOM(src).window.document;
        expect(doc.querySelectorAll('style, [style]'), `${file} inline style`).toHaveLength(0);
        for (const node of doc.querySelectorAll('*')) {
          for (const attr of node.attributes) {
            expect(/^on/i.test(attr.name), `${file} ${node.tagName} ${attr.name}`).toBe(false);
          }
        }
      }
    }
  });
});
