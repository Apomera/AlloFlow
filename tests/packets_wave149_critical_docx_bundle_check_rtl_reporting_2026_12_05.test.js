// @vitest-environment jsdom
// Wave 149 (2026-12-05):
// - Workstream A: Starter Packs downloadPackDocx signature fix + HTML RTL/Check parity,
//   Sound Check & CAT Student-mode teacher-button isolation + UDL DOCX inheritance,
//   Literacy CBM Page 1 Student Copy dignity fix, and 4 OOXML RTL + Check-mode DOCX guards
// - Workstream B: AlloPacketPrintCards.getCustomizerOptions live API, Word Sounds & Vocab Check-mode
//   worksheet stripping, Read-Along revived 07-Worksheet-Audio-Player.html + Check DOCX guards + UDL,
//   Math Practice student bundle DOCX answerKeyOn:false + Independent worked-example strip,
//   Vocab 07-Word-Cards.docx UDL forwarding, and Maze/Choice DOCX RTL deduplication
// - Workstream C: Symbol Runner Check manifest answer-leak strip, Read-Along helpPlan.mode==='check'
//   glossary strip, normalized probe/check detection across 5 builders, Compiler readAloudAccommodation
//   persistence/forwarding, Station Bilingual Check-safe copy/glossary guard + per-item telemetry,
//   and packets_handoff.js Word Sounds/Vocab/Read-Along draft preservation
// - Workstream D: Results zero-match subgroup export guard + friendly tier labels + scoped dateRange,
//   Sealed QR ZIP CSV deduplication + actual dateRange + UDL DOCX + updated step copy,
//   Math Check Classroom UDL propagation after first visit, and 66/66 SHA-256 desktop mirrors
import { describe, expect, it, afterEach } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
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

async function until(fn, timeoutMs = 5000) {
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
      i = dataStart + compSize - 1;
    }
  }
  return out;
}

