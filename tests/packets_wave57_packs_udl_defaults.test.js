// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = resolve(process.cwd());
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const SB = require('../packets_station_bilingual.js');
const SP = require('../packets_starter_packs.js');
const MATH = require('../packet_math_practice_builder.js');
const SW = require('../packet_sort_write_adapters.js');
const CHOICE = require('../packet_choice_builder.js');
const MAZE = require('../packet_maze_builder.js');
const MANIP = require('../packet_manipulative_builder.js');
const STEM = require('../packet_stem_lab_builder.js');
const LIFE = require('../packet_life_skills_builder.js');
const AAC = require('../packet_aac_builder.js');
const SEL = require('../packet_sel_builder.js');
const PL = require('../packet_playlist_builder.js');
const VERIFY = require('../packets_verify_core.js');
const PRINT_CARDS = require('../packets-print-cards.js');
require('../word_sounds_take_home_loader.js');
const LOADER = globalThis.AlloWordSoundsTakeHome;

const BRITISH = /\b(practis\w*|standardis\w*|licences?|colours?|marking|marked|tick(?:ed|s)?|USB stick|whilst|maths|favour\w*|behaviour\w*|centres?)\b/i;
const RAW_URLS = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'<>)]*/i;
const UNSAFE_SINKS = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\s*\(|new\s+Function)\b/;

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
});

