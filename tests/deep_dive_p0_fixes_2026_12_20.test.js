import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const MCP_DIR = path.join(ROOT, 'desktop', 'mcp');

const QA = require(path.join(MCP_DIR, 'remediation_comprehensive_qa.cjs'));
const SpeechDryRun = require(path.join(MCP_DIR, 'accessibility_tree_speech_dryrun.cjs'));
const TranslationKit = require(path.join(MCP_DIR, 'multilingual_translation_kit.cjs'));
const BundleExport = require(path.join(MCP_DIR, 'remediation_bundle_export.cjs'));
const BeforeAfter = require(path.join(MCP_DIR, 'remediation_before_after.cjs'));
const ShowcaseBuilder = require(path.join(MCP_DIR, 'remediation_showcase_builder.cjs'));
const BatchIndex = require(path.join(MCP_DIR, 'remediation_batch_index.cjs'));
const BuildMcpb = require(path.join(MCP_DIR, 'build_mcpb.cjs'));

function relativeLuminance(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const toLin = (b) => {
    const v = b / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastRatio(hexA, hexB) {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function mkTmp(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

describe('Deep-dive P0 fixes (2026-12-20)', () => {
  it('Stage 2 speech dry-run source resolves vendor/pdfjs.min.js, supports browser reuse, and warns on page truncation', () => {
    const src = fs.readFileSync(path.join(MCP_DIR, 'accessibility_tree_speech_dryrun.cjs'), 'utf8');
    expect(src).toContain("'vendor/pdfjs.min.js'");
    expect(src).toContain('browser: existingBrowser = null');
    expect(src).toContain('if (ownsBrowser) await browser.close()');
    expect(src).toContain("code: 'pdf-pages-truncated'");
    expect(src).toContain("require('@playwright/test').chromium");
    expect(fs.existsSync(path.join(MCP_DIR, 'vendor', 'pdfjs.min.js'))).toBe(true);
    expect(typeof SpeechDryRun.runAccessibilityTreeSpeechDryRun).toBe('function');
  });

  it('runFullThreeStageQa never returns clean_for_human_qa when an attempted Stage 2 or Stage 3 errors', async () => {
    const cleanHtml = '<!DOCTYPE html><html lang="en"><head><title>Clean</title></head><body><main><h1>Clean</h1><p>Accessible content with clear wording.</p></main></body></html>';

    const optOut = await QA.runFullThreeStageQa({ html: cleanHtml, skipSpeechDryRun: true, skipVisionQa: true });
    expect(optOut.overallStatus).toBe('clean_for_human_qa');
    expect(optOut.incompleteStages).toBeUndefined();

    const visErr = await QA.runFullThreeStageQa({
      html: cleanHtml,
      skipSpeechDryRun: true,
      visionQaCallback: async () => { throw new Error('boom vision failure'); },
    });
    expect(visErr.overallStatus).toBe('incomplete_needs_review');
    expect(visErr.incompleteStages).toContain('stage_3_multimodal_vision_qa');
    expect(visErr.stage3.reason).toContain('vision_qa_error');
  });

  it('multilingual_translation_kit preserves signs, currencies, and decimal commas', () => {
    const movedMinus = TranslationKit.checkTranslationAccuracy(
      '<html lang="en"><body><p>Sunrise -5 °C, Midday 3 °C</p></body></html>',
      '<html lang="es"><body><p>Amanecer 5 °C, Mediodía -3 °C</p></body></html>',
      'es',
    );
    expect(movedMinus.status).toBe('failed');
    expect(movedMinus.findings.some((f) => f.code === 'numeric-fidelity-loss' && f.sample.includes('-5'))).toBe(true);

    const unicodeMinusMatch = TranslationKit.checkTranslationAccuracy(
      '<html lang="en"><body><p>Temp −5 °C</p></body></html>',
      '<html lang="es"><body><p>Temp -5 °C</p></body></html>',
      'es',
    );
    expect(unicodeMinusMatch.findings.some((f) => f.code === 'numeric-fidelity-loss')).toBe(false);

    const currencyMismatch = TranslationKit.checkTranslationAccuracy(
      '<html lang="en"><body><p>Fee €20 or $10</p></body></html>',
      '<html lang="es"><body><p>Cuota £20 o $-10</p></body></html>',
      'es',
    );
    expect(currencyMismatch.status).toBe('failed');
    const curLoss = currencyMismatch.findings.find((f) => f.code === 'numeric-fidelity-loss');
    expect(curLoss.sample).toEqual(expect.arrayContaining(['€20', '$10']));

    const decimalCommaOk = TranslationKit.checkTranslationAccuracy(
      '<html lang="en"><body><p>Rate 3.5 and total 1,250.50</p></body></html>',
      '<html lang="fr"><body><p>Taux 3,5 et total 1.250,50</p></body></html>',
      'fr',
    );
    expect(decimalCommaOk.findings.some((f) => f.code === 'numeric-fidelity-loss')).toBe(false);

    const decimalCommaLost = TranslationKit.checkTranslationAccuracy(
      '<html lang="en"><body><p>Rate 3.5</p></body></html>',
      '<html lang="fr"><body><p>Taux 35</p></body></html>',
      'fr',
    );
    expect(decimalCommaLost.status).toBe('failed');
    expect(decimalCommaLost.findings.find((f) => f.code === 'numeric-fidelity-loss').sample).toContain('3.5');

    const dateOk = TranslationKit.checkTranslationAccuracy(
      '<html lang="en"><body><p>Meeting 2026-12-20 at -4 °C</p></body></html>',
      '<html lang="es"><body><p>Reunión 2026-12-20 a −4 °C</p></body></html>',
      'es',
    );
    expect(dateOk.findings.some((f) => f.code === 'numeric-fidelity-loss')).toBe(false);
  });

  it('remediation_bundle_export reports dropped BRF characters and fixes low-vision scaling/contrast', async () => {
    const stats = BundleExport.fallbackTextToBrfWithStats('Hello مرحبا © 2026');
    expect(stats.droppedCharacters).toBeGreaterThanOrEqual(6);
    expect(stats.droppedSample).toContain('©');
    expect(BundleExport.fallbackTextToBrf('Hello')).toBe(BundleExport.fallbackTextToBrfWithStats('Hello').brf);

    const dir = mkTmp('alloflow-bundle-p0-');
    try {
      const htmlPath = path.join(dir, 'sample.html');
      fs.writeFileSync(htmlPath, '<!DOCTYPE html><html lang="en"><head><title>T</title></head><body><main><h1>T</h1><p>Hello مرحبا © 2026</p></main></body></html>', 'utf8');
      const { manifest } = await BundleExport.exportAccessibleBundle({
        htmlPath,
        outputDir: dir,
        formats: ['brf', 'large_print'],
        includeLowVisionToolbar: true,
      });
      expect(manifest.artifacts.brf.droppedCharacters).toBeGreaterThanOrEqual(6);
      expect(manifest.artifacts.brf.reviewRequired).toBe(true);
      expect(Array.isArray(manifest.artifacts.brf.warnings)).toBe(true);
      expect(manifest.artifacts.brf.warnings[0]).toMatch(/dropped \d+ unsupported/i);

      const lpHtml = fs.readFileSync(manifest.artifacts.large_print.path, 'utf8');
      expect(lpHtml).toContain('document.documentElement.style.fontSize=b.dataset.lvSize');
      expect(lpHtml).not.toContain('outline:3px solid #f59e0b');
      expect(lpHtml).toContain('outline:3px solid #004488');
      expect(lpHtml).toContain('.allo-lv-bar,table');
      expect(lpHtml).toContain('forced-colors:active');
      expect(contrastRatio('#004488', '#f1f5f9')).toBeGreaterThanOrEqual(3);
      expect(contrastRatio('#ffea00', '#000000')).toBeGreaterThanOrEqual(3);
      expect(contrastRatio('#93c5fd', '#0b0f19')).toBeGreaterThanOrEqual(3);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('remediation_before_after strips nested aria-hidden, supports semantic tags, discloses truncation, and passes focus contrast', () => {
    const html = `<main>
      <h1>Doc</h1>
      <div aria-hidden="true"><div><p>Hidden nested secret</p></div></div>
      <div role="heading" aria-level="2">ARIA Section</div>
      <dl><dt>Term A</dt><dd>Def A</dd></dl>
      <details><summary>Open me</summary><p>Detail body</p></details>
      <button type="button">Submit</button>
    </main>`;
    const afterLines = BeforeAfter.buildAfterScreenReaderLines(html);
    expect(afterLines.join('\n')).not.toContain('Hidden nested secret');
    expect(afterLines).toContain('[Heading Level 2] ARIA Section');
    expect(afterLines).toContain('[Term] Term A');
    expect(afterLines).toContain('[Definition] Def A');
    expect(afterLines).toContain('[Disclosure summary] Open me');
    expect(afterLines).toContain('[Button] Submit');

    const beforeLines = BeforeAfter.buildBeforeScreenReaderLines('Line 1\nLine 2\nLine 3\nLine 4', [], 3);
    expect(beforeLines.some((l) => /Preview truncated.*2 additional/i.test(l))).toBe(true);

    const out = BeforeAfter.generateBeforeAfterHtml({ title: 'Demo', remediatedHtml: html, originalText: 'Line 1\nLine 2' });
    expect(out).toContain('Content-Security-Policy');
    expect(out).toContain('prefers-reduced-motion');
    expect(out).toContain('forced-colors');
    expect(out).toContain('@media print');
    expect(out).not.toContain('#f59e0b');
    expect(contrastRatio('#0b57d0', '#ffffff')).toBeGreaterThanOrEqual(3);
  });

  it('remediation_showcase_builder ships WCAG 2.2 AA contrast, honest badges, sandboxed previews, and working request generator', () => {
    const dir = mkTmp('alloflow-showcase-p0-');
    try {
      const built = ShowcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: dir,
        orgName: 'Test District',
        contactEmail: 'access@example.org',
        results: [
          { id: 'doc1', title: 'Passed Doc', origFailedChecks: 10, newFailedChecks: 0, newPassedChecks: 100, relHtml: 'doc1.html', relAudio: 'doc1.mp3' },
          { id: 'doc2', title: 'Failed Doc', origFailedChecks: 20, newFailedChecks: 3, newPassedChecks: 97, relHtml: 'doc2.html' },
          { id: 'doc3', title: 'Unknown Doc', origFailedChecks: 5, newFailedChecks: null, newPassedChecks: null, relHtml: 'doc3.html' },
        ],
      });
      const indexHtml = fs.readFileSync(built.indexPath, 'utf8');
      const reqHtml = fs.readFileSync(built.requestPath, 'utf8');
      const cmpHtml = fs.readFileSync(built.comparePath, 'utf8');

      for (const page of [indexHtml, reqHtml, cmpHtml]) {
        expect(page).not.toContain('#f59e0b');
        expect(page).toContain('Content-Security-Policy');
        expect(page).toContain('prefers-reduced-motion');
        expect(page).toContain('forced-colors');
        expect(page).toContain('@media print');
      }
      expect(indexHtml).toContain('<caption>');
      expect(indexHtml).toContain('<nav class="skip-nav" aria-label="Skip link">');
      expect(indexHtml).toContain('data-scroll-label="Pilot documents and accessible formats"');
      expect(indexHtml).toContain('data-allo-scroll-tabindex="1"');
      expect(indexHtml).not.toContain('class="table-wrap" role="region" tabindex="0"');
      expect(indexHtml).toContain('<th scope="row"><strong>Passed Doc</strong>');
      expect(indexHtml).toContain('class="pill unverified">Validator result unavailable</span>');
      expect(indexHtml).toContain('class="pill fail">3 failed / 97 passed</span>');
      expect(indexHtml).toContain('(opens in new tab)');
      expect(indexHtml).toContain('class="sr-only"> — Passed Doc</span>');

      expect(cmpHtml).toContain('class="skip-link"');
      expect(cmpHtml).toContain('id="main-content"');
      expect(cmpHtml).toContain('sandbox="allow-same-origin allow-downloads"');
      expect(cmpHtml).toContain("badge.className = 'badge ' + (!hasFailNum ? 'unverified' : (cur.newFailedChecks > 0 ? 'fail' : 'pass'))");
      expect(cmpHtml).toContain('id="leftOpen"');
      expect(cmpHtml).toContain('id="rightOpen"');

      expect(reqHtml).toContain('id="reqSummary"');
      expect(reqHtml).toContain('id="copyReqBtn"');
      expect(reqHtml).toContain('id="dlReqBtn"');
      expect(reqHtml).toContain('access@example.org');
      expect(contrastRatio('#ffd166', '#0f2942')).toBeGreaterThanOrEqual(3);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('remediation_batch_index parses modern USM deliverable names, skips portal manifests from clutter warning, and meets WCAG baselines', () => {
    const dir = mkTmp('alloflow-batch-p0-');
    try {
      const docDir = path.join(dir, 'remediated_documents', 'usm_modern_01');
      fs.mkdirSync(docDir, { recursive: true });
      fs.writeFileSync(path.join(docDir, '00_ORIGINAL_SOURCE.pdf'), '%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF\n', 'utf8');
      fs.writeFileSync(path.join(docDir, '01_ACCESSIBLE_HTML_PREFERRED.html'), '<!DOCTYPE html><html lang="en"><head><title>Modern USM Doc</title></head><body><main><h1>Modern USM Doc</h1></main></body></html>', 'utf8');
      fs.writeFileSync(path.join(docDir, '03_VALIDATION_SUMMARY.html'), '<!DOCTYPE html><html lang="en"><body><p>AI semantic review: complete. 0 failed (120 passed)</p></body></html>', 'utf8');
      fs.writeFileSync(path.join(docDir, '03_VALIDATION_SUMMARY.json'), JSON.stringify({ verapdfUa2: { failedChecks: 0, passedChecks: 120 }, axeCoreWcag22Aa: { violations: 0 } }), 'utf8');
      fs.writeFileSync(path.join(dir, 'showcase_summary.json'), '{}', 'utf8');
      fs.writeFileSync(path.join(dir, 'doc_bundle_manifest.json'), '{}', 'utf8');

      const built = BatchIndex.buildBatchReviewIndex({ dirPath: dir, title: 'Modern Batch' });
      expect(built.documents).toHaveLength(1);
      expect(built.documents[0].relBase).toBe('remediated_documents/usm_modern_01');
      expect(built.documents[0].picked.originalPdf).toBe('00_ORIGINAL_SOURCE.pdf');
      expect(built.documents[0].picked.webHtml).toBe('01_ACCESSIBLE_HTML_PREFERRED.html');
      expect(built.documents[0].picked.reportHtml).toBe('03_VALIDATION_SUMMARY.html');
      expect(built.documents[0].picked.reportJson).toBe('03_VALIDATION_SUMMARY.json');
      // Only 03_VALIDATION_SUMMARY.json should count; portal/bundle manifests are excluded.
      expect(built.jsonFilesFound).toBe(1);

      const hubHtml = fs.readFileSync(built.startHerePath, 'utf8');
      expect(hubHtml).toContain('role="status" aria-live="polite"');
      expect(hubHtml).toContain('<nav class="skip-nav" aria-label="Skip link">');
      expect(hubHtml).toContain('data-scroll-label="Remediated documents and verification artifacts"');
      expect(hubHtml).toContain('data-allo-scroll-tabindex="1"');
      expect(hubHtml).not.toContain('class="table-wrap" role="region" tabindex="0"');
      expect(hubHtml).toContain('<caption>');
      expect(hubHtml).toContain('class="sr-only"> — Modern USM Doc</span>');
      expect(hubHtml).toContain('Content-Security-Policy');
      expect(hubHtml).toContain('prefers-reduced-motion');
      expect(hubHtml).toContain('@media print');
      expect(hubHtml).toContain("ev.key === 'Escape'");
      expect(hubHtml).toContain('--focus: #0b57d0');
      expect(hubHtml).toContain('--focus-dark: #ffd166');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('MCP server & build_mcpb wiring, privacy disclosures, and doc parity stay coherent', () => {
    const stdioSrc = fs.readFileSync(path.join(MCP_DIR, 'alloflow-remediation-mcp-stdio.cjs'), 'utf8');
    expect(stdioSrc).toContain('newFailedChecks: doc.afterFailed != null ? doc.afterFailed : null');
    expect(stdioSrc).toContain('relBeforeAfter: mkRel(doc, doc.picked && doc.picked.beforeAfterHtml)');
    expect(stdioSrc).toContain('relLargePrint: mkRel(doc, doc.picked && doc.picked.largePrintHtml)');
    expect(stdioSrc).toContain('relBrf: mkRel(doc, doc.picked && doc.picked.brfFile)');
    expect(stdioSrc).toContain('conditionalDocumentEgressToolNames');
    expect(stdioSrc).toContain('generativelanguage.googleapis.com/v1beta/interactions');
    expect(stdioSrc).toContain('docs.google.com, drive.google.com, and *.googleusercontent.com');
    expect(stdioSrc).toContain("path.join(__dirname, 'agent_core_stdio_security.cjs')");
    expect(stdioSrc).toContain("path.join(__dirname, 'zip_writer.cjs')");
    expect(stdioSrc).toContain("path.join(__dirname, 'connector_version.cjs')");
    expect(stdioSrc).toContain("'view_pdf_audit_module.js'");

    expect(() => BuildMcpb.assertServerFilesClosure()).not.toThrow();
    const privacy = fs.readFileSync(path.join(MCP_DIR, 'PRIVACY.md'), 'utf8');
    expect(privacy).toContain('generativelanguage.googleapis.com/v1beta/interactions');
    expect(privacy).toContain('docs.google.com');
    expect(privacy).toContain('ALLOFLOW_MCP_MODEL_BACKEND');
    expect(privacy).toContain('fastly.jsdelivr.net');

    const releaseNotes = fs.readFileSync(path.join(MCP_DIR, 'MCPB_RELEASE.md'), 'utf8');
    expect(releaseNotes).toContain('LiberationSans, Tinos, DejaVuSerif, and DejaVuSansMono');
    expect(releaseNotes).toContain('16 languages');

    const readme = fs.readFileSync(path.join(MCP_DIR, 'README_REMEDIATION.md'), 'utf8');
    expect(readme).toContain('16 languages');
    expect(readme).toContain('fact_review');
    expect(readme).toContain('check_document_facts');
    expect(readme).toContain('apply_text_correction');

    const ci = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'mcpb-release.yml'), 'utf8');
    expect(ci).toContain("agent_skills/alloflow-pdf-remediation/**");
    expect(ci).toContain("sre-assets/**");
    expect(ci).not.toContain('--clobber');
  });

  it('review_kits stay link-clean, parity-synced, and free of 350-doc drift', () => {
    const kitsRoot = path.join(ROOT, 'review_kits');
    const kits = fs.readdirSync(kitsRoot).filter((d) => fs.statSync(path.join(kitsRoot, d)).isDirectory());
    expect(kits.length).toBe(12);

    for (const k of kits) {
      const idx = path.join(kitsRoot, k, 'index.html');
      const start = path.join(kitsRoot, k, '00_START_HERE.html');
      expect(fs.readFileSync(start, 'utf8')).toBe(fs.readFileSync(idx, 'utf8'));

      for (const file of fs.readdirSync(path.join(kitsRoot, k)).filter((f) => f.endsWith('.html'))) {
        const full = path.join(kitsRoot, k, file);
        const html = fs.readFileSync(full, 'utf8');
        expect(html, `${k}/${file} referrer`).toMatch(/name=["']referrer["']/i);
        expect(html, `${k}/${file} reduced motion`).toContain('prefers-reduced-motion');
        expect(html, `${k}/${file} forced colors`).toContain('forced-colors');

        for (const m of html.matchAll(/\b(?:href|src)\s*=\s*"([^"]+)"/gi)) {
          const ref = m[1];
          if (/^(?:https?:|mailto:|tel:|data:|#|javascript:)/i.test(ref)) continue;
          const clean = ref.split('#')[0].split('?')[0];
          if (!clean) continue;
          const resolved = path.resolve(path.dirname(full), decodeURIComponent(clean));
          expect(fs.existsSync(resolved), `broken link in ${k}/${file}: ${ref}`).toBe(true);
        }
      }
    }

    const manifest = JSON.parse(fs.readFileSync(path.join(kitsRoot, 'usm-portfolio-2026-12', 'usm_portfolio_manifest.json'), 'utf8'));
    expect(manifest.totals.documents).toBe(358);
    for (const d of manifest.documents) {
      if (d.relativeSummaryJsonPath) {
        expect(fs.existsSync(path.join(kitsRoot, 'usm-portfolio-2026-12', d.relativeSummaryJsonPath)), d.id).toBe(true);
      } else {
        expect(d.legacySummaryHtmlPath, d.id).toBeTruthy();
        expect(fs.existsSync(path.join(kitsRoot, 'usm-portfolio-2026-12', d.legacySummaryHtmlPath)), d.id).toBe(true);
      }
    }

    const cert = JSON.parse(fs.readFileSync(path.join(kitsRoot, 'usm-portfolio-2026-12', 'verapdf_batch_certificate.json'), 'utf8'));
    expect(cert.disclaimer).toContain('358');
    expect(cert.disclaimer).not.toContain('350');

    const integrity = JSON.parse(fs.readFileSync(path.join(kitsRoot, 'usm-portfolio-2026-12', 'integrity_verification_report.json'), 'utf8'));
    const b = integrity.mp3.breakdown;
    expect(b.fullDocumentAudio + b.summaryExcerpts + b.showcaseBriefs + b.executiveBrief).toBe(integrity.mp3.checked);

    const kyleReadme = fs.readFileSync(path.join(kitsRoot, 'deque-kyle-2026-12', 'README.txt'), 'utf8');
    expect(kyleReadme).toContain('11-Document');
    expect(kyleReadme).toContain('11_pps_prek_parent_u_16x9_slides');

    for (const rel of [
      'usm-portfolio-2026-12/index.html',
      'usm-portfolio-2026-12/executive_analytics.html',
      'usm-cutler-2026-12/index.html',
      'usm-aiir-2026-12/index.html',
      'usm-operations-2026-12/index.html',
      'usm-2026-12/00_START_HERE.html',
    ]) {
      const content = fs.readFileSync(path.join(kitsRoot, rel), 'utf8');
      expect(content, rel).not.toMatch(/350-doc|350 Docs|across all 80 documents|across all 80 docs/);
    }
  });
});
