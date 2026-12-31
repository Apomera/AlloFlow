#!/usr/bin/env node
'use strict';

// Build the script-free HTML and 1-page US Letter PDF for the PAE Director
// Executive Brief & 3-Minute Demo Script in an offline Chromium context with <=1px overflow verification.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const directorBrief = require('./pae-study/bridge/director-brief.cjs');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const name = 'PAE-Director-Executive-Brief';

async function build(out = path.resolve(__dirname, '../output')) {
  const { chromium } = require('playwright');
  const html = directorBrief();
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
        if (!sheet.offsetWidth) errors.push(sheet.id + ':hidden');
        for (const item of [sheet, ...sheet.querySelectorAll('.sheet-head,.kpi-strip,.kpi,.grid-2,.card,.demo-box,.demo-steps li,.pilot-box,.sheet-foot')]) {
          if (item.scrollHeight > item.clientHeight + 1 || item.scrollWidth > item.clientWidth + 1) {
            errors.push(`${sheet.id} ${item.className || item.tagName} (${item.scrollHeight}/${item.clientHeight}h, ${item.scrollWidth}/${item.clientWidth}w)`);
          }
        }
      }
      return { pages: sheets.length, errors };
    });
    if (pages !== 1 || errors.length) {
      throw Error('Check director executive brief print layout (' + pages + ' pages): ' + errors.join('; '));
    }
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    fs.mkdirSync(path.join(out, 'pdf'), { recursive: true });
    const output = path.join(out, 'pdf', name + '.pdf');
    writeGeneratedFile(path.join(out, name + '.html'), html);
    writeGeneratedFile(output, pdf);
    writeGeneratedFile(output + '.json', JSON.stringify({ html: hash(html), pdf: hash(pdf), pages }, null, 2) + '\n');
    console.log(output, pages, 'page', pdf.length, 'bytes');
  } finally {
    await browser.close();
  }
}

function verifyPrintEdition(file, html, pages = 1) {
  const bytes = fs.readFileSync(file);
  const manifest = JSON.parse(fs.readFileSync(file + '.json', 'utf8'));
  if (manifest.pages !== pages || manifest.html !== hash(html) || manifest.pdf !== hash(bytes) ||
      !bytes.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
    throw Error('Rebuild ' + path.basename(file) + ' with the current director executive brief.');
  }
  return bytes;
}

module.exports = { build, verifyPrintEdition };
if (require.main === module) build().catch(error => { console.error(error); process.exitCode = 1; });
