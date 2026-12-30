// (2026-12-10) A document whose read-aloud text says something its page does not print must not come back "ready".
// Three errors planted in the Rowe handbook's transcription (an added "not", two swapped times, an invented sentence)
// passed every check: the coverage check only sees LOST words, and the word-match link accepts a reworded passage.
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const V = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/mcp/remediation_verification.cjs'));
import { sliceBetween } from './helpers/anchored_slice.js';
const PIPE = readFileSync(resolve('doc_pipeline_source.jsx'), 'utf8');
const body = (start) => sliceBetween(PIPE, start, '\n}', { file: 'doc_pipeline_source.jsx' }) + '\n}';
const { diff, verdict } = new Function(body('var _alloReadingNotation = function') + '\n' + body('var _alloWordingFlat = function') + '\n' + body('var _alloWordingDifference = function') + '\n'
  + body('function _alloOcrTextLayerVerdict(') + '\n' + body('function _alloTaggedPdfDeliveryVerdict(')
  + '\nreturn { diff: _alloWordingDifference, verdict: _alloTaggedPdfDeliveryVerdict };')();

describe('what counts as different wording', () => {
  it.each([
    ['an added "not"', 'You are not expected to notify the school office.', 'You are expected to notify the school office.'],
    ['two swapped times', 'In class by 9:00 am for a 8:55 am start.', 'In class by 8:55 am for a 9:00 am start.'],
    ['an invented sentence', 'Call the office. Families may skip this step on Fridays.', 'Call the office.'],
    ['a swapped name', 'Jane Martin, Principal', 'Jane Morton, Principal'],
    ['a moved decimal point', 'A fee of $1.50 applies', 'A fee of $15.0 applies'],
    ['a percent sign for a dollar sign', 'A late fee of 5% applies', 'A late fee of $5 applies'],
    ['a moved minus', 'At dawn 5 degrees. Later -3 degrees.', 'At dawn -5 degrees. Later 3 degrees.'],
    ['a sign in a table', '5', '−5'],
    ['an added minus', 'Measure −2.5 m', 'Measure 2.5 m'],
    ['a changed operator', 'x ≥ 2', 'x ≤ 2'],
    ['a flattened exponent', 'x2', 'x²'],
    ['a misplaced chemical subscript', 'H2O', 'H₂O'],
    ['a wrong decimal comma', 'Rate −2,5', 'Rate −25'],
    ['a missing leading decimal', 'Use 5 mg', 'Use .5 mg'],
    ['a negative balance', 'Balance $5', 'Balance −$5'],
    ['a mixed number', '11/2', '1½'],
    ['a flattened fraction', '12', '½'],
    ['a moved minus in RTL text', 'حرارة ٥ ثم −٣', 'حرارة −٥ ثم ٣'],
  ])('%s', (_n, spoken, printed) => { expect(diff(spoken, printed)).toMatchObject({ orderOnly: false }); });

  it.each([
    ['split ligatures and case', 'The full benefits of office hours', 'the full bene fi ts of of fi ce hours'],
    ['a word broken at a line end', 'Regular attendance matters', ['Regular atten-', 'dance matters']],
    ['a phone number broken at a line end', 'Call 207-555-0142', ['Call 207-', '555-0142']],
    ['a time drawn in two pieces', 'At 8:55 am', ['At 8:', '55 am']],
    ['a split minus', 'At -5 degrees', ['At −', '5 degrees']],
    ['a power written in text', 'x^12', 'x¹²'],
    ['an equivalent operator', 'x >= 2', 'x ≥ 2'],
    ['a signed decimal', 'Rate −.25', 'Rate -.25'],
    ['a leading zero', 'Use 0.5 mg', 'Use .5 mg'],
    ['a spaced balance', 'Balance $−5', 'Balance − $ 5'],
    ['a fraction slash', '1 / 2', '½'],
    ['a mixed number written out', '1 1/2', '1½'],
    ['dashes, quotes and commas', 'Open 9-3, \u201cdaily\u201d', 'Open 9\u20133 "daily"'],
    ['Arabic vowel marks', '\u0645\u0630\u0647\u0644\u0627', '\u0645\u0630\u0647\u0644\u0627\u064B'],
  ])('not %s', (_n, spoken, printed) => { expect(diff(spoken, printed)).toBeNull(); });

  it('a list item may leave out its printed marker, and a link may show its printed address', () => {
    expect(diff('Bring a lunch', 'b. Bring a lunch', { listItem: true })).toBeNull();
    expect(diff('Bring a lunch', 'b. Bring a lunch')).not.toBeNull();
    expect(diff('Our website', 'https://example.org', { alsoSpoken: 'https://example.org' })).toBeNull();
  });
  it('a form cell may read a line label in full, but not a wrong one or a wrong amount', () => {
    expect(diff('3c', 'c', { cell: true })).toBeNull();
    expect(diff('1a', '1 a 1a', { cell: true })).toBeNull();
    expect(diff('Taxable interest', 'b Taxable interest . . . .', { cell: true })).toBeNull();
    expect(diff('3c', 'd', { cell: true })).not.toBeNull();
    expect(diff('12', '3 12', { cell: true })).not.toBeNull();
    expect(diff('$1,500', '$1,600', { cell: true })).not.toBeNull();
  });
  it('shows both versions, cut to the part that differs', () => {
    const d = diff('Parents and legal guardians of every student are always responsible. You are not expected to notify the office today or any other day.', 'Parents and legal guardians of every student are always responsible. You are expected to notify the office today or any other day.');
    expect(d.spoken).toContain('are not expected');
    expect(d.printed).toContain('are expected');
    expect(d.spoken).not.toContain('guardians');
    expect(d.spoken.startsWith('\u2026') && d.spoken.endsWith('\u2026')).toBe(true);
  });
  it('a long passage changed at both ends shows both ends', () => {
    const mid = 'the school day runs as usual for every grade and every family is welcome to visit '.repeat(8);
    const d = diff('You are not asked to call. ' + mid + 'Families may skip Fridays.', 'You are asked to call. ' + mid + 'Thank you.');
    expect(d.spoken).toContain('are not asked');
    expect(d.spoken).toContain('Families may skip Fridays.');
    expect(d.spoken.length).toBeLessThan(400);
  });
  it('a right-to-left line whose words only changed order is marked, since such lines extract out of order', () => {
    expect(diff('\u0627\u0644\u0645\u062F\u0631\u0633\u0629 2026', '2026 \u0627\u0644\u0645\u062F\u0631\u0633\u0629')).toMatchObject({ orderOnly: true });
    expect(diff('2026 school', 'school 2026')).toMatchObject({ orderOnly: false });
  });
});

