/**
 * Wave 23: Zero-dependency Messy-PDF Heuristics unit tests.
 */
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const H = require('../desktop/mcp/messy_pdf_heuristics.cjs');

describe('Wave 23: messy_pdf_heuristics.cjs', () => {
  it('repairs faux-bold stacked runs and spaced-letter kerning while preserving weekday rows and Snellen charts', () => {
    expect(H.repairKerningAndFauxBold('BBBB EEEE LLLL')).toBe('B E L');
    expect(H.repairKerningAndFauxBold('BBBBELLLL')).toBe('BEL');
    expect(H.repairKerningAndFauxBold('D E E R I N G H I G H')).toBe('DEERINGHIGH');
    expect(H.repairKerningAndFauxBold('N S B A C o d e: IIJ')).toBe('NSBA Code: IIJ');
    expect(H.repairKerningAndFauxBold('I n c i d e n t L i f e C y c l e')).toBe('IncidentLifeCycle');
    // Calendar weekday rows preserved
    expect(H.repairKerningAndFauxBold('M T W T F')).toBe('M T W T F');
    expect(H.repairKerningAndFauxBold('S M T W T F S')).toBe('S M T W T F S');
    // Snellen eye chart lines preserved by default
    expect(H.repairKerningAndFauxBold('L P E D\nP E C F D\nE D F C Z P')).toBe('L P E D\nP E C F D\nE D F C Z P');
  });

  it('detects flattened Board policy headings and metadata without altering text', () => {
    const lines = [
      'NEPN/NSBA CODE: KFD',
      'COMMUNITY USE OF SCHOOL FACILITIES',
      'The primary function of school facilities is to serve students.',
      'A. Priority Order of School Facilities Use',
      'I. General Provisions',
      'Adopted: February 6, 1984',
      'Legal Reference: 20-A MRSA 1001',
    ];
    const h = H.detectPolicyHeadings(lines);
    expect(h.map((x) => x.kind)).toEqual([
      'code',
      'all_caps_title',
      'section_letter',
      'section_roman',
      'metadata',
      'metadata',
    ]);
    expect(h[0].text).toBe('NEPN/NSBA CODE: KFD');
  });

  it('normalizes tables for PDF/UA (removes decorative empty tables, fills empty td with &#160;) and injects figure CSS idempotently', () => {
    const raw = '<html><head><title>T</title></head><body><table><tr><td> </td><td>&nbsp;</td></tr></table><table><tr><th scope="col">A</th><th scope="col">B</th></tr><tr><td>1</td><td></td></tr><tr><td class="n">   </td><td>2</td></tr></table></body></html>';
    const res = H.normalizeTableForPdfUa(raw);
    expect(res.removedEmptyTables).toBe(1);
    expect(res.filledEmptyCells).toBe(2);
    expect(res.html).toContain('<td>&#160;</td>');
    expect(res.html).toContain('<td class="n">&#160;</td>');

    const withCss = H.ensureFigureSinglePageCss(res.html);
    expect(withCss).toContain('max-height:7.2in');
    expect(withCss).toContain('break-inside:avoid');
    expect(H.ensureFigureSinglePageCss(withCss)).toBe(withCss);
  });

  it('classifies broken CID/CMap streams, pure-image scans, kerning-garbled layers, and clean born-digital PDFs', () => {
    const cid = H.detectGarbledOrScannedPdf('\x00\x02\x01\x03\x04\x05abc\x00\x02\x01', 0, 4);
    expect(cid.kind).toBe('broken_cmap_cid');
    expect(cid.needsOcr).toBe(true);
    expect(cid.recommendedRoute).toBe('ocr_or_vision');

    const cidTok = H.detectGarbledOrScannedPdf('(cid:12)(cid:15)(cid:18)(cid:21)(cid:22) text', 0, 2);
    expect(cidTok.kind).toBe('broken_cmap_cid');

    const scan = H.detectGarbledOrScannedPdf('  ', 7, 7);
    expect(scan.kind).toBe('scanned_image_pdf');
    expect(scan.needsOcr).toBe(true);

    const kern = H.detectGarbledOrScannedPdf(Array(12).fill('D E E R I N G').join(' '), 0, 1);
    expect(kern.kind).toBe('kerning_garbled_text_layer');
    expect(kern.needsDeKerning).toBe(true);

    const ok = H.detectGarbledOrScannedPdf('This is a clean born-digital policy document with full searchable text across the page.', 0, 1);
    expect(ok.kind).toBe('born_digital_text');
    expect(ok.needsOcr).toBe(false);

    // Multiline stacked calendar/Snellen rows must NOT merge across newlines into a false spaced run
    const stackedRows = 'M T W T F\nS M T W T F S\nL P E D\nP E C F D\nE D F C Z P';
    const stacked = H.detectGarbledOrScannedPdf(stackedRows, 0, 1);
    expect(stacked.spacedHits).toBe(0);
    expect(stacked.needsDeKerning).toBe(false);
    expect(stacked.kind).toBe('born_digital_text');
  });
});
