// The hidden-text gate protects SOURCE text from being hidden. Hidden text the fix ADDS is not source text.
// Every generated page carries "@media print { .sr-only { display: none; } }", so a new screen-reader-only
// caption used to be refused as "source-visibility-changed" (found 2026-11-29).
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

import { sliceBetween } from './helpers/anchored_slice.js';
const harnessSource = fs.readFileSync('tests/aifix_chunk_gates.test.js', 'utf8');
const make = new Function('fs', 'path',
  sliceBetween(harnessSource, 'const SRC =', 'const DOC =', { file: 'tests/aifix_chunk_gates.test.js' }) + '\nreturn harness;')(fs, path);
const SRC = fs.readFileSync(process.env.ALLO_PIPELINE_SOURCE || path.resolve('doc_pipeline_source.jsx'), 'utf8');
// The exact print rule the pipeline writes into every generated page.
const printRule = (SRC.match(/^@media print \{ body \{ padding: 0\.5in; \}[^\r\n]*$/m) || [])[0];
const srOnly = '.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); border: 0; }';
const prose = '<p>Read the source instructions and record every observation in your notebook. </p>'.repeat(6);
const doc = (css, body) => '<!DOCTYPE html><html lang="en"><head><style>' + css + '</style></head><body><main><h1 style="color:#777777">Study</h1>'
  + body + prose + '</main></body></html>';
const decide = (before, after) => make(s => s).acceptFixedHtmlDetailed(after, before, { mode: 'faithful', strictContent: true });
const generated = srOnly + '\n' + printRule;

describe('hidden text the fix adds on a generated page', () => {
  it('finds the generated print rule in the pipeline source', () => {
    expect(printRule).toContain('.sr-only { display: none; }');
  });

  it('accepts a harmless repair on a page that already holds screen-reader-only text', () => {
    const before = doc(generated, '<a href="#main" class="sr-only">Skip to main content</a>');
    expect(decide(before, before.replace('color:#777777', 'color:#333333'))).toMatchObject({ accepted: true });
  });

  it('does not report added screen-reader-only text as source text that was hidden', () => {
    const before = doc(generated, '<p><a href="https://example.org/form">Enrollment form</a></p>');
    const after = before.replace('Enrollment form</a>', 'Enrollment form<span class="sr-only"> (PDF)</span></a>');
    const withRule = decide(before, after);
    const withoutRule = decide(before.replace(printRule, ''), after.replace(printRule, ''));
    expect(withRule.reason).not.toBe('source-visibility-changed');
    // The print rule must not change the decision.
    expect(withRule.accepted).toBe(withoutRule.accepted);
    expect(withRule.reason).toBe(withoutRule.reason);
    expect(withRule.accepted).toBe(true);
  });

  it('accepts a screen-reader-only heading that reuses words printed later in the document', () => {
    // The first real recording (2026-11-29, a US Department of Education letter) was refused for exactly this.
    const letter = '<p>This letter explains the translation of Individualized Education Programs for parents.</p>';
    const before = doc(generated, letter);
    const after = before.replace('<h1 style="color:#777777">Study</h1>', '<h1 style="color:#777777">Study</h1><h2 class="sr-only">Translation of Individualized Education Programs for parents</h2>');
    expect(decide(before, after).reason).not.toBe('source-visibility-changed');
  });

  it('does not report a hidden word as newly hidden because a visible word was added before it', () => {
    const before = doc(generated, '<p>Summary of results.</p><a href="#main" class="sr-only">Skip to main content</a>');
    const after = before.replace('<p>Summary of results.</p>', '<p>Summary of main results.</p>');
    expect(decide(before, after).reason).not.toBe('source-visibility-changed');
  });

  it('accepts a hidden word whose position only shifts', () => {
    const before = doc(generated, '<p>Summary of results.</p><a href="#main" class="sr-only">Skip to main content</a>');
    expect(decide(before, before.replace('<p>Summary of results.</p>', '<p>Summary of main results.</p>'))).toMatchObject({ accepted: true });
  });

  it('accepts a hidden copy that moves among identical visible copies (the visible reading is unchanged)', () => {
    const before = doc(generated, '<p class="sr-only">Note</p><p>Note</p><p>Note</p>');
    expect(decide(before, doc(generated, '<p>Note</p><p>Note</p><p class="sr-only">Note</p>'))).toMatchObject({ accepted: true });
  });

  it('accepts added screen-reader-only text that repeats a visible word', () => {
    const before = doc(generated, '<p>Warning: hot surface.</p>');
    expect(decide(before, before.replace('<p>Warning:', '<p><span class="sr-only">Warning:</span> Warning:'))).toMatchObject({ accepted: true });
  });

  it('accepts a new screen-reader-only table caption', () => {
    const table = '<table><tr><th scope="col">Name</th><th scope="col">Score</th></tr><tr><td>Ada</td><td>95</td></tr></table>';
    const before = doc(generated, table);
    const after = before.replace('<table>', '<table><caption class="sr-only">Results</caption>');
    expect(decide(before, after).reason).not.toBe('source-visibility-changed');
  });
});

describe('source text is still protected', () => {
  it('refuses moving a source sentence into screen-reader-only text', () => {
    const before = doc(generated, '<p>Do not open the sealed container.</p>');
    const after = before.replace('<p>Do not open', '<p class="sr-only">Do not open');
    expect(decide(before, after)).toMatchObject({ accepted: false, reason: 'source-visibility-changed' });
  });

  it('refuses hiding one of several copies of a source word', () => {
    const before = doc(generated, '<p>Warning</p><p>Warning</p>');
    const after = before.replace('<p>Warning</p><p>Warning</p>', '<p>Warning</p><p hidden>Warning</p>');
    expect(decide(before, after)).toMatchObject({ accepted: false, reason: 'source-visibility-changed' });
  });

  it('refuses hiding a visible word even when a hidden copy of it already exists', () => {
    const before = doc(generated, '<p hidden>Warning</p><p>Warning</p>');
    const after = before.replace('<p hidden>Warning</p><p>Warning</p>', '<p hidden>Warning</p><p hidden>Warning</p>');
    expect(decide(before, after)).toMatchObject({ accepted: false, reason: 'source-visibility-changed' });
  });

  it('refuses moving a source sentence into hidden text while adding other hidden text', () => {
    const before = doc(generated, '<p>Do not open the sealed container.</p>');
    const after = before.replace('<p>Do not open the sealed container.</p>', '<h2 class="sr-only">Container safety</h2><p class="sr-only">Do not open the sealed container.</p>');
    expect(decide(before, after)).toMatchObject({ accepted: false, reason: 'source-visibility-changed' });
  });

  // (2026-12-08) Equal per-word counts let a swap through after the 11-29 relaxation: hide the required copy,
  // reveal the archived one. The gate now aligns the affected words in document order.
  it('refuses swapping which of two identical sentences is hidden', () => {
    const sentence = 'Wear safety goggles and gloves before you heat the beaker over the flame.';
    const before = doc(generated, '<h2>Required</h2><p>' + sentence + '</p><h2>Archive</h2><p class="sr-only">' + sentence + '</p>');
    const after = doc(generated, '<h2>Required</h2><p class="sr-only">' + sentence + '</p><h2>Archive</h2><p>' + sentence + '</p>');
    expect(decide(before, after)).toMatchObject({ accepted: false, reason: 'source-visibility-changed' });
  });

  it('fails closed when the alignment would be too large to compute', () => {
    // 2101 x 2101 affected occurrences exceed the 4M-cell cap; 1501 x 1501 fit and are accepted.
    const move = count => decide(doc(generated, '<p class="sr-only">alpha</p>' + '<p>alpha</p>'.repeat(count)),
      doc(generated, '<p>alpha</p>'.repeat(count) + '<p class="sr-only">alpha</p>'));
    expect(move(1500)).toMatchObject({ accepted: true });
    expect(move(2100)).toMatchObject({ accepted: false, reason: 'source-visibility-changed' });
  });

  it('refuses a rule that hides source text on screen', () => {
    const before = doc('.quiet { display: none; }', '<p>Retain this instruction.</p>');
    const after = before.replace('<p>Retain', '<p class="quiet">Retain');
    expect(decide(before, after)).toMatchObject({ accepted: false, reason: 'source-visibility-changed' });
  });

  it('refuses a hiding rule inside any media block, print included', () => {
    for (const media of ['@media screen', '@media (min-width: 1px)', '@media all', '@media print']) {
      const before = doc(media + ' { .quiet { display: none; } }', '<p>Retain this instruction.</p>');
      const after = before.replace('<p>Retain', '<p class="quiet">Retain');
      expect(decide(before, after)).toMatchObject({ accepted: false, reason: 'source-visibility-changed' });
    }
  });
});
