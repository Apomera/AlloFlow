import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const BatchIndex = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_batch_index.cjs'));
const ShowcaseBuilder = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_showcase_builder.cjs'));
const Compliance = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_compliance_exports.cjs'));
const ExportCli = require(path.join(ROOT, 'dev-tools', 'export_compliance_reports.cjs'));

function mkTmp(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

describe('Wave 9: aria-sort headers, wtpdfAudit exports, and batch compliance CLI (2026-12-20)', () => {
  it('remediation_batch_index wires clickable aria-sort headers bidirectionally with #doc-sort', () => {
    const dir = mkTmp('alloflow-w9-batch-');
    try {
      for (const [slug, title, beforeFail, afterFail] of [
        ['doc_z', 'Zulu Guide', 10, 0],
        ['doc_a', 'Alpha Brief', 50, 2],
      ]) {
        const docDir = path.join(dir, 'remediated_documents', slug);
        fs.mkdirSync(docDir, { recursive: true });
        fs.writeFileSync(path.join(docDir, '00_ORIGINAL_SOURCE.pdf'), '%PDF-1.4\n%%EOF\n', 'utf8');
        fs.writeFileSync(path.join(docDir, '01_ACCESSIBLE_HTML_PREFERRED.html'), `<!DOCTYPE html><html lang="en"><head><title>${title}</title></head><body><main><h1>${title}</h1></main></body></html>`, 'utf8');
        fs.writeFileSync(path.join(docDir, '03_VALIDATION_SUMMARY.json'), JSON.stringify({
          baseline_failed: beforeFail,
          rebuild_failed: afterFail,
          rebuild_passed: 100,
        }), 'utf8');
      }

      const built = BatchIndex.buildBatchReviewIndex({ dirPath: dir, title: 'Wave 9 Hub' });
      const html = fs.readFileSync(built.startHerePath, 'utf8');
      expect(html).toContain('th[aria-sort="ascending"] .sort-th-btn');

      const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.org/hub/00_START_HERE.html' });
      const doc = dom.window.document;
      const sortSel = doc.getElementById('doc-sort');
      const titleTh = doc.querySelector('th[data-sort-col="title"]');
      const beforeTh = doc.querySelector('th[data-sort-col="before_desc"]');
      const afterTh = doc.querySelector('th[data-sort-col="after_desc"]');
      const titleBtn = titleTh.querySelector('.sort-th-btn');
      const beforeBtn = beforeTh.querySelector('.sort-th-btn');

      expect(titleTh.getAttribute('aria-sort')).toBe('none');
      expect(beforeTh.getAttribute('aria-sort')).toBe('none');
      expect(afterTh.getAttribute('aria-sort')).toBe('none');

      // Click Document header -> ascending title sort
      titleBtn.click();
      expect(sortSel.value).toBe('title');
      expect(titleTh.getAttribute('aria-sort')).toBe('ascending');
      expect(beforeTh.getAttribute('aria-sort')).toBe('none');
      const rowTitles = Array.from(doc.querySelectorAll('#doc-tbody tr[data-cats]')).map((r) => r.getAttribute('data-title'));
      expect(rowTitles[0]).toContain('alpha');
      expect(doc.getElementById('doc-tbody').lastElementChild.id).toBe('empty-state-row');

      // Click again -> toggle off back to default
      titleBtn.click();
      expect(sortSel.value).toBe('default');
      expect(titleTh.getAttribute('aria-sort')).toBe('none');

      // Click Before -> descending baseline fails
      beforeBtn.click();
      expect(sortSel.value).toBe('before_desc');
      expect(beforeTh.getAttribute('aria-sort')).toBe('descending');

      // Select dropdown -> syncs header aria-sort
      sortSel.value = 'after_desc';
      sortSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      expect(afterTh.getAttribute('aria-sort')).toBe('descending');
      expect(beforeTh.getAttribute('aria-sort')).toBe('none');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('remediation_showcase_builder wires clickable aria-sort headers bidirectionally with #sortFilter', () => {
    const dir = mkTmp('alloflow-w9-showcase-');
    try {
      const built = ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: dir,
        orgName: 'Wave 9 Pilot',
        results: [
          { id: 'docz', title: 'Zulu Report', category: 'Policy', origFailedChecks: 5, newFailedChecks: 0, newPassedChecks: 40, relHtml: 'z.html' },
          { id: 'doca', title: 'Alpha Report', category: 'Budget', origFailedChecks: 25, newFailedChecks: 3, newPassedChecks: 37, relHtml: 'a.html' },
        ],
      });
      const html = fs.readFileSync(built.indexPath, 'utf8');
      expect(html).toContain('th[aria-sort="ascending"] .sort-th-btn');

      const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.org/pilot/index.html' });
      const doc = dom.window.document;
      const sortSel = doc.getElementById('sortFilter');
      const titleTh = doc.querySelector('th[data-sort-col="title"]');
      const beforeTh = doc.querySelector('th[data-sort-col="before_desc"]');
      const afterTh = doc.querySelector('th[data-sort-col="after_desc"]');

      titleTh.querySelector('.sort-th-btn').click();
      expect(sortSel.value).toBe('title');
      expect(titleTh.getAttribute('aria-sort')).toBe('ascending');
      const ordered = Array.from(doc.querySelectorAll('#docRows tr[data-q]')).map((r) => r.getAttribute('data-title'));
      expect(ordered).toEqual(['alpha report', 'zulu report']);
      expect(doc.getElementById('docRows').lastElementChild.id).toBe('emptyRow');

      beforeTh.querySelector('.sort-th-btn').click();
      expect(sortSel.value).toBe('before_desc');
      expect(beforeTh.getAttribute('aria-sort')).toBe('descending');
      expect(titleTh.getAttribute('aria-sort')).toBe('none');

      sortSel.value = 'after_desc';
      sortSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      expect(afterTh.getAttribute('aria-sort')).toBe('descending');
      expect(beforeTh.getAttribute('aria-sort')).toBe('none');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('remediation_compliance_exports emits distinct wtpdf.wt1a / wtpdf.wt1r EARL and SARIF entries without polluting OpenACR PDF/UA/WCAG', () => {
    const qa = {
      overallStatus: 'needs_fix',
      stage1: { pillars: [] },
      wtpdfAudit: [
        { profile: 'wt1a', status: 'compliant', compliant: true, failedRules: 0, failedChecks: 0, passedChecks: 17591 },
        { profile: 'wt1r', status: 'noncompliant', compliant: false, failedRules: 4, failedChecks: 66, passedChecks: 15675 },
      ],
      stage2: { ran: false },
      stage3: { ran: false },
    };

    const earl = Compliance.buildEarlJsonLdReport(qa, { title: 'WTPDF Sample' });
    const wt1aA = earl.assertions.filter((a) => a['earl:test']['@id'] === 'urn:alloflow:wtpdf:wt1a');
    const wt1rA = earl.assertions.filter((a) => a['earl:test']['@id'] === 'urn:alloflow:wtpdf:wt1r');
    expect(wt1aA).toHaveLength(1);
    expect(wt1rA).toHaveLength(1);
    expect(wt1aA[0]['earl:result']['earl:outcome']).toBe('earl:passed');
    expect(wt1rA[0]['earl:result']['earl:outcome']).toBe('earl:failed');
    expect(wt1rA[0]['earl:test']['dct:title']).toBe('WTPDF 1.0 Reuse (wt1r)');
    expect(wt1rA[0]['earl:result']['dct:description']).toContain('distinct from ISO 14289 PDF/UA');
    expect(earl['earl:result']['earl:outcome']).toBe('earl:failed');

    const sarif = Compliance.buildSarifReport(qa, { artifactUri: 'sample.pdf' });
    const wtResults = sarif.runs[0].results.filter((r) => r.properties.stage === 'stage1c.wtpdf');
    expect(wtResults).toHaveLength(1);
    expect(wtResults[0].ruleId).toBe('wtpdf.wt1r');
    expect(wtResults[0].level).toBe('error');
    expect(wtResults[0].message.text).toContain('WTPDF 1.0 Reuse (wt1r)');

    const openAcr = Compliance.buildOpenAcrDraft(qa, { title: 'WTPDF Sample' });
    expect(openAcr.catalog.criteria.every((c) => c.components[0].adherence.level === 'not-evaluated')).toBe(true);
  });

  it('dev-tools/export_compliance_reports.cjs dry-runs usm-cutler-2026-12 and exports EARL/SARIF/OpenACR to temp dir', () => {
    const cliPath = path.join(ROOT, 'dev-tools', 'export_compliance_reports.cjs');
    const dryOut = execFileSync(process.execPath, [cliPath, '--kit', 'usm-cutler-2026-12', '--dry-run'], {
      encoding: 'utf8',
      windowsHide: true,
    });
    const drySummary = JSON.parse(dryOut);
    expect(drySummary.schema).toBe('alloflow.compliance_batch_export.v1');
    expect(drySummary.dryRun).toBe(true);
    expect(drySummary.outputDir).toBeNull();
    expect(drySummary.documentsScanned).toBe(88);
    expect(drySummary.documentsExported).toBe(88);
    expect(drySummary.parseErrors).toBe(0);

    const tmp = mkTmp('alloflow-w9-export-');
    try {
      const sumFile = path.join(tmp, '03_VALIDATION_SUMMARY.json');
      const outDir = path.join(tmp, 'out');
      fs.writeFileSync(sumFile, JSON.stringify({
        id: 'sample_doc',
        title: 'Sample Doc',
        verapdfUa2: { failedChecks: 0, passedChecks: 120 },
        axeCoreWcag22Aa: { violations: 0 },
        wtpdfAudit: { profile: 'wt1r', compliant: false, failedRules: 2, failedChecks: 8, passedChecks: 500 },
      }), 'utf8');

      const outRaw = execFileSync(process.execPath, [cliPath, '--input', sumFile, '--out', outDir], {
        encoding: 'utf8',
        windowsHide: true,
      });
      const writtenSummary = JSON.parse(outRaw);
      expect(writtenSummary.dryRun).toBe(false);
      expect(writtenSummary.documentsExported).toBe(1);

      const earl = JSON.parse(fs.readFileSync(path.join(outDir, 'sample_doc.earl.json'), 'utf8'));
      const sarif = JSON.parse(fs.readFileSync(path.join(outDir, 'sample_doc.sarif.json'), 'utf8'));
      const openAcr = JSON.parse(fs.readFileSync(path.join(outDir, 'sample_doc.openacr.json'), 'utf8'));
      expect(earl['@type']).toBe('earl:Report');
      expect(sarif.version).toBe('2.1.0');
      expect(sarif.runs[0].results.some((r) => r.ruleId === 'wtpdf.wt1r')).toBe(true);
      expect(openAcr.status).toBe('draft');
      expect(openAcr.notes).toBe(Compliance.ADVISORY_DISCLAIMER);

      // Refuses writing inside review_kits/ without --allow-in-kit
      expect(() => ExportCli.exportFromSummaries([sumFile], {
        out: path.join(ROOT, 'review_kits', 'usm-cutler-2026-12', '_should_fail'),
      })).toThrow(/Refusing to write inside review_kits/);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
