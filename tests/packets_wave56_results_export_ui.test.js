// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const docx = require('../packets_docx.js');
const zipLib = require('../packets_zip.js');

function parseStoreZip(bytes) {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const dec = new TextDecoder('utf-8');
  const entries = {};
  let off = 0;
  while (off + 30 <= buf.length && view.getUint32(off, true) === 0x04034b50) {
    const compSize = view.getUint32(off + 18, true);
    const nameLen = view.getUint16(off + 26, true);
    const extraLen = view.getUint16(off + 28, true);
    const name = dec.decode(buf.subarray(off + 30, off + 30 + nameLen));
    const dataStart = off + 30 + nameLen + extraLen;
    entries[name] = buf.subarray(dataStart, dataStart + compSize);
    off = dataStart + compSize;
  }
  return entries;
}

function readXmlParts(res) {
  const files = parseStoreZip(res.bytes);
  const dec = new TextDecoder('utf-8');
  return {
    files,
    docXml: dec.decode(files['word/document.xml']),
    stylesXml: dec.decode(files['word/styles.xml']),
  };
}

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

function bootResultsPage(extraScripts = []) {
  const dom = new JSDOM(read('packets-results.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-results.html',
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  if (w.crypto) {
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  }
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.URL.createObjectURL = () => 'blob:mock-url';
  w.URL.revokeObjectURL = () => {};
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  for (const extra of extraScripts) {
    w.eval(read(extra));
  }
  return { w, d };
}

async function loadSamplesOnPage(w, d) {
  d.getElementById('samples').click();
  for (let i = 0; i < 80 && d.getElementById('state-results').hidden && d.getElementById('state-check').hidden; i++) {
    await new Promise((r) => setTimeout(r, 15));
  }
  if (!d.getElementById('state-check').hidden) {
    d.getElementById('show-results').click();
  }
}

describe('Wave 56: IEP & Family Conference .docx Export Options on packets-results.html/.js', () => {
  it('renders #f-report-font, #f-report-page-size, and #f-report-lang inside #take-more-exports with unchanged script count', () => {
    const { d } = bootResultsPage();

    // Unchanged script count (exactly 5 static <script src> tags)
    // 2026-12-14: six since 47369aed58 added packets_station_bilingual.js; 2026-12-21: seven since packets_studio_helpers.js
    // was added (the page says "seven scripts"; the list is pinned by tests/packets_results_page.test.js). packets_docx.js stays on demand.
    expect([...d.querySelectorAll('script')].map((s) => s.getAttribute('src'))).toEqual([
      'packets-page.js', 'packets_handoff.js', 'packets_station_bilingual.js', 'packets_results_reader.js', 'packets_followup.js', 'packets_studio_helpers.js', 'packets-results.js',
    ]);

    const fold = d.getElementById('take-more-exports');
    expect(fold).toBeTruthy();

    const fontEl = d.getElementById('f-report-font');
    const pageEl = d.getElementById('f-report-page-size');
    const langEl = d.getElementById('f-report-lang');
    expect(fontEl && fontEl.closest('#take-more-exports')).toBe(fold);
    expect(pageEl && pageEl.closest('#take-more-exports')).toBe(fold);
    expect(langEl && langEl.closest('#take-more-exports')).toBe(fold);

    // Every select has a matching label
    expect(d.querySelector('label[for="f-report-font"]')?.textContent.trim()).toBe('Print font');
    expect(d.querySelector('label[for="f-report-page-size"]')?.textContent.trim()).toBe('Page size');
    expect(d.querySelector('label[for="f-report-lang"]')?.textContent.trim()).toBe('Family summary language');

    // Exact option values and defaults
    expect([...fontEl.options].map((o) => o.value)).toEqual(['arial', 'lexend', 'atkinson', 'opendyslexic', 'andika']);
    expect(fontEl.value).toBe('arial');

    expect([...pageEl.options].map((o) => o.value)).toEqual(['letter', 'a4']);
    expect(pageEl.value).toBe('letter');

    // 2026-12-01 Wave 69: unified 10-language family summary selector (added so, ht, sw, fa).
    // 2026-12-09: + Lingala, Kinyarwanda, Kirundi, Pashto (their family-summary text is in every table now).
    // 2026-12-14: + Ukrainian, Russian, Hindi, Bengali, Urdu, Nepali, Korean, Tagalog (311a3ff572). As on 12-09, a
    // language is offered only with its text: each code has an entry in the preview table and in the .docx table.
    const offered = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
    expect([...langEl.options].map((o) => o.value)).toEqual(['', ...offered]);
    const tableKeys = (file, name) => {
      const src = read(file);
      const at = src.indexOf('var ' + name + ' = {');
      expect(at, name).toBeGreaterThan(-1);
      return [...src.slice(at, indexOfOrThrow(src, '\n  };', { from: at })).matchAll(/\n\s+([a-z]{2}): \{/g)].map((m) => m[1]);
    };
    expect(tableKeys('packets-results.js', 'REPORT_FAMILY_PREVIEW')).toEqual(offered);
    expect(tableKeys('packets_docx.js', 'FAMILY_SUMMARY_COPY')).toEqual(offered);
    expect(langEl.value).toBe('');

    // Positioned above #export-docx and #export-student-docx
    const exportBtn = d.getElementById('export-docx');
    const studentBtn = d.getElementById('export-student-docx');
    expect(exportBtn && studentBtn).toBeTruthy();
    expect(langEl.compareDocumentPosition(exportBtn) & 4).toBeTruthy();
    expect(langEl.compareDocumentPosition(studentBtn) & 4).toBeTruthy();
  });

  it('forwards fontFamily, pageSize, familyLang, and bilingualLang from UI controls into both #export-docx and #export-student-docx', async () => {
    const { w, d } = bootResultsPage(['packets_zip.js', 'packets_docx.js']);
    await loadSamplesOnPage(w, d);

    const calls = [];
    const origBuild = w.AlloPacketDocx.buildProgressReportDocx;
    const origDownload = w.AlloPacketDocx.downloadDocx;
    w.AlloPacketDocx.buildProgressReportDocx = function (modelArg, optsArg) {
      const built = origBuild(modelArg, optsArg);
      calls.push({ model: modelArg, opts: optsArg, built });
      return built;
    };
    w.AlloPacketDocx.downloadDocx = function () { return true; };

    try {
      // 1. Default values preserve Arial, US Letter, and English-only (no bilingual callout)
      d.getElementById('export-docx').click();
      await new Promise((r) => setTimeout(r, 25));
      expect(calls).toHaveLength(1);
      expect(calls[0].opts.fontFamily).toBe('arial');
      expect(calls[0].opts.pageSize).toBe('letter');
      expect(calls[0].opts.familyLang).toBe('');
      expect(calls[0].opts.bilingualLang).toBe('');
      const defXml = readXmlParts(calls[0].built);
      expect(defXml.docXml).toContain('<w:pgSz w:w="12240" w:h="15840"/>');
      expect(defXml.stylesXml).toContain('w:ascii="Arial"');
      expect(defXml.docXml).not.toContain('Family Summary /');

      // 2. Class progress report with OpenDyslexic + A4 + Spanish
      d.getElementById('f-report-font').value = 'opendyslexic';
      d.getElementById('f-report-page-size').value = 'a4';
      d.getElementById('f-report-lang').value = 'es';
      d.getElementById('export-docx').click();
      await new Promise((r) => setTimeout(r, 25));

      expect(calls).toHaveLength(2);
      expect(calls[1].model.fontFamily).toBe('opendyslexic');
      expect(calls[1].model.pageSize).toBe('a4');
      expect(calls[1].model.familyLang).toBe('es');
      expect(calls[1].model.bilingualLang).toBe('es');
      expect(calls[1].opts.fontFamily).toBe('opendyslexic');
      expect(calls[1].opts.pageSize).toBe('a4');
      expect(calls[1].opts.familyLang).toBe('es');
      expect(calls[1].opts.bilingualLang).toBe('es');

      const classXml = readXmlParts(calls[1].built);
      expect(classXml.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
      expect(classXml.stylesXml).toContain('w:ascii="OpenDyslexic"');
      expect(classXml.docXml).toContain('Family Summary / Resumen para la familia');

      // 3. Single-student conference handout with Atkinson Hyperlegible + A4 + Arabic (RTL)
      const learnerRadio = d.querySelector('input[name="view"][value="learner"]');
      learnerRadio.checked = true;
      learnerRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
      d.getElementById('f-report-font').value = 'atkinson';
      d.getElementById('f-report-page-size').value = 'a4';
      d.getElementById('f-report-lang').value = 'ar';
      d.getElementById('export-student-docx').click();
      await new Promise((r) => setTimeout(r, 25));

      expect(calls).toHaveLength(3);
      expect(calls[2].opts.singleStudent).toBe(true);
      expect(calls[2].model.fontFamily).toBe('atkinson');
      expect(calls[2].model.pageSize).toBe('a4');
      expect(calls[2].model.familyLang).toBe('ar');
      expect(calls[2].model.bilingualLang).toBe('ar');
      expect(calls[2].opts.fontFamily).toBe('atkinson');
      expect(calls[2].opts.pageSize).toBe('a4');
      expect(calls[2].opts.familyLang).toBe('ar');
      expect(calls[2].opts.bilingualLang).toBe('ar');

      const stuXml = readXmlParts(calls[2].built);
      expect(stuXml.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
      expect(stuXml.stylesXml).toContain('w:ascii="Atkinson Hyperlegible"');
      expect(stuXml.docXml).toContain('<w:bidi/>');
      expect(stuXml.docXml).toContain('<w:rtl/>');
      expect(stuXml.docXml).toContain('ملخص للعائلة');
    } finally {
      w.AlloPacketDocx.buildProgressReportDocx = origBuild;
      w.AlloPacketDocx.downloadDocx = origDownload;
    }
  });
});

describe('Wave 56: Curated Offline Bilingual Family Summary Callout in buildProgressReportDocx', () => {
  const sampleReportModel = {
    title: 'Class & Student Progress Report',
    generatedDate: 'Nov 26, 2026',
    dateRange: 'Oct 6 to Oct 27, 2026',
    summary: { students: 1, files: 2, avgPercent: 85 },
    rows: [
      {
        learner: 'BlueHeron7',
        title: 'Short vowels',
        activity: 'Find Sounds, Blend Sounds',
        date: 'Oct 27, 2026',
        scoreText: '88% (7/8)',
        percent: 88,
      },
    ],
    studentFocus: [
      {
        learner: 'BlueHeron7',
        strengths: ['Consistent first-try accuracy on CVC blends'],
        missedItems: [{ word: 'mud', count: 1, wrong: 'o' }],
        goals: [{ measure: 'Math Fluency', target: '20 DCPM', date: 'by Dec 15, 2026' }],
      },
    ],
  };

  const languages = [
    { code: 'es', heading: 'Family Summary / Resumen para la familia', phrase: 'no una calificación ni una etiqueta', rtl: false },
    { code: 'fr', heading: 'Family Summary / Résumé pour la famille', phrase: 'pas une note ni une étiquette', rtl: false },
    { code: 'zh', heading: 'Family Summary / 家庭摘要', phrase: '不是成绩单或标签', rtl: false },
    { code: 'ar', heading: 'ملخص للعائلة', phrase: 'وليس درجة أو تصنيفًا للطالب', rtl: true },
    { code: 'vi', heading: 'Family Summary / Tóm tắt dành cho gia đình', phrase: 'không phải điểm số hay sự đánh giá gắn nhãn', rtl: false },
    { code: 'pt', heading: 'Family Summary / Resumo para a família', phrase: 'não uma nota nem um rótulo', rtl: false },
  ];

  languages.forEach(({ code, heading, phrase, rtl }) => {
    it(`generates valid OOXML .docx with curated monochrome ${code} Family Summary callout for both class and single-student reports`, () => {
      // Class report via opts.familyLang + OpenDyslexic + A4
      const classRes = docx.buildProgressReportDocx(sampleReportModel, {
        zip: zipLib,
        fontFamily: 'opendyslexic',
        pageSize: 'a4',
        familyLang: code,
      });
      const classXml = readXmlParts(classRes);
      expect(classXml.files['[Content_Types].xml']).toBeDefined();
      expect(classXml.files['word/document.xml']).toBeDefined();
      expect(classXml.files['word/styles.xml']).toBeDefined();
      expect(classXml.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
      expect(classXml.stylesXml).toContain('w:ascii="OpenDyslexic"');
      expect(classXml.docXml).toContain(heading);
      expect(classXml.docXml).toContain(phrase);
      if (rtl) {
        expect(classXml.docXml).toContain('<w:bidi/>');
        expect(classXml.docXml).toContain('<w:rtl/>');
        expect(classXml.docXml).toContain('<w:jc w:val="right"/>');
      } else {
        expect(classXml.docXml).not.toContain('<w:bidi/>');
      }

      // Single-student conference handout via opts.bilingualLang + Atkinson Hyperlegible + Letter
      const stuRes = docx.buildProgressReportDocx(
        Object.assign({ singleStudent: true, studentName: 'BlueHeron7' }, sampleReportModel),
        {
          zip: zipLib,
          fontFamily: 'atkinson',
          pageSize: 'letter',
          bilingualLang: code,
        }
      );
      const stuXml = readXmlParts(stuRes);
      expect(stuXml.docXml).toContain('<w:pgSz w:w="12240" w:h="15840"/>');
      expect(stuXml.stylesXml).toContain('w:ascii="Atkinson Hyperlegible"');
      expect(stuXml.docXml).toContain(heading);
      expect(stuXml.docXml).toContain(phrase);
      if (rtl) {
        expect(stuXml.docXml).toContain('<w:bidi/>');
        expect(stuXml.docXml).toContain('<w:rtl/>');
      }
    });
  });

  it('omits the bilingual Family Summary callout cleanly when familyLang is empty or omitted', () => {
    const classXml = readXmlParts(docx.buildProgressReportDocx(sampleReportModel, {
      zip: zipLib,
      fontFamily: 'arial',
      pageSize: 'letter',
      familyLang: '',
      bilingualLang: '',
    }));
    expect(classXml.docXml).toContain('<w:pgSz w:w="12240" w:h="15840"/>');
    expect(classXml.stylesXml).toContain('w:ascii="Arial"');
    expect(classXml.docXml).not.toContain('Family Summary');
    expect(classXml.docXml).not.toContain('Resumen para la familia');
    expect(classXml.docXml).not.toContain('<w:bidi/>');

    const stuXml = readXmlParts(docx.buildProgressReportDocx(
      Object.assign({ singleStudent: true, studentName: 'BlueHeron7' }, sampleReportModel),
      { zip: zipLib, familyLang: '' }
    ));
    expect(stuXml.docXml).not.toContain('Family Summary');
    expect(stuXml.docXml).not.toContain('<w:bidi/>');
  });

  it('supports model.familyLang directly as well as opts.familyLang', () => {
    const res = docx.buildProgressReportDocx(
      Object.assign({ familyLang: 'pt', fontFamily: 'andika', pageSize: 'a4' }, sampleReportModel),
      { zip: zipLib }
    );
    const { docXml, stylesXml } = readXmlParts(res);
    expect(docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(stylesXml).toContain('w:ascii="Andika"');
    expect(docXml).toContain('Family Summary / Resumo para a família');
  });

  it('contains zero raw http(s):// or //domain.tld URLs in all owned source files', () => {
    const owned = ['packets-results.html', 'packets-results.js', 'packets_docx.js'];
    for (const file of owned) {
      const src = read(file);
      expect(src, file + ' raw http(s) URL').not.toMatch(/https?:\/\//i);
      expect(src, file + ' protocol-relative URL').not.toMatch(/(?:^|[\s"'(=])\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
    }
  });
});
