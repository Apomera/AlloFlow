import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const MCP_DIR = path.resolve(process.cwd(), 'desktop', 'mcp');
const PdfCore = require(path.join(MCP_DIR, 'remediation_pdf_core.cjs'));
const Edit = require(path.join(MCP_DIR, 'accessible_html_edit.cjs'));
const NarrationPlan = require(path.join(MCP_DIR, 'remediation_narration_plan.cjs'));
const DP = new JSDOM('').window.DOMParser;

function buildMinimalTaggedPdf({
  version = '2.0',
  withPdf2Ns = true,
  uaPart = '2',
  pageCount = 1,
  withOutlines = false,
  withMetadata = true,
  withEncrypt = false,
  withXRefStream = false,
  withObjStm = false,
} = {}) {
  const parts = [`%PDF-${version}\n`];
  const objs = [];
  const xmp = uaPart
    ? `<?xpacket begin=""?><x:xmpmeta><rdf:RDF><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/"><dc:title><rdf:Alt><rdf:li>Test</rdf:li></rdf:Alt></dc:title><pdfuaid:part>${uaPart}</pdfuaid:part></rdf:Description></rdf:RDF></x:xmpmeta>`
    : `<?xpacket begin=""?><x:xmpmeta><rdf:RDF><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title><rdf:Alt><rdf:li>Test</rdf:li></rdf:Alt></dc:title></rdf:Description></rdf:RDF></x:xmpmeta>`;

  const catalogExtra = [
    withMetadata ? '/Metadata 3 0 R' : '',
    withOutlines ? '/Outlines 4 0 R' : '',
  ].filter(Boolean).join(' ');
  const nsEntry = withPdf2Ns ? ' /Namespaces [<< /Type /Namespace /NS (http://iso.org/pdf2/ssn) >>]' : '';
  objs.push(`1 0 obj\n<< /Type /Catalog /Lang (en) /MarkInfo << /Marked true >> /ViewerPreferences << /DisplayDocTitle true >> /StructTreeRoot 2 0 R /Pages 5 0 R ${catalogExtra} >>\nendobj\n`);
  objs.push(`2 0 obj\n<< /Type /StructTreeRoot /K [6 0 R] /ParentTree << /Nums [0 6 0 R] >>${nsEntry} >>\nendobj\n`);
  objs.push(withMetadata
    ? `3 0 obj\n<< /Type /Metadata /Subtype /XML /Length ${xmp.length} >>\nstream\n${xmp}\nendstream\nendobj\n`
    : `3 0 obj\n<< >>\nendobj\n`);
  objs.push(`4 0 obj\n<< /Type /Outlines /Count 0 >>\nendobj\n`);
  const pageNums = [];
  for (let i = 0; i < pageCount; i += 1) pageNums.push(7 + i);
  objs.push(`5 0 obj\n<< /Type /Pages /Kids [${pageNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageCount} >>\nendobj\n`);
  objs.push(`6 0 obj\n<< /Type /StructElem /S /Document /P 2 0 R >>\nendobj\n`);
  for (let i = 0; i < pageCount; i += 1) {
    objs.push(`${7 + i} 0 obj\n<< /Type /Page /Parent 5 0 R >>\nendobj\n`);
  }
  const size = 7 + pageCount + (withObjStm ? 1 : 0) + (withXRefStream ? 1 : 0);
  for (const o of objs) parts.push(o);
  if (withObjStm) {
    parts.push(`${7 + pageCount} 0 obj\n<< /Type /ObjStm /N 0 /First 0 /Length 0 >>\nstream\n\nendstream\nendobj\n`);
  }
  if (withXRefStream) {
    const encEntry = withEncrypt ? ' /Encrypt 99 0 R' : '';
    parts.push(`${size - 1} 0 obj\n<< /Type /XRef /Size ${size} /Root 1 0 R${encEntry} /Length 0 >>\nstream\n\nendstream\nendobj\nstartxref\n100\n%%EOF\n`);
  } else {
    const xrefOffset = parts.join('').length;
    parts.push(`xref\n0 ${size}\n0000000000 65535 f \n`);
    const encEntry = withEncrypt ? ' /Encrypt 99 0 R' : '';
    parts.push(`trailer\n<< /Size ${size} /Root 1 0 R${encEntry} >>\nstartxref\n${xrefOffset}\n%%EOF\n`);
  }
  return Buffer.from(parts.join(''), 'latin1');
}

