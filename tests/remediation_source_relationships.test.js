// The text, number, hyperlink and table counts can all match while the learner's task changes.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { setImmediate, clearImmediate } from 'node:timers';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const lesson = '| Course | Meeting day | Room |\n| :--- | ---: | --- |\n| Art | Tuesday | West |\n| Music | Thursday | East |';
const table = (rows, header = ['Course', 'Meeting day', 'Room']) =>
  '<table><thead><tr>' + header.map(x => '<th scope="col">' + x + '</th>').join('') + '</tr></thead><tbody>' +
  rows.map(row => '<tr>' + row.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
const original = table([['Art', 'Tuesday', 'West'], ['Music', 'Thursday', 'East']]);
const swapped = table([['Art', 'Thursday', 'West'], ['Music', 'Tuesday', 'East']]);
const am = 'https://example.edu/Apply?term=Spring&shift=AM#form';
const pm = 'https://example.edu/Apply?term=Spring&shift=PM#form';
const source = '[Morning application](' + am + ')\n[Evening application](' + pm + ')';
const anchor = (label, url) => '<a href="' + url.replaceAll('&', '&amp;') + '">' + label + '</a>';
const correct = anchor('Morning application', am) + ' ' + anchor('Evening application', pm);
const reversed = anchor('Morning application', pm) + ' ' + anchor('Evening application', am);
const ai = { score: 100, issues: [], chunksRequested: 1, chunksAudited: 1 };
const axe = { score: 100, totalViolations: 0, totalIncomplete: 0 };
const ea = { score: 100, failViolations: 0, potentialViolations: 0, manualViolations: 0 };

// Build actual Office archives in memory so the importers choose the syntax.
async function extractSchedules(w, p) {
  Object.assign(w, { setImmediate, clearImmediate });
  for (const path of ['jszip-3.10.1/jszip.min.js', 'mammoth-1.6.0/mammoth.browser.min.js', 'sheetjs-0.20.3/xlsx.full.min.js']) {
    w.eval(readFileSync('runtime_assets/document/' + path, 'utf8'));
  }
  const rows = [['Course', 'Meeting day', 'Room'], ['Art', 'Tuesday', 'West'], ['Music', 'Thursday', 'East']];
  const urls = ['https://example.edu/sign-up?Group=Art', 'https://example.edu/sign-up?Group=Music'];
  const zip = new w.JSZip();
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const cell = (value, id) => {
    const text = '<w:r><w:t>' + value + '</w:t></w:r>';
    const body = id ? '<w:hyperlink r:id="rId' + id + '">' + text + '</w:hyperlink>' : text;
    return '<w:tc><w:p>' + body + '</w:p></w:tc>';
  };
  zip.file('word/document.xml', '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="' + rel + '"><w:body><w:tbl>' +
    rows.map((row, i) => '<w:tr>' + row.map((s, j) => cell(s, !j && i)).join('') + '</w:tr>').join('') + '</w:tbl></w:body></w:document>');
  zip.file('word/_rels/document.xml.rels', '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    urls.map((s, i) => '<Relationship Id="rId' + (i + 1) + '" Type="' + rel + '/hyperlink" Target="' + s +
      '" TargetMode="External"/>').join('') + '</Relationships>');
  const word = await p.extractDocxTextDeterministic(await zip.generateAsync({ type: 'base64' }));
  expect(word.method).toBe('mammoth-html');
  const X = w.XLSX, book = X.utils.book_new(), sheet = X.utils.aoa_to_sheet(rows);
  sheet.A2.l = { Target: urls[0] };
  sheet.A3.l = { Target: urls[1] };
  X.utils.book_append_sheet(book, sheet, 'Workshop schedule');
  const workbook = await p.convertXlsxToMarkdownTables(X.write(book, { bookType: 'xlsx', type: 'base64' }));
  const linked = (html, move) => html.replace('>Art<', '>' + anchor('Art', urls[move ? 1 : 0]) + '<')
    .replace('>Music<', '>' + anchor('Music', urls[move ? 0 : 1]) + '<');
  return { word: word.fullText, sheet: workbook.text, good: linked(original, false), bad: linked(swapped, true) };
}

