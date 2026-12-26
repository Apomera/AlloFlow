'use strict';

const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { JSDOM } = require('jsdom');
const pdfjs = require('../pdfjs-dist/3.11.174/pdf.min.js');
const { readPagePositions } = require('./cutler_source_positions.cjs');
const { readHtml, readPdf, compareTables } = require('./verify_review_kit_fidelity.cjs');

const cutler = path.resolve(__dirname, '../review_kits/usm-cutler-2026-12');
const digest = data => crypto.createHash('sha256').update(data).digest('hex');
const fields = ['Facility Name', 'Facility Provider Number of NPI', 'Administrator Name',
  'Administrator Signature', 'Administrator Email'];
const sourceHash = '6405f99c96afa9b4616c00511a5967231e075064154e99b7e244b7e684dc3bc7';

// The original is a flat blank sheet. Its text layer lists headings only.
// Recover every cell edge from the thin, painted rectangle segments in the
// May 2025 grid. An uninterrupted header alone cannot establish row capacity.
function gridDimensions(rectangles) {
  const horizontal = [], vertical = [];
  for (const [x, y, w, h] of rectangles) {
    if (y > 330 || y < 75 || x < 42 || x > 562) continue;
    if (w > 15 && h < 1) horizontal.push([Math.round(y + h / 2), x, x + w]);
    if (h > 15 && w < 1) vertical.push([Math.round(x + w / 2), y, y + h]);
  }
  const axes = list => [...new Set(list.map(edge => edge[0]))].sort((a, b) => a - b);
  const xs = axes(vertical), ys = axes(horizontal);
  if (xs.length !== 6 || ys.length !== 7) throw new Error('Expected 5 fields in 5 rows plus a header');
  function continuous(lines, fixed, cross) {
    for (const at of fixed) {
      for (let i = 1; i < cross.length; i++) {
        const matching = lines.filter(([p, from, to]) => p === at &&
          Math.abs(from - cross[i - 1]) < 1 && Math.abs(to - cross[i]) < 1);
        if (matching.length !== 1) throw new Error('Incomplete or duplicated facility grid edge');
      }
    }
  }
  continuous(horizontal, ys, xs);
  continuous(vertical, xs, ys);
  return { xs, ys, edges: horizontal.length + vertical.length };
}

async function readBlankGrid(source) {
  if (digest(source) !== sourceHash) throw new Error('Recheck the updated source and facility wording');
  const points = (await readPagePositions(source, 1))[1];
  const task = pdfjs.getDocument({
    data: new Uint8Array(source), isEvalSupported: false, useSystemFonts: false, verbosity: 0,
  });
  try {
    const pdf = await task.promise, page = await pdf.getPage(1);
    const ops = await page.getOperatorList();
    const rectangles = ops.argsArray.filter((v, i) => ops.fnArray[i] === pdfjs.OPS.constructPath &&
      v[0].length === 1 && v[0][0] === pdfjs.OPS.rectangle).map(v => v[1]);
    const { xs, ys, edges } = gridDimensions(rectangles);
    const [left, bottom, right, top] = page.view;
    if (left !== 0 || bottom !== 0 || right !== 612 || top !== 792 ||
        (await page.getAnnotations()).some(a => a.subtype === 'Widget')) throw new Error('Expected flat US Letter source');
    const rowText = items => items.sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(a => a[2]).join(' ');
    const inRow = y => rowText(points.filter(item => item[1] === y));
    const compact = s => s.replace(/[\s_]/g, '');
    const columns = xs.slice(1).map((end, i) => rowText(points.filter(([x, y]) => x >= xs[i] &&
      x < end && y > top - ys.at(-1) && y < top - ys.at(-2))));
    if (columns.some((s, i) => s !== fields[i]) ||
        points.some(([x, y]) => x > xs[0] && x < xs.at(-1) && y > top - ys.at(-2) && y < top - ys[0]) ||
        compact(inRow(416)) !== 'CorporationName:' || compact(inRow(445)) !== 'CorporateUserNameandemail:' ||
        compact(inRow(754)) !== 'Update05/2025' ||
        !inRow(271).includes('signature from the Administrator or Owner of each facility is REQUIRED.')) {
      throw new Error('Review the source fields, blanks, date or signature requirement');
    }
    return { rows: ys.length - 2, columns, edges };
  } finally {
    await task.destroy();
  }
}

