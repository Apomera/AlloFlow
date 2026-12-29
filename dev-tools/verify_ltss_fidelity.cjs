#!/usr/bin/env node
'use strict';

// Compare all six reading formats of the Maine LTSS report. A match establishes
// agreement for the listed content, not independent accessibility acceptance.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { JSDOM } = require('jsdom');
const JSZip = require('jszip');
const { checkPositions, sourceText } = require('./ltss_source_cells.cjs');
const { names, sourceDocument, linearCopies, braille } = require('./render_ltss_alternatives.cjs');
const { readHtml, readPdf, compareTables } = require('./verify_review_kit_fidelity.cjs');
const { validateEpubNode } = require('../desktop/mcp/remediation_node_exporters.cjs');
const kitPath = path.resolve(__dirname, '../review_kits/usm-cutler-2026-12');
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
const clean = s => s.normalize('NFC').replace(/\s+/g, ' ').trim();
const tight = s => clean(s).replace(/\s+/g, '');
const docId = 'cutler_disability_doc1';
const copies = { html: '01_ACCESSIBLE_HTML_PREFERRED.html', pdf: '02_TAGGED_PDF_UA2_HELD_FOR_REVIEW.pdf', ...names };

// Build the expected numeric sequence independently of the Markdown and
// Braille exporters. The reference supplies the repeated headers and values.
function readingNumbers(doc, tables) {
  const body = doc.body.cloneNode(true);
  const byCaption = new Map(tables.map(t => [t.caption, t]));
  for (const table of body.querySelectorAll('table')) {
    const t = byCaption.get(clean(table.caption.textContent));
    if (!t) throw new Error('Unknown reading table ' + table.caption.textContent);
    const rows = t.rows.map(r => t.columns.map((label, i) => label + ' ' + r[i + 1]).join(' '));
    table.replaceWith(' ' + t.caption + ' ' + rows.join(' ') + ' ');
  }
  return body.textContent.match(/\$?\d+(?:[,.]\d+)*%?/g) || [];
}

