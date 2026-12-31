#!/usr/bin/env node
'use strict';

// Build the script-free HTML and 6-page US Letter PDF for the 1-on-1 Volunteer
// Tutor Companion sheets in an offline Chromium context with <=1px overflow verification.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const tutorCompanion = require('./pae-study/bridge/tutor-companion.cjs');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const name = 'PAE-Tutor-Companion';

async function build(out = path.resolve(__dirname, '../output')) {
  const { chromium } = require('playwright');
  const html = tutorCompanion();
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
        for (const item of [sheet, ...sheet.querySelectorAll('.sheet-head,.meta-strip,.routine-grid,.step-card,.two-col,.box,.slip-line,.sheet-foot')]) {
          if (item.scrollHeight > item.clientHeight + 1 || item.scrollWidth > item.clientWidth + 1) {
            errors.push(`${sheet.id} ${item.className || item.tagName} (${item.scrollHeight}/${item.clientHeight}h, ${item.scrollWidth}/${item.clientWidth}w)`);
          }
        }
      }
      return { pages: sheets.length, errors };
    });
    if (pages !== 6 || errors.length) {
      throw Error('Check tutor companion print layout (' + pages + ' pages): ' + errors.join('; '));
    }
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    const singleTrackErrors = await page.evaluate(async () => {
      const problems = [];
      for (const radio of document.querySelectorAll('input[name="track"]:not([value="all"])')) {
        radio.checked = true;
        await new Promise(r => requestAnimationFrame(r));
        const visible = Array.from(document.querySelectorAll('.sheet')).filter(s => s.offsetWidth > 0);
        if (visible.length !== 1 || visible[0].dataset.track !== radio.value) {
          problems.push(radio.value + ':visible=' + visible.length);
          continue;
        }
        const sheet = visible[0];
        if (sheet.scrollHeight > sheet.clientHeight + 1 || sheet.scrollWidth > sheet.clientWidth + 1) {
          problems.push(sheet.id + ':overflow');
        }
      }
      document.getElementById('track-all').checked = true;
      return problems;
    });
    if (singleTrackErrors.length) {
      throw Error('Check single-track tutor companion layout: ' + singleTrackErrors.join(', '));
    }
    fs.mkdirSync(path.join(out, 'pdf'), { recursive: true });
    const output = path.join(out, 'pdf', name + '.pdf');
    writeGeneratedFile(path.join(out, name + '.html'), html);
    writeGeneratedFile(output, pdf);
    writeGeneratedFile(output + '.json', JSON.stringify({ html: hash(html), pdf: hash(pdf), pages }, null, 2) + '\n');
    console.log(output, pages, 'tutor sheets', pdf.length, 'bytes');
  } finally {
    await browser.close();
  }
}

function verifyPrintEdition(file, html, pages = 6) {
  const bytes = fs.readFileSync(file);
  const manifest = JSON.parse(fs.readFileSync(file + '.json', 'utf8'));
  if (manifest.pages !== pages || manifest.html !== hash(html) || manifest.pdf !== hash(bytes) ||
      !bytes.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
    throw Error('Rebuild ' + path.basename(file) + ' with the current tutor companion.');
  }
  return bytes;
}

module.exports = { build, verifyPrintEdition };
if (require.main === module) build().catch(error => { console.error(error); process.exitCode = 1; });
