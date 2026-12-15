// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const docx = require('../packets_docx.js');
const zipLib = require('../packets_zip.js');

function parseStoreZip(bytes) {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const dec = new TextDecoder('utf-8');
  const entries = {};
  let off = 0;
  while (off + 30 <= buf.length && view.getUint32(off, true) === 0x04034b50) {
    const compSize = view.getUint32(off + 18, true);
    const nameLen = view.getUint16(off + 26, true);
    const extraLen = view.getUint16(off + 28, true);
    const name = dec.decode(buf.subarray(off + 30, off + 30 + nameLen));
    const dataStart = off + 30 + nameLen + extraLen;
    entries[name] = buf.subarray(dataStart, dataStart + compSize);
    off = dataStart + compSize;
  }
  return entries;
}

function readDocxXml(bytes) {
  const files = parseStoreZip(bytes);
  const dec = new TextDecoder('utf-8');
  return {
    files,
    docXml: dec.decode(files['word/document.xml']),
    stylesXml: dec.decode(files['word/styles.xml']),
  };
}

function concatBlobParts(parts) {
  const enc = new TextEncoder();
  const chunks = (parts || []).map((p) => {
    if (p instanceof Uint8Array) return p;
    if (ArrayBuffer.isView(p)) return new Uint8Array(p.buffer, p.byteOffset, p.byteLength);
    if (p instanceof ArrayBuffer) return new Uint8Array(p);
    return enc.encode(String(p));
  });
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

function bootPage(htmlFile, extraScripts = [], opts = {}) {
  const dom = new JSDOM(read(htmlFile), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/' + htmlFile,
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  if (w.crypto) {
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  }
  w.HTMLElement.prototype.scrollIntoView = function () {};

  const blobs = [];
  const downloads = [];
  w.Blob = class MockBlob {
    constructor(parts, options) {
      this.parts = parts || [];
      this.bytes = concatBlobParts(this.parts);
      this.type = (options && options.type) || '';
      this.size = this.bytes.length;
    }
  };
  w.URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return 'blob:mock-' + blobs.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    const href = this.getAttribute('href') || '';
    const match = /^blob:mock-(\d+)$/.exec(href);
    const blob = match ? blobs[Number(match[1]) - 1] : blobs[blobs.length - 1];
    downloads.push({
      name: this.getAttribute('download') || '',
      bytes: blob ? blob.bytes : new Uint8Array(0),
      type: blob ? blob.type : '',
    });
  };

  for (const script of d.querySelectorAll('script[src]')) {
    const src = script.getAttribute('src');
    if (opts.skipScripts && opts.skipScripts.includes(src)) continue;
    w.eval(read(src));
  }
  for (const extra of extraScripts) {
    w.eval(read(extra));
  }
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }
  return { w, d, downloads };
}

function assertMonochromePrintCss(html) {
  const styleMatch = /<style>([\s\S]*?)<\/style>/i.exec(html);
  expect(styleMatch).toBeTruthy();
  const css = styleMatch[1];
  const hexes = css.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  expect(hexes.length).toBeGreaterThan(0);
  for (const h of hexes) {
    const low = h.toLowerCase();
    // Monochrome black/white/gray print ink only (R=G=B)
    expect(['#000000', '#ffffff', '#808080', '#595959', '#333333']).toContain(low);
  }
}

async function flushPromises() {
  for (let i = 0; i < 8; i++) {
    await new Promise((r) => setTimeout(r, 15));
  }
}

