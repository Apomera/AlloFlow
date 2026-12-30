// (2026-12-16) FPPS sponsorship sheets: the text layer spells "lnstagram" and "50l(c)(3)" (l for I / 1) while the print is
// right. An accessible version that spells them right was held until a person confirmed each word. The edited pass now
// credits such look-alike swaps itself and reports them as corrected automatically, not confirmed by a person.
// Same documents: "$66,000, roughly" read as 66 + 000 because the number run kept its trailing comma.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const V = require('../desktop/mcp/remediation_verification.cjs');
const SRC = fs.readFileSync(process.env.ALLO_PIPELINE_SOURCE || path.resolve('doc_pipeline_source.jsx'), 'utf8');
const opts = { file: 'doc_pipeline_source.jsx', includeEnd: true };
const tokens = new Function(sliceBetween(SRC, 'var _extractNumericTokens = function', '\n};', opts) + '\nreturn _extractNumericTokens;')();
const toks = (s) => [...tokens(s).keys()];
const DRIVER = fs.readFileSync(path.resolve('desktop/mcp/remediation_headless_driver.cjs'), 'utf8');
const REPORT = fs.readFileSync(path.resolve('remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');

describe('numeric tokens: a run never ends on a comma', () => {
  it('reads an amount followed by a comma as one number', () => {
    expect(toks('We are looking to raise $66,000, roughly $10')).toEqual(['66000', '10']);
    expect(toks('cost $1,250, and')).toEqual(['1250']);
    expect(toks('$1,234,567, total')).toEqual(['1234567']);
  });
  it('still splits a list of numbers and reads markup-split amounts the same', () => {
    expect(toks('standards 12,34,56')).toEqual(['12', '34', '56']);
    expect(toks('to raise $66,000 , roughly')).toEqual(toks('to raise $66,000, roughly'));
  });
});

describe('look-alike corrections in the text layer', () => {
  const find = V.findLookalikeCorrections;
  it('finds the two FPPS words when the accessible version spells them right', () => {
    const got = find('Facebook and/or lnstagram post. FPPS is an independent, 50l(c)(3) nonprofit',
      'Facebook and/or Instagram post. FPPS is an independent, 501(c)(3) nonprofit');
    expect(got.map((c) => [c.before, c.after, c.count])).toEqual([['lnstagram', 'Instagram', 1], ['50l', '501', 1]]);
    expect(got.every((c) => typeof c.rule === 'string' && c.rule)).toBe(true);
  });
  it('covers the other narrow swaps', () => {
    const got = find('the rnodern Phi1adelphia B0STON b0ok aIso 2O24', 'the modern Philadelphia BOSTON book also 2024');
    expect(got.map((c) => c.after)).toEqual(['modern', 'Philadelphia', 'BOSTON', 'book', 'also', '2024']);
  });
  it('credits nothing when the output kept the source spelling or wrote a different word', () => {
    expect(find('and/or lnstagram post', 'and/or lnstagram post')).toEqual([]);
    expect(find('and/or lnstagram post', 'and/or TikTok post')).toEqual([]);
    expect(find('a 50l(c)(3) group', 'a 50(c)(3) group')).toEqual([]);
  });
  it('does not touch real words or a corrected word the source already uses elsewhere', () => {
    expect(find('the llama and the lynx', 'the Ilama and the Iynx')).toEqual([]);
    expect(find('Instagram and lnstagram', 'Instagram and lnstagram')).toEqual([]);
    expect(find('Instagram and lnstagram', 'Instagram and Instagram').map((c) => c.count)).toEqual([1]);
  });
  it('leaves a badly damaged text layer to a person', () => {
    const many = Array.from({ length: 11 }, (_, i) => '5' + i + 'l').join(' ');
    expect(find(many, many.replace(/l/g, '1'))).toEqual([]);
  });
  it('applies only as many replacements as were credited, whole words only', () => {
    expect(V.applyLookalikeCorrections('lnstagram, lnstagrammer, lnstagram and 50l(c)',
      [{ before: 'lnstagram', after: 'Instagram', count: 1 }, { before: '50l', after: '501', count: 1 }]))
      .toBe('Instagram, lnstagrammer, lnstagram and 501(c)');
  });
  it('the helpers run from their source text, as the driver passes them into the page', () => {
    const f = (0, eval)('(' + V.findLookalikeCorrections.toString() + ')');
    const a = (0, eval)('(' + V.applyLookalikeCorrections.toString() + ')');
    const c = f('an lnstagram post', 'an Instagram post');
    expect(a('an lnstagram post', c)).toBe('an Instagram post');
  });
});

describe('edited pass wiring and report', () => {
  it('the driver credits look-alikes only on a clean rebuild of a text-layer PDF and reports them as automatic', () => {
    expect(DRIVER).toContain("lookalikeFindFn: Verification.findLookalikeCorrections.toString()");
    expect(DRIVER).toContain("(exportMode === 'clean_rebuild' && !scanned && lookalikeFindFn)");
    expect(DRIVER).toContain('contentCoverage.lookalikeCorrections = lookalikeCorrections.slice(0, 10)');
    expect(DRIVER).toContain("kind: 'lookalikeCorrection', caution: true");
    expect(DRIVER).toContain('corrected automatically, not confirmed by a person');
  });
  it('the report lists them first among the review items and names who confirmed a person correction', () => {
    const items = sliceBetween(REPORT, 'const cautionItems = [];', null, { file: '04_reports_and_inplace_tagging.js' });
    expect(items.indexOf('Corrected automatically, not confirmed by a person')).toBeLessThan(items.indexOf('Scanned PDF recovery'));
    expect(REPORT).toContain('Look-alike characters corrected automatically');
    expect(REPORT.match(/\(confirmed by ' \+ _?esc\(String\(ch\.confirmedBy\)/g)).toHaveLength(2);
  });
});
