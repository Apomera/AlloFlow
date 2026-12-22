/**
 * Wave 26: PDF/UA-2 Chromium preparation hardening tests
 * Covers decorative alt="" <figure> unwrapping (ISO 14289-2 8.2.5.28.2),
 * print border-sliver CSS suppression (ISO 14289-2 8.2.2), and balanced
 * role="note" / .allo-unsigned-banner inline wrapping (ISO 32005 Table 5 Document-Span).
 */
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');

const PNG_1PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

describe('Wave 26: remediation_pdf_core.cjs PDF/UA-2 prep hardening', () => {
  it('unwraps decorative alt="" <figure> wrappers while preserving captions and meaningful figures', () => {
    const html = [
      '<figure id="seal-3" class="school-seal">',
      `  <img src="${PNG_1PX}" alt="">`,
      '  <figcaption class="cap">Deering High School letterhead seal</figcaption>',
      '</figure>',
      '<figure id="chart-1">',
      `  <img src="${PNG_1PX}" alt="Bar chart of FY26 budget allocations by fund">`,
      '  <figcaption>FY26 fund breakdown</figcaption>',
      '</figure>',
      '<figure id="mixed-1">',
      `  <img src="${PNG_1PX}" alt="">`,
      `  <img src="${PNG_1PX}" alt="Meaningful overlay diagram">`,
      '</figure>',
      '<figure id="tbl-fig">',
      `  <img src="${PNG_1PX}" alt="">`,
      '  <table><tr><th scope="col">A</th></tr><tr><td>1</td></tr></table>',
      '</figure>',
    ].join('\n');

    const out = PdfCore.unwrapDecorativeFiguresForPdfUa(html);
    // Decorative seal #seal-3 unwrapped, caption preserved as <p>, role/aria-hidden added
    expect(out).toContain('class="school-seal allo-decorative-figure-block"');
    expect(out).toContain('role="presentation"');
    expect(out).toContain('aria-hidden="true"');
    expect(out).toContain('<p class="cap allo-decorative-caption">Deering High School letterhead seal</p>');
    // Meaningful, mixed, and table-containing figures stay <figure>
    expect(out).toContain('<figure id="chart-1">');
    expect(out).toContain('<figure id="mixed-1">');
    expect(out).toContain('<figure id="tbl-fig">');
    // Idempotent
    expect(PdfCore.unwrapDecorativeFiguresForPdfUa(out)).toBe(out);
  });

  it('wraps bare inline content inside nested role="note" and .allo-unsigned-banner divs without breaking wrapped banners', () => {
    const html = [
      '<div class="page-wrap">',
      '  <div class="allo-unsigned-banner" role="note"><strong>Unsigned draft:</strong> verify <code>01_ORIGINAL.pdf</code> before publishing.</div>',
      '  <div role="note"><p>Already wrapped notice.</p></div>',
      '  <div class="note-box" role="note">Plain inline text note.</div>',
      '</div>',
    ].join('\n');

    const out = PdfCore.wrapBareNoteInlineContentForPdfUa(html);
    expect(out).toContain('<div class="allo-unsigned-banner" role="note"><p style="margin:0"><strong>Unsigned draft:</strong> verify <code>01_ORIGINAL.pdf</code> before publishing.</p></div>');
    expect(out).toContain('<div role="note"><p>Already wrapped notice.</p></div>');
    expect(out).toContain('<div class="note-box" role="note"><p style="margin:0">Plain inline text note.</p></div>');
    // Idempotent
    expect(PdfCore.wrapBareNoteInlineContentForPdfUa(out)).toBe(out);
  });

  it('wires all 3 guards idempotently into prepareHtmlForChromiumPdf while keeping unsigned banner text visible', () => {
    const raw = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Wave 26 Prep</title></head><body>',
      '<div class="outer"><div class="allo-unsigned-banner" role="note"><strong>Draft:</strong> human QA required.</div></div>',
      `<figure><img src="${PNG_1PX}" alt=""><figcaption>Repeated ship seal</figcaption></figure>`,
      `<figure><img src="${PNG_1PX}" alt="Budget pie chart"><figcaption>FY26 Budget</figcaption></figure>`,
      '</body></html>',
    ].join('\n');

    const once = PdfCore.prepareHtmlForChromiumPdf(raw, { title: 'Wave 26 Prep', lang: 'en' }).html;
    expect(once).toContain('data-allo-print-border-sliver-guard="1"');
    expect(once).toContain('border-color:transparent!important');
    expect(once).toContain('max-height:7.2in');
    // Unsigned banner stays visible in print (not display:none) with dark contrast text
    const guardMatch = once.match(/<style data-allo-print-border-sliver-guard="1">([\s\S]*?)<\/style>/);
    expect(guardMatch).toBeTruthy();
    expect(guardMatch[1]).not.toContain('display:none');
    expect(guardMatch[1]).toContain('color:#0f172a!important');
    // Both HTML transforms ran
    expect(once).toContain('<p style="margin:0"><strong>Draft:</strong> human QA required.</p>');
    expect(once).toContain('class="allo-decorative-figure-block"');
    expect(once).toContain('alt="Budget pie chart"');
    // Idempotent second pass
    const twice = PdfCore.prepareHtmlForChromiumPdf(once, { title: 'Wave 26 Prep', lang: 'en' }).html;
    expect(twice).toBe(once);
  });
});
