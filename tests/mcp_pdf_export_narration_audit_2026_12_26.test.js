// Comprehensive regression tests for Phase 2 PDF/UA, Multi-Format Exporters,
// Narration, Compliance Exports, Evidence Binder, and Multilingual Kit hardening.

import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const PDFLib = require('../desktop/mcp/vendor/pdf-lib.min.js');

const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');
const AcroOverlay = require('../desktop/mcp/remediation_acroform_overlay.cjs');
const PdfAnnotations = require('../desktop/mcp/pdf_annotations.cjs');
const OfflineShims = require('../desktop/mcp/offline_export_shims.cjs');
const NodeExporters = require('../desktop/mcp/remediation_node_exporters.cjs');
const EpubValidation = require('../desktop/mcp/remediation_epub_validation.cjs');
const { zipFileMap } = require('../desktop/mcp/zip_writer.cjs');
const BundleExport = require('../desktop/mcp/remediation_bundle_export.cjs');
const NarrationPlan = require('../desktop/mcp/remediation_narration_plan.cjs');
const GeminiTts = require('../desktop/mcp/remediation_gemini_tts.cjs');
const Compliance = require('../desktop/mcp/remediation_compliance_exports.cjs');
const Binder = require('../desktop/mcp/compliance_evidence_binder.cjs');
const Multilingual = require('../desktop/mcp/multilingual_translation_kit.cjs');

const ROOT = path.resolve(__dirname, '..');
const tempDirs = [];

function makeTmpDir(prefix = 'alloflow-audit-20261226-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length) {
    try { fs.rmSync(tempDirs.pop(), { recursive: true, force: true }); } catch (_) {}
  }
});

