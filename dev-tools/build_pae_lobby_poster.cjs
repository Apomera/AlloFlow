#!/usr/bin/env node
'use strict';

// Build the standalone HTML and 1-page US Letter PDF for the PAE Waiting-Room
// Lobby QR Poster in an offline Chromium context with <=1px overflow verification.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { buildPaeStudy } = require('./build_pae_study.cjs');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const lobbyPoster = require('./pae-study/bridge/lobby-poster.cjs');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const name = 'PAE-Lobby-Poster';

async function build(out = path.resolve(__dirname, '../output'), guideOverride = null) {
  const { chromium } = require('playwright');
  const guide = guideOverride || buildPaeStudy().html;
  const html = lobbyPoster(guide);
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 749, height: 1000 }, offline: true });
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    await page.emulateMedia({ media: 'print' });
    await page.setContent(html);

    const checkLayout = () => page.evaluate(async () => {
      await document.fonts.ready;
      const sheet = document.getElementById('poster-sheet');
      const errors = [];
      if (!sheet || !sheet.offsetWidth) errors.push('poster-sheet:hidden');
      const chips = sheet ? sheet.querySelectorAll('.lang-chip').length : 0;
      if (chips !== 16) errors.push('lang-chips:' + chips);
      if (sheet) {
        const nodes = [sheet, ...sheet.querySelectorAll('.poster-banner,.pill-row,.hero-grid,.qr-card,.steps-panel,.tracks-line,.lang-box,.lang-grid,.poster-foot')];
        for (const item of nodes) {
          if (item.scrollHeight > item.clientHeight + 1 || item.scrollWidth > item.clientWidth + 1) {
            errors.push(`${item.className || item.tagName} (${item.scrollHeight}/${item.clientHeight}h, ${item.scrollWidth}/${item.clientWidth}w)`);
          }
        }
      }
      return { pages: sheet ? 1 : 0, errors };
    });

    const previewCheck = await checkLayout();
    if (previewCheck.pages !== 1 || previewCheck.errors.length || pageErrors.length) {
      throw Error('Check lobby poster preview print layout: ' + [...pageErrors, ...previewCheck.errors].join('; '));
    }
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });

    // Also verify custom HTTPS QR mode fits inside the exact same 1-page Letter sheet
    await page.evaluate(() => {
      const inp = document.getElementById('address');
      inp.value = 'https://learning.example.org/pae-study.html';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const qrCheck = await checkLayout();
    const hasSvg = await page.locator('#poster-qr svg').count();
    if (hasSvg !== 1 || qrCheck.errors.length || pageErrors.length) {
      throw Error('Check lobby poster QR print layout: hasSvg=' + hasSvg + ' ' + [...pageErrors, ...qrCheck.errors].join('; '));
    }

    fs.mkdirSync(path.join(out, 'pdf'), { recursive: true });
    const output = path.join(out, 'pdf', name + '.pdf');
    writeGeneratedFile(path.join(out, name + '.html'), html);
    writeGeneratedFile(output, pdf);
    writeGeneratedFile(output + '.json', JSON.stringify({ html: hash(html), pdf: hash(pdf), pages: 1 }, null, 2) + '\n');
    console.log(output, 1, 'poster page', pdf.length, 'bytes');
  } finally {
    await browser.close();
  }
}

function verifyPrintEdition(file, html, pages = 1) {
  const bytes = fs.readFileSync(file);
  const manifest = JSON.parse(fs.readFileSync(file + '.json', 'utf8'));
  if (manifest.pages !== pages || manifest.html !== hash(html) || manifest.pdf !== hash(bytes) ||
      !bytes.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
    throw Error('Rebuild ' + path.basename(file) + ' with the current lobby poster.');
  }
  return bytes;
}

module.exports = { build, verifyPrintEdition };
if (require.main === module) build().catch(error => { console.error(error); process.exitCode = 1; });
