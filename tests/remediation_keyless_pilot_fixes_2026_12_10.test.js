// Fixes from the 2026-12-10 keyless pilot (three public PDFs through the agent-bridge lane).
// Every case here runs the shipped code; the last block pins two prompt and wiring facts by source.
//  A. OCR echo collapse left blank-field rules alone ("____________" printed several times on a form).
//  B. A bare four-digit year standing alone is content, not a page number.
//  C. Link names with words the original does not print are disclosed as a caution, never a hold.
//  D. The fillable-form field list no longer rides in the extracted text.
//  E. The extraction prompt's heading rules no longer contradict each other.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const src = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');

const fidelity = (() => {
  const s = src.indexOf('function _detectRefusalText');
  const e = src.indexOf('\n// Sanitize an AI-parsed', s);
  if (s === -1 || e === -1) throw new Error('extraction markers for fidelity-net helpers missing');
  return new Function(src.slice(s, e) + '\n; return { _computeStructuralFidelityNotes };')();
})();

let collapse, clean;
beforeAll(() => {
  loadAlloModule('doc_pipeline_module.js');
  collapse = window.AlloModules.createDocPipeline.collapseAdjacentDupes;
  clean = window.AlloModules.createDocPipeline.cleanScannedOcrText;
  expect(typeof collapse).toBe('function');
  expect(typeof clean).toBe('function');
});

describe('A. blank-field rules are not OCR echoes', () => {
  // The other engine reads the same words but not the rules, so its text is long enough to count as a
  // reference and never contains "____ ____": before the fix that made every repeated blank an "echo".
  const words = 'C. List names of your children who qualify as dependents; give address if different from yours';
  it('keeps every blank a form prints in a row when the other engine read the page without them', () => {
    const page = words + ' ____________ ____________ ____________ ____________ Enter number of exemptions';
    const other = words + ' Enter number of exemptions';
    expect(collapse(page, other)).toEqual({ text: page, collapsed: [] });
    expect(collapse(page, '')).toEqual({ text: page, collapsed: [] });
  });

  it('keeps blanks that sit on separate lines', () => {
    const page = words + '\n____________\n\n____________\nEnter number of exemptions';
    expect(collapse(page, words + ' Enter number of exemptions')).toEqual({ text: page, collapsed: [] });
  });

  it('still collapses a real word echo the other engine did not read', () => {
    const r = collapse('details should be reserved reserved for the Background section.', 'details should be reserved for the Background section.');
    expect(r.text).toBe('details should be reserved for the Background section.');
    expect(r.collapsed).toEqual(['reserved']);
  });
});

describe('B. a lone four-digit year is kept in the ground text', () => {
  it('keeps "1954" standing alone between blank lines', () => {
    const text = 'FORM 1040\n\n1954\n\nU.S. INDIVIDUAL INCOME TAX RETURN';
    expect(clean(text)).toContain('\n1954\n');
  });

  it('still drops an isolated page number', () => {
    const text = 'end of the first page.\n\n91\n\nStart of the next page.';
    expect(clean(text)).not.toMatch(/^\s*91\s*$/m);
  });

  it('still drops a four-digit folio outside the year range', () => {
    expect(clean('a long manual.\n\n1203\n\nNext chapter.')).not.toMatch(/^\s*1203\s*$/m);
  });
});

describe('C. link names the original does not print are disclosed', () => {
  const source = [
    'Rain in a Jar. 4-H Friday Fun Activity. Supplies: a clear jar, shaving cream, food coloring and water.',
    'Fill the jar with water so that you can see through it. Add shaving cream on top to make the cloud.',
    'Drop food coloring onto the cloud and watch the rain fall. What they mean for weather is explained here:',
    'www.jpl.nasa.gov/edu/learn/project/the-types-of-clouds-and-what-they-mean',
  ].join('\n\n');
  const body = '<main><h1>Rain in a Jar</h1><p>Fill the jar with water so that you can see through it.</p>';
  const url = 'https://www.jpl.nasa.gov/edu/learn/project/the-types-of-clouds-and-what-they-mean';
  const notesFor = (html) => fidelity._computeStructuralFidelityNotes(source, html, {}).filter((n) => n.kind === 'addedLinkText');

  it('says nothing when the link shows the address the page prints', () => {
    expect(notesFor(`${body}<p><a href="${url}">www.jpl.nasa.gov/edu/learn/project/the-types-of-clouds-and-what-they-mean</a></p></main>`)).toEqual([]);
  });

  it('says nothing when the link name is built from words on the page', () => {
    expect(notesFor(`${body}<p><a href="${url}">The types of clouds and what they mean</a></p></main>`)).toEqual([]);
  });

  it('notes a link named with words that are not on the page, as a caution', () => {
    const notes = notesFor(`${body}<p><a href="${url}">NASA Jet Propulsion Laboratory: The Types of Clouds and What They Mean</a></p></main>`);
    expect(notes).toHaveLength(1);
    expect(notes[0].caution).toBe(true);
    expect(notes[0].added).toEqual([{ text: 'NASA Jet Propulsion Laboratory: The Types of Clouds and What They Mean', words: ['jet', 'propulsion', 'laboratory'] }]);
    expect(notes[0].msg).toContain('1 link(s) are named with words the original does not print');
    expect(notes[0].msg).toContain('jet, propulsion, laboratory');
  });

  it('ignores the pipeline skip link and a single unfamiliar word', () => {
    const html = `<body><a href="#main-content" class="sr-only skip-link">Skip to main content</a>${body}<p><a href="${url}">Clouds explained</a></p></main></body>`;
    expect(notesFor(html)).toEqual([]);
  });

  it('stays quiet on a source too short to judge', () => {
    expect(fidelity._computeStructuralFidelityNotes('Short note.', '<p><a href="x">Completely different invented label</a></p>', {})
      .filter((n) => n.kind === 'addedLinkText')).toEqual([]);
  });
});

