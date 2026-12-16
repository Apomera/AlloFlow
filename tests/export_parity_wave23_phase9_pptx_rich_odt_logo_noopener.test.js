import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const readRepo = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (s) => createHash('sha256').update(s).digest('hex');

const STEM_NOOPENER_FILES = [
  'stem_lab/stem_tool_anatomy.js',
  'stem_lab/stem_tool_brainatlas.js',
  'stem_lab/stem_tool_cellatlas.js',
  'stem_lab/stem_tool_galaxy.js',
  'stem_lab/stem_tool_lifeskills.js',
  'stem_lab/stem_tool_solarsystem.js',
  'stem_lab/stem_tool_spacestation.js',
  'stem_lab/stem_tool_trajectorycomputing.js',
  'stem_lab/stem_tool_universe.js',
  'stem_lab/stem_tool_weathersystems.js',
];

const PHASE9_DELIVERABLES = [
  'view_pdf_audit_module.js',
  'doc_pipeline_module.js',
  ...STEM_NOOPENER_FILES,
];

function assertWellFormedXml(xmlStr, label) {
  const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
  const err = doc.querySelector('parsererror');
  expect(err ? err.textContent : null, `${label} XML parse error`).toBeNull();
  return doc;
}

describe('Wave 23 — Phase 9: Rich-Run PPTX, ODT School Brand Logo & Creator Metadata, 42 STEM noopener Links & Hard CI Rule 6', () => {
  it('PPTX _docxSpecToSlides and _buildPptxBlobFromSlides preserve bold, italic, underline, strike, sup/sub, highlight, code font, and inline hyperlinks', async () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const sStart = src.indexOf('function _docxSpecToSlides(spec) {');
    const sEnd = src.indexOf('// end _docxSpecToSlides', sStart);
    const tStart = src.indexOf('const _PPTX_THEMES = {');
    const tEnd = src.indexOf('// end _pptx theme helpers', tStart);
    const bStart = src.indexOf('async function _buildPptxBlobFromSlides(deck, P, theme) {');
    const bEnd = src.indexOf('\n// Merge multiple TTS audio Blobs', bStart);
    expect(sStart).toBeGreaterThan(-1);
    expect(bEnd).toBeGreaterThan(bStart);

    const { _docxSpecToSlides, _buildPptxBlobFromSlides } = new Function(
      '_resolveActiveBrandForOffice',
      src.slice(sStart, sEnd) + '\n' + src.slice(tStart, tEnd) + '\n' + src.slice(bStart, bEnd) + '\nreturn { _docxSpecToSlides, _buildPptxBlobFromSlides };'
    )(() => null);

    const deck = _docxSpecToSlides({
      title: 'Chemistry & Physics Notes',
      lang: 'en',
      rtl: false,
      blocks: [
        { type: 'heading', level: 1, runs: [{ text: 'Formulas & Terms' }] },
        { type: 'paragraph', runs: [{ text: 'Plain unformatted sentence.' }] },
        {
          type: 'paragraph',
          runs: [
            { text: 'Water is H' },
            { text: '2', sub: true },
            { text: 'O and energy is E = mc' },
            { text: '2', sup: true },
            { text: ' (' },
            { text: 'reference', link: 'https://example.org/chem', underline: true },
            { text: ').' },
          ],
        },
        {
          type: 'list',
          ordered: false,
          items: [
            {
              level: 0,
              runs: [
                { text: 'Key term', bold: true, highlight: true },
                { text: ': use ' },
                { text: 'console.log()', code: true },
                { text: ' not ' },
                { text: 'alert()', strike: true },
              ],
            },
          ],
        },
        {
          type: 'paragraph',
          quote: true,
          runs: [
            { text: 'Quoted ' },
            { text: 'emphasis', bold: true },
            { text: ' inside callout.' },
          ],
        },
      ],
    });

    const items = deck.slides[0].items;
    expect(items[0].richRuns).toBeUndefined(); // plain text keeps lean representation
    expect(items[1].richRuns).toHaveLength(7);
    expect(items[2].richRuns).toHaveLength(5);
    expect(items[3].quote).toBe(true);
    expect(items[3].richRuns).toHaveLength(3);

    const slides = [];
    class MockP {
      constructor() { this.ShapeType = { line: 'LINE', rect: 'RECT' }; }
      defineSlideMaster() {}
      addSlide() {
        const s = { texts: [], shapes: [] };
        s.addText = (payload, opts) => s.texts.push({ payload, opts });
        s.addShape = (type, opts) => s.shapes.push({ type, opts });
        slides.push(s);
        return s;
      }
      async write() { return new Blob(['ok']); }
    }

    await _buildPptxBlobFromSlides(deck, MockP);
    const bodyTextCall = slides[0].texts.find((t) => Array.isArray(t.payload) && t.payload.some((r) => r.text === 'Water is H'));
    expect(bodyTextCall).toBeTruthy();
    const runs = bodyTextCall.payload;

    const subRun = runs.find((r) => r.text === '2' && r.options.subscript === true);
    const supRun = runs.find((r) => r.text === '2' && r.options.superscript === true);
    const linkRun = runs.find((r) => r.text === 'reference');
    expect(subRun).toBeTruthy();
    expect(supRun).toBeTruthy();
    expect(linkRun.options.hyperlink).toEqual({ url: 'https://example.org/chem' });

    const bulletLead = runs.find((r) => r.text === 'Key term');
    expect(bulletLead.options.bullet).toBeTruthy();
    expect(bulletLead.options.bold).toBe(true);
    expect(bulletLead.options.highlight).toBe('FFF59D');
    expect(bulletLead.options.breakLine).toBe(false);

    const codeRun = runs.find((r) => r.text === 'console.log()');
    expect(codeRun.options.fontFace).toBe('Courier New');
    expect(codeRun.options.bullet).toBeUndefined();

    const strikeRun = runs.find((r) => r.text === 'alert()');
    expect(strikeRun.options.strike).toBe(true);
    expect(strikeRun.options.breakLine).toBe(true);

    const quoteCall = slides[0].texts.find((t) => Array.isArray(t.payload) && t.payload.some((r) => r.text === 'emphasis'));
    expect(quoteCall).toBeTruthy();
    expect(quoteCall.payload.find((r) => r.text === 'emphasis').options).toMatchObject({ bold: true, italic: true });

    expect(readRepo('view_pdf_audit_module.js')).toContain('pushRichRuns');
  });

  it('ODT packages School BrandProfile logo, emits accessible BrandLogo draw:frame + P_Caption/P_Caption_RTL, and records dc:creator in both ODT exporters', () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const odtStart = src.indexOf('function _htmlToDocxSpec(html) {');
    const odtEnd = src.indexOf('const _ODT_STYLES_XML =', odtStart);
    expect(odtStart).toBeGreaterThan(-1);
    expect(odtEnd).toBeGreaterThan(odtStart);

    const _expXmlEsc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    const slice = src.slice(odtStart, odtEnd);
    const { _htmlToOdtPackageParts, _buildOdtManifestXml } = new Function(
      '_expXmlEsc',
      slice + '\nreturn { _htmlToOdtPackageParts, _buildOdtManifestXml };'
    )(_expXmlEsc);

    const logoDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const brand = {
      name: 'Riverview Middle School',
      headerText: 'Riverview Middle School — Science Dept',
      footerText: 'Riverview USD',
      logoDataUrl,
      logoAlt: 'Riverview crest',
    };

    const htmlLtr = '<!doctype html><html lang="en"><body><h1>Lab Report</h1><table><caption>Table 1: Trial Data</caption><tr><th>Trial</th><th>Result</th></tr><tr><td>1</td><td>Pass</td></tr></table></body></html>';
    const parts = _htmlToOdtPackageParts(htmlLtr, { brand });
    const brandAsset = parts.images.find((im) => im.path === 'Pictures/brand-logo.png');
    expect(brandAsset).toBeTruthy();
    expect(parts.contentXml).toContain('draw:name="BrandLogo"');
    expect(parts.contentXml).toContain('xlink:href="Pictures/brand-logo.png"');
    expect(parts.contentXml).toContain('<svg:title>Riverview crest</svg:title>');
    expect(parts.contentXml).toContain('Riverview Middle School — Science Dept');
    expect(parts.contentXml).toContain('text:style-name="P_Caption"');
    expect(parts.contentXml).toContain('style:name="P_Caption"');

    const manifestXml = _buildOdtManifestXml(parts.images);
    expect(manifestXml).toContain('manifest:full-path="Pictures/brand-logo.png"');
    assertWellFormedXml(parts.contentXml, 'ODT LTR content.xml');
    assertWellFormedXml(manifestXml, 'ODT manifest.xml');

    // RTL caption style parity
    const htmlRtl = '<!doctype html><html lang="ar" dir="rtl"><body><table><caption>الجدول 1</caption><tr><th>بند</th></tr><tr><td>قيمة</td></tr></table></body></html>';
    const rtlParts = _htmlToOdtPackageParts(htmlRtl, { brand });
    expect(rtlParts.contentXml).toContain('text:style-name="P_Caption_RTL"');
    expect(rtlParts.contentXml).toContain('style:name="P_Caption_RTL"');
    assertWellFormedXml(rtlParts.contentXml, 'ODT RTL content.xml');

    // Verify both AccessibleOfficeExport and PDF Audit _dlOdt wire BrandProfile + dc:creator
    const diagSrc = readRepo('remediation_modules/view/04_doc_modes_and_diagnostics.jsx');
    const coreSrc = readRepo('remediation_modules/view/05_pdf_audit_view_core.jsx');
    expect(diagSrc).toContain('<dc:creator>\' + _expXmlEsc(odtCreator) + \'</dc:creator>');
    expect(coreSrc).toContain('_resolveActiveBrandForOffice');
    expect(coreSrc).toContain('<dc:creator>\' + _expXmlEsc(_dlOdtCreator) + \'</dc:creator>');
  });

  it('hardens all 42 STEM external target=_blank links to noopener noreferrer, types doc_pipeline crop button, and passes hard CI Rule 6 across 1,507 files', () => {
    for (const rel of STEM_NOOPENER_FILES) {
      const src = readRepo(rel);
      expect(src, `${rel} should include noopener noreferrer`).toContain('noopener noreferrer');
      const lines = src.split('\n');
      const missing = [];
      lines.forEach((l, i) => {
        if (/\btarget\s*:\s*['"]_blank['"]/.test(l)) {
          const ctx = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 4)).join(' ');
          if (!/\bnoopener\b/i.test(ctx)) missing.push(`${rel}:${i + 1}`);
        }
      });
      expect(missing, `${rel} blank links missing noopener`).toEqual([]);
    }

    for (const rel of [
      'remediation_modules/pipeline/03b_core_fix_loop.js',
      'doc_pipeline_source.jsx',
      'doc_pipeline_module.js',
    ]) {
      expect(readRepo(rel), `${rel} typed crop button`).toContain('<button type="button" data-alloflow-crop-control=');
    }

    const hygieneSrc = readRepo('dev-tools/check_export_hygiene.cjs');
    expect(hygieneSrc).toContain('MISSING_NOOPENER_BLANK_LINK');
    const out = execFileSync(process.execPath, [resolve(ROOT, 'dev-tools/check_export_hygiene.cjs')], { encoding: 'utf8' });
    expect(out).toContain('PASS');
    expect(out).toContain('0 hygiene violations');
  }, 120_000); // 2026-12-15: runs check_export_hygiene.cjs over the whole tree: ~10 s idle, 35-66 s on a busy machine.

  it('maintains 4-way SHA-256 mirror parity across all 12 Phase 9 deliverables', () => {
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of PHASE9_DELIVERABLES) {
      const rootHash = sha256(readRepo(rel));
      for (const m of mirrors) {
        expect(sha256(readRepo(join(m, rel))), `${m}/${rel}`).toBe(rootHash);
      }
    }
  });
});
