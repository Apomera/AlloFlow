// Anti-hang for pdf.js extraction/OCR (2026-06-16). getDocument / getOperatorList / page.render
// can STALL (never settle) on malformed, scanned, or image-heavy PDFs. Un-timeboxed, that await
// hangs the entire "Make Accessible" run with no error toast and the spinner forever — the second
// hang surface the regression hunt found (the first being the un-timeboxed AI fetch). Each await is
// now wrapped in _withTimeout, whose rejection lands in the surrounding graceful catch (text-only
// fallback / skip-page-and-continue), so the pipeline degrades instead of hanging.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const src = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');

describe('pdf.js extraction/OCR awaits are timeboxed (anti-hang)', () => {
  it('the image-extraction loop awaits are wrapped in _withTimeout', () => {
    // Still timeboxed — the _withTimeout is the INNER promise. _awaitImageWork
    // adds cancellation on top: it throws if image work was already cancelled
    // and races the pending work against the abort signal, so a cancelled run
    // stops waiting instead of riding out the full 60s wall.
    expect(src).toContain("await _awaitImageWork(_withTimeout(window.pdfjsLib.getDocument({ data: pdfBytes, isEvalSupported: false }).promise, 60000, 'pdf.js getDocument (image extract)'))");
    expect(src).toContain("await _awaitImageWork(_withTimeout(page.getOperatorList(), 30000, 'getOperatorList p' + pg))");
    // (2026-06-19) the image-extraction render now renders at 1.5x then retries at 1x — each attempt
    // is still _withTimeout-wrapped (30s / 20s), so a stalled page is recovered at a lower scale
    // instead of losing its images after the timeout (mirrors the OCR render retry below).
    expect(src).toContain("await _awaitImageWork(_withTimeout(page.render({ canvasContext: _c.getContext('2d'), viewport: _vp }).promise, _sc >= 1.5 ? 30000 : 20000,");
  });

  it('the Tesseract OCR render path awaits are wrapped in _withTimeout (with a bounded lower-scale retry)', () => {
    // 2026-12-14: 311a3ff572 hands pdf.js a copy (bytes.slice()) because its worker detaches the
    // buffer the raster worker still needs; the 60 s timebox is unchanged.
    expect(src).toContain("await _withTimeout(window.pdfjsLib.getDocument({ data: bytes.slice(), isEvalSupported: false }).promise, 60000, 'pdf.js getDocument (OCR)')");
    // The OCR render await must stay _withTimeout-wrapped — never a raw, unbounded await. That is the
    // hang-guard invariant this test exists to protect. The render retries across a few descending
    // scales (currently 2x → 1.25x → 1x, the cheap final rung getting the most generous budget) and
    // those per-scale millisecond budgets get tuned over time, so we deliberately do NOT pin them
    // here: we assert the structural wrapping + the OCR-specific label + that a stalled page is
    // recovered at a lower scale, not the exact timeout numbers.
    expect(src).toContain("_renderTask = page.render({ canvasContext: _c.getContext('2d'), viewport: _vp });");
    expect(src).toMatch(/await _withTimeout\(_renderTask\.promise,[^\n]*'page\.render \(OCR p'/);
    expect(src).toContain("typeof _renderTask.cancel === 'function'");
    expect(src).toContain('retrying at a lower scale');
  });

  it('the mixed-page OCR render path awaits are wrapped in _withTimeout', () => {
    expect(src).toContain("await _withTimeout(window.pdfjsLib.getDocument({ data: bytes, isEvalSupported: false }).promise, 60000, 'pdf.js getDocument (mixed-page OCR)')");
    // 34e0cbbf36: the render task is kept so a timed-out render is cancelled, as in the OCR path above.
    expect(src).toContain("_renderTask = page.render({ canvasContext: cctx, viewport });");
    expect(src).toContain("await _withTimeout(_renderTask.promise, 45000, 'page.render (mixed-page OCR p' + p + ')');");
  });

  it('the PRIMARY digital-text extraction (extractPdfTextDeterministic) awaits are wrapped', () => {
    // hot path: awaited before any AI call; a wedged pdf.js worker here hangs the whole run
    // (2026-11-07) _patient = _withTimeout, then one more bounded wait for the SAME call, capped at 3 min per document.
    expect(src).toContain("try { return await _withTimeout(work, ms, label); }");
    expect(src).toContain("const _patience = { left: 180000 };");
    expect(src).toContain("const more = Math.min(120000, _patience.left)");
    expect(src).toContain("await _patient(window.pdfjsLib.getDocument({ data: bytes, isEvalSupported: false }).promise, 60000, 'pdf.js getDocument (text layer)')");
    expect(src).toContain("await _patient(pdf.getPage(p), 30000, 'getPage (text layer) p' + p)");
    expect(src).toContain("await _patient(page.getTextContent({ includeMarkedContent: true }), 30000, 'getTextContent (text layer) p' + p)");
    expect(src).toContain("await _withTimeout(page.getTextContent(), 30000, 'getTextContent (text layer) p' + p)");
  });

  it('the tagged-PDF reassembly stage (createTaggedPdf + _stage4_extractPdfjsItems) awaits are wrapped', () => {
    // runs AFTER chunk-fixing; a hang here = "never reassembles/rescores"
    expect(src).toContain("await _withTimeout(window.pdfjsLib.getDocument({ data: _srcBytes.slice(), isEvalSupported: false }).promise, 60000, 'pdf.js getDocument (tagging)')");
    expect(src).toContain("await _withTimeout(pdfjsDoc.getPage(pageIdx + 1), 30000,");
    expect(src).toContain("await _withTimeout(page.getTextContent(), 30000, 'getTextContent (tagging) p'");
  });

  it('the Imagen image-regen fallback (raw fetch, no inner bound) is timeboxed at its call site', () => {
    expect(src).toContain("await _awaitImageWork(_withTimeout(callImagen(");
  });

  it('the Unicode-font fetch in createTaggedPdf is AbortController-bounded (non-Latin scanned-doc hang)', () => {
    // A raw fetch(_fontUrl) to the Noto CDN could hang ALL tagged-PDF generation for an Arabic/
    // Pashto/CJK scanned doc. Now AbortController-bounded (cancels the connection, not just abandons
    // it) so a hung CDN degrades that script's layer to Helvetica instead of hanging.
    // eba3c09ede: the single _fontUrl became a loop over candidate CDN URLs, each fetch still
    // AbortController-bounded (15 s per candidate).
    expect(src).toContain('const resp = await fetch(_candidateUrl, _fc ? { signal: _fc.signal } : undefined);');
    expect(src).toContain('setTimeout(() => { try { _fc.abort(); } catch (_) {} }, 15000)');
    expect(src).not.toContain('const resp = await fetch(_candidateUrl);');
    expect(src).not.toContain('const resp = await fetch(_fontUrl);'); // the raw form must be gone
  });

  it('no RAW (un-timeboxed) form of the wrapped extraction awaits survives', () => {
    // these exact raw awaits were the hang — they must no longer appear bare
    expect(src).not.toMatch(/await window\.pdfjsLib\.getDocument\([^;\n]*\)\.promise;/);
    expect(src).not.toContain('await window.pdfjsLib.getDocument({ data: pdfBytes, isEvalSupported: false }).promise;');
    expect(src).not.toContain('await page.getOperatorList();');
    expect(src).not.toContain('await page.render({ canvasContext: ctx2d, viewport }).promise;');
    expect(src).not.toContain('await page.render({ canvasContext: ctx, viewport }).promise;');
    expect(src).not.toContain('await page.render({ canvasContext: cctx, viewport }).promise;');
  });
});
