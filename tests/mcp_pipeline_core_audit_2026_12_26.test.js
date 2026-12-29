// Comprehensive regression tests for Phase 2 MCPB Pipeline Core Deep Audit (2026-12-26).
// Covers every P0/P1 fix landed across desktop/mcp/* (Pipeline Core) and remediation_modules/pipeline/*.

import { describe, it, expect, beforeAll } from 'vitest';
import { createRequire } from 'module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

const { generateAccessibleFillableFormHtml } = require('../desktop/mcp/remediation_fillable_form.cjs');
const udlBar = require('../desktop/mcp/remediation_udl_reader_bar.cjs');
const activeSanitizer = require('../desktop/mcp/remediation_active_content_sanitizer.cjs');
const { carryCorrectionsOntoReading } = require('../desktop/mcp/scan_reading_corrections.cjs');
const { validateTraineddataBuffer } = require('../desktop/mcp/ocr_tessdata_manager.cjs');
const messyRescue = require('../desktop/mcp/messy_pdf_auto_rescue.cjs');
const messyHeuristics = require('../desktop/mcp/messy_pdf_heuristics.cjs');
const { extractXlsxWorkbookToSemanticHtml } = require('../desktop/mcp/xlsx_ooxml_extractor.cjs');
const ocrRouting = require('../desktop/mcp/ocr_routing_policy.cjs');
const { repairAccessibleHtmlStructure } = require('../desktop/mcp/driver_html_transforms.cjs');
const { stitchRemediatedHtmlSections, polishAccessibleHtml } = require('../desktop/mcp/accessible_html_edit.cjs');
const providerTransport = require('../desktop/mcp/driver_provider_transport.cjs');
const googleIntake = require('../desktop/mcp/remediation_google_intake.cjs');
const headlessDriver = require('../desktop/mcp/remediation_headless_driver.cjs');
const { makeZip } = require('../desktop/mcp/zip_writer.cjs');
const pdfLibPath = [
  path.join(ROOT, 'desktop', 'mcp', 'vendor', 'pdf-lib.min.js'),
  path.join(ROOT, 'runtime_assets', 'document', 'pdf-lib-1.17.1', 'pdf-lib.min.js'),
].find((p) => fs.existsSync(p));
const PDFLib = require(pdfLibPath);
const { PDFDocument, PDFName, PDFString, PDFDict, PDFArray } = PDFLib;

function makeSyntheticTraineddata(totalBytes = 1024) {
  const buf = Buffer.alloc(totalBytes, 0);
  const entryCount = 4;
  const headerEnd = 4 + entryCount * 8;
  buf.writeInt32LE(entryCount, 0);
  buf.writeBigInt64LE(-1n, 4);
  buf.writeBigInt64LE(BigInt(headerEnd), 12);
  buf.writeBigInt64LE(-1n, 20);
  buf.writeBigInt64LE(BigInt(headerEnd + 64), 28);
  buf.write('ALLOFLOW_TESSDATA_CORE_TEST', headerEnd, 'ascii');
  return buf;
}

describe('1. remediation_fillable_form.cjs — masthead URI XSS, humanized data-label, Warm Sepia CSS', () => {
  it('rejects SVG and quote-injection mastheadLogoDataUri while accepting strict raster base64', () => {
    const xssPayload = 'data:image/png;base64,AAAA" onerror="alert(1)';
    const htmlInjected = generateAccessibleFillableFormHtml({
      title: 'Enrollment',
      mastheadLogoDataUri: xssPayload,
      sections: [{ heading: 'Info', fields: [{ name: 'field_1', label: 'student_full_name', type: 'text' }] }],
    });
    expect(htmlInjected).not.toContain('onerror=');
    expect(htmlInjected).not.toContain('<img class="header-logo"');

    const svgPayload = 'data:image/svg+xml;base64,PHN2Zy8+';
    const htmlSvg = generateAccessibleFillableFormHtml({
      title: 'Enrollment',
      mastheadLogoDataUri: svgPayload,
      sections: [{ heading: 'Info', fields: [{ name: 'field_1', type: 'text' }] }],
    });
    expect(htmlSvg).not.toContain('<img class="header-logo"');

    const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
    const htmlValid = generateAccessibleFillableFormHtml({
      title: 'Enrollment',
      mastheadLogoDataUri: validPng,
      sections: [{ heading: 'Info', fields: [{ name: 'field_1', type: 'text' }] }],
    });
    expect(htmlValid).toContain(`<img class="header-logo" src="${validPng}"`);
  });

  it('uses humanized cleanLabel in data-label attributes and includes Warm Sepia CSS overrides', () => {
    const html = generateAccessibleFillableFormHtml({
      title: 'Parent Consent',
      sections: [{
        heading: 'Student Details',
        fields: [
          { name: 'topmostSubform[0].Page1[0].Student_First_Name[0]', label: 'topmostSubform[0].Page1[0].Student_First_Name[0]', type: 'text', required: true },
          { name: 'Chair_Signature', label: 'Chair', type: 'text' },
          { name: 'notes_1', label: 'Course_Row_1', type: 'textarea' },
        ],
      }],
    });
    expect(html).not.toContain('data-label="topmostSubform');
    expect(html).toContain('data-label="Student First Name"');
    expect(html).toContain('data-label="Chair — Signature"');
    expect(html).toContain('data-label="Course (Row 1)"');
    expect(html).toContain('body.allo-theme-sepia');
    expect(html).toContain('#3b2f1e');
  });
});

