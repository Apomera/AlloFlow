import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
import { spawnSync } from 'child_process';
import path from 'path';

const require = createRequire(import.meta.url);
const Core = require('../desktop/mcp/remediation_pdf_core.cjs');

function fakePdfBytes(pageSpecs) {
  // Minimal PDF byte snippet with /Type /Page dictionaries carrying /MediaBox and optional /Rotate
  const chunks = ['%PDF-1.7\n'];
  pageSpecs.forEach((p, idx) => {
    const rot = p.rotate ? ` /Rotate ${p.rotate}` : '';
    chunks.push(`${idx + 1} 0 obj\n<< /Type /Page /MediaBox [0 0 ${p.w} ${p.h}]${rot} >>\nendobj\n`);
  });
  return Buffer.from(chunks.join(''), 'latin1');
}

describe('Round 14 — 16:9 Landscape Slide-Deck Preset for clean_rebuild PDF/UA-2', () => {
  it('extractPdfPageLayoutMeta detects 16:9 and 4:3/letter-landscape decks while excluding portrait and wide spreadsheets', () => {
    const deck16x9 = Core.extractPdfPageLayoutMeta(fakePdfBytes(Array.from({ length: 10 }, () => ({ w: 720, h: 405 }))));
    expect(deck16x9.pageCount).toBe(10);
    expect(deck16x9.landscapeRatio).toBe(1);
    expect(deck16x9.medianAspectRatio).toBeCloseTo(1.778, 2);
    expect(deck16x9.isSlideDeckCandidate).toBe(true);

    const deckLetterLand = Core.extractPdfPageLayoutMeta(fakePdfBytes(Array.from({ length: 12 }, () => ({ w: 792, h: 612 }))));
    expect(deckLetterLand.isSlideDeckCandidate).toBe(true);

    const rotatedLand = Core.extractPdfPageLayoutMeta(fakePdfBytes(Array.from({ length: 5 }, () => ({ w: 540, h: 960, rotate: 90 }))));
    expect(rotatedLand.landscapeRatio).toBe(1);
    expect(rotatedLand.isSlideDeckCandidate).toBe(true);

    const legalSpreadsheet = Core.extractPdfPageLayoutMeta(fakePdfBytes(Array.from({ length: 6 }, () => ({ w: 1008, h: 612 }))));
    expect(legalSpreadsheet.isWideSheetSize).toBe(true);
    expect(legalSpreadsheet.isSlideDeckCandidate).toBe(false);

    const portraitDoc = Core.extractPdfPageLayoutMeta(fakePdfBytes(Array.from({ length: 15 }, () => ({ w: 612, h: 792 }))));
    expect(portraitDoc.isSlideDeckCandidate).toBe(false);
  });

  it('detectSlideDeckLayout respects auto detection, wide-table exclusion, and explicit overrides', () => {
    const explicitSlidesHtml = `<!DOCTYPE html><html lang="en"><head><title>Deck</title></head><body>
      <header class="title-slide"><h1>Pre-K</h1></header>
      <section class="slide"><h2>Agenda</h2><p>One</p></section>
      <section class="slide"><h2>Dates</h2><p>Two</p></section>
      <section class="slide"><h2>Contact</h2><p>Three</p></section>
    </body></html>`;
    const autoExplicit = Core.detectSlideDeckLayout(explicitSlidesHtml, { layoutPreset: 'auto' });
    expect(autoExplicit.apply).toBe(true);
    expect(autoExplicit.reason).toBe('html_slide_sections');
    expect(autoExplicit.hasExplicitSlideSections).toBe(true);

    const forcedDoc = Core.detectSlideDeckLayout(explicitSlidesHtml, { layoutPreset: 'document' });
    expect(forcedDoc.apply).toBe(false);
    expect(forcedDoc.reason).toBe('explicit_document');

    const flatH2DeckHtml = `<!DOCTYPE html><html lang="en"><head><title>Budget</title></head><body><main>
      <h1>FY26 Budget</h1><h2>Process</h2><p>A</p><h2>Challenges</h2><p>B</p><h2>Revenue</h2><p>C</p>
    </main></body></html>`;
    const landMeta = { isSlideDeckCandidate: true };
    const autoFlat = Core.detectSlideDeckLayout(flatH2DeckHtml, { layoutPreset: 'auto', sourcePageMeta: landMeta, maxTableCols: 4 });
    expect(autoFlat.apply).toBe(true);
    expect(autoFlat.reason).toBe('source_landscape_slide_deck');
    expect(autoFlat.hasExplicitSlideSections).toBe(false);

    const wideTableSkip = Core.detectSlideDeckLayout(flatH2DeckHtml, { layoutPreset: 'auto', sourcePageMeta: landMeta, maxTableCols: 14 });
    expect(wideTableSkip.apply).toBe(false);

    const forcedSlides = Core.detectSlideDeckLayout('<!DOCTYPE html><html><head><title>Memo</title></head><body><main><h1>Memo</h1><p>Hi</p></main></body></html>', { layoutPreset: 'slides_16x9' });
    expect(forcedSlides.apply).toBe(true);
    expect(forcedSlides.reason).toBe('explicit_slides_16x9');
  });

  it('prepareHtmlForChromiumPdf injects 16:9 @page print preset cleanly and idempotently without breaking screen reflow', () => {
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Pre-K Deck</title>
      <style>@page { size: letter; margin: 0.55in; } .sr-only { position: absolute; }</style></head><body>
      <header class="title-slide"><h1>Pre-K Program</h1></header>
      <nav class="slide-toc"><ol><li>Slide 1</li></ol></nav>
      <section class="slide"><h2>Slide 1</h2><p>Welcome</p></section>
      <section class="slide"><h2>Slide 2</h2><p>Details</p></section>
      <section class="slide"><h2>Slide 3</h2><p>Apply</p></section>
    </body></html>`;
    const prep = Core.prepareHtmlForChromiumPdf(html, { layoutPreset: 'auto' });
    expect(prep.layoutPresetApplied).toBe('slides_16x9');
    expect(prep.html).toContain('data-allo-slide-preset="16x9"');
    expect(prep.html).toContain('@page{size:13.333in 7.5in;margin:0.4in 0.5in;}');
    expect(prep.html).toContain('section.slide,article.slide');
    // Must never hide .sr-only in print (preserves screen-reader-only text in PDF tag tree)
    expect(prep.html).not.toMatch(/\.sr-only\{display:none/);

    // Idempotent on second pass
    const prep2 = Core.prepareHtmlForChromiumPdf(prep.html, { layoutPreset: 'slides_16x9' });
    expect((prep2.html.match(/data-allo-slide-preset="16x9"/g) || []).length).toBe(1);

    // Explicit document override keeps portrait
    const prepDoc = Core.prepareHtmlForChromiumPdf(html, { layoutPreset: 'document' });
    expect(prepDoc.layoutPresetApplied).toBe('document');
    expect(prepDoc.html).not.toContain('data-allo-slide-preset="16x9"');
  });

  it('MCP tools/list exposes layout_preset enum and stays below the 65,000 B catalog ceiling', () => {
    const serverPath = path.resolve(process.cwd(), 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs');
    const reqs = [
      JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } } }),
      JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }),
    ].join('\n') + '\n';
    const res = spawnSync(process.execPath, [serverPath], {
      input: reqs,
      encoding: 'utf8',
      timeout: 15000,
    });
    expect(res.status).toBe(0);
    const lines = String(res.stdout || '').trim().split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
    const listResp = lines.find((m) => m.id === 2);
    expect(listResp && listResp.result && Array.isArray(listResp.result.tools)).toBe(true);
    const serializedBytes = Buffer.byteLength(JSON.stringify(listResp.result), 'utf8');
    expect(serializedBytes).toBeLessThan(65000);
    for (const toolName of ['pdf_remediate', 'pdf_remediate_agent_start', 'pdf_finalize_edited_html', 'pdf_finalize_edited_html_start']) {
      const tool = listResp.result.tools.find((t) => t.name === toolName);
      expect(tool, `missing ${toolName}`).toBeTruthy();
      expect(tool.inputSchema.properties.layout_preset).toEqual({
        type: 'string',
        enum: ['auto', 'document', 'slides_16x9'],
      });
    }
  });
});
