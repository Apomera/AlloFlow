import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const SERVER_PATH = path.join(ROOT, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs');

const Catalog = require('../desktop/mcp/mcp_tool_catalog.cjs');
const BuildMcpb = require('../desktop/mcp/build_mcpb.cjs');
const ShowcaseBuilder = require('../desktop/mcp/remediation_showcase_builder.cjs');
const BeforeAfter = require('../desktop/mcp/remediation_before_after.cjs');
const BatchIndex = require('../desktop/mcp/remediation_batch_index.cjs');
const SideBySide = require('../desktop/mcp/review_copy_side_by_side.cjs');
const Workbench = require('../desktop/mcp/review_workbench_builder.cjs');
const ValidateShowcase = require('../dev-tools/validate_showcase_package.cjs');

function mkTmp(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function startMcpServer(extraEnv = {}) {
  const proc = spawn(process.execPath, [SERVER_PATH], {
    stdio: ['pipe', 'pipe', 'pipe'],
    env: Object.assign({}, process.env, {
      ALLOFLOW_MCP_DISABLE_SAMPLING: '1',
      ...extraEnv,
    }),
  });
  let seq = 0;
  let buf = '';
  const pending = new Map();
  proc.stdout.setEncoding('utf8');
  proc.stdout.on('data', (chunk) => {
    buf += chunk;
    let idx;
    while ((idx = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch (_) { continue; }
      if (msg && msg.id != null && pending.has(msg.id)) {
        const { resolve } = pending.get(msg.id);
        pending.delete(msg.id);
        resolve(msg);
      }
    }
  });
  return {
    rpc(method, params = {}) {
      const id = ++seq;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`RPC timeout for ${method}`));
        }, 15000);
        pending.set(id, {
          resolve(msg) {
            clearTimeout(timer);
            resolve(msg);
          },
        });
        proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
      });
    },
    async close() {
      try { proc.stdin.end(); } catch (_) {}
      await new Promise((resolve) => {
        const t = setTimeout(() => {
          try { proc.kill('SIGKILL'); } catch (_) {}
          resolve();
        }, 2000);
        proc.once('exit', () => { clearTimeout(t); resolve(); });
      });
    },
  };
}