describe('Wave 55 Task 1 & 2: Maze Print Font, Bilingual Print Box (RTL Arabic) & Classroom Bundle (.zip)', () => {
  it('applies #f-paper-font, A4, bilingual RTL directions box, DOCX options, and 4-file classroom bundle .zip', async () => {
    const { w, d, downloads } = bootPage('packets-maze.html', ['packets_docx.js']);
    const api = w.AlloMazePrint;
    expect(api).toBeDefined();

    // Verify all 5 font options exist on #f-paper-font
    const fontSel = d.getElementById('f-paper-font');
    expect(fontSel).toBeTruthy();
    expect([...fontSel.options].map((o) => o.value)).toEqual([
      'arial', 'lexend', 'atkinson', 'opendyslexic', 'andika',
    ]);

    // Step 1 -> show Grades 4-5 / all passages -> pick Form D passage -> Step 2 -> select Spanish + Arabic -> Step 3
    const allBandPill = d.querySelector('[data-band-filter="all"]');
    if (allBandPill) allBandPill.click();
    const formDCard = d.querySelector('[data-passage-id="g4_5_night_owls"]');
    expect(formDCard).toBeTruthy();
    formDCard.click();
    d.getElementById('next-1').click();

    const arCb = d.querySelector('#bilingual-langs input[value="ar"]');
    const esCb = d.querySelector('#bilingual-langs input[value="es"]');
    expect(arCb).toBeTruthy();
    expect(esCb).toBeTruthy();
    arCb.checked = true;
    arCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    esCb.checked = true;
    esCb.dispatchEvent(new w.Event('change', { bubbles: true }));

    d.getElementById('next-2').click();

    // Select OpenDyslexic + A4 + Primary density
    fontSel.value = 'opendyslexic';
    fontSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const pageSel = d.getElementById('f-paper-page-size');
    pageSel.value = 'a4';
    pageSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const denSel = d.getElementById('f-docx-density');
    denSel.value = 'primary';
    denSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    // On-page paper sheet reflects font, A4, and RTL Arabic bilingual box
    const sheet = d.getElementById('paper-maze-sheet');
    expect(sheet.getAttribute('data-font')).toBe('opendyslexic');
    expect(sheet.getAttribute('data-page-size')).toBe('a4');
    expect(sheet.getAttribute('data-bilingual-lang')).toBe('ar');
    const rtlNode = sheet.querySelector('.paper-maze-bilingual[dir="rtl"][lang="ar"]');
    expect(rtlNode).toBeTruthy();
    // Wave 154: CSP-safe static CSS rules replace inline <style> injection
    expect(d.getElementById('maze-print-page-style')).toBeNull();
    expect(d.documentElement.getAttribute('data-print-page-size')).toBe('a4');
    expect(sheet.getAttribute('data-print-font')).toBe('opendyslexic');
    expect(read('packets-maze.css')).toContain('@page mz-a4 { size: A4; margin: 12mm; }');
    expect(read('packets-maze.css')).toContain('OpenDyslexic');

    // DOCX model & options carry fontFamily, pageSize, bilingualLang, bilingual
    const docxInfo = api.buildDocxModelAndOpts();
    expect(docxInfo.options.fontFamily).toBe('OpenDyslexic');
    expect(docxInfo.options.pageSize).toBe('a4');
    expect(docxInfo.options.bilingualLang).toBe('ar');
    expect(docxInfo.options.bilingual).toBeTruthy();
    expect(docxInfo.options.bilingual.dir).toBe('rtl');
    expect(docxInfo.payload.fontFamily).toBe('OpenDyslexic');
    expect(docxInfo.payload.bilingualLang).toBe('ar');

    // Click #download-bundle -> verify 4-file classroom bundle .zip
    const bundleBtn = d.getElementById('download-bundle');
    expect(bundleBtn).toBeTruthy();
    expect(bundleBtn.hidden).toBe(false);
    bundleBtn.click();
    await flushPromises();

    expect(downloads.length).toBe(1);
    expect(downloads[0].name).toMatch(/-classroom-bundle\.zip$/);
    const entries = parseStoreZip(downloads[0].bytes);
    expect(Object.keys(entries).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Maze-Student-Worksheet.html',
      '03-Maze-Teacher-Key.html',
      '04-Maze-Editable.docx',
    ]);

    const dec = new TextDecoder('utf-8');
    const interactiveHtml = dec.decode(entries['01-Interactive-Packet.html']);
    const studentHtml = dec.decode(entries['02-Maze-Student-Worksheet.html']);
    const keyHtml = dec.decode(entries['03-Maze-Teacher-Key.html']);

    expect(interactiveHtml).toContain('<!doctype html>');
    expect(studentHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(studentHtml).toContain('OpenDyslexic');
    expect(studentHtml).toContain('Form D');
    expect(studentHtml).toContain('dir="rtl"');
    expect(studentHtml).toContain('lang="ar"');
    expect(studentHtml).toContain('lang="es"');
    expect(studentHtml).not.toContain('Teacher scoring key:');
    assertMonochromePrintCss(studentHtml);

    expect(keyHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(keyHtml).toContain('OpenDyslexic');
    expect(keyHtml).toContain('Teacher scoring key:');
    assertMonochromePrintCss(keyHtml);

    const mazeDocx = readDocxXml(entries['04-Maze-Editable.docx']);
    expect(mazeDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(mazeDocx.stylesXml).toContain('w:ascii="OpenDyslexic"');
    expect(mazeDocx.docXml).toContain('Form: D');
    expect(mazeDocx.docXml).toContain(docxInfo.options.bilingual.directionsHeading);
  });

  it('uses offline bilingual fallback in Maze printable HTML when AlloPacketStationBilingual is not loaded', () => {
    const { w, d } = bootPage('packets-maze.html', [], { skipScripts: ['packets_station_bilingual.js'] });
    d.getElementById('next-1').click();
    d.getElementById('next-2').click();
    const html = w.AlloMazePrint.buildPrintableMazeHtml(null, null, {
      fontFamily: 'andika',
      pageSize: 'letter',
      bilingualLang: 'ar',
      answerKey: false,
    });
    expect(html).toContain('@page { size: letter; margin: 12mm; }');
    expect(html).toContain('Andika');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('lang="ar"');
    assertMonochromePrintCss(html);
  });
});

describe('Wave 55 Task 1 & 2: Symbol Runner Print Font, Letter/A4 & Classroom Bundle (.zip)', () => {
  it('wires #f-ws-font and #f-ws-page-size into monochrome print HTML, DOCX, and 3-file classroom bundle .zip', async () => {
    // 2026-12-14: packets-print-cards.js is loaded up front beside packets_docx.js. Since fa4ff5a8f9 a Practice bundle
    // asks for it on demand (ensurePrintCards) to write the teacher script; jsdom loads no script tag, so the bundle
    // did not arrive within this test's wait.
    const { w, d, downloads } = bootPage('packets-symbol-runner.html', ['packets_docx.js', 'packets-print-cards.js']);
    const api = w.AlloPacketsSymbolRunner;
    expect(api).toBeDefined();

    const fontSel = d.getElementById('f-ws-font');
    const pageSel = d.getElementById('f-ws-page-size');
    expect(fontSel).toBeTruthy();
    expect(pageSel).toBeTruthy();
    expect([...fontSel.options].map((o) => o.value)).toEqual([
      'arial', 'lexend', 'atkinson', 'opendyslexic', 'andika',
    ]);
    expect([...pageSel.options].map((o) => o.value)).toEqual(['letter', 'a4']);

    fontSel.value = 'lexend';
    fontSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    pageSel.value = 'a4';
    pageSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    // Verify all 3 printable HTML sheets are monochrome and honor Lexend + A4
    for (const html of [
      api.buildPrintableRanHtml(),
      api.buildPrintableCardsHtml(),
      api.buildPrintableCccHtml(),
    ]) {
      expect(html).toContain('@page { size: A4; margin: 12mm; }');
      expect(html).toContain('Lexend');
      expect(html).toContain('data-font="lexend"');
      expect(html).toContain('data-page-size="a4"');
      assertMonochromePrintCss(html);
    }

    // Verify DOCX payload carries fontFamily & pageSize
    const docxPayload = api.buildSymbolRunnerDocxPayload();
    expect(docxPayload.fontFamily).toBe('Lexend');
    expect(docxPayload.pageSize).toBe('a4');

    // Click #download-bundle -> verify 3-file classroom bundle .zip
    const bundleBtn = d.getElementById('download-bundle');
    expect(bundleBtn).toBeTruthy();
    bundleBtn.click();
    await flushPromises();

    expect(downloads.length).toBe(1);
    expect(downloads[0].name).toMatch(/-classroom-bundle\.zip$/);
    const entries = parseStoreZip(downloads[0].bytes);
    expect(Object.keys(entries).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Symbol-Cards-Printable.html',
      '03-Symbol-Runner-Editable.docx',
      '04-RAN-Matrix.html',
      '05-Cover-Copy-Compare.html',
      // 2026-12-14: the Direct Instruction teacher script of a Practice bundle (fa4ff5a8f9; also pinned by
      // tests/packets_wave151_html_bilingual_bundle_readme_present_udl_math_reporting_2026_12_05.test.js).
      '06-Teacher-Script.html',
    ]);

    const dec = new TextDecoder('utf-8');
    expect(dec.decode(entries['06-Teacher-Script.html'])).toMatch(/^<!doctype html>/i);
    const interactiveHtml = dec.decode(entries['01-Interactive-Packet.html']);
    const cardsHtml = dec.decode(entries['02-Symbol-Cards-Printable.html']);
    expect(interactiveHtml).toContain('<!doctype html>');
    expect(cardsHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(cardsHtml).toContain('Lexend');
    assertMonochromePrintCss(cardsHtml);

    const srDocx = readDocxXml(entries['03-Symbol-Runner-Editable.docx']);
    expect(srDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(srDocx.stylesXml).toContain('w:ascii="Lexend"');
  });
});

describe('Wave 55 Task 1: Unit Playlist Passport Print Font & Letter/A4 Parity', () => {
  it('wires #f-ws-font and #f-ws-page-size into Student Passport HTML CSS and buildPlaylistPassportDocx', () => {
    const { w, d } = bootPage('packets-playlist.html', ['packets_docx.js']);
    const api = w.AlloPlaylistPrint;
    expect(api).toBeDefined();

    const fontSel = d.getElementById('f-ws-font');
    const pageSel = d.getElementById('f-ws-page-size');
    expect(fontSel).toBeTruthy();
    expect(pageSel).toBeTruthy();
    expect([...fontSel.options].map((o) => o.value)).toEqual([
      'arial', 'lexend', 'atkinson', 'opendyslexic', 'andika',
    ]);
    expect([...pageSel.options].map((o) => o.value)).toEqual(['letter', 'a4']);

    d.getElementById('next-1').click();
    d.getElementById('next-2').click();

    fontSel.value = 'atkinson';
    fontSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    pageSel.value = 'a4';
    pageSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    const sheet = d.getElementById('paper-pl-sheet');
    expect(sheet.getAttribute('data-font')).toBe('atkinson');
    expect(sheet.getAttribute('data-page-size')).toBe('a4');
    // Wave 154: CSP-safe static CSS rules replace inline <style> injection
    expect(d.getElementById('pl-print-page-style')).toBeNull();
    expect(d.documentElement.getAttribute('data-print-page-size')).toBe('a4');
    expect(sheet.getAttribute('data-print-font')).toBe('atkinson');
    expect(read('packets-playlist.css')).toContain('@page pl-a4 { size: A4; margin: 12mm; }');
    expect(read('packets-playlist.css')).toContain('Atkinson Hyperlegible');

    const passportHtml = api.buildPrintablePassportHtml();
    expect(passportHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(passportHtml).toContain('Atkinson Hyperlegible');
    expect(passportHtml).toContain('Unit Passport');
    assertMonochromePrintCss(passportHtml);

    const payload = api.buildDocxPayload();
    expect(payload.fontFamily).toBe('Atkinson Hyperlegible');
    expect(payload.pageSize).toBe('a4');
    const plDocx = readDocxXml(docx.buildPlaylistPassportDocx(payload, { zip: zipLib }).bytes);
    expect(plDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(plDocx.stylesXml).toContain('w:ascii="Atkinson Hyperlegible"');
  });
});

describe('Wave 55 Task 2: AAC & SEL 1-Click Classroom Bundle (.zip)', () => {
  it('builds 3-file AAC classroom bundle .zip honoring Quick Board, font, and pageSize', async () => {
    const { w, d, downloads } = bootPage('packets-aac.html', ['packets_docx.js']);
    const tokenBtn = d.querySelector('#starter-list button[data-starter-id="qb_token_economy"]');
    expect(tokenBtn).toBeTruthy();
    tokenBtn.click();

    d.getElementById('next-1').click();
    d.getElementById('next-2').click();

    d.getElementById('f-ws-font').value = 'opendyslexic';
    d.getElementById('f-ws-font').dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('f-ws-page-size').value = 'a4';
    d.getElementById('f-ws-page-size').dispatchEvent(new w.Event('change', { bubbles: true }));

    const bundleBtn = d.getElementById('download-bundle');
    expect(bundleBtn).toBeTruthy();
    expect(bundleBtn.hidden).toBe(false);
    bundleBtn.click();
    await flushPromises();

    expect(downloads.length).toBe(1);
    expect(downloads[0].name).toMatch(/-classroom-bundle\.zip$/);
    const entries = parseStoreZip(downloads[0].bytes);
    expect(Object.keys(entries).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-AAC-Board.html',
      '02-AAC-Board-Printable.html',
      '03-AAC-Board-Editable.docx',
      // 2026-12-14: the partner modeling guide of a Practice bundle (311a3ff572, packets-aac.js).
      '04-Partner-Modeling-Script.html',
    ]);

    const dec = new TextDecoder('utf-8');
    expect(dec.decode(entries['04-Partner-Modeling-Script.html'])).toMatch(/^<!doctype html>/i);
    expect(dec.decode(entries['00-README.txt'])).toContain('04-Partner-Modeling-Script.html');
    const interactiveHtml = dec.decode(entries['01-Interactive-AAC-Board.html']);
    const printableHtml = dec.decode(entries['02-AAC-Board-Printable.html']);
    expect(interactiveHtml).toContain('<!doctype html>');
    expect(printableHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(printableHtml).toContain('OpenDyslexic');
    expect(printableHtml).toContain('I am working for...');
    assertMonochromePrintCss(printableHtml);

    const aacDocx = readDocxXml(entries['03-AAC-Board-Editable.docx']);
    expect(aacDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(aacDocx.stylesXml).toContain('w:ascii="OpenDyslexic"');
    expect(aacDocx.docXml).toContain('I am working for...');
  });

  it('builds 3-file SEL classroom bundle .zip honoring Quick Board, font, and pageSize', async () => {
    const { w, d, downloads } = bootPage('packets-sel.html', ['packets_docx.js']);
    const bodyBtn = d.querySelector('#starter-list button[data-starter-id="sel_qb_body_check"]');
    expect(bodyBtn).toBeTruthy();
    bodyBtn.click();

    d.getElementById('next-1').click();
    d.getElementById('next-2').click();

    d.getElementById('f-ws-font').value = 'andika';
    d.getElementById('f-ws-font').dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('f-ws-page-size').value = 'a4';
    d.getElementById('f-ws-page-size').dispatchEvent(new w.Event('change', { bubbles: true }));

    const bundleBtn = d.getElementById('download-bundle');
    expect(bundleBtn).toBeTruthy();
    expect(bundleBtn.hidden).toBe(false);
    bundleBtn.click();
    await flushPromises();

    expect(downloads.length).toBe(1);
    expect(downloads[0].name).toMatch(/-classroom-bundle\.zip$/);
    const entries = parseStoreZip(downloads[0].bytes);
    expect(Object.keys(entries).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-SEL-Packet.html',
      '02-SEL-Handout-Printable.html',
      '03-SEL-Handout-Editable.docx',
      // 2026-12-14: the teach-when-calm coaching script of a Practice bundle (311a3ff572, packets-sel.js; also pinned
      // by tests/packets_wave64_stem_forces_sel_chunks.test.js).
      '04-Teacher-Coaching-Script.html',
    ]);

    const dec = new TextDecoder('utf-8');
    expect(dec.decode(entries['04-Teacher-Coaching-Script.html'])).toMatch(/^<!doctype html>/i);
    expect(dec.decode(entries['00-README.txt'])).toContain('04-Teacher-Coaching-Script.html');
    const interactiveHtml = dec.decode(entries['01-Interactive-SEL-Packet.html']);
    const printableHtml = dec.decode(entries['02-SEL-Handout-Printable.html']);
    expect(interactiveHtml).toContain('<!doctype html>');
    expect(printableHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(printableHtml).toContain('Andika');
    expect(printableHtml).toContain('Body Check / Interoception');
    expect(printableHtml).toContain('Fast heart');
    assertMonochromePrintCss(printableHtml);

    const selDocx = readDocxXml(entries['03-SEL-Handout-Editable.docx']);
    expect(selDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(selDocx.stylesXml).toContain('w:ascii="Andika"');
    expect(selDocx.docXml).toContain('Body Check / Interoception');
    expect(selDocx.docXml).toContain('Fast heart');
  });
});

describe('Wave 55 Guardrails: Zero raw URLs & no static packets_docx.js script tags', () => {
  const htmlFiles = [
    'packets-maze.html',
    'packets-symbol-runner.html',
    'packets-playlist.html',
    'packets-aac.html',
    'packets-sel.html',
  ];
  const jsFiles = [
    'packets-maze.js',
    'packets-symbol-runner.js',
    'packets-playlist.js',
    'packets-aac.js',
    'packets-sel.js',
  ];

  it('contains zero raw http(s):// or protocol-relative //domain.tld URLs across all 10 files', () => {
    for (const file of [...htmlFiles, ...jsFiles]) {
      const src = read(file);
      expect(src, file).not.toMatch(/https?:\/\//i);
      expect(src, file).not.toMatch(/(?:^|[\s"'(=])\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
    }
  });

  it('keeps packets_docx.js lazy-loaded (no static <script> tag on any of the 5 HTML pages)', () => {
    for (const file of htmlFiles) {
      const src = read(file);
      expect(src, file).not.toMatch(/<script[^>]+packets_docx\.js/i);
      expect(src, file).toMatch(/<script[^>]+packets_zip\.js/i);
    }
  });
});