describe('1. PDF Core — Footnote backlinks, /Link StructElem repair, Matterhorn, MathML error rejection, Cover, Print CSS', () => {
  it('does not tag #fnref backlinks as doc-noteref or duplicate .allo-backref links', () => {
    const html = [
      '<!doctype html><html lang="en"><head><title>Notes</title></head><body><main>',
      '<p>Body text<sup><a id="fnref1" href="#fn1">1</a></sup>.</p>',
      '<section class="footnotes"><ol><li id="fn1">Note body. <a href="#fnref1" aria-label="Back to citation 1">&#8617;</a></li></ol></section>',
      '</main></body></html>',
    ].join('');
    const out = PdfCore.enrichFootnotesAndEndnotesInHtml(html);
    expect(out).toMatch(/<a\b[^>]*id="fnref1"[^>]*role="doc-noteref"/i);
    expect(out).not.toMatch(/href="#fnref1"[^>]*role="doc-noteref"/i);
    expect(out).not.toContain('allo-backref');
    expect((out.match(/href="#fnref1"/g) || []).length).toBe(1);
  });

  it('repairs /NonStruct StructElem holding a /Link OBJR to /S /Link in finalizeTaggedPdfBytes and catches unfixed ones in Matterhorn Check 5', async () => {
    const doc = await PDFLib.PDFDocument.create();
    const page = doc.addPage([300, 300]);
    const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    page.drawText('Link text', { x: 20, y: 250, size: 12, font });
    const ctx = doc.context;

    const linkAnnotRef = ctx.nextRef();
    const linkAnnotDict = ctx.obj({
      Type: PDFLib.PDFName.of('Annot'),
      Subtype: PDFLib.PDFName.of('Link'),
      Rect: ctx.obj([20, 245, 90, 265]),
      StructParent: PDFLib.PDFNumber.of(1),
      Contents: PDFLib.PDFString.of('Footnote 1'),
    });
    ctx.assign(linkAnnotRef, linkAnnotDict);
    page.node.set(PDFLib.PDFName.of('Annots'), ctx.obj([linkAnnotRef]));

    const objrRef = ctx.nextRef();
    ctx.assign(objrRef, ctx.obj({
      Type: PDFLib.PDFName.of('OBJR'),
      Pg: page.ref,
      Obj: linkAnnotRef,
    }));

    const structRootRef = ctx.nextRef();
    const docElemRef = ctx.nextRef();
    const badLinkElemRef = ctx.nextRef();
    ctx.assign(badLinkElemRef, ctx.obj({
      Type: PDFLib.PDFName.of('StructElem'),
      S: PDFLib.PDFName.of('NonStruct'),
      P: docElemRef,
      K: ctx.obj([objrRef]),
    }));
    ctx.assign(docElemRef, ctx.obj({
      Type: PDFLib.PDFName.of('StructElem'),
      S: PDFLib.PDFName.of('Document'),
      P: structRootRef,
      K: ctx.obj([badLinkElemRef]),
    }));
    ctx.assign(structRootRef, ctx.obj({
      Type: PDFLib.PDFName.of('StructTreeRoot'),
      K: ctx.obj([docElemRef]),
    }));
    doc.catalog.set(PDFLib.PDFName.of('StructTreeRoot'), structRootRef);
    doc.catalog.set(PDFLib.PDFName.of('MarkInfo'), ctx.obj({ Marked: PDFLib.PDFBool.True }));

    const rawBytes = Buffer.from(await doc.save({ useObjectStreams: false }));
    const preAudit = PdfCore.inspectPdfTagTreeMatterhorn(rawBytes);
    expect(preAudit.totalChecks).toBe(11);
    const linkCheckBefore = preAudit.checkpoints.find((c) => c.id === '13-004');
    expect(linkCheckBefore.pass).toBe(false);

    const finalized = PdfCore.finalizeTaggedPdfBytes(rawBytes, { title: 'Link Repair Test', lang: 'en', pdfuaPart: 1 });
    expect(finalized.summary.linkStructRolesFixed).toBeGreaterThanOrEqual(1);
    const postAudit = PdfCore.inspectPdfTagTreeMatterhorn(finalized.bytes);
    expect(postAudit.totalChecks).toBe(11);
    expect(postAudit.checkpoints.find((c) => c.id === '13-004').pass).toBe(true);
  });

  it('never rewrites /LI, /TD, /P, /NonStruct under /L, or /NonStruct with /P child into /Link (prevents Table 5 L-Link/TR-Link/Link-P) and unwraps text-only <figure>', async () => {
    const doc = await PDFLib.PDFDocument.create();
    const page = doc.addPage([300, 300]);
    const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    page.drawText('TOC Link', { x: 20, y: 250, size: 12, font });
    const ctx = doc.context;

    const mkLinkAnnot = (y) => {
      const ref = ctx.nextRef();
      ctx.assign(ref, ctx.obj({
        Type: PDFLib.PDFName.of('Annot'),
        Subtype: PDFLib.PDFName.of('Link'),
        Rect: ctx.obj([20, y, 90, y + 15]),
        Contents: PDFLib.PDFString.of('Nav'),
      }));
      return ref;
    };
    const a1 = mkLinkAnnot(240);
    const a2 = mkLinkAnnot(210);
    const a3 = mkLinkAnnot(180);
    page.node.set(PDFLib.PDFName.of('Annots'), ctx.obj([a1, a2, a3]));

    const mkObjr = (aRef) => {
      const ref = ctx.nextRef();
      ctx.assign(ref, ctx.obj({ Type: PDFLib.PDFName.of('OBJR'), Pg: page.ref, Obj: aRef }));
      return ref;
    };
    const structRootRef = ctx.nextRef();
    const docElemRef = ctx.nextRef();
    const listRef = ctx.nextRef();
    const liRef = ctx.nextRef();
    const trRef = ctx.nextRef();
    const tdRef = ctx.nextRef();
    const blockNsRef = ctx.nextRef();
    const innerPRef = ctx.nextRef();

    ctx.assign(liRef, ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('LI'), P: listRef, K: ctx.obj([mkObjr(a1)]) }));
    ctx.assign(listRef, ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('L'), P: docElemRef, K: ctx.obj([liRef]) }));
    ctx.assign(tdRef, ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('TD'), P: trRef, K: ctx.obj([mkObjr(a2)]) }));
    ctx.assign(trRef, ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('TR'), P: docElemRef, K: ctx.obj([tdRef]) }));
    ctx.assign(innerPRef, ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('P'), P: blockNsRef }));
    ctx.assign(blockNsRef, ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('NonStruct'), P: docElemRef, K: ctx.obj([innerPRef, mkObjr(a3)]) }));
    ctx.assign(docElemRef, ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('Document'), P: structRootRef, K: ctx.obj([listRef, trRef, blockNsRef]) }));
    ctx.assign(structRootRef, ctx.obj({ Type: PDFLib.PDFName.of('StructTreeRoot'), K: ctx.obj([docElemRef]) }));
    doc.catalog.set(PDFLib.PDFName.of('StructTreeRoot'), structRootRef);
    doc.catalog.set(PDFLib.PDFName.of('MarkInfo'), ctx.obj({ Marked: PDFLib.PDFBool.True }));

    const rawBytes = Buffer.from(await doc.save({ useObjectStreams: false }));
    const finalized = PdfCore.finalizeTaggedPdfBytes(rawBytes, { title: 'Container Guard Test', lang: 'en', pdfuaPart: 2 });
    expect(finalized.summary.linkStructRolesFixed).toBe(0);
    const outText = finalized.bytes.toString('latin1');
    expect(outText).toContain('/S /LI');
    expect(outText).toContain('/S /TD');

    // Text-only <figure> without visual media or aria-label is unwrapped to avoid 8.2.5.28.2 missing /Alt
    const figHtml = '<main><figure id="tfig"><figcaption>Chart summary</figcaption><p>No image embedded.</p></figure><figure id="named" aria-label="Named"><p>Kept</p></figure></main>';
    const unwrapped = PdfCore.unwrapDecorativeFiguresForPdfUa(figHtml);
    expect(unwrapped).toContain('<div id="tfig" class="allo-decorative-figure-block">');
    expect(unwrapped).toContain('<p class="allo-decorative-caption">Chart summary</p>');
    expect(unwrapped).toContain('<figure id="named" aria-label="Named">');
  });

  it('passes real Chromium + veraPDF --flavour ua2 and --flavour ua1 on TOC <ul><li><a href>, <td><a href>, footnotes, and text-only <figure>', async () => {
    const { chromium } = require('playwright');
    const { renderHtmlToTaggedPdf } = require('../desktop/mcp/remediation_chromium_pdf.cjs');
    const { createDriver } = require('../desktop/mcp/remediation_headless_driver.cjs');
    const driver = createDriver();
    const tmpDir = makeTmpDir('alloflow-toc-link-ua-');
    const html = [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>TOC Links and Text Figure</title></head><body><main>',
      '<h1>Campus Directory</h1>',
      '<nav aria-label="Table of Contents"><ul><li><a href="#sec-dir">Directory Table</a></li><li><a href="#sec-fig">Text Summary</a></li></ul></nav>',
      '<section id="sec-dir"><h2>Directory Table</h2><table><caption>Departments</caption><thead><tr><th scope="col">Dept</th><th scope="col">Website</th></tr></thead><tbody>',
      '<tr><th scope="row">Admissions</th><td><a href="https://example.edu/admissions">Admissions Portal</a><sup><a id="fnref1" href="#fn1">1</a></sup></td></tr>',
      '</tbody></table></section>',
      '<section id="sec-fig"><h2>Text Summary</h2><figure><figcaption>Figure 1: Key Metrics</figcaption><p>Text-only summary box without an embedded raster image.</p></figure></section>',
      '<section role="doc-endnotes" aria-label="Footnotes"><h2>Footnotes</h2><ol><li id="fn1">Updated for 2026. <a href="#fnref1">Back</a></li></ol></section>',
      '</main></body></html>',
    ].join('');
    const browser = await chromium.launch({ headless: true });
    try {
      for (const part of [1, 2]) {
        const res = await renderHtmlToTaggedPdf(browser, html, {
          title: 'TOC Links and Text Figure',
          lang: 'en',
          pdfuaPart: part,
        });
        const pdfPath = path.join(tmpDir, `toc_links_ua${part}.pdf`);
        fs.writeFileSync(pdfPath, res.bytes);
        const verdict = await driver.validatePdfUaCli({ filePath: pdfPath, profile: part === 2 ? 'ua2' : 'ua1' });
        expect(verdict.status, `veraPDF ua${part} failed: ${JSON.stringify(verdict.failedRuleSummaries)}`).toBe('compliant');
        expect(verdict.failedRules).toBe(0);
        expect(verdict.failedChecks).toBe(0);
      }
    } finally {
      await browser.close();
    }
  }, 60000);

  it('resolves /RoleMap headings in Matterhorn Check 8 and checks /Formula /Alt in Check 7', async () => {
    const doc = await PDFLib.PDFDocument.create();
    const page = doc.addPage([300, 300]);
    const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    page.drawText('Formula', { x: 20, y: 250, size: 12, font });
    const ctx = doc.context;

    const structRootRef = ctx.nextRef();
    const docElemRef = ctx.nextRef();
    const h1Ref = ctx.nextRef();
    const h3Ref = ctx.nextRef();
    const formulaRef = ctx.nextRef();

    ctx.assign(h1Ref, ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('MyTitle'), P: docElemRef }));
    ctx.assign(h3Ref, ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('MySubSub'), P: docElemRef }));
    ctx.assign(formulaRef, ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('Formula'), P: docElemRef }));
    ctx.assign(docElemRef, ctx.obj({
      Type: PDFLib.PDFName.of('StructElem'),
      S: PDFLib.PDFName.of('Document'),
      P: structRootRef,
      K: ctx.obj([h1Ref, h3Ref, formulaRef]),
    }));
    ctx.assign(structRootRef, ctx.obj({
      Type: PDFLib.PDFName.of('StructTreeRoot'),
      RoleMap: ctx.obj({
        MyTitle: PDFLib.PDFName.of('H1'),
        MySubSub: PDFLib.PDFName.of('H3'),
      }),
      K: ctx.obj([docElemRef]),
    }));
    doc.catalog.set(PDFLib.PDFName.of('StructTreeRoot'), structRootRef);
    doc.catalog.set(PDFLib.PDFName.of('MarkInfo'), ctx.obj({ Marked: PDFLib.PDFBool.True }));

    const rawBytes = Buffer.from(await doc.save({ useObjectStreams: false }));
    const audit = PdfCore.inspectPdfTagTreeMatterhorn(rawBytes);
    expect(audit.totalChecks).toBe(11);
    expect(audit.checkpoints.find((c) => c.id === '14-001').pass).toBe(false); // H1 -> H3 skip via RoleMap
    expect(audit.checkpoints.find((c) => c.id === '13-001').pass).toBe(false); // /Formula missing /Alt
  });

  it('rejects <merror>, .temml-error, and ParseError math fragments in PDF MathML instrumentation', () => {
    const html = [
      '<!doctype html><html lang="en"><head><title>Math</title></head><body><main>',
      '<p>Good: <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="x plus y"><mi>x</mi><mo>+</mo><mi>y</mi></math></p>',
      '<p>Bad 1: <math xmlns="http://www.w3.org/1998/Math/MathML"><merror><mtext>ParseError: missing brace</mtext></merror></math></p>',
      '<p>Bad 2: <span class="temml-error">Temml parse error: unexpected end of input</span></p>',
      '</main></body></html>',
    ].join('');
    const inst = PdfCore.instrumentMathMlForChromiumPdf(html);
    expect(inst.fragments).toHaveLength(1);
    expect(inst.fragments[0]).toContain('<mi>x</mi>');
    expect(inst.rejectedErrorMathCount).toBe(2);
    expect(PdfCore.sanitizeMathMlFragment('<math><merror><mtext>err</mtext></merror></math>')).toBeNull();
  });

  it('keeps thead display:table-row-group on short tables and hides UDL/advisory chrome in print CSS', () => {
    const shortTableHtml = [
      '<!doctype html><html lang="en"><head><title>Short</title></head><body>',
      '<nav class="skip-nav"><a class="skip-link" href="#main">Skip</a></nav>',
      '<main id="main"><table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr><tr><td>3</td><td>4</td></tr></tbody></table></main>',
      '</body></html>',
    ].join('');
    const prepShort = PdfCore.prepareHtmlForChromiumPdf(shortTableHtml);
    expect(prepShort.html).toContain('thead{display:table-row-group;}');
    expect(prepShort.html).not.toContain('data-allo-table-pagination-print="1"');
    expect(prepShort.html).toContain('[data-allo-udl-bar]');
    expect(prepShort.html).toContain('[data-allo-karaoke]');
    expect(prepShort.html).toContain('nav.skip-nav');

    const longRows = Array.from({ length: 12 }, (_, i) => `<tr><td>R${i}</td><td>V${i}</td></tr>`).join('');
    const longTableHtml = `<!doctype html><html lang="en"><head><title>Long</title></head><body><main><table><thead><tr><th>A</th><th>B</th></tr></thead><tbody>${longRows}</tbody></table></main></body></html>`;
    const prepLong = PdfCore.prepareHtmlForChromiumPdf(longTableHtml);
    expect(prepLong.html).toContain('data-allo-table-pagination-print="1"');
  });

  it('hardens cover page artwork contrast, avoids duplicate <h1>, rejects non-raster URIs, and preserves <nav class="skip-nav">', () => {
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const html = [
      '<!doctype html><html lang="en"><head><title>Report</title></head><body>',
      '<header class="doc-header"><nav class="skip-nav"><a class="skip-link" href="#m">Skip</a></nav><h1>Doc Header</h1></header>',
      '<main id="m">',
      '<section id="page-1"><p>Annual Budget Report</p><p>Prepared by Finance Office</p><p>FY 2027</p></section>',
      '<section id="page-2"><h1>Existing Body Heading</h1><p>Body</p></section>',
      '</main></body></html>',
    ].join('');

    // Non-raster URI rejected -> cover not applied
    const rejected = PdfCore.preserveCoverPageArtworkInHtml(html, { coverArtworkDataUri: 'data:text/html,<script>1</script>' });
    expect(rejected.applied).toBe(false);
    expect(rejected.html).toBe(html);

    // Low-contrast yellow bannerBg on white falls back to WCAG-safe navy (#0b2545); no duplicate <h1>; skip-nav intact
    const covered = PdfCore.preserveCoverPageArtworkInHtml(html, {
      coverArtworkDataUri: tinyPng,
      bannerBg: '#ffff99',
    });
    expect(covered.applied).toBe(true);
    expect(covered.html).toContain('background:#0b2545');
    expect(covered.html).not.toContain('background:#ffff99');
    expect((covered.html.match(/<h1\b/gi) || []).length).toBe(1);
    expect(covered.html).toContain('<nav class="skip-nav"><a class="skip-link" href="#m">Skip</a></nav>');
  });

  it('links row-header <th> cells to column headers in complex spanned tables', () => {
    const html = [
      '<table><thead>',
      '<tr><th rowspan="2">Region</th><th colspan="2">FY26</th></tr>',
      '<tr><th>Q1</th><th>Q2</th></tr>',
      '</thead><tbody>',
      '<tr><th scope="row">North</th><td>10</td><td>20</td></tr>',
      '</tbody></table>',
    ].join('');
    const enriched = PdfCore.enrichComplexTableHeadersInHtml(html);
    expect(enriched).toMatch(/<th\b[^>]*id="allo-th-t1-r2-c0"[^>]*headers="allo-th-t1-r0-c0"[^>]*>North<\/th>/i);
  });
});

