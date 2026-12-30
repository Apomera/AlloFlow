#!/usr/bin/env node
'use strict';

// Turn the reviewed LTSS HTML into local candidates. Do not modify a kit, the
// original PDF or the global exporters. Rerun the fidelity checks after review.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const JSZip = require('jszip');
const { exportAltFormatNode, exportAccessibleOfficeNode, validateEpubNode } =
  require('../desktop/mcp/remediation_node_exporters.cjs');

const names = {
  docx: '06_ACCESSIBLE_WORD_OMML.docx', epub: '07_ACCESSIBLE_EPUB3_MATHML.epub',
  md: '08_ACCESSIBLE_MARKDOWN.md', brf: '09_BRAILLE_DRAFT.brf',
};
const clean = text => text.replace(/\s+/g, ' ').trim();
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const markdown = s => s.replace(/([\\*_[\]])/g, '\\$1').replace(/</g, '&lt;');
function sourceDocument(html) {
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  doc.querySelectorAll('nav,footer,.skip,.back,.noprint,style,script,meta[http-equiv],meta[name="robots"],meta[name="referrer"]').forEach(el => el.remove());
  doc.querySelectorAll('[tabindex]').forEach(el => el.removeAttribute('tabindex'));
  if (doc.querySelectorAll('table').length !== 21 || doc.querySelectorAll('td').length !== 221) {
    dom.window.close();
    throw new Error('Unexpected LTSS source layout');
  }
  return dom;
}

// Write a record per program. The column name travels with each value, even
// when a reader cannot use visual column alignment or a wide Markdown table.
function linearCopies(doc) {
  const md = [], brf = ['<p>Independent review draft. Uncontracted braille. Specialist review required.</p>'];
  const line = text => brf.push('<p>' + escape(text) + '</p>');
  function inline(node) {
    if (node.nodeType === 3) return markdown(node.nodeValue);
    if (node.tagName === 'BR') return ' ';
    const s = Array.from(node.childNodes, inline).join('');
    if (node.tagName === 'A') return '[' + s + '](<' + node.getAttribute('href') + '>)';
    return node.tagName === 'STRONG' ? '**' + s + '**' : s;
  }
  for (const el of doc.querySelectorAll('h1,h2,h3,h4,h5,p,li,dt,table')) {
    const tag = el.localName;
    const val = node => clean(node.textContent);
    if (tag === 'table') {
      const cols = Array.from(el.rows[0].cells, val);
      md.push('**' + markdown(val(el.caption)) + '**');
      line(val(el.caption));
      for (const tr of Array.from(el.rows).slice(1)) {
        const record = Array.from(tr.cells, (cell, i) => [cols[i], val(cell)]);
        md.push(record.map(([label, v]) => '- **' + markdown(label) + '** — ' + markdown(v)).join('\n'));
        line(record.map(([label, v]) => label + ' — ' + v).join('\n'));
      }
    } else if (tag === 'dt') {
      const definition = val(el.nextElementSibling);
      md.push('- **' + val(el) + '** — ' + definition);
      line(val(el) + ' — ' + definition);
    } else {
      const pre = /^h\d$/.test(tag) ? '#'.repeat(Number(tag[1])) + ' ' : tag === 'li' ? '- ' : '';
      md.push(pre + clean(inline(el)));
      const fragment = el.cloneNode(true);
      fragment.querySelectorAll('br').forEach(br => br.replaceWith(' '));
      line(val(fragment));
    }
  }
  return { md: md.join('\n\n') + '\n', brailleHtml: '<html lang="en-US"><body>' + brf.join('\n') + '</body></html>' };
}

async function braille(html) {
  const result = await exportAltFormatNode({ format: 'brf', html, builderOptions: { cellsPerLine: 40 } });
  if (!result.supported || result.droppedCharacters !== 0 || result.grade !== 1 ||
      result.brf.split(/\r?\n/).some(line => line.length > 40)) {
    throw new Error('Check the Braille translation, character coverage and line width');
  }
  // The generic wrapper hard-wraps at cell 40, even in the middle of the
  // digits of a DOI. Move the break to the previous slash in long citations.
  // Preserve every cell and leave the shared translator unchanged.
  const draft = result.brf.replace(/\r\n/g, '\n');
  const wrapped = draft.replace(/^("<HTTPS3_\/_\/\S+)\n(\S+">4)(?=\s|$)/gm, (match, first, last) => {
    if (first.length !== 40) return match;
    const at = first.lastIndexOf('_/') + 2;
    return first.slice(0, at) + '\n' + first.slice(at) + last;
  });
  if (wrapped.replaceAll('\n', '') !== draft.replaceAll('\n', '') ||
      wrapped.split('\n').some(line => line.length > 40)) throw new Error('Check Braille citation wrapping');
  return Buffer.from(wrapped, 'ascii');
}

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const tags = (node, name) => Array.from(node.getElementsByTagNameNS(W, name));
const set = (node, k, v) => node.setAttributeNS(W, 'w:' + k, String(v));
function widths(caption, count) {
  if (caption.endsWith('— coverage')) return [2390, 1570, 2210, 4054];
  if (count === 5) return [3424, 1700, 1700, 1700, 1700];
  if (count === 4) return [3234, 1990, 2500, 2500];
  if (count === 3) return [4074, 3390, 2760];
  if (count === 2) return [3000, 7224];
  throw new Error('Unexpected column count');
}


