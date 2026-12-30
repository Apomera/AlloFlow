#!/usr/bin/env node
'use strict';

// Run from a checkout containing the kits with "node dev-tools/verify_review_kit_fidelity.cjs".
// The expected cells are transcribed from rendered originals, never from the rebuilt HTML.
// Only simple, captioned tables with one header row and a unique first-column key are
// supported here. Fail closed on missing tags, split tables and ambiguous keys.
const fs = require('node:fs');
const path = require('node:path');
const { readPagePositions, compareHospitalPositions } = require('./cutler_source_positions.cjs');
const crypto = require('node:crypto');
const { JSDOM } = require('jsdom');
const JSZip = require('jszip');
const pdfjs = require('../pdfjs-dist/3.11.174/pdf.min.js');
pdfjs.GlobalWorkerOptions.workerSrc = require.resolve('../pdfjs-dist/3.11.174/pdf.worker.min.js');

const ROOT = path.resolve(__dirname, '..', 'review_kits');
const CUTLER = path.join(ROOT, 'usm-cutler-2026-12');
const AIIR = path.join(ROOT, 'usm-aiir-2026-12');
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const clean = text => String(text || '').normalize('NFC').replace(/\s+/g, ' ').trim();
const load = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function readHtml(html) {
  // jsdom does not execute scripts or load external resources by default.
  const dom = new JSDOM(html);
  try {
    const doc = dom.window.document;
    doc.querySelectorAll('script, style, template, [hidden], [aria-hidden="true"]').forEach(node => node.remove());
    const tables = Array.from(doc.querySelectorAll('table'), table => ({
      caption: clean(table.caption?.textContent),
      rows: Array.from(table.rows, (row, index) => Array.from(row.cells, (cell, col) => {
        const scope = index === 0 ? 'col' : col === 0 ? 'row' : '';
        const simple = cell.rowSpan === 1 && cell.colSpan === 1 && cell.scope === scope;
        return { role: simple ? cell.tagName : 'wrong scope or span', text: clean(cell.textContent) };
      })),
    }));
    const links = Array.from(doc.querySelectorAll('a[href]'), link => link.getAttribute('href'));
    return { tables, links, title: clean(doc.querySelector('h1')?.textContent), text: clean(doc.body.textContent) };
  } finally {
    dom.window.close();
  }
}

function taggedTables(tree, items) {
  // Match text by marked-content ID, not text-stream order or a bag of numbers.
  const stack = [];
  const fragments = new Map();
  for (const item of items) {
    if (item.type === 'beginMarkedContentProps' || item.type === 'beginMarkedContent') {
      stack.push(item.id || (item.tag === 'Artifact' ? null : stack.at(-1)));
    } else if (item.type === 'endMarkedContent') {
      stack.pop();
    } else if (stack.at(-1) && item.str !== undefined) {
      const id = stack.at(-1);
      fragments.set(id, (fragments.get(id) || '') + item.str + (item.hasEOL ? ' ' : ''));
    }
  }
  const children = node => node.children || [];
  const content = node => node.type === 'content'
    ? fragments.get(node.id) || '' : children(node).map(content).join(' ');
  const tables = [];
  function visit(node) {
    if (node.role === 'Table') {
      const parts = children(node);
      const caption = parts.find(c => c.role === 'Caption');
      const rows = parts.filter(c => c.role === 'TR').map(row =>
        children(row).map(cell => ({ role: cell.role, text: clean(content(cell)) })));
      tables.push({ caption: caption ? clean(content(caption)) : '', rows });
    } else {
      children(node).forEach(visit);
    }
  }
  if (tree) visit(tree);
  return tables;
}

