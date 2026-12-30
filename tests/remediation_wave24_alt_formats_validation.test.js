/**
 * Wave 24: End-to-end standards validation for alternative export formats:
 *  - Multi-chapter splitChapters EPUB 3.3 (real EPUBCheck 5.3.0 + DAISY Ace 1.4.6)
 *  - Read-Along Media Overlay EPUB 3 (EN STEM + AR RTL, SMIL 3.0 + MP3 + MathML + tableOfContents,
 *    real EPUBCheck 5.3.0 + DAISY Ace 1.4.6)
 *  - Complex STEM DOCX (strict OOXML XML + <m:oMath> OMML + <w:tblHeader> + alt text + rels)
 *  - Complex STEM ODT (strict ODF 1.2 XML + mimetype + <table:table-header-rows> + <svg:title>)
 *  - Complex STEM DAISY 3 (strict DTBook 2005-3 + NCX + OPF + SMIL XML + [Image:] alt + xml:lang)
 */
import { describe, it, expect } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const { exportAltFormatNode, exportAccessibleOfficeNode } = require('../desktop/mcp/remediation_node_exporters.cjs');
const epubVal = require('../desktop/mcp/remediation_epub_validation.cjs');
const { extractZipSafe } = require('../desktop/mcp/launcher/lib/bundle_manager.cjs');
const { zipFileMap } = require('../desktop/mcp/zip_writer.cjs');

const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const SILENT_MP3 = (() => {
  const b = Buffer.alloc(417, 0);
  b[0] = 0xff; b[1] = 0xfb; b[2] = 0x90; b[3] = 0xc4;
  return b;
})();

const MULTI_CHAPTER_STEM_HTML = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Multi-Chapter STEM Textbook</title></head>
<body>
<main>
  <section role="doc-chapter">
    <h1>Chapter 1: Kinematics &amp; Vectors</h1>
    <p>Velocity formula: <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="v equals d over t"><mi>v</mi><mo>=</mo><mfrac><mi>d</mi><mi>t</mi></mfrac></math>.</p>
    <table><caption>Motion Data</caption><thead><tr><th scope="col">Time (s)</th><th scope="col">Distance (m)</th></tr></thead><tbody><tr><td>2</td><td>10</td></tr></tbody></table>
    <figure><img src="${TINY_PNG}" alt="Velocity graph" width="40" height="20" /><figcaption>Figure 1.1: Constant velocity.</figcaption></figure>
  </section>
  <section role="doc-chapter">
    <h1>Chapter 2: Energy &amp; Work</h1>
    <p>Kinetic energy: <math xmlns="http://www.w3.org/1998/Math/MathML" display="block" alttext="K equals one half m v squared"><mi>K</mi><mo>=</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mi>m</mi><msup><mi>v</mi><mn>2</mn></msup></math></p>
    <p>See <a href="https://www.w3.org/WAI/">W3C WAI</a> and <span lang="es">Energía cinética</span>.</p>
  </section>
