// A content check that errors must refuse the candidate under the source contract, not pass it.
// Before 2026-11-29 the cell-position, reading-order and added-content checks swallowed their own errors.
import { describe, expect, it } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';

const SRC = fs.readFileSync(process.env.ALLO_PIPELINE_SOURCE || path.resolve('doc_pipeline_source.jsx'), 'utf8');
function region(begin, end) {
  return sliceBetween(SRC, begin, end, { file: 'doc_pipeline_source.jsx' });
}
function arrow(name) {
  const at = indexOfOrThrow(SRC, 'const ' + name + ' = ', { file: 'doc_pipeline_source.jsx' });
  const open = indexOfOrThrow(SRC, '{', { from: indexOfOrThrow(SRC, '=>', { from: at, file: 'doc_pipeline_source.jsx' }), file: 'doc_pipeline_source.jsx' });
  let depth = 0;
  for (let i = open; i < SRC.length; i++) {
    if (SRC[i] === '{') depth++;
    else if (SRC[i] === '}' && --depth === 0) return SRC.slice(at, i + 1) + ';';
  }
  throw new Error('Unbalanced source function: ' + name);
}
const realDrift = region('function _alloTableCellDrift(', '// ── Issue-resolution diff');
const realOrder = region('function checkReadingOrderPreserved(', 'function collectTaggedTreeReferenceOrder(');
const boom = name => 'function ' + name + '() { throw new Error("check failed"); }';
// Build the real gate with one of its three checks replaced by a version that throws.
function gate({ drift = realDrift, order = realOrder, fabrication = arrow('detectFabrication') } = {}) {
  return new Function('warnLog', [arrow('textCharCount'), fabrication, drift, order, arrow('acceptFixedHtmlDetailed'),
    'return acceptFixedHtmlDetailed;'].join('\n'))(() => {});
}
const prose = '<p>Read the source instructions and record every observation in your notebook. </p>'.repeat(6);
const table = '<table><tr><th scope="col">Name</th><th scope="col">Score</th></tr><tr><td>Ada</td><td>95</td></tr><tr><td>Lin</td><td>88</td></tr></table>';
const before = '<!DOCTYPE html><html lang="en"><body><main><h1 style="color:#777777">Study</h1>' + table + prose + '</main></body></html>';
const after = before.replace('color:#777777', 'color:#333333');
const strict = { mode: 'faithful', strictContent: true };
const lenient = { mode: 'faithful' };

describe('content checks that error', () => {
  it('accepts the harmless repair when every check runs', () => {
    expect(gate()(after, before, strict)).toMatchObject({ accepted: true });
    expect(gate()(after, before, lenient)).toMatchObject({ accepted: true });
  });

  it('refuses when the cell-position check throws', () => {
    const decision = gate({ drift: boom('_alloTableCellDrift') });
    expect(decision(after, before, strict)).toEqual({ accepted: false, reason: 'source-contract-uncheckable' });
    expect(decision(after, before, lenient)).toEqual({ accepted: false, reason: 'source-contract-uncheckable' });
  });

  it('refuses when the cell-position check fails inside itself', () => {
    // The helper catches its own errors: a document whose table lookup throws must not read as "no drift".
    const drift = new Function('DOMParser', realDrift + '\nreturn _alloTableCellDrift;')(function () {
      this.parseFromString = () => { throw new Error('parser failed'); };
    });
    expect(drift(before, after)).toMatchObject({ uncheckable: true, moved: [] });
  });

  it('refuses under the source contract when the reading-order check throws', () => {
    const decision = gate({ order: boom('checkReadingOrderPreserved') });
    expect(decision(after, before, strict)).toEqual({ accepted: false, reason: 'source-contract-uncheckable' });
    // Outside the source contract the order check only warns, so the repair still ships, flagged.
    expect(decision(after, before, lenient)).toMatchObject({ accepted: true, readingOrderWarn: { uncheckable: true } });
  });

  it('reports a reading-order tokenizer failure as not preserved instead of passing on an empty list', () => {
    const order = new Function('DOMParser', realOrder + '\nreturn checkReadingOrderPreserved;')(function () {
      this.parseFromString = () => { throw new Error('parser failed'); };
    });
    expect(order('<p>important content</p>', '<p>other</p>')).toMatchObject({ ok: false, uncheckable: true });
  });

  it('refuses under the source contract when the added-content check throws', () => {
    const decision = gate({ fabrication: 'const detectFabrication = () => { throw new Error("check failed"); };' });
    expect(decision(after, before, strict)).toEqual({ accepted: false, reason: 'source-contract-uncheckable' });
    expect(decision(after, before, lenient)).toMatchObject({ accepted: true });
  });

  it('still names a real transposition and a real reorder', () => {
    const swapped = before.replace('<td>95</td>', '<td>TEMP</td>').replace('<td>88</td>', '<td>95</td>').replace('<td>TEMP</td>', '<td>88</td>');
    expect(gate()(swapped, before, strict)).toMatchObject({ accepted: false, reason: 'table-cell-transposition' });
    const two = before.replace(prose, '<p>First unique alpha sentence here.</p><p>Second unique beta sentence here.</p>' + prose);
    const reordered = two.replace('<p>First unique alpha sentence here.</p><p>Second unique beta sentence here.</p>', '<p>Second unique beta sentence here.</p><p>First unique alpha sentence here.</p>');
    expect(gate()(reordered, two, strict)).toMatchObject({ accepted: false, reason: 'source-reading-order-changed' });
  });
});