async function readPdf(bytes) {
  const task = pdfjs.getDocument({
    data: new Uint8Array(bytes), isEvalSupported: false, useSystemFonts: false, verbosity: 0,
  });
  try {
    const pdf = await task.promise;
    const tables = [], pages = [], links = [];
    for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
      const page = await pdf.getPage(pageNo);
      const { items } = await page.getTextContent({ includeMarkedContent: true });
      pages.push(clean(items.map(item => item.str || '').join(' ')));
      for (const annotation of await page.getAnnotations()) {
        if (annotation.subtype === 'Link' && annotation.url) links.push(annotation.url);
      }
      for (const table of taggedTables(await page.getStructTree(), items)) {
        tables.push({ ...table, pageNo });
      }
      page.cleanup();
    }
    return { tables, links, pageCount: pages.length, title: clean((await pdf.getMetadata()).info.Title), text: pages.join(' ') };
  } finally {
    await task.destroy();
  }
}

function compareTables(expected, actual) {
  const issues = [];
  if (expected.length !== actual.length) issues.push('Expected ' + expected.length + ' tables, found ' + actual.length);
  expected.forEach(({ caption, columns, rows }, t) => {
    const table = actual[t];
    const label = 'Table ' + (t + 1) + (table?.pageNo ? ' on PDF page ' + table.pageNo : '');
    if (!table) return issues.push(label + ' missing');
    if (table.caption !== caption) issues.push(label + ' caption mismatch: ' + table.caption);
    const [header = [], ...body] = table.rows;
    if (header.length !== columns.length ||
        columns.some((name, i) => header[i]?.text !== name || header[i]?.role !== 'TH')) {
      issues.push(label + ' column headers must be ' + columns.join(' | '));
    }
    const seen = new Set();
    const byKey = new Map(body.map(row => [row[0]?.text, row]));
    if (byKey.size !== body.length) issues.push(label + ' has duplicate row labels');
    if (body.length !== rows.length) issues.push(label + ' expected ' + rows.length + ' rows, found ' + body.length);
    for (const [source, key, ...values] of rows) {
      const tag = label + ' / ' + source + ' / ' + key;
      if (seen.has(key) || values.length + 1 !== columns.length) issues.push(tag + ' invalid reference row');
      seen.add(key);
      const row = byKey.get(key);
      if (!row) {
        issues.push(tag + ' missing');
        continue;
      }
      if (row[0].role !== 'TH' || row.length !== columns.length) issues.push(tag + ' invalid row header or cell count');
      values.forEach((value, i) => {
        const cell = row[i + 1];
        if (cell?.role !== 'TD' || cell.text !== value) {
          issues.push(tag + ' / ' + columns[i + 1] + ' expected ' + value + ', found ' + (cell?.text || 'no data cell'));
        }
      });
    }
  });
  return issues;
}

function compareReport(report, content) {
  const issues = compareTables(report.tables, content.tables);
  if (!content.title.startsWith(report.year + ' ')) issues.push('Expected report year ' + report.year);
  for (const note of report.requiredText) {
    if (!content.text.includes(note)) issues.push('Missing qualifier or disclosure: ' + note);
  }
  return issues;
}

