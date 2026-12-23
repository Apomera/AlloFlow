import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const Verification = require('../desktop/mcp/remediation_verification.cjs');
const AccessibleHtmlEdit = require('../desktop/mcp/accessible_html_edit.cjs');
const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');

const DRIVER_SRC = readFileSync(resolve(process.cwd(), 'desktop/mcp/remediation_headless_driver.cjs'), 'utf8');
const CHROMIUM_PDF_SRC = readFileSync(resolve(process.cwd(), 'desktop/mcp/remediation_chromium_pdf.cjs'), 'utf8');
const MCP_STDIO_SRC = readFileSync(resolve(process.cwd(), 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs'), 'utf8');

describe('Round 13 Track A1 — veraPDF bounded output & fail-closed overflow', () => {
  it('uses --maxfailuresdisplayed and --disableerrormessages (never --maxfailures) with 16 MiB cap + compact retry', () => {
    const start = DRIVER_SRC.indexOf('async function validatePdfUaCli(');
    expect(start).toBeGreaterThan(-1);
    const slice = DRIVER_SRC.slice(start, start + 11500);
    expect(slice).toContain('--maxfailuresdisplayed');
    expect(slice).toContain('--disableerrormessages');
    expect(slice).not.toMatch(/['"]--maxfailures['"]/);
    expect(slice).toContain('16 * 1024 * 1024');
    expect(slice).toContain('ALLOFLOW_VERAPDF_STDOUT_OVERFLOW');
  });

  it('dynamically retries veraPDF once with --maxfailuresdisplayed 1 on stdout overflow and fails closed if retry also overflows', async () => {
    const { EventEmitter } = await import('node:events');
    const fs = await import('node:fs');
    const os = await import('node:os');
    const path = await import('node:path');
    const tmpPdf = path.join(os.tmpdir(), 'r13-verapdf-retry-' + Date.now() + '.pdf');
    fs.writeFileSync(tmpPdf, Buffer.from('%PDF-1.7\n1 0 obj<<>>endobj\n%%EOF\n', 'latin1'));
    try {
      // Case 1: first attempt overflows maxStdoutBytes, compact retry succeeds
      const calls1 = [];
      const driver1 = Driver.createDriver({
        spawnProcess: (_bin, args) => {
          calls1.push(args);
          const child = new EventEmitter();
          child.stdout = new EventEmitter();
          child.stderr = new EventEmitter();
          child.kill = () => { process.nextTick(() => child.emit('close', null, 'SIGTERM')); };
          process.nextTick(() => {
            if (calls1.length === 1) {
              child.stdout.emit('data', Buffer.alloc(600, 'x'));
            } else {
              const okJson = JSON.stringify({
                report: {
                  buildInformation: { releaseDetails: [{ id: 'core', version: '1.30.2' }] },
                  jobs: [{
                    validationResult: [{
                      compliant: true,
                      details: { passedRules: 50, failedRules: 0, passedChecks: 1200, failedChecks: 0, ruleSummaries: [] },
                    }],
                  }],
                },
              });
              child.stdout.emit('data', Buffer.from(okJson, 'utf8'));
              child.emit('close', 0, null);
            }
          });
          return child;
        },
      });
      const res1 = await driver1.validatePdfUaCli({ filePath: tmpPdf, profile: 'ua2', maxStdoutBytes: 512 });
      expect(calls1.length).toBe(2);
      expect(calls1[0]).toContain('--maxfailuresdisplayed');
      expect(calls1[0]).toContain('5');
      expect(calls1[0]).toContain('--disableerrormessages');
      expect(calls1[0]).not.toContain('--maxfailures');
      expect(calls1[1]).toContain('--maxfailuresdisplayed');
      expect(calls1[1]).toContain('1');
      expect(res1.status).toBe('compliant');
      expect(res1.passedChecks).toBe(1200);

      // Case 2: both primary and compact retry overflow => fail closed
      let calls2 = 0;
      const driver2 = Driver.createDriver({
        spawnProcess: () => {
          calls2 += 1;
          const child = new EventEmitter();
          child.stdout = new EventEmitter();
          child.stderr = new EventEmitter();
          child.kill = () => { process.nextTick(() => child.emit('close', null, 'SIGTERM')); };
          process.nextTick(() => {
            child.stdout.emit('data', Buffer.alloc(2048, 'x'));
          });
          return child;
        },
      });
      await expect(driver2.validatePdfUaCli({ filePath: tmpPdf, profile: 'ua2', maxStdoutBytes: 512 }))
        .rejects.toThrow(/exceeded|overflow/i);
      expect(calls2).toBe(2);
    } finally {
      try { fs.unlinkSync(tmpPdf); } catch (_) {}
    }
  });
});

describe('Round 13 Track A2 — Stratified & multi-batch Visual QA', () => {
  it('selects all pages for <=12 page documents with samplingStrategy=full', () => {
    const res = Verification.selectStratifiedVisualQaPages(10, { maxPages: 'auto', pagesPerBatch: 8 });
    expect(res.samplingStrategy).toBe('full');
    expect(res.pageNumbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(res.totalPdfPages).toBe(10);
  });

  it('selects stratified opening, closing, priority, and interior strata for 22, 62, and 130 page docs', () => {
    const r22 = Verification.selectStratifiedVisualQaPages(22, { maxPages: 'auto', pagesPerBatch: 8, priorityPages: [7, 14] });
    expect(r22.pageNumbers.length).toBeGreaterThanOrEqual(12);
    expect(r22.pageNumbers.length).toBeLessThanOrEqual(16);
    expect(r22.pageNumbers.slice(0, 3)).toEqual([1, 2, 3]);
    expect(r22.pageNumbers.slice(-2)).toEqual([21, 22]);
    expect(r22.pageNumbers).toContain(7);
    expect(r22.pageNumbers).toContain(14);
    expect(r22.samplingStrategy).toBe('stratified-multibatch');

    const r62 = Verification.selectStratifiedVisualQaPages(62, { maxPages: 'auto', pagesPerBatch: 8, priorityPages: [14, 29, 44] });
    expect(r62.pageNumbers.length).toBe(24);
    expect(r62.batchCount).toBe(3);
    expect(r62.pageNumbers.slice(0, 3)).toEqual([1, 2, 3]);
    expect(r62.pageNumbers.slice(-2)).toEqual([61, 62]);
    // Every quarter of the 62-page doc is represented
    expect(r62.pageNumbers.some((p) => p >= 4 && p <= 15)).toBe(true);
    expect(r62.pageNumbers.some((p) => p >= 16 && p <= 31)).toBe(true);
    expect(r62.pageNumbers.some((p) => p >= 32 && p <= 46)).toBe(true);
    expect(r62.pageNumbers.some((p) => p >= 47 && p <= 60)).toBe(true);
    // Strictly ascending unique integers in bounds
    for (let i = 1; i < r62.pageNumbers.length; i += 1) {
      expect(r62.pageNumbers[i]).toBeGreaterThan(r62.pageNumbers[i - 1]);
    }

    const r130 = Verification.selectStratifiedVisualQaPages(130, { maxPages: 'auto', pagesPerBatch: 8 });
    expect(r130.pageNumbers.length).toBeGreaterThanOrEqual(24);
    expect(r130.pageNumbers.length).toBeLessThanOrEqual(32);
    expect(r130.batchCount).toBeGreaterThanOrEqual(3);
    expect(r130.pageNumbers.slice(0, 3)).toEqual([1, 2, 3]);
    expect(r130.pageNumbers[r130.pageNumbers.length - 1]).toBe(130);
  });

  it('caps priority pages to <=50% of interior slots so dense clusters cannot starve later pages', () => {
    const cluster = Array.from({ length: 20 }, (_, i) => i + 4);
    const res = Verification.selectStratifiedVisualQaPages(62, { maxPages: 16, pagesPerBatch: 8, priorityPages: cluster });
    expect(res.pageNumbers.length).toBe(16);
    expect(res.pageNumbers.some((p) => p >= 40 && p <= 60)).toBe(true);
  });

  it('formats compressed page ranges cleanly', () => {
    expect(Verification.formatVisualQaPageRanges([1, 2, 3, 8, 12, 13, 14, 61, 62])).toBe('1\u20133, 8, 12\u201314, 61\u201362');
    expect(Verification.formatVisualQaPageRanges([5])).toBe('5');
    expect(Verification.formatVisualQaPageRanges([])).toBe('');
  });

  it('normalizes aiVisualQa metadata with honest page denominators and strategy', () => {
    const norm = Verification.normalizeAiVisualQa({
      status: 'pass',
      pagesInspected: 6,
      totalPdfPages: 62,
      pageNumbersInspected: [1, 2, 3, 14, 61, 62, 999],
      samplingStrategy: 'stratified-multibatch',
      batchesCompleted: 3,
      batchesRequested: 3,
    });
    expect(norm.totalPdfPages).toBe(62);
    expect(norm.pagesInspected).toBe(6);
    expect(norm.pageNumbersInspected).toEqual([1, 2, 3, 14, 61, 62]);
    expect(norm.samplingStrategy).toBe('stratified-multibatch');
    expect(norm.batchesCompleted).toBe(3);
    expect(norm.batchesRequested).toBe(3);
  });
});

describe('Round 13 Track A3 — Section-chunked HTML stitcher, wide-table CSS, RTL print fix & MCP schema', () => {
  it('stitches multi-part HTML, remaps colliding IDs & IDREFs, normalizes headings, and preserves RTL', () => {
    const part1 = '<!doctype html><html lang="en"><head><title>FY2021 Budget</title></head><body>'
      + '<a class="skip-link" href="#main">Skip to main</a>'
      + '<main id="main"><h1>FY2021 Approved Budget</h1><h2 id="sec">Executive Summary</h2>'
      + '<p>See <a href="#sec">Executive Summary</a>.</p>'
      + '<label for="inp">Code</label><input id="inp" type="text">'
      + '</main></body></html>';
    const part2 = '<!doctype html><html lang="en"><body>'
      + '<a class="skip-link" href="#main">Skip to main</a>'
      + '<main id="main"><h1>FY2021 Approved Budget</h1><h2 id="sec">School Allocations</h2>'
      + '<p>Jump to <a href="#sec">School Allocations</a>.</p>'
      + '<table><thead><tr><th id="th1">School</th><th id="th2">FY21</th></tr></thead>'
      + '<tbody><tr><th id="r1" scope="row">Rowe</th><td headers="th2 r1">$4,100,000</td></tr></tbody></table>'
      + '</main></body></html>';
    const part3 = '<!doctype html><html lang="en"><body>'
      + '<main id="main"><h1>Appendix A: Staffing</h1>'
      + '<table><thead><tr>' + Array.from({ length: 10 }, (_, i) => '<th>Col ' + (i + 1) + '</th>').join('') + '</tr></thead>'
      + '<tbody><tr>' + Array.from({ length: 10 }, (_, i) => '<td>' + (i + 1) + '</td>').join('') + '</tr></tbody></table>'
      + '</main></body></html>';

    const stitched = AccessibleHtmlEdit.stitchRemediatedHtmlSections([part1, part2, part3], { title: 'FY2021 Approved Budget' }, DOMParser);
    expect(stitched.ok).toBe(true);
    expect(stitched.html).toContain('@page wide');
    expect(stitched.html).toContain('table-header-group');
    expect(stitched.html).toContain('.skip-link');

    const doc = new DOMParser().parseFromString(stitched.html, 'text/html');
    expect(doc.querySelectorAll('nav.skip-nav').length).toBe(1);
    expect(doc.querySelectorAll('a.skip-link').length).toBe(1);
    expect(doc.querySelector('nav.skip-nav a.skip-link')).not.toBeNull();
    // Deduplicating <nav class="skip-nav"> wrappers across stitched parts produces exactly one skip landmark
    const wrappedPart = '<!doctype html><html lang="en"><body><nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main">Skip</a></nav><main id="main"><p>Part content.</p></main></body></html>';
    const stitchedWrapped = AccessibleHtmlEdit.stitchRemediatedHtmlSections([wrappedPart, part2], { title: 'Wrapped Skip' }, DOMParser);
    const wrappedDoc = new DOMParser().parseFromString(stitchedWrapped.html, 'text/html');
    expect(wrappedDoc.querySelectorAll('nav.skip-nav').length).toBe(1);
    expect(wrappedDoc.querySelectorAll('a.skip-link').length).toBe(1);
    // Exactly one H1
    const h1s = doc.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0].textContent).toContain('FY2021 Approved Budget');
    // Distinct part3 H1 was demoted to H2
    const h2Texts = Array.from(doc.querySelectorAll('h2')).map((h) => h.textContent.trim());
    expect(h2Texts).toContain('Appendix A: Staffing');
    // Zero duplicate IDs globally
    const allIds = Array.from(doc.querySelectorAll('[id]')).map((el) => el.id);
    expect(new Set(allIds).size).toBe(allIds.length);
    // Intra-part href="#sec" in part 2 still resolves to an existing element
    const links = Array.from(doc.querySelectorAll('a[href^="#"]'));
    for (const a of links) {
      const targetId = a.getAttribute('href').slice(1);
      expect(doc.getElementById(targetId)).not.toBeNull();
    }
    // headers="th2 r1" tokens still resolve to existing <th> IDs
    const tdWithHeaders = doc.querySelector('td[headers]');
    expect(tdWithHeaders).not.toBeNull();
    for (const ref of tdWithHeaders.getAttribute('headers').trim().split(/\s+/)) {
      expect(doc.getElementById(ref)).not.toBeNull();
    }
    // Wide 10-col table got landscape class
    expect(doc.querySelector('table.allo-wide-table')).not.toBeNull();
  });

  it('rejects <script> active content in any stitched part fail-closed', () => {
    expect(() => AccessibleHtmlEdit.stitchRemediatedHtmlSections([
      '<html><body><main><h1>A</h1><p>ok</p></main></body></html>',
      '<html><body><main><h2>B</h2><script>alert(1)</script></main></body></html>',
    ], {}, DOMParser)).toThrow(/stitch_active_html_blocked|active_content|script/i);
  });

  it('scans wide tables past 64 KB in prepareHtmlForChromiumPdf and hides .skip-link in print CSS', () => {
    const padding = '<p>' + 'Narrative budget text. '.repeat(4500) + '</p>';
    const html = '<!doctype html><html lang="ar" dir="rtl"><head><title>RTL Wide</title></head><body>'
      + '<a class="skip-link" href="#main">Skip</a><main id="main"><h1>Budget</h1>'
      + padding
      + '<table><thead><tr>' + Array.from({ length: 10 }, (_, i) => '<th>C' + i + '</th>').join('') + '</tr></thead>'
      + '<tbody><tr>' + Array.from({ length: 10 }, (_, i) => '<td>' + i + '</td>').join('') + '</tr></tbody></table>'
      + '</main></body></html>';
    const prep = PdfCore.prepareHtmlForChromiumPdf(html, { title: 'RTL Wide', lang: 'ar' });
    expect(prep.html).toContain('@page wide');
    expect(prep.html).toContain('allo-wide-table');
    expect(prep.html).toContain('data-allo-skiplink-print');
    expect(prep.html).toContain('.skip-link{display:none!important;}');
  });

  it('exposes edited_html_parts on 3 MCP finalize/agent tools while staying at 49 tools and < 65,000 B', () => {
    expect(MCP_STDIO_SRC).toContain('edited_html_parts');
    const script = `
      const cp = require('child_process');
      const child = cp.spawn(process.execPath, ['desktop/mcp/alloflow-remediation-mcp-stdio.cjs'], { stdio: ['pipe', 'pipe', 'pipe'] });
      let out = '';
      child.stdout.on('data', d => { out += d.toString('utf8'); });
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'r13-test', version: '1.0' } } }) + '\\n');
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\\n');
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) + '\\n');
      setTimeout(() => {
        child.kill();
        for (const line of out.split(/\\r?\\n/).filter(Boolean)) {
          try {
            const msg = JSON.parse(line);
            if (msg.id === 2 && msg.result && Array.isArray(msg.result.tools)) {
              const tools = msg.result.tools;
              const bytes = Buffer.byteLength(JSON.stringify(tools), 'utf8');
              const withParts = tools.filter(t => t.inputSchema && t.inputSchema.properties && t.inputSchema.properties.edited_html_parts).map(t => t.name);
              process.stdout.write(JSON.stringify({ count: tools.length, bytes, withParts }));
              process.exit(0);
            }
          } catch (_) {}
        }
        process.exit(1);
      }, 2000);
    `;
    const r = spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', timeout: 10000 });
    expect(r.status).toBe(0);
    const meta = JSON.parse(r.stdout);
    // 2026-12-15: 50 since f302932b9a (connector 0.13.1) added pdf_remediate_build_batch_index.
    expect(meta.count).toBe(50);
    expect(meta.bytes).toBeLessThan(65000);
    expect(meta.withParts).toEqual(expect.arrayContaining([
      'pdf_remediate_agent_start',
      'pdf_finalize_edited_html',
      'pdf_finalize_edited_html_start',
    ]));
  });
});

describe('Round 13 Track A4 — Adaptive timeouts, 24 MiB cap, and oversized inline PDF guard', () => {
  it('raises MAX_HTML_BYTES to 24 MiB', () => {
    expect(PdfCore.MAX_HTML_BYTES).toBe(24 * 1024 * 1024);
  });

  it('scales Chromium PDF timeout adaptively up to 300000ms', () => {
    expect(CHROMIUM_PDF_SRC).toContain('Math.min(300000, Math.max(60000');
    expect(CHROMIUM_PDF_SRC).toContain('ALLOFLOW_MCP_CHROMIUM_PDF_TIMEOUT_MS');
  });

  it('guards whole-PDF >18 MB runs from blowing Gemini inline payload cap without disturbing rangeRunNeedsImageMode', () => {
    const MB = (n) => Math.ceil(n * 1048576 * 4 / 3);
    expect(Driver.oversizedPdfNeedsImageMode({ visionMode: undefined, modelBridge: null, fileName: 'budget.pdf', pageRange: null, base64Length: MB(22) })).toBe(true);
    expect(Driver.oversizedPdfNeedsImageMode({ visionMode: undefined, modelBridge: null, fileName: 'budget.pdf', pageRange: null, base64Length: MB(12) })).toBe(false);
    expect(Driver.oversizedPdfNeedsImageMode({ visionMode: undefined, modelBridge: null, fileName: 'budget.pdf', pageRange: [1, 10], base64Length: MB(22) })).toBe(false);
    expect(Driver.oversizedPdfNeedsImageMode({ visionMode: 'images', modelBridge: null, fileName: 'budget.pdf', pageRange: null, base64Length: MB(22) })).toBe(false);
    expect(Driver.oversizedPdfNeedsImageMode({ visionMode: undefined, modelBridge: () => {}, fileName: 'budget.pdf', pageRange: null, base64Length: MB(22) })).toBe(false);
  });
});
