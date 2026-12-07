/**
 * Export Parity Wave 20 — Phase 6 Tracks D, E & F Regression Suite
 *
 * Covers:
 * - Track D1: Expanded MathML -> OMML (<munder>, <mover>, <munderover>, <mtable>/<mtr>/<mtd>),
 *   DOCX header ImageRun school logo embedding, and mixed LTR+RTL bilingual table cell direction.
 * - Track D2: ODT per-cell RTL direction, T_Math styling on MathML runs, and optional BrandProfile header/footer.
 * - Track D3: Export Slides PPTX 2-column bilingual layout, readable MathML stripping (zero raw <math>),
 *   and async inline SVG -> PNG rasterization.
 * - Track D4: School BrandProfile propagation + img-src data:; CSP across 5 clean Educator Hubs.
 * - Track E: Clean light-mode @media print CSS on manuals.css, standalone HTMLs & Apps Script shells.
 * - Track F: dev-tools/check_cdn_pins.cjs CI pin verifier.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

// 1x1 opaque PNG data URL (valid PNG signature + IHDR width=1 height=1)
const TINY_PNG_DATA_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2dIAAAAASUVORK5CYII=';

describe('Wave 20 — Phase 6 Tracks D, E & F (Office/ODT/PPTX Fidelity, Hub Branding, Print CSS & Pin Gate)', () => {
  let pdfAuditSrc;
  let helpers;

  beforeAll(() => {
    pdfAuditSrc = read('view_pdf_audit_source.jsx');
    // Extract pure Office/ODT helpers directly from the assembled source
    const ommlStart = pdfAuditSrc.indexOf('function _ommlEsc(');
    const ommlEnd = pdfAuditSrc.indexOf('// Inline SVG -> 2x HiDPI PNG', ommlStart);
    const _mathmlToOmmlXml = new Function(pdfAuditSrc.slice(ommlStart, ommlEnd) + '\nreturn _mathmlToOmmlXml;')();

    const specStart = pdfAuditSrc.indexOf('function _htmlToDocxSpec(');
    const specEnd = pdfAuditSrc.indexOf('const _ODT_STYLES_XML =', specStart);
    const odtHelpers = new Function(pdfAuditSrc.slice(specStart, specEnd) + '\nreturn { _htmlToDocxSpec, _htmlToOdtContentXml, _dataImageInfo, _imageDisplayPx };')();

    const docxStart = pdfAuditSrc.indexOf('function _resolveActiveBrandForOffice(');
    const docxEnd = pdfAuditSrc.indexOf('async function _buildPptxBlobFromSlides(', docxStart);
    const _buildDocxBlobFromSpec = new Function(
      '_dataImageInfo', '_imageDisplayPx', '_mathmlToOmmlXml', '_docxTableWidths',
      pdfAuditSrc.slice(docxStart, docxEnd) + '\nreturn _buildDocxBlobFromSpec;'
    )(
      odtHelpers._dataImageInfo,
      odtHelpers._imageDisplayPx,
      _mathmlToOmmlXml,
      (rows, totalW) => {
        const cols = Math.max(1, ...(rows || []).map((r) => (r.cells || []).length));
        const w = Math.floor(totalW / cols);
        return { columns: Array(cols).fill(w), cellWidth: () => w };
      }
    );

    helpers = {
      _mathmlToOmmlXml,
      _htmlToDocxSpec: odtHelpers._htmlToDocxSpec,
      _htmlToOdtContentXml: odtHelpers._htmlToOdtContentXml,
      _buildDocxBlobFromSpec,
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (window.AlloModules) {
      delete window.AlloModules.AccessibleOfficeExport;
    }
    delete window.PptxGenJS;
  });

  it('Track D1: converts <munder>, <mover>, <munderover>, and <mtable> MathML into valid OMML XML', () => {
    const under = helpers._mathmlToOmmlXml('<math><munder><mo>lim</mo><mrow><mi>x</mi><mo>→</mo><mn>0</mn></mrow></munder></math>');
    expect(under).toContain('<m:limLow><m:e>');
    expect(under).toContain('<m:lim>');
    expect(under).toContain('lim');

    const over = helpers._mathmlToOmmlXml('<math><mover><mi>x</mi><mo>¯</mo></mover></math>');
    expect(over).toContain('<m:limUpp><m:e>');
    expect(over).toContain('<m:lim>');

    const sum = helpers._mathmlToOmmlXml('<math><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover></math>');
    expect(sum).toContain('<m:limUpp><m:e><m:limLow><m:e>');
    expect(sum).toContain('∑</m:t>');

    const matrix = helpers._mathmlToOmmlXml('<math><mtable><mtr><mtd><mn>1</mn></mtd><mtd><mn>2</mn></mtd></mtr><mtr><mtd><mn>3</mn></mtd><mtd><mn>4</mn></mtd></mtr></mtable></math>');
    expect(matrix).toContain('<m:m><m:mr><m:e>');
    expect((matrix.match(/<m:mr>/g) || []).length).toBe(2);
    expect((matrix.match(/<m:e>/g) || []).length).toBe(4);
  });

  it('Track D1: embeds compact school logo ImageRun in DOCX Header and sets bidirectional RTL on Arabic bilingual cells', async () => {
    const captured = { headers: [], paragraphs: [], runs: [], imageRuns: [] };
    class TextRun { constructor(opts) { this.opts = opts; captured.runs.push(opts); } }
    class ImageRun { constructor(opts) { this.opts = opts; captured.imageRuns.push(opts); } }
    class Paragraph { constructor(opts) { this.opts = opts; captured.paragraphs.push(opts); } }
    class Header { constructor(opts) { this.opts = opts; captured.headers.push(opts); } }
    class Footer { constructor(opts) { this.opts = opts; } }
    class Table { constructor(opts) { this.opts = opts; } }
    class TableRow { constructor(opts) { this.opts = opts; } }
    class TableCell { constructor(opts) { this.opts = opts; } }
    class Document { constructor(opts) { this.opts = opts; } }
    const fakeDocx = {
      TextRun, ImageRun, Paragraph, Header, Footer, Table, TableRow, TableCell, Document,
      HeadingLevel: { HEADING_1: 'H1', HEADING_2: 'H2', HEADING_3: 'H3', HEADING_4: 'H4', HEADING_5: 'H5', HEADING_6: 'H6' },
      WidthType: { DXA: 'dxa' },
      LevelFormat: { DECIMAL: 'decimal' },
      AlignmentType: { START: 'start', CENTER: 'center' },
      Packer: { toBlob: async () => new Blob(['docx']) },
    };

    const html = '<html lang="en"><body><div class="alloflow-bilingual-split">'
      + '<div lang="en" data-lang-label="English"><p>Hello world</p></div>'
      + '<div lang="ar" data-lang-label="Arabic"><p>مرحبا بالعالم</p></div>'
      + '</div></body></html>';
    const spec = helpers._htmlToDocxSpec(html);
    spec.brand = {
      name: 'Oakridge Academy',
      headerText: 'Oakridge Academy — Grade 6',
      footerText: 'Confidential School Handout',
      logoDataUrl: TINY_PNG_DATA_URL,
      colors: { heading: '#1e3a8a', body: '#1e293b', bg: '#ffffff', cardBorder: '#cbd5e1' },
    };

    await helpers._buildDocxBlobFromSpec(spec, fakeDocx, { academic: false });
    expect(captured.headers.length).toBe(1);
    expect(captured.imageRuns.length).toBe(1);
    expect(captured.imageRuns[0].altText.title).toContain('Oakridge Academy');
    expect(captured.imageRuns[0].transformation.height).toBeLessThanOrEqual(28);
    expect(captured.paragraphs.some((p) => p && p.bidirectional === true)).toBe(true);
    expect(captured.runs.some((r) => r && r.rightToLeft === true && r.language && r.language.value === 'ar')).toBe(true);
  });

  it('Track D2: ODT emits per-cell RTL styles on bilingual split tables, T_Math styling on MathML, and optional brand header/footer', () => {
    const html = '<html lang="en"><body>'
      + '<p>Area: <math><mfrac><mn>1</mn><mn>2</mn></mfrac></math></p>'
      + '<div class="alloflow-bilingual-split">'
      + '<div lang="en" data-lang-label="English"><p>Water cycle</p></div>'
      + '<div lang="ar" data-lang-label="Arabic"><p>دورة الماء</p></div>'
      + '</div></body></html>';

    const odtXml = helpers._htmlToOdtContentXml(html, [], {
      brand: { name: 'Oakridge Academy', headerText: 'Oakridge Header', footerText: 'Oakridge Footer' },
    });
    expect(odtXml).toContain('style:name="T_Math"');
    expect(odtXml).toContain('text:style-name="T_Math"');
    expect(odtXml).toContain('style:name="Standard_RTL"');
    expect(odtXml).toContain('text:style-name="Standard_RTL"');
    expect(odtXml).toContain('<table:table ');
    expect(odtXml).toContain('Oakridge Header');
    expect(odtXml).toContain('Oakridge Footer');

    // Without brand option, no extra brand banner is injected
    const plainOdt = helpers._htmlToOdtContentXml('<html lang="en"><body><p>Plain text</p></body></html>', []);
    expect(plainOdt).not.toContain('Oakridge Header');
  });

  it('Track D3: handleExportSlides produces 2-column bilingual slides, clean readable math, and rasterized inline SVG slides', async () => {
    new Function(read('export_source.jsx'))();
    const addedSlides = [];
    window.PptxGenJS = class {
      constructor() { this.ShapeType = { line: 'line', ellipse: 'ellipse', rect: 'rect' }; }
      defineSlideMaster() {}
      addSlide() {
        const s = { texts: [], images: [], notes: [], addText(t, o) { this.texts.push({ t, o }); }, addImage(o) { this.images.push(o); }, addShape() {}, addTable() {}, addNotes(n) { this.notes.push(n); } };
        addedSlides.push(s);
        return s;
      }
      async writeFile() { return true; }
    };
    const rasterizeSpy = vi.fn(async () => TINY_PNG_DATA_URL);
    window.AlloModules.AccessibleOfficeExport = { rasterizeSvgToPng: rasterizeSpy };

    const api = window.AlloModules.createExport({
      liveRef: {
        current: {
          history: [{
            type: 'simplified',
            title: 'Fractions Reading',
            config: { language: 'Spanish' },
            data: 'La mitad es <math><mfrac><mn>1</mn><mn>2</mn></mfrac></math>.\n<svg viewBox="0 0 100 50"><rect width="50" height="50"/></svg>\n--- ENGLISH TRANSLATION ---\nOne half is <math><mfrac><mn>1</mn><mn>2</mn></mfrac></math>.',
          }],
          sourceTopic: 'Fractions',
          gradeLevel: '4',
          addToast: vi.fn(),
          t: (k) => k,
        },
      },
      warnLog() {},
      debugLog() {},
      escapeXml: (s) => s,
      generateUUID: () => 'uuid-1',
    });

    await api.handleExportSlides({ bilingualSideBySide: true });
    expect(rasterizeSpy).toHaveBeenCalledTimes(1);

    // Find the bilingual content slide (has both x: 0.45 and x: 5.15 columns)
    const bilingualSlide = addedSlides.find((s) =>
      s.texts.some((item) => item.o && item.o.x === 0.45) && s.texts.some((item) => item.o && item.o.x === 5.15)
    );
    expect(bilingualSlide).toBeTruthy();
    const allSlideText = bilingualSlide.texts.map((item) => typeof item.t === 'string' ? item.t : '').join(' ');
    expect(allSlideText).toContain('(1)/(2)');
    expect(allSlideText).not.toContain('<math');
    expect(allSlideText).not.toContain('<svg');

    // Find the rasterized SVG visual slide
    const visualSlide = addedSlides.find((s) => s.images.some((img) => img.data === TINY_PNG_DATA_URL));
    expect(visualSlide).toBeTruthy();
  });

  it('Track D4: propagates optional School BrandProfile headers/footers and img-src data:; CSP across 5 clean Educator Hubs', () => {
    const hubs = [
      'communications_studio_module.js',
      'meeting_docs_module.js',
      'seating_chart_module.js',
      'view_lesson_map_module.js',
      'view_lesson_teaching_script_module.js',
    ];
    for (const rel of hubs) {
      const src = read(rel);
      expect(src, rel).toContain('brandProfileToHeaderHTML');
      expect(src, rel).toContain('brandProfileToFooterHTML');
      expect(src, rel).toContain('img-src data:');
    }
  });

  it('Track E & F: standalone manuals/portals have light-mode @media print CSS and check_cdn_pins.cjs passes on targeted checks', () => {
    for (const rel of [
      'manuals.css',
      'classroom-import.html',
      'educator-evaluation.html',
      'apps_script/educator_evaluation/Index.html',
      'apps_script/educator_evaluation_share/Index.html',
      'apps_script/school_rewards/Index.html',
    ]) {
      const txt = read(rel);
      expect(txt, rel).toMatch(/@media\s+print/);
      expect(txt, rel).toContain('color-scheme');
    }

    const pinOut = execFileSync(
      process.execPath,
      [resolve(ROOT, 'dev-tools/check_cdn_pins.cjs'), '--files=allo_device_storage_module.js'],
      { encoding: 'utf8' }
    );
    expect(pinOut).toContain('PASS');
  });
});
