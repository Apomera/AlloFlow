#!/usr/bin/env node
// Pass a fresh, local extraction of the classroom ZIP. All in-browser work
// happens in isolated offline profiles with the same fictional Reader label.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { readZip } = require('../packets_zip.js');
const { activity, filename } = require('./build_packets_rti_classroom.cjs');
const directions = require('../docs/portland-high-school-rti-directions.json');

async function main() {
  assert.ok(process.argv[2], 'Provide the extracted teacher kit folder.');
  const dir = path.resolve(process.argv[2]);
  const entries = readZip(fs.readFileSync(path.resolve(__dirname, '..', filename)));
  const practice = entries.filter(e => e.name.startsWith('Practice/'));
  assert.equal(practice.length, 4);
  for (const { name, bytes, crcOk } of entries) {
    assert.ok(crcOk && fs.readFileSync(path.join(dir, name)).equals(Buffer.from(bytes)), name);
  }
  const issues = [];
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [i, file] of practice.entries()) {
      const sample = activity(i);
      assert.equal(sample.html, Buffer.from(file.bytes).toString('utf8'));
      const passage = require('../docs/portland-high-school-rti-activities.json')[i].passage;
      const items = sample.lesson.blocks[0].items;
      const page = await browser.newPage({ offline: true, acceptDownloads: false,
        viewport: { width: i % 2 ? 360 : 1100, height: 770 } });
      page.on('request', r => { if (!/^(file:|data:|blob:)/.test(r.url())) issues.push(r.url()); });
      page.on('download', d => issues.push(d.suggestedFilename()));
      page.on('pageerror', e => issues.push(e.message));
      page.setDefaultTimeout(5500);
      await page.goto(pathToFileURL(path.join(dir, file.name)).href);
      const fit = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), file.name);
      await fit();
      const label = page.locator('#learner-name');
      assert.ok(await label.isHidden());
      assert.match(await page.innerText('[data-assigned-code]'), /Reader/);
      const langs = page.locator('.bi-btn');
      assert.equal(await langs.count(), Object.keys(directions).length);
      const change = async code => {
        if (!await langs.first().isVisible()) await page.locator('.bi-menu summary').click();
        await page.locator('.bi-btn[lang="' + code + '"]').click();
      };
      const selected = ['ar', 'so', 'en', 'ln'][i];
      const exerciseLanguages = async position => {
        for (const code of [...new Set([...(i === 1 ? Object.keys(directions) : ['en']), selected])]) {
          await change(code);
          const scope = position ? '[data-assigned-return]' : '#app';
          assert.ok((await page.innerText(scope)).includes(directions[code][position]), code);
          assert.equal(await page.locator('[data-bilingual-family]').count(), 0);
          await fit();
        }
        await change(selected);
      };
      await exerciseLanguages(0);
      assert.ok(await label.isHidden());
      await page.locator('[data-class-start]').click();
      for (const [n, item] of items.entries()) {
        await page.locator('[data-mz-choice="0"]').waitFor();
        if (selected !== 'en') assert.ok((await page.innerText('#app')).includes(directions[selected][0]));
        await fit();
        // The practice player ignores trusted taps during the first 250 ms
        // of a new question to prevent a double tap on the previous screen.
        await page.waitForTimeout(300);
        const select = async word => {
          const target = page.locator('[data-mz-word="' + word + '"]');
          if (i === 1) await target.press('Enter');
          else await target.click();
        };
        if (n === 0) {
          const wrong = item.choices.find(w => w !== item.answer);
          await select(wrong);
          await page.getByText(/try another word/i).waitFor({ state: 'visible' });
          await fit();
        }
        await select(item.answer);
        await page.getByText('That fits the sentence.', { exact: true }).waitFor({ state: 'visible' });
        await page.locator('[data-next]').click();
      }
      await page.locator('[data-save-json]').waitFor({ state: 'attached' });
      await page.getByText(directions[selected][1], { exact: true }).waitFor({ state: 'visible' });
      await exerciseLanguages(1);
      for (const selector of ['[data-save-csv]', '[data-save-json]', '[data-copy-tsv]']) {
        assert.equal(await page.locator(selector).evaluate(e => getComputedStyle(e).display), 'none');
      }
      const reread = page.locator('[data-end-score-hidden] .letters');
      assert.ok(await reread.isVisible());
      assert.equal(await reread.innerText(), passage);
      await page.locator('[data-practice-again]').click();
      assert.match(await page.innerText('[data-practice-confirm]'), /showing your clue/);
      await page.locator('[data-practice-keep]').click();
      assert.ok(await reread.isVisible());
      await page.locator('[data-grown-ups] summary').click();
      assert.match(await page.innerText('[data-grown-ups]'), /No file is due/);
      assert.ok(await page.locator('[data-done-count]').count() === 0);
      await fit();
      await page.close();
      console.log(file.name, 'ready, language switch, retry, five responses, reflection');
    }
  } finally { await browser.close(); }
  assert.deepEqual(issues, []);
  console.log('No network requests, downloads or page errors.');
}
main().catch(e => { console.error(e); process.exitCode = 1; });
