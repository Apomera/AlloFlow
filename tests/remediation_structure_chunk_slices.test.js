// Long-document structure chunks send only their own pages (2026-11-29). Each chunk used to upload the
// whole PDF and ask for three pages of it; on the MCP image lane every chunk carried every page image.
import { describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const PDFLib = require('../desktop/web-app/public/runtime_assets/document/pdf-lib-1.17.1/pdf-lib.min.js');
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');

const SRC = fs.readFileSync(process.env.ALLO_PIPELINE_SOURCE || path.resolve('doc_pipeline_source.jsx'), 'utf8');
const start = indexOfOrThrow(SRC, 'let _t2SliceSource = null;', { file: 'doc_pipeline_source.jsx' });
const end = indexOfOrThrow(SRC, '// Run ALL JSON extraction chunks in PARALLEL', { from: start, file: 'doc_pipeline_source.jsx' });
const toBase64 = bytes => Buffer.from(bytes).toString('base64');
const fromBase64 = text => new Uint8Array(Buffer.from(text, 'base64'));
function slicer({ base64, mime = 'application/pdf', chunks = 3, lib = PDFLib, logs = [] }) {
  return new Function('window', '_mimeType', 'transformChunks', '_base64', '_b64ToBytes', 'ensurePdfLibLoaded', 'warnLog',
    SRC.slice(start, end) + '\nreturn _t2SliceB64;')(
    { PDFLib: lib }, mime, chunks, base64, fromBase64, async () => {}, line => logs.push(line));
}
// Nine pages, each a different width, so a slice shows which source pages it holds.
async function ninePages() {
  const doc = await PDFLib.PDFDocument.create();
  for (let i = 1; i <= 9; i++) doc.addPage([300 + i, 400]).drawText('Page ' + i + ' of the handbook. '.repeat(20), { x: 20, y: 300, size: 8 });
  return toBase64(await doc.save());
}
const widths = async b64 => (await PDFLib.PDFDocument.load(fromBase64(b64))).getPages().map(page => page.getWidth());

describe('structure chunk page slices', () => {
  it('sends only the pages the chunk asks for', async () => {
    const whole = await ninePages();
    const slice = await slicer({ base64: whole })(4, 6);
    expect(slice.total).toBe(9);
    expect(await widths(slice.b64)).toEqual([304, 305, 306]);
    expect(slice.b64.length).toBeLessThan(whole.length);
  });

  it('slices the last, shorter chunk', async () => {
    const whole = await ninePages();
    expect(await widths((await slicer({ base64: whole })(7, 9)).b64)).toEqual([307, 308, 309]);
  });

  it('sends the whole file when a requested page is not in it', async () => {
    const whole = await ninePages();
    expect(await slicer({ base64: whole })(8, 10)).toBeNull();
    expect(await slicer({ base64: whole })(12, 14)).toBeNull();
  });

  it('sends the whole file for a single chunk, a non-PDF upload, or no pdf-lib', async () => {
    const whole = await ninePages();
    expect(await slicer({ base64: whole, chunks: 1 })(1, 3)).toBeNull();
    expect(await slicer({ base64: whole, mime: 'image/png' })(1, 3)).toBeNull();
    expect(await slicer({ base64: whole, lib: null })(1, 3)).toBeNull();
  });

  it('sends the whole file, and says so, when the PDF cannot be read', async () => {
    const logs = [];
    expect(await slicer({ base64: toBase64(Buffer.from('not a pdf')), logs })(1, 3)).toBeNull();
    expect(logs.join('\n')).toContain('sending the whole file for this chunk');
  });

  it('sends the whole file when the slice would not be smaller', async () => {
    // A stand-in library whose saved slice has a known size, so the comparison does not depend on pdf-lib's output.
    const libSaving = bytes => ({ PDFDocument: {
      load: async () => ({ getPageCount: () => 3 }),
      create: async () => ({ copyPages: async (_source, indexes) => indexes.map(() => ({})), addPage() {}, save: async () => new Uint8Array(bytes) }),
    } });
    const whole = toBase64(Buffer.alloc(900, 1));
    expect(await slicer({ base64: whole, lib: libSaving(900) })(1, 1)).toBeNull();
    expect(await slicer({ base64: whole, lib: libSaving(2000) })(1, 1)).toBeNull();
    expect(await slicer({ base64: whole, lib: libSaving(300) })(1, 1)).toMatchObject({ total: 3 });
  });
});

describe('structure chunk prompt', () => {
  const template = (SRC.match(/\? `(SLICE CONTEXT: This file contains ONLY pages \$\{startPg\}[^`]*)`/) || [])[1];
  const lead = (startPg, endPg, total) => new Function('startPg', 'endPg', '_t2Slice', 'return `' + template + '`;')(startPg, endPg, { total });

  it('names its pages in the wording the MCP image lane reads', () => {
    expect(template).toBeTruthy();
    expect(Driver.visionPageWindow(lead(19, 21, 54))).toEqual({ mode: 'slice', first: 19, last: 21, totalPages: 54 });
  });

  it('makes the image lane attach only the chunk pages', () => {
    const pageImages = Array.from({ length: 54 }, (_, i) => 'image-' + (i + 1));
    const selected = Driver.selectVisionParts({ prompt: lead(19, 21, 54), base64Data: 'slice-bytes', mimeType: 'application/pdf', pageImages });
    expect(selected.selection.pages).toEqual([19, 20, 21]);
    expect(selected.parts.slice(1).map(part => part.inline_data.data)).toEqual(['image-19', 'image-20', 'image-21']);
  });

  it('keeps the whole-file wording for the fallback', () => {
    expect(SRC.includes(': `Focus on pages ${startPg} through ${endPg} of the PDF. Extract ALL content from pages ${startPg} through ${endPg} of this PDF as a JSON array of content blocks.\\n\\n`) +')).toBe(true);
    expect(SRC.includes('_t2Slice ? _t2Slice.b64 : _base64, _mimeType')).toBe(true);
  });
});
