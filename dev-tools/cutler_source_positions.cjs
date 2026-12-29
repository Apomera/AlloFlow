'use strict';

// Source page coordinates are in PDF points from the top left. Only apply
// these measurements to the archived editions after checking their hashes.
const pdfjs = require('../pdfjs-dist/3.11.174/pdf.min.js');
pdfjs.GlobalWorkerOptions.workerSrc = require.resolve('../pdfjs-dist/3.11.174/pdf.worker.min.js');

async function readPagePositions(bytes, count, selected) {
  const task = pdfjs.getDocument({
    data: new Uint8Array(bytes), isEvalSupported: false, useSystemFonts: false, verbosity: 0,
  });
  try {
    const pdf = await task.promise;
    if (pdf.numPages !== count) throw new Error('Expected a ' + count + '-page original');
    const pages = {};
    for (const n of selected || Array.from({ length: count }, (_, i) => i + 1)) {
      const page = await pdf.getPage(n);
      pages[n] = (await page.getTextContent()).items.filter(a => a.str.trim()).map(a =>
        [Math.round(a.transform[4]), Math.round(page.view[3] - a.transform[5]), a.str]);
      page.cleanup();
    }
    return pages;
  } finally {
    await task.destroy();
  }
}

// The hospital charts have different stream order, page layouts and axis
// scales. Match values to printed labels by location, never by magnitude.
const byY = (a, b) => a[1] - b[1] || a[0] - b[0];
const byX = (a, b) => a[0] - b[0];
const percent = /^\d+%$/;
const expand = name => name
  .replace('Labor & Delivery', 'Labor and Delivery')
  .replace('OP Substance', 'Outpatient Substance')
  .replace('Psych OP Counseling', 'Psychiatric / Outpatient Counseling')
  .replace('Patient-Centered Medical Home', 'Patient-Centered Medical Home (PCMH)')
  .replace(/ *\/ */g, ' / ');

