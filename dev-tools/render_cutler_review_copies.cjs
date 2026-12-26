#!/usr/bin/env node
'use strict';

// Build review candidates only. Publishing requires a source comparison, fresh validator
// results, updated receipts and a separate reviewer decision for the exact bytes.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { chromium } = require('playwright');
const { renderHtmlToTaggedPdf } = require('../desktop/mcp/remediation_chromium_pdf.cjs');
const { readPdf, compareCaregiver, compareReport, compareBrief } = require('./verify_review_kit_fidelity.cjs');

const kit = path.resolve(__dirname, '../review_kits/usm-cutler-2026-12');
const read = file => fs.readFileSync(path.join(kit, file), 'utf8');

function printSource(html, brief) {
  const dom = new JSDOM(html);
  try {
    const doc = dom.window.document;
    // Remove browser exercises, local navigation and any interactive controls before
    // tagging. The pilot's first page is the short discussion brief.
    doc.querySelectorAll('script, .skip, nav, .noprint, details, #contact .actions').forEach(node => node.remove());
    if (brief) doc.querySelectorAll('#method, #budget, #owner').forEach(node => node.remove());
    doc.querySelectorAll('.print-key').forEach(node => node.removeAttribute('hidden'));
    doc.querySelectorAll('[data-print-title]').forEach(node => node.classList.remove('print'));
    if (doc.querySelector('button, input, select, textarea')) throw new Error('Unexpected print control');
    return { html: dom.serialize(), title: doc.title, lang: doc.documentElement.lang };
  } finally {
    dom.window.close();
  }
}

async function renderCopies() {
  const key = JSON.parse(read('source_facts.json'));
  const { inspectReading, compareReading } = require('./verify_ltss_fidelity.cjs');
  const { fieldText, compareFieldGuide } = require('./cutler_field_guide.cjs');
  const { readBlankGrid, comparePractice } = require('./cutler_facility_grid.cjs');
  const original = path.join(kit, 'remediated_documents/cutler_web_06/00_ORIGINAL_SOURCE.pdf');
  const grid = await readBlankGrid(fs.readFileSync(original));
  const fieldHtml = read('caregiver-field-guide.html');
  const reportKey = JSON.parse(read('ltss_source_facts.json'));
  const reading = read('remediated_documents/cutler_disability_doc1/01_ACCESSIBLE_HTML_PREFERRED.html');
  const issues = [];
  const { body } = inspectReading(reportKey, reading, issues);
  if (issues.length) throw new Error(issues.join(' / '));
  const candidates = [
    { file: 'cutler_disability_doc1.pdf', html: reading, title: reportKey.title, lang: 'en',
      verify: data => compareReading(reportKey, data, 'PDF', body) },
    { file: 'caregiver-guide.pdf', ...printSource(read('caregiver.html'), false),
      verify: data => compareCaregiver(key.caregiver, data, 'PDF') },
    { file: 'caregiver-brief.pdf', ...printSource(read('caregiver-pilot.html'), true), verify: compareBrief },
    { file: 'caregiver-field-guide.pdf', ...printSource(fieldHtml, false),
      verify: data => compareFieldGuide(data, null, 'PDF') },
    { file: 'facility-practice.pdf', ...printSource(read('facility-practice.html'), false),
      verify: data => comparePractice(grid, data) },
  ];
  for (const report of key.reports) {
    if (!/^cutler_mrhrc_\d+$/.test(report.id)) throw new Error('Unexpected report ID');
    const dir = 'remediated_documents/' + report.id + '/';
    candidates.push({
      file: report.id + '.pdf', html: read(dir + '01_ACCESSIBLE_HTML_PREFERRED.html'),
      title: JSON.parse(read(dir + '03_VALIDATION_SUMMARY.json')).title, lang: 'en',
      verify: data => compareReport(report, data),
    });
  }
  const output = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-cutler-'));
  console.log('Candidate folder', output);
  fs.writeFileSync(path.join(output, 'caregiver-field-guide.txt'), fieldText(fieldHtml), { flag: 'wx' });
  const browser = await chromium.launch({ headless: true, args: ['--renderer-process-limit=2'] });
  try {
    for (const { file, html, title, lang, verify } of candidates) {
      const rendered = await renderHtmlToTaggedPdf(browser, html, {
        pdfuaPart: 2, title, lang, interactiveForms: false,
      });
      if (rendered.blockedNetworkRequests) throw new Error('Unexpected remote content in ' + file);
      const data = await readPdf(rendered.bytes);
      const issues = verify(data);
      if (issues.length) throw new Error(file + ' — ' + issues.join(' / '));
      fs.writeFileSync(path.join(output, file), rendered.bytes, { flag: 'wx' });
      console.log(file, data.pageCount, data.pageCount === 1 ? 'page' : 'pages');
    }
  } finally {
    await browser.close();
  }
  console.log('Compare candidates with the original sources, run veraPDF and review the layout before replacing any draft.');
}

if (require.main === module) {
  renderCopies().catch(error => { console.error(error.message); process.exitCode = 1; });
}

module.exports = { printSource };
