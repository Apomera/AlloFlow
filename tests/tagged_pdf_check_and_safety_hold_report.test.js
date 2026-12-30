// Dedicated tests for:
//   1. Separate "Tagged PDF Check" panel (computeTaggedPdfCheck + #tagged-pdf-check in generateAccessibilityReportHtml)
//   2. Document Safety Hold report presentation (upstream pdfSafetyHold + delivered SMCC Concurrent Enrollment report)
//   3. Zero compliance overclaims in any new report text.

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

let pipeline;

beforeAll(() => {
  loadAlloModule('doc_pipeline_module.js');
  const stub = async () => '{}';
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: stub, callGeminiVision: stub, callImagen: async () => null,
    addToast: () => {}, t: (k) => k, isRtlLang: () => false, updateExportPreview: () => {},
    getDefaultTitle: () => 'Document', state: {},
  });
});

const cleanPev = {
  byteLength: 42000,
  pageCount: 4,
  catalogChecks: {
    lang: 'en',
    docTitle: 'Annual Report 2026',
    xmpDcTitle: 'Annual Report 2026',
    displayDocTitle: 'true',
    hasOutline: true,
    fontsTotal: 3,
    fontsEmbedded: 3,
  },
  structureTally: {
    totalStructElems: 48,
    orphanedLeafCount: 0,
    byRole: { H1: 1, H2: 4, P: 20, Figure: 2, Table: 1, TH: 4, TD: 12 },
  },
  cellChecks: {
    thCount: 4,
    thWithScope: 4,
    figureCount: 2,
    figuresWithAlt: 2,
    formulaCount: 0,
    formulasWithAlt: 0,
  },
  uaClaim: { pdfuaPart: 2 },
  checks: [],
  summary: { overall: 'PASS', pass: 18, fail: 0 },
};

const cleanInspection = {
  pageCount: 4,
  layout: {
    pagesChecked: 4,
    sampled: false,
    margins: { minMarginPt: 36.0, leftPt: 36.0, rightPt: 36.2, topPt: 36.0, bottomPt: 40.5, worstPage: 1 },
    fontSize: { minReadablePt: 10.0, medianPt: 11.5, worstPage: 2 },
    clipping: { clippedItemCount: 0, clippedPages: [] },
    contrast: { pagesSampled: 4, boxesChecked: 64, lowContrastBoxCount: 0, minContrastRatio: 8.6, worstSample: { page: 2, ratio: 8.6, snippet: 'Annual Report' } },
  },
  textParity: {
    webWordCount: 500,
    pdfWordCount: 504,
    matchedWebWords: 498,
    matchPct: 99.6,
    missingSample: ['foo'],
    garbledCharCount: 0,
    sampled: false,
  },
};