describe('2. remediation_udl_reader_bar.cjs — CSP relaxation, Sepia contrast, entity-aware prose fingerprint', () => {
  it('relaxes default-src none CSP for toolbar scripts and adds media-src data: for synced read-along', () => {
    const strictDoc = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\';">',
      '<title>Policy</title></head><body><main><h1>Policy</h1><p>Hello world &mdash; it&rsquo;s ready.</p></main></body></html>',
    ].join('');

    const withBar = udlBar.injectUdlReaderToolbar(strictDoc, { lang: 'en' });
    expect(withBar).toContain("script-src 'unsafe-inline'");
    expect(withBar).toContain('body.allo-theme-sepia :is(h1,h2,h3,h4,h5,h6,p,li,span,strong,em,label,legend,dt,dd,summary){color:#3b2f1e!important}');

    const withAudio = udlBar.injectSyncedReadAlongPlayer(withBar, {
      audioSrc: 'data:audio/mpeg;base64,SUQzAw==',
      cues: [{ start: 0, end: 2.5, text: 'Hello world — it’s ready.' }],
    });
    expect(withAudio).toContain("media-src 'self' data:");
    expect(withAudio).toContain("script-src 'unsafe-inline'");
  });

  it('decodes named and numeric HTML entities in computeHtmlProseFingerprint without double-decoding', () => {
    const htmlEntities = '<main><p>Smith&rsquo;s &ldquo;Report&rdquo; &mdash; 2025&ndash;2026 &amp; &#8217;notes&#x2014;ok &amp;lt;tag&amp;gt;</p></main>';
    const htmlUnicode = '<main><p>Smith’s “Report” — 2025–2026 &amp; ’notes—ok &amp;lt;tag&amp;gt;</p></main>';
    const fpEntities = udlBar.computeHtmlProseFingerprint(htmlEntities);
    const fpUnicode = udlBar.computeHtmlProseFingerprint(htmlUnicode);
    expect(fpEntities.hash).toBe(fpUnicode.hash);
    expect(fpEntities.length).toBe(fpUnicode.length);

    // Must match real browser DOM TreeWalker text normalization (single-pass decode)
    const doc = new DOMParser().parseFromString(htmlEntities, 'text/html');
    const domFp = udlBar.computeProseFingerprint(doc.body.textContent || '');
    expect(fpEntities.hash).toBe(domFp.hash);
  });
});

describe('3. remediation_active_content_sanitizer.cjs — direct (non-indirect) inline action/annot dicts', () => {
  it('neutralizes direct inline /JavaScript /OpenAction and direct inline Link /A /JavaScript dicts', async () => {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([400, 400]);
    const ctx = pdfDoc.context;

    // Direct inline /OpenAction dict (NOT registered as indirect ref!)
    const inlineJsAction = PDFDict.withContext(ctx);
    inlineJsAction.set(PDFName.of('S'), PDFName.of('JavaScript'));
    inlineJsAction.set(PDFName.of('JS'), PDFString.of('app.alert("inline open action")'));
    pdfDoc.catalog.set(PDFName.of('OpenAction'), inlineJsAction);

    // Direct inline /Link annotation with direct inline /A /JavaScript dict
    const inlineLinkJs = PDFDict.withContext(ctx);
    inlineLinkJs.set(PDFName.of('S'), PDFName.of('JavaScript'));
    inlineLinkJs.set(PDFName.of('JS'), PDFString.of('app.alert("inline annot js")'));
    const inlineAnnot = PDFDict.withContext(ctx);
    inlineAnnot.set(PDFName.of('Type'), PDFName.of('Annot'));
    inlineAnnot.set(PDFName.of('Subtype'), PDFName.of('Link'));
    inlineAnnot.set(PDFName.of('Rect'), ctx.obj([10, 10, 100, 30]));
    inlineAnnot.set(PDFName.of('A'), inlineLinkJs);
    const annotsArr = PDFArray.withContext(ctx);
    annotsArr.push(inlineAnnot);
    page.node.set(PDFName.of('Annots'), annotsArr);

    const rawBytes = await pdfDoc.save();
    const before = await activeSanitizer.inspectPdfActiveContent(rawBytes);
    expect(before.hasActiveContent).toBe(true);

    const res = await activeSanitizer.sanitizePdfActiveContent(rawBytes);
    expect(res.ok).toBe(true);
    expect(res.after.hasActiveContent).toBe(false);
    const totalStripped = Object.values(res.strippedCounts || {}).reduce((acc, n) => acc + (Number(n) || 0), 0);
    expect(totalStripped).toBeGreaterThanOrEqual(2);
  });
});

describe('4. scan_reading_corrections.cjs — Hebrew niqqud & Persian ZWNJ alignment', () => {
  it('aligns pointed Hebrew (niqqud) with unpointed Hebrew and Persian ZWNJ words', () => {
    const pages = [{
      page: 1,
      words: [
        { t: 'שָׁלוֹם', x0: 10, y0: 10, x1: 40, y1: 22 },
        { t: 'עוֹלָם', x0: 45, y0: 10, x1: 80, y1: 22 },
        { t: 'מי־ם', x0: 85, y0: 10, x1: 110, y1: 22 },
        { t: 'بَرنامه‌ریزی', x0: 115, y0: 10, x1: 160, y1: 22 },
        { t: 'می‌خواهم', x0: 165, y0: 10, x1: 210, y1: 22 },
      ],
    }];
    // Edited text has unpointed Hebrew + ZWNJ-free Persian, with 1 typo corrected on token 3
    const editedText = 'שלום עולם מים برنامه‌ریزی میخواهم';
    let receivedStretch = '';
    const spyAlign = (wordsWithSentinels, _ocrText, visionText) => {
      receivedStretch = visionText;
      const updated = wordsWithSentinels.map((w) => (w.t === 'מי־ם' ? { ...w, t: 'מים' } : w));
      return { words: updated, stats: { correctionCount: 1, corrections: [{ from: 'מי־ם', to: 'מים' }] } };
    };
    const res = carryCorrectionsOntoReading(pages, editedText, spyAlign);
    expect(res.stats.pagesCorrected).toBe(1);
    expect(res.stats.wordsReplaced).toBe(1);
    expect(receivedStretch).toContain('שלום');
    expect(receivedStretch).toContain('میخواهم');
  });
});

describe('5. ocr_tessdata_manager.cjs — gzipped .traineddata.gz inner header validation', () => {
  it('rejects forged/corrupt .traineddata.gz buffers and accepts valid gzipped TessdataManager buffers', () => {
    const forgedGz = zlib.gzipSync(Buffer.from('NOT_A_TESSDATA_ARCHIVE_AT_ALL_00000000000000'));
    expect(validateTraineddataBuffer(forgedGz, { isGzip: true }).valid).toBe(false);

    const truncatedGz = Buffer.from([0x1f, 0x8b, 0x08, 0x00, 0xde, 0xad, 0xbe, 0xef]);
    expect(validateTraineddataBuffer(truncatedGz, { isGzip: true }).valid).toBe(false);

    const validRaw = makeSyntheticTraineddata(1024);
    const validGz = zlib.gzipSync(validRaw);
    const validRes = validateTraineddataBuffer(validGz, { isGzip: true });
    expect(validRes.valid).toBe(true);
    expect(validRes.entryCount).toBe(4);
  });
});

