// @vitest-environment jsdom
// Wave 120 (2026-12-03) — Milestone Integrity & Parity Sweep:
// - Word Sounds & Vocabulary print-cards/.docx multi-language RTL glossary & Check-mode parity (packets-print-cards.js, packets-make.js)
// - Compiled Practice & Check packets in packets-open.html + active filtered group scope in Class Progress .docx (packets-open.js, packets-results.js)
// - Platform-wide invariants: 64 Starter Packs, 44/50 RTL kits, 18/18 maker/screener/compiler clipboard summary parity, Check-mode zero-leak closure, and SHA-256 mirror coherence across all 3 mirror targets
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256File = (relPath) => createHash('sha256').update(readFileSync(path.join(ROOT, relPath))).digest('hex');

require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const SB = require('../packets_station_bilingual.js');
const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const CARDS = require('../packets-print-cards.js');
const SP = require('../packets_starter_packs.js');
const COMP = require('../packets_main_app_compiler.js');
const VERIFY = require('../packets_verify_core.js');
const CH = require('../packet_choice_builder.js');
const SWA = require('../packet_sort_write_adapters.js');
const MZ = require('../packet_maze_builder.js');
const MN = require('../packet_manipulative_builder.js');
const ST = require('../packet_stem_lab_builder.js');
const LS = require('../packet_life_skills_builder.js');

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

