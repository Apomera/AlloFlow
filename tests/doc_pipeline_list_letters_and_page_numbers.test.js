// Rowe handbook pilot (2026-12-09): two false holds on a real 15-page school handbook.
//  1. The cover has no number, so "10" is printed on page 11. The numeric check knew only number = page and reported
//     10-14 as changed values (the connector's word check already allowed one offset).
//  2. A printed "a. b. c." list has no block type of its own, so it came out "1. 2. 3." and "b" read as a lost word.
import { readFileSync } from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const PIPE = readFileSync(resolve(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
const fn = (name) => {
  const a = PIPE.indexOf('var ' + name + ' = function');
  expect(a, name).toBeGreaterThan(-1);
  return PIPE.slice(a, indexOfOrThrow(PIPE, '\n};\n', { from: a }) + 4);
};
const DOMParserImpl = new JSDOM('').window.DOMParser;
const load = (name) => new Function('DOMParser', fn(name) + '\nreturn ' + name + ';')(DOMParserImpl);
const step = load('_alloPageNumberStep');
const foreignEmail = load('_alloForeignEmail');
const folios = new Function(fn('_alloFolioNumbers') + '\n' + fn('_alloPageNumberStep') + '\nreturn _alloFolioNumbers;')();
const letters = load('_alloRestoreListLetters');
const label = load('_alloOrderedLabel');

const numbered = (first, count, step) => Array.from({ length: count }, (_, i) => ({ pageNum: first + i, text: 'Body text about the school day.\nIt ends here.\n' + (first + i + step) }));

describe('printed page numbers that run a constant step from the physical page', () => {
  it('an unnumbered cover: every later page prints one less', () => {
    const pages = [{ pageNum: 1, text: 'Family Handbook 2025-26' }, ...numbered(2, 14, -1)];
    expect(folios(pages)).toBe('1 2 3 4 5 6 7 8 9 10 11 12 13 14');
  });
  it('a page whose last word is some other number gets no credit for it', () => {
    const pages = [{ pageNum: 1, text: 'Cover' }, ...numbered(2, 9, -1), { pageNum: 11, text: 'The fee is 45' }];
    expect(folios(pages).split(' ')).not.toContain('45');
    expect(folios(pages).split(' ')).not.toContain('10');
  });
  it('needs 60% of the pages and at least three', () => {
    expect(folios([{ pageNum: 1, text: 'Cover page here' }, ...numbered(2, 2, -1)])).toBe('');
    expect(folios([...numbered(1, 3, 4), ...Array.from({ length: 7 }, (_, i) => ({ pageNum: 4 + i, text: 'No number on this one at all' }))])).toBe('');
  });
  it('a column of scores that happen to end pages does not become page numbers', () => {
    expect(folios([88, 91, 73, 64].map((n, i) => ({ pageNum: i + 1, text: 'Average score for this class was ' + n })))).toBe('');
  });
});

describe('a printed lettered list keeps its letters', () => {
  const src = 'protocols, which may include:\na. Requiring parents to pick up the device,\nb. Not being allowed to bring devices and/or\nc. Other interventions';
  const ol = '<ol class="x"><li>Requiring parents to pick up the device,</li><li>Not being allowed to bring devices and/or</li><li>Other interventions</li></ol>';
  it('sets type="a" from the letters the source prints', () => {
    expect(letters('<p>Hi</p>' + ol, src)).toEqual({ html: '<p>Hi</p>' + ol.replace('<ol', '<ol type="a"'), restored: 1 });
  });
  it('capitals, brackets, a list that starts later, and a zero-width space after the letter', () => {
    expect(letters('<ol><li>Red team</li><li>Blue team</li></ol>', 'A) Red team B) Blue team').html).toContain('<ol type="A">');
    expect(letters('<ol><li>Red team</li><li>Blue team</li></ol>', '(c) Red team (d) Blue team').html).toContain('<ol type="a" start="3">');
    expect(letters('<ol><li>Red team</li><li>Blue team</li></ol>', 'a.​ Red team b.​ Blue team').restored).toBe(1);
  });
  it('leaves a numbered list, a list with an unlettered item, and letters out of order alone', () => {
    expect(letters('<ol><li>Red team</li><li>Blue team</li></ol>', '1. Red team 2. Blue team').restored).toBe(0);
    expect(letters('<ol><li>Red team</li><li>Blue team</li></ol>', 'a. Red team then Blue team').restored).toBe(0);
    expect(letters('<ol><li>Red team</li><li>Blue team</li></ol>', 'a. Red team c. Blue team').restored).toBe(0);
    expect(letters('<ol><li>Red team</li><li>Blue team</li></ol>', 'b. Blue team a. Red team').restored).toBe(0);
  });
  it('never overrides a list that already says how it is numbered', () => {
    for (const t of ['<ol type="i">', '<ol start="4">', '<ol style="list-style-type:none">']) {
      const h = t + '<li>Red team</li><li>Blue team</li></ol>';
      expect(letters(h, 'a. Red team b. Blue team').html).toBe(h);
    }
  });
  it('only the lettered list changes when there are several', () => {
    const two = '<ol><li>First step</li><li>Second step</li></ol>' + ol;
    expect(letters(two, '1. First step 2. Second step ' + src).html).toBe('<ol><li>First step</li><li>Second step</li></ol>' + ol.replace('<ol', '<ol type="a"'));
  });
  it('the word check then finds every letter', () => {
    globalThis.DOMParser = globalThis.DOMParser || DOMParserImpl;
    const NP = createRequire(import.meta.url)(resolve(ROOT, 'desktop/mcp/remediation_narration_plan.cjs'));
    const page = (b) => '<!DOCTYPE html><html><body><main><p>protocols, which may include:</p>' + b + '</main></body></html>';
    const run = (b) => NP.assessSourceCoverage({ sourceText: src, outputHtml: page(b), pages: [{ pageNum: 1, text: src }], method: 'pdfjs' });
    expect(run(ol).missingTokens).toBeGreaterThan(0);
    expect(run(letters(ol, src).html)).toMatchObject({ status: 'matched', missingTokens: 0 });
  });
  it('runs on both the one-pass and the chunked structure paths', () => {
    expect(PIPE.split('_alloRestoreListLetters(bodyContent, extractedText)').length - 1).toBe(2);
  });
});

describe('the tagged PDF announces the letter too', () => {
  const list = (type) => new JSDOM('<ol' + (type ? ' type="' + type + '"' : '') + '></ol>').window.document.querySelector('ol');
  it('labels', () => {
    expect(label(list('a'), 2)).toBe('b');
    expect(label(list('A'), 3)).toBe('C');
    expect(label(list(''), 2)).toBe('2');
    expect(label(list('a'), 27)).toBe('27');
    expect(label(null, 1)).toBe('1');
  });
  it('a lettered label is a marker to the pipeline, its line matcher and the byte validator, like "1."', () => {
    const validator = readFileSync(resolve(ROOT, 'view_pdf_validator_module.js'), 'utf8');
    const a = validator.indexOf('function isMarkerLbl(e) {');
    const isMarker = new Function(validator.slice(a, indexOfOrThrow(validator, '\n  }', { from: a }) + 4) + '\nreturn isMarkerLbl;')();
    for (const t of ['a.', 'B.', '3.', '\u2022']) expect(isMarker({ role: 'Lbl', actualText: t }), t).toBe(true);
    for (const t of ['Term', 'ab.', 'a', 'Appendix A.']) expect(isMarker({ role: 'Lbl', actualText: t }), t).toBe(false);
    expect(PIPE.split('\\d{1,3}[.)]|[A-Za-z][.)])').length - 1).toBe(2);
  });
  it('list numbering and both label sites use it', () => {
    expect(PIPE).toContain("olType === 'a' ? 'LowerAlpha' : olType === 'A' ? 'UpperAlpha' : 'Decimal'");
    expect(PIPE.split('_alloOrderedLabel(el.parentNode, _liNumber(el))').length - 1).toBe(2);
  });
});

describe('the tagged PDF leaves printed page numbers out of the reading', () => {
  it('one step, on 3+ pages and 60% of them; the plain number wins a tie', () => {
    expect(step([[1, 2], [2, 3], [3, 4]], 5)).toBe(-1);
    expect(step([[1, 2], [2, 3]], 2)).toBe(0);
    expect(step([[1, 2], [2, 3], [3, 4]], 15)).toBe(0);
    expect(step([[1, 1], [2, 2], [3, 3]], 3)).toBe(0);
    expect(step([[1, 1], [2, 2], [3, 3], [9, 1], [10, 2], [11, 3]], 3)).toBe(0);
  });
  it('one page that prints many numbers counts once', () => {
    expect(step([[5, 1], [5, 1], [5, 1], [5, 1]], 1)).toBe(0);
  });
  it('the leftover pass uses it, only at a page edge', () => {
    expect(PIPE).toContain('_alloPageNumberStep(_folioPairs, _stage4PageResults.length)');
    expect(PIPE).toContain('Number(folio[1]) === b.pr.pi + 1 + _folioStep && _atEdge(b)');
  });
});

describe('a name is never tied to somebody else\'s email address', () => {
  const own = 'Dana Example, Assistant Principal: exampd@school.example';
  it('the neighbouring column\'s address is refused, the person\'s own is not', () => {
    expect(foreignEmail('Dana Example, Assistant Principal samplj@school.example', own)).toBe(true);
    expect(foreignEmail('Dana Example, Assistant Principal samplj@school.example exampd@school.example', own)).toBe(true);
    expect(foreignEmail('Dana Example, Assistant Principal EXAMPD@school.example', own)).toBe(false);
  });
  it('an address the page text has and the link carries is its own; text with no address is not affected', () => {
    expect(foreignEmail('Email us at office@school.org', 'Email us', ['mailto:office@school.org'])).toBe(false);
    expect(foreignEmail('Email us at office@school.org', 'Email us', null)).toBe(true);
    expect(foreignEmail('No address here', own)).toBe(false);
  });
  it('the reworded-text match checks it', () => {
    expect(PIPE).toContain("if (_alloForeignEmail(rIdx.map((k) => blockStream[k].ntext).join(' ')");
  });
});

describe('K-12 grade bands like K-5 are not mistaken for algebraic subtraction', () => {
  it('accepts K-5 / PreK-5 grade bands while still flagging x-3 changed to x+3', () => {
    const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
    const modSrc = readFileSync(resolve(ROOT, 'doc_pipeline_module.js'), 'utf8');
    // Verify source helper directly so test runs before or after module rebuild
    const src = readFileSync(resolve(ROOT, 'remediation_modules/pipeline/01_pure_helpers_and_policies.js'), 'utf8');
    expect(src).toContain('Do not treat uppercase code/grade-band hyphenation (K-5, K-12');
    const w = dom.window; w.AlloModules = {};
    new Function('window', 'document', 'DOMParser', modSrc)(w, w.document, w.DOMParser);
    const pl = w.AlloModules.createDocPipeline({ callGemini: async () => '{}', callGeminiVision: async () => '{}', callImagen: async () => null, addToast: () => {}, t: (k) => k, isRtlLang: () => false, updateExportPreview: () => {}, getDefaultTitle: () => 'Doc', state: {} });
    expect(pl.numericFidelityLosses('Morning recess for all K-5 students and PreK-5 ELL.', 'Morning recess for all K-5 students and PreK-5 ELL.')).toEqual([]);
    expect(pl.numericFidelityLosses('Morning recess for all K–5 students.', 'Morning recess for all K-5 students.')).toEqual([]);
    expect(pl.numericFidelityLosses('Solve x-3 = 0', 'Solve x+3 = 0').length).toBeGreaterThan(0);
    dom.window.close();
  });
});