// Only the numeric forms in this specific uncontracted BRF. A line break
// ends a number. Do not silently rejoin broken digits or infer a currency.
function compareBrailleNumbers(expected, draft) {
  const actual = Array.from(draft.matchAll(/(?:@S)?#[A-J]+(?:[14][A-J]+)*(?:\.0)?/g), ([s]) =>
    s.replace('.0', '%').replace('@S', '$').replace('#', '').replace(/[A-J14]/g, ch =>
      ch === '1' ? ',' : ch === '4' ? '.' : 'JABCDEFGHI'.indexOf(ch)));
  const issues = [];
  if (expected.length !== 827 || actual.length !== expected.length) {
    issues.push('LTSS numeric coverage changed. Expected ' + expected.length + ', found ' + actual.length);
  }
  const i = expected.findIndex((value, index) => value !== actual[index]);
  if (i >= 0) issues.push('Braille number ' + (i + 1) + ' expected ' + expected[i] + ', found ' + (actual[i] || '[missing]'));
  return issues;
}

function inspectReading(key, html, issues) {
  const dom = sourceDocument(html);
  try {
    const doc = dom.window.document;
    const body = Array.from(doc.querySelectorAll('.chapter h2, .chapter h3, .chapter h4, .chapter h5, ' +
      '.chapter li, .chapter p:not(.where,.editor)'), el => {
      const prefix = { 's21-2': 'SHIP budget note. ', 's24-2': 'Section 63 note. ' }[el.id];
      const s = clean(el.textContent);
      return prefix && s.startsWith(prefix) ? s.slice(prefix.length) : s;
    });
    if (body.length !== 256 || body.length !== key.narrative.blocks || hash(body.join('\n')) !== key.narrative.sha256) {
      issues.push('Original narrative, source notes or reading order changed');
    }
    for (const row of doc.querySelectorAll('tbody tr')) {
      const headers = row.closest('table').rows[0].cells;
      for (const cell of Array.from(row.cells).slice(1)) {
        if (cell.dataset.label !== headers[cell.cellIndex]?.textContent) {
          issues.push('Incorrect narrow-screen label in ' + row.cells[0].textContent);
        }
      }
    }
    const links = Array.from(doc.links);
    for (const { label, url } of key.citations) {
      const index = links.findIndex(a => a.getAttribute('href') === url && clean(a.textContent) === label);
      if (index === -1) issues.push('Source link or label changed for ' + label);
      else links.splice(index, 1);
    }
    for (const number of key.noticeNumbers) {
      if (!links.some(a => a.textContent === number && a.getAttribute('href') === 'tel:+1' + number.replace(/-/g, ''))) {
        issues.push('Notice phone destination changed for ' + number);
      }
    }
    return { body, numbers: readingNumbers(doc, key.tables), ...linearCopies(doc) };
  } finally {
    dom.window.close();
  }
}

function compareReading(key, data, format, body) {
  const issues = compareTables(key.tables, data.tables);
  const text = tight(data.text.replace(/\d+ \/ \d+ Maine LTSS \/ Spring 2025 • Independent reading draft/g, ''));
  if (!text.includes('Long-TermServicesandSupports(LTSS)') || !text.includes('ADS-25-9813')) {
    issues.push('Missing report title or attribution');
  }
  let offset = 0;
  for (const s of body) {
    const chunk = tight(s), at = text.indexOf(chunk, offset);
    if (at < 0) issues.push('Missing or reordered block beginning ' + s.slice(0, 64));
    else offset = at + chunk.length;
  }
  for (const [term, meaning] of key.glossary) {
    const pair = term + (format === 'Word' ? '—' : '') + tight(meaning);
    if (!text.includes(pair)) issues.push('Abbreviation mismatch ' + term);
  }
  for (const s of key.requiredText) if (!text.includes(tight(s))) issues.push('Missing reading note ' + s);
  for (const url of new Set(key.citations.map(r => r.url))) {
    if (!data.links.includes(url)) issues.push('Missing reference ' + url);
  }
  for (const url of [20, 21, 22, 23, 24, 25, 44, 51].map(n => key.sourceUrl + '#page=' + n)) {
    if (!data.links.includes(url)) issues.push('Missing source page ' + url);
  }
  return issues;
}

async function readWord(buffer) {
  const zip = await JSZip.loadAsync(buffer, { checkCRC32: true });
  const xml = async f => new JSDOM(await zip.file(f).async('string'), { contentType: 'text/xml' });
  const file = await xml('word/document.xml'), rel = await xml('word/_rels/document.xml.rels');
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const get = (el, tag) => Array.from(el.getElementsByTagNameNS(W, tag));
  try {
    const doc = file.window.document;
    const tables = get(doc, 'tbl').map(t => {
      const caption = get(t, 'tblCaption')[0]?.getAttributeNS(W, 'val');
      const firstCol = get(t, 'tblLook')[0]?.getAttributeNS(W, 'firstColumn') === '1';
      const rows = get(t, 'tr').map((row, r) => {
        const first = get(row, 'tblHeader')[0];
        const repeated = first && !['0', 'false', 'off'].includes(first.getAttributeNS(W, 'val'));
        return get(row, 'tc').map((cell, c) => {
          const simple = !get(cell, 'gridSpan').length && !get(cell, 'vMerge').length;
          const header = r === 0 ? repeated : c === 0 && firstCol;
          return { role: !simple ? 'span' : header ? 'TH' : 'TD', text: clean(cell.textContent) };
        });
      });
      return { caption: t.previousElementSibling?.textContent === caption ? caption : '', rows };
    });
    const destinations = get(doc, 'bookmarkStart').map(n => n.getAttributeNS(W, 'name'));
    const links = Array.from(rel.window.document.querySelectorAll('Relationship[TargetMode="External"]'),
      r => r.getAttribute('Target'));
    const anchors = get(doc, 'hyperlink').map(a => a.getAttributeNS(W, 'anchor')).filter(Boolean);
    if (anchors.length !== 4 || anchors.some(a => !destinations.includes(a))) throw new Error('Broken Word navigation');
    return { tables, links, text: doc.documentElement.textContent };
  } finally {
    file.window.close();
    rel.window.close();
  }
}

async function readEpub(buffer) {
  const zip = await JSZip.loadAsync(buffer, { checkCRC32: true });
  const files = {};
  for (const file of ['mimetype', 'META-INF/container.xml', 'OEBPS/content.opf', 'OEBPS/nav.xhtml', 'OEBPS/content.xhtml']) {
    files[file] = await zip.file(file).async('string');
  }
  if (files.mimetype !== 'application/epub+zip' || !validateEpubNode(files).valid) throw new Error('Check EPUB structure');
  const content = files['OEBPS/content.xhtml'];
  const xml = new JSDOM(content, { contentType: 'application/xhtml+xml' });
  const nav = new JSDOM(files['OEBPS/nav.xhtml'], { contentType: 'application/xhtml+xml' });
  try {
    const toc = Array.from(nav.window.document.querySelectorAll('nav[role="doc-toc"] a[href]'));
    const heads = Array.from(xml.window.document.querySelectorAll('h1,h2,h3,h4,h5'));
    const start = nav.window.document.querySelector('nav[role="navigation"] a[href]');
    if (start?.getAttribute('href') !== 'content.xhtml' || toc.length !== 74 || heads.length !== toc.length ||
        toc.some((a, i) => a.getAttribute('href') !== 'content.xhtml#' + heads[i].id ||
          clean(a.textContent) !== clean(heads[i].textContent))) {
      throw new Error('Check EPUB table of contents');
    }
    return readHtml(content);
  } finally {
    xml.window.close();
    nav.window.close();
  }
}

function checkExcerpts(tables, key) {
  const rows = id => tables.find(t => t.id === id).rows;
  const issues = [];
  for (const [, label, people, total] of key.caregiver.tables[0].rows) {
    const original = label.replace('Disease or Related', 'Disease of Related');
    const r = rows('table-7').find(row => row[1] === original);
    if (!r || r[2] !== people || r[3] !== total) issues.push('Caregiver excerpt disagrees for ' + label);
  }
  key.housing.columns.slice(1).forEach((program, i) => {
    const totals = rows('table-9').find(r => r[1] === program);
    const policy = rows('table-9-services').find(r => r[1] === program);
    const expected = key.housing.rows.map(row => row[i + 2]);
    if (!totals || !policy || JSON.stringify([policy[3], ...totals.slice(2)]) !== JSON.stringify(expected)) {
      issues.push('Housing excerpt disagrees for ' + program);
    }
  });
  return issues;
}

async function verifyLtss(kit = kitPath) {
  const directory = path.join(kit, 'remediated_documents', docId);
  const read = file => fs.readFileSync(path.join(directory, file));
  const source = read('00_ORIGINAL_SOURCE.pdf');
  const keyBytes = fs.readFileSync(path.join(kit, 'ltss_source_facts.json'));
  const key = JSON.parse(keyBytes);
  const excerpts = JSON.parse(fs.readFileSync(path.join(kit, 'source_facts.json')));
  const summary = JSON.parse(read('03_VALIDATION_SUMMARY.json'));
  const evidence = summary.sourceFidelity;
  if (hash(source) !== key.sourceSha256 || key.sourceSha256 !== excerpts.caregiver.sourceSha256) {
    throw new Error('LTSS original changed. Recheck geometry, citations and transcription.');
  }
  const rows = key.tables.flatMap(t => t.rows);
  if (key.tables.length !== 21 || rows.length !== 83 || rows.reduce((n, r) => n + r.length - 2, 0) !== 221 ||
      key.glossary.length !== 24 || key.citations.length !== 39) throw new Error('LTSS reference coverage changed');
  const result = checkPositions(key.tables, await sourceText(source));
  const issues = [...result.issues, ...checkExcerpts(key.tables, excerpts)];
  const bytes = Object.fromEntries(Object.entries(copies).map(([format, file]) => [format, read(file)]));
  const { body, md, brailleHtml, numbers } = inspectReading(key, bytes.html, issues);
  const pdf = await readPdf(bytes.pdf);
  for (const [format, data] of [
    ['HTML', readHtml(bytes.html)], ['PDF', pdf], ['Word', await readWord(bytes.docx)], ['EPUB', await readEpub(bytes.epub)],
  ]) {
    issues.push(...compareReading(key, data, format, body).map(s => format + ' ' + s));
  }
  if (bytes.md.toString('utf8').replace(/\r\n/g, '\n') !== md) issues.push('Markdown linear reading changed');
  // Reproduce the entire line-limited draft. This is not a Braille review.
  const brf = await braille(brailleHtml);
  const lines = b => b.toString('latin1').replace(/\r\n/g, '\n');
  if (lines(bytes.brf) !== lines(brf)) issues.push('Braille draft or translation changed');
  issues.push(...compareBrailleNumbers(numbers, lines(bytes.brf)));
  const current = evidence && evidence.referenceSha256 === hash(keyBytes) &&
    evidence.sourceSha256 === hash(source) && Object.entries(bytes).every(([k, b]) => evidence.copies?.[k] === hash(b)) &&
    evidence.pdfPages === pdf.pageCount && evidence.pdfPagesChecked === pdf.pageCount &&
    summary.verapdfUa2.after?.failedChecks === 0 && summary.verapdfUa2.after.passedChecks > 0 &&
    summary.comprehensiveQa?.stage1Fails?.length === 0 && summary.comprehensiveQa?.stage2Findings?.length === 0;
  if (!current) issues.push('Missing or stale LTSS verification results');
  return { issues, sourceCells: result.checked, rows: rows.length, blocks: body.length, pages: pdf.pageCount };
}

if (require.main === module) {
  verifyLtss().then(result => {
    for (const issue of result.issues) console.error(issue);
    console.log('LTSS', result.issues.length ? 'HOLD' : 'MATCH', result.sourceCells, 'printed cells,',
      result.rows, 'reading rows,', result.blocks, 'narrative blocks,', result.pages, 'PDF pages');
    if (result.issues.length) process.exitCode = 1;
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}

module.exports = { verifyLtss, inspectReading, compareReading, compareBrailleNumbers, checkExcerpts, readWord, readEpub, copies };
