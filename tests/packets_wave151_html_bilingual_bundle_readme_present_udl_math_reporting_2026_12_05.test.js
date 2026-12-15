// @vitest-environment jsdom
// Wave 151 (2026-12-05):
// - Workstream A: Monochrome .ws-bilingual-box RTL banners across all 5 remaining printable HTML makers
//   (Math Practice, Timed Math Check, Read-Along, AAC, Playlist Passport with Wave 143 Check-only guard),
//   Andika font support in Math Practice, bilingualLang UDL reading in AAC/SEL/Math Check,
//   STEM Lab & CER selfReflection toggle + DOCX support, General Handout DOCX selfReflection dedup,
//   and Symbol Runner DOCX glossary/worked examples even when includeRan is false + selfReflection.
// - Workstream B: Concise 00-README.txt across all 15 Classroom Bundles, Symbol Runner bundle RAN/CCC HTML,
//   Compile lazy AlloPacketZip race fix, Present-Export HTML UDL forwarding across all 8 sheet builders,
//   and Print-Cards Audio Companion & Scoring Sheet HTML/DOCX font/pageSize forwarding.
// - Workstream C: Timed Math Check collapsed paper-score recorder (Open in Add Up Results, 10-language summary copy,
//   Word conference report .docx) + rotating batch Teacher-Form-Key.csv, Results #group-tabs roving tabindex +
//   Home/End + aria-controls, Literacy CBM privacy copy & f-lit-form UDL seeding, and 78/78 SHA-256 desktop mirrors.
import { describe, expect, it, afterEach } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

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

function parseStoreZip(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const out = {};
  let pos = 0;
  while (pos + 30 <= u8.length) {
    const sig = view.getUint32(pos, true);
    if (sig !== 0x04034b50) break;
    const compSize = view.getUint32(pos + 18, true);
    const nameLen = view.getUint16(pos + 26, true);
    const extraLen = view.getUint16(pos + 28, true);
    const name = new TextDecoder('utf-8').decode(u8.subarray(pos + 30, pos + 30 + nameLen));
    const dataStart = pos + 30 + nameLen + extraLen;
    out[name] = u8.slice(dataStart, dataStart + compSize);
    pos = dataStart + compSize;
  }
  return out;
}

function readDocxXml(bytes) {
  const entries = parseStoreZip(bytes);
  const dec = new TextDecoder('utf-8');
  return {
    docXml: entries['word/document.xml'] ? dec.decode(entries['word/document.xml']) : '',
    stylesXml: entries['word/styles.xml'] ? dec.decode(entries['word/styles.xml']) : '',
  };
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
  const skipSet = new Set(opts.skipScripts || []);
  const dom = new JSDOM(html, {
    url: opts.url || `https://packets.test/${htmlFile}`,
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

  const blobs = new Map();
  let blobSeq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = `blob:w151-${++blobSeq}`;
    blobs.set(u, blob);
    return u;
  };
  w.URL.revokeObjectURL = () => {};

  const downloads = [];
  const origClick = w.HTMLAnchorElement.prototype.click;
  w.HTMLAnchorElement.prototype.click = function () {
    const href = this.getAttribute('href') || '';
    const dl = this.getAttribute('download') || '';
    if (dl && blobs.has(href)) {
      downloads.push({ name: dl, blob: blobs.get(href) });
      return;
    }
    if (origClick) return origClick.call(this);
  };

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
    return Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve('') });
  };

  // Support lazy script loading inside JSDOM
  const origAppend = w.Node.prototype.appendChild;
  w.Node.prototype.appendChild = function (child) {
    const res = origAppend.call(this, child);
    if (child && child.tagName === 'SCRIPT' && child.getAttribute('src')) {
      const src = child.getAttribute('src').split('?')[0];
      if (existsSync(path.join(ROOT, src))) {
        queueMicrotask(() => {
          try {
            w.eval(read(src));
            child.dispatchEvent(new w.Event('load'));
          } catch (_) {
            child.dispatchEvent(new w.Event('error'));
          }
        });
      }
    }
    return res;
  };

  if (opts.beforeScripts) opts.beforeScripts(w, d);
  for (const s of [...scripts, ...(opts.extraScripts || [])]) {
    if (skipSet.has(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded'));
  return { w, d, downloads };
}

async function blobBytes(blob) {
  if (typeof blob.arrayBuffer === 'function') return new Uint8Array(await blob.arrayBuffer());
  return await new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(new Uint8Array(fr.result));
    fr.onerror = reject;
    fr.readAsArrayBuffer(blob);
  });
}

