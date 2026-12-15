// Audit fix tranche (2026-06-23) from the audit-docbuilder-pipeline workflow: H-1 stale-OCR-globals leak,
// H-2 pdf.js image-doc worker leak, H-3 PII in the diagnostics buffer, H-4 reading-order WARN wired into the
// high-volume AI fix path. Source-presence guards lock each fix in place + survive the build; H-4 also gets a
// real behavior test (the warn actually fires on a block reorder the magnitude checks can't see).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const dp = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
const view = readFileSync(resolve(process.cwd(), 'view_pdf_audit_source.jsx'), 'utf8');
const gem = readFileSync(resolve(process.cwd(), 'gemini_api_source.jsx'), 'utf8');
const dpMod = readFileSync(resolve(process.cwd(), 'doc_pipeline_module.js'), 'utf8');
const gemMod = readFileSync(resolve(process.cwd(), 'gemini_api_module.js'), 'utf8');

describe('H-1: stale OCR window globals are reset per run (cross-document text bleed)', () => {
  it('the Step-1 reset block clears all four OCR-text globals', () => {
    // they must be reset in the SAME block that resets __lastGroundTruth* (before AutoRestore reads them)
    const block = sliceBetween(dp, 'window.__lastGroundTruthCharCount = 0;', 'Force-OCR escape hatch');
    expect(block).toMatch(/window\.__lastOcrTesseractText = ''/);
    expect(block).toMatch(/window\.__lastOcrVisionText = ''/);
    expect(block).toMatch(/window\.__lastOcrDisagreements = \[\]/);
    expect(block).toMatch(/window\.__lastOcrMethod = null/);
    expect(dpMod).toMatch(/__lastOcrTesseractText = ''/);   // survives the build
  });
});

