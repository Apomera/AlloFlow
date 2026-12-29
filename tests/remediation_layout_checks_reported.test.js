// The audit frame measures three layout facts on a finished page: reflow at a 320px width (WCAG 1.4.10), text
// cut off under WCAG text spacing (1.4.12), and 24px targets (2.5.8). The results were used only to word fix
// requests: a failure that outlived the fix loop was in no verdict and no report (2026-12-10 keyless pilot).
// These tests run the built pipeline and the connector's own report helpers.
import { describe, it, expect, beforeAll } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const Verification = require(resolve('desktop/mcp/remediation_verification.cjs'));
let pipeline;
beforeAll(() => {
  loadAlloModule('verification_policy_module.js');
  loadAlloModule('doc_pipeline_module.js');
  const stubModel = async () => '{}';
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: stubModel, callGeminiVision: stubModel, callImagen: async () => null, addToast: () => {}, t: (k) => k,
    isRtlLang: () => false, updateExportPreview: () => {}, getDefaultTitle: () => 'Document', state: {},
  });
  expect(typeof pipeline.layoutCheckSummary).toBe('function');
});

const probes = (over = {}) => Object.assign({
  skipped: false,
  reflow320: { criterion: '1.4.10', passed: true, overflowPx: 0 },
  textSpacing: { criterion: '1.4.12', passed: true, clippedCount: 0, samples: [] },
  targetSize: { criterion: '2.5.8', passed: true, undersizedCount: 0, samples: [] },
}, over);
const REFLOW_FAIL = { reflow320: { criterion: '1.4.10', passed: false, overflowPx: 115.4 } };
const SPACING_FAIL = { textSpacing: { criterion: '1.4.12', passed: false, clippedCount: 2, samples: [
  { tag: 'div', label: 'Line 7 Wages, salaries, tips', openTag: '<div style="height:18px;overflow:hidden">', axis: 'height' },
  { tag: 'p', label: 'Attach Schedule B if required', openTag: '<p class="clip">', axis: 'height' }] } };
const TARGET_FAIL = { targetSize: { criterion: '2.5.8', passed: false, undersizedCount: 1, samples: [
  { tag: 'a', label: 'Instructions', openTag: '<a href="#instructions">', width: 14, height: 12 }] } };
// A result the verdict otherwise calls ready to hand out.
const result = (layout) => ({
  afterScore: 98, integrityCoverage: 100, fidelityNotes: [],
  verificationAudit: { score: 100, issues: [] },
  axeAudit: Object.assign({ score: 100, totalViolations: 0, totalIncomplete: 0 }, layout === undefined ? {} : { wcag22LayoutChecks: layout }),
  secondEngineAudit: { score: 100, failViolations: 0, potentialViolations: 0, manualViolations: 0 },
});
const verdict = (layout) => pipeline.distributionVerdict(result(layout), { targetScore: 95 });
const layoutLines = (v) => v.cautions.filter((line) => /layout check/.test(line));

