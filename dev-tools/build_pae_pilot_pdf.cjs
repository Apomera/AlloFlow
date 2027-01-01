#!/usr/bin/env node
'use strict';

// Optional print companion to package_pae_pilot.cjs. Use an empty, local
// browser context. No saved progress, host URL or staff responses enter the PDF.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const root = path.resolve(__dirname, '..');
const url = file => pathToFileURL(path.join(root, file)).href;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

// Keep the blank observation sheet, actual screen and printable instructions
// together even when someone packages the PDF weeks after rendering it.
function printSources() {
  return Object.fromEntries(['pae-study.html', 'docs/pae-waitlist-bridge-observation.html',
    'dev-tools/pae-study/pilot-kit.html', 'dev-tools/pae-study/bridge/listening-cards.html',
    'dev-tools/pae-study/bridge/listening-cards.cjs', 'dev-tools/pae-study/bridge/pilot-clips/manifest.json',
    'dev-tools/pae-study/pilot_print.py', 'dev-tools/build_pae_pilot_pdf.cjs']
    .map(name => [name, hash(fs.readFileSync(path.join(root, name)))]));
}

function checkPilotPrint(pdf, receipt, inputs = printSources()) {
  if (pdf.subarray(0, 5).toString() !== '%PDF-' || receipt?.pdf !== hash(pdf) ||
      Object.keys(inputs).some(key => receipt.sources?.[key] !== inputs[key])) {
    throw Error('The pilot PDF or its source changed. Run node dev-tools/build_pae_pilot_pdf.cjs to refresh the blank kit.');
  }
}

function readPilotPrint(file) {
  const pdf = fs.readFileSync(file);
  const meta = file + '.json';
  if (fs.existsSync(meta)) checkPilotPrint(pdf, JSON.parse(fs.readFileSync(meta, 'utf8')));
  else {
    if (pdf.subarray(0, 5).toString() !== '%PDF-') throw Error('Expected a pilot kit PDF.');
    console.warn('No build record for this PDF. Check that it is current and that every observation field is blank.');
  }
  return pdf;
}

async function buildPilotPdf() {
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ headless: true });
  let pdf;
  try {
    const context = await browser.newContext({
      viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, locale: 'en-US', reducedMotion: 'reduce'
    });
    // Show the first Wi-Fi visit, with no requests allowed beyond the local files.
    await context.route(/^https?:/, route => route.abort());
    const guide = await context.newPage();
    await guide.goto(url('pae-study.html'));
    await guide.locator('[data-do="language:en"]').click();
    await guide.locator('body[data-screen="goal"]').waitFor();
    const goals = await guide.screenshot({ fullPage: true, caret: 'initial' });
    // Print a single semantic document. Copying pages between standalone PDFs
    // used to discard their structure trees, language and image descriptions.
    const sheet = await browser.newPage({ offline: true, viewport: { width: 980, height: 1250 } });
    const read = file => fs.readFileSync(path.join(root, file), 'utf8');
    const listening = require('./pae-study/bridge/listening-cards.cjs')(read('pae-study.html'));
    await sheet.setContent(listening);
    // Use the same illustrations, answer order and labels as the staff tool.
    const illustrations = await sheet.evaluate(() => {
      const tasks = JSON.parse(document.getElementById('content').textContent);
      return Object.fromEntries(['bus', 'time'].map(key => {
        const images = Array.from(document.querySelectorAll('#paper-' + key + ' svg'));
        if (images.length !== 3) throw Error('Missing paper listening cards');
        return [key, images.map((svg, i) => {
          const number = tasks[key].cards[[1, 2, 0][i]].n;
          const alt = key === 'time' ? 'Clock showing ' + number + ':00' : 'Bus number ' + number;
          svg.setAttribute('font-family', 'Arial, sans-serif');
          return { alt, xml: new XMLSerializer().serializeToString(svg) };
        })];
      }));
    });
    const cards = items => items.map(({ xml, alt }) => '<img alt="' + alt +
      '" src="data:image/svg+xml;base64,' + Buffer.from(xml).toString('base64') + '">').join('');
    const observation = read('docs/pae-waitlist-bridge-observation.html');
    const html = read('dev-tools/pae-study/pilot-kit.html')
      .replace('__OBSERVATION_STYLE__', () => observation.match(/<style>([\s\S]*?)<\/style>/)[1])
      .replace('__OBSERVATION_FORM__', () => observation.match(/<main>[\s\S]*?<\/main>/)[0])
      .replace('__GOALS__', () => goals.toString('base64'))
      .replace('__CLOCKS__', () => cards(illustrations.time))
      .replace('__BUSES__', () => cards(illustrations.bus));
    // Start a fresh document so the listening tool's audio-only CSP does not
    // carry over to the print context, which allows embedded illustrations.
    await sheet.goto('about:blank');
    await sheet.setContent(html);
    await sheet.emulateMedia({ media: 'print' });
    await sheet.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => img.decode().catch(() => {
        throw Error('Missing print illustration · ' + img.alt);
      })));
      if (document.images.length !== 7) throw Error('Incomplete pilot kit artwork');
    });
    pdf = await sheet.pdf({ format: 'Letter', preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  } finally {
    await browser.close();
  }
  execFileSync(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
    [path.join(__dirname, 'pae-study', 'pilot_print.py')], { input: pdf, windowsHide: true });
  return pdf;
}

async function build(out = path.join(root, 'output')) {
  const sources = printSources();
  const pdf = await buildPilotPdf();
  const receipt = { sources, pdf: hash(pdf) };
  checkPilotPrint(pdf, receipt);
  const file = path.join(out, 'pdf', 'PAE-Waitlist-Bridge-Pilot-Kit.pdf');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeGeneratedFile(file, pdf);
  writeGeneratedFile(file + '.json', JSON.stringify(receipt, null, 2) + '\n');
  console.log(file + ' (' + pdf.length + ' bytes)');
}
module.exports = { build, buildPilotPdf, readPilotPrint, checkPilotPrint };
if (require.main === module) build().catch(error => { console.error(error.message); process.exitCode = 1; });
