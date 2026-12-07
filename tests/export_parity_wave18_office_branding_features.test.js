import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadAlloModule } from './setup.js';

const ROOT = path.resolve(__dirname, '..');

function assertValidXml(xml, label) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const err = doc.querySelector('parsererror');
  expect(err ? err.textContent : null, `${label} XML error`).toBeNull();
  return doc;
}

describe('Wave 18 — Track 4 Office Fidelity (MathML->OMML, Bilingual Tables, SVG Rasterizer, School Branding, Lesson Map Cover & Audio QR Bridge)', () => {
  let officeApi;

  beforeAll(() => {
    const origReact = window.React;
    if (!window.React) {
      window.React = {
        createElement: () => null,
        Fragment: 'Fragment',
        useState: (v) => [typeof v === 'function' ? v() : v, () => {}],
        useMemo: (f) => f(),
        useEffect: () => {},
        useCallback: (f) => f,
        useRef: (v) => ({ current: v }),
      };
    }
    try {
      loadAlloModule('view_pdf_audit_module.js');
      officeApi = window.AlloModules.AccessibleOfficeExport;
    } finally {
      if (!origReact) delete window.React;
    }
  });

  it('converts native MathML (fractions, powers, subscripts, roots, fenced expressions) into well-formed Word OMML XML', () => {
    expect(officeApi && typeof officeApi.mathmlToOmml === 'function').toBe(true);

    const quadratic = '<math><mi>x</mi><mo>=</mo><mfrac><mrow><mo>-</mo><mi>b</mi><mo>±</mo><msqrt><mrow><msup><mi>b</mi><mn>2</mn></msup><mo>-</mo><mn>4</mn><mi>a</mi><mi>c</mi></mrow></msqrt></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac></math>';
    const omml = officeApi.mathmlToOmml(quadratic);
    expect(omml).toContain('xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"');
    expect(omml).toContain('<m:f><m:num>');
    expect(omml).toContain('<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr>');
    expect(omml).toContain('<m:sSup>');
    assertValidXml(omml, 'quadratic OMML');

    const indexed = '<math><msub><mi>a</mi><mn>1</mn></msub><mo>+</mo><mroot><mi>y</mi><mn>3</mn></mroot><mo>&lt;</mo><mfenced open="[" close="]"><mi>z</mi></mfenced></math>';
    const omml2 = officeApi.mathmlToOmml(indexed);
    expect(omml2).toContain('<m:sSub>');
    expect(omml2).toContain('<m:rad><m:deg>');
    expect(omml2).toContain('&lt;');
    expect(omml2).toContain('m:begChr m:val="["');
    assertValidXml(omml2, 'indexed/root/fenced OMML');

    expect(officeApi.mathmlToOmml('')).toBe('');
    expect(officeApi.mathmlToOmml('<p>No math here</p>')).toBe('');
  });

  it('preserves native MathML runs without data-allo-latex and converts bilingual split layouts to accessible 2-column tables in DOCX/PPTX spec', () => {
    expect(officeApi && typeof officeApi.htmlToDocxSpec === 'function').toBe(true);
    const html = `<!DOCTYPE html><html lang="en"><head><title>Bilingual Science</title></head><body><main>
      <h1>Photosynthesis</h1>
      <p>Formula: <math><mfrac><mi>d</mi><mi>t</mi></mfrac></math></p>
      <div class="alloflow-bilingual-split">
        <div lang="en" data-lang-label="English"><p>Plants convert sunlight into glucose.</p></div>
        <div lang="es" data-lang-label="Español"><p>Las plantas convierten la luz solar en glucosa.</p></div>
      </div>
    </main></body></html>`;

    const spec = officeApi.htmlToDocxSpec(html);
    const mathPara = spec.blocks.find((b) => b.type === 'paragraph' && Array.isArray(b.runs) && b.runs.some((r) => r.mathml));
    expect(mathPara, 'expected paragraph with preserved mathml run').toBeTruthy();
    expect(mathPara.runs.find((r) => r.mathml).mathml).toContain('<mfrac>');

    const biTable = spec.blocks.find((b) => b.type === 'table' && b.bilingualSplit === true);
    expect(biTable, 'expected bilingualSplit table block').toBeTruthy();
    expect(biTable.rows).toHaveLength(2);
    expect(biTable.rows[0].header).toBe(true);
    expect(biTable.rows[0].cells.map((c) => c.runs[0].text)).toEqual(['English', 'Español']);
    expect(biTable.rows[1].cells[0].runs.some((r) => r.lang === 'en' && r.text.includes('Plants convert'))).toBe(true);
    expect(biTable.rows[1].cells[1].runs.some((r) => r.lang === 'es' && r.text.includes('Las plantas convierten'))).toBe(true);
  });

  it('resolves active School BrandProfile safely for Office exports and rejects unsafe logo URLs', () => {
    expect(officeApi && typeof officeApi.resolveBrand === 'function').toBe(true);
    const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const brand = officeApi.resolveBrand({
      name: 'Oak Ridge Middle School',
      headerText: 'Oak Ridge · Grade 7 Science',
      footerText: 'Oak Ridge USD — Accessible Curriculum',
      colors: { heading: '#0f7', body: '#1e293b', bg: '#ffffff', cardBorder: '#cbd5e1' },
      fonts: { body: "'Atkinson Hyperlegible', sans-serif" },
      logoDataUrl: validPng,
    });
    expect(brand.name).toBe('Oak Ridge Middle School');
    expect(brand.headingHex).toBe('00FF77');
    expect(brand.font).toBe('Atkinson Hyperlegible');
    expect(brand.logoDataUrl).toBe(validPng);

    const unsafe = officeApi.resolveBrand({
      name: 'Test School',
      logoDataUrl: 'javascript:alert(1)',
    });
    expect(unsafe.logoDataUrl).toBe('');
  });

  it('propagates active School BrandProfile colors, school name, footer, and logo into PowerPoint slide decks', async () => {
    loadAlloModule('export_module.js');
    const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const origBrand = window.AlloModules.BrandProfile;
    const origPptx = window.PptxGenJS;

    const captured = { masters: [], slides: [], author: '', company: '' };
    class MockPptx {
      defineSlideMaster(m) { captured.masters.push(m); }
      addSlide(opts) {
        const s = { opts, texts: [], images: [], notes: [] };
        s.addText = (t, o) => s.texts.push({ t, o });
        s.addImage = (o) => s.images.push(o);
        s.addNotes = (n) => s.notes.push(n);
        s.addTable = () => {};
        captured.slides.push(s);
        return s;
      }
      async writeFile() {
        captured.author = this.author;
        captured.company = this.company;
      }
    }

    window.AlloModules.BrandProfile = {
      getActiveBrandProfile: () => ({
        name: 'Lincoln Academy',
        footerText: 'Lincoln Academy · UDL Science',
        colors: { heading: '#1d4ed8' },
        logoDataUrl: validPng,
      }),
    };
    window.PptxGenJS = MockPptx;
    try {
      const exp = window.AlloModules.createExport({
        liveRef: {
          current: {
            sourceTopic: 'Cell Division',
            gradeLevel: 'Grade 7',
            addToast: () => {},
            t: (_k, fb) => fb || _k,
            selectedLanguage: 'English',
            outputLanguage: 'English',
            inputText: 'Cells divide by mitosis.',
            history: [
              { id: 'r1', type: 'simplified', title: 'Mitosis Overview', data: { text: 'Mitosis produces two identical daughter cells.' } },
            ],
          },
        },
        warnLog: () => {},
        debugLog: () => {},
        escapeXml: (s) => String(s || ''),
        generateUUID: () => 'slide-uuid',
      });
      await exp.handleExportSlides({});
      expect(captured.author).toBe('Lincoln Academy');
      expect(captured.company).toBe('Lincoln Academy');
      const contentMaster = captured.masters.find((m) => m.title === 'MASTER_SLIDE');
      expect(contentMaster).toBeTruthy();
      expect(JSON.stringify(contentMaster)).toContain('1D4ED8');
      expect(JSON.stringify(contentMaster)).toContain('Lincoln Academy · UDL Science');
      expect(captured.slides[0].images.some((im) => im.data === validPng)).toBe(true);
    } finally {
      window.AlloModules.BrandProfile = origBrand;
      window.PptxGenJS = origPptx;
    }
  });

  it('degrades inline SVG->PNG rasterization cleanly in headless environments without throwing', async () => {
    expect(officeApi && typeof officeApi.rasterizeSvgToPng === 'function').toBe(true);
    const hostileSvg = '<svg viewBox="0 0 100 50" onload="alert(1)"><script>evil()</script><rect width="100" height="50"/></svg>';
    const res = await officeApi.rasterizeSvgToPng(hostileSvg);
    expect(res === null || /^data:image\/png;base64,/.test(res)).toBe(true);
    expect(await officeApi.rasterizeSvgToPng('<p>not svg</p>')).toBeNull();
  });

  it('wires opt-in Lesson Map 1-page Pacing Cover and Paper-to-Digital Audio QR Bridge into Full Pack HTML', () => {
    const p05 = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/05_resource_and_pack_generators.js'), 'utf8');
    const dp = fs.readFileSync(path.join(ROOT, 'doc_pipeline_module.js'), 'utf8');
    for (const [name, src] of [['05_resource_and_pack_generators.js', p05], ['doc_pipeline_module.js', dp]]) {
      expect(src, `${name} missing lesson map cover`).toContain('alloflow-lesson-map-cover');
      expect(src, `${name} missing page break after lesson map cover`).toContain('break-after:page;page-break-after:always');
      expect(src, `${name} missing audio QR bridge`).toContain('alloflow-audio-qr-bridge');
      expect(src, `${name} missing https/localhost URL guard for audio QR bridge`).toContain('http:\\/\\/(?:localhost|127\\.0\\.0\\.1)');
      expect(src, `${name} missing script sanitization on QR SVG`).toContain('<foreignObject\\b');
    }
  });
});
