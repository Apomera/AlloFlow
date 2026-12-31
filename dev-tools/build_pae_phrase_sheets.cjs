#!/usr/bin/env node
'use strict';

// Build both editions from the same script-free handout. Offline Chromium
// uses local fonts for Arabic, Chinese, Khmer, Pashto and Persian shaping.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { buildPaeStudy } = require('./build_pae_study.cjs');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const phraseSheets = require('./pae-study/bridge/phrase-sheets.cjs');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const name = 'PAE-Everyday-Phrases';

async function build(out = path.resolve(__dirname, '../output')) {
  const { chromium } = require('playwright');
  const { html: guide } = buildPaeStudy();
  const html = phraseSheets(guide);
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 749, height: 1000 }, offline: true });
    await page.emulateMedia({ media: 'print' });
    await page.setContent(html);
    const { pages, errors } = await page.evaluate(async () => {
      await document.fonts.ready;
      const sheets = Array.from(document.querySelectorAll('.sheet'));
      const errors = [];
      for (const sheet of sheets) {
        const cards = sheet.querySelectorAll('li');
        if (cards.length !== 8 || !sheet.offsetWidth) errors.push(sheet.id);
        for (const item of [sheet, ...sheet.querySelectorAll('header,ol,li,footer')]) {
          if (item.scrollHeight > item.clientHeight + 1 || item.scrollWidth > item.clientWidth + 1) {
            errors.push(sheet.id + ' ' + (item.dataset.key || item.tagName));
          }
        }
      }
      return { pages:sheets.length, errors };
    });
    if (pages !== 16 || errors.length) throw Error('Check phrase sheet layout (' + pages + ' pages) ' + errors.join(', '));
    const pdf = await page.pdf({ preferCSSPageSize:true, printBackground:true, tagged:true, outline:true });
    const topicErrors = await page.evaluate(async () => {
      const problems = [];
      for (const radio of document.querySelectorAll('input[name="pack"]:not([value="starter"])')) {
        radio.checked = true;
        await new Promise(r => requestAnimationFrame(r));
        const sheets = Array.from(document.querySelectorAll('.pack-group[data-pack="' + radio.value + '"] .topic-sheet'));
        if (sheets.length !== 16) problems.push(radio.value + ':count=' + sheets.length);
        for (const sheet of sheets) {
          const cards = sheet.querySelectorAll('li');
          if (cards.length !== 8 || !sheet.offsetWidth) problems.push(sheet.id);
          for (const item of [sheet, ...sheet.querySelectorAll('header,ol,li,footer')]) {
            if (item.scrollHeight > item.clientHeight + 1 || item.scrollWidth > item.clientWidth + 1) {
              problems.push(sheet.id + ' ' + (item.dataset.key || item.tagName));
            }
          }
        }
      }
      document.getElementById('pack-starter').checked = true;
      return problems;
    });
    if (topicErrors.length) throw Error('Check topic phrase sheet layout: ' + topicErrors.join(', '));
    fs.mkdirSync(path.join(out, 'pdf'), { recursive: true });
    const output = path.join(out, 'pdf', name + '.pdf');
    writeGeneratedFile(path.join(out, name + '.html'), html);
    writeGeneratedFile(output, pdf);
    // The kit can be assembled later without a browser. Keep these checks
    // beside the local print build, outside the distributed handouts.
    writeGeneratedFile(output + '.json', JSON.stringify({ html:hash(html), pdf:hash(pdf), pages }, null, 2) + '\n');
    console.log(output, pages, 'language sheets', pdf.length, 'bytes');
  } finally { await browser.close(); }
}

function verifyPrintEdition(file, html, pages = 16) {
  const bytes = fs.readFileSync(file);
  const manifest = JSON.parse(fs.readFileSync(file + '.json', 'utf8'));
  if (manifest.pages !== pages || manifest.html !== hash(html) || manifest.pdf !== hash(bytes) ||
      !bytes.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
    throw Error('Rebuild ' + path.basename(file) + ' with the current guide.');
  }
  return bytes;
}

module.exports = { build, verifyPrintEdition };
if (require.main === module) build().catch(error => { console.error(error); process.exitCode = 1; });