describe('layout check summary', () => {
  it('reports all three as passed, with nothing to say', () => {
    const s = pipeline.layoutCheckSummary({ wcag22LayoutChecks: probes() });
    expect(s.status).toBe('passed');
    expect(s.failed).toEqual([]);
    expect(s.line).toBeNull();
    expect(s.rows.map((row) => [row.key, row.criterion, row.passed])).toEqual([['reflow', '1.4.10', true], ['textSpacing', '1.4.12', true], ['targetSize', '2.5.8', true]]);
  });

  it('names a reflow failure with the measured overflow', () => {
    const s = pipeline.layoutCheckSummary({ wcag22LayoutChecks: probes(REFLOW_FAIL) });
    expect(s.status).toBe('failed');
    expect(s.failed).toEqual(['reflow']);
    expect(s.line).toBe('the finished page failed a layout check: it scrolls sideways at a 320px width (115px too wide) — open it at phone width or 400% zoom to see');
    expect(s.rows[0].detail).toBe('scrolls sideways: 115px too wide');
  });

  it('names every failed probe in one sentence, with counts and plurals', () => {
    const s = pipeline.layoutCheckSummary({ wcag22LayoutChecks: probes(Object.assign({}, REFLOW_FAIL, SPACING_FAIL, TARGET_FAIL)) });
    expect(s.failed).toEqual(['reflow', 'textSpacing', 'targetSize']);
    expect(s.line).toBe('the finished page failed 3 layout checks: it scrolls sideways at a 320px width (115px too wide); '
      + '2 elements cut off text when letter and line spacing are increased; 1 button or link is smaller than 24 by 24 pixels — open it at phone width or 400% zoom to see');
    // The connector cuts each verdict line at 300 characters.
    expect(s.line.length).toBeLessThanOrEqual(300);
  });

  it('says "not run" rather than "passed" when the probes did not run or are incomplete', () => {
    expect(pipeline.layoutCheckSummary({ wcag22LayoutChecks: { skipped: true, reason: 'no-layout-engine' } })).toMatchObject({ status: 'not-run', reason: 'no-layout-engine', line: null });
    expect(pipeline.layoutCheckSummary({ score: 100 })).toMatchObject({ status: 'not-run', reason: 'no-layout-checks', line: null });
    expect(pipeline.layoutCheckSummary(null)).toMatchObject({ status: 'not-run', line: null });
    const partial = probes(); delete partial.targetSize;
    expect(pipeline.layoutCheckSummary({ wcag22LayoutChecks: partial })).toMatchObject({ status: 'not-run', reason: 'incomplete-result' });
    // A failure is still a failure when another probe is missing.
    const partialFail = probes(REFLOW_FAIL); delete partialFail.targetSize;
    expect(pipeline.layoutCheckSummary({ wcag22LayoutChecks: partialFail }).status).toBe('failed');
  });
});

describe('the verdict tells the reviewer', () => {
  it('stays "ready" with no layout line when all three pass, or when there is nothing measured', () => {
    for (const layout of [probes(), undefined, { skipped: true, reason: 'zero-viewport-layout' }]) {
      const v = verdict(layout);
      expect(v.level).toBe('ready');
      expect(layoutLines(v)).toEqual([]);
    }
  });

  it('adds one caution for a failed probe: still distributable, but named', () => {
    const v = verdict(probes(TARGET_FAIL));
    expect(v.level).toBe('caution');
    expect(v.review).toEqual([]);
    expect(layoutLines(v)).toEqual(['the finished page failed a layout check: 1 button or link is smaller than 24 by 24 pixels — open it at phone width or 400% zoom to see']);
  });

  it.each([REFLOW_FAIL, SPACING_FAIL, { ...REFLOW_FAIL, ...SPACING_FAIL }])('asks for HTML review of measured clipping or reflow while evaluating the PDF separately', (failed) => {
    const layout = probes(failed);
    const v = verdict(layout);
    expect(v.level).toBe('review');
    expect(v.review).toHaveLength(1);
    expect(v.review[0]).toMatch(/HTML.*layout check/);
    if (failed.textSpacing && failed.reflow320) expect(v.review[0]).toContain('2 layout checks');
    expect(layoutLines(v)).toEqual([]);
    expect(pipeline.taggedPdfReleaseGate(result(layout), { targetScore: 95 })).toMatchObject({ ok: true, code: 'distribution_caution' });
  });

  it('does not invent clipping or measured overflow when the probe omits the measurement', () => {
    const v = verdict(probes({ reflow320: { passed: false }, textSpacing: { passed: false } }));
    expect(v.level).toBe('caution');
    expect(v.cautions[0]).not.toMatch(/1 element cuts|0px too wide/);
  });

  it('still holds the PDF when another review reason remains', () => {
    const mixed = { ...result(probes(SPACING_FAIL)), integrityCoverage: 72 };
    expect(pipeline.taggedPdfReleaseGate(mixed, { targetScore: 95 }).ok).toBe(false);
    expect(pipeline.taggedPdfReleaseGate(result(probes(SPACING_FAIL)), { inProgress: true }).ok).toBe(false);
  });
});

