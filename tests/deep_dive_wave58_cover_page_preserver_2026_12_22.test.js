import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Core = require('../desktop/mcp/remediation_pdf_core.cjs');
const Masthead = require('../desktop/mcp/source_masthead_extractor.cjs');

describe('Smart Cover-Page & Vector-Artwork Preserver (Wave 58)', () => {
  it('replaces a plain page-1 cover + fake empty Col 1/Col 3 table with a branded executive cover preserving artwork and skip-link', () => {
    const sample = `<!DOCTYPE html><html lang="en"><head><title>Budget</title></head><body><main>
      <header class="doc-header"><a class="skip-link" href="#main">Skip to main content</a><h1>Portland Public Schools — FY 2026 Budget</h1></header>
      <section class="doc-page" id="page-1" aria-labelledby="ph-1">
        <h2 id="ph-1">Source Page 1 of 124</h2>
        <p>Portland Public Schools</p>
        <p>Fiscal Year 2026</p>
        <p>Board of Education Final Budget</p>
        <p>June 10, 2025</p>
        <div class="table-wrap"><table><thead><tr><th>Col 1</th><th>Portland Public Schools Fiscal Year 2026</th><th>Col 3</th></tr></thead><tbody></tbody></table></div>
      </section>
      <section class="doc-page" id="page-2"><h2>Budget Overview</h2><p>Full narrative paragraph here.</p></section>
    </main></body></html>`;

    const res = Core.preserveCoverPageArtworkInHtml(sample, {
      coverArtworkDataUri: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
      coverArtworkAlt: 'Interlocking gears reading Funding Our Priorities',
    });

    expect(res.applied).toBe(true);
    expect(res.removedEmptyCoverTable).toBe(true);
    expect(res.preservedCoverArtwork).toBe(true);
    expect(res.html).toContain('class="exec-cover"');
    expect(res.html).toContain('class="skip-link"');
    expect(res.html).toContain('Funding Our Priorities');
    expect(res.html).toContain('<h1 id="cover-h1">Portland Public Schools</h1>');
    expect(res.html).not.toContain('<th>Col 1</th>');
    expect(res.html).toContain('Budget Overview');
  });

  it('strips empty Col 1 placeholder tables while preserving real data tables', () => {
    const html = `<main>
      <div class="table-wrap"><table><thead><tr><th>Col 1</th><th>Title</th><th>Col 3</th></tr></thead><tbody></tbody></table></div>
      <div class="table-wrap"><table><thead><tr><th>Col 1</th><th>FY26</th></tr></thead><tbody><tr><td>Salaries</td><td>$10M</td></tr></tbody></table></div>
    </main>`;
    const res = Core.stripEmptyPlaceholderTables(html);
    expect(res.removed).toBe(1);
    expect(res.html).not.toContain('<th>Col 3</th>');
    expect(res.html).toContain('Salaries');
  });

  it('exports extractPage1CoverArtworkFn for automatic MCPB cover detection', () => {
    expect(typeof Masthead.extractPage1CoverArtworkFn).toBe('function');
  });

  it('does not touch regular dense content pages', () => {
    const dense = `<!DOCTYPE html><html lang="en"><head></head><body><main>
      <section class="doc-page" id="page-1">
        <p>${'Long narrative text '.repeat(20)}</p>
        <p>Second paragraph</p>
      </section>
    </main></body></html>`;
    const res = Core.preserveCoverPageArtworkInHtml(dense);
    expect(res.applied).toBe(false);
    expect(res.html).toBe(dense);
  });
});
