import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const mdDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

const viewSrc = readFileSync(resolve(process.cwd(), 'view_pdf_audit_source.jsx'), 'utf8');
const previewSrc = readFileSync(resolve(process.cwd(), 'view_export_preview_source.jsx'), 'utf8');

function extractFn(src, startMarker, endMarker) {
  const start = src.indexOf(startMarker);
  const end = src.indexOf(endMarker, start);
  if (start === -1 || end === -1) throw new Error(`Missing extraction markers: ${startMarker}`);
  return src.slice(start, end);
}

const docxSpecCode = extractFn(viewSrc, 'function _htmlToDocxSpec(html) {', '// end _htmlToDocxSpec');
const _htmlToDocxSpec = new Function(docxSpecCode + '; return _htmlToDocxSpec;')();
const slidesCode = extractFn(viewSrc, 'function _docxSpecToSlides(spec) {', '// end _docxSpecToSlides');
const _docxSpecToSlides = new Function(slidesCode + '; return _docxSpecToSlides;')();

describe('Wave 6 — Office, Slides→PPTX, EPUB/Braille, Markdown, NotebookLM & Structured Audio', () => {
  beforeAll(() => {
    const React = require(resolve(mdDir, 'react'));
    globalThis.React = window.React = React;
    globalThis.ReactDOM = window.ReactDOM = require(resolve(mdDir, 'react-dom'));
    loadAlloModule('view_pdf_audit_module.js');
    loadAlloModule('liblouis_braille_loader.js');
    loadAlloModule('export_handlers_module.js');
  }, 60000);

  it('preserves multi-block table cells, slide boundaries/titles, section breaks, and chart details in _htmlToDocxSpec', () => {
    const html = `<!doctype html><html lang="en"><body>
      <section class="slide" data-allo-page-break="1"><h2 class="slide-title">Slide One</h2><div class="slide-body"><p>Intro text</p></div></section>
      <section class="slide" data-allo-page-break="1"><h2 class="slide-title">Slide Two</h2><div class="slide-body">
        <table><tr><th>Steps</th></tr><tr><td><p>Step 1</p><p>Step 2</p></td></tr></table>
        <figure><img src="data:image/png;base64,AAAA" alt="Bar chart" /><figcaption>Growth</figcaption><details class="allo-chart-data"><summary>Chart data</summary><p>2025: 42%</p></details></figure>
      </div></section>
    </body></html>`;
    const spec = _htmlToDocxSpec(html);
    const headings = spec.blocks.filter((b) => b.type === 'heading').map((b) => b.runs.map((r) => r.text).join(''));
    expect(headings).toContain('Slide One');
    expect(headings).toContain('Slide Two');
    expect(spec.blocks.some((b) => b.type === 'pagebreak')).toBe(true);
    const tbl = spec.blocks.find((b) => b.type === 'table');
    const cellRuns = tbl.rows[1].cells[0].runs;
    expect(cellRuns.some((r) => r.br === true)).toBe(true);
    expect(cellRuns.map((r) => r.text || '').join(' ')).toContain('Step 1');
    expect(cellRuns.map((r) => r.text || '').join(' ')).toContain('Step 2');
    const allText = JSON.stringify(spec.blocks);
    expect(allText).toContain('2025: 42%');
  });

  it('keeps rowSpan groups together when paginating PPTX tables and emits semantic slide markup', () => {
    const rows = [{ header: true, cells: [{ runs: [{ text: 'Group' }] }, { runs: [{ text: 'Item' }] }] }];
    for (let i = 0; i < 10; i++) {
      rows.push({ header: false, cells: [{ runs: [{ text: `G${i}` }], rowSpan: 2 }, { runs: [{ text: `A${i}` }] }] });
      rows.push({ header: false, cells: [{ runs: [{ text: `B${i}` }] }] });
    }
    const deck = _docxSpecToSlides({ title: 'Tables', lang: 'en', blocks: [{ type: 'heading', level: 1, runs: [{ text: 'Grouped' }] }, { type: 'table', rows }] });
    const tables = deck.slides.flatMap((s) => s.items).filter((i) => i.kind === 'table');
    expect(tables.length).toBeGreaterThan(1);
    // No paginated slice should start with an orphaned continuation row ("B...") whose 2-row parent was on the previous slide
    for (const tbl of tables) {
      const firstBody = tbl.rows.find((r) => !r.header);
      expect(firstBody.cells[0].text).toMatch(/^G\d+$/);
    }

    const previewHtml = window.AlloModules.ExportHandlers.getSlidesPreviewHTML({
      sourceTopic: 'Cells',
      gradeLevel: 'Grade 6',
      getExportableHistory: () => [{ id: 's1', type: 'simplified', title: 'Reading', data: 'Chloroplasts make food.' }],
      exportConfig: { includeTeacherKey: false },
    });
    expect(previewHtml).toContain('<section class="slide" data-allo-page-break="1">');
    expect(previewHtml).toContain('<h2 class="slide-title">Reading</h2>');
  });

  it('keeps LTR EPUB books LTR despite inline RTL spans and preserves cloze/sf/mindmap chips', async () => {
    const html = `<!doctype html><html lang="en" dir="ltr"><head><title>World History</title></head><body>
      <h1>Trade Routes</h1>
      <p>The word <span dir="rtl" lang="ar">مرحبا</span> means welcome.</p>
      <div class="alloflow-cloze-bank"><button class="alloflow-cloze-chip">photosynthesis</button></div>
      <div class="alloflow-sf-bank"><button class="alloflow-sf-chip">Furthermore,</button></div>
      <button class="alloflow-mindmap-toggle">Branch A</button>
    </body></html>`;
    const pkg = window.AlloModules.AltFormatExports.epub(html, { title: 'World History' });
    expect(pkg.files['OEBPS/content.opf']).not.toContain('page-progression-direction="rtl"');
    expect(pkg.files['OEBPS/content.xhtml']).toContain('photosynthesis');
    expect(pkg.files['OEBPS/content.xhtml']).toContain('Furthermore,');
    expect(pkg.files['OEBPS/content.xhtml']).toContain('Branch A');

    const brf = window.AlloModules.AltFormatExports.braille(html);
    expect(brf).toBeTruthy();
    const g1 = window.AlloBraille.toGrade1BRF('[Image: Leaf] 50% ___ $10');
    expect(g1.length).toBeGreaterThan(10);
  });

  it('speaks both figcaption and non-duplicate img alt in narration text and quiz options in structured audio', () => {
    const html = `<figure><img src="data:image/png;base64,AAAA" alt="Diagram showing sunlight entering a leaf" /><figcaption>Figure 1: Leaf energy cycle</figcaption></figure>`;
    const spoken = window.AlloModules.DocumentNarrationExports.naturalText(html);
    expect(spoken).toContain('Figure 1: Leaf energy cycle');
    expect(spoken).toContain('Diagram showing sunlight entering a leaf');

    const doc = new DOMParser().parseFromString(`
      <div class="quiz-box">
        <fieldset class="question">
          <legend>Which organelle performs photosynthesis?</legend>
          <label><input type="radio" name="q1" /> Chloroplast</label>
          <label><input type="radio" name="q1" /> Mitochondria</label>
        </fieldset>
      </div>`, 'text/html');
    const audioText = window.AlloModules.ExportHandlers.structuredAudioTextFromRoot(doc.body, {});
    expect(audioText).toContain('Which organelle performs photosynthesis?');
    expect(audioText).toContain('Chloroplast');
    expect(audioText).toContain('Mitochondria');
  });

  it('upgrades Markdown math/code/table/chip fidelity while preserving plain MathML code fences', () => {
    expect(previewSrc).toContain("button.alloflow-cloze-chip, button.alloflow-sf-chip, button.alloflow-mindmap-toggle");
    expect(previewSrc).toContain("const latexAttr = String(node.getAttribute('data-allo-latex') || '').trim();");
    expect(previewSrc).toContain("copy.querySelectorAll('script, style, iframe, object, embed, form').forEach");
    expect(previewSrc).toContain("if (tag === 'del' || tag === 's') return '~~' + inner + '~~';");
    expect(previewSrc).toContain("if (tag === 'mark') return '==' + inner + '==';");
    expect(previewSrc).toContain("exportConfig?.audience === 'student'");
    expect(previewSrc).toContain("'guided-notes': 'includeNoteTaking'");
    expect(previewSrc).toContain("likert: 'likert'");
    expect(previewSrc).toContain("'opinion-mcq': 'opinion-mcq'");
    expect(previewSrc).toContain("const slideStructureCount = Math.max(headings.length");
  });

  it('prepareLessonPlanExport respects target language and retains differentiation/UDL/standards/vocabulary', () => {
    const res = window.AlloModules.ExportHandlers.prepareLessonPlanExport({
      type: 'lesson-plan',
      language: 'es',
      data: {
        essentialQuestion: { es: '¿Cómo fabrican alimento las plantas?', en: 'How do plants make food?' },
        objectives: [{ es: 'Explicar la fotosíntesis' }],
        materialsNeeded: ['Hojas'],
        standards: ['NGSS MS-LS1-6'],
        differentiation: { emerging: 'Banco de palabras' },
        udlSupports: ['Lectura en voz alta'],
        misconceptions: ['Las plantas comen tierra'],
        vocabulary: [{ term: 'Cloroplasto', definition: 'Orgánulo verde' }],
      },
    });
    expect(res.resource.data.essentialQuestion).toBe('¿Cómo fabrican alimento las plantas?');
    expect(res.resource.data.standards).toEqual(['NGSS MS-LS1-6']);
    expect(res.resource.data.differentiation).toEqual({ emerging: 'Banco de palabras' });
    expect(res.resource.data.udlSupports).toEqual(['Lectura en voz alta']);
    expect(res.resource.data.misconceptions).toEqual(['Las plantas comen tierra']);
    expect(res.resource.data.vocabulary[0].term).toBe('Cloroplasto');
  });
});
