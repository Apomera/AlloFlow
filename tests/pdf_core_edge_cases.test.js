import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Core = require('../desktop/mcp/remediation_pdf_core.cjs');

describe('remediation_pdf_core proactive edge-case hardening', () => {
  it('strips PUA and control chars that trigger PDF/UA-2 .notdef failures', () => {
    const dirty = '<!DOCTYPE html><html lang="en"><head><title>Test</title></head><body><p>Hello\u0000 \uF0B7 World\uFFFD!</p></body></html>';
    const prepared = Core.prepareHtmlForChromiumPdf(dirty, { title: 'Test', lang: 'en' });
    expect(prepared.html).not.toMatch(/[\u0000\uF0B7\uFFFD]/);
    expect(prepared.html).toContain('<p>Hello  World!</p>');
  });

  it('injects print trailing-margin, thead, and thead link-contrast guards', () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>Table Doc</title></head><body><main><table><thead><tr><th><a href="https://example.org">Header</a></th></tr></thead><tbody><tr><td>Cell</td></tr></tbody></table></main></body></html>';
    const prepared = Core.prepareHtmlForChromiumPdf(html, { title: 'Table Doc', lang: 'en' });
    expect(prepared.html).toContain('thead th a{color:inherit;text-decoration:underline;}');
    expect(prepared.html).toContain('thead{display:table-row-group;}');
    expect(prepared.html).toContain('padding-bottom:0;margin-bottom:0;');
  });
});
