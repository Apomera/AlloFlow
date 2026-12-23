// The audit's page count comes from the PDF itself, not from the auditors (2026-11-29). On a page-range run
// the auditors see only the range's page images and report that many pages; fixAndVerifyPdf then took the
// range for the whole document, dropped it, and checked 6 pages of output against all 32 pages of source.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
const SRC = fs.readFileSync(process.env.ALLO_PIPELINE_SOURCE || path.resolve('doc_pipeline_source.jsx'), 'utf8');
const begin = indexOfOrThrow(SRC, '        pageCount: _imageInputMime ? 1 :', { from: indexOfOrThrow(SRC, '      const triangulated = {', { file: 'doc_pipeline_source.jsx' }), file: 'doc_pipeline_source.jsx' });
const end = indexOfOrThrow(SRC, '\n        // hasSearchableText is a mechanical fact', { from: begin, file: 'doc_pipeline_source.jsx' });
const expression = SRC.slice(begin, end).replace(/^\s*pageCount:\s*/, '').replace(/,\s*$/, '');
const pageCount = ({ image = null, structTree, audits }) =>
  new Function('_imageInputMime', '_structTree', 'parsedAudits', 'return (' + expression + ');')(image, structTree, audits);

describe('audit page count', () => {
  it('uses the PDF page count when the auditors saw only a page range', () => {
    expect(pageCount({ structTree: { hasTags: true, pageCount: 32 }, audits: [{ pageCount: 6 }, { pageCount: 6 }] })).toBe(32);
  });
  it('uses the PDF page count for an untagged PDF too', () => {
    expect(pageCount({ structTree: { hasTags: false, pageCount: 54 }, audits: [{ pageCount: 12 }] })).toBe(54);
  });
  it('falls back to the auditors when the PDF could not be read', () => {
    expect(pageCount({ structTree: { hasTags: false, error: 'pdf.js refused' }, audits: [{}, { pageCount: 7 }] })).toBe(7);
    expect(pageCount({ structTree: { hasTags: false, pageCount: 0 }, audits: [{ pageCount: 7 }] })).toBe(7);
  });
  it('still counts an uploaded image as one page', () => {
    expect(pageCount({ image: 'image/png', structTree: { hasTags: false }, audits: [{ pageCount: 3 }] })).toBe(1);
  });
  it('keeps a page range that is shorter than the PDF', () => {
    // The normalisation that dropped the range compares it with this count.
    const normalise = sliceBetween(SRC, '    if (_pageRange && _pageRange[0] === 1 && _pageRange[1] === fullPageCount', '    // Use the selected range', { file: 'doc_pipeline_source.jsx' });
    expect(normalise).toContain('_pageRange = null;');
    const run = (range, full) => new Function('_pageRange', 'fullPageCount', 'warnLog', normalise + '\nreturn _pageRange;')(range, full, () => {});
    const full = pageCount({ structTree: { hasTags: true, pageCount: 32 }, audits: [{ pageCount: 6 }] });
    expect(run([1, 6], full)).toEqual([1, 6]);
    expect(run([1, 32], full)).toBeNull();
  });
});