async function wordFooter(pkg, xml, create) {
  const rels = 'word/_rels/document.xml.rels';
  const ns = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const ref = create('footerReference', { type: 'default' });
  ref.setAttributeNS(ns, 'r:id', 'ltssFooter');
  tags(xml, 'sectPr')[0].prepend(ref);
  set(tags(xml, 'pgMar')[0], 'footer', 455);
  pkg.file(rels, (await pkg.file(rels).async('string')).replace('</Relationships>',
    '<Relationship Id="ltssFooter" Type="' + ns + '/footer" Target="footer1.xml"/></Relationships>'));
  pkg.file('[Content_Types].xml', (await pkg.file('[Content_Types].xml').async('string')).replace('</Types>',
    '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>'));
  pkg.file('word/footer1.xml', '<w:ftr xmlns:w="' + W + '"><w:p><w:r><w:rPr><w:color w:val="3D5860"/>' +
    '<w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">Maine LTSS   /   Spring 2025     •     Independent reading draft       /       </w:t></w:r>' +
    '<w:fldSimple w:instr="PAGE"><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>');
}

async function wordCopy(dom) {
  const doc = dom.window.document;
  // Word has no definition list. Keep each term with its expansion.
  for (const dt of doc.querySelectorAll('dt')) {
    const dd = dt.nextElementSibling;
    const p = doc.createElement('p'), label = doc.createElement('strong');
    label.textContent = dt.textContent;
    p.append(label, ' — ' + dd.textContent);
    dt.replaceWith(p);
    dd.remove();
  }
  const res = await exportAccessibleOfficeNode({ format: 'docx', title: doc.title, html: dom.serialize() });
  if (!res.supported || res.counts?.tables !== 21) throw new Error('Check Word export');
  const pkg = await JSZip.loadAsync(Buffer.from(res.b64, 'base64'));
  const xml = new JSDOM(await pkg.file('word/document.xml').async('string'), { contentType: 'text/xml' });
  try {
    const body = xml.window.document;
    const create = (name, attrs = {}) => {
      const el = body.createElementNS(W, 'w:' + name);
      Object.entries(attrs).forEach(([k, v]) => set(el, k, v));
      return el;
    };
    const margin = tags(body, 'pgMar')[0];
    for (const side of ['top', 'right', 'bottom', 'left']) set(margin, side, 1008);
    // Give every dollar figure space on US Letter and repeat the header on
    // continuation pages. Retain the exporter's captions and first-column flags.
    for (const table of tags(body, 'tbl')) {
      const cap = tags(table, 'tblCaption')[0].getAttributeNS(W, 'val');
      const grid = tags(table, 'gridCol'), sizes = widths(cap, grid.length);
      set(tags(table, 'tblW')[0], 'w', 10224);
      const caption = table.nextElementSibling;
      if (caption?.localName !== 'p' || caption.textContent !== cap) throw new Error('Check caption ' + cap);
      table.before(caption);
      const padding = create('tblCellMar');
      for (const edge of ['top', 'left', 'bottom', 'right']) {
        padding.append(create(edge, { w: edge === 'left' || edge === 'right' ? 95 : 12, type: 'dxa' }));
      }
      tags(table, 'tblLook')[0].before(create('tblLayout', { type: 'fixed' }), padding);
      grid.forEach((cell, c) => set(cell, 'w', sizes[c]));
      const rows = tags(table, 'tr');
      rows.forEach((row, r) => tags(row, 'tc').forEach((cell, c) => {
        set(tags(cell, 'tcW')[0], 'w', sizes[c]);
        if (r === 0) tags(cell, 'tcPr')[0].append(create('shd', { val: 'clear', fill: 'DAEFE9' }));
        const para = tags(cell, 'p')[0];
        const props = create('pPr');
        if (r < rows.length - 1) props.append(create('keepNext'));
        props.append(create('spacing', { before: 65, after: 65, line: 262, lineRule: 'auto' }));
        para.prepend(props);
      }));
    }
    const paragraphs = tags(body, 'p').filter(p => p.parentNode.localName === 'body');
    const firstSource = paragraphs.find(p => p.textContent.startsWith('Source pages 3'));
    const targets = [
      ['Table 7. Community support, FFY 2023', 'Family caregiver support and expenditures'],
      ['Table 9. Independent housing and assisted living, SFY 2023', 'Housing with services and monthly costs'],
      ['Supporting Family Care Partners', 'Respite, adult day services and training'],
      ['Non-Discrimination Notice', 'Request another format'],
    ];
    targets.forEach(([heading, label], i) => {
      const dest = paragraphs.find(p => p.textContent === heading);
      if (!dest || !firstSource) throw new Error('Check Word navigation for ' + heading);
      const name = 'LTSS' + (i + 1);
      tags(dest, 'r')[0].before(create('bookmarkStart', { id: i, name }));
      dest.append(create('bookmarkEnd', { id: i }));
      const para = create('p'), link = create('hyperlink', { anchor: name }), run = create('r');
      const style = create('rPr'), text = create('t');
      style.append(create('color', { val: '005369' }), create('u', { val: 'single' }));
      text.textContent = label;
      run.append(style, text);
      link.append(run);
      para.append(link);
      firstSource.before(para);
    });
    for (const p of paragraphs.filter(p => /^Source pages? \d/.test(p.textContent))) {
      const props = create('pPr');
      props.append(create('keepNext'));
      if (tags(p.nextElementSibling, 'pStyle')[0]?.getAttributeNS(W, 'val') === 'Heading2') {
        props.append(create('pageBreakBefore'));
      }
      p.prepend(props);
    }
    await wordFooter(pkg, body, create);
    pkg.file('word/document.xml', xml.serialize());
    const styles = await pkg.file('word/styles.xml').async('string');
    pkg.file('word/styles.xml', styles.replace('<w:lang w:val="en-US"/>',
      '<w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="22"/><w:lang w:val="en-US"/>')
      .replaceAll('<w:b/><w:sz', '<w:b/><w:color w:val="103947"/><w:sz')
      .replace('<w:i/><w:sz w:val="20"/>', '<w:b/><w:color w:val="035E56"/><w:sz w:val="24"/>')
      .replaceAll('<w:keepNext/><w:outlineLvl', '<w:keepNext/><w:spacing w:before="130" w:after="140"/><w:outlineLvl')
      .replaceAll('w:val="36"', 'w:val="48"').replaceAll('w:val="30"', 'w:val="36"')
      .replaceAll('w:color="auto"', 'w:color="92B2AF"').replace('w:val="0563C1"', 'w:val="005369"')
      .replace('<w:pPrDefault/>', '<w:pPrDefault><w:pPr><w:widowControl/><w:spacing w:after="145" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault>'));
    return pkg.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  } finally {
    xml.window.close();
  }
}