describe('6. messy_pdf_auto_rescue.cjs & messy_pdf_heuristics.cjs — Likert scales, 3-letter faux-bold, empty <th>, PUA/OCR gibberish', () => {
  it('preserves Likert scales while repairing spaced 19xx/20xx years and 3-letter faux-bold words', () => {
    const html = '<p>Rate 1 2 3 4 or 2 4 6 8. Copyright 1 9 9 8 and 2 0 2 6. BBBB EEEE LLLL rings in U S A.</p>';
    const rescued = messyRescue.deKernHtmlText(html);
    expect(rescued.html).toContain('Rate 1 2 3 4 or 2 4 6 8.');
    expect(rescued.html).toContain('Copyright 1998 and 2026.');
    expect(rescued.html).toContain('BEL rings in U S A.');
  });

  it('fills empty <th> cells with &#160; in normalizeTableForPdfUa', () => {
    const tbl = '<table><thead><tr><th scope="col"></th><th scope="col">Metric</th></tr></thead><tbody><tr><td></td><td>42</td></tr></tbody></table>';
    const norm = messyHeuristics.normalizeTableForPdfUa(tbl);
    expect(norm.html).toContain('<th scope="col">&#160;</th>');
    expect(norm.html).toContain('<td>&#160;</td>');
    expect(norm.filledEmptyCells).toBe(2);
  });

  it('detects PUA Wingdings checkboxes and OCR dot-leader gibberish in detectGarbledOrScannedPdf', () => {
    const puaText = 'Checklist: \uF070 Item A \uF071 Item B \uF0A8 Item C \uF070 Item D';
    const puaReport = messyHeuristics.detectGarbledOrScannedPdf(puaText, 0, 1);
    expect(puaReport.puaGlyphCount).toBeGreaterThanOrEqual(4);
    expect(puaReport.recommendedRoute).toBe('visual_verify_glyphs');

    const dotText = 'Table of Contents\nChapter 1 iiiiiiiiiiiiiiii 12\nChapter 2 nnnnnnnnnnnnnnnn 24\nNormal body text continues cleanly here with enough words.';
    const dotReport = messyHeuristics.detectGarbledOrScannedPdf(dotText, 0, 1);
    expect(dotReport.ocrGibberishHits).toBeGreaterThanOrEqual(2);
    expect(dotReport.recommendedRoute).toBe('visual_verify_glyphs');
  });
});

describe('7. xlsx_ooxml_extractor.cjs — CJK <rPh> stripping, stale <dimension>, missing r attr, empty cell &#160;', () => {
  it('strips phonetic <rPh> text, preserves cells left of stale <dimension>, handles omitted cell r attrs, and fills empty cells with &#160;', async () => {
    const workbookXml = '<?xml version="1.0" encoding="UTF-8"?>'
      + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      + '<sheets><sheet name="Budget" sheetId="1" r:id="rId1"/></sheets></workbook>';
    const relsXml = '<?xml version="1.0" encoding="UTF-8"?>'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
      + '</Relationships>';
    const sharedStringsXml = '<?xml version="1.0" encoding="UTF-8"?>'
      + '<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="2" uniqueCount="2">'
      + '<si><t>東京</t><rPh sb="0" eb="2"><t>トウキョウ</t></rPh></si>'
      + '<si><t>Total</t></si>'
      + '</sst>';
    // Stale <dimension ref="C1:D2"/> even though A1 and B1 exist; row 2 omits `r` attributes on cells
    const sheet1Xml = '<?xml version="1.0" encoding="UTF-8"?>'
      + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + '<dimension ref="C1:D2"/>'
      + '<sheetData>'
      + '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="inlineStr"><is><t>Q1</t></is></c><c r="C1" t="s"><v>1</v></c><c r="D1" t="inlineStr"><is><t>Notes</t></is></c></row>'
      + '<row r="2"><c t="inlineStr"><is><t>North</t></is></c><c><v>100</v></c><c><v>200</v></c><c/></row>'
      + '</sheetData></worksheet>';

    const zipBuf = makeZip([
      { name: 'xl/workbook.xml', data: Buffer.from(workbookXml, 'utf8') },
      { name: 'xl/_rels/workbook.xml.rels', data: Buffer.from(relsXml, 'utf8') },
      { name: 'xl/sharedStrings.xml', data: Buffer.from(sharedStringsXml, 'utf8') },
      { name: 'xl/worksheets/sheet1.xml', data: Buffer.from(sheet1Xml, 'utf8') },
    ]);

    const res = await extractXlsxWorkbookToSemanticHtml(zipBuf);
    expect(res.html).toContain('東京');
    expect(res.html).not.toContain('トウキョウ'); // <rPh> ruby stripped
    expect(res.html).toContain('North'); // col A kept despite stale dimension C1:D2 and omitted r attr
    expect(res.html).toContain('100');
    expect(res.html).toContain('200');
    expect(res.html).toContain('&#160;'); // empty header/data cells filled
  });
});

