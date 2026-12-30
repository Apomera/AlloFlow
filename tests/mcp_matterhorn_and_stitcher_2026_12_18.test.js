import { describe, it, expect, afterAll, vi } from 'vitest';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const execFileAsync = promisify(execFile);
vi.setConfig({ testTimeout: 120000 });

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const Core = require('../desktop/mcp/remediation_pdf_core.cjs');
const ChromiumPdf = require('../desktop/mcp/remediation_chromium_pdf.cjs');
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');
const ComprehensiveQa = require('../desktop/mcp/remediation_comprehensive_qa.cjs');
const AccessibleHtmlEdit = require('../desktop/mcp/accessible_html_edit.cjs');
const { JSDOM } = require('jsdom');

const VERAPDF_JAR = path.resolve(ROOT, 'verapdf/verapdf-cli.jar');
const tmpDirs = [];
function makeTmp(prefix) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tmpDirs.push(d);
  return d;
}

afterAll(() => {
  for (const d of tmpDirs) {
    try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {}
  }
});

async function runVeraPdf(pdfPath, flavour) {
  const { stdout } = await execFileAsync('java', ['-jar', VERAPDF_JAR, '--flavour', flavour, '--format', 'json', pdfPath], {
    encoding: 'utf8',
    timeout: 60000,
    maxBuffer: 16 * 1024 * 1024,
  });
  const parsed = JSON.parse(stdout);
  const job = parsed.report.jobs[0];
  const vr = Array.isArray(job.validationResult) ? job.validationResult[0] : job.validationResult;
  return {
    compliant: Boolean(vr.compliant),
    failedRules: Number(vr.details.failedRules || 0),
    failedChecks: Number(vr.details.failedChecks || 0),
    passedChecks: Number(vr.details.passedChecks || 0),
  };
}