describe.each(['doc_pipeline_module.js', 'doc_pipeline_browser_module.js'])('source relationships in %s', file => {
  let w, p;
  const compare = (text, html, baseline) => Array.from(p.computeStructuralFidelityNotes(text, html, baseline))
    .filter(n => ['linkDestination', 'tableAssociation', 'sourceCheckIncomplete'].includes(n.kind));
  beforeAll(() => {
    w = new JSDOM('', { runScripts: 'outside-only', url: 'https://example.invalid/' }).window;
    Object.assign(w, { AlloModules: {}, TextDecoder, TextEncoder });
    Object.defineProperty(w, 'crypto', { value: webcrypto });
    for (const name of ['dompurify/3.4.17/purify.min.js', 'accessibility_evidence_module.js', 'verification_policy_module.js', file]) w.eval(readFileSync(name, 'utf8'));
    if (file === 'doc_pipeline_browser_module.js') w.eval(readFileSync('pdf_remediation_module.js', 'utf8'));
    p = w.AlloModules.createDocPipeline({ state: {}, warnLog() {}, addToast() {}, t: k => k });
  });
  afterAll(() => w.close());

  it('catches a swap even when both links and all words survived, without publishing the destinations', () => {
    const notes = compare(source, reversed);
    expect(notes).toMatchObject([{ kind: 'linkDestination', count: 2, evidence: [
      { link: 1, reason: 'wrong-target' }, { link: 2, reason: 'wrong-target' },
    ] }]);
    expect(JSON.stringify(notes)).not.toMatch(/Apply|example\.edu|AM|Spring|Morning/);
    expect(compare(source, correct)).toEqual([]);
    expect(compare(source, anchor('Apply for the evening session', pm) + anchor('Apply for the morning session', am))).toEqual([]);
    expect(compare(source, correct.replaceAll('example.edu/', 'EXAMPLE.EDU:443/'))).toEqual([]);
  });

  it('requires even one source action to be named and available in the reading copy', () => {
    const one = source.split('\n')[0];
    const a = anchor('Morning application', am);
    for (const html of [
      '<p>Morning application</p>', anchor('Morning application', am.toLowerCase()),
      a.replace('https:', 'http:'), a.replace('#form', '#about'), a.replace('AM', 'PM'),
      '<template>' + a + '</template>', '<span hidden>' + a + '</span>',
      '<section inert>' + a + '</section>', '<span aria-hidden="true">' + a + '</span>',
      '<div style="display:none">' + a + '</div>', '<div style="visibility:hidden">' + a + '</div>',
      anchor('<span hidden>Morning application</span>', am), anchor('', am),
      '<section data-source-preserved-block="true">' + a + '</section>',
    ]) expect(compare(one, html), html).toMatchObject([{ kind: 'linkDestination', count: 1 }]);
    expect(compare(one, anchor('<img alt="Morning application">', am))).toEqual([]);
    expect(compare(one, anchor('Morning <em>application</em>', am))).toEqual([]);
    expect(compare(source, correct.replace('>Morning', ' aria-label="Evening application">Morning'))[0]?.kind).toBe('linkDestination');
  });

  it('keeps distinct paths, treats repeated generic labels conservatively and ignores examples', () => {
    const repeated = '[More](' + am + ') [More](' + pm + ')';
    expect(compare(repeated, anchor('More', pm) + anchor('More', am))).toEqual([]);
    expect(compare(repeated, anchor('More', am).repeat(2))[0]?.count).toBe(1);
    expect(compare('![Diagram](' + am + ')\n' + '\x60[Example](' + am + ')\x60\n~~~md\n' + source + '\n~~~', '<p>Examples</p>')).toEqual([]);
    expect(compare('[See page](#instructions) [Local](./inside) [Demo](javascript:void(0))', '<p>Instructions</p>')).toEqual([]);
    expect(compare('[Research](https://example.edu/a_(case) "Class")', anchor('Research', 'https://example.edu/a_(case)'))).toEqual([]);
    expect(compare('[Research](https://example.edu/a_(case))', anchor('Research', 'https://example.edu/a_(other)'))[0]?.count).toBe(1);
    expect(compare('[Call](tel:+1-555-0182)', anchor('Call', 'tel:+15550182'))).toEqual([]);
    expect(compare('[Write](mailto:admin@example.edu)', anchor('Write', 'mailto:staff@example.edu'))[0]?.count).toBe(1);
  });

  it('protects row and column associations, including nonnumeric entries and missing cells', () => {
    const notes = compare(lesson, swapped);
    expect(notes).toMatchObject([{ kind: 'tableAssociation', count: 2, evidence: [
      { table: 1, row: 2, column: 2, reason: 'changed-cell' },
      { table: 1, row: 3, column: 2, reason: 'changed-cell' },
    ] }]);
    expect(JSON.stringify(notes)).not.toMatch(/Art|West|Music|Tuesday|Thursday/);
    expect(compare(lesson, original.replace('West', 'East'))[0]?.evidence[0]).toMatchObject({ row: 2, column: 3 });
    expect(compare(lesson, table([['Art', 'Tuesday', 'West']]))[0]?.evidence[0]).toMatchObject({ row: 3, reason: 'missing-row' });
    expect(compare(lesson, original.replace('<td>Tuesday', '<td hidden>Tuesday'))[0]?.kind).toBe('tableAssociation');
    expect(compare(lesson, '<div hidden>' + original + '</div>' + swapped)[0]?.kind).toBe('tableAssociation');
    expect(compare(lesson, original.replace('<th scope="col">Room', '<th scope="col" id="room">Room')
      .replace('<td>Tuesday', '<td headers="room">Tuesday'))[0]?.evidence[0]).toMatchObject({ reason: 'wrong-header' });
  });

  it('permits equivalent formatting, column and row permutations, and separate tables sharing a header', () => {
    expect(compare(lesson, original)).toEqual([]);
    expect(compare(lesson.replace('West', 'West wing'), original.replace('Meeting day', 'Meeting<br>day')
      .replace('West', '<p>West</p><p>wing</p>'))).toEqual([]);
    expect(compare(source, reversed.replace('Morning application', 'Morning<br>application'))[0]?.count).toBe(2);
    expect(compare(lesson, table([['East', 'Music', 'Thursday'], ['West', 'Art', '<strong>Tuesday</strong>']],
      ['Room', 'Course', 'Meeting day']))).toEqual([]);
    expect(compare(lesson.replace('Art', 'Art \\| Film'), original.replace('Art', 'Art | Film'))).toEqual([]);
    const other = lesson.replace('Music', 'Robotics').replace('Art', 'Dance');
    const html = original.replace('Music', 'Robotics').replace('Art', 'Dance');
    expect(compare(lesson + '\n\n' + other, html + original)).toEqual([]);
    expect(compare(lesson + '\n\n' + other, html + swapped)[0]?.count).toBe(2);
    expect(compare('a | b\nanother | line', original)).toEqual([]);
    expect(compare(lesson.replace('Music', 'Art'), swapped.replace('Music', 'Art'))
      .some(n => n.kind === 'tableAssociation')).toBe(false);
  });

  it('does not take an unrelated or invisible table as proof, and matches repeated schedules by their values', () => {
    expect(compare(lesson, '<section hidden>' + original + '</section>')[0]?.evidence[0].reason).toBe('missing-table');
    expect(compare(lesson, '<body style="display:none">' + original + '</body>')[0]?.kind).toBe('tableAssociation');
    expect(compare(lesson, original.replace('Course', 'Topic'))[0]?.kind).toBe('sourceCheckIncomplete');
    expect(compare(lesson, original.replace('<td>Tuesday', '<td headers="missing">Tuesday'))[0]?.evidence[0].reason).toBe('wrong-header');
    const next = lesson.replace('Tuesday', 'Friday');
    const friday = original.replace('Tuesday', 'Friday');
    expect(compare(lesson + '\n\n' + next, friday + original)).toEqual([]);
    expect(compare(lesson + '\n\n' + next, friday + swapped)[0]?.kind).toBe('sourceCheckIncomplete');
    const twice = lesson + '\n\n' + lesson;
    expect(compare(twice, original + original)).toEqual([]);
    for (const pair of [original + swapped, swapped + original]) {
      expect(compare(twice, pair)[0]).toMatchObject({ kind: 'tableAssociation', count: 2 });
    }
    expect(compare(twice, original)[0]?.kind).toBe('sourceCheckIncomplete');
    expect(compare(lesson, table([['Art', 'Tuesday'], ['Music', 'Thursday']], ['Course', 'Meeting day']))[0]?.evidence[0])
      .toMatchObject({ reason: 'missing-column', column: 3, row: 1 });
  });

  it('binds measured PDF actions and cells to the selected pages and original result, with no serialized source data', () => {
    const text = 'Morning application. Course Meeting day Room Art Tuesday West Music Thursday East';
    const grid = { rows: [['Course', 'Meeting day', 'Room'], ['Art', 'Tuesday', 'West'], ['Music', 'Thursday', 'East']]
      .map(r => ({ cells: r.map(text => ({ text })) })) };
    w.__alloSourceLinkTargets = { destinations: [{ url: pm, byPage: { 1: 1 } }, { url: am, byPage: { 2: 1 } }],
      labels: [{ text: 'Morning application', url: am, byPage: { 2: 1 } }] };
    w.__alloSourceTableGrids = [{ page: 2, grid }];
    const scope = p.captureSourceRelationships(text, [2, 2], 'doc-a');
    expect(scope).toEqual({ version: 1, links: 1, tables: 1 });
    const ctx = { sourceRelationScope: scope, documentDigest: 'doc-a' };
    const output = anchor('Morning application', am) + original;
    try {
      grid.rows[1].cells[1].text = 'Changed after run';
      w.__alloSourceLinkTargets = null;
      w.__alloSourceLinkCount = 15;
      w.__alloSourceTables = { tables: 20, cells: 600, pages: [7] };
      w.__alloSourceFormFields = { fields: 12 };
      const empty = p.recomputeContentFidelity('Instructions', '<p>Instructions</p>', { sourceCountBaseline: {} });
      expect(empty.structuralNotes).toEqual([]);
      const own = p.recomputeContentFidelity('Instructions', '<p>Instructions</p>', { sourceCountBaseline: { links: 3 } });
      expect(own.structuralNotes).toMatchObject([{ kind: 'links', msg: expect.stringContaining('~3 hyperlink') }]);
      expect(p.recomputeContentFidelity(text, output, ctx).structuralNotes.filter(n => !n.caution || n.kind === 'tablesFlattened' || n.kind === 'formFields')).toEqual([]);
      expect(compare(text, swapped, ctx)).toMatchObject([
        { kind: 'linkDestination', evidence: [{ link: 1, page: 2, reason: 'missing-target' }] },
        { kind: 'tableAssociation', count: 2, evidence: [{ row: 2, page: 2 }, { row: 3, page: 2 }] },
      ]);
      for (const stale of [{ ...ctx, documentDigest: 'doc-b' }, JSON.parse(JSON.stringify(ctx))]) {
        expect(compare(text, output, stale)[0]?.kind).toBe('sourceCheckIncomplete');
      }
      expect(compare(text + 'x', output, ctx)[0]?.kind).toBe('sourceCheckIncomplete');
      expect(JSON.stringify(scope)).not.toMatch(/Spring|Art|West|example/);
      expect(p.mergeFidelityNotes([{ kind: 'formFields', msg: 'Older' }], [{ kind: 'formFields', msg: 'Current' }]))
        .toEqual([{ kind: 'formFields', msg: 'Current' }]);
    } finally {
      for (const key of ['__alloSourceLinkTargets', '__alloSourceLinkCount', '__alloSourceTableGrids', '__alloSourceTables', '__alloSourceFormFields']) delete w[key];
    }
  });

  it('counts each worksheet label once and catches swapped cells and actions from real DOCX and XLSX archives', async () => {
    const { word, sheet, good, bad } = await extractSchedules(w, p);
    for (const [src, heading] of [[word, ''], [sheet, '<h2>Workshop schedule</h2>'],
      ['# Courses\n\n' + sheet, '<h1>Courses</h1><h2>Workshop schedule</h2>']]) {
      expect(compare(src, heading + good)).toEqual([]);
      expect(compare(src, heading + bad)).toMatchObject([
        { kind: 'linkDestination', count: 2 }, { kind: 'tableAssociation', count: 2 },
      ]);
      expect(p.recomputeContentFidelity(src, heading + good)).toMatchObject({ integrityCoverage: 100, coverageWarning: null });
    }
    for (const extra of ['\n\nWorksheet notes: A2: Please bring an instrument to class.',
      ', and submit the attendance form', ', [Permission form](https://example.edu/consent)']) {
      expect(p.recomputeContentFidelity(sheet + extra, '<h2>Workshop schedule</h2>' + good).coverageWarning).toBeTruthy();
    }
    expect(compare(sheet, '<h2>Workshop schedule</h2>' + original)[0]?.count).toBe(2);
  });

  it('clears measured destinations between documents and omits private values from diagnostics', () => {
    const factory = w.AlloModules.createDocPipeline;
    const ctx = factory.createRemediationRunContext({ runId: 'one', docKey: 'one' });
    const win = { __alloSourceLinkTargets: { labels: [{ text: 'Private application', url: pm }] },
      __alloSourceTableGrids: [{ page: 1, grid: { rows: [{ cells: [{ text: 'Private room' }] }] } }] };
    for (const [key, value] of Object.entries(win)) ctx.set(key, value);
    const summary = ctx.snapshot();
    expect(summary.keys.__alloSourceLinkTargets).toMatchObject({ redacted: true, type: 'object' });
    expect(summary.keys.__alloSourceTableGrids).toMatchObject({ redacted: true, type: 'array' });
    expect(JSON.stringify(summary)).not.toMatch(/Private|example\.edu|shift=|Spring/);
    factory.resetRemediationRunContext(ctx, { window: win, docKey: 'two' });
    for (const key of ['__alloSourceLinkTargets', '__alloSourceTableGrids']) {
      expect(win[key]).toBeNull();
      expect(ctx.get(key)).toBeNull();
    }
  });

  it('reports bounded locations and refuses an unchecked over-budget comparison', () => {
    const src = Array.from({ length: 15 }, (_, i) => '[Entry ' + i + '](https://example.edu/forms/' + i + ')').join('\n');
    const notes = compare(src, '<p>Entry</p>');
    expect(notes[0].count).toBe(15);
    expect(notes[0].evidence).toHaveLength(8);
    const many = Array.from({ length: 4097 }, (_, i) => '[Link](https://example.edu/' + i + ')').join('\n');
    expect(compare(many, '<p>Text</p>')[0]?.kind).toBe('sourceCheckIncomplete');
  });

  it('rejects an audit-only claim for changed bytes and keeps the original source across rounds', async () => {
    const first = await p.finalizeRemediationRound({}, { sourceText: source, html: correct, aiAudit: ai, axeAudit: axe, eaAudit: ea });
    const fresh = await p.finalizeRemediationRound(first, { auditOnly: true, aiAudit: ai, html: correct });
    expect(fresh.axeAudit).toMatchObject(axe);
    const changed = await p.finalizeRemediationRound(first, { auditOnly: true, aiAudit: ai, sourceText: 'Replacement', html: reversed });
    expect(changed.axeAudit).toBeNull();
    expect(changed.secondEngineAudit).toBeNull();
    expect(changed.sourceText).toBe(source);
    expect(changed.fidelityNotes.some(n => n.kind === 'linkDestination')).toBe(true);
    expect(p.taggedPdfReleaseGate(changed).ok).toBe(false);
  });

  it('measures readable characters separately from destinations and table layout', () => {
    for (const [src, html] of [[source, correct], [lesson, original], [source, reversed], [lesson, swapped]]) {
      expect(p.recomputeContentFidelity(src, html)).toMatchObject({ integrityCoverage: 100, coverageWarning: null });
      const loss = p.recomputeContentFidelity(src + '\nBring your permission slip to the front office.', html);
      expect(loss.integrityCoverage).toBeLessThan(97);
      expect(loss.coverageWarning).toBeTruthy();
    }
    for (const raw of ['before | after', 'a | b\n--- | --\nAlpha | Beta', '![Photo](' + am + ')',
      '\\[Example](' + pm + ')', '\x60' + source.split('\n')[0] + '\x60', '[No action](javascript:void(0))']) {
      expect(p.recomputeContentFidelity(raw, '<p>abc</p>').integrityCoverage).toBe(Math.round(300 / raw.replace(/\s+/g, ' ').length));
    }
  });

  it('persists the review hold through a perfect audit and removes it only after correction', async () => {
    const round = html => ({ html, sourceText: lesson, aiAudit: ai, axeAudit: axe, eaAudit: ea });
    const moved = await p.rehydrateVerificationHtmlBinding(await p.finalizeRemediationRound({ sourceText: lesson }, round(swapped)));
    expect(moved.afterScore).toBe(100);
    expect(moved.fidelityNotes.some(n => n.kind === 'tableAssociation')).toBe(true);
    expect(p.distributionVerdict(moved).level).toBe('review');
    expect(p.taggedPdfReleaseGate(moved).ok).toBe(false);
    expect(p.batchVerificationFor(moved).reasons).toContain('table-association');
    const report = p.generateAccessibilityReportHtml(moved, {}, null, { fileName: 'schedule.pdf' });
    expect(report).toContain('Check table entries');
    expect(report).toContain('row 2, column 2');
    const fixed = await p.rehydrateVerificationHtmlBinding(await p.finalizeRemediationRound(moved, round(original)));
    expect(fixed.fidelityNotes.some(n => n.kind === 'tableAssociation')).toBe(false);
    expect(p.distributionVerdict(fixed).level).toBe('ready');
    expect(p.taggedPdfReleaseGate(fixed).ok).toBe(true);
  });
});