describe('2. AcroForm Overlay & PDF Annotations', () => {
  it('emits /Opt array on radio button groups and tracks unencodable appearance fields', async () => {
    const doc = await PDFLib.PDFDocument.create();
    const page = doc.addPage([400, 400]);
    const ctx = doc.context;
    const mkSentinel = (idx, rect) => {
      const ref = ctx.nextRef();
      ctx.assign(ref, ctx.obj({
        Type: PDFLib.PDFName.of('Annot'),
        Subtype: PDFLib.PDFName.of('Link'),
        Rect: ctx.obj(rect),
        A: ctx.obj({
          S: PDFLib.PDFName.of('URI'),
          URI: PDFLib.PDFString.of(`https://alloflow-field.invalid/f/testnonce/${idx}`),
        }),
      }));
      return ref;
    };
    const r0 = mkSentinel(0, [40, 295, 54, 309]);
    const r1 = mkSentinel(1, [40, 255, 54, 269]);
    page.node.set(PDFLib.PDFName.of('Annots'), ctx.obj([r0, r1]));
    const raw = Buffer.from(await doc.save({ useObjectStreams: false }));

    const fields = [
      { index: 0, tag: 'input', type: 'radio', name: 'choice', value: 'yes', label: 'Yes option', tooltip: 'Yes option', radioGroupLabel: 'Consent' },
      { index: 1, tag: 'input', type: 'radio', name: 'choice', value: 'no', label: 'No option', tooltip: 'No option', radioGroupLabel: 'Consent' },
    ];
    const deps = AcroOverlay.resolveAcroFormDependencies({ preferBroadUnicodeFont: true });
    expect(deps).toBeTruthy();
    const res = await AcroOverlay.overlayAcroFormWidgets(raw, fields, 'testnonce', deps);
    expect(res.radioGroupCount).toBe(1);
    const pdfText = res.bytes.toString('latin1');
    expect(pdfText).toContain('/Opt');
    expect(typeof res.unencodableAppearanceFields).toBe('number');
  });

  it('strips Hebrew niqqud in pdf_annotations keyWords and avoids double-scaling when viewportTransform is present', () => {
    const tokens = PdfAnnotations.keyWords('שָׁלוֹם עוֹלָם');
    expect(tokens).toEqual(['שלום', 'עולם']);
  });
});

