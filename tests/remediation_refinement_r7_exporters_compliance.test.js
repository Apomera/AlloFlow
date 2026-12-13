import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import vm from 'vm';

const ROOT = path.resolve(__dirname, '..');
const { OFFLINE_DOCX_SHIM } = require(path.join(ROOT, 'desktop/mcp/offline_export_shims.cjs'));
const { assembleReadAlongEpubFilesNode } = require(path.join(ROOT, 'desktop/mcp/remediation_node_exporters.cjs'));

// 1x1 transparent PNG data URI
const TINY_PNG_DATA_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

function loadExporters() {
  const code = fs.readFileSync(path.join(ROOT, 'document_exporters_module.js'), 'utf8');
  const win = {
    AlloModules: {},
    DOMParser: globalThis.DOMParser,
    XMLSerializer: globalThis.XMLSerializer,
    document: globalThis.document,
    Node: globalThis.Node,
    Blob: globalThis.Blob,
    atob: globalThis.atob,
    btoa: globalThis.btoa,
  };
  const ctx = vm.createContext({
    window: win,
    self: win,
    globalThis: win,
    console,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Uint16Array,
    Uint32Array,
    Int32Array,
    ArrayBuffer,
    DataView,
    Blob: globalThis.Blob,
    atob: globalThis.atob,
    btoa: globalThis.btoa,
    DOMParser: globalThis.DOMParser,
    XMLSerializer: globalThis.XMLSerializer,
    document: globalThis.document,
    Node: globalThis.Node,
    Promise,
    Map,
    Set,
    RegExp,
    JSON,
    Math,
    Date,
    Number,
    String,
    Array,
    Object,
    Error,
  });
  vm.runInContext(code, ctx);
  return { win, ctx, Alt: win.AlloModules.AltFormatExports, Office: win.AlloModules.AccessibleOfficeExport };
}

