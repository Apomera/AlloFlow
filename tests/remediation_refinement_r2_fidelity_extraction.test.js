// Phase R2 regression suite — P0/P1 semantic & STEM fidelity, fix-loop retention, and extraction.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

let pipeline;
const dpSource = readFileSync(resolve('doc_pipeline_source.jsx'), 'utf8');

beforeAll(() => {
  loadAlloModule('accessibility_evidence_module.js');
  loadAlloModule('verification_policy_module.js');
  loadAlloModule('doc_pipeline_module.js');
  const stub = async () => '{}';
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: stub,
    callGeminiVision: stub,
    callImagen: async () => null,
    addToast: () => {},
    t: (k) => k,
    isRtlLang: () => false,
    updateExportPreview: () => {},
    getDefaultTitle: () => 'Document',
    state: {},
  });
});

function extractPureFn(name, stopMarker) {
  const start = dpSource.indexOf(name);
  if (start < 0) throw new Error('Could not locate ' + name);
  const end = dpSource.indexOf(stopMarker, start);
  if (end < 0) throw new Error('Could not locate stop marker ' + stopMarker);
  return dpSource.slice(start, end);
}

describe('Phase R2 · P0-5 Polarity, link-anchor, ARIA, and STEM/Arabic fidelity', () => {
  it('rejects negation/modality flips and non-stub link-anchor swaps in acceptFixedHtmlDetailed', () => {
    const base = '<!doctype html><html lang="en"><body><main><h1>Policy</h1><p>You are expected to notify the office. Students must bring a pencil.</p><p><a href="https://example.org/r">Optional reading</a></p></main></body></html>';
    const flippedNot = base.replace('You are expected', 'You are not expected');
    expect(pipeline.acceptFixedHtmlDetailed(flippedNot, base, { strictContent: true })).toMatchObject({
      accepted: false,
      reason: 'polarity-or-modality-changed',
    });

    const flippedModal = base.replace('Students must bring', 'Students may bring');
    const modalRes = pipeline.acceptFixedHtmlDetailed(flippedModal, base, { strictContent: true });
    expect(modalRes.accepted).toBe(false);
    expect(modalRes.reason).toMatch(/polarity-or-modality-changed|source-reading-order-changed/);

    const insertedModal = base.replace('notify the office.', 'only notify the office.');
    expect(pipeline.acceptFixedHtmlDetailed(insertedModal, base, { strictContent: true })).toMatchObject({
      accepted: false,
      reason: 'polarity-or-modality-changed',
    });

    const flippedLink = base.replace('Optional reading', 'Mandatory final exam');
    expect(pipeline.acceptFixedHtmlDetailed(flippedLink, base, { strictContent: true })).toMatchObject({
      accepted: false,
      reason: 'link-text-meaning-changed',
    });

    // Superset link enrichment and generic stub replacement remain allowed.
    const enrichedLink = base.replace('Optional reading', 'Optional reading (Syllabus PDF)');
    expect(pipeline.acceptFixedHtmlDetailed(enrichedLink, base, { strictContent: true }).accepted).toBe(true);

    const stubBase = '<!doctype html><html lang="en"><body><main><h1>Course Resources</h1><p>All syllabus dates, office hours, and laboratory expectations are published in the portal for students and families. <a href="https://example.org/r">click here</a></p></main></body></html>';
    const stubFixed = stubBase.replace('click here', 'Download the Course Syllabus');
    expect(pipeline.acceptFixedHtmlDetailed(stubFixed, stubBase, { strictContent: true }).accepted).toBe(true);
  });

  it('protects ARIA custom control state and normalizes boolean HTML attributes', () => {
    const ariaBefore = '<!doctype html><html lang="en"><body><main><div role="checkbox" aria-checked="true" tabindex="0">Agree</div><input type="text" disabled></main></body></html>';
    const ariaFlipped = ariaBefore.replace('aria-checked="true"', 'aria-checked="false"');
    expect(pipeline.acceptFixedHtmlDetailed(ariaFlipped, ariaBefore, { strictContent: true })).toMatchObject({
      accepted: false,
      reason: 'form-state-changed',
    });

    const boolEquiv = ariaBefore.replace('disabled>', 'disabled="disabled">');
    expect(pipeline.acceptFixedHtmlDetailed(boolEquiv, ariaBefore, { strictContent: true }).accepted).toBe(true);
  });

  it('keeps superscript signs, ion charges, algebraic +/-, and Arabic لا vs ال distinct in _alloWordingFlat', () => {
    const block = extractPureFn('var _alloReadingNotation = function', 'var _alloWordingDifference = function');
    const helpers = new Function(block + '\nreturn { _alloReadingNotation, _alloWordingFlat };')();

    expect(helpers._alloWordingFlat('10⁻⁵')).not.toBe(helpers._alloWordingFlat('10⁵'));
    expect(helpers._alloWordingFlat('SO₄²⁻')).not.toBe(helpers._alloWordingFlat('SO₄²⁺'));
    expect(helpers._alloWordingFlat('a + b = c')).not.toBe(helpers._alloWordingFlat('a - b = c'));
    expect(helpers._alloWordingFlat('-x')).not.toBe(helpers._alloWordingFlat('x'));
    expect(helpers._alloWordingFlat('لا')).not.toBe(helpers._alloWordingFlat('ال'));
    // Spaced numeric ranges stay ranges instead of turning the upper bound negative.
    expect(helpers._alloReadingNotation('Pages 1 - 5')).toBe('pages 1 - 5');
    expect(helpers._alloReadingNotation('Temperature - 5 °C')).toBe('temperature -5 °c');
  });

  it('catches scientific notation, ISO dates, bare degrees, and expanded STEM units in numericFidelityLosses', () => {
    const losses = (src, out) => Array.from(pipeline.numericFidelityLosses(src, out, null, out, new Map()));
    expect(losses('Concentration 1.5e-5 mol.', 'Concentration 1.5e5 mol.').length).toBeGreaterThan(0);
    expect(losses('Due 2025-05-01.', 'Due 2025-01-05.').length).toBeGreaterThan(0);
    expect(losses('Angle 90° in triangle.', 'Angle 45° in triangle.').length).toBeGreaterThan(0);
    expect(losses('Supply 12V across resistor.', 'Supply 5V across resistor.').length).toBeGreaterThan(0);
  });

  it('catches 1-char answer-key swaps and partial-edit swaps in _alloTableCellDrift', () => {
    const before = '<table><tr><th>Q</th><th>Ans</th></tr><tr><td>Q1</td><td>A</td></tr><tr><td>Q2</td><td>B</td></tr></table>';
    const afterSwap = '<table><tr><th>Q</th><th>Ans</th></tr><tr><td>Q1</td><td>B</td></tr><tr><td>Q2</td><td>A</td></tr></table>';
    const res1 = window.AlloModules.createDocPipeline.tableCellDrift(before, afterSwap);
    expect(res1.moved.length).toBeGreaterThanOrEqual(2);

    // Rewording one unrelated header cell must not blind swap detection on data rows.
    const afterPartial = '<table><tr><th>Question</th><th>Ans</th></tr><tr><td>Q1</td><td>B</td></tr><tr><td>Q2</td><td>A</td></tr></table>';
    const res2 = window.AlloModules.createDocPipeline.tableCellDrift(before, afterPartial);
    expect(res2.moved.length).toBeGreaterThanOrEqual(2);
  });

  it('detects reversed tags and expanded inline/table tags in _alloTagBalance', () => {
    const block = extractPureFn('var _ALLO_BALANCE_TAGS =', '// What the next fix pass');
    const tagBalance = new Function(block + '\nreturn _alloTagBalance;')();
    expect(tagBalance('<section><p>ok</p></section>').section).toBe(0);
    expect(tagBalance('</section><section>').section).not.toBe(0);
    expect(tagBalance('<math><mi>x</mi>').math).toBe(1);
    expect(tagBalance('<a href="#">link').a).toBe(1);
  });
});