function parseZipToMap(bytes) {
  const entries = ZIP.readZip(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const map = Object.create(null);
  for (const e of entries) {
    expect(e.crcOk, 'CRC check for ' + e.name).toBe(true);
    map[e.name] = e.bytes;
  }
  return map;
}

function assertMonochromeWorksheetHtml(html, label) {
  expect(html, label + ' zero raw URLs').not.toMatch(RAW_URLS);
  expect(html, label + ' no @font-face').not.toMatch(/@font-face/i);
  expect(html, label + ' script-src none').toContain("script-src 'none'");
  expect(html, label + ' connect-src none').toContain("connect-src 'none'");
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
  expect(styleMatch, label + ' has style block').toBeTruthy();
  const css = styleMatch[1];
  expect(css, label + ' no rgb/hsl colors').not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\s*\(/i);
  const hexes = (css.match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase());
  expect(hexes.length, label + ' has monochrome hexes').toBeGreaterThan(0);
  for (const hex of hexes) {
    expect(['#000000', '#ffffff', '#808080'], `${label} unexpected hex ${hex}`).toContain(hex);
  }
}

function mountPacks(opts = {}) {
  const dom = new JSDOM(read('packets-packs.html'), {
    url: 'https://packets.test/packets-packs.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  opened.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  const NodeBlob = globalThis.Blob;
  w.Blob = function MockBlob(parts, blobOpts) {
    const normalized = Array.isArray(parts)
      ? parts.map((p) => (ArrayBuffer.isView(p) ? Buffer.from(p.buffer, p.byteOffset, p.byteLength) : p))
      : [];
    return new NodeBlob(normalized, blobOpts);
  };

  if (opts.seedStorage) {
    for (const [k, v] of Object.entries(opts.seedStorage)) {
      w.localStorage.setItem(k, v);
    }
  }

  const downloads = [];
  const blobsByUrl = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = `blob:https://packets.test/w57-${++seq}`;
    blobsByUrl.set(u, blob);
    return u;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (this.download) {
      downloads.push({
        name: this.download,
        href: this.href,
        blob: blobsByUrl.get(this.href) || null,
      });
    }
  };

  // Inject real offline builders
  w.AlloWordSoundsTakeHome = LOADER;
  w.AlloPacketMathPractice = MATH;
  w.AlloPacketSortWriteAdapters = SW;
  w.AlloPacketChoice = CHOICE;
  w.AlloPacketMaze = MAZE;
  w.AlloPacketManipulatives = MANIP;
  w.AlloPacketStemLab = STEM;
  w.AlloPacketLifeSkills = LIFE;
  w.AlloPacketAac = AAC;
  w.AlloPacketSel = SEL;
  w.AlloPacketPlaylist = PL;
  w.AlloPacketStationBilingual = SB;
  w.AlloPacketZip = ZIP;
  w.AlloPacketStarterPacks = SP;
  if (opts.withDocx !== false) w.AlloPacketDocx = DOCX;
  if (opts.withPrintCards) w.AlloPacketPrintCards = PRINT_CARDS;

  w.eval(read('packets-packs.js'));
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }

  const $ = (id) => d.getElementById(id);
  const setSelect = (id, val) => {
    const node = $(id);
    expect(node, 'missing select #' + id).toBeTruthy();
    node.value = val;
    node.dispatchEvent(new w.Event('change', { bubbles: true }));
  };

  return { dom, w, d, $, setSelect, downloads };
}

describe('Wave 57: Static invariants, Classroom UDL Defaults bar & Calm Hub Discovery Polish', () => {
  it('keeps strict CSP, zero inline style="", zero raw URLs, zero markup sinks, US English, and accessible #packs-udl-defaults', () => {
    const packsHtml = read('packets-packs.html');
    const packsJs = read('packets-packs.js');
    const hubHtml = read('packets.html');

    expect(packsHtml).not.toMatch(/\sstyle\s*=/i);
    expect(packsHtml).not.toMatch(/<style\b/i);
    expect(packsHtml).not.toMatch(RAW_URLS);
    expect(packsHtml).not.toMatch(BRITISH);
    expect(packsHtml).toContain("style-src 'self'");
    expect(packsHtml).toContain('<span id="file-count">twenty-two</span>');

    expect(packsJs).not.toMatch(UNSAFE_SINKS);
    expect(packsJs).not.toMatch(RAW_URLS);
    expect(packsJs).not.toMatch(BRITISH);

    expect(hubHtml).not.toMatch(/\sstyle\s*=/i);
    expect(hubHtml).not.toMatch(/<style\b/i);
    expect(hubHtml).not.toMatch(BRITISH);
    expect(hubHtml).toContain("style-src 'self'");
    const hubUrls = (hubHtml.match(new RegExp(RAW_URLS.source, 'gi')) || []);
    expect(hubUrls).toContain('https://github.com/Apomera/AlloFlow');
    expect(hubUrls.every((u) => u === 'https://github.com/Apomera/AlloFlow' || /^https:\/\/alloflow\.dev\/[a-z0-9-]+$/i.test(u))).toBe(true);

    // Verify #packs-udl-defaults markup and position above #packs-grid
    const doc = new JSDOM(packsHtml).window.document;
    const bar = doc.getElementById('packs-udl-defaults');
    const grid = doc.getElementById('packs-grid');
    expect(bar).toBeTruthy();
    expect(grid).toBeTruthy();
    expect(bar.compareDocumentPosition(grid) & 4).toBe(4); // bar precedes grid

    const fontSel = doc.getElementById('f-packs-font');
    const pageSel = doc.getElementById('f-packs-page-size');
    const formSel = doc.getElementById('f-packs-form');
    const langSel = doc.getElementById('f-packs-lang');
    const resetBtn = doc.getElementById('btn-reset-udl-defaults');

    expect([...fontSel.options].map((o) => o.value)).toEqual(['arial', 'lexend', 'atkinson', 'opendyslexic', 'andika']);
    expect([...pageSel.options].map((o) => o.value)).toEqual(['letter', 'a4']);
    expect([...formSel.options].map((o) => o.value)).toEqual(['A', 'B', 'C', 'mix']);
    // 2026-12-01 Wave 69: unified 10-language UDL home-language selector (added so, ht, sw, fa).
    // 2026-12-09: + Lingala, Kinyarwanda, Kirundi, Pashto (their pack directions are in BILINGUAL_FALLBACK now).
    // 2026-12-20: expanded to 22 home languages (+ uk, ru, hi, bn, ur, ne, ko, tl).
    expect([...langSel.options].map((o) => o.value)).toEqual(['', 'es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl']);
    expect(resetBtn && resetBtn.getAttribute('type')).toBe('button');

    // Every select has an explicit label
    for (const id of ['f-packs-font', 'f-packs-page-size', 'f-packs-form', 'f-packs-lang']) {
      expect(doc.querySelector(`label[for="${id}"]`)).toBeTruthy();
    }

    // Calm Hub discovery polish on packets.html
    const hubDoc = new JSDOM(hubHtml).window.document;
    expect(hubDoc.body.textContent).toContain('Printable sheets & live scorer'); // 2026-12-09: plain wording (owner)
    expect(hubDoc.body.textContent).toContain('offline draw and crop picture studio');
    expect(hubDoc.body.textContent).toContain('1-click classroom bundles');
    expect(hubDoc.body.textContent).toContain('IEP RTI/MTSS progress reports in Word');
    expect(hubDoc.body.textContent).not.toContain('!');
  });

  it('persists #packs-udl-defaults selections in localStorage, restores on reload, and resets cleanly', () => {
    const first = mountPacks();
    expect(first.w.AlloPacketPacks).toBeTruthy();
    expect(first.w.AlloPacketPacks.getUdlDefaults()).toEqual({
      fontFamily: 'arial',
      pageSize: 'letter',
      form: 'A',
      bilingualLang: '',
      homeLanguages: [],
    });
    expect(first.$('btn-reset-udl-defaults').disabled).toBe(true);

    first.setSelect('f-packs-font', 'opendyslexic');
    first.setSelect('f-packs-page-size', 'a4');
    first.setSelect('f-packs-form', 'B');
    first.setSelect('f-packs-lang', 'ar');

    expect(first.w.AlloPacketPacks.getUdlDefaults()).toEqual({
      fontFamily: 'opendyslexic',
      pageSize: 'a4',
      form: 'B',
      bilingualLang: 'ar',
      homeLanguages: ['ar'],
    });
    expect(first.$('btn-reset-udl-defaults').disabled).toBe(false);
    expect(first.$('packs-udl-summary').textContent).toContain('OpenDyslexic');
    expect(first.$('packs-udl-summary').textContent).toContain('A4');
    expect(first.$('packs-udl-summary').textContent).toContain('Form B');
    expect(first.$('packs-udl-summary').textContent).toContain('Arabic');

    const storedKey = first.w.AlloPacketPacks.UDL_STORE_KEY;
    const savedRaw = first.w.localStorage.getItem(storedKey);
    expect(savedRaw).toBeTruthy();
    expect(JSON.parse(savedRaw)).toEqual({
      fontFamily: 'opendyslexic',
      pageSize: 'a4',
      form: 'B',
      bilingualLang: 'ar',
    });

    // Reload a fresh JSDOM seeded with the persisted localStorage value
    const second = mountPacks({ seedStorage: { [storedKey]: savedRaw } });
    expect(second.$('f-packs-font').value).toBe('opendyslexic');
    expect(second.$('f-packs-page-size').value).toBe('a4');
    expect(second.$('f-packs-form').value).toBe('B');
    expect(second.$('f-packs-lang').value).toBe('ar');
    expect(second.w.AlloPacketPacks.getUdlDefaults()).toEqual({
      fontFamily: 'opendyslexic',
      pageSize: 'a4',
      form: 'B',
      bilingualLang: 'ar',
      homeLanguages: ['ar'],
    });

    // Reset button restores defaults and clears storage
    second.$('btn-reset-udl-defaults').click();
    expect(second.$('f-packs-font').value).toBe('arial');
    expect(second.$('f-packs-page-size').value).toBe('letter');
    expect(second.$('f-packs-form').value).toBe('A');
    expect(second.$('f-packs-lang').value).toBe('');
    expect(second.$('btn-reset-udl-defaults').disabled).toBe(true);
    expect(second.w.localStorage.getItem(storedKey)).toBeNull();
  });

  it('threads fontFamily, pageSize, form, and bilingualLang (including Arabic RTL) into printable HTML worksheets and .docx files', async () => {
    const { w, d, setSelect, downloads } = mountPacks({ withDocx: true, withPrintCards: true });

    // 1. Default Form A + US Letter + Arial + English only on Math Fact Fluency pack
    const wsBtn = d.querySelector('[data-pack-worksheet="oer_math_facts_make10_k2"]');
    expect(wsBtn).toBeTruthy();
    wsBtn.click();
    expect(downloads).toHaveLength(1);
    const htmlA = await downloads[0].blob.text();
    assertMonochromeWorksheetHtml(htmlA, 'Math Form A');
    expect(htmlA).toContain('@page { size: letter; margin: 12mm; }');
    expect(htmlA).toContain('font-family: Arial, Helvetica, sans-serif;');
    const docA = new JSDOM(htmlA).window.document;
    expect(docA.querySelector('.ws-form-badge')).toBeNull();
    expect(docA.querySelector('.ws-bilingual-box')).toBeNull();
    const promptsA = [...docA.querySelectorAll('.ws-item .ws-prompt')].map((n) => n.textContent.trim());
    expect(promptsA.length).toBeGreaterThanOrEqual(4);

    // 2. Switch defaults to OpenDyslexic + A4 + Form B + Arabic (RTL)
    setSelect('f-packs-font', 'opendyslexic');
    setSelect('f-packs-page-size', 'a4');
    setSelect('f-packs-form', 'B');
    setSelect('f-packs-lang', 'ar');

    wsBtn.click();
    expect(downloads).toHaveLength(2);
    expect(downloads[1].name).toContain('-form-b-worksheet.html');
    const htmlB1 = await downloads[1].blob.text();
    const htmlB2 = w.AlloPacketPacks.buildPackWorksheetHtml('oer_math_facts_make10_k2');
    assertMonochromeWorksheetHtml(htmlB1, 'Math Form B Arabic A4');
    expect(htmlB1).toBe(htmlB2); // Deterministic Form B

    expect(htmlB1).toContain('@page { size: A4; margin: 12mm; }');
    expect(htmlB1).toContain('font-family: OpenDyslexic, "Comic Sans MS", Arial, sans-serif;');
    const docB = new JSDOM(htmlB1).window.document;
    expect(docB.querySelector('.ws-form-badge').textContent.trim()).toBe('Form B');
    const biBox = docB.querySelector('.ws-bilingual-box[data-bilingual-lang="ar"]');
    expect(biBox).toBeTruthy();
    expect(biBox.getAttribute('dir')).toBe('rtl');
    expect(biBox.getAttribute('lang')).toBe('ar');
    const biFam = docB.querySelector('.ws-family-note[data-bilingual-family="ar"]');
    expect(biFam).toBeTruthy();
    expect(biFam.getAttribute('dir')).toBe('rtl');

    // Form B shuffles item order deterministically and keeps Teacher Answer Key aligned
    const promptsB = [...docB.querySelectorAll('.ws-item .ws-prompt')].map((n) => n.textContent.trim());
    expect(promptsB).not.toEqual(promptsA);
    expect(promptsB.slice().sort()).toEqual(promptsA.slice().sort());
    const keyLinesB = [...docB.querySelectorAll('.ws-key li')].map((n) => n.textContent.split(' — ')[0].trim());
    expect(keyLinesB).toEqual(promptsB);
    expect(docB.querySelector('.ws-key h2').textContent).toContain('Form B');

    // 3. Verify AlloPacketPrintCards delegation for Vocabulary draft pack (Lexend + A4 + Form C + Spanish LTR)
    setSelect('f-packs-font', 'lexend');
    setSelect('f-packs-form', 'C');
    setSelect('f-packs-lang', 'es');
    const vocabHtml = w.AlloPacketPacks.buildPackWorksheetHtml('oer_vocab_tier2_g35');
    expect(vocabHtml).toContain('@page{size:A4;margin:12mm}');
    expect(vocabHtml).toContain('Lexend');
    const vocabDoc = new JSDOM(vocabHtml).window.document;
    expect(vocabDoc.querySelector('.ws-form-badge').textContent.trim()).toBe('Form C');
    const esBox = vocabDoc.querySelector('[data-bilingual-lang="es"]');
    expect(esBox).toBeTruthy();
    expect(esBox.getAttribute('dir')).toBe('ltr');

    // 4. Verify editable Word (.docx) threads OpenDyslexic + A4 + Form B + Arabic
    setSelect('f-packs-font', 'opendyslexic');
    setSelect('f-packs-page-size', 'a4');
    setSelect('f-packs-form', 'B');
    setSelect('f-packs-lang', 'ar');

    const docxOut = await w.AlloPacketPacks.buildPackDocx('oer_math_facts_make10_k2');
    expect(docxOut.name).toContain('-form-b-worksheet.docx');
    const zipMap = parseZipToMap(docxOut.bytes);
    const dec = new TextDecoder('utf-8');
    const docXml = dec.decode(zipMap['word/document.xml']);
    const stylesXml = dec.decode(zipMap['word/styles.xml']);
    expect(stylesXml).toContain('OpenDyslexic');
    expect(docXml).toContain('w:w="11906"');
    expect(docXml).toContain('w:h="16838"');
    expect(docXml).toContain('Form B');
    expect(docXml).toContain(SB.LANGUAGES.ar.strings.directions_heading);
  });

  it('threads selected Home language into interactive student packets (.html) and filtered .zip bundles while keeping verifyPacket closed', async () => {
    const { d, setSelect, downloads } = mountPacks();

    // Choose Arabic + Form B + Atkinson + A4
    setSelect('f-packs-font', 'atkinson');
    setSelect('f-packs-page-size', 'a4');
    setSelect('f-packs-form', 'B');
    setSelect('f-packs-lang', 'ar');

    // Download interactive student packet for a pack that has no default homeLanguages (oer_stem_circuits_g46)
    const dlBtn = d.querySelector('[data-pack-download="oer_stem_circuits_g46"]');
    expect(dlBtn).toBeTruthy();
    dlBtn.click();
    expect(downloads).toHaveLength(1);
    const studentHtml = await downloads[0].blob.text();

    // Must remain strictly verified closed with zero network/external issues
    const report = await VERIFY.verifyPacket(studentHtml);
    expect(report.ok).toBe(true);
    expect(report.result).toBe('closed');
    expect(report.counts.look).toBe(0);
    expect(report.counts.notExpected).toBe(0);
    expect(studentHtml).toContain("connect-src 'none'");
    // Arabic home-language pack was threaded into the interactive packet
    expect(studentHtml).toContain(SB.LANGUAGES.ar.nativeName);

    // Filtered ZIP bundle README reflects active Classroom UDL defaults
    setSelect('f-subject', 'STEM');
    setSelect('f-grade', '6-8');
    d.getElementById('btn-download-zip').click();
    expect(downloads).toHaveLength(2);
    const zipBytes = new Uint8Array(await downloads[1].blob.arrayBuffer());
    const zipMap = parseZipToMap(zipBytes);
    const readme = new TextDecoder('utf-8').decode(zipMap['README-starter-packs.txt']);
    expect(readme).toContain('Classroom UDL defaults: Atkinson Hyperlegible, A4, Form B, Arabic');
    expect(readme).not.toContain('!');
  });
});
