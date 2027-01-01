#!/usr/bin/env node
'use strict';

// Use the staff page's real print action in an offline, empty tab. The board
// supplies page numbers, so a paper copy also works without a phone.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { buildPaeStudy } = require('./build_pae_study.cjs');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const welcomeCards = require('./pae-study/bridge/welcome-cards.cjs');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const name = 'PAE-Language-Guide.pdf';

async function build(out = path.resolve(__dirname, '../output')) {
  const { chromium } = require('playwright');
  const html = welcomeCards(buildPaeStudy().html);
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ offline:true, viewport:{ width:735, height:975 } });
    await page.setContent(html);
    await page.evaluate(() => {
      document.getElementById('find').click();
      window.print = () => {};
      document.getElementById('print-set').click();
      document.title = 'Choose your language | AlloFlow Learning Lab';
    });
    await page.emulateMedia({ media:'print' });
    const pages = await page.evaluate(async () => {
      await document.fonts.ready;
      // The PDF has working page links. The web-only language pickers
      // should read as ordinary text here, without empty button fields.
      for (const pick of document.querySelectorAll('#board button.pick-language')) {
        const label = document.createElement('div');
        label.className = pick.className;
        label.append(...pick.childNodes);
        pick.replaceWith(label);
      }
      const board = document.getElementById('board');
      const links = [...board.querySelectorAll('.page-number')];
      const sheets = [...document.querySelectorAll('#set-pages article')];
      if (document.getElementById('address').value || document.getElementById('work').offsetWidth ||
          document.querySelector('#set-pages :is(input,button,.code)')) throw Error('Check invitation privacy');
      if (sheets.length !== 16 || links.length !== sheets.length) throw Error('Missing language');
      for (const [i, sheet] of sheets.entries()) {
        if (links[i].hash !== '#' + sheet.id || Number(links[i].textContent) !== i + 2 ||
            sheet.querySelector('.folio a').hash !== '#board' || sheet.querySelectorAll('.offer-options li').length !== 4) {
          throw Error('Check page reference ' + sheet.id);
        }
      }
      for (const el of [board, ...sheets]) {
        if (!el.offsetWidth || el.scrollWidth > el.clientWidth + 1 || el.offsetHeight > innerHeight + 1) {
          throw Error('Check print layout on ' + el.id + ' (' + el.offsetHeight + ' px)');
        }
      }
      return sheets.length + 1;
    });
    const pdf = await page.pdf({ format:'Letter', preferCSSPageSize:true, printBackground:true, tagged:true, outline:true });
    const file = path.join(out, 'pdf', name);
    fs.mkdirSync(path.dirname(file), { recursive:true });
    writeGeneratedFile(file, pdf);
    writeGeneratedFile(file + '.json', JSON.stringify({ html:hash(html), pdf:hash(pdf), pages }, null, 2) + '\n');
    console.log(file, pages, 'pages', pdf.length, 'bytes');
  } finally { await browser.close(); }
}

module.exports = { build };
if (require.main === module) build().catch(error => { console.error(error); process.exitCode = 1; });