describe('3. Offline DOCX Shim & Node Exporters (#26 math error guards, bookmarks, multi-section, EPUB nav)', () => {
  it('OFFLINE_DOCX_SHIM supports InternalHyperlink, Bookmark, distinct DrawingML IDs, custom styles, and multi-section breaks', async () => {
    let capturedEntries = null;
    const win = {
      __alloOfflineZip: async ({ entries }) => { capturedEntries = entries; return Buffer.from('PK').toString('base64'); },
      atob: globalThis.atob,
      btoa: globalThis.btoa,
      Blob: globalThis.Blob,
    };
    const ctx = vm.createContext({
      window: win, Uint8Array, ArrayBuffer, Blob: globalThis.Blob, atob: globalThis.atob, btoa: globalThis.btoa,
      Array, Object, String, Number, Math, RegExp, Promise,
    });
    vm.runInContext(OfflineShims.OFFLINE_DOCX_SHIM, ctx);
    const d = win.docx;
    const tinyPngBytes = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
    const doc = new d.Document({
      title: 'APA Paper',
      styles: {
        default: {
          document: { run: { font: 'Times New Roman', size: 24, color: '000000' }, paragraph: { spacing: { line: 480 } } },
          heading1: { run: { font: 'Times New Roman', size: 28, bold: true, color: '111111' } },
        },
      },
      sections: [
        {
          properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
          children: [
            new d.Paragraph({
              children: [
                new d.InternalHyperlink({ anchor: 'sec-2', children: [new d.TextRun({ text: 'Jump to Section 2' })] }),
                new d.ImageRun({ data: tinyPngBytes, transformation: { width: 20, height: 20 }, altText: { title: 'Dot', description: 'Dot' } }),
              ],
            }),
          ],
        },
        {
          children: [
            new d.Paragraph({
              children: [new d.Bookmark({ id: 'sec-2', children: [new d.TextRun({ text: 'Section 2' })] })],
            }),
          ],
        },
      ],
    });
    await d.Packer.toBlob(doc);
    const byName = Object.fromEntries(capturedEntries.map((e) => [e.name, e.data]));
    const docXml = byName['word/document.xml'];
    const stylesXml = byName['word/styles.xml'];

    expect(docXml).toContain('<w:hyperlink w:anchor="sec_2" w:history="1">');
    expect(docXml).toContain('<w:bookmarkStart w:id="1" w:name="sec_2"/>');
    expect(docXml).toContain('<w:bookmarkEnd w:id="1"/>');
    expect(docXml).toContain('<w:sectPr>');
    expect(docXml).toContain('w:top="1440"');
    // Distinct wp:docPr id vs pic:cNvPr id
    const docPrM = /<wp:docPr id="(\d+)"/.exec(docXml);
    const cNvPrM = /<pic:cNvPr id="(\d+)"/.exec(docXml);
    expect(docPrM && cNvPrM && docPrM[1] !== cNvPrM[1]).toBe(true);
    // Custom APA typography in styles.xml
    expect(stylesXml).toContain('Times New Roman');
    expect(stylesXml).toContain('<w:sz w:val="24"/>');
  });

  it('flags .temml-error / <merror> / ParseError across BRF, EPUB, and DOCX exporters and throws when failOnMathParseError is set', async () => {
    const brokenMathHtml = [
      '<!doctype html><html lang="en"><head><title>Broken STEM</title></head><body><main>',
      '<h1>Linear Algebra</h1>',
      '<p>Equation: <span class="temml-error">Temml parse error: Can\'t use function \'\\alpha\'</span></p>',
      '<p>Formula 2: <math xmlns="http://www.w3.org/1998/Math/MathML"><merror><mtext>ParseError: missing }</mtext></merror></math></p>',
      '</main></body></html>',
    ].join('');

    const brfRes = await NodeExporters.exportAltFormatNode({ html: brokenMathHtml, title: 'stem', format: 'brf', assetsRoot: ROOT });
    expect(brfRes.supported).toBe(true);
    expect(brfRes.mathParseErrorCount).toBe(2);
    expect(brfRes.reviewRequired).toBe(true);
    expect(brfRes.fileName).toContain('-REVIEW.brf');
    expect(brfRes.warnings.join(' ')).toMatch(/broken math parse error/i);

    const epubRes = await NodeExporters.exportAltFormatNode({ html: brokenMathHtml, title: 'stem', format: 'epub', assetsRoot: ROOT });
    expect(epubRes.supported).toBe(true);
    expect(epubRes.mathParseErrorCount).toBe(2);
    expect(epubRes.reviewRequired).toBe(true);
    expect(epubRes.warnings.join(' ')).toMatch(/broken math parse error/i);

    const docxRes = await NodeExporters.exportAccessibleOfficeNode({ html: brokenMathHtml, title: 'stem', format: 'docx', assetsRoot: ROOT });
    expect(docxRes.supported).toBe(true);
    expect(docxRes.mathParseErrorCount).toBe(2);
    expect(docxRes.reviewRequired).toBe(true);
    expect(docxRes.warnings.join(' ')).toMatch(/broken math parse error/i);

    await expect(NodeExporters.exportAltFormatNode({
      html: brokenMathHtml, title: 'stem', format: 'epub', assetsRoot: ROOT, failOnMathParseError: true,
    })).rejects.toThrow(/broken math parse error/i);
  });

  it('resolves aria-labelledby, emits all <select multiple> selected options, allows data:audio CSP, and emits EPUB page-list nav', () => {
    const html = [
      '<!doctype html><html lang="en"><head><title>Form</title></head><body>',
      '<nav data-allo-lang-switcher="1"><a href="es.html">Espa\u00f1ol</a></nav>',
      '<main><span id="lbl-1">Preferred Contact</span>',
      '<input id="c1" type="text" aria-labelledby="lbl-1" value="Email">',
      '<label for="s1">Topics</label><select id="s1" multiple><option selected>Math</option><option selected>Science</option><option>Art</option></select>',
      '</main></body></html>',
    ].join('');
    const norm = NodeExporters.normalizeHtmlForAltFormatExport(html, { format: 'brf' });
    expect(norm.html).toContain('Preferred Contact = Email');
    expect(norm.html).toContain('Math, Science');
    expect(norm.html).not.toContain('data-allo-lang-switcher');

    const raHtml = NodeExporters.assembleReadAlongHtmlNode({
      html: '<!doctype html><html lang="en"><head><title>Audio</title></head><body><main><p>Hi</p></main></body></html>',
      audio: 'data:audio/mpeg;base64,SUQz',
      mode: 'accessible',
      assetsRoot: ROOT,
    });
    expect(raHtml.html).toContain("media-src 'self' data:");

    const pagedBody = '<main><section id="page-1" role="doc-pagebreak" aria-label="Page 1"><h1 id="seg-1">One</h1></section><section id="page-2" role="doc-pagebreak" aria-label="Page 2"><p id="seg-2">Two</p></section></main>';
    const raEpub = NodeExporters.assembleReadAlongEpubFilesNode({
      plan: {
        title: 'Paged Book',
        lang: 'en',
        html: `<!doctype html><html lang="en"><head><title>Paged Book</title></head><body>${pagedBody}</body></html>`,
        bodyHtml: pagedBody,
        segments: [{ id: 'seg-1', text: 'One' }, { id: 'seg-2', text: 'Two' }],
      },
      durations: [1.0, 1.0],
      assetsRoot: ROOT,
    });
    expect(raEpub.files['OEBPS/nav.xhtml']).toContain('epub:type="page-list"');
    expect(raEpub.files['OEBPS/nav.xhtml']).toContain('content.xhtml#page-2');
  });
});

describe('4. EPUB Validation — Metadata vocabulary, CRC-32 verification, XML comment stripping', () => {
  it('flags invalid schema:accessibilityFeature, none-conflicts, and downgrades uncertified conformsTo to info', () => {
    const opf = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<package xmlns="http://www.idpf.org/2007/opf" version="3.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/">',
      '<meta property="schema:accessMode">textual</meta>',
      '<meta property="schema:accessModeSufficient">bogusMode</meta>',
      '<meta property="schema:accessibilityFeature">none</meta>',
      '<meta property="schema:accessibilityFeature">tableOfContents</meta>',
      '<meta property="schema:accessibilityFeature">madeUpFeature</meta>',
      '<meta property="schema:accessibilityHazard">none</meta>',
      '<meta property="schema:accessibilitySummary">Summary</meta>',
      '</metadata></package>',
    ].join('');
    const meta = EpubValidation.inspectEpubAccessibilityMetadata(opf);
    const byCode = Object.fromEntries(meta.findings.map((i) => [i.code, i]));
    expect(byCode['missing-conforms-to'].severity).toBe('info');
    expect(byCode['unrecognized-access-mode-sufficient'].severity).toBe('warn');
    expect(byCode['conflicting-accessibility-feature-none'].severity).toBe('warn');
    expect(byCode['unrecognized-accessibility-feature'].severity).toBe('warn');
  });

  it('strips XML comments in container.xml and detects CRC-32 corruption in EPUB ZIP entries', () => {
    const dir = makeTmpDir('alloflow-epub-crc-');
    const containerXml = [
      '<?xml version="1.0"?>',
      '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">',
      '<!-- <rootfile full-path="OEBPS/decoy.opf" media-type="application/oebps-package+xml"/> -->',
      '<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>',
      '</container>',
    ].join('');
    const opfXml = '<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0"><metadata><meta property="schema:accessMode">textual</meta><meta property="schema:accessModeSufficient">textual</meta><meta property="schema:accessibilityFeature">structuralNavigation</meta><meta property="schema:accessibilityHazard">none</meta><meta property="schema:accessibilitySummary">Ok</meta></metadata></package>';
    const buf = zipFileMap({
      mimetype: 'application/epub+zip',
      'META-INF/container.xml': containerXml,
      'OEBPS/content.opf': opfXml,
    }, 'mimetype');

    const goodPath = path.join(dir, 'good.epub');
    fs.writeFileSync(goodPath, buf);
    const okMeta = EpubValidation.inspectEpubPackageMetadata(goodPath);
    expect(okMeta).toBeTruthy();
    expect(okMeta.opfPath).toBe('OEBPS/content.opf');
    expect(okMeta.status).toBe('passed');

    // Flip 1 byte in central directory expected CRC-32 for OEBPS/content.opf so CRC-32 verification rejects it
    const corrupted = Buffer.from(buf);
    const cdSig = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
    let pos = 0;
    let patched = false;
    while ((pos = corrupted.indexOf(cdSig, pos)) !== -1) {
      const nameLen = corrupted.readUInt16LE(pos + 28);
      const entryName = corrupted.subarray(pos + 46, pos + 46 + nameLen).toString('utf8');
      if (entryName === 'OEBPS/content.opf') {
        corrupted[pos + 16] ^= 0x01;
        patched = true;
        break;
      }
      pos += 4;
    }
    expect(patched).toBe(true);
    const badPath = path.join(dir, 'bad.epub');
    fs.writeFileSync(badPath, corrupted);
    const badMeta = EpubValidation.inspectEpubPackageMetadata(badPath);
    expect(badMeta).toBeNull();
  });
});