function compareHospitalPositions(report, pages) {
  const { year, tables } = report;
  const early = year === 2023, latest = year === 2025;
  const issues = [], rows = new Map();
  let plotted = 0;
  for (const { rows: records } of tables) {
    for (const [where, label, ...values] of records) {
      const key = where + ' / ' + label;
      if (rows.has(key)) issues.push('Repeated reference key ' + key);
      rows.set(key, values);
    }
  }
  function check(where, label, ...printed) {
    const key = where + ' / ' + label;
    const ref = rows.get(key);
    if (!ref || ref.length !== printed.length || printed.some((v, i) => v !== ref[i])) {
      issues.push(key + ' printed ' + printed.join(' | ') + ', reference ' + (ref?.join(' | ') || 'missing'));
    }
    rows.delete(key);
    plotted += printed.filter(v => v.includes('%')).length;
  }
  function box(n, left, top, right, bottom) {
    return pages[n].filter(([x, y]) => x >= left && x < right && y >= top && y < bottom).sort(byY);
  }

  if (!pages[1].some(([, , s]) => s.startsWith(year + ' National CAH'))) issues.push('Wrong source year');
  const right = box(1, 445, 427, 540, 703);
  const groups = right.filter(a => /^\(n=[\d,]+\)$/.test(a[2]));
  const counts = right.filter(a => /^[\d,.]+$/.test(a[2]));
  if (groups.length !== (early ? 1 : 2) || counts.length !== 2 * groups.length) issues.push('Table 1 coverage changed');
  for (const [, y, value] of counts) {
    const lines = box(1, 320, y - 1, 444, y + 30).map(a => a[2]).join(' ');
    const suffix = ' (' + (year - 1) + ')';
    if (!lines.endsWith(suffix)) issues.push('Check metric year for ' + lines);
    const name = lines.slice(0, -suffix.length);
    const group = groups.filter(a => a[1] < y).at(-1);
    if (early) check('p1 T1', lines, value);
    else {
      const label = name.endsWith('Length of Stay') ? name + ' (Days)' : name;
      const population = group === groups[0] ? 'All respondents ' : 'CAHs with swing beds ';
      check('p1 T1', label, population + group?.[2].replace('=', ' = '), value);
    }
  }
  const sample = groups[0]?.[2].replace('=', ' = ').slice(1, -1);
  for (const t of tables.filter(t => t.rows.some(r => r[0].includes(' F')))) {
    if (!sample || !t.caption.includes(sample)) issues.push('Check sample size in ' + t.caption);
  }

  // Rendered keys for all three pie charts: lower left owned, upper left
  // contract managed, right independent. Verify printed counts as well.
  const slices = box(1, 85, 560, 275, 700).filter(a => /^\d+% \(\d+$/.test(a[2])).sort(byX);
  const legend = box(1, 45, 620, 455, 760).filter(a => /^(Independent|Owned by System|Contract Managed)/.test(a[2]));
  if (slices.length !== 3 || legend.length !== 3 ||
      slices[1][1] >= Math.min(slices[0][1], slices[2][1])) issues.push('Check Figure 1 regions');
  else {
    let total = 0;
    [2, 0, 1].forEach((index, i) => {
      const [pct, number] = slices[index][2].split(' (');
      const label = legend[i][2].replace('(not owned)', '(Not Owned)');
      total += Number(number);
      if (early) check('p1 F1', label === 'Independent' ? label + ' CAHs' : label, pct + ' (' + number + ' CAHs)');
      else check('p1 F1', label, number, pct);
    });
    if ('n = ' + total.toLocaleString('en-US') !== sample) issues.push('Figure 1 counts disagree with Table 1');
  }

  // Isolate the data area from the axis ticks. Diagonal service labels
  // begin about 44 points left of their group, unlike the other labels.
  function vertical(figure, region, labelBand, count, category) {
    const bars = box(2, ...region).filter(a => percent.test(a[2])).sort(byX);
    const labels = box(2, ...labelBand).filter(a => a[2] !== 'Service Line');
    const step = category ? 1 : 2;
    if (bars.length !== count * step) return issues.push('Check bars for ' + figure);
    for (let i = 0; i < bars.length; i += step) {
      const series = bars.slice(i, i + step);
      const center = (series[0][0] + series.at(-1)[0]) / 2;
      const start = figure === 'p2 F3' ? center - 44 : center;
      const name = labels.filter(a => Math.abs(a[0] - start) <= 19).map(a => a[2]).join(' ');
      const values = series.map(a => a[2]);
      if (category) values.unshift(category);
      check(figure, expand(name), ...values);
    }
  }
  if (latest) {
    vertical('p2 F2', [385, 150, 580, 300], [380, 303, 580, 321], 4, 'Hospital Inpatient');
    vertical('p2 F3', [70, 270, 287, 370], [42, 410, 280, 430], 4);
    const legend = box(2, 288, 311, 342, 330).map(a => a[2] + ' (%)');
    const table = tables.find(t => t.rows.some(r => r[0] === 'p2 F3'));
    if (legend.length !== 2 || legend.some((label, i) => table?.columns[i + 1] !== label)) {
      issues.push('In-person and telehealth column order disagrees with Figure 3');
    }
    vertical('p2 F4', [70, 528, 317, 669], [65, 680, 327, 696], 6, 'Outpatient / Other');
  } else {
    vertical('p2 F2', [75, 245, 279, 395], [70, 397, 280, 425], 4, 'Hospital Inpatient');
    vertical('p2 F3', [350, 140, 580, 261], [305, 295, 580, 322], 4, 'Behavioral Health & Specialty');
    vertical('p2 F4', [336, 379, 582, 502], [330, 523, 582, 542], 6, 'Outpatient & Other');
  }

  // The payment and priority figures are horizontal, so match on the
  // baseline of the row. This catches swaps even if every value survives.
  function horizontal(page, figure, top, bottom, split, count) {
    const bars = box(page, split, top, 368, bottom).filter(a => percent.test(a[2]));
    const labels = box(page, 45, top, split, bottom).filter(a => !['Model', 'QI Topic'].includes(a[2]));
    if (bars.length !== count || labels.length !== count) issues.push('Check horizontal bars for ' + figure);
    for (const [, y, label] of labels) {
      const values = bars.filter(a => Math.abs(a[1] - y) <= 3).map(a => a[2]);
      check('p' + page + ' ' + figure, expand(label), ...values);
    }
  }
  if (latest) {
    horizontal(3, 'F5', 300, 400, 205, 5);
    horizontal(3, 'F6', 495, 620, 212, 6);
  } else horizontal(2, 'F5', 638, 738, 200, early ? 4 : 5);
  for (const key of rows.keys()) issues.push('No printed association for ' + key);
  if (plotted !== report.plotCount) issues.push('Source plotted values found ' + plotted);
  return { plotted, issues };
}

module.exports = { readPagePositions, compareHospitalPositions };