describe('the delivery verdict', () => {
  const made = (summary, over = {}) => ({ roundTrip: { ok: true }, postExportValidator: { summary: { overall: 'PASS' } }, summary, ...over });
  const W = [{ page: 4, printed: 'by 8:55 am', spoken: 'by 9:00 am' }];
  it('is not "verified" with different wording, and says both versions', () => {
    const v = verdict(made({ wordingDifferences: W, wordingDifferenceCount: 1 }));
    expect(v).toMatchObject({ ok: false, code: 'wording-differs' });
    expect(v.reason).toContain('page 4 prints "by 8:55 am", read aloud as "by 9:00 am"');
  });
  it('an earlier failure keeps its own name; no differences is verified; a check that could not finish is not', () => {
    expect(verdict(made({ wordingDifferences: W }, { roundTrip: { ok: false, checks: [] } })).code).toBe('roundtrip-failed');
    expect(verdict(made({ wordingDifferences: [], wordingDifferenceCount: 0 })).code).toBe('verified');
    expect(verdict(made({ wordingCheckFailed: true })).code).toBe('wording-unchecked');
  });
});

const CODE = 'wording_requires_review', LINE = 'Wording that differs from the original requires review';
const DIFFS = [{ page: 4, printed: 'You are expected', spoken: 'You are not expected' }, { page: null, printed: '', spoken: 'Families may skip this step.' }];
const PDF = { sha256: 'c'.repeat(64), bytes: 9, delivery: { ok: true, code: 'verified' }, exportMode: 'original_layout', readingNotes: [], pdfUa: { status: 'passed', profile: 'ua1' } };
const COV = { status: 'matched', reviewRequired: false, missingTokens: 0, tokenRecall: 1, missingWords: [], extraction: { pageErrorCount: 0 }, sourceSha256: 'a'.repeat(64), htmlSha256: 'b'.repeat(64) };
const MISSING = { ...COV, status: 'review_required', reviewRequired: true, missingTokens: 1, tokenRecall: 0.99, missingWords: [{ word: 'x', count: 1 }], extraction: {} };
const report = (over = {}) => {
  const s = { taggedPdfError: CODE, files: { heldTaggedPdf: 'C:/o/rowe-tagged-held-for-review.pdf' }, heldTaggedPdf: PDF, fidelityNotes: [], contentCoverage: COV,
    wordingDifferences: DIFFS, wordingDifferenceCount: 2, verdict: { level: 'review', reviewCount: 1, cautionCount: 0 }, verdictReasons: { review: [LINE], cautions: [] }, verificationState: 'complete', ...over };
  s.coverageRelease = V.coverageReleaseStatus(s);
  return s;
};

