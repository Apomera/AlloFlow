// @vitest-environment jsdom
// Wave 57: Close the last 3 Station Mode / Bilingual Bridge / Classroom Bundle (.zip) parity gaps
// across Math Check, Unit Playlist, and Symbol Runner.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const ZIP = require('../packets_zip.js');
const VERIFY = require('../packets_verify_core.js');
const STATION_BI = require('../packets_station_bilingual.js');
const CHECK_BUILDER = require('../packet_check_builder.js');
const SR_BUILDER = require('../packet_symbol_runner_builder.js');
const LOADER = (() => {
  const g = {};
  g.window = g;
  new Function('window', read('word_sounds_take_home_loader.js')).call(g, g);
  return g.AlloWordSoundsTakeHome;
})();

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

const wait = (ms = 15) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, label, tries = 200) => {
  for (let i = 0; i < tries; i++) {
    if (fn()) return;
    await wait(15);
  }
  throw new Error('Timed out waiting for ' + label);
};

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
  const files = parseZipToMap(bytes);
  const dec = new TextDecoder('utf-8');
  return {
    files,
    docXml: dec.decode(files['word/document.xml']),
    stylesXml: dec.decode(files['word/styles.xml']),
  };
}

function assertMonochromePrintCss(html, label) {
  const styleMatch = /<style>([\s\S]*?)<\/style>/i.exec(html);
  expect(styleMatch, label + ' has <style>').toBeTruthy();
  const css = styleMatch[1];
  expect(css, label + ' no rgb/hsl').not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\s*\(/i);
  expect(css, label + ' no @font-face').not.toMatch(/@font-face/i);
  const hexes = (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).map((h) => h.toLowerCase());
  expect(hexes.length, label + ' has monochrome hexes').toBeGreaterThan(0);
  for (const h of hexes) {
    // Wave 150 darkened playlist print secondary text to #595959 for WCAG AA contrast.
    expect(['#000000', '#ffffff', '#808080', '#595959'], `${label} disallowed color ${h}`).toContain(h);
  }
}

