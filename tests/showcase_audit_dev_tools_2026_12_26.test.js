import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

const AuditKits = require(path.join(ROOT, 'dev-tools', 'audit_review_kits.cjs'));
const Validator = require(path.join(ROOT, 'dev-tools', 'validate_showcase_package.cjs'));
const LiveStats = require(path.join(ROOT, 'dev-tools', 'sync_showcase_live_stats.cjs'));

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function makeCleanShowcase(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const hub = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';">
<title>Clean Showcase</title>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>
<main id="main-content"><h1>Clean Showcase</h1></main>
</body>
</html>`;
  fs.writeFileSync(path.join(dir, 'index.html'), hub, 'utf8');
  fs.writeFileSync(path.join(dir, '00_START_HERE.html'), hub, 'utf8');
  fs.writeFileSync(path.join(dir, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
  fs.writeFileSync(path.join(dir, '404.html'), hub.replace('Clean Showcase', 'Page Not Found (404)'), 'utf8');
}

describe('Showcase QA Dev Tools hardening (2026-12-26)', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-showcase-qa-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('audit_review_kits.scanHtmlDeepQuality detects math errors, double-escaped entities, PUA glyphs, bare Page N headings, empty transcripts, uncaptioned report tables, PDF/UA label mismatches, and sandboxed PDF iframes', () => {
    const mathBad = AuditKits.scanHtmlDeepQuality('remediated_documents/d1/01.html', '<html><body><span class="temml-error">ParseError: bad</span></body></html>');
    expect(mathBad.mathParseErrors).toBeGreaterThanOrEqual(2);

    const entBad = AuditKits.scanHtmlDeepQuality('remediated_documents/d1/05_ACCESSIBILITY_CHECK_REPORT.html',
      '<html><body><div aria-label="Source pp. 71&amp;nd">Policy &amp;amp; Resource</div><table><thead><tr><th>A</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></body></html>');
    expect(entBad.doubleEscapedEntities).toBe(2);
    expect(entBad.reportUncaptionedTables).toBe(1);

    const puaAndPage = AuditKits.scanHtmlDeepQuality('remediated_documents/d1/01.html',
      '<html><body><h2>Page 1</h2><p>\uF070 higher than average</p></body></html>');
    expect(puaAndPage.puaGlyphs).toBe(1);
    expect(puaAndPage.barePageHeadings).toBe(1);

    const emptyTr = AuditKits.scanHtmlDeepQuality('remediated_documents/d1/04_BEFORE_AFTER_TRANSCRIPT.html',
      '<html><body><ul class="transcript" id="after-transcript">   </ul></body></html>');
    expect(emptyTr.emptyBeforeAfterTranscript).toBe(true);

    const labelMismatch = AuditKits.scanHtmlDeepQuality('index.html',
      '<html><body><a href="remediated_documents/01/02_ACCESSIBLE_TAGGED_PDF_UA1.pdf">PDF/UA-2</a></body></html>',
      { isRootHub: true });
    expect(labelMismatch.hubPdfUaLabelMismatches).toBe(1);

    const sandboxedDemo = AuditKits.scanHtmlDeepQuality('BEFORE_AFTER_DEMO.html',
      '<html><body><iframe id="leftFrame" sandbox="allow-same-origin allow-downloads"></iframe><script>leftFrame.src = "a.pdf";</script></body></html>');
    expect(sandboxedDemo.sandboxedPdfIframe).toBe(true);

    const unsandboxedDemo = AuditKits.scanHtmlDeepQuality('BEFORE_AFTER_DEMO.html',
      '<html><body><iframe id="leftFrame" sandbox="allow-same-origin allow-downloads"></iframe><script>leftFrame.removeAttribute("sandbox");</script></body></html>');
    expect(unsandboxedDemo.sandboxedPdfIframe).toBe(false);
  });

  it('audit_review_kits.scanHtmlDeepQuality verifies inline script CSP sha256 parity and flags stubbed figures, missing skip links, and duplicate ambiguous links', () => {
    const scriptBody = 'console.log("ok");';
    const goodHash = crypto.createHash('sha256').update(scriptBody, 'utf8').digest('base64');
    const goodCspHtml = `<!DOCTYPE html><html lang="en"><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${goodHash}';"></head><body><nav class="skip-nav"><a class="skip-link" href="#m">Skip to main content</a></nav><header><h1>Hub</h1></header><main id="m"><a href="https://example.org/a">Alpha guide</a><a href="https://example.org/b">Beta guide</a></main><script type="application/json">{"x":1}</script><script>${scriptBody}</script></body></html>`;
    const okRes = AuditKits.scanHtmlDeepQuality('index.html', goodCspHtml, { isRootHub: true });
    expect(okRes.cspInlineScriptHashMismatches).toBe(0);
    expect(okRes.stubbedFigureDescriptions).toBe(0);
    expect(okRes.missingSkipLink).toBe(false);
    expect(okRes.duplicateAmbiguousLinkTexts).toBe(0);

    const badHtml = `<!DOCTYPE html><html lang="en"><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-WRONGHASH=';"></head><body><header><h1>Doc</h1></header><main id="m"><p>[Diagram: fig1.pdf - see original PDF for visual figure.]</p><p><a href="https://youtube.com/watch?v=1">youtube.com (watch)</a> and <a href="https://youtube.com/watch?v=2">youtube.com (watch)</a></p></main><script>${scriptBody}</script></body></html>`;
    const badRes = AuditKits.scanHtmlDeepQuality('remediated_documents/d1/01.html', badHtml);
    expect(badRes.cspInlineScriptHashMismatches).toBe(1);
    expect(badRes.stubbedFigureDescriptions).toBe(1);
    expect(badRes.missingSkipLink).toBe(true);
    expect(badRes.duplicateAmbiguousLinkTexts).toBe(1);
  });

  it('audit_review_kits.checkHtmlLinksAndAnchors catches broken internal anchors and allows valid sms:/tel: links', () => {
    const htmlFile = path.join(tmpDir, 'doc.html');
    fs.writeFileSync(htmlFile,
      '<html><body><a href="#missing-id">Skip</a><a href="#real-id">OK</a><a href="sms:911">SMS</a><main id="real-id">Hi</main></body></html>',
      'utf8');
    const res = AuditKits.checkHtmlLinksAndAnchors(htmlFile, { checkAnchors: true });
    expect(res.broken).toEqual([]);
    expect(res.brokenAnchors).toEqual(['#missing-id']);
  });

  it('audit_review_kits.verifyDocJsonDigests catches stale top-level and altFormats SHA-256/byte drift', () => {
    const docDir = path.join(tmpDir, 'doc_01');
    fs.mkdirSync(docDir, { recursive: true });
    const origBuf = Buffer.from('%PDF-1.7\norig\n');
    const htmlBuf = Buffer.from('<!DOCTYPE html><html lang="en"><body><main><h1>Hi</h1></main></body></html>');
    const lpBuf = Buffer.from('<!DOCTYPE html><html lang="en"><body><main><h1>Hi LP</h1></main></body></html>');
    const brfBuf = Buffer.from(',hi\r\n');
    fs.writeFileSync(path.join(docDir, '00_ORIGINAL_SOURCE.pdf'), origBuf);
    fs.writeFileSync(path.join(docDir, '01_ACCESSIBLE_HTML_PREFERRED.html'), htmlBuf);
    fs.writeFileSync(path.join(docDir, '05_LARGE_PRINT_18PT.html'), lpBuf);
    fs.writeFileSync(path.join(docDir, '06_BRAILLE_GRADE1.brf'), brfBuf);

    const goodJson = {
      sourceSha256: sha256(origBuf),
      sourceBytes: origBuf.length,
      remediatedHtmlSha256: sha256(htmlBuf),
      altFormats: {
        largePrint: { file: '05_LARGE_PRINT_18PT.html', bytes: lpBuf.length, sha256: sha256(lpBuf) },
        brf: { file: '06_BRAILLE_GRADE1.brf', bytes: brfBuf.length, sha256: sha256(brfBuf) },
      },
    };
    expect(AuditKits.verifyDocJsonDigests(docDir, 'doc_01/03_VALIDATION_SUMMARY.json', goodJson)).toEqual([]);

    const staleJson = {
      sourceSha256: sha256(origBuf),
      remediatedHtmlSha256: '0'.repeat(64),
      altFormats: {
        largePrint: { file: '05_LARGE_PRINT_18PT.html', bytes: lpBuf.length - 3, sha256: '1'.repeat(64) },
        brf: { file: '06_BRAILLE_GRADE1.brf', bytes: brfBuf.length + 1, sha256: sha256(brfBuf) },
      },
    };
    const mismatches = AuditKits.verifyDocJsonDigests(docDir, 'doc_01/03_VALIDATION_SUMMARY.json', staleJson);
    expect(mismatches).toEqual([
      'doc_01/03_VALIDATION_SUMMARY.json:remediatedHtmlSha256',
      'doc_01/03_VALIDATION_SUMMARY.json:altFormats.largePrint.sha256',
      'doc_01/03_VALIDATION_SUMMARY.json:altFormats.largePrint.bytes',
      'doc_01/03_VALIDATION_SUMMARY.json:altFormats.brf.bytes',
    ]);
  });

  it('validate_showcase_package enforces SHA256SUMS.txt completeness & blocks external ../ paths unless --allow-sibling-kits is set', () => {
    const parent = path.join(tmpDir, 'review_kits');
    const kitA = path.join(parent, 'kit-a');
    const kitB = path.join(parent, 'kit-b');
    makeCleanShowcase(kitA);
    makeCleanShowcase(kitB);

    // Add a sibling link in kitA
    const withSibling = fs.readFileSync(path.join(kitA, 'index.html'), 'utf8')
      .replace('<h1>Clean Showcase</h1>', '<h1>Clean Showcase</h1><a href="../kit-b/index.html">Sibling</a>');
    fs.writeFileSync(path.join(kitA, 'index.html'), withSibling, 'utf8');
    fs.writeFileSync(path.join(kitA, '00_START_HERE.html'), withSibling, 'utf8');

    // Standalone fails on sibling link
    const standalone = Validator.validateShowcasePackage({ dir: kitA });
    expect(standalone.ok).toBe(false);
    expect(standalone.checks.rootHubLinks.pass).toBe(false);

    // Portfolio mode (--allow-sibling-kits) permits vetted sibling link inside parent dir
    const portfolioMode = Validator.validateShowcasePackage({ dir: kitA, allowSiblingKits: true });
    expect(portfolioMode.ok).toBe(true);
    expect(portfolioMode.checks.rootHubLinks.siblingLinksAllowed).toBe(2);

    // Incomplete SHA256SUMS.txt (only hashes external ../kit-b/index.html, omits own files) must fail!
    const extSha = sha256(fs.readFileSync(path.join(kitB, 'index.html')));
    fs.writeFileSync(path.join(kitA, 'SHA256SUMS.txt'), `${extSha}  ../kit-b/index.html\n`, 'utf8');
    const badSha = Validator.validateShowcasePackage({ dir: kitA, allowSiblingKits: true });
    expect(badSha.ok).toBe(false);
    expect(badSha.checks.checksums.pass).toBe(false);
    expect(badSha.checks.checksums.unlisted).toBeGreaterThanOrEqual(5);
  });

  it('validate_showcase_package blocks stale BEFORE_AFTER_DEMO.html #showcase-data, sandboxed PDF iframes, and broader premature certification claims', () => {
    makeCleanShowcase(tmpDir);
    fs.writeFileSync(path.join(tmpDir, 'showcase_summary.json'), JSON.stringify({
      generatedAt: '2026-12-26T15:00:00Z',
      totalDocs: 2,
      verifiedAfterCount: 2,
    }), 'utf8');
    fs.writeFileSync(path.join(tmpDir, 'BEFORE_AFTER_DEMO.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Demo</title></head><body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip</a></nav>
<main id="main-content"><iframe id="leftFrame" sandbox="allow-same-origin allow-downloads"></iframe>
<p>This document is 100% WCAG compliant and fully PDF/UA-2 certified.</p></main>
<script id="showcase-data" type="application/json">{"generatedAt":"2026-12-20T00:00:00Z","totalDocs":2,"verifiedAfterCount":1}</script>
</body></html>`, 'utf8');

    const rep = Validator.validateShowcasePackage({ dir: tmpDir });
    expect(rep.ok).toBe(false);
    expect(rep.checks.beforeAfterDemo.sandboxedPdfIframe).toBe(true);
    expect(rep.checks.beforeAfterDemo.staleShowcaseData).toBe(true);
    expect(rep.checks.certificationClaims.pass).toBe(false);
  });

  it('sync_showcase_live_stats handles both 00_ORIGINAL and 01_ORIGINAL, detects default-src none CSP, and flags catalog drift', () => {
    makeCleanShowcase(tmpDir);
    const d1 = path.join(tmpDir, 'remediated_documents', 'doc_01');
    const d2 = path.join(tmpDir, 'remediated_documents', 'doc_02');
    fs.mkdirSync(d1, { recursive: true });
    fs.mkdirSync(d2, { recursive: true });
    fs.writeFileSync(path.join(d1, '00_ORIGINAL_SOURCE.pdf'), '%PDF-1.7\n', 'utf8');
    fs.writeFileSync(path.join(d1, '04_INTERACTIVE_REVIEW_COPY.html'), '<html></html>', 'utf8');
    fs.writeFileSync(path.join(tmpDir, 'showcase_summary.json'), JSON.stringify({ totalDocs: 1 }), 'utf8');

    const stats = LiveStats.computeShowcaseLiveStats(tmpDir);
    expect(stats.diskDocDirs).toBe(2);
    expect(stats.artifacts.reviewWorkbenches).toBe(1);
    expect(stats.artifacts.sideBySideWorkbenches).toBe(1);
    expect(stats.integrity.strictNoScriptCsp).toBe(true);
    expect(stats.integrity.driftWarnings.length).toBeGreaterThanOrEqual(1);

    // Must not inject inline <script> into default-src 'none' page
    LiveStats.syncShowcaseLiveStats(tmpDir);
    expect(fs.readFileSync(path.join(tmpDir, 'index.html'), 'utf8')).not.toContain('<script');
  });

  it('validates all 8 flagship/partner review kits with 0 blockers and 0 warnings', () => {
    const kits = [
      'cast-aem-2026-12',
      'deque-kyle-2026-12',
      'federal-corpus-2026-12',
      'mainedoe-2026-12',
      'portland-community-2026-12',
      'roux-stem-2026-12',
      'smcc-2026-12',
      'usm-2026-12',
    ];
    for (const k of kits) {
      const rep = Validator.validateShowcasePackage({
        dir: path.join(ROOT, 'review_kits', k),
        allowSiblingKits: k === 'usm-2026-12',
      });
      expect(rep.ok, `${k} blockers: ${rep.blockers.join('; ')}`).toBe(true);
      expect(rep.warnings, `${k} warnings: ${rep.warnings.join('; ')}`).toEqual([]);
      expect(rep.checks.checksums.present).toBe(true);
      expect(rep.checks.checksums.pass).toBe(true);
      const aud = AuditKits.auditReviewKits({ kit: k });
      expect(aud.kits[0].sourceFidelityShaMismatchCount, `${k} digest mismatches: ${JSON.stringify(aud.kits[0].sourceFidelityShaMismatches || [])}`).toBe(0);
    }
  }, 30000);
});
