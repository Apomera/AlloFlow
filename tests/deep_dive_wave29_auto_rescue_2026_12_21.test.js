/**
 * Wave 29: Zero-egress messy-PDF auto table-recovery & faux-bold de-kerning tests.
 */
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const AutoRescue = require('../desktop/mcp/messy_pdf_auto_rescue.cjs');
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');
const BENCH_MANIFEST = JSON.parse(
  fs.readFileSync(path.resolve('tests/fixtures/messy_pdf_benchmark/manifest.json'), 'utf8')
);

describe('Wave 29: messy_pdf_auto_rescue.cjs', () => {
  it('collapses genuine faux-bold and spaced-letter/time runs while preserving weekday headers, ratios, acronyms, Snellen charts, and protected tags', () => {
    const html = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>P R O C L A M A T I O N</title>',
      '<style>.x::before { content: "P R O C L A M A T I O N"; }</style></head><body><main>',
      '<h1 data-raw="P R O C L A M A T I O N">P R O C L A M A T I O N</h1>',
      '<p>Dismissal: <strong>1 2 : 2 5 P M</strong> in 2 0 2 6 · BBBB EEEE LLLL · N S B A C o d e</p>',
      '<p>Weekday row: M T W T F and S M T W T F S</p>',
      '<p>Codes: Y Y N Y Y N · Ratio: 1 : 5 · Acronym: U S A</p>',
      '<figure><p>E D F C Z P</p><figcaption>Snellen visual acuity eye chart</figcaption></figure>',
      '<math><mi>A</mi> <mi>B</mi> <mi>C</mi> <mi>D</mi> <mo>P R O C L</mo></math>',
      '<code>P R O C L A M A T I O N</code>',
      '<pre>1 2 : 2 5 P M</pre>',
      '<script>const x = "P R O C L A M A T I O N";</script>',
      '</main></body></html>',
    ].join('\n');

    const res = AutoRescue.deKernHtmlText(html);
    expect(res.replacements).toBeGreaterThanOrEqual(4);
    expect(res.samples.length).toBeGreaterThan(0);

    // Positives repaired
    expect(res.html).toContain('>PROCLAMATION</h1>');
    expect(res.html).toContain('<strong>12:25 PM</strong> in 2026');
    expect(res.html).toContain('B E L');
    expect(res.html).toContain('NSBA Code');

    // Negative guards preserved strictly
    expect(res.html).toContain('data-raw="P R O C L A M A T I O N"');
    expect(res.html).toContain('<style>.x::before { content: "P R O C L A M A T I O N"; }</style>');
    expect(res.html).toContain('Weekday row: M T W T F and S M T W T F S');
    expect(res.html).toContain('Codes: Y Y N Y Y N · Ratio: 1 : 5 · Acronym: U S A');
    expect(res.html).toContain('<p>E D F C Z P</p>');
    expect(res.html).toContain('<math><mi>A</mi> <mi>B</mi> <mi>C</mi> <mi>D</mi> <mo>P R O C L</mo></math>');
    expect(res.html).toContain('<code>P R O C L A M A T I O N</code>');
    expect(res.html).toContain('<pre>1 2 : 2 5 P M</pre>');
    expect(res.html).toContain('<script>const x = "P R O C L A M A T I O N";</script>');
  });

  it('fails gracefully when Python/pdfplumber is unavailable or PDF path is missing', () => {
    const html = '<html><body><main><h1>Doc</h1><p>No tables.</p></main></body></html>';
    const pol03 = BENCH_MANIFEST.documents.find((d) => d.id === 'pol-03');
    const missingPy = AutoRescue.attemptPdfTableRescue({
      pdfPath: pol03.originalPdf,
      html,
      heuristicsReport: { reasons: ['expected_tables_missing_in_html'] },
      pythonBin: 'nonexistent-python-binary-wave29',
    });
    expect(missingPy.rescued).toBe(false);
    expect(missingPy.reason).toBe('python_or_pdfplumber_unavailable');
    expect(missingPy.tablesAdded).toBe(0);
    expect(missingPy.complianceClaim).toBe(false);

    const missingPdf = AutoRescue.attemptPdfTableRescue({
      pdfPath: 'C:/does/not/exist/sample.pdf',
      html,
      heuristicsReport: { reasons: ['expected_tables_missing_in_html'] },
    });
    expect(missingPdf.rescued).toBe(false);
    expect(missingPdf.reason).toBe('pdf_not_found');

    // Not triggered when heuristic flag absent and force !== true
    const skipped = AutoRescue.attemptPdfTableRescue({
      pdfPath: pol03.originalPdf,
      html,
      heuristicsReport: { reasons: [] },
    });
    expect(skipped.rescued).toBe(false);
    expect(skipped.reason).toBe('not_applicable');
  });

  it('rescues genuine tables read-only from benchmark fixture pol-03 via offline pdfplumber and clears expected_tables_missing_in_html', () => {
    const pol03 = BENCH_MANIFEST.documents.find((d) => d.id === 'pol-03');
    expect(pol03).toBeTruthy();
    expect(fs.existsSync(pol03.originalPdf)).toBe(true);

    const baseHtml = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Policy ACAA</title></head><body><main><h1>Policy ACAA</h1><p>S t u d e n t H a r a s s m e n t policy text.</p></main></body></html>';
    const res = Driver.runMessyPdfAutoRescue({
      pdfPath: pol03.originalPdf,
      html: baseHtml,
      pdfMeta: { expectsTables: true, pageCount: 3, imageCount: 0 },
      heuristicsReport: { reasons: ['expected_tables_missing_in_html'] },
    });

    expect(res.rescued).toBe(true);
    expect(res.complianceClaim).toBe(false);
    expect(res.advisoryOnly).toBe(true);
    expect(res.deKerning.replacements).toBeGreaterThanOrEqual(1);
    expect(res.tableRescue.rescued).toBe(true);
    expect(res.tableRescue.beforeTables).toBe(0);
    expect(res.tableRescue.afterTables).toBeGreaterThanOrEqual(1);
    expect(res.tableRescue.tablesAdded).toBe(res.tableRescue.afterTables);
    expect(res.tableRescue.reasonsBefore).toContain('expected_tables_missing_in_html');
    expect(res.tableRescue.reasonsAfter).not.toContain('expected_tables_missing_in_html');
    expect(res.html).toContain('class="allo-auto-rescued-tables"');
    expect(res.html).toContain('data-allo-auto-rescued="table"');
    expect(res.html).toContain('<th scope="col">');
    expect(res.html).toContain('Draft table extraction via offline pdfplumber');
    expect(res.html).not.toMatch(/<td\b[^>]*>\s*<\/td>/i);
    expect(res.gateStatus).toBe('AUTO_RESCUED_NEEDS_HUMAN_REVIEW');

    // Verify Driver.analyzeMessyPdfHeuristics opt-in autoRescue hook
    const hookRes = Driver.analyzeMessyPdfHeuristics({
      text: 'Policy ACAA clean text',
      pageCount: 3,
      imageCount: 0,
      enableAutoRescue: true,
      pdfPath: pol03.originalPdf,
      html: baseHtml,
      expectsTables: true,
    });
    expect(hookRes.autoRescue).toBeTruthy();
    expect(hookRes.autoRescue.tableRescue.afterTables).toBeGreaterThanOrEqual(1);
    expect(hookRes.complianceClaim).toBe(false);
  });
});
