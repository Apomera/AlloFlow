// @vitest-environment jsdom
// Wave 117 (2026-12-03):
// - Universal Word .docx Check-mode integrity guard (omits Practice-only bilingualGlossary & workedExamples across all .docx worksheet builders while keeping opt-in bilingual directions)
// - Whole-class UDL pathways, scaffolds, and worked-example views summary inside Class Progress .docx reports (packets-results.js + packets_docx.js)
// - Starter Pack Library language & RTL search indexing (packets_starter_packs.js) + compact language/RTL cues in Copy filtered list (packets-packs.js)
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

const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const SP = require('../packets_starter_packs.js');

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
  const copied = [];
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.URL.createObjectURL = () => 'blob:w117';
  w.URL.revokeObjectURL = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
  });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, copied };
}

describe('Wave 117: Word .docx Check Integrity, Whole-Class UDL in Class Progress .docx, and Starter Pack Language/RTL Search', () => {
  it('omits Practice-only bilingualGlossary and workedExamples in Check/probe mode across all Word .docx worksheet builders while keeping Practice output and opt-in directions', () => {
    const gloss = {
      fraction: { es: 'fracci\u00f3n', ar: '\u0643\u0633\u0631' },
      evidence: { es: 'evidencia', ar: '\u062f\u0644\u064a\u0644' },
    };
    const examples = [
      { label: 'Model', text: 'Break 14 + 9 into 14 + 6 + 3 = 23.' },
    ];

    const cases = [
      {
        name: 'Word Sounds',
        build: (mode) => DOCX.buildWordSoundsDocx({
          title: 'Short-a Practice',
          mode,
          words: [{ word: 'cat', sounds: ['c', 'a', 't'] }, { word: 'map', sounds: ['m', 'a', 'p'] }],
          activities: ['elkonin'],
          bilingualGlossary: gloss,
          workedExamples: examples,
        }, { zip: ZIP }),
      },
      {
        name: 'Vocabulary',
        build: (mode) => DOCX.buildVocabDocx({
          title: 'Academic Words',
          mode,
          rows: [{ word: 'evidence', definition: 'facts that prove an idea', sentence: 'Show your evidence.' }],
          bilingualGlossary: gloss,
          workedExamples: examples,
        }, { zip: ZIP }),
      },
      {
        name: 'Math (mode=check)',
        build: (mode) => DOCX.buildMathWorksheetDocx({
          title: 'Addition Facts',
          mode,
          items: [{ prompt: '14 + 9 = ___', answer: '23' }],
          bilingualGlossary: gloss,
          workedExamples: examples,
        }, { zip: ZIP }),
      },
      {
        name: 'Math (timed probe)',
        build: (mode) => DOCX.buildMathWorksheetDocx({
          title: 'Timed Math Check',
          timeLimitSeconds: mode === 'practice' ? 0 : 120,
          items: [{ prompt: '8 + 7 = ___', answer: '15' }],
          bilingualGlossary: gloss,
          workedExamples: examples,
        }, { zip: ZIP }),
      },
      {
        name: 'Maze',
        build: (mode) => DOCX.buildMazeWorksheetDocx({
          title: 'Maze Passage',
          mode,
          passage: 'The dog [ran/red/rug] to the park.',
          bilingualGlossary: gloss,
          workedExamples: examples,
        }, { zip: ZIP }),
      },
      {
        name: 'Choice',
        build: (mode) => DOCX.buildChoiceWorksheetDocx({
          title: 'Matter Sort',
          mode,
          kind: 'concept_sort',
          categories: ['Solid', 'Liquid'],
          items: [{ text: 'Ice cube', category: 'Solid' }],
          bilingualGlossary: gloss,
          workedExamples: examples,
        }, { zip: ZIP }),
      },
      {
        name: 'Playlist',
        build: (mode) => DOCX.buildPlaylistPassportDocx({
          title: 'Fractions Unit',
          mode,
          stages: [{ label: 'Warm-Up', domain: 'Math' }],
          bilingualGlossary: gloss,
          workedExamples: examples,
        }, { zip: ZIP }),
      },
      {
        name: 'Symbol Runner',
        build: (mode) => DOCX.buildSymbolRunnerDocx({
          title: 'Rapid Naming',
          packetMode: mode,
          symbols: ['A', 'B', 'C', 'D', 'E'],
          includeRan: true,
          bilingualGlossary: gloss,
          workedExamples: examples,
        }, { zip: ZIP }),
      },
      {
        name: 'Cornell Notes',
        build: (mode) => DOCX.buildCornellNotesDocx({
          title: 'Ecosystem Reading',
          mode,
          bilingualLang: 'ar',
          bilingualGlossary: gloss,
          workedExamples: examples,
        }, { zip: ZIP }),
      },
    ];

    for (const c of cases) {
      const pracXml = readZipEntryUtf8(c.build('practice').bytes, 'word/document.xml');
      expect(pracXml, `${c.name} Practice glossary`).toContain('Key Vocabulary / Bilingual Glossary');
      expect(pracXml, `${c.name} Practice worked example`).toContain('Worked Example Reference (Practice)');
      expect(pracXml, `${c.name} Practice RTL run`).toContain('<w:rtl/>');

      const checkXml = readZipEntryUtf8(c.build('check').bytes, 'word/document.xml');
      expect(checkXml, `${c.name} Check omits glossary`).not.toContain('Key Vocabulary / Bilingual Glossary');
      expect(checkXml, `${c.name} Check omits worked example`).not.toContain('Worked Example Reference (Practice)');

      const probeXml = readZipEntryUtf8(c.build('probe').bytes, 'word/document.xml');
      expect(probeXml, `${c.name} Probe omits glossary`).not.toContain('Key Vocabulary / Bilingual Glossary');
      expect(probeXml, `${c.name} Probe omits worked example`).not.toContain('Worked Example Reference (Practice)');
    }

    // Opt-in home-language UI directions remain available in Check mode on Cornell Notes while Practice glossary & worked examples are omitted
    const cornellCheck = readZipEntryUtf8(
      DOCX.buildCornellNotesDocx({
        title: 'Ecosystem Check',
        mode: 'check',
        bilingualLang: 'es',
        bilingualGlossary: gloss,
        workedExamples: examples,
      }, { zip: ZIP }).bytes,
      'word/document.xml'
    );
    expect(cornellCheck).toContain('Instrucciones (Espa\u00f1ol)');
    expect(cornellCheck).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(cornellCheck).not.toContain('Worked Example Reference (Practice)');
  });

  it('includes whole-class UDL pathways, scaffolds, and worked-example views in Class Progress .docx exported from packets-results.html', async () => {
    const { w, d } = mountPage('packets-results.html');
    // Preload packets_zip.js + packets_docx.js into the results window so exportProgressDocx runs synchronously offline
    w.eval(read('packets_zip.js'));
    w.eval(read('packets_docx.js'));

    let capturedDocx = null;
    const origDownload = w.AlloPacketDocx.downloadDocx;
    w.AlloPacketDocx.downloadDocx = (res) => {
      capturedDocx = res;
      return true;
    };

    const mkResult = (learner, sessionId, supportsObj, choiceMode) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'w117-class-udl',
      revision: '1',
      lessonTitle: 'Fractions Practice',
      learnerName: learner,
      sessionId,
      packet: { mode: 'practice' },
      activityTitles: { manip_fractions: 'Fractions' },
      startedLocal: '2026-12-03T10:00:00-05:00',
      finishedLocal: '2026-12-03T10:05:00-05:00',
      durationMs: 300000,
      summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
      items: [
        {
          n: 1,
          itemId: 'q1',
          activity: choiceMode ? 'choice_board' : 'manip_fractions',
          word: 'Compare 1/2 and 1/3',
          target: '1/2',
          responses: [choiceMode ? 'Diagram: 1/2 is larger' : '1/2'],
          attempts: 1,
          correct: true,
          firstTry: true,
          done: true,
          ms: 6000,
          supports: supportsObj,
        },
      ],
    });

    const f1 = new w.File([JSON.stringify(mkResult('CedarOwl4', 'w117-s1', { workedExample: 3, bilingualBridge: 1 }, false))], 'cedarowl4.json', { type: 'application/json' });
    const f2 = new w.File([JSON.stringify(mkResult('RiverFox8', 'w117-s2', { workedExample: 2, hints: 1 }, false))], 'riverfox8.json', { type: 'application/json' });

    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [f1, f2] });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));

    expect(await until(() => {
      const we = d.querySelector('[data-group-worked-examples="1"]');
      return we && we.textContent.includes('2 students (5 views)');
    })).toBe(true);

    // Select Arabic RTL family summary language for Class Progress .docx
    const langSel = d.getElementById('f-report-lang');
    if (langSel) {
      langSel.value = 'ar';
      langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    }

    d.getElementById('export-docx').click();
    expect(await until(() => !!capturedDocx)).toBe(true);
    w.AlloPacketDocx.downloadDocx = origDownload;

    const xml = readZipEntryUtf8(capturedDocx.bytes, 'word/document.xml');
    expect(xml).toContain('UDL Pathways, Scaffolds &amp; Worked Examples (Whole Class)');
    expect(xml).toContain('Worked examples: 2 students (5 views)');
    expect(xml).toContain('Bilingual home-language support: 1 student');
    expect(xml).toContain('Hints &amp; adaptive scaffolds: 1 student');
    expect(xml).toContain('Supports are noted for instructional planning, never penalized.');
    expect(xml).toContain('<w:bidi/>');
    expect(xml).toContain('<w:rtl/>');
  });

  it('indexes bundled languages and RTL tokens in Starter Pack search and includes compact language/RTL cues in Copy filtered list', async () => {
    // 1. Catalog-level language & RTL search accuracy
    const rtlPacks = SP.filterPacks({ query: 'rtl' });
    expect(rtlPacks.length).toBe(45);
    for (const p of rtlPacks) {
      const langs = (p.buildConfig && p.buildConfig.homeLanguages) || (p.draft && p.draft.homeLanguages) || [];
      expect(langs.some((c) => c === 'ar' || c === 'fa'), `${p.id} should bundle ar or fa`).toBe(true);
    }
    expect(rtlPacks.some((p) => p.id === 'oer_math_facts_make10_k2')).toBe(false);
    expect(rtlPacks.some((p) => p.id === 'oer_manip_fractions_g45')).toBe(false);

    const arPacks = SP.filterPacks({ query: 'arabic' });
    expect(arPacks.length).toBe(45);
    const faPacks = SP.filterPacks({ query: 'farsi' });
    expect(faPacks.some((p) => p.id === 'oer_multilingual_family_kit')).toBe(true);
    const viPacks = SP.filterPacks({ query: 'vietnamese' });
    expect(viPacks.some((p) => p.id === 'oer_multilingual_family_kit')).toBe(true);
    const esPacks = SP.filterPacks({ query: 'spanish' });
    expect(esPacks.length).toBeGreaterThanOrEqual(50);

    // 2. Live UI search + Copy filtered list language & RTL badges
    const { w, d, copied } = mountPage('packets-packs.html');
    const qInput = d.getElementById('f-search');
    expect(qInput).not.toBeNull();
    qInput.value = 'rtl';
    qInput.dispatchEvent(new w.Event('input', { bubbles: true }));

    expect(await until(() => d.getElementById('packs-count').textContent.includes('Showing 45 of 67'))).toBe(true);

    const copyListBtn = d.getElementById('btn-copy-filter-list');
    expect(copyListBtn).not.toBeNull();
    expect(copyListBtn.disabled).toBe(false);
    copyListBtn.click();
    await until(() => copied.length === 1);

    // 2026-12-07: 45 with the Dynamic practice Word Sounds pack (ES + AR).
    expect(copied[0]).toContain('Starter Pack List (45 starter packs)');
    expect(copied[0]).toContain('Search: rtl');
    expect(copied[0]).toContain('ES + AR (RTL)');
    expect(copied[0]).toContain('10 home languages (RTL)');
  });
});
