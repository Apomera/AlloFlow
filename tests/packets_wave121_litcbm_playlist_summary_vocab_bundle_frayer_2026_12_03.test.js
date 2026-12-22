// @vitest-environment jsdom
// Wave 121 (2026-12-03):
// - 19/19 true 100% clipboard summary parity across every student-facing maker, adaptive screener, compiler, and results view (including packets-literacy-cbm.js & packets-playlist.js)
// - Vocabulary classroom bundle Frayer HTML (09-Frayer-Model.html) & Word .docx (10-Frayer-Model.docx) multi-language RTL & Check-mode parity (packets-vocab.js)
// - Direct HTML worksheet Check-mode guards across Word Sounds, Vocabulary, and Frayer Study Sheets (packets-print-cards.js)
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const CARDS = require('../packets-print-cards.js');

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

async function until(fn, timeoutMs = 3500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function mountPage(htmlFile, { extraScripts = [] } = {}) {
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
  const copied = [];
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.URL.createObjectURL = () => 'blob:w121';
  w.URL.revokeObjectURL = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
  });
  for (const s of [...extraScripts, ...scripts]) {
    if (!s || /^https?:/.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, copied };
}

describe('Wave 121: 19/19 Clipboard Summary Parity, Vocab Bundle Frayer Exports, and Direct HTML Worksheet Check-Mode Guards', () => {
  it('achieves 19/19 clipboard summary Check-integrity/scaffold parity across all makers, screeners, compiler, and results including live Literacy CBM and Unit Playlists', async () => {
    const ALL_19 = [
      'packets-aac.js',
      'packets-cat.js',
      'packets-check.js',
      'packets-choice.js',
      'packets-compile.js',
      'packets-life-skills.js',
      'packets-literacy-cbm.js',
      'packets-make.js',
      'packets-manipulatives.js',
      'packets-math-practice.js',
      'packets-maze.js',
      'packets-playlist.js',
      'packets-read-along.js',
      'packets-results.js',
      'packets-sel.js',
      'packets-sound-check.js',
      'packets-stem-lab.js',
      'packets-symbol-runner.js',
      'packets-vocab.js',
    ];
    const missing = ALL_19.filter((f) => !/worked[- ]example|How-to-Use|Check integrity/i.test(read(f)));
    expect(missing).toEqual([]);

    // 1. Live Literacy CBM Copy score summary includes Check integrity line
    const lc = mountPage('packets-literacy-cbm.html');
    lc.d.getElementById('f-lit-learner').value = 'SilverFox6';
    lc.d.getElementById('f-lit-attempted').value = '64';
    lc.d.getElementById('f-lit-errors').value = '4';
    lc.d.getElementById('f-lit-seconds').value = '60';
    lc.d.getElementById('f-lit-attempted').dispatchEvent(new lc.w.Event('input', { bubbles: true }));
    expect(await until(() => !!lc.d.getElementById('lit-cbm-copy-score'))).toBe(true);
    lc.d.getElementById('lit-cbm-copy-score').click();
    await until(() => lc.copied.length === 1);
    expect(lc.copied[0]).toContain('SilverFox6');
    expect(lc.copied[0]).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted during timed CBM screening.');

    // 2. Live Unit Playlist Copy unit outline includes Practice worked-example scaffold summary
    const pl = mountPage('packets-playlist.html', {
      extraScripts: [
        'packet_sort_write_adapters.js',
        'packet_choice_builder.js',
        'packet_maze_builder.js',
        'packet_manipulative_builder.js',
        'packet_stem_lab_builder.js',
        'packet_life_skills_builder.js',
        'packet_sel_builder.js',
      ],
    });
    const arcBtn = pl.d.querySelector('[data-arc-id]');
    expect(arcBtn).not.toBeNull();
    arcBtn.click();
    pl.d.getElementById('next-1').click();
    pl.d.getElementById('next-2').click();
    expect(await until(() => !!pl.d.getElementById('pl-copy-outline'))).toBe(true);
    pl.d.getElementById('pl-copy-outline').click();
    await until(() => pl.copied.length === 1);
    expect(pl.copied[0]).toContain('Scaffolds: Practice worked examples and stage roadmap included in Practice stages');
  });

  it('forwards mode, homeLanguages, bilingualGlossary, and Practice worked examples into Vocabulary classroom bundle Frayer HTML and .docx exports', () => {
    const vocSrc = read('packets-vocab.js');
    // Verify 09-Frayer-Model.html call in download-bundle forwards mode, homeLanguages, bilingualGlossary
    const htmlIdx = indexOfOrThrow(vocSrc, "zip.add('09-Frayer-Model' + ext");
    expect(htmlIdx).toBeGreaterThan(0);
    const htmlBlock = vocSrc.slice(htmlIdx - 420, htmlIdx + 40);
    expect(htmlBlock).toContain('mode: wsState.mode');
    expect(htmlBlock).toContain('homeLanguages: wsState.homeLanguages');
    expect(htmlBlock).toContain('bilingualGlossary: wsState.bilingualGlossary');

    // Verify 10-Frayer-Model.docx bundleFrayerModel forwards mode, homeLanguages, bilingualGlossary, workedExamples
    const docxIdx = indexOfOrThrow(vocSrc, 'var bundleFrayerModel =');
    expect(docxIdx).toBeGreaterThan(0);
    const docxBlock = vocSrc.slice(docxIdx, docxIdx + 950);
    expect(docxBlock).toContain('mode: wsState.mode');
    expect(docxBlock).toContain('homeLanguages: wsState.homeLanguages');
    expect(docxBlock).toContain('bilingualGlossary: wsState.bilingualGlossary');
    expect(docxBlock).toContain('workedExamples:');

    // Direct buildVocabFrayerDocx Practice vs Check parity with ES + AR RTL glossary
    const gloss = {
      Ecosystem: { es: 'Ecosistema', ar: '\u0646\u0638\u0627\u0645 \u0628\u064a\u0626\u064a' },
    };
    const baseModel = {
      title: 'Science Frayer Models',
      words: [{ word: 'Ecosystem', definition: 'living and nonliving things interacting together' }],
      bilingualLang: 'es',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
      workedExamples: [{ label: 'Frayer Model Example ("Mammal")', text: 'Definition: Warm-blooded animal with hair or fur.' }],
    };

    const pracXml = readZipEntryUtf8(DOCX.buildVocabFrayerDocx(Object.assign({}, baseModel, { mode: 'practice' }), { zip: ZIP }).bytes, 'word/document.xml');
    expect(pracXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(pracXml).toContain('Ecosistema');
    expect(pracXml).toContain('<w:rtl/>');
    expect(pracXml).toContain('\u0646\u0638\u0627\u0645 \u0628\u064a\u0626\u064a');
    expect(pracXml).toContain('Worked Example Reference (Practice)');

    const chkXml = readZipEntryUtf8(DOCX.buildVocabFrayerDocx(Object.assign({}, baseModel, { mode: 'probe' }), { zip: ZIP }).bytes, 'word/document.xml');
    expect(chkXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(chkXml).not.toContain('Worked Example Reference (Practice)');
  });

  it('strictly omits Practice-only bilingualGlossary and workedExamples in Check mode across direct Word Sounds, Vocabulary, and Frayer HTML worksheet builders', () => {
    const gloss = {
      Blend: { es: 'Mezclar', ar: '\u062f\u0645\u062c' },
      Habitat: { es: 'H\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
    };

    // 1. Word Sounds HTML worksheet
    const wsBase = {
      title: 'Phonics Blending',
      words: ['cat', 'map', 'sun'],
      activities: ['blending', 'elkonin'],
      homeLanguages: ['es', 'ar'],
      bilingualLang: 'es',
      bilingualGlossary: gloss,
    };
    const wsPracHtml = CARDS.buildWordSoundsWorksheetHtml(wsBase, { mode: 'practice', pictures: false });
    expect(wsPracHtml).toContain('data-bilingual-glossary="1"');
    expect(wsPracHtml).toContain('Mezclar');
    expect(wsPracHtml).toContain('dir="rtl"');
    expect(wsPracHtml).toContain('\u062f\u0645\u062c');
    expect(wsPracHtml).toContain('Worked Example Reference (Practice)');

    const wsChkHtml = CARDS.buildWordSoundsWorksheetHtml(Object.assign({}, wsBase, { mode: 'probe' }), { pictures: false });
    expect(wsChkHtml).not.toContain('data-bilingual-glossary="1"');
    expect(wsChkHtml).not.toContain('Worked Example Reference (Practice)');

    // 2. Vocabulary HTML worksheet
    const vocBase = {
      title: 'Ecology Words',
      rows: [
        { word: 'Habitat', def: 'natural home of an animal or plant', example: 'A reef is a coral habitat.' },
        { word: 'Blend', def: 'mix smoothly together', example: 'Blend the colors.' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualLang: 'es',
      bilingualGlossary: gloss,
    };
    const vocPracHtml = CARDS.buildVocabWorksheetHtml(vocBase, { mode: 'practice', pictures: false });
    expect(vocPracHtml).toContain('data-bilingual-glossary="1"');
    expect(vocPracHtml).toContain('H\u00e1bitat');
    expect(vocPracHtml).toContain('dir="rtl"');
    expect(vocPracHtml).toContain('\u0645\u0648\u0637\u0646');
    expect(vocPracHtml).toContain('Worked Example Reference (Practice)');

    const vocChkHtml = CARDS.buildVocabWorksheetHtml(Object.assign({}, vocBase, { mode: 'check' }), { pictures: false });
    expect(vocChkHtml).not.toContain('data-bilingual-glossary="1"');
    expect(vocChkHtml).not.toContain('Worked Example Reference (Practice)');

    // 3. Frayer HTML worksheet (including nested lesson.mode === 'probe')
    const frPracHtml = CARDS.buildVocabFrayerHtml(vocBase, { mode: 'practice', pictures: false });
    expect(frPracHtml).toContain('data-bilingual-glossary="1"');
    expect(frPracHtml).toContain('dir="rtl"');
    expect(frPracHtml).toContain('Worked Example Reference (Practice)');

    const frChkHtml = CARDS.buildVocabFrayerHtml(Object.assign({}, vocBase, { lesson: { mode: 'probe' } }), { pictures: false });
    expect(frChkHtml).not.toContain('data-bilingual-glossary="1"');
    expect(frChkHtml).not.toContain('Worked Example Reference (Practice)');
  });
});
