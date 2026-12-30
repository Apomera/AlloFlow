import { beforeAll, describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

let pipeline;
let altHelpers;
let docxSpec;
let builderMd;
let AlloNarrationText;

const escapeXml = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

beforeAll(() => {
  window.React ||= require(resolve(ROOT, 'desktop/web-app/node_modules/react'));
  loadAlloModule('doc_pipeline_module.js');
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: async () => '{}',
    callGeminiVision: async () => '{}',
    callImagen: async () => null,
    addToast: () => {},
    t: k => k,
    isRtlLang: lang => lang === 'Arabic',
    updateExportPreview: () => {},
    getDefaultTitle: () => 'Vocabulary',
    state: {},
  });

  const pdfAuditSrc = readFileSync(resolve(ROOT, 'view_pdf_audit_source.jsx'), 'utf8');
  const altStart = indexOfOrThrow(pdfAuditSrc, 'const _ALLO_INTERACTIVE_CHROME_SEL =', { file: 'view_pdf_audit_source.jsx' });
  const altEnd = indexOfOrThrow(pdfAuditSrc, '\n// _buildDocxBlobFromSpec:', { from: altStart, file: 'view_pdf_audit_source.jsx' });
  altHelpers = new Function(
    '_expXmlEsc',
    pdfAuditSrc.slice(altStart, altEnd) +
      '\nreturn { collectMo: _collectMoSegments, epubFiles: _buildEpubPackageFiles, plainText: _altFmtHtmlToPlainText, brf: _buildBrailleBrf };'
  )(escapeXml);

  const docxStart = indexOfOrThrow(pdfAuditSrc, 'function _htmlToDocxSpec(', { file: 'view_pdf_audit_source.jsx' });
  const docxEnd = indexOfOrThrow(pdfAuditSrc, '// end _htmlToDocxSpec', { from: docxStart, file: 'view_pdf_audit_source.jsx' });
  // 2026-12-14: _htmlToDocxSpec numbers ordered lists through the module-level _alloListOrdinals (cf737513fd).
  // Prepend the real helper, as tests/view_pdf_audit_docx_spec.test.js does.
  const ordinalsStart = indexOfOrThrow(pdfAuditSrc, 'function _alloListOrdinals(list, items) {', { file: 'view_pdf_audit_source.jsx' });
  const ordinalsEnd = indexOfOrThrow(pdfAuditSrc, 'function _alloPrefixPlainListNumbers(', { from: ordinalsStart, file: 'view_pdf_audit_source.jsx' });
  if (ordinalsStart === -1 || ordinalsEnd < ordinalsStart) throw new Error('missing HTML list numbering helper');
  docxSpec = new Function(pdfAuditSrc.slice(ordinalsStart, ordinalsEnd) + pdfAuditSrc.slice(docxStart, docxEnd) + '\nreturn _htmlToDocxSpec;')();

  const exportPreviewSrc = readFileSync(resolve(ROOT, 'view_export_preview_source.jsx'), 'utf8');
  const builderSlice = exportPreviewSrc.slice(
    exportPreviewSrc.indexOf('function _kwlMarkdownLines'),
    exportPreviewSrc.indexOf('function ExportPreviewView')
  );
  builderMd = new Function(
    builderSlice + '\nreturn { clean: _builderCleanMarkdownRoot, render: _builderMarkdownFromRoot };'
  )();

  const narrationBundleSrc = readFileSync(resolve(ROOT, 'document_narration_text_module.js'), 'utf8');
  AlloNarrationText = new Function('DOMParser', narrationBundleSrc + '\nreturn AlloNarrationText;')(DOMParser);
}, 60_000);

const richGlossary = {
  id: 'g-w12',
  type: 'glossary',
  title: 'Plant Science Vocabulary',
  data: [
    {
      term: 'Photosynthesis',
      def: 'Plants use sunlight to make food.',
      translations: {
        Spanish: 'Fotosíntesis: Las plantas usan luz solar.',
        Japanese: '光合成：植物が日光を使って栄養を作る過程。',
        Arabic: 'التمثيل الضوئي: عملية تستخدم فيها النباتات ضوء الشمس.',
      },
    },
    {
      term: 'Chlorophyll',
      def: 'Green pigment in leaves that absorbs sunlight.',
      translations: {
        Spanish: 'Clorofila: Pigmento verde.',
      },
    },
  ],
  gameData: {
    words: ['LEAF', 'ROOT', 'STEM'],
    grid: [
      ['L', 'E', 'A', 'F'],
      ['R', 'O', 'O', 'T'],
      ['S', 'T', 'E', 'M'],
    ],
    solutions: ['0-0', '0-1', '0-2', '0-3'],
  },
};

const flattenDocxBlocks = (spec) => {
  const parts = [];
  const walkBlock = (b) => {
    if (!b) return;
    if (Array.isArray(b.runs)) parts.push(b.runs.map(r => r.text || '').join(''));
    if (typeof b.text === 'string') parts.push(b.text);
    if (Array.isArray(b.items)) b.items.forEach(walkBlock);
    if (Array.isArray(b.rows)) b.rows.forEach(row => (row.cells || row).forEach(cell => {
      if (Array.isArray(cell.blocks)) cell.blocks.forEach(walkBlock);
      else if (Array.isArray(cell.runs)) parts.push(cell.runs.map(r => r.text || '').join(''));
      else if (typeof cell.text === 'string') parts.push(cell.text);
    }));
  };
  (spec.blocks || []).forEach(walkBlock);
  return parts.join('\n');
};

