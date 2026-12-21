import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const MCP_DIR = path.join(ROOT, 'desktop', 'mcp');
const PdfCore = require(path.join(MCP_DIR, 'remediation_pdf_core.cjs'));
const DriverMod = require(path.join(MCP_DIR, 'remediation_headless_driver.cjs'));
const VERAPDF_JAR = path.join(ROOT, 'verapdf', 'verapdf-cli.jar');

describe('Wave 15: Opt-in WTPDF 1.0 XMP declarations (dual/triple veraPDF 1.30.2 0/0)', () => {
  it('buildXmpPacket stays byte-identical by default and safely emits only canonical pdfd:conformsTo URIs', () => {
    const def = PdfCore.buildXmpPacket('Sample Doc', 2, 'Test subject').toString('utf8');
    const undef = PdfCore.buildXmpPacket('Sample Doc', 2, 'Test subject', undefined).toString('utf8');
    const empty = PdfCore.buildXmpPacket('Sample Doc', 2, 'Test subject', []).toString('utf8');
    const bogus = PdfCore.buildXmpPacket('Sample Doc', 2, 'Test subject', ['https://evil.example/fake<x>']).toString('utf8');

    expect(undef).toBe(def);
    expect(empty).toBe(def);
    expect(bogus).toBe(def);
    expect(def).not.toContain('pdfd:');
    expect(def).not.toContain('xmlns:pdfd');
    expect(def).toContain('<pdfuaid:part>2</pdfuaid:part>');
    expect(def).toContain('<pdfuaid:rev>2024</pdfuaid:rev>');

    const acc = PdfCore.buildXmpPacket('Sample Doc', 2, '', ['accessibility', 'ACCESSIBILITY']).toString('utf8');
    expect(acc).toContain('xmlns:pdfd="http://pdfa.org/declarations/"');
    expect(acc).toContain('<pdfd:conformsTo>http://pdfa.org/declarations/wtpdf#accessibility1.0</pdfd:conformsTo>');
    expect(acc.match(/<pdfd:conformsTo>/g)).toHaveLength(1);
    expect(acc).not.toContain('reuse1.0');

    const both = PdfCore.buildXmpPacket('Sample Doc', 2, '', ['accessibility', 'http://pdfa.org/declarations/wtpdf#reuse1.0']).toString('utf8');
    expect(both).toContain('http://pdfa.org/declarations/wtpdf#accessibility1.0');
    expect(both).toContain('http://pdfa.org/declarations/wtpdf#reuse1.0');
    expect(both.match(/<pdfd:conformsTo>/g)).toHaveLength(2);
  });

  it('produces a triple 0/0 PDF/UA-2 + WTPDF 1.0 Accessibility (wt1a) + Reuse (wt1r) PDF verified live by veraPDF 1.30.2', async () => {
    const prevEnv = process.env.ALLOFLOW_MCP_VERAPDF_CLI;
    process.env.ALLOFLOW_MCP_VERAPDF_CLI = VERAPDF_JAR;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave15-wtpdf-'));
    const outPdf = path.join(tmpDir, 'triple-zero.pdf');
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>WTPDF Test</title></head><body><main><h1>WTPDF Test</h1><p>Accessible test paragraph with structured table.</p><table><caption>Sample Data</caption><thead><tr><th scope="col">Item</th><th scope="col">Count</th></tr></thead><tbody><tr><th scope="row">Alpha</th><td>42</td></tr></tbody></table></main></body></html>`;

    let browser;
    try {
      const prepared = PdfCore.prepareHtmlForChromiumPdf(html, { title: 'WTPDF Test', lang: 'en' });
      browser = await chromium.launch({ headless: true, args: PdfCore.CHROMIUM_PRIVACY_ARGS });
      const ctx = await browser.newContext({ javaScriptEnabled: false, offline: true, serviceWorkers: 'block' });
      const pg = await ctx.newPage();
      await pg.setContent(prepared.html, { waitUntil: 'load' });
      await pg.emulateMedia({ media: 'print', colorScheme: 'light', reducedMotion: 'reduce' });
      const rawPdf = await pg.pdf({ format: 'Letter', printBackground: true, tagged: true, outline: true, preferCSSPageSize: true });
      await ctx.close();
      await browser.close();
      browser = null;

      const finalized = PdfCore.finalizeTaggedPdfBytes(rawPdf, {
        title: prepared.title,
        lang: prepared.lang,
        pdfuaPart: 2,
        anchorTexts: prepared.anchorTexts,
        wtpdfDeclarations: ['accessibility', 'reuse'],
      });
      fs.writeFileSync(outPdf, finalized.bytes);

      const driver = DriverMod.createDriver({ log: () => {} });
      for (const flavour of ['ua2', 'wt1a', 'wt1r']) {
        const res = await driver.validatePdfUaCli({ filePath: outPdf, profile: flavour, timeoutMs: 90000, maxFailuresDisplayed: 5 });
        expect(res.status, `${flavour} status`).toBe('compliant');
        expect(res.failedRules, `${flavour} failedRules`).toBe(0);
        expect(res.failedChecks, `${flavour} failedChecks`).toBe(0);
        expect(res.passedChecks, `${flavour} passedChecks`).toBeGreaterThan(0);
      }
    } finally {
      if (browser) await browser.close().catch(() => {});
      if (prevEnv === undefined) delete process.env.ALLOFLOW_MCP_VERAPDF_CLI;
      else process.env.ALLOFLOW_MCP_VERAPDF_CLI = prevEnv;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 180000);
});
