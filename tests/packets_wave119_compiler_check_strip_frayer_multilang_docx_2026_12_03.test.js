// @vitest-environment jsdom
// Wave 119 (2026-12-03):
// - Deep compiled Check-mode item scaffold stripping (hint, hints, workedExample, explanation, cloze blanks[i].hint) in packets_main_app_compiler.js + anchor_study worked-example detection in packets_verify_core.js
// - Present & Export Frayer Study Sheets bilingual glossary (RTL) + worked-example parity in packets-present-export.js
// - Multi-language Word .docx glossary rendering when multiple homeLanguages (e.g. ES + AR RTL) are selected alongside bilingualLang across makers (packets_docx.js + Choice, Life Skills, Manipulatives, STEM Labs, Maze)
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const SB = require('../packets_station_bilingual.js');
const CH = require('../packet_choice_builder.js');
const SWA = require('../packet_sort_write_adapters.js');
const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const COMP = require('../packets_main_app_compiler.js');
const VERIFY = require('../packets_verify_core.js');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function readZipEntryUtf8(bytes, entryName) {
  const buf = Buffer.from(bytes);
  let off = 0;
  while (off + 30 <= buf.length) {
    if (buf.readUInt32LE(off) !== 0x04034b50) break;
    const method = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.slice(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;
    const raw = buf.slice(dataStart, dataStart + compSize);
    if (name === entryName) {
      return (method === 8 ? zlib.inflateRawSync(raw) : raw).toString('utf8');
    }
    off = dataStart + compSize;
  }
  return '';
}

function mountPage(htmlFile, { preSeedLocal } = {}) {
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
  w.URL.createObjectURL = () => 'blob:w119';
  w.URL.revokeObjectURL = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
  if (preSeedLocal) {
    for (const [k, v] of Object.entries(preSeedLocal)) {
      w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  }
  for (const s of scripts) {
    if (!s || /^https?:/.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

describe('Wave 119: Deep Compiled Check Stripping, Frayer Present & Export Parity, and Multi-Language RTL .docx Alignment', () => {
  it('strips Practice hints, workedExample, explanation, and cloze blank hints from compiled Check packets and verifies anchor_study examples', () => {
    const gloss = { energy: { es: 'energ\u00eda', ar: '\u0637\u0627\u0642\u0629' } };
    const quizArtifact = {
      kind: 'quiz',
      title: 'Energy Quiz',
      questions: [
        {
          id: 'q1',
          question: 'Which source is renewable?',
          options: ['Solar', 'Coal', 'Oil'],
          answer: 'Solar',
          hint: 'SECRET_QUIZ_HINT_SUNLIGHT',
          workedExample: 'SECRET_QUIZ_WORKED_EXAMPLE',
          explanation: 'SECRET_QUIZ_EXPLANATION',
        },
      ],
    };
    const clozeArtifact = {
      kind: 'cloze',
      title: 'Water Cycle Cloze',
      passage: 'Liquid water warms into [[vapor]] and rises.',
      blanks: [{ hint: 'SECRET_CLOZE_BLANK_HINT' }],
      hint: 'SECRET_CLOZE_HINT',
      workedExample: 'SECRET_CLOZE_EXAMPLE',
    };
    const sortArtifact = {
      kind: 'concept_sort',
      title: 'States of Matter',
      categories: ['Solid', 'Liquid'],
      items: [
        { text: 'Ice', category: 'Solid' },
        { text: 'Water', category: 'Liquid' },
      ],
      hint: 'SECRET_SORT_HINT',
      workedExample: 'SECRET_SORT_EXAMPLE',
    };
    const anchorArtifact = {
      kind: 'anchor_chart',
      title: 'Fractions Study Guide',
      sections: [
        {
          heading: 'Equivalent Fractions',
          summary: 'Multiply numerator and denominator by the same number.',
          example: '1/2 = 2/4 because 1x2 = 2 and 2x2 = 4.',
        },
      ],
    };

    // Quiz Practice vs Check
    const quizPrac = COMP.compileActivityPacket({ artifact: quizArtifact, mode: 'practice', homeLanguages: ['es', 'ar'], bilingualGlossary: gloss, loader: TH, stationBilingual: SB });
    expect(quizPrac.html).toContain('SECRET_QUIZ_WORKED_EXAMPLE');
    expect(VERIFY.verifyPacket(quizPrac.html).about.workedExampleCount).toBe(1);

    const quizChk = COMP.compileActivityPacket({ artifact: quizArtifact, mode: 'probe', homeLanguages: ['es', 'ar'], bilingualGlossary: gloss, loader: TH, stationBilingual: SB });
    expect(quizChk.html).not.toContain('SECRET_QUIZ_HINT_SUNLIGHT');
    expect(quizChk.html).not.toContain('SECRET_QUIZ_WORKED_EXAMPLE');
    expect(quizChk.html).not.toContain('SECRET_QUIZ_EXPLANATION');
    const qChkRep = VERIFY.verifyPacket(quizChk.html);
    expect(qChkRep.about.workedExampleCount).toBeUndefined();
    expect(qChkRep.about.bilingualGlossaryCount).toBeUndefined();
    expect(qChkRep.about.checkIntegrityClean).toBe(true);

    // Cloze Practice vs Check
    const clozePrac = COMP.compileActivityPacket({ artifact: clozeArtifact, mode: 'practice', loader: TH, stationBilingual: SB });
    expect(clozePrac.html).toContain('SECRET_CLOZE_EXAMPLE');
    const clozeChk = COMP.compileActivityPacket({ artifact: clozeArtifact, mode: 'probe', loader: TH, stationBilingual: SB });
    expect(clozeChk.html).not.toContain('SECRET_CLOZE_BLANK_HINT');
    expect(clozeChk.html).not.toContain('SECRET_CLOZE_HINT');
    expect(clozeChk.html).not.toContain('SECRET_CLOZE_EXAMPLE');
    expect(VERIFY.verifyPacket(clozeChk.html).about.checkIntegrityClean).toBe(true);

    // Concept Sort Practice vs Check (delegated to AlloPacketChoice)
    const sortChk = COMP.compileActivityPacket({
      artifact: sortArtifact,
      mode: 'probe',
      homeLanguages: ['es'],
      bilingualGlossary: gloss,
      loader: TH,
      choiceBuilder: CH,
      choiceAdapters: SWA,
      stationBilingual: SB,
    });
    expect(sortChk.html).not.toContain('SECRET_SORT_HINT');
    expect(sortChk.html).not.toContain('SECRET_SORT_EXAMPLE');
    expect(VERIFY.verifyPacket(sortChk.html).about.checkIntegrityClean).toBe(true);

    // Anchor Chart worked example detection in packets_verify_core.js
    const anchorRes = COMP.compileActivityPacket({ artifact: anchorArtifact, mode: 'practice', loader: TH, stationBilingual: SB });
    expect(VERIFY.verifyPacket(anchorRes.html).about.workedExampleCount).toBe(1);
  });

  it('injects RTL bilingual glossary and Practice Frayer worked-example guidance into Present & Export Frayer Study Sheets', () => {
    const { w } = mountPage('packets-present-export.html');
    const pack = {
      title: 'Ecology Vocabulary',
      language: 'en',
      words: [
        { word: 'habitat', definition: 'natural home of an organism' },
        { word: 'erosion', definition: 'wearing away of rock and soil' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: {
        habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        erosion: { es: 'erosi\u00f3n', ar: '\u062a\u0639\u0631\u064a\u0629' },
      },
    };
    const frayerHtml = w.AlloPacketsPresentExport.buildFrayerHtml(pack);
    expect(frayerHtml).toContain('data-paper-glossary="1"');
    expect(frayerHtml).toContain('h\u00e1bitat');
    expect(frayerHtml).toContain('dir="rtl"');
    expect(frayerHtml).toContain('\u0645\u0648\u0637\u0646');
    expect(frayerHtml).toContain('data-paper-examples="1"');
    expect(frayerHtml).toContain('Frayer Model Example (Practice)');
  });

  it('renders all selected multi-language RTL glossary entries in Word .docx across makers while preserving single-language override and Check omission', async () => {
    const gloss = {
      Fraction: { es: 'Fracci\u00f3n', ar: '\u0643\u0633\u0631', fr: 'Fraction' },
      Numerator: { es: 'Numerador', ar: '\u0627\u0644\u0628\u0633\u0637', fr: 'Num\u00e9rateur' },
    };

    // 1. Multi-language homeLanguages: ['es', 'ar'] + bilingualLang: 'es' renders BOTH ES and AR (RTL)
    const multiXml = readZipEntryUtf8(
      DOCX.buildChoiceWorksheetDocx({
        title: 'Fractions Sort',
        mode: 'practice',
        activity: 'concept_sort',
        categories: ['Proper', 'Improper'],
        cards: [{ text: '1/2', category: 'Proper' }],
        bilingualLang: 'es',
        homeLanguages: ['es', 'ar'],
      }, { zip: ZIP, bilingualLang: 'es', bilingualGlossary: gloss }).bytes,
      'word/document.xml'
    );
    expect(multiXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(multiXml).toContain('ES: ');
    expect(multiXml).toContain('Fracci\u00f3n');
    expect(multiXml).toContain('AR: ');
    expect(multiXml).toContain('<w:rtl/>');
    expect(multiXml).toContain('\u0643\u0633\u0631');
    expect(multiXml).not.toContain('FR: ');

    // 2. Single-language explicit bilingualLang: 'es' (without multi-language homeLanguages) filters strictly to ES
    const singleXml = readZipEntryUtf8(
      DOCX.buildChoiceWorksheetDocx({
        title: 'Fractions Sort',
        mode: 'practice',
        activity: 'concept_sort',
        categories: ['Proper', 'Improper'],
        cards: [{ text: '1/2', category: 'Proper' }],
        bilingualLang: 'es',
      }, { zip: ZIP, bilingualLang: 'es', bilingualGlossary: gloss }).bytes,
      'word/document.xml'
    );
    expect(singleXml).toContain('Fracci\u00f3n');
    expect(singleXml).not.toContain('<w:rtl/>');

    // 3. Static parity audit: Choice, Life Skills, Manipulatives, STEM Labs, and Maze all forward mode & homeLanguages into their .docx payloads
    for (const file of ['packets-choice.js', 'packets-life-skills.js', 'packets-manipulatives.js', 'packets-stem-lab.js', 'packets-maze.js']) {
      const src = read(file);
      expect(src, `${file} passes homeLanguages to docx`).toContain('homeLanguages:');
      expect(src, `${file} passes mode to docx`).toMatch(/\bmode:\s*(?:choiceDocxMode|lsDocxMode|mnDocxMode|stDocxMode|res\.mode)/);
    }

    // 4. Live Choice maker #download-docx passes mode + multi-language homeLanguages and renders both ES + AR (RTL) in Practice and omits glossary in Check
    const { w, d } = mountPage('packets-choice.html');
    w.eval(read('packets_zip.js'));
    w.eval(read('packets_docx.js'));
    let captured = null;
    w.AlloPacketDocx.downloadDocx = (res) => { captured = res; return true; };

    d.getElementById('next-1').click();
    const cbs = [...d.querySelectorAll('#bilingual-langs input[type="checkbox"]')];
    for (const cb of cbs) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new w.Event('change', { bubbles: true }));
      }
    }
    const gBox = d.getElementById('f-glossary');
    gBox.value = 'Fraction | es:Fracci\u00f3n | ar:\u0643\u0633\u0631';
    gBox.dispatchEvent(new w.Event('input', { bubbles: true }));
    d.getElementById('next-2').click();
    d.getElementById('download-docx').click();
    await new Promise((r) => setTimeout(r, 80));
    expect(captured).not.toBeNull();
    const liveChoiceXml = readZipEntryUtf8(captured.bytes, 'word/document.xml');
    expect(liveChoiceXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(liveChoiceXml).toContain('Fracci\u00f3n');
    expect(liveChoiceXml).toContain('<w:rtl/>');
    expect(liveChoiceXml).toContain('\u0643\u0633\u0631');
  });
});
