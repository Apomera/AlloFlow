// A blank page is not a scanned page (2026-12-15).
// Two PPS board memos (2 pages: a full first page, then a back page holding only the repeated
// letterhead logo) were classed as scans: 1 of 2 pages had under 25 characters of text, which met
// the "half the pages are scanned" rule, and the connector refused to tag them
// (finalize_scanned_needs_reading). The rule now leaves out a near-empty page whose images cover
// under a quarter of the page and which draws at most a few rules. A page-sized image, outlined
// text (many paths) or grouped/repeated images (area unmeasured) still count as scanned.
// Runs the REAL built extractPdfTextDeterministic against a stub pdf.js document.

import { describe, it, expect, beforeAll } from 'vitest';
import { loadAlloModule } from './setup.js';

const OPS = {
  save: 10, restore: 11, transform: 12, constructPath: 91, stroke: 20, fill: 22,
  paintFormXObjectBegin: 74, paintFormXObjectEnd: 75, beginGroup: 76, endGroup: 77,
  paintImageXObject: 85, paintInlineImageXObject: 86, paintInlineImageXObjectGroup: 87,
  paintImageMaskXObject: 83, paintImageMaskXObjectGroup: 84, paintImageXObjectRepeat: 88,
  paintImageMaskXObjectRepeat: 89, paintJpegXObject: 82, setFont: 37, showText: 44,
};
const LETTER = [0, 0, 612, 792];
const BODY = 'Executive Summary. Portland Board of Public Education. Business Meeting Agenda Item. '
  + 'Recommendation: approve revisions to the policy. Purpose: update the policy for clarity.';

// One stub page: text lines and a drawing op list.
function page(lines, ops) {
  const items = lines.map((s, i) => ({ str: s, dir: 'ltr', transform: [10, 0, 0, 10, 72, 700 - i * 14], width: s.length * 5, height: 10, fontName: 'f1', hasEOL: true }));
  return {
    view: LETTER,
    getViewport: () => ({ width: 612, height: 792 }),
    getAnnotations: async () => [],
    getTextContent: async () => ({ items, styles: {} }),
    getOperatorList: async () => ({ fnArray: ops.map((o) => o[0]), argsArray: ops.map((o) => o[1] || []) }),
    commonObjs: { has: () => false },
    cleanup: () => {},
  };
}
const img = (w, h) => [[OPS.save], [OPS.transform, [w, 0, 0, h, 36, 700]], [OPS.paintImageXObject, ['img_1', w, h]], [OPS.restore]];
const rule = [[OPS.constructPath, []], [OPS.stroke]];
const textPage = () => page([BODY.slice(0, 90), BODY.slice(90)], [...img(140, 40), ...rule]);

let pipeline;
let current = [];
beforeAll(() => {
  loadAlloModule('doc_pipeline_module.js');
  window.__alloGetVerifiedRuntimeAsset = async () => ({ url: 'blob:test-pdf-worker', revoke: async () => {} });
  window.pdfjsLib = {
    OPS,
    GlobalWorkerOptions: {},
    AnnotationMode: { DISABLE: 0 },
    getDocument: () => ({ promise: Promise.resolve({ numPages: current.length, getPage: async (p) => current[p - 1], destroy: () => {} }) }),
  };
  const noop = () => {};
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: async () => '{}', callGeminiVision: async () => '', callImagen: async () => null,
    addToast: noop, t: (k) => k, isRtlLang: () => false, updateExportPreview: noop,
    getDefaultTitle: () => 'Document', state: {},
  });
});

async function run(pages) {
  current = pages;
  return pipeline.extractPdfTextDeterministic(new Uint8Array([37, 80, 68, 70]));
}

describe('a blank page is not a scanned page', () => {
  it('a back page holding only a letterhead logo and a rule is blank, and the memo is not a scan', async () => {
    const r = await run([textPage(), page([], [...img(140, 40), ...rule])]);
    expect(r.error).toBeUndefined();
    expect(r.blankPages).toEqual([2]);
    expect(r.scannedPages).toEqual([]);
    expect(r.isScanned).toBe(false);
  });

  it('a back page with nothing on it is blank', async () => {
    const r = await run([textPage(), page([], [])]);
    expect(r.blankPages).toEqual([2]);
    expect(r.isScanned).toBe(false);
  });

  it('a page-sized image with no text is still a scanned page', async () => {
    const r = await run([textPage(), page([], img(612, 792))]);
    expect(r.blankPages).toEqual([]);
    expect(r.scannedPages).toEqual([2]);
    expect(r.isScanned).toBe(true);
  });

  it('a page image drawn inside a scaled form XObject is measured through the form matrix', async () => {
    const ops = [[OPS.paintFormXObjectBegin, [[6.12, 0, 0, 7.92, 0, 0], [0, 0, 100, 100]]], [OPS.transform, [100, 0, 0, 100, 0, 0]], [OPS.paintImageXObject, ['img_2', 100, 100]], [OPS.paintFormXObjectEnd]];
    const r = await run([textPage(), page([], ops)]);
    expect(r.scannedPages).toEqual([2]);
    expect(r.isScanned).toBe(true);
  });

  it('outlined text (many paths, no text layer) is still a scanned page', async () => {
    const paths = [];
    for (let i = 0; i < 60; i++) paths.push([OPS.constructPath, []], [OPS.fill]);
    const r = await run([textPage(), page([], paths)]);
    expect(r.blankPages).toEqual([]);
    expect(r.isScanned).toBe(true);
  });

  it('grouped inline images, whose area is not measured, still count as a scanned page', async () => {
    const r = await run([textPage(), page([], [[OPS.paintInlineImageXObjectGroup, [{}, []]]])]);
    expect(r.blankPages).toEqual([]);
    expect(r.isScanned).toBe(true);
  });

  it('a document whose every page is empty still reports no text layer', async () => {
    const r = await run([page([], []), page([], [])]);
    expect(r.isScanned).toBe(true);
  });
});
