import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const OcrQa = require('../desktop/mcp/ocr_pre_review_qa.cjs');
const CompQa = require('../desktop/mcp/remediation_comprehensive_qa.cjs');
const Workbench = require('../desktop/mcp/review_workbench_builder.cjs');
const Enricher = require('../dev-tools/enrich_showcase_ocr_qa.cjs');

function makeSyntheticPng(width, height, darkRects = []) {
  const rgba = Buffer.alloc(width * height * 4, 255);
  for (const r of darkRects) {
    for (let y = r.top; y < Math.min(height, r.top + r.height); y++) {
      for (let x = r.left; x < Math.min(width, r.left + r.width); x++) {
        const off = (y * width + x) * 4;
        rgba[off] = 15; rgba[off + 1] = 15; rgba[off + 2] = 15; rgba[off + 3] = 255;
      }
    }
  }
  return OcrQa.encodePngRgba(width, height, rgba);
}

describe('AlloFlow Pre-Human OCR QA Suite (ocr_pre_review_qa.cjs)', () => {
  it('catches weekday-to-calendar-date mismatches (UTC-safe), OCR-flipped phones/emails/URLs/currency, and merged-number runs', () => {
    const text = [
      'Board Meeting: Tuesday, October 14, 2026 at 6:00 PM.', // Oct 14, 2026 is Wednesday!
      'Valid Meeting: Wednesday, October 14, 2026 at 7:00 PM.', // Valid
      'Invalid Date: Monday, February 30, 2026.',
      'Call (207) 874-81OO or email info@portlandschools,org or visit https://www.portlandschools,org/bus.',
      'FY25 Budget Total: $14,879,000,00015,145,000,000 and stipend $1O0.00 plus $1,200$3,400.',
    ].join('\n');

    const findings = OcrQa.validateHighStakesEntities(text);
    const codes = findings.map((f) => f.code);
    expect(codes).toContain('weekday-date-mismatch');
    expect(codes).toContain('invalid-calendar-date');
    expect(codes).toContain('ocr-corrupted-phone');
    expect(codes).toContain('malformed-email');
    expect(codes).toContain('malformed-url');
    expect(codes).toContain('merged-number-run');
    expect(codes).toContain('ocr-corrupted-currency');
    expect(codes).toContain('merged-currency-values');

    const mismatch = findings.find((f) => f.code === 'weekday-date-mismatch');
    expect(mismatch.detail).toContain('Wednesday');
    // Valid Wednesday Oct 14, 2026 must NOT be flagged
    expect(findings.filter((f) => f.code === 'weekday-date-mismatch')).toHaveLength(1);
  });

  it('detects ragged table geometry (respecting colspan/rowspan) and column data-type shifts', () => {
    const html = `<main>
      <table>
        <thead><tr><th>School</th><th>Budget</th></tr></thead>
        <tbody>
          <tr><td>Deering High</td><td>$1,200,000</td></tr>
          <tr><td>Portland High</td><td>$1,450,000</td></tr>
          <tr><td>Casco Bay</td><td>$980,000</td></tr>
          <tr><td>King Middle</td><td>$850,000</td></tr>
          <tr><td>Shifted Row</td><td>Shifted text description instead of currency</td><td>$500,000</td></tr>
        </tbody>
      </table>
      <table>
        <tbody>
          <tr><th colspan="2">Clean Spanned Banner</th></tr>
          <tr><td>Row 1</td><td>$100</td></tr>
          <tr><td rowspan="2">Grouped</td><td>$200</td></tr>
          <tr><td>$300</td></tr>
        </tbody>
      </table>
    </main>`;

    const findings = OcrQa.analyzeTableGeometry(html);
    expect(findings.some((f) => f.code === 'table-ragged-columns' && f.tableIndex === 1)).toBe(true);
    expect(findings.some((f) => f.code === 'table-column-shift' && f.tableIndex === 1)).toBe(true);
    // Table #2 with valid colspan/rowspan must have 0 flags
    expect(findings.some((f) => f.tableIndex === 2)).toBe(false);
  });

  it('flags (cid:N), PUA/Arabic presentation forms, spaced kerning, OCR confusion tokens, mojibake, and stray Latin in non-Latin docs', () => {
    const htmlEn = `<html lang="en"><body><main>
      <p>Meeting on 0ctober 12, 2O26 at l0:00 a.m. in the S C H O O L C A L E N D A R hall.</p>
      <p>Broken glyph (cid:42) and mojibake Ã© and PUA \uE001 plus sch00l notice.</p>
      <p>Legitimate codes K12, 501c3, COVID-19, H2O, MP3, and 2nd grade are fine.</p>
    </main></body></html>`;
    const enFindings = OcrQa.lintScriptAndOcrTokens(htmlEn);
    const enCodes = enFindings.map((f) => f.code);
    expect(enCodes).toContain('cid-glyph-leftover');
    expect(enCodes).toContain('pua-glyph-leak');
    expect(enCodes).toContain('spaced-kerning-ocr');
    expect(enCodes).toContain('ocr-confusion-time');
    expect(enCodes).toContain('ocr-confusion-year');
    expect(enCodes).toContain('ocr-confusion-token');
    expect(enCodes).toContain('utf8-mojibake');

    const htmlAr = `<html lang="ar" dir="rtl"><body><main>
      <p>مرحبا بكم في مدارس بورتلاند العامة للتسجيل السنوي للعائلات والطلاب في العام الدراسي الجديد مع خدمات الترجمة المتاحة للجميع \uFE8D</p>
      <p>garbled latin fragments inside arabic block random words stray tokens</p>
    </main></body></html>`;
    const arFindings = OcrQa.lintScriptAndOcrTokens(htmlAr);
    const arCodes = arFindings.map((f) => f.code);
    expect(arCodes).toContain('arabic-presentation-form-leak');
    expect(arCodes).toContain('stray-latin-in-non-latin');
  });

  it('parses Tesseract TSV disagreements, detects unmasked ink clusters on page PNGs, and emits crisp PNG data-URI crops', () => {
    // 160x120 white page with two black ink blocks:
    //  - Covered word at (10,10,40,16)
    //  - Uncovered dropped margin note at (96,72,36,24)
    const pngBuf = makeSyntheticPng(160, 120, [
      { left: 10, top: 10, width: 40, height: 16 },
      { left: 96, top: 72, width: 36, height: 24 },
    ]);
    const tsv = [
      'level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext',
      '5\t1\t1\t1\t1\t1\t10\t10\t40\t16\t52\tCa1endar',
      '5\t1\t1\t1\t1\t2\t55\t10\t40\t16\t94\tTransportation',
    ].join('\n');
    const html = '<html lang="en"><body><main><p>School Calendar notice for families.</p></main></body></html>';

    const rep = OcrQa.analyzeOcrPreReview(html, {
      tesseractTsv: tsv,
      pagePngs: [{ pageNum: 1, buffer: pngBuf }],
      tileSize: 16,
    });
    const codes = rep.findings.map((f) => f.code);
    expect(codes).toContain('tesseract-low-confidence');
    expect(codes).toContain('tesseract-word-missing-in-html');
    expect(codes).toContain('unmasked-ink-dropped-region');
    expect(rep.crops.length).toBeGreaterThanOrEqual(2);
    expect(rep.crops[0].dataUri).toMatch(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/);

    // Strict-CSP panel HTML has zero <script>, zero inline on*=, honest disclaimer, and inline PNG crop
    const panelHtml = OcrQa.renderOcrPreReviewPanelHtml(rep);
    expect(panelHtml).toContain('data-allo-ocr-qa="1"');
    expect(panelHtml).toContain('not a substitute for human proofreading');
    expect(panelHtml).toContain('data:image/png;base64,');
    expect(panelHtml).not.toMatch(/<script\b/i);
    expect(panelHtml).not.toMatch(/\bonclick\s*=/i);
  });

  it('integrates cleanly with remediation_comprehensive_qa, review_workbench_builder, and enrich_showcase_ocr_qa without touching public HTML', () => {
    const html = '<html lang="en"><head><meta charset="utf-8"><title>Notice</title></head><body><main><h1>Notice</h1><p>Event on Tuesday, October 14, 2026. Call (207) 874-81OO.</p></main></body></html>';
    const qa = CompQa.runComprehensiveQaPass(html);
    expect(qa.ocrPreReview).toBeTruthy();
    expect(qa.ocrPreReview.highCount).toBeGreaterThanOrEqual(2);
    expect(qa.ocrPreReview.complianceClaim).toBe(false);

    const wbHtml = Workbench.buildReviewWorkbenchHtml({
      items: [{ id: 'doc-1', title: 'Notice', qualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD', ocrPreReview: qa.ocrPreReview }],
    }, { ocrPreReview: qa.ocrPreReview });
    expect(wbHtml).toContain('data-allo-ocr-qa="1"');
    expect(wbHtml).toContain('weekday-date-mismatch');

    // Showcase enricher: injects ONLY into review workbench/report, NEVER modifies 03_ACCESSIBLE_WEB_VERSION.html
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-ocr-enrich-'));
    try {
      const docDir = path.join(tmp, 'remediated_documents', '01_ocr_doc');
      fs.mkdirSync(docDir, { recursive: true });
      fs.writeFileSync(path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'), html, 'utf8');
      fs.writeFileSync(path.join(docDir, '04_HUMAN_REVIEW_COPY_UNSIGNED.html'), '<!DOCTYPE html><html lang="en"><body><main><h1>Review</h1></main></body></html>', 'utf8');
      fs.writeFileSync(path.join(docDir, '03_VALIDATION_SUMMARY.json'), JSON.stringify({ gateStatus: 'OCR_DRAFT_NEEDS_PROOFREAD' }), 'utf8');

      const summary = Enricher.enrichShowcaseOcrQa(tmp, { skipSums: true });
      expect(summary.docsScanned).toBe(1);
      expect(summary.docsWithFlags).toBe(1);
      expect(summary.enrichedReviewFiles).toBe(1);
      expect(fs.readFileSync(path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'), 'utf8')).toBe(html);
      const revHtml = fs.readFileSync(path.join(docDir, '04_HUMAN_REVIEW_COPY_UNSIGNED.html'), 'utf8');
      expect(revHtml).toContain('data-allo-ocr-qa="1"');
      expect(revHtml).toContain('weekday-date-mismatch');
      // Idempotent second pass
      const summary2 = Enricher.enrichShowcaseOcrQa(tmp, { skipSums: true });
      expect(summary2.enrichedReviewFiles).toBe(0);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
