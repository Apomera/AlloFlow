import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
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

describe('Wave 7 showcase UX & audit tooling (2026-12-20)', () => {
  it('batch review hub shows empty-state row on zero matches, resets cleanly, and supports / search shortcut', () => {
    const dir = mkTmp('alloflow-w7-batch-');
    try {
      const docDir = path.join(dir, 'remediated_documents', 'doc_1');
      fs.mkdirSync(docDir, { recursive: true });
      fs.writeFileSync(path.join(docDir, '00_ORIGINAL_SOURCE.pdf'), '%PDF-1.4\n%%EOF\n', 'utf8');
      fs.writeFileSync(path.join(docDir, '01_ACCESSIBLE_HTML_PREFERRED.html'), '<!DOCTYPE html><html lang="en"><head><title>Alpha Handbook</title></head><body><main><h1>Alpha Handbook</h1></main></body></html>', 'utf8');

      const built = BatchIndex.buildBatchReviewIndex({ dirPath: dir, title: 'Wave 7 Hub' });
      const html = fs.readFileSync(built.startHerePath, 'utf8');
      const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.org/hub/00_START_HERE.html' });
      const doc = dom.window.document;

      const emptyRow = doc.getElementById('empty-state-row');
      const search = doc.getElementById('doc-search');
      const status = doc.getElementById('result-status');
      expect(emptyRow.hidden).toBe(true);

      // Press '/' outside inputs focuses search
      doc.body.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true }));
      expect(doc.activeElement).toBe(search);

      // Filtering to zero results shows empty-state row and accurate count (empty row excluded)
      search.value = 'zzzz-no-match';
      search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      expect(emptyRow.hidden).toBe(false);
      expect(status.textContent).toContain('Showing 0 of 1 documents');

      // Clicking inline reset button clears filter and hides empty-state row
      doc.getElementById('empty-reset-btn').click();
      expect(emptyRow.hidden).toBe(true);
      expect(search.value).toBe('');
      expect(status.textContent).toContain('Showing 1 of 1 documents');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('showcase portal shows empty-state row on zero matches, resets cleanly, and supports / search shortcut', () => {
    const dir = mkTmp('alloflow-w7-showcase-');
    try {
      const built = ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: dir,
        orgName: 'Wave 7 Pilot',
        results: [
          { id: 'doc1', title: 'Transit Schedule', category: 'Transit', origFailedChecks: 5, newFailedChecks: 0, newPassedChecks: 40, relHtml: 'doc1.html' },
        ],
      });
      const html = fs.readFileSync(built.indexPath, 'utf8');
      const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.org/pilot/index.html' });
      const doc = dom.window.document;

      const emptyRow = doc.getElementById('emptyRow');
      const search = doc.getElementById('docFilter');
      const status = doc.getElementById('filterCount');
      expect(emptyRow.hidden).toBe(true);

      doc.body.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true }));
      expect(doc.activeElement).toBe(search);

      search.value = 'nonexistent-query';
      search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      expect(emptyRow.hidden).toBe(false);
      expect(status.textContent).toContain('Showing 0 of 1');

      doc.getElementById('emptyResetBtn').click();
      expect(emptyRow.hidden).toBe(true);
      expect(search.value).toBe('');
      expect(status.textContent).toContain('Showing 1 of 1');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('audit_review_kits reports Wave 7 adoption stats and 100% checksum coverage', () => {
    const report = AuditKits.auditReviewKits();
    expect(report.schema).toBe('alloflow.review_kits_audit.v1');
    expect(report.kitsCount).toBe(12);
    expect(report.checksumCoveragePct).toBe(100);
    expect(typeof report.hubsWithSort).toBe('number');
    expect(typeof report.hubsWithReset).toBe('number');
    expect(typeof report.hubsWithEmptyState).toBe('number');
    expect(typeof report.hubsWithSearchShortcut).toBe('number');
    expect(report.hubsWithEmptyState).toBeGreaterThanOrEqual(1);
    expect(report.hubsWithSearchShortcut).toBeGreaterThanOrEqual(1);
    expect(report.totalBrokenLinks).toBe(0);
    expect(report.totalValNormalizedClean + report.totalValBaselineAudited).toBe(report.totalValJsons);
    expect(report.totalValIncompleteOrFailed).toBe(0);
  }, 60000);
});