describe('the connector report carries the measurements', () => {
  it('puts a compact, bounded copy under the axe evidence', () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ tag: 'button', label: 'Button ' + i + ' ' + 'x'.repeat(80), openTag: '<button class="tiny">', width: 10, height: 10 }));
    const evidence = Verification.compactVerificationEvidence(result(probes(Object.assign({}, REFLOW_FAIL, { targetSize: { criterion: '2.5.8', passed: false, undersizedCount: 9, samples: many } }))));
    const layout = evidence.axe.layoutChecks;
    expect(layout.status).toBe('failed');
    expect(layout.reflow320).toEqual({ criterion: '1.4.10', passed: false, overflowPx: 115 });
    expect(layout.textSpacing).toEqual({ criterion: '1.4.12', passed: true, clippedCount: 0, samples: [] });
    expect(layout.targetSize.undersizedCount).toBe(9);
    expect(layout.targetSize.samples.length).toBe(5);
    expect(layout.targetSize.samples[0]).toMatchObject({ tag: 'button', width: 10, height: 10 });
    expect(layout.targetSize.samples[0].label.length).toBeLessThanOrEqual(60);
    // Markup is not copied into the report.
    expect(JSON.stringify(layout)).not.toContain('openTag');
  });

  it('is the same after a second pass, and inside the page', () => {
    const once = Verification.compactVerificationEvidence(result(probes(Object.assign({}, SPACING_FAIL, TARGET_FAIL))));
    expect(Verification.compactVerificationEvidence(once)).toEqual(once);
    // The driver evaluates the function's own text inside Chromium, so it must stand alone.
    const standalone = (0, eval)('(' + Verification.compactVerificationEvidence.toString() + ')');
    expect(standalone(result(probes(Object.assign({}, SPACING_FAIL, TARGET_FAIL))))).toEqual(once);
  });

  it('says "not-run" when skipped, and adds nothing to older results', () => {
    expect(Verification.compactVerificationEvidence(result({ skipped: true, reason: 'no-layout-engine' })).axe.layoutChecks).toEqual({ status: 'not-run', reason: 'no-layout-engine' });
    expect('layoutChecks' in Verification.compactVerificationEvidence(result(undefined)).axe).toBe(false);
  });

  it('shows confirmed HTML layout failures among items requiring a person', () => {
    const v = verdict(probes(REFLOW_FAIL));
    const explained = Verification.explainDelivery({ verdict: { level: v.level, reviewCount: v.review.length, cautionCount: v.cautions.length },
      verdictReasons: { review: v.review, cautions: v.cautions }, deliveryStatus: 'review-required', files: { accessibleHtml: '/x/a.html' } });
    expect(explained.needsAPerson.some((line) => /HTML.*scrolls sideways at a 320px width/.test(line))).toBe(true);
    expect(explained.worthAGlance).toEqual([]);
  });
});

describe('the downloadable audit report prints them', () => {
  const report = (layout) => pipeline.generateAuditReportHtml({
    before: { score: 55, audit: { score: 55, scores: [55], auditorCount: 1, critical: [], serious: [], moderate: [], minor: [] } },
    after: { score: 98, aiAudit: { score: 98 }, axeCoreAudit: Object.assign({ score: 100, totalViolations: 0, totalPasses: 12, passes: [] }, layout === undefined ? {} : { wcag22LayoutChecks: layout }) },
    beforeScore: 55, afterScore: 98, integrityCoverage: 100, integrityWarning: null, summary: 'Synthetic test document.',
  }, 'test.pdf', true);

  it('shows a row per check with what was measured', () => {
    const html = report(probes(Object.assign({}, REFLOW_FAIL, TARGET_FAIL)));
    expect(html).toContain('Layout checks: 2 of 3 failed');
    expect(html).toContain('scrolls sideways: 115px too wide');
    expect(html).toContain('1 button or link is smaller than 24 by 24 pixels');
    expect(html).toContain('no text cut off when letter and line spacing are increased');
    expect((html.match(/>Failed<\/td>/g) || []).length).toBe(2);
    expect((html.match(/>Passed<\/td>/g) || []).length).toBe(1);
  });

  it('says so when all three pass', () => {
    const html = report(probes());
    expect(html).toContain('Layout checks: all 3 passed');
    expect(html).not.toContain('>Failed</td>');
  });

  it('says they were not run when skipped, and prints nothing for older results', () => {
    expect(report({ skipped: true, reason: 'no-layout-engine' })).toContain('Layout checks were not run');
    const old = report(undefined);
    expect(old).not.toContain('Layout checks');
  });
});
