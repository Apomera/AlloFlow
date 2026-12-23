import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const { buildOrganizationShowcasePortal } = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_showcase_builder.cjs'));
const Validator = require(path.join(ROOT, 'dev-tools', 'validate_showcase_package.cjs'));

function writeBaseShowcase(dir, opts = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const html = opts.indexHtml || `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';">
<title>Test Hub</title>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main</a></nav>
<main id="main-content">
  <h1>Test Hub</h1>
  <div class="table-wrap" data-scroll-label="Docs"><table><tr><td>Row</td></tr></table></div>
</main>
</body>
</html>`;
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  fs.writeFileSync(path.join(dir, '00_START_HERE.html'), html, 'utf8');
  fs.writeFileSync(path.join(dir, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
  if (opts.with404 !== false) {
    fs.writeFileSync(path.join(dir, '404.html'), html.replace('Test Hub', 'Not Found'), 'utf8');
  }
}

describe('Wave 51 — showcase builder 404.html, validator guards, and AcroForm truncation pass-through', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w51-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('auto-generates accessible zero-JS 404.html in buildOrganizationShowcasePortal and passes validator with 0 warnings', () => {
    const out = buildOrganizationShowcasePortal({
      outputDir: tmpDir,
      orgName: 'UMaine Test Campus',
      contactEmail: 'accessibility@example.edu',
      results: [{ id: 'doc1', title: 'Sample Form', origFailedChecks: 10, newFailedChecks: 0, newPassedChecks: 100 }],
    });
    expect(out.notFoundPath).toBe(path.join(tmpDir, '404.html'));
    expect(fs.existsSync(out.notFoundPath)).toBe(true);

    const html404 = fs.readFileSync(out.notFoundPath, 'utf8');
    expect(html404).toContain('name="robots" content="noindex, nofollow"');
    expect(html404).toContain("default-src 'none'; style-src 'unsafe-inline'");
    expect(html404).toContain('<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">');
    expect(html404).toContain('<h1>Page Not Found (404)</h1>');
    expect(html404).toContain('href="index.html"');
    expect(html404).toContain('href="REQUEST_ACCESSIBLE_COPY.html"');
    expect(html404).toContain('mailto:accessibility@example.edu');
    expect(html404).not.toMatch(/<script\b/i);
    expect(html404).not.toMatch(/\binnerHTML\b/i);
    expect(html404).not.toMatch(/\son[a-z]{3,20}\s*=/i);

    fs.copyFileSync(out.indexPath, path.join(tmpDir, '00_START_HERE.html'));
    const report = Validator.validateShowcasePackage({ dir: tmpDir });
    expect(report.ok).toBe(true);
    expect(report.blockers).toEqual([]);
    expect(report.warnings).toEqual([]);
    expect(report.checks.customNotFoundPage).toEqual({ pass: true, exists: true });
    expect(report.checks.cspInlineHandlers.pass).toBe(true);
    expect(report.checks.a11yMarkupAdvisories.pass).toBe(true);
  });

  it('uses backHref in 404.html when writeIndexHtml is false', () => {
    const out = buildOrganizationShowcasePortal({
      outputDir: tmpDir,
      orgName: 'Partner Sub-Showcase',
      writeIndexHtml: false,
      backHref: '00_START_HERE.html',
      results: [],
    });
    const html404 = fs.readFileSync(out.notFoundPath, 'utf8');
    expect(html404).toContain('href="00_START_HERE.html"');
    expect(html404).not.toContain('href="index.html"');
  });

  it('blocks inline on*= event handlers under script-src \'none\' CSP without false positives', () => {
    writeBaseShowcase(tmpDir);
    const mlDir = path.join(tmpDir, 'multilingual');
    fs.mkdirSync(mlDir, { recursive: true });
    fs.writeFileSync(path.join(mlDir, 'bad.html'), `<!DOCTYPE html>
<html lang="en"><head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline';">
</head><body><main><select onchange="location.href=this.value"><option value="a.html">EN</option></select></main></body></html>`, 'utf8');
    fs.writeFileSync(path.join(mlDir, 'ok.html'), `<!DOCTYPE html>
<html lang="en"><head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline';">
</head><body><main><details class="allo-lang-menu"><summary aria-label="No inline onclick= handler">EN</summary><a href="es.html">ES</a></details></main></body></html>`, 'utf8');

    const report = Validator.validateShowcasePackage({ dir: tmpDir });
    expect(report.ok).toBe(false);
    expect(report.checks.cspInlineHandlers.pass).toBe(false);
    expect(report.checks.cspInlineHandlers.hitFileCount).toBe(1);
    expect(report.checks.cspInlineHandlers.hits[0]).toEqual({ file: 'multilingual/bad.html', handlers: ['onchange'] });
    expect(report.blockers.some((b) => /script-src 'none'/.test(b) && /onchange/.test(b))).toBe(true);
    expect(Validator.hasScriptSrcNoneCsp('<meta content="default-src \'none\'; script-src \'unsafe-inline\'" http-equiv="Content-Security-Policy">')).toBe(false);
    expect(Validator.hasScriptSrcNoneCsp('<meta content="default-src \'none\'" http-equiv="Content-Security-Policy">')).toBe(true);
  });

  it('warns (non-blocking) on hub static .table-wrap, bare .skip-link, and missing 404.html while ignoring legacy subpage warning spam', () => {
    const legacyHub = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Legacy</title></head>
<body>
<a class="skip-link" href="#main">Skip</a>
<main id="main"><div class="table-wrap" role="region" tabindex="0" aria-label="Catalog"><table><tr><td>X</td></tr></table></div></main>
</body></html>`;
    writeBaseShowcase(tmpDir, { indexHtml: legacyHub, with404: false });
    const subDir = path.join(tmpDir, 'remediated_documents', '01');
    fs.mkdirSync(subDir, { recursive: true });
    fs.writeFileSync(path.join(subDir, '03_ACCESSIBLE_WEB_VERSION.html'), legacyHub, 'utf8');

    const report = Validator.validateShowcasePackage({ dir: tmpDir });
    expect(report.ok).toBe(true);
    expect(report.blockers).toEqual([]);
    expect(report.checks.customNotFoundPage).toEqual({ pass: false, exists: false });
    expect(report.checks.a11yMarkupAdvisories.pass).toBe(false);
    expect(report.checks.a11yMarkupAdvisories.hubStaticTableWrapCount).toBe(2);
    expect(report.checks.a11yMarkupAdvisories.hubBareSkipLinkCount).toBe(2);
    expect(report.checks.a11yMarkupAdvisories.totalStaticTableWrapFiles).toBe(3);
    expect(report.checks.a11yMarkupAdvisories.totalBareSkipLinkFiles).toBe(3);
    expect(report.warnings.length).toBe(3);
    expect(report.warnings.every((w) => !w.includes('03_ACCESSIBLE_WEB_VERSION.html'))).toBe(true);
  });

  it('wires AcroForm truncationDisclosure and widget counts through chromium PDF -> headless driver -> stdio report builder', () => {
    const chromSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_chromium_pdf.cjs'), 'utf8');
    const driverSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_headless_driver.cjs'), 'utf8');
    const stdioSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs'), 'utf8');

    expect(chromSrc).toContain('sourceWidgetCount: instSourceCount');
    expect(chromSrc).toContain('preservedWidgetCount: instPreservedCount');
    expect(chromSrc).toContain('truncatedWidgetsCount: instTruncatedCount');
    expect(chromSrc).toContain('truncationDisclosure: typeof acroInstrumentation.truncationDisclosure');
    expect(chromSrc).toContain('preservedWidgetCount: overlaid.widgetCount');
    expect(driverSrc).toContain("kind: 'acroFormTruncation'");
    expect(driverSrc).toContain('msg: String(acroOverlay.truncationDisclosure)');
    expect(stdioSrc).toContain('acroFormOverlay: audit.acroFormOverlay');
  });
});
