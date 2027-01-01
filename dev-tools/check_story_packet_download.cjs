#!/usr/bin/env node
'use strict';

// Run a teacher download and the saved student HTML in one temporary Chromium profile.
// The teacher page can fetch local assets. The file must work with the network off.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { createStaticServer } = require('./qa_story_trail_browser.cjs');

// Use two copies of the same downloaded file, with an empty local profile.
async function checkReadingTabs(browser, packet, options, errors) {
  const readers = await browser.newContext({ ...options, offline: true });
  try {
    async function openReading(id) {
      const tab = await readers.newPage();
      tab.on('pageerror', error => errors.push(error.message));
      tab.on('request', request => {
        if (/^https?:/.test(request.url())) errors.push('Unexpected request from the offline file');
      });
      await tab.goto(packet);
      await tab.locator('[data-st-packet-card="' + id + '"]').press('Enter');
      await tab.locator('dialog[open] .st-listen-question').waitFor();
      return tab;
    }
    async function chooseClue(tab, line, observer, id) {
      const query = observer.locator('dialog[open] .st-listen-question');
      const previous = await query.textContent();
      await tab.locator('[data-st-listen-line="' + (line - 1) + '"]').press('Enter');
      await observer.waitForFunction(key => {
        const option = document.querySelector('[data-st-packet-chooser] option[value="' + key + '"]');
        return option && option.textContent.includes('1/3');
      }, id, { timeout: 10000 });
      assert.equal(await query.textContent(), previous, 'Another tab changed the open question');
    }
    const a = await openReading('read21');
    const b = await openReading('read44');
    await chooseClue(a, 4, b, 'read21');
    await chooseClue(b, 3, a, 'read44');
    await b.reload();
    await b.locator('[data-st-packet-start]').waitFor();
    assert.deepEqual(await b.locator('[data-st-card-status]').allTextContents(),
      ['1 of 3 clues found', '1 of 3 clues found']);
  } finally {
    await readers.close();
  }
}

async function checkDownload(root) {
  const server = createStaticServer(root);
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'story-packet-check-'));
  const files = [];
  let browser;
  try {
    await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
    const site = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ headless: true });
    const options = {
      viewport: { width: 320, height: 760 }, serviceWorkers: 'block', reducedMotion: 'reduce'
    };
    const context = await browser.newContext(options);
    const errors = [];
    let offline = false;
    await context.route(/^https?:/, route => {
      const url = new URL(route.request().url());
      if (!offline && url.origin === site) return route.continue();
      errors.push('Unexpected connection to ' + url.origin);
      return route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    const find = selector => page.locator(selector).first();
    async function save(selector, filename) {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 90000 }), find(selector).click()
      ]);
      const target = path.join(temp, filename);
      files.push(target);
      await download.saveAs(target);
      return pathToFileURL(target).href;
    }
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    await page.goto(site + '/packets-story-trail.html#listening=read-set-21-44');
    await find('#st-open-packet').click();
    await find('#st-packet-simple').check();
    await find('#st-packet-directions summary').click();
    await find('#st-packet-language').selectOption('ar');
    const directions = await find('#st-packet-language-preview').textContent();
    assert(directions.trim() && await fits(), 'Check the mobile language preview');
    const packet = await save('#st-packet-offline', 'student.html');
    assert.doesNotMatch(await find('#st-packet-note').textContent(), /missing audio|word by word|separate word/);
    await page.waitForLoadState('networkidle');
    offline = true;
    await context.setOffline(true);
    await page.goto(packet);
    assert.equal(await find('[data-st-packet-directions][dir="rtl"]').textContent(), directions);
    assert.equal(await find('[data-st-packet-shorter]').getAttribute('aria-pressed'), 'true');
    assert(await fits(), 'Student shelf exceeds 320 pixels');
    const print = await save('[data-st-packet-file="pages"]', 'pages.html');
    await find('[data-st-packet-start]').press('Enter');
    const first = await find('.st-listen-sent-text').textContent();
    const choose = async numbers => {
      for (const n of numbers) {
        await find('[data-st-listen-line="' + (n - 1) + '"]').press('Enter');
        await find('[data-st-practice="listen-next"]').press('Enter');
      }
    };
    // Use an alternative on both stories. The same two clues must still be
    // available in the comparison, with a new recording when wording changes.
    await choose([4, 2, 3]);
    await find('[data-st-practice="listen-next-task"]').press('Enter');
    await choose([3, 6, 9]);
    const clues = [['read21', 4, 'Line 4'], ['read44', 9, 'Sentence 9']];
    for (const shorter of [true, false]) {
      if (!shorter) await find('[data-st-simple-words]').press('Enter');
      for (const [id, n, label] of clues) {
        const hear = find('[data-st-hear-clue="' + id + '"]');
        const group = hear.locator('..');
        const pick = group.getByRole('button', { name: label, exact: true });
        if (shorter) await pick.press('Enter');
        assert.equal(await pick.getAttribute('aria-pressed'), 'true');
        const clip = await group.locator('p').evaluate((p, { id, n, shorter }) => {
          const t = window.AlloPacketStoryTrail, bank = window.AlloPacketStoryTrailVoices;
          const lines = shorter ? t.SIMPLE_READ_SENTENCES[id] : t.passageSentencesOf(t.listeningTask(id));
          const line = lines[n - 1];
          if (!line || !p.textContent.includes(line)) return null;
          return shorter ? bank.plainLines[line] :
            (id === 'read21' ? bank.bookReads[id][n - 1] : bank.passagesExt[id].clips[n - 1]);
        }, { id, n, shorter });
        assert(clip, 'Missing text or audio for ' + label);
        await hear.press('Enter');
        await page.waitForFunction(src => {
          const voice = window.__stActiveVoice;
          return voice && voice.src === src && voice.currentTime > 0;
        }, clip, { timeout: 6000 });
      }
      assert(await fits(), 'Check the comparison width');
    }
    await page.goto(print);
    assert.equal(await find('.line-text').textContent(), first);
    assert.equal(await find('[data-st-packet-directions]').textContent(), directions);
    assert.equal(await page.locator('script,[data-st-anthology-key],[data-st-anthology-key-item]').count(), 0);
    const sheets = await page.locator('.sheet').count();
    for (const format of ['Letter', 'A4']) {
      const pdf = await page.pdf({ format, tagged: true, printBackground: true });
      const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || [];
      assert.equal(pages.length, sheets, format + ' split a sheet');
    }
    await context.close();
    await checkReadingTabs(browser, packet, options, errors);
    assert.deepEqual(errors, []);
    console.log('PASS: offline packet, alternate evidence in both versions, two tabs, four audio clips, Letter and A4.');
  } finally {
    if (browser) await browser.close();
    if (server.listening) await new Promise(resolve => server.close(resolve));
    for (const file of files) await fs.rm(file, { force: true });
    await fs.rmdir(temp);
  }
}

checkDownload(process.argv[2]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
