// (2026-12-15) A Foundation for PPS annual report prints its chart's dollar scale letter-spaced, and the text layer
// reads "$ 2 , 0 0 0 , 0 0 0". The measurement check read that as "$2" and held the tagged PDF although the output
// states $2,000,000. A tracked label in the strict thousands shape is now one reading, on both sides of the check.
// ALLO_PIPELINE_SOURCE points at a private copy for mutation checks.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { sliceBetween } from './helpers/anchored_slice.js';

const SRC = fs.readFileSync(process.env.ALLO_PIPELINE_SOURCE || path.resolve('doc_pipeline_source.jsx'), 'utf8');
const opts = { file: 'doc_pipeline_source.jsx', includeEnd: true };
const { losses } = new Function(
  ['_extractNumericTokens', '_alloReadingNotation', '_alloAxisScaleNumbers', '_alloRepeatedRunNumbers',
    '_alloChangedMeasurements', '_numericFidelityLosses']
    .map(name => sliceBetween(SRC, 'var ' + name + ' = function', '\n};', opts)).join('\n')
  + '\nreturn { losses: _numericFidelityLosses };')();
const check = (pages, out) => losses(pages.join('\n\n'), out, null, out, new Map(), pages.map(text => ({ text })));

const PAGE = 'Total Expenses $1,398,232\n$ 2 , 0 0 0 , 0 0 0\n$1,754,733\nOUR IMPACT IS GROWING:\n$ 1 , 5 0 0 , 0 0 0 FIVE YEAR REVENUE COMPARISON\n'
  + '$1,083,826\n$ 1 , 0 0 0 , 0 0 0\n$611,254 $537,000\n$ 5 0 0 , 0 0 0\n$453,713\n2 0 1 8 2 0 1 9 2 0 2 0';
const OUT = 'Total Expenses $1,398,232. Revenue by year: 2018 $453,713; 2019 $611,254; 2020 $537,000; 2022 $1,083,826; 2022 $1,754,733. '
  + 'Its scale is marked, from top to bottom: $2,000,000, $1,500,000, $1,000,000, $500,000.';

describe('letter-spaced dollar scale (FPPS annual report 2021-22)', () => {
  it('the tracked axis labels match the scale the output states', () => {
    expect(check([PAGE], OUT)).toEqual([]);
  });
  it('a scale value the output changed is still lost', () => {
    expect(check([PAGE], OUT.replace('$1,500,000', '$1,600,000'))).toContain('$1500000');
  });
  it('a scale the output leaves out is still lost', () => {
    expect(check([PAGE], OUT.replace(/ Its scale.*$/, ''))).not.toEqual([]);
  });
  it('a data value beside the axis is still checked', () => {
    expect(check([PAGE], OUT.replace('$611,254', '$611,264'))).toContain('$611254');
  });
  it('spaced digits without the thousands shape are not joined', () => {
    // A row of single-digit cells is not a number.
    expect(check(['Rating 1 2 3 4 5 scale $ 2 , 5 0'], 'Rating 1 2 3 4 5 scale $2, 50')).toEqual([]);
    expect(check(['Price $ 2 , 0 0 0 , 0 0 0'], 'Price $2')).not.toEqual([]);
  });
});

// (2026-12-15) A scan's reading is markdown: "| INCOME SUBTOTAL | $317,030 |" then "| In Kind Contributions |". The pipes
// kept the amount apart from "In" in the source, while the HTML table reads "$317,030 In Kind" (inches), so the check
// held a faithful table. Table pipes and divider rows are layout, stripped like image and link markup.
const stripOcr = new Function(sliceBetween(SRC, 'function _alloStripOcrMarkup(text) {', '\n}', opts) + '\nreturn _alloStripOcrMarkup;')();
describe('an OCR markdown table reads like the HTML table (PEF annual report scan)', () => {
  const MD = '## FY16 Income and Expenses\n\n| | |\n|---|---|\n| **INCOME** | |\n| Unrestricted Contributions | $40,942 |\n'
    + '| *INCOME SUBTOTAL* | **$317,030** |\n| In Kind Contributions | $11,800 |\n| *IN KIND SUBTOTAL* | **$328,830** |';
  const HTML = 'FY16 Income and Expenses Item Amount INCOME Unrestricted Contributions $40,942 INCOME SUBTOTAL $317,030 '
    + 'In Kind Contributions $11,800 IN KIND SUBTOTAL $328,830';
  it('drops cell pipes and divider rows, keeping the cell text', () => {
    const s = stripOcr(MD);
    expect(s).not.toMatch(/[|]|---/);
    expect(s).toContain('$317,030');
    expect(s).toContain('In Kind Contributions');
    expect(s).not.toContain('**');
    // a lone asterisk is a printed footnote mark, not emphasis
    expect(stripOcr('Salaries and Benefits* | 3 * 4')).toBe('Salaries and Benefits*   3 * 4');
  });
  it('the faithful table raises no changed reading; a changed amount still does', () => {
    expect(check([stripOcr(MD)], HTML)).toEqual([]);
    expect(check([stripOcr(MD)], HTML.replace('$317,030', '$317,080')).join()).toContain('317030');
  });
});