describe('8. ocr_routing_policy.cjs — legacy font false positives & non-Khmer shaping review label', () => {
  it('does not misclassify modern Unicode Latin ABC* fonts as legacy Khmer while keeping LimonS1/ABCKhmer/KhmerS1', () => {
    expect(ocrRouting.LEGACY_NON_UNICODE_FONT_RE.test('ABCFavorit-Regular')).toBe(false);
    expect(ocrRouting.LEGACY_NON_UNICODE_FONT_RE.test('ABCWhyte-Bold')).toBe(false);
    expect(ocrRouting.LEGACY_NON_UNICODE_FONT_RE.test('AbcPrint-Medium')).toBe(false);
    expect(ocrRouting.LEGACY_NON_UNICODE_FONT_RE.test('LimonS1')).toBe(true);
    expect(ocrRouting.LEGACY_NON_UNICODE_FONT_RE.test('ABCKhmer')).toBe(true);
    expect(ocrRouting.LEGACY_NON_UNICODE_FONT_RE.test('KhmerS1')).toBe(true);
  });

  it('routes Arabic shaping corruption to native_script_verification instead of native_khmer_verification', () => {
    // Arabic text with broken dotted-circle / orphan-joiner shaping corruption
    const garbledArabic = 'المدرسة\u25CC العربية\u25CC \u200C\u200D للتعليم السنوي';
    const plan = ocrRouting.planOcrEscalation({
      language: 'ar',
      pages: [{
        pageNumber: 1,
        text: garbledArabic,
      }],
    });
    expect(plan.postOcrRequirements).toContain('native_script_verification');
    expect(plan.postOcrRequirements).not.toContain('native_khmer_verification');
  });
});

describe('9. driver_html_transforms.cjs — double-escaped attr entities & comment-safe table wrapping', () => {
  it('fixes double-escaped and truncated entities in aria-label/alt/title without corrupting legitimate abbreviations', () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>Doc</title></head><body><main><h1>Doc</h1>'
      + '<div class="table-wrap" role="region" aria-label="Scrollable table: Budget (pp. 71&amp;ndash;74) &amp;ldquo;FY26&amp;rdquo;"><table><caption>Budget</caption><thead><tr><th>Item</th></tr></thead><tbody><tr><td>10</td></tr></tbody></table></div>'
      + '<img src="data:image/png;base64,AA==" alt="Chart pp. 71&amp;nd" title="Note &amp;mdash; summary">'
      + '<img src="data:image/png;base64,AA==" alt="Welcome to AT&T" title="Texas A&M">'
      + '<section aria-label="FAQ Q&A"><p>R&amp;D overview</p></section>'
      + '<img src="data:image/png;base64,AA==" alt="Truncated bare entity pp. 71&nd" title="Numeric cutoff &#821">'
      + '</main></body></html>';
    const res = repairAccessibleHtmlStructure(html);
    expect(res.html).toContain('aria-label="Scrollable table: Budget (pp. 71&ndash;74) &ldquo;FY26&rdquo;"');
    expect(res.html).not.toContain('&amp;ndash;');
    expect(res.html).toContain('alt="Chart pp. 71"');
    expect(res.html).toContain('title="Note &mdash; summary"');
    expect(res.html).toContain('alt="Welcome to AT&T"');
    expect(res.html).toContain('title="Texas A&M"');
    expect(res.html).toContain('aria-label="FAQ Q&A"');
    expect(res.html).toContain('alt="Truncated bare entity pp. 71"');
    expect(res.html).toContain('title="Numeric cutoff"');
    expect(res.changed).toBe(true);
    expect(res.fixes.doubleEscapedAttrEntitiesFixed).toBe(5);
  });

  it('does not double-wrap .table-wrap when an HTML comment precedes <table>', () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>T</title></head><body><main><h1>T</h1>'
      + '<div class="table-wrap"><!-- table comment --><table><caption>Data</caption><thead><tr><th scope="col">A</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></div>'
      + '</main></body></html>';
    const res = repairAccessibleHtmlStructure(html);
    const wraps = res.html.match(/class="table-wrap"/g) || [];
    expect(wraps.length).toBe(1);
  });
});

describe('10. accessible_html_edit.cjs — wrapped split-table merging, TOC dedup, Persian/Urdu RTL lang inference', () => {
  it('merges split tables wrapped in .table-wrap across chunks and avoids duplicate TOC injection', () => {
    const part1 = '<!DOCTYPE html><html lang="en"><head><title>Report</title></head><body><main>'
      + '<h1>Annual Report</h1><h2>Table of Contents</h2><ul><li>Overview</li></ul>'
      + '<h2>Section 1</h2><p>Intro</p><h2>Section 2</h2><p>Body</p><h2>Section 3</h2><p>More</p>'
      + '<div class="table-wrap"><table><thead><tr><th scope="col">Year</th><th scope="col">Total</th></tr></thead><tbody><tr><td>2024</td><td>100</td></tr></tbody></table></div>'
      + '</main></body></html>';
    const part2 = '<!DOCTYPE html><html lang="en"><head><title>Report</title></head><body><main>'
      + '<div class="table-wrap"><table><thead><tr><th scope="col">Year</th><th scope="col">Total</th></tr></thead><tbody><tr><td>2025</td><td>120</td></tr></tbody></table></div>'
      + '<h2>Section 4</h2><p>End</p>'
      + '</main></body></html>';

    const stitched = stitchRemediatedHtmlSections([part1, part2], { title: 'Annual Report', mergeSplitTables: true });
    expect(stitched.stats.splitTablesMerged).toBeGreaterThanOrEqual(1);
    expect(stitched.html).toContain('2024');
    expect(stitched.html).toContain('2025');
    expect((stitched.html.match(/<table\b/gi) || []).length).toBe(1);
    expect(stitched.html).not.toContain('id="allo-toc"');
  });

  it('infers lang="fa" for Persian and lang="ur" for Urdu RTL blocks instead of hardcoding lang="ar"', () => {
    const persianHtml = '<!DOCTYPE html><html lang="en"><head><title>Notice</title></head><body><main><h1>Notice</h1>'
      + '<p>این پیام درباره برنامه پژوهش‌های آموزشی و گزارش‌های سالانه است.</p>'
      + '</main></body></html>';
    const polishedFa = polishAccessibleHtml(persianHtml);
    expect(polishedFa.html).toContain('lang="fa"');
    expect(polishedFa.html).not.toContain('lang="ar"');

    const urduHtml = '<!DOCTYPE html><html lang="en"><head><title>Notice</title></head><body><main><h1>Notice</h1>'
      + '<p>یہ اطلاع طلبہ اور والدین کے لیے اسکول کی پالیسی کے بارے میں ہے۔</p>'
      + '</main></body></html>';
    const polishedUr = polishAccessibleHtml(urduHtml);
    expect(polishedUr.html).toContain('lang="ur"');
    expect(polishedUr.html).not.toContain('lang="ar"');
  });
});

