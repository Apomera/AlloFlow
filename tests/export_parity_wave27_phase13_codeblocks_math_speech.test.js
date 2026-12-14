import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { presentCopies } from './helpers/build_mirrors.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const ROOT = process.cwd();
const readRepo = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (s) => createHash('sha256').update(s).digest('hex');

const PHASE13_DELIVERABLES = [
  'view_pdf_audit_module.js',
  'view_export_preview_module.js',
  'document_narration_text_module.js',
];

function assertWellFormedXml(xmlStr, label) {
  const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
  const err = doc.querySelector('parsererror');
  expect(err ? err.textContent : null, `${label} XML parse error`).toBeNull();
  return doc;
}

describe('Wave 27 — Phase 13: Cross-Format <pre> Code Blocks (DOCX/ODT/PPTX), 5-Way MathML Isotope/Menclose/Mphantom Parity & Builder Math Fallback', () => {
  it('renders <pre> code blocks with shaded borders in DOCX, P_Code style in ODT, and monospace cards in PPTX', async () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const odtSrc = sliceBetween(src, 'function _htmlToDocxSpec(html) {', 'const _ODT_STYLES_XML =', { file: 'view_pdf_audit_source.jsx' });
    const docxSrc = sliceBetween(src, 'async function _buildDocxBlobFromSpec(spec, d, mode) {', '\nfunction _docxSpecToSlides(spec) {', { file: 'view_pdf_audit_source.jsx' });
    const slidesSrc = sliceBetween(src, 'function _docxSpecToSlides(spec) {', '// end _docxSpecToSlides', { file: 'view_pdf_audit_source.jsx' });
    const themeSrc = sliceBetween(src, 'const _PPTX_THEMES = {', '// end _pptx theme helpers', { file: 'view_pdf_audit_source.jsx' });
    const pptxSrc = sliceBetween(src, 'async function _buildPptxBlobFromSlides(deck, P, theme) {', '\n// Merge multiple TTS audio Blobs', { file: 'view_pdf_audit_source.jsx' });

    const _expXmlEsc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    const odtMod = new Function('_expXmlEsc', odtSrc + '\nreturn { _htmlToDocxSpec, _htmlToOdtPackageParts, _dataImageInfo, _imageDisplayPx };')(_expXmlEsc);
    const docxMod = new Function(
      '_dataImageInfo', '_imageDisplayPx', '_mathmlToOmmlXml', '_docxTableWidths',
      docxSrc + '\nreturn { _buildDocxBlobFromSpec };'
    )(odtMod._dataImageInfo, odtMod._imageDisplayPx, () => '', () => ({ columns: [9026], cellWidth: () => 9026 }));
    const pptxMod = new Function(
      '_resolveActiveBrandForOffice',
      slidesSrc + '\n' + themeSrc + '\n' + pptxSrc + '\nreturn { _docxSpecToSlides, _buildPptxBlobFromSlides };'
    )(() => null);

    const html = '<!doctype html><html lang="en"><body><h1>Python Loop</h1><pre>for i in range(3):\n    print(i)</pre></body></html>';

    // Spec flags codeBlock: true
    const spec = odtMod._htmlToDocxSpec(html);
    const codeBlock = spec.blocks.find((b) => b.type === 'paragraph' && b.codeBlock === true);
    expect(codeBlock).toBeTruthy();

    // ODT emits P_Code shaded monospace paragraph style and parses as valid XML
    const odtParts = odtMod._htmlToOdtPackageParts(html);
    expect(odtParts.contentXml).toContain('text:style-name="P_Code"');
    expect(odtParts.contentXml).toContain('style:name="P_Code"');
    expect(odtParts.contentXml).toContain('fo:background-color="#F8FAFC"');
    assertWellFormedXml(odtParts.contentXml, 'ODT codeBlock content.xml');

    // DOCX applies F8FAFC shading, CBD5E1 box border, and LTR bidirectional: false
    const capturedParas = [];
    const mockD = {
      Paragraph: function (opts) { capturedParas.push(opts); return opts; },
      TextRun: function (opts) { return opts; },
      Document: function (opts) { return opts; },
      Packer: { toBlob: async () => new Blob(['docx']) },
      HeadingLevel: { HEADING_1: 'H1' },
      BorderStyle: { SINGLE: 'single' },
      AlignmentType: { CENTER: 'center', LEFT: 'left', RIGHT: 'right' },
      LevelFormat: { DECIMAL: 'decimal', BULLET: 'bullet' },
      WidthType: { DXA: 'dxa' },
    };
    await docxMod._buildDocxBlobFromSpec(spec, mockD, 'standard');
    const codePara = capturedParas.find((p) => p && p.shading && p.shading.fill === 'F8FAFC');
    expect(codePara).toBeTruthy();
    expect(codePara.border && codePara.border.top && codePara.border.top.color).toBe('CBD5E1');
    expect(codePara.bidirectional).toBe(false);

    // PPTX preserves multiline code in a framed Courier New card
    const deck = pptxMod._docxSpecToSlides(spec);
    const codeItem = deck.slides[0].items.find((it) => it.kind === 'code');
    expect(codeItem).toBeTruthy();
    expect(codeItem.text).toContain('for i in range(3):\n    print(i)');

    const slides = [];
    class MockP {
      constructor() { this.ShapeType = { line: 'LINE', rect: 'RECT' }; }
      defineSlideMaster() {}
      addSlide() {
        const s = { texts: [] };
        s.addText = (payload, opts) => s.texts.push({ payload, opts });
        slides.push(s);
        return s;
      }
      async write() { return new Blob(['ok']); }
    }
    await pptxMod._buildPptxBlobFromSlides(deck, MockP);
    const pptxCode = slides[0].texts.find((t) => typeof t.payload === 'string' && t.payload.includes('for i in range(3):'));
    expect(pptxCode).toBeTruthy();
    expect(pptxCode.opts.fontFace).toBe('Courier New');
    expect(pptxCode.opts.fill).toBeTruthy();
  });

  it('linearizes <mmultiscripts> isotopes, <menclose notation="radical">, and omits <mphantom> across speech, spec, and Markdown', () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const mdSrc = sliceBetween(src, 'function _htmlToStructuredText(html, markdown) {', '\nfunction _htmlToDocxSpec(html) {', { file: 'view_pdf_audit_source.jsx' });
    const speechSrc = sliceBetween(src, 'function _alloLinearizeSpeechMath(mathEl) {', '\nfunction _replaceAccessibleMathAndSvgForSpeech(', { file: 'view_pdf_audit_source.jsx' });

    const { _htmlToMarkdownExport } = new Function('_viewSafeHttpUrl', mdSrc + '\nreturn { _htmlToMarkdownExport };')(() => '');
    const { _alloLinearizeSpeechMath } = new Function(speechSrc + '\nreturn { _alloLinearizeSpeechMath };')();

    const isotopeHtml = '<math><mmultiscripts><mi>C</mi><none/><none/><mprescripts/><mn>6</mn><mn>14</mn></mmultiscripts></math>';
    const radHtml = '<math><menclose notation="radical"><mi>x</mi><mo>+</mo><mn>1</mn></menclose></math>';
    const phantHtml = '<math><mn>4</mn><mphantom><mn>99</mn></mphantom><mn>2</mn></math>';

    const doc = new DOMParser().parseFromString(isotopeHtml + radHtml + phantHtml, 'text/html');
    const [mIso, mRad, mPhant] = Array.from(doc.querySelectorAll('math'));

    expect(_alloLinearizeSpeechMath(mIso)).toBe('_6^14C');
    expect(_alloLinearizeSpeechMath(mRad)).toBe('sqrt(x+1)');
    expect(_alloLinearizeSpeechMath(mPhant)).toBe('42');

    const md = _htmlToMarkdownExport('<p>' + isotopeHtml + ' and ' + radHtml + ' and ' + phantHtml + '</p>');
    expect(md).toContain('_6^14C');
    expect(md).toContain('sqrt(x+1)');
    expect(md).toContain('42');
    expect(md).not.toContain('99');
  });

  it('falls back to aria-label/alttext in Document Builder Markdown <math>, types website/features.html back-to-top button, and maintains 4-way mirror parity', () => {
    const prevSrc = readRepo('view_export_preview_source.jsx');
    const builderMdSrc = sliceBetween(prevSrc, 'function _builderMarkdownFromRoot(root, options = {}) {', '\nfunction _handleBuilderToolbarKeyDown(', { file: 'view_export_preview_source.jsx' });
    const _builderMarkdownFromRoot = new Function(builderMdSrc + '\nreturn _builderMarkdownFromRoot;')();

    const host = document.createElement('div');
    host.innerHTML = '<p><math aria-label="three fourths"><mfrac><mn>3</mn><mn>4</mn></mfrac></math></p>';
    const { markdown } = _builderMarkdownFromRoot(host);
    expect(markdown).toContain('*Spoken: three fourths*');

    const feat = readRepo('website/features.html');
    expect(feat).toContain('<button type="button" class="back-to-top"');
    expect(feat.match(/<button\b(?![^>]*\btype\s*=)[^>]*>/gi) || []).toEqual([]);

    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of PHASE13_DELIVERABLES) {
      const rootHash = sha256(readRepo(rel));
      for (const m of mirrors) {
        const dest = resolve(ROOT, m, rel);
        expect(existsSync(dest), `missing mirror ${m}/${rel}`).toBe(true);
        expect(sha256(readRepo(join(m, rel))), `${m}/${rel}`).toBe(rootHash);
      }
    }
  });
});
