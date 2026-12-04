// Wave 100 verification (2026-12-03):
// - packets-open.js upgrades HOME_LANG_NAMES to all 10 supported languages (including Somali, Haitian Creole,
//   Swahili, Farsi / Dari), reads lesson.bilingual.languages/packs, and displays Offline bilingual glossary term count
// - All 10 supported languages present across maker FALLBACK_BI_LANGS pickers (Word Sounds, Math Practice, Vocab,
//   Read-Along), Results (#f-report-lang + conference README labels), Verify, and Open
// - Vocabulary & Word Sounds printable HTML worksheets (packets-print-cards.js) and Word .docx exports (packets_docx.js)
//   render RTL-aware Key Vocabulary / Bilingual Glossary boxes without duplicating headers
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

function loadModules(files) {
  const ctx = vm.createContext({
    console,
    TextEncoder,
    TextDecoder,
    URL,
    Blob,
    crypto: webcrypto,
    btoa,
    atob,
    setTimeout,
    clearTimeout,
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  for (const f of files) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  return ctx;
}

function until(pred, ms = 6000, label = 'condition') {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function tick() {
      if (pred()) return resolve(true);
      if (Date.now() - start > ms) return reject(new Error('timeout waiting for ' + label));
      setTimeout(tick, 15);
    })();
  });
}

function parseZipToMap(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const files = {};
  let pos = 0;
  while (pos + 30 <= u8.length && view.getUint32(pos, true) === 0x04034b50) {
    const compSize = view.getUint32(pos + 18, true);
    const nameLen = view.getUint16(pos + 26, true);
    const extraLen = view.getUint16(pos + 28, true);
    const name = new TextDecoder('utf-8').decode(u8.subarray(pos + 30, pos + 30 + nameLen));
    const dataStart = pos + 30 + nameLen + extraLen;
    files[name] = u8.subarray(dataStart, dataStart + compSize);
    pos = dataStart + compSize;
  }
  return files;
}

function localFetch(url) {
  const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.?\//, '').split('?')[0].split('#')[0];
  const full = path.join(ROOT, rel);
  if (rel && fs.existsSync(full) && fs.statSync(full).isFile()) {
    const buf = fs.readFileSync(full);
    const txt = buf.toString('utf8');
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: () => Promise.resolve(txt),
      json: () => Promise.resolve(JSON.parse(txt)),
      arrayBuffer: () => Promise.resolve(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)),
    });
  }
  return Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/${htmlFile}${opts.hash || ''}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  openWindows.push(w);
  w.URL.createObjectURL = () => 'blob:w100-mock';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = opts.useLocalFetch ? localFetch : () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s)) continue;
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 100 Task 1: Open a Practice File 10-Language & Glossary Readout', () => {
  it('displays Somali, Haitian Creole, Swahili, Farsi / Dari and embedded bilingual glossary term count on packets-open.html', async () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packet_manipulative_builder.js',
    ]);
    const built = ctx.AlloPacketManipulatives.buildManipulativePacket({
      loader: ctx.AlloWordSoundsTakeHome,
      stationBilingual: ctx.AlloPacketStationBilingual,
      starterId: 'frac_equiv_g4',
      stationMode: true,
      homeLanguages: ['so', 'ht', 'sw', 'fa'],
      bilingualGlossary: {
        Fraction: { es: 'Fracci\u00f3n', ar: '\u0643\u0633\u0631' },
        Numerator: { es: 'Numerador' },
        Denominator: { es: 'Denominador' },
      },
    });

    const page = mountPage('packets-open.html', { useLocalFetch: true });
    const fileInput = page.d.getElementById('file');
    const mockFile = new page.w.File([built.html], 'fractions-10lang.html', { type: 'text/html' });
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [mockFile] });
    fileInput.dispatchEvent(new page.w.Event('change', { bubbles: true }));

    await until(() => !page.d.getElementById('found').hidden, 5000, 'open found panel');
    const line = page.d.getElementById('found-line').textContent || '';
    expect(line).toContain('Somali');
    expect(line).toContain('Haitian Creole');
    expect(line).toContain('Swahili');
    expect(line).toContain('Farsi / Dari');
    expect(line).toContain('Offline bilingual glossary: 3 terms.');
    expect(line).toContain('Shared device station mode.');
  });
});

