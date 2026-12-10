import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const source = readFileSync('view_pdf_audit_source.jsx', 'utf8');
const built = readFileSync('view_pdf_audit_module.js', 'utf8');
const deployed = readFileSync('desktop/web-app/public/view_pdf_audit_module.js', 'utf8');
const nativePromptPattern = /(?<![\w.])(?:window\.)?prompt\s*\(/;

describe('PDF audit text-entry dialogs', () => {
  it('routes all five native prompts through the hardened shared prompt', () => {
    expect(source).toContain('const promptForPdfText = React.useCallback(async');
    expect(source).toContain('const promptForPdfLink = React.useCallback');
    expect(source).not.toMatch(nativePromptPattern);
  });

  it('labels and bounds signature, template, and image-edit inputs', () => {
    expect(source).toContain('Sign audit trail');
    expect(source).toContain('Save accessible template');
    expect(source).toContain('Edit selected image');
    expect(source).toContain('multiline: true, maxLength: 1000');
    expect(source).toContain('if (promptedSigner === null) return;');
  });

  it('validates links and restores iframe selections for toolbar and keyboard entry', () => {
    expect(source).toContain('Only web (http/https), mailto:, tel:, and internal links are allowed.');
    expect(source.match(/getRangeAt\(0\)\.cloneRange\(\)/g) || []).toHaveLength(2);
    expect(source).toContain("doc.addEventListener('keydown', async function(e)");
  });

  it('keeps generated and deployed PDF-audit modules synchronized', () => {
    expect(built).toBe(deployed);
    expect(built).toContain('promptForPdfText');
    expect(built).not.toMatch(nativePromptPattern);
  });

  it('hardens PDF Audit link validation against control-char smuggling, async code copy fallback, popup-blocked report downloads, print/contrast a11y, and Screen Reader Simulator teardown', () => {
    // 1. Control-character stripping on promptForPdfLink + toolbar + Ctrl+K
    expect((source.match(/replace\(\/\[\\u0000-\\u001F\\u007F\]\+\/g,\s*''\)/g) || []).length).toBeGreaterThanOrEqual(3);
    expect(source).toContain('if (/^\\/\\//.test(candidate))');

    // 2. Async code copy button falls back to execCommand on rejection instead of falsely setting copied=true synchronously
    expect(source).toContain('const _finishCopy = (ok) => {');
    expect(source).toContain('const finalOk = ok || _fallbackCopy();');
    expect(source).not.toContain('Promise.resolve(win.navigator.clipboard.writeText(txt)).catch(() => {});\n                              copied = true;');

    // 3. Pop-up blocked Audit Report, Before/After Report, and Plain Language Summary fall back to HTML download instead of silently failing or lying
    expect(source).toContain('toasts.report_popup_blocked_downloaded');
    expect(source).toContain('toasts.summary_popup_blocked_downloaded');

    // 4. Plain Language Summary has type="button", @media print .no-print hide, <main> landmark, and AA footer contrast (#475569)
    expect(source).toContain('.no-print{display:none!important}');
    // e35c2905db: the inline onclick (blocked by the page's CSP) became a marked button wired by a listener.
    expect(source).toContain('<button type="button" class="no-print" data-pdf-summary-print-btn="true"');
    expect(source).toContain("win.document.querySelector('[data-pdf-summary-print-btn=\"true\"]'); if (sBtn) sBtn.addEventListener('click'");
    expect(source).toContain('color:#475569');

    // 5. Image review dialog exposes aria-modal="false" and closes on Escape
    expect(source).toContain('role="dialog" aria-modal="false" aria-label={__t(\'pdf_audit.imgreview.aria\'');

    // 6. Screen Reader Simulator stops audio on close/Escape and resets button state in finally
    expect(source).toContain('const closeSimulation = () => {');
    expect(source).toContain('id="sr-read-all" aria-pressed="false"');
    expect(source).toContain('if (closeSrBtn) closeSrBtn.onclick = closeSimulation;');
  });
});