describe('H-2: image-extraction pdf.js doc is destroyed in a finally (worker/transport leak)', () => {
  it('pdfDoc is hoisted to let and released in a finally', () => {
    expect(dp).toMatch(/let pdfDoc = null; \/\/ H-2/);
    // Now routed through _awaitImageWork so the render work is tracked, but the
    // point stands: an assignment to the outer pdfDoc, not a fresh const that
    // would shadow it.
    expect(dp).toMatch(/pdfDoc = await _awaitImageWork\(_withTimeout\(window\.pdfjsLib\.getDocument\(\{ data: pdfBytes, isEvalSupported: false \}\)/);
    expect(dp).not.toMatch(/const pdfDoc = await _withTimeout\(window\.pdfjsLib\.getDocument\(\{ data: pdfBytes, isEvalSupported: false \}\)/);
    expect(dp).toMatch(/if \(pdfDoc\) \{ try \{ pdfDoc\.destroy\(\); \} catch \(_\) \{\} pdfDoc = null; \}/);
  });
});

describe('H-3: OCR recovery logs LENGTH only — no document text (PII) in the diagnostics buffer', () => {
  it('the Vision truncation-recovery warnLog uses partial.length, not partial.substring', () => {
    const block = sliceBetween(gem, 'Response JSON truncated', 'Vision API returned invalid response');
    expect(block).toMatch(/warnLog\("\[Vision\] Recovered partial text:", partial\.length \+ ' chars'\)/);
    expect(block).not.toMatch(/partial\.substring\(0, 100\)/);
    expect(gemMod).not.toMatch(/Recovered partial text:", partial\.substring/);   // survives the build
  });
});

describe('H-4: reading-order WARN is wired into the high-volume AI fix path (was magnitude-only)', () => {
  it('acceptFixedHtmlDetailed computes the order check and returns readingOrderWarn (non-blocking)', () => {
    const fn = sliceBetween(dp, 'const acceptFixedHtmlDetailed = (fixed, original, opts) => {', 'const acceptFixedHtml = (fixed, original, opts) =>');
    // 78799283f (2026-09-10): the check reads the same pair through readingInput/readingOutput,
    // which start as original/fixed and are only re-serialized from their parsed bodies.
    expect(fn).toMatch(/let readingInput = original, readingOutput = fixed;/);
    expect(fn).toMatch(/checkReadingOrderPreserved\(readingInput, readingOutput\)/);
    expect(fn).toMatch(/readingOrderWarn: _roWarn/);
    // it must NOT flip `accepted` to false on a reorder (WARN-only this increment)
    expect(fn).not.toMatch(/accepted: false, reason: 'reading-order'/);
  });
  it('acceptFixedHtml surfaces the warn, and aiFixChunked checks the assembled doc vs the source', () => {
    expect(dp).toMatch(/if \(r && r\.accepted && r\.readingOrderWarn\)/);
    expect(dp).toMatch(/checkReadingOrderPreserved\(html, _joined\)/);   // aiFixChunked whole-doc order check
    expect(dp).toMatch(/const _out = _restoreImages\(_joined\)/);        // assembly is image-restored (then fabrication-WARNed, then returned)
  });
});

describe('H-4 behavior: a block reorder that preserves char/word totals raises readingOrderWarn', () => {
  // Extract acceptFixedHtmlDetailed with injected deps + the REAL checkReadingOrderPreserved, so we exercise
  // the actual wiring: magnitude checks pass (identical totals) yet the reorder is caught and surfaced.
  const guardSrc = dp.slice(indexOfOrThrow(dp, 'function checkReadingOrderPreserved(beforeHtml, afterHtml) {'), indexOfOrThrow(dp, '\n}', { from: indexOfOrThrow(dp, 'function checkReadingOrderPreserved(beforeHtml, afterHtml) {') }) + 2);
  const fnSrc = dp.slice(indexOfOrThrow(dp, 'const acceptFixedHtmlDetailed = (fixed, original, opts) => {'), indexOfOrThrow(dp, '\n  };', { from: indexOfOrThrow(dp, 'const acceptFixedHtmlDetailed = (fixed, original, opts) => {') }) + 4);
  const make = () => new Function('textCharCount', 'detectFabrication', 'warnLog',
    guardSrc + '\n' + fnSrc + '\nreturn acceptFixedHtmlDetailed;'
  )((s) => String(s).replace(/<[^>]*>/g, '').replace(/\s+/g, '').length, () => ({ suspected: false }), () => {});
  const accept = make();
  const original = '<body><h2>Alpha section heading</h2><p>first paragraph of content here</p><h2>Beta section heading</h2><p>second paragraph of content here</p></body>';
  const reordered = '<body><h2>Beta section heading</h2><p>second paragraph of content here</p><h2>Alpha section heading</h2><p>first paragraph of content here</p></body>';

  it('accepts the reorder on magnitude (identical totals) but attaches readingOrderWarn', () => {
    const r = accept(reordered, original, {});
    expect(r.accepted).toBe(true);                 // magnitude is identical → not blocked
    expect(r.readingOrderWarn).toBeTruthy();        // …but the reorder is surfaced
    expect(typeof r.readingOrderWarn.droppedToken === 'string' || r.readingOrderWarn.droppedToken === null).toBe(true);
  });
  it('no warn when content + order are unchanged', () => {
    const r = accept(original, original, {});
    expect(r.accepted).toBe(true);
    expect(r.readingOrderWarn).toBeNull();
  });
});

describe('H-9: _reauditAndScore drops a stale write (score must describe the bytes in state)', () => {
  it('the terminal setPdfFixResult bails when the audited html is no longer current', () => {
    const fn = sliceBetween(view, 'const _reauditAndScore = async', 'const _spliceBlock = ');
    expect(fn).toContain('const _curFix = pdfFixResultRef.current;');
    expect(fn).toContain('let _applied = !!(_reauditIsCurrent() && _curFix && _curFix.accessibleHtml === newHtml);');
    // Routed through _commitAsyncHtmlIfCurrent with an html token — the CAS
    // guard inside is unchanged, plus a token so a superseded run cannot commit.
    expect(fn).toContain('_commitAsyncHtmlIfCurrent(_reauditHtmlToken, (prev) => (prev && prev.accessibleHtml === newHtml) ? _bound : prev);');
    expect(fn).toMatch(/stale: !_applied/);                                     // reported to callers
  });
});

describe('Canvas-test fixes (2026-06-23): conformance overclaim, re-scan save, resolution affirmative', () => {
  it('the green veraPDF headline requires a CURRENT tagged PDF (hasChecks) and never says "Conformant"', () => {
    // was: a stale compliant veraPDF result upgraded "Awaiting Tagged PDF" → green "Conformant", next to
    // "No tagged PDF available · 0 rules checked" (a false conformance claim). 2026-09-28 (G1): even a
    // current veraPDF pass is now labelled as automated checks only, never "Conformant".
    const block = sliceBetween(dp, "_pevSum.overall === 'FAIL' && _headlineTier === 'pass'", '// Reliability block', { file: 'doc_pipeline_source.jsx', label: 'headline floor block' });
    expect(block).toMatch(/_vera && _vera\.compliant === true && hasChecks && _headlineTier === 'pass'/);
    // 2026-12-14: 47369aed58 (PDF/UA-2 export) names the standard from the validated profile, so the label
    // is built from _isoStd: ISO 14289-1 unless the run or the veraPDF result says UA-2.
    expect(block).toContain("const _isoStd = _isUa2 ? 'ISO 14289-2' : 'ISO 14289-1';");
    expect(block).toContain("conformanceLabel = 'No failures in veraPDF automated checks (' + _isoStd + ')';");
    expect(block).not.toMatch(/'Conformant/);
  });
  it('the veraPDF section shows a STALE note (not "PASSES") when there is no current tagged PDF', () => {
    const veraBlock = sliceBetween(dp, 'const _veraBlock = (() =>', '// Issue resolution block');
    expect(veraBlock).toMatch(/if \(!hasChecks\) \{/);
    expect(veraBlock).toMatch(/no current tagged PDF to validate/);
    // the green pass label must come AFTER the !hasChecks guard (so it can't show without a tagged PDF).
    // 2026-09-28 (G1): the label says "No failures in veraPDF automated checks", not "PASSES PDF/UA-1".
    const passAt = veraBlock.indexOf('No failures in veraPDF automated checks');
    expect(passAt).toBeGreaterThan(-1);
    expect(veraBlock.indexOf('if (!hasChecks)')).toBeLessThan(passAt);
    expect(veraBlock).not.toMatch(/PASSES PDF\/UA-1/);
  });
  it('Re-scan with OCR confirms + offers to save the project before wiping the result', () => {
    const fn = view.slice(indexOfOrThrow(view, 'const _reRun = async (force) => {'), indexOfOrThrow(view, 'const _reRun = async (force) => {') + 2200);
    expect(fn).toMatch(/REPLACES your current results/);                 // the warning
    expect(fn).toMatch(/saveProjectToFile\(false\)/);                    // saves if the user opts in
    expect(fn).toMatch(/pdf_audit\.rescan_save_first/);
    expect(fn).toMatch(/await askPdfConfirmation/);
    expect(fn).toMatch(/alternativeLabel:[^\n]*rescan_without_save/);
    // the safe-default alert dialog must gate the destructive fixAndVerifyPdf (return on cancel)
    expect(fn).toMatch(/if \(!_rescanDecision\) return;/);
    expect(fn).not.toContain('window.confirm(');
  });
  it('the issue-resolution subheading is state-aware (no-remaining affirmative + new-issues honesty)', () => {
    expect(view).toMatch(/pdf_audit\.resolution\.all_clean/);            // "All N resolved — none remaining"
    expect(view).toMatch(/pdf_audit\.resolution\.all_resolved_new/);     // "All resolved · M new introduced"
    expect(view).toMatch(/s\.persistedCount === 0 && s\.introducedCount === 0/);
  });
});

describe('Auto-fix loop: a PARTIAL audit does not count as "target met" (do not stop early on incomplete coverage)', () => {
  it('the loop entry gate keeps going when the audit was partial (mirrors the per-pass !_rePartial break)', () => {
    // The partial check now rides the same usability guard the rest of the
    // pipeline uses (_initialAiUsable, which requires a finite score AND known
    // counts) instead of trusting a _partialAudit flag the model may not set.
    expect(dp).toMatch(/const _auditPartial = !_initialAiUsable;/);
    // Carry incomplete AI coverage and unresolved manual-review evidence through
    // both halves; neither may masquerade as "target met".
    // Reformatted across lines, and the trigger broadened: _initialEvidenceIncomplete
    // now gates BOTH clauses, so a run whose evidence never completed still
    // enters the fix loop instead of being treated as nothing-to-do.
    expect(dp).toMatch(/if \(maxFixPasses > 0\s*\n\s*&& \(_totalIssues > 0 \|\| _initialEvidenceIncomplete \|\| _auditReviewRequired \|\| \(_initialThreeEngine\.reviewCount \|\| 0\) > 0\)\s*\n\s*&& \(_initialEvidenceIncomplete \|\| bestAxeViolations > 0 \|\| bestEaFailures > 0 \|\| bestAiScore < _targetScore \|\| _auditReviewRequired \|\| \(_initialThreeEngine\.reviewCount \|\| 0\) > 0\)\)/);
  });
});

describe('Reliability honesty (2026-06-23): no "excellent agreement" on degenerate all-0 / single-pass scores', () => {
  it('the triangulator flags degenerate agreement and downgrades the classification', () => {
    // all passes pinned at the deduction floor (0,0,0,0,0) → SD 0 → icc 1 would have read "excellent"
    expect(dp).toMatch(/const _reliabilityDegenerate = n < 2 \|\| scores\.every\(s => s === 0\)/);
    expect(dp).toMatch(/reliability: _reliabilityDegenerate \? 'n\/a' :/);
    expect(dp).toMatch(/reliabilityDegenerate: _reliabilityDegenerate/);
  });
  it('both report blocks show n/a + a note for the degenerate case (not a number next to "n/a")', () => {
    expect(dp).toMatch(/\$\{ar\.reliabilityDegenerate \? 'n\/a' : \(ar\.icc \?\? 'n\/a'\)\}/);   // Score Stability section
    expect(dp).toMatch(/\$\{audit\.reliabilityDegenerate \? 'N\/A' : esc\(audit\.icc \?\? 'N\/A'\)\}/); // meta-card report (esc() since 674ad195a5)
    // Floored-unanimous copy (2026-07-05, maintainer): a real 0 on an image-only scan is a unanimous
    // deduction-grounded verdict, NOT a degraded measurement — the note must not discredit the score
    // (the old "not meaningful … re-run without throttling" framing did). Only the variance-based
    // index is undefined at the boundary; the copy says exactly that.
    expect(dp).toMatch(/unanimous verdict<\/strong> on the document's pre-remediation accessibility, not a scoring artifact/);
    expect(dp).toMatch(/Only one scoring pass returned, so there is no cross-pass comparison to report/);
    expect(dp).not.toMatch(/Re-run \(ideally without throttling\) for a non-degraded comparison/);
  });
  it('the live UI verdict no longer says "Excellent agreement" when scores are degenerate', () => {
    expect(view).toMatch(/pdfAuditResult\.reliabilityDegenerate\s*\n?\s*\?\s*\(pdfAuditResult\.auditorCount < 2/);
    expect(view).toMatch(/Unanimous at the floor/);
    // the icc value renders n/a (not the misleading 1) when degenerate
    expect(view).toMatch(/pdfAuditResult\.reliabilityDegenerate \? 'n\/a' : pdfAuditResult\.icc/);
  });
});

describe('H-8: Load Project resets per-document holdovers (no cross-document state bleed)', () => {
  it('the results-screen loader clears the palette snapshot ref + the other per-doc state before continuing', () => {
    const _s = view.indexOf('// H-8 (audit 2026-06-23): the component never remounts on Load Project');
    // Harness repair (2026-07-09): M12 added the PDF/UA badge clears inside the block — widened.
    const h = view.slice(_s, _s + 2600);
    expect(h).toMatch(/_paletteSnapshotRef\.current = null;/);   // the dangerous one — stale snapshot drove the doc-A-over-doc-B Revert
    // Clearing through the selector is stronger than mutating the bytes ref directly:
    // it also advances the artifact/validator generations so in-flight work cannot commit.
    expect(h).toMatch(/_selectTaggedArtifact\(null\);/);
    expect(h).toMatch(/setAppliedPalette\(null\);/);
    expect(h).toMatch(/_setIssueEdit\(\{\}\);/);
    expect(h).toMatch(/setRestyleProposals\(null\);/);
    expect(h).toMatch(/setTagOutline\(null\);/);
  });
});
