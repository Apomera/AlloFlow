// Image-placeholder "×" remove button must PERSIST the removal (2026-06-16, user report:
// "the X button that removes the image placeholder isn't actually working").
//
// The preview renders in an iframe; edits live only in the iframe DOM until a handler calls
// window.parent.__alloflowOnPdfPreviewMutated(), which debounce-snapshots the iframe's outerHTML
// back into pdfFixResult.accessibleHtml (AlloFlowANTI.txt:10554-10571). Every other image handler
// (drag/upload/pick swap, resize) calls it; the two "×" remove buttons did NOT — so the figure
// vanished visually but reappeared on the next re-render and stayed in the export. Both now call it.

import { describe, it, expect } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const src = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8')
  + '\n' + readFileSync(resolve(process.cwd(), 'doc_builder_renderer_source.jsx'), 'utf8');

describe('placeholder "×" remove buttons persist the removal', () => {
  it('every figure-remove onclick (f.remove()) also notifies the parent to snapshot the edit', () => {
    // find each "...f.remove();..." inside a remove-placeholder button onclick and assert the
    // persist call follows within the same IIFE.
    const removeCalls = [...src.matchAll(/getElementById\('\$\{_?imgId\}-figure'\);if\(f\)f\.remove\(\);([^"]*)\}\)\(\)/g)];
    expect(removeCalls.length).toBe(1); // main render; the renderJsonToHtml placeholder now uses a delegated action (below)
    for (const m of removeCalls) {
      expect(m[1]).toContain('window.parent.__alloflowOnPdfPreviewMutated()');
    }
  });

  it('the delegated placeholder "remove" action also notifies the parent to snapshot the edit', () => {
    expect(src).toContain('data-allo-placeholder-action="remove" data-allo-placeholder-id="${_imgId}"');
    const at = src.indexOf("if (action === 'remove') {");
    expect(at).toBeGreaterThan(-1);
    const branch = src.slice(at, indexOfOrThrow(src, 'return;', { from: at }));
    expect(branch).toContain('removeFig.remove();');
    expect(branch).toContain('_notifyMutated();');
    const notifyAt = indexOfOrThrow(src, 'const _notifyMutated = () => {');
    const notify = src.slice(notifyAt, notifyAt + 400);
    expect(notify).toContain('w.parent.__alloflowOnPdfPreviewMutated()');
  });

  it('the raw (non-persisting) remove form is gone from both sites', () => {
    expect(src).not.toContain("getElementById('${imgId}-figure');if(f)f.remove();})()");
    expect(src).not.toContain("getElementById('${_imgId}-figure');if(f)f.remove();})()");
  });
});
