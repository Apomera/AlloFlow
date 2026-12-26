import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const Review = require('../remediation_review_helpers.js');
const MCP = require('../desktop/mcp/remediation_image_review.cjs');
const { auditScreenReaderAndTablesPillar } = require('../desktop/mcp/remediation_comprehensive_qa.cjs');
const { coverageReleaseStatus } = require('../desktop/mcp/remediation_verification.cjs');
const inert = html => {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content;
};
const table = (h, rows) => '<table><caption>Schedules</caption><thead><tr>' +
  h.map(s => '<th scope="col">' + s + '</th>').join('') + '</tr></thead><tbody>' +
  rows.map(row => '<tr>' + row.map(s => '<td>' + s + '</td>').join('') + '</tr>').join('') +
  '</tbody></table>';
const sparse = [['13%', '', '', '30%', '', '35%', '', '22%'], ['', '13%', '29%', '', '', '', '', ''], ['', '', '8', '%', '', '', '', '']];
const chart = table(['Family', '', '', '', '', '', '', ''], sparse);
const schedule = table(['Times', 'Room', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Total'], sparse);
const joined = 'Enlacessobreelhorarioparalasfamiliasdelaciudad'.repeat(2);
const plan = label => table(['Program', 'Sessions'], [['Group', 'Twice'], [label, 'Weekly']]);
const cell = { page: 4, rows: 3, columns: 2, row: 3, column: 1, onlyImage: true };
const visuals = { candidates: 2, paints: 2, measured: 4, pageCount: 4, pages: [4], cells: [cell] };
const raw = { pageCount: 4, sourceImages: visuals, sourceTables: { tables: 1, rowOrderedPages: [4] } };
const mock = { page: 4, number: 1, cell, src: 'data:image/png;base64,AA==' };
const proof = { total: 2, next: 2, errors: [], cards: [mock], tables: [{ page: 4,
  rows: [['Name', 'Sessions'], ['Group', 'Once'], ['', '<a href="https://example.test">Twice</a>']] }] };

describe('review the reading copy before derivative work', () => {
  it('reports fragmented percentages in both parsers, without emitting source content', () => {
    const html = '<main>' + schedule + chart + '<p>' + joined + '</p></main>';
    const browser = Review.inspectReadingLayout(inert(html));
    expect(MCP.inspectLayout(html)).toEqual(browser.notes);
    expect(browser.notes).toMatchObject([
      { kind: 'tableLayout', tables: [{ table: 2, rows: 4, columns: 8, headers: 1, empty: 23 }] },
      { kind: 'wordSpacing', longRuns: 1, longest: joined.length },
    ]);
    expect(JSON.stringify(browser)).not.toMatch(/Families|Family|Enlaces|35%/);
    const result = auditScreenReaderAndTablesPillar(html);
    expect(result.findings.filter(n => ['tableLayout', 'wordSpacing'].includes(n.code)).map(n => n.severity)).toEqual(['fail', 'fail']);
  });
  it('distinguishes a chart axis from an ordinary table or calendar', () => {
    const reversed = table(['', 'Count', '', ''], [['stnedutS', '42', '8', '1'], ['', '9', '20', '3']]);
    expect(MCP.layoutReview(reversed).issues[0].kind).toBe('tableLayout');
    for (const valid of [schedule, chart.replace('<table>', '<table role="presentation">'),
      chart.replace('<td>', '<td rowspan="2">'), chart.replace('<td>', '<td colspan="2">'),
      '<p inert>' + joined + '</p>', '<span style="color:red;display: none !important">' + joined + '</span>',
      table(['', 'A', 'B'], [['yes', '', ''], ['no', '', '']]), '<pre>' + joined + '</pre>',
      '<a href="#">' + joined + '</a>', '<code>' + joined + '</code>', '<div hidden>' + joined + '</div>',
      '<p>https://example.org/' + joined + ' ' + joined + '@example.org</p>',
      '<p>' + 'ภาษาไทย'.repeat(26) + ' ' + '日本語'.repeat(35) + ' ' + 'aabbccdd'.repeat(12) + '</p>',
      '<p>informationstechnologische Datenverarbeitung</p>']) expect(MCP.layoutReview(valid)).toBeNull();
  });
  it('treats a picture count difference as a prompt to compare, without requiring a one-for-one match', () => {
    const text = MCP.compareSource(plan('Club'), raw);
    expect(text.notes).toMatchObject([{ kind: 'sourcePictures', candidates: 2, outputImages: 0, caution: true }]);
    expect(MCP.layoutReview(plan('Club'), text.notes)).toBeNull();
    expect(MCP.compareSource(plan('<img src="a" alt="Club">'), raw).notes.map(n => n.kind)).toEqual(['sourcePictures']);
    expect(MCP.compareSource(plan('Club'), { ...raw, sourceImages: { ...visuals, limited: true } }).partial).toBe(true);
    expect(() => MCP.compareSource('', { error: 'raw source content' })).toThrow(/could not be measured/);
  });
  it('distinguishes an image-only row label from a decorative icon, including an old copy with no table', () => {
    const empty = plan('<img alt="" src="x">');
    expect(MCP.inspectLayout(empty)).toMatchObject([{ kind: 'unlabeledRowImage', caution: true }]);
    expect(MCP.compareSource(empty, raw).notes.map(n => n.kind)).toContain('imageRowLabels');
    const missing = MCP.compareSource('<h1>Group sessions</h1>', raw);
    expect(missing.notes.map(n => n.kind)).toEqual(['imageRowLabels', 'sourcePictures', 'tablesFlattened']);
    expect(MCP.layoutReview('', missing.notes).issues).toMatchObject([{ kind: 'imageRowLabels', cells: [{ page: 4, row: 3, column: 1 }] }]);
    expect(MCP.compareSource(plan('') + plan(''), raw).notes.some(n => n.kind === 'imageRowLabels')).toBe(false);
    expect(MCP.compareSource(plan('<img alt="" src="x">Club'), raw).notes.map(n => n.kind)).toEqual(['sourcePictures']);
  });
  it('keeps failed delivery and independent safety findings intact', () => {
    const out = MCP.applyImageHold({ accessibleHtml: chart, taggedPdfError: 'unsafe-content',
      taggedPdfDelivery: { ok: false, code: 'unsafe-content' }, taggedPdfB64: 'bytes', taggedPdfHeld: true,
      verdict: { review: ['Other check'] } });
    expect(out.layoutReview.code).toBe(MCP.LAYOUT_CODE);
    expect(out.taggedPdfDelivery.code).toBe('unsafe-content');
    expect(out.taggedPdfB64).toBeNull();
    expect(out.taggedPdfHeld).toBeUndefined();
    expect(out.verdict.review[0]).toBe('Other check');
    expect(coverageReleaseStatus(out)).toMatchObject({ eligible: false, code: MCP.LAYOUT_CODE });
    expect(coverageReleaseStatus({ fidelityNotes: [{ kind: 'imageRowLabels' }] }).code).toBe(MCP.LAYOUT_CODE);
  });
  it('shows the painted image once in the original cell, with no live source markup or network dependencies', () => {
    const page = MCP.pictureReviewPage(proof, visuals);
    const doc = new DOMParser().parseFromString(page, 'text/html');
    expect(doc.querySelectorAll('figure')).toHaveLength(1);
    expect(doc.querySelector('tr:last-child th img').getAttribute('src')).toBe(mock.src);
    expect(doc.querySelector('tbody tr:last-child td').getAttribute('headers')).toBe('pg4-r1 pg4-c1');
    expect(doc.querySelectorAll('a')).toHaveLength(1);
    expect(doc.querySelector('a')?.download).toBe('page-4-image-1.png');
    expect(doc.querySelector('script')).toBeNull();
    expect(page).toContain('&lt;a href=');
    expect(page).toContain('visual_start</code> 2');
    expect(MCP.layoutReview(page).issues[0].kind).toBe('visualProof');
    expect(MCP.imageReview(doc.querySelector('figure').outerHTML)).toBeTruthy();
    expect(() => MCP.pictureReviewPage({ ...proof, cards: [{ ...mock, src: 'https://example.test/' }] }, visuals)).toThrow();
    expect(() => MCP.pictureReviewPage({ ...proof, cards: [{ ...mock, page: '<x>' }] }, visuals)).toThrow();
  });
});

// Small pdf.js fixtures cover geometry and fallback without real student records or model calls.
const src = readFileSync('doc_pipeline_source.jsx', 'utf8');
const imageMath = sliceBetween(src, 'var _alloImageRectsFromOpList = function', '// Where an HTML picture was cropped');
const pageMath = sliceBetween(src, 'function _alloPdfVisualPage(', 'function _alloRuledTablesOnPage(');
const { measure, read, summary } = new Function(imageMath + pageMath +
  '\nreturn { measure: _alloPdfVisualPage, read: _alloPdfTableReading, summary: _alloVisualSummary };')();
const ops = { save: 1, restore: 2, transform: 3, paintImageXObject: 4, paintInlineImageXObject: 5,
  paintImageMaskXObject: 6, paintImageXObjectRepeat: 7 };
const place = (x, y, size, paint = 4) => [[1], [3, [size, 0, 0, size, x, y]], [paint], [2]];
const page = records => measure({ fnArray: records.map(r => r[0]), argsArray: records.map(r => r[1]) }, ops, [0, 0, 400, 400], 4);
const entry = { rows: 3, cols: 2, cells: 6, geometry: { x: [0, 200, 400], y: [0, 100, 200, 300] } };
const grid = { rows: [['Program', 'Sessions'], ['Group', 'Twice'], ['', 'Weekly']].map(r => ({ cells: r.map(text => ({ text })) })) };
const token = (str, x, y) => ({ str, transform: [1, 0, 0, 1, x, y] });
const content = [token('Heading', 10, 330), token('Program', 10, 250), token('Group', 10, 150),
  token('Sessions', 250, 250), token('Twice', 250, 150), token('Weekly', 250, 50), token('Closing', 0, -20)];
const join = items => items.map(it => it.str).join(' ');
describe('PDF pictures and simple reading order', () => {
  it('counts paints separately from usable locations, omitting duplicates, full scans, masks and tiny marks', () => {
    const v = page([...place(10, 20, 60), ...place(10, 20, 60), ...place(100, 150, 80, 5), ...place(0, 0, 400),
      ...place(10, 10, 7), ...place(50, 50, 45, 6), ...place(10, 10, 50, 7)]);
    expect(v.paints).toBe(5);
    expect(v.regions.map(r => r.bounds)).toEqual([[10, 20, 70, 80], [100, 150, 180, 230]]);
    expect(v.limited).toBe(true);
    expect(summary([v], 1, 3)).toMatchObject({ candidates: 0, cells: [], pages: [] });
    expect(summary([v], 4, 5)).toMatchObject({ candidates: 2, limited: true, pages: [4] });
    expect(page(Array.from({ length: 1001 }, () => [4]))).toMatchObject({ limited: true, regions: [] });
  });
  it('preserves the empty cell, assigns its picture to exactly one row and keeps surrounding text', () => {
    const v = page([...place(10, 20, 60), ...place(170, 20, 60)]);
    expect(read(entry, grid, content, v, join)).toBe('Heading\n\nProgram\tSessions\nGroup\tTwice\n\tWeekly\n\nClosing');
    expect(summary([v], 4, 4).cells).toEqual([cell]);
    expect(v.regions[1].cell).toBeUndefined();
  });
  it('keeps a single merged footer and does not map its artwork to a column', () => {
    const v = page([...place(260, 20, 60)]);
    const rows = [...grid.rows.slice(0, 2), { cells: [{ text: 'Weekly', colspan: 2 }] }];
    expect(read(entry, { rows }, content, v, join)).toContain('Group\tTwice\nWeekly');
    expect(v.regions[0].cell).toBeUndefined();
  });
  it('does not infer an order if a side column, rotation, missing character or RTL text makes placement uncertain', () => {
    for (const added of [token('other', 540, 150), token('1', 20, 50), { ...token('a', 10, 50), dir: 'rtl' },
      { str: 'b', transform: [0, 1, -1, 0, 1, 45] }]) {
      expect(read(entry, grid, [...content, added], null, join)).toBeNull();
    }
    expect(read(entry, grid, content.slice(0, 5), null, join)).toBeNull();
    expect(read(entry, { ...grid, caption: 'Complex' }, content, null, join)).toBeNull();
  });
  it('honors a tagged table only when its marked text accounts for all cells', () => {
    const tag = { ...entry, geometry: null, markedIds: new Set(['a']) };
    const marked = [{ type: 'beginMarkedContentProps', id: 'a' }, ...content.slice(1, -1), { type: 'endMarkedContent' }];
    expect(read(tag, grid, content, null, join, marked)).toContain('Group\tTwice\n\tWeekly');
    expect(read(tag, grid, content, null, join, marked.slice(1))).toBeNull();
    expect(read(tag, grid, content.map(s => ({ ...s })), null, join, marked)).toBeNull();
  });
});

describe.each(['doc_pipeline_module.js', 'doc_pipeline_browser_module.js'])('measured visual evidence in %s', file => {
  let w, p;
  beforeAll(() => {
    w = new JSDOM('', { runScripts: 'outside-only', url: 'https://example.invalid/' }).window;
    Object.assign(w, { AlloModules: {}, TextDecoder, TextEncoder });
    for (const name of ['dompurify/3.4.17/purify.min.js', 'accessibility_evidence_module.js', 'verification_policy_module.js', file]) {
      w.eval(readFileSync(name, 'utf8'));
    }
    if (file === 'doc_pipeline_browser_module.js') w.eval(readFileSync('pdf_remediation_module.js', 'utf8'));
    p = w.AlloModules.createDocPipeline({ state: {}, warnLog() {}, addToast() {}, t: k => k });
  });
  afterAll(() => w.close());
  it('counts Word fields and selectors without publishing defaults or deleted controls as evidence', async () => {
    const { setImmediate, clearImmediate } = await import('node:timers');
    Object.assign(w, { setImmediate, clearImmediate });
    for (const library of ['jszip-3.10.1/jszip.min.js', 'mammoth-1.6.0/mammoth.browser.min.js']) {
      w.eval(readFileSync('runtime_assets/document/' + library, 'utf8'));
    }
    const zip = new w.JSZip();
    zip.file('word/document.xml', '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
      '<w:p><w:r><w:t>Registration for workshops</w:t></w:r></w:p>' +
      '<w:p><w:r><w:fldChar w:fldCharType="begin"><w:ffData><w:textInput><w:default w:val="private"/></w:textInput>' +
      '</w:ffData></w:fldChar></w:r></w:p><w:sdt><w:sdtPr><w:dropDownList/></w:sdtPr></w:sdt>' +
      '<w:del><w:sdt><w:sdtPr><w:date/></w:sdtPr></w:sdt></w:del>' +
      '<w:p><w:r><w:fldChar w:fldCharType="begin"><w:ffData><w:checkBox/></w:ffData></w:fldChar></w:r></w:p>' +
      '</w:body></w:document>');
    const result = await p.extractDocxTextDeterministic(await zip.generateAsync({ type: 'base64' }));
    expect(result.wordControls).toEqual({ total: 3, text: 1, checkbox: 1, choice: 1, date: 0 });
    expect(JSON.stringify(result.wordControls)).not.toContain('private');
  });
  it('binds source images to a reading and page range, ignoring later extraction state', () => {
    w.__alloSourceVisuals = [{ page: 4, paints: 2, regions: [{ cell }, {}] }];
    const source = 'Program schedule', digest = 'reference';
    const scope = p.captureSourceRelationships(source, [4, 4], digest);
    expect(scope).toBeTruthy();
    expect(p.captureSourceRelationships(source, [2, 3], digest)).toBeNull();
    w.__alloSourceVisuals = null;
    const check = (text, d, html) => Array.from(p.computeStructuralFidelityNotes(text, html,
      { sourceRelationScope: scope, documentDigest: d })).map(n => n.kind);
    expect(check(source, digest, plan(''))).toContain('imageRowLabels');
    expect(check(source, digest, plan('Club'))).toContain('sourcePictures');
    expect(check(source, digest, plan('Club'))).not.toContain('imageRowLabels');
    expect(check(source + 'X', digest, plan(''))).not.toContain('sourcePictures');
    expect(check(source, 'other', plan(''))).not.toContain('imageRowLabels');
    expect(check(source, digest, chart + '<p>' + joined + '</p>')).toEqual(expect.arrayContaining(['tableLayout', 'wordSpacing']));
  });
});
