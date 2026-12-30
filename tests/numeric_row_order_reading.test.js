// (2026-12-16) FPPS audited statements FY2024/FY2025 were held by the numeric reading check: their text layers store
// the cash-flow and net-assets tables column by column (every row label, then the 2025 amounts, then the 2024
// amounts), so the words beside each number differ from the accessible table, which follows the printed rows.
// The extractor now also gives each such page in printed row order (pages[].rowText) and a reading the output keeps
// in either order is not a change. A page number "1" followed by "In ..." on the next page no longer reads as 1 inch.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { sliceBetween } from './helpers/anchored_slice.js';

const SRC = fs.readFileSync(process.env.ALLO_PIPELINE_SOURCE || path.resolve('doc_pipeline_source.jsx'), 'utf8');
const opts = { file: 'doc_pipeline_source.jsx', includeEnd: true };
const v = (name) => sliceBetween(SRC, 'var ' + name + ' = function', '\n};', opts);
const f = (name) => sliceBetween(SRC, 'function ' + name + '(', '\n}', opts);
const P = new Function(
  ['_extractNumericTokens', '_alloReadingNotation', '_alloAxisScaleNumbers', '_alloRepeatedRunNumbers',
    '_alloChangedMeasurements', '_numericFidelityLosses'].map(v).join('\n')
  + '\n' + f('_alloJoinOrderedTextItems') + '\n' + f('_alloRowOrderText')
  + '\nreturn { losses: _numericFidelityLosses, rows: _alloRowOrderText };')();

// A two-year table as the PDF stores it: labels first, then each year's column.
const item = (str, x, y) => ({ str, transform: [10, 0, 0, 10, x, y], width: str.length * 5, height: 10 });
const ITEMS = [
  item('Cash and money market', 50, 700), item('Pledges receivable', 50, 680), item('Total assets', 50, 660),
  item('2025', 300, 720), item('$ 909,357', 300, 700), item('42,100', 300, 680), item('$ 951,457', 300, 660),
  item('2024', 400, 720), item('$ 1,115,589', 400, 700), item('38,250', 400, 680), item('$ 1,153,839', 400, 660),
];
const STORED = 'Pledges receivable\nTotal assets\nCash and money market\n2025\n$ 909,357\n42,100\n$ 951,457\n2024\n$ 1,115,589\n38,250\n$ 1,153,839';
const OUT = '2025 2024 Cash and money market $ 909,357 $ 1,115,589 Pledges receivable 42,100 38,250 Total assets $ 951,457 $ 1,153,839';
const check = (src, out, pages) => P.losses(src, out, null, out, new Map(), pages);

describe('printed row order for a table stored column by column', () => {
  it('builds the rows a reader sees', () => {
    expect(P.rows(ITEMS).split('\n')).toEqual([
      '2025 2024', 'Cash and money market $ 909,357 $ 1,115,589', 'Pledges receivable 42,100 38,250', 'Total assets $ 951,457 $ 1,153,839']);
  });
  it('gives up on rotated text', () => {
    expect(P.rows([{ str: 'x', transform: [0, 10, -10, 0, 5, 5], width: 5 }])).toBe('');
  });
  it('the stored order alone flags readings the faithful table changes', () => {
    expect(check(STORED, OUT, [{ pageNum: 1, text: STORED }]).length).toBeGreaterThan(0);
  });
  it('with the row order those readings are not changes', () => {
    expect(check(STORED, OUT, [{ pageNum: 1, text: STORED, rowText: P.rows(ITEMS) }])).toEqual([]);
  });
  it('a changed amount is still caught', () => {
    const changed = OUT.replace('$ 909,357', '$ 909,375');
    expect(check(STORED, changed, [{ pageNum: 1, text: STORED, rowText: P.rows(ITEMS) }])).toContain('$909357');
  });
});

describe('a unit does not reach across a blank line', () => {
  it('a page number then "In" on the next page is not 1 inch', () => {
    expect(check('Portland, Maine 04101 207-415-5714 1\n\nIn performing an audit', 'Portland, Maine 04101 207-415-5714 In performing an audit',
      [{ pageNum: 1, text: 'Portland, Maine 04101 207-415-5714 1' }, { pageNum: 2, text: 'In performing an audit' }])).toEqual([]);
  });
  it('a unit on the next line of the same paragraph still counts', () => {
    expect(check('a board 12\nin long', 'a board 12 cm long', [{ pageNum: 1, text: 'a board 12\nin long' }])).toContain('12in');
  });
});

describe('the extractor keeps a row order only where it can help', () => {
  const EX = fs.readFileSync(path.resolve('remediation_modules/pipeline/02_office_and_pdf_extractors.js'), 'utf8');
  it('skips right-to-left and unreadable pages, and on a column-repaired page needs a table', () => {
    expect(EX).toContain('if (!_ordered.rtl && !_unread.unreadable) {');
    expect(EX).toContain('(!_ordered.applied || _tableRows >= 3)');
    expect(EX).toContain('pages[pages.length - 1].rowText = _rowText;');
  });
});
