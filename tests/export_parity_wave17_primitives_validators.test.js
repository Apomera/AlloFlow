import { describe, it, expect, vi, beforeAll } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { loadAlloModule } from './setup.js';

const ROOT = path.resolve(__dirname, '..');

function assertWellFormedXml(xmlStr, label) {
  expect(typeof xmlStr, `${label} must be a string`).toBe('string');
  expect(xmlStr.trim().length, `${label} must be non-empty`).toBeGreaterThan(0);
  const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
  const err = doc.querySelector('parsererror');
  expect(err ? err.textContent : null, `${label} XML parse error`).toBeNull();
  return doc;
}

describe('Wave 17 — Canonical AlloExportPrimitives, CI Hygiene Gate & Structural Format Validators', () => {
  let primitives;

  beforeAll(() => {
    loadAlloModule('utils_pure_module.js');
    primitives = window.AlloExportPrimitives;
  });

  it('registers frozen canonical window.AlloExportPrimitives and UtilsPure.ExportPrimitives', () => {
    expect(primitives).toBeTruthy();
    expect(Object.isFrozen(primitives)).toBe(true);
    expect(window.AlloModules.UtilsPure.ExportPrimitives).toBe(primitives);
    for (const fn of [
      'escHtml',
      'csvCell',
      'buildCsv',
      'bcp47AndDir',
      'sanitizeFilename',
      'copyTextWithFallback',
      'downloadBlobSafe',
      'buildSafePrintHtml',
      'openSafePrintHtml',
    ]) {
      expect(typeof primitives[fn], `missing ${fn}`).toBe('function');
    }
  });

  it('neutralizes all CSV formula injection payloads while preserving finite numbers and RFC 4180 quoting', () => {
    const payloads = [
      '=SUM(A1:A2)',
      '+cmd|"/c calc"!A0',
      '-2+3+cmd',
      '@SUM(1+1)',
      '|/bin/sh',
      '  =HYPERLINK("http://evil")',
      '\u00A0=1+1',
      '\uFEFF=1+1',
      '\v=1+1',
      '\f+1+1',
      '\tfoo',
      '\rfoo',
      '\nfoo',
    ];
    for (const p of payloads) {
      const cell = primitives.csvCell(p);
      expect(cell.startsWith('"\''), `payload ${JSON.stringify(p)} should be apostrophe-prefixed, got ${cell}`).toBe(true);
    }
    expect(primitives.csvCell(-42.5)).toBe('"-42.5"');
    expect(primitives.csvCell('-42.5')).toBe('"-42.5"');
    expect(primitives.csvCell('She said "hi"')).toBe('"She said ""hi"""');

    const csv = primitives.buildCsv([['Name', 'Formula'], ['Ada', '=1+1']]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toBe('\uFEFF"Name","Formula"\r\n"Ada","\'=1+1"\r\n');
    expect(primitives.buildCsv([['A']], { bom: false })).toBe('"A"\r\n');
  });

  it('validates BCP-47 language tags, RTL directionality, and filename sanitization', () => {
    expect(primitives.bcp47AndDir('es-MX')).toEqual({ lang: 'es-MX', dir: 'ltr', isRtl: false, attrs: 'lang="es-MX"' });
    expect(primitives.bcp47AndDir('ar-SA')).toEqual({ lang: 'ar-SA', dir: 'rtl', isRtl: true, attrs: 'lang="ar-SA" dir="rtl"' });
    expect(primitives.bcp47AndDir('he')).toEqual({ lang: 'he', dir: 'rtl', isRtl: true, attrs: 'lang="he" dir="rtl"' });
    expect(primitives.bcp47AndDir('en" onload="alert(1)')).toEqual({ lang: 'en', dir: 'ltr', isRtl: false, attrs: 'lang="en"' });

    expect(primitives.sanitizeFilename('../../evil:file*name?.csv')).toBe('evil-file-name-.csv');
    expect(primitives.sanitizeFilename('   ', 'fallback.txt')).toBe('fallback.txt');
  });

  it('builds strict-CSP light-mode printable HTML and falls back to Blob download when popups are blocked', () => {
    const html = primitives.buildSafePrintHtml({
      lang: 'fa',
      title: '<script>alert(1)</script>Report',
      bodyHtml: '<h1>Summary</h1><p>Body</p>',
    });
    expect(html).toContain('<html lang="fa" dir="rtl">');
    expect(html).toContain("object-src 'none';");
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).toContain('color-scheme:light');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;Report');
    expect(html).toContain('<main><h1>Summary</h1><p>Body</p></main>');

    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-print-url');
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      const res = primitives.openSafePrintHtml(html, 'report.html');
      expect(res).toEqual({ mode: 'download', ok: true });
      expect(clickSpy).toHaveBeenCalledTimes(1);
    } finally {
      openSpy.mockRestore();
      clickSpy.mockRestore();
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it('falls back to execCommand copy when navigator.clipboard is unavailable or rejects', async () => {
    const origExec = document.execCommand;
    document.execCommand = vi.fn(() => true);
    const origAlloCopy = window.alloCopyText;
    delete window.alloCopyText;
    try {
      const ok = await primitives.copyTextWithFallback('Hello clipboard');
      expect(ok).toBe(true);
      expect(document.execCommand).toHaveBeenCalledWith('copy');
    } finally {
      document.execCommand = origExec;
      if (origAlloCopy !== undefined) window.alloCopyText = origAlloCopy;
    }
  });

  it('passes the static CI export hygiene gate across the entire production codebase with 0 violations', () => {
    const output = execFileSync(process.execPath, [path.join(ROOT, 'dev-tools', 'check_export_hygiene.cjs')], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    expect(output).toContain('[export-hygiene] PASS');
    expect(output).toContain('0 hygiene violations');
  }, 120_000); // 2026-12-15: runs check_export_hygiene.cjs over the whole tree: ~10 s idle, 35-66 s on a busy machine.

  it('validates real DOCX ZIP package structure and well-formed OOXML from packets_docx.js', async () => {
    const docxApi = require(path.join(ROOT, 'packets_docx.js'));
    const res = docxApi.buildGeneralHandoutDocx({
      title: 'Water Cycle Investigation',
      subtitle: 'Grade 5 Science',
      directions: 'Read each section carefully & answer in complete sentences.',
      sections: [
        { heading: 'Evaporation', body: 'Heat energy turns liquid water into water vapor.' },
        { heading: 'Condensation', body: 'Cooling vapor forms droplets in clouds.' },
      ],
    });
    const bytes = res && res.bytes;
    expect(bytes).toBeInstanceOf(Uint8Array);
    // ZIP local file header magic: PK\x03\x04
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    expect(bytes[2]).toBe(0x03);
    expect(bytes[3]).toBe(0x04);

    const zip = await JSZip.loadAsync(bytes);
    for (const required of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml']) {
      expect(zip.file(required), `missing DOCX entry ${required}`).toBeTruthy();
    }
    assertWellFormedXml(await zip.file('[Content_Types].xml').async('string'), '[Content_Types].xml');
    assertWellFormedXml(await zip.file('_rels/.rels').async('string'), '_rels/.rels');
    const docXml = await zip.file('word/document.xml').async('string');
    const parsed = assertWellFormedXml(docXml, 'word/document.xml');
    expect(parsed.documentElement.localName).toBe('document');
    expect(docXml).toContain('Water Cycle Investigation');
    expect(docXml).toContain('Evaporation');
  });

  it('validates real RFC 5545 ICS calendar and formula-safe CSV exports from sped_timelines', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sped_timelines_source.jsx'), 'utf8');
    const { spedIcs, spedCsv } = new Function(sliceBetween(src, 'const SPED_TYPES =', 'function SpedTimelinesPanel', { file: 'sped_timelines_source.jsx' }) + '\nreturn { spedIcs, spedCsv };')();
    expect(typeof spedIcs).toBe('function');
    const ics = spedIcs([
      {
        id: 'case-1',
        codename: 'Student A',
        type: 'annual_iep',
        provider: 'Ms. Lee, SLP; Room 4',
        dueDate: '2026-12-20',
      },
    ], '2026-12-06');
    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('VERSION:2.0\r\n');
    expect(ics).toContain('BEGIN:VEVENT\r\n');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261220\r\n');
    expect(ics).toContain('END:VEVENT\r\n');
    expect(ics).toContain('END:VCALENDAR');
    // Escaped comma & semicolon per RFC 5545
    expect(ics).toContain('Provider: Ms. Lee\\, SLP\\; Room 4');
    // CSV formula neutralization check
    const csv = spedCsv([{ id: 'c2', code: '=CMD()', provider: '+SUM(1,2)', type: 'annual_iep', dueDate: '2026-12-20' }], '2026-12-06');
    expect(csv).toContain("'=CMD()");
    expect(csv).toContain("'+SUM(1,2)");
  });

  it('validates real WebVTT caption format from whiteboard/whiteboard.html', () => {
    const src = fs.readFileSync(path.join(ROOT, 'whiteboard/whiteboard.html'), 'utf8');
    const { buildVtt } = new Function('E', sliceBetween(src, '  var REC_W = 1280, REC_H = 720;', '  var recordBusy = false;', { file: 'whiteboard/whiteboard.html' }) + '\nreturn { buildVtt };')({ convertToExcalidrawElements: (s) => s });
    const vtt = buildVtt([
      { start: 0, end: 2.5, text: 'Step 1: Draw the base rectangle.' },
      { start: 2.5, end: 5.25, text: 'Step 2: Label width and height.' },
    ]);
    expect(vtt.startsWith('WEBVTT')).toBe(true);
    expect(vtt).toMatch(/00:00:00\.000 --> 00:00:02\.500/);
    expect(vtt).toMatch(/00:00:02\.500 --> 00:00:05\.250/);
    expect(vtt).toContain('Step 1: Draw the base rectangle.');
  });

  it('validates real QTI 1.2 XML & IMS manifest export from export_module.js', async () => {
    loadAlloModule('export_module.js');
    expect(typeof window.AlloModules.createExport).toBe('function');
    let capturedBlob = null;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    const origJSZip = window.JSZip;
    window.JSZip = JSZip;
    URL.createObjectURL = vi.fn((blob) => { capturedBlob = blob; return 'blob:qti-test'; });
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      const escapeXml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
      const exp = window.AlloModules.createExport({
        liveRef: {
          current: {
            sourceTopic: 'Photosynthesis',
            addToast: () => {},
            t: (_k, fb) => fb || _k,
            selectedLanguage: 'English',
            outputLanguage: 'English',
            inputText: 'Photosynthesis converts light energy into chemical energy.',
            history: [],
            generatedContent: null,
          },
        },
        warnLog: () => {},
        debugLog: () => {},
        escapeXml,
        generateUUID: () => 'qti-uuid-1234',
      });
      await exp.handleExportQTI({
        generatedContent: {
          type: 'quiz',
          title: 'Photosynthesis Quick Check',
          data: {
            questions: [
              {
                question: 'What energy source drives photosynthesis?',
                options: ['Sunlight', 'Sound', 'Magnetism', 'Gravity'],
                correctIndex: 0,
                explanation: 'Chloroplasts absorb sunlight.',
              },
            ],
          },
        },
      });
      expect(capturedBlob).toBeTruthy();
      const buf = new Uint8Array(await capturedBlob.arrayBuffer());
      // Either a QTI ZIP package or standalone QTI XML
      if (buf[0] === 0x50 && buf[1] === 0x4b) {
        const zip = await JSZip.loadAsync(buf);
        const xmlFiles = Object.keys(zip.files).filter((n) => n.endsWith('.xml'));
        expect(xmlFiles.length).toBeGreaterThan(0);
        for (const xf of xmlFiles) {
          assertWellFormedXml(await zip.file(xf).async('string'), xf);
        }
      } else {
        const xml = new TextDecoder().decode(buf);
        assertWellFormedXml(xml, 'qti.xml');
      }
    } finally {
      clickSpy.mockRestore();
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
      window.JSZip = origJSZip;
    }
  });
});