describe('C2. table captions the original does not print are disclosed', () => {
  const source = [
    'U.S. INDIVIDUAL INCOME TAX RETURN 1954. Enter your wages, salaries, bonuses, commissions and other compensation.',
    'Employer name and where employed. Total wages. Income tax withheld. Enter totals here.',
    'Schedule B.—INCOME FROM INTEREST. Name of payer. Amount. Enter total here and on line 2, page 1.',
    'Medical and dental expense (If over 65, see instructions). Subtract 3 percent of line 6, page 1.',
  ].join('\n\n');
  const table = (caption) => `<table>${caption}<thead><tr><th scope="col">Employer name</th><th scope="col">Total wages</th></tr></thead><tbody><tr><td> </td><td> </td></tr></tbody></table>`;
  const notesFor = (html) => fidelity._computeStructuralFidelityNotes(source, '<main>' + html + '</main>', {}).filter((n) => n.kind === 'addedCaptionText');

  it('says nothing for a caption the page prints, visible or screen-reader only', () => {
    expect(notesFor(table('<caption>Schedule B.—INCOME FROM INTEREST</caption>'))).toEqual([]);
    expect(notesFor(table('<caption class="sr-only">Medical and dental expense (If over 65, see instructions)</caption>'))).toEqual([]);
  });

  it('notes a caption the model wrote, as a caution', () => {
    const notes = notesFor(table('<caption class="sr-only">Item 2: wages and income tax withheld, by employer</caption>'));
    expect(notes).toHaveLength(1);
    expect(notes[0].caution).toBe(true);
    expect(notes[0].added).toEqual(['Item 2: wages and income tax withheld, by employer']);
    expect(notes[0].msg).toContain('1 table caption(s) use wording the original does not print');
  });

  it('leaves the pipeline placeholder to the name check, and counts every caption the model wrote', () => {
    const notes = notesFor(table('<caption class="sr-only">Data table 1</caption>') + table('<caption>Wages by employer, summary</caption>') + table('<caption>Everything withheld</caption>') + table('<caption>Schedule B.—INCOME FROM INTEREST</caption>'));
    expect(notes).toHaveLength(1);
    expect(notes[0].added).toEqual(['Wages by employer, summary', 'Everything withheld']);
    expect(notesFor(table('<caption class="sr-only">Data table 1</caption>'))).toEqual([]);
    const scan = window.AlloModules.createDocPipeline.mergeNameQualityIssues([], '<body>' + table('<caption class="sr-only">Data table 1</caption>') + '</body>');
    expect(scan.added.map((i) => i.ruleId)).toEqual(['table-caption']);
  });

  it('leaves a one-word caption and a table with no caption alone', () => {
    expect(notesFor(table('<caption>Totals</caption>'))).toEqual([]);
    expect(notesFor(table(''))).toEqual([]);
  });
});

describe('D and E. source-level facts', () => {
  it('keeps the form field list out of the extracted text', () => {
    expect(src).not.toContain("extractedText = extractedText + '\\n\\n[Interactive PDF Form Fields");
    expect(src).toContain('fieldLines: _fieldLines');
  });

  it('gives the extraction prompt one heading rule and an h4 block', () => {
    expect(src).not.toContain('MATCH these levels exactly');
    expect(src).toContain('Precedence when rules collide: never skip a level');
    expect(src).toContain('raise every remaining heading by the same amount so the first section is an h2');
    expect(src).toContain('{"type":"h4","text":"Sub-subsection Title","id":"slug-id"}');
  });

  it('does not promise a retry on the last fix pass', () => {
    expect(src).toContain("fixPass + 1 < maxFixPasses ? 'retrying' : 'no fix pass left, keeping the earlier version'");
  });
});
