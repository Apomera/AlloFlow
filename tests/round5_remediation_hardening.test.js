// Round 5 remediation pipeline & MCP hardening regression tests:
//  1. STEM original_layout in-place tagging: block <math> wrapper <p> suppression, MathML token
//     spacing in _leafText, <svg> <title>/<desc> stripping + <text> linking, and Formula minWords=2.
//  2. ISO 14289-1 Clause 7.9: every /Note StructElem receives a unique /ID registered in /IDTree.
//  3. Arabic/Persian font-CMap normalization: Farsi Yeh (U+06CC) -> Arabic Yeh (U+064A) and
//     Persian Keheh (U+06A9) -> Arabic Kaf (U+0643) in assessSourceCoverage, _alloWordingFlat,
//     and Stage 4b _norm.
//  4. Document-specific Step-by-Step Human Review & Verification Guide in generateAccessibilityReportHtml
//     and MCP generate_conformance_report evidence forwarding.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const requireCjs = createRequire(import.meta.url);
const ROOT = process.cwd();
const PIPE_SRC = readFileSync(resolve(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
const REPORTS_TAGGING_SRC = readFileSync(resolve(ROOT, 'remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
const MCP_SRC = readFileSync(resolve(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs'), 'utf8');
const NP = requireCjs(resolve(ROOT, 'desktop/mcp/remediation_narration_plan.cjs'));
const DOMParserImpl = new JSDOM('').window.DOMParser;

const sliceVarFn = (src, name) => {
  const a = src.indexOf('var ' + name + ' = function');
  expect(a, name).toBeGreaterThan(-1);
  return src.slice(a, src.indexOf('\n};\n', a) + 4);
};

describe('Round 5 — STEM original_layout tagging & ISO 14289-1 Clause 7.9 /Note /ID', () => {
  it('suppresses duplicate wrapper <p> around <math display="block">, spaces MathML tokens, strips non-rendered SVG <title>/<desc>, and lowers Formula word floor to 2', () => {
    expect(REPORTS_TAGGING_SRC).toContain("if (tag === 'p' && el.querySelector && el.querySelector('math[display=\"block\"]') && !_leafText(el).trim()) continue;");
    expect(REPORTS_TAGGING_SRC).toContain("c.querySelectorAll('title, desc').forEach((n) => n.remove());");
    expect(REPORTS_TAGGING_SRC).toContain("c.querySelectorAll('mi, mn, mo, mtext, ms').forEach((n) => {");
    expect(REPORTS_TAGGING_SRC).toContain("(lf.role === 'Figure' && lf.isSvgElement && String(lf.text || '').trim().length > 0)");
    expect(REPORTS_TAGGING_SRC).toContain('if (lw.length < (lf.isMathElement ? 2 : 4)) continue;');
  });

  it('assigns unique /ID and registers /IDTree entries for every /Note StructElem (ISO 14289-1 7.9:1)', () => {
    expect(REPORTS_TAGGING_SRC).toContain("pdfRole === 'Note' ? (() => {");
    expect(REPORTS_TAGGING_SRC).toContain("if ((item.role === 'TH' || item.role === 'Note') && item.structId) {");
  });
});

describe('Round 5 — Arabic/Persian Yeh (U+06CC) & Keheh (U+06A9) CMap normalization', () => {
  globalThis.DOMParser = globalThis.DOMParser || DOMParserImpl;

  it('assessSourceCoverage matches Tahoma/HarfBuzz PDF text layers emitting U+06CC/U+06A9 against standard Arabic HTML', () => {
    // Source PDF text layer uses Farsi Yeh (ی U+06CC) & Keheh (ک U+06A9); HTML uses standard Arabic (ي U+064A & ك U+0643).
    const pdfSrc = 'مواعید التأخیر لمدة ساعتین للمدارس الابتدائیة والکبیرة';
    const html = '<!DOCTYPE html><html lang="ar" dir="rtl"><body><main><p>مواعيد التأخير لمدة ساعتين للمدارس الابتدائية والكبيرة</p></main></body></html>';
    const res = NP.assessSourceCoverage({
      sourceText: pdfSrc,
      outputHtml: html,
      pages: [{ pageNum: 1, text: pdfSrc }],
      method: 'pdf-text-layer',
    });
    expect(res).toMatchObject({ status: 'matched', missingTokens: 0 });

    // Honesty guard: genuinely dropped Arabic words are still caught.
    const dropped = NP.assessSourceCoverage({
      sourceText: pdfSrc,
      outputHtml: '<!DOCTYPE html><html lang="ar" dir="rtl"><body><main><p>مواعيد التأخير للمدارس الابتدائية</p></main></body></html>',
      pages: [{ pageNum: 1, text: pdfSrc }],
      method: 'pdf-text-layer',
    });
    expect(dropped.status).toBe('review_required');
    expect(dropped.missingTokens).toBeGreaterThanOrEqual(3);
  });

  it('_alloWordingFlat and Stage 4b _norm fold U+06CC -> U+064A and U+06A9 -> U+0643 consistently', () => {
    const wordingFlat = new Function(
      sliceVarFn(PIPE_SRC, '_alloReadingNotation') + '\n' + sliceVarFn(PIPE_SRC, '_alloWordingFlat') + '\nreturn _alloWordingFlat;'
    )();
    expect(wordingFlat('مواعید التأخیر والکبیرة')).toBe(wordingFlat('مواعيد التأخير والكبيرة'));
    expect(REPORTS_TAGGING_SRC).toContain(".replace(/\\u06CC/g, '\\u064A').replace(/\\u06A9/g, '\\u0643')");
  });

  it('RTL BiDi sentence-ending period before a year range (.2026–2025) is not misread as decimal 0.2026', () => {
    const extractNums = new Function(sliceVarFn(PIPE_SRC, '_extractNumericTokens') + '\nreturn _extractNumericTokens;')();
    const rtlTokens = extractNums('.2026–2025 للعام الدراسي بسبب الثلوج');
    expect(rtlTokens.has('0.2026')).toBe(false);
    expect(rtlTokens.get('2026')).toBe(1);
    expect(rtlTokens.get('2025')).toBe(1);
    // Genuine LTR leading decimal remains 0.25
    expect(extractNums('Discount rate is .25 across rows').get('0.25')).toBe(1);
    // RTL BiDi reversed year range (".2026–2025" vs "2025–2026.") is accepted, while an actual year change is still flagged
    const changedFn = new Function(
      sliceVarFn(PIPE_SRC, '_alloReadingNotation') + '\n' + sliceVarFn(PIPE_SRC, '_alloChangedMeasurements') + '\nreturn _alloChangedMeasurements;'
    )();
    expect(changedFn('بسبب الثلوج للعام الدراسي .2026–2025', 'بسبب الثلوج للعام الدراسي 2025–2026.')).toEqual([]);
    expect(changedFn('بسبب الثلوج للعام الدراسي .2026–2025', 'بسبب الثلوج للعام الدراسي 2025–2027.').length).toBeGreaterThan(0);
  });
});

describe('Round 5 — Document-Specific Step-by-Step Human Review Guide in conformance reports', () => {
  it('generateAccessibilityReportHtml embeds #human-review-guide and MCP generate_conformance_report forwards full evidence', () => {
    expect(REPORTS_TAGGING_SRC).toContain('id="human-review-guide"');
    expect(REPORTS_TAGGING_SRC).toContain('1. What Was Automated-Verified vs. What Requires Human Judgment');
    expect(REPORTS_TAGGING_SRC).toContain('2. Step-by-Step Human Checklist for This Document');
    expect(REPORTS_TAGGING_SRC).toContain('Verify Spoken Math Equations');
    expect(REPORTS_TAGGING_SRC).toContain('Spot-Check Data Tables, Totals & Merged Headers');
    expect(REPORTS_TAGGING_SRC).toContain('Check Visual Descriptions & Alt Text');

    // MCP generate_conformance_report normalizes layoutChecks (setting skipped: false on passed/failed status) and forwards reviewFindings, contentCoverage, humanReviewSignOff, factCorrections
    expect(MCP_SRC).toContain('_rawLayoutChecks.status === \'passed\' || _rawLayoutChecks.status === \'failed\'');
    expect(MCP_SRC).toContain('wcag22LayoutChecks: _normalizedLayoutChecks');
    expect(MCP_SRC).toContain('reviewFindings: _eaIn.reviewFindings');
    expect(MCP_SRC).toContain('humanReviewSignOff: _signOffIn');
    expect(MCP_SRC).toContain('factCorrections: _wordingCorrIn');
    expect(MCP_SRC).toContain('contentCoverage: audit.contentCoverage');
  });
});