describe('Wave 7 engine enhancements (2026-12-20)', () => {
  it('inspectPdfStructureLimits accurately classifies classic, metadata-bearing, encrypted, and PDF 2.0 XRef/ObjStm PDFs', () => {
    const clean = PdfCore.inspectPdfStructureLimits(buildMinimalTaggedPdf({ version: '1.7', withMetadata: false, withPdf2Ns: false, uaPart: null }));
    expect(clean).toEqual({
      pdfVersion: '1.7',
      hasXRefStream: false,
      hasObjStm: false,
      hasEncrypt: false,
      patchableIncremental: true,
      finalizeCompatible: true,
      reasons: [],
    });

    const withMeta = PdfCore.inspectPdfStructureLimits(buildMinimalTaggedPdf({ version: '1.7', withMetadata: true, withPdf2Ns: false, uaPart: '1' }));
    expect(withMeta.patchableIncremental).toBe(true);
    expect(withMeta.finalizeCompatible).toBe(false);
    expect(withMeta.reasons).toContain('catalog_has_existing_metadata');

    const encClassic = PdfCore.inspectPdfStructureLimits(buildMinimalTaggedPdf({ version: '1.7', withEncrypt: true }));
    expect(encClassic.hasEncrypt).toBe(true);
    expect(encClassic.patchableIncremental).toBe(false);
    expect(encClassic.finalizeCompatible).toBe(false);
    expect(encClassic.reasons).toContain('encrypted');

    const modern = PdfCore.inspectPdfStructureLimits(buildMinimalTaggedPdf({ version: '2.0', withXRefStream: true, withObjStm: true, withEncrypt: true }));
    expect(modern.pdfVersion).toBe('2.0');
    expect(modern.hasXRefStream).toBe(true);
    expect(modern.hasObjStm).toBe(true);
    expect(modern.hasEncrypt).toBe(true);
    expect(modern.patchableIncremental).toBe(false);
    expect(modern.finalizeCompatible).toBe(false);
    expect(modern.reasons).toEqual(expect.arrayContaining(['non_classic_xref', 'xref_stream', 'object_stream', 'encrypted']));
  });

  it('inspectPdfTagTreeMatterhorn adds WTPDF/PDF-UA diagnostics while preserving all 11 checkpoints', () => {
    const wtpdf = PdfCore.inspectPdfTagTreeMatterhorn(buildMinimalTaggedPdf({ version: '2.0', withPdf2Ns: true, uaPart: '2' }));
    expect(wtpdf.totalChecks).toBe(11);
    expect(wtpdf.checkpoints).toHaveLength(11);
    expect(wtpdf.pdfVersion).toBe('2.0');
    expect(wtpdf.hasPdf2Namespace).toBe(true);
    expect(wtpdf.pdfUaPart).toBe('2');
    expect(wtpdf.hasBookmarksForLongDoc).toBe(true);
    expect(wtpdf.wtpdfReady).toBe(true);

    const ua1 = PdfCore.inspectPdfTagTreeMatterhorn(buildMinimalTaggedPdf({ version: '1.7', withPdf2Ns: false, uaPart: '1' }));
    expect(ua1.totalChecks).toBe(11);
    expect(ua1.pdfVersion).toBe('1.7');
    expect(ua1.hasPdf2Namespace).toBe(false);
    expect(ua1.pdfUaPart).toBe('1');
    expect(ua1.wtpdfReady).toBe(false);

    const longNoBm = PdfCore.inspectPdfTagTreeMatterhorn(buildMinimalTaggedPdf({ version: '2.0', withPdf2Ns: true, uaPart: '2', pageCount: 4, withOutlines: false }));
    expect(longNoBm.totalChecks).toBe(11);
    expect(longNoBm.hasBookmarksForLongDoc).toBe(false);
    expect(longNoBm.failedChecks).toBeGreaterThan(0);
    expect(longNoBm.wtpdfReady).toBe(false);
  });

  it('extractDocumentBuilderBlocks descends into plain wrapper containers and keeps exotic wrappers lossless', () => {
    const html = `<!doctype html><html lang="en"><head><title>Nested</title></head><body><main>
      <h1>Title</h1>
      <section class="chapter" id="ch1">
        <div class="inner">
          <h2>Section A</h2>
          <p>First paragraph.</p>
          <ul><li>Alpha</li><li>Beta</li></ul>
        </div>
      </section>
      <article class="story"><p>Story text.</p></article>
      <section data-allo-keep="1"><h2>Kept</h2></section>
      <div lang="es"><p>Hola</p></div>
      <div dir="rtl"><p>Right to left</p></div>
      <section role="region" aria-label="Callout"><p>Landmark</p></section>
      <div>Loose text <p>Inner</p></div>
    </main></body></html>`;

    const res = Edit.extractDocumentBuilderBlocks(html, DP);
    expect(res.blocks.map((b) => b.type)).toEqual([
      'h1', 'h2', 'p', 'ul', 'p',
      'rawhtml', 'rawhtml', 'rawhtml', 'rawhtml', 'rawhtml',
    ]);
    expect(res.stats.semanticBlocks).toBe(5);
    expect(res.stats.rawFallbackBlocks).toBe(5);

    const deep = `<!doctype html><html><body><main>${'<div>'.repeat(14)}<p>Too deep</p>${'</div>'.repeat(14)}</main></body></html>`;
    const deepRes = Edit.extractDocumentBuilderBlocks(deep, DP);
    expect(deepRes.blocks.map((b) => b.type)).toEqual(['rawhtml']);
    expect(deepRes.stats.roundTripSafe).toBe(false);
  });

  it('extractTableGridFromHtml + rebuildTableFromGrid round-trip tfoot semantically with headers and borders', () => {
    const html = `<!doctype html><html lang="en"><body><main>
      <table id="budget">
        <caption>FY2026 Summary</caption>
        <thead>
          <tr><th rowspan="2">Dept</th><th colspan="2">Totals</th></tr>
          <tr><th>Plan</th><th>Actual</th></tr>
        </thead>
        <tbody>
          <tr><th>Transit</th><td>10</td><td>12</td></tr>
        </tbody>
        <tfoot>
          <tr><th scope="row">Total</th><td>10</td><td>12</td></tr>
        </tfoot>
      </table>
    </main></body></html>`;

    const extracted = Edit.extractTableGridFromHtml(html, 'budget', DP);
    expect(extracted.ok).toBe(true);
    expect(extracted.grid.rows[3].section).toBe('foot');

    const rebuilt = Edit.rebuildTableFromGrid(extracted.grid, { tableId: 'budget', idPrefix: 'b' });
    expect(rebuilt.ok).toBe(true);
    expect(rebuilt.meta.footRows).toBe(1);
    expect(rebuilt.html).toContain('<tfoot>');
    expect(rebuilt.html).toContain('border-top:2px solid');

    const d = new DP().parseFromString(rebuilt.html, 'text/html');
    const footTds = Array.from(d.querySelectorAll('tfoot td'));
    expect(footTds).toHaveLength(2);
    const h0 = footTds[0].getAttribute('headers').split(/\s+/).map((id) => d.getElementById(id).textContent.trim());
    const h1 = footTds[1].getAttribute('headers').split(/\s+/).map((id) => d.getElementById(id).textContent.trim());
    expect(h0).toEqual(expect.arrayContaining(['Totals', 'Plan', 'Total']));
    expect(h1).toEqual(expect.arrayContaining(['Totals', 'Actual', 'Total']));

    // Existing tables without tfoot omit footRows from meta and emit no <tfoot>
    const noFoot = Edit.rebuildTableFromGrid({
      rows: [
        { section: 'head', cells: [{ text: 'A', isHeader: true }, { text: 'B', isHeader: true }] },
        { cells: [{ text: '1' }, { text: '2' }] },
      ],
    });
    expect(noFoot.ok).toBe(true);
    expect(noFoot.html).not.toContain('<tfoot>');
    expect('footRows' in noFoot.meta).toBe(false);
  });

  it('getStarterEduStemLexicon is opt-in, copy-safe, and powers case-sensitive edu-stem SSML shorthand', () => {
    const en = NarrationPlan.getStarterEduStemLexicon('en-US');
    for (const k of ['IEP', 'FAPE', 'LRE', 'FERPA', 'IDEA', 'MTSS', 'PBIS', 'ESSA', 'PDF/UA', 'WCAG', 'ADA', 'STEM']) {
      expect(typeof en[k]).toBe('string');
      expect(en[k].length).toBeGreaterThan(0);
    }
    en.IEP = 'MUTATED';
    expect(NarrationPlan.getStarterEduStemLexicon('en').IEP).toBe('I E P');
    expect(NarrationPlan.getStarterEduStemLexicon('es')).toEqual({});

    // Never forced automatically
    const defaultSsml = NarrationPlan.buildSsmlSnippet([{ text: 'Review IEP and PDF/UA rules.' }]);
    expect(defaultSsml).not.toContain('<sub');

    // Opt-in edu-stem shorthand is case-sensitive so prose words ("idea", "stem") are preserved
    const ssml = NarrationPlan.buildSsmlSnippet(
      [{ text: 'Good idea: review the IEP, IDEA, PDF/UA, and STEM stem plan.' }],
      { lang: 'en-US', lexicon: 'edu-stem' },
    );
    expect(ssml).toContain('<sub alias="I E P">IEP</sub>');
    expect(ssml).toContain('<sub alias="I D E A">IDEA</sub>');
    expect(ssml).toContain('<sub alias="P D F U A">PDF/UA</sub>');
    expect(ssml).toContain('<sub alias="stem">STEM</sub>');
    expect(ssml).toContain('Good idea:');
    expect(ssml).toContain('and <sub alias="stem">STEM</sub> stem plan.');

    // Unsupported language returns empty starter lexicon
    const frSsml = NarrationPlan.buildSsmlSnippet([{ text: 'Plan IEP.' }], { lang: 'fr-FR', lexicon: 'edu-stem' });
    expect(frSsml).not.toContain('<sub');
  });
});