describe('Phase 2 Audit: MCP tool catalog, packaging, and README parity', () => {
  it('preserves exact 50/65/67 tool counts and <65KB default tools schema budget while aligning visual fidelity & showcase schema', () => {
    expect(Catalog.TOOLS).toHaveLength(50);
    expect(Catalog.OPT_IN_DAY2_TOOLS).toHaveLength(15);
    expect(Catalog.OPT_IN_COMPLIANCE_TOOLS).toHaveLength(2);
    expect(Catalog.ALL_REGISTERED_TOOLS).toHaveLength(67);
    expect(Catalog.ALL_PRIVACY_CLASSIFIED_NAMES.size).toBe(67);

    const bytes = Buffer.byteLength(JSON.stringify(Catalog.TOOLS), 'utf8');
    expect(bytes).toBeLessThan(65000);

    const vfTool = Catalog.OPT_IN_DAY2_TOOLS.find((t) => t.name === 'day2_evaluate_visual_fidelity');
    expect(vfTool.inputSchema.properties.original_rgba_base64.maxLength).toBe(25165824);
    expect(vfTool.inputSchema.properties.tagged_rgba_base64.maxLength).toBe(25165824);

    const hubTool = Catalog.TOOLS.find((t) => t.name === 'pdf_remediate_build_batch_index');
    expect(hubTool.inputSchema.properties.audit_showcase_package).toBeTruthy();
    expect(hubTool.inputSchema.properties.accent_color).toBeTruthy();
    expect(hubTool.inputSchema.properties.contact_email).toBeTruthy();
    expect(Catalog.OUTPUT_SCHEMAS.pdf_remediate_build_batch_index.properties.showcasePackageAudit).toBeTruthy();
  });

  it('fixes build_mcpb model_backend docs and enforces DEV_TOOLS_SERVER_FILES require closure', () => {
    const manifest = BuildMcpb.buildManifest({ version: '0.5.0', tools: [] });
    const desc = manifest.user_config.model_backend.description;
    expect(desc).toContain('claude');
    expect(desc).toContain('openai');
    expect(desc).toContain('ollama');
    expect(desc).toContain('lmstudio');
    expect(desc).toContain('localai');
    expect(desc).toContain('custom');
    expect(desc).not.toMatch(/vertex_express|openai_compat|bedrock/i);

    // Real closure check passes across SERVER_FILES + DEV_TOOLS_SERVER_FILES
    const res = BuildMcpb.assertServerFilesClosure();
    expect(res.checked).toBe(BuildMcpb.SERVER_FILES.length);
    expect(res.checkedDevTools).toBe(BuildMcpb.DEV_TOOLS_SERVER_FILES.length);

    // Closure check catches a missing local require inside a dev-tools companion
    const tmp = mkTmp('alloflow-closure-');
    try {
      const mcpTmp = path.join(tmp, 'mcp');
      const devTmp = path.join(tmp, 'dev-tools');
      fs.mkdirSync(mcpTmp, { recursive: true });
      fs.mkdirSync(devTmp, { recursive: true });
      fs.writeFileSync(path.join(devTmp, 'companion.cjs'), "const x = requireMcpModule('missing_helper.cjs');\n");
      expect(() => BuildMcpb.assertServerFilesClosure([], mcpTmp, ['companion.cjs'], devTmp))
        .toThrow(/dev-tools\/companion\.cjs -> missing_helper\.cjs/);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('keeps README_REMEDIATION.md synchronized with ISO ocr_language, 500-row XLSX cap, toolsets, and all 50 default tools', () => {
    const readme = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'README_REMEDIATION.md'), 'utf8');
    expect(readme).not.toMatch(/Tesseract code\s+for scanned docs, e\.g\.\s+`spa`/i);
    expect(readme).toContain("ISO/BCP 47");
    expect(readme).toContain('500 rows');
    expect(readme).toContain('day2,compliance');
    expect(readme).toContain('`quick`');
    expect(readme).toContain('`auditor`');
    expect(readme).toContain('`keyless`');
    for (const tool of Catalog.TOOLS) {
      expect(readme, `README missing default tool ${tool.name}`).toContain('`' + tool.name + '`');
    }
  });
});

describe('Phase 2 Audit: MCP stdio handler bug fixes & validation', () => {
  it('validates pdf_validate_ua chunk_size, enforces clean_rebuild guard, reads nested comprehensiveQa in EARL/SARIF/OpenACR, validates Day-2 paths, and runs audit_showcase_package', async () => {
    const tmp = mkTmp('alloflow-mcp-audit-');
    const stateDir = path.join(tmp, 'state');
    const workDir = path.join(tmp, 'work');
    fs.mkdirSync(stateDir, { recursive: true });
    fs.mkdirSync(workDir, { recursive: true });

    const srv = startMcpServer({
      ALLOFLOW_MCP_ALLOWED_ROOTS: workDir,
      ALLOFLOW_MCP_STATE_DIR: stateDir,
      ALLOFLOW_MCP_TOOLSETS: 'all,day2,compliance',
    });
    try {
      const init = await srv.rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'audit-test', version: '1.0' } });
      expect(init.result).toBeTruthy();

      // 1. pdf_validate_ua batch chunk_size validation (was passing wrong arg order to optionalBoundedNumber)
      const dummyPdf = path.join(workDir, 'sample.pdf');
      fs.writeFileSync(dummyPdf, '%PDF-1.7\n1 0 obj<<>>endobj\n%%EOF\n');
      for (const badChunk of [0, 51, 2.5, '10', null]) {
        const res = await srv.rpc('tools/call', {
          name: 'pdf_validate_ua',
          arguments: { file_paths: [dummyPdf], chunk_size: badChunk },
        });
        expect(res.error && res.error.code, `chunk_size=${JSON.stringify(badChunk)} should reject -32602`).toBe(-32602);
        expect(res.error.message).toMatch(/chunk_size/);
      }

      // 2. pdf_finalize_edited_html_start clean_rebuild guard must NOT be swallowed by e.code vs e.rpcCode
      const editedHtmlPath = path.join(workDir, 'doc-corrected.html');
      const editedHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Corrected</title></head><body><main><h1>Corrected</h1><p>Updated text.</p></main></body></html>';
      fs.writeFileSync(editedHtmlPath, editedHtml, 'utf8');
      const editedSha = crypto.createHash('sha256').update(Buffer.from(editedHtml, 'utf8')).digest('hex');
      fs.writeFileSync(path.join(workDir, 'doc-corrected-edits.json'), JSON.stringify({
        schema: 1,
        tool: 'apply_text_correction',
        resultFile: 'doc-corrected.html',
        resultSha256: editedSha,
        personWordingCorrections: [{ before: 'Old text.', after: 'Updated text.', confirmedBy: 'Alex Rivera' }],
      }), 'utf8');
      const finRes = await srv.rpc('tools/call', {
        name: 'pdf_finalize_edited_html_start',
        arguments: {
          file_path: dummyPdf,
          edited_html_path: editedHtmlPath,
          confirmed_by: 'Alex Rivera',
          export_mode: 'original_layout',
        },
      });
      expect(finRes.error && finRes.error.code).toBe(-32602);
      expect(finRes.error.message).toMatch(/clean_rebuild/);

      // 3. generate_conformance_report (sarif + earl + openacr) reads nested audit.comprehensiveQa.*
      const auditJsonPath = path.join(workDir, 'nested-audit.json');
      fs.writeFileSync(auditJsonPath, JSON.stringify({
        overallStatus: 'fail',
        semanticAuditComplete: false,
        comprehensiveQa: {
          overallStatus: 'fail',
          incompleteStages: ['stage3_screen_reader_human'],
          stage1: {
            failCount: 1,
            pillars: [
              {
                pillar: 'headings',
                findings: [{ code: 'heading.skipped_level', severity: 'error', detail: 'Heading jumped from H1 to H3' }],
              },
            ],
          },
          stage2: { failCount: 1, summary: { layoutSummary: { reflow320pxOverflowPx: 48 } } },
          pdfMatterhornAudit: { status: 'fail', failedCheckpoints: ['01-003'] },
        },
      }), 'utf8');
      const sarifOut = path.join(workDir, 'nested-report.sarif.json');
      const sarifRes = await srv.rpc('tools/call', {
        name: 'generate_conformance_report',
        arguments: { audit_json: auditJsonPath, output_path: sarifOut, format: 'sarif', document_name: 'Nested QA Doc' },
      });
      expect(sarifRes.error).toBeUndefined();
      const sarif = JSON.parse(fs.readFileSync(sarifOut, 'utf8'));
      const sarifRules = (sarif.runs?.[0]?.results || []).map((r) => r.ruleId);
      expect(sarifRules).toContain('heading.skipped_level');

      const earlOut = path.join(workDir, 'nested-report.earl.json');
      const earlRes = await srv.rpc('tools/call', {
        name: 'generate_conformance_report',
        arguments: { audit_json: auditJsonPath, output_path: earlOut, format: 'earl', document_name: 'Nested QA Doc' },
      });
      expect(earlRes.error).toBeUndefined();
      expect(fs.readFileSync(earlOut, 'utf8')).toContain('heading.skipped_level');

      // 4. Day-2 input validation guards
      const emptyRubric = await srv.rpc('tools/call', { name: 'day2_evaluate_decision_rubric', arguments: {} });
      expect(emptyRubric.error && emptyRubric.error.code).toBe(-32602);
      const badBinder = await srv.rpc('tools/call', {
        name: 'day2_build_title_ii_evidence_binder',
        arguments: { package_dir: path.join(workDir, 'does-not-exist') },
      });
      expect(badBinder.error && badBinder.error.code).toBe(-32602);
      const badSnap = await srv.rpc('tools/call', {
        name: 'day2_monitor_site_pdfs',
        arguments: { mode: 'diff', previous_snapshot_path: workDir, current_snapshot_path: workDir },
      });
      expect(badSnap.error && badSnap.error.code).toBe(-32602);

      // 5. pdf_remediate_build_batch_index with include_showcase_extras + audit_showcase_package
      const batchDir = path.join(workDir, 'pilot_batch');
      const docDir = path.join(batchDir, 'remediated_documents', '01_handbook');
      fs.mkdirSync(docDir, { recursive: true });
      fs.writeFileSync(path.join(docDir, '01_ACCESSIBLE_HTML_PREFERRED.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Family Handbook</title></head><body><main><h1>Family Handbook</h1><p>Welcome.</p></main></body></html>');
      fs.writeFileSync(path.join(docDir, '02_ACCESSIBLE_TAGGED_PDF_UA1.pdf'), '%PDF-1.7\n/Type /Page /MediaBox [0 0 612 792]\n%%EOF\n');
      fs.writeFileSync(path.join(docDir, '03_VALIDATION_SUMMARY.json'), JSON.stringify({
        semanticAuditComplete: true,
        humanReviewed: false,
        sourcePages: 12,
        verapdfUa1: { before: { failedChecks: 44 }, after: { status: 'passed', profile: 'ua1', failedChecks: 0, passedChecks: 1500 } },
        axeCoreWcag22Aa: { desktop: { violations: 0 }, mobile320: { violations: 0, overflowPx: 0 } },
        comprehensiveQa: { stage1: { failCount: 0 }, stage2: { failCount: 0, summary: { layoutSummary: { reflow320pxOverflowPx: 0 } } } },
        sourceFidelity: { htmlMatched: true, pdfMatched: true },
      }));

      const hubRes = await srv.rpc('tools/call', {
        name: 'pdf_remediate_build_batch_index',
        arguments: {
          dir_path: batchDir,
          title: 'Pilot Batch Showcase',
          include_showcase_extras: true,
          audit_showcase_package: true,
          accent_color: '#0f2942',
          contact_email: 'access@example.edu',
        },
      });
      expect(hubRes.error).toBeUndefined();
      const sc = hubRes.result.structuredContent;
      expect(sc.ok).toBe(true);
      expect(sc.showcasePortal).toBeTruthy();
      expect(sc.showcasePackageAudit).toBeTruthy();
      expect(sc.showcasePackageAudit.advisoryOnly).toBe(true);
      expect(sc.showcasePackageAudit.complianceClaim).toBe(false);
      const summary = JSON.parse(fs.readFileSync(path.join(batchDir, 'showcase_summary.json'), 'utf8'));
      expect(summary.results[0].pages).toBe(12);
      expect(summary.results[0].pdfUaProfile).toBe('UA-1');
      expect(summary.results[0].axeViolations).toBe(0);
      expect(summary.results[0].overflow320Px).toBe(0);
      expect(summary.results[0].origFailedChecks).toBe(44);
      expect(summary.results[0].newFailedChecks).toBe(0);
      expect(summary.results[0].newPassedChecks).toBe(1500);
    } finally {
      await srv.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }, 30000);
});

