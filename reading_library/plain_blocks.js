/**
 * Prepares a web page's HTML for collectBlocks (import_wikibooks_full_texts.js), for the full-text importers:
 * - wrapLooseText: text that sits beside a paragraph or list in the same box is text too ("Consider: <ul>…").
 * - plainTables: a data table keeps its columns as "a | b | c" rows, with its caption; merged cells repeat, and an
 *   empty cell inside a row says so. A table of long cells reads as labelled paragraphs ("Milestone: smiles …").
 */
'use strict';
const BLOCK_TAGS = new Set(['P', 'UL', 'OL', 'DL', 'TABLE', 'PRE', 'BLOCKQUOTE', 'DIV', 'SECTION',
  'CENTER', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'FIGURE', 'HR']);
const OWN_PLACE = new Set(['LI', 'DT', 'DD', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TD', 'TH', 'CAPTION', 'COLGROUP', 'COL']);
const BLOCK_SELECTOR = Array.from(BLOCK_TAGS).join(',').toLowerCase();
const LONG_CELL = 60; // words; a longer cell does not read as part of one "a | b" line
const LONG_TITLE = 25;
const SHORT_REPEAT = 8;
const TABLE_WORDS = 400; // rows per "a | b" table, so no page grows past a page's length
const BLANK = '(blank)';

const squash = (t) => String(t || '').replace(/\s+/g, ' ').trim();
const count = (t) => squash(t).split(' ').filter(Boolean).length;
const hasBlock = (el) => Array.from(el.children).some((c) => BLOCK_TAGS.has(c.tagName));

function rename(el, tag, doc) {
  const next = doc.createElement(tag);
  while (el.firstChild) next.appendChild(el.firstChild);
  el.replaceWith(next);
  return next;
}

// A copy of a cell's content as a plain box.
function boxOf(cell, doc) {
  const d = doc.createElement('div');
  d.append(...Array.from(cell.cloneNode(true).childNodes));
  return d;
}

// A line break is a space, or "; " between the lines of a table cell ("Title<br>Summary").
function plainBreaks(root, doc) {
  root.querySelectorAll('br').forEach((br) => {
    const before = squash(br.previousSibling && br.previousSibling.textContent);
    const after = squash(br.nextSibling && br.nextSibling.textContent);
    const beside = br.previousSibling && br.previousSibling.nodeType === 1 && BLOCK_TAGS.has(br.previousSibling.tagName);
    const line = !beside && br.closest('td') && !br.closest('strong, b') && /[\p{L}\p{N})%]$/u.test(before) && /^[\p{Lu}\p{N}]/u.test(after);
    br.replaceWith(doc.createTextNode(br.closest('pre') ? '\n' : line ? '; ' : ' '));
  });
}

function wrapLooseText(root, doc) {
  // A wrapper that is not a block itself but holds blocks (<aside>, <details>, <span><p>…) is a plain box.
  for (const el of Array.from(root.querySelectorAll('*')).reverse()) {
    // The label of an opening panel ("Solution") is a line of its own.
    if (el.tagName === 'SUMMARY' && !el.querySelector(BLOCK_SELECTOR)) { rename(el, 'p', doc); continue; }
    if (BLOCK_TAGS.has(el.tagName) || OWN_PLACE.has(el.tagName) || !el.querySelector(BLOCK_SELECTOR)) continue;
    rename(el, 'div', doc);
  }
  // A list inside a box inside a list item belongs to the item; a table inside an item reads as a sentence.
  for (const li of Array.from(root.querySelectorAll('li'))) {
    for (const list of Array.from(li.querySelectorAll('ul, ol, dl'))) {
      if (list.parentElement.closest('li') !== li || list.closest('table')) continue;
      while (list.parentElement !== li) { const box = list.parentElement; box.replaceWith(...box.childNodes); }
    }
    for (const table of Array.from(li.querySelectorAll('table'))) {
      if (table.parentElement.closest('table') || table.closest('li') !== li) continue;
      const rows = Array.from(table.querySelectorAll('tr')).map((r) => Array.from(r.children).map((c) => squash(c.textContent)).filter(Boolean).join(', '));
      rows.unshift(squash((table.querySelector('caption') || {}).textContent));
      table.replaceWith(doc.createTextNode(' ' + rows.filter(Boolean).join('; ') + ' '));
    }
    for (const part of li.querySelectorAll('p, div, h1, h2, h3, h4, h5, h6')) part.appendChild(doc.createTextNode(' '));
  }
  // A glossary whose definitions hold paragraphs or lists of their own is a run of boxes.
  for (const dl of Array.from(root.querySelectorAll('dl')).reverse()) {
    const items = Array.from(dl.children).filter((n) => n.tagName === 'DT' || n.tagName === 'DD');
    if (dl.closest('li') || !items.some(hasBlock)) continue;
    for (const item of items) rename(item, hasBlock(item) ? 'div' : 'p', doc);
    rename(dl, 'div', doc);
  }
  for (const el of [root].concat(Array.from(root.querySelectorAll('div, section, blockquote, center, td, th')))) {
    if (!hasBlock(el) || el.closest('li, p')) continue;
    let run = [];
    const flush = () => {
      const text = run.map((n) => n.textContent).join('');
      // Bare text, or a bold or italic term ("Active immunity" above its definition); not a lone short link.
      const bare = run.some((n) => (n.nodeType === 3 || /^(STRONG|B|EM|I|U|DFN)$/.test(n.tagName)) && /[\p{L}\p{N}]/u.test(n.textContent));
      if (run.length && (bare || (run.length > 1 && count(text) >= 3))) {
        const p = doc.createElement('p');
        run[0].before(p);
        p.append(...run);
      }
      run = [];
    };
    for (const n of Array.from(el.childNodes)) {
      if (n.nodeType === 3 || (n.nodeType === 1 && !BLOCK_TAGS.has(n.tagName))) run.push(n);
      else if (n.nodeType === 1) flush();
    }
    flush();
  }
}

// Where every cell sits once merged cells are spread out, or null when the rows do not line up.
function gridOf(rows) {
  const grid = rows.map(() => []);
  rows.forEach((cells, r) => {
    let c = 0;
    for (const cell of cells) {
      while (grid[r][c]) c++;
      const wide = Math.min(Math.max(1, cell.colSpan || 1), 40);
      const tall = Math.min(Math.max(1, cell.rowSpan || 1), rows.length - r);
      for (let i = 0; i < tall; i++) for (let j = 0; j < wide; j++) grid[r + i][c + j] = { cell, first: !i && !j, below: i > 0 };
      c += wide;
    }
  });
  const isTitle = (row) => new Set(row.filter(Boolean).map((x) => x.cell)).size <= 1;
  const widths = new Map();
  for (const row of grid) if (!isTitle(row)) widths.set(row.length, (widths.get(row.length) || 0) + 1);
  const width = Math.max(0, ...widths.keys());
  const even = widths.size === 1 && grid.every((row) => isTitle(row) || Array.from(row).every(Boolean));
  return { grid, isTitle, width, even };
}

function bold(cell) {
  const text = squash(cell.textContent).length;
  const strong = Array.from(cell.querySelectorAll('strong, b, h1, h2, h3, h4, h5, h6')).filter((n) => !n.parentElement.closest('strong, b'))
    .reduce((n, el) => n + squash(el.textContent).length, 0);
  return text > 0 && strong >= text * 0.9;
}

/** @param collect collectBlocks; @param skip true for a table to leave as it is; @param isCredit true for a media credit paragraph, which is moved after its table. */
function plainTables(root, doc, { collect, isCredit, skip }) {
  for (const table of Array.from(root.querySelectorAll('table'))) {
    if (table.querySelector('table') || (skip && skip(table))) continue;
    if (isCredit) {
      for (const node of Array.from(table.querySelectorAll('td p, td li, th p, th li')).filter(isCredit).reverse()) {
        const p = doc.createElement('p');
        p.append(...node.childNodes);
        node.remove();
        table.after(p);
      }
    }
    const caption = table.querySelector('caption');
    if (caption) {
      const text = squash(caption.textContent);
      if (text) { const p = doc.createElement('p'); p.append(...caption.childNodes); table.before(p); }
      caption.remove();
    }
    const rows = Array.from(table.querySelectorAll('tr')).map((tr) => Array.from(tr.children).filter((c) => /^T[DH]$/.test(c.tagName)));
    const simple = !rows.flat().some((cell) => cell.querySelector('p, div, ul, ol, dl'));
    const wide = Math.max(0, ...rows.map((r) => r.length));
    if (rows.length < 2 || wide < 2 || table.querySelector('pre')) { if (simple) table.classList.add('wikitable'); continue; }
    const out = tableNodes(rows, simple, doc, collect);
    if (out) table.replaceWith(...out);
    else if (simple) table.classList.add('wikitable');
  }
}

function tableNodes(rows, simple, doc, collect) {
  const texts = new Map();
  // A cell's paragraphs and list items as one run of text ("Use open body language; educate yourself").
  const textOf = (cell) => {
    if (!texts.has(cell)) {
      const parts = hasBlock(cell) ? collect(cell, []).map((b) => squash(b.text).replace(/^• /, '')).filter(Boolean) : [squash(cell.textContent)];
      const heading = cell.tagName === 'TH' || bold(cell);
      texts.set(cell, parts.reduce((all, part) => all + (all ? (heading || /[.!?:;,]$/.test(all) ? ' ' : '; ') : '') + part, ''));
    }
    return texts.get(cell);
  };
  const { grid, isTitle, width, even } = gridOf(rows);
  const filled = grid.filter((row) => row.some((x) => x && textOf(x.cell)));
  const head = filled.findIndex((row) => !isTitle(row));
  if (head < 0) return null;
  const headRow = filled[head];
  const headCells = headRow.filter((x) => x && x.first && textOf(x.cell));
  const header = headCells.length > 1 && headCells.length >= headRow.length - 1 - headRow.filter((x) => x && !x.first).length &&
    headCells.every((x) => count(textOf(x.cell)) <= 12 && (x.cell.tagName === 'TH' || !!x.cell.closest('thead') || bold(x.cell)));
  const body = filled.filter((row, r) => !isTitle(row) && !(header && r === head));
  const longRows = body.filter((row) => row.some((x) => x && count(textOf(x.cell)) > LONG_CELL)).length;
  if (longRows * 4 > body.length) return header && even ? labelled(filled, head, textOf, isTitle, doc) : null;

  // Columns with nothing in them (spacers) are left out; blanks elsewhere keep their place when the grid is regular.
  const keep = [];
  const lined = filled.filter((row) => !isTitle(row));
  // A column that only ever continues the cell to its left (every row spans both) is the same column.
  const copy = (c) => c > 0 && lined.every((row) => row[c].cell === row[c - 1].cell);
  for (let c = 0; c < width; c++) if (!even || (!copy(c) && (body.some((row) => textOf(row[c].cell)) || (header && headRow[c].first && textOf(headRow[c].cell))))) keep.push(c);
  const spots = even ? body.flatMap((row) => keep.map((c) => textOf(row[c].cell))) : [];
  const marks = even && spots.length > 0 && spots.filter((t) => !t).length <= spots.length * 0.35 &&
    (header || headRow.filter((x) => textOf(x.cell)).length >= headRow.length - 1);
  const lineOf = (row, r) => {
    if (!even) return Array.from(new Set(row.filter((x) => x && x.first))).map((x) => textOf(x.cell)).filter(Boolean);
    const cells = keep.map((c) => {
      const x = row[c];
      const t = textOf(x.cell);
      if (!t || x.first || r <= head || count(t) <= SHORT_REPEAT) return t;
      return '(same)';
    });
    while (cells.length && !cells[cells.length - 1]) cells.pop();
    return marks ? cells.map((t) => t || BLANK) : cells.filter(Boolean);
  };
  const out = [];
  let lines = [];
  let size = 0;
  const flush = () => {
    if (!lines.length) return;
    const t = doc.createElement('table');
    t.className = 'wikitable';
    for (const cells of lines) {
      const tr = doc.createElement('tr');
      for (const cell of cells) { const td = doc.createElement('td'); td.textContent = cell; tr.appendChild(td); }
      t.appendChild(tr);
    }
    out.push(t);
    lines = [];
    size = 0;
  };
  const headLine = header ? lineOf(headRow, head) : null;
  filled.forEach((row, r) => {
    if (isTitle(row)) {
      const x = row.find(Boolean);
      if (!x.first) return;
      if (count(textOf(x.cell)) > LONG_TITLE || x.cell.querySelector('ul, ol')) { flush(); out.push(boxOf(x.cell, doc)); return; }
    }
    const cells = isTitle(row) ? [textOf(row.find(Boolean).cell)] : lineOf(row, r);
    const w = cells.reduce((n, t) => n + count(t), 0);
    if (size + w > TABLE_WORDS && lines.length > 1) { flush(); if (headLine && r > head) lines.push(headLine); }
    lines.push(cells);
    size += w;
  });
  flush();
  return out;
}

// "Age | Milestone" over long cells: the row's first cell, then "Milestone: …" for each of the others.
function labelled(filled, head, textOf, isTitle, doc) {
  const out = [];
  const box = (cell) => boxOf(cell, doc);
  const say = (text) => { const p = doc.createElement('p'); p.textContent = text; return p; };
  const labels = filled[head].map((x) => textOf(x.cell).replace(/[\s:]+$/, ''));
  filled.forEach((row, r) => {
    if (r === head) return;
    if (isTitle(row)) { const x = row.find(Boolean); if (x.first) out.push(box(x.cell)); return; }
    row.forEach((x, c) => {
      const text = textOf(x.cell);
      if (!text) return;
      if (!x.first) { if (!c && x.below && count(text) <= 12) out.push(say(text)); return; }
      const d = box(x.cell);
      const label = labels[c];
      if (c && label && !text.toLowerCase().startsWith(label.toLowerCase())) {
        const start = Array.from(d.children).find((n) => BLOCK_TAGS.has(n.tagName) && squash(n.textContent));
        if (!hasBlock(d)) d.prepend(doc.createTextNode(label + ': '));
        else if (start && start.tagName === 'P') start.prepend(doc.createTextNode(label + ': '));
        else d.prepend(say(label + ':'));
      }
      out.push(d);
    });
  });
  return out;
}

module.exports = { plainBreaks, wrapLooseText, plainTables };