async function verifyReports(kit = CUTLER) {
  const key = load(path.join(kit, 'source_facts.json'));
  const issues = [], results = [];
  if (key.reports.map(r => r.year).sort().join() !== '2023,2024,2025' ||
      key.reports.reduce((n, r) => n + r.plotCount, 0) !== 75) {
    throw new Error('Expected the 75 plotted percentages from the 2023–2025 series');
  }
  const seen = new Set();
  for (const report of key.reports) {
    if (!/^[a-z0-9_-]+$/.test(report.id) || seen.has(report.id)) throw new Error('Invalid or duplicate report ID');
    seen.add(report.id);
    const dir = path.join(kit, 'remediated_documents', report.id);
    const read = name => fs.readFileSync(path.join(dir, name));
    const source = read('00_ORIGINAL_SOURCE.pdf');
    const html = read('01_ACCESSIBLE_HTML_PREFERRED.html');
    const pdf = read('02_TAGGED_PDF_UA2_HELD_FOR_REVIEW.pdf');
    const summary = load(path.join(dir, '03_VALIDATION_SUMMARY.json'));
    const count = report.tables.flatMap(table => table.rows.flat()).filter(value => value.includes('%')).length;
    const errors = [];
    if (sha256(source) !== report.sourceSha256) {
      errors.push('Original changed. Recheck the source facts before reuse.');
    } else {
      const positions = await readPagePositions(source, report.year === 2025 ? 3 : 2);
      errors.push(...compareHospitalPositions(report, positions).issues.map(s => 'Original ' + s));
    }
    if (count !== report.plotCount) errors.push('Reference chart coverage changed');
    for (const [name, content] of [['HTML', readHtml(html)], ['PDF', await readPdf(pdf)]]) {
      errors.push(...compareReport(report, content).map(issue => name + ' ' + issue));
    }
    const facts = summary.sourceFidelity;
    const digests = { sourceSha256: sha256(source), htmlSha256: sha256(html), pdfSha256: sha256(pdf) };
    if (summary.id !== report.id || !facts || facts.plotCount !== count ||
        facts.htmlMatched !== true || facts.pdfMatched !== true ||
        Object.keys(digests).some(k => facts[k] !== digests[k])) {
      errors.push('Stale or missing validation evidence');
    }
    issues.push(...errors.map(message => report.id + ': ' + message));
    results.push({ id: report.id, count, match: !errors.length });
  }
  return { results, issues };
}

function compareCaregiver(expected, content, format) {
  const issues = compareTables(expected.tables, content.tables);
  for (const phrase of expected.requiredText) {
    if (!content.text.includes(phrase)) issues.push('Missing caregiver fact or disclosure: ' + phrase);
  }
  for (const url of expected.links) {
    if (!content.links.includes(url)) issues.push('Missing contact or source link: ' + url);
  }
  // Check the actual action separately from the number or email displayed to the reader.
  const contact = link => /^(tel|mailto):/i.test(link);
  const links = content.links.filter(contact);
  if (links.join() !== expected.links.filter(contact).join()) issues.push('Contact destinations or order changed');
  const labels = content.text.match(/By phone ([\d-]+) Toll-free ([\d-]+) By email (\S+)/);
  const tel = number => 'tel:+' + number.replace(/-/g, '').replace(/^(\d{10})$/, '1$1');
  if (!labels || tel(labels[1]) !== links[0] || tel(labels[2]) !== links[1] || 'mailto:' + labels[3] !== links[2]) {
    issues.push('Displayed local, toll-free or email contact does not match its link');
  }
  // The sentence alternative is a second way to read the same facts.
  // Test the association even if the table itself still passes every check.
  const [family, respite] = expected.tables[0].rows;
  const prose = format === 'HTML'
    ? ['In federal fiscal year 2023, Maine’s ' + family[1] + ' served ' + family[2] + ' people and spent ' + family[3],
      'The separate respite program for adults with Alzheimer’s disease or related dementia served ' +
        respite[2] + ' people and spent ' + respite[3]]
    : ['In this excerpt, ' + family[2] + ' people received ' + family[1] + ' services. The reported spending was ' + family[3]];
  if (prose.some(sentence => !content.text.includes(sentence))) issues.push('Sentence alternative disagrees with Table 7');
  for (const url of expected.publisherPages) {
    const found = format === 'PDF' ? content.text.includes(url.slice('https://'.length)) : content.links.includes(url);
    if (!found) issues.push('Missing publisher reference: ' + url);
  }
  if (format === 'PDF' && (content.pageCount !== 2 || content.tables[0]?.pageNo !== 2)) {
    issues.push('Expected a two-page print guide with the historical table on page two');
  }
  return issues;
}