describe('Phase R2 · Form blanks, quote-aware chunking, multi-session merge & extraction guards', () => {
  it('applyFormBlanks handles multiple blanks inside a single text node without throwing', () => {
    const html = '<!doctype html><html lang="en"><body><main><p>Name: ________ Date: ________</p></main></body></html>';
    const blanks = pipeline.detectFormBlanks(html);
    expect(blanks.length).toBe(2);
    const accepted = Object.fromEntries(blanks.map((b) => [b.id, { label: b.label }]));
    const applied = pipeline.applyFormBlanks(html, accepted);
    expect(applied.converted).toBe(2);
    expect((applied.html.match(/<input\b/gi) || []).length).toBe(2);
  });

  it('mergeRangesToFullHtml preserves later-range styles and deduplicates colliding IDs', () => {
    const r1 = {
      pages: [1, 2],
      html: '<!doctype html><html lang="en"><head><style>.a{color:#111}</style></head><body><main><h2 id="sec-1">Part 1</h2><a href="#sec-1">Jump</a></main></body></html>',
    };
    const r2 = {
      pages: [3, 4],
      html: '<!doctype html><html lang="en"><head><style>.b{color:#222}</style></head><body><main><h2 id="sec-1">Part 2</h2><a href="#sec-1">Jump 2</a></main></body></html>',
    };
    const merged = pipeline.mergeRangesToFullHtml([r1, r2], 4);
    expect(merged).toContain('.b{color:#222}');
    expect(merged).toContain('id="sec-1-r2"');
    expect(merged).toContain('href="#sec-1-r2"');
  });

  it('wires P0-7 non-PDF text structuring, P0-8 Tier 2/deterministic retention, Polish h1 pairing, and MCP finalizeEdited numeric check', () => {
    const fixLoopSrc = readFileSync(resolve('remediation_modules/pipeline/03b_core_fix_loop.js'), 'utf8');
    const driverSrc = readFileSync(resolve('desktop/mcp/remediation_headless_driver.cjs'), 'utf8');
    const officeSrc = readFileSync(resolve('remediation_modules/pipeline/02_office_and_pdf_extractors.js'), 'utf8');

    // P0-7: non-PDF branch before Vision single-pass & guarded Vision fallback
    expect(fixLoopSrc).toContain("if (_sourceKind !== 'pdf' && _sourceKind !== 'image')");
    expect(fixLoopSrc).toContain('[PDF Fix] Vision fallback HTML failed; relying on heuristic extraction:');

    // P0-8: Tier 2 and deterministic contrast retention
    expect(fixLoopSrc).toContain('_aiFixApplied = _chunkAiApplied || _tier2Applied;');
    expect(fixLoopSrc).toContain('const _detOnlyImproved = !_passEvidenceComplete && _reAuditSkipped && (!_aiFixApplied || _fixPassSawThrottle)');

    // Polish h1 demotion tracks open/close pairing instead of inverted decrement
    expect(fixLoopSrc).toContain('let h1Seen = 0, demotingH1 = false, demotedCount = 0;');

    // _safeStripJsonWrapper rejects trailing prose instead of >50% header span
    expect(fixLoopSrc).toContain('if (trailingProse.length > 20)');

    // LaTeX-safe unescaping outside pre/code/math
    expect(fixLoopSrc).toContain('_unescapeOutsideCodeAndLatex');

    // XLSX hidden sheet skip + PPTX non-duplicated tables + DOCX rowspan/acc/bar
    expect(officeSrc).toContain('skippedHiddenSheets');
    expect(officeSrc).toContain("if (localOf(p) !== 'p' || hasAncestorLocal(p, 'tbl')) continue;");
    expect(officeSrc).toContain('const activeRowSpans = [];');
    expect(officeSrc).toContain("if (local === 'acc')");

    // MCP finalizeEdited calls pipeline.numericFidelityLosses with plainHtmlText + creditFolioAndLists
    // (2026-12-15: a scan's source is the coverage text with its markdown stripped.)
    expect(driverSrc).toContain('const strip = pipeline.stripScanReadingMarkup;');
    expect(driverSrc).toContain('const numSrc = scanned ? strip(coverageSourceText) : coverageSourceText;');
    expect(driverSrc).toContain('pipeline.numericFidelityLosses(numSrc, plainHtmlText, html');
    expect(driverSrc).toContain('numericReviewRequired: numericCheckIncomplete || numericLossValues.length > 0');
  });

  it('detectFormBlanks & applyFormBlanks parse question prompts, isolate adjacent checkboxes, attach <label for>, set 24px targets, and strip placeholder markers', () => {
    const html = '<!doctype html><html lang="en"><body><main>'
      + '<p>*How did you hear about CDS?: ____________</p>'
      + '<p>Interpreter needed? ☐ Yes ☐ No</p>'
      + '<p>Program: ☐ Early Intervention ☐ Transition ☐ ECSE</p>'
      + '</main></body></html>';
    const blanks = pipeline.detectFormBlanks(html);
    expect(blanks.map((b) => [b.kind, b.label])).toEqual([
      ['text', 'How did you hear about CDS?'],
      ['checkbox', 'Yes'],
      ['checkbox', 'No'],
      ['checkbox', 'Early Intervention'],
      ['checkbox', 'Transition'],
      ['checkbox', 'ECSE'],
    ]);
    const accepted = Object.fromEntries(blanks.map((b) => [b.id, { label: b.id === 'f0' ? '*How did you hear about CDS?: ⟦____⟧' : b.label }]));
    const applied = pipeline.applyFormBlanks(html, accepted);
    expect(applied.converted).toBe(6);
    expect(applied.html).not.toContain('\u27E6');
    expect(applied.html).toMatch(/<input[^>]+type="checkbox"[^>]+width:24px;height:24px/);
    expect(applied.html).toMatch(/<input[^>]+type="text"[^>]+min-height:24px/);
    // When label matches visible preceding text, link with <label for="...">
    const cleanAccepted = Object.fromEntries(blanks.map((b) => [b.id, { label: b.label }]));
    const appliedClean = pipeline.applyFormBlanks(html, cleanAccepted);
    expect(appliedClean.html).toMatch(/<label for="allo-f-how_did_you_hear_about_c">\*How did you hear about CDS\?:<\/label>/);
  });

  it('detectFormBlanks & applyFormBlanks support label-before-checkbox (Yes ☐ No ☐) and checkbox+text on one line', () => {
    const html = '<!doctype html><html lang="en"><body><main>'
      + '<p>Are you willing to participate in mediation? Yes ☐ No ☐</p>'
      + '<p>Parent ☐ Adult Student (18 or older) ☐ School District/CDS ☐ Surrogate Parent ☐</p>'
      + '<p>☐ Mother is Restricted — Reason Right Restricted: ___________________</p>'
      + '</main></body></html>';
    const blanks = pipeline.detectFormBlanks(html);
    expect(blanks.map((b) => [b.kind, b.label])).toEqual([
      ['checkbox', 'Yes'],
      ['checkbox', 'No'],
      ['checkbox', 'Parent'],
      ['checkbox', 'Adult Student (18 or older)'],
      ['checkbox', 'School District/CDS'],
      ['checkbox', 'Surrogate Parent'],
      ['checkbox', 'Mother is Restricted'],
      ['text', 'Reason Right Restricted'],
    ]);
    const accepted = Object.fromEntries(blanks.map((b) => [b.id, { label: b.label }]));
    const applied = pipeline.applyFormBlanks(html, accepted);
    expect(applied.converted).toBe(8);
    expect(applied.html).toMatch(/Are you willing to participate in mediation\? <label[^>]*>Yes <input[^>]+type="checkbox"/);
    expect(applied.html).toMatch(/<label[^>]*>No <input[^>]+type="checkbox"/);
    expect(applied.html).toMatch(/<label[^>]*><input[^>]+type="checkbox"[^>]*> Mother is Restricted<\/label> — <label for="allo-f-reason_right_restricted">Reason Right Restricted:<\/label>/);
  });

  it('assessSourceCoverage surfaces missingNumbers and deliveryExplanation lists them alongside credits for checkboxes', () => {
    const NarrationPlan = require('../desktop/mcp/remediation_narration_plan.cjs');
    const Verification = require('../desktop/mcp/remediation_verification.cjs');
    const sourceText = 'Interpreter needed? ☐ Yes ☐ No';
    const outHtml = '<!doctype html><html lang="en"><body><main><p>Interpreter needed? '
      + '<label><input type="checkbox" name="yes"> Yes</label> '
      + '<label><input type="checkbox" name="no"> No</label></p></main></body></html>';
    const cov = NarrationPlan.assessSourceCoverage({
      sourceText,
      outputHtml: outHtml,
      pages: [{ pageNum: 1, text: sourceText }],
      method: 'pdf-text-layer',
      pageErrors: [],
      lowConfidencePages: [],
      pageRange: null,
    });
    expect(cov.missingTokens).toBe(0);
    expect(cov.reviewRequired).toBe(false);

    const numCov = NarrationPlan.assessSourceCoverage({
      sourceText: 'Total budget $1,000',
      outputHtml: '<!doctype html><html lang="en"><body><main><p>Total budget $1,000</p></main></body></html>',
      pages: [{ pageNum: 1, text: 'Total budget $1,000' }],
      method: 'pdf-text-layer',
      pageErrors: [],
      lowConfidencePages: [],
      pageRange: null,
      numericReviewRequired: true,
      numericLosses: ['14.5', '13.5'],
    });
    expect(numCov.missingNumbers).toEqual(['14.5', '13.5']);
    const explained = Verification.explainDelivery({
      taggedPdfError: 'content_coverage_requires_review',
      contentCoverage: numCov,
      deliveryStatus: 'review-required',
    });
    expect(explained.items[0].detail).toContain('"14.5"');
    expect(explained.items[0].detail).toContain('"13.5"');
  });
});