describe('11. driver_provider_transport.cjs — SAFETY rejection & MAX_TOKENS truncation handling', () => {
  it('rejects SAFETY finishReason, rejects empty MAX_TOKENS, and flags truncated:true on non-empty MAX_TOKENS', async () => {
    const origFetch = globalThis.fetch;
    try {
      globalThis.fetch = async () => ({
        ok: true,
        status: 200,
        headers: new Headers(),
        text: async () => JSON.stringify({
          candidates: [{ finishReason: 'SAFETY', content: { parts: [{ text: 'partial' }] } }],
        }),
      });
      const safetyRes = await providerTransport.geminiGenerateLocked({
        apiKey: 'test-key',
        model: 'gemini-2.5-flash',
        parts: [{ text: 'hi' }],
        log: () => {},
      });
      expect(safetyRes.ok).toBe(false);
      expect(safetyRes.error.classification.kind).toBe('content');

      globalThis.fetch = async () => ({
        ok: true,
        status: 200,
        headers: new Headers(),
        text: async () => JSON.stringify({
          candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [] } }],
        }),
      });
      const emptyTruncRes = await providerTransport.geminiGenerateLocked({
        apiKey: 'test-key',
        model: 'gemini-2.5-flash',
        parts: [{ text: 'hi' }],
        log: () => {},
      });
      expect(emptyTruncRes.ok).toBe(false);
      expect(emptyTruncRes.error.code).toBe('model_truncated');

      const warnings = [];
      globalThis.fetch = async () => ({
        ok: true,
        status: 200,
        headers: new Headers(),
        text: async () => JSON.stringify({
          candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [{ text: 'partial output' }] } }],
        }),
      });
      const partialTruncRes = await providerTransport.geminiGenerateLocked({
        apiKey: 'test-key',
        model: 'gemini-2.5-flash',
        parts: [{ text: 'hi' }],
        log: (m) => warnings.push(m),
      });
      expect(partialTruncRes.ok).toBe(true);
      expect(partialTruncRes.truncated).toBe(true);
      expect(partialTruncRes.finishReason).toBe('MAX_TOKENS');
      expect(warnings.some((w) => /MAX_TOKENS/i.test(w))).toBe(true);
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});

describe('12. remediation_headless_driver.cjs — PdfCore import, win32 tree kill, clean_rebuild propagation, Unicode textParity', () => {
  const driverSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_headless_driver.cjs'), 'utf8');

  it('imports PdfCore at module scope and defines killChildProcessTree for Windows subprocess timeouts', () => {
    expect(driverSrc).toMatch(/const PdfCore = require\('\.\/remediation_pdf_core\.cjs'\);/);
    expect(driverSrc).toMatch(/function killChildProcessTree\(child\)/);
    expect(driverSrc).toMatch(/taskkill/);
  });

  it('propagates acroFormOverlay and pdfUaFinalization on clean_rebuild and uses enriched HTML in finalizeEdited', () => {
    expect(driverSrc).toMatch(/if \(ts\.acroFormOverlay\) runOut\.acroFormOverlay = ts\.acroFormOverlay;/);
    expect(driverSrc).toMatch(/if \(ts\.pdfUaFinalization\) runOut\.pdfUaFinalization = ts\.pdfUaFinalization;/);
    expect(driverSrc).toMatch(/if \(ts\.acroFormOverlay\) out\.acroFormOverlay = ts\.acroFormOverlay;/);
    expect(driverSrc).toMatch(/const enrichedHtml = \(out && typeof out\.accessibleHtml === 'string' && out\.accessibleHtml\.trim\(\)\) \? out\.accessibleHtml : html;/);
  });

  it('uses Unicode-aware tokenization in _inspectTaggedPdfPageFn textParity (Cyrillic, Vietnamese, CJK, Hangul)', () => {
    const m = driverSrc.match(/const tokenize = \(s\) => \(String\(s \|\| ''\)\.normalize\('NFC'\)\.toLowerCase\(\)\.match\([^)]+\) \|\| \[\]\);/);
    expect(m).toBeTruthy();
    const tokenize = new Function(m[0] + '\nreturn tokenize;')();
    expect(tokenize('Привет мир')).toContain('привет');
    expect(tokenize('Tiếng Việt học sinh')).toContain('tiếng');
    expect(tokenize('東京レポート')).toContain('東');
    expect(tokenize('한국어 문서')).toContain('한');
  });
});

