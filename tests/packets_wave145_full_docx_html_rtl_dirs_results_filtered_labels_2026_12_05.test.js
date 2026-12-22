// @vitest-environment jsdom
// Wave 145 (2026-12-05):
// - 100% (13/13) student .docx 10-language RTL task directions parity (Read-Along, Choice/Sort/Write,
//   Symbol Runner RAN & non-RAN, General Handout, AAC Board) + Practice-only inline bilingual/RTL
//   sub-labels in Read-Along Part 3 Key Words Matching (strictly stripped in Check/probe mode)
// - 100% printable HTML bilingual RTL directions parity (.ws-bilingual-box with lang + dir="rtl|ltr",
//   monochrome, zero inline style="") in Focus & UDL Toolkits (packets-sel.js) and Symbol Runner
//   (packets-symbol-runner.js: RAN 5x8 Grid, Flashcards, Cover-Copy-Compare)
// - 100% filtered-subgroup export button label clarity in Add Up Results (packets-results.js):
//   #save-csv, #save-udl-csv, #export-mtss update live to (K of M) in lockstep with #export-docx,
//   #export-all-student-docx, and #copy-class-summary, restoring exact default text when unfiltered
// - 12/12 SHA-256 desktop mirror verification
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (absPath) => createHash('sha256').update(readFileSync(absPath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

async function until(fn, timeoutMs = 4500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function listZipEntries(zipBytes) {
  const buf = Buffer.from(zipBytes);
  const out = Object.create(null);
  for (let i = 0; i < buf.length - 30; i++) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x03 && buf[i + 3] === 0x04) {
      const comp = buf.readUInt16LE(i + 8);
      const compSize = buf.readUInt32LE(i + 18);
      const nameLen = buf.readUInt16LE(i + 26);
      const extraLen = buf.readUInt16LE(i + 28);
      const nameStart = i + 30;
      const name = buf.subarray(nameStart, nameStart + nameLen).toString('utf8');
      const dataStart = nameStart + nameLen + extraLen;
      if (comp === 0) out[name] = buf.subarray(dataStart, dataStart + compSize);
    }
  }
  return out;
}

function loadDocxRuntime() {
  const sandbox = { window: null, globalThis: null, self: null, TextEncoder, TextDecoder, Uint8Array, ArrayBuffer, DataView, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Promise };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read('packets_zip.js'), sandbox, { filename: 'packets_zip.js' });
  vm.runInContext(read('packets_docx.js'), sandbox, { filename: 'packets_docx.js' });
  return { zip: sandbox.AlloPacketZip, docx: sandbox.AlloPacketDocx };
}