describe('Phase R7 — Exporters Fidelity & Compliance (DOCX, EPUB 3, DAISY 3, ODT, BRF, PPTX)', () => {
  it('1. OFFLINE_DOCX_SHIM satisfies ECMA-376 XSD order and preserves widths, borders, shading, headers/footers, and RTL docDefaults', async () => {
    let capturedEntries = null;
    const win = {
      __alloOfflineZip: async ({ entries }) => { capturedEntries = entries; return Buffer.from('PK').toString('base64'); },
      atob: globalThis.atob,
      btoa: globalThis.btoa,
      Blob: globalThis.Blob,
    };
    const ctx = vm.createContext({
      window: win,
      Uint8Array,
      ArrayBuffer,
      Blob: globalThis.Blob,
      atob: globalThis.atob,
      btoa: globalThis.btoa,
      Array,
      Object,
      String,
      Number,
      Math,
      RegExp,
      Promise,
    });
    vm.runInContext(OFFLINE_DOCX_SHIM, ctx);
    const d = win.docx;
    expect(typeof d.Header).toBe('function');
    expect(typeof d.Footer).toBe('function');
    const doc = new d.Document({
      title: 'RTL Physics',
      styles: { default: { document: { run: { language: { value: 'ar-SA' } } } } },
      sections: [{
        headers: { default: new d.Header({ children: [new d.Paragraph({ children: [new d.TextRun({ text: 'District Header', color: '1D4ED8' })] })] }) },
        footers: { default: new d.Footer({ children: [new d.Paragraph({ children: [new d.TextRun({ text: 'Page Footer' })] })] }) },
        children: [
          new d.Paragraph({
            border: { bottom: { style: 'single', size: 6, space: 1, color: 'CBD5E1' } },
            shading: { fill: 'F8FAFC' },
            spacing: { before: 120, after: 120 },
            indent: { left: 240, right: 240 },
            children: [new d.TextRun({ text: 'Styled', bold: true, color: '1E293B', size: 24, highlight: 'yellow', underline: {} })],
          }),
          new d.Table({
            style: 'TableGrid',
            width: { size: 9026, type: 'dxa' },
            columnWidths: [3000, 6026],
            caption: 'Metrics',
            visuallyRightToLeft: true,
            rows: [
              new d.TableRow({
                tableHeader: true,
                children: [
                  new d.TableCell({ width: { size: 3000, type: 'dxa' }, children: [new d.Paragraph({ children: [new d.TextRun({ text: 'A' })] })] }),
                  new d.TableCell({ width: { size: 6026, type: 'dxa' }, children: [new d.Paragraph({ children: [new d.TextRun({ text: 'B' })] })] }),
                ],
              }),
            ],
          }),
        ],
      }],
    });
    await d.Packer.toBlob(doc);
    const byName = Object.fromEntries(capturedEntries.map((e) => [e.name, e.data]));
    const docXml = byName['word/document.xml'];
    const stylesXml = byName['word/styles.xml'];

    // CT_RPr strict XSD order: color < sz < szCs < highlight < u
    expect(docXml.indexOf('<w:color w:val="1E293B"/>')).toBeGreaterThan(-1);
    expect(docXml.indexOf('<w:color w:val="1E293B"/>')).toBeLessThan(docXml.indexOf('<w:sz w:val="24"/>'));
    expect(docXml.indexOf('<w:szCs w:val="24"/>')).toBeLessThan(docXml.indexOf('<w:highlight w:val="yellow"/>'));
    expect(docXml.indexOf('<w:highlight w:val="yellow"/>')).toBeLessThan(docXml.indexOf('<w:u w:val="single"/>'));

    // CT_TblPr strict XSD order: tblStyle < bidiVisual < tblW < tblLook < tblCaption
    expect(docXml.indexOf('<w:bidiVisual/>')).toBeGreaterThan(docXml.indexOf('<w:tblStyle '));
    expect(docXml.indexOf('<w:bidiVisual/>')).toBeLessThan(docXml.indexOf('<w:tblW '));
    expect(docXml.indexOf('<w:tblW w:w="9026" w:type="dxa"/>')).toBeLessThan(docXml.indexOf('<w:tblLook '));
    expect(docXml.indexOf('<w:tblLook ')).toBeLessThan(docXml.indexOf('<w:tblCaption '));

    // Column widths, cell widths, borders, shading, spacing, indent right, headers/footers, RTL docDefaults
    expect(docXml).toContain('<w:gridCol w:w="3000"/><w:gridCol w:w="6026"/>');
    expect(docXml).toContain('<w:tcW w:w="3000" w:type="dxa"/>');
    expect(docXml).toContain('<w:pBdr><w:bottom ');
    expect(docXml).toContain('<w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/>');
    expect(docXml).toContain('<w:spacing w:before="120" w:after="120"/>');
    expect(docXml).toContain('w:right="240"');
    expect(byName['word/header1.xml']).toContain('District Header');
    expect(byName['word/footer1.xml']).toContain('Page Footer');
    expect(stylesXml).toContain('w:val="ar-SA" w:bidi="ar-SA"');
  });

  it('2. EPUB 3 splitChapters preserves frontmatter, backmatter/footnotes, and rewrites cross-chapter links', () => {
    const { Alt } = loadExporters();
    const html = [
      '<!DOCTYPE html><html lang="en"><head><title>Book</title></head><body><main>',
      '<header><h1>Book Title</h1><p>Preface paragraph.</p></header>',
      '<section role="doc-chapter"><h2 id="c1">Chapter 1</h2><p>See <a href="#fn-1">note 1</a> and <a href="#c2">Chapter 2</a>.</p></section>',
      '<section role="doc-chapter"><h2 id="c2">Chapter 2</h2><p>Body of chapter 2.</p></section>',
      '<section class="allo-footnotes" role="doc-endnotes"><h2>Notes</h2><ol><li id="fn-1">Footnote text.</li></ol></section>',
      '</main></body></html>',
    ].join('\n');
    const pkg = Alt.epub(html, { title: 'Book', splitChapters: true });
    expect(pkg.files['OEBPS/frontmatter.xhtml']).toContain('Preface paragraph.');
    expect(pkg.files['OEBPS/chapter-1.xhtml']).toContain('href="backmatter.xhtml#fn-1"');
    expect(pkg.files['OEBPS/chapter-1.xhtml']).toContain('href="chapter-2.xhtml#c2"');
    expect(pkg.files['OEBPS/backmatter.xhtml']).toContain('Footnote text.');
    const check = Alt.validateEpub(pkg.files);
    const errs = check.issues.filter((i) => i.severity === 'error');
    expect(errs).toEqual([]);
  });

  it('3. assembleReadAlongEpubFilesNode includes h4-h6 in TOC, deduplicates IDs, replaces <form>, and adds MathML xmlns', () => {
    const html = [
      '<!DOCTYPE html><html lang="en"><head><title>Read Along</title></head><body><main>',
      '<h1 id="seg-1">Title</h1>',
      '<h4>Deep Subheading</h4>',
      '<div id="dup">First</div><div id="dup">Second</div>',
      '<form><p id="seg-2">Form text</p></form>',
      '<math><mi>x</mi></math>',
      '</main></body></html>',
    ].join('\n');
    const bodyHtml = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)[1];
    const out = assembleReadAlongEpubFilesNode({
      plan: {
        title: 'Read Along',
        lang: 'en',
        html,
        bodyHtml,
        segments: [
          { id: 'seg-1', text: 'Title' },
          { id: 'seg-2', text: 'Form text' },
        ],
      },
      durations: [1.5, 2.0],
    });
    expect(out.files['OEBPS/nav.xhtml']).toContain('Deep Subheading');
    expect(out.files['OEBPS/content.xhtml']).not.toMatch(/<form\b/i);
    expect(out.files['OEBPS/content.xhtml']).toContain('xmlns="http://www.w3.org/1998/Math/MathML"');
    expect((out.files['OEBPS/content.xhtml'].match(/\bid="dup"/g) || []).length).toBe(1);
    expect(out.files['OEBPS/content.xhtml']).toContain('id="dup-dup-1"');
  });

  it('4. DAISY 3 emits #dtbfn noteref URIs and valid dtbook.xml#h1 SMIL fragment when document has no headings', () => {
    const { Alt } = loadExporters();
    const html = '<!DOCTYPE html><html lang="en"><head><title>Handout</title></head><body><main><p>Body text<sup><a href="#fn-1">1</a></sup></p><section class="allo-footnotes" role="doc-endnotes"><ol><li id="fn-1">Note body</li></ol></section></main></body></html>';
    const pkg = Alt.daisy(html, { title: 'Handout' });
    expect(pkg.files['dtbook.xml']).toContain('idref="#dtbfn1"');
    expect(pkg.files['dtbook.xml']).toContain('<h1 id="h1">Handout</h1>');
    expect(pkg.files['book.smil']).toContain('src="dtbook.xml#h1"');
  });

  it('5. ODT preserves grid alignment on ragged rows with rowspans and embeds inline images inside table cells', () => {
    const code = fs.readFileSync(path.join(ROOT, 'document_exporters_module.js'), 'utf8');
    const exposed = code.replace('window.AlloModules.DocumentExportersModule = true;', 'window.AlloModules._odtParts = _htmlToOdtPackageParts; window.AlloModules.DocumentExportersModule = true;');
    const win = { AlloModules: {}, DOMParser: globalThis.DOMParser, XMLSerializer: globalThis.XMLSerializer, document: globalThis.document, Node: globalThis.Node, Blob: globalThis.Blob, atob: globalThis.atob, btoa: globalThis.btoa };
    const ctx = vm.createContext({ window: win, self: win, globalThis: win, console, TextEncoder, TextDecoder, Uint8Array, Uint16Array, Uint32Array, Int32Array, ArrayBuffer, DataView, Blob: globalThis.Blob, atob: globalThis.atob, btoa: globalThis.btoa, DOMParser: globalThis.DOMParser, XMLSerializer: globalThis.XMLSerializer, document: globalThis.document, Node: globalThis.Node, Promise, Map, Set, RegExp, JSON, Math, Date, Number, String, Array, Object, Error });
    vm.runInContext(exposed, ctx);
    const html = [
      '<!DOCTYPE html><html lang="en"><head><title>ODT Test</title></head><body><main>',
      '<table>',
      '<tr><th>Col 1</th><th>Col 2</th><th rowspan="2">Tall</th></tr>',
      '<tr><td>Only one cell</td></tr>',
      '<tr><td><img src="' + TINY_PNG_DATA_URI + '" alt="Cell icon"></td><td>B</td><td>C</td></tr>',
      '</table>',
      '</main></body></html>',
    ].join('');
    const parts = win.AlloModules._odtParts(html);
    // Row 2 has only 1 explicit cell while col 2 (0-indexed) is covered by rowspan="2":
    // must emit an empty <table:table-cell/> in col 1 BEFORE <table:covered-table-cell/> in col 2!
    expect(parts.contentXml).toContain('Only one cell</text:p></table:table-cell><table:table-cell table:style-name="TableCell"/><table:covered-table-cell/>');
    // Inline table cell image is embedded as a real <draw:frame> and added to images[]
    expect(parts.images.length).toBe(1);
    expect(parts.contentXml).toContain('<draw:frame draw:name="InlineImage1" text:anchor-type="as-char"');
    expect(parts.contentXml).toContain('<svg:title>Cell icon</svg:title>');
  });

  it('6. Braille BRF maps $/@S, ^/@5, terminates caps on USA\'s, counts only Latin diacritics; PPTX Midnight theme enforces WCAG AA link/highlight contrast', () => {
    const { Alt } = loadExporters();
    const brfHtml = "<p>$50 and x^2 for USA's café, άλφα, and й</p>";
    const brfRes = Alt.braille(brfHtml);
    const summary = Alt.brailleOmissionSummary(brfHtml);
    expect(brfRes.brf).toContain('@S#EJ');
    expect(brfRes.brf).toContain('X@5#B');
    expect(brfRes.brf).toContain(",,USA,''S");
    // Only café's acute accent (1 mark) is a Latin diacritic; Greek ά and Cyrillic й must NOT inflate Latin diacriticsSimplified
    expect(summary.diacriticsSimplified).toBe(1);
    expect(summary.nonLatinDroppedCount).toBe(2);

    // PPTX Midnight theme linkColor and highlightText contrast >= 4.5:1
    const src = fs.readFileSync(path.join(ROOT, 'remediation_modules/view/03_epub_daisy_braille_narration.js'), 'utf8');
    const start = src.indexOf('const _PPTX_THEMES = {');
    const end = src.indexOf('// end _pptx theme helpers', start);
    const mod = vm.runInContext('(function(){ ' + src.slice(start, end) + '; return { _PPTX_THEMES, _sanitizePptxTheme, _pptxContrast }; })()', vm.createContext({ Math, String, Object, RegExp }));
    const midnight = mod._sanitizePptxTheme(mod._PPTX_THEMES.midnight);
    expect(mod._pptxContrast(midnight.linkColor, midnight.bg)).toBeGreaterThanOrEqual(4.5);
    expect(mod._pptxContrast(midnight.highlightText, midnight.highlightBg)).toBeGreaterThanOrEqual(4.5);
  });
});
