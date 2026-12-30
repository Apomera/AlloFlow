import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const BatchIndex = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_batch_index.cjs'));
const ShowcaseBuilder = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_showcase_builder.cjs'));
const AuditKits = require(path.join(ROOT, 'dev-tools', 'audit_review_kits.cjs'));

function mkTmp(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function extractInlineCsvCell(html) {
  const m = html.match(/function csvCell\(val\) \{[\s\S]*?\n\s*\}/);
  expect(m, 'inline csvCell helper must exist in generated HTML').toBeTruthy();
  const ctx = {};
  vm.runInNewContext(`${m[0]}\nthis.csvCell = csvCell;`, ctx);
  return ctx.csvCell;
}

function attachBlobCapture(win) {
  const captured = [];
  let lastDownload = null;
  let lastBlobText = null;
  win.Blob = class MockBlob {
    constructor(parts, opts) {
      this.parts = parts;
      this.type = opts && opts.type;
      lastBlobText = parts.join('');
    }
  };
  win.URL.createObjectURL = () => {
    const u = `blob:mock-${captured.length + 1}`;
    captured.push({ url: u, text: lastBlobText });
    return u;
  };
  win.URL.revokeObjectURL = () => {};
  const origClick = win.HTMLAnchorElement.prototype.click;
  win.HTMLAnchorElement.prototype.click = function () {
    lastDownload = this.getAttribute('download');
  };
  return {
    captured,
    getLastDownload: () => lastDownload,
    restore: () => { win.HTMLAnchorElement.prototype.click = origClick; },
  };
}

describe('Wave 12 CSV export & audit markdown dashboard (2026-12-20)', () => {
  it('remediation_batch_index neutralizes CSV formulas and exports only visible sorted rows', () => {
    const dir = mkTmp('alloflow-w12-batch-');
    try {
      const d1 = path.join(dir, 'remediated_documents', '01_formula_doc');
      const d2 = path.join(dir, 'remediated_documents', '02_beta_doc');
      fs.mkdirSync(d1, { recursive: true });
      fs.mkdirSync(d2, { recursive: true });
      fs.writeFileSync(path.join(d1, '00_ORIGINAL_SOURCE.pdf'), '%PDF-1.4\n%%EOF\n', 'utf8');
      fs.writeFileSync(path.join(d1, '01_ACCESSIBLE_HTML_PREFERRED.html'), '<!DOCTYPE html><html lang="en"><head><title>=SUM(A1:A2) Report</title></head><body><main><h1>=SUM(A1:A2) Report</h1></main></body></html>', 'utf8');
      fs.writeFileSync(path.join(d2, '00_ORIGINAL_SOURCE.pdf'), '%PDF-1.4\n%%EOF\n', 'utf8');
      fs.writeFileSync(path.join(d2, '01_ACCESSIBLE_HTML_PREFERRED.html'), '<!DOCTYPE html><html lang="en"><head><title>Beta Handbook</title></head><body><main><h1>Beta Handbook</h1></main></body></html>', 'utf8');

      const built = BatchIndex.buildBatchReviewIndex({ dirPath: dir, title: 'Wave 12 Batch Hub' });
      const html = fs.readFileSync(built.startHerePath, 'utf8');

      // Direct vm test of inline csvCell formula-injection guard
      const csvCell = extractInlineCsvCell(html);
      expect(csvCell('=cmd|"/c calc"!A0')).toBe('"\'=cmd|""/c calc""!A0"');
      expect(csvCell('+1')).toBe('"\'+1"');
      expect(csvCell('-2')).toBe('"\'-2"');
      expect(csvCell('@foo')).toBe('"\'@foo"');
      expect(csvCell('\tfoo')).toBe('"\'\tfoo"');
      expect(csvCell('\rfoo')).toBe('"\'\nfoo"');
      expect(csvCell('  =1+1')).toBe('"\'  =1+1"');
      expect(csvCell('Normal Title')).toBe('"Normal Title"');

      // Print CSS hides .search-row containing #export-csv-btn
      expect(html).toMatch(/@media print\s*\{[\s\S]*\.search-row[\s\S]*display:\s*none/i);

      const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.org/hub/00_START_HERE.html' });
      const doc = dom.window.document;
      const cap = attachBlobCapture(dom.window);
      try {
        const exportBtn = doc.getElementById('export-csv-btn');
        const search = doc.getElementById('doc-search');
        const status = doc.getElementById('result-status');
        expect(exportBtn).toBeTruthy();

        // Filter down to the formula title row only
        search.value = 'sum';
        search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
        exportBtn.click();

        expect(cap.getLastDownload()).toBe('alloflow-review-hub.csv');
        expect(cap.captured.length).toBe(1);
        const csvLines = cap.captured[0].text.trim().split('\r\n');
        expect(csvLines.length).toBe(2);
        expect(csvLines[1].startsWith('"\'=SUM(A1:A2) Report"')).toBe(true);
        expect(status.textContent).toBe('Exported 1 visible row(s) to CSV.');

        // Zero visible rows announces without generating a download
        search.value = 'no-match-xyz';
        search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
        exportBtn.click();
        expect(cap.captured.length).toBe(1);
        expect(status.textContent).toBe('No visible rows to export.');
      } finally {
        cap.restore();
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('remediation_showcase_builder neutralizes CSV formulas and exports only visible rows', () => {
    const dir = mkTmp('alloflow-w12-showcase-');
    try {
      const built = ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: dir,
        orgName: 'Wave 12 Pilot',
        results: [
          { id: 'd1', title: '@HYPERLINK("https://evil") Guide', category: 'Policy', origFailedChecks: 10, newFailedChecks: 0, newPassedChecks: 100, relHtml: 'd1.html' },
          { id: 'd2', title: 'Transit Map', category: 'Transit', origFailedChecks: 4, newFailedChecks: 0, newPassedChecks: 50, relHtml: 'd2.html' },
        ],
      });
      const html = fs.readFileSync(built.indexPath, 'utf8');

      const csvCell = extractInlineCsvCell(html);
      expect(csvCell('=cmd')).toBe('"\'=cmd"');
      expect(csvCell('+1')).toBe('"\'+1"');
      expect(csvCell('-2')).toBe('"\'-2"');
      expect(csvCell('@foo')).toBe('"\'@foo"');
      expect(csvCell('\tbar')).toBe('"\'\tbar"');
      expect(csvCell('\rbaz')).toBe('"\'\nbaz"');
      expect(html).toContain('#exportCsvBtn');
      expect(html).toMatch(/@media print\{[^}]*\.filter-bar[^}]*display:none/);

      const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.org/pilot/index.html' });
      const doc = dom.window.document;
      const cap = attachBlobCapture(dom.window);
      try {
        const exportBtn = doc.getElementById('exportCsvBtn');
        const search = doc.getElementById('docFilter');
        const status = doc.getElementById('filterCount');
        expect(exportBtn).toBeTruthy();

        search.value = 'hyperlink';
        search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
        exportBtn.click();

        expect(cap.getLastDownload()).toBe('alloflow-showcase.csv');
        expect(cap.captured.length).toBe(1);
        const csvLines = cap.captured[0].text.trim().split('\r\n');
        expect(csvLines.length).toBe(2);
        expect(csvLines[1].startsWith('"\'@HYPERLINK(""https://evil"") Guide"')).toBe(true);
        expect(status.textContent).toBe('Exported 1 visible row(s) to CSV.');

        search.value = 'no-match-xyz';
        search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
        exportBtn.click();
        expect(cap.captured.length).toBe(1);
        expect(status.textContent).toBe('No visible rows to export.');
      } finally {
        cap.restore();
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('audit_review_kits separates valBaselineAudited from valNormalizedClean and outputs GFM --markdown', () => {
    const usmRep = AuditKits.auditReviewKits({ kit: 'usm-2026-12' });
    expect(usmRep.totalValNormalizedClean).toBe(4);
    expect(usmRep.totalValBaselineAudited).toBe(0);
    expect(usmRep.totalValIncompleteOrFailed).toBe(0);

    const pcRep = AuditKits.auditReviewKits({ kit: 'portland-community-2026-12' });
    // Waves 14–17 remediated 4/5 docs; 03_usm_clery_security_report_2025 remains baseline-audited (cross-linked twin).
    expect(pcRep.totalValBaselineAudited).toBeGreaterThanOrEqual(1);
    expect(pcRep.totalValNormalizedClean).toBeGreaterThanOrEqual(4);
    expect(pcRep.totalValIncompleteOrFailed).toBe(0);

    const md = execFileSync(process.execPath, [path.join(ROOT, 'dev-tools', 'audit_review_kits.cjs'), '--markdown', '--kit', 'portland-community-2026-12'], { encoding: 'utf8' });
    expect(md).toContain('# Review Kits Hygiene Dashboard');
    expect(md).toContain('| Kit | Docs | Size (MB) | MP3 % | JSON Status (Clean / Base / Inc) | Broken Links | SHA-256 | Hub UX (S/R/E/K) |');
    expect(md).toContain('`portland-community-2026-12`');
    expect(md).toContain('baseline-audited (pending remediation)');
  });
});
