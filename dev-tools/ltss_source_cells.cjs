'use strict';

// These bands are measured in PDF points from the top left of this one archived
// report. Values in the source can be split across several PDF text operators.
// Compare each original cell to the independent transcription before using that
// transcription to check the reading copies. A different edition needs new bands.
const { readPagePositions } = require('./cutler_source_positions.cjs');

async function sourceText(bytes) {
  return readPagePositions(bytes, 51, [8, 9, 10, 11, 12, 13, 14, 16, 17, 20, 21, 22, 23, 24, 25, 26, 27, 50]);
}

// Keep punctuation in the numbers. The matching of the actual reading copies
// separately requires exact text, including spaces and punctuation.
const compact = s => s.normalize('NFC').replace(/\s+/g, '').replace(/[–‑]/g, '-').replace(/’/g, "'");
function checkPositions(tables, pages) {
  const byId = new Map(tables.map(t => [t.id, t]));
  const issues = [], seen = new Set();
  function box(page, top, bottom, left, right, rotated = false) {
    // Align raised note 2 with its sentence without losing the marker.
    return pages[page].filter(([x, y]) => y >= top && y < bottom && x >= left && x < right)
      .map(([x, y, s]) => page === 16 && x === 349 && y === 515 ? [x, 519, s] : [x, y, s])
      .sort((a, b) => rotated ? a[0] - b[0] || b[1] - a[1] : a[1] - b[1] || a[0] - b[0])
      .map(item => item[2]).join('');
  }
  function check(id, row, col, actual, printed = s => s) {
    const t = byId.get(id);
    const expected = t.rows[row][col + 1];
    const key = [id, row, col].join('/');
    if (seen.has(key)) throw new Error('Duplicate source comparison ' + key);
    seen.add(key);
    if (compact(printed(expected)) !== compact(actual)) {
      issues.push(id + ' / ' + t.rows[row][1] + ' / ' + t.columns[col] +
        ' expected ' + expected + ', printed ' + (actual || '[blank]'));
    }
  }

  // Charts use the left-to-right order of bars or points, not stream order.
  for (let i = 0; i < 6; i++) {
    const x = 100 + 68 * i;
    check('figure-1', i, 0, box(8, 515, 533, x, x + 68));
    check('figure-1', i, 1, box(8, 534, 552, x, x + 68).replace(/^n=/, ''));
    check('figure-1', i, 2, box(8, 430, 506, x, x + 68));
  }
  // Only the endpoint pairs have numeric labels. No heights are interpolated.
  for (const [row, start] of [[0, 115], [3, 425]]) {
    for (let c = 0; c < 2; c++) {
      const x = start + 30 * c;
      const labels = pages[9].filter(([u, y, s]) =>
        u >= x && u < x + 30 && y >= 150 && y < 217 && s.includes(','));
      check('figure-2', row, c + 1, labels.map(a => a[2]).join(''));
    }
  }
  for (let i = 0; i < 4; i++) {
    check('figure-2', i, 0, box(9, 304, 320, 101 + i * 103, 204 + i * 103));
    check('figure-3', i, 0, box(10, 290, 305, 100 + i * 108, 208 + i * 108),
      s => s.replace('Independent living', 'Independent Living'));
  }
  for (let i = 1; i <= 2; i++) {
    const row = byId.get('figure-2').rows[i];
    if (row[1] !== String(2025 + 5 * i) || row[2] !== 'Unlabeled' || row[3] !== 'Unlabeled') {
      issues.push('Figure 2 has no printed counts for 2030 or 2035');
    }
  }
  const points = pages[10].filter(([, y, s]) => y < 240 && /^\d+%$/.test(s)).sort((a, b) => a[0] - b[0]);
  if (points.length !== 16) issues.push('Figure 3 must have 16 printed percentages');
  points.forEach((p, i) => check('figure-3', Math.floor(i / 4), 1 + i % 4, p[2]));
  check('figure-4', 0, 0, box(13, 384, 405, 80, 200));
  check('figure-4', 1, 0, box(13, 384, 405, 200, 400));
  check('figure-4', 0, 1, box(13, 405, 422, 80, 200));
  check('figure-4', 1, 1, box(13, 405, 422, 200, 400));

  function grid(number, page, rows, columns, first = 0) {
    rows.slice(1).forEach((y, r) => columns.slice(1).forEach((x, c) =>
      check('table-' + number, r, first + c, box(page, rows[r], y, columns[c], x))));
  }
  grid(1, 10, [470, 505, 538, 568, 600], [90, 220, 300, 380, 460, 547]);
  grid(2, 11, [200, 233, 265, 300, 330], [90, 220, 300, 380, 460, 547]);
  grid(3, 12, [145, 175, 206, 238, 268, 299], [90, 200, 282, 370, 451, 540]);
  grid(4, 12, [545, 580, 610, 640, 672], [90, 181, 275, 377, 540]);
  const costs = [415, 453, 495, 529, 565, 607, 640];
  grid(5, 14, costs, [250, 383, 530], 1);
  costs.slice(1).forEach((bottom, i) => check('table-5', i, 0, box(14, costs[i], bottom, 90, 250),
    s => s.replace(/, (semi-)?private$/, '')));
  const funding = (page, top, bottom) => box(page, top, bottom, 206, 568);
  [[16, 240, 420], [16, 420, 562], [16, 562, 690], [17, 188, 332]].forEach(
    ([p, top, bottom], r) => check('table-6', r, 0, box(p, top, bottom, 65, 206)));
  check('table-6', 0, 1, funding(16, 240, 420));
  check('table-6', 1, 1, funding(16, 420, 562), s => s.replace(', note 2', '2'));
  check('table-6', 2, 1, funding(16, 562, 690) + funding(17, 120, 188));
  check('table-6', 3, 1, funding(17, 188, 332));
  grid(12, 50, [240, 280, 328, 390, 435, 470, 535], [91, 278, 550], 0);

  // Vertical funding label, program with policy reference, service text, then
  // two FFY or three SFY measures. The paired tables repeat the same program.
  const bands = [
    [7, 20, 0, [504, 602, 687], [89, 188, 381, 459, 565]],
    [7, 21, 2, [136, 250, 392, 558], [89, 188, 381, 459, 565]],
    [8, 22, 0, [298, 427, 572, 711], [87, 175, 265, 340, 430, 555]],
    [8, 23, 3, [155, 330, 487, 615, 695], [87, 175, 265, 340, 430, 555]],
    [9, 24, 0, [556, 710], [98, 187, 282, 363, 453, 558]],
    [9, 25, 1, [155, 278], [98, 187, 282, 363, 453, 558]],
    [10, 26, 0, [207, 345, 484], [98, 206, 290, 367, 457, 557]],
    [11, 27, 0, [190, 316], [108, 186, 299, 392, 481, 558]],
  ];
  for (const [n, page, start, ys, xs] of bands) {
    const id = 'table-' + n, coverage = id + '-services';
    ys.slice(1).forEach((bottom, i) => {
      const row = start + i, top = ys[i];
      const [location, name] = byId.get(coverage).rows[row];
      const totals = byId.get(id).rows[row];
      if (totals[1] !== name || totals[0] !== location || location !== 'p. ' + page) {
        issues.push(id + ' mismatched program or source page for ' + name);
      }
      check(coverage, row, 1, box(page, top, bottom, 60, xs[0], true));
      const label = compact(box(page, top, bottom, xs[0], xs[1]));
      const printedName = compact(name.replace(/^Adult Day Services, Section (26|61)$/, 'Adult Day Services'));
      if (!label.startsWith(printedName)) issues.push(id + ' original program mismatch for ' + name);
      check(coverage, row, 2, label.slice(printedName.length));
      check(coverage, row, 3, box(page, top, bottom, xs[1], xs[2]));
      xs.slice(3).forEach((x, j) => {
        const value = box(page, top, bottom, xs[j + 2], x);
        check(id, row, j + 1, value, s => n === 7 && row === 0 && j === 0
          ? s.replace(' and ', '').replace('calls answered', 'Calls Answered') : s);
      });
    });
  }
  const checked = [...seen].filter(k => !k.endsWith('/0')).length;
  if (checked !== 217) issues.push('Expected 217 transcribed cells with source text, found ' + checked);
  return { issues, checked };
}

module.exports = { checkPositions, sourceText };
