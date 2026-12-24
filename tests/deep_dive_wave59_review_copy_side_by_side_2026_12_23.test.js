import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Sbs = require('../desktop/mcp/review_copy_side_by_side.cjs');

describe('Universal Editable + Side-by-Side Original PDF Review Copy (Wave 59)', () => {
  it('injects Edit & Sign toolbar, Side-by-Side PDF toggle, and clean frame-src CSP into a plain unsigned copy', () => {
    const plain = `<!DOCTYPE html><html lang="en"><head><meta http-equiv="Content-Security-Policy" content="default-src; img-src 'self' data:;'none';"><title>Budget Memo</title></head><body><a class="skip-link" href="#main">Skip</a><main id="main"><h1>Budget Memo</h1><p>Original text.</p></main></body></html>`;
    const res = Sbs.upgradeUnsignedReviewCopyHtml(plain, {
      originalPdfHref: '01_ORIGINAL_budget.pdf',
      baseName: 'budget_memo',
    });

    expect(res.changed).toBe(true);
    expect(res.addedEditSignBar).toBe(true);
    expect(res.hasSideBySidePdf).toBe(true);
    expect(res.html).toContain('id="allo-review-bar"');
    expect(res.html).toContain('id="allo-rv-edit-btn"');
    expect(res.html).toContain('id="allo-rv-save-btn"');
    expect(res.html).toContain('id="allo-rv-sbs-btn"');
    expect(res.html).toContain("hs==='#split'");
    expect(res.html).toContain('01_ORIGINAL_budget.pdf');
    expect(res.html).toContain("frame-src 'self'");
    expect(res.html).not.toContain("default-src; img-src");
  });

  it('upgrades an existing #allo-review-bar cleanly without duplicating bars or scripts (idempotent)', () => {
    const existing = `<!DOCTYPE html><html lang="en"><head><title>[REVIEW COPY] Report</title></head><body>
      <div id="allo-review-bar" data-allo-review-chrome="1"><div class="allo-rv-controls"><button id="allo-rv-edit-btn">Edit text</button></div></div>
      <main><h1>Report</h1><p>Body</p></main></body></html>`;
    const first = Sbs.upgradeUnsignedReviewCopyHtml(existing, { originalPdfHref: '01_ORIGINAL_report.pdf' });
    const second = Sbs.upgradeUnsignedReviewCopyHtml(first.html, { originalPdfHref: '01_ORIGINAL_report.pdf' });

    expect(first.addedEditSignBar).toBe(false);
    expect(first.hasSideBySidePdf).toBe(true);
    expect((second.html.match(/id="allo-review-bar"/g) || []).length).toBe(1);
    expect((second.html.match(/id="allo-rv-sbs-btn"/g) || []).length).toBe(1);
    expect((second.html.match(/data-allo-sbs-script="1"/g) || []).length).toBe(1);
  });

  it('blocks unsafe external or traversal PDF hrefs', () => {
    expect(Sbs.sanitizeSafeRelativePdfHref('https://evil.example/a.pdf')).toBe('');
    expect(Sbs.sanitizeSafeRelativePdfHref('../secret.pdf')).toBe('');
    expect(Sbs.sanitizeSafeRelativePdfHref('javascript:alert(1).pdf')).toBe('');
    expect(Sbs.sanitizeSafeRelativePdfHref('01_ORIGINAL_doc.pdf')).toBe('01_ORIGINAL_doc.pdf');
  });
});
