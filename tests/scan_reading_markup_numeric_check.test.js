// (2026-12-15) The connector's edited-HTML pass on a scan compared numbers against the raw scan reading, which is
// markdown. "| Operation and Management | $13,353 |\n| In Kind ..." read as a bare amount, while the HTML table
// reads "$13,353 In Kind", so the PEF 2015-16 report was held over two amounts it states correctly. The in-app
// check already strips this markup (_alloStripOcrMarkup); the driver now uses an identical copy.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const { stripScanReadingMarkup } = require('../desktop/mcp/remediation_headless_driver.cjs');
const SRC = fs.readFileSync(process.env.ALLO_PIPELINE_SOURCE || path.resolve('doc_pipeline_source.jsx'), 'utf8');
const opts = { file: 'doc_pipeline_source.jsx', includeEnd: true };
const { losses } = new Function(
  ['_extractNumericTokens', '_alloReadingNotation', '_alloAxisScaleNumbers', '_alloRepeatedRunNumbers',
    '_alloChangedMeasurements', '_numericFidelityLosses']
    .map(name => sliceBetween(SRC, 'var ' + name + ' = function', '\n};', opts)).join('\n')
  + '\nreturn { losses: _numericFidelityLosses };')();
const inApp = new Function(sliceBetween(SRC, 'function _alloStripOcrMarkup(text) {', '\n}', opts) + '\nreturn _alloStripOcrMarkup;')();
const check = (src, out) => losses(src, out, null, out, new Map(), [{ text: src }]);

const READING = '| **INCOME** | |\n|---|---|\n| Restricted Contributions | $276,088 |\n| Unrestricted Contributions | $40,942 |\n'
  + '| *INCOME SUBTOTAL* | **$317,030** |\n| In Kind Contributions | $11,800 |\n| **ADMINISTRATIVE** | |\n'
  + '| Operation and Management | $13,353 |\n| In Kind Contributions | $11,800 |';
const OUT = 'INCOME Restricted Contributions $276,088 Unrestricted Contributions $40,942 INCOME SUBTOTAL $317,030 '
  + 'In Kind Contributions $11,800 ADMINISTRATIVE Operation and Management $13,353 In Kind Contributions $11,800';

describe('scan reading markup in the connector numeric check (PEF 2015-16)', () => {
  it('the raw reading flags the two amounts the table states correctly', () => {
    expect(check(READING, OUT)).toEqual(expect.arrayContaining(['$317030', '$13353']));
  });
  it('the stripped reading flags nothing', () => {
    expect(check(stripScanReadingMarkup(READING), OUT)).toEqual([]);
  });
  it('a changed amount is still lost after stripping', () => {
    const lost = check(stripScanReadingMarkup(READING), OUT.replace('$13,353', '$13,535'));
    expect(lost.some(v => v.startsWith('$13353'))).toBe(true);
  });
  it('matches the in-app stripper on markup, emphasis, images and links', () => {
    const samples = [READING, '*Note* 3 * 4 = 12', '[Image: a chart of 2016 giving] See [our site](https://x.org/a(b)) 2017',
      ':---|---:\n|a|b|', '**bold** and *italic* and a lone * mark'];
    for (const s of samples) expect(stripScanReadingMarkup(s)).toBe(inApp(s));
  });
});