describe('Wave 12: Non-HTML glossary export parity across DOCX, EPUB, Markdown, Plain Text, BRF, MO, and Narration', () => {
  it('strips Self-Test Reveal/progress chrome and Word Search toolbar while preserving all definitions, translations, and word-bank words', () => {
    const html = pipeline.generateFullPackHTML([richGlossary], 'Wave 12 Pack', false, {}, {
      includeGlossary: true,
      includeTeacherKey: false,
      glossaryDisplayMode: 'table',
      glossarySelfTest: true,
      annotations: [],
    });

    const epubXhtml = altHelpers.epubFiles(html, { title: 'Wave 12' }).files['OEBPS/content.xhtml'];
    const epubText = new DOMParser().parseFromString(epubXhtml, 'text/html').body.textContent;
    const txt = altHelpers.plainText(html);
    const brf = altHelpers.brf(html);
    const moText = altHelpers.collectMo(html).segments.map(s => s.text).join('\n');
    const narration = AlloNarrationText.accessibleText(html, null, { languageRuns: false });
    const docxText = flattenDocxBlocks(docxSpec(html));
    const mdDoc = new DOMParser().parseFromString(html, 'text/html');
    const md = builderMd.render(builderMd.clean(mdDoc)).markdown;

    const outputs = [
      ['EPUB Text', epubText],
      ['Plain Text', txt],
      ['BRF Source Text', brf.text],
      ['DOCX Spec', docxText],
      ['Builder Markdown', md],
      ['Narration', narration],
    ];

    for (const [label, out] of outputs) {
      expect(out, `${label} keeps term`).toContain('Photosynthesis');
      expect(out, `${label} keeps definition`).toContain('Plants use sunlight to make food.');
      expect(out, `${label} keeps Spanish translation`).toContain('Fotosíntesis');
      expect(out, `${label} keeps Japanese fullwidth translation`).toMatch(/光合成(?:\*\*)?\s*：/);
      expect(out, `${label} keeps Arabic translation`).toContain('التمثيل الضوئي');
      expect(out, `${label} keeps Word Search word bank`).toContain('LEAF');
      expect(out, `${label} keeps Word Search word bank`).toContain('ROOT');
      expect(out, `${label} keeps Word Search word bank`).toContain('STEM');

      expect(out, `${label} strips Self-Test Reveal summary`).not.toContain('▶Reveal');
      expect(out, `${label} strips Self-Test Reveal summary`).not.toContain('▶ Reveal');
      expect(out, `${label} strips Self-Test Reveal all button`).not.toContain('Reveal all');
      expect(out, `${label} strips Word Search Reset chrome`).not.toContain('0 / 3 words found');
    }

    // EPUB preserves printable Word Search grid cells as static spans
    expect(epubXhtml).toContain('alloflow-ws-static-cell');
    expect(epubXhtml).not.toContain('<button');

    // Media Overlays strips interactive chrome and Reveal summaries
    expect(moText).toContain('Photosynthesis');
    expect(moText).toContain('Plants use sunlight to make food.');
    expect(moText).not.toContain('0 / 3 words found');
    expect(moText).not.toContain('Reveal all');
  });

  it('strips Flash Card mastery bar, celebration banner, and empty-filter recovery button even if unhidden before export', () => {
    const rawHtml = pipeline.generateFullPackHTML([richGlossary], 'Wave 12 Cards', false, {}, {
      includeGlossary: true,
      includeTeacherKey: false,
      glossaryDisplayMode: 'flash-cards',
      annotations: [],
    });
    // Simulate a live preview DOM where mastered & empty-filter banners were unhidden before exporting
    const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
    const mastered = doc.querySelector('.alloflow-glossary-mastered');
    const empty = doc.querySelector('.alloflow-glossary-empty-filter');
    if (mastered) { mastered.hidden = false; mastered.textContent = 'All 2 cards mastered!'; }
    if (empty) { empty.hidden = false; const m = empty.querySelector('.alloflow-glossary-empty-msg'); if (m) m.textContent = 'Every card is mastered — none need review!'; }
    const liveHtml = '<!DOCTYPE html>' + doc.documentElement.outerHTML;

    const epubXhtml = altHelpers.epubFiles(liveHtml, { title: 'Wave 12 Cards' }).files['OEBPS/content.xhtml'];
    const txt = altHelpers.plainText(liveHtml);
    const docxText = flattenDocxBlocks(docxSpec(liveHtml));
    const narration = AlloNarrationText.accessibleText(liveHtml, null, { languageRuns: false });
    const md = builderMd.render(builderMd.clean(new DOMParser().parseFromString(liveHtml, 'text/html'))).markdown;

    for (const [label, out] of [['EPUB', epubXhtml], ['Plain Text', txt], ['DOCX', docxText], ['Narration', narration], ['Markdown', md]]) {
      expect(out, `${label} keeps terms`).toContain('Photosynthesis');
      expect(out, `${label} keeps definitions`).toContain('Plants use sunlight to make food.');
      expect(out, `${label} keeps Word Search words`).toContain('LEAF');
      expect(out, `${label} strips Flip card`).not.toContain('Flip card');
      expect(out, `${label} strips Got it`).not.toContain('Got it');
      expect(out, `${label} strips Show all cards`).not.toContain('Show all cards');
      expect(out, `${label} strips mastered celebration`).not.toContain('All 2 cards mastered!');
      expect(out, `${label} strips empty filter message`).not.toContain('Every card is mastered');
      expect(out, `${label} strips Word Search counter`).not.toContain('0 / 3 words found');
    }
  });
});
