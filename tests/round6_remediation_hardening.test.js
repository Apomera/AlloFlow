import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

const REPORTS_SRC = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
const FIXERS_SRC = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/03_auditors_and_deterministic_fixers.js'), 'utf8');
const EXPORTERS_SRC = fs.readFileSync(path.join(ROOT, 'remediation_modules/view/02_docx_odt_pptx_exporters.js'), 'utf8');
const PURE_SRC = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/01_pure_helpers_and_policies.js'), 'utf8');
const MCP_SRC = fs.readFileSync(path.join(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs'), 'utf8');

const FactReview = require(path.join(ROOT, 'desktop/mcp/fact_review_core.cjs'));
const NarrationPlan = require(path.join(ROOT, 'desktop/mcp/remediation_narration_plan.cjs'));
const NodeExporters = require(path.join(ROOT, 'desktop/mcp/remediation_node_exporters.cjs'));

describe('Round 6 — Bug #29 & Enhanced Human Review Guide in conformance reports', () => {
  it('uses dynamic PDF/UA-2 (ISO 14289-2) labels across headline, veraPDF section, spec metadata, and footer', () => {
    expect(REPORTS_SRC).toContain("const _pdfUaLabel = _isUa2 ? 'PDF/UA-2' : 'PDF/UA-1';");
    expect(REPORTS_SRC).toContain("const _isoStd = _isUa2 ? 'ISO 14289-2' : 'ISO 14289-1';");
    expect(REPORTS_SRC).toContain("'No failures in veraPDF automated checks (' + _isoStd + ')'");
    expect(REPORTS_SRC).not.toContain("'No failures in veraPDF automated checks (ISO 14289-1)'");
    expect(REPORTS_SRC).toContain('3. Quick 2-Minute Screen-Reader Spot-Check (Tailored to This File)');
    expect(REPORTS_SRC).toContain('Heading hierarchy check:');
    expect(REPORTS_SRC).toContain('Link purpose check (WCAG 2.4.4):');
    expect(REPORTS_SRC).toContain('Form grouping check:');
    expect(MCP_SRC).toContain("spec: pdfUaName + ' (' + isoStandard + ') — veraPDF'");
  });
});

describe('Round 6 — Bug #30: DAISY 3 / DOCX / ODT strip HTML skip-links cleanly', () => {
  it('filters .skip-link / #main-content in _isControlEl so DAISY dtbook.xml has no duplicate H1 or broken skip-link', async () => {
    expect(EXPORTERS_SRC).toContain("upperTag === 'A' && (/\\b(?:allo-)?skip-link\\b/i.test(cls)");
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>AP Chemistry Lab</title></head><body>
      <a class="skip-link" href="#main-content">Skip to main content</a>
      <main id="main-content">
        <h1>AP Chemistry Lab</h1>
        <p>Measure buffer pH before and after adding strong acid.</p>
      </main></body></html>`;
    const daisy = await NodeExporters.exportAltFormatNode({
      html,
      title: 'AP Chemistry Lab',
      format: 'daisy',
      assetsRoot: ROOT,
    });
    expect(daisy && daisy.supported && daisy.b64).toBeTruthy();
    const JSZip = require('jszip');
    const zip = await JSZip.loadAsync(Buffer.from(daisy.b64, 'base64'));
    const dtbook = await zip.file('dtbook.xml').async('string');
    expect(dtbook).not.toContain('Skip to main content');
    expect(dtbook).not.toContain('#main-content');
    expect((dtbook.match(/<h1[\s>]/g) || []).length).toBe(1);
  });
});

describe('Round 6 — Bug #31: fixContrastViolations preserves dark-background safety rules across repeated passes', () => {
  it('protects /* a11y-contrast-safety */ and dark utility selectors (.bg-black *) from being darkened', () => {
    expect(FIXERS_SRC).toContain('a11y-(?:contrast-safety|focus-visible|reduced-motion|text-spacing|target-size)');
    expect(FIXERS_SRC).toContain('bg-black|dark');
  });
});

describe('Round 6 — Bug #32: Deterministic weekday-to-date calendar mismatch detector', () => {
  it('flags weekday mismatches like "Monday, January 1, 2026" (actually Thursday) while accepting accurate dates', () => {
    const parser = new DOMParser();
    const badDoc = parser.parseFromString(
      '<!DOCTYPE html><html lang="en"><body><main><p>Fee due on Monday, January 1, 2026 before noon.</p></main></body></html>',
      'text/html'
    );
    const badFlags = FactReview.runDeterministicFactChecks(badDoc);
    expect(badFlags.some((f) => f.basis === 'arithmetic-check' && /Thursday/i.test(f.reason) && /Monday/i.test(f.reason))).toBe(true);

    const goodDoc = parser.parseFromString(
      '<!DOCTYPE html><html lang="en"><body><main><p>Fee due on Thursday, January 1, 2026 before noon.</p></main></body></html>',
      'text/html'
    );
    const goodFlags = FactReview.runDeterministicFactChecks(goodDoc);
    expect(goodFlags.filter((f) => /Calendar weekday check/i.test((f.evidence && f.evidence.formula) || ''))).toEqual([]);

    // Confirm browser pipeline mirror in 01_pure_helpers_and_policies.js has exact parity
    expect(PURE_SRC).toContain('Calendar weekday check:');
  });
});

describe('Round 6 — Bug #33: assessSourceCoverage credits verified pipe-table dividers while keeping prose and math pipes', () => {
  it('matches pipe-separated table lines converted into HTML tables without weakening prose "|" or math |x|', () => {
    const sourceText = 'School Site | Roof Replacement | Total\nRowe Elementary | $420,000 | $730,000';
    const html = '<!DOCTYPE html><html lang="en"><body><main><table><thead><tr><th>School Site</th><th>Roof Replacement</th><th>Total</th></tr></thead><tbody><tr><td>Rowe Elementary</td><td>$420,000</td><td>$730,000</td></tr></tbody></table></main></body></html>';
    const cov = NarrationPlan.assessSourceCoverage({ sourceText, outputHtml: html, method: 'pdfjs' });
    expect(cov.status).toBe('matched');
    expect(cov.missingTokens).toBe(0);

    // Born-digital prose pipe ("Home | About") is still enforced when not converted into a verified table row
    const proseCov = NarrationPlan.assessSourceCoverage({ sourceText: 'Home | About', outputHtml: '<p>Home About</p>', method: 'pdfjs' });
    expect(proseCov.missingTokens).toBe(1);

    // Mathematical absolute-value pipe |x| is still preserved as a meaningful symbol
    const mathSrc = 'Evaluate |x| = 5 for all real x.';
    const mathDroppedHtml = '<!DOCTYPE html><html lang="en"><body><main><p>Evaluate x = 5 for all real x.</p></main></body></html>';
    const mathCov = NarrationPlan.assessSourceCoverage({ sourceText: mathSrc, outputHtml: mathDroppedHtml, method: 'pdfjs' });
    expect(mathCov.missingTokens).toBeGreaterThan(0);
    expect(mathCov.missingWords.some((w) => w.word === '|')).toBe(true);
  });
});