describe('13. remediation_modules/pipeline/* (built doc_pipeline_module.js) — MathML, form labels, heading outline, reports', () => {
  let pipeline;

  beforeAll(() => {
    loadAlloModule('doc_pipeline_module.js');
    pipeline = window.AlloModules.createDocPipeline({
      callGemini: async () => '{}',
      callGeminiVision: async () => '{}',
      callImagen: async () => null,
      addToast: () => {},
      t: (k) => k,
      isRtlLang: () => false,
      updateExportPreview: () => {},
      getDefaultTitle: () => 'Document',
      state: {},
    });
  });

  it('converts LaTeX % and \\% cleanly to "percent" in latexToSpeakable', () => {
    const l2s = window.AlloModules.createDocPipeline.latexToSpeakable;
    expect(l2s('20\\%')).toBe('20 percent');
    expect(l2s('100%')).toBe('100 percent');
    expect(l2s('x = 5\\%')).toBe('x equals 5 percent');
  });

  it('skips wrapping trivial plain numbers/percents in <math>, prevents &amp;quot;, and rejects ParseError speech', async () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>Stats</title></head><body><main><h1>Stats</h1>'
      + '<p>Growth was <span data-allo-latex="20\\%">20%</span> across <span data-allo-latex="8">8</span> schools.</p>'
      + '<p>Formula: <span data-allo-latex="x = &quot;a&quot; + 1" aria-label="KaTeX parse error: Unexpected end of input">x</span></p>'
      + '</main></body></html>';
    const res = await pipeline.enrichLatexEquationsToMathMl(html, { allowRemoteFallback: false });
    expect(res.html).not.toMatch(/<math[^>]*>[\s\S]*20%[\s\S]*<\/math>/i);
    expect(res.html).not.toContain('data-allo-latex="20');
    expect(res.html).not.toContain('data-allo-latex="8"');
    expect(res.html).toContain('>20%<');
    expect(res.html).toContain('>8<');
    expect(res.html).not.toContain('&amp;quot;');
    expect(res.html).not.toContain('KaTeX parse error');
  });

  it('labels <input> inside an empty <label><input></label> without nesting <label>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
    const sForm = src.indexOf('const fixFormLabels = (htmlContent) => {');
    const sDecor = src.indexOf('const fixDecorativeImages = (htmlContent) => {', sForm);
    expect(sForm).toBeGreaterThan(0);
    expect(sDecor).toBeGreaterThan(sForm);
    const fixFormLabels = new Function('warnLog', 'DOMParser', '_serializeDomEdit', src.slice(sForm, sDecor) + '\nreturn fixFormLabels;')(
      () => {},
      DOMParser,
      (_orig, doc) => '<!DOCTYPE html>\n' + doc.documentElement.outerHTML
    );
    const html = '<!DOCTYPE html><html lang="en"><head><title>Form</title></head><body><main><form>'
      + '<label><input type="text" name="student_email"></label>'
      + '<label>Valid Label <input type="text" name="valid_field"></label>'
      + '</form></main></body></html>';
    const res = fixFormLabels(html);
    expect(res.fixCount).toBe(1);
    expect(res.html).toContain('aria-label="Student Email"');
    expect(res.html).not.toMatch(/<label[^>]*>\s*<label\b/i);
  });

  it('keeps missingH1:false while setting noHeadings:true on heading-less body prose', () => {
    const src = fs.readFileSync(path.join(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
    const start = src.indexOf('function _headingOutlineIssue(html) {');
    const end = src.indexOf('\n}', start) + 2;
    const headingOutlineIssue = new Function(src.slice(start, end) + '\nreturn _headingOutlineIssue;')();
    expect(headingOutlineIssue('<p>no headings</p>')).toEqual({ missingH1: false, skip: false, noHeadings: true });
    expect(headingOutlineIssue('<h1>Title</h1><h2>Sub</h2>')).toEqual({ missingH1: false, skip: false, noHeadings: false });
  });

  it('renders PDF/UA-2 (self-check), decodes XMP &amp; without &amp;amp;, wraps skip links in <nav>, and captions every report <table>', () => {
    const reportHtml = pipeline.generateAccessibilityReportHtml(
      {
        beforeScore: 55,
        afterScore: 95,
        axeScore: 98,
        verificationAudit: { score: 95 },
        integrityCoverage: 100,
        accessibleHtml: '<!DOCTYPE html><html lang="en"><head><title>Doc</title></head><body><main><h1>Doc</h1><p>Body</p></main></body></html>',
      },
      { auditorCount: 2, scoreSD: 1.0, scoreSEM: 0.7, ci95: [54, 56], icc: 0.95, reliability: 'high', scores: [54, 56] },
      {
        standard: 'PDF/UA-2 (ISO 14289-2)',
        checks: [{ category: 'Document', rule: 'Tagged PDF', status: 'pass', message: 'OK' }],
        summary: { pass: 10, fail: 0, warn: 0, manual: 0, na: 0, conformancePct: 100 },
      },
      {
        fileName: 'Research & Policy.pdf',
        veraPdf: {
          compliant: true,
          profileName: 'PDF/UA-2 validation profile',
          passedChecks: 100,
          failedChecks: 0,
          failedRules: [],
        },
        postExportValidator: {
          byteLength: 4096,
          pageCount: 2,
          catalogChecks: {
            lang: 'en',
            xmpDcTitle: 'Research &amp; Policy Brief',
            displayDocTitle: 'true',
            hasOutline: true,
          },
          structureTally: { byRole: { H1: 1 } },
          cellChecks: { figureCount: 0, figuresWithAlt: 0, formulaCount: 0, formulasWithAlt: 0, thCount: 0, thWithScope: 0 },
          checks: [{ rule: 'Tagged PDF', status: 'pass', detail: 'OK' }],
          summary: { pass: 14, fail: 0, warn: 0, overall: 'PASS', conformancePct: 100 },
        },
      }
    );

    expect(reportHtml).toContain('PDF/UA-2 (self-check)');
    expect(reportHtml).not.toContain('PDF/UA-1 (self-check)');
    expect(reportHtml).toContain('Research &amp; Policy Brief');
    expect(reportHtml).not.toContain('&amp;amp;');
    expect(reportHtml).toContain('<nav class="skip-nav" aria-label="Skip link"><a href="#a11y-report-main" class="skip-link">');

    const rDoc = new DOMParser().parseFromString(reportHtml, 'text/html');
    const tables = Array.from(rDoc.querySelectorAll('table'));
    expect(tables.length).toBeGreaterThan(0);
    for (const tbl of tables) {
      const cap = tbl.querySelector('caption');
      expect(cap && cap.textContent.trim().length > 0).toBe(true);
    }

    const auditHtml = pipeline.generateAuditReportHtml(
      {
        before: { score: 45, audit: { critical: [{ issue: 'Missing alt', wcag: '1.1.1', count: 1 }] } },
        after: { score: 96, axeAudit: { score: 98, totalViolations: 0, totalPasses: 10, passes: [{ id: 'html-has-lang', description: 'Lang', wcag: '3.1.1', nodes: 1 }] } },
      },
      'Policy.pdf',
      true
    );
    expect(auditHtml).toContain('<nav class="skip-nav" aria-label="Skip link"><a href="#audit-content" class="sr-only">');
    const aDoc = new DOMParser().parseFromString(auditHtml, 'text/html');
    const aTables = Array.from(aDoc.querySelectorAll('table'));
    expect(aTables.length).toBeGreaterThan(0);
    for (const tbl of aTables) {
      const cap = tbl.querySelector('caption');
      expect(cap && cap.textContent.trim().length > 0).toBe(true);
    }
  });

  it('Wave 3: skips MathML conversion inside <code>/<pre> and safely serializes <, >, " in data-allo-latex', async () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>Code &amp; Math</title></head><body><main><h1>Code &amp; Math</h1>'
      + '<pre><code data-allo-latex="a &lt; b &gt; c">a &lt; b &gt; c</code></pre>'
      + '<p>Check <span data-allo-latex="a &lt; b &amp;&amp; c &gt; 0">a &lt; b</span></p>'
      + '</main></body></html>';
    const res = await pipeline.enrichLatexEquationsToMathMl(html, { allowRemoteFallback: false });
    expect(res.html).toContain('<pre><code data-allo-latex="a &lt; b &gt; c">a &lt; b &gt; c</code></pre>');
    expect(res.html).not.toMatch(/<code[^>]*data-allo-mathml-enriched/i);
    expect(res.html).not.toContain('tabindex="0">');
  });
});