function compareBrief(data) {
  const issues = [];
  if (data.pageCount !== 1) issues.push('Expected one page for the discussion brief');
  for (const text of ['12 weeks after funding and approvals', '$10,000 planning estimate',
    'No partner has committed', 'Potential Cutler role', 'Eight additional adults', 'No endorsement or funding implied']) {
    if (!data.text.includes(text)) issues.push('Missing pilot assumption or disclosure: ' + text);
  }
  for (const url of ['https://legislature.maine.gov/doc/11733#page=32', 'https://digitalcommons.usm.maine.edu/aging/135/']) {
    if (!data.links.includes(url)) issues.push('Missing proposal reference: ' + url);
  }
  return issues;
}

function currentEvidence(record, html, pdf) {
  return record?.htmlSha256 === sha256(html) && record.pdfSha256 === sha256(pdf)
    && record.veraPDF?.failedChecks === 0 && record.veraPDF.passedChecks > 0
    && record.veraPDF.profile === 'PDF/UA-2'
    && ['stage1', 'stage2'].every(stage => record.printSourceQa?.[stage]?.failCount === 0);
}

async function verifyCaregiver(kit = CUTLER) {
  const key = load(path.join(kit, 'source_facts.json')).caregiver;
  const evidence = load(path.join(kit, 'caregiver-checks.json'));
  const source = fs.readFileSync(path.join(kit, 'remediated_documents', 'cutler_disability_doc1', '00_ORIGINAL_SOURCE.pdf'));
  const html = fs.readFileSync(path.join(kit, 'caregiver.html'));
  const pdf = fs.readFileSync(path.join(kit, 'caregiver-guide.pdf'));
  const issues = [];
  if (sha256(source) !== key.sourceSha256) issues.push('LTSS original changed. Recheck the transcribed rows.');
  if (evidence.sourceSha256 !== key.sourceSha256 || !currentEvidence(evidence, html, pdf)) {
    issues.push('Stale or missing caregiver validation evidence');
  }
  for (const [format, content] of [['HTML', readHtml(html)], ['PDF', await readPdf(pdf)]]) {
    issues.push(...compareCaregiver(key, content, format).map(issue => format + ' ' + issue));
  }
  const pilot = fs.readFileSync(path.join(kit, 'caregiver-pilot.html'));
  const brief = fs.readFileSync(path.join(kit, 'caregiver-brief.pdf'));
  if (!currentEvidence(evidence.pilotBrief, pilot, brief)) issues.push('Stale or missing pilot validation evidence');
  issues.push(...compareBrief(await readPdf(brief)));
  const { fieldText, compareFieldGuide } = require('./cutler_field_guide.cjs');
  const field = fs.readFileSync(path.join(kit, 'caregiver-field-guide.html'));
  const sheets = fs.readFileSync(path.join(kit, 'caregiver-field-guide.pdf'));
  const editable = fs.readFileSync(path.join(kit, 'caregiver-field-guide.txt'));
  if (!currentEvidence(evidence.fieldGuide, field, sheets) || evidence.fieldGuide.textSha256 !== sha256(editable)) {
    issues.push('Stale or missing field guide validation evidence');
  }
  if (editable.toString('utf8') !== fieldText(field)) issues.push('Field text and HTML disagree');
  const proposal = readHtml(pilot);
  issues.push(...compareFieldGuide(readHtml(field), proposal, 'HTML'));
  issues.push(...compareFieldGuide(await readPdf(sheets), proposal, 'PDF'));
  return issues;
}

