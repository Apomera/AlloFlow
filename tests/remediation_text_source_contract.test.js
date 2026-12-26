// Inspect the imported content and fidelity evidence, not only the extractor's control flow.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { setImmediate, clearImmediate } from 'node:timers';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');
const forbidden = /PrivateTab|InternalTab|HiddenValue47|DeepValue96|review-only/;
const url = key => 'https://example.invalid/register/' + key + '?group=room&lang=en';
const html = swapped => '<table><thead><tr><th scope="col">Course</th><th scope="col">Day</th></tr></thead><tbody>' +
  ['Art', 'Music'].map((name, i) => {
    const k = swapped ? 1 - i : i;
    return '<tr><td><a href="' + url(k).replace('&', '&amp;') + '">' + name + '</a></td><td>' +
      ['Tuesday', 'Thursday'][k] + '</td></tr>';
  }).join('') + '</tbody></table>';

function sample(X, update, bookType = 'xlsx') {
  const b = X.utils.book_new();
  const a = X.utils.aoa_to_sheet([['Course', 'Day'], ['Art', 'Tuesday'], ['Music', 'Thursday']]);
  a.A2.l = { Target: url(0) };
  a.A3.l = { Target: url(1) };
  update?.(a);
  const add = (name, sheet, visibility) => {
    X.utils.book_append_sheet(b, sheet, name);
    X.utils.book_set_sheet_visibility(b, b.SheetNames.length - 1, visibility);
  };
  const hidden = X.utils.aoa_to_sheet([['HiddenValue47']]);
  hidden.A1.l = { Target: 'https://example.invalid/review-only' };
  add('PrivateTab', hidden, 1);
  add('Schedule', a, 0);
  add('InternalTab', X.utils.aoa_to_sheet([['DeepValue96']]), 2);
  return X.write(b, { type: 'base64', bookType });
}