describe('PAC 2024 / Matterhorn PDF/UA Hardening & Large-Doc Table Stitcher (2026-12-18)', () => {
  it('ensureTableHeaderScopesInHtml assigns scope="col", "colgroup", "row", and "rowgroup" while preserving explicit scopes', () => {
    const html = `
      <table>
        <thead>
          <tr><th rowspan="2">School</th><th colspan="2">Enrollment</th></tr>
          <tr><th>FY25</th><th scope="col">FY26</th></tr>
        </thead>
        <tbody>
          <tr><th>Deering High</th><td>920</td><td>945</td></tr>
          <tr><th rowspan="2">Elementary</th><td>410</td><td>425</td></tr>
          <tr><td>390</td><td>402</td></tr>
        </tbody>
      </table>
    `;
    const out = Core.ensureTableHeaderScopesInHtml(html);
    expect(out).toContain('<th scope="col" rowspan="2">School</th>');
    expect(out).toContain('<th scope="colgroup" colspan="2">Enrollment</th>');
    expect(out).toContain('<th scope="col">FY25</th>');
    expect(out).toContain('<th scope="col">FY26</th>');
    expect(out).toContain('<th scope="row">Deering High</th>');
    expect(out).toContain('<th scope="rowgroup" rowspan="2">Elementary</th>');
  });

  it('stitchRemediatedHtmlSections merges continued split tables across chunk breaks and assigns missing <th> scopes', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const part1 = `<!DOCTYPE html><html lang="en"><head><title>FY2027 Budget</title></head><body><main>
      <h1>FY2027 Approved Budget</h1>
      <h2>School Allocations</h2>
      <table>
        <caption>Budget by School</caption>
        <thead><tr><th>School</th><th>FY26</th><th>FY27</th></tr></thead>
        <tbody>
          <tr><th>Deering High School</th><td>$12,400,000</td><td>$12,950,000</td></tr>
          <tr><th>Portland High School</th><td>$11,800,000</td><td>$12,300,000</td></tr>
        </tbody>
      </table>
    </main></body></html>`;
    const part2 = `<!DOCTYPE html><html lang="en"><head><title>FY2027 Budget</title></head><body><main>
      <table>
        <thead><tr><th>School</th><th>FY26</th><th>FY27</th></tr></thead>
        <tbody>
          <tr><th>Casco Bay High School</th><td>$6,100,000</td><td>$6,420,000</td></tr>
          <tr><th>King Middle School</th><td>$7,250,000</td><td>$7,600,000</td></tr>
        </tbody>
      </table>
      <h2>Notes</h2>
      <p>All figures reflect final board adoption.</p>
    </main></body></html>`;

    const res = AccessibleHtmlEdit.stitchRemediatedHtmlSections([part1, part2], { mergeSplitTables: true }, dom.window.DOMParser);
    expect(res.ok).toBe(true);
    expect(res.stats.splitTablesMerged).toBe(1);
    expect(res.stats.tablesTotal).toBe(1);
    expect(res.stats.tableHeaderScopesAdded).toBeGreaterThanOrEqual(7);
    expect(res.html).toContain('Casco Bay High School');
    expect(res.html).toContain('Deering High School');
    expect(res.html).toContain('scope="col"');
    expect(res.html).toContain('scope="row"');
  });

  it('finalizeTaggedPdfBytes deterministically patches missing /Tabs /S, /TH /Scope (/Column & /Row), /Link /F 4, and /Lang on raw PDFs', () => {
    // Minimal tagged PDF deliberately missing /Tabs /S, /Scope on /TH, /Contents & /F on /Link, and /Lang on /Catalog.
    const objs = [
      '1 0 obj\n<</Type /Catalog /Pages 2 0 R /MarkInfo <</Marked true>> /StructTreeRoot 6 0 R>>\nendobj\n',
      '2 0 obj\n<</Type /Pages /Count 1 /Kids [3 0 R]>>\nendobj\n',
      '3 0 obj\n<</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Annots [5 0 R]>>\nendobj\n',
      '4 0 obj\n<</Length 24>>\nstream\n/P <</MCID 0>> BDC EMC\n\nendstream\nendobj\n',
      '5 0 obj\n<</Type /Annot /Subtype /Link /Rect [10 10 100 30] /A <</S /URI /URI (https://www.portlandschools.org/)>>>>\nendobj\n',
      '6 0 obj\n<</Type /StructTreeRoot /K 7 0 R>>\nendobj\n',
      '7 0 obj\n<</Type /StructElem /S /Document /P 6 0 R /K 8 0 R>>\nendobj\n',
      '8 0 obj\n<</Type /StructElem /S /Table /P 7 0 R /K [9 0 R 11 0 R]>>\nendobj\n',
      '9 0 obj\n<</Type /StructElem /S /TR /P 8 0 R /K [10 0 R]>>\nendobj\n',
      '10 0 obj\n<</Type /StructElem /S /TH /P 9 0 R /K 0>>\nendobj\n',
      '11 0 obj\n<</Type /StructElem /S /TR /P 8 0 R /K [12 0 R 13 0 R]>>\nendobj\n',
      '12 0 obj\n<</Type /StructElem /S /TH /P 11 0 R /K 0>>\nendobj\n',
      '13 0 obj\n<</Type /StructElem /S /TD /P 11 0 R /K 0>>\nendobj\n',
    ];
    let pdf = '%PDF-1.7\n';
    const offsets = [0];
    for (const o of objs) {
      offsets.push(Buffer.byteLength(pdf, 'latin1'));
      pdf += o;
    }
    const xrefPos = Buffer.byteLength(pdf, 'latin1');
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \r\n`;
    for (let i = 1; i <= objs.length; i += 1) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \r\n`;
    }
    pdf += `trailer\n<</Size ${objs.length + 1} /Root 1 0 R>>\nstartxref\n${xrefPos}\n%%EOF\n`;
    const rawBuf = Buffer.from(pdf, 'latin1');

    const beforeAudit = Core.inspectPdfTagTreeMatterhorn(rawBuf);
    expect(beforeAudit.ok).toBe(false);
    expect(beforeAudit.checkpoints.find((c) => c.id === '09-004').pass).toBe(false);
    expect(beforeAudit.checkpoints.find((c) => c.id === '15-003').pass).toBe(false);
    expect(beforeAudit.checkpoints.find((c) => c.id === '13-004').pass).toBe(false);
    expect(beforeAudit.checkpoints.find((c) => c.id === '11-001').pass).toBe(false);

    const finalized = Core.finalizeTaggedPdfBytes(rawBuf, { title: 'Synthetic Matterhorn Test', lang: 'es', pdfuaPart: 1 });
    expect(finalized.summary.pageTabOrdersFixed).toBe(1);
    expect(finalized.summary.tableHeaderScopesAdded).toBe(2);
    expect(finalized.summary.linkContentsAdded).toBe(1);
    expect(finalized.summary.linkFlagsFixed).toBe(1);
    expect(finalized.summary.catalogLangAdded).toBe(true);

    const outStr = finalized.bytes.toString('latin1');
    expect(outStr).toContain('/Scope /Column');
    expect(outStr).toContain('/Scope /Row');
    expect(outStr).toContain('/Tabs /S');
    expect(outStr).toContain('/F 4');
    expect(outStr).toContain('/Lang (es)');

    const afterAudit = Core.inspectPdfTagTreeMatterhorn(finalized.bytes);
    expect(afterAudit.failedChecks, JSON.stringify(afterAudit.checkpoints.filter((c) => !c.pass))).toBe(0);
    expect(afterAudit.passedChecks).toBe(11);
    expect(afterAudit.ok).toBe(true);
  });

  it('finalizeTaggedPdfBytes PDF-level fallback injects /IDTree + /TH /ID + /TD /Headers on raw complex PDFs lacking /IDTree', () => {
    const objs = [
      '1 0 obj\n<</Type /Catalog /Pages 2 0 R /Lang (en) /MarkInfo <</Marked true>> /StructTreeRoot 5 0 R>>\nendobj\n',
      '2 0 obj\n<</Type /Pages /Count 1 /Kids [3 0 R]>>\nendobj\n',
      '3 0 obj\n<</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R>>\nendobj\n',
      '4 0 obj\n<</Length 24>>\nstream\n/P <</MCID 0>> BDC EMC\n\nendstream\nendobj\n',
      '5 0 obj\n<</Type /StructTreeRoot /K 6 0 R>>\nendobj\n',
      '6 0 obj\n<</Type /StructElem /S /Document /P 5 0 R /K 7 0 R>>\nendobj\n',
      '7 0 obj\n<</Type /StructElem /S /Table /P 6 0 R /K [8 0 R 10 0 R 13 0 R]>>\nendobj\n',
      '8 0 obj\n<</Type /StructElem /S /TR /P 7 0 R /K [9 0 R]>>\nendobj\n',
      '9 0 obj\n<</Type /StructElem /S /TH /P 8 0 R /A <</O /Table /ColSpan 2>> /K 0>>\nendobj\n',
      '10 0 obj\n<</Type /StructElem /S /TR /P 7 0 R /K [11 0 R 12 0 R]>>\nendobj\n',
      '11 0 obj\n<</Type /StructElem /S /TH /P 10 0 R /K 0>>\nendobj\n',
      '12 0 obj\n<</Type /StructElem /S /TH /P 10 0 R /K 0>>\nendobj\n',
      '13 0 obj\n<</Type /StructElem /S /TR /P 7 0 R /K [14 0 R 15 0 R]>>\nendobj\n',
      '14 0 obj\n<</Type /StructElem /S /TD /P 13 0 R /K 0>>\nendobj\n',
      '15 0 obj\n<</Type /StructElem /S /TD /P 13 0 R /K 0>>\nendobj\n',
    ];
    let pdf = '%PDF-1.7\n';
    const offsets = [0];
    for (const o of objs) { offsets.push(Buffer.byteLength(pdf, 'latin1')); pdf += o; }
    const xrefPos = Buffer.byteLength(pdf, 'latin1');
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \r\n`;
    for (let i = 1; i <= objs.length; i += 1) pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \r\n`;
    pdf += `trailer\n<</Size ${objs.length + 1} /Root 1 0 R>>\nstartxref\n${xrefPos}\n%%EOF\n`;

    const res = Core.finalizeTaggedPdfBytes(Buffer.from(pdf, 'latin1'), { title: 'Complex Raw Table', lang: 'en', pdfuaPart: 1 });
    expect(res.summary.idTreeEntriesAdded).toBe(3);
    expect(res.summary.complexTableHeaderLinksAdded).toBe(4); // 2 sub-headers + 2 data cells
    const s = res.bytes.toString('latin1');
    expect(s).toContain('/IDTree');
    expect(s).toContain('/ID (allo_th_001_000_00)');
    expect(s).toContain('/Headers [(allo_th_001_000_00) (allo_th_001_001_00)]');
    expect(s).toContain('/Headers [(allo_th_001_000_00) (allo_th_001_001_01)]');
  });

  it('enrichComplexTableHeadersInHtml solves 2D multi-row + colspan/rowspan tables into WCAG H43 id + headers while keeping simple tables clean', () => {
    const complexHtml = `
      <table>
        <thead>
          <tr><th rowspan="2">Level</th><th rowspan="2">School</th><th colspan="2">Enrollment</th></tr>
          <tr><th>FY25</th><th>FY26</th></tr>
        </thead>
        <tbody>
          <tr><th rowspan="2">High Schools</th><th>Deering High</th><td>920</td><td>945</td></tr>
          <tr><th>Portland High</th><td>880</td><td>910</td></tr>
        </tbody>
      </table>
    `;
    const out = Core.enrichComplexTableHeadersInHtml(Core.ensureTableHeaderScopesInHtml(complexHtml));
    // Verify <th> elements got deterministic ids
    expect(out).toContain('id="allo-th-t1-r0-c2"'); // Enrollment (colspan=2)
    expect(out).toContain('id="allo-th-t1-r1-c3"'); // FY26
    expect(out).toContain('id="allo-th-t1-r2-c0"'); // High Schools (rowspan=2)
    expect(out).toContain('id="allo-th-t1-r2-c1"'); // Deering High
    expect(out).toContain('id="allo-th-t1-r3-c1"'); // Portland High
    // Sub-header FY26 links up to Enrollment
    expect(out).toContain('id="allo-th-t1-r1-c3" headers="allo-th-t1-r0-c2"');
    // Data cell 945 (row 2, col 3) links to Enrollment, FY26, High Schools, Deering High!
    expect(out).toContain('<td headers="allo-th-t1-r0-c2 allo-th-t1-r1-c3 allo-th-t1-r2-c0 allo-th-t1-r2-c1">945</td>');
    // Data cell 910 (row 3, col 3) inherits rowspan High Schools + Portland High!
    expect(out).toContain('<td headers="allo-th-t1-r0-c2 allo-th-t1-r1-c3 allo-th-t1-r2-c0 allo-th-t1-r3-c1">910</td>');

    // Simple 1-row table must NOT get heavy id/headers bloat
    const simpleHtml = '<table><thead><tr><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>';
    expect(Core.enrichComplexTableHeadersInHtml(simpleHtml)).toBe(simpleHtml);
  });

  it('Comprehensive QA catches broken #anchor links and duplicate IDs, and Matterhorn catches missing /Outlines on 4+ page PDFs', () => {
    const buggyHtml = `<!DOCTYPE html><html lang="en"><head><title>Test</title></head><body>
      <a href="#missing-section">Jump to Missing</a>
      <main id="sec1"><h1>Title</h1><p id="sec1">Duplicate ID paragraph.</p></main>
    </body></html>`;
    const qa = ComprehensiveQa.runComprehensiveQaPass(buggyHtml);
    expect(qa.overallStatus).toBe('needs_fix');
    expect(qa.findings.some((f) => f.code === 'broken-internal-anchor')).toBe(true);
    expect(qa.findings.some((f) => f.code === 'duplicate-element-id')).toBe(true);

    // 4-page PDF without /Outlines must flag PDF2-Outlines
    const fourPageNoOutlines = Buffer.from([
      '%PDF-1.7',
      '1 0 obj<</Type /Catalog /Pages 2 0 R /Lang (en) /MarkInfo <</Marked true>> /ViewerPreferences <</DisplayDocTitle true>> /StructTreeRoot 7 0 R>>endobj',
      '2 0 obj<</Type /Pages /Count 4 /Kids [3 0 R 4 0 R 5 0 R 6 0 R]>>endobj',
      '3 0 obj<</Type /Page /Parent 2 0 R>>endobj',
      '4 0 obj<</Type /Page /Parent 2 0 R>>endobj',
      '5 0 obj<</Type /Page /Parent 2 0 R>>endobj',
      '6 0 obj<</Type /Page /Parent 2 0 R>>endobj',
      '7 0 obj<</Type /StructTreeRoot /K 8 0 R>>endobj',
      '8 0 obj<</Type /StructElem /S /Document /P 7 0 R>>endobj',
      '%%EOF',
    ].join('\n'), 'latin1');
    const mNoOut = Core.inspectPdfTagTreeMatterhorn(fourPageNoOutlines);
    expect(mNoOut.checkpoints.find((c) => c.id === 'PDF2-Outlines').pass).toBe(false);

    const fourPageWithOutlines = Buffer.from(fourPageNoOutlines.toString('latin1').replace('/Pages 2 0 R', '/Pages 2 0 R /Outlines 9 0 R'), 'latin1');
    const mWithOut = Core.inspectPdfTagTreeMatterhorn(fourPageWithOutlines);
    expect(mWithOut.checkpoints.find((c) => c.id === 'PDF2-Outlines').pass).toBe(true);
  });

  it('patchPdfMatterhornAttributes safely patches already-tagged original-layout PDFs (with existing XMP /Metadata) and is idempotent on rerun', () => {
    const xmpXml = '<x:xmpmeta><rdf:RDF><rdf:Description><dc:title><rdf:Alt><rdf:li>Budget</rdf:li></rdf:Alt></dc:title></rdf:Description></rdf:RDF></x:xmpmeta>';
    const objs = [
      '1 0 obj\n<</Type /Catalog /Pages 2 0 R /Metadata 14 0 R /MarkInfo <</Marked true>> /StructTreeRoot 6 0 R>>\nendobj\n',
      '2 0 obj\n<</Type /Pages /Count 1 /Kids [3 0 R]>>\nendobj\n',
      '3 0 obj\n<</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Annots [5 0 R]>>\nendobj\n',
      '4 0 obj\n<</Length 24>>\nstream\n/P <</MCID 0>> BDC EMC\n\nendstream\nendobj\n',
      '5 0 obj\n<</Type /Annot /Subtype /Link /Contents (PPS Home) /Rect [10 10 100 30] /A <</S /URI /URI (https://www.portlandschools.org/)>>>>\nendobj\n',
      '6 0 obj\n<</Type /StructTreeRoot /K 7 0 R>>\nendobj\n',
      '7 0 obj\n<</Type /StructElem /S /Document /P 6 0 R /K 8 0 R>>\nendobj\n',
      '8 0 obj\n<</Type /StructElem /S /Table /P 7 0 R /K [9 0 R 11 0 R]>>\nendobj\n',
      '9 0 obj\n<</Type /StructElem /S /TR /P 8 0 R /K [10 0 R]>>\nendobj\n',
      '10 0 obj\n<</Type /StructElem /S /TH /P 9 0 R /K 0>>\nendobj\n',
      '11 0 obj\n<</Type /StructElem /S /TR /P 8 0 R /K [12 0 R 13 0 R]>>\nendobj\n',
      '12 0 obj\n<</Type /StructElem /S /TH /P 11 0 R /K 0>>\nendobj\n',
      '13 0 obj\n<</Type /StructElem /S /TD /P 11 0 R /K 0>>\nendobj\n',
      `14 0 obj\n<</Type /Metadata /Subtype /XML /Length ${Buffer.byteLength(xmpXml, 'latin1')}>>\nstream\n${xmpXml}\nendstream\nendobj\n`,
    ];
    let pdf = '%PDF-1.7\n';
    const offsets = [0];
    for (const o of objs) { offsets.push(Buffer.byteLength(pdf, 'latin1')); pdf += o; }
    const xrefPos = Buffer.byteLength(pdf, 'latin1');
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \r\n`;
    for (let i = 1; i <= objs.length; i += 1) pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \r\n`;
    pdf += `trailer\n<</Size ${objs.length + 1} /Root 1 0 R>>\nstartxref\n${xrefPos}\n%%EOF\n`;
    const rawBuf = Buffer.from(pdf, 'latin1');

    const res = Core.patchPdfMatterhornAttributes(rawBuf, { lang: 'en' });
    expect(res.modified).toBe(true);
    expect(res.summary).toMatchObject({
      pageTabOrdersFixed: 1,
      linkFlagsFixed: 1,
      tableHeaderScopesAdded: 2,
      catalogLangAdded: true,
      displayDocTitleFixed: true,
    });
    const auditAfter = Core.inspectPdfTagTreeMatterhorn(res.bytes);
    expect(auditAfter.ok, JSON.stringify(auditAfter.checkpoints.filter((c) => !c.pass))).toBe(true);
    expect(auditAfter.passedChecks).toBe(11);

    // Second pass must be an exact no-op
    const rerun = Core.patchPdfMatterhornAttributes(res.bytes, { lang: 'en' });
    expect(rerun.modified).toBe(false);
    expect(rerun.bytes.equals(res.bytes)).toBe(true);
  });

  it('planLargeDocumentChunks computes balanced page_range slices, merges tiny tails, respects dense math and section breaks, and caps at 64 chunks', () => {
    const small = Core.planLargeDocumentChunks(12);
    expect(small.recommended).toBe(false);
    expect(small.chunks).toEqual([{ index: 1, startPage: 1, endPage: 12, pageRange: '1-12', pages: 12 }]);

    // 62-page Approved Budget: merges 2-page tail into 5th chunk (49-62) instead of creating an orphan 61-62 chunk
    const budget62 = Core.planLargeDocumentChunks(62);
    expect(budget62.recommended).toBe(true);
    expect(budget62.chunkCount).toBe(5);
    expect(budget62.chunks.map((c) => c.pageRange)).toEqual(['1-12', '13-24', '25-36', '37-48', '49-62']);
    expect(budget62.workflowHint).toContain('edited_html_parts');

    // Dense math tightens target chunk size to 8 pages
    const math32 = Core.planLargeDocumentChunks(32, { mathDensePages: [2, 5, 9, 14] });
    expect(math32.targetPagesPerChunk).toBe(8);
    expect(math32.chunks.map((c) => c.pageRange)).toEqual(['1-8', '9-16', '17-24', '25-32']);

    // Respects section breaks inside window
    const broken = Core.planLargeDocumentChunks(30, { breakBeforePages: [11, 21] });
    expect(broken.chunks[0].pageRange).toBe('1-10');
    expect(broken.chunks[1].pageRange).toBe('11-20');
    expect(broken.chunks[2].pageRange).toBe('21-30');

    // 900-page huge PDF stays <= 64 chunks
    const huge = Core.planLargeDocumentChunks(900);
    expect(huge.chunkCount).toBeLessThanOrEqual(64);
    expect(huge.chunks[huge.chunks.length - 1].endPage).toBe(900);
  });

  it('renders a rich multi-element HTML doc through real Chromium to BOTH PDF/UA-1 and PDF/UA-2 passing 10/10 Matterhorn checkpoints AND veraPDF 1.30.2 (0 failed checks)', async () => {
    const resolved = Driver.resolveChromium();
    expect(resolved.installed).toBe(true);
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Portland Public Schools Accessibility Benchmark</title>
</head>
<body>
  <main>
    <h1>Portland Public Schools Accessibility Benchmark</h1>
    <p>Visit the <a href="https://www.portlandschools.org/">Portland Public Schools website</a> for official public notices.</p>
    <h2>Program Summary</h2>
    <ul>
      <li>Tagged PDF/UA-1 and PDF/UA-2 verification</li>
      <li>Screen-reader table header scope attributes</li>
    </ul>
    <figure>
      <img src="${tinyPng}" alt="Blue square representing school district color swatch" width="24" height="24">
      <figcaption>District brand color reference.</figcaption>
    </figure>
    <h2>Enrollment Overview</h2>
    <table>
      <caption>Annual School Enrollment</caption>
      <thead>
        <tr><th rowspan="2">Level</th><th rowspan="2">School</th><th colspan="2">Enrollment</th></tr>
        <tr><th>FY2025</th><th>FY2026</th></tr>
      </thead>
      <tbody>
        <tr><th rowspan="2">High Schools</th><th>Deering High</th><td>920</td><td>945</td></tr>
        <tr><th>Portland High</th><td>880</td><td>910</td></tr>
      </tbody>
    </table>
    <h3>Formula Example</h3>
    <p>Growth rate formula: <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="r equals open paren b minus a close paren over a"><mi>r</mi><mo>=</mo><mfrac><mrow><mi>b</mi><mo>-</mo><mi>a</mi></mrow><mi>a</mi></mfrac></math>.</p>
  </main>
</body>
</html>`;

    const browser = await resolved.chromium.launch({ headless: true, args: Core.CHROMIUM_PRIVACY_ARGS.slice() });
    const tmp = makeTmp('allo-matterhorn-');
    try {
      // 1. PDF/UA-1
      const ua1 = await ChromiumPdf.renderHtmlToTaggedPdf(browser, html, {
        title: 'Portland Public Schools Accessibility Benchmark',
        lang: 'en',
        pdfuaPart: 1,
      });
      expect(ua1.pdfUaFinalization.linkContentsAdded).toBeGreaterThanOrEqual(1);
      const ua1Str = ua1.bytes.toString('latin1');
      expect(ua1Str).toContain('/Tabs /S');
      expect(ua1Str).toContain('/Scope /Column');
      expect(ua1Str).toContain('/Scope /Row');
      expect(ua1Str).toContain('/IDTree');
      expect(ua1Str).toContain('/Headers [');

      const m1 = Core.inspectPdfTagTreeMatterhorn(ua1.bytes);
      expect(m1.failedChecks, JSON.stringify(m1.checkpoints.filter((c) => !c.pass))).toBe(0);
      expect(m1.passedChecks).toBe(11);
      expect(m1.ok).toBe(true);
      expect(m1.summaryCounts.thCells).toBeGreaterThanOrEqual(5);

      const ua1Path = path.join(tmp, 'bench_ua1.pdf');
      fs.writeFileSync(ua1Path, ua1.bytes);
      if (fs.existsSync(VERAPDF_JAR)) {
        const vp1 = await runVeraPdf(ua1Path, 'ua1');
        expect(vp1.failedChecks).toBe(0);
        expect(vp1.compliant).toBe(true);
      }

      // 2. PDF/UA-2
      const ua2 = await ChromiumPdf.renderHtmlToTaggedPdf(browser, html, {
        title: 'Portland Public Schools Accessibility Benchmark',
        lang: 'en',
        pdfuaPart: 2,
      });
      const m2 = Core.inspectPdfTagTreeMatterhorn(ua2.bytes);
      expect(m2.failedChecks, JSON.stringify(m2.checkpoints.filter((c) => !c.pass))).toBe(0);
      expect(m2.passedChecks).toBe(11);
      expect(m2.ok).toBe(true);

      const ua2Path = path.join(tmp, 'bench_ua2.pdf');
      fs.writeFileSync(ua2Path, ua2.bytes);
      if (fs.existsSync(VERAPDF_JAR)) {
        const vp2 = await runVeraPdf(ua2Path, 'ua2');
        expect(vp2.failedChecks).toBe(0);
        expect(vp2.compliant).toBe(true);
      }

      // 3. Comprehensive 3-stage QA integrates Stage 1B Matterhorn PDF tag-tree audit
      const qaPass = await ComprehensiveQa.runFullThreeStageQa({
        html: Core.ensureTableHeaderScopesInHtml(html),
        pdfBytes: ua2.bytes,
        skipSpeechDryRun: true,
        skipVisionQa: true,
      });
      expect(qaPass.stagesCompleted).toContain('stage_1b_pdf_matterhorn_tag_tree');
      expect(qaPass.pdfMatterhornAudit.ok).toBe(true);
      expect(qaPass.pdfMatterhornAudit.passedChecks).toBe(11);
      expect(qaPass.overallStatus).not.toBe('needs_fix');

      // Untagged PDF must be caught as needs_fix by Stage 1B
      const untaggedPdf = Buffer.from('%PDF-1.7\n1 0 obj<</Type /Catalog /Pages 2 0 R>>endobj\n2 0 obj<</Type /Pages /Count 1 /Kids [3 0 R]>>endobj\n3 0 obj<</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792]>>endobj\n%%EOF', 'latin1');
      const qaFail = await ComprehensiveQa.runFullThreeStageQa({
        html: Core.ensureTableHeaderScopesInHtml(html),
        pdfBytes: untaggedPdf,
        skipSpeechDryRun: true,
        skipVisionQa: true,
      });
      expect(qaFail.pdfMatterhornAudit.ok).toBe(false);
      expect(qaFail.pdfMatterhornAudit.failedChecks).toBeGreaterThanOrEqual(3);
      expect(qaFail.overallStatus).toBe('needs_fix');
    } finally {
      await browser.close();
    }
  });

  it('Stage 1 QA avoids rowspan false positives on valid complex tables, flags genuinely uneven tables, catches unlabeled form controls, and flags unmarked inline Arabic/RTL segments', () => {
    // 1. Valid complex table with rowspan="2" + colspan="2" must NOT trigger table-uneven-column-count
    const validComplexHtml = `<!DOCTYPE html><html lang="en"><head><title>Budget</title></head><body><main>
      <h1>FY27 Budget</h1>
      <table>
        <caption>Budget comparison by department</caption>
        <thead>
          <tr><th rowspan="2" scope="col">Department</th><th colspan="2" scope="colgroup">FY26 vs FY27</th></tr>
          <tr><th scope="col">FY26</th><th scope="col">FY27</th></tr>
        </thead>
        <tbody>
          <tr><th scope="row">Instruction</th><td>$10M</td><td>$11M</td></tr>
        </tbody>
      </table>
      <form>
        <label for="email">Email</label><input id="email" type="email">
        <label>Notes <textarea></textarea></label>
        <input type="hidden" name="csrf" value="1">
        <input type="submit" value="Send">
      </form>
    </main></body></html>`;
    const passQa = ComprehensiveQa.runComprehensiveQaPass(validComplexHtml);
    expect(passQa.findings.some((f) => f.code === 'table-uneven-column-count')).toBe(false);
    expect(passQa.findings.some((f) => f.code === 'form-control-missing-label')).toBe(false);
    expect(passQa.failCount).toBe(0);

    // 2. Genuinely uneven table + unlabeled <input> + unmarked Arabic block inside English doc
    const badHtml = `<!DOCTYPE html><html lang="en"><head><title>Multilingual Flyer</title></head><body><main>
      <h1>Family Flyer</h1>
      <table>
        <caption>Broken row count</caption>
        <thead><tr><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th></tr></thead>
        <tbody><tr><td>1</td><td>2</td></tr></tbody>
      </table>
      <form><input id="orphan" type="text" placeholder="Student Name"></form>
      <section><p>مرحبا بكم في مدارس بورتلاند العامة للعام الدراسي الجديد</p></section>
    </main></body></html>`;
    const badQa = ComprehensiveQa.runComprehensiveQaPass(badHtml);
    expect(badQa.findings.some((f) => f.code === 'table-uneven-column-count')).toBe(true);
    expect(badQa.findings.some((f) => f.code === 'form-control-missing-label')).toBe(true);
    expect(badQa.findings.some((f) => f.code === 'unmarked-inline-rtl-segment')).toBe(true);
    expect(badQa.overallStatus).toBe('needs_fix');

    // 3. Marked dir="rtl" suppresses unmarked-inline-rtl-segment
    const markedRtlHtml = badHtml.replace('<section><p>', '<section lang="ar" dir="rtl"><p>');
    const rtlOkQa = ComprehensiveQa.runComprehensiveQaPass(markedRtlHtml);
    expect(rtlOkQa.findings.some((f) => f.code === 'unmarked-inline-rtl-segment')).toBe(false);
  });

  it('prepareHtmlForChromiumPdf preserves single-quoted wide-table classes and injects figure/caption page-break CSS without disturbing default page margin', () => {
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Report</title></head><body><main>
      <h1>Annual Report</h1>
      <figure><img src="data:image/png;base64,abc" alt="Campus photo"><figcaption>Portland High School</figcaption></figure>
      <table class='budget-grid'><caption>8-Column Matrix</caption><thead><tr><th>C1</th><th>C2</th><th>C3</th><th>C4</th><th>C5</th><th>C6</th><th>C7</th><th>C8</th></tr></thead><tbody><tr><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td></tr></tbody></table>
    </main></body></html>`;
    const prepared = Core.prepareHtmlForChromiumPdf(html, { title: 'Report' });
    expect(prepared.html).toContain('class="budget-grid allo-wide-table"');
    expect(prepared.html).not.toMatch(/class="allo-wide-table"\s+class='/);
    expect(prepared.html).toContain('data-allo-figure-print="1"');
    expect(prepared.html).toContain('figure{break-inside:avoid;page-break-inside:avoid;}');
    expect(prepared.html).toContain('data-allo-default-page-margin="1"');
  });

  it('buildOrganizationShowcasePortal emits noindex/no-referrer meta tags, Cloudflare _headers, robots.txt, and Reset filters button', () => {
    const Showcase = require('../desktop/mcp/remediation_showcase_builder.cjs');
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-showcase-hardened-'));
    try {
      const built = Showcase.buildOrganizationShowcasePortal({
        outputDir: outDir,
        orgName: 'Maine Pilot District',
        results: [
          { id: 'doc1', title: 'Family Handbook', category: 'Handbook', origFailedChecks: 12, newFailedChecks: 0, newPassedChecks: 1200, relHtml: 'docs/doc1.html', relPdf: 'docs/doc1.pdf' },
          { id: 'doc2', title: 'FY27 Budget', category: 'Finance', origFailedChecks: 45, newFailedChecks: 0, newPassedChecks: 4500, relHtml: 'docs/doc2.html', relPdf: 'docs/doc2.pdf' },
        ],
      });
      expect(fs.existsSync(built.headersPath)).toBe(true);
      expect(fs.existsSync(built.robotsPath)).toBe(true);
      const headers = fs.readFileSync(built.headersPath, 'utf8');
      expect(headers).toContain('X-Robots-Tag: noindex, nofollow');
      expect(headers).toContain('X-Content-Type-Options: nosniff');
      expect(headers).toContain('Referrer-Policy: no-referrer');
      expect(fs.readFileSync(built.robotsPath, 'utf8')).toContain('Disallow: /');
      const idx = fs.readFileSync(built.indexPath, 'utf8');
      expect(idx).toContain('<meta name="robots" content="noindex, nofollow">');
      expect(idx).toContain('<meta name="referrer" content="no-referrer">');
      expect(idx).toContain('id="resetFilter"');
    } finally {
      fs.rmSync(outDir, { recursive: true, force: true });
    }
  });
});
