import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const require = createRequire(import.meta.url);
const { auditAltTextPillar } = require('../desktop/mcp/remediation_comprehensive_qa.cjs');
const { analyzeAccessibilityTree } = require('../desktop/mcp/accessibility_tree_speech_dryrun.cjs');
const { imageReview, applyImageHold, CODE, pdfDraftLabels, retryDraftImages } = require('../desktop/mcp/remediation_image_review.cjs');
const { coverageReleaseStatus } = require('../desktop/mcp/remediation_verification.cjs');
const { exportAccessibleBundle } = require('../desktop/mcp/remediation_bundle_export.cjs');

const alt = 'Embedded visual graphic from source document section 8 (50x50 pixels) — draft alt text awaiting human review';
const caption = 'Figure 9: Visual extracted from original PDF (item on sheet 8; draft alt text requires human review before publication).';
const example = '<figure><img alt="' + alt + '"><figcaption>' + caption + '</figcaption></figure>';
let dir;
afterEach(() => {
  if (dir && path.dirname(dir) === path.resolve(os.tmpdir()) && path.basename(dir).startsWith('allo-images-')) {
    fs.rmSync(dir, { recursive: true, force: true });
    dir = null;
  }
});

describe('image text that is still under review', () => {
  it('finds the original PPS templates in both fields, including a caption on a decorative image', () => {
    const qa = auditAltTextPillar(example.repeat(12));
    expect(qa.status).toBe('needs_fix');
    expect(qa.metrics).toMatchObject({ totalImages: 12, draftAlternatives: 12, draftCaptions: 12 });
    expect(qa.findings).toHaveLength(24);
    expect(imageReview('<img alt=""><figcaption>' + caption + '</figcaption>')).toMatchObject({ alternatives: 0, captions: 1 });
    const speech = analyzeAccessibilityTree([{ nodeId: '1', role: { value: 'image' }, name: { value: alt } }]);
    expect(speech.findings).toContainEqual(expect.objectContaining({ severity: 'fail', code: 'draft-alt-placeholder' }));
  });

  it.each([
    'Visual recovered from original PDF — verify meaning and alt text during human review.',
    'Visual 1 from original document (184×96 px). Draft alt text requires human review against the source PDF.',
    'Draft source visual 9 (requires human alt-text verification before publishing).',
    'Embedded image from source DOCX (draft — human alt-text verification required)',
    'Draft alt text from source cover illustration (image1.png) — human review required.',
    'Draft visual 2 (embedded graphic) from source page 4 — human description & alt-text review required.',
    'Visual 11 from source page 8 (draft alt text; confirm chart/photo description during human review).',
    'Extracted visual 11 from source PDF (human description review required before publication).',
    'Draft&nbsp;alt&#32;text awaiting human review',
    'Source visual 2 extracted from document (draft — human alt-text review required)',
  ])('detects inherited wording %s', value => {
    expect(imageReview('<img src="x" alt="' + value + '">')?.alternatives).toBe(1);
  });

  it('checks accessible names and figure metadata, without reading scripts or turning empty alt into missing alt', () => {
    expect(imageReview('<svg><title>' + alt + '</title></svg>')?.alternatives).toBe(1);
    expect(imageReview('<figure data-allo-alt="' + alt + '"></figure>')?.alternatives).toBe(1);
    expect(imageReview('<div role="img" aria-labelledby="caption"></div><p id="caption">' + alt + '</p>')?.alternatives).toBe(1);
    expect(imageReview('<figcaption>Draft <b>alt</b> text awaiting human review</figcaption>')?.captions).toBe(1);
    expect(imageReview('<p>' + caption + '</p><!--' + example + '--><template>' + example + '</template><script>' + example + '</script>')).toBeNull();
    expect(auditAltTextPillar('<img alt=""><img alt="PPS Major Behavior Response Draft showing six categories.">').status).toBe('pass');
    expect(auditAltTextPillar('<img data-allo-alt="Useful">').findings[0].code).toBe('missing-alt-attribute');
    expect(auditAltTextPillar('<img alt="Figure 12">').status).toBe('needs_fix');
    expect(imageReview('<img alt="People review the draft school budget during a public meeting.">')).toBeNull();
  });

  it('holds legacy figure headings without assuming every empty alt is decorative or wrong', () => {
    const h = '<h2>Recovered Visuals from Source PDF (Draft — Human Alt-Text Review Required)</h2>';
    const fragment = h + '<img alt="">';
    expect(imageReview(h)).toBeNull();
    expect(imageReview('<h2>Source PDF</h2><img alt="">')).toBeNull();
    expect(imageReview(fragment)).toMatchObject({ alternatives: 0, captions: 0, locations: [{ field: 'heading', index: 1 }] });
    expect(auditAltTextPillar(fragment).findings[0].code).toBe('draft-figure-section');
  });

  it('finds literal, escaped and UTF-16BE PDF alt values without counting document prose', () => {
    const hex = Buffer.from('\uFEFF' + alt, 'utf16le').swap16().toString('hex');
    expect(pdfDraftLabels('/Alt <' + hex + '> /Alt (' + alt + ')')).toBe(2);
    expect(pdfDraftLabels(String.raw`/Alt (Draft\040alt text awaiting human review.)`)).toBe(1);
    expect(pdfDraftLabels('/Alt (Staff share weekly schedules.) /Title (' + alt + ')')).toBe(0);
  });

  it('retries only eligible embedded placeholders and keeps skipped, authored and decorative images intact', async () => {
    const tag = (text, extra = '') => '<img src="data:image/png;base64,AAAA" data-allo-kind="photo" alt="' + text + '"' + extra + '>';
    const original = '<figure>' + tag(alt) + '<figcaption>' + caption + '</figcaption></figure>' +
      tag('Teacher entering a weekly schedule.') + tag(alt, ' role="presentation"') + tag(alt) +
      tag('School days. Draft alt text awaiting human review.') + '<img src="external.jpg" alt="' + alt + '">';
    const { JSDOM } = require('jsdom');
    const retry = await retryDraftImages(original, async text => {
      const doc = new JSDOM(text).window.document;
      const images = [...doc.querySelectorAll('img:not([data-allo-kind])')];
      expect(images).toHaveLength(2);
      images[0].alt = 'Laptop with a weekly calendar.';
      images[1].alt = '';
      return { html: doc.documentElement.outerHTML };
    });
    expect(retry.imageRetry).toEqual({ candidates: 2, descriptionsAdded: 1 });
    expect(retry.html).toContain(caption);
    expect(retry.html).not.toMatch(/data-allo-retry|preserve|needs description/);
    const images = [...JSDOM.fragment(retry.html).querySelectorAll('img')];
    expect(images.map(im => im.alt)).toEqual(['Laptop with a weekly calendar.', 'Teacher entering a weekly schedule.', alt, alt,
      'School days. Draft alt text awaiting human review.', alt]);
    expect((await retryDraftImages(original, async text => ({ html: text }))).html).toBe(original);
    expect((await retryDraftImages(example, async text => ({ html: text }))).html).toBe(example);
    await expect(retryDraftImages(original, async () => ({ html: '<p>Lost images</p>' }))).rejects.toThrow(/identities/);
  });

  it('holds delivery without losing independent safety findings or allowing a coverage release', () => {
    const result = applyImageHold({ accessibleHtml: example, taggedPdfB64: 'example', taggedPdfHeld: { b64: 'example' } });
    expect(result.taggedPdfB64).toBeNull();
    expect(result.taggedPdfHeld).toBeUndefined();
    expect(result.taggedPdfError).toBe(CODE);
    expect(result.verdict.level).toBe('review');
    const old = applyImageHold({ taggedPdfError: 'content_coverage_requires_review', contentCoverage: {}, taggedPdfHeld: { b64: 'held' } }, example);
    expect(old.taggedPdfError).toBe('content_coverage_requires_review');
    expect(coverageReleaseStatus(old)).toMatchObject({ eligible: false, code: CODE });
    expect(applyImageHold({ taggedPdfError: 'active_content_requires_review' }, example).taggedPdfError).toBe('active_content_requires_review');
    const clean = { accessibleHtml: '<img alt="Staff enter their weekly schedules on a laptop.">', taggedPdfB64: 'clean' };
    expect(applyImageHold(clean)).toEqual(clean);
  });

  it('requires review even when a PDF has bound, passing technical evidence', async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-images-'));
    const htmlPath = path.join(dir, 'original.html');
    fs.writeFileSync(htmlPath, '<html lang="en"><body>' + example + '</body></html>');
    const { manifest } = await exportAccessibleBundle({ htmlPath, stem: 'board', formats: ['html', 'large_print', 'pdfua2'],
      pdfRenderer: async () => ({ bytes: Buffer.from('%PDF-2.0\nTest fixture\n%%EOF') }),
      pdfValidator: async p => ({
        inputSha256: createHash('sha256').update(fs.readFileSync(p)).digest('hex'), inputBytes: fs.statSync(p).size,
        validator: 'veraPDF CLI', profile: 'ua2', compliant: true, passedChecks: 50, failedChecks: 0, failedRuleCount: 0, failedRules: [],
      }),
    });
    expect(manifest.artifacts.pdfua2.verification.status).toBe('passed');
    expect(manifest.artifacts.pdfua2.path).toMatch(/review-required\.pdf$/);
    expect(fs.existsSync(path.join(dir, 'board_UA2.pdf'))).toBe(false);
    expect(manifest.imageReview).toMatchObject({ alternatives: 1, captions: 1 });
    expect(Object.values(manifest.artifacts).every(a => a.reviewRequired)).toBe(true);
  });
});