describe('14. Wave 3 Extraction & Structural HTML Rescue (messy_pdf_auto_rescue, driver_html_transforms, accessible_html_edit)', () => {
  it('repairs mid-word kerning splits and line-wrap hyphenations while preserving valid words, acronyms, and compounds', () => {
    const html = '<main><p>Our se lf-governing accred itation ev aluation serves the constitue ncy in Portla nd.</p>'
      + '<p>Use a subcutane- ous needle and bed- pan with well-known, self-governing, short- and long-term plans in US law.</p>'
      + '<code>accred itation subcutane- ous</code></main>';
    const res = messyRescue.deKernHtmlText(html);
    expect(res.html).toContain('self-governing accreditation evaluation serves the constituency in Portland.');
    expect(res.html).toContain('subcutaneous needle and bedpan with well-known, self-governing, short- and long-term plans in US law.');
    expect(res.html).toContain('<code>accred itation subcutane- ous</code>');
  });

  it('rescues pipe-interleaved 2-column blocks, normalizes pseudo-bullet <p> runs, strips bare Page N chrome, and removes ghost spacer columns', () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>Doc</title></head><body><main><h1>Doc</h1>'
      + '<h2>Page 2</h2>'
      + '<p>Confidential Draft Rev. 2</p><p>Confidential Draft Rev. 2</p><p>Confidential Draft Rev. 2</p>'
      + '<p>Left item 1 | Right item 1</p><p>Left item 2 | Right item 2</p><p>Left item 3 | Right item 3</p>'
      + '<p>• First bullet</p><p>• Second bullet</p><p>• Third bullet</p>'
      + '<table><thead><tr><th scope="col">Course</th><th scope="col">Column 2</th><th scope="col">Credits</th><th scope="col">-</th></tr></thead>'
      + '<tbody><tr><td>ENG 101</td><td>-</td><td>3</td><td>&#160;</td></tr><tr><td>MAT 105</td><td>&#160;</td><td>4</td><td>-</td></tr></tbody></table>'
      + '</main></body></html>';

    const res = repairAccessibleHtmlStructure(html, {
      rescuePipeInterleavedColumns: true,
      normalizePseudoBullets: true,
      stripPageChrome: true,
      cleanGhostSpacerColumns: true,
    });
    expect(res.fixes.pipeInterleavedRescued).toBe(3);
    expect(res.html.indexOf('<p>Left item 3</p>')).toBeLessThan(res.html.indexOf('<p>Right item 1</p>'));
    expect(res.fixes.pseudoBulletListsNormalized).toBe(1);
    expect(res.html).toContain('<ul>\n<li>First bullet</li>\n<li>Second bullet</li>\n<li>Third bullet</li>\n</ul>');
    expect(res.fixes.pageHeadingChromeStripped).toBeGreaterThanOrEqual(4);
    expect(res.html).not.toContain('<h2>Page 2</h2>');
    expect(res.html).not.toContain('Confidential Draft Rev. 2');
    expect(res.fixes.ghostSpacerColumnsRemoved).toBe(2);
    expect(res.html).not.toContain('Column 2');
    expect(res.html).toContain('<th scope="col">Course</th><th scope="col">Credits</th>');
    expect(res.html).toContain('<td>ENG 101</td><td>3</td>');
  });

  it('supports DOM-backed pseudo-bullet normalization, Page N chrome removal, and ghost spacer column cleanup in polishAccessibleHtml', () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>Doc</title></head><body><main><h1>Doc</h1>'
      + '<h3>Page 5 of 12</h3>'
      + '<p>• Alpha item</p><p>• Beta item</p>'
      + '<table><thead><tr><th scope="col">Dept</th><th scope="col">Column 2</th><th scope="col">Budget</th></tr></thead>'
      + '<tbody><tr><td>Math</td><td>-</td><td>$100</td></tr></tbody></table>'
      + '</main></body></html>';
    const polished = polishAccessibleHtml(html, {
      normalizePseudoBullets: true,
      stripPageChrome: true,
      cleanGhostSpacerColumns: true,
    });
    expect(polished.stats.pseudoBulletListsNormalized).toBe(1);
    expect(polished.stats.pageHeadingChromeStripped).toBe(1);
    expect(polished.stats.ghostSpacerColumnsRemoved).toBe(1);
    expect(polished.html).toContain('<ul><li>Alpha item</li><li>Beta item</li></ul>');
    expect(polished.html).not.toContain('Page 5 of 12');
    expect(polished.html).not.toContain('Column 2');
  });
});