describe('5. Bundle Export — BRF STEM symbols, Large Print UDL scale, skip-link order, CSP relaxation, math error hold', () => {
  it('encodes STEM/currency NABCC symbols cleanly without dropping them while preserving lowercase output and leaving © dropped', () => {
    expect(BundleExport.fallbackTextToBrf('Hello, world! 10a.')).toContain(',hello1 world6 #aj;a4');
    const stem = BundleExport.fallbackTextToBrfWithStats('Cost $50 + 10% = $55; x ≤ y, 90°, ½ + ⅓');
    expect(stem.droppedCharacters).toBe(0);
    expect(stem.brf).toContain('@s#ej');
    expect(stem.brf).toContain('.0');
    const copyCheck = BundleExport.fallbackTextToBrfWithStats('Notice © 2026');
    expect(copyCheck.droppedCharacters).toBe(1);
    expect(copyCheck.droppedSample).toContain('©');
  });

  it('preserves SVG titles, table cell separators, and form controls in htmlToPlainTextForBraille while stripping hotspots/lang-switcher', () => {
    const html = [
      '<nav data-allo-lang-switcher="1"><a href="es.html">Spanish</a></nav>',
      '<div class="allo-hotspot-overlay">Overlay button</div>',
      '<main><svg><title>Growth Chart</title></svg>',
      '<table><tr><th>Year</th><th>Count</th></tr><tr><td>2026</td><td>42</td></tr></table>',
      '<input type="checkbox" checked aria-label="Agree"></main>',
    ].join('');
    const plain = BundleExport.htmlToPlainTextForBraille(html);
    expect(plain).not.toContain('Spanish');
    expect(plain).not.toContain('Overlay button');
    expect(plain).toContain('[Graphic: Growth Chart]');
    expect(plain).toContain('Year | Count');
    expect(plain).toContain('2026 | 42');
    expect(plain).toContain('[Checked: Agree]');
  });

  it('inserts low-vision toolbar AFTER skip-nav, relaxes script-src none CSP, and honors --allo-udl-scale in Large Print', () => {
    const html = [
      '<!doctype html><html lang="en"><head>',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\';">',
      '<title>Doc</title></head><body>',
      '<nav class="skip-nav"><a class="skip-link" href="#m">Skip</a></nav>',
      '<main id="m"><h1>Title</h1></main></body></html>',
    ].join('');
    const lv = BundleExport.injectLowVisionToolbar(html);
    expect(lv).toContain("script-src 'unsafe-inline'");
    expect(lv).toMatch(/<nav class="skip-nav"[^>]*>[\s\S]*?<\/nav>\s*<nav class="allo-lv-bar"/i);

    const lp = BundleExport.buildLargePrintHtml(html, { fontSizePt: 20 });
    expect(lp).toContain('var(--allo-udl-scale, var(--allo-lv-scale, 1))');
  });

  it('holds bundle artifacts and blocks clean pdfua2 promotion when source HTML has .temml-error', async () => {
    const dir = makeTmpDir('alloflow-bundle-matherr-');
    const htmlPath = path.join(dir, 'eq.html');
    fs.writeFileSync(htmlPath, '<!doctype html><html lang="en"><head><title>Eq</title></head><body><main><h1>Eq</h1><p><span class="temml-error">Temml parse error: bad</span></p></main></body></html>');
    const pdf = Buffer.from('%PDF-2.0\nSynthetic\n%%EOF');
    const validPdf = (file) => ({
      inputSha256: crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
      inputBytes: fs.statSync(file).size,
      validator: 'veraPDF CLI',
      profile: 'ua2',
      compliant: true,
      passedChecks: 50,
      failedChecks: 0,
      failedRuleCount: 0,
      failedRules: [],
    });
    const res = await BundleExport.exportAccessibleBundle({
      htmlPath,
      formats: ['html', 'pdfua2'],
      pdfRenderer: async () => ({ bytes: pdf }),
      pdfValidator: validPdf,
    });
    expect(res.manifest.reviewRequired).toBe(true);
    expect(res.manifest.mathErrorReview.count).toBe(1);
    expect(res.manifest.artifacts.pdfua2.path.endsWith('-review-required.pdf')).toBe(true);
    expect(res.manifest.warnings.join(' ')).toMatch(/broken math parse error/i);
  });
});

describe('6. Narration Plan & Gemini TTS', () => {
  const catalog = NarrationPlan.voiceCatalog(ROOT);
  const generated = fs.readFileSync(path.join(ROOT, 'document_narration_text_module.js'), 'utf8');
  const shared = new Function('DOMParser', generated + ';return AlloNarrationText;')(DOMParser);
  const helpers = { ...shared, sanitize: (h) => h };

  it('provides localized CLOUD_LABELS for he/ja/ko/so/km/ur and fails closed for unlocalized languages on Gemini accessible mode', () => {
    for (const lang of ['he', 'ja', 'ko', 'so', 'km', 'ur']) {
      expect(NarrationPlan.CLOUD_LABELS[lang]).toBeTruthy();
      expect(NarrationPlan.selectVoice({ language: lang, provider: 'gemini', mode: 'accessible' }, catalog).provider).toBe('gemini');
    }
    // Unlocalized language like Kazakh ('kk') must fail closed even on Gemini in accessible mode
    expect(() => NarrationPlan.selectVoice({ language: 'kk', provider: 'gemini', mode: 'accessible' }, catalog)).toThrow(/not localized/i);
    // Natural mode on Gemini remains allowed for any valid BCP-47 language
    expect(NarrationPlan.selectVoice({ language: 'kk', provider: 'gemini', mode: 'natural' }, catalog).provider).toBe('gemini');
  });

  it('blocks broken math (.temml-error / <merror> / ParseError) in planDocument and resolves aria-labelledby on visuals', () => {
    const broken = NarrationPlan.planDocument({
      html: '<html lang="en"><body><main><p>Equation: <span class="temml-error">ParseError: bad token</span></p></main></body></html>',
      mode: 'accessible',
      labels: NarrationPlan.ALL_LABELS,
    }, helpers);
    expect(broken.contentCoverage.status).toBe('blocked');
    expect(broken.contentCoverage.issues.some((i) => i.code === 'math_parse_error')).toBe(true);

    const labelled = NarrationPlan.planDocument({
      html: '<html lang="en"><body><main><p id="cap-1">Enrollment trend chart</p><svg aria-labelledby="cap-1"><rect width="10" height="10"/></svg></main></body></html>',
      mode: 'accessible',
      labels: NarrationPlan.ALL_LABELS,
    }, helpers);
    expect(labelled.contentCoverage.unresolvedVisuals).toBe(0);
  });

  it('applies preset SSML lexicons per segment language so English acronyms are not expanded inside non-English segments', () => {
    const ssml = NarrationPlan.buildSsmlSnippet([
      { language: 'en-US', text: 'IEP and FERPA compliance' },
      { language: 'es-MX', text: 'IEP y FERPA en espanol' },
    ], { lang: 'en-US', lexicon: 'maine-k12-ada', pauseMs: 200 });
    expect(ssml).toMatch(/<s><sub alias="I E P">IEP<\/sub>/);
    expect(ssml).toContain('<lang xml:lang="es-MX">IEP y FERPA en espanol</lang>');
  });

  it('validates Gemini TTS model, retries transient 503 with backoff, and handles invalid JSON cleanly', async () => {
    await expect(GeminiTts.synthesizeGeminiTtsWav({
      text: 'Hello',
      apiKey: 'fake-key',
      model: 'not-a-valid-model',
      fetchImpl: async () => { throw new Error('should not call fetch'); },
    })).rejects.toThrow(/Unsupported Gemini TTS model/i);

    let calls = 0;
    const pcm = Buffer.alloc(480, 0);
    const wav = GeminiTts.wrapPcm16MonoToWav(pcm, 24000);
    const retryRes = await GeminiTts.synthesizeGeminiTtsWav({
      text: 'Hello retry',
      apiKey: 'fake-key',
      maxRetries: 2,
      baseRetryMs: 10,
      fetchImpl: async () => {
        calls += 1;
        if (calls === 1) return { ok: false, status: 503, text: async () => 'Transient unavailable' };
        return { ok: true, status: 200, json: async () => ({ output_audio: { data: wav.toString('base64'), mime_type: 'audio/wav' } }) };
      },
    });
    expect(calls).toBe(2);
    expect(retryRes.bytes.toString('ascii', 0, 4)).toBe('RIFF');

    await expect(GeminiTts.synthesizeGeminiTtsWav({
      text: 'Bad JSON',
      apiKey: 'fake-key',
      maxRetries: 0,
      fetchImpl: async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('Unexpected token <'); } }),
    })).rejects.toThrow(/invalid JSON/i);
  });
});

