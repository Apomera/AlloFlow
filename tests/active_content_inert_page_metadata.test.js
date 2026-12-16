import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

// 2026-12-16 (Aaron): Adobe Scan attaches a tiny "pageEntities.json" to each page's /AF
// ({"type":"Form","isBackSide":false,"languages":["en-us"],"usedOnDeviceOCR":true}; FPPS IRS letter).
// A viewer never runs JSON, so such page metadata is disclosed, not active content. Anything that is
// not exactly a small JSON object behind a plain file spec, or that sits anywhere but a page /AF, still blocks.

// ALLO_PIPELINE_SOURCE lets a run point at a private copy instead of the shared generated file.
const source = readFileSync(process.env.ALLO_PIPELINE_SOURCE || resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
const start = source.indexOf('function _alloScanActiveContent(pdfDoc, PDFLibNS)');
const end = source.indexOf('// ── S7', start);
if (start < 0 || end < 0) throw new Error('active-content scanner not found');
const scanActiveContent = new Function(`${source.slice(start, end)}\nreturn _alloScanActiveContent;`)();

const require = createRequire(import.meta.url);
const PDF = require(resolve(process.cwd(), 'desktop/mcp/vendor/pdf-lib.min.js'));
const ADOBE = '{"type":"Form","isBackSide":false,"languages":["en-us"],"usedOnDeviceOCR":true}';

function spec(doc, { text = ADOBE, fileName = 'pageEntities.json', subtype = 'application/json', flate = false, extra = {} } = {}) {
  const dict = { Type: 'EmbeddedFile', Subtype: subtype };
  const stream = flate ? doc.context.flateStream(text, dict) : doc.context.stream(text, dict);
  return doc.context.register(doc.context.obj({
    Type: 'Filespec', F: PDF.PDFString.of(fileName), UF: PDF.PDFHexString.fromText(fileName),
    EF: { F: doc.context.register(stream) }, AFRelationship: 'ADBE_Contact_Private', ...extra,
  }));
}

async function scan(setup) {
  const doc = await PDF.PDFDocument.create();
  const pages = [doc.addPage([300, 300]), doc.addPage([300, 300])];
  setup(doc, pages);
  const reloaded = await PDF.PDFDocument.load(await doc.save(), { ignoreEncryption: true, updateMetadata: false });
  return scanActiveContent(reloaded, PDF);
}
const types = (r) => r.findings.map((f) => f.type);
const onPages = (opts) => (doc, pages) => pages.forEach((p) => p.node.set(PDF.PDFName.of('AF'), doc.context.obj([spec(doc, opts)])));

describe('inert: Adobe Scan page metadata', () => {
  it('passes the exact Adobe Scan shape on every page and discloses it', async () => {
    const r = await scan(onPages());
    expect(types(r)).toEqual([]);
    expect(r.any).toBe(false);
    expect(r.complete).toBe(true);
    expect(r.inertPageMetadataFiles).toBe(2);
  });
  it('passes the same JSON stored compressed', async () => {
    const r = await scan(onPages({ flate: true }));
    expect(types(r)).toEqual([]);
    expect(r.inertPageMetadataFiles).toBe(2);
  });
});

describe('still blocked: anything that is not exactly small page JSON', () => {
  const BLOCKED = {
    'a file named .exe': { fileName: 'pageEntities.exe' },
    'a path in the file name': { fileName: '../pageEntities.json' },
    'a non-JSON media type': { subtype: 'application/pdf' },
    'content that is not JSON': { text: 'app.alert(1)' },
    'a bare JSON string': { text: '"text"' },
    'JSON over 4 KB': { text: JSON.stringify({ pad: 'x'.repeat(5000) }) },
    'an extra file-spec key': { extra: { RF: { F: [] } } },
  };
  for (const [label, opts] of Object.entries(BLOCKED)) {
    it('blocks ' + label, async () => {
      const r = await scan(onPages(opts));
      expect(types(r)).toContain('embedded-files');
      expect(r.inertPageMetadataFiles).toBe(0);
    });
  }
  it('blocks a page whose /AF mixes a good entry with a bad one', async () => {
    const r = await scan((doc, pages) => pages[0].node.set(PDF.PDFName.of('AF'), doc.context.obj([spec(doc), spec(doc, { fileName: 'run.js', subtype: 'text/javascript', text: 'app.alert(1)' })])));
    expect(types(r)).toContain('embedded-files');
  });
  it('blocks the same JSON attached to the catalog instead of a page', async () => {
    const r = await scan((doc) => doc.catalog.set(PDF.PDFName.of('AF'), doc.context.obj([spec(doc)])));
    expect(types(r)).toContain('embedded-files');
  });
  it('blocks the same JSON as a file-attachment annotation', async () => {
    const r = await scan((doc, pages) => {
      const annot = doc.context.register(doc.context.obj({ Type: 'Annot', Subtype: 'FileAttachment', Rect: [0, 0, 10, 10], FS: spec(doc) }));
      pages[0].node.set(PDF.PDFName.of('Annots'), doc.context.obj([annot]));
    });
    expect(types(r)).toContain('embedded-files');
  });
});
