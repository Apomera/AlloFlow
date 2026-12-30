// P1 numeric/value-fidelity gate (2026-06-20). A remediation must NEVER silently change a NUMBER —
// a swapped score, date, or percentage in an assessment report is the worst case for this tool. The
// bulk char-coverage gate misses it (a number barely moves the char count) and the word-SET integrity
// check can't see it (47% vs 74% overlap as word sets). This pins the multiset detector's behavior +
// (anti-drift) that doc_pipeline ships it and the integrity gate calls it on the final output.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const pipeSrc = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');

// Execute the same detector the loader ships. Keeping a hand-written copy here
// used to make an owner swap appear safe even after the real check held it.
const helper = name => {
  const start = indexOfOrThrow(pipeSrc, 'var ' + name + ' = function');
  const end = indexOfOrThrow(pipeSrc, '\n};', { from: start });
  if (start < 0 || end <= start) throw new Error('Missing numeric helper: ' + name);
  return pipeSrc.slice(start, end + 3);
};
const numericFidelityLosses = new Function(
  ['_extractNumericTokens', '_alloReadingNotation', '_alloChangedMeasurements', '_numericFidelityLosses'].map(helper).join('\n') +
  '\nreturn _numericFidelityLosses;'
)();

describe('numeric/value-fidelity detector', () => {
  it('flags a substituted number (the 47% → 74% worst case)', () => {
    expect(numericFidelityLosses('score 47% in 2026', 'score 74% in 2026')).toEqual(['47%']);
  });
  it('flags a dropped value', () => {
    expect(numericFidelityLosses('scores: 85, 92, 110', 'scores: 85, 110')).toEqual(['92']);
  });
  it('passes when all values are preserved even if REORDERED (reflow-robust)', () => {
    expect(numericFidelityLosses('85 then 92 then 110', '110, 85, 92')).toEqual([]);
  });
  it('tolerates thousands-comma reformatting (1,000 ↔ 1000)', () => {
    expect(numericFidelityLosses('total 1,000 items', 'total 1000 items')).toEqual([]);
  });
  it('does NOT flag values ADDED by remediation (alt text, "Figure 12")', () => {
    expect(numericFidelityLosses('the chart', 'Figure 12: the chart (3 bars)')).toEqual([]);
  });
  it('ignores single-digit noise (list markers, "page 1")', () => {
    expect(numericFidelityLosses('1. first 2. second', 'first; second')).toEqual([]);
  });
  it('keeps decimals (3.5 ≠ 3.6)', () => {
    expect(numericFidelityLosses('GPA 3.5', 'GPA 3.6')).toEqual(['3.5']);
  });
  it('empty source → no false flag', () => {
    expect(numericFidelityLosses('', 'anything 42')).toEqual([]);
  });
  it('holds transposed values attached to distinct owners even when the inventory matches', () => {
    expect(numericFidelityLosses('Alice 80 Bob 90', 'Alice 90 Bob 80')).toEqual(['80', '90']);
    expect(numericFidelityLosses('A:80 B:90', 'A:90 B:80')).toEqual(['80', '90']);
    expect(numericFidelityLosses('Alice 80 Bob 90', 'Bob 90 Alice 80')).toEqual([]);
  });
  it('reports each signed or measured loss once while retaining separate missing quantities', () => {
    expect(numericFidelityLosses('Dawn -15', 'Dawn -16')).toEqual(['-15']);
    expect(numericFidelityLosses('Error -3,50', 'Error 3,50')).toEqual(['-3,50']);
    expect(numericFidelityLosses('Dawn -15, noon 15', 'Dawn -16, noon 18')).toEqual(expect.arrayContaining(['-15', '15']));
  });
});

describe('anti-drift: doc_pipeline ships the detector + the gate calls it', () => {
  it('defines _extractNumericTokens + _numericFidelityLosses', () => {
    expect(pipeSrc).toMatch(/_extractNumericTokens\s*=\s*function/);
    expect(pipeSrc).toMatch(/_numericFidelityLosses\s*=\s*function/);
  });
  it('the integrity gate calls it on the FINAL output (covers transform + fix paths)', () => {
    // (2026-10-27) plus the numbers a numbered list draws (_alloListMarkerNumbers, anchored to the source)
    // (2026-10-28) and each page's own printed number (_alloFolioNumbers, from the ground-truth page map)
    // 5bea131f36 hoisted the final plain text into _outPlainV and appended furniture/figure/href numbers.
    expect(pipeSrc).toMatch(/const _outPlainV = htmlToPlainText\(_finalForIntegrity\);\s*const _comparedValues = new Map\(\);\s*const _lostVals = _numericFidelityLosses\(_srcRaw,\s*_outPlainV\s*\+\s*' '\s*\+\s*_alloListMarkerNumbers\(_srcRaw,\s*_finalForIntegrity\)\s*\+\s*' '\s*\+\s*_alloFolioNumbers\(typeof window !== 'undefined' \? window\.__lastGroundTruthPageMap : null\)/);
  });
  it('the detector uses the number-token regex + strips commas + skips single digits', () => {
    expect(pipeSrc).toMatch(/\\d\[\\d,\]\*/);            // the token matcher \d[\d,]*
    expect(pipeSrc).toMatch(/replace\(\/,\/g, ''\)/);   // thousands-comma normalization
    expect(pipeSrc).toMatch(/skip single digits/);       // the single-digit-noise guard
  });
});