</main>
</body>
</html>`;

function assertStrictXml(xmlStr, label) {
  const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
  const err = doc.querySelector('parsererror');
  expect(err ? err.textContent : null, `${label} XML parse error`).toBeNull();
  return doc;
}

describe('Wave 24: Multi-format EPUB 3.3, Read-Along Media Overlay, DOCX, ODT & DAISY 3 validation', () => {
  it('validates multi-chapter splitChapters EPUB 3.3 with real EPUBCheck 5.3.0 (0 errors/warnings) and DAISY Ace 1.4.6 (0 failures)', async () => {
    const { chromium } = require('playwright');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave24-split-'));
    try {
      const res = await exportAltFormatNode({
        html: MULTI_CHAPTER_STEM_HTML,
        format: 'epub',
        title: 'Multi-Chapter STEM Textbook',
        lang: 'en',
        builderOptions: { splitChapters: true },
      });
      const epubPath = path.join(tmpDir, 'split_chapters.epub');
      fs.writeFileSync(epubPath, Buffer.from(res.b64, 'base64'));
      const val = await epubVal.validate(epubPath, {
        resolveChromium: () => ({ installed: true, chromium }),
        reportDir: path.join(tmpDir, 'val_split'),
      });
      expect(val.status, JSON.stringify(val.checks)).toBe('complete-for-tested-scope');
      expect(val.checks.epubcheck.status).toBe('passed');
      expect(val.checks.epubcheck.errors).toBe(0);
      expect(val.checks.epubcheck.fatals).toBe(0);
      expect(val.checks.epubcheck.warnings).toBe(0);
      expect(val.checks.ace.status).toBe('passed');
      expect(val.checks.ace.failures).toBe(0);
      expect(val.checks.ace.reviewFindings).toBe(0);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 120000);

  it('validates EN STEM and AR RTL Read-Along Media Overlay EPUB 3 (SMIL 3.0 + MathML + localized nav) with real EPUBCheck 5.3.0 and DAISY Ace 1.4.6', async () => {
    const { chromium } = require('playwright');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave24-mo-'));
    const src03 = fs.readFileSync(path.join(REPO_ROOT, 'remediation_modules/view/03_epub_daisy_braille_narration.js'), 'utf8');
    const _expXmlEsc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    const mo = new Function('_expXmlEsc', sliceBetween(src03, 'function _moClock(', '\n// In-house EPUB structural self-check', { file: '03_epub_daisy_braille_narration.js' }) + '\nreturn { _buildMoSmil, _buildMoNavXhtml, _buildMoOpf };')(_expXmlEsc);

    // Verify DocumentNarrationExports exposes nav and remediation_narration.cjs delegates to N.nav
    expect(fs.readFileSync(path.join(REPO_ROOT, 'view_pdf_audit_module.js'), 'utf8')).toContain('nav: _buildMoNavXhtml');
    expect(fs.readFileSync(path.join(REPO_ROOT, 'desktop/mcp/remediation_narration.cjs'), 'utf8')).toContain('N.nav(plan.title,plan.lang,isRtl,navHeadings)');

    try {
      const cases = [
        {
          name: 'mo_stem_en.epub',
          title: 'Read-Along STEM Kinematics',
          lang: 'en',
          rtl: false,
          headings: [{ level: 1, id: 'seg-1', text: 'Chapter 1: Kinematics' }],
          segments: [{ id: 'seg-1', text: 'Chapter 1: Kinematics' }, { id: 'seg-2', text: 'Velocity formula' }],
          durations: [1.5, 2.2],
          body: '<main><h1 id="seg-1">Chapter 1: Kinematics</h1><p id="seg-2">Velocity: <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="v equals d over t"><mi>v</mi><mo>=</mo><mfrac><mi>d</mi><mi>t</mi></mfrac></math>.</p></main>',
        },
        {
          name: 'mo_rtl_ar.epub',
          title: 'القراءة المتزامنة بالعربية',
          lang: 'ar',
          rtl: true,
          headings: [{ level: 1, id: 'seg-1', text: 'الفصل الأول' }],
          segments: [{ id: 'seg-1', text: 'الفصل الأول' }, { id: 'seg-2', text: 'معادلة' }],
          durations: [1.2, 1.8],
          body: '<main><h1 id="seg-1">الفصل الأول</h1><p id="seg-2">معادلة: <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="x plus 1"><mi>x</mi><mo>+</mo><mn>1</mn></math>.</p></main>',
        },
      ];
      for (const tc of cases) {
        const content = `<?xml version="1.0" encoding="utf-8"?>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${tc.lang}" xml:lang="${tc.lang}"${tc.rtl ? ' dir="rtl"' : ''}><head><title>${_expXmlEsc(tc.title)}</title><style type="text/css">.-epub-media-overlay-active{background-color:#ffea80;color:#111;}</style></head><body>${tc.body}</body></html>`;
        const smil = mo._buildMoSmil(tc.segments, tc.durations, 'mp3', [true, true]);
        const nav = mo._buildMoNavXhtml(tc.title, tc.lang, tc.rtl, tc.headings);
        const opf = mo._buildMoOpf(tc.title, tc.lang, tc.segments, 3.7, '2026-12-07T11:00:00Z', 'mp3', 'audio/mpeg', [true, true], ['mathml'], { rtl: tc.rtl });
        expect(opf).toContain('<meta property="schema:accessibilityFeature">tableOfContents</meta>');
        expect(opf).toContain('<meta property="schema:accessibilityFeature">MathML</meta>');
        expect(opf).toContain('<meta property="schema:accessibilityFeature">synchronizedAudioText</meta>');
        if (tc.rtl) {
          expect(opf).toContain('page-progression-direction="rtl"');
          expect(nav).toContain('معالم المستند');
        }
        const epubPath = path.join(tmpDir, tc.name);
        fs.writeFileSync(epubPath, zipFileMap({
          'mimetype': 'application/epub+zip',
          'META-INF/container.xml': '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
          'OEBPS/content.opf': opf,
          'OEBPS/nav.xhtml': nav,
          'OEBPS/content.xhtml': content,
          'OEBPS/content.smil': smil,
          'OEBPS/audio/seg1.mp3': SILENT_MP3,
          'OEBPS/audio/seg2.mp3': SILENT_MP3,
        }, 'mimetype'));

        const val = await epubVal.validate(epubPath, {
          resolveChromium: () => ({ installed: true, chromium }),
          reportDir: path.join(tmpDir, 'val_' + tc.name),
        });
        expect(val.status, `${tc.name}: ${JSON.stringify(val.checks)}`).toBe('complete-for-tested-scope');
        expect(val.checks.epubcheck.status).toBe('passed');
        expect(val.checks.epubcheck.errors).toBe(0);
        expect(val.checks.epubcheck.fatals).toBe(0);
        expect(val.checks.epubcheck.warnings).toBe(0);
        expect(val.checks.ace.status).toBe('passed');
        expect(val.checks.ace.failures).toBe(0);
        expect(val.checks.ace.reviewFindings).toBe(0);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 120000);

  it('produces strictly well-formed accessible STEM DOCX (OMML), ODT (ODF 1.2), and DAISY 3 (DTBook 2005-3) packages', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave24-office-'));
    try {
      // 1. DOCX
      const docxRes = await exportAccessibleOfficeNode({ html: MULTI_CHAPTER_STEM_HTML, format: 'docx', title: 'Multi-Chapter STEM Textbook', lang: 'en' });
      const docxPath = path.join(tmpDir, 'stem.docx');
      fs.writeFileSync(docxPath, Buffer.from(docxRes.b64, 'base64'));
      const docxDir = path.join(tmpDir, 'docx');
      extractZipSafe(docxPath, docxDir);
      const docxXml = fs.readFileSync(path.join(docxDir, 'word/document.xml'), 'utf8');
      const docxRels = fs.readFileSync(path.join(docxDir, 'word/_rels/document.xml.rels'), 'utf8');
      const docxCT = fs.readFileSync(path.join(docxDir, '[Content_Types].xml'), 'utf8');
      assertStrictXml(docxXml, 'word/document.xml');
      assertStrictXml(docxRels, 'word/_rels/document.xml.rels');
      assertStrictXml(docxCT, '[Content_Types].xml');
      expect(docxXml).toContain('<m:oMath ');
      expect(docxXml).toContain('<m:f><m:num>');
      expect(docxXml).toContain('<m:sSup>');
      expect(docxXml).toContain('<w:tblHeader');
      expect(docxXml).toContain('descr="Velocity graph"');
      expect(docxRels).toContain('https://www.w3.org/WAI/');

      // 2. ODT
      const odtRes = await exportAccessibleOfficeNode({ html: MULTI_CHAPTER_STEM_HTML, format: 'odt', title: 'Multi-Chapter STEM Textbook', lang: 'en' });
      const odtPath = path.join(tmpDir, 'stem.odt');
      fs.writeFileSync(odtPath, Buffer.from(odtRes.b64, 'base64'));
      const odtDir = path.join(tmpDir, 'odt');
      extractZipSafe(odtPath, odtDir);
      expect(fs.readFileSync(path.join(odtDir, 'mimetype'), 'utf8')).toBe('application/vnd.oasis.opendocument.text');
      const odtContent = fs.readFileSync(path.join(odtDir, 'content.xml'), 'utf8');
      assertStrictXml(odtContent, 'odt content.xml');
      assertStrictXml(fs.readFileSync(path.join(odtDir, 'styles.xml'), 'utf8'), 'odt styles.xml');
      assertStrictXml(fs.readFileSync(path.join(odtDir, 'meta.xml'), 'utf8'), 'odt meta.xml');
      assertStrictXml(fs.readFileSync(path.join(odtDir, 'META-INF/manifest.xml'), 'utf8'), 'odt manifest.xml');
      expect(odtContent).toContain('<table:table-header-rows>');
      expect(odtContent).toContain('<svg:title>Velocity graph</svg:title>');
      expect(odtContent).toContain('v equals d over t');
      expect(odtContent).toContain('https://www.w3.org/WAI/');

      // 3. DAISY 3
      const daisyRes = await exportAltFormatNode({ html: MULTI_CHAPTER_STEM_HTML, format: 'daisy', title: 'Multi-Chapter STEM Textbook', lang: 'en' });
      const daisyPath = path.join(tmpDir, 'stem_daisy.zip');
      fs.writeFileSync(daisyPath, Buffer.from(daisyRes.b64, 'base64'));
      const daisyDir = path.join(tmpDir, 'daisy');
      extractZipSafe(daisyPath, daisyDir);
      const daisyFiles = fs.readdirSync(daisyDir);
      expect(daisyFiles).toEqual(expect.arrayContaining(['dtbook.xml', 'navigation.ncx', 'package.opf', 'book.smil']));
      for (const f of daisyFiles) {
        if (/\.(xml|opf|ncx|smil)$/i.test(f)) {
          assertStrictXml(fs.readFileSync(path.join(daisyDir, f), 'utf8'), 'daisy/' + f);
        }
      }
      const dtbXml = fs.readFileSync(path.join(daisyDir, 'dtbook.xml'), 'utf8');
      expect(dtbXml).toContain('<level1>');
      expect(dtbXml).toContain('<table');
      expect(dtbXml).toContain('[Image: Velocity graph]');
      expect(dtbXml).toContain('xml:lang="es"');
      expect(dtbXml).toContain('v equals d over t');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
