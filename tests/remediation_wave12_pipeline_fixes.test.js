import { describe, expect, it } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const DOC_PIPELINE_MODULE = path.join(ROOT, 'doc_pipeline_module.js');
const VALIDATOR_MODULE = path.join(ROOT, 'view_pdf_validator_module.js');
const PURE_HELPERS_PART = path.join(ROOT, 'remediation_modules', 'pipeline', '01_pure_helpers_and_policies.js');

function createPipelineRuntime() {
  const dom = new JSDOM('<!DOCTYPE html><html lang="en"><head><title>Wave 12</title></head><body></body></html>', {
    url: 'http://localhost/',
    runScripts: 'outside-only',
  });
  const win = dom.window;
  const ctx = dom.getInternalVMContext();
  win.TextEncoder = TextEncoder;
  win.TextDecoder = TextDecoder;
  win.Uint8Array = Uint8Array;
  win.Buffer = Buffer;
  win.atob = (b64) => Buffer.from(String(b64), 'base64').toString('binary');
  win.btoa = (bin) => Buffer.from(String(bin), 'binary').toString('base64');
  win.warnLog = () => {};
  win.debugLog = () => {};
  win.console = { log: () => {}, info: () => {}, warn: () => {}, error: () => {}, debug: () => {} };

  const loadScript = (rel) => {
    const abs = path.join(ROOT, rel);
    vm.runInContext(fs.readFileSync(abs, 'utf8'), ctx, { filename: abs });
  };
  loadScript('runtime_assets/document/sheetjs-0.20.3/xlsx.full.min.js');
  loadScript('doc_pipeline_module.js');

  const pipeline = win.AlloModules.createDocPipeline({
    callGemini: async () => '{}',
    callGeminiVision: async () => '{}',
    callImagen: async () => null,
    addToast: () => {},
    t: (k) => k,
    isRtlLang: (lang) => /^(?:ar|he|fa|ur)/i.test(String(lang || '')),
    updateExportPreview: () => {},
    getDefaultTitle: () => 'Document',
    state: {},
  });
  return { win, pipeline };
}