describe('who can release it', () => {
  it('a person, shown every pair', () => {
    expect(report().coverageRelease).toMatchObject({ eligible: true, wordingToConfirm: DIFFS });
    expect(report().coverageRelease.message).toMatch(/must be fixed, not released/);
  });
  it.each([
    ['not-held', { wordingDifferences: [], wordingDifferenceCount: 0 }],
    ['wording-not-all-listed', { wordingDifferenceCount: 60 }],
    ['held-pdf-not-validated', { heldTaggedPdf: { ...PDF, pdfUa: { status: 'failed' } } }],
    ['no-held-pdf', { heldTaggedPdf: undefined, files: {} }],
  ])('not when %s', (code, over) => { expect(report(over).coverageRelease).toMatchObject({ eligible: false, code }); });
  it('the code changes with any passage, and a hold without wording keeps the code it had', () => {
    const fp = report().coverageRelease.fingerprint;
    expect(report({ wordingDifferences: [DIFFS[0], { ...DIFFS[1], spoken: 'Other.' }] }).coverageRelease.fingerprint).not.toBe(fp);
    expect(V.coverageReleaseFingerprint(COV, [], [])).toBe(V.coverageReleaseFingerprint(COV, []));
  });
  it('a missing-word hold with different wording beside it asks for both', () => {
    const st = report({ taggedPdfError: 'content_coverage_requires_review', contentCoverage: MISSING }).coverageRelease;
    expect(st).toMatchObject({ eligible: true, wordsToConfirm: [{ word: 'x', count: 1 }], wordingToConfirm: DIFFS });
    expect(st.message).toMatch(/every listed passage.*every listed word/);
    expect(report({ taggedPdfError: 'content_coverage_requires_review', contentCoverage: MISSING, wordingDifferenceCount: 60 }).coverageRelease.eligible).toBe(false);
  });
});

describe('what the report says', () => {
  it('names the pairs, the waiting file and the way out', () => {
    const s = report(), out = V.explainDelivery(s);
    expect(out.headline).toBe('A tagged PDF was made but is held until a person checks the wording listed below. What to do is below.');
    expect(out.items[0]).toMatchObject({ code: CODE });
    expect(out.items[0].detail).toBe('Reworded: page 4 prints "You are expected", read aloud as "You are not expected"; added, printed on no page: "Families may skip this step."');
    expect(out.items[0].nextStep).toContain('rowe-tagged-held-for-review.pdf');
    expect(out.items[0].nextStep).toContain(s.coverageRelease.fingerprint);
    expect(out.items[0].nextStep).toContain('Once a person confirms every passage is right');
    expect(out.needsAPerson).toEqual([]);
  });
  it('never cuts a pair: a hidden difference cannot be checked', () => {
    const long = { page: 2, printed: 'Call us. ' + 'word '.repeat(50), spoken: 'Call us. ' + 'word '.repeat(50) + 'Families may skip Fridays.' };
    const out = V.explainDelivery(report({ wordingDifferences: [DIFFS[0], long], wordingDifferenceCount: 2 }));
    expect(out.items[0].detail).toContain('Families may skip Fridays.');
  });
  it('under a missing-word hold the pairs are still shown, and the next step names them', () => {
    const out = V.explainDelivery(report({ taggedPdfError: 'content_coverage_requires_review', contentCoverage: MISSING, verdictReasons: { review: ['Source content coverage requires review', LINE], cautions: [] } }));
    expect(out.needsAPerson.join(' ')).toContain('You are not expected');
    expect(out.items[0].nextStep).toContain('every reworded passage above is right');
  });
  it('after release: the line is gone, the pairs and the name stay on the record', () => {
    const r = V.applyCoverageRelease(report(), { confirmedBy: 'Ms. Rivera', at: '2026-12-10T15:00:00.000Z', taggedPdfPath: 'C:/o/rowe-tagged.pdf' });
    expect(r.taggedPdfError).toBeUndefined();
    expect(r.verdict).toMatchObject({ level: 'caution', reviewCount: 0 });
    expect(r.verdictReasons.review).toEqual([]);
    expect(r.contentCoverage.personConfirmation.wordingDifferences).toEqual(DIFFS);
    expect(r.verdictReasons.cautions[0]).toMatch(/Ms\. Rivera.*2 passages worded differently/);
    expect(r.deliveryExplanation.headline).toContain('including the reworded passages');
  });
  it('the list from the run page is bounded and cleaned, and a longer list says how long', () => {
    expect(V.normalizeWordingDifferences({})).toEqual({});
    const many = Array.from({ length: 70 }, (_, i) => ({ page: i + 1, printed: 'a\u0000b', spoken: 'x'.repeat(900) }));
    const n = V.normalizeWordingDifferences({ wordingDifferences: many });
    expect(n.wordingDifferences).toHaveLength(40);
    expect(n.wordingDifferenceCount).toBe(70);
    expect(n.wordingDifferences[0].spoken).toHaveLength(400);
    expect(n.wordingDifferences[0].printed).toBe('a b');
  });
});

