// (2026-12-16) A Foundation for PPS annual report heads each grant "Teacher Grants Program — $35,000" and lists the
// same funders in a table cell "$34,760". The measurement check read the spaced em dash as a minus ("-$35,000") and
// held the tagged PDF. A spaced em dash after a word, or a spaced en dash before a currency sign, sets off the amount.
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
const check = (src, out) => losses(src, out, null, out, new Map(), [{ text: src }]);

const SRC_TEXT = 'Grants\nTeacher Grants Program \u2014 $35,000\nEnsign Bickford Foundation \u2014 $34,760\nUnum \u2013 $25,000';
const OUT = 'Grants. Teacher Grants Program: $35,000. Funder Contribution Ensign Bickford Foundation $34,760 Unum $25,000';

describe('an em dash that sets off an amount', () => {
  it('is not read as a minus sign', () => {
    expect(check(SRC_TEXT, OUT)).toEqual([]);
  });
  it('a changed amount is still lost', () => {
    expect(check(SRC_TEXT, OUT.replace('$34,760', '$34,670'))).toContain('$34760');
  });
  it('a real minus before an amount still counts', () => {
    expect(check('Balance -$500 this month', 'Balance $500 this month')).not.toEqual([]);
  });
  it('a spaced en dash between numbers stays a range', () => {
    expect(check('Grades 3 \u2013 5 and pages 10 \u2013 12', 'Grades 3 \u2013 5 and pages 10 \u2013 12')).toEqual([]);
  });
});