describe('Phase 2 Audit: Showcase Builder P0/P1/P2 & Portfolio Rollup Portal', () => {
  it('fixes PDF iframe sandbox, dynamic PDF/UA-1 vs UA-2 labels, 404 contrast, ?doc= prefill, href encoding, format bar, quick-filter chips, bidirectional sort, and passes validate_showcase_package', async () => {
    const dir = mkTmp('alloflow-showcase-p2-');
    try {
      // Create target files on disk so validateShowcasePackage verifies 0 broken links
      fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
      fs.writeFileSync(path.join(dir, 'docs', 'Alpha Form.html'), '<!doctype html><html lang="en"><title>Alpha</title><body><main><h1>Alpha</h1></main></body></html>');
      fs.writeFileSync(path.join(dir, 'docs', 'Alpha Form_UA1.pdf'), '%PDF-1.7\n%%EOF\n');
      fs.writeFileSync(path.join(dir, 'docs', 'Alpha Orig.pdf'), '%PDF-1.7\n%%EOF\n');
      fs.writeFileSync(path.join(dir, 'docs', 'Beta Math.html'), '<!doctype html><html lang="en"><title>Beta</title><body><main><h1>Beta</h1></main></body></html>');
      fs.writeFileSync(path.join(dir, 'docs', 'Beta Math_UA2.pdf'), '%PDF-1.7\n%%EOF\n');
      fs.writeFileSync(path.join(dir, 'docs', 'Beta Audio.mp3'), 'ID3');

      const built = ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: dir,
        orgName: 'District P2 Showcase',
        accentColor: '#1e40af',
        contactEmail: 'ada@district.edu',
        writeStartHereHtml: true,
        results: [
          {
            id: 'alpha_form',
            title: 'Alpha Enrollment Form',
            category: 'Forms',
            pages: 4,
            livePdfWidgets: 18,
            pdfUaProfile: 'UA-1',
            origFailedChecks: 50,
            newFailedChecks: 0,
            newPassedChecks: 900,
            axeViolations: 0,
            overflow320Px: 0,
            humanReviewed: true,
            sourceFidelity: { htmlMatched: true, pdfMatched: true },
            localOriginal: 'docs/Alpha Orig.pdf',
            relHtml: 'docs/Alpha Form.html',
            relPdf: 'docs/Alpha Form_UA1.pdf',
          },
          {
            id: 'beta_math',
            title: 'Beta STEM Syllabus',
            category: 'STEM',
            pages: 12,
            mathMlCount: 15,
            isOcr: true,
            origFailedChecks: 120,
            newFailedChecks: 2,
            newPassedChecks: 300,
            axeViolations: 1,
            overflow320Px: 28,
            stage1Fails: 1,
            sourceFidelity: { htmlMatched: false, pdfMatched: true },
            sourceCoverageNote: 'Summary scope (6p of 12p)',
            relHtml: 'docs/Beta Math.html',
            relPdf: 'docs/Beta Math_UA2.pdf',
            relAudio: 'docs/Beta Audio.mp3',
          },
        ],
      });

      // Byte-identical index.html and 00_START_HERE.html + passes validateShowcasePackage with 0 blockers & 0 warnings
      expect(built.startHerePath).toBe(path.join(dir, '00_START_HERE.html'));
      expect(fs.readFileSync(built.indexPath)).toEqual(fs.readFileSync(built.startHerePath));
      const pkgAudit = ValidateShowcase.validateShowcasePackage({ dir });
      expect(pkgAudit.ok, JSON.stringify(pkgAudit.blockers)).toBe(true);
      expect(pkgAudit.warnings).toEqual([]);

      // Href encoding & security (including '#' inside filenames vs real URL fragments)
      expect(ShowcaseBuilder.encodePortalRelHref('docs/Alpha Form.html')).toBe('docs/Alpha%20Form.html');
      expect(ShowcaseBuilder.encodePortalRelHref('docs/Alpha%20Form.html')).toBe('docs/Alpha%20Form.html');
      expect(ShowcaseBuilder.encodePortalRelHref('docs/Form #1.pdf')).toBe('docs/Form%20%231.pdf');
      expect(ShowcaseBuilder.encodePortalRelHref('docs/Form #1.pdf#page=2')).toBe('docs/Form%20%231.pdf#page=2');
      expect(ShowcaseBuilder.encodePortalRelHref('docs/Folder #2/report.html#summary')).toBe('docs/Folder%20%232/report.html#summary');
      expect(ShowcaseBuilder.encodePortalRelHref('docs/Form #1.pdf?v=2')).toBe('docs/Form%20%231.pdf?v=2');
      expect(ShowcaseBuilder.encodePortalRelHref('../secret.pdf')).toBe('');
      expect(ShowcaseBuilder.encodePortalRelHref('javascript:alert(1)')).toBe('');

      // index.html checks: dynamic PDF/UA-1 vs PDF/UA-2 labels, format bar, quick-filter chips, deep QA tags, zero innerHTML
      const indexHtml = fs.readFileSync(built.indexPath, 'utf8');
      expect(indexHtml).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=|\binsertAdjacentHTML\s*\(|\bdocument\.write\s*\(/i);
      expect(indexHtml).toContain('PDF/UA-1<span class="sr-only"> — Alpha Enrollment Form</span>');
      expect(indexHtml).toContain('PDF/UA-2<span class="sr-only"> — Beta STEM Syllabus</span>');
      expect(indexHtml).toContain('docs/Alpha%20Form_UA1.pdf');
      expect(indexHtml).toContain('Format coverage:');
      expect(indexHtml).toContain('data-facet="forms"');
      expect(indexHtml).toContain('data-facet="math"');
      expect(indexHtml).toContain('data-facet="ocr"');
      expect(indexHtml).toContain('320px: +28px');
      expect(indexHtml).toContain('Fidelity check needed');

      // Exercise quick-filter chips + bidirectional column header sort in JSDOM
      const dom = new JSDOM(indexHtml, { runScripts: 'dangerously', url: 'https://example.edu/pilot/index.html' });
      const doc = dom.window.document;
      const visibleIds = () => Array.from(doc.querySelectorAll('#docRows tr[data-q]')).filter((tr) => !tr.hidden).map((tr) => tr.getAttribute('data-title'));
      doc.querySelector('.facet-btn[data-facet="forms"]').click();
      expect(visibleIds()).toEqual(['alpha enrollment form']);
      expect(dom.window.location.search).toContain('facet=forms');
      doc.getElementById('resetFilter').click();
      expect(visibleIds()).toHaveLength(2);
      expect(dom.window.location.search).toBe('');

      const titleBtn = doc.querySelector('.sort-th-btn[data-sort-target="title"]');
      const titleTh = titleBtn.closest('th');
      titleBtn.click();
      expect(titleTh.getAttribute('aria-sort')).toBe('ascending');
      expect(visibleIds()[0]).toBe('alpha enrollment form');
      titleBtn.click();
      expect(titleTh.getAttribute('aria-sort')).toBe('descending');
      expect(visibleIds()[0]).toBe('beta stem syllabus');

      // BEFORE_AFTER_DEMO.html: PDF iframes remove sandbox, HTML iframes keep sandbox, Prev/Next + meta strip work
      const compareHtml = fs.readFileSync(built.comparePath, 'utf8');
      expect(compareHtml).toContain('select{min-width:0}');
      expect(compareHtml).toContain('id="prevDocBtn"');
      expect(compareHtml).toContain('id="nextDocBtn"');
      const cmpDom = new JSDOM(compareHtml, { runScripts: 'dangerously', url: 'file:///pilot/BEFORE_AFTER_DEMO.html' });
      await new Promise((resolve) => setTimeout(resolve, 25));
      const cdoc = cmpDom.window.document;
      // Left pane is Alpha Orig.pdf -> sandbox MUST be removed; right pane is Alpha Form.html -> sandbox MUST be kept
      expect(cdoc.getElementById('leftFrame').getAttribute('sandbox')).toBeNull();
      expect(cdoc.getElementById('leftFrame').getAttribute('src')).toBe('docs/Alpha%20Orig.pdf');
      expect(cdoc.getElementById('rightFrame').getAttribute('sandbox')).toBe('allow-same-origin allow-downloads');
      // Switch right pane to Tagged PDF/UA -> sandbox removed!
      cdoc.getElementById('modePdf').click();
      expect(cdoc.getElementById('rightFrame').getAttribute('sandbox')).toBeNull();
      expect(cdoc.getElementById('rightFrame').getAttribute('src')).toBe('docs/Alpha%20Form_UA1.pdf');
      // Client safeSrc + isPdfUrl also handles '#' inside PDF filenames (e.g. Form #1.pdf)
      expect(cmpDom.window.safeSrc('docs/Form #1.pdf')).toBe('docs/Form%20%231.pdf');
      expect(cmpDom.window.safeSrc('docs/Form #1.pdf#page=2')).toBe('docs/Form%20%231.pdf#page=2');
      expect(cmpDom.window.isPdfUrl(cmpDom.window.safeSrc('docs/Form #1.pdf'))).toBe(true);
      expect(cmpDom.window.isPdfUrl(cmpDom.window.safeSrc('docs/Form #1.pdf#page=2'))).toBe(true);
      // Next button advances to Beta STEM Syllabus and renders QA meta strip
      cdoc.getElementById('nextDocBtn').click();
      expect(cdoc.getElementById('docSel').value).toBe('beta_math');
      expect(cdoc.getElementById('docMetaStrip').textContent).toContain('320px reflow: +28px');

      // REQUEST_ACCESSIBLE_COPY.html: ?doc= prefill + neutral autocomplete on email/phone input
      const reqHtml = fs.readFileSync(built.requestPath, 'utf8');
      expect(reqHtml).not.toContain('id="reqContact" type="text" autocomplete="email"');
      const reqDom = new JSDOM(reqHtml, { runScripts: 'dangerously', url: 'https://example.edu/pilot/REQUEST_ACCESSIBLE_COPY.html?doc=Alpha%20Enrollment%20Form' });
      expect(reqDom.window.document.getElementById('docTitle').value).toBe('Alpha Enrollment Form');

      // 404.html: high-contrast #ffffff kicker
      const nfHtml = fs.readFileSync(built.notFoundPath, 'utf8');
      expect(nfHtml).not.toContain('#fde68a');
      expect(nfHtml).toContain('color:#ffffff');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('builds a deterministic multi-kit portfolio rollup with dynamic KiB sizes and self-contained SHA256SUMS.txt', () => {
    const tmp = mkTmp('alloflow-portfolio-');
    try {
      const kitA = path.join(tmp, 'kit-a');
      const kitB = path.join(tmp, 'kit-b');
      const rollupDir = path.join(tmp, 'portfolio');
      ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: kitA,
        orgName: 'Kit Alpha',
        results: [
          { id: 'a1', title: 'Alpha Guide', pages: 10, origFailedChecks: 25, newFailedChecks: 0, newPassedChecks: 1000, relHtml: 'a1.html', relPdf: 'a1_UA2.pdf', relEpub: 'a1.epub' },
        ],
      });
      ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: kitB,
        orgName: 'Kit Beta',
        results: [
          { id: 'b1', title: '=Evil Formula Title', pages: 20, origFailedChecks: 80, newFailedChecks: 0, newPassedChecks: 2500, abridged: true, sourceCoverageNote: 'Summary', relHtml: 'b1.html', relPdf: 'b1_UA1.pdf', relAudio: 'b1.mp3' },
        ],
      });

      const rollup = ShowcaseBuilder.buildPortfolioRollupPortal({
        outputDir: rollupDir,
        portfolioName: 'Statewide Pilot Portfolio',
        writeSha256Sums: true,
        kits: [
          { id: 'kit-a', dir: kitA },
          { id: 'kit-b', dir: kitB },
        ],
      });

      expect(rollup.totals.kitCount).toBe(2);
      expect(rollup.totals.totalDocs).toBe(2);
      expect(rollup.totals.totalPages).toBe(30);
      expect(rollup.totals.totalPassed).toBe(3500);
      expect(rollup.totals.abridgedCount).toBe(1);
      expect(rollup.totals.spotlightFiles).toBe(2);
      expect(fs.readFileSync(rollup.indexPath)).toEqual(fs.readFileSync(rollup.startHerePath));

      // Formula-safe CSV + exact KiB match in HTML
      const csvText = fs.readFileSync(rollup.csvPath, 'utf8');
      expect(csvText).toContain('"\'=Evil Formula Title"');
      const manifest = JSON.parse(fs.readFileSync(rollup.manifestPath, 'utf8'));
      expect(manifest.complianceClaim).toBe(false);
      expect(manifest.artifacts.auditLedgerCsv.bytes).toBe(Buffer.byteLength(csvText, 'utf8'));

      // SHA256SUMS.txt hashes ONLY files inside rollupDir (0 ../ escapes) and verifies 100%
      const sumLines = fs.readFileSync(rollup.sha256SumsPath, 'utf8').trim().split('\n');
      expect(sumLines.length).toBeGreaterThanOrEqual(7);
      for (const line of sumLines) {
        const [digest, rel] = line.split('  ');
        expect(rel).not.toContain('..');
        const actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(rollupDir, rel))).digest('hex');
        expect(digest).toBe(actual);
      }

      // Passes validate_showcase_package cleanly!
      const audit = ValidateShowcase.validateShowcasePackage({ dir: rollupDir });
      expect(audit.ok, JSON.stringify(audit.blockers)).toBe(true);
      expect(audit.warnings).toEqual([]);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('Phase 2 Audit: Before/After, Batch Index, Side-by-Side, Workbench, Freshness & Website Kit', () => {
  it('parses nested HTML cleanly in Before/After, decodes numeric/typographic entities, flags missing alt/headers/math errors, fixes double PDF/UA prefix & chip regex', () => {
    const nestedHtml = `<!doctype html><html lang="en"><body>
      <main>
        <div class="outer"><div class="inner">
          <section aria-label="Overview">
            <article>
              <h1>Director&#8217;s Report &mdash; Q1&hellip; 5 &times; 2 &minus; 1&#x2019;s Note&#160;End</h1>
              <img src="logo.png" alt="">
              <img src="chart.png">
              <svg role="img"><title>Enrollment trend chart</title></svg>
              <span class="temml-error">ParseError: Unexpected end of input</span>
              <fieldset><legend>Parent Contact</legend><label for="fn">Full Name</label><input id="fn" type="text" required></fieldset>
              <table><tr><td>Cell A</td><td>Cell B</td></tr></table>
            </article>
          </section>
        </div></div>
      </main>
    </body></html>`;

    const lines = BeforeAfter.buildAfterScreenReaderLines(nestedHtml);
    expect(lines.some((l) => l.includes('[Landmark: Region — Overview]'))).toBe(true);
    expect(lines.some((l) => l.includes('[Landmark: Article]'))).toBe(true);
    expect(lines.some((l) => l.includes("[Heading Level 1] Director’s Report — Q1… 5 × 2 − 1’s Note End"))).toBe(true);
    expect(lines.some((l) => l.includes('[Graphic — MISSING ALT] chart.png'))).toBe(true);
    expect(lines.some((l) => l.includes('logo.png'))).toBe(false);
    expect(lines.some((l) => l.includes('[Graphic] Enrollment trend chart'))).toBe(true);
    expect(lines.some((l) => l.includes('[Math Formula — PARSE ERROR] ParseError: Unexpected end of input'))).toBe(true);
    expect(lines.some((l) => l.includes('[Fieldset: Parent Contact]'))).toBe(true);
    expect(lines.some((l) => l.includes('[Table: 1 row — NO HEADERS]'))).toBe(true);

    const html = BeforeAfter.generateBeforeAfterHtml({
      title: 'Federal UA-1 Test',
      originalText: 'Line 1\nLine 2',
      remediatedHtml: nestedHtml,
      ua2Summary: 'PDF/UA-1: 0 failed rules',
      badgeStatus: 'pass',
    });
    expect(html).not.toContain('PDF/UA-2: PDF/UA-1:');
    expect(html).toContain('PDF/UA-1: 0 failed rules');
    expect(html).toContain('1 Heading');
    expect(html).not.toContain('1 Headings');
    expect(html).toContain('1 Table');
    expect(html).not.toContain('1 Tables');
    expect(html).toContain('<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#comparison-main">');
    expect(html).toContain('minmax(min(100%,300px),1fr)');
    expect(html).toContain('id="after-search"');
    expect(html).toContain('id="copy-transcript-btn"');
    expect(html).toContain('.replace(/\\s*\\(\\d+\\)\\s*$/, \'\')');
    expect(html).not.toContain('/s*(d+)s*$/');
    // Inline script parses cleanly
    const scriptM = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(() => new vm.Script(scriptM[1])).not.toThrow();
  });

  it('upgrades Batch Index JSON ingestion & dynamic table scroll region, Side-by-Side inline-edit diff/CSP/modal focus, Workbench CSP, and Freshness/Website Kit a11y', () => {
    const tmp = mkTmp('alloflow-hub-p2-');
    try {
      const docDir = path.join(tmp, 'remediated_documents', '01_nested');
      fs.mkdirSync(docDir, { recursive: true });
      fs.writeFileSync(path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Nested Metrics Doc</title></head><body><main><h1>Nested Metrics Doc</h1><math><mi>x</mi><mo>=</mo><mn>2</mn></math></main></body></html>');
      fs.writeFileSync(path.join(docDir, '02_ACCESSIBLE_TAGGED_PDF_UA2.pdf'), '%PDF-1.7\n/Type /Page /MediaBox [0 0 612 792]\n%%EOF\n');
      fs.writeFileSync(path.join(docDir, '03_VALIDATION_SUMMARY.json'), JSON.stringify({
        semanticAuditComplete: true,
        verapdfUa2: { before: { failedChecks: 19 }, after: { status: 'passed', failedChecks: 0, passedChecks: 840 } },
        axeCoreWcag22Aa: { desktop: { violations: 0 }, mobile320: { violations: 1, overflowPx: 14 } },
        comprehensiveQa: { stage1: { failCount: 0 }, stage2: { failCount: 0 }, stage3: { failCount: 1 }, incompleteStages: ['human_at'] },
        sourceFidelity: { htmlMatched: true, pdfMatched: false },
      }));

      const built = BatchIndex.buildBatchReviewIndex({ dirPath: tmp, outputDir: tmp });
      const d = built.documents[0];
      expect(d.beforeFailed).toBe(19);
      expect(d.afterFailed).toBe(0);
      expect(d.afterPassed).toBe(840);
      expect(d.axeViolations).toBe(0);
      expect(d.axeMobile320Violations).toBe(1);
      expect(d.overflow320Px).toBe(14);
      expect(d.mathMlCount).toBe(1);
      expect(d.reviewReasons.some((r) => r.includes('Stage 3 QA'))).toBe(true);
      expect(d.reviewReasons.some((r) => r.includes('Source fidelity'))).toBe(true);

      const hubHtml = fs.readFileSync(built.startHerePath, 'utf8');
      expect(hubHtml).toContain('<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">');
      expect(hubHtml).not.toMatch(/<div[^>]*class="table-wrap"[^>]*tabindex="0"/i);
      expect(hubHtml).toContain('data-allo-scroll-tabindex="1"');
      expect(hubHtml).toContain('input:focus-visible, select:focus-visible, .table-wrap:focus-visible');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }

    // Side-by-side CSP, snapshot diff fix, and modal focus management
    expect(SideBySide.REVIEW_CSP_CONTENT).toContain("media-src 'self'");
    const sbsSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'review_copy_side_by_side.cjs'), 'utf8');
    expect(sbsSrc).not.toContain('JSON.stringify(beforeSnap.nodes)!==JSON.stringify(afterSnap.nodes)');
    expect(sbsSrc).toContain('typeof n.outerHTML===\'string\'');
    expect(sbsSrc).toContain('var prevFocus=d.activeElement;');
    expect(sbsSrc).toContain('try{closeBtn.focus();}catch(_){}');

    // Workbench tightened CSP
    expect(Workbench.WORKBENCH_CSP).toContain("base-uri 'none'");
    expect(Workbench.WORKBENCH_CSP).toContain("form-action 'none'");

    // Freshness & Website Kit templates
    const freshHtml = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_freshness.html'), 'utf8');
    expect(freshHtml).toContain('<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">');
    expect(freshHtml).toContain('<main id="main-content">');
    expect(freshHtml).toContain('prefers-reduced-motion:reduce');
    expect(freshHtml).toContain('forced-colors:active');
    expect(freshHtml).toContain("'__proto__'");

    const kitHtml = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_website_kit.html'), 'utf8');
    expect(kitHtml).toContain('<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">');
    expect(kitHtml).toContain('<main id="main-content">');
    expect(kitHtml).toContain('prefers-reduced-motion:reduce');
  });
});

