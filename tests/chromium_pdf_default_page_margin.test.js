import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const Core = require('../desktop/mcp/remediation_pdf_core.cjs');

// The tagged-PDF printer passes no margins to Chromium. A document with no @page rule (for example a
// template that zeroes .page-shell padding in @media print) printed with its text against the paper edge.
// It also keeps each heading with the text after it in print.
const MARKER = '<style data-allo-default-page-margin="1">@page{margin:0.5in;}thead th a{color:inherit;text-decoration:underline;}@media print{thead{display:table-row-group;}body,main,.page-shell,.doc-wrap,.container{padding-bottom:0;margin-bottom:0;}h1,h2,h3,h4,h5,h6{break-after:avoid;page-break-after:avoid;break-inside:avoid;page-break-inside:avoid;}[data-allo-low-vision-bar],[data-allo-lang-switcher],[data-allo-bilingual-review],[data-allo-bi-en-pane],[data-allo-review-chrome],#allo-lv-bar,#allo-reader-bar,#allo-reader-ruler{display:none!important;}}</style>';

describe('tagged PDF default page margin', () => {
  it('puts a 0.5in @page default first in <head> of a document that has none', () => {
    const html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>T</title>'
      + '<style>@media print { .page-shell { max-width: 100%; padding: 0; } }</style></head>'
      + '<body><main class="page-shell"><h1>T</h1><p>Body</p></main></body></html>';
    const out = Core.prepareHtmlForChromiumPdf(html, {}).html;
    const head = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(out)[1];
    expect(head.startsWith(MARKER)).toBe(true);
    expect(out.split('data-allo-default-page-margin').length).toBe(2);
  });

  it('keeps the document\'s own @page rule later, so it wins the cascade', () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>T</title>'
      + '<style>@page { margin: 1in 0.75in; }</style></head><body><p>Body</p></main></body></html>';
    const out = Core.prepareHtmlForChromiumPdf(html, {}).html;
    expect(out.indexOf(MARKER)).toBeGreaterThan(-1);
    expect(out.indexOf(MARKER)).toBeLessThan(out.indexOf('@page { margin: 1in 0.75in; }'));
  });

  it('adds the default to a bare fragment and only once when prepared twice', () => {
    const once = Core.prepareHtmlForChromiumPdf('<h1>T</h1><p>Body</p>', { title: 'T' }).html;
    const twice = Core.prepareHtmlForChromiumPdf(once, { title: 'T' }).html;
    expect(once).toContain(MARKER);
    expect(twice.split('data-allo-default-page-margin').length).toBe(2);
  });
});