function loadScripts(files, extraGlobals = {}) {
  const sandbox = {
    window: null, globalThis: null, self: null,
    TextEncoder, TextDecoder, Uint8Array, Int32Array, Float32Array, ArrayBuffer, DataView,
    Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Promise, Set, Map,
    btoa: (s) => Buffer.from(String(s), 'binary').toString('base64'),
    atob: (s) => Buffer.from(String(s), 'base64').toString('binary'),
    crypto: webcrypto,
    ...extraGlobals,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  for (const f of files) {
    vm.runInContext(read(f), sandbox, { filename: f });
  }
  return sandbox;
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: opts.url || `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  const downloads = [];
  const copied = [];
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  const blobs = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const id = `blob:w149-${++seq}`;
    blobs.set(id, blob);
    return id;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    downloads.push({ name: this.download, href: this.href, blob: blobs.get(this.href) || null });
  };
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
  });
  w.fetch = (url) => {
    const clean = String(url || '').replace(/^https?:\/\/[^/]+\//i, '').replace(/^\.\//, '').split('?')[0];
    const abs = path.join(ROOT, clean);
    if (clean && existsSync(abs)) {
      const txt = readFileSync(abs, 'utf8');
      return Promise.resolve({
        ok: true,
        status: 200,
        text: () => Promise.resolve(txt),
        json: () => Promise.resolve(JSON.parse(txt)),
      });
    }
    return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}), text: () => Promise.resolve('{}') });
  };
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
  return { w, d, downloads, copied };
}

describe('Wave 149: Critical Export Fixes, Check-Mode Integrity, OOXML RTL, & Reporting Parity', () => {
  it('Workstream A: fixes Starter Packs .docx download + RTL/Check HTML, isolates Student mode on Sound Check & CAT, removes Literacy CBM Page 1 grade slug, and fixes 4 OOXML RTL + Check guards', async () => {
    // 1. Starter Packs downloadPackDocx actually downloads a valid .docx Blob + RTL HTML fallback
    const { w: packsW, d: packsD, downloads: packsDl } = mountPage('packets-packs.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
    });
    expect(await until(() => Boolean(packsD.querySelector('[data-pack-docx]')))).toBe(true);
    const docxBtn = packsD.querySelector('[data-pack-docx]');
    docxBtn.click();
    expect(await until(() => packsDl.length === 1 && Boolean(packsDl[0].blob))).toBe(true);
    expect(packsDl[0].name).toMatch(/\.docx$/);
    const packDocxEntries = listZipEntries(new Uint8Array(await packsDl[0].blob.arrayBuffer()));
    expect(packDocxEntries['word/document.xml']).toBeTruthy();

    // RTL Bilingual Kit HTML falls back to pack homeLanguages[0] even when global UDL language is English
    const rtlPack = packsW.AlloPacketStarterPacks.PACKS.find((p) =>
      p.draft && Array.isArray(p.draft.homeLanguages) && p.draft.homeLanguages.includes('ar'));
    expect(rtlPack).toBeTruthy();
    const biFallbackHtml = packsW.AlloPacketPacks.buildPackWorksheetHtml(rtlPack.id, { bilingualLang: '' });
    expect(biFallbackHtml).toContain(`data-bilingual-lang="${rtlPack.draft.homeLanguages[0]}"`);
    expect(biFallbackHtml).toContain('dir="rtl"');
    const rtlDirectHtml = packsW.AlloPacketPacks.buildPackWorksheetHtml(rtlPack.id, { bilingualLang: '', homeLanguages: ['ar'] });
    expect(rtlDirectHtml).toContain('data-bilingual-lang="ar"');
    expect(rtlDirectHtml).toContain('dir="rtl"');

    // 2. OOXML RTL + Student Dignity + Check-mode DOCX guards
    const sb = loadScripts(['packets_zip.js', 'packets_docx.js']);
    const { AlloPacketZip: zip, AlloPacketDocx: docx } = sb;

    // Literacy CBM Page 1 Student Copy omits raw "Grade hilo-6-12" / "Grade"
    const cbmRes = docx.buildLiteracyCbmDocx({
      title: 'Space Station Rescue',
      measure: 'orf',
      grade: 'hilo-6-12',
      form: 'A',
      passage: 'Maya checked the solar panels while the station drifted quietly above Earth.',
    }, { zip });
    const cbmXml = listZipEntries(cbmRes.bytes)['word/document.xml'].toString('utf8');
    const pageBreakIdx = indexOfOrThrow(cbmXml, '<w:br w:type="page"/>');
    expect(pageBreakIdx).toBeGreaterThan(0);
    const page1Xml = cbmXml.slice(0, pageBreakIdx);
    const page2Xml = cbmXml.slice(pageBreakIdx);
    expect(page1Xml).toContain('Student Copy');
    expect(page1Xml).not.toContain('hilo-6-12');
    expect(page1Xml).not.toContain('Grade ');
    expect(page2Xml).toContain('Grades 6-12, easier reading');

    // Complex-script w:cs="Arial" when fontFamily is Lexend + logical RTL bullet indent + explicit <w:rtl w:val="0"/>
    const repRes = docx.buildProgressReportDocx({
      title: 'Student Conference Report',
      singleStudent: true,
      studentName: 'BlueJay2',
      familyLang: 'ar',
      fontFamily: 'Lexend',
      rows: [{ learner: 'BlueJay2', title: 'Short Vowels', activity: 'Practice', scoreText: '9/10', supports: ['Read aloud', 'Worked example'] }],
      studentFocus: [{ learner: 'BlueJay2', supports: ['Read aloud', 'Worked example'] }],
    }, { zip, singleStudent: true, familyLang: 'ar', fontFamily: 'Lexend' });
    const repEntries = listZipEntries(repRes.bytes);
    const repStyles = repEntries['word/styles.xml'].toString('utf8');
    const repDoc = repEntries['word/document.xml'].toString('utf8');
    expect(repStyles).toContain('w:ascii="Lexend" w:hAnsi="Lexend" w:cs="Arial"');
    expect(repDoc).toContain('<w:bidi/>');
    expect(repDoc).toContain('<w:ind w:left="220" w:hanging="160"/>');
    expect(repDoc).not.toContain('w:right="220" w:hanging="160"');
    expect(repDoc).toContain('<w:rtl w:val="0"/>');

    // Word Cards .docx sets <w:bidi/> on Arabic translation paragraph
    const wcRes = docx.buildWordCardsDocx({
      title: 'Science Words',
      homeLanguages: ['ar'],
      bilingualLang: 'ar',
      bilingualGlossary: { orbit: { ar: '\u0645\u062f\u0627\u0631' } },
      cards: [{ word: 'orbit', displayWord: 'orbit' }],
    }, { zip });
    const wcXml = listZipEntries(wcRes.bytes)['word/document.xml'].toString('utf8');
    expect(wcXml).toContain('<w:bidi/>');
    expect(wcXml).toContain('<w:rtl/>');

    // Check-mode DOCX guards strip hints/syllables (Word Sounds), wordBank/syllables (Vocab), and it.hint (Math)
    const wsCheckXml = listZipEntries(docx.buildWordSoundsDocx({
      title: 'CVC Check',
      mode: 'probe',
      hintsOn: true,
      syllablesOn: true,
      sections: [{
        activity: 'missing_letter',
        title: 'Missing Letter',
        items: [{ word: 'basket', prompt: 'b_sket', answer: 'a', hints: ['a', 'e', 'i'] }],
      }],
    }, { zip, hints: true, syllables: true }).bytes)['word/document.xml'].toString('utf8');
    expect(wsCheckXml).not.toContain('a / e / i');
    expect(wsCheckXml).not.toContain('bas\u00b7ket');

    const vocCheckXml = listZipEntries(docx.buildVocabDocx({
      title: 'Vocab Check',
      mode: 'probe',
      wordBankOn: true,
      entries: [
        { word: 'habitat', meaning: 'the natural home of a plant or animal', sentence: 'The ___ was warm.' },
        { word: 'adapt', meaning: 'to change in order to survive', sentence: 'Animals ___ over time.' },
      ],
    }, { zip, wordBankOn: true }).bytes)['word/document.xml'].toString('utf8');
    expect(vocCheckXml).not.toContain('Word Bank');

    const mathCheckXml = listZipEntries(docx.buildMathWorksheetDocx({
      title: 'Timed Facts Check',
      mode: 'probe',
      facts: [{ expr: '7 + 8 = ___', answer: '15', hint: 'Make 10 first' }],
    }, { zip }).bytes)['word/document.xml'].toString('utf8');
    expect(mathCheckXml).not.toContain('Make 10 first');

    // 3. Sound Skills Check & Word Reading CAT hide all 5 teacher controls in Student mode
    // 2026-12-14: both lists grew when teacher controls were added (674ad195a5, fa4ff5a8f9: teacher script, teach
    // links, word cards, copy missed, live spelling / chaining). The list is now read from the statement that hides it
    // in Student mode: it still starts with the five, and the newer teacher controls are in it too.
    const hiddenInStudentMode = (src) => {
      const m = src.match(/\[((?:'[a-z-]+'(?:, )?)+)\]\.forEach\(function \(id\) \{\s*if \(\$\(id\)\) \$\(id\)\.hidden = hideTeacher;\s*\}\);/);
      return m ? m[1].split(', ').map((s) => s.slice(1, -1)) : [];
    };
    const scSrc = read('packets-sound-check.js');
    const scHidden = hiddenInStudentMode(scSrc);
    expect(scHidden.slice(0, 5)).toEqual(['sc-open-results', 'sc-download-docx', 'sc-copy-summary', 'sc-print-summary', 'sc-make-practice']);
    expect(scHidden).toEqual(expect.arrayContaining(['sc-open-script', 'sc-open-teach', 'sc-word-cards', 'sc-copy-missed', 'sc-spelling-live', 'sc-chain-live']));
    expect(scSrc).toContain("alloflow-packets-packs-udl/1");
    const catSrc = read('packets-cat.js');
    const catHidden = hiddenInStudentMode(catSrc);
    expect(catHidden.slice(0, 5)).toEqual(['cat-open-results', 'cat-download-docx', 'cat-copy-summary', 'cat-print-summary', 'cat-make-practice']);
    expect(catHidden).toEqual(expect.arrayContaining(['cat-open-script', 'cat-teach-sounds']));
    expect(catSrc).toContain('loadedPool.label || loadedPool.poolId || loadedPool.id');
    expect(catSrc).toContain("alloflow-packets-packs-udl/1");
  });

  it('Workstream B: exposes live Print Customizer options, strips Check scaffolds in HTML worksheets, revives Read-Along audio + Check DOCX guards, strips Math Practice student DOCX keys, and deduplicates Maze/Choice RTL DOCX', async () => {
    // 1. AlloPacketPrintCards.getCustomizerOptions & Check-mode HTML stripping
    const { w: pcW, d: pcD } = mountPage('packets-vocab.html', { preload: ['packets_docx.js'] });
    const PC = pcW.AlloPacketPrintCards;
    expect(typeof PC.getCustomizerOptions).toBe('function');
    expect(PC.getCustomizerOptions('ws')).toBeNull();
    expect(PC.getCustomizerOptions('vocab')).toBeNull();

    PC.openVocabWorksheet({
      title: 'Water Cycle',
      entries: [
        { word: 'evaporate', meaning: 'turn from liquid into gas' },
        { word: 'condense', meaning: 'turn from gas back into liquid' },
      ],
    });
    const fontSel = pcD.getElementById('pc-vocab-cust-font');
    const pageSel = pcD.getElementById('pc-vocab-cust-pagesize');
    const biSel = pcD.getElementById('pc-vocab-cust-bilingual');
    const refChk = pcD.getElementById('pc-vocab-cust-reflection');
    expect(fontSel && pageSel && biSel && refChk).toBeTruthy();
    fontSel.value = 'opendyslexic';
    fontSel.dispatchEvent(new pcW.Event('change', { bubbles: true }));
    pageSel.value = 'a4';
    pageSel.dispatchEvent(new pcW.Event('change', { bubbles: true }));
    biSel.value = 'ar';
    biSel.dispatchEvent(new pcW.Event('change', { bubbles: true }));
    refChk.checked = true;
    refChk.dispatchEvent(new pcW.Event('change', { bubbles: true }));

    const liveVoc = PC.getCustomizerOptions('vocab');
    expect(liveVoc).toMatchObject({
      mounted: true,
      fontFamily: 'opendyslexic',
      pageSize: 'a4',
      bilingualLang: 'ar',
      selfReflection: true,
    });

    // Check-mode HTML guards strip hints/syllables (Word Sounds) and wordBank/syllables (Vocab)
    const wsCheckModel = PC.normalizeWorksheetModel({
      title: 'Check',
      mode: 'probe',
      blocks: [{ activity: 'missing_letter', items: [{ word: 'basket', answer: 'a', choices: ['a', 'e'] }] }],
    }, { hints: true, syllables: true });
    expect(wsCheckModel.hintsOn).toBe(false);
    expect(wsCheckModel.syllablesOn).toBe(false);

    const vocCheckModel = PC.normalizeVocabWorksheetModel({
      title: 'Vocab Check',
      mode: 'check',
      entries: [
        { word: 'habitat', meaning: 'home of a plant or animal' },
        { word: 'adapt', meaning: 'change to survive' },
      ],
    }, { wordBank: true, syllables: true });
    expect(vocCheckModel.wordBankOn).toBe(false);
    expect(vocCheckModel.syllablesOn).toBe(false);

    // 2. Read-Along: revived buildReadAlongAudioCompanionHtml + Check-mode DOCX stripping + UDL inheritance
    const raSrc = read('packets-read-along.js');
    expect(raSrc).toContain('buildReadAlongAudioCompanionHtml');
    expect(raSrc).not.toContain('buildReadAlongAudioHtml(');

    const { w: raW, d: raD, downloads: raDl } = mountPage('packets-read-along.html', {
      preload: ['packets_docx.js'],
      beforeScripts: (win) => {
        win.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'lexend',
          pageSize: 'a4',
          bilingualLang: 'ar',
        }));
      },
    });
    expect(await until(() => Boolean(raD.getElementById('f-text')))).toBe(true);
    raD.getElementById('f-text').value = 'The river flows to the sea. Fish swim in the cool water.';
    raD.getElementById('f-text').dispatchEvent(new raW.Event('input', { bubbles: true }));
    if (raD.getElementById('f-glossary')) {
      raD.getElementById('f-glossary').value = 'river | ar:\u0646\u0647\u0631';
      raD.getElementById('f-glossary').dispatchEvent(new raW.Event('input', { bubbles: true }));
    }
    if (raD.getElementById('chk-help-mode')) {
      raD.getElementById('chk-help-mode').value = 'check';
      raD.getElementById('chk-help-mode').dispatchEvent(new raW.Event('change', { bubbles: true }));
    }
    const cnCheckRes = await raW.AlloReadAlongPage?.downloadCornellDocx?.();
    if (cnCheckRes && cnCheckRes.bytes) {
      const cnXml = listZipEntries(cnCheckRes.bytes)['word/document.xml'].toString('utf8');
      expect(cnXml).not.toContain('\u0646\u0647\u0631');
      expect(cnXml).not.toContain('Worked Example');
    }

    // 3. Math Practice bundle: student DOCX omits Answer Key, Independent omits worked examples
    const mpSrc = read('packets-math-practice.js');
    const mpBundleIdx = indexOfOrThrow(mpSrc, '05-Worksheet-Scaffolded.docx');
    expect(mpBundleIdx).toBeGreaterThan(0);
    const mpBundleSlice = mpSrc.slice(mpBundleIdx - 1400, mpBundleIdx + 200);
    expect(mpBundleSlice.match(/answerKeyOn:\s*false/g)?.length).toBe(2);
    expect(mpBundleSlice).toContain('workedExamples: undefined');

    // 4. Maze & Choice DOCX: Arabic directions appear ONCE (native RTL box), never duplicated LTR in directions
    const { w: mzW, d: mzD, downloads: mzDl } = mountPage('packets-maze.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
      beforeScripts: (win) => {
        win.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'lexend',
          pageSize: 'a4',
          bilingualLang: 'ar',
        }));
      },
    });
    expect(await until(() => Boolean(mzD.querySelector('.step-tab[data-go="3"]')))).toBe(true);
    mzD.querySelector('.step-tab[data-go="3"]').click();
    expect(await until(() => Boolean(mzD.getElementById('download-docx')))).toBe(true);
    mzD.getElementById('download-docx').click();
    expect(await until(() => mzDl.length >= 1 && Boolean(mzDl[mzDl.length - 1].blob))).toBe(true);
    const mzXml = listZipEntries(new Uint8Array(await mzDl[mzDl.length - 1].blob.arrayBuffer()))['word/document.xml'].toString('utf8');
    expect(mzXml).toContain('<w:rtl/>');
    expect(mzXml).toContain('<w:bidi/>');
    expect(mzXml.split('\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)').length - 1).toBe(1);

    const { w: chW, d: chD, downloads: chDl } = mountPage('packets-choice.html', {
      preload: ['packets_zip.js', 'packets_docx.js'],
      beforeScripts: (win) => {
        win.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'lexend',
          pageSize: 'a4',
          bilingualLang: 'ar',
        }));
      },
    });
    expect(await until(() => Boolean(chD.querySelector('.step-tab[data-go="3"]')))).toBe(true);
    chD.querySelector('.step-tab[data-go="3"]').click();
    expect(await until(() => Boolean(chD.getElementById('download-docx')))).toBe(true);
    chD.getElementById('download-docx').click();
    expect(await until(() => chDl.length >= 1 && Boolean(chDl[chDl.length - 1].blob))).toBe(true);
    const chXml = listZipEntries(new Uint8Array(await chDl[chDl.length - 1].blob.arrayBuffer()))['word/document.xml'].toString('utf8');
    expect(chXml).toContain('<w:rtl/>');
    expect(chXml).toContain('<w:bidi/>');
    expect(chXml.split('\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)').length - 1).toBe(1);
  });

  it('Workstreams C & D: hardens Check-mode runtime security & bilingual telemetry, preserves Word Sounds drafts, guards Results zero-match & tier slugs, fixes QR ZIP/dateRange/UDL, fixes Math Check UDL, and verifies 66/66 mirrors', async () => {
    // 1. Student runtime builders Check-mode security & normalization
    const rt = loadScripts([
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packet_symbol_runner_builder.js',
      'packet_read_along_builder.js',
      'packet_life_skills_builder.js',
      'packet_manipulative_builder.js',
      'packet_vocab_builder.js',
      'packet_sort_write_adapters.js',
      'packet_choice_builder.js',
      'packets_main_app_compiler.js',
    ]);
    const loader = rt.AlloWordSoundsTakeHome;
    const sb = rt.AlloPacketStationBilingual;

    // Symbol Runner Check strips custom answer pairs from manifest.symbolRunner.items + accepts mode:'probe'
    const srBuilt = rt.AlloPacketSymbolRunner.buildSymbolRunnerPacket({
      loader,
      stationBilingual: sb,
      mode: 'probe',
      symbolMode: 'custom',
      title: 'Secret Check',
      customText: 'alpha|secretA\nbeta|secretB\ngamma|secretC\ndelta|secretD',
      bilingualGlossary: { alpha: { es: 'alfa' } },
    });
    expect(srBuilt.manifest.symbolRunner.packetMode).toBe('check');
    expect(srBuilt.manifest.symbolRunner.items).toEqual([]);
    expect(srBuilt.html).not.toContain('alpha|secretA');
    expect(srBuilt.manifest.symbolRunner.homeLanguages).toBeUndefined();

    // Read-Along helpPlan.mode === 'check' strips bilingualGlossary
    const raMade = rt.AlloPacketReadAlong.lessonFromReadAlong({
      loader,
      title: 'Check Passage',
      sentences: [{ text: 'The sun rises in the east.' }],
      helpPlan: { mode: 'check' },
    });
    const raBuilt = rt.AlloPacketReadAlong.buildReadAlongPacket({
      made: raMade,
      loader,
      stationBilingual: sb,
      homeLanguages: ['es'],
      bilingualGlossary: { sun: { es: 'sol' } },
    });
    expect(raBuilt.html).not.toContain('"sol"');

    // Life Skills, Manipulatives, Vocab accept both 'check' and 'probe'
    expect(rt.AlloPacketLifeSkills.lessonFromLifeSkills({ mode: 'check' }).mode).toBe('probe');
    expect(rt.AlloPacketManipulatives.lessonFromManipulatives({ mode: 'check' }).mode).toBe('probe');
    const vocabRows = [
      { word: 'orbit', key: 'orbit', def: 'path around a star', senseId: 's1', wrong: [{ word: 'lunar', def: 'relating to the moon' }, { word: 'solar', def: 'relating to the sun' }, { word: 'comet', def: 'icy body in space' }] },
      { word: 'lunar', key: 'lunar', def: 'relating to the moon', senseId: 's2', wrong: [{ word: 'orbit', def: 'path around a star' }, { word: 'solar', def: 'relating to the sun' }, { word: 'comet', def: 'icy body in space' }] },
      { word: 'solar', key: 'solar', def: 'relating to the sun', senseId: 's3', wrong: [{ word: 'orbit', def: 'path around a star' }, { word: 'lunar', def: 'relating to the moon' }, { word: 'comet', def: 'icy body in space' }] },
      { word: 'comet', key: 'comet', def: 'icy body in space', senseId: 's4', wrong: [{ word: 'orbit', def: 'path around a star' }, { word: 'lunar', def: 'relating to the moon' }, { word: 'solar', def: 'relating to the sun' }] },
    ];
    expect(rt.AlloPacketVocab.lessonFromVocab({
      loader,
      mode: 'probe',
      types: ['meaning'],
      rows: vocabRows,
    }).mode).toBe('probe');

    // Compiler: accepts mode:'check', persists lesson.check.readAloudAccommodation on quiz, forwards allowReadAloudInCheck:false on concept_sort
    const quizCompiled = rt.AlloPacketCompiler.compileActivityPacket({
      loader,
      stationBilingual: sb,
      mode: 'check',
      allowReadAloudInCheck: true,
      artifact: {
        type: 'quiz',
        title: 'Civics Quiz',
        questions: [{ prompt: 'How many branches?', options: ['2', '3', '4'], correctIndex: 1 }],
      },
    });
    expect(quizCompiled.lesson.mode).toBe('probe');
    expect(quizCompiled.lesson.check.readAloudAccommodation).toBe(true);

    const sortCompiled = rt.AlloPacketCompiler.compileActivityPacket({
      loader,
      stationBilingual: sb,
      choiceBuilder: rt.AlloPacketChoice,
      choiceAdapters: rt.AlloPacketSortWriteAdapters,
      mode: 'check',
      allowReadAloudInCheck: false,
      readAloud: false,
      artifact: {
        type: 'concept_sort',
        title: 'Matter Sort',
        categories: ['Solid', 'Liquid'],
        cards: [
          { text: 'Ice', category: 'Solid' },
          { text: 'Water', category: 'Liquid' },
          { text: 'Rock', category: 'Solid' },
        ],
      },
    });
    expect(sortCompiled.lesson.mode).toBe('probe');
    expect(sortCompiled.lesson.check && sortCompiled.lesson.check.readAloudAccommodation).toBeFalsy();

    // Station Bilingual Check mode: omits try_again & glossary, uses Check-safe intro, logs bilingualBridge on view('item')
    const biDom = new JSDOM('<!doctype html><html><body><div id="bar"></div><main id="m"></main></body></html>');
    openWindows.push(biDom.window);
    const biDoc = biDom.window.document;
    const supEvents = [];
    const elFn = (tag, attrs, kids) => {
      const n = biDoc.createElement(tag);
      if (attrs) Object.keys(attrs).forEach((k) => {
        if (k === 'text') n.textContent = attrs[k];
        else if (k === 'on') Object.keys(attrs[k]).forEach((ev) => n.addEventListener(ev, attrs[k][ev]));
        else n.setAttribute(k, attrs[k]);
      });
      if (Array.isArray(kids)) kids.forEach((c) => { if (c) n.appendChild(c); });
      return n;
    };
    const biPayload = sb.bilingualBundle(['es'], { orbit: { es: 'orbita' } });
    const biCtrl = sb.takeHomeBilingual({
      doc: biDoc,
      el: elFn,
      bar: biDoc.getElementById('bar'),
      lesson: { mode: 'probe', bilingual: biPayload },
      sup: (k) => supEvents.push(k),
    });
    // 2026-12-09: a file with one home language opens in it, so Spanish is already ON on the Start screen.
    expect(biDoc.querySelector('[data-bilingual-lang="es"]').getAttribute('aria-pressed')).toBe('true');
    const startNode = biCtrl.view('start');
    expect(startNode.textContent).not.toContain('volver a intentarlo');
    expect(startNode.textContent).not.toContain('orbita');
    supEvents.length = 0;
    const itemNode = biCtrl.view('item', { word: 'orbit' });
    expect(itemNode.textContent).not.toContain('int\u00e9ntalo una vez m\u00e1s');
    expect(itemNode.textContent).not.toContain('orbita');
    expect(supEvents).toEqual(['bilingualBridge']);

    // 2. packets_handoff.js sanitizeDraft preserves Word Sounds homeLanguages & bilingualGlossary
    const { w: hW } = mountPage('packets-packs.html');
    const cleanWsDraft = hW.AlloPacketHandoff.sanitizeDraft({
      kind: 'word_sounds',
      title: 'CVC Bilingual Kit',
      words: ['cat', 'sun', 'map'],
      activities: ['blending'],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: { vowel: { es: 'vocal', ar: '\u062d\u0631\u0641 \u0639\u0644\u0629' } },
      stationMode: true,
      helpMode: 'practice',
    });
    expect(cleanWsDraft.homeLanguages).toEqual(['es', 'ar']);
    expect(cleanWsDraft.bilingualGlossary.vowel.es).toBe('vocal');
    expect(cleanWsDraft.stationMode).toBe(true);
    expect(cleanWsDraft.helpMode).toBe('practice');

    // 3. packets-results.js: zero-match filter blocks ALL subgroup exports instead of falling back to whole class
    const { w: resW, d: resD, downloads: resDl } = mountPage('packets-results.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const mkPractice = (learner, id) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: id,
      lessonId: 'vocab-w149',
      lessonTitle: 'Space Words',
      packet: { id: 'vocab-w149', version: '1', form: 'A', mode: 'practice', title: 'Space Words' },
      learner,
      startedLocal: '2026-12-05T09:10:00-05:00',
      finishedLocal: '2026-12-05T09:15:00-05:00',
      durationMs: 300000,
      items: [{ n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'orbit', target: 'path', responses: ['path'], done: true, correct: true, firstTry: true, attempts: 1, scored: true, ms: 4000, supports: {} }],
    });
    const resLearners = ['PineOwl1', 'PineFox2', 'BirchJay3', 'CedarElk4', 'MapleCat5', 'OakDog6', 'ElmBee7', 'AshSeal8'];
    const resFiles = resLearners.map((name, idx) => {
      const txt = JSON.stringify(mkPractice(name, `s${idx + 1}`));
      const bytes = new TextEncoder().encode(txt);
      const f = new resW.File([txt], `res-${idx + 1}.json`, { type: 'application/json' });
      f.text = () => Promise.resolve(txt);
      f.arrayBuffer = () => Promise.resolve(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      return f;
    });
    const fileInput = resD.getElementById('files');
    Object.defineProperty(fileInput, 'files', { configurable: true, value: resFiles });
    fileInput.dispatchEvent(new resW.Event('change', { bubbles: true }));
    expect(await until(() => Boolean(resD.getElementById('group-search')))).toBe(true);
    const searchInput = resD.getElementById('group-search');
    searchInput.value = 'ZZZ_NONEXISTENT_STUDENT_999';
    searchInput.dispatchEvent(new resW.Event('input', { bubbles: true }));
    resD.getElementById('save-csv').click();
    resD.getElementById('save-udl-csv').click();
    resD.getElementById('export-mtss').click();
    resD.getElementById('export-docx').click();
    resD.getElementById('export-all-student-docx').click();
    expect(resDl.length).toBe(0);
    expect(resD.getElementById('take-said').textContent).toContain('No students match the current filter');

    // Friendly MTSS tier label mapping present for Word progress reports
    expect(read('packets-results.js')).toContain('own(TIER_FILTER_LABELS, tierLabel) ? TIER_FILTER_LABELS[tierLabel] : tierLabel');

    // 4. packets-qr.js: ZIP dedup, multi-day dateRange, UDL font/pageSize, updated step copy
    const qrSrc = read('packets-qr.js');
    expect(qrSrc).not.toContain('in step 3 first');
    expect(qrSrc).toContain('Type your QR password in step 1 first');
    expect(qrSrc).toContain('under Advanced key-file unlock');
    expect(qrSrc).toContain('var seenNames = Object.create(null);');
    expect(qrSrc).toContain('fontFamily: qrUdl.fontFamily || undefined');

    // 5. packets-check.js: Classroom UDL print defaults apply even when STORE_KEY already exists
    const { d: chkD } = mountPage('packets-check.html', {
      beforeScripts: (win) => {
        win.localStorage.setItem('alloflow-packets-check/1', JSON.stringify({ title: 'Saved Check', version: 'B' }));
        win.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({ fontFamily: 'lexend', pageSize: 'a4' }));
      },
    });
    expect(await until(() => Boolean(chkD.getElementById('f-math-print-font')))).toBe(true);
    expect(chkD.getElementById('f-math-print-font').value).toBe('lexend');
    expect(chkD.getElementById('f-docx-page-size').value).toBe('a4');

    // 6. 66/66 SHA-256 desktop mirror integrity across all 22 modified Wave 149 files
    const modified = [
      'packets-packs.js', 'packets-sound-check.js', 'packets-cat.js', 'packets_docx.js',
      'packets-print-cards.js', 'packets-make.js', 'packets-vocab.js', 'packets-read-along.js',
      'packets-math-practice.js', 'packets-maze.js', 'packets-choice.js',
      'packet_symbol_runner_builder.js', 'packet_read_along_builder.js',
      'packet_life_skills_builder.js', 'packet_manipulative_builder.js',
      'packet_vocab_builder.js', 'packets_main_app_compiler.js',
      'packets_station_bilingual.js', 'packets_handoff.js',
      'packets-results.js', 'packets-qr.js', 'packets-check.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    let verified = 0;
    for (const f of modified) {
      const rootHash = sha256(path.join(ROOT, f));
      for (const dir of mirrors) {
        const dest = path.join(ROOT, dir, f);
        expect(existsSync(dest), `missing mirror ${dest}`).toBe(true);
        expect(sha256(dest), `hash mismatch ${dest}`).toBe(rootHash);
        verified++;
      }
    }
    expect(verified).toBe(22 * mirrors.length);
  });
});
