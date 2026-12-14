import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

const { accessibleHtmlTool } = require(path.join(ROOT, 'desktop/mcp/accessible_html_edit.cjs'));
const FactReview = require(path.join(ROOT, 'desktop/mcp/fact_review_core.cjs'));
const PURE_SRC = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/01_pure_helpers_and_policies.js'), 'utf8');
const REPORTS_SRC = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
const MCP_SRC = fs.readFileSync(path.join(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs'), 'utf8');

describe('Round 7 — Bug #34: outline_accessible_html({ kinds: ["svg"] }) finds <svg role="img">', () => {
  it('includes <svg role="img"> when filtering by kinds:["svg"] while preserving kind:"image" compatibility', () => {
    const html = '<!DOCTYPE html><html lang="en"><body><main><h1>Diagram</h1><figure><svg role="img" aria-label="Titration curve"><rect width="20" height="10"/></svg></figure></main></body></html>';
    const svgOnly = accessibleHtmlTool(html, 'outline', { kinds: ['svg'] }, DOMParser);
    expect(svgOnly.items.length).toBe(1);
    expect(svgOnly.items[0].alt).toBe('Titration curve');

    // Editing alt text on that returned id works cleanly
    const edited = accessibleHtmlTool(html, 'edit', {
      operations: [{ op: 'set_alt_text', id: svgOnly.items[0].id, alt: 'Updated titration curve' }],
    }, DOMParser);
    expect(edited.ok).toBe(true);
    expect(edited.html).toContain('aria-label="Updated titration curve"');
  });
});

describe('Round 7 — Bug #35: SVG & MathML spoken labels are bound by human-review tamper digest', () => {
  it('flips reviewStatus to changed-since-review if <svg aria-label> or <math aria-label> is altered after sign-off', () => {
    const parser = new DOMParser();
    const baseHtml = `<!DOCTYPE html><html lang="en"><body><main>
      <h1>AP Chemistry Buffer Lab</h1>
      <p>Governing formula: <math aria-label="pH equals pKa plus log base 10 of A minus over HA"><mi>pH</mi></math></p>
      <figure><svg role="img" aria-label="Flat buffer plateau near pH 4.76"><rect width="10" height="10"/></svg></figure>
    </main><footer role="contentinfo">Prepared by AlloFlow</footer></body></html>`;

    const doc = parser.parseFromString(baseHtml, 'text/html');
    const marked = FactReview.markReviewed(doc, { reviewerName: 'Science Dept Lead' });
    expect(marked.ok).toBe(true);
    expect(FactReview.checkReviewed(doc)).toBe('current');

    // Mutate <svg aria-label> -> digest invalidates
    const svgDoc = parser.parseFromString('<!DOCTYPE html>' + doc.documentElement.outerHTML, 'text/html');
    svgDoc.querySelector('svg').setAttribute('aria-label', 'Tampered curve description');
    expect(FactReview.checkReviewed(svgDoc)).toBe('changed-since-review');

    // Mutate <math aria-label> -> digest invalidates
    const mathDoc = parser.parseFromString('<!DOCTYPE html>' + doc.documentElement.outerHTML, 'text/html');
    mathDoc.querySelector('math').setAttribute('aria-label', 'Tampered equation');
    expect(FactReview.checkReviewed(mathDoc)).toBe('changed-since-review');

    // Confirm browser pipeline mirror & MCP edit warning parity
    expect(PURE_SRC).toContain("extras.push('svg-alt:' + svgAlt)");
    expect(PURE_SRC).toContain("extras.push('math-alt:' + mathAlt)");
    expect(MCP_SRC).toContain('carried an earlier human review sign-off');
  });
});

describe('Round 7 — Upgrade #36: Deterministic mailto: and tel: link-target mismatch detection', () => {
  it('flags mismatched mailto: and tel: targets while accepting matching links (including +1 US prefix)', () => {
    const parser = new DOMParser();
    const badDoc = parser.parseFromString(`<!DOCTYPE html><html lang="en"><body><main>
      <p>Call our office at <a href="tel:207-874-8199">207-874-8100</a> for bus routes.</p>
      <p>Email <a href="mailto:old-inbox@portlandschools.org?subject=Help">info@portlandschools.org</a> with questions.</p>
    </main></body></html>`, 'text/html');
    const badFlags = FactReview.runDeterministicFactChecks(badDoc);
    expect(badFlags.some((f) => /207-874-8100/.test(f.reason) && /207-874-8199/.test(f.reason))).toBe(true);
    expect(badFlags.some((f) => /info@portlandschools\.org/i.test(f.reason) && /old-inbox@portlandschools\.org/i.test(f.reason))).toBe(true);

    // Matching links (including +1 country code and ?subject query) produce ZERO false positives
    const goodDoc = parser.parseFromString(`<!DOCTYPE html><html lang="en"><body><main>
      <p>Call <a href="tel:+1-207-874-8100">207-874-8100</a> or <a href="tel:2078748100;ext=202">Main Office</a>.</p>
      <p>Email <a href="mailto:Info@PortlandSchools.org?subject=Enrollment">info@portlandschools.org</a> or <a href="mailto:help@portlandschools.org">Contact Support</a>.</p>
    </main></body></html>`, 'text/html');
    const goodFlags = FactReview.runDeterministicFactChecks(goodDoc);
    expect(goodFlags.filter((f) => /Link target mismatch/i.test((f.evidence && f.evidence.formula) || ''))).toEqual([]);

    expect(PURE_SRC).toContain('Link target mismatch:');
  });
});

describe('Round 7 — Upgrade #37: Print-friendly @media print layout for Human Review Guide', () => {
  it('prevents checklist cards and headings from tearing across print pages', () => {
    expect(REPORTS_SRC).toContain('#human-review-guide li { break-inside: avoid; page-break-inside: avoid; }');
    expect(REPORTS_SRC).toContain('h2, h3 { break-after: avoid; page-break-after: avoid; }');
  });
});