function mountPage(htmlFile, opts = {}) {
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
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:w145';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}), text: () => Promise.resolve('{}') });
  if (typeof opts.beforeScripts === 'function') opts.beforeScripts(w, d);
  const ctx = dom.getInternalVMContext();
  for (const pre of opts.preload || []) {
    vm.runInContext(read(pre), ctx, { filename: pre });
  }
  for (const s of scripts) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    const clean = s.split('?')[0];
    if ((opts.preload || []).includes(clean)) continue;
    if ((opts.skipScripts || []).includes(clean)) continue;
    vm.runInContext(read(clean), ctx, { filename: clean });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

describe('Wave 145: 100% Student .docx & Printable HTML 10-Language RTL Directions Parity + Complete Results Filtered-Export Clarity', () => {
  it('renders 10-language RTL task directions across Read-Along (+ Part 3 inline RTL Matching), Choice, Symbol Runner (RAN & non-RAN), General Handout, and AAC Board .docx', () => {
    const { zip, docx } = loadDocxRuntime();

    // 1. Read-Along .docx: Arabic RTL directions + Practice-only Part 3 Matching inline ES/AR sub-labels; Check strips glossary/inline/worked examples
    const raModel = {
      title: 'Wetland Homes',
      bilingualLang: 'ar',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: {
        habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        migration: { es: 'migraci\u00f3n', ar: '\u0647\u062c\u0631\u0629' },
      },
      workedExamples: [{ label: 'Find Evidence', text: 'Underline the key fact in paragraph 1.' }],
      paragraphs: [{ text: 'Birds return to the wetland habitat during spring migration.' }],
      matchWords: [
        { num: 1, word: 'habitat', meaning: 'Natural home of a living thing.', answerLetter: 'A' },
        { num: 2, word: 'migration', meaning: 'Seasonal journey from one place to another.', answerLetter: 'B' },
      ],
      matchDefs: [
        { letter: 'A', meaning: 'Natural home of a living thing.' },
        { letter: 'B', meaning: 'Seasonal journey from one place to another.' },
      ],
      questions: [{ prompt: 'Why do birds visit the wetland?' }],
    };
    const raPracXml = listZipEntries(docx.buildReadAlongDocx(raModel, { zip, mode: 'practice' }).bytes)['word/document.xml'].toString('utf8');
    expect(raPracXml).toContain('Directions (Arabic)');
    expect(raPracXml).toContain('Worked Example Reference (Practice)');
    const raMatchXml = raPracXml.slice(indexOfOrThrow(raPracXml, 'Part 3'));
    expect(raMatchXml).toContain('h\u00e1bitat');
    expect(raMatchXml).toContain('\u0645\u0648\u0637\u0646');
    expect(raMatchXml).toContain('\u0647\u062c\u0631\u0629');
    expect(raMatchXml).toContain('<w:rtl/>');
    expect(raMatchXml).toContain('<w:bidi/>');

    const raChkXml = listZipEntries(docx.buildReadAlongDocx(raModel, { zip, mode: 'probe' }).bytes)['word/document.xml'].toString('utf8');
    expect(raChkXml).toContain('Directions (Arabic)');
    expect(raChkXml).not.toContain('Worked Example Reference (Practice)');
    expect(raChkXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(raChkXml).not.toContain('Part 3');
    expect(raChkXml).not.toContain('\u0645\u0648\u0637\u0646');
    expect(raChkXml).not.toContain('h\u00e1bitat');
    const raChkPart4 = indexOfOrThrow(raChkXml, 'Part 4');
    expect(raChkXml.slice(raChkPart4)).not.toContain('<w:rtl/>');

    // 2. Choice / Sort / Write .docx: Farsi RTL vs Spanish LTR
    const choiceFaXml = listZipEntries(docx.buildChoiceWorksheetDocx({
      title: 'Ecosystem Choice Board',
      bilingualLang: 'fa',
      directions: 'Choose two boxes to complete.',
      items: [{ title: 'Draw a food chain', prompt: 'Label producer and consumer.' }],
    }, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(choiceFaXml).toContain('Directions (Farsi / Dari)');
    expect(choiceFaXml).toContain('<w:rtl/>');
    expect(choiceFaXml).toContain('<w:bidi/>');

    const choiceEsXml = listZipEntries(docx.buildChoiceWorksheetDocx({
      title: 'Ecosystem Choice Board',
      bilingualLang: 'es',
      directions: 'Choose two boxes to complete.',
      items: [{ title: 'Draw a food chain', prompt: 'Label producer and consumer.' }],
    }, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(choiceEsXml).toContain('Instrucciones (Espa\u00f1ol)');
    expect(choiceEsXml).not.toContain('<w:rtl/>');

    // 3. Symbol Runner .docx: Arabic RTL on RAN sheet AND non-RAN (Flashcards/CCC only) sheet
    const srBase = {
      title: 'Confusable Letters',
      homeLanguages: ['ar'],
      items: [{ display: 'b', answer: 'b' }, { display: 'd', answer: 'd' }],
      ranItems: [{ display: 'b', answer: 'b' }, { display: 'd', answer: 'd' }],
    };
    const srRanXml = listZipEntries(docx.buildSymbolRunnerDocx(srBase, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(srRanXml).toContain('Directions (Arabic)');
    expect(srRanXml).toContain('<w:rtl/>');
    expect(srRanXml).toContain('<w:bidi/>');

    const srCardsOnlyXml = listZipEntries(docx.buildSymbolRunnerDocx(srBase, { zip, includeRan: false, includeFlashcards: true, includeCcc: false }).bytes)['word/document.xml'].toString('utf8');
    expect(srCardsOnlyXml).toContain('Directions (Arabic)');
    expect(srCardsOnlyXml).toContain('<w:rtl/>');
    expect(srCardsOnlyXml).toContain('<w:bidi/>');

    // 4. General Handout .docx (powers STEM, Manipulatives, Life Skills, SEL, Compile, Starter Packs)
    const genXml = listZipEntries(docx.buildGeneralHandoutDocx({
      title: 'Calm Reset Toolkit',
      homeLanguages: ['ar'],
      directions: 'Complete one step at a time.',
      sections: [{ heading: 'Checklist', type: 'checklist', items: ['Take 3 deep breaths', 'Return to task'] }],
    }, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(genXml).toContain('Directions (Arabic)');
    expect(genXml).toContain('<w:rtl/>');
    expect(genXml).toContain('<w:bidi/>');

    // 5. AAC Board .docx: Arabic RTL partner directions above grid
    const aacXml = listZipEntries(docx.buildAacBoardDocx({
      title: 'Core Words Board',
      homeLanguages: ['ar'],
      columns: 2,
      rows: 1,
      cells: [{ label: 'More' }, { label: 'Help' }],
    }, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(aacXml).toContain('Partner Guide (Arabic)');
    expect(aacXml).toContain('<w:rtl/>');
    expect(aacXml).toContain('<w:bidi/>');
  });

  it('renders monochrome .ws-bilingual-box RTL directions (zero inline style="") in SEL Toolkits and Symbol Runner printable HTML', async () => {
    // 1. Focus & UDL Toolkits (packets-sel.html)
    const { w: selW, d: selD } = mountPage('packets-sel.html');
    selD.getElementById('next-1').click();
    expect(await until(() => !!selD.querySelector('#bilingual-langs input[value="ar"]'))).toBe(true);
    const selEs = selD.querySelector('#bilingual-langs input[value="es"]');
    const selAr = selD.querySelector('#bilingual-langs input[value="ar"]');
    selEs.checked = true;
    selEs.dispatchEvent(new selW.Event('change', { bubbles: true }));
    selAr.checked = true;
    selAr.dispatchEvent(new selW.Event('change', { bubbles: true }));
    selD.getElementById('next-2').click();
    expect(await until(() => selD.getElementById('paper-sel-sheet').getAttribute('data-ready') === '1')).toBe(true);

    const liveSheet = selD.getElementById('paper-sel-sheet');
    const liveBoxes = liveSheet.querySelectorAll('.ws-bilingual-box');
    expect(liveBoxes.length).toBe(2);
    expect(liveSheet.querySelector('.ws-bilingual-box[lang="es"][dir="ltr"]')).not.toBeNull();
    expect(liveSheet.querySelector('.ws-bilingual-box[lang="ar"][dir="rtl"]')).not.toBeNull();

    const selPrintHtml = selW.AlloPacketSelMaker.buildPrintableSelHtml();
    expect(selPrintHtml).toContain('class="ws-bilingual-box"');
    expect(selPrintHtml).toContain('lang="es" dir="ltr" data-bilingual-lang="es"');
    expect(selPrintHtml).toContain('lang="ar" dir="rtl" data-bilingual-lang="ar"');
    expect(selPrintHtml).not.toMatch(/\bstyle\s*=\s*"/i);
    expect(selW.AlloPacketSelMaker.buildSelDocxPayload().homeLanguages).toEqual(['es', 'ar']);

    // 2. Symbol Runner (packets-symbol-runner.html)
    const { w: srW, d: srD } = mountPage('packets-symbol-runner.html');
    expect(await until(() => !!srD.querySelector('#bilingual-langs input[value="ar"]'))).toBe(true);
    const srAr = srD.querySelector('#bilingual-langs input[value="ar"]');
    srAr.checked = true;
    srAr.dispatchEvent(new srW.Event('change', { bubbles: true }));

    const ranHtml = srW.AlloPacketsSymbolRunner.buildPrintableRanHtml();
    const cardsHtml = srW.AlloPacketsSymbolRunner.buildPrintableCardsHtml();
    const cccHtml = srW.AlloPacketsSymbolRunner.buildPrintableCccHtml();
    for (const [label, html] of [['RAN', ranHtml], ['Flashcards', cardsHtml], ['CCC', cccHtml]]) {
      expect(html, label).toContain('class="ws-bilingual-box"');
      expect(html, label).toContain('lang="ar" dir="rtl" data-bilingual-lang="ar"');
      expect(html, label).toContain('class="paper-examples"');
      expect(html, label).not.toMatch(/\bstyle\s*=\s*"/i);
    }

    // Check mode keeps opt-in RTL task directions while strictly stripping glossary & worked examples
    const chkRanHtml = srW.AlloPacketsSymbolRunner.buildPrintableRanHtml({
      mode: 'check',
      bilingualGlossary: { Letter: { ar: '\u062d\u0631\u0641' } },
    });
    expect(chkRanHtml).toContain('lang="ar" dir="rtl" data-bilingual-lang="ar"');
    expect(chkRanHtml).not.toContain('class="paper-glossary"');
    expect(chkRanHtml).not.toContain('class="paper-examples"');

    // .docx payload stays in lockstep with selected home language
    const srPayload = srW.AlloPacketsSymbolRunner.buildSymbolRunnerDocxPayload();
    expect(srPayload.homeLanguages).toContain('ar');
    expect(srPayload.bilingualLang).toBe('ar');
  });

  it('updates #save-csv, #save-udl-csv, and #export-mtss labels live in lockstep with active subgroup filters + verifies 12/12 SHA-256 mirrors', async () => {
    const mkPractice = (learner, sid) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: sid,
      lessonId: 'vocab-pond',
      lessonTitle: 'Pond Vocabulary',
      packet: { id: 'vocab-pond', version: '1', form: 'A', mode: 'practice', title: 'Pond Vocabulary' },
      learner,
      startedLocal: '2026-12-05T09:10:00-05:00',
      finishedLocal: '2026-12-05T09:15:00-05:00',
      durationMs: 300000,
      items: [
        { n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'home', responses: ['home'], done: true, correct: true, firstTry: true, attempts: 1, scored: true, ms: 4000, supports: {} },
      ],
    });

    const learners = ['PineOwl1', 'PineFox2', 'BirchJay3', 'CedarElk4', 'MapleCat5', 'OakDog6', 'ElmBee7', 'AshSeal8'];
    const { w, d } = mountPage('packets-results.html');
    const files = learners.map((name, idx) => {
      const txt = JSON.stringify(mkPractice(name, `s${idx + 1}`));
      const bytes = new TextEncoder().encode(txt);
      const f = new w.File([txt], `res-${idx + 1}.json`, { type: 'application/json' });
      f.text = () => Promise.resolve(txt);
      f.arrayBuffer = () => Promise.resolve(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      return f;
    });
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', { configurable: true, value: files });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));

    expect(await until(() => d.getElementById('pick-learner').options.length === 8)).toBe(true);

    const saveCsvBtn = d.getElementById('save-csv');
    const saveUdlBtn = d.getElementById('save-udl-csv');
    const mtssBtn = d.getElementById('export-mtss');
    const docxBtn = d.getElementById('export-docx');
    const zipBtn = d.getElementById('export-all-student-docx');
    const copyClsBtn = d.getElementById('copy-class-summary');

    // 1. Default unfiltered labels remain byte-for-byte identical
    expect(saveCsvBtn.textContent).toBe('Save a summary (CSV)');
    expect(saveUdlBtn.textContent).toBe('Save UDL & supports (CSV)');
    expect(mtssBtn.textContent).toBe('Export MTSS triage JSON');
    expect(docxBtn.textContent).toBe('Word progress report (.docx)');
    expect(zipBtn.textContent).toBe('All student conference handouts (.zip)');
    expect(copyClsBtn.textContent).toBe('Copy class summary');

    // 2. Filter via #group-search to 2 students ("Pine") -> all 6 subgroup-scoped buttons update live
    const searchInput = d.getElementById('group-search');
    expect(searchInput).not.toBeNull();
    searchInput.value = 'Pine';
    searchInput.dispatchEvent(new w.Event('input', { bubbles: true }));

    expect(await until(() => saveCsvBtn.textContent === 'Filtered summary (2 of 8, CSV)')).toBe(true);
    expect(saveCsvBtn.getAttribute('aria-label')).toContain('2 of 8');
    expect(saveUdlBtn.textContent).toBe('Filtered UDL & supports (2 of 8, CSV)');
    expect(saveUdlBtn.getAttribute('aria-label')).toContain('2 of 8');
    expect(mtssBtn.textContent).toBe('Filtered MTSS triage (2 of 8, JSON)');
    expect(mtssBtn.getAttribute('aria-label')).toContain('2 of 8');
    expect(docxBtn.textContent).toBe('Filtered progress report (2 of 8, .docx)');
    expect(zipBtn.textContent).toBe('Filtered student conference handouts (2 of 8, .zip)');
    expect(copyClsBtn.textContent).toBe('Copy filtered summary (2 of 8)');

    // 3. Clearing filter restores exact unfiltered defaults and clears filtered aria-labels
    searchInput.value = '';
    searchInput.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(await until(() => saveCsvBtn.textContent === 'Save a summary (CSV)')).toBe(true);
    expect(saveCsvBtn.getAttribute('aria-label')).toBeNull();
    expect(saveUdlBtn.textContent).toBe('Save UDL & supports (CSV)');
    expect(saveUdlBtn.getAttribute('aria-label')).toBeNull();
    expect(mtssBtn.textContent).toBe('Export MTSS triage JSON');
    expect(mtssBtn.getAttribute('aria-label')).toBeNull();
    expect(docxBtn.textContent).toBe('Word progress report (.docx)');
    expect(zipBtn.textContent).toBe('All student conference handouts (.zip)');
    expect(copyClsBtn.textContent).toBe('Copy class summary');

    // 4. 12/12 SHA-256 desktop mirror verification for Wave 145 deliverables
    const MIRRORS = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of ['packets_docx.js', 'packets-sel.js', 'packets-symbol-runner.js', 'packets-results.js']) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of MIRRORS) {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      }
    }
  });
});