describe('Wave 151: HTML Bilingual Banners, Bundle README, Present UDL & Timed Math Check Reporting', () => {
  it('Workstream A: renders RTL .ws-bilingual-box on all 5 remaining printable HTML makers, Andika in Math Practice, STEM selfReflection, and DOCX fixes', async () => {
    // 1. Shared helper renderBilingualDirectionsHtml + Wave 143 playlist Check-only contract
    const sb = loadScripts(['packets_handoff.js', 'packets_zip.js', 'packets_docx.js']);
    const arMathBanner = sb.AlloPacketHandoff.renderBilingualDirectionsHtml('ar', 'math');
    expect(arMathBanner).toContain('class="ws-bilingual-box"');
    expect(arMathBanner).toContain('lang="ar"');
    expect(arMathBanner).toContain('dir="rtl"');
    expect(arMathBanner).not.toContain('style="');
    expect(sb.AlloPacketHandoff.renderBilingualDirectionsHtml('ar', 'playlist', { allCheck: false })).toContain('dir="rtl"');
    expect(sb.AlloPacketHandoff.renderBilingualDirectionsHtml('ar', 'playlist', { allCheck: true })).toBe('');

    // 2. Math Practice: Andika option, no downgrade to Lexend, and .ws-bilingual-box in HTML
    const mp = mountPage('packets-math-practice.html', {
      beforeScripts: (w) => {
        w.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'andika',
          pageSize: 'a4',
          form: 'B',
          bilingualLang: 'ar',
        }));
      },
    });
    expect(mp.d.getElementById('f-ws-font').value).toBe('andika');
    const mpHtml = mp.w.AlloMathWorksheet.buildMathWorksheetHtml({
      title: 'Multiplication Facts',
      facts: [{ a: 6, b: 7, op: 'mul' }, { a: 8, b: 4, op: 'mul' }],
      fontFamily: 'andika',
      pageSize: 'a4',
      homeLanguages: ['ar'],
    });
    expect(mpHtml).toContain('data-font="andika"');
    expect(mpHtml).toContain("'Andika'");
    expect(mpHtml).toContain('class="ws-bilingual-box"');
    expect(mpHtml).toContain('lang="ar" dir="rtl"');
    expect(mpHtml).toContain('data-bilingual-lang="ar"');

    // 3. Timed Math Check: reads bilingualLang from shared UDL and renders .ws-bilingual-box in Student paper HTML (not Teacher Key)
    const chk = mountPage('packets-check.html', {
      beforeScripts: (w) => {
        w.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'lexend',
          pageSize: 'a4',
          bilingualLang: 'ar',
        }));
      },
    });
    const mc1 = chk.d.querySelector('input[name="check"][value="math_computation"]');
    mc1.checked = true;
    mc1.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    chk.d.getElementById('next-1').click();
    const g1 = chk.d.querySelector('input[name="grade"][value="2"]');
    g1.checked = true;
    g1.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    chk.d.getElementById('next-2').click();
    await until(() => !chk.d.getElementById('download-bundle').hidden, 4000);
    chk.d.getElementById('download-bundle').click();
    await until(() => chk.downloads.length >= 1, 4000);
    const chkZip = parseStoreZip(await blobBytes(chk.downloads[0].blob));
    const dec = new TextDecoder('utf-8');
    const chkPaperHtml = dec.decode(chkZip['02-Math-Check-Paper.html']);
    const chkKeyHtml = dec.decode(chkZip['03-Math-Check-Teacher-Key.html']);
    expect(chkPaperHtml).toContain('class="ws-bilingual-box"');
    expect(chkPaperHtml).toContain('lang="ar" dir="rtl"');
    expect(chkPaperHtml).toContain('data-bilingual-lang="ar"');
    expect(chkKeyHtml).not.toContain('class="ws-bilingual-box"');

    // 4. Read-Along: buildReadAlongWorksheetHtml emits .ws-bilingual-box, font, pageSize, selfReflection & Check suppression
    const ra = mountPage('packets-read-along.html');
    const raPracticeHtml = ra.w.AlloReadAlongWorksheet.buildReadAlongWorksheetHtml({
      title: 'Solar System',
      sentences: [{ text: 'Planets orbit the sun.' }],
      fontFamily: 'andika',
      pageSize: 'a4',
      homeLanguages: ['fa'],
      bilingualGlossary: { orbit: { fa: 'مدار' } },
      selfReflection: true,
      mode: 'practice',
    });
    expect(raPracticeHtml).toContain('class="ws-bilingual-box"');
    expect(raPracticeHtml).toContain('lang="fa" dir="rtl"');
    expect(raPracticeHtml).toContain('data-font="andika"');
    expect(raPracticeHtml).toContain('data-page-size="a4"');
    expect(raPracticeHtml).toContain('@page{size:A4;margin:12mm}');
    expect(raPracticeHtml).toContain('data-self-reflection="true"');
    expect(raPracticeHtml).toContain('data-paper-glossary="1"');

    const raCheckHtml = ra.w.AlloReadAlongWorksheet.buildReadAlongWorksheetHtml({
      title: 'Solar System Check',
      sentences: [{ text: 'Planets orbit the sun.' }],
      homeLanguages: ['fa'],
      bilingualGlossary: { orbit: { fa: 'مدار' } },
      mode: 'probe',
    });
    expect(raCheckHtml).toContain('class="ws-bilingual-box"');
    expect(raCheckHtml).not.toContain('data-paper-glossary="1"');
    expect(raCheckHtml).not.toContain('data-paper-examples="1"');

    // 5. AAC & SEL: read bilingualLang from shared UDL + AAC renders .ws-bilingual-box RTL
    const aac = mountPage('packets-aac.html', {
      beforeScripts: (w) => {
        w.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'andika',
          pageSize: 'a4',
          bilingualLang: 'fa',
        }));
      },
    });
    const aacHtml = aac.w.AlloPacketAacMaker.buildPrintableAacHtml();
    expect(aacHtml).toContain('class="ws-bilingual-box"');
    expect(aacHtml).toContain('lang="fa" dir="rtl"');
    expect(aacHtml).toContain('data-bilingual-lang="fa"');

    const sel = mountPage('packets-sel.html', {
      beforeScripts: (w) => {
        w.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'lexend',
          pageSize: 'a4',
          bilingualLang: 'ar',
        }));
      },
    });
    const selHtml = sel.w.AlloPacketSelMaker.buildPrintableSelHtml();
    expect(selHtml).toContain('class="ws-bilingual-box"');
    expect(selHtml).toContain('lang="ar" dir="rtl"');

    // 6. Playlist Passport: renders .ws-bilingual-box for Practice playlists, omits for Check-only playlists (Wave 143 contract)
    const pl = mountPage('packets-playlist.html');
    const plPracticeHtml = pl.w.AlloPlaylistPrint.buildPrintablePassportHtml(
      { stages: [{ id: 's1', label: 'Warm-up', activity: 'vocab_meaning', mode: 'practice', itemCount: 4 }] },
      { homeLanguages: ['ar'] },
    );
    expect(plPracticeHtml).toContain('class="ws-bilingual-box"');
    expect(plPracticeHtml).toContain('lang="ar" dir="rtl"');

    const plCheckOnlyHtml = pl.w.AlloPlaylistPrint.buildPrintablePassportHtml(
      { stages: [{ id: 's1', label: 'Maze Check', activity: 'maze_reading', mode: 'probe', itemCount: 8 }] },
      { homeLanguages: ['ar'] },
    );
    expect(plCheckOnlyHtml).not.toContain('class="ws-bilingual-box"');

    // 7. STEM Lab: selfReflection checkbox flows into printable HTML, DOCX payload, CER HTML, and CER DOCX args
    const stem = mountPage('packets-stem-lab.html');
    const refChk = stem.d.getElementById('f-ws-reflection');
    expect(refChk).toBeTruthy();
    refChk.checked = true;
    refChk.dispatchEvent(new stem.w.Event('change'));
    expect(stem.w.AlloStemLabPrint.buildPrintableHtml()).toContain('data-self-reflection="true"');
    expect(stem.w.AlloStemLabPrint.buildDocxPayload().selfReflection).toBe(true);
    expect(stem.w.AlloStemLabPrint.buildStemCerReportHtml()).toContain('data-self-reflection="true"');
    expect(stem.w.AlloStemLabPrint.buildStemCerPayload().selfReflection).toBe(true);

    // 8. DOCX: buildGeneralHandoutDocx deduplicates self-reflection; buildSymbolRunnerDocx emits glossary/examples when !includeRan + selfReflection
    const genAuto = sb.AlloPacketDocx.buildGeneralHandoutDocx({
      title: 'Lab Sheet',
      sections: [{ heading: 'Tasks', type: 'checklist', items: ['Step 1'] }],
      selfReflection: true,
    }, { zip: sb.AlloPacketZip });
    const genAutoXml = readDocxXml(genAuto.bytes).docXml;
    expect((genAutoXml.match(/How did this feel\?/g) || []).length).toBe(1);

    const genManual = sb.AlloPacketDocx.buildGeneralHandoutDocx({
      title: 'Lab Sheet Manual',
      sections: [
        { heading: 'Tasks', type: 'checklist', items: ['Step 1'] },
        { heading: 'How did this feel?', type: 'checklist', items: ['Felt great'] },
      ],
      selfReflection: true,
    }, { zip: sb.AlloPacketZip });
    const genManualXml = readDocxXml(genManual.bytes).docXml;
    expect((genManualXml.match(/How did this feel\?/g) || []).length).toBe(1);

    const srNoRanPractice = sb.AlloPacketDocx.buildSymbolRunnerDocx({
      title: 'Prefix Fluency',
      mode: 'practice',
      includeRan: false,
      includeFlashcards: false,
      includeCcc: true,
      items: [{ display: 're-', answer: 'again' }],
      bilingualGlossary: { again: { es: 'otra vez' } },
      workedExamples: [{ label: 'Prefix tip', text: 're- means again (reread = read again).' }],
      selfReflection: true,
    }, { zip: sb.AlloPacketZip });
    const srNoRanXml = readDocxXml(srNoRanPractice.bytes).docXml;
    expect(srNoRanXml).toContain('otra vez');
    expect(srNoRanXml).toContain('Worked Example Reference (Practice)');
    expect(srNoRanXml).toContain('How did this feel?');

    const srNoRanCheck = sb.AlloPacketDocx.buildSymbolRunnerDocx({
      title: 'Prefix Check',
      mode: 'probe',
      includeRan: false,
      includeFlashcards: false,
      includeCcc: true,
      items: [{ display: 're-', answer: 'again' }],
      bilingualGlossary: { again: { es: 'otra vez' } },
      workedExamples: [{ label: 'Prefix tip', text: 're- means again.' }],
    }, { zip: sb.AlloPacketZip });
    const srNoRanCheckXml = readDocxXml(srNoRanCheck.bytes).docXml;
    expect(srNoRanCheckXml).not.toContain('otra vez');
    expect(srNoRanCheckXml).not.toContain('Worked Example Reference');
  });

  it('Workstream B: emits 00-README.txt across all 15 bundles, RAN/CCC in Symbol Runner, fixes Compile lazy zipLib, and forwards UDL in Present-Export & Print-Cards', async () => {
    const dec = new TextDecoder('utf-8');

    // 1. Verify all 15 #download-bundle makers call buildBundleReadme + add 00-README.txt
    const all15BundleMakers = [
      'packets-aac.js', 'packets-check.js', 'packets-choice.js', 'packets-compile.js',
      'packets-life-skills.js', 'packets-make.js', 'packets-manipulatives.js', 'packets-math-practice.js',
      'packets-maze.js', 'packets-playlist.js', 'packets-read-along.js', 'packets-sel.js',
      'packets-stem-lab.js', 'packets-symbol-runner.js', 'packets-vocab.js',
    ];
    for (const file of all15BundleMakers) {
      const src = read(file);
      expect(src, `${file} must build 00-README.txt`).toContain('00-README.txt');
      expect(src, `${file} must call buildBundleReadme`).toContain('buildBundleReadme');
    }

    // 2. Symbol Runner live Classroom Bundle: includes 00-README.txt + 04-RAN-Matrix.html + 05-Cover-Copy-Compare.html alongside 01/02/03
    const sr = mountPage('packets-symbol-runner.html', { extraScripts: ['packets_docx.js'] });
    await sr.w.AlloPacketsSymbolRunner.downloadClassroomBundle();
    await until(() => sr.downloads.length >= 1, 4000);
    const srZip = parseStoreZip(await blobBytes(sr.downloads[0].blob));
    expect(Object.keys(srZip).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Symbol-Cards-Printable.html',
      '03-Symbol-Runner-Editable.docx',
      '04-RAN-Matrix.html',
      '05-Cover-Copy-Compare.html',
      // 2026-12-14: a Practice bundle also carries the Direct Instruction teacher script (fa4ff5a8f9,
      // packets-symbol-runner.js `wantScript && scriptHtml`); the README names it as a teacher-only file.
      '06-Teacher-Script.html',
    ]);
    const srReadme = dec.decode(srZip['00-README.txt']);
    expect(srReadme).toContain('ALLOFLOW PACKETS');
    expect(srReadme).toContain('04-RAN-Matrix.html');
    expect(srReadme).toContain('05-Cover-Copy-Compare.html');
    expect(srReadme).toContain('06-Teacher-Script.html');
    expect(dec.decode(srZip['06-Teacher-Script.html'])).toMatch(/^<!doctype html>/i);
    expect(dec.decode(srZip['04-RAN-Matrix.html'])).toContain('<!doctype html>');
    expect(dec.decode(srZip['05-Cover-Copy-Compare.html'])).toContain('<!doctype html>');

    // 3. Compile lazy AlloPacketZip race fix: skip packets_zip.js at initial load, verify downloadClassroomBundle still succeeds via ensureDocxTools() + includes 00-README.txt
    const cmp = mountPage('packets-compile.html', { skipScripts: ['packets_zip.js'] });
    expect(cmp.w.AlloPacketZip).toBeUndefined();
    const ta = cmp.d.getElementById('f-json');
    ta.value = JSON.stringify({
      type: 'quiz',
      title: 'Lazy Zip Quiz',
      questions: [
        { prompt: '2 + 2 = ?', choices: ['3', '4', '5'], answer: 1 },
        { prompt: '5 - 3 = ?', choices: ['1', '2', '3'], answer: 1 },
      ],
    });
    ta.dispatchEvent(new cmp.w.Event('input'));
    cmp.d.getElementById('next-1').click();
    cmp.d.getElementById('next-2').click();
    const okBundle = await cmp.w.AlloCompilePrint.downloadClassroomBundle();
    expect(okBundle).toBe(true);
    expect(cmp.downloads.length).toBeGreaterThanOrEqual(1);
    const cmpZip = parseStoreZip(await blobBytes(cmp.downloads[0].blob));
    expect(cmpZip['00-README.txt']).toBeTruthy();
    expect(cmpZip['01-Interactive-Packet.html']).toBeTruthy();
    expect(cmpZip['04-Worksheet-Editable.docx']).toBeTruthy();
    expect(dec.decode(cmpZip['00-README.txt'])).toContain('Lazy Zip Quiz');

    // 4. Present-Export: all 8 printable HTML sheet builders forward fontFamily, pageSize, bilingualLang (RTL), and selfReflection
    const pe = mountPage('packets-present-export.html', {
      beforeScripts: (w) => {
        w.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'andika',
          pageSize: 'a4',
          bilingualLang: 'ar',
          selfReflection: true,
        }));
      },
    });
    const samplePack = {
      title: 'Ocean Words',
      language: 'en',
      items: [
        { word: 'coral', def: 'a hard sea reef built by tiny animals', sentence: 'Fish live near the coral.' },
        { word: 'tide', def: 'the regular rise and fall of ocean water', sentence: 'The tide came in at noon.' },
      ],
    };
    const sheetMethods = [
      'buildFlashcardsHtml', 'buildFrayerHtml', 'buildSortingCardsHtml', 'buildWorksheetHtml',
      'buildWordSoundsWorksheetHtml', 'buildBingoHtml', 'buildLoopGameHtml', 'buildWordWallHtml',
    ];
    for (const method of sheetMethods) {
      const html = pe.w.AlloPacketsPresentExport[method](samplePack);
      expect(html, `${method} font`).toContain('data-font="andika"');
      expect(html, `${method} pageSize`).toContain('data-page-size="a4"');
      expect(html, `${method} @page A4`).toContain('@page{size:A4;margin:12mm}');
      expect(html, `${method} RTL bilingual box`).toContain('class="ws-bilingual-box"');
      expect(html, `${method} RTL dir`).toContain('lang="ar" dir="rtl"');
      expect(html, `${method} selfReflection`).toContain('data-self-reflection="true"');
    }

    // 5. Print-Cards: Scoring Sheet HTML & Audio Companion HTML honor fontFamily & pageSize
    const pc = loadScripts(['packets_handoff.js', 'packets-print-cards.js']);
    const wsInput = {
      title: 'Short A Words',
      words: ['cat', 'map'],
      activities: ['blending'],
      audioClips: { 'word:cat': 'data:audio/mpeg;base64,SUQz', 'word:map': 'data:audio/mpeg;base64,SUQz' },
    };
    const scoreHtml = pc.AlloPacketPrintCards.buildWordSoundsScoringSheetHtml(wsInput, { fontFamily: 'lexend', pageSize: 'a4' });
    expect(scoreHtml).toContain('data-font="lexend"');
    expect(scoreHtml).toContain('data-page-size="a4"');
    expect(scoreHtml).toContain('@page{size:A4;margin:12mm}');
    expect(scoreHtml).toContain('Lexend');

    const audioHtml = pc.AlloPacketPrintCards.buildWordSoundsAudioCompanionHtml(wsInput, { fontFamily: 'andika', pageSize: 'a4' });
    expect(audioHtml).toContain('data-font="andika"');
    expect(audioHtml).toContain('data-page-size="a4"');
    expect(audioHtml).toContain('@page{size:A4;margin:12mm}');
    expect(audioHtml).toContain('Andika');
  });

  it('Workstream C: Timed Math Check paper reporting + rotating Teacher-Form-Key.csv, Results roving tabindex, Literacy CBM copy/form seed, and 78/78 SHA-256 mirrors', async () => {
    const dec = new TextDecoder('utf-8');

    // 1. Timed Math Check: rotating batch Teacher-Form-Key.csv + collapsed paper-score recorder
    const chk = mountPage('packets-check.html', {
      beforeScripts: (w) => {
        w.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'lexend',
          pageSize: 'a4',
          bilingualLang: 'ar',
        }));
      },
    });
    const mc2 = chk.d.querySelector('input[name="check"][value="math_computation"]');
    mc2.checked = true;
    mc2.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    chk.d.getElementById('next-1').click();
    const g2 = chk.d.querySelector('input[name="grade"][value="2"]');
    g2.checked = true;
    g2.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    chk.d.getElementById('next-2').click();
    await until(() => !chk.d.getElementById('paper-score-fold').hidden, 4000);

    // Paper-score fold starts collapsed (uncluttered UI)
    const psFold = chk.d.getElementById('paper-score-fold');
    expect(psFold.open).toBe(false);

    // Rotating batch ZIP includes Teacher-Form-Key.csv with formula-injection protection
    const batchTa = chk.d.getElementById('f-batch-names');
    batchTa.value = 'BlueHeron7\nRedFox2\nGreenOwl9';
    batchTa.dispatchEvent(new chk.w.Event('input'));
    const rotBox = chk.d.getElementById('f-batch-rotate');
    rotBox.checked = true;
    rotBox.dispatchEvent(new chk.w.Event('change'));
    chk.d.getElementById('batch-make').click();
    await until(() => chk.downloads.length >= 1, 4000);
    const batchZip = parseStoreZip(await blobBytes(chk.downloads[0].blob));
    expect(batchZip['Teacher-Form-Key.csv']).toBeTruthy();
    const keyCsv = dec.decode(batchZip['Teacher-Form-Key.csv']);
    expect(keyCsv).toContain('Student,Form,File');
    expect(keyCsv).toContain('BlueHeron7,A,');
    expect(keyCsv).toContain('RedFox2,B,');
    expect(keyCsv).toContain('GreenOwl9,C,');

    // Paper-score recorder: copy 10-language summary, hand off to Add Up Results, and generate conference .docx
    chk.d.getElementById('f-ps-learner').value = 'BlueHeron7';
    chk.d.getElementById('f-ps-correct').value = '14';
    chk.d.getElementById('f-ps-attempted').value = '16';
    chk.d.getElementById('f-ps-digits').value = '28';
    chk.d.getElementById('f-ps-seconds').value = '120';
    chk.d.getElementById('f-ps-lang').value = 'ar';
    chk.d.getElementById('f-ps-correct').dispatchEvent(new chk.w.Event('input'));
    expect(chk.d.getElementById('ps-preview').textContent).toContain('14 of 16 attempted (88% accuracy)');
    expect(chk.d.getElementById('ps-preview').textContent).toContain('28 digits correct');

    let copiedText = '';
    Object.defineProperty(chk.w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { copiedText = t; return Promise.resolve(); } },
    });
    chk.d.getElementById('ps-copy-summary').click();
    await until(() => copiedText.length > 0, 2000);
    expect(copiedText).toContain('BlueHeron7');
    expect(copiedText).toContain('28 digits correct');
    expect(copiedText).toContain('ملخص للعائلة');

    let handed = null;
    chk.w.AlloPacketHandoff.redirect = (fileObj, href, hash) => {
      handed = { fileObj, href, hash };
      return Promise.resolve();
    };
    chk.d.getElementById('ps-open-results').click();
    await until(() => !!handed, 2000);
    expect(handed.href).toBe('packets-results.html');
    expect(handed.hash).toBe('#import-results');
    const handedJson = JSON.parse(dec.decode(new Uint8Array(handed.fileObj.bytes)));
    expect(handedJson.kind).toBe('alloflow-take-home-result');
    expect(handedJson.schemaVersion).toBe(3);
    expect(handedJson.learner).toBe('BlueHeron7');
    expect(handedJson.score.itemsCorrect).toBe(14);
    expect(handedJson.score.digitsCorrect).toBe(28);

    const dlBeforeDocx = chk.downloads.length;
    chk.d.getElementById('ps-download-docx').click();
    await until(() => chk.downloads.length > dlBeforeDocx, 3000);
    const confDocx = readDocxXml(await blobBytes(chk.downloads[chk.downloads.length - 1].blob));
    expect(confDocx.docXml).toContain('BlueHeron7');
    expect(confDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(confDocx.stylesXml).toContain('w:ascii="Lexend"');

    // 2. Results #group-tabs: roving tabindex, aria-controls, and Home/End/Arrow keyboard navigation
    const res = mountPage('packets-results.html');
    const makeResSession = (id, learner) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: id,
      lessonId: 'maze-w151',
      lessonTitle: 'Reading Check',
      learner,
      startedLocal: '2026-12-05T10:00:00-05:00',
      finishedLocal: '2026-12-05T10:02:00-05:00',
      durationMs: 120000,
      packet: { id: 'p1', version: '1', form: 'A', mode: 'probe', title: 'Reading Check' },
      items: [{ n: 1, itemId: 'i1', activity: 'maze_reading', word: 'sun', target: 'sun', responses: ['sun'], done: true, correct: true, firstTry: true, attempts: 1, scored: true, ms: 2000, supports: {} }],
    });
    const mkResFile = (id, learner, name) => {
      const txt = JSON.stringify(makeResSession(id, learner));
      const bytes = new TextEncoder().encode(txt);
      const f = new res.w.File([txt], name, { type: 'application/json' });
      f.text = () => Promise.resolve(txt);
      f.arrayBuffer = () => Promise.resolve(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      return f;
    };
    const fileInput = res.d.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [mkResFile('w151-tab-1', 'Alex', 'alex.json'), mkResFile('w151-tab-2', 'Sam', 'sam.json')],
    });
    fileInput.dispatchEvent(new res.w.Event('change', { bubbles: true }));
    expect(await until(() => res.d.getElementById('group-tabs').getAttribute('data-wired') === '1', 4000)).toBe(true);

    const tabs = [...res.d.querySelectorAll('#group-tabs [role="tab"]')];
    expect(tabs.length).toBe(4);
    expect(tabs.every((b) => b.getAttribute('aria-controls') === 'view-group')).toBe(true);
    expect(tabs.map((b) => b.tabIndex)).toEqual([0, -1, -1, -1]);

    tabs[0].focus();
    tabs[0].dispatchEvent(new res.w.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(tabs.map((b) => b.tabIndex)).toEqual([-1, -1, -1, 0]);
    expect(tabs[3].getAttribute('aria-selected')).toBe('true');
    expect(res.d.getElementById('view-group').getAttribute('data-group-tab')).toBe('all');

    tabs[3].dispatchEvent(new res.w.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(tabs.map((b) => b.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(res.d.getElementById('view-group').getAttribute('data-group-tab')).toBe('overview');

    // 3. Literacy CBM: privacy copy reflects mute-chime localStorage pref & f-lit-form seeds from shared UDL
    const cbm = mountPage('packets-literacy-cbm.html', {
      beforeScripts: (w) => {
        w.localStorage.setItem('alloflow-packets-packs-udl/1', JSON.stringify({
          fontFamily: 'andika',
          pageSize: 'a4',
          form: 'B',
        }));
      },
    });
    expect(cbm.d.getElementById('f-lit-form').value).toBe('B');
    expect(cbm.d.getElementById('f-lit-font').value).toBe('andika');
    expect(cbm.d.getElementById('f-lit-page-size').value).toBe('a4');
    const cbmPrivacy = cbm.d.getElementById('about-page').textContent;
    expect(cbmPrivacy).toContain('mute-chime preference');
    expect(cbmPrivacy).toContain('never stored in browser storage');

    // 4. 100% SHA-256 desktop mirror parity across all 26 modified deliverables (78 copies)
    const modifiedFiles = [
      'packets_handoff.js', 'packets_docx.js', 'packets-aac.js', 'packets-check.js', 'packets-choice.js',
      'packets-compile.js', 'packets-life-skills.js', 'packets-literacy-cbm.js', 'packets-make.js',
      'packets-manipulatives.js', 'packets-math-practice.js', 'packets-maze.js', 'packets-playlist.js',
      'packets-present-export.js', 'packets-print-cards.js', 'packets-read-along.js', 'packets-results.js',
      'packets-sel.js', 'packets-stem-lab.js', 'packets-symbol-runner.js', 'packets-vocab.js',
      'packets-check.html', 'packets-literacy-cbm.html', 'packets-math-practice.html',
      'packets-results.html', 'packets-stem-lab.html',
    ];
    const mirrorDirs = presentCopies([
      path.join(ROOT, 'desktop', 'web-app', 'public'),
      path.join(ROOT, 'desktop', 'web-app', 'build'),
      path.join(ROOT, 'desktop', 'app-build'),
    ]);
    let verified = 0;
    for (const file of modifiedFiles) {
      const rootHash = sha256(path.join(ROOT, file));
      for (const dir of mirrorDirs) {
        const dest = path.join(dir, file);
        expect(existsSync(dest), `Missing mirror ${dest}`).toBe(true);
        expect(sha256(dest), `SHA-256 mismatch on ${dest}`).toBe(rootHash);
        verified++;
      }
    }
    expect(verified).toBe(modifiedFiles.length * mirrorDirs.length);
  });
});
