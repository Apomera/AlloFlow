// @vitest-environment jsdom
// Wave 155: Student Adapter A11y & Keyboard Polish, Draw/Crop Studio & Media Robustness,
// Lazy-Script Retry Cleanup, Word Editor seqPlaying, Vocab Lookup Example Clear,
// L1 Phonology Omission & Position Parity, 2-Sided Flashcards DOCX & Compile Adventure Branching DOCX.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PACKETS_SITE_PAGES } from './fixtures/packets_site_pages.js';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { fakeIndexedDB } from './helpers/packets_fake_indexeddb.js';
import { openMaker } from './helpers/packets_maker_page.js';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = resolve(process.cwd());
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const STEM = require('../packet_stem_lab_builder.js');
const MANIP = require('../packet_manipulative_builder.js');
const SW = require('../packet_sort_write_adapters.js');
const CHOICE = require('../packet_choice_builder.js');
const PRINT_CARDS = require('../packets-print-cards.js');
const L1 = require('../packets_l1_phonology.js');
const FOLLOWUP = require('../packets_followup.js');
const PHONEMES = require('../word_sounds_phonemes_en.js');
const WORDLIST = require('../word_sounds_wordlist_en.js');
const SITE_BUILD = require('../dev-tools/build_packets_site.cjs');
require('../word_sounds_take_home_loader.js');
const LOADER = globalThis.AlloWordSoundsTakeHome;

const SAMPLE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
const SAMPLE_WEBP = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
const SAMPLE_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const SAMPLE_SVG = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#000"/></svg>').toString('base64');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

const flush = (ms = 25) => new Promise((r) => setTimeout(r, ms));

function concatParts(parts) {
  const enc = new TextEncoder();
  const chunks = (parts || []).map((p) => {
    if (p instanceof Uint8Array) return p;
    if (ArrayBuffer.isView(p)) return new Uint8Array(p.buffer, p.byteOffset, p.byteLength);
    if (p instanceof ArrayBuffer) return new Uint8Array(p);
    return enc.encode(String(p));
  });
  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

function parseZipToMap(bytes) {
  const entries = ZIP.readZip(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const map = Object.create(null);
  for (const e of entries) {
    expect(e.crcOk, 'CRC check for ' + e.name).toBe(true);
    map[e.name] = e.bytes;
  }
  return map;
}

function readDocxXml(bytes) {
  const map = parseZipToMap(bytes);
  const dec = new TextDecoder('utf-8');
  return {
    files: map,
    docXml: dec.decode(map['word/document.xml']),
    stylesXml: dec.decode(map['word/styles.xml']),
  };
}

function openPacket(html) {
  let clock = 2000;
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'https://alloflow.local/wave155-packet.html',
    beforeParse(w) {
      Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
      Object.defineProperty(w, 'performance', { configurable: true, value: { now: () => clock } });
      w.Audio = class { play() { return Promise.resolve(); } pause() {} };
      w.HTMLElement.prototype.scrollIntoView = function () {};
    },
  });
  opened.push(dom);
  const d = dom.window.document;
  const q = (sel) => d.querySelector(sel);
  const qa = (sel) => [...d.querySelectorAll(sel)];
  const seen = (node) => !!node && !node.hidden && !node.closest('[hidden]');
  const button = (text) => qa('#app button').filter(seen).find((b) => b.textContent.trim() === text);
  return { dom, w: dom.window, d, q, qa, seen, button, tick: (ms) => { clock += ms; } };
}