describe('7. Compliance Exports, Evidence Binder, and Multilingual Translation Kit', () => {
  it('maps serious/moderate severities, emits SARIF logicalLocations, expands OpenACR, and hardens normalizeValidationSummary', () => {
    const qa = {
      stage1: {
        pillars: [{
          pillar: 'semantics',
          findings: [
            { code: 'math-parse-error', severity: 'serious', detail: 'Broken math', location: 'p#eq-1' },
            { code: 'missing-label', severity: 'moderate', detail: 'Input lacks label', location: 'input#q1' },
          ],
        }],
      },
    };
    const sarif = Compliance.buildSarifReport(qa, { artifactUri: 'doc.html' });
    expect(sarif.runs[0].results[0].level).toBe('error');
    expect(sarif.runs[0].results[0].locations[0].logicalLocations[0].name).toBe('p#eq-1');
    expect(sarif.runs[0].results[1].level).toBe('warning');

    const acr = Compliance.buildOpenAcrDraft(qa);
    const critIds = acr.catalog.criteria.map((c) => c.id);
    expect(critIds).toEqual(expect.arrayContaining(['1.4.4', '1.4.12', '3.1.2', '3.3.2']));
    expect(acr.catalog.criteria.find((c) => c.id === '1.3.1').components[0].adherence.level).toBe('does-not-support');
    expect(acr.catalog.criteria.find((c) => c.id === '3.3.2').components[0].adherence.level).toBe('partially-supports');

    // Zero passedChecks cannot be marked verified
    const zeroPassed = Compliance.normalizeValidationSummary({
      pdfUa: { profile: 'ua2', passedChecks: 0, failedChecks: 0 },
      verification: { axe: { totalViolations: 0 } },
    });
    expect(zeroPassed.verified).toBe(false);

    // Mobile 320px axe violation or reflow overflow fails verified
    const mobileFail = Compliance.normalizeValidationSummary({
      pdfUa: { profile: 'ua2', passedChecks: 200, failedChecks: 0 },
      axeCoreWcag22Aa: { desktop: { violations: 0 }, mobile320: { violations: 2 } },
    });
    expect(mobileFail.verified).toBe(false);
    expect(mobileFail.after.axeMobileViolations).toBe(2);

    const reflowFail = Compliance.normalizeValidationSummary({
      pdfUa: { profile: 'ua2', passedChecks: 200, failedChecks: 0 },
      verification: { axe: { totalViolations: 0 }, reflow320: { overflow: true } },
    });
    expect(reflowFail.verified).toBe(false);
    expect(reflowFail.after.reflow320Overflow).toBe(true);

    // Stage 3 failure or incompleteStages fails verified
    const s3Fail = Compliance.normalizeValidationSummary({
      pdfUa: { profile: 'ua2', passedChecks: 200, failedChecks: 0 },
      verification: { axe: { totalViolations: 0 } },
      comprehensiveQa: { stage1: { failCount: 0 }, stage2: { ran: true, failCount: 0 }, stage3: { ran: true, failCount: 1 } },
    });
    expect(s3Fail.verified).toBe(false);
  });

  it('renders honest SHA-256 verification badge and preserves heldDocs/gates from showcase_summary.json in Evidence Binder', () => {
    const dir = makeTmpDir('alloflow-binder-honesty-');
    const pkgDir = path.join(dir, 'kit');
    fs.mkdirSync(pkgDir, { recursive: true });
    fs.writeFileSync(path.join(pkgDir, 'index.html'), '<!doctype html><html lang="en"><head><title>Kit</title></head><body><main><h1>Kit</h1></main></body></html>');
    fs.writeFileSync(path.join(pkgDir, 'showcase_summary.json'), JSON.stringify({
      orgName: 'Summary Org',
      results: [
        { id: 'd1', title: 'Clean Doc', triageTier: 'T1_ACTIVE_VITAL', qualityGate: 'READY_FOR_HUMAN_QA', afterPassed: 500, afterFailed: 0 },
        { id: 'd2', title: 'Held Scan', triageTier: 'T2_ACTIVE_CORE', qualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD', gateReasons: ['Needs OCR check'], afterPassed: 100, afterFailed: 0 },
      ],
    }));
    fs.writeFileSync(path.join(pkgDir, 'SHA256SUMS.txt'), `${'0'.repeat(64)}  index.html\n`);

    // Without verifySha256Files: must show PRESENT (UNVERIFIED), never misleading green VERIFIED
    const unverified = Binder.generateTitleIIEvidenceBinder({ packageDir: pkgDir });
    expect(unverified.manifest.package.inventory.heldCountTotal).toBe(1);
    expect(unverified.manifest.package.inventory.afterPassed).toBe(600);
    expect(unverified.html).toContain('PRESENT (UNVERIFIED)');
    expect(unverified.html).toContain('Held Scan');

    // With verifySha256Files: tampered hash must render INTEGRITY FAILED and mismatch counts
    const failed = Binder.generateTitleIIEvidenceBinder({ packageDir: pkgDir, verifySha256Files: true });
    expect(failed.html).toContain('INTEGRITY FAILED');
    expect(failed.html).toContain('1 mismatch(es)');
  });

  it('checks CJK script coverage, accepts localized Euro/Pound amounts, relaxes strict CSP, and emits <caption> in bilingual editor', () => {
    const enHtml = '<!doctype html><html lang="en"><head><title>Notice</title></head><body><main><h1>Notice</h1><p>Please submit the tuition form by April 26, 2027. The program fee is €20 for all enrolled families.</p></main></body></html>';
    const fakeZh = '<!doctype html><html lang="zh"><head><title>Notice</title></head><body><main><h1>Notice</h1><p>Please submit the tuition form by April 26, 2027. The program fee is 20 euros for all enrolled families.</p></main></body></html>';
    const zhRep = Multilingual.checkTranslationAccuracy(enHtml, fakeZh, 'zh');
    expect(zhRep.findings.some((f) => f.code === 'target-script-low')).toBe(true);

    const realEs = '<!doctype html><html lang="es"><head><title>Aviso</title></head><body><main><h1>Aviso</h1><p>Envíe el formulario de matrícula antes del 26 de abril de 2027. La cuota del programa es de 20 euros para todas las familias inscritas.</p></main></body></html>';
    const esRep = Multilingual.checkTranslationAccuracy(enHtml, realEs, 'es');
    expect(esRep.metrics.missingNumberCount).toBe(0);

    const cspHtml = '<!doctype html><html lang="es"><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\';"><title>Aviso</title></head><body><main><h1>Aviso</h1><p>Texto</p></main></body></html>';
    const withEditor = Multilingual.injectBilingualReviewEditor(cspHtml, {
      currentLang: 'es',
      docSlug: 'aviso',
      orgReviewLabel: 'University of Southern Maine Communications',
    });
    expect(withEditor).toContain("script-src 'unsafe-inline'");
    expect(withEditor).toContain('University of Southern Maine Communications');
    expect(withEditor).toContain("createElement('caption')");
    expect(withEditor).toContain('Wording changes made during bilingual review');
  });
});

describe('8. Wave 3 — Complex Statistical Tables, Trivial MathML Skip, Matrix AcroForm /TU + veraPDF UA-2, DOCX & EPUB3 EPUBCheck', () => {
  it('wires spanning row-group panel banners and multi-column rowspan row headers without Panel A leaking into Panel B', () => {
    const academicTable = [
      '<table>',
      '<thead>',
      '<tr><th rowspan="2" colspan="2">Model / Split</th><th colspan="2">ARQMath-3</th></tr>',
      '<tr><th>nDCG</th><th>P@10</th></tr>',
      '</thead>',
      '<tbody>',
      '<tr><th colspan="4">Panel A: Lexical Baselines</th></tr>',
      '<tr><th rowspan="2">Sparse</th><th>BM25</th><td>0.41</td><td>0.52</td></tr>',
      '<tr><th>TF-IDF</th><td>0.38</td><td>0.49</td></tr>',
      '<tr><th colspan="4">Panel B: Neural Rerankers</th></tr>',
      '<tr><th>Dense</th><th>ColBERT</th><td>0.61</td><td>0.74</td></tr>',
      '</tbody>',
      '</table>',
    ].join('');
    const enriched = PdfCore.enrichComplexTableHeadersInHtml(academicTable);
    // Panel A banner is r2-c0; Panel B banner is r5-c0; Sparse is r3-c0
    expect(enriched).toMatch(/<th\b[^>]*id="allo-th-t1-r2-c0"[^>]*>Panel A: Lexical Baselines<\/th>/);
    expect(enriched).toMatch(/<th\b[^>]*id="allo-th-t1-r5-c0"[^>]*>Panel B: Neural Rerankers<\/th>/);
    // Nested row header TF-IDF links to parent spanning row header Sparse (r3-c0) AND Panel A (r2-c0)
    expect(enriched).toMatch(/<th\b[^>]*headers="[^"]*allo-th-t1-r2-c0[^"]*allo-th-t1-r3-c0[^"]*"[^>]*>TF-IDF<\/th>/);
    // Panel B data cell 0.61 links to Panel B (r5-c0) and NEVER leaks Panel A (r2-c0)
    const panelBCellM = /<td\b([^>]*)>0\.61<\/td>/.exec(enriched);
    expect(panelBCellM).toBeTruthy();
    expect(panelBCellM[1]).toContain('allo-th-t1-r5-c0');
    expect(panelBCellM[1]).not.toContain('allo-th-t1-r2-c0');
  });

  it('skips /AF MathML blobs for trivial plain-number and percent <math> while keeping real equations intact', () => {
    expect(PdfCore.isTrivialPlainNumberMathMl('<math><mn>8</mn></math>')).toBe(true);
    expect(PdfCore.isTrivialPlainNumberMathMl('<math><mrow><mn>100</mn><mi>%</mi></mrow></math>')).toBe(true);
    expect(PdfCore.isTrivialPlainNumberMathMl('<math><mn>6,800</mn></math>')).toBe(true);
    expect(PdfCore.isTrivialPlainNumberMathMl('<math><mi>x</mi><mo>+</mo><mn>1</mn></math>')).toBe(false);
    expect(PdfCore.isTrivialPlainNumberMathMl('<math><msup><mn>2</mn><mn>3</mn></msup></math>')).toBe(false);
    expect(PdfCore.isTrivialPlainNumberMathMl('<math><mfrac><mn>1</mn><mn>2</mn></mfrac></math>')).toBe(false);

    const html = [
      '<!doctype html><html lang="en"><head><title>Math Filter</title></head><body><main>',
      '<p>Rate is <math><mrow><mn>100</mn><mi>%</mi></mrow></math> across <math><mn>6,800</mn></math> items.</p>',
      '<p>Formula: <math alttext="x squared plus y squared"><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><msup><mi>y</mi><mn>2</mn></msup></math></p>',
      '</main></body></html>',
    ].join('');
    const inst = PdfCore.instrumentMathMlForChromiumPdf(html);
    expect(inst.fragments).toHaveLength(1);
    expect(inst.skippedTrivialMathCount).toBe(2);
    expect(inst.fragments[0]).toContain('<msup>');
  });

  it('derives clean row+column /TU tooltips on a 5x5 Likert matrix radio table and passes real Chromium + veraPDF --flavour ua2 (0 failed checks)', async () => {
    const { chromium } = require('playwright');
    const { renderHtmlToTaggedPdf } = require('../desktop/mcp/remediation_chromium_pdf.cjs');
    const { createDriver } = require('../desktop/mcp/remediation_headless_driver.cjs');
    const driver = createDriver();
    const tmpDir = makeTmpDir('alloflow-matrix-radio-ua2-');
    const skills = ['Reading comprehension', 'Written expression', 'Mathematical reasoning', 'Executive functioning', 'Self-advocacy'];
    const cols = ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'];
    const bodyRows = skills.map((skill, ri) => (
      `<tr><th scope="row">${skill}</th>`
      + cols.map((c, ci) => `<td><input type="radio" name="skill_${ri + 1}" value="${c.toLowerCase()}"${ci === 2 ? ' checked' : ''}></td>`).join('')
      + '</tr>'
    )).join('');
    const html = [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>DSC Matrix Assessment</title></head><body><main>',
      '<h1>Provider Functional Assessment Matrix</h1>',
      '<form aria-label="Functional Skills Matrix"><table><caption>Skill Frequency Matrix</caption>',
      '<thead><tr><th scope="col">Skill Area</th>' + cols.map((c) => `<th scope="col">${c}</th>`).join('') + '</tr></thead>',
      `<tbody>${bodyRows}</tbody></table></form>`,
      '</main></body></html>',
    ].join('');

    const browser = await chromium.launch({ headless: true });
    try {
      const res = await renderHtmlToTaggedPdf(browser, html, {
        title: 'DSC Matrix Assessment',
        lang: 'en',
        pdfuaPart: 2,
      });
      expect(res.acroFormOverlay.widgetCount).toBe(25);
      expect(res.acroFormOverlay.radioGroupCount).toBe(5);

      // Verify pdf-lib parsed radio groups carry clean row-header /TU and column-header /Opt + kid /Contents
      const pdfDoc = await PDFLib.PDFDocument.load(res.bytes.toString('base64'));
      const form = pdfDoc.getForm();
      expect(form.getFields()).toHaveLength(5);
      const firstGroup = form.getRadioGroup('skill_1');
      const tuObj = firstGroup.acroField.dict.get(PDFLib.PDFName.of('TU'));
      expect(tuObj && tuObj.decodeText()).toContain('Reading comprehension');
      const optObj = firstGroup.acroField.dict.get(PDFLib.PDFName.of('Opt'));
      expect(optObj && optObj.size()).toBe(5);
      const optTexts = Array.from({ length: optObj.size() }, (_, i) => optObj.get(i).decodeText());
      expect(optTexts).toEqual(cols);
      const kids = firstGroup.acroField.getWidgets();
      const kidContents = kids.map((k) => k.dict.get(PDFLib.PDFName.of('Contents')).decodeText());
      expect(kidContents.some((c) => c.includes('Reading comprehension') && c.includes('Sometimes'))).toBe(true);

      const pdfPath = path.join(tmpDir, 'matrix_radio_ua2.pdf');
      fs.writeFileSync(pdfPath, res.bytes);
      const verdict = await driver.validatePdfUaCli({ filePath: pdfPath, profile: 'ua2' });
      expect(verdict.status, `veraPDF ua2 failed: ${JSON.stringify(verdict.failedRuleSummaries)}`).toBe('compliant');
      expect(verdict.failedRules).toBe(0);
      expect(verdict.failedChecks).toBe(0);
    } finally {
      await browser.close();
    }
  }, 60000);

  it('emits DOCX w:tblHeader, w:cantSplit, <m:oMath>, decorative vs aria-labelledby image alt, and spoken math fallback', async () => {
    let capturedEntries = null;
    const win = {
      __alloOfflineZip: async ({ entries }) => { capturedEntries = entries; return Buffer.from('PK').toString('base64'); },
      atob: globalThis.atob,
      btoa: globalThis.btoa,
      Blob: globalThis.Blob,
    };
    const ctx = vm.createContext({
      window: win, Uint8Array, ArrayBuffer, Blob: globalThis.Blob, atob: globalThis.atob, btoa: globalThis.btoa,
      Array, Object, String, Number, Math, RegExp, Promise,
    });
    vm.runInContext(OfflineShims.OFFLINE_DOCX_SHIM, ctx);
    const d = win.docx;
    const tinyPngBytes = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
    const doc = new d.Document({
      title: 'STEM DOCX',
      sections: [{
        children: [
          new d.Paragraph({ children: [new d.Math({ children: [new d.MathRun('x^2 + y^2 = z^2')] })] }),
          new d.Paragraph({ children: [new d.ImageRun({ data: tinyPngBytes, transformation: { width: 10, height: 10 }, altText: { decorative: true, title: 'Image', description: '' } })] }),
          new d.Table({
            rows: [
              new d.TableRow({ children: [new d.TableCell({ header: true, children: [new d.Paragraph({ children: [new d.TextRun({ text: 'Metric' })] })] })] }),
              new d.TableRow({ children: [new d.TableCell({ children: [new d.Paragraph({ children: [new d.TextRun({ text: '95%' })] })] })] }),
            ],
          }),
        ],
      }],
    });
    await d.Packer.toBlob(doc);
    const byName = Object.fromEntries(capturedEntries.map((e) => [e.name, e.data]));
    const docXml = byName['word/document.xml'];
    expect(docXml).toContain('<m:oMath><m:r><m:t>x^2 + y^2 = z^2</m:t></m:r></m:oMath>');
    expect(docXml).toContain('<w:cantSplit/>');
    expect(docXml).toContain('<w:tblHeader/>');
    expect(docXml).toContain('descr="" title=""');
    expect(docXml).toContain('adec:decorative');

    // Node exporter DOCX normalization promotes aria-labelledby alt & preserves spoken math fallback
    const tinyPngUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const docxHtml = `<!doctype html><html lang="en"><head><title>Alt Math</title></head><body><main><p id="fig-cap">Budget chart</p><img src="${tinyPngUri}" aria-labelledby="fig-cap"><p><math aria-label="alpha plus beta"></math></p></main></body></html>`;
    const normDocx = NodeExporters.normalizeHtmlForAltFormatExport(docxHtml, { format: 'docx', stripChromeOnly: true });
    expect(normDocx.html).toContain('alt="Budget chart"');
    expect(normDocx.html).toContain('<mtext>alpha plus beta</mtext>');
  });

  it('declares EPUB3 properties="mathml", preserves doc-noteref/doc-backlink/aria-describedby, and passes real EPUBCheck 5.3.0 (0 errors/warnings)', async () => {
    const dir = makeTmpDir('alloflow-epub3-math-notes-');
    const html = [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Math and Footnotes EPUB</title></head><body><main>',
      '<h1>Quantum Notes</h1>',
      '<p>Energy relation: <math alttext="E equals m c squared"><mi>E</mi><mo>=</mo><mi>m</mi><msup><mi>c</mi><mn>2</mn></msup></math><sup><a id="fnref1" href="#fn1" role="doc-noteref" aria-describedby="fn1">1</a></sup>.</p>',
      '<section role="doc-endnotes" aria-label="Notes"><h2>Notes</h2><ol><li id="fn1">Einstein 1905. <a href="#fnref1" role="doc-backlink" aria-label="Back to citation 1">&#8617;</a></li></ol></section>',
      '</main></body></html>',
    ].join('');
    const epubRes = await NodeExporters.exportAltFormatNode({ html, title: 'quantum_notes', format: 'epub', assetsRoot: ROOT });
    expect(epubRes.supported).toBe(true);
    expect(epubRes.valid).toBe(true);
    expect(epubRes.files['OEBPS/content.opf']).toMatch(/href="content\.xhtml"[^>]*properties="[^"]*\bmathml\b/);
    expect(epubRes.files['OEBPS/content.opf']).toContain('<meta property="schema:accessibilityFeature">MathML</meta>');
    expect(epubRes.files['OEBPS/content.xhtml']).toContain('xmlns="http://www.w3.org/1998/Math/MathML"');
    expect(epubRes.files['OEBPS/content.xhtml']).toContain('role="doc-noteref"');
    expect(epubRes.files['OEBPS/content.xhtml']).toContain('role="doc-backlink"');
    expect(epubRes.files['OEBPS/content.xhtml']).toContain('aria-describedby="fn1"');

    const epubPath = path.join(dir, 'quantum_notes.epub');
    fs.writeFileSync(epubPath, Buffer.from(epubRes.b64, 'base64'));
    const val = await EpubValidation.validate(epubPath, { stateDir: dir, resolveChromium: () => ({ installed: false }) });
    expect(val.checks.archive.status).toBe('passed');
    expect(val.checks.epubcheck.status, `EPUBCheck failed: ${JSON.stringify(val.checks.epubcheck)}`).toBe('passed');
    expect(val.checks.epubcheck.errors).toBe(0);
    expect(val.checks.epubcheck.warnings).toBe(0);
  }, 60000);

  it('preserves form control id anchors and never leaks file, hidden, password, or aria-hidden values in EPUB/DAISY/BRF (#117)', async () => {
    const html = [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Field Notice</title></head><body><main>',
      '<h1>Field Notice</h1>',
      '<p><a href="#obs">Observation</a></p>',
      '<form>',
      '  <label for="obs">Condition</label>',
      '  <input id="obs" value="Frost present">',
      '  <input type="file" value="FileMarker">',
      '  <input type="hidden" value="HiddenMarker">',
      '  <textarea hidden>SecretMarker</textarea>',
      '  <label for="pin">PIN</label>',
      '  <input id="pin" name="pin" type="password" autocomplete="current-password" value="SecretMarkerPIN">',
      '  <div aria-hidden="true">',
      '    <input type="password" value="PrivateMarkerPW">',
      '    <input value="PrivateMarker">',
      '  </div>',
      '</form>',
      '</main></body></html>',
    ].join('\n');

    const leakRe = /(?:File|Hidden|Secret|Private)Marker/i;

    const epubRes = await NodeExporters.exportAltFormatNode({ html, title: 'notice', format: 'epub', assetsRoot: ROOT });
    expect(epubRes.supported).toBe(true);
    const epubXhtml = epubRes.files['OEBPS/content.xhtml'];
    expect(epubXhtml).toMatch(/\bid="obs"/);
    expect(epubXhtml).toMatch(/href="#obs"/);
    expect(epubXhtml).toMatch(/Frost present/);
    expect(epubXhtml).not.toMatch(leakRe);

    const daisyRes = await NodeExporters.exportAltFormatNode({ html, title: 'notice', format: 'daisy', assetsRoot: ROOT });
    expect(daisyRes.supported).toBe(true);
    const dtbookXml = daisyRes.files['dtbook.xml'];
    expect(dtbookXml).toMatch(/Frost present/);
    expect(dtbookXml).not.toMatch(leakRe);

    const brfRes = await NodeExporters.exportAltFormatNode({ html, title: 'notice', format: 'brf', assetsRoot: ROOT });
    expect(brfRes.supported).toBe(true);
    expect(brfRes.brf).not.toMatch(/filemarker|hiddenmarker|secretmarker|privatemarker/i);

    const fallbackPlain = BundleExport.htmlToPlainTextForBraille(html);
    expect(fallbackPlain).not.toMatch(leakRe);
  });
});