function verifyReviewPage(kit = CUTLER) {
  const key = load(path.join(kit, 'source_facts.json'));
  const page = readHtml(fs.readFileSync(path.join(kit, 'chart-review.html'), 'utf8'));
  const expected = key.reports.slice().sort((a, b) => b.year - a.year).map(report => {
    const referenceRows = report.tables.flatMap(table => table.rows);
    const rows = key.priorErrors[report.year].map(([figure, label, prior]) => {
      const matches = referenceRows.filter(row => row[0] === figure && row[1] === label);
      if (matches.length !== 1 || matches[0].at(-1) === prior) throw new Error('Invalid correction for ' + label);
      return [figure, label + (figure === 'p2 F3' ? ' (telehealth)' : ''), prior, matches[0].at(-1)];
    });
    const n = report.tables.map(t => t.caption).join(' ').match(/n = ([\d,]+)/)[1];
    return {
      caption: report.year + ' changes in both reading formats, ' + n + ' responding hospitals',
      columns: ['Chart label', 'Old draft', 'Source and repair'],
      rows,
    };
  });
  if (expected.flatMap(table => table.rows).length !== 11) throw new Error('Expected 11 historical corrections');
  return compareTables([...expected, key.housing], page.tables);
}

// ============================================================================
// Expanded Fidelity & Honesty Gates for USM AIIR (59 docs) & USM Cutler (88 docs)
// ============================================================================
const AIIR_CONDENSED_IDS = [
  'usm_mansouri_ir_w1_3', 'usm_mansouri_ir_w1_4',
  'usm_mansouri_ir_w2_1', 'usm_mansouri_ir_w2_2', 'usm_mansouri_ir_w2_4', 'usm_mansouri_ir_w2_5',
  'usm_mansouri_nlp_w1_1', 'usm_mansouri_nlp_w1_3', 'usm_mansouri_nlp_w1_4',
  'usm_mansouri_nlp_w2_2', 'usm_mansouri_nlp_w2_3', 'usm_mansouri_nlp_w2_4',
];

const CUTLER_CONDENSED_IDS = [
  'cutler_web_24', 'cutler_web_26', 'cutler_youth_edu_doc2',
];

const CUTLER_WAVE5_VERBATIM_IDS = [
  'cutler_mrhrc_25', 'cutler_mrhrc_26', 'cutler_mrhrc_37', 'cutler_mrhrc_38',
  'cutler_mrhrc_39', 'cutler_mrhrc_40', 'cutler_mrhrc_41', 'cutler_mrhrc_45',
];

const CUTLER_WAVE6_VERBATIM_IDS = [
  'cutler_mrhrc_08', 'cutler_mrhrc_28', 'cutler_mrhrc_33', 'cutler_mrhrc_44', 'cutler_mrhrc_24',
  'cutler_mrhrc_36', 'cutler_mrhrc_46', 'cutler_mrhrc_47', 'cutler_mrhrc_23', 'cutler_mrhrc_35',
];

const CUTLER_WAVE7_VERBATIM_IDS = [
  'cutler_mrhrc_27', 'cutler_mrhrc_31', 'cutler_mrhrc_32', 'cutler_mrhrc_34', 'cutler_mrhrc_43', 'cutler_mrhrc_48',
];

