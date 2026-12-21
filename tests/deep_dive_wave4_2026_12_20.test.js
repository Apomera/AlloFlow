import { describe, it, expect } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const MCP_DIR = path.join(ROOT, 'desktop', 'mcp');
const Edit = require(path.join(MCP_DIR, 'accessible_html_edit.cjs'));
const Compliance = require(path.join(MCP_DIR, 'remediation_compliance_exports.cjs'));
const EpubVal = require(path.join(MCP_DIR, 'remediation_epub_validation.cjs'));
const NarrationPlan = require(path.join(MCP_DIR, 'remediation_narration_plan.cjs'));
const PdfCore = require(path.join(MCP_DIR, 'remediation_pdf_core.cjs'));
const BuildMcpb = require(path.join(MCP_DIR, 'build_mcpb.cjs'));
const BatchIndex = require(path.join(MCP_DIR, 'remediation_batch_index.cjs'));
const ShowcaseBuilder = require(path.join(MCP_DIR, 'remediation_showcase_builder.cjs'));
const BeforeAfter = require(path.join(MCP_DIR, 'remediation_before_after.cjs'));
const DP = new JSDOM('').window.DOMParser;

function mkTmp(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

describe('Wave 4 deep enhancements (2026-12-20)', () => {
  it('extractTableGridFromHtml + rebuildTableFromGrid enforce H43 ids/headers, AA contrast, XSS hygiene, and wide-table wrapping', () => {
    const html = `<!doctype html><html lang="en"><body><main>
      <table id="budget">
        <caption>FY2026 Budget</caption>
        <thead>
          <tr><th rowspan="2">Dept</th><th colspan="2">Totals</th></tr>
          <tr><th>Plan</th><th>Actual</th></tr>
        </thead>
        <tbody>
          <tr><th>Transit</th><td><strong>$10</strong> <img src=x onerror=alert(1)></td><td><a href="javascript:alert(1)">Bad</a></td></tr>
        </tbody>
      </table>
    </main></body></html>`;

    const extracted = Edit.extractTableGridFromHtml(html, 'budget', DP);
    expect(extracted.ok).toBe(true);
    expect(extracted.grid.caption).toBe('FY2026 Budget');

    const rebuilt = Edit.rebuildTableFromGrid(extracted.grid, { headerBg: '#fef08a', tableId: 'budget', idPrefix: 'b' });
    expect(rebuilt.ok).toBe(true);
    expect(rebuilt.meta.usedHeadersIds).toBe(true);
    expect(rebuilt.meta.headerFg).toBe('#111827'); // AA dark ink on pale yellow
    expect(rebuilt.html).toContain('<strong>$10</strong>');
    expect(rebuilt.html).not.toContain('<img');
    expect(rebuilt.html).toContain('&lt;img');
    expect(rebuilt.html).toContain('href="#"');
    expect(rebuilt.html).not.toContain('javascript:');

    const d = new DP().parseFromString(rebuilt.html, 'text/html');
    const tds = Array.from(d.querySelectorAll('td'));
    const h0 = tds[0].getAttribute('headers').split(/\s+/).map((id) => d.getElementById(id).textContent.trim());
    expect(h0).toEqual(expect.arrayContaining(['Totals', 'Plan', 'Transit']));

    // Reject ragged/overlapping/overflow grids
    expect(Edit.rebuildTableFromGrid({ rows: [{ cells: [{ text: 'A', colspan: 2 }] }, { cells: [{ text: 'B' }] }] }).ok).toBe(false);
    expect(Edit.rebuildTableFromGrid({ rows: [{ cells: [{ text: 'A', rowspan: 3 }] }] }).ok).toBe(false);
    expect(Edit.rebuildTableFromGrid({ rows: [{ cells: [{ text: 'A', rowspan: 2 }, { text: 'B' }] }, { cells: [{ text: 'C' }, { text: 'D' }] }] }).ok).toBe(false);

    // Wide 8-col table auto-wraps in focusable scroll region
    const wide = Edit.rebuildTableFromGrid({
      caption: 'Wide Data',
      rows: [
        { section: 'head', cells: Array.from({ length: 8 }, (_, i) => ({ text: `Col ${i + 1}`, isHeader: true })) },
        { cells: Array.from({ length: 8 }, (_, i) => ({ text: String(i) })) },
      ],
    });
    expect(wide.ok).toBe(true);
    expect(wide.meta.wrappedWideTable).toBe(true);
    expect(wide.html).toContain('role="region" aria-label="Wide Data" tabindex="0"');
  });

  it('remediation_compliance_exports emits honest EARL 1.0, SARIF 2.1.0, OpenACR draft, and normalized doc_validation.v1', () => {
    const qaClean = {
      overallStatus: 'clean_for_human_qa',
      stage1: { pillars: [] },
      pdfMatterhornAudit: { checkpoints: [{ id: '01-005', name: 'Marked PDF', pass: true, detail: 'OK' }] },
      stage2: { ran: false },
      stage3: { ran: false },
    };
    const earlClean = Compliance.buildEarlJsonLdReport(qaClean, { title: 'Clean Sample' });
    expect(earlClean['@type']).toBe('earl:Report');
    expect(earlClean['earl:result']['earl:outcome']).toBe('earl:cantTell');
    expect(earlClean.assertions.some((a) => a['earl:mode'] === 'earl:manual' && a['earl:result']['earl:outcome'] === 'earl:untested')).toBe(true);

    const openAcrClean = Compliance.buildOpenAcrDraft(qaClean, { title: 'Clean Sample' });
    expect(openAcrClean.status).toBe('draft');
    expect(openAcrClean.catalog.criteria.every((c) => c.components[0].adherence.level === 'not-evaluated')).toBe(true);

    const qaFail = {
      overallStatus: 'needs_fix',
      stage1: { pillars: [{ pillar: 'visual_and_alt_text', findings: [{ code: 'missing-alt-attribute', severity: 'fail', detail: 'Missing alt' }] }] },
      pdfMatterhornAudit: { checkpoints: [{ id: '11-001', name: 'Language', pass: false, detail: 'Missing /Lang' }] },
      stage2: { ran: true, findings: [{ code: 'table-header-warn', severity: 'warn', detail: 'Check table scope' }] },
      stage3: { ran: false },
    };
    const sarif = Compliance.buildSarifReport(qaFail, { artifactUri: 'handout.html' });
    expect(sarif.version).toBe('2.1.0');
    expect(sarif.runs[0].results.map((r) => r.level)).toEqual(expect.arrayContaining(['error', 'warning']));
    expect(sarif.runs[0].results.some((r) => r.ruleId === 'matterhorn.11-001')).toBe(true);

    const openAcrFail = Compliance.buildOpenAcrDraft(qaFail);
    const crit111 = openAcrFail.catalog.criteria.find((c) => c.id === '1.1.1');
    const crit311 = openAcrFail.catalog.criteria.find((c) => c.id === '3.1.1');
    expect(crit111.components[0].adherence.level).toBe('does-not-support');
    expect(crit311.components[0].adherence.level).toBe('does-not-support');

    const norm = Compliance.normalizeValidationSummary({
      verapdfUa2: { failedChecks: 0, passedChecks: 150 },
      axeCoreWcag22Aa: { violations: 0 },
      origFailedChecks: 42,
    }, { id: 'doc-1' });
    expect(norm.schema).toBe('alloflow.doc_validation.v1');
    expect(norm.profile).toBe('PDF/UA-2');
    expect(norm.before.failedChecks).toBe(42);
    expect(norm.after.passedChecks).toBe(150);
    expect(norm.verified).toBe(true);
    expect(norm.humanReviewRequired).toBe(true);
  });

  it('inspectEpubAccessibilityMetadata validates EPUB Accessibility 1.1 schema.org metadata', () => {
    const emptyOpf = '<package><metadata></metadata></package>';
    const bad = EpubVal.inspectEpubAccessibilityMetadata(emptyOpf);
    expect(bad.status).toBe('failed');
    expect(bad.findings.map((f) => f.code)).toEqual(expect.arrayContaining([
      'missing-access-mode', 'missing-accessibility-feature', 'missing-accessibility-hazard',
    ]));

    const goodOpf = `<package><metadata>
      <meta property="schema:accessMode">textual</meta>
      <meta property="schema:accessModeSufficient">textual</meta>
      <meta property="schema:accessibilityFeature">structuralNavigation</meta>
      <meta property="schema:accessibilityHazard">none</meta>
      <meta property="schema:accessibilitySummary">Tagged EPUB 3 awaiting human AT check.</meta>
      <link rel="dcterms:conformsTo" href="http://www.idpf.org/epub/a11y/accessibility-20170105.html#wcag-aa"/>
    </metadata></package>`;
    const ok = EpubVal.inspectEpubAccessibilityMetadata(goodOpf);
    expect(ok.status).toBe('passed');
    expect(ok.findings).toHaveLength(0);
  });

  it('remediation_narration_plan supports pronunciation lexicons and escaped W3C SSML 1.1', () => {
    const plain = NarrationPlan.applyPronunciationLexicon('Review the IEP and IEPs with STEM & math.', { IEP: 'I E P', STEM: 'stem' });
    expect(plain.text).toBe('Review the I E P and IEPs with stem & math.');
    expect(plain.replacements).toBe(2);

    const ssml = NarrationPlan.buildSsmlSnippet([
      { text: 'Check IEP <draft> & budget.', language: 'en-US' },
      { text: 'Hola familia', language: 'es-MX' },
    ], {
      lang: 'en-US',
      pauseMs: 250,
      lexicon: { IEP: { alias: 'I E P' }, familia: { ipa: 'faˈmilja' } },
    });
    expect(ssml).toContain('<speak version="1.1"');
    expect(ssml).toContain('<sub alias="I E P">IEP</sub>');
    expect(ssml).toContain('&lt;draft&gt; &amp; budget.');
    expect(ssml).toContain('<lang xml:lang="es-MX">Hola <phoneme alphabet="ipa" ph="faˈmilja">familia</phoneme></lang>');
    expect(ssml).toContain('<break time="250ms"/>');
  });

  it('inspectPdfTagTreeMatterhorn exposes ParentTree and compressed XRef diagnostics', () => {
    const pdf = Buffer.from(`%PDF-1.7
1 0 obj << /Type /Catalog /Pages 2 0 R /MarkInfo << /Marked true >> /StructTreeRoot 3 0 R /Lang (en) /ViewerPreferences << /DisplayDocTitle true >> /Metadata 5 0 R >> endobj
2 0 obj << /Type /Pages /Kids [] /Count 0 >> endobj
3 0 obj << /Type /StructTreeRoot /ParentTree 4 0 R /K [] >> endobj
4 0 obj << /Nums [0 [10 0 R] 1 [11 0 R]] >> endobj
5 0 obj << /Type /Metadata >> stream
<dc:title>Test</dc:title>
endstream endobj
%%EOF`, 'latin1');
    const res = PdfCore.inspectPdfTagTreeMatterhorn(pdf);
    expect(res.hasParentTree).toBe(true);
    expect(res.summaryCounts.parentTreeNumsCount).toBe(2);
    expect(res.hasXRefStream).toBe(false);
  });

  it('build_mcpb consolidates notices without breaking vendor/manifest.json and includes compliance exports', () => {
    expect(BuildMcpb.SERVER_FILES).toContain('remediation_compliance_exports.cjs');
    expect(() => BuildMcpb.assertServerFilesClosure()).not.toThrow();

    const manifest = JSON.parse(fs.readFileSync(path.join(MCP_DIR, 'vendor', 'manifest.json'), 'utf8'));
    const entry = manifest.files.find((f) => f.path === 'THIRD_PARTY_NOTICES.md');
    const raw = fs.readFileSync(path.join(MCP_DIR, 'vendor', 'THIRD_PARTY_NOTICES.md'), 'utf8').replace(/\r\n/g, '\n');
    expect(crypto.createHash('sha256').update(Buffer.from(raw, 'utf8')).digest('hex')).toBe(entry.sha256);

    const sources = BuildMcpb.getBundleSourceFiles({ includeRuntime: false });
    expect(sources['THIRD_PARTY_NOTICES.md']).toBe(path.join(MCP_DIR, 'THIRD_PARTY_NOTICES_BUNDLE.md'));
    expect(fs.readFileSync(sources['THIRD_PARTY_NOTICES.md'], 'utf8')).toContain('LiberationSans');
    expect(fs.readFileSync(sources['THIRD_PARTY_NOTICES.md'], 'utf8')).toContain('Speech Rule Engine');
    expect(fs.readFileSync(sources['THIRD_PARTY_NOTICES.md'], 'utf8')).toContain('verapdf-cli.jar');
  });

  it('launcher doctor --support-bundle emits redacted zero-egress diagnostics JSON', () => {
    const dir = mkTmp('alloflow-support-');
    try {
      const outPath = path.join(dir, 'diag.json');
      const launcherBin = path.join(MCP_DIR, 'launcher', 'bin', 'alloflow-remediation-mcp.cjs');
      execFileSync(process.execPath, [launcherBin, 'doctor', '--support-bundle', outPath, '--cache-dir', path.join(os.homedir(), '.alloflow-test-nonexistent')], {
        env: { ...process.env, GEMINI_API_KEY: 'SUPER_SECRET_DO_NOT_LEAK' },
        stdio: 'pipe',
      });
      const text = fs.readFileSync(outPath, 'utf8');
      expect(text).not.toContain('SUPER_SECRET_DO_NOT_LEAK');
      const parsed = JSON.parse(text);
      expect(parsed.schema).toBe('alloflow.mcp_support_bundle.v1');
      expect(parsed.cacheRoot.startsWith('~')).toBe(true);
      expect(parsed.cachedBundle.present).toBe(false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('batch index, showcase portal, and before/after diffs add sorting, URL sync, lazy audio, and filter chips', () => {
    const dir = mkTmp('alloflow-wave4-ui-');
    try {
      const docDir = path.join(dir, 'remediated_documents', 'doc_a');
      fs.mkdirSync(docDir, { recursive: true });
      fs.writeFileSync(path.join(docDir, '00_ORIGINAL_SOURCE.pdf'), '%PDF-1.4\n%%EOF\n', 'utf8');
      fs.writeFileSync(path.join(docDir, '01_ACCESSIBLE_HTML_PREFERRED.html'), '<!DOCTYPE html><html lang="en"><head><title>Alpha Doc</title></head><body><main><h1>Alpha</h1></main></body></html>', 'utf8');
      const batch = BatchIndex.buildBatchReviewIndex({ dirPath: dir, title: 'Wave 4 Hub' });
      const hubHtml = fs.readFileSync(batch.indexPath, 'utf8');
      expect(hubHtml).toContain('id="doc-sort"');
      expect(hubHtml).toContain('data-before-fails=');
      expect(hubHtml).toContain('URLSearchParams');

      const portalDir = path.join(dir, 'portal');
      const portal = ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: portalDir,
        orgName: 'Pilot Org',
        results: [{ id: 'a', title: 'Doc A', category: 'Guides', origFailedChecks: 12, newFailedChecks: 0, newPassedChecks: 90, relHtml: 'a.html', relAudio: 'a.mp3' }],
      });
      const portalHtml = fs.readFileSync(portal.indexPath, 'utf8');
      expect(portalHtml).toContain("media-src 'self'");
      expect(portalHtml).toContain('id="sortFilter"');
      expect(portalHtml).toContain('URLSearchParams');
      expect(portalHtml).toContain('Audio (MP3)');
      expect(portalHtml).toContain('class="audio-btn"');
      expect(portalHtml).not.toContain('<audio controls');

      const diffHtml = BeforeAfter.generateBeforeAfterHtml({
        title: 'Diff Test',
        originalText: 'Line 1\nLine 2',
        remediatedHtml: '<main><h1>Title</h1><p>Para</p><table><tr><th>Col</th></tr></table></main>',
      });
      expect(diffHtml).toContain("script-src 'unsafe-inline'");
      expect(diffHtml).toContain('class="chip-btn" data-kind="heading"');
      expect(diffHtml).toContain('class="chip-btn" data-kind="table"');
      expect(diffHtml).toContain('id="after-filter-status"');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