describe('Tagged PDF Check panel (computeTaggedPdfCheck + generateAccessibilityReportHtml)', () => {
  it('exposes computeTaggedPdfCheck on the pipeline instance and passes a clean PDF across all 5 pillars', () => {
    expect(typeof pipeline.computeTaggedPdfCheck).toBe('function');
    const res = pipeline.computeTaggedPdfCheck({
      veraPdf: { compliant: true, profile: 'ua2', passedChecks: 12000, failedChecks: 0, failedRules: [] },
      postExportValidator: cleanPev,
      taggedPdfInspection: cleanInspection,
      pdfUaPart: 2,
    });
    expect(res.state).toBe('checked');
    expect(res.overall).toBe('pass');
    expect(res.headline).toBe('No automated tagged-PDF failures found');
    expect(res.summary.fail).toBe(0);
    expect(res.summary.warn).toBe(0);
    expect(res.summary.pass).toBeGreaterThanOrEqual(12);
    expect(res.humanChecklist.length).toBeGreaterThanOrEqual(4);
  });

  it('flags tight/zero margins, tiny fonts, clipped text, low contrast, and broken ToUnicode text parity even when veraPDF passes', () => {
    const badInspection = {
      pageCount: 3,
      layout: {
        pagesChecked: 3,
        sampled: false,
        margins: { minMarginPt: 2.5, leftPt: 2.5, rightPt: 14.0, topPt: 0.0, bottomPt: 30.0, worstPage: 2 },
        fontSize: { minReadablePt: 5.8, medianPt: 10.0, worstPage: 3 },
        clipping: { clippedItemCount: 3, clippedPages: [2, 3] },
        contrast: { pagesSampled: 3, boxesChecked: 40, lowContrastBoxCount: 5, minContrastRatio: 2.1, worstSample: { page: 1, ratio: 2.1, snippet: 'Light footer' } },
      },
      textParity: {
        webWordCount: 400,
        pdfWordCount: 310,
        matchedWebWords: 300,
        matchPct: 75.0,
        missingSample: ['budget', 'table'],
        garbledCharCount: 9,
        sampled: false,
      },
    };
    const res = pipeline.computeTaggedPdfCheck({
      veraPdf: { compliant: true, profile: 'ua2', passedChecks: 8000, failedChecks: 0, failedRules: [] },
      postExportValidator: cleanPev,
      taggedPdfInspection: badInspection,
      pdfUaPart: 2,
    });
    expect(res.overall).toBe('fail');
    const byId = Object.fromEntries(res.checks.map((c) => [c.id, c]));
    expect(byId['verapdf'].status).toBe('pass');
    expect(byId['pdf-margins'].status).toBe('fail');
    expect(byId['pdf-min-font'].status).toBe('fail');
    expect(byId['pdf-clipping'].status).toBe('fail');
    expect(byId['pdf-contrast'].status).toBe('fail');
    expect(byId['pdf-text-parity'].status).toBe('fail');
  });

  it('renders #tagged-pdf-check in generateAccessibilityReportHtml separately from Content Audit Score', () => {
    const html = pipeline.generateAccessibilityReportHtml(
      { afterScore: 98, axeScore: 100, verificationAudit: { score: 98 }, accessibleHtml: '<html lang="en"><body><main><h1>Annual Report</h1><p>Hello world.</p></main></body></html>' },
      {},
      { checks: [{ category: 'veraPDF (ISO 14289-2)', rule: 'Machine checks', status: 'pass', detail: 'ok' }], summary: { pass: 1, fail: 0, warn: 0, manual: 0, na: 0, conformancePct: 100 } },
      {
        fileName: 'annual-report.pdf',
        pdfUaPart: 2,
        veraPdf: { compliant: true, profile: 'ua2', passedChecks: 12000, failedChecks: 0, failedRules: [] },
        postExportValidator: cleanPev,
        taggedPdfInspection: cleanInspection,
      }
    );
    expect(html).toContain('id="tagged-pdf-check"');
    expect(html).toContain('Tagged PDF Check');
    expect(html).toContain('Separate from the HTML Content Audit Score above');
    expect(html).toContain('Page margins (edge clearance)');
    expect(html).toContain('36.0 pt (0.50 in)');
    expect(html).toContain('Smallest readable font size');
    expect(html).toContain('Extracted PDF text matches accessible HTML');
    expect(html).toContain('Inherent fixed-page PDF limits (why both HTML and PDF are provided):');
    expect(html).toContain('What only a person can judge on the tagged PDF:');
    expect(html.indexOf('Content Audit Score')).toBeGreaterThan(-1);
    expect(html.indexOf('id="tagged-pdf-check"')).toBeGreaterThan(html.indexOf('Content Audit Score'));
    expect(html).not.toMatch(/\bConformant\b/);
    expect(html).not.toMatch(/\bpasses PDF\/UA/i);
  });

  it('reports sampled long-PDF text parity with zero garbled glyphs as a warning rather than a false failure', () => {
    const sampledInspection = {
      ...cleanInspection,
      pageCount: 74,
      textParity: {
        webWordCount: 16586,
        pdfWordCount: 9600,
        matchedWebWords: 9527,
        matchPct: 57.4,
        missingSample: ['table', 'contents'],
        garbledCharCount: 0,
        sampled: true,
      },
    };
    const res = pipeline.computeTaggedPdfCheck({
      veraPdf: { compliant: true, profile: 'ua2', passedChecks: 931545, failedChecks: 0, failedRules: [] },
      postExportValidator: cleanPev,
      taggedPdfInspection: sampledInspection,
      pdfUaPart: 2,
    });
    const byId = Object.fromEntries(res.checks.map((c) => [c.id, c]));
    expect(byId['pdf-text-parity'].status).toBe('warn');
    expect(byId['pdf-text-parity'].detail).toContain('sampled page subset');
    expect(res.summary.fail).toBe(0);
  });

  it('remediation_headless_driver defaults maxTextPages to 500 and normalizes shorthand pdfUa/axeResults/eaResults', () => {
    const drv = readFileSync(resolve(process.cwd(), 'desktop/mcp/remediation_headless_driver.cjs'), 'utf8');
    expect(drv).toContain('maxTextPages || 500');
    expect(drv).toContain('!hydratedFix.axeAudit && hydratedFix.axeResults');
    expect(drv).toContain('!hydratedFix.secondEngineAudit && hydratedFix.eaResults');
  });
});

describe('Document Safety Hold report behavior', () => {
  it('replaces "Awaiting Tagged PDF / Click Tagged PDF" with a clear Document Safety Hold banner when pdfSafetyHold is set', () => {
    const html = pipeline.generateAccessibilityReportHtml(
      { afterScore: 96, axeScore: 100, verificationAudit: { score: 100 }, accessibleHtml: '<html lang="en"><body><main><h1>Guide</h1><p>Content</p></main></body></html>' },
      {},
      null,
      {
        fileName: 'SMCC Guide.pdf',
        pdfSafetyHold: {
          held: true,
          reason: 'Leaked internal UNC links detected in source PDF.',
          findings: ['Page 3: file://staffserver2/departments/techprep/.../www.my.smccm.edu'],
        },
      }
    );
    expect(html).toContain('Tagged PDF held by Document Safety gate');
    expect(html).toContain('Fail-Closed Document Safety Hold:');
    expect(html).toContain('file://staffserver2/departments/techprep/.../www.my.smccm.edu');
    expect(html).not.toContain('Awaiting Tagged PDF');
    expect(html).not.toContain('Click <em>Tagged PDF</em> in the action bar');
  });

  it('delivered SMCC Concurrent Enrollment report reflects the Document Safety Hold instead of Awaiting Tagged PDF', () => {
    const smccReport = readFileSync(
      resolve(process.cwd(), 'review_kits/smcc-2026-12/remediated_documents/smcc_concurrent_enrollment_guide/05_ACCESSIBILITY_CHECK_REPORT.html'),
      'utf8'
    );
    expect(smccReport).toContain('Tagged PDF Held by Document Safety Gate');
    expect(smccReport).toContain('file://staffserver2/departments/techprep/.../www.my.smccm.edu');
    expect(smccReport).toContain('file://staffserver2/departments/techprep/.../www.smccme.edu/visit');
    expect(smccReport).not.toContain('Awaiting Tagged PDF');
    expect(smccReport).not.toContain('Click <em>Tagged PDF</em> in the action bar');
  });
});