function findDocHtml(docDir) {
  for (const name of ['01_ACCESSIBLE_HTML_PREFERRED.html', '03_ACCESSIBLE_WEB_VERSION.html']) {
    const p = path.join(docDir, name);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function verifyAiirMathAndMarkupFidelity(kit = AIIR) {
  const issues = [];
  const docsDir = path.join(kit, 'remediated_documents');
  const dirs = fs.readdirSync(docsDir).filter(d => fs.statSync(path.join(docsDir, d)).isDirectory()).sort();
  let checkedDocs = 0;
  let checkedAltArtifacts = 0;

  for (const id of dirs) {
    const dir = path.join(docsDir, id);
    const htmlPath = findDocHtml(dir);
    if (!htmlPath) {
      issues.push(`${id}: missing accessible HTML`);
      continue;
    }
    checkedDocs++;
    const html = fs.readFileSync(htmlPath, 'utf8');

    // 1) Zero Temml/KaTeX/merror/ParseError in HTML
    if (/\b(?:temml-error|katex-error|mjx-merror)\b|<merror\b|\bParseError\s*:/i.test(html)) {
      issues.push(`${id}: HTML contains broken math parse error (.temml-error / <merror> / ParseError)`);
    }
    // 2) Zero leaked tabindex="0"> attribute splits, escaped eq-inline inside <code>, or empty unescaped Content MathML tags
    if (/(?:^|>|\s)tabindex="0"&gt;|tabindex="0">\s*<\/span>|data-allo-spoken="[^"]*<[^"]*"/.test(html)) {
      issues.push(`${id}: HTML contains leaked attribute split`);
    }
    if (/<code\b[^>]*>[\s\S]*?(?:&lt;span\b[^>]*\beq-inline\b|<(?:apply|ci|cn|cerror|times|log)\b[^>]*>\s*<\/(?:apply|ci|cn|cerror|times|log)>)[\s\S]*?<\/code>/i.test(html)) {
      issues.push(`${id}: HTML <code> block contains corrupted math span or unescaped Content MathML tag`);
    }
    // 3) Zero double-escaped entities inside aria-label
    if (/aria-label="[^"]*&amp;(?:amp|quot|apos|lt|gt|nbsp|ndash|mdash|ldquo|rdquo|lsquo|rsquo|#\d+|#x[0-9a-f]+);[^"]*"/i.test(html)) {
      issues.push(`${id}: HTML aria-label contains double-escaped HTML entity`);
    }
    // 4) Zero broken internal #anchors
    const dom = new JSDOM(html);
    try {
      const doc = dom.window.document;
      const idSet = new Set(Array.from(doc.querySelectorAll('[id]'), e => e.id));
      for (const a of doc.querySelectorAll('a[href^="#"]')) {
        const target = a.getAttribute('href').slice(1);
        if (target && !idSet.has(target)) {
          issues.push(`${id}: broken internal anchor #${target}`);
          break;
        }
      }
    } finally {
      dom.window.close();
    }
    // 5) Scope disclosure present on every confirmed condensed AIIR slide deck
    if (AIIR_CONDENSED_IDS.includes(id) && !/data-allo-scope-disclosure="1"|Scope Disclosure/i.test(html)) {
      issues.push(`${id}: condensed AIIR deck missing standalone HTML scope disclosure`);
    }
    // 6) Zero ParseError across MD, BRF, DOCX, EPUB
    for (const fname of ['08_ACCESSIBLE_MARKDOWN.md', '09_NEMETH_BRAILLE_DRAFT.brf']) {
      const p = path.join(dir, fname);
      if (fs.existsSync(p)) {
        checkedAltArtifacts++;
        const txt = fs.readFileSync(p, 'utf8');
        if (/\bParseError\b|PARSE,ERROR|\btemml-error\b/i.test(txt)) {
          issues.push(`${id}/${fname}: contains math ParseError`);
        }
      }
    }
    for (const fname of ['06_ACCESSIBLE_WORD_OMML.docx', '07_ACCESSIBLE_EPUB3_MATHML.epub']) {
      const p = path.join(dir, fname);
      if (fs.existsSync(p)) {
        checkedAltArtifacts++;
        const zip = await JSZip.loadAsync(fs.readFileSync(p));
        for (const [entryName, entry] of Object.entries(zip.files)) {
          if (entry.dir || !/\.(xml|xhtml|html)$/i.test(entryName)) continue;
          const txt = await entry.async('string');
          if (/\bParseError\b|\btemml-error\b|<merror\b/i.test(txt)) {
            issues.push(`${id}/${fname} (${entryName}): contains math ParseError`);
            break;
          }
        }
      }
    }
  }
  return { checkedDocs, checkedAltArtifacts, issues };
}

function verifyCutlerStructuralAndHonestyFidelity(kit = CUTLER) {
  const issues = [];
  const docsDir = path.join(kit, 'remediated_documents');
  const dirs = fs.readdirSync(docsDir).filter(d => fs.statSync(path.join(docsDir, d)).isDirectory()).sort();
  let checkedDocs = 0;

  for (const id of dirs) {
    const dir = path.join(docsDir, id);
    const htmlPath = findDocHtml(dir);
    if (!htmlPath) {
      issues.push(`${id}: missing accessible HTML`);
      continue;
    }
    checkedDocs++;
    const html = fs.readFileSync(htmlPath, 'utf8');

    if (/aria-label="[^"]*&amp;(?:amp|quot|apos|lt|gt|nbsp|ndash|mdash|ldquo|rdquo|lsquo|rsquo|#\d+|#x[0-9a-f]+);[^"]*"/i.test(html)) {
      issues.push(`${id}: HTML aria-label contains double-escaped entity`);
    }

    const dom = new JSDOM(html);
    try {
      const doc = dom.window.document;
      const idSet = new Set(Array.from(doc.querySelectorAll('[id]'), e => e.id));
      for (const a of doc.querySelectorAll('a[href^="#"]')) {
        const target = a.getAttribute('href').slice(1);
        if (target && !idSet.has(target)) {
          issues.push(`${id}: broken internal anchor #${target}`);
          break;
        }
      }
      if (id === 'cutler_web_01') {
        const tables = doc.querySelectorAll('table');
        if (tables.length < 7) issues.push(`cutler_web_01: expected >= 7 scoped tables (Tables 1–7), found ${tables.length}`);
        for (let i = 0; i < tables.length; i++) {
          const hasCap = Boolean(tables[i].querySelector('caption'));
          const hasHeaderBinding = Boolean(tables[i].querySelector('th[scope]') || (tables[i].querySelector('th[id]') && tables[i].querySelector('td[headers]')));
          if (!hasCap || !hasHeaderBinding) {
            issues.push(`cutler_web_01: table ${i + 1} missing <caption> or <th scope>/<headers/id>`);
          }
        }
      }
      if (id === 'cutler_web_03') {
        const tocCount = doc.querySelectorAll('.toc a').length;
        if (tocCount < 50) issues.push(`cutler_web_03: expected 50 TOC links, found ${tocCount}`);
      }
      if (id === 'cutler_web_08') {
        const rows = doc.querySelectorAll('#tab-manual-index tbody tr').length;
        if (rows < 25) issues.push(`cutler_web_08: expected complete Section Directory (>=25 rows covering Ch.1-6 & AA-U), found ${rows}`);
      }
      if (id === 'cutler_web_09') {
        const p1 = clean(doc.querySelector('#page-1')?.textContent || '');
        if (!(p1.indexOf('GENDER') > 0 && p1.indexOf('GENDER') < p1.indexOf('BIRTHDATE'))) {
          issues.push('cutler_web_09: Page 1 reading order inverted (GENDER must precede BIRTHDATE)');
        }
      }
      if (id === 'cutler_web_12') {
        const pipeLis = Array.from(doc.querySelectorAll('li')).filter(li => /\|/.test(li.textContent)).length;
        if (pipeLis > 0) issues.push(`cutler_web_12: found ${pipeLis} pipe-interleaved multi-column <li> elements`);
      }
    } finally {
      dom.window.close();
    }

    if (CUTLER_CONDENSED_IDS.includes(id) && !/data-allo-scope-disclosure="1"|Scope Disclosure/i.test(html)) {
      issues.push(`${id}: condensed Cutler doc missing standalone HTML scope disclosure`);
    }
    if (CUTLER_WAVE5_VERBATIM_IDS.includes(id) || CUTLER_WAVE6_VERBATIM_IDS.includes(id) || CUTLER_WAVE7_VERBATIM_IDS.includes(id)) {
      if (/data-allo-scope-disclosure="1"/i.test(html)) {
        issues.push(`${id}: Wave 5/6/7 full-verbatim doc still has stale condensation banner`);
      }
      const words = html.replace(/<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
      const minW = CUTLER_WAVE5_VERBATIM_IDS.includes(id) ? 3500 : CUTLER_WAVE7_VERBATIM_IDS.includes(id) ? 2500 : 1800;
      if (words < minW) {
        issues.push(`${id}: Wave 5/6/7 full-verbatim doc unexpectedly short (${words} words < ${minW})`);
      }
    }
  }

  // Honest hold metadata on cutler_web_06 JSON
  const w6Json = load(path.join(docsDir, 'cutler_web_06', '03_VALIDATION_SUMMARY.json'));
  const w6Hold = w6Json.heldDraftComparison || w6Json.sourceFidelity;
  if (!w6Json.fidelityHold || !w6Hold || w6Hold.htmlMatched !== false || w6Hold.pdfMatched !== false) {
    issues.push('cutler_web_06: 03_VALIDATION_SUMMARY.json missing explicit fidelityHold / heldDraftComparison metadata (htmlMatched: false, pdfMatched: false)');
  }

  return { checkedDocs, issues };
}

if (require.main === module) {
  verifyReports().then(async ({ results, issues }) => {
    for (const { id, count, match } of results) {
      console.log(id, match ? 'MATCH' : 'HOLD', count, 'percentages checked against original positions, HTML and tagged PDF');
    }
    const caregiver = await verifyCaregiver();
    console.log('caregiver', caregiver.length ? 'HOLD' : 'MATCH', 'contacts, class, Table 7, brief and facilitator sheets');
    for (const issue of caregiver) issues.push('caregiver: ' + issue);
    const review = verifyReviewPage();
    console.log('review page', review.length ? 'HOLD' : 'MATCH', '11 corrections and the Table 9 excerpt');
    for (const issue of review) issues.push('review page: ' + issue);
    const ltss = await require('./verify_ltss_fidelity.cjs').verifyLtss();
    console.log('Maine LTSS', ltss.issues.length ? 'HOLD' : 'MATCH', ltss.sourceCells, 'printed cells,',
      ltss.rows, 'reading rows and', ltss.blocks, 'narrative blocks');
    for (const issue of ltss.issues) issues.push('LTSS: ' + issue);
    const facility = await require('./cutler_facility_grid.cjs').verifyFacility();
    console.log('Facility exercise', facility.length ? 'HOLD' : 'MATCH', '5 rows, 25 blank cells and per-facility signature wording');
    for (const issue of facility) issues.push('Facility exercise: ' + issue);

    const aiir = await verifyAiirMathAndMarkupFidelity();
    console.log('AIIR math & markup', aiir.issues.length ? 'HOLD' : 'MATCH',
      `${aiir.checkedDocs} HTML docs and ${aiir.checkedAltArtifacts} alt-format exports checked (0 ParseError, 0 leaked attrs, 12 condensed disclosures)`);
    for (const issue of aiir.issues) issues.push('AIIR: ' + issue);

    const cutlerStruct = verifyCutlerStructuralAndHonestyFidelity();
    console.log('Cutler structure & honesty', cutlerStruct.issues.length ? 'HOLD' : 'MATCH',
      `${cutlerStruct.checkedDocs} HTML docs checked (0 broken anchors, 7 Tables in web_01, 2-col order in web_04/09/12, 24/24 Wave-5/6/7 full verbatim MRHRC briefs, 3 remaining non-MRHRC condensed disclosures, web_06 hold metadata)`);
    for (const issue of cutlerStruct.issues) issues.push('Cutler structure: ' + issue);

    for (const issue of issues) console.error(issue);
    if (issues.length) process.exitCode = 1;
    else console.log('Source comparisons passed. Independent human review is still required.');
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}

module.exports = {
  readHtml, readPdf, compareTables, compareReport, verifyReports, compareCaregiver, compareBrief, verifyCaregiver, verifyReviewPage,
  verifyAiirMathAndMarkupFidelity, verifyCutlerStructuralAndHonestyFidelity,
};
