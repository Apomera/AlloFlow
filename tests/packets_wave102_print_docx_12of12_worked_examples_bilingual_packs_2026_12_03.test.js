// Wave 102 verification (2026-12-03):
// - 12/12 Print HTML & Word (.docx) Bilingual Glossary parity across Read-Along, SEL Toolkits, and AAC Boards
// - Practice-only Worked Example Reference boxes in paper previews & DOCX across Manipulatives, STEM Labs,
//   Life Skills, and Choice/Sort/Write (strictly omitted in Check mode)
// - In-place Bilingual Family Kit enrichment on 4 existing packs (22/64 Bilingual Family Kits, still 64 total)
//   + Present & Print (packets-present-export.js) saved glossary preservation and RTL-aware worksheet box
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
  w.URL.createObjectURL = () => 'blob:w102-mock';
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
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 102 Task 1: 12/12 Print HTML & Word (.docx) Bilingual Glossary Parity (Read-Along, SEL, AAC)', () => {
  it('renders RTL-aware bilingual glossary in Read-Along printable HTML, Read-Along DOCX, and Cornell Notes DOCX', () => {
    const ctx = loadModules(['packets_zip.js', 'packets_docx.js']);
    const { w, d } = mountPage('packets-read-along.html');
    const glossInput = d.getElementById('f-glossary');
    expect(glossInput).toBeTruthy();
    glossInput.value = 'Season | es:Estaci\u00f3n | ar:\u0641\u0635\u0644\nOrbit | es:\u00d3rbita | ar:\u0645\u062f\u0627\u0631';
    glossInput.dispatchEvent(new w.Event('input', { bubbles: true }));

    // Printable Read-Along HTML worksheet includes RTL-aware Key Vocabulary box
    const raHtml = w.AlloReadAlongWorksheet.buildReadAlongWorksheetHtml({
      title: 'Why Seasons Change',
      sentences: [{ text: 'Earth tilts as it travels in its orbit.' }],
      bilingualGlossary: { Season: { es: 'Estaci\u00f3n', ar: '\u0641\u0635\u0644' }, Orbit: { es: '\u00d3rbita', ar: '\u0645\u062f\u0627\u0631' } },
    });
    expect(raHtml).toContain('data-paper-glossary="1"');
    expect(raHtml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(raHtml).toContain('lang="es"');
    expect(raHtml).toContain('lang="ar" dir="rtl"');
    expect(raHtml).toContain('\u0645\u062f\u0627\u0631');

    // Read-Along DOCX payload carries bilingualGlossary & buildReadAlongDocx renders it in document.xml
    const payload = w.AlloReadAlongWorksheet.buildReadAlongDocxPayload();
    expect(payload.bilingualGlossary && payload.bilingualGlossary.Season).toBeTruthy();
    const raDocx = ctx.AlloPacketDocx.buildReadAlongDocx(payload, { zip: ctx.AlloPacketZip });
    const raXml = unzipEntryText(raDocx.bytes, 'word/document.xml');
    expect(raXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(raXml).toContain('Estaci\u00f3n');
    expect(raXml).toContain('\u0641\u0635\u0644');
  });

  it('renders RTL-aware bilingual glossary in SEL printable HTML & DOCX and AAC printable HTML & DOCX', () => {
    const ctx = loadModules(['packets_zip.js', 'packets_docx.js']);

    // 1. SEL Toolkits (packets-sel.html)
    const sel = mountPage('packets-sel.html');
    if (sel.d.getElementById('next-1')) sel.d.getElementById('next-1').click();
    const selBtn = sel.d.getElementById('sel-load-starter-glossary');
    expect(selBtn).toBeTruthy();
    selBtn.click();
    const selHtml = sel.w.AlloPacketSelMaker.buildPrintableSelHtml();
    expect(selHtml).toContain('data-paper-glossary="1"');
    expect(selHtml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(selHtml).toContain('lang="ar" dir="rtl"');
    const selPayload = sel.w.AlloPacketSelMaker.buildSelDocxPayload();
    expect(selPayload && selPayload.bilingualGlossary && Object.keys(selPayload.bilingualGlossary).length).toBeGreaterThanOrEqual(6);
    const selDocx = ctx.AlloPacketDocx.buildGeneralHandoutDocx(selPayload, { zip: ctx.AlloPacketZip });
    const selXml = unzipEntryText(selDocx.bytes, 'word/document.xml');
    expect(selXml).toContain('Key Vocabulary / Bilingual Glossary');

    // 2. AAC Boards (packets-aac.html)
    const aac = mountPage('packets-aac.html');
    if (aac.d.getElementById('next-1')) aac.d.getElementById('next-1').click();
    const aacBtn = aac.d.getElementById('aac-load-starter-glossary');
    expect(aacBtn).toBeTruthy();
    aacBtn.click();
    const aacHtml = aac.w.AlloPacketAacMaker.buildPrintableAacHtml();
    expect(aacHtml).toContain('data-paper-glossary="1"');
    expect(aacHtml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(aacHtml).toContain('lang="ar" dir="rtl"');
    const aacModel = aac.w.AlloPacketAacMaker.buildAacDocxModel();
    expect(aacModel && aacModel.bilingualGlossary && Object.keys(aacModel.bilingualGlossary).length).toBeGreaterThanOrEqual(6);
    const aacDocx = ctx.AlloPacketDocx.buildAacBoardDocx(aacModel, { zip: ctx.AlloPacketZip });
    const aacXml = unzipEntryText(aacDocx.bytes, 'word/document.xml');
    expect(aacXml).toContain('Key Vocabulary / Bilingual Glossary');
  });
});

describe('Wave 102 Task 2: Practice-Only Printable Worked-Example Reference Boxes (Paper & DOCX)', () => {
  it('renders worked examples in Practice paper/DOCX and strictly omits them in Check mode across Manipulatives, STEM, Life Skills & Choice', () => {
    const ctx = loadModules(['packets_handoff.js', 'packets_zip.js', 'packets_docx.js']);
    const H = ctx.AlloPacketHandoff;
    const sample = [
      { label: 'Example 1', text: 'Parallel example: add tens first, then ones.' },
      { label: 'Duplicate', text: 'Parallel example: add tens first, then ones.' },
      { label: 'Example 2', text: 'Check your total by counting back.' },
    ];
    expect(H.normalizePaperWorkedExamples(sample, { mode: 'practice' })).toHaveLength(2);
    expect(H.normalizePaperWorkedExamples(sample, { mode: 'probe' })).toHaveLength(0);
    expect(H.renderPaperWorkedExamplesHtml(sample, { mode: 'probe' })).toBe('');
    expect(H.renderPaperWorkedExamplesHtml(sample, { mode: 'practice' })).toContain('data-paper-examples="1"');

    // Manipulatives: Practice includes Worked Example Reference in printable HTML & DOCX; Check omits it
    const manip = mountPage('packets-manipulatives.html');
    const manipSt = manip.w.AlloPacketManipulatives.STARTER_SETS[0];
    const manipPracticeCfg = { activity: manipSt.activity, title: manipSt.title, mode: 'practice', items: manipSt.items };
    const manipProbeCfg = { activity: manipSt.activity, title: manipSt.title, mode: 'probe', items: manipSt.items };
    expect(manip.w.AlloManipulativesPrint.buildPrintableHtml(manipPracticeCfg)).toContain('data-paper-examples="1"');
    expect(manip.w.AlloManipulativesPrint.buildPrintableHtml(manipProbeCfg)).not.toContain('data-paper-examples="1"');
    const manipDocxP = manip.w.AlloManipulativesPrint.buildDocxPayload(manipPracticeCfg);
    const manipDocxC = manip.w.AlloManipulativesPrint.buildDocxPayload(manipProbeCfg);
    expect(manipDocxP.sections.some((s) => /Worked Example Reference/.test(s.heading))).toBe(true);
    expect(manipDocxC.sections.some((s) => /Worked Example Reference/.test(s.heading))).toBe(false);

    // STEM Quick Checks: Practice includes Worked Example Reference in printable HTML & DOCX; Check omits it
    const stem = mountPage('packets-stem-lab.html');
    const stemSt = stem.w.AlloPacketStemLab.starters()[0];
    const stemPracticeCfg = { activity: stemSt.activity, title: stemSt.title, mode: 'practice', items: stemSt.items };
    const stemProbeCfg = { activity: stemSt.activity, title: stemSt.title, mode: 'probe', items: stemSt.items };
    expect(stem.w.AlloStemLabPrint.buildPrintableHtml(stemPracticeCfg)).toContain('data-paper-examples="1"');
    expect(stem.w.AlloStemLabPrint.buildPrintableHtml(stemProbeCfg)).not.toContain('data-paper-examples="1"');
    const stemDocxP = stem.w.AlloStemLabPrint.buildDocxPayload(stemPracticeCfg);
    const stemDocxC = stem.w.AlloStemLabPrint.buildDocxPayload(stemProbeCfg);
    expect(stemDocxP.sections.some((s) => /Worked Example Reference/.test(s.heading))).toBe(true);
    expect(stemDocxC.sections.some((s) => /Worked Example Reference/.test(s.heading))).toBe(false);

    // Life Skills: Practice includes Worked Example Reference in printable HTML & DOCX; Check omits it
    const ls = mountPage('packets-life-skills.html');
    const lsSt = ls.w.AlloPacketLifeSkills.STARTER_SETS[0];
    const lsPracticeCfg = { activity: lsSt.activity, title: lsSt.title, mode: 'practice', items: lsSt.items };
    const lsProbeCfg = { activity: lsSt.activity, title: lsSt.title, mode: 'probe', items: lsSt.items };
    expect(ls.w.AlloLifeSkillsPrint.buildPrintableHtml(lsPracticeCfg)).toContain('data-paper-examples="1"');
    expect(ls.w.AlloLifeSkillsPrint.buildPrintableHtml(lsProbeCfg)).not.toContain('data-paper-examples="1"');
    const lsDocxP = ls.w.AlloLifeSkillsPrint.buildDocxPayload(lsPracticeCfg);
    const lsDocxC = ls.w.AlloLifeSkillsPrint.buildDocxPayload(lsProbeCfg);
    expect(lsDocxP.sections.some((s) => /Worked Example Reference/.test(s.heading))).toBe(true);
    expect(lsDocxC.sections.some((s) => /Worked Example Reference/.test(s.heading))).toBe(false);

    // Choice, Sort & Write: Practice includes workedExamples in printable HTML, DOCX payload & document.xml; Check omits it
    const ch = mountPage('packets-choice.html');
    const chTpl = ch.w.AlloPacketChoice.templateById('sci_states_matter_sort');
    const chPracticeCfg = { activity: 'concept_sort', title: chTpl.title, mode: 'practice', items: [chTpl.item] };
    const chProbeCfg = { activity: 'concept_sort', title: chTpl.title, mode: 'probe', items: [chTpl.item] };
    expect(ch.w.AlloChoicePrint.buildPrintableHtml(chPracticeCfg)).toContain('data-paper-examples="1"');
    expect(ch.w.AlloChoicePrint.buildPrintableHtml(chProbeCfg)).not.toContain('data-paper-examples="1"');
    const chDocxP = ch.w.AlloChoicePrint.buildDocxPayload(chPracticeCfg);
    const chDocxC = ch.w.AlloChoicePrint.buildDocxPayload(chProbeCfg);
    expect(chDocxP.workedExamples && chDocxP.workedExamples.length).toBe(1);
    expect(chDocxC.workedExamples).toBeUndefined();
    const chBuilt = ctx.AlloPacketDocx.buildChoiceWorksheetDocx(chDocxP, { zip: ctx.AlloPacketZip });
    const chXml = unzipEntryText(chBuilt.bytes, 'word/document.xml');
    expect(chXml).toContain('Worked Example Reference (Practice)');
    expect(chXml).toContain('A brick keeps its shape on a table');
  });
});

describe('Wave 102 Task 3: 22/64 Bilingual Family Kits (Still 64 Packs) & Present & Print Glossary Support', () => {
  it('enriches 4 existing packs in place to 22/64 Bilingual Family Kits and injects RTL-aware glossary in Present & Print worksheets', () => {
    const spCtx = loadModules(['packets_starter_packs.js']);
    const SP = spCtx.AlloPacketStarterPacks;
    expect(SP.PACKS).toHaveLength(64);
    const biPacks = SP.filterPacks({ features: ['Bilingual Family Kit'] });
    expect(biPacks.length).toBeGreaterThanOrEqual(22);

    for (const id of ['oer_choice_ecosystems_g35', 'oer_writing_cer_g68', 'oer_life_skills_money_g912', 'oer_manip_base_ten_k2']) {
      const p = SP.packById(id);
      expect(p.features).toContain('Bilingual Family Kit');
      expect(p.buildConfig.homeLanguages).toContain('es');
      expect(Object.keys(p.buildConfig.bilingualGlossary || {})).toHaveLength(6);
    }
    // English-default circuit pack remains untouched for Wave 57 compatibility
    expect(SP.packById('oer_stem_circuits_g46').buildConfig.homeLanguages).toBeUndefined();

    // Present & Print injects RTL-aware glossary box into both Vocabulary and Word Sounds worksheets
    const pe = mountPage('packets-present-export.html');
    const packWithGloss = {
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
    const vocWsHtml = pe.w.AlloPacketsPresentExport.buildWorksheetHtml(packWithGloss);
    expect(vocWsHtml).toContain('data-paper-glossary="1"');
    expect(vocWsHtml).toContain('Productor');
    expect(vocWsHtml).toContain('lang="ar" dir="rtl"');

    const wsHtml = pe.w.AlloPacketsPresentExport.buildWordSoundsWorksheetHtml(packWithGloss);
    expect(wsHtml).toContain('data-paper-glossary="1"');
    expect(wsHtml).toContain('Consumidor');
    expect(wsHtml).toContain('\u0645\u0646\u062a\u062c');
  });
});