function comparePractice(grid, data) {
  const issues = compareTables([{
    caption: 'Five facility rows with five fields each. Row numbers are added for review.',
    columns: ['Row', ...grid.columns],
    rows: Array.from({ length: grid.rows }, (_, i) =>
      ['p1', 'Row ' + (i + 1), ...grid.columns.map(() => 'Blank')]),
  }], data.tables);
  for (const phrase of ['Practice only', '5 rows in the original', '3 examples in the held draft',
    '5 rows in this exercise', 'May 2025', 'MDS-RCA or MDS-ALS', 'Corporation Name', 'Corporate User Name and email',
    'Each facility needs its own signature.', 'administrator or owner can sign', 'cannot collect signatures',
    'Ask the form owner.', 'Confirm which identifier', 'Keep the review sheet blank.']) {
    if (!data.text.includes(phrase)) issues.push('Check practice wording for ' + phrase);
  }
  return issues;
}

async function verifyFacility(kit = cutler) {
  const read = name => fs.readFileSync(path.join(kit, name));
  const folder = 'remediated_documents/cutler_web_06/';
  const source = read(folder + '00_ORIGINAL_SOURCE.pdf');
  const priorHtml = read(folder + '01_ACCESSIBLE_HTML_PREFERRED.html');
  const priorPdf = read(folder + '02_TAGGED_PDF_UA2_HELD_FOR_REVIEW.pdf');
  const html = read('facility-practice.html'), pdf = read('facility-practice.pdf');
  const record = JSON.parse(read('facility-checks.json'));
  const grid = await readBlankGrid(source);
  const issues = [];
  for (const original of [readHtml(priorHtml), await readPdf(priorPdf)]) {
    const table = original.tables.find(t => t.caption.startsWith('Table 2. Facility Authorization'));
    if (table?.rows.length !== 4 || table.rows[0][1]?.text !== 'Facility Provider Number or NPI') {
      issues.push('Recheck the comparison with the held three-row draft');
    }
  }
  for (const [format, data] of [['HTML', readHtml(html)], ['PDF', await readPdf(pdf)]]) {
    issues.push(...comparePractice(grid, data).map(s => format + ' ' + s));
  }
  const dom = new JSDOM(html);
  try {
    const doc = dom.window.document;
    for (const row of doc.querySelectorAll('#slots tbody tr')) {
      grid.columns.forEach((label, i) => {
        if (row.cells[i + 1]?.querySelector('.cell-label')?.textContent !== label) {
          issues.push('Incorrect narrow-screen field for ' + row.cells[0].textContent + ' / ' + label);
        }
      });
    }
    if (doc.querySelector('form,textarea,input:not(#restore[type=file]),[contenteditable],a[href^="mailto:"],a[href^="tel:"]') ||
        doc.querySelectorAll('select').length !== 3 || doc.querySelectorAll('input').length !== 1) {
      issues.push('Recheck the fictional choices and local file control');
    }
  } finally {
    dom.window.close();
  }
  const inputs = { source, priorHtml, priorPdf, html, pdf };
  if (Object.entries(inputs).some(([key, data]) => record.sha256?.[key] !== digest(data)) ||
      record.grid?.rows !== grid.rows || record.grid?.edges !== grid.edges ||
      record.grid?.fields?.join('|') !== grid.columns.join('|') ||
      record.veraPDF?.failedChecks !== 0 || !(record.veraPDF?.passedChecks > 0)) {
    issues.push('Stale or missing facility comparison evidence');
  }
  return issues;
}

module.exports = { gridDimensions, readBlankGrid, comparePractice, verifyFacility };