describe('Wave 3 Audit: Showcase Deep QA/Hash/Print, Workbench & Side-by-Side Hotspots + j/k, and Batch Index QA Summary', () => {
  it('renders expandable Deep QA <details>, #doc-<slug> deep-linking + Copy Link, and @media print Executive Summary CSS in showcase builder', () => {
    const dir = mkTmp('alloflow-w3-showcase-');
    try {
      const built = ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: dir,
        orgName: 'Wave 3 Executive Pilot',
        results: [
          {
            id: '01_calculus_syllabus',
            title: 'Calculus I Syllabus',
            category: 'STEM',
            pages: 8,
            mathMlCount: 14,
            origFailedChecks: 60,
            newFailedChecks: 0,
            newPassedChecks: 1800,
            axeViolations: 0,
            axeMobile320Violations: 0,
            overflow320Px: 0,
            stage1Fails: 0,
            stage2Fails: 0,
            stage3Fails: 1,
            eaFailures: 0,
            sourceFidelity: { htmlMatched: true, pdfMatched: true },
            reviewReasons: ['Stage 3 vision spot-check pending'],
            relHtml: 'calc.html',
            relPdf: 'calc_UA2.pdf',
          },
          {
            id: '02_handbook',
            title: 'Student Handbook',
            category: 'Policy',
            pages: 22,
            origFailedChecks: 10,
            newFailedChecks: 0,
            newPassedChecks: 900,
            relHtml: 'hb.html',
          },
        ],
      });
      const indexHtml = fs.readFileSync(built.indexPath, 'utf8');
      expect(indexHtml).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=|\binsertAdjacentHTML\s*\(|\bdocument\.write\s*\(/i);
      expect(indexHtml).toContain('id="doc-01-calculus-syllabus"');
      expect(indexHtml).toContain('class="doc-details"');
      expect(indexHtml).toContain('Stage 1 (0 fail), Stage 2 (0 fail), Stage 3 (1 fail)');
      expect(indexHtml).toContain('Stage 3 vision spot-check pending');
      expect(indexHtml).toContain('class="copy-link-btn" data-doc-hash="#doc-01-calculus-syllabus"');
      expect(indexHtml).toContain('Executive Summary Print Edition');
      expect(indexHtml).toContain('@media print{.filter-bar');
      expect(indexHtml).toContain('@page{margin:0.6in}');

      // Hash deep-link on load highlights target row, auto-opens its <details>, and clears hiding filters
      const dom = new JSDOM(indexHtml, {
        runScripts: 'dangerously',
        url: 'https://example.edu/pilot/index.html?cat=policy#doc-01-calculus-syllabus',
      });
      const tr = dom.window.document.getElementById('doc-01-calculus-syllabus');
      expect(tr.hidden).toBe(false);
      expect(tr.classList.contains('doc-highlighted')).toBe(true);
      expect(tr.querySelector('details.doc-details').open).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('supports hotspot quick-jump filters and WCAG 2.1.4-safe j/k shortcuts in Review Workbench and Side-by-Side Review Copy', () => {
    const wbHtml = Workbench.buildReviewWorkbenchHtml({
      schema: 'alloflow.day2_intake_queue.v1',
      items: [
        { id: 'doc-math', title: 'Physics Formulas', qualityGate: 'NEEDS_HUMAN_QA', reasons: ['mathml_check_needed'] },
        { id: 'doc-tbl', title: 'Budget Table', qualityGate: 'NEEDS_HUMAN_QA', reasons: ['table_header_scope_review'] },
        { id: 'doc-img', title: 'Campus Map', qualityGate: 'NEEDS_HUMAN_QA', reasons: ['image_alt_draft_pending'] },
        { id: 'doc-frm', title: 'Enrollment Form', qualityGate: 'NEEDS_HUMAN_QA', reasons: ['acroform_widget_review'] },
        { id: 'doc-hdg', title: 'Policy Manual', qualityGate: 'NEEDS_HUMAN_QA', reasons: ['heading_outline_skip'] },
      ],
    });
    expect(wbHtml).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\bdocument\.write\b/);
    expect(wbHtml).toContain('data-hotspot="math"');
    expect(wbHtml).toContain('data-hotspot="tables"');
    expect(wbHtml).toContain('data-hotspot="images"');
    expect(wbHtml).toContain('data-hotspot="forms"');
    expect(wbHtml).toContain('data-hotspot="headings"');

    const wbDom = new JSDOM(wbHtml, { runScripts: 'dangerously', url: 'https://example.edu/WORKBENCH.html' });
    const wdoc = wbDom.window.document;
    // Filter by Tables hotspot
    wdoc.querySelector('.hotspot-btn[data-hotspot="tables"]').click();
    expect(wdoc.querySelectorAll('#queue-list .queue-item-btn')).toHaveLength(1);
    expect(wdoc.querySelector('#queue-list .queue-item-btn').getAttribute('data-id')).toBe('doc-tbl');
    // Reset shows all 5
    wdoc.getElementById('reset-filter-btn').click();
    expect(wdoc.querySelectorAll('#queue-list .queue-item-btn')).toHaveLength(5);
    // 'j' advances selection from doc-math -> doc-tbl; 'k' moves back
    wbDom.window.dispatchEvent(new wbDom.window.KeyboardEvent('keydown', { key: 'j', bubbles: true, cancelable: true }));
    expect(wdoc.getElementById('doc-title').textContent).toBe('Budget Table');
    wbDom.window.dispatchEvent(new wbDom.window.KeyboardEvent('keydown', { key: 'k', bubbles: true, cancelable: true }));
    expect(wdoc.getElementById('doc-title').textContent).toBe('Physics Formulas');
    // WCAG 2.1.4: 'j' inside an <input> MUST NOT hijack typing!
    const nameInput = wdoc.getElementById('reviewer-name');
    nameInput.dispatchEvent(new wbDom.window.KeyboardEvent('keydown', { key: 'j', bubbles: true, cancelable: true }));
    expect(wdoc.getElementById('doc-title').textContent).toBe('Physics Formulas');

    // Side-by-side review copy hotspot chips + j/k navigation + clean export strip
    const baseHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sample</title></head><body><main>
      <h1>Main Title</h1>
      <math><mi>x</mi><mo>=</mo><mn>1</mn></math>
      <table><tr><th>Col</th></tr><tr><td>Val</td></tr></table>
      <img src="fig.png" alt="Chart">
      <form><label for="f1">Name</label><input id="f1" type="text"></form>
    </main></body></html>`;
    const upgraded = SideBySide.upgradeUnsignedReviewCopyHtml(baseHtml, { baseName: 'sample', originalPdfHref: '00_ORIGINAL.pdf' });
    expect(upgraded.html).toContain('id="allo-rv-hotspots"');
    const sbsDom = new JSDOM(upgraded.html, { runScripts: 'dangerously', url: 'https://example.edu/review.html' });
    const sdoc = sbsDom.window.document;
    // Select Tables chip and press 'j' -> highlights <table>
    sdoc.querySelector('#allo-rv-hotspots [data-hs-cat="tables"]').click();
    sdoc.dispatchEvent(new sbsDom.window.KeyboardEvent('keydown', { key: 'j', bubbles: true, cancelable: true }));
    expect(sdoc.querySelector('table').classList.contains('allo-hs-active')).toBe(true);
    // WCAG 2.1.4: 'j' inside input inside document or review bar does not hijack
    sdoc.querySelector('#allo-rv-hotspots [data-hs-cat="headings"]').click();
    sdoc.getElementById('allo-rv-name').dispatchEvent(new sbsDom.window.KeyboardEvent('keydown', { key: 'j', bubbles: true, cancelable: true }));
    expect(sdoc.querySelector('h1').classList.contains('allo-hs-active')).toBe(false);
    // Clean reviewed HTML export removes .allo-hs-active and #allo-rv-hotspots chrome
    sdoc.dispatchEvent(new sbsDom.window.KeyboardEvent('keydown', { key: 'j', bubbles: true, cancelable: true }));
    expect(sdoc.querySelector('h1').classList.contains('allo-hs-active')).toBe(true);
    const cleanOut = sbsDom.window.__alloReviewCopyBuildStudentHtml();
    expect(cleanOut).not.toContain('allo-hs-active');
    expect(cleanOut).not.toContain('allo-rv-hotspots');
  });

  it('surfaces formatCounts, qaSummary, and bounded documentQaSummary from pdf_remediate_build_batch_index while keeping <65KB schema budget', async () => {
    expect(Catalog.TOOLS).toHaveLength(50);
    expect(Buffer.byteLength(JSON.stringify(Catalog.TOOLS), 'utf8')).toBeLessThan(65000);

    const tmp = mkTmp('alloflow-w3-hub-');
    const stateDir = path.join(tmp, 'state');
    const workDir = path.join(tmp, 'work');
    const docDir = path.join(workDir, 'remediated_documents', '01_stem');
    fs.mkdirSync(stateDir, { recursive: true });
    fs.mkdirSync(docDir, { recursive: true });
    fs.writeFileSync(path.join(docDir, '01_ACCESSIBLE_HTML_PREFERRED.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>STEM Guide</title></head><body><main><h1>STEM Guide</h1></main></body></html>');
    fs.writeFileSync(path.join(docDir, '02_ACCESSIBLE_TAGGED_PDF_UA2.pdf'), '%PDF-1.7\n/Type /Page /MediaBox [0 0 612 792]\n%%EOF\n');
    fs.writeFileSync(path.join(docDir, '06_LARGE_PRINT_18PT.html'), '<!doctype html><html lang="en"><title>LP</title><body><main><h1>LP</h1></main></body></html>');
    fs.writeFileSync(path.join(docDir, '03_VALIDATION_SUMMARY.json'), JSON.stringify({
      semanticAuditComplete: true,
      humanReviewed: false,
      verapdfUa2: { after: { status: 'passed', failedChecks: 0, passedChecks: 500 } },
      axeCoreWcag22Aa: { desktop: { violations: 0 }, mobile320: { violations: 1, overflowPx: 12 } },
      comprehensiveQa: { stage1: { failCount: 0 }, stage2: { failCount: 1 }, stage3: { failCount: 0 } },
      sourceFidelity: { htmlMatched: true, pdfMatched: true },
    }));

    const srv = startMcpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: workDir, ALLOFLOW_MCP_STATE_DIR: stateDir });
    try {
      await srv.rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'w3-test', version: '1.0' } });
      const res = await srv.rpc('tools/call', { name: 'pdf_remediate_build_batch_index', arguments: { dir_path: workDir } });
      expect(res.error).toBeUndefined();
      const sc = res.result.structuredContent;
      expect(sc.summary.formatCounts).toMatchObject({ html: 1, pdf: 1, largePrint: 1 });
      expect(sc.summary.qaSummary).toMatchObject({ axeViolationsTotal: 0, mobile320ViolationsTotal: 1, overflow320Docs: 1, stage2FailDocs: 1, sourceFidelityMismatchDocs: 0 });
      expect(sc.documentQaSummary).toHaveLength(1);
      expect(sc.documentQaSummary[0]).toMatchObject({
        id: '01_stem',
        formatCount: 3,
        pdfUaProfile: 'UA-2',
        afterFailed: 0,
        afterPassed: 500,
        overflow320Px: 12,
        stage2Fails: 1,
        sourceFidelityOk: true,
      });
      expect(sc.documentQaSummaryOmitted).toBe(0);
    } finally {
      await srv.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }, 20000);

  it('Wave 5: renders safe EPUB 3 and Word (.docx) download pills in BEFORE_AFTER_DEMO #docMetaStrip (zero innerHTML) and keeps <60KB catalog budget', async () => {
    expect(Catalog.TOOLS).toHaveLength(50);
    expect(Buffer.byteLength(JSON.stringify(Catalog.TOOLS), 'utf8')).toBeLessThan(60000);

    const tmp = mkTmp('alloflow-w5-demo-');
    try {
      const outDir = path.join(tmp, 'kit');
      ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: outDir,
        orgName: 'Wave 5 Test District',
        results: [
          {
            id: 'doc-safe',
            title: 'Algebra Guide #1',
            relHtml: 'docs/algebra.html',
            relPdf: 'docs/algebra.pdf',
            relEpub: 'docs/Algebra Guide #1.epub',
            relDocx: 'docs/Algebra Guide #1.docx',
            newFailedChecks: 0,
            newPassedChecks: 120,
          },
          {
            id: 'doc-unsafe',
            title: 'Unsafe Links Doc',
            relHtml: 'docs/safe.html',
            relEpub: 'javascript:alert(1)',
            relDocx: '../outside.docx',
            newFailedChecks: 0,
            newPassedChecks: 10,
          },
        ],
      });
      const demoHtml = fs.readFileSync(path.join(outDir, 'BEFORE_AFTER_DEMO.html'), 'utf8');
      expect(demoHtml).not.toContain('innerHTML');
      expect(demoHtml).toContain('Download EPUB 3');
      expect(demoHtml).toContain('Download Word (.docx)');

      const dom = new JSDOM(demoHtml, { runScripts: 'dangerously', url: 'file:///kit/BEFORE_AFTER_DEMO.html' });
      await new Promise((r) => setTimeout(r, 30));
      const doc = dom.window.document;
      const dlLinks = Array.from(doc.querySelectorAll('#docMetaStrip a.meta-dl'));
      expect(dlLinks).toHaveLength(2);
      expect(dlLinks[0].textContent).toBe('Download EPUB 3');
      expect(dlLinks[0].getAttribute('href')).toBe('docs/Algebra%20Guide%20%231.epub');
      expect(dlLinks[0].hasAttribute('download')).toBe(true);
      expect(dlLinks[0].getAttribute('aria-label')).toContain('Algebra Guide #1');
      expect(dlLinks[1].textContent).toBe('Download Word (.docx)');
      expect(dlLinks[1].getAttribute('href')).toBe('docs/Algebra%20Guide%20%231.docx');
      expect(dlLinks[1].hasAttribute('download')).toBe(true);

      // Switch to doc-unsafe -> unsafe EPUB/DOCX hrefs must be completely omitted
      const sel = doc.getElementById('docSel');
      sel.value = 'doc-unsafe';
      sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      const unsafeDls = Array.from(doc.querySelectorAll('#docMetaStrip a.meta-dl'));
      expect(unsafeDls).toHaveLength(0);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('Wave 5: hardens --http Streamable HTTP transport (timingSafeEqual digest, strict security headers, early 413 body cap, loopback bind)', async () => {
    const httpMod = require('node:http');
    const stdioSrc = fs.readFileSync(path.resolve('desktop/mcp/alloflow-remediation-mcp-stdio.cjs'), 'utf8');
    expect(stdioSrc).toContain('crypto.timingSafeEqual(givenDigest, tokenDigest)');
    expect(stdioSrc).toContain("server.headersTimeout = 30000");
    expect(stdioSrc).toContain("server.maxHeadersCount = 64");

    const tmp = mkTmp('alloflow-w5-http-');
    const token = 'w5-token-0123456789abcdef0123';
    const child = spawn(process.execPath, [path.resolve('desktop/mcp/alloflow-remediation-mcp-stdio.cjs')], {
      env: {
        ...process.env,
        ALLOFLOW_MCP_NO_KEY_FILES: '1',
        ALLOFLOW_MCP_STATE_DIR: path.join(tmp, 'state'),
        ALLOFLOW_MCP_HTTP_PORT: '0',
        ALLOFLOW_MCP_HTTP_TOKEN: token,
      },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    try {
      let stderr = '';
      const port = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('HTTP server did not start: ' + stderr)), 30000);
        child.stderr.on('data', (d) => {
          stderr += d.toString('utf8');
          const m = /http transport listening on http:\/\/127\.0\.0\.1:(\d+)\/mcp/.exec(stderr);
          if (m) { clearTimeout(timer); resolve(Number(m[1])); }
        });
      });
      const reqOnce = (headers, body) => new Promise((resolve, reject) => {
        const r = httpMod.request({
          host: '127.0.0.1',
          port,
          path: '/mcp',
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers },
        }, (res) => {
          let buf = '';
          res.on('data', (c) => { buf += c.toString('utf8'); });
          res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: buf }));
        });
        r.on('error', reject);
        if (body !== undefined) r.write(body);
        r.end();
      });

      const okRes = await reqOnce({ Authorization: 'Bearer ' + token }, JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }));
      expect(okRes.status).toBe(200);
      expect(okRes.headers['x-content-type-options']).toBe('nosniff');
      expect(okRes.headers['cache-control']).toBe('no-store');
      expect(okRes.headers['referrer-policy']).toBe('no-referrer');
      expect(okRes.headers['x-frame-options']).toBe('DENY');
      expect(okRes.headers['cross-origin-resource-policy']).toBe('same-origin');
      expect(okRes.headers['content-security-policy']).toContain("frame-ancestors 'none'");

      // Wrong-length token rejected with 401 + security headers
      const badRes = await reqOnce({ Authorization: 'Bearer short' }, JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'ping' }));
      expect(badRes.status).toBe(401);
      expect(badRes.headers['x-content-type-options']).toBe('nosniff');
      expect(badRes.headers['cache-control']).toBe('no-store');

      // Oversized declared Content-Length rejected immediately with 413 before buffering
      const bigRes = await new Promise((resolve, reject) => {
        const r = httpMod.request({
          host: '127.0.0.1',
          port,
          path: '/mcp',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json, text/event-stream',
            Authorization: 'Bearer ' + token,
            'Content-Length': String(256 * 1024 * 1024),
          },
        }, (res) => {
          let buf = '';
          res.on('data', (c) => { buf += c.toString('utf8'); });
          res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: buf }));
        });
        r.on('error', (err) => {
          // Server may destroy socket right after flushing 413 response
          if (err && err.code === 'ECONNRESET') resolve({ status: 413, headers: {}, body: 'reset' });
          else reject(err);
        });
        r.write('{"jsonrpc":"2.0"');
      });
      expect(bigRes.status).toBe(413);
    } finally {
      try { child.kill(); } catch (_) {}
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }, 45000);
});