async function epubCopy(dom, css) {
  const doc = dom.window.document;
  const style = doc.createElement('style');
  // Preserve user font and background settings in the reading system.
  style.textContent = 'body{line-height:1.5;overflow-wrap:anywhere} table{width:100%;border-collapse:collapse;text-align:left} caption{font-weight:bold;text-align:left} th,td{padding:.5em;border-bottom:1px solid;vertical-align:top} dt{font-weight:bold} ' +
    css.slice(css.indexOf('@media screen'), css.indexOf('@media(forced-colors')).replaceAll('var(--navy)', '#103947').replaceAll('var(--sea)', '#035e56').replaceAll('var(--rule)', '#b7ceca').replace('background:white}', 'background:white;color:#172f3a}');
  doc.head.append(style);
  const result = await exportAltFormatNode({ format: 'epub', title: doc.title, html: dom.serialize() });
  style.remove();
  if (!result.supported || !result.valid) throw new Error('Check EPUB package');
  const files = result.files;
  const opf = 'OEBPS/content.opf';
  files[opf] = files[opf].replace('AlloFlow Document Pipeline', 'Maine Department of Health and Human Services')
    .replace(/\s*<meta property="schema:accessibilityFeature">alternativeText<\/meta>/, '')
    .replace(/<meta property="schema:accessibilitySummary">.*?<\/meta>/,
      '<meta property="schema:accessibilitySummary">Independent text adaptation by AlloFlow. Headings, a navigation list and labeled tables cover the narrative, tables and four figures. Human review in reading systems is pending.</meta>');
  if (!files['OEBPS/content.xhtml'].includes('data-label') || !validateEpubNode(files).valid) {
    throw new Error('EPUB data or structure needs review');
  }
  const zip = new JSZip();
  zip.file('mimetype', files.mimetype, { compression: 'STORE' });
  for (const [name, value] of Object.entries(files)) if (name !== 'mimetype') zip.file(name, value);
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

async function alternatives(html) {
  const dom = sourceDocument(html);
  try {
    const source = new JSDOM(html);
    const css = source.window.document.querySelector('style').textContent;
    source.window.close();
    const { md, brailleHtml } = linearCopies(dom.window.document);
    return {
      md: Buffer.from(md), brf: await braille(brailleHtml),
      epub: await epubCopy(dom, css), docx: await wordCopy(dom),
    };
  } finally {
    dom.window.close();
  }
}

if (require.main === module) {
  const kit = path.resolve(__dirname, '../review_kits/usm-cutler-2026-12');
  const file = path.join(kit, 'remediated_documents/cutler_disability_doc1/01_ACCESSIBLE_HTML_PREFERRED.html');
  alternatives(fs.readFileSync(file, 'utf8')).then(copies => {
    const output = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-ltss-'));
    for (const [key, bytes] of Object.entries(copies)) {
      fs.writeFileSync(path.join(output, names[key]), bytes, { flag: 'wx' });
    }
    console.log('Candidate copies for manual review', output);
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}

module.exports = { names, alternatives, sourceDocument, linearCopies, braille };
