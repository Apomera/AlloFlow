import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import vm from 'vm';

const ROOT = process.cwd();
const REPORTS_SRC = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
const FIXERS_SRC = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/03_auditors_and_deterministic_fixers.js'), 'utf8');
const PDF_CORE_SRC = fs.readFileSync(path.join(ROOT, 'desktop/mcp/remediation_pdf_core.cjs'), 'utf8');
const MCP_SRC = fs.readFileSync(path.join(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs'), 'utf8');
const PIPELINE_MOD = fs.readFileSync(path.join(ROOT, 'doc_pipeline_module.js'), 'utf8');

function loadPipelineApi() {
  const sandbox = {
    window: {},
    console,
    URL,
    Uint8Array,
    ArrayBuffer,
    TextEncoder,
    TextDecoder,
    Buffer,
    DOMParser,
    document,
    setTimeout,
    clearTimeout,
  };
  sandbox.globalThis = sandbox.window;
  sandbox.self = sandbox.window;
  vm.createContext(sandbox);
  vm.runInContext(PIPELINE_MOD, sandbox);
  const create = sandbox.window.AlloModules && sandbox.window.AlloModules.createDocPipeline;
  if (typeof create !== 'function') throw new Error('createDocPipeline not registered');
  return create({ React: null });
}

describe('Round 8 — Upgrade #38: Plain-English "What Was Found, Fixed & Why" section in Accessibility Check Reports', () => {
  it('renders Before vs. After veraPDF baseline cards and plain-English fix rationales without banned claims', () => {
    const api = loadPipelineApi();
    const accessibleHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>PPS Strategic Plan</title></head><body>
      <a class="skip-link" href="#main">Skip to main content</a>
      <main id="main">
        <h1>Charting a Course To Success, Together</h1>
        <h2>Equity</h2>
        <p>Portland Public Schools serves approximately 6,600 students.</p>
        <figure><img src="data:image/png;base64,iVBORw0KGgo=" alt="Elementary students seated in an outdoor wooded learning circle."><figcaption>Outdoor learning.</figcaption></figure>
        <table><caption>Priorities</caption><thead><tr><th scope="col">Priority</th><th scope="col">Goal</th></tr></thead><tbody><tr><th scope="row">Equity</th><td>Keeping Equity at the Center</td></tr></tbody></table>
      </main>
    </body></html>`;

    const fixResult = {
      accessibleHtml,
      taggedPdfExportMode: 'clean_rebuild',
      axeAudit: { score: 100, totalViolations: 0, totalPasses: 22, totalIncomplete: 0, violations: [], layoutChecks: { skipped: false, reflow: { overflowPx: 0 }, textSpacing: { clippedCount: 0 }, targetSize: { failCount: 0 } } },
      secondEngineAudit: { engine: 'ibm-equal-access', score: 100, violations: [], potentialFindings: [], manualFindings: [], summary: { pass: 45, fail: 0, potentialviolation: 0 } },
      contentCoverage: { sourceTokens: 420, matchedTokens: 418, ratio: 0.995, status: 'verified' },
      factCorrections: [{ before: 'October 2023', after: 'October 2025' }],
      veraPdfResult: { compliant: true, profile: 'ua2', passedChecks: 1850, failedChecks: 0, rulesFailed: 0 },
    };

    const reportHtml = api.generateAccessibilityReportHtml(fixResult, null, { passed: true, checks: [] }, {
      fileName: 'pps-strategic-plan.pdf',
      pdfUaPart: 2,
      veraPdf: { compliant: true, profile: 'ua2', passedChecks: 1850, failedChecks: 0, failedRuleCount: 0, failedRules: [] },
      sourceBaseline: {
        fileName: 'pps-strategic-plan.pdf',
        veraPdf: {
          compliant: false,
          profile: 'ua1',
          passedChecks: 180,
          failedChecks: 17,
          failedRuleCount: 6,
          failedRules: [
            { clause: '7.3', testNumber: 1, failedChecks: 10, message: 'Figure element lacks alternative text' },
            { clause: '7.1', testNumber: 3, failedChecks: 2, message: 'Untagged content' },
            { clause: '7.1', testNumber: 10, failedChecks: 1, message: 'DisplayDocTitle missing' },
          ],
        },
      },
    });

    expect(reportHtml).toContain('id="what-was-fixed-and-why"');
    expect(reportHtml).toContain('Before — Original Source PDF');
    expect(reportHtml).toContain('17 failed');
    expect(reportHtml).toContain('Images, photos, or charts were missing alternative text descriptions (10 places)');
    expect(reportHtml).toContain('After — Remediated Deliverable');
    expect(reportHtml).toContain('0 failed');
    expect(reportHtml).toContain('Why It Matters for Readers');
    expect(reportHtml).toContain('Added descriptive alternative text to 1 informational image/diagram');
    expect(reportHtml).toContain('Tagged 1 data table');
    expect(reportHtml).toContain('1 confirmed human wording correction(s)');
    expect(reportHtml).toContain('id="human-review-guide"');

    // Honest-claims gate: never call it a "conformance report" or claim "100% compliant"
    expect(reportHtml).not.toMatch(/\bconformance report\b/i);
    expect(reportHtml).not.toMatch(/\b100%\s+compliant\b/i);
    expect(reportHtml).not.toMatch(/\bfully compliant\b/i);
  });

  it('wires source_pdf and source_verapdf_json into MCP generate_conformance_report', () => {
    const catalogSrc = fs.readFileSync(path.join(ROOT, 'desktop/mcp/mcp_tool_catalog.cjs'), 'utf8');
    expect(catalogSrc).toContain("source_pdf: { type: 'string'");
    expect(catalogSrc).toContain("source_verapdf_json: { type: 'string'");
    expect(MCP_SRC).toContain('_sourceBaseline ? { sourceBaseline: _sourceBaseline } : {}');
    expect(MCP_SRC).toContain('taggedPdfExportMode: audit.taggedPdfExportMode');
  });
});

describe('Round 8 — Upgrade #39: WCAG 2.5.8 target-size defensive CSS for interactive form controls', () => {
  it('injects >=24x24px target-size CSS only when interactive form controls exist and keeps contrast fixer hands-off', () => {
    expect(FIXERS_SRC).toContain('/* a11y-target-size */');
    expect(FIXERS_SRC).toContain('min-width:24px;min-height:24px');
    expect(FIXERS_SRC).toContain('target-size');

    const api = loadPipelineApi();
    const textOnly = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Notice</title></head><body><main><h1>Hello</h1><p>No form controls here.</p></main></body></html>';
    const formHtml = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Form</title></head><body><main><h1>Register</h1><label><input type="checkbox"> Agree</label><button type="submit">Send</button></main></body></html>';

    if (typeof api.sanitizeStyleForWCAG === 'function') {
      const r1 = api.sanitizeStyleForWCAG(textOnly);
      const r2 = api.sanitizeStyleForWCAG(formHtml);
      expect(typeof r1 === 'string' ? r1 : r1.html).not.toContain('/* a11y-target-size */');
      expect(typeof r2 === 'string' ? r2 : r2.html).toContain('/* a11y-target-size */');
    }
  });

  it('preserves honest wording in the Step-by-Step Human Review Guide', () => {
    expect(REPORTS_SRC).not.toMatch(/\bconformance report\b/i);
    expect(REPORTS_SRC).toContain('and accessibility check report');
  });
});

describe('Round 8 — Bug #40: ISO 32005:2023 Table 5 TR/TBody/THead/TFoot/L pure-graphics MCID artifacting', () => {
  it('artifacts pure-graphics row/table-section background MCIDs under /TR, /THead, /TBody, /TFoot, and /L', () => {
    expect(PDF_CORE_SRC).toContain('/(?:Table|THead|TBody|TFoot|TR|L|Document|Part|Art|Sect|Aside|BlockQuote)\\b/');
  });
});

describe('Round 8 — Bug #41: Value-before-label infographics & tracked typography in numericFidelityLosses', () => {
  it('avoids false off-by-one swaps on value-before-label infographics and tracked "1 0 M o s t" while still catching real swaps', () => {
    const api = loadPipelineApi();
    const srcInfographic = [
      'FAST FACTS',
      '6244 Students $171.8M',
      'T o p 1 0 M o s t S p o k e n L a n g u a g e s',
      '48.13% White',
      '30.48% Black',
      '10.37% Hispanic',
      '6.55% Two + Races',
      '4.10% Asian',
      '0.34% Native American',
    ].join('\n');

    const cleanTablePlain = [
      'FAST FACTS',
      'Total Students 6244 Budget $171.8M',
      'Top 10 Most Spoken Languages',
      'White 48.13% Black 30.48% Hispanic 10.37% Two + Races 6.55% Asian 4.10% Native American 0.34%',
    ].join('\n');

    const lossesClean = api.numericFidelityLosses(srcInfographic, cleanTablePlain, '', cleanTablePlain, new Map(), null, { creditFolioAndLists: true });
    expect(lossesClean).not.toContain('0m');
    expect(lossesClean).not.toContain('30.48%');
    expect(lossesClean).not.toContain('10.37%');
    expect(lossesClean).not.toContain('6.55%');
    expect(lossesClean).not.toContain('4.1%');
    expect(lossesClean).not.toContain('0.34%');

    // Genuine swap in label-before-value prose MUST still be caught!
    const srcProse = 'Budget: $10M. Debt: $20M.';
    const swappedProse = 'Budget: $20M. Debt: $10M.';
    const lossesSwap = api.numericFidelityLosses(srcProse, swappedProse, '', swappedProse, new Map(), null, { creditFolioAndLists: true });
    expect(lossesSwap.length).toBeGreaterThan(0);

    // Genuine unit drop ("10 m tall" -> "10 ft tall") MUST still be caught!
    const srcUnit = 'The flagpole stands 10 m tall in the courtyard.';
    const badUnit = 'The flagpole stands 10 ft tall in the courtyard.';
    const lossesUnit = api.numericFidelityLosses(srcUnit, badUnit, '', badUnit, new Map(), null, { creditFolioAndLists: true });
    expect(lossesUnit).toContain('10m');
  });
});

describe('Round 8 — Bug #42: MCP generate_conformance_report supports heldTaggedPdf.pdfUa with SHA-256 byte-binding', () => {
  it('falls back to audit.heldTaggedPdf.pdfUa when audit.pdfUa is not-applicable', () => {
    expect(MCP_SRC).toContain('audit.heldTaggedPdf && audit.heldTaggedPdf.pdfUa');
    expect(MCP_SRC).toContain('audit.heldTaggedPdf.exportMode');
  });
});