describe('Part 5 (Rowe handbook): fact flags, human wording correction, and review sign-off', () => {
  const F = createRequire(import.meta.url)(resolve(process.cwd(), 'desktop/mcp/fact_review_core.cjs'));
  const ROWE_HTML = [
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Amanda C. Rowe Elementary School Family Handbook 2025-26</title></head>',
    '<body><main id="main-content">',
    '<h1>Amanda C. Rowe Elementary School Family Handbook 2025-26</h1>',
    '<p>23 Orono Road, Portland, ME 04032</p>',
    '<figure><figcaption>School contact details shown as a picture: 23 Orono Road, Portland, ME 04102. Phone: (207) 874-8205.</figcaption></figure>',
    '<h2>Attendance</h2>',
    '<p>Your child should be in their classroom by 8:55 am for a 9:00 am start.</p>',
    '<h2>Special Education</h2>',
    '<p>Students eligible for special education services are supported through special education evaluations and an IEP team.</p>',
    '</main>',
    '<footer role="contentinfo"><p>Prepared with AlloFlow accessibility tools on December 10, 2026. Original file: rowe-family-handbook-2025-26.pdf.</p></footer>',
    '</body></html>',
  ].join('\n');
  const parseDoc = (html) => new DOMParser().parseFromString(html, 'text/html');

  it('validates the real Rowe cover ZIP contradiction (04032 vs 04102) and applies a fail-safe privacy gate', () => {
    const doc = parseDoc(ROWE_HTML);
    const prose = F.extractVisibleProse(doc);
    const sens = F.classifyFactCheckSensitivity(prose);
    expect(sens.sensitive).toBe(true);
    expect(sens.webSearchAllowed).toBe(false);
    expect(sens.reasons).toContain('special-ed-eval');

    const { flags, dropped } = F.validateFactFlags(prose, [{
      quote: '23 Orono Road, Portland, ME 04032',
      basis: 'inside-document',
      reason: 'The cover address prints ZIP 04032, while the contact graphic on the same page prints ZIP 04102.',
      otherQuote: '23 Orono Road, Portland, ME 04102',
      suggestion: '23 Orono Road, Portland, ME 04102',
    }]);
    expect(dropped).toEqual([]);
    expect(flags).toHaveLength(1);
    expect(flags[0]).toMatchObject({
      basis: 'inside-document',
      label: 'Conflicts with another part of this document',
      canApply: true,
      suggestion: '23 Orono Road, Portland, ME 04102',
    });
    expect(flags[0].fingerprint).toMatch(/^[a-f0-9]{16}$/);
  });

  it('marks prior human sign-off changed-since-review after a wording fix and restores current status after re-signing', () => {
    const doc = parseDoc(ROWE_HTML);
    const prose = F.extractVisibleProse(doc);
    const { flags } = F.validateFactFlags(prose, [{
      quote: '23 Orono Road, Portland, ME 04032',
      basis: 'inside-document',
      reason: 'Cover ZIP 04032 disagrees with contact graphic ZIP 04102.',
      otherQuote: '23 Orono Road, Portland, ME 04102',
      suggestion: '23 Orono Road, Portland, ME 04102',
    }]);

    expect(F.markReviewed(doc, { reviewerName: 'PPS Communications', reviewedDate: new Date(2026, 11, 13) }).ok).toBe(true);
    expect(F.checkReviewed(doc)).toBe('current');

    const fixed = F.applySuggestion(doc.querySelector('main'), flags[0]);
    expect(fixed.ok).toBe(true);
    expect(doc.querySelector('main').textContent).toContain('23 Orono Road, Portland, ME 04102');
    expect(doc.querySelector('main').textContent).not.toContain('04032');
    expect(F.checkReviewed(doc)).toBe('changed-since-review');

    expect(F.markReviewed(doc, { reviewerName: 'PPS Communications', reviewedDate: new Date(2026, 11, 13), correctionsApplied: 1 }).ok).toBe(true);
    expect(F.checkReviewed(doc)).toBe('current');

    const footerText = doc.querySelector('footer[role="contentinfo"]').textContent;
    expect(footerText).toContain('Reviewed by a person (PPS Communications)');
    expect(footerText).toContain('1 wording correction was made during review.');
    expect(footerText.toLowerCase()).not.toMatch(/\b(verified|fact-checked|accurate|compliant|approved|certified)\b/);
  });
});
