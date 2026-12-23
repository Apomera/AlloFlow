// A table rebuilt from the page image must be THAT table (2026-11-29). The rebuild prompt named no table,
// so on a page with several tables every call asked the same question and each rebuilt grid replaced its
// own table's rows with the same table's contents: a 1954 tax form shipped five schedules holding the
// wage table's headers (replay recording irs-f1040-1954-scan).
import { describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';

const SRC = fs.readFileSync(process.env.ALLO_PIPELINE_SOURCE || path.resolve('doc_pipeline_source.jsx'), 'utf8');
function block(anchor) {
  const at = indexOfOrThrow(SRC, anchor, { file: 'doc_pipeline_source.jsx' });
  // Top-level function declarations end at the first line that is a lone closing brace.
  if (anchor.startsWith('function ')) return SRC.slice(at, indexOfOrThrow(SRC, '\n}\n', { from: at, file: 'doc_pipeline_source.jsx' }) + 2);
  const arrow = indexOfOrThrow(SRC, '=>', { from: at, file: 'doc_pipeline_source.jsx' });
  // A one-line arrow (no block body) ends at the end of its line.
  if (!/^\s*\{/.test(SRC.slice(arrow + 2, arrow + 6))) return SRC.slice(at, indexOfOrThrow(SRC, '\n', { from: arrow, file: 'doc_pipeline_source.jsx' }));
  // These helpers sit at two-space indent inside the pipeline factory; each ends at its own "  };" line.
  // (Counting braces is fooled by regular expressions such as /,\s*([}\]])/ inside them.)
  const end = indexOfOrThrow(SRC, '\n  };\n', { from: arrow, file: 'doc_pipeline_source.jsx' });
  return SRC.slice(at, end + 5);
}
const pieces = [
  // _reextractAsRichTable parses with the module's top-level reviver (07ab565373).
  (SRC.match(/^const _dpSafeJsonReviver = [^\r\n]+/m) || [''])[0] || (() => { throw new Error('Missing source anchor: _dpSafeJsonReviver'); })(),
  block('function _validateTableGrid(grid) {'),
  block('function _untrustedPromptDataBlock(label, value) {'),
  block('const _isSuspectExtraction = '),
  block('const _tableReadingTexts = '),
  block('const _tableTextKey = '),
  block('const _reextractAsRichTable = '),
  block('const detectAndRepairLegends = '),
].join('\n');
function pipeline() {
  const diag = [], warnings = [];
  const api = new Function('diag', 'warnings', `
    const _neutralizePromptFence = s => String(s), _restoreNeutralizedPromptFences = s => s;
    const _stripCodeFence = s => String(s); // the scripted model never wraps its answer in a fence
    const _legendDiag = e => diag.push(e), warnLog = m => warnings.push(m);
    const _reextractAsStructuredVisual = async () => null, _reextractAsLegend = async () => null;
    const window = {};
    ${pieces}
    return { detectAndRepairLegends };
  `)(diag, warnings);
  return Object.assign(api, { diag, warnings });
}
// Three tables a first reading got mostly empty (so each is sent for rebuilding).
const firstReading = [
  { type: 'table', headers: ["A. Employer's Name", 'B. Where Employed', 'C. Total Wages', 'D. Tax Withheld'], rows: [['', '', '', ''], ['', '', '', ''], ['Enter totals here', '', '', '']] },
  { type: 'p', text: 'Schedule B. Dividends and interest.' },
  { type: 'table', headers: ['Name of corporation declaring dividend', 'Amount'], rows: [['', ''], ['', ''], ['Total dividends', '']] },
  { type: 'table', headers: ['Kind of property', 'Date acquired', 'Gain or loss'], rows: [['', '', ''], ['', '', ''], ['Net gain', '', '']] },
];
const grid = (headers, rows) => JSON.stringify({ caption: '', headerFill: '', rows: [
  { cells: headers.map(text => ({ text, isHeader: true, scope: 'col' })) },
  ...rows.map(row => ({ cells: row.map(text => ({ text })) })),
] });
const wageGrid = grid(["A. Employer's Name", 'B. Where Employed (City and State)', 'C. Total Wages, Etc.', 'D. Income Tax Withheld'],
  [['Acme Mills', 'Lowell, Mass.', '4,200', '512'], ['Enter totals here', '', '4,200', '512']]);
const dividendGrid = grid(['Name of corporation declaring dividend', 'Amount'], [['Union Pacific', '120'], ['Total dividends', '120']]);
const propertyGrid = grid(['Kind of property', 'Date acquired', 'Gain or loss'], [['Lot 4', '1951', '300'], ['Net gain', '', '300']]);
const isRebuild = prompt => /You are transcribing a TABLE from a document image/.test(prompt);
const headersOf = table => table.grid ? table.grid.rows[0].cells.map(cell => cell.text) : table.headers;

describe('rebuilding tables from the page image', () => {
  it('names the table it wants, so three tables make three different requests', async () => {
    const p = pipeline(), prompts = [];
    await p.detectAndRepairLegends(firstReading, 'PDFDATA', 'application/pdf', null, async prompt => { prompts.push(prompt); return 'null'; });
    const rebuilds = prompts.filter(isRebuild);
    expect(rebuilds).toHaveLength(3);
    expect(new Set(rebuilds).size).toBe(3);
    expect(rebuilds[1]).toContain('This is table 2 of 3 in this part of the document');
    expect(rebuilds[1]).toContain('Name of corporation declaring dividend');
    expect(rebuilds[1]).not.toContain("Employer's Name");
    expect(rebuilds[1]).toContain('If no table on these pages matches it, output exactly: null');
  });

  it('keeps the first reading when the model returns a different table', async () => {
    // What happened on the 1954 form: the same table came back for every request.
    const p = pipeline();
    const out = await p.detectAndRepairLegends(firstReading, 'PDFDATA', 'application/pdf', null, async prompt => isRebuild(prompt) ? wageGrid : 'null');
    const tables = out.filter(b => b.type === 'table');
    expect(tables).toHaveLength(3);
    expect(tables[0]).toMatchObject({ _reconstructed: true });
    expect(headersOf(tables[1])).toEqual(firstReading[2].headers);
    expect(tables[1]._reconstructed).toBeUndefined();
    expect(headersOf(tables[2])).toEqual(firstReading[3].headers);
    expect(p.diag.filter(d => d.phase === 'rich-table-other-table')).toHaveLength(2);
    expect(p.warnings.join('\n')).toMatch(/probably a different table: keeping the first reading/);
  });

  it('accepts each rebuilt table when it is the table that was asked for', async () => {
    const p = pipeline();
    const answer = async prompt => {
      if (!isRebuild(prompt)) return 'null';
      if (prompt.includes('Name of corporation declaring dividend')) return dividendGrid;
      if (prompt.includes('Kind of property')) return propertyGrid;
      return wageGrid;
    };
    const tables = (await p.detectAndRepairLegends(firstReading, 'PDFDATA', 'application/pdf', null, answer)).filter(b => b.type === 'table');
    expect(tables.map(t => t._reconstructed)).toEqual([true, true, true]);
    expect(tables.map(headersOf)).toEqual([JSON.parse(wageGrid).rows[0].cells.map(c => c.text), firstReading[2].headers, firstReading[3].headers]);
    expect(p.diag.filter(d => d.phase === 'rich-table-other-table')).toEqual([]);
  });

  it('accepts a rebuilt table that rewords some of the first reading, as long as most of it is there', async () => {
    const p = pipeline();
    const reading = [{ type: 'table', headers: ['Name of corporation declaring dividend', 'Amount'], rows: [['', ''], ['', ''], ['Total dividends', '']] }];
    const reworded = grid(['Name of corporation declaring dividend', 'Amount ($)'], [['Union Pacific', '120'], ['Totals', '120']]);
    const tables = (await p.detectAndRepairLegends(reading, 'PDFDATA', 'application/pdf', null, async prompt => isRebuild(prompt) ? reworded : 'null')).filter(b => b.type === 'table');
    expect(tables[0]).toMatchObject({ _reconstructed: true });
  });

  it('does not number a lone table, and still rebuilds a first reading that found no text at all', async () => {
    const p = pipeline(), prompts = [];
    const reading = [{ type: 'table', headers: ['', ''], rows: [['', ''], ['', '']] }];
    const tables = (await p.detectAndRepairLegends(reading, 'PDFDATA', 'application/pdf', null, async prompt => { prompts.push(prompt); return isRebuild(prompt) ? dividendGrid : 'null'; })).filter(b => b.type === 'table');
    expect(prompts.filter(isRebuild)[0]).not.toContain('This is table');
    expect(prompts.filter(isRebuild)[0]).not.toContain('WHICH TABLE');
    expect(tables[0]).toMatchObject({ _reconstructed: true });
  });
});
