'use strict';

// A technical PDF pass cannot tell if a label still contains editing instructions.
// These checks only identify known draft markers. Never infer that an image is
// decorative, invent a description or signal that a human approved its meaning.
const CODE = 'image_descriptions_require_review';

function normalized(value) {
  return String(value || '').normalize('NFKC').replace(/[\u200b\u00ad\ufeff]/g, '')
    .replace(/[\u2010-\u2015_-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function isDraftDescription(value) {
  const s = normalized(value);
  if (!s) return false;
  if (/^unreviewed crop from page \d+, image \d+$/i.test(s)) return true;
  return /\bdraft (?:alt(?:ernative)? text|image description) (?:requires?|awaiting|pending|needs?) (?:a )?(?:human |manual )?(?:review|verification)\b/i.test(s)
    || /^(?:image\b.{0,180}\bneeds description\)?|(?:image|extracted image \d+) placeholder|extracted image \d+)[.!]?$/i.test(s)
    || /\b(?:human (?:alt text|description(?: & alt text)?) review required|requires human alt text verification|draft alt text[;,] confirm|draft alt text from source [^\n]{1,130} human review required|(?:verify|confirm)\b.{0,130} during human review)\b/i.test(s)
    || /^(?:draft (?:source )?visual \d+\b|source visual \d+ extracted from document \(draft|extracted visual \d+ from source pdf \(human description)/i.test(s)
    || /\b(?:requires? human alt text review|human alt text verification required|verify meaning and alt text during human review)\b/i.test(s)
    || /^(?:figure \d+\s*[:.]\s*)?(?:visual extracted from (?:the )?original pdf \(item on sheet \d+|embedded visual graphic from source document section \d+ \(\d+\s*[x×]\s*\d+ pixels\)|draft visual \d+ extracted from (?:section|page) \d+\b)/i.test(s)
    || /^(?:draft )?(?:alt(?:ernative)? text|(?:image|visual|figure) description) (?:is )?(?:pending|missing|unavailable|needed|placeholder|awaiting (?:human )?review|requires? (?:human )?review)[.!]?$/i.test(s)
    || /^\[?(?:describe (?:this|the) image|image not described|alt text here|insert (?:alt text|image description)(?: here)?|todo\s*[:\s]+(?:add\s+)?(?:alt\s*text|image\s*description)|tbd\s*[:\s]+(?:alt\s*text|image\s*description))\]?[.!]?$/i.test(s)
    || /^\[(?:diagram|figure|chart|graph|image|visual|photo)\s*:\s*[^\]\n]{0,60}\bsee\s+original\s+pdf\b[^\]\n]{0,60}\]$/i.test(s);
}

// Use the same inert parser in the connector and isolated runner. The runner
// does not install a DOM or a script execution environment for this check.
function* contentNodes(root) {
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    if (!node || /^(?:script|style|template)$/.test(node.tagName)) continue;
    yield node;
    const children = node.childNodes || [];
    for (let i = children.length - 1; i >= 0; i--) stack.push(children[i]);
  }
}

function textContent(node) {
  let text = '';
  for (const child of contentNodes(node)) if (child.nodeName === '#text') text += child.value;
  return text;
}

function scanImages(html) {
  const text = String(html || '');
  const images = [], issues = [];
  const counts = { alternatives: 0, captions: 0 };
  if (!/<(?:img|figcaption|figure|svg)\b|\brole\s*=\s*["']?img\b|data-allo-(?:placeholder-)?alt\b|figure-caption/i.test(text)) {
    return { images, issues, counts };
  }
  const fragment = require('parse5').parseFragment(text);
  const byId = new Map(), visuals = [], headings = [];
  for (const node of contentNodes(fragment)) {
    if (!node.tagName) continue;
    const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
    if (attrs.id && !byId.has(attrs.id)) byId.set(attrs.id, node);
    if (/^h[1-6]$/.test(node.tagName) || attrs.role === 'heading') headings.push(node);
    const isCaption = node.tagName === 'figcaption' || /(?:^|\s)figure-caption(?:$|\s)/.test(attrs.class || '');
    if (isCaption || node.tagName === 'img' || node.tagName === 'svg' || attrs.role === 'img' ||
        attrs['data-allo-alt'] || attrs['data-allo-placeholder-alt']) visuals.push({ node, attrs, isCaption });
  }
  const seen = new Set();
  const add = (node, field, index, value) => {
    if (seen.has(node) || !isDraftDescription(value)) return;
    seen.add(node);
    const caption = field === 'caption';
    counts[caption ? 'captions' : 'alternatives']++;
    // Locations are safe to include even in compact run reports. Do not copy
    // arbitrary, potentially private attribute values into audit logs.
    issues.push({ field, index, code: caption ? 'draft-figure-caption' : 'draft-alt-placeholder' });
  };
  let captions = 0, visual = 0;
  for (const { node, attrs, isCaption } of visuals) {
    if (isCaption) {
      add(node, 'caption', ++captions, textContent(node));
      continue;
    }
    visual++;
    if (node.tagName === 'img') {
      images.push(attrs.alt == null ? null : attrs.alt.trim());
      add(node, 'alt', images.length, attrs.alt);
    }
    for (const key of ['aria-label', 'data-allo-alt', 'data-allo-placeholder-alt']) {
      add(node, key, visual, attrs[key]);
    }
    const ids = attrs['aria-labelledby'];
    if (ids) add(node, 'aria-labelledby', visual, ids.trim().split(/\s+/).map(id => textContent(byId.get(id))).join(' '));
    if (node.tagName === 'svg') {
      for (const child of node.childNodes) {
        if (/^(?:title|desc)$/.test(child.tagName)) add(node, child.tagName, visual, textContent(child));
      }
    }
  }
  // Some legacy pages retained the editorial section heading after the
  // per-image labels were removed. Do not count these as known bad alt fields.
  if ((images.length || visual > 0) && !issues.length) {
    let index = 0;
    for (const h of headings) {
      index++;
      if (/^Recovered Visuals from Source PDF\b.{0,80}\bhuman alt text review required\b/i.test(normalized(textContent(h)))) {
        issues.push({ field: 'heading', index, code: 'draft-figure-section' });
      }
    }
  }
  return { images, issues, counts };
}

function imageReview(html) {
  const { counts, issues } = scanImages(html);
  if (!issues.length) return null;
  return {
    code: CODE, ...counts, locations: issues.slice(0, 100), omitted: Math.max(0, issues.length - 100),
    message: issues[0].field === 'heading'
      ? 'The recovered visuals section still requests human alt text review. Check every image against the source.'
      : counts.alternatives + ' draft image description(s) and ' + counts.captions +
      ' draft figure caption(s). Check the source, correct each field and regenerate affected versions before distribution.',
  };
}

const LAYOUT_CODE = 'reading_layout_requires_review';

function measureLayout(value, visuals) {
  const review = require('node:path').basename(__dirname) === 'server'
    ? require('../assets/remediation_review_helpers.js')
    : require('../../remediation_review_helpers.js');
  return review.inspectReadingLayout(require('parse5').parseFragment(value), visuals);
}

// Compare an older reading copy with an explicitly supplied original. Only
// measurements leave this function. Counts alone cannot establish a loss.
function compareSource(html, original) {
  const visuals = original.sourceImages;
  if (original.error || !visuals) throw Error('The source PDF could not be measured. Check that it opens and retry with the original.');
  const view = measureLayout(String(html || ''), visuals);
  const tables = original.sourceTables || {};
  const notes = view.notes.filter(n => n.caution || n.kind === 'imageRowLabels');
  const ordered = Array.isArray(tables.rowOrderedPages) ? tables.rowOrderedPages : [];
  if (!view.tables && ordered.length) notes.push({
    kind: 'tablesFlattened', pages: ordered.slice(0, 20), caution: true,
    msg: 'The PDF has a table on page(s) ' + ordered.slice(0, 10).join(', ') + ' and the reading copy has no data table. Compare row labels and values.'
  });
  const partial = !!(view.limited || visuals.limited || visuals.measured < original.pageCount || original.pageErrors);
  if (partial) notes.push({ kind: 'sourceMeasurementLimit', caution: true,
    msg: 'Only part of the source comparison was possible. Check remaining pages, complex image groups and tables manually.' });
  return {
    pages: original.pageCount, measuredPages: visuals.measured, partial,
    sourceRegions: visuals.candidates, outputImages: view.images,
    sourceTables: tables.tables || 0, outputTables: view.tables, notes
  };
}

function inspectLayout(html) {
  const value = String(html || '');
  // Skip the parser for short prose and media-free documents. The same
  // helper is appended to the app pipeline and shipped with the MCPB.
  if (/<html\b[^>]*\bdata-allo-visual-review\b/i.test(value)) return [{ kind: 'visualProof', msg: 'This private picture review is a work file. Use a separate reading copy for distribution.' }];
  if (!/<table\b|[A-Za-z\u00c0-\u024f\u1e00-\u1eff\u0370-\u04ff]{24}/i.test(value)) return [];
  return measureLayout(value).notes;
}

function layoutReview(html, fidelityNotes) {
  const issues = inspectLayout(html).filter(note => !note.caution);
  for (const note of Array.isArray(fidelityNotes) ? fidelityNotes : []) {
    if (note?.kind === 'imageRowLabels' && !note.caution) issues.push(note);
  }
  if (!issues.length) return null;
  return { code: LAYOUT_CODE, issues, message: issues.map(note => note.msg).join(' ') };
}

function sourceReview(html) {
  return imageReview(html) || layoutReview(html);
}

function applyImageHold(result, fallbackHtml) {
  if (!result || typeof result !== 'object') return result;
  const html = result.accessibleHtml || result.html || result.result?.html || fallbackHtml;
  const images = imageReview(html), layout = layoutReview(html, result.fidelityNotes);
  if (!images && !layout) return result;
  if (images) result.imageReview = images;
  if (layout) result.layoutReview = layout;
  const code = (images || layout).code;
  const v = result.verdict || {};
  const previous = Array.isArray(v.review) ? v.review : [];
  result.verdict = { ...v, level: 'review', cautions: Array.isArray(v.cautions) ? v.cautions : [], review: [...new Set([...previous, ...[images, layout].filter(Boolean).map(r => r.message)])] };
  result.verificationState = 'review-required';
  // Keep earlier, independent safety errors intact. No confirmation of a
  // wording/coverage check may release an unresolved source hold.
  if (!result.taggedPdfError) result.taggedPdfError = code;
  if (result.taggedPdfDelivery?.ok !== false) result.taggedPdfDelivery = { ok: false, code };
  result.taggedPdfB64 = null;
  if (result.taggedPdfBase64) result.taggedPdfBase64 = null;
  delete result.taggedPdfHeld;
  return result;
}

// The browser classifier deliberately preserves authored descriptions and
// skips already classified images. Give it a temporary, recognizable blank
// only for explicitly requested retries of information-free legacy text.
// Preserve the original on failed calls, skipped images, or empty results.
// Never rewrite a visible caption, an authored description with an editorial
// note, or a decorative image to make the check go away.
async function retryDraftImages(html, classify) {
  if (!/<img\b/i.test(html)) return classify(html);
  const { JSDOM } = require('jsdom');
  const input = new JSDOM(html);
  const doc = input.window.document;
  const nodes = Array.from(doc.querySelectorAll('img'));
  const retry = nodes.map(im => {
    const text = normalized(im.getAttribute('alt'));
    if (/^(none|presentation)$/i.test(im.getAttribute('role') || '') || im.getAttribute('aria-hidden') === 'true') return false;
    return /^data:image\//i.test(im.getAttribute('src') || '') && isDraftDescription(text) &&
      /^(?:embedded (?:visual|image)|draft (?:source visual|visual|image|alt text)|source visual|extracted (?:image|visual)|visual \d+ from|image\b.*needs description|\[?(?:alt text|describe this image|image description)\b)/i.test(text);
  });
  if (!retry.some(Boolean)) { input.window.close(); return classify(html); }
  const mark = 'data-allo-retry-' + require('node:crypto').randomUUID();
  const initial = nodes.map(node => node.cloneNode(true));
  const fallback = 'Image (needs description)';
  let output;
  try {
    nodes.forEach((node, i) => {
      node.setAttribute(mark, String(i));
      if (retry[i]) {
        node.removeAttribute('data-allo-kind');
        node.setAttribute('alt', fallback);
      } else {
        // Reserve the requested image cap for the unfinished descriptions.
        node.setAttribute('data-allo-kind', 'preserve');
      }
    });
    const result = await classify(input.serialize());
    if (!result || !result.html) throw new Error('No HTML returned from the image classifier.');
    output = new JSDOM(result.html);
    const returned = Array.from(output.window.document.querySelectorAll('img[' + mark + ']'));
    if (returned.length !== nodes.length) throw new Error('Image identities changed. Check the original figures manually.');
    let filled = 0;
    const used = new Set();
    for (const node of returned) {
      const idx = Number(node.getAttribute(mark)), before = initial[idx];
      if (!before || used.has(idx) || before.getAttribute('src') !== node.getAttribute('src')) {
        throw new Error('Image source changed. Check the original figures manually.');
      }
      used.add(idx);
      const alt = normalized(node.getAttribute('alt'));
      if (!retry[idx] || !alt || isDraftDescription(alt) || /^(image|figure|photo|graphic|picture)(?: \d+)?[.]?$/i.test(alt)) {
        node.replaceWith(before.cloneNode(true));
      } else {
        node.removeAttribute(mark);
        filled++;
      }
    }
    return { ...result, html: filled ? output.serialize() : html,
      imageRetry: { candidates: retry.filter(Boolean).length, descriptionsAdded: filled } };
  } finally { input.window.close(); output?.window.close(); }
}

function flagDraftOutput(result, source) {
  const images = imageReview(source), layout = layoutReview(source);
  if (!images && !layout) return result;
  if (images) result.imageReview = images;
  if (layout) result.layoutReview = layout;
  const notices = [images, layout].filter(Boolean).map(r => r.message);
  result.reviewRequired = true;
  result.humanReviewRequired = true;
  result.deliveryStatus = 'review-required';
  result.warnings = [...new Set([...(result.warnings || []), ...notices])];
  result.note = notices.join(' ') + ' ' + (result.note || '');
  return result;
}

// The hub already decodes bounded Flate /ObjStm data for PDF metadata.
// Inspect direct /Alt strings exposed there as a positive warning only.
// A missing hit is never taken as evidence of correct PDF structure or text.
function pdfDraftLabels(objects) {
  const prefix = /\/Alt\b[\0\t\n\f\r ]{0,64}([(<])/g;
  let match, checked = 0, drafts = 0;
  while ((match = prefix.exec(objects)) && ++checked <= 10000) {
    const pos = prefix.lastIndex;
    let bytes;
    if (match[1] === '<') {
      const hex = /^([a-f0-9\s]{2,16384})>/i.exec(objects.slice(pos, pos + 16385));
      if (!hex) continue;
      bytes = Buffer.from(hex[1].replace(/\s/g, ''), 'hex');
    } else {
      let value = '', depth = 1;
      for (let j = pos; j < Math.min(objects.length, pos + 8192); j++) {
        const c = objects[j];
        if (c === '\\') {
          const octal = /^[0-7]{1,3}/.exec(objects.slice(j + 1, j + 4));
          if (octal) {
            value += String.fromCharCode(parseInt(octal[0], 8));
            j += octal[0].length;
          } else if (j + 1 < objects.length) {
            const next = objects[++j];
            // PDF literal string backslash-newline line continuation is elided cleanly
            if (next === '\r') {
              if (objects[j + 1] === '\n') j++;
            } else if (next === '\n') {
              // skip line continuation
            } else {
              value += 'nrtbf'.includes(next) ? ' ' : next;
            }
          }
        } else {
          if (c === '(') depth++;
          if (c === ')' && --depth === 0) break;
          value += c;
        }
      }
      bytes = Buffer.from(value, 'latin1');
    }
    const alt = bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff && bytes.length % 2 === 0
      ? bytes.subarray(2).swap16().toString('utf16le')
      : bytes.toString('utf8');
    if (isDraftDescription(alt)) drafts++;
  }
  return drafts;
}

function ebookImageReview(bytes) {
  let review = null;
  require('./remediation_epub_archive.cjs').visitReviewMarkup(bytes, (markup, part) => {
    const result = imageReview(markup);
    if (!result) return;
    if (!review) review = { code: CODE, alternatives: 0, captions: 0, locations: [], omitted: 0,
      message: 'This e-book contains unfinished image descriptions or figure instructions. Check the source and regenerate the e-book.' };
    review.alternatives += result.alternatives;
    review.captions += result.captions;
    review.omitted += result.omitted;
    for (const issue of result.locations) {
      if (review.locations.length < 100) review.locations.push({ ...issue, part });
      else review.omitted++;
    }
  });
  return review;
}

// Uncontracted BRF uses comma capital indicators and wraps within sentences.
// Only look for explicit review instructions, never attempt back-translation.
function textImageReview(text, braille = false) {
  const value = normalized(braille ? text.replace(/[",]/g, '') : text);
  if (!/\b(?:human alt text (?:review|verification) required|draft alt text (?:requires?|awaiting|pending) (?:human )?review|visual extracted from original PDF|verify meaning and alt text during human review|requires human alt text verification|embedded visual graphic from source document)\b/i.test(value)) return null;
  return { code: CODE, alternatives: 0, captions: 0, locations: [], omitted: 0,
    message: 'Possible draft image instructions in ' + (braille ? 'Braille' : 'the text') + '. Compare this copy with its source before distribution.' };
}

function pdfImageReview(count) {
  return count ? {
    code: CODE, alternatives: count, captions: 0, locations: [], omitted: 0,
    message: count + ' draft PDF image description(s). Compare with the source and rebuild the tagged PDF.',
  } : null;
}

// The contact sheet stays local. A crop can include a nearby label, an
// occlusion or part of a larger design. Never treat it as reviewed alt text.
function pictureReviewPage(result, summary) {
  const { total, cards, errors, next } = result;
  const number = v => {
    if (!Number.isSafeInteger(v) || v < 0) throw Error('Unexpected picture index');
    return v;
  };
  const figure = ({ number: index, page, cell, src }) => {
    if (!/^data:image\/(?:png|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(src)) throw Error('Unexpected picture data');
    const ext = src.startsWith('data:image/png;') ? 'png' : 'jpg';
    const label = 'Page ' + number(page) + ' · Image ' + number(index);
    const where = cell ? 'Table row ' + number(cell.row) + ', column ' + number(cell.column) +
      (cell.onlyImage ? '. Check the name shown in this image.' : '. Check the adjacent text.') : 'Compare this area with the original.';
    return '<figure><figcaption><strong>' + label + '</strong><br>' + where + '</figcaption>' +
      '<img src="' + src + '" alt="Unreviewed crop from page ' + page + ', image ' + index + '">' +
      '<a download="page-' + page + '-image-' + index + '.' + ext + '" href="' + src + '">Download image ' + index +
      ' (' + ext.toUpperCase() + ')</a></figure>';
  };
  // Keep the proof script-free. Source text is rendered only as escaped,
  // isolated text nodes. A crop appears once, including in the table view.
  const used = new Set();
  const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const tables = (result.tables || []).map(({ page, rows }) => {
    const group = cards.filter(c => c.page === page && c.cell);
    if (!group.length || !Array.isArray(rows) || !rows.length || !Array.isArray(rows[0])) return '';
    const id = 'pg' + number(page);
    const headings = rows[0].map((s, j) => '<th scope="col" id="' + id + '-c' + j + '"><bdi>' + escape(s) + '</bdi></th>').join('');
    const body = rows.slice(1).map((row, i) => {
      const cells = row.map((text, j) => {
        const pics = group.filter(c => c.cell.row === i + 2 && c.cell.column === j + 1);
        pics.forEach(c => used.add(c));
        const rowId = id + '-r' + i;
        return (j === 0 ? '<th scope="row" id="' + rowId + '" headers="' + id + '-c0">' :
          '<td headers="' + rowId + ' ' + id + '-c' + j + '">') +
          '<span class="label" aria-hidden="true"><bdi>' + escape(rows[0][j]) + '</bdi></span>' +
          '<bdi>' + escape(text) + '</bdi>' + pics.map(figure).join('') + (j === 0 ? '</th>' : '</td>');
      });
      return '<tr>' + cells.join('') + '</tr>';
    });
    return '<table><caption>Page ' + number(page) + ' · Check the extracted cells against the PDF</caption>' +
      '<thead><tr>' + headings + '</tr></thead><tbody>' + body.join('') + '</tbody></table>';
  }).join('');
  const figures = cards.filter(c => !used.has(c)).map(figure).join('');
  const more = next ? '<p>For the next group, use <code>visual_start</code> ' + number(next) + ' with a new file name.</p>' : '';
  const missed = errors.length ? '<p>Rendering was incomplete on page(s) ' + errors.map(number).join(', ') + '. Check the original.</p>' : '';
  const partial = summary.limited || summary.measured < summary.pageCount;
  return '<!doctype html><html lang="en" data-allo-visual-review="true"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">' +
    '<title>Private picture review</title><style>body{font:1.1rem/1.5 system-ui,sans-serif;margin:0;background:#f1f6f5;color:#153544}' +
    'main{max-width:72rem;margin:auto;padding:clamp(.75rem,3vw,2rem);overflow-wrap:anywhere}p{max-width:70ch}h1{line-height:1.15}' +
    '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:1rem}figure{display:flex;flex-direction:column;justify-content:space-between;gap:.8rem;margin:0;padding:1rem;background:white;border:1px solid #88a6a3;border-radius:.6rem}' +
    'table{width:100%;table-layout:fixed;border-collapse:collapse;margin:1.5rem 0}caption{text-align:start;font-weight:700;padding:.5rem 0}' +
    'td,th{vertical-align:top;text-align:start;padding:.7rem;border:1px solid #8ea6ac;background:white}thead th{background:#163747;color:white}' +
    'th figure,td figure{padding:.4rem;margin-top:.5rem;font-size:1rem;font-weight:400}figure img{min-width:0}.label{display:none}' +
    '@media(max-width:56rem){table,tbody,tbody tr,tbody th,td,caption{display:block}thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}' +
    'tbody th{background:#e2f0f3}tbody tr{margin-bottom:1rem}.label{display:block;font-weight:700;color:#074f52}}' +
    'img{display:block;align-self:center;max-width:100%;max-height:20rem;object-fit:contain}a{color:#075b5e;font-weight:650;padding:.6rem 0}a:focus-visible{outline:3px solid #ae4700}</style></head>' +
    '<body><main><h1>Private picture review</h1><p>Showing ' + cards.length + ' of ' + number(total) + ' candidate image regions. Checked ' +
    number(summary.measured) + ' of ' + number(summary.pageCount) + ' PDF pages.' + (partial ? ' This measurement is partial.' : '') + '</p>' +
    '<p>These crops come from rendered pages. Check their edges, location and purpose before using them. Restore meaningful labels in the right row. Write descriptions in the reading language. Leave decorative images silent.</p>' +
    '<p>Small marks, full-page scans, vector drawings and some repeated images may need a separate visual check. Keep this sheet private.</p>' +
    missed + more + tables + '<div class="grid">' + figures + '</div></main></body></html>';
}

module.exports = { CODE, LAYOUT_CODE, pictureReviewPage, compareSource, inspectLayout, layoutReview, sourceReview, pdfDraftLabels, pdfImageReview, ebookImageReview, textImageReview, isDraftDescription, scanImages, imageReview, applyImageHold, retryDraftImages, flagDraftOutput };