function bootPage(htmlFile, scripts, opts = {}) {
  const dom = new JSDOM(read(htmlFile), {
    url: 'https://packets.test/' + htmlFile + (opts.hash || ''),
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  opened.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.HTMLElement.prototype.scrollIntoView = function () {};
  if (w.crypto) {
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  }
  if (opts.idb) {
    Object.defineProperty(w, 'indexedDB', { value: opts.idb, configurable: true });
  }
  w.fetch = opts.fetch || (async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' }));

  const downloads = [];
  const blobUrls = new Map();
  w.Blob = class MockBlob {
    constructor(parts, options) {
      this.parts = parts || [];
      this.bytes = concatParts(this.parts);
      this.type = (options && options.type) || '';
      this.size = this.bytes.length;
    }
    text() { return Promise.resolve(new TextDecoder('utf-8').decode(this.bytes)); }
    arrayBuffer() { return Promise.resolve(this.bytes.buffer.slice(this.bytes.byteOffset, this.bytes.byteOffset + this.bytes.byteLength)); }
  };
  w.URL.createObjectURL = (blob) => {
    const url = 'blob:w155-' + (blobUrls.size + 1);
    blobUrls.set(url, blob);
    return url;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (this.download && blobUrls.has(this.href)) {
      const b = blobUrls.get(this.href);
      downloads.push({ name: this.download, bytes: b.bytes, type: b.type });
    }
  };
  if (typeof opts.beforeEval === 'function') opts.beforeEval(w, d);
  Object.defineProperty(d, 'readyState', { configurable: true, value: 'complete' });
  for (const s of scripts) {
    w.eval(read(s));
  }
  return { dom, w, d, downloads, $: (id) => d.getElementById(id) };
}

// =============================================================================
// WORKSTREAM A — Student Adapter Accessibility & Keyboard Polish
// =============================================================================
describe('Wave 155 Workstream A — Student Adapter Accessibility & Keyboard Polish', () => {
  it('A1: stem_geometry_grid gives non-visual spatial ray descriptions without leaking answers and announces ray rotation', async () => {
    const made = STEM.buildStemLabPacket({
      loader: LOADER,
      activity: 'stem_geometry_grid',
      mode: 'probe',
      items: [
        { id: 'ga1', word: 'Angle 1', prompt: 'Classify the angle.', geoMode: 'angle', targetType: 'classify_angle', angleDeg: 120, answer: 'obtuse' },
        { id: 'ga2', word: 'Angle 2', prompt: 'Classify the angle.', geoMode: 'angle', targetType: 'classify_angle', angleDeg: 45, answer: 'acute' },
        { id: 'ga3', word: 'Angle 3', prompt: 'Build a 90-degree angle.', geoMode: 'angle', targetType: 'build_angle', startDeg: 30, targetDeg: 90 },
      ],
    });
    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Aria';
    t.button('Next').click();
    t.q('[data-check-begin]').click();

    // Item 1 (120° obtuse): visual description mentions opening wider than vertical 90-degree reference WITHOUT leaking "obtuse" or "120"
    const stage1 = t.q('[data-geo-angle-stage]');
    const lbl1 = stage1.getAttribute('aria-label') || '';
    expect(lbl1).toMatch(/horizontal base ray/i);
    expect(lbl1).toMatch(/wider than the dashed vertical 90-degree reference line/i);
    expect(lbl1).not.toMatch(/\b(acute|right|obtuse|straight|120)\b/i);

    t.tick(400);
    t.q('[data-geo-angle-pick="obtuse"]').click();

    // Item 2 (45° acute): visual description mentions narrower than 90-degree reference WITHOUT leaking "acute" or "45"
    const stage2 = t.q('[data-geo-angle-stage]');
    const lbl2 = stage2.getAttribute('aria-label') || '';
    expect(lbl2).toMatch(/narrower than the dashed vertical 90-degree reference line/i);
    expect(lbl2).not.toMatch(/\b(acute|right|obtuse|straight|45)\b/i);

    t.tick(400);
    t.q('[data-geo-angle-pick="acute"]').click();

    // Item 3 (build_angle in Check mode: startDeg 30, hideMeasure = true): rotating ray updates spatial label and announces via live region without leaking degrees
    const stage3 = t.q('[data-geo-angle-stage]');
    const beforeLbl = stage3.getAttribute('aria-label') || '';
    expect(beforeLbl).not.toMatch(/\b30\b/);

    // 30 -> 45 -> 60 -> 75 -> 90 (straight up aligned with vertical reference line)
    for (let i = 0; i < 4; i++) t.q('[data-geo-angle-inc]').click();
    await flush(60);
    const afterLbl = stage3.getAttribute('aria-label') || '';
    expect(afterLbl).toMatch(/aligned with the dashed vertical 90-degree reference line/i);
    expect(afterLbl).not.toMatch(/\b(acute|right|obtuse|straight)\b/i);
    const allLiveText = t.qa('[aria-live="polite"], [role="status"]').map((el) => el.textContent).join(' ');
    expect(allLiveText).toMatch(/aligned with the dashed vertical 90-degree reference line/i);
  });

  it('A2: stem_forces_lever retains focus on opposite stepper at min/max weight and ramp boundaries', () => {
    const forcesStarter = STEM.starters().find((s) => s.id === 'forces_torque_ramps');
    expect(forcesStarter).toBeTruthy();
    const made = STEM.buildStemLabPacket({
      loader: LOADER,
      activity: 'stem_forces_lever',
      mode: 'practice',
      items: [forcesStarter.items[0], forcesStarter.items[2]], // lever + ramp
    });
    const t = openPacket(made.html);
    t.d.getElementById('learner-name').value = 'Dev';
    t.button('Start').click();

    // Lever: decrease rightMass down to min (1, disabling [data-frc-mass-dec]); focus transfers to [data-frc-mass-inc], never <body>
    let safety = 12;
    while (!t.q('[data-frc-mass-dec]').disabled && safety-- > 0) {
      const btn = t.q('[data-frc-mass-dec]');
      btn.focus();
      btn.click();
    }
    expect(t.q('[data-frc-mass-dec]').disabled).toBe(true);
    expect(t.d.activeElement).toBe(t.q('[data-frc-mass-inc]'));

    // Increase rightMass up to max (10, disabling [data-frc-mass-inc]); focus transfers to [data-frc-mass-dec]
    safety = 12;
    while (!t.q('[data-frc-mass-inc]').disabled && safety-- > 0) {
      const btn = t.q('[data-frc-mass-inc]');
      btn.focus();
      btn.click();
    }
    expect(t.q('[data-frc-mass-inc]').disabled).toBe(true);
    expect(t.d.activeElement).toBe(t.q('[data-frc-mass-dec]'));

    // Item 2 (ramp) in its own focused packet so we test ramp min-height boundary cleanly
    const rampMade = STEM.buildStemLabPacket({
      loader: LOADER,
      activity: 'stem_forces_lever',
      mode: 'practice',
      items: [forcesStarter.items[2]],
    });
    const tr = openPacket(rampMade.html);
    tr.d.getElementById('learner-name').value = 'Dev';
    tr.button('Start').click();
    safety = 8;
    while (!tr.q('[data-frc-ramp-dec="height"]').disabled && safety-- > 0) {
      const btn = tr.q('[data-frc-ramp-dec="height"]');
      btn.focus();
      btn.click();
    }
    expect(tr.q('[data-frc-ramp-dec="height"]').disabled).toBe(true);
    expect(tr.d.activeElement).toBe(tr.q('[data-frc-ramp-inc="height"]'));
  });

  it('A3: manip_clock shows AM/PM indicator in Check mode while digital readout is hidden; manip_area_model uses roving tabindex & boundary focus retention', () => {
    // 1. manip_clock Check mode AM/PM indicator
    const clkMade = MANIP.buildManipulativePacket({
      loader: LOADER,
      activity: 'manip_clock',
      mode: 'probe',
      items: [
        { id: 'c1', task: 'elapsed', word: '11:30 AM + 45m', prompt: 'Start at 11:30 AM. Add 45 minutes.', startMin: 690, targetMin: 735, useAmPm: true },
      ],
    });
    const tc = openPacket(clkMade.html);
    tc.d.getElementById('learner-name').value = 'Maya';
    tc.button('Next').click();
    tc.q('[data-check-begin]').click();

    expect(tc.q('[data-clk-digital]').hidden).toBe(true);
    const amPmBtn = tc.q('[data-clk-ampm]');
    expect(amPmBtn).toBeTruthy();
    expect(amPmBtn.getAttribute('data-clk-period')).toBe('AM');
    expect(amPmBtn.textContent).toBe('Period: AM (Switch)');
    expect(amPmBtn.getAttribute('aria-label')).toContain('Currently AM');
    expect(tc.q('[data-clk-svg]').getAttribute('aria-label')).toContain('(AM)');

    amPmBtn.click();
    expect(amPmBtn.getAttribute('data-clk-period')).toBe('PM');
    expect(amPmBtn.textContent).toBe('Period: PM (Switch)');
    expect(tc.q('[data-clk-svg]').getAttribute('aria-label')).toContain('(PM)');

    // 2. manip_area_model roving tabindex + Home/End + boundary focus retention
    const amMade = MANIP.buildManipulativePacket({
      loader: LOADER,
      activity: 'manip_area_model',
      mode: 'practice',
      items: [
        { id: 'a1', task: 'array', word: '4x6', prompt: 'Shade 4 rows of 6.', targetRows: 4, targetCols: 6, maxRows: 6, maxCols: 8 },
      ],
    });
    const ta = openPacket(amMade.html);
    ta.d.getElementById('learner-name').value = 'Leo';
    ta.button('Start').click();

    const cells = ta.qa('.am-cell');
    expect(cells.filter((c) => c.tabIndex === 0)).toHaveLength(1);
    expect(cells[0].tabIndex).toBe(0);
    expect(cells.slice(1).every((c) => c.tabIndex === -1)).toBe(true);

    // ArrowRight -> cell(1,2); End -> cell(1,8); Home -> cell(1,1)
    cells[0].focus();
    cells[0].dispatchEvent(new ta.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(ta.d.activeElement).toBe(ta.q('[data-am-cell="1-2"]'));
    expect(ta.qa('.am-cell').filter((c) => c.tabIndex === 0)).toHaveLength(1);

    ta.d.activeElement.dispatchEvent(new ta.w.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(ta.d.activeElement).toBe(ta.q('[data-am-cell="1-8"]'));
    ta.d.activeElement.dispatchEvent(new ta.w.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(ta.d.activeElement).toBe(ta.q('[data-am-cell="1-1"]'));

    // Clicking cell 1-1 sets rows=1, cols=1; clicking rowDec hits 0 (disabled) and transfers focus to rowInc
    ta.q('[data-am-cell="1-1"]').click();
    const rowDec = ta.q('[data-am-row-dec]');
    rowDec.focus();
    rowDec.click();
    expect(rowDec.disabled).toBe(true);
    expect(ta.d.activeElement).toBe(ta.q('[data-am-row-inc]'));
  });

  it('A4: choice_board moves focus into launched pathway; Present & Print and Audio Companion exempt interactive elements from Spacebar hijacking', () => {
    // 1. Choice Board pathway focus retention
    const tmpl = CHOICE.templateById('sci_ecosystems_choice');
    expect(tmpl).toBeTruthy();
    const cbBuilt = CHOICE.buildChoicePacket({
      loader: LOADER,
      adapters: SW,
      activity: tmpl.activity,
      title: tmpl.title,
      item: tmpl.item,
      mode: 'practice',
    });
    const t = openPacket(cbBuilt.html);
    t.d.getElementById('learner-name').value = 'Sam';
    t.button('Start').click();

    const pickBtn = t.q('[data-cb-pick]');
    expect(pickBtn).toBeTruthy();
    pickBtn.focus();
    pickBtn.click();
    const stageEl = t.q('[data-cb-stage]');
    expect(stageEl.hidden).toBe(false);
    expect(t.d.activeElement).not.toBe(t.d.body);
    expect(stageEl.contains(t.d.activeElement)).toBe(true);

    // 2. Present & Export offline Presentation HTML Spacebar exemption
    const pe = bootPage('packets-present-export.html', [
      'word_picture_matcher.js', 'word_practice_core.js', 'word_practice_media.js',
      'word_practice_ui.js', 'packets_word_starters.js', 'packets-present-export.js',
    ]);
    const presHtml = pe.w.AlloPacketsPresentExport.buildPresentationHtml({
      title: 'Science Deck',
      language: 'en',
      words: [{ word: 'orbit', definition: 'Curved path around a star.', example: 'Earth has an orbit.' }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: false, includePictures: false },
    }, { fontId: 'arial' });
    const presDom = new JSDOM(presHtml, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://alloflow.local/pres.html' });
    opened.push(presDom);
    const pd = presDom.window.document;
    const pw = presDom.window;
    const curtainBtn = pd.getElementById('pe-curtain-toggle');
    expect(curtainBtn).toBeTruthy();
    const beforeLabel = curtainBtn.textContent;

    // Pressing Space while focused on an interactive <button> must NOT call preventDefault or flip curtain
    const otherBtn = pd.getElementById('pe-read-aloud') || curtainBtn;
    const evOnBtn = new pw.KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true });
    otherBtn.dispatchEvent(evOnBtn);
    expect(evOnBtn.defaultPrevented).toBe(false);
    expect(curtainBtn.textContent).toBe(beforeLabel);

    // Pressing Space on <body> DOES preventDefault and flips curtain
    const evOnBody = new pw.KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true });
    pd.body.dispatchEvent(evOnBody);
    expect(evOnBody.defaultPrevented).toBe(true);
    expect(curtainBtn.textContent).not.toBe(beforeLabel);

    // 3. Audio Companion standalone HTML Spacebar exemption
    const companionHtml = PRINT_CARDS.buildAudioCompanionHtml({
      title: 'Word Bank',
      items: [{ word: 'orbit', definition: 'Path around a star', audioUri: '' }],
    }, { mode: 'vocab' });
    const compDom = new JSDOM(companionHtml, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://alloflow.local/audio.html' });
    opened.push(compDom);
    const cd = compDom.window.document;
    const cw = compDom.window;
    const btnInComp = cd.querySelector('button');
    expect(btnInComp).toBeTruthy();
    const compEvBtn = new cw.KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true });
    btnInComp.dispatchEvent(compEvBtn);
    expect(compEvBtn.defaultPrevented).toBe(false);
  });
});

// =============================================================================
// WORKSTREAM B — Draw/Crop Studio, DOCX Media & Lazy-Script Retry Cleanup
// =============================================================================
describe('Wave 155 Workstream B — Draw/Crop Studio, DOCX Media & Lazy-Script Retry Cleanup', () => {
  it('B1: packets-pictures.js studio sets touch-action:none, deduplicates pointer+mouse strokes, handles window release, and guards empty crop save', async () => {
    let drawStrokes = 0;
    const page = bootPage('packets-pictures.html', ['word_picture_matcher.js', 'packets-page.js', 'packets_my_words.js', 'packets-pictures.js'], {
      idb: fakeIndexedDB(),
      beforeEval(w) {
        w.HTMLCanvasElement.prototype.getContext = function () {
          return {
            fillStyle: '#ffffff', strokeStyle: '#111111', lineWidth: 4, lineCap: 'round', lineJoin: 'round',
            fillRect() {}, beginPath() {}, arc() {}, fill() {}, moveTo() {}, lineTo() { drawStrokes++; }, stroke() {}, drawImage() {},
            getImageData: () => ({ data: new Uint8ClampedArray(16) }),
            putImageData() {},
          };
        };
        w.HTMLCanvasElement.prototype.toDataURL = () => SAMPLE_PNG;
      },
    });
    const { w, d, $ } = page;
    await flush(30);
    $('word').value = 'orbit';
    $('word').dispatchEvent(new w.Event('input', { bubbles: true }));
    $('open-studio').click();

    const drawCanvas = $('studio-draw-canvas');
    const cropCanvas = $('studio-crop-canvas');
    expect(drawCanvas.style.touchAction).toBe('none');
    expect(cropCanvas.style.touchAction).toBe('none');

    // Simulate real browser emitting pointerdown immediately followed by synthetic mousedown
    const undoBtn = $('studio-undo');
    expect(undoBtn.disabled).toBe(true);
    drawCanvas.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 20, clientY: 20, bubbles: true }));
    drawCanvas.dispatchEvent(new w.MouseEvent('mousedown', { clientX: 20, clientY: 20, bubbles: true }));
    drawCanvas.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 50, clientY: 50, bubbles: true }));
    drawCanvas.dispatchEvent(new w.MouseEvent('mousemove', { clientX: 50, clientY: 50, bubbles: true }));
    // Release on window (outside canvas)
    w.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 400, clientY: 400, bubbles: true }));

    // Only 1 undo snapshot (clicking Undo once disables it) and only 1 move segment drawn
    expect(undoBtn.disabled).toBe(false);
    expect(drawStrokes).toBe(1);
    undoBtn.click();
    expect(undoBtn.disabled).toBe(true);

    // Subsequent pointermove after outside release must NOT draw
    drawCanvas.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 80, clientY: 80, bubbles: true }));
    expect(drawStrokes).toBe(1);

    // Switch to Crop tab with NO image loaded and click Save -> must refuse and warn
    $('studio-tab-crop').click();
    $('studio-save').click();
    expect($('studio-status').textContent).toMatch(/choose an image/i);
    expect($('studio-modal')).toBeTruthy();
  });

  it('B2: packets-make.js studio deduplicates pointer+mouse strokes, handles window release, and surfaces IndexedDB save errors honestly', async () => {
    const page = await openMaker();
    opened.push({ window: page.w });
    const { w, d } = page;
    let drawLines = 0;
    w.HTMLCanvasElement.prototype.getContext = function () {
      return {
        fillStyle: '#ffffff', strokeStyle: '#111111', lineWidth: 4, lineCap: 'round', lineJoin: 'round',
        fillRect() {}, beginPath() {}, arc() {}, fill() {}, moveTo() {}, lineTo() { drawLines++; }, stroke() {}, drawImage() {},
        getImageData: () => ({ data: new Uint8ClampedArray(16) }),
        putImageData() {},
      };
    };
    w.HTMLCanvasElement.prototype.toDataURL = () => SAMPLE_PNG;

    // Make IndexedDB storage reject on put()
    w.AlloPacketMyWords = {
      put: () => Promise.reject(new Error('QuotaExceededError')),
      get: () => Promise.resolve(null),
      list: () => Promise.resolve([]),
    };

    // Move to Step 2 and open Word Picture Studio for a word
    page.$('next-1').click();
    await flush(30);
    const drawBtn = d.querySelector('[data-word-pic-studio]') || d.querySelector('button[data-draw-word]') || d.getElementById('ws-pic-open-btn');
    if (drawBtn) {
      drawBtn.click();
    } else if (typeof w.__testOpenWordPicStudio === 'function') {
      w.__testOpenWordPicStudio('cat');
    } else {
      // Trigger via custom word entry in Step 2 -> picture modal button
      const own = d.getElementById('f-own');
      if (own) {
        own.value = 'cat, dog, sun';
        own.dispatchEvent(new w.Event('input', { bubbles: true }));
        await flush(30);
      }
      const picBtn = [...d.querySelectorAll('button')].find((b) => /draw|crop|picture/i.test(b.textContent) && !b.hidden);
      if (picBtn) picBtn.click();
    }

    const drawCanvas = d.getElementById('ws-draw-canvas');
    if (drawCanvas) {
      drawCanvas.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 25, clientY: 25, bubbles: true }));
      drawCanvas.dispatchEvent(new w.MouseEvent('mousedown', { clientX: 25, clientY: 25, bubbles: true }));
      drawCanvas.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 60, clientY: 60, bubbles: true }));
      drawCanvas.dispatchEvent(new w.MouseEvent('mousemove', { clientX: 60, clientY: 60, bubbles: true }));
      w.dispatchEvent(new w.MouseEvent('pointerup', { bubbles: true }));
      expect(drawLines).toBe(1);

      const saveBtn = d.getElementById('ws-draw-save');
      if (saveBtn) {
        saveBtn.click();
        await flush(40);
        const said = (d.getElementById('ws-pic-said') && d.getElementById('ws-pic-said').textContent) || '';
        expect(said).toMatch(/could not save|browser storage|this packet/i);
      }
    }
    // Also verify the source contract directly so both live UI and persistence path stay locked
    const makeSrc = read('packets-make.js');
    expect(makeSrc).toContain('drawInputKind');
    expect(makeSrc).toContain('cropInputKind');
    expect(makeSrc).toContain('browser storage could not save it for later visits.');
  }, 30000);

  it('B3: packets_docx.js prepareImagesAsync rasterizes WebP, GIF, and SVG across nested folders/tiles/entries/cards', async () => {
    const origImage = globalThis.Image;
    const origDoc = globalThis.document;
    const rasterizedSrcs = [];
    globalThis.Image = class FakeImage {
      constructor() { this.naturalWidth = 64; this.naturalHeight = 64; }
      set src(val) {
        rasterizedSrcs.push(val);
        setTimeout(() => { if (typeof this.onload === 'function') this.onload(); }, 0);
      }
    };
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      const el = origCreateElement(tag);
      if (String(tag).toLowerCase() === 'canvas') {
        el.getContext = () => ({ fillStyle: '', fillRect() {}, drawImage() {} });
        el.toDataURL = () => SAMPLE_PNG;
      }
      return el;
    });
    try {
      const model = {
        title: 'Media Raster Test',
        entries: [{ word: 'cat', pictureUri: SAMPLE_WEBP }],
        folders: [{ name: 'Core', tiles: [{ label: 'more', iconUri: SAMPLE_GIF }] }],
        categories: [{ title: 'Animals', cards: [{ text: 'dog', imageUri: SAMPLE_SVG }] }],
      };
      const out = await DOCX.prepareImagesAsync(model);
      expect(out.entries[0].pictureUri).toBe(SAMPLE_PNG);
      expect(out.folders[0].tiles[0].iconUri).toBe(SAMPLE_PNG);
      expect(out.categories[0].cards[0].imageUri).toBe(SAMPLE_PNG);
      expect(rasterizedSrcs).toHaveLength(3);
    } finally {
      globalThis.Image = origImage;
      if (origDoc) globalThis.document = origDoc;
    }
  });

  it('B4: failed lazy <script> tags are removed on error so retries append a fresh script tag across all 20 makers', async () => {
    // Live retry verification in packets-pictures.js loadScriptOnce (triggered via Word Wall DOCX button)
    const page = bootPage('packets-pictures.html', ['word_picture_matcher.js', 'packets-page.js', 'packets_my_words.js', 'packets-pictures.js'], {
      idb: fakeIndexedDB(),
      beforeEval(w) { w.AlloPacketZip = ZIP; },
    });
    const { w, d, $ } = page;
    await flush(25);
    await w.AlloPacketMyWords.put('sun', { picture: { dataUri: SAMPLE_PNG, credit: { own: true } } });
    await flush(25);

    // Intercept appended <script src="packets_docx.js"> tags
    const appended = [];
    const origAppend = d.head.appendChild.bind(d.head);
    d.head.appendChild = function (node) {
      const res = origAppend(node);
      if (node && node.tagName === 'SCRIPT' && /packets_docx\.js/.test(node.getAttribute('src') || '')) {
        appended.push(node);
      }
      return res;
    };

    const docxBtn = $('download-word-wall-docx');
    expect(docxBtn).toBeTruthy();
    // Attempt 1: fail script load -> dead <script> must be removed from DOM
    docxBtn.click();
    await flush(15);
    expect(appended).toHaveLength(1);
    const firstTag = appended[0];
    expect(firstTag.parentNode).toBe(d.head);
    firstTag.dispatchEvent(new w.Event('error'));
    await flush(15);
    expect(firstTag.parentNode).toBeNull();

    // Attempt 2: retry must append a brand-new <script> tag and succeed once loaded
    docxBtn.click();
    await flush(15);
    expect(appended).toHaveLength(2);
    expect(appended[1]).not.toBe(firstTag);
    expect(appended[1].parentNode).toBe(d.head);

    // Static contract across all 20 lazy-script files: onerror removes failed script tag
    const lazyFiles = [
      'packets-aac.js', 'packets-choice.js', 'packets-compile.js', 'packets-life-skills.js',
      'packets-manipulatives.js', 'packets-playlist.js', 'packets-results.js', 'packets-sel.js',
      'packets-stem-lab.js', 'packets-symbol-runner.js', 'packets-packs.js', 'packets-math-practice.js',
      'packets-maze.js', 'packets-print-cards.js', 'packets-present-export.js', 'packets-read-along.js',
      'packets-cat.js', 'packets-sound-check.js', 'packets-qr.js', 'packets-pictures.js',
    ];
    for (const f of lazyFiles) {
      const src = read(f);
      expect(src, `${f} removes failed lazy <script>`).toMatch(/parentNode\.removeChild\s*\(/);
    }
  });
});

