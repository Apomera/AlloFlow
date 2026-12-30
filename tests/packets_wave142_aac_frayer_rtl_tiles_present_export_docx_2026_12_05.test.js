// @vitest-environment jsdom
// Wave 142 (2026-12-05):
// - AAC Communication Boards: tile-level bilingual & RTL sub-labels in live printable preview,
//   standalone monochrome Print HTML, and editable .docx board (packets-aac.js, packets-aac.css, packets_docx.js)
// - Vocabulary Frayer Model .docx: Practice-mode bilingual & RTL sub-labels under Target Word banner
//   plus strict Check-mode ('probe') stripping of directions, glossary, sub-labels, and worked examples
// - Present & Print (packets-present-export.js): editable Word (.docx) export (#pe-sheet-download-docx)
//   for all 8 classroom sheet types honoring dyslexia font, A4/Letter, RTL Practice glossary, & Check guards
// - 12/12 SHA-256 desktop mirror verification
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (absPath) => createHash('sha256').update(readFileSync(absPath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

async function until(fn, timeoutMs = 4500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function listZipEntries(zipBytes) {
  const buf = Buffer.from(zipBytes);
  const out = Object.create(null);
  for (let i = 0; i < buf.length - 30; i++) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x03 && buf[i + 3] === 0x04) {
      const comp = buf.readUInt16LE(i + 8);
      const compSize = buf.readUInt32LE(i + 18);
      const nameLen = buf.readUInt16LE(i + 26);
      const extraLen = buf.readUInt16LE(i + 28);
      const nameStart = i + 30;
      const name = buf.subarray(nameStart, nameStart + nameLen).toString('utf8');
      const dataStart = nameStart + nameLen + extraLen;
      if (comp === 0) out[name] = buf.subarray(dataStart, dataStart + compSize);
    }
  }
  return out;
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:w142';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  if (typeof opts.beforeScripts === 'function') opts.beforeScripts(w, d);
  const ctx = dom.getInternalVMContext();
  for (const pre of opts.preload || []) {
    vm.runInContext(read(pre), ctx, { filename: pre });
  }
  for (const s of scripts) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    const clean = s.split('?')[0];
    if ((opts.preload || []).includes(clean)) continue;
    if ((opts.skipScripts || []).includes(clean)) continue;
    vm.runInContext(read(clean), ctx, { filename: clean });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

function loadDocxRuntime() {
  const sandbox = { window: null, globalThis: null, self: null, TextEncoder, TextDecoder, Uint8Array, ArrayBuffer, DataView, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Promise };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read('packets_zip.js'), sandbox, { filename: 'packets_zip.js' });
  vm.runInContext(read('packets_docx.js'), sandbox, { filename: 'packets_docx.js' });
  return { zip: sandbox.AlloPacketZip, docx: sandbox.AlloPacketDocx };
}

const SAMPLE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

describe('Wave 142: AAC & Frayer Tile-Level Bilingual RTL Sub-Labels + Present & Print All-8-Sheets .docx Parity', () => {
  it('renders tile-level bilingual & Arabic RTL sub-labels across AAC live preview, printable HTML, and editable .docx boards', async () => {
    const { w, d } = mountPage('packets-aac.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
    });

    // Advance to Step 2 to configure bilingual languages & glossary, then Step 3 for live printable preview & exports
    d.getElementById('next-1').click();

    // Enable Spanish + Arabic home languages and enter matching glossary lines for core AAC tiles
    const esCb = d.querySelector('#bilingual-langs input[data-lang-code="es"]');
    const arCb = d.querySelector('#bilingual-langs input[data-lang-code="ar"]');
    expect(esCb).not.toBeNull();
    expect(arCb).not.toBeNull();
    if (!esCb.checked) { esCb.checked = true; esCb.dispatchEvent(new w.Event('change', { bubbles: true })); }
    if (!arCb.checked) { arCb.checked = true; arCb.dispatchEvent(new w.Event('change', { bubbles: true })); }

    const glossInput = d.getElementById('f-glossary');
    expect(glossInput).not.toBeNull();
    glossInput.value = 'More | es: M\u00e1s | ar: \u0627\u0644\u0645\u0632\u064a\u062f\nHelp | es: Ayuda | ar: \u0645\u0633\u0627\u0639\u062f\u0629';
    glossInput.dispatchEvent(new w.Event('input', { bubbles: true }));

    d.getElementById('next-2').click();

    // 1. Live printable backup DOM renders tile-level bilingual + RTL sub-labels right inside tile cells
    const preview = d.getElementById('print-board-preview');
    const tileBis = preview.querySelectorAll('[data-aac-tile-bi="1"]');
    expect(tileBis.length).toBeGreaterThanOrEqual(2);
    const previewHtml = preview.innerHTML;
    expect(previewHtml).toContain('lang="es"');
    expect(previewHtml).toContain('lang="ar" dir="rtl"');
    expect(previewHtml).toContain('\u0627\u0644\u0645\u0632\u064a\u062f');
    expect(previewHtml).toContain('\u0645\u0633\u0627\u0639\u062f\u0629');

    // 2. Standalone Printable Board HTML carries tile-level bilingual + RTL sub-labels with zero inline style=""
    let capturedBlobHtml = '';
    const origBlob = w.Blob;
    w.Blob = function (parts, opts) {
      if (opts && /text\/html/i.test(opts.type || '')) capturedBlobHtml = parts.join('');
      return new origBlob(parts, opts);
    };
    const printBtn = d.getElementById('download-print-html');
    expect(printBtn).not.toBeNull();
    printBtn.click();
    expect(await until(() => capturedBlobHtml.length > 0)).toBe(true);
    expect(capturedBlobHtml).toContain('data-aac-tile-bi="1"');
    expect(capturedBlobHtml).toContain('<span lang="ar" dir="rtl">\u0627\u0644\u0645\u0632\u064a\u062f</span>');
    expect(capturedBlobHtml).toContain('<span lang="es">Ayuda</span>');
    expect(capturedBlobHtml).not.toMatch(/\sstyle="/i);

    // 3. Editable AAC Board .docx emits tile-level RTL <w:rtl/> + <w:bidi/> inside communication grid cells
    let capturedDocx = null;
    const origBuild = w.AlloPacketDocx.buildAacBoardDocx;
    w.AlloPacketDocx.prepareImagesAsync = (m) => Promise.resolve(m);
    w.AlloPacketDocx.buildAacBoardDocx = (model, opts) => {
      const res = origBuild(model, opts);
      capturedDocx = { model, opts, xml: listZipEntries(res.bytes)['word/document.xml'].toString('utf8'), filename: res.filename };
      return res;
    };
    w.AlloPacketDocx.downloadDocx = () => true;

    const docxBtn = d.getElementById('download-docx');
    expect(docxBtn).not.toBeNull();
    docxBtn.click();
    expect(await until(() => !!capturedDocx)).toBe(true);
    // Split before the bottom Bilingual Glossary box to prove sub-labels appear inside the grid table cells!
    const gridXml = capturedDocx.xml.split('Bilingual Glossary')[0];
    expect(gridXml).toContain('M\u00e1s');
    expect(gridXml).toContain('\u0627\u0644\u0645\u0632\u064a\u062f');
    expect(gridXml).toContain('Ayuda');
    expect(gridXml).toContain('\u0645\u0633\u0627\u0639\u062f\u0629');
    expect(gridXml).toContain('<w:rtl/>');
    expect(gridXml).toContain('<w:bidi/>');
  });

  it('adds Practice-mode bilingual RTL sub-labels under Frayer Target Word banners and strips all bilingual/worked-example scaffolds in Check mode', () => {
    const { zip, docx } = loadDocxRuntime();
    const baseModel = {
      title: 'Ecosystems Vocabulary',
      bilingualLang: 'ar',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: {
        habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        predator: { es: 'depredador', ar: '\u0645\u0641\u062a\u0631\u0633' },
      },
      workedExamples: [
        { label: 'Frayer Model Example (Practice)', text: 'Parallel example for "canopy": Definition = leafy top layer of a forest.' },
      ],
      words: [
        { word: 'habitat', definition: 'Natural home of a plant or animal.' },
        { word: 'predator', definition: 'An animal that hunts other animals for food.' },
      ],
    };

    const practiceRes = docx.buildVocabFrayerDocx(baseModel, { zip, mode: 'practice' });
    const practiceXml = listZipEntries(practiceRes.bytes)['word/document.xml'].toString('utf8');
    // Verify Target Word cell itself contains the translated sub-labels + RTL tags
    const cardSection = practiceXml.slice(indexOfOrThrow(practiceXml, 'Target Word:'));
    expect(cardSection).toContain('h\u00e1bitat');
    expect(cardSection).toContain('\u0645\u0648\u0637\u0646');
    expect(cardSection).toContain('\u0645\u0641\u062a\u0631\u0633');
    expect(cardSection).toContain('<w:rtl/>');
    expect(cardSection).toContain('<w:bidi/>');
    expect(practiceXml).toContain('Worked Example Reference (Practice)');

    const checkRes = docx.buildVocabFrayerDocx(baseModel, { zip, mode: 'probe' });
    const checkXml = listZipEntries(checkRes.bytes)['word/document.xml'].toString('utf8');
    const checkCards = checkXml.slice(indexOfOrThrow(checkXml, 'Target Word:'));
    // Opt-in UI directions remain available in Check mode while tested word translations, glossary, & worked examples are omitted
    expect(checkXml).toContain('Directions (Arabic)');
    expect(checkXml).not.toContain('\u0645\u0648\u0637\u0646');
    expect(checkXml).not.toContain('h\u00e1bitat');
    expect(checkXml).not.toContain('Worked Example Reference (Practice)');
    expect(checkXml).not.toContain('Bilingual Glossary');
    expect(checkCards).not.toContain('<w:rtl/>');
  });

  it('exports editable .docx across all 8 Present & Print sheet types with dyslexia font, A4 size, RTL Practice scaffolds, Check guards, and 12/12 SHA-256 mirrors', async () => {
    const { w, d } = mountPage('packets-present-export.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
      beforeScripts: (win) => {
        win.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'lexend',
          pageSize: 'a4',
          bilingualLang: 'ar',
        }));
      },
    });

    const docxBtn = d.getElementById('pe-sheet-download-docx');
    expect(docxBtn).not.toBeNull();
    expect(docxBtn.closest('#pe-more')).not.toBeNull();

    const practicePack = {
      title: 'Pond Habitat Words',
      language: 'en',
      packetMode: 'practice',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: {
        habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        shelter: { es: 'refugio', ar: '\u0645\u0623\u0648\u0649' },
        pond: { es: 'estanque', ar: '\u0628\u0631\u0643\u0629' },
      },
      words: [
        { word: 'habitat', definition: 'The natural home of a living thing.', example: 'A pond is a habitat for frogs.', image: SAMPLE_PNG, imageCredit: 'Teacher photo' },
        { word: 'shelter', definition: 'A safe place that protects animals.', example: 'Reeds give frogs shelter from rain.', image: SAMPLE_PNG, imageCredit: 'Teacher photo' },
        { word: 'pond', definition: 'A small body of still freshwater.', example: 'Ducks swim across the pond.', image: SAMPLE_PNG, imageCredit: 'Teacher photo' },
      ],
    };

    const api = w.AlloPacketsPresentExport;
    expect(typeof api.buildSheetDocxSpec).toBe('function');
    expect(typeof api.downloadSheetDocx).toBe('function');

    // Verify all 8 classroom sheet types build valid .docx packages with Lexend font, A4 dimensions, and Arabic RTL Practice scaffolds
    const sheetKeys = [
      'flashcards',
      'frayer',
      'sorting-cards',
      'worksheet',
      'word-sounds-worksheet',
      'bingo',
      'loop-cards',
      'word-wall',
    ];
    for (const key of sheetKeys) {
      const spec = api.buildSheetDocxSpec(key, practicePack);
      expect(spec, key).not.toBeNull();
      expect(spec.opts.fontFamily, key).toBe('Lexend');
      expect(spec.opts.pageSize, key).toBe('a4');
      const res = w.AlloPacketDocx[spec.method](spec.model, Object.assign({ zip: w.AlloPacketZip }, spec.opts));
      const entries = listZipEntries(res.bytes);
      const xml = entries['word/document.xml'].toString('utf8');
      const stylesXml = entries['word/styles.xml'].toString('utf8');
      expect(xml, `${key} word`).toContain('habitat');
      expect(xml, `${key} a4`).toContain('w:w="11906" w:h="16838"');
      expect(stylesXml, `${key} font`).toContain('Lexend');
      expect(xml, `${key} rtl arabic`).toContain('\u0645\u0648\u0637\u0646');
      expect(xml, `${key} rtl tag`).toContain('<w:rtl/>');
    }

    // Verify Check mode ('probe') omits bilingual glossary & worked examples on Present & Print .docx exports
    const checkPack = Object.assign({}, practicePack, { packetMode: 'probe' });
    for (const key of ['flashcards', 'frayer', 'worksheet', 'word-sounds-worksheet']) {
      const spec = api.buildSheetDocxSpec(key, checkPack);
      const res = w.AlloPacketDocx[spec.method](spec.model, Object.assign({ zip: w.AlloPacketZip }, spec.opts));
      const xml = listZipEntries(res.bytes)['word/document.xml'].toString('utf8');
      expect(xml, `check ${key} omits rtl`).not.toContain('\u0645\u0648\u0637\u0646');
      expect(xml, `check ${key} omits worked example`).not.toContain('Worked Example Reference (Practice)');
    }

    // Verify clicking #pe-sheet-download-docx triggers downloadDocx and updates #pe-status
    let downloadedName = '';
    w.AlloPacketDocx.prepareImagesAsync = (m) => Promise.resolve(m);
    w.AlloPacketDocx.downloadDocx = (res) => { downloadedName = res.filename; return true; };
    d.getElementById('pe-sheet-type').value = 'frayer';
    docxBtn.click();
    expect(await until(() => downloadedName.endsWith('-frayer.docx'))).toBe(true);
    expect(d.getElementById('pe-status').textContent).toContain('-frayer.docx');

    // 12/12 SHA-256 desktop mirror verification for Wave 142 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets_docx.js', 'packets-aac.js', 'packets-aac.css', 'packets-present-export.js']) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