describe('15. Wave 4A Google Intake SSRF / URL / DNS-Rebinding Hardening (remediation_google_intake.cjs)', () => {
  it('rejects embedded userinfo credentials and non-443 ports in parsePublicGoogleDocUrl while accepting standard HTTPS URLs', () => {
    const validId = '1AbCdEfGhIjKlMnOpQrStUvWxYz012345';
    expect(googleIntake.parsePublicGoogleDocUrl(`https://user:pass@docs.google.com/document/d/${validId}/edit`)).toBeNull();
    expect(googleIntake.parsePublicGoogleDocUrl(`https://user@drive.google.com/file/d/${validId}/view`)).toBeNull();
    expect(googleIntake.parsePublicGoogleDocUrl(`https://docs.google.com:8443/document/d/${validId}/edit`)).toBeNull();
    expect(googleIntake.parsePublicGoogleDocUrl(`https://drive.google.com:444/file/d/${validId}/view`)).toBeNull();
    expect(googleIntake.parsePublicGoogleDocUrl(`http://docs.google.com/document/d/${validId}/edit`)).toBeNull();

    const parsed = googleIntake.parsePublicGoogleDocUrl(`https://docs.google.com/document/d/${validId}/edit`);
    expect(parsed).toBeTruthy();
    expect(parsed.docId).toBe(validId);
    expect(parsed.exportUrl).toBe(`https://docs.google.com/document/d/${validId}/export?format=docx`);

    const parsed443 = googleIntake.parsePublicGoogleDocUrl(`https://docs.google.com:443/document/d/${validId}/edit`);
    expect(parsed443).toBeTruthy();
    expect(parsed443.docId).toBe(validId);
  });

  it('rejects private, loopback, link-local, metadata, TEST-NET, and ULA IPs via DNS rebinding protection', async () => {
    for (const badIp of ['127.0.0.1', '10.0.0.5', '172.16.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '192.0.2.1', '198.51.100.1', '203.0.113.1', '::1', 'fe80::1', 'fc00::1', '::ffff:127.0.0.1']) {
      expect(googleIntake.isPrivateOrReservedIp(badIp), badIp).toBe(true);
    }
    expect(googleIntake.isPrivateOrReservedIp('142.250.190.78')).toBe(false);
    expect(googleIntake.isPrivateOrReservedIp('2607:f8b0:4005:80b::200e')).toBe(false);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-gdoc-ssrf-'));
    try {
      const validUrl = 'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/edit';
      await expect(
        googleIntake.fetchPublicGoogleDocToFile(validUrl, tmpDir, {
          lookupImpl: async () => [{ address: '169.254.169.254', family: 4 }],
          fetchImpl: async () => { throw new Error('fetch must not be called on private DNS'); },
        })
      ).rejects.toThrow(/non-public IP/i);

      // Public DNS resolution succeeds and downloads valid ZIP bytes cleanly
      const fakeZip = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]);
      const okRes = await googleIntake.fetchPublicGoogleDocToFile(validUrl, tmpDir, {
        lookupImpl: async () => [{ address: '142.250.190.78', family: 4 }],
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          url: 'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/export?format=docx',
          headers: new Headers({ 'content-type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }),
          arrayBuffer: async () => fakeZip,
        }),
      });
      expect(okRes.bytes).toBe(fakeZip.length);
      expect(fs.existsSync(okRes.filePath)).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('16. Wave 5 Live Driver Zero-FP Post-Rescues & Temp-Cleanup Hardening (remediation_headless_driver.cjs)', () => {
  it('applies zero-FP kerning, hyphenation, double-escaped attr, and ghost spacer column rescues while respecting opt-out and clean prose', () => {
    const dirtyHtml = '<!DOCTYPE html><html lang="en"><head><title>Brief</title></head><body><main><h1>Brief</h1>'
      + '<p>Our se lf-governing accred itation uses subcutane- ous guidelines for AT&T and US staff.</p>'
      + '<img src="data:image/png;base64,AA==" alt="Budget pp. 12&amp;ndash;14" title="Chart pp. 9&amp;nd">'
      + '<table><thead><tr><th scope="col">Course</th><th scope="col">Column 2</th><th scope="col">Credits</th></tr></thead>'
      + '<tbody><tr><td>CS 101</td><td>-</td><td>3</td></tr><tr><td>CS 102</td><td>&#160;</td><td>4</td></tr></tbody></table>'
      + '<code>accred itation subcutane- ous</code></main></body></html>';

    const res = headlessDriver.applyZeroFpHtmlPostRescues(dirtyHtml);
    expect(res.changed).toBe(true);
    expect(res.html).toContain('self-governing accreditation uses subcutaneous guidelines for AT&T and US staff.');
    expect(res.html).toContain('alt="Budget pp. 12&ndash;14"');
    expect(res.html).toContain('title="Chart pp. 9"');
    expect(res.html).not.toContain('Column 2');
    expect(res.html).toContain('<td>CS 101</td><td>3</td>');
    expect(res.html).toContain('<code>accred itation subcutane- ous</code>');
    expect(res.summary.deKernReplacements).toBeGreaterThanOrEqual(3);
    expect(res.summary.doubleEscapedAttrEntitiesFixed).toBe(2);
    expect(res.summary.ghostSpacerColumnsRemoved).toBe(1);

    // Opt-out leaves HTML byte-identical
    const optedOut = headlessDriver.applyZeroFpHtmlPostRescues(dirtyHtml, { autoZeroFpHtmlRescues: false });
    expect(optedOut.changed).toBe(false);
    expect(optedOut.html).toBe(dirtyHtml);
    expect(optedOut.summary.enabled).toBe(false);

    // Clean prose & tables remain byte-identical
    const cleanHtml = '<!DOCTYPE html><html lang="en"><head><title>Clean</title></head><body><main><h1>Clean</h1>'
      + '<p>Standard well-known self-governing guidance from AT&T and Texas A&M.</p>'
      + '<table><thead><tr><th scope="col">Year</th><th scope="col">Count</th></tr></thead><tbody><tr><td>2026</td><td>42</td></tr></tbody></table>'
      + '</main></body></html>';
    const cleanRes = headlessDriver.applyZeroFpHtmlPostRescues(cleanHtml);
    expect(cleanRes.changed).toBe(false);
    expect(cleanRes.html).toBe(cleanHtml);
  });

  it('wires applyZeroFpHtmlPostRescues into both remediate() and finalizeEdited() and guards selfTest mkdtempSync in try/finally', () => {
    const src = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_headless_driver.cjs'), 'utf8');
    expect(src).toMatch(/const postRes = applyZeroFpHtmlPostRescues\(runOut\.accessibleHtml, opts\);/);
    expect(src).toMatch(/const zeroFpRes = applyZeroFpHtmlPostRescues\(html, Object\.assign/);
    // selfTest wraps writeFileSync + http.createServer inside try { ... } finally { fs.rmSync(tmpDir, ...) }
    expect(src).toMatch(/const tmpDir = fs\.mkdtempSync\(path\.join\(os\.tmpdir\(\), 'alloflow-selftest-'\)\);\s*const pdfPath = path\.join\(tmpDir, 'self-test\.pdf'\);\s*let server = null;\s*let calls = 0;\s*try \{/);
  });
});
