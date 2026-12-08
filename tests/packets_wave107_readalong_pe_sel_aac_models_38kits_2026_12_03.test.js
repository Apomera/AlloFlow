// Wave 107 verification (2026-12-03):
// - Practice Worked-Example Reference boxes in Read-Along (Worksheet HTML, Cornell Notes HTML, Read-Along DOCX, Cornell Notes DOCX)
//   and Present & Print (Vocabulary Worksheet HTML, Word Sounds Worksheet HTML)
// - Paper Backup How-to-Use / Model Example cards in SEL Toolkits (HTML & DOCX) and AAC Boards (HTML & DOCX)
// - In-place Bilingual Family Kit enrichment on 4 existing packs (38/64 Bilingual Family Kits, still 64 total)
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';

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

function unzipEntryText(zipBytes, entryName) {
  const buf = Buffer.from(zipBytes);
  let off = 0;
  while (off + 30 <= buf.length) {
    if (buf.readUInt32LE(off) !== 0x04034b50) break;
    const compMethod = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.toString('utf8', off + 30, off + 30 + nameLen);
    const dataStart = off + 30 + nameLen + extraLen;
    const raw = buf.subarray(dataStart, dataStart + compSize);
    if (name === entryName) {
      return compMethod === 8 ? zlib.inflateRawSync(raw).toString('utf8') : raw.toString('utf8');
    }
    off = dataStart + compSize;
  }
  return '';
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
  if (opts.storage) {
    for (const [k, v] of Object.entries(opts.storage)) {
      w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  }
  w.URL.createObjectURL = () => 'blob:w107-mock';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = localFetch;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.HTMLAnchorElement.prototype.click = function () {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

  for (const src of scripts) {
    w.eval(read(src));
  }
  if (opts.extraScripts) {
    for (const src of opts.extraScripts) w.eval(read(src));
  }
  if (w.document.readyState === 'loading') {
    w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }
  return { w, d: w.document };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 107 Task 1: Read-Along & Present-and-Print Practice Worked-Example Reference Boxes (HTML & DOCX)', () => {
  it('renders Practice worked-example reference boxes in Read-Along Worksheet HTML, Cornell Notes HTML, Read-Along DOCX, and Cornell Notes DOCX', () => {
    const ctx = loadModules(['packets_zip.js', 'packets_docx.js']);
    const { w, d } = mountPage('packets-read-along.html');

    const glossInput = d.getElementById('f-glossary');
    expect(glossInput).toBeTruthy();
    glossInput.value = 'Season | es:Estaci\u00f3n | ar:\u0641\u0635\u0644\nOrbit | es:\u00d3rbita | ar:\u0645\u062f\u0627\u0631';
    glossInput.dispatchEvent(new w.Event('input', { bubbles: true }));

    // 1. Read-Along printable worksheet HTML
    const raHtml = w.AlloReadAlongWorksheet.buildReadAlongWorksheetHtml({
      title: 'Why Seasons Change',
      sentences: [{ text: 'Earth tilts as it travels in its orbit.' }],
      bilingualGlossary: { Season: { es: 'Estaci\u00f3n', ar: '\u0641\u0635\u0644' } },
    });
    expect(raHtml).toContain('data-paper-examples="1"');
    expect(raHtml).toContain('Worked Example Reference (Practice)');
    expect(raHtml).toContain('Read &amp; Track with Evidence');
    expect(raHtml).toContain('Break Down Unfamiliar Words');
    expect(raHtml).toContain('data-paper-glossary="1"');

    // 2. Read-Along Cornell Notes printable HTML
    const cornellHtml = w.AlloReadAlongWorksheet.buildReadAlongCornellHtml({
      title: 'Why Seasons Change',
      bilingualLang: 'es',
      bilingualGlossary: { Season: { es: 'Estaci\u00f3n', ar: '\u0641\u0635\u0644' } },
    });
    expect(cornellHtml).toContain('data-paper-examples="1"');
    expect(cornellHtml).toContain('Worked Example Reference (Practice)');
    expect(cornellHtml).toContain('Left Column (Cues) vs. Right Column (Notes)');
    expect(cornellHtml).toContain('Bottom Summary Box');

    // 3. Read-Along DOCX payload + word/document.xml
    const raPayload = w.AlloReadAlongWorksheet.buildReadAlongDocxPayload();
    expect(Array.isArray(raPayload.workedExamples)).toBe(true);
    expect(raPayload.workedExamples.length).toBeGreaterThanOrEqual(2);
    const raDocx = ctx.AlloPacketDocx.buildReadAlongDocx(raPayload, { zip: ctx.AlloPacketZip });
    const raXml = unzipEntryText(raDocx.bytes, 'word/document.xml');
    expect(raXml).toContain('Worked Example Reference (Practice)');
    expect(raXml).toContain('Read &amp; Track with Evidence');
    expect(raXml).toContain('Break Down Unfamiliar Words');
    expect(raXml).toContain('Key Vocabulary / Bilingual Glossary');

    // 4. Read-Along Cornell Notes DOCX renders Practice worked-example reference box
    const cornellDocx = ctx.AlloPacketDocx.buildCornellNotesDocx({
      title: 'Why Seasons Change',
      cues: ['What causes seasons?'],
      notes: ['Earth tilts on its axis as it orbits the Sun.'],
      workedExamples: [
        { label: 'Cue-Column Question', text: 'Parallel example: Turn "Plants use sunlight to make sugar" into a cue question.' },
        { label: 'Two-Sentence Summary', text: 'Parallel example: Combine the topic + two key details in your own words.' },
      ],
    }, { zip: ctx.AlloPacketZip });
    const cornellXml = unzipEntryText(cornellDocx.bytes, 'word/document.xml');
    expect(cornellXml).toContain('Worked Example Reference (Practice)');
    expect(cornellXml).toContain('Cue-Column Question');
    expect(cornellXml).toContain('Two-Sentence Summary');
  });

  it('injects Practice worked-example reference boxes into Present & Print Vocabulary and Word Sounds worksheets alongside RTL glossaries', () => {
    const { w } = mountPage('packets-present-export.html');
    const pack = {
      title: 'Ecosystems Vocabulary',
      language: 'en',
      words: [
        { word: 'producer', definition: 'A living thing that makes its own food using sunlight.' },
        { word: 'consumer', definition: 'A living thing that eats plants or animals.' },
        { word: 'energy', definition: 'The ability to do work or cause change.' },
      ],
      bilingualGlossary: {
        Producer: { es: 'Productor', ar: '\u0645\u0646\u062a\u062c' },
        Consumer: { es: 'Consumidor', ar: '\u0645\u0633\u062a\u0647\u0644\u0643' },
      },
    };

    const vocHtml = w.AlloPacketsPresentExport.buildWorksheetHtml(pack);
    expect(vocHtml).toContain('data-paper-examples="1"');
    expect(vocHtml).toContain('Worked Example Reference (Practice)');
    expect(vocHtml).toContain('Match Word to Meaning');
    expect(vocHtml).toContain('Context Clues');
    expect(vocHtml).toContain('data-paper-glossary="1"');
    expect(vocHtml).toContain('lang="ar" dir="rtl"');

    const wsHtml = w.AlloPacketsPresentExport.buildWordSoundsWorksheetHtml(pack);
    expect(wsHtml).toContain('data-paper-examples="1"');
    expect(wsHtml).toContain('Worked Example Reference (Practice)');
    expect(wsHtml).toContain('Sound-to-Letter Mapping');
    expect(wsHtml).toContain('Blending &amp; Syllables');
    expect(wsHtml).toContain('data-paper-glossary="1"');
  });
});

describe('Wave 107 Task 2: SEL & AAC Paper Backup How-to-Use / Model Example Cards (HTML & DOCX)', () => {
  it('renders How-to-Use / Model Example cards in SEL printable HTML & DOCX and AAC printable HTML & DOCX', () => {
    const ctx = loadModules(['packets_zip.js', 'packets_docx.js']);

    // 1. SEL Toolkits (packets-sel.html)
    const sel = mountPage('packets-sel.html');
    if (sel.d.getElementById('next-1')) sel.d.getElementById('next-1').click();
    const selHtml = sel.w.AlloPacketSelMaker.buildPrintableSelHtml();
    expect(selHtml).toContain('data-paper-examples="1"');
    expect(selHtml).toContain('How to Use / Model Example');
    expect(selHtml).toContain('First-Then Step Model');
    expect(selHtml).toContain('Private Calm Reset Check-In');

    const selPayload = sel.w.AlloPacketSelMaker.buildSelDocxPayload();
    expect(selPayload && Array.isArray(selPayload.sections)).toBe(true);
    expect(selPayload.sections.some((s) => s.heading === 'How to Use / Model Example')).toBe(true);
    const selDocx = ctx.AlloPacketDocx.buildGeneralHandoutDocx(selPayload, { zip: ctx.AlloPacketZip });
    const selXml = unzipEntryText(selDocx.bytes, 'word/document.xml');
    expect(selXml).toContain('How to Use / Model Example');
    expect(selXml).toContain('First-Then Step Model');
    expect(selXml).toContain('Private Calm Reset Check-In');

    // 2. AAC Boards (packets-aac.html)
    const aac = mountPage('packets-aac.html');
    if (aac.d.getElementById('next-1')) aac.d.getElementById('next-1').click();
    const aacHtml = aac.w.AlloPacketAacMaker.buildPrintableAacHtml();
    expect(aacHtml).toContain('data-paper-examples="1"');
    expect(aacHtml).toContain('How to Use / Model Example');
    expect(aacHtml).toContain('Model a Core + Fringe Phrase');
    expect(aacHtml).toContain('Partner-Assisted Scanning Tip');

    const aacModel = aac.w.AlloPacketAacMaker.buildAacDocxModel();
    expect(aacModel && Array.isArray(aacModel.modelExamples) && aacModel.modelExamples.length).toBeGreaterThanOrEqual(2);
    const aacDocx = ctx.AlloPacketDocx.buildAacBoardDocx(aacModel, { zip: ctx.AlloPacketZip });
    const aacXml = unzipEntryText(aacDocx.bytes, 'word/document.xml');
    expect(aacXml).toContain('How to Use / Model Example');
    expect(aacXml).toContain('Model a Core + Fringe Phrase');
    expect(aacXml).toContain('Partner-Assisted Scanning Tip');
  });
});

describe('Wave 107 Task 3: 38/64 In-Place Bilingual Family Kits (Still 64 Packs)', () => {
  it('enriches 4 existing Practice Starter Packs in place to 38/64 Bilingual Family Kits while keeping catalog at 64 packs', () => {
    const spCtx = loadModules(['packets_starter_packs.js']);
    const SP = spCtx.AlloPacketStarterPacks;
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)

    const kits = SP.filterPacks({ features: ['Bilingual Family Kit'] });
    expect(kits.length).toBeGreaterThanOrEqual(38);

    const wave107Ids = [
      'oer_bill_to_law_g68',
      'oer_stem_geometry_g68',
      'oer_life_skills_community_signs_g612',
      'oer_sel_first_then',
    ];
    for (const id of wave107Ids) {
      const p = SP.packById(id);
      expect(p, id).toBeTruthy();
      expect(p.features, id).toContain('Bilingual Family Kit');
      expect(p.buildConfig.homeLanguages, id).toEqual(['es', 'ar']);
      const terms = Object.keys(p.buildConfig.bilingualGlossary || {});
      expect(terms, id).toHaveLength(6);
      for (const term of terms) {
        expect(p.buildConfig.bilingualGlossary[term].es, `${id}:${term}:es`).toBeTruthy();
        expect(p.buildConfig.bilingualGlossary[term].ar, `${id}:${term}:ar`).toBeTruthy();
      }
    }

    // Preserve English-default regression pins
    expect(SP.packById('oer_math_facts_make10_k2').buildConfig.bilingualGlossary).toBeUndefined();
    expect(SP.packById('oer_stem_circuits_g46').buildConfig.homeLanguages).toBeUndefined();
  });
});
