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
 *   - Unified <head>, deduplicated safe <style> blocks, single <a class="skip-link">, single <main>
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

  // Skip link + single <main id="main-content">
  const skip = outDoc.createElement('a');
  skip.setAttribute('href', '#main-content');
  skip.setAttribute('class', 'skip-link');
  skip.textContent = 'Skip to main content';
  outDoc.body.appendChild(skip);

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
        // Drop duplicate skip links, top-level headers/footers when fallback srcRoot === body, and per-slice auto TOCs
        if (tn === 'A' && /\bskip-link\b/i.test(child.getAttribute('class') || '')) continue;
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

  // Build unified <nav aria-label="Table of contents">
  let tocInserted = 0;
  if (includeToc && tocItems.length >= tocMinHeadings) {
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
    for (const item of tocItems.slice(0, 250)) {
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
    for (let si = 1; si < sections.length; si += 1) {
      let prevLast = null;
      for (let pj = si - 1; pj >= 0; pj -= 1) {
        const cand = lastMeaningfulElement(sections[pj]);
        if (cand) { prevLast = cand; break; }
      }
      const curSec = sections[si];
      const curFirst = firstMeaningfulElement(curSec);
      if (!prevLast || !curFirst) continue;
      if (String(prevLast.tagName).toUpperCase() !== 'TABLE' || String(curFirst.tagName).toUpperCase() !== 'TABLE') continue;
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
      curFirst.parentNode.removeChild(curFirst);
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
    '  .skip-link { display: none !important; }',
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

  // Auto-tag unmarked inline Arabic/Hebrew RTL blocks on stitched multilingual documents
  let rtlBlocksTagged = 0;
  if (o.autoTagRtl !== false) {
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
        if (!el.hasAttribute('lang')) el.setAttribute('lang', heChars > rtlChars / 2 ? 'he' : 'ar');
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

  // 2. Auto-tag unmarked inline Arabic/Hebrew RTL blocks
  if (o.autoTagRtl !== false) {
    const candidates = Array.from(body.querySelectorAll('p, li, td, th, blockquote, figcaption, section, article, div'));
    for (const el of candidates) {
      if (el.closest('[dir="rtl"]')) continue;
      const directText = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.nodeValue || '')
        .join(' ');
      const rtlChars = (directText.match(/[\u0600-\u06FF\u0590-\u05FF]/g) || []).length;
      if (rtlChars >= 6) {
        const heChars = (directText.match(/[\u0590-\u05FF]/g) || []).length;
        el.setAttribute('dir', 'rtl');
        if (!el.hasAttribute('lang')) el.setAttribute('lang', heChars > rtlChars / 2 ? 'he' : 'ar');
        stats.rtlBlocksTagged += 1;
      }
    }
  }

  // 3. Auto-link plain-text phone numbers and emails in prose text nodes
  if (o.autoLinkContacts !== false) {
    const SKIP_ANCESTOR = 'a, button, summary, label, code, pre, script, style, textarea, math, svg, title, option';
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

  return {
    ok: true,
    html: '<!DOCTYPE html>\n' + doc.documentElement.outerHTML + '\n',
    stats,
  };
}

module.exports = {
  accessibleHtmlTool,
  stitchRemediatedHtmlSections,
  polishAccessibleHtml,
  OPERATION_NAMES: Object.freeze(['set_heading_level', 'make_paragraph', 'set_alt_text', 'set_table_header', 'set_table_caption', 'set_title', 'set_language', 'make_list', 'list_to_paragraphs', 'move_element', 'delete_element']),
  OPERATION_KEYS: Object.freeze({
    set_heading_level: ['op', 'id', 'level'],
    make_paragraph: ['op', 'id'],
    set_alt_text: ['op', 'id', 'alt', 'decorative'],
    set_table_header: ['op', 'id', 'first_row', 'first_column'],
    set_table_caption: ['op', 'id', 'text', 'visible'],
    set_title: ['op', 'text'],
    make_list: ['op', 'ids', 'ordered', 'strip_markers'],
    list_to_paragraphs: ['op', 'id'],
    set_language: ['op', 'id', 'lang'],
    move_element: ['op', 'id', 'before_id', 'after_id'],
    delete_element: ['op', 'id', 'allow_large'],
  }),
  OUTLINE_KINDS: Object.freeze(['heading', 'image', 'table', 'landmark', 'paragraph', 'list-item', 'language', 'math', 'svg']),
};