describe.each(['doc_pipeline_module.js', 'doc_pipeline_browser_module.js'])('workbook import in %s', file => {
  let w, p;
  beforeAll(() => {
    w = new JSDOM('', { runScripts: 'outside-only', url: 'https://example.invalid/' }).window;
    Object.assign(w, { AlloModules: {}, TextDecoder, TextEncoder, setImmediate, clearImmediate });
    Object.defineProperty(w, 'crypto', { value: webcrypto });
    for (const path of ['dompurify/3.4.17/purify.min.js', 'accessibility_evidence_module.js', 'verification_policy_module.js',
      file, ...(file.includes('browser') ? ['pdf_remediation_module.js'] : []),
      'runtime_assets/document/jszip-3.10.1/jszip.min.js', 'runtime_assets/document/sheetjs-0.20.3/xlsx.full.min.js']) {
      w.eval(readFileSync(path, 'utf8'));
    }
    p = w.AlloModules.createDocPipeline({ state: {}, warnLog() {}, addToast() {}, t: key => key });
  });
  afterAll(() => w.close());

  const read = async (b64, options = {}) => {
    const sheets = [await p.convertXlsxToMarkdownTables(b64, options)];
    if (Driver.extractXlsxWorkbookToSemanticHtml) {
      const native = Driver.extractXlsxWorkbookToSemanticHtml(b64, options);
      sheets.push({ ...native, text: native.plainText });
    }
    return sheets;
  };
  it('does not disclose hidden names, values or hyperlinks, even with a hidden first sheet', async () => {
    const b64 = sample(w.XLSX);
    for (const sheet of await read(b64)) {
      expect(JSON.stringify(sheet)).not.toMatch(forbidden);
      expect(sheet.skippedHiddenSheets).toBe(2);
      expect(sheet.text).toContain('Tuesday');
      expect(sheet.text).toContain(url(0));
      expect(sheet.tableGrids[0].rows[1].cells[0]).toMatchObject({ address: 'A2', text: 'Art', href: url(0) });
      const body = sheet.text;
      const snapshot = p.captureSourceRelationships(body, null, 'lesson', sheet.tableGrids);
      expect(snapshot).toMatchObject({ tables: 1, links: 2 });
      for (const counts of [{}, { sourceRelationScope: snapshot, documentDigest: 'lesson' }]) {
        const compare = swapped => Array.from(p.computeStructuralFidelityNotes(body, html(swapped), counts))
          .filter(n => ['linkDestination', 'tableAssociation', 'sourceCheckIncomplete'].includes(n.kind));
        expect(compare(false)).toEqual([]);
        expect(compare(true)).toMatchObject([{ kind: 'linkDestination', count: 2 }, { kind: 'tableAssociation', count: 2 }]);
      }
    }
    const prepared = await p.prepareImportedText(b64, 'Schedule.xlsx', 'sheet');
    expect(prepared.workbookCoverage).toMatchObject({ partial: false, skippedHiddenSheets: 2, sheetCount: 1 });
    expect(p.decodeTranscriptPayload(prepared.payload)).not.toMatch(forbidden);
    expect(p.decodeTranscriptPayload(prepared.payload)).not.toContain('hidden worksheet');
    expect(prepared.coverageText).not.toMatch(/\||Links:|\/registration|hidden worksheet/);
    expect(prepared.coverageText.match(/\bArt\b/g)).toHaveLength(1);
  });
  it('checks OpenDocument visibility in content and inherited styles before preparing requests', async () => {
    const zip = await require('jszip').loadAsync(sample(w.XLSX, null, 'ods'), { base64: true });
    const styles = await zip.file('styles.xml').async('string');
    const content = await zip.file('content.xml').async('string');
    const hidden = '<style:style style:family="table" style:name="private"><style:table-properties table:display="false"/></style:style>';
    zip.file('styles.xml', styles.replace('<office:master-styles>', '<office:styles>' + hidden + '</office:styles><office:master-styles>'));
    const masked = content.replace('</office:automatic-styles>',
      '<style:style style:family="table" style:name="child" style:parent-style-name="private"/></office:automatic-styles>')
      .replace('table:name="PrivateTab" table:style-name="ta1"', 'table:name="PrivateTab" table:style-name="private"')
      .replace('table:name="InternalTab" table:style-name="ta1"', 'table:name="InternalTab" table:style-name="child"');
    zip.file('content.xml', masked);
    const b64 = await zip.generateAsync({ type: 'base64' });
    const result = await p.convertXlsxToMarkdownTables(b64);
    expect(result).toMatchObject({ sheets: 1, skippedHiddenSheets: 2 });
    expect(result.text).toContain('Tuesday');
    expect(JSON.stringify(result)).not.toMatch(forbidden);
    const prepared = await p.prepareImportedText(b64, 'Schedule.ods', 'sheet');
    expect(prepared.workbookCoverage.skippedHiddenSheets).toBe(2);
    expect(p.decodeTranscriptPayload(prepared.payload)).not.toMatch(forbidden);
    zip.file('content.xml', masked.replace('style:parent-style-name="private"', 'style:parent-style-name="child"'));
    await expect(p.prepareImportedText(await zip.generateAsync({ type: 'base64' }), 'Schedule.ods', 'sheet'))
      .rejects.toThrow(/visibility could not be verified/);
    zip.file('styles.xml', '<broken>');
    await expect(p.convertXlsxToMarkdownTables(await zip.generateAsync({ type: 'base64' }), { fileName: 'Schedule.ods' }))
      .rejects.toThrow(/visibility could not be verified/);
  });

  it.each(['xls', 'xlsb', 'xlsm'])('keeps hidden values out of the %s fallback', async bookType => {
    const result = await p.convertXlsxToMarkdownTables(sample(w.XLSX, null, bookType), { fileName: 'Schedule.' + bookType });
    expect(result).toMatchObject({ sheets: 1, skippedHiddenSheets: 2 });
    expect(result.text).toContain('Tuesday');
    expect(JSON.stringify(result)).not.toMatch(forbidden);
  });

  it('retains distant rows and reports cells just past the column boundary', async () => {
    const X = w.XLSX;
    const b64 = sample(X, a => {
      X.utils.sheet_add_aoa(a, [['AtLimit', 'PastLimit']], { origin: 'CV2' });
      X.utils.sheet_add_aoa(a, [['History', 'Wednesday']], { origin: 'A501' });
    });
    for (const sheet of await read(b64)) {
      expect(sheet.text).toContain('AtLimit');
      expect(sheet.text).not.toContain('PastLimit');
      expect(sheet.documentText).toContain('Wednesday');
      expect(sheet.documentText).not.toMatch(/> Note:|partially extracted/);
      expect(sheet.text).toContain('Wednesday');
      expect(sheet).toMatchObject({ truncated: true, truncatedColumns: 1, truncatedRows: 0 });
      expect(p.computeStructuralFidelityNotes(sheet.text, html(false))).toEqual(
        expect.arrayContaining([expect.objectContaining({ kind: 'sourceCheckIncomplete' })]));
    }
    const prepared = await p.prepareImportedText(b64, 'Schedule.xlsx', 'sheet');
    expect(prepared.workbookCoverage).toMatchObject({ partial: true, truncatedColumns: 1 });
    expect(p.decodeTranscriptPayload(prepared.payload)).not.toMatch(/> Note:|partially extracted/);
  });
  it('counts omitted rows and excludes their URLs rather than attaching them as extra text', async () => {
    for (const sheet of await read(sample(w.XLSX), { maxRowsPerSheet: 2 })) {
      expect(sheet.truncatedLinks).toBe(1);
      expect(sheet).toMatchObject({ truncated: true, truncatedRows: 1 });
      expect(sheet.text).not.toContain('Thursday');
      expect(sheet.text).not.toContain(url(1));
    }
  });
  it('does not turn a merged header into a shifted data column', async () => {
    const data = sample(w.XLSX, a => {
      a['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }];
      delete a.B1;
    });
    for (const sheet of await read(data)) {
      expect(sheet.tableGrids[0].rows[0].cells[0].colspan).toBe(2);
      expect(sheet.text).toContain('| Art | Tuesday |');
    }
  });
  it('counts from column A even if a sheet has leading empty columns', async () => {
    const X = w.XLSX;
    const b = X.utils.book_new();
    const a = X.utils.aoa_to_sheet([['Topic', 'Day'], ['Art', 'Tuesday']], { origin: 'C1' });
    X.utils.sheet_add_aoa(a, [['Boundary', 'PastLimit']], { origin: 'CV2' });
    a.CW2.l = { Target: url(1) };
    a['!ref'] = 'C1:CW2';
    X.utils.book_append_sheet(b, a, 'Schedule');
    for (const sheet of await read(X.write(b, { type: 'base64', bookType: 'xlsx' }))) {
      expect(sheet.text).toContain('Boundary');
      expect(sheet.text).not.toContain('PastLimit');
      expect(sheet.text).not.toContain(url(1));
      expect(sheet).toMatchObject({ truncated: true, truncatedColumns: 1, truncatedLinks: 1 });
    }
  });
  it('compares CSV cells without counting delimiters or changing the quoted source', async () => {
    const text = 'Event,Day\n"Art, Week 1",Tuesday\nMusic,Thursday';
    const imported = await p.prepareImportedText(Buffer.from(text).toString('base64'), 'Schedule.csv', 'text');
    expect(imported.coverageText).toBe('Event Day\nArt, Week 1 Tuesday\nMusic Thursday');
    expect(imported.workbookTables[0].rows[1].cells[0].text).toBe('Art, Week 1');
    expect(p.decodeTranscriptPayload(imported.payload)).toBe(text);
  });
  it.each(['notes.txt', 'notes.md', 'scores.csv', 'scores.tsv'])('imports short Unicode text in %s without OCR', async fileName => {
    const text = 'Día 2, −15';
    const b64 = Buffer.from(text).toString('base64');
    const imported = await p.prepareImportedText(b64, fileName, 'text');
    expect(p.decodeTranscriptPayload(imported.payload)).toBe(text);
  });
});