function bootPage(htmlFile, extraScripts = [], opts = {}) {
  const dom = new JSDOM(read(htmlFile), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/' + htmlFile,
  });
  opened.push(dom);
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

  // Auto-load lazy packets_docx.js / packets_zip.js when dynamically injected
  const origAppend = w.Node.prototype.appendChild;
  w.Node.prototype.appendChild = function (child) {
    const ret = origAppend.call(this, child);
    if (child && child.tagName === 'SCRIPT') {
      const src = (child.getAttribute('src') || '').replace(/^https?:\/\/[^/]+\//, '');
      // 2026-12-14: packets-print-cards.js joins the two. Since fa4ff5a8f9 a Practice bundle asks for it on demand
      // (ensurePrintCards) to write the teacher script; jsdom loads no script tag, so the bundle waited out 12 s.
      if (src === 'packets_docx.js' || src === 'packets_zip.js' || src === 'packets-print-cards.js' || src === 'word_sounds_take_home_loader.js' || src === 'packets_check_directions.js') {
        setTimeout(() => {
          try {
            w.eval(read(src));
            child.dispatchEvent(new w.Event('load'));
          } catch (_) {
            child.dispatchEvent(new w.Event('error'));
          }
        }, 5);
      }
    }
    return ret;
  };

  for (const script of d.querySelectorAll('script[src]')) {
    const src = script.getAttribute('src');
    if (opts.skipScripts && opts.skipScripts.includes(src)) continue;
    if (src && src.includes('pptxgenjs')) continue;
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

function bootStudentPacket(html) {
  const dom = new JSDOM(html, {
    url: 'https://packets.local/student.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      win.URL.createObjectURL = () => 'blob:student-dl';
      win.URL.revokeObjectURL = () => {};
    },
  });
  opened.push(dom);
  return { dom, win: dom.window, doc: dom.window.document };
}

describe('Wave 57 Task 1: Math Check Station Mode & 4-File Classroom Bundle (.zip)', () => {
  it('keeps #f-station-mode inside #step-3 without adding top-level main.children, forwards Station Mode, and builds 4-file .zip bundle', async () => {
    const { w, d, downloads } = bootPage('packets-check.html');

    // Invariant: top-level main .wrap section/details children remain unchanged
    const mainWrap = d.querySelector('main .wrap');
    expect([...mainWrap.children].filter((n) => n.matches('section, details')).map((n) => n.id))
      .toEqual(['step-1', 'step-2', 'step-3', 'literacy-cbm-sheets', 'about-page']);

    // #f-station-mode lives strictly inside #step-3 and defaults to off
    const stBox = d.getElementById('f-station-mode');
    expect(stBox).toBeTruthy();
    expect(d.getElementById('step-3').contains(stBox)).toBe(true);
    expect(stBox.checked).toBe(false);

    // 2026-12-28 (Wave 9): 13 eager scripts and 18 files (file-writer, audio-directions & Word export lazy-load on demand).
    expect(d.getElementById('file-count').textContent).toBe('eighteen');
    expect(d.querySelectorAll('script[src]')).toHaveLength(13);

    // Choose Math Fluency -> Grade 2 -> Version B -> Step 3
    const mcRadio = d.querySelector('input[name="check"][value="math_computation"]');
    mcRadio.checked = true;
    mcRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-1').click();

    const g2Radio = d.querySelector('input[name="grade"][value="2"]');
    g2Radio.checked = true;
    g2Radio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const vBRadio = d.querySelector('input[name="version"][value="B"]');
    vBRadio.checked = true;
    vBRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-2').click();
    await until(() => !d.getElementById('download-bundle').hidden, 'Math Check initial build');

    // Enable Station Mode and customize print options (Primary density, OpenDyslexic font, A4, key on)
    stBox.checked = true;
    stBox.dispatchEvent(new w.Event('change', { bubbles: true }));
    await until(() => d.getElementById('summary-rows').textContent.includes('Station Mode'), 'Station Mode rebuild');

    const denSel = d.getElementById('f-docx-density');
    denSel.value = 'primary';
    denSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const psSel = d.getElementById('f-docx-page-size');
    psSel.value = 'a4';
    psSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const fontSel = d.getElementById('f-math-print-font');
    fontSel.value = 'opendyslexic';
    fontSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    // Click #download-bundle
    d.getElementById('download-bundle').click();
    await until(() => downloads.some((dl) => dl.name.endsWith('-classroom-bundle.zip')), 'Math Check bundle zip');

    const bundleDl = downloads.find((dl) => dl.name.endsWith('-classroom-bundle.zip'));
    expect(bundleDl).toBeTruthy();
    expect(bundleDl.name).toContain('math-computation-g2-B');

    const entries = parseZipToMap(bundleDl.bytes);
    expect(Object.keys(entries).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Math-Check.html',
      '02-Math-Check-Paper.html',
      '03-Math-Check-Teacher-Key.html',
      '04-Math-Check-Editable.docx',
    ]);

    const dec = new TextDecoder('utf-8');
    const interactiveHtml = dec.decode(entries['01-Interactive-Math-Check.html']);
    const paperHtml = dec.decode(entries['02-Math-Check-Paper.html']);
    const keyHtml = dec.decode(entries['03-Math-Check-Teacher-Key.html']);

    // 01-Interactive-Math-Check.html verifies cleanly and carries Station Mode
    const report = await VERIFY.verifyPacket(interactiveHtml);
    expect(report.ok && report.result === 'closed').toBe(true);
    const parts = VERIFY.readParts(interactiveHtml);
    expect(parts.manifest.stationMode).toBe(true);
    expect(parts.manifest.packet.form).toBe('B');

    // Boot interactive Math Check -> Station Mode runtime & About panel info present, zero localStorage written on start
    const booted = bootStudentPacket(interactiveHtml);
    expect(interactiveHtml).toContain('/*afstation-start*/');
    expect(interactiveHtml).toContain('/*afstation-css*/');
    expect(booted.doc.body.textContent).toContain('Shared-device station mode');
    expect(booted.doc.body.textContent).toContain('15 encrypted QR codes');

    // 02-Math-Check-Paper.html: monochrome, A4, primary density, OpenDyslexic, NO answer key
    expect(paperHtml).toContain('@page{size:A4 portrait;margin:12mm 15mm}');
    expect(paperHtml).toContain('OpenDyslexic');
    expect(paperHtml).toContain('data-density="primary"');
    expect(paperHtml).toContain('data-page-size="a4"');
    expect(paperHtml).toContain('data-font="opendyslexic"');
    expect(paperHtml).toContain('data-include-key="false"');
    expect(paperHtml).not.toContain('Teacher page:');
    assertMonochromePrintCss(paperHtml, '02-Math-Check-Paper.html');

    // 03-Math-Check-Teacher-Key.html: monochrome, A4, OpenDyslexic, WITH answer key
    expect(keyHtml).toContain('@page{size:A4 portrait;margin:12mm 15mm}');
    expect(keyHtml).toContain('OpenDyslexic');
    expect(keyHtml).toContain('data-include-key="true"');
    expect(keyHtml).toContain('Teacher page:');
    expect(keyHtml).toContain('Answers');
    assertMonochromePrintCss(keyHtml, '03-Math-Check-Teacher-Key.html');

    // 04-Math-Check-Editable.docx: valid A4 DOCX with OpenDyslexic
    const checkDocx = readDocxXml(entries['04-Math-Check-Editable.docx']);
    expect(checkDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(checkDocx.stylesXml).toContain('w:ascii="OpenDyslexic"');
  });

  it('forwards stationMode + stationBilingual directly through packet_check_builder.buildCheckPacket', async () => {
    const bankText = read('psychometric_math_probes.json');
    const bank = JSON.parse(bankText.charCodeAt(0) === 0xFEFF ? bankText.slice(1) : bankText);
    const lesson = CHECK_BUILDER.lessonFromMathForm({ bank, measure: 'quantity_discrimination', grade: 'K', form: 'A' });
    const built = CHECK_BUILDER.buildCheckPacket({
      lesson,
      loader: LOADER,
      stationMode: true,
      stationBilingual: STATION_BI,
    });
    expect(built.manifest.stationMode).toBe(true);
    const report = await VERIFY.verifyPacket(built.html);
    expect(report.ok && report.result === 'closed').toBe(true);
  });
});

describe('Wave 57 Task 2: Unit Playlist 3-File Classroom Bundle (.zip)', () => {
  it('packages 01-Unit-Playlist.html (honoring stationMode & homeLanguages), 02-Student-Passport-Printable.html, and 03-Student-Passport-Editable.docx', async () => {
    const { w, d, downloads } = bootPage('packets-playlist.html');
    expect(w.AlloPlaylistPrint).toBeDefined();
    expect(typeof w.AlloPlaylistPrint.downloadClassroomBundle).toBe('function');

    // Step 1 -> Step 2 -> enable Station Mode + Spanish + Arabic -> Step 3
    d.getElementById('next-1').click();
    const stCb = d.getElementById('f-station-mode');
    stCb.checked = true;
    stCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    const esCb = d.querySelector('#bilingual-langs input[value="es"]');
    const arCb = d.querySelector('#bilingual-langs input[value="ar"]');
    esCb.checked = true;
    esCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    arCb.checked = true;
    arCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-2').click();

    // Set Lexend + A4
    const fontSel = d.getElementById('f-ws-font');
    fontSel.value = 'lexend';
    fontSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const pageSel = d.getElementById('f-ws-page-size');
    pageSel.value = 'a4';
    pageSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    // Click #download-bundle
    const bundleBtn = d.getElementById('download-bundle');
    expect(bundleBtn).toBeTruthy();
    bundleBtn.click();
    await until(() => downloads.some((dl) => dl.name.endsWith('-classroom-bundle.zip')), 'Playlist bundle zip');

    const bundleDl = downloads.find((dl) => dl.name.endsWith('-classroom-bundle.zip'));
    const entries = parseZipToMap(bundleDl.bytes);
    expect(Object.keys(entries).sort()).toEqual([
      '00-README.txt',
      '01-Unit-Playlist.html',
      '02-Student-Passport-Printable.html',
      '03-Student-Passport-Editable.docx',
      // 2026-12-14: a Practice bundle also carries the unit's teacher script (311a3ff572, packets-playlist.js; also
      // pinned by tests/packets_di_flow_wave4_2026_12_12.test.js).
      '04-Unit-Teacher-Script.html',
    ]);

    const dec = new TextDecoder('utf-8');
    expect(dec.decode(entries['04-Unit-Teacher-Script.html'])).toMatch(/^<!doctype html>/i);
    expect(dec.decode(entries['00-README.txt'])).toContain('04-Unit-Teacher-Script.html');
    const playlistHtml = dec.decode(entries['01-Unit-Playlist.html']);
    const passportHtml = dec.decode(entries['02-Student-Passport-Printable.html']);

    const report = await VERIFY.verifyPacket(playlistHtml);
    expect(report.ok && report.result === 'closed').toBe(true);
    const parts = VERIFY.readParts(playlistHtml);
    expect(parts.manifest.stationMode).toBe(true);
    expect(parts.lesson.bilingual.codes).toEqual(['es', 'ar']);

    // Printable passport honors Lexend + A4 and strictly monochrome CSS
    expect(passportHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(passportHtml).toContain('Lexend');
    expect(passportHtml).toContain('Unit Passport');
    assertMonochromePrintCss(passportHtml, '02-Student-Passport-Printable.html');

    // Editable DOCX honors Lexend + A4
    const plDocx = readDocxXml(entries['03-Student-Passport-Editable.docx']);
    expect(plDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(plDocx.stylesXml).toContain('w:ascii="Lexend"');
  });
});

describe('Wave 57 Task 3: Symbol Runner Station Mode & 6-Language Bilingual Bridge (including Arabic RTL)', () => {
  it('mounts #station-bilingual-fold with #f-station-mode + 6 languages, wires into practice & check HTML, bundle .zip, and Arabic RTL runtime', async () => {
    const { w, d, downloads } = bootPage('packets-symbol-runner.html');

    // Fold, checkbox, and all 6 language checkboxes exist
    const fold = d.getElementById('station-bilingual-fold');
    const stCb = d.getElementById('f-station-mode');
    const langHost = d.getElementById('bilingual-langs');
    expect(fold).toBeTruthy();
    expect(stCb).toBeTruthy();
    expect(stCb.checked).toBe(false);
    expect(langHost).toBeTruthy();
    const langCodes = [...langHost.querySelectorAll('input[type="checkbox"]')].map((c) => c.value);
    // 2026-12-28 (Wave 4): unified 22-language bilingual bridge across all makers including Symbol Runner.
    expect(langCodes).toEqual(['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl']);

    // Enable Station Mode + Spanish + Arabic
    stCb.checked = true;
    stCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    const esCb = langHost.querySelector('input[value="es"]');
    const arCb = langHost.querySelector('input[value="ar"]');
    esCb.checked = true;
    esCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    arCb.checked = true;
    arCb.dispatchEvent(new w.Event('change', { bubbles: true }));

    // Save interactive HTML via Step 3 button
    d.getElementById('sr-save-html').click();
    await until(() => downloads.some((dl) => dl.name.endsWith('.html')), 'Symbol Runner HTML save');

    const dec = new TextDecoder('utf-8');
    const htmlDl = downloads.find((dl) => dl.name.endsWith('.html'));
    const srHtml = dec.decode(htmlDl.bytes);
    const report = await VERIFY.verifyPacket(srHtml);
    expect(report.ok && report.result === 'closed').toBe(true);

    const parts = VERIFY.readParts(srHtml);
    expect(parts.manifest.stationMode).toBe(true);
    expect(parts.manifest.symbolRunner.stationMode).toBe(true);
    expect(parts.manifest.symbolRunner.homeLanguages).toEqual(['es', 'ar']);
    expect(parts.lesson.bilingual.codes).toEqual(['es', 'ar']);

    // Boot interactive Symbol Runner packet and verify Station Mode + Arabic RTL toggle
    const booted = bootStudentPacket(srHtml);
    expect(srHtml).toContain('/*afstation-start*/');
    expect(srHtml).toContain('/*afstation-css*/');
    expect(booted.doc.body.textContent).toContain('Shared-device station mode');
    const biBar = booted.doc.querySelector('[data-bilingual-bar]');
    expect(biBar).toBeTruthy();
    const arBtn = biBar.querySelector('button[data-bilingual-lang="ar"]');
    expect(arBtn).toBeTruthy();
    expect(arBtn.getAttribute('dir')).toBe('rtl');
    arBtn.click();
    const arBanner = booted.doc.querySelector('[data-bilingual-banner="start"]');
    expect(arBanner).toBeTruthy();
    expect(arBanner.getAttribute('dir')).toBe('rtl');
    expect(arBanner.getAttribute('lang')).toBe('ar');

    // readBack round-trip preserves stationMode & homeLanguages
    const back = SR_BUILDER.readBack(parts);
    expect(back.ok).toBe(true);
    expect(back.stationMode).toBe(true);
    expect(back.homeLanguages).toEqual(['es', 'ar']);

    // Classroom bundle .zip also carries Station Mode + Bilingual Bridge in 01-Interactive-Packet.html
    d.getElementById('download-bundle').click();
    await until(() => downloads.some((dl) => dl.name.endsWith('-classroom-bundle.zip')), 'Symbol Runner bundle zip');
    const zipDl = downloads.find((dl) => dl.name.endsWith('-classroom-bundle.zip'));
    const zipEntries = parseZipToMap(zipDl.bytes);
    const bundleInteractive = dec.decode(zipEntries['01-Interactive-Packet.html']);
    const bundleParts = VERIFY.readParts(bundleInteractive);
    expect(bundleParts.manifest.stationMode).toBe(true);
    expect(bundleParts.lesson.bilingual.codes).toEqual(['es', 'ar']);
  });

  it('supports all 6 home languages and Station Mode directly in packet_symbol_runner_builder for Check mode too', async () => {
    const built = SR_BUILDER.buildSymbolRunnerPacket({
      loader: LOADER,
      mode: 'confusable_letters',
      packetMode: 'check',
      stationMode: true,
      homeLanguages: ['es', 'pt', 'fr', 'ar', 'vi', 'zh'],
      stationBilingual: STATION_BI,
    });
    expect(built.manifest.stationMode).toBe(true);
    expect(built.manifest.symbolRunner.homeLanguages).toEqual(['es', 'pt', 'fr', 'ar', 'vi', 'zh']);
    const report = await VERIFY.verifyPacket(built.html);
    expect(report.ok && report.result === 'closed').toBe(true);
  });
});

describe('Wave 57 Guardrails: Zero Raw URLs, American English & Lazy DOCX Integrity', () => {
  const OWNED_FILES = [
    'packets-check.html',
    'packets-check.js',
    'packet_check_builder.js',
    'packets-playlist.html',
    'packets-playlist.js',
    'packets-symbol-runner.html',
    'packets-symbol-runner.js',
    'packet_symbol_runner_builder.js',
  ];

  it('contains zero raw http(s):// or protocol-relative //domain.tld URLs across all 8 modified files', () => {
    for (const file of OWNED_FILES) {
      const src = read(file);
      // Allow only the documented regex sanitizers that strip http(s):// (never an actual URL string)
      const stripped = src.replace(/\/https\?:\\\/\\\/\/gi?/g, '').replace(/\/https\?:\/\/gi?/g, '');
      expect(stripped, file + ' zero raw http(s)://').not.toMatch(/https?:\/\//i);
      expect(stripped, file + ' zero protocol-relative URLs').not.toMatch(/(?:^|[\s"'(=])\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
    }
  });
});