describe('Wave 12 Track A — core remediation pipeline correctness & validator fixes', () => {
  it('replaces all raw NUL bytes in 01_pure_helpers_and_policies.js with escape sequences', () => {
    const raw = fs.readFileSync(PURE_HELPERS_PART);
    expect(raw.includes(0)).toBe(false);
  });

  it('preserves CSS child combinators (>) in fixAxeContrastViolationsTargeted', () => {
    const { pipeline } = createPipelineRuntime();
    const html = '<!DOCTYPE html><html lang="en"><head><title>T</title></head><body><main><p style="color:#cccccc;background:#ffffff">Direct child</p><div><p style="color:#111111;background:#ffffff">Nested paragraph</p></div></main></body></html>';
    const axeResult = {
      serious: [{
        id: 'color-contrast',
        nodeDetails: [{
          target: ['main > p'],
          fgColor: '#cccccc',
          bgColor: '#ffffff',
          expectedContrastRatio: 4.5,
        }],
      }],
    };
    const res = pipeline.fixAxeContrastViolationsTargeted(html, axeResult);
    expect(res.fixCount).toBe(1);
    const outDoc = new JSDOM(res.html).window.document;
    const directP = outDoc.querySelector('main > p');
    const nestedP = outDoc.querySelector('main > div > p');
    expect(directP.getAttribute('style')).not.toContain('#cccccc');
    expect(nestedP.getAttribute('style')).toContain('#111111');
  });

  it('hardens surgical tools fix_contrast, fix_text_spacing, fix_abbreviation, and fix_complex_table', () => {
    const { pipeline } = createPipelineRuntime();
    const tools = pipeline.surgicalToolRegistry;

    // fix_contrast must never mutate body prose words like "red" or "white" and must reject invalid newColor
    const proseHtml = '<html><head><style>p { color: red; }</style></head><body><p style="color: red">A red fox saw white snow.</p></body></html>';
    const fixedContrast = tools.fix_contrast.fn(proseHtml, { oldColor: 'red', newColor: '#8b0000' });
    expect(fixedContrast).toContain('color: #8b0000');
    expect(fixedContrast).toContain('A red fox saw white snow.');
    const rejectedBadNew = tools.fix_contrast.fn(proseHtml, { oldColor: 'red', newColor: 'x}</style><script>alert(1)</script>' });
    expect(rejectedBadNew).toBe(proseHtml);

    // fix_text_spacing rejects CSS/tag breakout payloads while accepting valid CSS spacing values
    const baseDoc = '<html><head></head><body><p>Hello</p></body></html>';
    const rejectedSpacing = tools.fix_text_spacing.fn(baseDoc, { lineHeight: '1.5;} body{display:none;} /*' });
    expect(rejectedSpacing).toBe(baseDoc);
    const validSpacing = tools.fix_text_spacing.fn(baseDoc, { lineHeight: '1.6', letterSpacing: '0.12em' });
    expect(validSpacing).toContain('line-height:1.6;');
    expect(validSpacing).toContain('letter-spacing:0.12em;');

    // fix_abbreviation skips HTML attribute values/URLs and wraps visible text only
    const abbrHtml = '<p><a href="https://example.org/WHO" title="WHO link">Read</a> about WHO guidelines.</p>';
    const fixedAbbr = tools.fix_abbreviation.fn(abbrHtml, { abbr: 'WHO', title: 'World Health Organization' });
    expect(fixedAbbr).toContain('href="https://example.org/WHO"');
    expect(fixedAbbr).toContain('title="WHO link"');
    expect(fixedAbbr).toContain('<abbr title="World Health Organization">WHO</abbr> guidelines.');

    // fix_complex_table preserves <caption>, <colgroup>, and nested tables inside cells
    const nestedTableHtml = '<table><caption>Budget</caption><colgroup><col><col></colgroup><tr><td>Item</td><td>Detail</td></tr><tr><td>Lab</td><td><table><tr><td>Sub</td></tr></table></td></tr></table>';
    const fixedTable = tools.fix_complex_table.fn(nestedTableHtml, { index: 0, headerRowCount: 1 });
    expect(fixedTable).toContain('<caption>Budget</caption>');
    expect(fixedTable).toContain('<colgroup><col><col></colgroup>');
    expect(fixedTable).toContain('<thead><tr><th scope="col"');
    expect(fixedTable).toContain('<table><tbody><tr><td>Sub</td></tr></tbody></table>');
  });

  it('computes XLSX vertical merge rowspan in compacted row space across blank rows', async () => {
    const { win, pipeline } = createPipelineRuntime();
    const XLSX = win.XLSX;
    const wb = XLSX.utils.book_new();
    // Row 0: Header, Row 1: Category A (merged rows 1..3), Row 2: completely blank row,
    // Row 3: Item A2, Row 4: Category B (must NOT be swallowed by Category A's merge!)
    const ws = XLSX.utils.aoa_to_sheet([
      ['Group', 'Value'],
      ['Alpha', '10'],
      ['', ''],
      ['', '20'],
      ['Beta', '30'],
    ]);
    ws['!merges'] = [{ s: { r: 1, c: 0 }, e: { r: 3, c: 0 } }];
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    const xlsxB64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });

    const res = await pipeline.convertXlsxToMarkdownTables(xlsxB64);
    expect(res.tableGrids).toHaveLength(1);
    const rows = res.tableGrids[0].rows;
    expect(rows).toHaveLength(4); // Header, Alpha/10, ''/20, Beta/30
    // Alpha spans compacted rows 1..2 => rowspan=2 (NOT 3, which would swallow Beta!)
    expect(rows[1].cells[0]).toMatchObject({ text: 'Alpha', rowspan: 2 });
    expect(rows[3].cells[0]).toMatchObject({ text: 'Beta' });
    expect(rows[3].cells[1]).toMatchObject({ text: '30' });
  });

  it('deduplicates non-Latin (Arabic/CJK) and short CJK sentences in restoreSentencesDeterministic', () => {
    const { pipeline } = createPipelineRuntime();
    const arabicSentence = 'مرحبا بكم في دليل إمكانية الوصول التعليمي الكامل للطلاب';
    const arabicHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><body><main><p>${arabicSentence}.</p></main></body></html>`;
    const arabicRes = pipeline.restoreSentencesDeterministic(
      arabicHtml,
      `${arabicSentence}.`,
      [{ word: 'التعليمي' }],
    );
    expect(arabicRes.html).not.toContain('data-source-preserved-block');

    const cjkSentence = '学生无障碍指南';
    const cjkHtml = `<!DOCTYPE html><html lang="zh"><body><main><p>${cjkSentence}。</p></main></body></html>`;
    const cjkRes = pipeline.restoreSentencesDeterministic(
      cjkHtml,
      `${cjkSentence}。`,
      [{ word: '无障碍' }],
    );
    expect(cjkRes.html).not.toContain('data-source-preserved-block');
  });

  it('accepts benign non-hiding :focus skip-link CSS in acceptFixedHtmlDetailed while keeping hiding pseudo-rules fail-closed', async () => {
    const harnessSource = fs.readFileSync(path.join(ROOT, 'tests', 'aifix_chunk_gates.test.js'), 'utf8');
    const make = new Function('fs', 'path',
      sliceBetween(harnessSource, 'const SRC =', 'const DOC =', { file: 'tests/aifix_chunk_gates.test.js' }) + '\nreturn harness;')(fs, path);
    const baseHtml = '<!DOCTYPE html><html lang="en"><head><style>.skip-link:focus { display: block; opacity: 1; visibility: visible; }</style></head><body><main><a class="skip-link" href="#main">Skip</a><h1 style="color:#777777">Title</h1><p>Read every direction carefully in your lab notebook.</p></main></body></html>';
    const improved = baseHtml.replace('color:#777777', 'color:#333333');
    const h = make(() => improved);
    expect(await h.run(baseHtml)).toBe(improved);
    expect(h.evidence[0].candidateRejectionCount).toBe(0);
  });

  it('detects ISO 14289-1 §7.2 t10 invalid non-cell children directly under TR in view_pdf_validator_module.js', async () => {
    const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
      url: 'http://localhost/',
      runScripts: 'outside-only',
    });
    const win = dom.window;
    const vmCtx = dom.getInternalVMContext();
    win.TextEncoder = TextEncoder;
    win.TextDecoder = TextDecoder;
    win.Uint8Array = Uint8Array;
    win.AlloModules = {};
    const pdfLibPath = path.join(ROOT, 'runtime_assets', 'document', 'pdf-lib-1.17.1', 'pdf-lib.min.js');
    vm.runInContext(fs.readFileSync(pdfLibPath, 'utf8'), vmCtx, { filename: pdfLibPath });
    vm.runInContext(fs.readFileSync(VALIDATOR_MODULE, 'utf8'), vmCtx, { filename: VALIDATOR_MODULE });

    const report = await vm.runInContext(`(async () => {
      const { PDFDocument, PDFName, PDFString } = window.PDFLib;
      const pdfDoc = await PDFDocument.create();
      pdfDoc.setTitle('Invalid TR Child Fixture');
      const page = pdfDoc.addPage([612, 792]);
      const ctx = pdfDoc.context;

      const stRootRef = ctx.nextRef();
      const docRef = ctx.nextRef();
      const tableRef = ctx.nextRef();
      const trRef = ctx.nextRef();
      const badPRef = ctx.nextRef();
      const parentTreeRef = ctx.nextRef();

      ctx.assign(badPRef, ctx.obj({ Type: 'StructElem', S: 'P', P: trRef, Pg: page.ref, ActualText: PDFString.of('Illegal P in TR') }));
      ctx.assign(trRef, ctx.obj({ Type: 'StructElem', S: 'TR', P: tableRef, K: [badPRef] }));
      ctx.assign(tableRef, ctx.obj({ Type: 'StructElem', S: 'Table', P: docRef, K: [trRef] }));
      ctx.assign(docRef, ctx.obj({ Type: 'StructElem', S: 'Document', P: stRootRef, K: [tableRef] }));
      ctx.assign(parentTreeRef, ctx.obj({ Nums: [] }));
      ctx.assign(stRootRef, ctx.obj({ Type: 'StructTreeRoot', K: docRef, ParentTree: parentTreeRef }));

      pdfDoc.catalog.set(PDFName.of('StructTreeRoot'), stRootRef);
      pdfDoc.catalog.set(PDFName.of('MarkInfo'), ctx.obj({ Marked: true }));
      pdfDoc.catalog.set(PDFName.of('Lang'), PDFString.of('en'));
      pdfDoc.catalog.set(PDFName.of('ViewerPreferences'), ctx.obj({ DisplayDocTitle: true }));
      const bytes = await pdfDoc.save();
      return await window.AlloModules.PdfValidator.validateExportedPdfBytes(bytes);
    })()`, vmCtx);
    const containmentCheck = report.checks.find((c) => /containment/i.test(c.rule));
    expect(containmentCheck).toBeTruthy();
    expect(containmentCheck.status).toBe('fail');
    expect(containmentCheck.detail).toContain('P directly in TR');
  });
});
