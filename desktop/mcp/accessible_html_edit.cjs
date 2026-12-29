'use strict';
// Structure-only edits to an accessible HTML document, for a person who tells an agent what to change ("make that an
// H3", "that picture is decorative", "move this paragraph up"). 2026-11-08.
//
// accessibleHtmlTool(html, mode, payload, DOMParserCtor) is ONE self-contained function with no closure over this
// module: the headless driver sends its source text into a bare browser page, and the tests call it with jsdom's
// DOMParser. Keep it that way (helpers nested inside it, no require, no module-level constants).
//
// It never changes the WORDS of a document. Rewording is not an operation: for a born-digital PDF the printed words
// cannot change, and a reworded paragraph fails the tagged PDF's own byte check. Deleting an element is the only way
// words leave, and the result says how many.
//
//   mode 'outline' payload { kinds?, textContains?, maxItems? } -> { document, items, matching, truncated }
//   mode 'edit'    payload { operations: [...] }                  -> { ok, html?, results, ... }  (all-or-nothing)
function accessibleHtmlTool(html, mode, payload, DOMParserCtor) {
  const Parser = DOMParserCtor || DOMParser;
  const doc = new Parser().parseFromString(String(html), 'text/html');
  const root = doc.documentElement;
  const body = doc.body;
  if (!root || !body) throw new Error('accessible_html_unreadable');

  const words = (s) => { const m = String(s == null ? '' : s).match(/\S+/g); return m ? m.length : 0; };
  // Counted text node by text node, so minified markup ("</p><p>") cannot glue two words together and the count does
  // not depend on the order of the blocks.
  const wordsIn = (node) => { let n = 0; const w = doc.createTreeWalker(node, 4); while (w.nextNode()) n += words(w.currentNode.nodeValue); return n; };
  const textOf = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();
  const clip = (s, n) => { const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
  const tag = (el) => String(el.tagName || '').toUpperCase();
  const isHeading = (el) => /^H[1-6]$/.test(tag(el));
  const levelOf = (el) => Number(tag(el).charAt(1));

  // Ids are positions in document order under <body>: stable for one file, which is why the outline reports the file's
  // sha-256 and the edit tool can check it.
  const all = Array.from(body.querySelectorAll('*'));
  const idByEl = new Map();
  const elById = new Map();
  all.forEach((el, i) => { const id = 'e' + (i + 1); idByEl.set(el, id); elById.set(id, el); });

  const headingSkips = () => {
    const out = [];
    let prev = 0;
    for (const h of Array.from(body.querySelectorAll('h1,h2,h3,h4,h5,h6'))) {
      const l = levelOf(h);
      if (prev && l > prev + 1) out.push({ id: idByEl.get(h) || null, text: clip(textOf(h), 80), from: prev, to: l });
      prev = l;
    }
    return out;
  };

  if (mode === 'outline') {
    const p = payload || {};
    const needle = typeof p.textContains === 'string' && p.textContains.trim() ? p.textContains.trim().toLowerCase() : '';
    const wanted = new Set(Array.isArray(p.kinds) && p.kinds.length ? p.kinds : ['heading', 'image', 'table', 'landmark', 'math', 'svg']);
    if (needle) { wanted.add('heading'); wanted.add('paragraph'); wanted.add('list-item'); wanted.add('math'); wanted.add('svg'); }
    const max = Math.max(1, Math.min(2000, Number(p.maxItems) || 300));
    const LANDMARK = new Set(['MAIN', 'NAV', 'HEADER', 'FOOTER', 'ASIDE', 'FORM']);
    const counts = {};
    const items = [];
    let prevLevel = 0;
    for (const el of all) {
      const t = tag(el);
      let item = null;
      if (isHeading(el)) {
        const l = levelOf(el);
        item = { kind: 'heading', level: l, text: clip(textOf(el), 160) };
        if (prevLevel && l > prevLevel + 1) item.skipsFrom = prevLevel;
        prevLevel = l;
      } else if (t === 'IMG' || (el.getAttribute('role') === 'img' && t !== 'IMG')) {
        if (t === 'IMG') {
          const alt = el.hasAttribute('alt') ? el.getAttribute('alt') : null;
          const src = el.getAttribute('src') || '';
          item = { kind: 'image', alt, decorative: alt === '' || /^(presentation|none)$/.test(el.getAttribute('role') || ''), source: /^data:/i.test(src) ? 'embedded image' : clip(src.split(/[?#]/)[0].split('/').pop(), 60) };
        } else {
          item = { kind: 'image', alt: el.getAttribute('aria-label') || null, decorative: false, source: t.toLowerCase() + ' with role="img"' };
        }
        const fig = el.closest('figure');
        const cap = fig ? fig.querySelector('figcaption') : null;
        if (cap) item.caption = clip(textOf(cap), 100);
      } else if (t === 'MATH') {
        if (!el.parentElement || !el.parentElement.closest('math')) {
          const mathLabel = el.getAttribute('aria-label') || el.getAttribute('alttext') || null;
          item = { kind: 'math', label: mathLabel, text: clip(textOf(el), 160) };
        }
      } else if (t === 'SVG') {
        if (!el.parentElement || !el.parentElement.closest('svg')) {
          const role = String(el.getAttribute('role') || '').trim().toLowerCase();
          const titleEl = el.querySelector('title');
          const svgLabel = el.getAttribute('aria-label') || (titleEl ? clip(textOf(titleEl), 160) : null) || null;
          const decorative = el.getAttribute('aria-hidden') === 'true' || role === 'presentation' || role === 'none';
          item = { kind: 'svg', alt: svgLabel, label: svgLabel, decorative, text: clip(textOf(el), 120) };
        }
      } else if (t === 'TABLE') {
        const rows = Array.from(el.rows || []);
        const cellsOf = (r) => Array.from(r.cells || []);
        const first = rows[0];
        const cols = rows.reduce((m, r) => Math.max(m, cellsOf(r).length), 0);
        const headerRow = !!first && cellsOf(first).length > 0 && cellsOf(first).every((c) => tag(c) === 'TH');
        const rest = rows.slice(headerRow ? 1 : 0);
        const headerColumn = rest.length > 0 && rest.every((r) => cellsOf(r).length > 0 && tag(cellsOf(r)[0]) === 'TH');
        const cap = el.querySelector('caption');
        item = { kind: 'table', rows: rows.length, columns: cols, headerRow, headerColumn, headerCells: el.querySelectorAll('th').length, firstRow: first ? clip(cellsOf(first).map(textOf).join(' | '), 160) : '' };
        if (cap) item.caption = clip(textOf(cap), 100);
      } else if (LANDMARK.has(t) || (t === 'SECTION' && el.getAttribute('aria-label'))) {
        item = { kind: 'landmark', tag: t.toLowerCase(), label: el.getAttribute('aria-label') || '' };
      } else if (t === 'P') {
        item = { kind: 'paragraph', text: clip(textOf(el), 200) };
      } else if (t === 'LI') {
        item = { kind: 'list-item', text: clip(textOf(el), 200) };
      } else if (t === 'UL' || t === 'OL') {
        item = { kind: 'list', ordered: t === 'OL', items: el.children ? Array.from(el.children).filter((c) => tag(c) === 'LI').length : 0, text: clip(textOf(el), 160) };
        if (t === 'OL' && el.hasAttribute('start')) item.start = Number(el.getAttribute('start')) || 1;
      } else if (t === 'A' && el.hasAttribute('href')) {
        item = { kind: 'link', href: clip(el.getAttribute('href'), 120), text: clip(el.getAttribute('aria-label') || textOf(el), 140) };
      } else if (el.hasAttribute('lang')) {
        item = { kind: 'language', tag: t.toLowerCase(), text: clip(textOf(el), 120) };
      }
      if (!item) continue;
      if (el.hasAttribute('lang')) item.lang = el.getAttribute('lang');
      item = Object.assign({ id: idByEl.get(el) }, item);
      // (2026-11-09) internal: the whole text, for matching a PDF comment to its element (pdf_read_annotations)
      if (p.fullText === true) item.full = clip(textOf(el), 5000);
      // (2026-11-09) internal: where a figure's picture was cropped from the page (fractions, origin top-left), so a PDF
      // comment placed on the picture can be matched to it.
      if (p.fullText === true && item.kind === 'image') {
        const fig = el.closest('figure');
        let c = null, n;
        const a1 = fig && fig.getAttribute('data-allo-source-crop'), a2 = fig && fig.getAttribute('data-crop');
        if (a1) { n = a1.trim().split(/ +/).map(Number); if (n.length === 5 && n.every(Number.isFinite)) c = { page: n[0], x0: n[1], y0: n[2], x1: n[3], y1: n[4] }; }
        else if (a2) { try { n = JSON.parse(a2, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { n = null; } if (n && Number.isFinite(n.page) && Number.isFinite(n.x) && Number.isFinite(n.y) && Number.isFinite(n.w) && Number.isFinite(n.h) && Number.isFinite(n.canvasW) && Number.isFinite(n.canvasH) && n.canvasW > 0 && n.canvasH > 0) c = { page: n.page, x0: n.x / n.canvasW, y0: n.y / n.canvasH, x1: (n.x + n.w) / n.canvasW, y1: (n.y + n.h) / n.canvasH }; }
        if (c && Number.isInteger(c.page) && c.page >= 1 && Number.isFinite(c.x0) && Number.isFinite(c.y0) && Number.isFinite(c.x1) && Number.isFinite(c.y1) && c.x1 > c.x0 && c.y1 > c.y0) item.crop = c;
      }
      counts[item.kind] = (counts[item.kind] || 0) + 1;
      if (!(wanted.has(item.kind) || (wanted.has('language') && item.lang) || (wanted.has('svg') && t === 'SVG'))) continue;
      if (needle) {
        const hay = [item.text, item.alt, item.caption, item.firstRow, item.label].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(needle)) continue;
      }
      items.push(item);
    }
    return {
      document: { title: clip(doc.title, 200), lang: root.getAttribute('lang') || null, elements: all.length, counts, headingSkips: headingSkips() },
      items: items.slice(0, max), matching: items.length, truncated: items.length > max,
    };
  }

  if (mode !== 'edit') throw new Error('accessible_html_mode_unknown');

  // ── edit ────────────────────────────────────────────────────────────────────
  const ops = Array.isArray(payload && payload.operations) ? payload.operations : [];
  if (ops.length > 500) throw new Error('at most 500 operations may be sent in one call');
  const results = [];
  const warnings = [];
  let failed = 0;
  let removedWords = 0, addedWords = 0;
  const wordsBefore = wordsIn(body);

  const copyInto = (from, to) => { for (const a of Array.from(from.attributes)) to.setAttribute(a.name, a.value); while (from.firstChild) to.appendChild(from.firstChild); };
  const retag = (el, newTag) => {
    const n = doc.createElement(newTag);
    copyInto(el, n);
    const id = idByEl.get(el);
    el.replaceWith(n);
    if (id) { idByEl.delete(el); idByEl.set(n, id); elById.set(id, n); }
    return n;
  };
  const RTL_LANG_CODES = new Set(['ar', 'arc', 'he', 'iw', 'fa', 'prs', 'ur', 'ps', 'ku', 'ckb', 'sd', 'ug', 'yi', 'dv', 'syr', 'nqo']);
  const isRtlLangCode = (lang) => RTL_LANG_CODES.has(String(lang || '').trim().toLowerCase().split(/[-_]/)[0]);
  const syncDirection = (el, lang) => {
    if (isRtlLangCode(lang)) el.setAttribute('dir', 'rtl');
    else if (/^rtl$/i.test(String(el.getAttribute('dir') || '').trim())) el.setAttribute('dir', 'ltr');
  };
  const setCell = (cell, newTag, scope) => {
    let c = cell;
    if (tag(cell) !== newTag.toUpperCase()) {
      c = doc.createElement(newTag);
      copyInto(cell, c);
      const id = idByEl.get(cell);
      cell.replaceWith(c);
      if (id) { idByEl.delete(cell); idByEl.set(c, id); elById.set(id, c); }
    }
    if (scope) c.setAttribute('scope', scope); else c.removeAttribute('scope');
    return c;
  };
  const kindName = (el) => {
    const t = tag(el);
    if (isHeading(el)) return 'level ' + levelOf(el) + ' heading';
    return ({ P: 'paragraph', LI: 'list item', TABLE: 'table', IMG: 'image', UL: 'list', OL: 'list', DL: 'list', FIGURE: 'figure', BLOCKQUOTE: 'quotation', SECTION: 'section', ARTICLE: 'article', ASIDE: 'aside', NAV: 'navigation', HEADER: 'header', FOOTER: 'footer', DIV: 'block', TR: 'table row', PRE: 'preformatted block' })[t] || t.toLowerCase();
  };
  const label = (el) => { const x = clip(textOf(el), 60); return kindName(el) + (x ? ' "' + x + '"' : ''); };
  const target = (id) => {
    if (typeof id !== 'string' || !/^e\d+$/.test(id)) throw new Error('an element id from outline_accessible_html is needed here (for example "e12")');
    const el = elById.get(id);
    if (!el) throw new Error('there is no element ' + id + ' in this document (ids come from outline_accessible_html on this same file)');
    if (!body.contains(el)) throw new Error('element ' + id + ' was already removed or replaced by an earlier operation in this call');
    return el;
  };
  const BLOCK = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'DL', 'TABLE', 'FIGURE', 'BLOCKQUOTE', 'SECTION', 'ARTICLE', 'ASIDE', 'NAV', 'HEADER', 'FOOTER', 'MAIN', 'DIV', 'PRE', 'HR', 'FORM', 'DETAILS']);

  ops.forEach((op, i) => {
    try {
      if (!op || typeof op !== 'object') throw new Error('each operation must be an object with an "op" name');
      let summary = '';
      let changed = true;
      if (op.op === 'set_heading_level') {
        if (!Number.isInteger(op.level) || op.level < 1 || op.level > 6) throw new Error('"level" must be a whole number from 1 to 6');
        const el = target(op.id);
        if (!(isHeading(el) || tag(el) === 'P')) throw new Error('that is a ' + kindName(el) + ', not a heading or a paragraph. Only headings and paragraphs can be given a heading level');
        if (!textOf(el)) throw new Error('that ' + kindName(el) + ' has no text, so it cannot be a heading');
        if (isHeading(el) && levelOf(el) === op.level) { changed = false; summary = 'The ' + label(el) + ' was already level ' + op.level + ' (no change)'; }
        else {
          const before = isHeading(el) ? 'level ' + levelOf(el) + ' heading' : 'paragraph';
          const n = retag(el, 'h' + op.level);
          if (/^(?:heading|presentation|none)$/i.test(String(n.getAttribute('role') || '').trim())) n.removeAttribute('role');
          n.removeAttribute('aria-level');
          summary = 'Changed the ' + before + ' "' + clip(textOf(n), 60) + '" to a level ' + op.level + ' heading';
        }
      } else if (op.op === 'make_paragraph') {
        const el = target(op.id);
        if (!isHeading(el)) throw new Error('that is a ' + kindName(el) + ', not a heading');
        const n = retag(el, 'p');
        if (/^heading$/i.test(String(n.getAttribute('role') || '').trim())) n.removeAttribute('role');
        n.removeAttribute('aria-level');
        summary = 'Changed the heading "' + clip(textOf(n), 60) + '" into an ordinary paragraph';
      } else if (op.op === 'set_alt_text') {
        const el = target(op.id);
        const dec = op.decorative === true;
        const has = typeof op.alt === 'string';
        if (dec === has) throw new Error('give exactly one of "alt" (the description) or "decorative": true');
        if (has && !op.alt.trim()) throw new Error('"alt" is empty. For a picture that needs no description use "decorative": true');
        if (has && op.alt.length > 500) throw new Error('"alt" is longer than 500 characters. Alternative text should be short; put long descriptions in the page text');
        const t = tag(el);
        if (t === 'IMG') {
          if (dec) {
            el.setAttribute('alt', '');
            el.removeAttribute('aria-label');
            el.removeAttribute('aria-labelledby');
            el.removeAttribute('title');
            summary = 'Marked the image ' + (el.getAttribute('src') && !/^data:/i.test(el.getAttribute('src')) ? '"' + clip(el.getAttribute('src').split(/[?#]/)[0].split('/').pop(), 40) + '" ' : '') + 'as decorative (empty alternative text)';
          } else {
            el.setAttribute('alt', op.alt.trim());
            el.removeAttribute('aria-label');
            el.removeAttribute('aria-labelledby');
            if (/^(?:presentation|none)$/i.test(String(el.getAttribute('role') || '').trim())) el.removeAttribute('role');
            if (String(el.getAttribute('aria-hidden') || '').trim().toLowerCase() === 'true') el.removeAttribute('aria-hidden');
            summary = 'Set the image alternative text to "' + clip(op.alt, 80) + '"';
          }
        } else if (t === 'MATH') {
          if (dec) throw new Error('"decorative" cannot be used on a <math> expression; provide spoken "alt" text instead');
          el.setAttribute('aria-label', op.alt.trim());
          el.setAttribute('alttext', op.alt.trim());
          el.removeAttribute('aria-labelledby');
          if (String(el.getAttribute('aria-hidden') || '').trim().toLowerCase() === 'true') el.removeAttribute('aria-hidden');
          summary = 'Set the spoken label of the math expression to "' + clip(op.alt, 80) + '"';
        } else if (t === 'SVG' || el.getAttribute('role') === 'img') {
          if (dec) throw new Error('"decorative" only works on an <img>; give "alt" for this ' + t.toLowerCase() + (el.getAttribute('role') === 'img' ? ' with role="img"' : ''));
          if (t === 'SVG' && el.getAttribute('role') !== 'img') el.setAttribute('role', 'img');
          el.setAttribute('aria-label', op.alt.trim());
          el.removeAttribute('aria-labelledby');
          if (String(el.getAttribute('aria-hidden') || '').trim().toLowerCase() === 'true') el.removeAttribute('aria-hidden');
          summary = 'Set the label of the ' + t.toLowerCase() + ' image to "' + clip(op.alt, 80) + '"';
        } else throw new Error('that is a ' + kindName(el) + ', not an image');
        if (has && op.alt.trim().length > 150) warnings.push('Operation ' + (i + 1) + ': the alternative text is ' + op.alt.trim().length + ' characters; under about 150 reads better.');
      } else if (op.op === 'set_table_header') {
        const el = target(op.id);
        if (tag(el) !== 'TABLE') throw new Error('that is a ' + kindName(el) + ', not a table');
        const fr = op.first_row;
        const fc = op.first_column;
        if (typeof fr !== 'boolean' && typeof fc !== 'boolean') throw new Error('give "first_row" and/or "first_column" as true or false');
        if (fr !== undefined && typeof fr !== 'boolean') throw new Error('"first_row" must be true or false');
        if (fc !== undefined && typeof fc !== 'boolean') throw new Error('"first_column" must be true or false');
        const rows = Array.from(el.rows || []);
        if (!rows.length) throw new Error('the table has no rows');
        const said = [];
        if (typeof fr === 'boolean') {
          Array.from(rows[0].cells).forEach((c) => setCell(c, fr ? 'th' : 'td', fr ? ((parseInt(c.getAttribute('colspan') || '1', 10) || 1) > 1 ? 'colgroup' : 'col') : null));
          const firstRowEl = rows[0];
          const firstParent = firstRowEl.parentElement;
          const firstParentTag = firstParent ? tag(firstParent) : '';
          if (fr) {
            if (firstParentTag !== 'THEAD') {
              let thead = Array.from(el.children || []).find((c) => tag(c) === 'THEAD');
              if (!thead) {
                thead = doc.createElement('thead');
                let anchor = el.firstElementChild;
                while (anchor && (tag(anchor) === 'CAPTION' || tag(anchor) === 'COLGROUP')) anchor = anchor.nextElementSibling;
                if (anchor) el.insertBefore(thead, anchor);
                else el.appendChild(thead);
              }
              thead.insertBefore(firstRowEl, thead.firstChild);
              if (firstParent && firstParent !== el && !firstParent.children.length) firstParent.remove();
            }
          } else if (firstParentTag === 'THEAD') {
            let tbody = Array.from(el.children || []).find((c) => tag(c) === 'TBODY');
            if (!tbody) {
              tbody = doc.createElement('tbody');
              firstParent.after(tbody);
            }
            const beforeNode = tbody.firstChild;
            for (const headRow of Array.from(firstParent.children)) {
              tbody.insertBefore(headRow, beforeNode);
            }
            if (!firstParent.children.length) firstParent.remove();
          }
          said.push(fr ? 'the first row as column headers' : 'the first row as ordinary cells');
        }
        if (typeof fc === 'boolean') {
          const head = Array.from(rows[0].cells);
          const headRow = head.length > 0 && head.every((c) => tag(c) === 'TH');
          rows.forEach((r, ri) => { if (ri === 0 && headRow) return; const c = r.cells[0]; if (c) setCell(c, fc ? 'th' : 'td', fc ? ((parseInt(c.getAttribute('rowspan') || '1', 10) || 1) > 1 ? 'rowgroup' : 'row') : null); });
          said.push(fc ? 'the first column as row headers' : 'the first column as ordinary cells');
        }
        summary = 'Marked ' + said.join(' and ') + ' in the table (' + rows.length + ' rows)';
        if (el.querySelector('[colspan],[rowspan]')) warnings.push('Operation ' + (i + 1) + ': this table has merged cells, so check that each header still reads correctly for the cells under it.');
      } else if (op.op === 'set_language') {
        if (typeof op.lang !== 'string' || !/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8}){0,3}$/.test(op.lang)) throw new Error('"lang" must be a language code such as "en", "es" or "pt-BR"');
        if (op.id === undefined) { root.setAttribute('lang', op.lang); syncDirection(root, op.lang); summary = 'Set the language of the whole document to ' + op.lang; }
        else { const el = target(op.id); el.setAttribute('lang', op.lang); syncDirection(el, op.lang); summary = 'Set the language of the ' + label(el) + ' to ' + op.lang; }
      } else if (op.op === 'move_element') {
        const el = target(op.id);
        const hasB = typeof op.before_id === 'string';
        const hasA = typeof op.after_id === 'string';
        if (hasB === hasA) throw new Error('give exactly one of "before_id" or "after_id"');
        const ref = target(hasB ? op.before_id : op.after_id);
        if (el === ref || el.contains(ref)) throw new Error('an element cannot be moved next to itself or into its own contents');
        const te = tag(el);
        const tr = tag(ref);
        if (te === 'MAIN' || el.querySelector('main')) throw new Error('the main landmark cannot be moved');
        if (te === 'LI' && tr === 'LI' && el.parentElement !== ref.parentElement) throw new Error('a list item can only be moved next to another item in the same list');
        if (te === 'TR' && tr === 'TR' && el.closest('table') !== ref.closest('table')) throw new Error('a table row can only be moved next to another row in the same table');
        if (BLOCK.has(te) && BLOCK.has(tr) && (tr === 'MAIN' || Boolean(el.closest('main')) !== Boolean(ref.closest('main')))) throw new Error('blocks cannot be moved across the main landmark boundary');
        const compatible = (te === 'LI' && tr === 'LI') || (te === 'TR' && tr === 'TR') || (BLOCK.has(te) && BLOCK.has(tr));
        if (!compatible) throw new Error('only whole blocks can be moved (paragraphs, headings, lists, tables, figures, sections), and a list item or table row only next to another list item or row');
        const was = label(el);
        const refName = label(ref);
        if (hasB) ref.before(el); else ref.after(el);
        summary = 'Moved the ' + was + ' to just ' + (hasB ? 'before' : 'after') + ' the ' + refName;
      } else if (op.op === 'delete_element') {
        const el = target(op.id);
        if (tag(el) === 'MAIN' || el.querySelector('main')) throw new Error('the main landmark cannot be deleted');
        const w = wordsIn(el);
        if (w > 400 && op.allow_large !== true) throw new Error('that ' + kindName(el) + ' holds ' + w + ' words. Check it is the right element, then repeat the operation with "allow_large": true');
        const was = label(el);
        removedWords += w;
        el.remove();
        summary = 'Removed the ' + was + ' (' + w + ' word' + (w === 1 ? '' : 's') + ')';
      } else if (op.op === 'set_table_caption') {
        // (2026-11-09) The one place words are ADDED: a caption names the table for a screen reader. Hidden visually unless
        // "visible" is true, as the pipeline's own captions are, and counted in words.added.
        const el = target(op.id);
        if (tag(el) !== 'TABLE') throw new Error('that is a ' + kindName(el) + ', not a table');
        if (typeof op.text !== 'string' || !op.text.trim()) throw new Error('"text" (the caption) is needed');
        if (op.text.length > 300) throw new Error('"text" is longer than 300 characters. A caption is a short title for the table');
        if (op.visible !== undefined && typeof op.visible !== 'boolean') throw new Error('"visible" must be true or false');
        let cap = Array.from(el.children).find((c) => tag(c) === 'CAPTION');
        const had = cap ? textOf(cap) : '';
        if (cap) removedWords += wordsIn(cap); else { cap = doc.createElement('caption'); el.insertBefore(cap, el.firstChild); }
        cap.textContent = op.text.replace(/\s+/g, ' ').trim();
        if (op.visible === true) { cap.classList.remove('sr-only'); if (!cap.getAttribute('class')) cap.removeAttribute('class'); } else cap.classList.add('sr-only');
        addedWords += wordsIn(cap);
        summary = (had ? 'Changed the table caption from "' + clip(had, 60) + '" to "' : 'Gave the table the caption "') + clip(op.text, 80) + '"' + (op.visible === true ? '' : ' (read by screen readers, not shown)');
      } else if (op.op === 'set_title') {
        if (typeof op.text !== 'string' || !op.text.trim()) throw new Error('"text" (the document title) is needed');
        if (op.text.length > 200) throw new Error('"text" is longer than 200 characters');
        let head = doc.head;
        if (!head) { head = doc.createElement('head'); root.insertBefore(head, root.firstChild); }
        let t = head.querySelector('title');
        const had = t ? textOf(t) : '';
        if (!t) { t = doc.createElement('title'); head.appendChild(t); }
        const next = op.text.replace(/\s+/g, ' ').trim();
        if (had === next) { changed = false; summary = 'The document title was already "' + clip(next, 80) + '" (no change)'; }
        else { t.textContent = next; summary = 'Set the document title to "' + clip(next, 80) + '"' + (had ? ' (it was "' + clip(had, 60) + '")' : ''); }
      } else if (op.op === 'make_list') {
        if (!Array.isArray(op.ids) || op.ids.length < 1 || op.ids.length > 200) throw new Error('"ids" must list 1 to 200 paragraph ids, in order');
        if (op.ordered !== undefined && typeof op.ordered !== 'boolean') throw new Error('"ordered" must be true or false');
        if (op.strip_markers !== undefined && typeof op.strip_markers !== 'boolean') throw new Error('"strip_markers" must be true or false');
        const els = op.ids.map(target);
        els.forEach((el, k) => {
          if (tag(el) !== 'P') throw new Error('element ' + op.ids[k] + ' is a ' + kindName(el) + '; only paragraphs can become list items');
          if (k > 0 && els[k - 1].nextElementSibling !== el) throw new Error('the paragraphs must follow one another directly, in the order given (' + op.ids[k - 1] + ' is not followed by ' + op.ids[k] + ')');
        });
        const list = doc.createElement(op.ordered === true ? 'ol' : 'ul');
        els[0].before(list);
        const marker = /^\s*(?:[•●○▪◦‣⁃·*–—-]|\(?\d{1,3}[.)]|\(?[A-Za-z][.)])\s+/;
        const numStartRe = /^\s*\(?(\d{1,3})[.)]\s+/;
        let stripped = 0;
        els.forEach((el, idx) => {
          if (op.strip_markers === true) {
            const walker = doc.createTreeWalker(el, 4);
            let first = walker.nextNode();
            while (first && !String(first.nodeValue || '').trim()) first = walker.nextNode();
            if (first && marker.test(first.nodeValue)) {
              if (idx === 0 && op.ordered === true) {
                const nm = numStartRe.exec(first.nodeValue);
                const startNum = nm ? parseInt(nm[1], 10) : NaN;
                if (Number.isSafeInteger(startNum) && startNum > 1) list.setAttribute('start', String(startNum));
              }
              const before = words(first.nodeValue); first.nodeValue = first.nodeValue.replace(marker, ''); stripped += before - words(first.nodeValue);
            }
          }
          const li = retag(el, 'li');
          list.appendChild(li);
        });
        removedWords += stripped;
        summary = 'Made ' + els.length + ' paragraph' + (els.length === 1 ? '' : 's') + ' into ' + (op.ordered === true ? 'a numbered' : 'a bulleted') + ' list, starting "' + clip(textOf(list.firstElementChild), 50) + '"'
          + (stripped ? ' (' + stripped + ' typed bullet or number marker' + (stripped === 1 ? '' : 's') + ' removed)' : '');
      } else if (op.op === 'list_to_paragraphs') {
        const el = target(op.id);
        if (!/^(?:UL|OL)$/.test(tag(el))) throw new Error('that is a ' + kindName(el) + ', not a list');
        const lis = Array.from(el.children);
        if (!lis.length || lis.some((c) => tag(c) !== 'LI')) throw new Error('that list has something other than list items directly inside it');
        if (lis.some((li) => li.querySelector('ul,ol,table,p,h1,h2,h3,h4,h5,h6,div,figure,blockquote,section,article,aside,main,header,footer,nav,details,fieldset,address,pre,dl,hr,form'))) throw new Error('an item of that list holds another list, a table or a block; only a simple list can become paragraphs');
        const firstText = clip(textOf(lis[0]), 50);
        lis.forEach((li) => { el.before(retag(li, 'p')); });
        el.remove();
        summary = 'Changed a list of ' + lis.length + ' item' + (lis.length === 1 ? '' : 's') + ' into ' + (lis.length === 1 ? 'a paragraph' : 'paragraphs') + ', starting "' + firstText + '"';
      } else if (op.op === 'set_landmark') {
        const allowedLandmarks = new Set(['main', 'nav', 'header', 'footer', 'aside', 'section']);
        const lm = typeof op.landmark === 'string' ? op.landmark.trim().toLowerCase() : '';
        if (!allowedLandmarks.has(lm)) throw new Error('"landmark" must be one of: main, nav, header, footer, aside, section');
        const el = target(op.id);
        if (!/^(?:DIV|SECTION|ARTICLE|ASIDE|NAV|HEADER|FOOTER|MAIN)$/.test(tag(el))) throw new Error('that is a ' + kindName(el) + ', not a container block that can become a landmark');
        if (tag(el) === 'MAIN' && lm !== 'main') throw new Error('the main landmark cannot be demoted away from main');
        if (lm === 'main' && tag(el) !== 'MAIN' && body.querySelector('main')) throw new Error('this document already has a <main> landmark');
        if (lm === 'main' && el.parentElement && el.parentElement.closest('nav,aside,header,footer,form,article,section')) throw new Error('a <main> landmark cannot be nested inside nav, aside, header, footer, form, article, or section');
        const hasLabelArg = typeof op.label === 'string';
        const trimmedLabel = hasLabelArg ? op.label.replace(/\s+/g, ' ').trim() : '';
        if (hasLabelArg && trimmedLabel.length > 160) throw new Error('"label" must be 160 characters or fewer');
        const effectiveLabel = hasLabelArg ? trimmedLabel : (el.getAttribute('aria-label') || '').trim();
        if (lm === 'section' && !effectiveLabel && !el.getAttribute('aria-labelledby')) throw new Error('a "section" landmark requires a non-empty "label" (or existing aria-labelledby) so screen readers announce it as a region');
        const prevTag = tag(el).toLowerCase();
        const n = prevTag === lm ? el : retag(el, lm);
        if (/^(?:presentation|none|region|navigation|banner|contentinfo|complementary|main)$/i.test(String(n.getAttribute('role') || '').trim())) n.removeAttribute('role');
        if (hasLabelArg) {
          if (trimmedLabel) n.setAttribute('aria-label', trimmedLabel);
          else n.removeAttribute('aria-label');
        }
        if ((lm === 'header' || lm === 'footer') && n.parentElement && n.parentElement.closest('main,article,section,aside,nav')) {
          warnings.push('Operation ' + (i + 1) + ': <' + lm + '> sits inside a sectioning/main container, so screen readers treat it as section-scoped rather than a top-level banner/contentinfo landmark.');
        }
        summary = (prevTag === lm ? 'Updated <' + lm + '> landmark' : 'Changed <' + prevTag + '> to <' + lm + '> landmark') + (trimmedLabel ? ' labeled "' + clip(trimmedLabel, 60) + '"' : '');
      } else if (op.op === 'set_dir') {
        const d = typeof op.dir === 'string' ? op.dir.trim().toLowerCase() : '';
        if (!/^(?:ltr|rtl|auto|none)$/.test(d)) throw new Error('"dir" must be one of: ltr, rtl, auto, none');
        const el = op.id === undefined ? root : target(op.id);
        const before = (el.getAttribute('dir') || '').trim().toLowerCase() || 'none';
        if (before === d) { changed = false; summary = 'Direction was already ' + d + ' (no change)'; }
        else {
          if (d === 'none') el.removeAttribute('dir');
          else el.setAttribute('dir', d);
          summary = (op.id === undefined ? 'Set document direction' : 'Set direction of the ' + label(el)) + ' to ' + (d === 'none' ? 'inherited (removed dir)' : '"' + d + '"');
        }
      } else if (op.op === 'set_list_start') {
        const el = target(op.id);
        if (tag(el) !== 'OL') throw new Error('that is a ' + kindName(el) + ', not an ordered list (<ol>)');
        const hasStart = op.start !== undefined;
        const hasType = op.list_type !== undefined;
        if (!hasStart && !hasType) throw new Error('give "start" (integer >= 1) and/or "list_type" (1, a, A, i, I)');
        const parts = [];
        if (hasStart) {
          if (!Number.isInteger(op.start) || op.start < 1 || op.start > 10000) throw new Error('"start" must be a whole number from 1 to 10000');
          if (op.start === 1) el.removeAttribute('start');
          else el.setAttribute('start', String(op.start));
          parts.push('start=' + op.start);
        }
        if (hasType) {
          if (typeof op.list_type !== 'string' || !/^[1aAiI]$/.test(op.list_type)) throw new Error('"list_type" must be one of: 1, a, A, i, I');
          el.setAttribute('type', op.list_type);
          parts.push('type="' + op.list_type + '"');
        }
        summary = 'Updated ordered list (' + parts.join(', ') + ')';
      } else if (op.op === 'set_link_attributes') {
        const el = target(op.id);
        if (tag(el) !== 'A') throw new Error('that is a ' + kindName(el) + ', not a link (<a>)');
        const hasLabel = typeof op.aria_label === 'string';
        const hasHref = typeof op.href === 'string';
        if (!hasLabel && !hasHref) throw new Error('give "aria_label" and/or "href"');
        const parts = [];
        if (hasLabel) {
          const al = op.aria_label.replace(/\s+/g, ' ').trim();
          if (al.length > 200) throw new Error('"aria_label" must be 200 characters or fewer');
          if (al) {
            el.setAttribute('aria-label', al);
            parts.push('aria-label="' + clip(al, 60) + '"');
          } else {
            el.removeAttribute('aria-label');
            parts.push('removed aria-label');
          }
        }
        if (hasHref) {
          const rawHref = op.href.trim();
          if (!rawHref || rawHref.length > 1000 || /[\x00-\x1f\x7f]/.test(rawHref)) throw new Error('"href" must be a non-empty valid URL');
          const compact = rawHref.replace(/\s+/g, '');
          if (!/^(?:https?:|mailto:|tel:|#|\/(?![/\\])|\.)/i.test(compact)) throw new Error('"href" uses a disallowed scheme; allow only https:, http:, mailto:, tel:, #anchor, or relative paths');
          el.setAttribute('href', rawHref);
          parts.push('href updated');
        }
        summary = 'Updated link "' + clip(textOf(el), 50) + '" (' + parts.join(', ') + ')';
      } else if (op.op === 'build_table_headers_ids') {
        const el = target(op.id);
        if (tag(el) !== 'TABLE') throw new Error('that is a ' + kindName(el) + ', not a table');
        const ownRows = Array.from(el.querySelectorAll('tr')).filter((r) => r.closest('table') === el);
        if (!ownRows.length) throw new Error('the table has no rows');
        const usedIds = new Set(Array.from(body.querySelectorAll('[id]')).map((n) => n.getAttribute('id')).filter(Boolean));
        const grid = [];
        const basePrefix = (el.getAttribute('id') || idByEl.get(el) || 'tbl').replace(/[^a-zA-Z0-9_-]/g, '');
        const colHeaders = new Map();
        const rowHeaders = new Map();
        let headersNamed = 0;
        let cellsWired = 0;
        for (let r = 0; r < ownRows.length; r += 1) {
          if (!grid[r]) grid[r] = [];
          let c = 0;
          const cells = Array.from(ownRows[r].children).filter((ch) => /^(?:TH|TD)$/.test(tag(ch)));
          const rowHasTd = cells.some((ch) => tag(ch) === 'TD');
          for (const cell of cells) {
            while (grid[r][c]) c += 1;
            const cs = Math.max(1, Math.min(40, parseInt(cell.getAttribute('colspan') || '1', 10) || 1));
            const rs = Math.max(1, Math.min(500, parseInt(cell.getAttribute('rowspan') || '1', 10) || 1));
            const inHead = Boolean(cell.parentElement && cell.parentElement.parentElement && tag(cell.parentElement.parentElement) === 'THEAD');
            const isTh = tag(cell) === 'TH';
            if (isTh) {
              let hid = (cell.getAttribute('id') || '').trim();
              if (!hid) {
                hid = basePrefix + '_h_' + r + '_' + c;
                let seq = 2;
                while (usedIds.has(hid)) hid = basePrefix + '_h_' + r + '_' + c + '_' + (seq++);
                cell.setAttribute('id', hid);
                usedIds.add(hid);
                headersNamed += 1;
              }
              const rawScope = String(cell.getAttribute('scope') || '').trim().toLowerCase();
              const isRowHdr = !inHead && c === 0 && (rawScope === 'row' || rawScope === 'rowgroup' || (rawScope !== 'col' && rawScope !== 'colgroup' && (cs === 1 || rowHasTd)));
              if (!cell.getAttribute('scope')) {
                if (isRowHdr) cell.setAttribute('scope', rs > 1 ? 'rowgroup' : 'row');
                else cell.setAttribute('scope', cs > 1 ? 'colgroup' : 'col');
              }
              for (let dc = 0; dc < cs; dc += 1) {
                if (!isRowHdr) {
                  if (!colHeaders.has(c + dc)) colHeaders.set(c + dc, []);
                  colHeaders.get(c + dc).push({ row: r, id: hid });
                }
              }
              for (let dr = 0; dr < rs; dr += 1) {
                if (isRowHdr) {
                  if (!rowHeaders.has(r + dr)) rowHeaders.set(r + dr, []);
                  rowHeaders.get(r + dr).push({ col: c, id: hid });
                }
              }
            }
            for (let dr = 0; dr < rs; dr += 1) {
              if (!grid[r + dr]) grid[r + dr] = [];
              for (let dc = 0; dc < cs; dc += 1) grid[r + dr][c + dc] = { cell, r, c, cs, rs, isTh };
            }
            c += cs;
          }
        }
        // Second pass: wire explicit headers="id1 id2 ..." on every TD cell (WCAG 1.3.1 H43)
        const seenTd = new Set();
        for (let r = 0; r < grid.length; r += 1) {
          const rowArr = grid[r] || [];
          for (let c = 0; c < rowArr.length; c += 1) {
            const slot = rowArr[c];
            if (!slot || slot.isTh || seenTd.has(slot.cell)) continue;
            seenTd.add(slot.cell);
            const refs = [];
            for (let dc = 0; dc < slot.cs; dc += 1) {
              const chList = colHeaders.get(slot.c + dc) || [];
              for (const h of chList) {
                if (h.row < slot.r && refs.indexOf(h.id) === -1) refs.push(h.id);
              }
            }
            for (let dr = 0; dr < slot.rs; dr += 1) {
              const rhList = rowHeaders.get(slot.r + dr) || [];
              for (const h of rhList) {
                if (h.col < slot.c && refs.indexOf(h.id) === -1) refs.push(h.id);
              }
            }
            if (refs.length) {
              slot.cell.setAttribute('headers', refs.join(' '));
              cellsWired += 1;
            }
          }
        }
        summary = 'Wired WCAG H43 table header associations (' + headersNamed + ' header id(s) assigned, ' + cellsWired + ' data cell(s) linked)';
      } else if (op.op === 'wrap_wide_table') {
        const el = target(op.id);
        if (tag(el) !== 'TABLE') throw new Error('that is a ' + kindName(el) + ', not a table');
        const cap = Array.from(el.children || []).find((c) => tag(c) === 'CAPTION');
        const rawLabel = typeof op.label === 'string' && op.label.trim()
          ? op.label.replace(/\s+/g, ' ').trim()
          : (cap ? textOf(cap) : 'Scrollable table');
        if (rawLabel.length > 160) throw new Error('"label" must be 160 characters or fewer');
        const parent = el.parentElement;
        if (parent && tag(parent) === 'DIV' && parent.getAttribute('role') === 'region' && parent.hasAttribute('tabindex')) {
          if (typeof op.label === 'string' && op.label.trim()) {
            parent.setAttribute('aria-label', rawLabel);
            summary = 'Updated scrollable table region label to "' + clip(rawLabel, 60) + '"';
          } else {
            changed = false;
            summary = 'Table is already inside a keyboard-focusable scroll region (no change)';
          }
        } else {
          const wrap = doc.createElement('div');
          wrap.setAttribute('role', 'region');
          wrap.setAttribute('tabindex', '0');
          wrap.setAttribute('aria-label', rawLabel);
          wrap.setAttribute('style', 'overflow-x:auto;max-width:100%');
          el.before(wrap);
          wrap.appendChild(el);
          summary = 'Wrapped table in a keyboard-focusable scroll region labeled "' + clip(rawLabel, 60) + '"';
        }
      } else if (op.op === 'set_semantic_role') {
        const sem = typeof op.semantic === 'string' ? op.semantic.trim().toLowerCase() : '';
        if (!/^(?:blockquote|callout|footnote|endnote|div|p)$/.test(sem)) throw new Error('"semantic" must be one of: blockquote, callout, footnote, endnote, div, p');
        const el = target(op.id);
        if (!/^(?:P|DIV|ASIDE|BLOCKQUOTE|SECTION)$/.test(tag(el))) throw new Error('that is a ' + kindName(el) + '; only p, div, aside, blockquote, or section can change semantic block type');
        if (sem === 'p' && el.querySelector('ul,ol,table,p,h1,h2,h3,h4,h5,h6,div,figure,blockquote,section,article,aside,main,header,footer,nav,details,fieldset,address,pre,dl,hr,form')) {
          throw new Error('cannot convert to <p> because it contains block-level elements');
        }
        const targetTag = sem === 'blockquote' ? 'blockquote' : ((sem === 'callout' || sem === 'footnote' || sem === 'endnote') ? 'aside' : sem);
        const n = tag(el).toLowerCase() === targetTag ? el : retag(el, targetTag);
        if (sem === 'footnote') {
          n.setAttribute('role', 'doc-footnote');
        } else if (sem === 'endnote') {
          n.setAttribute('role', 'doc-endnote');
        } else {
          if (/^doc-(?:footnote|endnote)$/i.test(String(n.getAttribute('role') || '').trim())) n.removeAttribute('role');
          if (sem === 'callout') {
            const lbl = typeof op.label === 'string' && op.label.trim() ? op.label.replace(/\s+/g, ' ').trim() : '';
            if (lbl.length > 160) throw new Error('"label" must be 160 characters or fewer');
            if (lbl) n.setAttribute('aria-label', lbl);
            else if (!n.getAttribute('aria-label') && !n.getAttribute('aria-labelledby')) n.setAttribute('aria-label', 'Note');
          } else if ((sem === 'div' || sem === 'p') && String(n.getAttribute('aria-label') || '').trim() === 'Note') {
            n.removeAttribute('aria-label');
          }
        }
        summary = 'Changed block to semantic ' + sem + (n.getAttribute('aria-label') ? ' labeled "' + clip(n.getAttribute('aria-label'), 50) + '"' : '');
      } else {
        throw new Error('unknown operation "' + String(op.op) + '"');
      }
      results.push({ index: i + 1, op: op.op, id: typeof op.id === 'string' ? op.id : null, ok: true, changed, summary });
    } catch (e) {
      failed++;
      results.push({ index: i + 1, op: op && typeof op.op === 'string' ? op.op : null, id: op && typeof op.id === 'string' ? op.id : null, ok: false, error: String((e && e.message) || e) });
    }
  });

  if (failed) return { ok: false, results, applied: 0, failed };
  const wordsAfter = wordsIn(body);
  // The safety net behind "never changes the words": only delete_element may take words away, and nothing adds any.
  if (wordsAfter !== wordsBefore - removedWords + addedWords) throw new Error('accessible_html_text_changed: the edit would have changed the document text (' + wordsBefore + ' words before, ' + wordsAfter + ' after, ' + removedWords + ' removed on purpose). Nothing was written');
  return {
    ok: true, html: '<!DOCTYPE html>\n' + root.outerHTML + '\n', results, applied: results.filter((r) => r.changed).length, failed: 0,
    words: { before: wordsBefore, after: wordsAfter, removed: removedWords, ...(addedWords ? { added: addedWords } : {}) }, headingSkips: headingSkips(), warnings,
  };
}

/**
 * Deterministically stitch 2..64 remediated HTML sections (e.g., page_range slices)
 * into a single WCAG 2.2 AA HTML document with:
 *   - Unified <head>, deduplicated safe <style> blocks, single <nav class="skip-nav"><a class="skip-link">, single <main>
 *   - Global ID collision remapping (preserving intra-part href="#...", headers, for, aria-labelledby/describedby)
 *   - Continuous heading hierarchy (exactly one <h1>; duplicate title H1s removed; distinct H1s demoted to H2 with relative child shift)
 *   - Unified <nav class="allo-toc" aria-label="Table of contents">
 *   - Multi-page repeating thead { display: table-header-group; } + tfoot { display: table-row-group; }
 *   - Per-table CSS named page `@page wide { size: letter landscape; margin: 0.45in; }` for 8+ col tables
 *   - Fail-closed active-content rejection and word-preservation invariant
 *
 * Self-contained pure function (zero closures over module scope) so the headless driver can
 * execute it directly inside Chromium's page context and Vitest can call it with jsdom's DOMParser.
 */
function stitchRemediatedHtmlSections(parts, opts, DOMParserCtor) {
  const Parser = DOMParserCtor || (typeof DOMParser !== 'undefined' ? DOMParser : null);
  if (!Parser) throw new Error('stitch_dom_parser_unavailable');
  if (!Array.isArray(parts) || parts.length < 2 || parts.length > 64) {
    throw new Error('stitch_requires_2_to_64_parts');
  }
  const o = opts || {};
  const wideMinCols = Math.max(6, Math.min(20, Math.floor(Number(o.wideTableMinCols) || 8)));
  const includeToc = o.includeToc !== false;
  const tocMinHeadings = Math.max(1, Math.floor(Number(o.tocMinHeadings) || 4));
  const ACTIVE_TAG_RE = /<(?:script|iframe|object|embed|base)\b/i;
  const ACTIVE_URL_RE = /^(?:javascript:|vbscript:|data:\s*(?:text\/html|image\/svg\+xml))/i;
  const IDREF_SINGLE = ['for'];
  const IDREF_LIST = ['headers', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns'];
  const RTL_CODES = new Set(['ar', 'arc', 'he', 'iw', 'fa', 'prs', 'ur', 'ps', 'ku', 'ckb', 'sd', 'ug', 'yi', 'dv', 'syr', 'nqo']);

  const normalizeText = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const countWords = (node) => {
    let n = 0;
    const w = node.ownerDocument.createTreeWalker(node, 4);
    while (w.nextNode()) {
      const m = String(w.currentNode.nodeValue || '').match(/\S+/g);
      if (m) n += m.length;
    }
    return n;
  };
  const slugify = (text, fallback) => {
    const base = normalizeText(text).toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
    return base || fallback;
  };
  const computeTableCols = (tableEl) => {
    let maxCols = 0;
    const occupied = [];
    const rows = Array.from(tableEl.querySelectorAll('tr')).filter((r) => r.closest('table') === tableEl);
    for (let r = 0; r < rows.length; r += 1) {
      if (!occupied[r]) occupied[r] = [];
      let colCursor = 0;
      const cells = rows[r].children;
      for (let c = 0; c < cells.length; c += 1) {
        const tn = String(cells[c].tagName || '').toUpperCase();
        if (tn !== 'TH' && tn !== 'TD') continue;
        while (occupied[r][colCursor]) colCursor += 1;
        const cs = Math.max(1, Math.min(40, parseInt(cells[c].getAttribute('colspan') || '1', 10) || 1));
        const rs = Math.max(1, Math.min(40, parseInt(cells[c].getAttribute('rowspan') || '1', 10) || 1));
        for (let dr = 0; dr < rs; dr += 1) {
          const rr = r + dr;
          if (!occupied[rr]) occupied[rr] = [];
          for (let dc = 0; dc < cs; dc += 1) occupied[rr][colCursor + dc] = true;
        }
        colCursor += cs;
      }
      if (occupied[r].length > maxCols) maxCols = occupied[r].length;
    }
    return maxCols;
  };

  // Parse & fail-closed validate every part
  const parsedParts = parts.map((entry, idx) => {
    const rawHtml = typeof entry === 'string' ? entry : (entry && typeof entry.html === 'string' ? entry.html : '');
    if (!rawHtml.trim()) throw new Error('stitch_part_empty: part ' + (idx + 1));
    if (ACTIVE_TAG_RE.test(rawHtml)) throw new Error('stitch_active_html_blocked: part ' + (idx + 1));
    const doc = new Parser().parseFromString(rawHtml, 'text/html');
    if (!doc || !doc.body) throw new Error('stitch_part_unreadable: part ' + (idx + 1));
    // Fail-closed check for meta refresh, inline event handlers, srcdoc, or active URL schemes
    for (const el of Array.from(doc.querySelectorAll('*'))) {
      if (String(el.tagName || '').toUpperCase() === 'META' && /^refresh$/i.test(String(el.getAttribute('http-equiv') || '').trim())) {
        throw new Error('stitch_active_meta_refresh_blocked: part ' + (idx + 1));
      }
      for (const attr of Array.from(el.attributes || [])) {
        const an = attr.name.toLowerCase();
        if (/^on[a-z]+$/.test(an) || an === 'srcdoc') throw new Error('stitch_active_handler_blocked: part ' + (idx + 1));
        if (an === 'href' || an === 'src' || an === 'poster' || an === 'action' || an === 'formaction' || an === 'xlink:href') {
          const v = String(attr.value || '').replace(/[\u0000-\u0020]+/g, '');
          if (ACTIVE_URL_RE.test(v)) throw new Error('stitch_active_url_blocked: part ' + (idx + 1));
        }
      }
    }
    return {
      index: idx,
      doc,
      pageRange: (entry && typeof entry === 'object' && typeof entry.pageRange === 'string') ? entry.pageRange.trim() : '',
      label: (entry && typeof entry === 'object' && typeof entry.label === 'string') ? entry.label.trim() : '',
    };
  });

  const firstDoc = parsedParts[0].doc;
  const rawLang = String(o.lang || firstDoc.documentElement.getAttribute('lang') || 'en').trim();
  const lang = /^[a-z]{2,3}(?:-[a-z0-9]{1,8})*$/i.test(rawLang) ? rawLang : 'en';
  const dir = o.dir === 'rtl' || o.dir === 'ltr'
    ? o.dir
    : (String(firstDoc.documentElement.getAttribute('dir') || '').toLowerCase() === 'rtl' || RTL_CODES.has(lang.toLowerCase().split(/[-_]/)[0]) ? 'rtl' : 'ltr');

  const cleanSliceTitle = (t) => normalizeText(t)
    .replace(/\s*[\(\[—–-]\s*(?:pages?\s*\d+(?:\s*[-–]\s*\d+)?|part\s*\d+(?:\s*of\s*\d+)?)\s*[\)\]]?\s*$/i, '')
    .trim();
  const firstH1 = firstDoc.body.querySelector('h1');
  const docTitle = normalizeText(o.title)
    || cleanSliceTitle(firstDoc.title)
    || (firstH1 ? cleanSliceTitle(firstH1.textContent) : '')
    || 'Accessible Document';

  // Assemble clean output document
  const outDoc = new Parser().parseFromString(
    '<!DOCTYPE html><html lang="' + lang + '"' + (dir === 'rtl' ? ' dir="rtl"' : '') + '>'
    + '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<title></title></head><body></body></html>',
    'text/html',
  );
  outDoc.title = docTitle;

  // Deduplicate safe <style> blocks across parts (strip conflicting global landscape @page rules)
  const seenCss = new Set();
  for (const part of parsedParts) {
    for (const st of Array.from(part.doc.querySelectorAll('style'))) {
      let css = String(st.textContent || '').trim();
      if (!css || /@import\b/i.test(css) || /url\(\s*["']?(?!data:|#)/i.test(css)) continue;
      if (st.hasAttribute('data-allo-wide-table-print') || st.hasAttribute('data-allo-stitched-print')) continue;
      css = css.replace(/@page\s*\{[^}]*landscape[^}]*\}/gi, '');
      const key = css.replace(/\s+/g, ' ').trim();
      if (!key || seenCss.has(key)) continue;
      seenCss.add(key);
      const styleEl = outDoc.createElement('style');
      styleEl.textContent = css;
      outDoc.head.appendChild(styleEl);
    }
  }

  // Skip link (wrapped in <nav class="skip-nav"> landmark) + single <main id="main-content">
  const skipNav = outDoc.createElement('nav');
  skipNav.setAttribute('class', 'skip-nav');
  skipNav.setAttribute('aria-label', 'Skip link');
  const skip = outDoc.createElement('a');
  skip.setAttribute('href', '#main-content');
  skip.setAttribute('class', 'skip-link');
  skip.textContent = 'Skip to main content';
  skipNav.appendChild(skip);
  outDoc.body.appendChild(skipNav);

  // Preserve Part 1's top-level <header> and last part's top-level <footer> if outside <main>
  const firstTopHeader = Array.from(firstDoc.body.children).find((el) => String(el.tagName).toUpperCase() === 'HEADER');
  const lastDoc = parsedParts[parsedParts.length - 1].doc;
  const lastTopFooter = Array.from(lastDoc.body.children).reverse().find((el) => String(el.tagName).toUpperCase() === 'FOOTER');

  const usedIds = new Set(['main-content', 'toc-heading', 'allo-toc']);
  let idsRemapped = 0;
  let duplicateHeadingsRemoved = 0;
  let wordsBefore = 0;
  let removedChromeWords = 0;

  const remapFragmentIds = (container, partNum) => {
    const idMap = new Map();
    for (const el of Array.from(container.querySelectorAll('[id]'))) {
      const oldId = el.getAttribute('id');
      if (!oldId) continue;
      let nextId = oldId;
      if (usedIds.has(nextId)) {
        nextId = oldId + '-p' + partNum;
        let suffix = 2;
        while (usedIds.has(nextId)) { nextId = oldId + '-p' + partNum + '-' + (suffix++); }
        el.setAttribute('id', nextId);
        idMap.set(oldId, nextId);
        idsRemapped += 1;
      }
      usedIds.add(nextId);
    }
    if (!idMap.size) return;
    // Rewrite intra-section fragment links and ARIA / table / label IDREFS
    for (const el of Array.from(container.querySelectorAll('*'))) {
      const href = el.getAttribute('href');
      if (href && href.charAt(0) === '#' && idMap.has(href.slice(1))) {
        el.setAttribute('href', '#' + idMap.get(href.slice(1)));
      }
      for (const a of IDREF_SINGLE) {
        const val = el.getAttribute(a);
        if (val && idMap.has(val)) el.setAttribute(a, idMap.get(val));
      }
      for (const a of IDREF_LIST) {
        const val = el.getAttribute(a);
        if (!val) continue;
        const toks = val.trim().split(/\s+/);
        let changed = false;
        const mapped = toks.map((t) => {
          if (idMap.has(t)) { changed = true; return idMap.get(t); }
          return t;
        });
        if (changed) el.setAttribute(a, mapped.join(' '));
      }
    }
  };

  if (firstTopHeader) {
    const hdrClone = outDoc.importNode(firstTopHeader, true);
    remapFragmentIds(hdrClone, 1);
    outDoc.body.appendChild(hdrClone);
  }

  const main = outDoc.createElement('main');
  main.setAttribute('id', 'main-content');
  main.setAttribute('tabindex', '-1');
  outDoc.body.appendChild(main);

  // Track primary H1 text for duplicate-title dedupe in Parts 2..N
  let primaryH1Norm = firstH1 ? normalizeText(firstH1.textContent).toLowerCase() : docTitle.toLowerCase();
  let havePrimaryH1 = false;

  for (const part of parsedParts) {
    const srcRoot = part.doc.body.querySelector('main') || part.doc.body;
    const section = outDoc.createElement('section');
    section.setAttribute('class', 'allo-stitched-section');
    section.setAttribute('data-allo-section-index', String(part.index + 1));
    if (part.pageRange) section.setAttribute('data-allo-page-range', part.pageRange);

    for (const child of Array.from(srcRoot.childNodes)) {
      if (child.nodeType === 1) {
        const tn = String(child.tagName || '').toUpperCase();
        // Drop duplicate skip links (both legacy bare <a class="skip-link"> and <nav class="skip-nav"> wrappers), top-level headers/footers when fallback srcRoot === body, and per-slice auto TOCs
        if (tn === 'A' && /\bskip-link\b/i.test(child.getAttribute('class') || '')) continue;
        if (tn === 'NAV' && (/\bskip-nav\b/i.test(child.getAttribute('class') || '') || (child.children && child.children.length === 1 && child.querySelector && child.querySelector('a.skip-link')))) continue;
        if (srcRoot === part.doc.body && (tn === 'HEADER' || tn === 'FOOTER')) continue;
        if (tn === 'NAV' && (/\ballo-toc\b/i.test(child.getAttribute('class') || '') || /table of contents/i.test(child.getAttribute('aria-label') || ''))) {
          removedChromeWords += countWords(child);
          continue;
        }
      }
      section.appendChild(outDoc.importNode(child, true));
    }

    wordsBefore += countWords(section);
    remapFragmentIds(section, part.index + 1);

    // Heading normalization: single H1 across the stitched document
    const partHeadings = Array.from(section.querySelectorAll('h1,h2,h3,h4,h5,h6'));
    const hasPartH1 = partHeadings.some((h) => String(h.tagName).toUpperCase() === 'H1');
    if (part.index === 0) {
      for (const h of partHeadings) {
        if (String(h.tagName).toUpperCase() === 'H1') {
          if (!havePrimaryH1) {
            havePrimaryH1 = true;
            primaryH1Norm = normalizeText(h.textContent).toLowerCase();
          } else {
            const h2 = outDoc.createElement('h2');
            for (const a of Array.from(h.attributes)) h2.setAttribute(a.name, a.value);
            while (h.firstChild) h2.appendChild(h.firstChild);
            h.replaceWith(h2);
          }
        }
      }
    } else if (hasPartH1) {
      let shiftAllByOne = false;
      for (const h of partHeadings) {
        if (String(h.tagName).toUpperCase() === 'H1') {
          const norm = cleanSliceTitle(h.textContent).toLowerCase();
          if (norm && (norm === primaryH1Norm || norm === docTitle.toLowerCase())) {
            removedChromeWords += countWords(h);
            h.remove();
            duplicateHeadingsRemoved += 1;
          } else {
            shiftAllByOne = true;
          }
        }
      }
      if (shiftAllByOne) {
        for (const h of Array.from(section.querySelectorAll('h1,h2,h3,h4,h5,h6'))) {
          const lvl = parseInt(String(h.tagName).slice(1), 10);
          const nextLvl = Math.min(6, lvl + 1);
          if (nextLvl !== lvl) {
            const nh = outDoc.createElement('h' + nextLvl);
            for (const a of Array.from(h.attributes)) nh.setAttribute(a.name, a.value);
            while (h.firstChild) nh.appendChild(h.firstChild);
            h.replaceWith(nh);
          }
        }
      }
    }
    main.appendChild(section);
  }

  // Ensure a top-level H1 exists if Part 1 lacked one
  if (!havePrimaryH1 && !outDoc.body.querySelector('h1')) {
    const h1 = outDoc.createElement('h1');
    h1.setAttribute('id', 'doc-title');
    h1.textContent = docTitle;
    main.insertBefore(h1, main.firstChild);
  }

  // Prevent skipped heading levels globally (h2 -> h4 clamped to h3) & assign continuous heading IDs
  const allHeadings = Array.from(main.querySelectorAll('h1,h2,h3,h4,h5,h6'));
  let prevLevel = 1;
  const tocItems = [];
  for (let i = 0; i < allHeadings.length; i += 1) {
    let h = allHeadings[i];
    let lvl = parseInt(String(h.tagName).slice(1), 10);
    if (i > 0 && lvl > prevLevel + 1) {
      lvl = prevLevel + 1;
      const nh = outDoc.createElement('h' + lvl);
      for (const a of Array.from(h.attributes)) nh.setAttribute(a.name, a.value);
      while (h.firstChild) nh.appendChild(h.firstChild);
      h.replaceWith(nh);
      h = nh;
    }
    prevLevel = lvl;
    let hid = h.getAttribute('id');
    if (!hid) {
      const base = 'sec-' + (i + 1) + '-' + slugify(h.textContent, 'heading');
      hid = base;
      let k = 2;
      while (usedIds.has(hid)) { hid = base + '-' + (k++); }
      h.setAttribute('id', hid);
      usedIds.add(hid);
    }
    if (lvl === 2 || lvl === 3) {
      tocItems.push({ level: lvl, id: hid, text: normalizeText(h.textContent) });
    }
  }

  // Build unified <nav aria-label="Table of contents"> (skip self-referential "Table of Contents"
  // heading entries and skip duplicate injection when the document already opens with a TOC heading).
  let tocInserted = 0;
  const firstTocHeadingIsExistingToc = tocItems.length > 0 && /^table\s+of\s+contents$/i.test(tocItems[0].text);
  const filteredTocItems = tocItems.filter((it) => !/^table\s+of\s+contents$/i.test(it.text));
  if (includeToc && filteredTocItems.length >= tocMinHeadings && (!firstTocHeadingIsExistingToc || o.forceToc === true)) {
    const nav = outDoc.createElement('nav');
    nav.setAttribute('id', 'allo-toc');
    nav.setAttribute('class', 'allo-toc');
    nav.setAttribute('aria-label', 'Table of contents');
    const tocH2 = outDoc.createElement('h2');
    tocH2.setAttribute('id', 'toc-heading');
    tocH2.textContent = 'Table of Contents';
    nav.appendChild(tocH2);
    const ol = outDoc.createElement('ol');
    let currentH2Li = null;
    let currentSubOl = null;
    for (const item of filteredTocItems.slice(0, 250)) {
      const li = outDoc.createElement('li');
      const a = outDoc.createElement('a');
      a.setAttribute('href', '#' + item.id);
      a.textContent = item.text;
      li.appendChild(a);
      if (item.level === 2 || !currentH2Li) {
        ol.appendChild(li);
        currentH2Li = li;
        currentSubOl = null;
      } else {
        if (!currentSubOl) {
          currentSubOl = outDoc.createElement('ol');
          currentH2Li.appendChild(currentSubOl);
        }
        currentSubOl.appendChild(li);
      }
      tocInserted += 1;
    }
    nav.appendChild(ol);
    const firstH1InMain = main.querySelector('h1');
    if (firstH1InMain && firstH1InMain.parentNode === main) {
      main.insertBefore(nav, firstH1InMain.nextSibling);
    } else {
      main.insertBefore(nav, main.firstChild);
    }
  }

  // Optional: merge consecutive split tables across chunk boundaries when chunk N ends with
  // a <table> and chunk N+1 immediately starts with a <table> having identical header cells
  // and column count (common in 30-130p budget books, Form 990s, and allergen matrices).
  let splitTablesMerged = 0;
  if (o.mergeSplitTables === true) {
    const sections = Array.from(main.children).filter((el) => el && el.classList && el.classList.contains('allo-stitched-section'));
    const getHeaderRows = (tbl) => {
      const directThead = Array.from(tbl.children).find((c) => String(c.tagName).toUpperCase() === 'THEAD');
      if (directThead) {
        const theadRows = Array.from(directThead.children).filter((c) => String(c.tagName).toUpperCase() === 'TR');
        if (theadRows.length && theadRows.every((tr) => {
          const cells = Array.from(tr.children).filter((c) => /^(?:TH|TD)$/i.test(c.tagName));
          return cells.length > 0 && cells.every((c) => String(c.tagName).toUpperCase() === 'TH');
        })) {
          return theadRows;
        }
      }
      const firstTr = Array.from(tbl.querySelectorAll('tr')).find((r) => r.closest('table') === tbl);
      if (!firstTr) return [];
      const cells = Array.from(firstTr.children).filter((c) => /^(?:TH|TD)$/i.test(c.tagName));
      if (cells.length > 0 && cells.every((c) => String(c.tagName).toUpperCase() === 'TH')) return [firstTr];
      return [];
    };
    const getHeaderSignature = (tbl) => {
      const headerRows = getHeaderRows(tbl);
      if (!headerRows.length) return '';
      return headerRows.map((tr) => {
        const cells = Array.from(tr.children).filter((c) => /^(?:TH|TD)$/i.test(c.tagName));
        return cells.map((c) => String(c.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase()).join('\u0001');
      }).join('\u0002');
    };
    const lastMeaningfulElement = (container) => {
      const kids = Array.from(container.children).filter((el) => {
        const tag = String(el.tagName || '').toUpperCase();
        return tag !== 'STYLE' && tag !== 'SCRIPT';
      });
      return kids.length ? kids[kids.length - 1] : null;
    };
    const firstMeaningfulElement = (container) => {
      const kids = Array.from(container.children).filter((el) => {
        const tag = String(el.tagName || '').toUpperCase();
        return tag !== 'STYLE' && tag !== 'SCRIPT';
      });
      return kids.length ? kids[0] : null;
    };
    const unwrapTableCandidate = (el) => {
      if (!el) return { table: null, wrapper: null };
      if (String(el.tagName || '').toUpperCase() === 'TABLE') return { table: el, wrapper: null };
      if (String(el.tagName || '').toUpperCase() === 'DIV') {
        const cls = String(el.getAttribute && el.getAttribute('class') || '');
        const role = String(el.getAttribute && el.getAttribute('role') || '').toLowerCase();
        if (/\btable-wrap\b/i.test(cls) || role === 'region') {
          const kids = Array.from(el.children || []).filter((c) => {
            const t = String(c.tagName || '').toUpperCase();
            return t !== 'STYLE' && t !== 'SCRIPT';
          });
          if (kids.length === 1 && String(kids[0].tagName || '').toUpperCase() === 'TABLE') {
            return { table: kids[0], wrapper: el };
          }
        }
      }
      return { table: null, wrapper: null };
    };
    for (let si = 1; si < sections.length; si += 1) {
      let prevLastEl = null;
      for (let pj = si - 1; pj >= 0; pj -= 1) {
        const cand = lastMeaningfulElement(sections[pj]);
        if (cand) { prevLastEl = cand; break; }
      }
      const curSec = sections[si];
      const curFirstEl = firstMeaningfulElement(curSec);
      const prevUnwrapped = unwrapTableCandidate(prevLastEl);
      const curUnwrapped = unwrapTableCandidate(curFirstEl);
      const prevLast = prevUnwrapped.table;
      const curFirst = curUnwrapped.table;
      if (!prevLast || !curFirst) continue;
      const sigPrev = getHeaderSignature(prevLast);
      const sigCur = getHeaderSignature(curFirst);
      if (!sigPrev || sigPrev !== sigCur) continue;
      if (computeTableCols(prevLast) !== computeTableCols(curFirst)) continue;
      // Ensure target has a <tbody> to receive the continued data rows
      let targetTbody = Array.from(prevLast.children).find((c) => String(c.tagName).toUpperCase() === 'TBODY');
      if (!targetTbody) {
        targetTbody = outDoc.createElement('tbody');
        const prevHeaderSet = new Set(getHeaderRows(prevLast));
        const directRows = Array.from(prevLast.children).filter((c) => String(c.tagName).toUpperCase() === 'TR');
        for (const r of directRows) {
          if (prevHeaderSet.has(r)) continue;
          targetTbody.appendChild(r);
        }
        prevLast.appendChild(targetTbody);
      }
      const curHeaderRows = getHeaderRows(curFirst);
      const curHeaderSet = new Set(curHeaderRows);
      const repeatedHeaderWords = curHeaderRows.reduce((sum, r) => sum + countWords(r), 0);
      const tfootRows = Array.from(curFirst.querySelectorAll('tfoot > tr')).filter((r) => r.closest('table') === curFirst);
      const tfootRowSet = new Set(tfootRows);
      const allCurRows = Array.from(curFirst.querySelectorAll('tr')).filter((r) => r.closest('table') === curFirst);
      for (const row of allCurRows) {
        if (curHeaderSet.has(row) || tfootRowSet.has(row)) continue;
        targetTbody.appendChild(row);
      }
      if (tfootRows.length) {
        let targetTfoot = Array.from(prevLast.children).find((c) => String(c.tagName).toUpperCase() === 'TFOOT');
        if (!targetTfoot) {
          targetTfoot = outDoc.createElement('tfoot');
          prevLast.appendChild(targetTfoot);
        }
        for (const fr of tfootRows) targetTfoot.appendChild(fr);
      }
      removedChromeWords += repeatedHeaderWords;
      const removeTarget = curUnwrapped.wrapper || curFirst;
      if (removeTarget.parentNode) removeTarget.parentNode.removeChild(removeTarget);
      splitTablesMerged += 1;
    }
  }

  // Scan ALL tables across the full stitched document: normalize <thead>, assign missing <th> scope,
  // & tag 8+ col wide tables for @page wide.
  const tables = Array.from(main.querySelectorAll('table'));
  let wideTablesTagged = 0;
  let maxTableCols = 0;
  let tableHeaderScopesAdded = 0;
  for (const tbl of tables) {
    const firstTr = tbl.querySelector('tr');
    if (firstTr && firstTr.parentElement && String(firstTr.parentElement.tagName).toUpperCase() !== 'THEAD') {
      const cells = Array.from(firstTr.children).filter((c) => /^(?:TH|TD)$/i.test(c.tagName));
      if (cells.length > 0 && cells.every((c) => String(c.tagName).toUpperCase() === 'TH')) {
        const thead = outDoc.createElement('thead');
        let anchor = tbl.firstElementChild;
        while (anchor && /^(?:CAPTION|COLGROUP)$/i.test(anchor.tagName)) anchor = anchor.nextElementSibling;
        if (anchor) tbl.insertBefore(thead, anchor); else tbl.appendChild(thead);
        thead.appendChild(firstTr);
      }
    }
    const allTrs = Array.from(tbl.querySelectorAll('tr')).filter((tr) => tr.closest('table') === tbl);
    for (let trIdx = 0; trIdx < allTrs.length; trIdx += 1) {
      const tr = allTrs[trIdx];
      const parentTag = tr.parentElement ? String(tr.parentElement.tagName).toUpperCase() : '';
      const inThead = parentTag === 'THEAD';
      const inTfoot = parentTag === 'TFOOT';
      const rowCells = Array.from(tr.children).filter((c) => /^(?:TH|TD)$/i.test(c.tagName));
      const hasTd = rowCells.some((c) => String(c.tagName).toUpperCase() === 'TD');
      for (const cell of rowCells) {
        if (String(cell.tagName).toUpperCase() !== 'TH') continue;
        if (cell.hasAttribute('scope') || cell.hasAttribute('headers')) continue;
        const cs = parseInt(cell.getAttribute('colspan') || '1', 10) || 1;
        const rs = parseInt(cell.getAttribute('rowspan') || '1', 10) || 1;
        const scope = (inThead || (!inTfoot && trIdx === 0 && !hasTd)) ? (cs > 1 ? 'colgroup' : 'col') : (rs > 1 ? 'rowgroup' : 'row');
        cell.setAttribute('scope', scope);
        tableHeaderScopesAdded += 1;
      }
    }
    const cols = computeTableCols(tbl);
    if (cols > maxTableCols) maxTableCols = cols;
    if (cols >= wideMinCols) {
      tbl.classList.add('allo-wide-table');
      tbl.setAttribute('data-allo-cols', String(cols));
      if (!tbl.parentElement || !tbl.parentElement.classList.contains('allo-wide-table-wrap')) {
        const wrap = outDoc.createElement('div');
        wrap.setAttribute('class', 'allo-wide-table-wrap');
        tbl.parentNode.insertBefore(wrap, tbl);
        wrap.appendChild(tbl);
      }
      wideTablesTagged += 1;
    }
  }

  // Inject unified print + responsive screen CSS
  const printStyle = outDoc.createElement('style');
  printStyle.setAttribute('data-allo-stitched-print', '1');
  if (wideTablesTagged > 0) printStyle.setAttribute('data-allo-wide-table-print', '1');
  const wideFontPt = maxTableCols >= 12 ? '6.5pt' : (maxTableCols >= 9 ? '7.5pt' : '8.5pt');
  printStyle.textContent = [
    '@page { size: letter portrait; margin: 0.6in; }',
    '@page wide { size: letter landscape; margin: 0.45in; }',
    '.skip-link { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }',
    '.skip-link:focus { position: fixed; top: 8px; inset-inline-start: 8px; width: auto; height: auto; margin: 0; padding: 8px 14px; overflow: visible; clip: auto; background: #0f172a; color: #ffffff; z-index: 9999; border-radius: 4px; }',
    '@media screen { .allo-wide-table-wrap { overflow-x: auto; max-width: 100%; } }',
    '@media print {',
    '  .skip-nav, .skip-link { display: none !important; }',
    '  body { max-width: none !important; padding: 0 !important; }',
    '  main, section, .allo-wide-table-wrap { overflow: visible !important; max-width: none !important; }',
    '  .allo-toc { break-after: page; page-break-after: always; }',
    '  h1, h2, h3, h4, h5, h6 { break-after: avoid; page-break-after: avoid; }',
    '  table { width: 100%; border-collapse: collapse; }',
    '  thead { display: table-header-group; }',
    '  tfoot { display: table-row-group; }',
    '  tr, figure { break-inside: avoid; page-break-inside: avoid; }',
    '  .allo-wide-table-wrap, table.allo-wide-table { page: wide; }',
    '  .allo-wide-table-wrap table, table.allo-wide-table { table-layout: fixed !important; font-size: ' + wideFontPt + ' !important; width: 100% !important; }',
    '  .allo-wide-table-wrap th, .allo-wide-table-wrap td, table.allo-wide-table th, table.allo-wide-table td { padding: 2px 3px !important; overflow-wrap: anywhere !important; word-break: break-word !important; }',
    '}',
  ].join('\n');
  outDoc.head.appendChild(printStyle);

  if (lastTopFooter && lastTopFooter !== firstTopHeader) {
    const ftrClone = outDoc.importNode(lastTopFooter, true);
    remapFragmentIds(ftrClone, parsedParts.length);
    outDoc.body.appendChild(ftrClone);
  }

  // Auto-tag unmarked inline Arabic/Persian/Urdu/Hebrew RTL blocks on stitched multilingual documents
  let rtlBlocksTagged = 0;
  if (o.autoTagRtl !== false) {
    const docRootLang = String(outDoc.documentElement.getAttribute('lang') || '').trim().toLowerCase().split(/[-_]/)[0];
    const inferRtlLang = (text, heCount, totalRtl) => {
      if (heCount > totalRtl / 2) return 'he';
      if (docRootLang === 'ur' || /[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(text)) return 'ur';
      if (docRootLang === 'fa' || docRootLang === 'prs' || /[\u067E\u0686\u0698\u06AF\u06A9\u06CC]/.test(text)) return 'fa';
      return 'ar';
    };
    const rtlBlockCandidates = Array.from(main.querySelectorAll('p, li, td, th, blockquote, figcaption, section, article, div'));
    for (const el of rtlBlockCandidates) {
      if (el.closest('[dir="rtl"]')) continue;
      const directText = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.nodeValue || '')
        .join(' ');
      const rtlChars = (directText.match(/[\u0600-\u06FF\u0590-\u05FF]/g) || []).length;
      if (rtlChars >= 6) {
        const heChars = (directText.match(/[\u0590-\u05FF]/g) || []).length;
        el.setAttribute('dir', 'rtl');
        if (!el.hasAttribute('lang')) el.setAttribute('lang', inferRtlLang(directText, heChars, rtlChars));
        rtlBlocksTagged += 1;
      }
    }
  }

  // Word-preservation verification (excluding newly generated TOC)
  const tocEl = outDoc.getElementById('allo-toc');
  const tocWords = tocEl ? countWords(tocEl) : 0;
  const wordsAfter = countWords(main) - tocWords;
  if (wordsAfter + removedChromeWords < Math.floor(wordsBefore * 0.99)) {
    throw new Error('stitch_word_loss_guard: wordsBefore=' + wordsBefore + ', wordsAfter=' + wordsAfter);
  }

  return {
    ok: true,
    html: '<!DOCTYPE html>\n' + outDoc.documentElement.outerHTML + '\n',
    stats: {
      partsStitched: parsedParts.length,
      headingsCount: allHeadings.length,
      tocEntries: tocInserted,
      idsRemapped,
      duplicateHeadingsRemoved,
      tablesTotal: tables.length,
      wideTablesTagged,
      maxTableCols,
      tableHeaderScopesAdded,
      splitTablesMerged,
      rtlBlocksTagged,
      wordsBefore,
      wordsAfter,
    },
  };
}

/**
 * Zero-rewording deterministic HTML accessibility polish pass:
 *   1. Tags unmarked inline Arabic/Hebrew RTL blocks with dir="rtl" and lang="ar"|"he" (WCAG 3.1.2)
 *   2. Deduplicates duplicate id attributes while preserving the first #anchor target (WCAG 4.1.1)
 *   3. Wraps plain-text US phone numbers (tel:) and email addresses (mailto:) outside links/code/math/svg
 *   4. Optionally normalizes skipped heading levels (e.g. H1 -> H4 becomes H2) without changing any words
 */
function polishAccessibleHtml(html, opts, DOMParserCtor) {
  const o = opts || {};
  const Parser = DOMParserCtor || (typeof DOMParser === 'function' ? DOMParser : null);
  if (!Parser) throw new Error('polishAccessibleHtml requires DOMParser.');
  const doc = new Parser().parseFromString(String(html || ''), 'text/html');
  const body = doc && doc.body;
  if (!doc || !doc.documentElement || !body) throw new Error('accessible_html_unreadable');

  const stats = {
    rtlBlocksTagged: 0,
    duplicateIdsFixed: 0,
    phoneLinksAdded: 0,
    emailLinksAdded: 0,
    headingSkipsFixed: 0,
    pseudoBulletListsNormalized: 0,
    ghostSpacerColumnsRemoved: 0,
    pageHeadingChromeStripped: 0,
  };

  // 1. Deduplicate duplicate id attributes (preserve first target so existing #anchors stay valid)
  if (o.deduplicateIds !== false) {
    const seenIds = new Set();
    for (const el of Array.from(doc.querySelectorAll('[id]'))) {
      const rawId = String(el.getAttribute('id') || '').trim();
      if (!rawId) continue;
      if (!seenIds.has(rawId)) {
        seenIds.add(rawId);
        continue;
      }
      let suffix = 2;
      let nextId = `${rawId}-${suffix}`;
      while (seenIds.has(nextId)) {
        suffix += 1;
        nextId = `${rawId}-${suffix}`;
      }
      el.setAttribute('id', nextId);
      seenIds.add(nextId);
      stats.duplicateIdsFixed += 1;
    }
  }

  const ALLO_CHROME_ANCESTOR = [
    '[data-allo-udl-bar]',
    '[data-allo-udl-mask]',
    '#allo-udl-mask',
    '[data-allo-low-vision-bar]',
    '#allo-lv-bar',
    '[data-allo-karaoke]',
    '[data-allo-nocost-qa]',
    '[data-allo-advisory-banner]',
    '[data-allo-review-chrome]',
    '[data-allo-review-banner]',
    '[data-allo-framing-banner]',
    '[data-allo-hotspot-overlay]',
    '[data-allo-lang-switcher]',
    '[data-allo-bilingual-review]',
    '[data-allo-bi-en-pane]',
    '.allo-translation-draft-banner',
    '.allo-advisory-banner',
    '.allo-qa-banner',
    '.allo-review-banner',
    '.allo-draft-banner',
  ].join(', ');

  // 2. Auto-tag unmarked inline Arabic/Persian/Urdu/Hebrew RTL blocks
  if (o.autoTagRtl !== false) {
    const docRootLang = String(doc.documentElement.getAttribute('lang') || '').trim().toLowerCase().split(/[-_]/)[0];
    const inferRtlLang = (text, heCount, totalRtl) => {
      if (heCount > totalRtl / 2) return 'he';
      if (docRootLang === 'ur' || /[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(text)) return 'ur';
      if (docRootLang === 'fa' || docRootLang === 'prs' || /[\u067E\u0686\u0698\u06AF\u06A9\u06CC]/.test(text)) return 'fa';
      return 'ar';
    };
    const candidates = Array.from(body.querySelectorAll('p, li, td, th, blockquote, figcaption, section, article, div'));
    for (const el of candidates) {
      if (el.closest('[dir="rtl"]') || el.closest(ALLO_CHROME_ANCESTOR)) continue;
      const directText = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.nodeValue || '')
        .join(' ');
      const rtlChars = (directText.match(/[\u0600-\u06FF\u0590-\u05FF]/g) || []).length;
      if (rtlChars >= 6) {
        const heChars = (directText.match(/[\u0590-\u05FF]/g) || []).length;
        el.setAttribute('dir', 'rtl');
        if (!el.hasAttribute('lang')) el.setAttribute('lang', inferRtlLang(directText, heChars, rtlChars));
        stats.rtlBlocksTagged += 1;
      }
    }
  }

  // 3. Auto-link plain-text phone numbers and emails in prose text nodes
  if (o.autoLinkContacts !== false) {
    const SKIP_ANCESTOR = 'a, button, summary, label, code, pre, script, style, textarea, math, svg, title, option, ' + ALLO_CHROME_ANCESTOR;
    const CONTACT_RE = /\b([A-Za-z0-9][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,})\b|(?<!\d)((?:\+1[-.\s]?)?(?:\(\d{3}\)\s*|\b\d{3}[-.])\d{3}[-.]\d{4})(?!\d)/g;
    const textNodes = [];
    const walker = doc.createTreeWalker(body, 4);
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    for (const node of textNodes) {
      const parent = node.parentElement;
      if (!parent || parent.closest(SKIP_ANCESTOR)) continue;
      const val = String(node.nodeValue || '');
      CONTACT_RE.lastIndex = 0;
      if (!CONTACT_RE.test(val)) continue;
      CONTACT_RE.lastIndex = 0;
      const frag = doc.createDocumentFragment();
      let lastIdx = 0;
      let match;
      let touched = false;
      while ((match = CONTACT_RE.exec(val)) !== null) {
        if (match.index > lastIdx) frag.appendChild(doc.createTextNode(val.slice(lastIdx, match.index)));
        const a = doc.createElement('a');
        if (match[1]) {
          a.setAttribute('href', 'mailto:' + match[1]);
          a.textContent = match[1];
          stats.emailLinksAdded += 1;
        } else {
          const digits = match[2].replace(/\D/g, '');
          const normalized = digits.length === 10 ? `+1${digits}` : `+${digits}`;
          a.setAttribute('href', 'tel:' + normalized);
          a.textContent = match[2];
          stats.phoneLinksAdded += 1;
        }
        frag.appendChild(a);
        lastIdx = match.index + match[0].length;
        touched = true;
      }
      if (touched) {
        if (lastIdx < val.length) frag.appendChild(doc.createTextNode(val.slice(lastIdx)));
        parent.replaceChild(frag, node);
      }
    }
  }

  // 4. Optional heading-skip normalization (H1 -> H4 => H2)
  if (o.normalizeHeadingSkips === true) {
    let prevLevel = 0;
    for (const h of Array.from(body.querySelectorAll('h1, h2, h3, h4, h5, h6'))) {
      const cur = Number(String(h.tagName).charAt(1));
      if (prevLevel > 0 && cur > prevLevel + 1) {
        const nextLevel = Math.min(6, prevLevel + 1);
        const replacement = doc.createElement('h' + nextLevel);
        for (const attr of Array.from(h.attributes)) replacement.setAttribute(attr.name, attr.value);
        while (h.firstChild) replacement.appendChild(h.firstChild);
        h.parentNode.replaceChild(replacement, h);
        stats.headingSkipsFixed += 1;
        prevLevel = nextLevel;
      } else {
        prevLevel = cur;
      }
    }
  }

  // 5. Optional DOM-backed pseudo-bullet <p> -> <ul><li> normalization (WCAG 1.3.1)
  if (o.normalizePseudoBullets === true) {
    const PSEUDO_BULLET_START_RE = /^\s*(?:[\u2022\u2023\u25AA\u25AB\u25CF\u25CB\u25A0\u25A1\u25E6\u2219\u00B7\u27A2\u2713\u2714]|-(?=\s+[A-Za-z0-9]))\s+/;
    const isBulletP = (el) => {
      if (!el || String(el.tagName || '').toUpperCase() !== 'P') return false;
      if (el.closest(ALLO_CHROME_ANCESTOR)) return false;
      return PSEUDO_BULLET_START_RE.test(String(el.textContent || ''));
    };
    const allPs = Array.from(body.querySelectorAll('p'));
    const visited = new Set();
    for (const p of allPs) {
      if (visited.has(p) || !p.parentNode || !isBulletP(p)) continue;
      const run = [p];
      let cur = p.nextElementSibling;
      while (cur && isBulletP(cur)) {
        run.push(cur);
        cur = cur.nextElementSibling;
      }
      for (const r of run) visited.add(r);
      if (run.length < 2) continue;
      const ul = doc.createElement('ul');
      for (const itemP of run) {
        const li = doc.createElement('li');
        while (itemP.firstChild) li.appendChild(itemP.firstChild);
        // Strip leading bullet marker from the first non-empty text node inside <li>
        const w = doc.createTreeWalker(li, 4);
        let tn;
        while ((tn = w.nextNode())) {
          if (tn.nodeValue && /\S/.test(tn.nodeValue)) {
            tn.nodeValue = tn.nodeValue.replace(PSEUDO_BULLET_START_RE, '');
            break;
          }
        }
        ul.appendChild(li);
      }
      p.parentNode.insertBefore(ul, p);
      for (const itemP of run) {
        if (itemP.parentNode) itemP.parentNode.removeChild(itemP);
      }
      stats.pseudoBulletListsNormalized += 1;
    }
  }

  // 6. Optional DOM-backed bare `Page N` heading & repeated pagination chrome removal
  if (o.stripPageChrome === true) {
    for (const h of Array.from(body.querySelectorAll('h2, h3, h4, h5, h6'))) {
      if (h.closest(ALLO_CHROME_ANCESTOR)) continue;
      const txt = String(h.textContent || '').replace(/\s+/g, ' ').trim();
      if (/^Page\s+\d+(?:\s*(?:of|\/)\s*\d+)?$/i.test(txt) && h.parentNode) {
        h.parentNode.removeChild(h);
        stats.pageHeadingChromeStripped += 1;
      }
    }
  }

  // 7. Optional DOM-backed ghost alternating spacer-column table cleaner (`Column N` / `-` + 100% blank/- body)
  if (o.cleanGhostSpacerColumns === true) {
    const normCell = (c) => String(c.textContent || '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();
    const isBlankOrDash = (t) => t === '' || /^[-–—\u2013\u2014]+$/.test(t);
    const isGhostHdr = (t) => isBlankOrDash(t) || /^Column\s+\d+$/i.test(t);
    for (const tbl of Array.from(body.querySelectorAll('table'))) {
      if (tbl.closest(ALLO_CHROME_ANCESTOR) || tbl.querySelector('table, [colspan], [rowspan]')) continue;
      const trs = Array.from(tbl.querySelectorAll('tr')).filter((r) => r.closest('table') === tbl);
      if (trs.length < 2) continue;
      const rowCells = trs.map((r) => Array.from(r.children).filter((c) => /^(?:TH|TD)$/i.test(c.tagName)));
      const cols = rowCells[0].length;
      if (cols < 3 || !rowCells.every((rc) => rc.length === cols)) continue;
      const ghostCols = [];
      for (let ci = 0; ci < cols; ci++) {
        if (isGhostHdr(normCell(rowCells[0][ci])) && rowCells.slice(1).every((rc) => isBlankOrDash(normCell(rc[ci])))) {
          ghostCols.push(ci);
        }
      }
      if (!ghostCols.length || ghostCols.length >= cols) continue;
      for (const rc of rowCells) {
        for (let k = ghostCols.length - 1; k >= 0; k--) {
          const cell = rc[ghostCols[k]];
          if (cell && cell.parentNode) cell.parentNode.removeChild(cell);
        }
      }
      stats.ghostSpacerColumnsRemoved += ghostCols.length;
    }
  }

  return {
    ok: true,
    html: '<!DOCTYPE html>\n' + doc.documentElement.outerHTML + '\n',
    stats,
  };
}

/**
 * Pure, self-contained HTML -> DocBuilderRenderer structured-block bridge.
 * Converts accessible HTML into canonical DocBuilderRenderer JSON blocks while keeping
 * unsupported or span-heavy subtrees intact as lossless `rawhtml` fallbacks so no
 * semantic attribute, inline `<span lang>`, or MathML subtree is ever silently dropped.
 */
function extractDocumentBuilderBlocks(html, DOMParserCtor) {
  const Parser = DOMParserCtor || (typeof DOMParser !== 'undefined' ? DOMParser : null);
  if (!Parser) throw new Error('docbuilder_dom_parser_unavailable');
  const doc = new Parser().parseFromString(String(html || ''), 'text/html');
  const root = doc.documentElement;
  const body = doc.body;
  if (!root || !body) throw new Error('docbuilder_html_unreadable');
  const container = body.querySelector('main') || body;
  const tag = (el) => String((el && el.tagName) || '').toUpperCase();
  const txt = (el) => String((el && el.textContent) || '').replace(/\s+/g, ' ').trim();
  const blocks = [];
  let rawFallbackBlocks = 0;

  const pushFallback = (el) => {
    rawFallbackBlocks += 1;
    blocks.push({ type: 'rawhtml', html: el.outerHTML });
  };
  const MAX_WRAPPER_DEPTH = 12;
  const isPlainWrapper = (el) => {
    const attrs = Array.from(el.attributes || []);
    for (const attr of attrs) {
      const name = String(attr.name || '').toLowerCase();
      if (name.startsWith('data-allo-')) return false;
      if (name === 'dir' || name === 'lang' || name === 'role' || name === 'hidden' || name === 'tabindex' || name === 'itemscope' || name === 'itemtype' || name === 'contenteditable') return false;
      if (name.startsWith('aria-')) return false;
    }
    const children = Array.from(el.childNodes || []);
    let hasElementChild = false;
    for (const node of children) {
      if (node.nodeType === 3) {
        if (String(node.textContent || '').trim()) return false;
      } else if (node.nodeType === 1) {
        hasElementChild = true;
      }
    }
    if (!hasElementChild) return false;
    const inlineOnlyTags = new Set(['SPAN', 'A', 'STRONG', 'EM', 'B', 'I', 'U', 'S', 'SUB', 'SUP', 'SMALL', 'MARK', 'CODE', 'ABBR', 'CITE', 'Q', 'TIME', 'BR', 'IMG', 'SVG', 'MATH']);
    const elChildren = Array.from(el.children || []);
    if (elChildren.every((c) => inlineOnlyTags.has(tag(c)))) return false;
    return true;
  };

  const isAlloChromeEl = (el) => {
    if (!el || !el.hasAttribute) return false;
    if (el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') return true;
    const tName = tag(el);
    if (tName === 'SCRIPT' || tName === 'STYLE' || tName === 'TEMPLATE' || tName === 'NOSCRIPT') return true;
    if (
      el.hasAttribute('data-allo-udl-bar') ||
      el.hasAttribute('data-allo-udl-mask') ||
      el.hasAttribute('data-allo-low-vision-bar') ||
      el.hasAttribute('data-allo-karaoke') ||
      el.hasAttribute('data-allo-nocost-qa') ||
      el.hasAttribute('data-allo-advisory-banner') ||
      el.hasAttribute('data-allo-review-chrome') ||
      el.hasAttribute('data-allo-review-banner') ||
      el.hasAttribute('data-allo-framing-banner') ||
      el.hasAttribute('data-allo-hotspot-overlay') ||
      el.hasAttribute('data-allo-lang-switcher') ||
      el.hasAttribute('data-allo-bilingual-review') ||
      el.hasAttribute('data-allo-bi-en-pane')
    ) return true;
    const elId = el.getAttribute('id') || '';
    if (elId === 'allo-lv-bar' || elId === 'allo-udl-mask' || elId === 'allo-reader-bar' || elId === 'allo-reader-ruler') return true;
    if (el.classList && (
      el.classList.contains('skip-link') ||
      el.classList.contains('skip-nav') ||
      el.classList.contains('allo-skip-link') ||
      el.classList.contains('allo-translation-draft-banner') ||
      el.classList.contains('allo-advisory-banner') ||
      el.classList.contains('allo-qa-banner') ||
      el.classList.contains('allo-review-banner') ||
      el.classList.contains('allo-draft-banner')
    )) return true;
    return false;
  };

  const visitChildren = (parentEl, depth) => {
    for (const el of Array.from(parentEl.children || [])) {
      const t = tag(el);
      if (!t || isAlloChromeEl(el)) continue;
      if (t === 'NAV' && el.children && el.children.length === 1 && el.querySelector && el.querySelector('a.skip-link')) continue;
      const id = el.getAttribute('id') || undefined;
      const withId = (obj) => (id ? Object.assign({ id }, obj) : obj);

      if ((t === 'SECTION' || t === 'ARTICLE' || t === 'DIV') && depth < MAX_WRAPPER_DEPTH && isPlainWrapper(el)) {
        visitChildren(el, depth + 1);
      } else if (/^H[1-6]$/.test(t)) {
        if (el.querySelector('img,svg,math')) { pushFallback(el); continue; }
        blocks.push(withId({ type: t.toLowerCase(), text: el.innerHTML.trim() }));
      } else if (t === 'P') {
        if (el.querySelector('img,svg,math,input,select,textarea,button')) { pushFallback(el); continue; }
        const content = el.innerHTML.trim();
        if (content) blocks.push(withId({ type: 'p', text: content }));
      } else if (t === 'UL' || t === 'OL') {
        const lis = Array.from(el.children || []);
        const hasComplex = lis.some((li) => tag(li) !== 'LI' || li.querySelector('ul,ol,table,p,div,figure,img,svg,math'));
        if (!lis.length || hasComplex) { pushFallback(el); continue; }
        const b = withId({ type: t.toLowerCase(), items: lis.map((li) => li.innerHTML.trim()) });
        if (t === 'OL') {
          if (el.hasAttribute('start')) {
            const st = parseInt(el.getAttribute('start') || '1', 10);
            if (Number.isInteger(st) && st > 1) b.start = st;
          }
          const ltype = String(el.getAttribute('type') || '').trim();
          if (/^[1aAiI]$/.test(ltype)) b.listType = ltype;
          if (el.hasAttribute('reversed')) b.reversed = true;
        }
        blocks.push(b);
      } else if (t === 'TABLE') {
        const hasSpans = Boolean(el.querySelector('[colspan],[rowspan],[headers]'));
        const hasNested = Boolean(el.querySelector('table'));
        if (hasSpans || hasNested) { pushFallback(el); continue; }
        const capEl = Array.from(el.children || []).find((c) => tag(c) === 'CAPTION');
        const allRows = Array.from(el.querySelectorAll('tr')).filter((r) => r.closest('table') === el);
        if (!allRows.length) continue;
        const firstCells = Array.from(allRows[0].children || []).filter((c) => /^(?:TH|TD)$/.test(tag(c)));
        const firstAllTh = firstCells.length > 0 && firstCells.every((c) => tag(c) === 'TH');
        const headers = firstAllTh ? firstCells.map((c) => c.innerHTML.trim()) : [];
        const bodyRows = allRows.slice(firstAllTh ? 1 : 0);
        const rowHeaders = bodyRows.length > 0 && bodyRows.every((r) => {
          const fc = Array.from(r.children || []).find((c) => /^(?:TH|TD)$/.test(tag(c)));
          return fc && tag(fc) === 'TH';
        });
        const rows = bodyRows.map((r) => Array.from(r.children || []).filter((c) => /^(?:TH|TD)$/.test(tag(c))).map((c) => c.innerHTML.trim()));
        const b = withId({ type: 'table', ...(capEl ? { caption: txt(capEl) } : {}), ...(headers.length ? { headers } : {}), rows, ...(rowHeaders ? { rowHeaders: true } : {}) });
        blocks.push(b);
      } else if (t === 'BLOCKQUOTE') {
        if (el.querySelector('table,ul,ol,img,svg,math,figure')) { pushFallback(el); continue; }
        blocks.push(withId({ type: 'blockquote', text: txt(el) }));
      } else if (t === 'HR') {
        blocks.push(withId({ type: 'hr' }));
      } else if (t === 'PRE') {
        blocks.push(withId({ type: 'code', code: txt(el.querySelector('code') || el) }));
      } else if (t === 'ASIDE') {
        const role = String(el.getAttribute('role') || '').trim().toLowerCase();
        if (role === 'doc-footnote' || role === 'doc-endnote') {
          blocks.push(withId({ type: role === 'doc-endnote' ? 'endnote' : 'footnote', text: txt(el) }));
        } else if (!el.querySelector('table,ul,ol,img,svg,math')) {
          const lbl = el.getAttribute('aria-label') || undefined;
          blocks.push(withId({ type: 'callout', ...(lbl ? { title: lbl } : {}), text: txt(el) }));
        } else {
          pushFallback(el);
        }
      } else if (t === 'FIGURE') {
        const mathEl = el.querySelector('math');
        const latex = el.getAttribute('data-allo-latex') || (mathEl && mathEl.getAttribute('data-allo-latex'));
        if (latex) {
          const spoken = (mathEl && (mathEl.getAttribute('aria-label') || mathEl.getAttribute('alttext'))) || latex;
          blocks.push(withId({
            type: 'math',
            latex,
            display: el.getAttribute('data-allo-display') === 'inline' ? 'inline' : 'block',
            alt: spoken,
          }));
        } else {
          pushFallback(el);
        }
      } else if (t === 'DL') {
        const entries = [];
        let pendingTerm = null;
        for (const ch of Array.from(el.children || [])) {
          if (tag(ch) === 'DT') pendingTerm = txt(ch);
          else if (tag(ch) === 'DD') {
            entries.push({ marker: pendingTerm || '', label: txt(ch) });
            pendingTerm = null;
          }
        }
        if (entries.length) blocks.push(withId({ type: 'definition_list', sections: [{ entries }] }));
        else pushFallback(el);
      } else {
        pushFallback(el);
      }
    }
  };
  visitChildren(container, 0);

  return {
    schema: 'alloflow.docbuilder_blocks.v1',
    document: {
      title: txt(doc.head && doc.head.querySelector('title')),
      lang: root.getAttribute('lang') || null,
      dir: root.getAttribute('dir') || null,
    },
    blocks,
    stats: {
      totalBlocks: blocks.length,
      semanticBlocks: blocks.length - rawFallbackBlocks,
      rawFallbackBlocks,
      roundTripSafe: rawFallbackBlocks === 0,
    },
  };
}

/**
 * Pure, deterministic table-grid extractor matching DocBuilderRenderer's neutral grid shape.
 * Lets callers inspect a complex spanning table as structured JSON, adjust header flags/spans/
 * caption/colors, and pass it to rebuildTableFromGrid() without touching surrounding prose.
 */
function extractTableGridFromHtml(html, selectorOrIndex = 0, DOMParserCtor) {
  const Parser = DOMParserCtor || (typeof DOMParser !== 'undefined' ? DOMParser : null);
  if (!Parser) throw new Error('docbuilder_dom_parser_unavailable');
  const doc = new Parser().parseFromString(String(html || ''), 'text/html');
  const CHROME_TABLE_ANCESTOR = '[data-allo-hotspot-overlay],[data-allo-review-chrome],[data-allo-bilingual-review],[data-allo-bi-en-pane],[data-allo-karaoke],[data-allo-udl-bar],[data-allo-nocost-qa]';
  const tables = Array.from(doc.querySelectorAll('table')).filter((tbl) => !tbl.closest || !tbl.closest(CHROME_TABLE_ANCESTOR));
  let table = null;
  if (typeof selectorOrIndex === 'number') {
    table = tables[selectorOrIndex] || null;
  } else if (typeof selectorOrIndex === 'string' && selectorOrIndex.trim()) {
    const key = selectorOrIndex.trim();
    const byId = doc.getElementById(key);
    if (byId) table = byId;
    else {
      try { table = doc.querySelector(key) || null; }
      catch (_) { return { ok: false, error: 'invalid_selector' }; }
    }
  }
  if (!table) return { ok: false, error: 'table_not_found' };
  const capEl = Array.from(table.children || []).find((c) => String(c.tagName || '').toUpperCase() === 'CAPTION');
  const allRows = Array.from(table.querySelectorAll('tr')).filter((r) => r.closest('table') === table);
  if (!allRows.length) return { ok: false, error: 'empty_table' };
  const rows = allRows.map((tr) => {
    const rowGroup = tr.parentElement;
    const rowGroupTag = rowGroup ? String(rowGroup.tagName || '').toUpperCase() : '';
    const inHead = rowGroupTag === 'THEAD';
    const inFoot = rowGroupTag === 'TFOOT';
    const cells = Array.from(tr.children || [])
      .filter((c) => /^(?:TH|TD)$/i.test(String(c.tagName || '')))
      .map((c) => {
        const csRaw = parseInt(c.getAttribute('colspan') || '1', 10);
        const rsRaw = parseInt(c.getAttribute('rowspan') || '1', 10);
        const isHeader = String(c.tagName || '').toUpperCase() === 'TH';
        const scope = c.getAttribute('scope') || (isHeader ? (inHead ? 'col' : undefined) : undefined);
        return {
          text: String(c.innerHTML || '').trim(),
          isHeader,
          colspan: Number.isInteger(csRaw) && csRaw >= 1 ? Math.min(40, csRaw) : 1,
          rowspan: Number.isInteger(rsRaw) && rsRaw >= 1 ? Math.min(500, rsRaw) : 1,
          ...(scope ? { scope } : {}),
          ...(inHead ? { inHeaderRow: true } : {}),
        };
      });
    return { cells, ...(inHead ? { section: 'head' } : (inFoot ? { section: 'foot' } : {})) };
  });
  return {
    ok: true,
    id: table.getAttribute('id') || null,
    grid: {
      ...(capEl ? { caption: String(capEl.textContent || '').replace(/\s+/g, ' ').trim() } : {}),
      rows,
    },
  };
}

/**
 * Validate a neutral table grid (colspan/rowspan 2D occupancy) and render WCAG 2.2 AA
 * table HTML matching DocBuilderRenderer's safety guarantees:
 *   - Rejects ragged, overlapping, or out-of-bounds span grids (never emits malformed markup).
 *   - Enforces AA >=4.5:1 text contrast on custom hex headerBg fills.
 *   - Emits <caption>, <thead>/<tbody>, explicit scope, AND WCAG H43 id/headers when spans exist.
 *   - Wraps wide tables (8+ effective columns) in a keyboard-focusable labeled scroll region.
 *   - Strict XSS escaping with safe inline allow-list matching DocBuilderRenderer.
 */
function rebuildTableFromGrid(grid, opts = {}) {
  if (!grid || typeof grid !== 'object' || !Array.isArray(grid.rows) || !grid.rows.length) {
    return { ok: false, reason: 'grid_empty' };
  }
  const MAX_ROWS = 500;
  const MAX_COLS = 40;
  if (grid.rows.length > MAX_ROWS) return { ok: false, reason: 'too_many_rows' };

  const occupied = new Map();
  const placements = [];
  let maxCol = 0;
  let hasAnySpan = false;

  for (let r = 0; r < grid.rows.length; r += 1) {
    const rowObj = grid.rows[r];
    const cells = rowObj && Array.isArray(rowObj.cells) ? rowObj.cells : null;
    if (!cells || !cells.length) return { ok: false, reason: `empty_row_${r}` };
    const rowOcc = occupied.get(r) || new Map();
    occupied.set(r, rowOcc);
    let c = 0;
    const placedRow = [];
    for (let i = 0; i < cells.length; i += 1) {
      const cell = cells[i];
      if (!cell || typeof cell !== 'object') return { ok: false, reason: `invalid_cell_${r}_${i}` };
      while (rowOcc.has(c)) c += 1;
      const cs = cell.colspan === undefined ? 1 : Number(cell.colspan);
      const rs = cell.rowspan === undefined ? 1 : Number(cell.rowspan);
      if (!Number.isInteger(cs) || cs < 1 || cs > MAX_COLS || !Number.isInteger(rs) || rs < 1 || rs > MAX_ROWS) {
        return { ok: false, reason: `invalid_span_${r}_${i}` };
      }
      if (r + rs > grid.rows.length) return { ok: false, reason: `rowspan_overflow_${r}_${i}` };
      if (cs > 1 || rs > 1) hasAnySpan = true;
      for (let dr = 0; dr < rs; dr += 1) {
        let occ = occupied.get(r + dr);
        if (!occ) { occ = new Map(); occupied.set(r + dr, occ); }
        for (let dc = 0; dc < cs; dc += 1) {
          if (occ.has(c + dc)) return { ok: false, reason: `overlapping_span_${r}_${c + dc}` };
          occ.set(c + dc, { r, c, cs, rs });
        }
      }
      placedRow.push({ cell, r, c, cs, rs });
      c += cs;
    }
    const rowWidth = Math.max(c, rowOcc.size ? Math.max(...rowOcc.keys()) + 1 : 0);
    if (rowWidth > MAX_COLS) return { ok: false, reason: 'too_many_cols' };
    if (r === 0) maxCol = rowWidth;
    else if (rowWidth !== maxCol) return { ok: false, reason: `ragged_row_${r}_${rowWidth}_vs_${maxCol}` };
    placements.push({ section: rowObj.section || null, cells: placedRow });
  }

  const escAttr = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const safeHref = (u) => {
    const v = String(u || '').trim();
    return /^(?:https?:|mailto:|tel:|#|\/(?![/\\])|\.)/i.test(v) ? escAttr(v) : '#';
  };
  const escapeInline = (val) => {
    const s = String(val == null ? '' : val)
      .replace(/&(?!(?:[a-zA-Z][a-zA-Z0-9]{1,31}|#[0-9]{1,7}|#[xX][0-9a-fA-F]{1,6});)/g, '&amp;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    return s
      .replace(/&lt;(span|em|strong|i|b)\s+lang=(&quot;|&#39;)([a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8}){0,3})\2(?:\s+dir=(&quot;|&#39;)(rtl|ltr)\4)?&gt;([\s\S]*?)&lt;\/\1&gt;/gi,
        (_m, tag, _q, lang, _dq, dir, inner) => '<' + tag.toLowerCase() + ' lang="' + lang + '"' + (dir ? ' dir="' + dir.toLowerCase() + '"' : '') + '>' + inner + '</' + tag.toLowerCase() + '>')
      .replace(/&lt;(\/?(?:strong|em|b|i|u|sub|sup|mark|code|s|small))&gt;/gi, '<$1>')
      .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
      .replace(/&lt;a\s+href=(?:&quot;|&#39;)((?:(?!&quot;|&#39;|&gt;).)*?)(?:&quot;|&#39;)\s*&gt;([\s\S]*?)&lt;\/a&gt;/gi,
        (_m, rawHref, inner) => '<a href="' + safeHref(String(rawHref).replace(/&amp;/g, '&')) + '">' + inner + '</a>');
  };
  const safeHex = (raw, fallback) => {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(raw || '').trim());
    if (!m) return fallback;
    const h = m[1].length === 3 ? m[1].split('').map((ch) => ch + ch).join('') : m[1];
    return '#' + h.toLowerCase();
  };
  const contrastFgForBg = (hexBg) => {
    const h = hexBg.slice(1);
    const ch = [0, 2, 4].map((idx) => {
      const v = parseInt(h.slice(idx, idx + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    const lum = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    const whiteCr = 1.05 / (lum + 0.05);
    const darkCr = (lum + 0.05) / 0.05;
    if (whiteCr >= 4.5 && whiteCr >= darkCr) return '#ffffff';
    return '#111827';
  };

  const border = safeHex(opts.tableBorder, '#cbd5e1');
  const headerBg = safeHex(opts.headerBg || grid.headerBg, '#1e293b');
  const headerFg = contrastFgForBg(headerBg);
  const idPrefix = String(opts.idPrefix || opts.tableId || 'tbl').replace(/[^a-zA-Z0-9_-]/g, '') || 'tbl';
  const tableId = opts.tableId ? String(opts.tableId).replace(/[^a-zA-Z0-9_-]/g, '') : '';

  // Partition leading header rows (explicit section==='head' or all isHeader cells before first data row),
  // body rows, and footer/summary rows (explicit section==='foot').
  const headRows = [];
  const bodyRows = [];
  const footRows = [];
  let inHead = true;
  for (let r = 0; r < placements.length; r += 1) {
    const row = placements[r];
    if (row.section === 'foot') {
      inHead = false;
      footRows.push(row);
      continue;
    }
    const allHeader = row.cells.every((p) => Boolean(p.cell.isHeader));
    if (inHead && (row.section === 'head' || allHeader)) {
      headRows.push(row);
    } else {
      inHead = false;
      bodyRows.push(row);
    }
  }
  const useHeadersIds = hasAnySpan || headRows.length > 1;
  const colHdrIds = Array.from({ length: maxCol }, () => []);
  const rowHdrIds = new Map();
  const headerIdByCoord = new Map();
  let hSeq = 0;
  for (const row of headRows) {
    for (const p of row.cells) {
      if (!p.cell.isHeader) continue;
      const hid = `${idPrefix}-h-${++hSeq}`;
      headerIdByCoord.set(`${p.r}:${p.c}`, hid);
      for (let dc = 0; dc < p.cs; dc += 1) colHdrIds[p.c + dc].push(hid);
    }
  }
  for (const row of bodyRows.concat(footRows)) {
    for (const p of row.cells) {
      if (!p.cell.isHeader) continue;
      const hid = `${idPrefix}-h-${++hSeq}`;
      headerIdByCoord.set(`${p.r}:${p.c}`, hid);
      for (let dr = 0; dr < p.rs; dr += 1) {
        const list = rowHdrIds.get(p.r + dr) || [];
        list.push(hid);
        rowHdrIds.set(p.r + dr, list);
      }
    }
  }

  const renderCell = (p, isHeadRow, isFootRow = false) => {
    const isTh = Boolean(p.cell.isHeader);
    const tagName = isTh ? 'th' : 'td';
    const attrs = [];
    const spanAttrs = [];
    if (p.cs > 1) spanAttrs.push(`colspan="${p.cs}"`);
    if (p.rs > 1) spanAttrs.push(`rowspan="${p.rs}"`);
    if (isTh) {
      const hid = headerIdByCoord.get(`${p.r}:${p.c}`);
      if (useHeadersIds && hid) attrs.push(`id="${hid}"`);
      const VALID_SCOPES = { col: 1, row: 1, colgroup: 1, rowgroup: 1 };
      const rawScope = typeof p.cell.scope === 'string' ? p.cell.scope.trim().toLowerCase() : '';
      const scope = VALID_SCOPES[rawScope] ? rawScope : (isHeadRow ? (p.cs > 1 ? 'colgroup' : 'col') : (p.rs > 1 ? 'rowgroup' : 'row'));
      attrs.push(`scope="${escAttr(scope)}"`);
    } else if (useHeadersIds) {
      const refs = [];
      for (let dc = 0; dc < p.cs; dc += 1) {
        for (const id of colHdrIds[p.c + dc] || []) if (!refs.includes(id)) refs.push(id);
      }
      for (let dr = 0; dr < p.rs; dr += 1) {
        for (const id of rowHdrIds.get(p.r + dr) || []) if (!refs.includes(id)) refs.push(id);
      }
      if (refs.length) attrs.push(`headers="${refs.join(' ')}"`);
    }
    const baseStyle = isTh && isHeadRow
      ? `background:${headerBg};color:${headerFg};border:1px solid ${border};padding:8px 12px;font-weight:700;text-align:start`
      : (isTh
        ? `border:1px solid ${border};padding:8px 12px;font-weight:700;text-align:start`
        : `border:1px solid ${border};padding:8px 12px`);
    const style = isFootRow ? `${baseStyle};border-top:2px solid ${border}${isTh ? '' : ';font-weight:700'}` : baseStyle;
    return `<${tagName}${attrs.length ? ' ' + attrs.join(' ') : ''}${spanAttrs.length ? ' ' + spanAttrs.join(' ') : ''} style="${style}">${escapeInline(p.cell.text)}</${tagName}>`;
  };

  const capText = grid.caption ? String(grid.caption).replace(/\s+/g, ' ').trim() : '';
  const capHtml = capText ? `<caption style="font-weight:700;text-align:start;margin-bottom:0.5rem">${escapeInline(capText)}</caption>` : '';
  const theadHtml = headRows.length ? `<thead>${headRows.map((row) => `<tr>${row.cells.map((p) => renderCell(p, true, false)).join('')}</tr>`).join('')}</thead>` : '';
  const tbodyHtml = bodyRows.length ? `<tbody>${bodyRows.map((row) => `<tr>${row.cells.map((p) => renderCell(p, false, false)).join('')}</tr>`).join('')}</tbody>` : '';
  const tfootHtml = footRows.length ? `<tfoot>${footRows.map((row) => `<tr>${row.cells.map((p) => renderCell(p, false, true)).join('')}</tr>`).join('')}</tfoot>` : '';
  const reconAttr = opts.reconstructed ? ' data-allo-reconstructed="image"' : '';
  const tableHtml = `<table${tableId ? ` id="${tableId}"` : ''}${reconAttr} style="width:100%;border-collapse:collapse;margin:1em 0">${capHtml}${theadHtml}${tbodyHtml}${tfootHtml}</table>`;
  const wrapped = maxCol >= 8;
  const html = wrapped
    ? `<div role="region" aria-label="${escAttr(capText || 'Wide table')}" tabindex="0" style="overflow-x:auto;max-width:100%">${tableHtml}</div>`
    : tableHtml;
  return {
    ok: true,
    html,
    meta: {
      rows: grid.rows.length,
      cols: maxCol,
      headRows: headRows.length,
      bodyRows: bodyRows.length,
      ...(footRows.length ? { footRows: footRows.length } : {}),
      usedHeadersIds: useHeadersIds,
      wrappedWideTable: wrapped,
      headerBg,
      headerFg,
    },
  };
}

module.exports = {
  accessibleHtmlTool,
  stitchRemediatedHtmlSections,
  polishAccessibleHtml,
  extractDocumentBuilderBlocks,
  extractTableGridFromHtml,
  rebuildTableFromGrid,
  OPERATION_NAMES: Object.freeze([
    'set_heading_level', 'make_paragraph', 'set_alt_text', 'set_table_header', 'set_table_caption',
    'set_title', 'set_language', 'set_dir', 'set_landmark', 'set_list_start', 'set_link_attributes',
    'set_semantic_role', 'build_table_headers_ids', 'wrap_wide_table', 'make_list', 'list_to_paragraphs',
    'move_element', 'delete_element',
  ]),
  OPERATION_KEYS: Object.freeze({
    set_heading_level: ['op', 'id', 'level'],
    make_paragraph: ['op', 'id'],
    set_alt_text: ['op', 'id', 'alt', 'decorative'],
    set_table_header: ['op', 'id', 'first_row', 'first_column'],
    set_table_caption: ['op', 'id', 'text', 'visible'],
    set_title: ['op', 'text'],
    set_dir: ['op', 'id', 'dir'],
    set_landmark: ['op', 'id', 'landmark', 'label'],
    set_list_start: ['op', 'id', 'start', 'list_type'],
    set_link_attributes: ['op', 'id', 'aria_label', 'href'],
    set_semantic_role: ['op', 'id', 'semantic', 'label'],
    build_table_headers_ids: ['op', 'id'],
    wrap_wide_table: ['op', 'id', 'label'],
    make_list: ['op', 'ids', 'ordered', 'strip_markers'],
    list_to_paragraphs: ['op', 'id'],
    set_language: ['op', 'id', 'lang'],
    move_element: ['op', 'id', 'before_id', 'after_id'],
    delete_element: ['op', 'id', 'allow_large'],
  }),
  OUTLINE_KINDS: Object.freeze(['heading', 'image', 'table', 'landmark', 'paragraph', 'list-item', 'list', 'link', 'language', 'math', 'svg']),
};