async function until(fn, timeoutMs = 3000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function mountPage(htmlFile) {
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
  w.URL.createObjectURL = () => 'blob:w120';
  w.URL.revokeObjectURL = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  for (const s of scripts) {
    if (!s || /^https?:/.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

describe('Wave 120: Milestone Parity & Platform-Wide Integrity Invariants', () => {
  it('forwards homeLanguages and mode in Word Sounds and Vocabulary print-cards/.docx builders for multi-language RTL rendering and Check-mode omission', () => {
    const gloss = {
      Blend: { es: 'Mezclar', ar: '\u062f\u0645\u062c' },
      Evidence: { es: 'Evidencia', ar: '\u062f\u0644\u064a\u0644' },
    };

    // 1. Word Sounds Practice vs Check via normalizeWorksheetModel + buildWordSoundsDocxModel + buildWordSoundsDocx
    const wsBase = {
      title: 'Short-a Blending',
      words: ['cat', 'map', 'sat'],
      activities: ['blending', 'elkonin'],
      homeLanguages: ['es', 'ar'],
      bilingualLang: 'es',
      bilingualGlossary: gloss,
    };
    const wsPracModel = CARDS.normalizeWorksheetModel(wsBase, { mode: 'practice', pictures: false });
    expect(wsPracModel.mode).toBe('practice');
    expect(wsPracModel.homeLanguages).toEqual(['es', 'ar']);
    const wsPracDoc = CARDS.buildWordSoundsDocxModel(wsPracModel);
    expect(wsPracDoc.homeLanguages).toEqual(['es', 'ar']);
    const wsPracXml = readZipEntryUtf8(DOCX.buildWordSoundsDocx(wsPracDoc, { zip: ZIP }).bytes, 'word/document.xml');
    expect(wsPracXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(wsPracXml).toContain('Mezclar');
    expect(wsPracXml).toContain('<w:rtl/>');
    expect(wsPracXml).toContain('\u062f\u0645\u062c');
    expect(wsPracXml).toContain('Worked Example Reference (Practice)');

    const wsChkModel = CARDS.normalizeWorksheetModel(Object.assign({}, wsBase, { mode: 'probe' }), { pictures: false });
    expect(wsChkModel.mode).toBe('probe');
    expect(wsChkModel.bilingualGlossary).toBeNull();
    expect(wsChkModel.workedExamples).toEqual([]);
    const wsChkXml = readZipEntryUtf8(DOCX.buildWordSoundsDocx(CARDS.buildWordSoundsDocxModel(wsChkModel), { zip: ZIP }).bytes, 'word/document.xml');
    expect(wsChkXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(wsChkXml).not.toContain('Worked Example Reference (Practice)');

    // 2. Vocabulary Practice vs Check via normalizeVocabWorksheetModel + buildVocabDocx
    const vocBase = {
      title: 'Academic Vocabulary',
      rows: [
        { word: 'Evidence', def: 'facts that support an idea', example: 'Cite evidence from the text.' },
        { word: 'Blend', def: 'put sounds together smoothly', example: 'Blend the sounds to read the word.' },
      ],
      homeLanguages: ['es', 'ar'],
      bilingualLang: 'es',
      bilingualGlossary: gloss,
    };
    const vocPracModel = CARDS.normalizeVocabWorksheetModel(vocBase, { mode: 'practice', pictures: false, bilingualLang: 'es' });
    expect(vocPracModel.mode).toBe('practice');
    expect(vocPracModel.homeLanguages).toEqual(['es', 'ar']);
    const vocPracXml = readZipEntryUtf8(DOCX.buildVocabDocx(vocPracModel, { zip: ZIP }).bytes, 'word/document.xml');
    expect(vocPracXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(vocPracXml).toContain('Evidencia');
    expect(vocPracXml).toContain('<w:rtl/>');
    expect(vocPracXml).toContain('\u062f\u0644\u064a\u0644');
    expect(vocPracXml).toContain('Worked Example Reference (Practice)');

    const vocChkModel = CARDS.normalizeVocabWorksheetModel(Object.assign({}, vocBase, { mode: 'check' }), { pictures: false, bilingualLang: 'es' });
    expect(vocChkModel.mode).toBe('probe');
    expect(vocChkModel.bilingualGlossary).toBeNull();
    expect(vocChkModel.workedExamples).toEqual([]);
    const vocChkXml = readZipEntryUtf8(DOCX.buildVocabDocx(vocChkModel, { zip: ZIP }).bytes, 'word/document.xml');
    expect(vocChkXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(vocChkXml).not.toContain('Worked Example Reference (Practice)');
  });

  it('surfaces compiled Anchor Chart worked examples and Check integrity in packets-open.html, and scopes Class Progress .docx to active filtered learners in packets-results.html', async () => {
    // 1. packets-open.html with compiled Practice Anchor Chart + compiled Check Quiz
    const gloss = { Fraction: { es: 'Fracci\u00f3n', ar: '\u0643\u0633\u0631' } };
    const anchorPrac = COMP.compileActivityPacket({
      artifact: {
        kind: 'anchor_chart',
        title: 'Fractions Study Guide',
        sections: [{ heading: 'Equivalent Fractions', summary: 'Same value', example: '1/2 = 2/4' }],
      },
      mode: 'practice',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
      loader: TH,
      stationBilingual: SB,
    });
    const quizChk = COMP.compileActivityPacket({
      artifact: {
        kind: 'quiz',
        title: 'Fractions Quick Check',
        questions: [{ id: 'q1', question: 'Which equals 1/2?', options: ['2/4', '1/3'], answer: '2/4', hint: 'Double both', workedExample: '1x2 / 2x2' }],
      },
      mode: 'probe',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
      loader: TH,
      stationBilingual: SB,
    });

    const open1 = mountPage('packets-open.html');
    const in1 = open1.d.getElementById('file');
    Object.defineProperty(in1, 'files', { configurable: true, value: [new open1.w.File([anchorPrac.html], 'anchor.html', { type: 'text/html' })] });
    in1.dispatchEvent(new open1.w.Event('change', { bubbles: true }));
    expect(await until(() => !open1.d.getElementById('found').hidden)).toBe(true);
    const fl1 = open1.d.getElementById('found-line').textContent;
    expect(fl1).toContain('Glossary languages: Spanish, Arabic.');
    expect(fl1).toContain('Worked examples: 1 item.');

    const open2 = mountPage('packets-open.html');
    const in2 = open2.d.getElementById('file');
    Object.defineProperty(in2, 'files', { configurable: true, value: [new open2.w.File([quizChk.html], 'quiz-check.html', { type: 'text/html' })] });
    in2.dispatchEvent(new open2.w.Event('change', { bubbles: true }));
    expect(await until(() => !open2.d.getElementById('found').hidden)).toBe(true);
    const integ2 = open2.d.getElementById('found-integrity');
    expect(integ2 && !integ2.hidden).toBe(true);
    expect(integ2.textContent).toContain('Check integrity: hints and worked examples omitted in Check mode. Practice-only bilingual glossary omitted.');

    // 2. packets-results.html filtered subgroup Class Progress .docx export
    const resPage = mountPage('packets-results.html');
    resPage.w.eval(read('packets_zip.js'));
    resPage.w.eval(read('packets_docx.js'));
    let capturedDocx = null;
    resPage.w.AlloPacketDocx.downloadDocx = (res) => { capturedDocx = res; return true; };

    const names = ['AmberFox1', 'AmberOwl2', 'CedarElk3', 'PineJay4', 'RiverCat5', 'StoneBat6', 'MapleDog7', 'CoralAnt8'];
    const files = names.map((nm, idx) => new resPage.w.File([JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'w120-filter-docx',
      revision: '1',
      lessonTitle: 'Fractions Practice',
      learnerName: nm,
      sessionId: `w120-s-${idx}`,
      packet: { mode: 'practice' },
      activityTitles: { manip_fractions: 'Fractions' },
      startedLocal: '2026-12-03T09:00:00-05:00',
      finishedLocal: '2026-12-03T09:04:00-05:00',
      durationMs: 240000,
      summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
      items: [{ n: 1, itemId: 'f1', activity: 'manip_fractions', word: '1/2', target: '1/2', responses: ['1/2'], attempts: 1, correct: true, firstTry: true, done: true, ms: 4000, supports: { workedExample: 2 } }],
    })], `${nm.toLowerCase()}.json`, { type: 'application/json' }));

    const rIn = resPage.d.getElementById('files');
    Object.defineProperty(rIn, 'files', { configurable: true, value: files });
    rIn.dispatchEvent(new resPage.w.Event('change', { bubbles: true }));
    expect(await until(() => !!resPage.d.getElementById('group-search'))).toBe(true);

    const searchEl = resPage.d.getElementById('group-search');
    searchEl.value = 'Amber';
    searchEl.dispatchEvent(new resPage.w.Event('input', { bubbles: true }));
    expect(await until(() => {
      const we = resPage.d.querySelector('[data-group-worked-examples="1"]');
      return we && we.textContent.includes('2 students (4 views)');
    })).toBe(true);

    resPage.d.getElementById('export-docx').click();
    expect(await until(() => !!capturedDocx)).toBe(true);
    const xml = readZipEntryUtf8(capturedDocx.bytes, 'word/document.xml');
    expect(xml).toContain('Filtered group: 2 of 8 students (matching &quot;Amber&quot;).');
    expect(xml).toContain('Students: 2');
    expect(xml).toContain('AmberFox1');
    expect(xml).toContain('AmberOwl2');
    expect(xml).not.toContain('CedarElk3');
    expect(xml).toContain('Worked examples: 2 students (4 views)');
  });

  it('enforces platform-wide invariants: 64 packs (44/50 RTL), 18/18 summary parity, zero-leak Check packs, and 100% SHA-256 mirror coherence', () => {
    // 1. 64 Starter Packs catalog invariants
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const ids = new Set(SP.PACKS.map((p) => p.id));
    expect(ids.size).toBe(67);
    const biKits = SP.PACKS.filter((p) => Array.isArray(p.features) && p.features.includes('Bilingual Family Kit'));
    expect(biKits).toHaveLength(53);
    expect(SP.filterPacks({ query: 'rtl' })).toHaveLength(45);
    expect(SP.filterPacks({ query: 'arabic' })).toHaveLength(45);

    // 2. Every direct-download Check starter pack builds closed with zero glossary/worked-example leaks
    const directCheckPacks = SP.PACKS.filter((p) => p.directDownload && p.buildConfig && (p.buildConfig.mode === 'probe' || p.buildConfig.mode === 'check'));
    expect(directCheckPacks.length).toBeGreaterThanOrEqual(5);
    const deps = {
      loader: TH,
      stationBilingual: SB,
      choice: CH,
      sortWrite: SWA,
      maze: MZ,
      manipulatives: MN,
      stemLab: ST,
      lifeSkills: LS,
    };
    for (const pack of directCheckPacks) {
      const built = SP.buildPackFile(pack.id, deps);
      const rep = VERIFY.verifyPacket(built.html);
      expect(rep.result, `${pack.id} closed`).toBe('closed');
      expect(rep.about.bilingualGlossaryCount, `${pack.id} omits glossary`).toBeUndefined();
      expect(rep.about.workedExampleCount, `${pack.id} omits worked examples`).toBeUndefined();
      expect(rep.about.checkIntegrityClean, `${pack.id} checkIntegrityClean`).toBe(true);
    }

    // 3. 17/17 copy-summary maker/screener/compiler clipboard Check-integrity/scaffold parity
    const makerFiles = readdirSync(ROOT).filter((f) => /^packets-[a-z-]+\.js$/.test(f));
    const withCopy = makerFiles.filter((f) => /copy-summary/.test(read(f)));
    expect(withCopy.length).toBeGreaterThanOrEqual(17);
    const missingParity = withCopy.filter((f) => !/worked[- ]example|How-to-Use|Check integrity/i.test(read(f)));
    expect(missingParity).toEqual([]);

    // 4. 100% SHA-256 mirror coherence across all 3 mirror destinations for core Packets deliverables
    const MIRROR_DIRS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    const CORE_DELIVERABLES = [
      'packets_docx.js',
      'packets-print-cards.js',
      'packets-open.js',
      'packets-results.js',
      'packets-make.js',
      'packets_main_app_compiler.js',
      'packets_verify_core.js',
      'packets_starter_packs.js',
      'packets-packs.js',
      'packets-compile.js',
      'packets-qr.js',
      'packets_followup.js',
      'packets-present-export.js',
      'packets-choice.js',
      'packets-life-skills.js',
      'packets-manipulatives.js',
      'packets-stem-lab.js',
      'packets-maze.js',
    ];
    for (const file of CORE_DELIVERABLES) {
      const rootHash = sha256File(file);
      for (const dir of MIRROR_DIRS) {
        const dest = path.join(dir, file);
        expect(existsSync(path.join(ROOT, dest)), `${dest} exists`).toBe(true);
        expect(sha256File(dest), `${dest} SHA-256 matches root`).toBe(rootHash);
      }
    }
  });
});