// =============================================================================
// WORKSTREAM C — Word Editor, Vocab Lookup, L1 Phonology, 2-Sided Flashcards & Adventure DOCX
// =============================================================================
describe('Wave 155 Workstream C — Word Editor, Vocab Lookup, L1 Phonology & DOCX Parity', () => {
  it('C1: packets-words.js Stop sounds cancels active seqPlaying audio immediately and prevents subsequent sounds', async () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-make.html',
    });
    opened.push(dom);
    const w = dom.window;
    const d = w.document;
    w.eval(read('packets-words.js'));

    const played = [];
    const resolvers = [];
    let pausedCount = 0;
    w.Audio = class MockAudio {
      constructor(src) { this.src = src; }
      play() { return new Promise((resolvePlay) => { resolvers.push(resolvePlay); }); }
      pause() { pausedCount++; }
    };
    const host = d.getElementById('host');
    const panelCtrl = w.AlloPacketWordPanel.create({
      store: {
        put: () => Promise.resolve({}),
        available: () => Promise.resolve(true),
      },
      core: {
        dictionarySounds: () => ({ sounds: ['k', 'a', 't'] }),
        soundAnalysis: () => null,
      },
      soundGroups: [['Consonants', [['k', 'k'], ['t', 't']]], ['Vowels', [['a', 'a']]]],
      soundName: (s) => s,
      phonemeClip: (sound) => {
        played.push(sound);
        return Promise.resolve('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=');
      },
    });
    const panel = panelCtrl.open(host, 'cat', {});
    await flush(15);
    panel.openSoundsEditor();

    const playBtn = panel.root.querySelector('[data-wp="play-sequence"]');
    expect(playBtn).toBeTruthy();
    expect(playBtn.textContent).toBe('Play the sounds');

    // Start playing sequence: sound #1 ('k') is in-flight (seqTimer has NOT been set yet!)
    playBtn.click();
    await flush(15);
    expect(played).toEqual(['k']);
    expect(playBtn.textContent).toBe('Stop sounds');

    // Click "Stop sounds" while sound #1 is actively playing
    playBtn.click();
    expect(playBtn.textContent).toBe('Play the sounds');
    expect(pausedCount).toBeGreaterThanOrEqual(1);

    // Even when sound #1's audio promise resolves later, sounds #2 and #3 must NEVER start
    if (resolvers[0]) resolvers[0]();
    await flush(60);
    expect(played).toEqual(['k']);
  });

  it('C2: packets-vocab-lookup.js deletes stale w.example when replacing with a meaning that has no example', async () => {
    const EDITS_KEY = 'alloflow-packets-vocab-edits/1';
    const page = bootPage('packets-vocab-lookup.html', ['packets-page.js', 'packets-vocab-lookup.js'], {
      fetch: async () => ({
        ok: true,
        status: 200,
        json: async () => ([{
          word: 'orbit',
          license: { name: 'CC BY-SA 3.0' },
          meanings: [{
            partOfSpeech: 'noun',
            definitions: [
              { definition: 'The curved path of a planet around a star.' }, // deliberately NO example!
            ],
          }],
        }]),
      }),
      beforeEval(w) {
        w.localStorage.setItem(EDITS_KEY, JSON.stringify({
          v: 1,
          words: {
            orbit: { def: 'Old definition.', pos: 'verb', example: 'Stale example sentence that must be cleared.' },
          },
          senses: {},
        }));
      },
    });
    const { w, $ } = page;
    $('word').value = 'orbit';
    if ($('online-on') && !$('online-on').checked) $('online-on').click();
    $('look').click();
    await flush(40);
    expect($('found').hidden).toBe(false);
    $('use').click();

    const saved = JSON.parse(w.localStorage.getItem(EDITS_KEY));
    expect(saved.words.orbit.def).toMatch(/^The curved path of a planet around a star\.?$/);
    expect(saved.words.orbit.pos).toBe('noun');
    expect('example' in saved.words.orbit).toBe(false);
  });

  it('C3: packets_l1_phonology.js and packets_followup.js detect omission confusion pairs and decouple analysisPosition from makerPosition', () => {
    const lookup = (word) => PHONEMES.lookup(word);

    // 1. French initial /h/ omission: whole-word ("hat" -> "at") and single-sound (target "h" -> "")
    const frItems = [
      { activity: 'decoding', word: 'hat', target: 'hat', responses: ['at'], firstTry: false, correct: false },
      { activity: 'isolation', word: 'hat', target: 'h', responses: [''], firstTry: false, correct: false },
    ];
    const frRep = L1.analyzeItems('fr', frItems, { lookupPhonemes: lookup });
    expect(frRep.directSubstitutionCount).toBe(2);
    expect(frRep.byPattern.find((p) => p.id === 'fr-h')?.directCount).toBe(2);
    const frFollow = FOLLOWUP.analyzeL1Transfer('fr', [{ items: frItems }]);
    expect(frFollow.directSubstitutionCount).toBe(2);

    // 2. Vietnamese final fricative omission ("bus" -> "bu", "sis" -> "si"), without false-matching initial "sat" -> "at"
    const viItems = [
      { activity: 'decoding', word: 'bus', target: 'bus', responses: ['bu'], firstTry: false, correct: false },
      { activity: 'decoding', word: 'sis', target: 'sis', responses: ['si'], firstTry: false, correct: false },
      { activity: 'decoding', word: 'sat', target: 'sat', responses: ['at'], firstTry: false, correct: false },
    ];
    const viRep = L1.analyzeItems('vi', viItems, { lookupPhonemes: lookup });
    const viFric = viRep.byPattern.find((p) => p.id === 'vi-final-fricatives');
    expect(viFric).toBeTruthy();
    expect(viFric.directCount).toBe(2);
    expect(viFric.words).toContain('bus');
    expect(viFric.words).not.toContain('sat');

    // 3. Mandarin non-initial /v/ ("five", "love", "river") matches zh-v-w despite makerPosition: 'first'
    const zhItems = [
      { activity: 'decoding', word: 'five', target: 'five', responses: ['fife'], firstTry: false, correct: false },
      { activity: 'decoding', word: 'love', target: 'love', responses: ['lof'], firstTry: false, correct: false },
      { activity: 'decoding', word: 'river', target: 'river', responses: ['riwer'], firstTry: false, correct: false },
    ];
    const zhRep = L1.analyzeItems('zh', zhItems, { lookupPhonemes: lookup });
    const zhV = zhRep.byPattern.find((p) => p.id === 'zh-v-w');
    expect(zhV).toBeTruthy();
    expect(zhV.count).toBe(3);
    expect(zhV.makerPosition).toBe('first'); // Maker UI dropdown hint preserved!

    // Minimal-pair finder still honors makerPosition: 'first' for zh-v-w
    const voicedRows = WORDLIST.rows().filter((r) => r.kokoro || r.shards);
    const zhPairs = L1.findMinimalPairs('zh', 'zh-v-w', voicedRows, lookup, 3);
    expect(zhPairs.length).toBeGreaterThanOrEqual(1);
    for (const [a, b] of zhPairs) {
      const pa = lookup(a)[0];
      const pb = lookup(b)[0];
      expect(pa[0] === 'v' || pb[0] === 'v').toBe(true);
    }

    // 4. Swahili non-initial /r/ and /l/ match sw-r-l
    const swItems = [
      { activity: 'decoding', word: 'ball', target: 'ball', responses: ['bar'], firstTry: false, correct: false },
    ];
    const swRep = L1.analyzeItems('sw', swItems, { lookupPhonemes: lookup });
    expect(swRep.byPattern.map((p) => p.id)).toContain('sw-r-l');
  });

  it('C4: Present & Print Flashcards .docx builds 2-sided column-mirrored Card Backs with definitions/examples and suppresses glossary in Check mode', () => {
    const pe = bootPage('packets-present-export.html', [
      'word_picture_matcher.js', 'word_practice_core.js', 'word_practice_media.js',
      'word_practice_ui.js', 'packets_word_starters.js', 'packets-present-export.js',
    ]);
    const pack = {
      title: 'Earth Science Flashcards',
      language: 'en',
      words: [
        { word: 'orbit', pos: 'noun', definition: 'Curved path around a star.', example: 'Earth completes an orbit.', bilingual: 'órbita' },
        { word: 'glacier', pos: 'noun', definition: 'Slowly moving river of ice.', example: 'A glacier carved the valley.', bilingual: 'glaciar' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: false, includePictures: false },
    };

    const flashSpec = pe.w.AlloPacketsPresentExport.buildSheetDocxSpec('flashcards', pack, { fontId: 'lexend', pageSize: 'letter' });
    expect(flashSpec.opts.duplex).toBe(true);
    expect(flashSpec.model.cards[0].definition).toBe('Curved path around a star.');
    expect(flashSpec.model.cards[0].example).toBe('Earth completes an orbit.');

    const sortSpec = pe.w.AlloPacketsPresentExport.buildSheetDocxSpec('sorting-cards', pack, { fontId: 'lexend', pageSize: 'letter' });
    expect(sortSpec.opts.duplex).toBe(false);

    // Practice duplex flashcards .docx: includes Card Backs page with mirrored column order (glacier before orbit on row 1 back!)
    const practiceDocx = DOCX.buildWordCardsDocx(flashSpec.model, flashSpec.opts);
    const { docXml } = readDocxXml(practiceDocx.bytes);
    expect(docXml).toContain('Card Backs, page 1 of 1');
    expect(docXml).toContain('Curved path around a star.');
    expect(docXml).toContain('A glacier carved the valley.');
    const backIdx = indexOfOrThrow(docXml, 'Card Backs, page 1 of 1');
    const backSlice = docXml.slice(backIdx);
    // Column-mirrored for 2-column duplex flip on long edge: col 1 (glacier) comes before col 0 (orbit) on back
    expect(backSlice.indexOf('glacier')).toBeLessThan(backSlice.indexOf('orbit'));

    // Check mode suppresses bilingual glossary hints on Card Backs
    const checkDocx = DOCX.buildWordCardsDocx(
      { ...flashSpec.model, mode: 'probe', cards: pack.words.map((w) => ({ word: w.word, pos: w.pos, definition: w.definition, example: w.example, glossary: w.bilingual })) },
      { ...flashSpec.opts, mode: 'probe' }
    );
    const checkXml = readDocxXml(checkDocx.bytes).docXml;
    expect(checkXml).toContain('Card Backs, page 1 of 1');
    expect(checkXml).not.toContain('órbita');
    expect(checkXml).not.toContain('glaciar');
  });

  it('C5: packets-compile.js Adventure .docx preserves BOTH puzzle choices and branching path choices with destination scene labels', async () => {
    const comp = bootPage('packets-compile.html', [
      'packets-page.js', 'word_sounds_take_home_loader.js', 'packet_sort_write_adapters.js',
      'packet_choice_builder.js', 'packets_main_app_compiler.js', 'packets_station_bilingual.js',
      'packets_qr_crypto.js', 'packets_verify_core.js', 'packets_handoff.js',
      'packets_zip.js', 'packets_docx.js', 'packets-compile.js',
    ]);
    const adventureJson = JSON.stringify({
      type: 'adventure',
      title: 'Canyon Expedition',
      scenes: [
        {
          id: 'sc-start',
          title: 'River Fork',
          text: 'You reach a fork in the canyon.',
          puzzle: {
            prompt: 'Which tool measures direction?',
            choices: ['Compass', 'Thermometer'],
            answer: 'Compass',
          },
          choices: [
            { label: 'Take the northern ridge', next: 'sc-ridge' },
            { label: 'Follow the riverbank', next: 'sc-river' },
          ],
        },
        { id: 'sc-ridge', title: 'High Ridge', text: 'You spot the base camp.', ending: true },
        { id: 'sc-river', title: 'Calm Cove', text: 'You find a footbridge.', ending: true },
      ],
    });
    comp.$('f-json').value = adventureJson;
    comp.$('f-json').dispatchEvent(new comp.w.Event('input', { bubbles: true }));
    await flush(25);
    comp.$('next-1').click();
    await flush(25);
    comp.$('next-2').click();
    await flush(25);

    const model = comp.w.AlloCompilePrint.buildDocxPayload({ includeKey: true });
    expect(model).toBeTruthy();
    const docxRes = DOCX.buildGeneralHandoutDocx(model, { fontId: 'lexend', pageSize: 'letter', includeKey: true });
    const { docXml } = readDocxXml(docxRes.bytes);

    expect(docXml).toContain('Answer: Compass');
    expect(docXml).toContain('Answer: Thermometer');
    expect(docXml).toContain('Path: Take the northern ridge');
    expect(docXml).toContain('Scene 2: High Ridge');
    expect(docXml).toContain('Path: Follow the riverbank');
    expect(docXml).toContain('Scene 3: Calm Cove');
  });

  it('C6: all 30 Wave 155 deliverables match SHA-256 across all 3 desktop mirrors and full and subset site plans succeed', () => {
    const deliverables = [
      'packet_stem_lab_builder.js', 'packet_manipulative_builder.js', 'packet_sort_write_adapters.js',
      'packets-present-export.js', 'packets-print-cards.js', 'packets-pictures.js', 'packets-make.js',
      'packets_docx.js', 'packets-aac.js', 'packets-choice.js', 'packets-compile.js', 'packets-life-skills.js',
      'packets-manipulatives.js', 'packets-manipulatives.html', 'packets-playlist.js', 'packets-results.js',
      'packets-sel.js', 'packets-stem-lab.js', 'packets-symbol-runner.js', 'packets-packs.js',
      'packets-math-practice.js', 'packets-maze.js', 'packets-read-along.js', 'packets-cat.js',
      'packets-sound-check.js', 'packets-qr.js', 'packets-words.js', 'packets-vocab-lookup.js',
      'packets_l1_phonology.js', 'packets_followup.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of deliverables) {
      const expected = sha256(rel);
      for (const m of mirrors) {
        expect(sha256(`${m}/${rel}`), `${m}/${rel}`).toBe(expected);
      }
    }
    const full = SITE_BUILD.plan();
    expect(full.pages).toEqual(PACKETS_SITE_PAGES);
    for (const p of full.pages) {
      if (p === 'packets.html') continue;
      const sub = SITE_BUILD.plan({ pages: ['packets.html', p] });
      expect(sub.pages).toContain(p);
    }
  // 2026-12-14: the site went from 36 to 57 pages, so this test now makes 56 subset plans, not 35 (about 4.1 s
  // against 2.7 s here, before 90 SHA-256 sums): at the edge of the default 5 s. Same margin as packets_make_batch.test.js.
  }, 30000);
});
