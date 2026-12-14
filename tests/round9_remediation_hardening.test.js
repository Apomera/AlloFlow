import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const NP = require(path.join(ROOT, 'desktop/mcp/remediation_narration_plan.cjs'));
const REPORTS_SRC = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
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
  return sandbox.window.AlloModules.createDocPipeline({ React: null });
}

describe('Round 9 — Bug #43 & #46: Real veraPDF check totals, MarkInfo/StructTreeRoot plain English & mobile-safe report CSS', () => {
  it('shows actual veraPDF passedChecks/failedChecks in the headline card instead of "1 rules checked"', () => {
    const api = loadPipelineApi();
    const html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Grade 6 Guide</title></head><body><main><h1>Grade 6 Learning Guide</h1><p>Welcome families.</p></main></body></html>';
    const reportHtml = api.generateAccessibilityReportHtml(
      { accessibleHtml: html, taggedPdfExportMode: 'clean_rebuild', axeAudit: { score: 100, totalViolations: 0, violations: [] } },
      null,
      { checks: [{ category: 'veraPDF (ISO 14289-2)', rule: 'Machine-checkable PDF/UA-2 rules', status: 'pass', detail: '36474 checks passed, 0 failed rules' }], summary: { pass: 1, fail: 0, warn: 0, manual: 0, na: 0, conformancePct: 100 } },
      {
        fileName: 'pps-grade6-learning-guide.pdf',
        pdfUaPart: 2,
        veraPdf: { compliant: true, profile: 'ua2', passedChecks: 36474, failedChecks: 0, failedRuleCount: 0, failedRules: [] },
        sourceBaseline: {
          fileName: 'pps-grade6-learning-guide.pdf',
          veraPdf: {
            compliant: false,
            profile: 'ua1',
            passedChecks: 2651,
            failedChecks: 1184,
            failedRuleCount: 10,
            failedRules: [
              { clause: '6.2', testNumber: 1, failedChecks: 1, description: 'MarkInfo dictionary missing' },
              { clause: '7.1', testNumber: 11, failedChecks: 1, description: 'The logical structure of the conforming file shall be described by a structure hierarchy rooted in the StructTreeRoot' },
            ],
          },
        },
      }
    );

    expect(reportHtml).toContain('36,474 automated PDF/UA-2 checks passed');
    expect(reportHtml).toContain('36,474 Checks Passed');
    expect(reportHtml).not.toContain('1 rules checked');
    expect(reportHtml).toContain('PDF was not flagged as a tagged document (missing MarkInfo /Marked true)');
    expect(reportHtml).toContain('Document had no accessibility tag tree (StructTreeRoot) at all');
    expect(reportHtml).toContain('overflow-wrap: anywhere');
    expect(REPORTS_SRC).not.toMatch(/\bconformance report\b/i);
  });
});

describe('Round 9 — Bugs #44 & #45: Tracked/letter-spaced typography matching & safe Wingdings bullet boundaries', () => {
  it('matches letter-spaced headings and paragraphs while refunding stolen single-char tokens and failing closed on omissions', () => {
    const src = [
      'FAST FACTS',
      '2 0 2 5 - 2 0 2 6',
      'T o p 1 0 M o s t S p o k e n L a n g u a g e s',
      'English Spanish French',
      'Vision',
      'A l l l e a r n e r s w i l l b e f u l l y p r e p a r e d i n a d i v e r s e w o r l d .',
      'District 1',
      'District 2',
      'District 5',
    ].join('\n');

    const cleanHtml = `<!DOCTYPE html><html lang="en"><body><main>
      <h1>FAST FACTS 2025-2026</h1>
      <h2>Top 10 Most Spoken Languages</h2>
      <ul><li>English</li><li>Spanish</li><li>French</li></ul>
      <h2>Vision</h2>
      <p>All learners will be fully prepared in a diverse world.</p>
      <p>District 1 · District 2 · District 5</p>
    </main></body></html>`;

    const matched = NP.assessSourceCoverage({ sourceText: src, outputHtml: cleanHtml, method: 'pdf-text-layer' });
    expect(matched.status).toBe('matched');
    expect(matched.missingTokens).toBe(0);

    // Tamper check: dropping one word ("diverse") from the tracked paragraph MUST fail closed!
    const dropped = NP.assessSourceCoverage({
      sourceText: src,
      outputHtml: cleanHtml.replace('diverse ', ''),
      method: 'pdf-text-layer',
    });
    expect(dropped.status).toBe('review_required');
    expect(dropped.missingTokens).toBeGreaterThan(0);

    // Tamper check: changing a digit in tracked year ("2025-2026" -> "2024-2025") MUST fail closed!
    const alteredYear = NP.assessSourceCoverage({
      sourceText: src,
      outputHtml: cleanHtml.replace('2025-2026', '2024-2025'),
      method: 'pdf-text-layer',
    });
    expect(alteredYear.status).toBe('review_required');
    expect(alteredYear.missingTokens).toBeGreaterThan(0);
  });

  it('credits real line-start Wingdings n/q bullets without stripping letters inside tracked words', () => {
    const src = [
      'Grade 6 Goals',
      'n\tReview this learning guide with your child.',
      'q\tPractice fractions, decimals, and percents at home.',
    ].join('\n');
    const html = `<!DOCTYPE html><html lang="en"><body><main>
      <h1>Grade 6 Goals</h1>
      <ul>
        <li>Review this learning guide with your child.</li>
        <li>Practice fractions, decimals, and percents at home.</li>
      </ul>
    </main></body></html>`;
    const cov = NP.assessSourceCoverage({ sourceText: src, outputHtml: html, method: 'pdf-text-layer' });
    expect(cov.status).toBe('matched');
    expect(cov.missingTokens).toBe(0);
  });
});

describe('Round 9 — Bug #47: Standalone REVIEW-COPY digest parity with fact_review_core.cjs on <svg> and <math> aria-label', () => {
  it('binds svg-alt and math-alt in _REVIEW_COPY_JS extractDigestInput so signed STEM/math Review Copies verify as "current"', () => {
    const viewPart = fs.readFileSync(path.join(ROOT, 'remediation_modules/view/04_doc_modes_and_diagnostics.jsx'), 'utf8');
    expect(viewPart).toContain("extras.push('svg-alt:'+sa)");
    expect(viewPart).toContain("extras.push('math-alt:'+ma)");
  });
});
