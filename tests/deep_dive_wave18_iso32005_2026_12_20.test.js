import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const MCP_DIR = path.join(ROOT, 'desktop', 'mcp');
const ChromPdf = require(path.join(MCP_DIR, 'remediation_chromium_pdf.cjs'));
const PdfCore = require(path.join(MCP_DIR, 'remediation_pdf_core.cjs'));
const DriverMod = require(path.join(MCP_DIR, 'remediation_headless_driver.cjs'));
const VERAPDF_JAR = path.join(ROOT, 'verapdf', 'verapdf-cli.jar');

describe('Wave 18: Chromium ISO 32005 <dl>/<div> & /LI->/LBody repairs + wtpdfDeclarations parsing', () => {
  it('remediation_chromium_pdf fixes <dl><div> and list-style:none <ul><li> to dual 0/0 ua2 + wt1a and Matterhorn parses wtpdfDeclarations', async () => {
    const prevEnv = process.env.ALLOFLOW_MCP_VERAPDF_CLI;
    process.env.ALLOFLOW_MCP_VERAPDF_CLI = VERAPDF_JAR;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave18-iso32005-'));
    const outPdf = path.join(tmpDir, 'iso32005-fixed.pdf');
    const outPlainPdf = path.join(tmpDir, 'no-wtpdf.pdf');

    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>ISO 32005 Torture Test</title>
<style>
  ul.defs { list-style: none; padding-left: 0; display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; }
  ul.defs li { border: 1px solid #cbd5e1; padding: 0.5rem; }
</style></head><body><main>
  <h1>ISO 32005 Repair Verification</h1>
  <dl>
    <div><dt>Turbidity</dt><dd><em>Turbidity</em> measures cloudiness.</dd></div>
    <div><dt>E. coli</dt><dd><em>E. coli</em> indicates potential contamination.</dd></div>
  </dl>
  <dl class="styled">
    <div class="row"><dt>MCL</dt><dd>Maximum <strong>Contaminant</strong> Level.</dd></div>
  </dl>
  <ul style="list-style:none">
    <li><strong>Note 1:</strong> <em>Inline emphasis</em> inside list-style:none item.</li>
    <li><strong>Note 2:</strong> Plain item with inline text.</li>
  </ul>
  <ul class="defs">
    <li><strong>E. coli:</strong> <em>E. coli</em> bacteria grid card.</li>
    <li><strong>Fluoride:</strong> Optimal level is 0.7 ppm.</li>
  </ul>
</main></body></html>`;

    let browser;
    try {
      browser = await chromium.launch({ headless: true, args: PdfCore.CHROMIUM_PRIVACY_ARGS });
      const res = await ChromPdf.renderHtmlToTaggedPdf(browser, html, {
        pdfuaPart: 2,
        title: 'ISO 32005 Torture Test',
        lang: 'en',
        wtpdfDeclarations: ['accessibility'],
      });
      fs.writeFileSync(outPdf, res.bytes);

      const plainRes = await ChromPdf.renderHtmlToTaggedPdf(browser, html, {
        pdfuaPart: 2,
        title: 'No WTPDF Decl',
        lang: 'en',
      });
      fs.writeFileSync(outPlainPdf, plainRes.bytes);

      await browser.close();
      browser = null;

      const mh = PdfCore.inspectPdfTagTreeMatterhorn(res.bytes);
      expect(mh.passedChecks).toBe(11);
      expect(mh.wtpdfDeclarations).toEqual(['accessibility']);
      expect(PdfCore.inspectPdfTagTreeMatterhorn(plainRes.bytes).wtpdfDeclarations).toEqual([]);

      const driver = DriverMod.createDriver({ log: () => {} });
      for (const flavour of ['ua2', 'wt1a']) {
        const v = await driver.validatePdfUaCli({ filePath: outPdf, profile: flavour, timeoutMs: 90000, maxFailuresDisplayed: 5 });
        expect(v.status, `${flavour} status`).toBe('compliant');
        expect(v.failedRules, `${flavour} failedRules`).toBe(0);
        expect(v.failedChecks, `${flavour} failedChecks`).toBe(0);
      }
    } finally {
      if (browser) await browser.close().catch(() => {});
      if (prevEnv === undefined) delete process.env.ALLOFLOW_MCP_VERAPDF_CLI;
      else process.env.ALLOFLOW_MCP_VERAPDF_CLI = prevEnv;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 180000);

  it('re-renders the exact PWD 2025 ul.defs grid pattern to dual 0/0 without converting <ul> to <p>', async () => {
    const pwdHtmlPath = path.join(ROOT, 'review_kits', 'portland-community-2026-12', 'remediated_documents', '02_pwd_water_quality_2025', '01_ACCESSIBLE_HTML_PREFERRED.html');
    const base = fs.readFileSync(pwdHtmlPath, 'utf8');
    const swapped = base
      .replace('div.defs {', 'ul.defs { list-style:none; padding-left:0;')
      .replace(/div\.defs p/g, 'ul.defs li')
      .replace(/<div class="defs">([\s\S]*?)<\/div>/g, (_m, inner) => '<ul class="defs">' + inner.replace(/<p>/g, '<li>').replace(/<\/p>/g, '</li>') + '</ul>');

    const prevEnv = process.env.ALLOFLOW_MCP_VERAPDF_CLI;
    process.env.ALLOFLOW_MCP_VERAPDF_CLI = VERAPDF_JAR;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave18-pwd-ul-'));
    const outPdf = path.join(tmpDir, 'pwd-ul.pdf');

    let browser;
    try {
      browser = await chromium.launch({ headless: true, args: PdfCore.CHROMIUM_PRIVACY_ARGS });
      const res = await ChromPdf.renderHtmlToTaggedPdf(browser, swapped, {
        pdfuaPart: 2,
        title: '2025 Annual Water Quality Report',
        lang: 'en',
        wtpdfDeclarations: ['accessibility'],
      });
      fs.writeFileSync(outPdf, res.bytes);
      await browser.close();
      browser = null;

      const mh = PdfCore.inspectPdfTagTreeMatterhorn(res.bytes);
      expect(mh.passedChecks).toBe(11);
      expect(mh.wtpdfDeclarations).toEqual(['accessibility']);

      const driver = DriverMod.createDriver({ log: () => {} });
      for (const flavour of ['ua2', 'wt1a']) {
        const v = await driver.validatePdfUaCli({ filePath: outPdf, profile: flavour, timeoutMs: 90000, maxFailuresDisplayed: 5 });
        expect(v.status, `PWD ul.defs ${flavour} status`).toBe('compliant');
        expect(v.failedRules, `PWD ul.defs ${flavour} failedRules`).toBe(0);
        expect(v.failedChecks, `PWD ul.defs ${flavour} failedChecks`).toBe(0);
      }
    } finally {
      if (browser) await browser.close().catch(() => {});
      if (prevEnv === undefined) delete process.env.ALLOFLOW_MCP_VERAPDF_CLI;
      else process.env.ALLOFLOW_MCP_VERAPDF_CLI = prevEnv;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 180000);
});