describe('Wave 100 Task 2: Complete 10-Language Parity Across Fallback Pickers & Results Conference DOCX', () => {
  it('includes all 10 languages in maker fallback pickers and renders RTL Farsi & Somali conference callouts in DOCX', () => {
    for (const f of ['packets-make.js', 'packets-math-practice.js', 'packets-vocab.js', 'packets-read-along.js', 'packets-open.js', 'packets-verify.js', 'packets_verify_core.js', 'packets-results.js']) {
      const txt = read(f);
      expect(txt, `${f} includes Somali`).toContain('Somali');
      expect(txt, `${f} includes Haitian Creole`).toContain('Haitian Creole');
      expect(txt, `${f} includes Swahili`).toContain('Swahili');
      expect(txt, `${f} includes Farsi / Dari`).toContain('Farsi / Dari');
    }

    const ctx = loadModules(['packets_zip.js', 'packets_docx.js']);
    const DOCX = ctx.AlloPacketDocx;
    const zip = ctx.AlloPacketZip;
    const xmlOf = (res) => new TextDecoder('utf-8').decode(parseZipToMap(res.bytes || res)['word/document.xml']);

    const faDoc = DOCX.buildProgressReportDocx({
      title: 'Conference Summary',
      singleStudent: true,
      student: 'BlueHeron',
      familyLang: 'fa',
      summary: { students: 1, files: 1, avgPercent: 88 },
      rows: [{ learner: 'BlueHeron', title: 'Fractions', percent: 88, scoreText: '88%', date: '2026-12-03' }],
    }, { zip, familyLang: 'fa' });
    const faXml = xmlOf(faDoc);
    expect(faXml).toContain('\u062e\u0644\u0627\u0635\u0647 \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647');
    expect(faXml).toContain('<w:bidi/>');

    const soDoc = DOCX.buildProgressReportDocx({
      title: 'Conference Summary',
      singleStudent: true,
      student: 'BlueHeron',
      familyLang: 'so',
      summary: { students: 1, files: 1, avgPercent: 88 },
      rows: [{ learner: 'BlueHeron', title: 'Fractions', percent: 88, scoreText: '88%', date: '2026-12-03' }],
    }, { zip, familyLang: 'so' });
    expect(xmlOf(soDoc)).toContain('Koobidda qoyska');
  });
});

describe('Wave 100 Task 3: Vocabulary & Word Sounds Print Worksheets + DOCX Bilingual Glossary Parity', () => {
  it('renders RTL-aware Key Vocabulary / Bilingual Glossary in Vocab & Word Sounds HTML worksheets and DOCX exports without duplicates', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://alloflow.example/packets-vocab.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const vmCtx = dom.getInternalVMContext();
    for (const f of ['packets_zip.js', 'packets_docx.js', 'packets-print-cards.js']) {
      vm.runInContext(read(f), vmCtx, { filename: f });
    }
    const PC = dom.window.AlloPacketPrintCards;
    const DOCX = dom.window.AlloPacketDocx;
    const zip = dom.window.AlloPacketZip;
    const xmlOf = (res) => new TextDecoder('utf-8').decode(parseZipToMap(res.bytes || res)['word/document.xml']);

    const vocGloss = {
      orbit: { es: '\u00f3rbita', ar: '\u0645\u062f\u0627\u0631' },
      fossil: { es: 'f\u00f3sil', ar: '\u0623\u062d\u0641\u0648\u0631\u0629' },
    };

    // 1. Vocabulary HTML worksheet
    const vocHtml = PC.buildVocabWorksheetHtml({
      title: 'Earth & Space Vocabulary',
      entries: [
        { word: 'orbit', meaning: 'curved path around a star', example: 'Earth completes an orbit.' },
        { word: 'fossil', meaning: 'preserved print in rock', example: 'We saw a fern fossil.' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: vocGloss,
    }, { wordBank: true, pictures: false });
    expect(vocHtml).toContain('data-bilingual-glossary="1"');
    expect(vocHtml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(vocHtml).toContain('\u00f3rbita');
    expect(vocHtml).toContain('dir="rtl"');
    expect(vocHtml).toContain('\u0645\u062f\u0627\u0631');

    // 2. Vocabulary DOCX (single glossary heading, never duplicated!)
    const vocModel = PC.normalizeVocabWorksheetModel({
      title: 'Earth & Space Vocabulary',
      entries: [
        { word: 'orbit', meaning: 'curved path around a star', example: 'Earth completes an orbit.' },
        { word: 'fossil', meaning: 'preserved print in rock', example: 'We saw a fern fossil.' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: vocGloss,
    }, { wordBank: true, pictures: false });
    const vocDoc = DOCX.buildVocabDocx(PC.buildVocabDocxModel(vocModel), { zip });
    const vocXml = xmlOf(vocDoc);
    expect((vocXml.match(/Key Vocabulary \/ Bilingual Glossary/g) || []).length).toBe(1);
    expect(vocXml).toContain('\u00f3rbita');
    expect(vocXml).toContain('\u0645\u062f\u0627\u0631');

    // 3. Word Sounds HTML worksheet + DOCX
    const wsGloss = {
      Sound: { es: 'Sonido', ar: '\u0635\u0648\u062a' },
      Blend: { es: 'Combinar', ar: '\u062f\u0645\u062c' },
    };
    const wsHtml = PC.buildWordSoundsWorksheetHtml({
      title: 'CVC Word Sounds',
      words: ['cat', 'map', 'sun'],
      activities: ['blending'],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: wsGloss,
    }, { pictures: false });
    expect(wsHtml).toContain('data-bilingual-glossary="1"');
    expect(wsHtml).toContain('Sonido');
    expect(wsHtml).toContain('\u0635\u0648\u062a');

    const wsModel = PC.normalizeWorksheetModel({
      title: 'CVC Word Sounds',
      words: ['cat', 'map', 'sun'],
      activities: ['blending'],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: wsGloss,
    }, { pictures: false });
    const wsDoc = DOCX.buildWordSoundsDocx(PC.buildWordSoundsDocxModel(wsModel), { zip });
    const wsXml = xmlOf(wsDoc);
    expect((wsXml.match(/Key Vocabulary \/ Bilingual Glossary/g) || []).length).toBe(1);
    expect(wsXml).toContain('Sonido');
    expect(wsXml).toContain('\u0635\u0648\u062a');
  });
});
