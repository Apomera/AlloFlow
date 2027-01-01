#!/usr/bin/env node
'use strict';

// Run a single browser at a time against the actual static public deliverables.
// PAE_SCREENSHOTS is an optional output folder for review. Set PAE_SITE to
// test an extracted site/ folder in place of the desktop public tree.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium, webkit, devices } = require('playwright');
const root = path.resolve(__dirname, '..');
const pub = process.env.PAE_SITE ? path.resolve(process.env.PAE_SITE) : path.join(root, 'desktop/web-app/public');
const screenshots = process.env.PAE_SCREENSHOTS;
const agent = process.argv.includes('--webkit') ? webkit : chromium;
const short = process.argv.includes('--preview');
const audit = process.argv.includes('--axe');
const mount = process.argv.includes('--desktop') ? '/app' : '';
const filePreview = process.argv.includes('--files');
const slow = process.argv.includes('--slow');
const html = fs.readFileSync(path.join(pub, 'pae-study.html'), 'utf8');
const data = JSON.parse(html.match(/id="lesson-data">(.+?)<\/script>/)[1]);
const model = require('./pae-study/bridge/learning.cjs')(data);
const headers = { '.html': 'text/html;charset=UTF-8', '.js': 'application/javascript', '.mp3': 'audio/mpeg' };
let cut = '', byteCount = 0, disconnected = false;
let portalPages;
const host = http.createServer((req, res) => {
  if (disconnected) { req.socket.destroy(); return; }
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (!pathname.startsWith(mount + '/')) { res.writeHead(404); res.end(); return; }
  let name = pathname.slice(mount.length + 1);
  if (name === 'pae-study' || name === 'pae-library') name += '.html';
  if (!/^(?:pae-(?:study|library)\.html|pae-offline-sw\.js|pae_(?:(?:multilingual|prelit|bridge)_)?audio\/(?:[a-z]+\/)?[a-z0-9_-]+\.mp3)$/.test(name)) {
    res.writeHead(name === 'favicon.ico' ? 204 : 404); res.end(); return;
  }
  if (cut && name === cut) { res.writeHead(503); res.end(); return; }
  if (portalPages && name.endsWith('.html')) {
    portalPages.add(name);
    res.writeHead(200, { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' });
    res.end('<!doctype html><title>Guest Wi-Fi</title><h1>Sign in to use this network</h1>');
    return;
  }
  const file = path.join(pub, name);
  if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  let bytes = fs.readFileSync(file);
  res.setHeader('Content-Type', headers[path.extname(name)]);
  res.setHeader('Cache-Control', 'no-store');
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  if (range && name.endsWith('.mp3')) {
    const start = Number(range[1]);
    const end = Math.min(bytes.length - 1, range[2] ? Number(range[2]) : bytes.length - 1);
    if (start > end) { res.writeHead(416); res.end(); return; }
    res.statusCode = 206;
    res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + bytes.length);
    res.setHeader('Accept-Ranges', 'bytes');
    bytes = bytes.subarray(start, end + 1);
  }
  res.setHeader('Content-Length', bytes.byteLength);
  byteCount += bytes.byteLength;
  res.end(bytes);
});

// Follow a station link from the guide and reopen the actual download offline.
// A learner may take the HTML file away from the kit, without its audio folders.
async function checkPausedPractice(page, courseUrl) {
  const byId = id => page.locator('#' + id);
  await page.goto(courseUrl + '?lang=en&shared=1#tab=diagnostic', { waitUntil: 'commit' });
  await page.waitForURL(url => url.pathname.endsWith('/pae-library.html') && url.hash === '#tab=diagnostic');
  await byId('pae-end-visit').waitFor();
  await byId('diag-start-a').click();
  await byId('diag-submit').click();
  await byId('diag-incomplete').waitFor();
  assert.equal(await byId('diag-results').isVisible(), false);
  for (let n = 1; n <= 5; n++) {
    await page.locator('#diag-choices input[value="1"]').check();
    if (n < 5) await byId('diag-next').click();
  }
  await byId('diag-cancel').click();
  await byId('pae-return-guided').click();
  await byId('private-leave').waitFor();
  assert.equal(await byId('include-private-text').isChecked(), false);
  const [copy] = await Promise.all([page.waitForEvent('download'), byId('confirm-private-file').click()]);
  assert.match(copy.suggestedFilename(), /\.html$/);
  // Playwright assigns a random filename with no extension. Give this test's
  // copy an HTML extension so the browser can open it as a local page.
  const raw = await copy.path();
  const file = raw + '.html';
  fs.copyFileSync(raw, file, fs.constants.COPYFILE_EXCL);
  try {
    await page.goto(pathToFileURL(file).href);
    await page.locator('#check-resume-actions button').click();
    assert.equal(await byId('diag-q-pos').innerText(), 'Question 6 of 15');
    assert.equal(await byId('diag-results').isVisible(), false);
    await byId('diag-prev').click();
    assert.equal(await page.locator('#diag-choices input:checked').inputValue(), '1');
  } finally {
    fs.unlinkSync(file);
  }
  console.log('PASS offline private copy resumed at question six without a partial score');
}

async function run(base) {
  const browser = await agent.launch({ headless: true });
  const errors = [];
  const compact = agent === webkit ? { width: 375, height: 812 } : { width: 360, height: 740 };
  const userAgent = devices[agent === webkit ? 'iPhone 13' : 'Pixel 5'].userAgent;
  const context = await browser.newContext({ userAgent, viewport: compact, isMobile: true, hasTouch: true, locale: 'en-US', acceptDownloads: true });
  // WebKit's network emulation can short circuit navigation before a service
  // worker runs. Also test loss of the server with the device still on Wi-Fi.
  const offline = async flag => {
    if (process.argv.includes('--outage')) disconnected = flag;
    else await context.setOffline(flag);
  };
  const page = await context.newPage();
  page.setDefaultTimeout(slow ? 18000 : 10000);
  if (slow) {
    const session = await context.newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    window.played = [];
    window.rates = [];
    window.ended = [];
    window.soundErrors = [];
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener('playing', () => {
        window.played.push(this.currentSrc);
        window.rates.push(this.playbackRate);
      }, { once: true });
      this.addEventListener('ended', () => window.ended.push(this.duration), { once: true });
      this.addEventListener('error', () => window.soundErrors.push([this.error?.message, this.currentSrc.slice(0,120)]), { once: true });
      return play.apply(this, arguments);
    };
  });
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', e => {
    if (e.type() === 'error' && /Content.Security.Policy|Refused to|Uncaught/i.test(e.text())) errors.push(e.text().slice(0, 240) + ' ' + JSON.stringify(e.location()));
  });
  page.on('request', r => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== base) errors.push('unexpected remote request');
  });
  const click = action => page.locator('[data-do="' + action + '"]').first().click();
  const screen = id => page.locator('body[data-screen="' + id + '"]').waitFor();
  const shot = async name => {
    if (screenshots) await page.screenshot({ path: path.join(screenshots, agent.name() + '-' + name + '.png'), fullPage: true, caret: 'initial' });
    const issues = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const problems = Array.from(document.querySelectorAll('button,a,input,select')).filter(el => {
        const { width: w, height, x, right } = el.getBoundingClientRect();
        return w > 0 && (w < 43.9 || height < 43.9 || x < -1 || right > width + 1);
      }).map(el => el.dataset.do || el.textContent);
      if (document.documentElement.scrollWidth > width + 1) problems.push('overflow');
      return problems;
    });
    assert.deepEqual(issues, [], name + ' small or overflowing controls: ' + issues);
    if (audit && !/^(goals|learn)-[a-z]{2}$/.test(name)) {
      if (!await page.evaluate(() => !!window.axe)) await page.evaluate(require('axe-core').source);
      const faults = await page.evaluate(async () => {
        const results = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] },
          resultTypes: ['violations']
        });
        return results.violations.map(r => [r.id, r.nodes.slice(0, 2).map(n => [n.target, n.failureSummary])]);
      });
      if (faults.length) {
        console.warn('Accessibility', name, JSON.stringify(faults));
        errors.push('Accessibility ' + name);
      }
    }
  };
  const courseUrl = filePreview ? pathToFileURL(path.join(pub, 'pae-study.html')).href : base + mount + '/pae-study.html';
  const status = () => page.locator('#progress-text').innerText();
  const waitStatus = async text => {
    try { await page.waitForFunction(value => document.querySelector('#progress-text')?.textContent === value, text, { timeout: 50000 }); }
    catch (error) { throw Error('Expected ' + text + ' but saw ' + await status() + ': ' + error.message); }
  };
  const saved = () => page.evaluate(() => {
    const name = localStorage.getItem('alloflow.pae.bridge.v1.last');
    return JSON.parse(localStorage.getItem('alloflow.pae.bridge.v1.' + name))?.progress;
  });
  const waitSound = async () => {
    await page.waitForFunction(() => window.played.some(url => url.endsWith('/pt/pb-pol-09.mp3')));
  };
  async function checkSavedSound(lang, textOnly) {
    const start = await page.evaluate(() => window.played.length);
    await click('audio-test');
    const result = page.locator('#audio-check-result');
    await result.waitFor({ state: 'visible', timeout: 18000 });
    assert.equal(await result.innerText(), data.ui[lang][textOnly ? 'audioTips' : 'audioPlayed']);
    if (textOnly) {
      assert.equal(await page.locator('#audio-reply').isVisible(), false);
      return;
    }
    const sources = await page.evaluate(n => window.played.slice(n), start);
    assert.equal(sources.length, lang === 'ar' ? 2 : 1);
    if (filePreview) {
      assert.deepEqual(sources, [new URL('./pae_bridge_audio/intro.mp3', courseUrl).href,
        new URL('./pae_multilingual_audio/' + lang + '/pb-pol-09.mp3', courseUrl).href]);
    } else assert.ok(sources.every(url => url.startsWith('blob:')));
    await shot('audio-' + lang);
    await click('silent');
    assert.equal(await result.innerText(), data.ui[lang].audioTips);
    await shot('sound-help-' + lang);
    await click('audio-test');
    await page.locator('#audio-reply').waitFor({ state: 'visible', timeout: 18000 });
    await click('heard');
    assert.equal(await result.innerText(), data.ui[lang].audioYes);
    console.log('PASS offline sound check, feedback and replay in ' + lang);
  }
  async function complete(incorrect = false) {
    let count = 0;
    while (await page.locator('body').getAttribute('data-screen') === 'learn') {
      if (++count > 14) throw Error('Lesson did not finish');
      const progress = await saved();
      const row = model.lesson(progress);
      const type = model.activities(row, progress.short)[row.step];
      const q = model.question(row, type);
      if (q.choices && !row.answered) {
        if (incorrect) {
          const miss = (q.answer + 1) % q.choices.length;
          await click('answer:' + miss);
          await click('answer:' + miss);
          assert.equal((await saved()).paths[progress.goal].full.hint, true);
          await shot('coaching');
          incorrect = false;
        }
        await click('answer:' + q.answer);
      }
      await click('next');
    }
    await screen('result');
  }
  try {
    if (filePreview) await context.setOffline(true);
    await page.goto(courseUrl);
    await screen('language');
    assert.equal(await page.locator('.language-tile').count(), data.languages.length);
    assert.equal(await page.evaluate(() => navigator.serviceWorker?.controller || null), null);
    assert.equal(await page.evaluate(() => localStorage.length), 0);
    if (process.argv.includes('--tabs')) {
      assert.equal(filePreview, false, 'The two-tab check needs an HTTP service worker');
      await click('language:en');
      await click('goal:english');
      await click('offline');
      const original = await saved();
      const library = await context.newPage();
      library.on('pageerror', e => errors.push(e.message));
      library.setDefaultTimeout(22000);
      await library.goto(base + mount + '/pae-library.html?lang=en');
      await library.locator('#more-tools-offline > summary').click();
      const remove = library.locator('#pae-offline-clear-btn');
      assert.equal(await remove.isVisible(), false);
      const digitalSkills = library.locator('[data-offline-track="diglit"]');
      // A learner choosing on a metered connection needs both sizes before opting in.
      const downloadMb = async button => {
        const match = (await button.innerText()).match(/~(\d+) MB/);
        assert.ok(match, 'Show an estimated download size on the first visit');
        return Number(match[1]);
      };
      const trackMb = await downloadMb(digitalSkills);
      assert.ok(trackMb > 0 && trackMb < await downloadMb(library.locator('#pae-offline-save-btn')));
      assert.equal(await library.evaluate(async () => !!await navigator.serviceWorker.getRegistration()), false);
      await page.bringToFront();
      await click('download:library');
      await waitStatus(data.ui.en.ready);
      // No reload, focus change or second download should be needed here.
      await library.waitForFunction(() => document.querySelector('#pae-offline-status').classList.contains('is-ready'),
        null, { polling: 120 });
      assert.equal(await page.locator('#library-badge').isVisible(), true);
      // Simulate a lab invitation on a device that also has an unprotected
      // personal profile. The borrower should see only the guest/code choices.
      const personalKey = await page.evaluate(() => 'alloflow.pae.bridge.v1.' + localStorage.getItem('alloflow.pae.bridge.v1.last'));
      assert.deepEqual(await saved(), original);
      const borrower = await context.newPage();
      borrower.on('pageerror', e => errors.push(e.message));
      borrower.setDefaultTimeout(22000);
      // Exercise a phone with no matching voices, regardless of the host's installed voices.
      await borrower.addInitScript(() => {
        Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [] } });
        const play = HTMLMediaElement.prototype.play;
        window.played = [];
        HTMLMediaElement.prototype.play = function () {
          this.addEventListener('playing', () => window.played.push(this.currentSrc), { once: true });
          return play.apply(this, arguments);
        };
      });
      await offline(true);
      try {
        const link = courseUrl + '?lang=fa&shared=1';
        await borrower.goto(link);
        await borrower.locator('body[data-screen="people"]').waitFor();
        assert.equal(await borrower.locator('.profile').count(), 0);
        // The display language belongs to this visitor, even offline.
        // Changing it must not change the borrowed link or a stored profile.
        const tap = name => borrower.locator('[data-do="' + name + '"]').first().click();
        await tap('language');
        // All 16 greeting previews (including km and fa) now play cached offline audio without falling back.
        for (const code of ['km', 'fa']) {
          const beforePlay = await borrower.evaluate(() => window.played.length);
          await borrower.locator('[data-do="play:preview-' + code + '"]').press('Enter');
          await borrower.waitForFunction(n => window.played.slice(n).some(url => url.startsWith('blob:')), beforePlay);
          assert.equal(await borrower.locator('#message').isVisible(), false, code + ' recorded greeting should not fall back');
        }
        await tap('back');
        // Verify inline #message placement under .language-tile (km at 100%, fa RTL at 200% zoom) in quiet mode.
        await tap('quiet');
        await tap('language');
        for (const [code, size] of [['km', '100%'], ['fa', '200%']]) {
          await tap('language:' + code);
          await borrower.locator('html[lang="' + code + '"] body[data-screen="people"]').waitFor();
          await tap('language');
          await borrower.setViewportSize({ width: 320, height: 640 });
          await borrower.evaluate(value => { document.documentElement.style.fontSize = value; }, size);
          const preview = borrower.locator('[data-do="play:preview-' + code + '"]');
          await preview.press('Enter');
          const note = borrower.locator('#message');
          await note.waitFor();
          assert.equal(await note.getAttribute('lang'), code);
          assert.equal(await note.getAttribute('dir'), data.languages.find(l => l.code === code).dir);
          assert.equal(await preview.getAttribute('aria-describedby'), 'message');
          assert.equal(await note.evaluate(el => {
            const box = el.getBoundingClientRect();
            return box.top >= el.previousElementSibling.getBoundingClientRect().bottom &&
              el.scrollWidth <= el.clientWidth + 1 && [...document.querySelectorAll('.language-tile')].every(tile => {
                const r = tile.getBoundingClientRect();
                return r.bottom <= box.top || r.top >= box.bottom;
              });
          }), true, 'Preview must leave every language choice unobscured');
          await borrower.evaluate(() => document.documentElement.style.removeProperty('font-size'));
          await borrower.setViewportSize(compact);
        }
        await tap('language:so');
        assert.equal(await borrower.locator('#message').isVisible(), false);
        await borrower.locator('html[lang="so"][dir="ltr"] body[data-screen="people"]').waitFor();
        assert.equal(borrower.url(), link);
        assert.equal(await borrower.locator('[data-do="quiet"]').getAttribute('aria-pressed'), 'true');
        await tap('guest');
        await borrower.locator('body[data-screen="goal"]').waitFor();
        assert.equal(await borrower.locator('[data-do="quiet"]').getAttribute('aria-pressed'), 'true');
        await tap('goal:english');
        await borrower.locator('body[data-screen="learn"]').waitFor();
        await tap('people');
        await tap('confirmed');
        await borrower.locator('html[lang="fa"][dir="rtl"] body[data-screen="people"]').waitFor();
        assert.equal(await borrower.locator('.profile, #receipt, .answer').count(), 0);
        assert.equal(await borrower.locator('[data-do="quiet"]').getAttribute('aria-pressed'), 'false');
        assert.equal(borrower.url(), link);
        console.log('PASS offline language and quiet choice on a loaner, then reset on handoff');
        await borrower.locator('[data-do="guest"]').click();
        await borrower.locator('[data-do="goal:english"]').click();
        await borrower.locator('[data-do="offline"]').first().click();
        await borrower.locator('#saved-languages').waitFor();
        assert.ok((await borrower.locator('#installed-names').innerText()).includes('English'));
        assert.equal(await borrower.locator('#library-badge').isVisible(), false);
        // Clicking a.library while fa audio is not downloaded stays in the guide with #library-notice.
        await borrower.locator('a.library').first().click();
        await borrower.locator('#library-notice').waitFor();
        // Direct offline navigation to the cached library page still preserves ?lang=fa&shared=1 round-trip.
        await borrower.goto(base + mount + '/pae-library.html?lang=fa&shared=1');
        await borrower.locator('#pae-return-guided').waitFor();
        assert.equal(borrower.url(), base + mount + '/pae-library.html?lang=fa&shared=1');
        await borrower.locator('#pae-return-guided').click();
        await borrower.locator('body[data-screen="people"]').waitFor();
        assert.equal(borrower.url(), link);
        assert.equal(await borrower.locator('.profile, #receipt').count(), 0);
        await borrower.goto(link + '#coach');
        await borrower.locator('body[data-pae-mode=coach]').waitFor();
        assert.equal(await borrower.locator('#pae-return-guided').getAttribute('href'), './pae-study.html?lang=fa&shared=1');
      } finally {
        await borrower.close();
        await offline(false);
      }
      console.log('PASS offline shared-device library round trip and coach redirect with personal profile hidden');
      await library.bringToFront();
      library.once('dialog', d => d.accept());
      await remove.click();
      await remove.waitFor({ state: 'hidden' });
      await page.waitForFunction(text => document.querySelector('#progress-text').textContent === text,
        data.ui.en.removed, { polling: 120, timeout: 22000 });
      assert.equal(await page.locator('#guided-save').isVisible(), true);
      assert.equal(await page.locator('#audio-check, #guided-badge, #library-badge, #saved-return').evaluateAll(
        list => list.every(el => el.hidden)), true);
      // A loaner clears automatic return to the last user, not their work.
      assert.equal(await saved(), undefined);
      // A learner takes only one track home. Reopening offline must verify
      // that selection, without reporting the rest of the library as missing.
      await digitalSkills.click();
      await library.locator('[data-saved-track="diglit"]').waitFor();
      await offline(true);
      try {
        await library.reload({ waitUntil: 'domcontentloaded' });
        if (!await library.locator('#more-tools-offline').evaluate(el => el.open)) {
          await library.locator('#more-tools-offline > summary').click();
        }
        const verify = library.locator('#pae-offline-verify-btn');
        await verify.click();
        const verified = library.locator('#pae-offline-status.is-ready').filter({ hasText: 'Verified' });
        const result = await verified.innerText();
        assert.match(result, /Digital Skills/);
        const counts = result.match(/\((\d+) \/ (\d+)\)/);
        assert.ok(counts && Number(counts[1]) > 0 && counts[1] === counts[2], result);
        assert.equal(await page.locator('#library-badge').isVisible(), false);
        let confirmation;
        library.once('dialog', dialog => { confirmation = dialog.message(); return dialog.dismiss(); });
        await library.locator('[data-remove-track="diglit"]').click();
        assert.match(confirmation || '', /all languages.*Digital Skills/);
        assert.equal(await digitalSkills.getAttribute('aria-pressed'), 'true');
        console.log('PASS smaller download estimate, offline verification and cancelled removal', result);
      } finally {
        await offline(false);
      }
      assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).progress, personalKey), original);
      await library.close();
      assert.deepEqual(errors, []);
      console.log('PASS guide download appeared in the library, library removal cleared both badges and preserved progress');
      return;
    }
    await shot('language');
    await page.setViewportSize({width: 320, height: 640});
    await shot('narrow');
    await page.setViewportSize({width: 1280, height: 880});
    await shot('desktop');
    await page.setViewportSize(compact);
    await click('play:preview-pt');
    await waitSound();
    await click('language:en');
    await screen('goal');
    await shot('goals');
    // The six goal previews are available before touching Listen. Quiet mode
    // hides them without starting a profile or changing the selected goal.
    assert.equal(await page.locator('.goal-preview:visible').count(), model.goals.length);
    await click('quiet');
    assert.equal(await page.locator('.goal-preview:visible').count(), 0);
    await click('quiet');
    await click('listen');
    await click('hear-goal:drive');
    await page.waitForFunction(() => window.played.some(url => url.endsWith('/pae_bridge_audio/drive.mp3')));
    await screen('goal');
    assert.equal(await page.locator('.goal-preview:visible').count(), model.goals.length);
    assert.equal(await page.evaluate(() => localStorage.length), 0);
    await shot('spoken-goals');
    await click('help');
    assert.equal(await page.locator('#help-box').isVisible(), true);
    assert.equal(await page.locator('#help-box .keep').count(), 0);
    assert.ok((await page.locator('#help-box').innerText()).includes(data.cards['pol-09'].en));
    await shot('try-greeting');
    await click('try-english');
    await screen('learn');
    await shot('greeting');
    await click('speed');
    await page.waitForFunction(() => window.rates.includes(0.75));
    assert.equal((await saved()).slow, true);
    await shot('slow');
    await click('speed');
    assert.equal((await saved()).slow, false);
    await click('next');
    await shot('match');
    await click('reveal');
    assert.equal(await page.locator('#caption').isVisible(), true);
    assert.equal(await page.locator('.right-answer').count(), 0);
    assert.equal(model.lesson(await saved()).hint, false);
    await page.reload();
    await screen('home');
    await shot('return');
    await click('continue');
    assert.equal(model.lesson(await saved()).step, 1);
    assert.equal(await page.locator('#caption').isVisible(), true);
    await complete(true);
    await shot('complete');
    if (!filePreview) {
      const invite = page.locator('.invite');
      const mb = Math.ceil(data.sizes.en.guided / 100000) / 10;
      assert.equal((await invite.innerText()).replace(/\s+/g, ' ').trim(), data.ui.en.offlineInvite + ' ~' + mb + ' MB');
      const bounds = await invite.boundingBox();
      assert.ok(bounds && bounds.y >= 0 && bounds.y + bounds.height <= compact.height, 'Offer saving before scrolling');
    }
    assert.ok((await page.locator('main').innerText()).includes(data.ui.en.reviewLater));
    await click('record');
    await shot('record');
    if (agent.name() === 'chromium') {
      await page.setViewportSize({ width: 320, height: 740 });
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await shot('record-large-type');
      // Overflow checks alone miss a label that folds into one letter per line.
      const broken = await page.evaluate(() => {
        const words = [];
        for (const item of document.querySelectorAll('#receipt h1, .milestones li, .foot-actions a, .foot-actions button, #connection')) {
          const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const node = walker.currentNode;
            for (const match of node.nodeValue.matchAll(/[A-Za-z]{2,}/g)) {
              const range = document.createRange();
              range.setStart(node, match.index);
              range.setEnd(node, match.index + match[0].length);
              if (range.getClientRects().length > 1) words.push(match[0]);
            }
          }
        }
        return words;
      });
      assert.deepEqual(broken, [], 'Words split in navigation, milestones or record title at 200%');
      await page.evaluate(() => { document.documentElement.style.removeProperty('font-size'); });
      await page.setViewportSize(compact);
    }
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.locator('#receipt').isVisible(), true);
    assert.equal(await page.locator('button:visible, #mast:visible, footer:visible').count(), 0);
    assert.ok((await page.locator('#receipt').innerText()).includes(data.ui.en.personal));
    await page.emulateMedia({ media: 'screen' });
    assert.equal(model.summary(await saved()).lessons, 1);
    await click('review');
    await shot('evidence');
    await click('menu');
    await shot('menu');
    await click('focus');
    await shot('focus');
    await click('back');
    await click('language');
    await click('language:ar');
    await screen('home');
    await click('menu');
    await click('goal-edit');
    await shot('goals-ar');
    await click('goal:english');
    await shot('lesson-ar');
    await click('quiet');
    assert.equal((await saved()).quiet, true);
    await click('length');
    await complete();
    assert.equal((await saved()).evidence.at(-1).steps, 3);
    if (filePreview) {
      await click('offline');
      assert.equal(await status(), data.ui.ar.kitHelp);
      assert.equal(await page.locator('[data-download]').count(), 0);
      const libraryQuery = async () => new URL(await page.locator('a.library').first().getAttribute('href'), courseUrl).searchParams;
      assert.equal((await libraryQuery()).get('quiet'), '1');
      await page.locator('#audio-test-quiet button').click();
      assert.equal((await libraryQuery()).has('quiet'), false);
      await checkSavedSound('ar', false);
      assert.equal(await page.evaluate(() => navigator.serviceWorker?.controller || null), null);
      await page.locator('a.library').first().click();
      // The header is parsed before the library data and locale script.
      // Wait for initialization, then check both the layout and return URL.
      await page.waitForLoadState('domcontentloaded');
      await page.locator('#pae-return-guided').waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'), 'ar');
      assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
      assert.equal(await page.locator('#pae-return-guided').getAttribute('href'), './pae-study.html?lang=ar');
      await page.locator('#pae-return-guided').click();
      await screen('home');
      assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
      await checkPausedPractice(page, courseUrl);
      assert.equal(byteCount, 0);
      console.log('PASS extracted file preview, audio and library, no server requests');
    }
    if (short || filePreview) { assert.deepEqual(errors, []); return; }
    for (const lang of data.languages) {
      await page.goto(courseUrl + '?lang=' + lang.code);
      await screen('home');
      await click('menu');
      await click('goal-edit');
      assert.equal(await page.locator('html').getAttribute('dir'), lang.dir);
      await shot('goals-' + lang.code);
      const goal = model.goals[data.languages.indexOf(lang) % model.goals.length];
      await click('goal:' + goal);
      await screen('learn');
      await shot('learn-' + lang.code);
    }
    console.log('PASS all locales, six goals, ' + compact.width + 'px touch controls, quiet practice and reload');
    await page.goto(courseUrl + '?lang=en');
    await screen('home');
    await click('offline');
    await shot('download');
    cut = 'pae_bridge_audio/say.mp3';
    await click('download:guided');
    await waitStatus(data.ui.en.missing);
    assert.equal(await page.locator('#guided-save').isVisible(), true);
    assert.equal(await page.locator('#saved-return').isVisible(), false);
    assert.equal(await page.locator('#resume-pack').innerText(), data.ui.en.resumePack);
    cut = '';
    await click('download:guided');
    await waitStatus(data.ui.en.ready);
    await click('verify');
    await waitStatus(data.ui.en.ready);
    assert.equal(await page.locator('#resume-pack').isVisible(), false);
    assert.equal(await page.locator('#guided-save').isVisible(), false);
    assert.equal(await page.locator('#library-save').isVisible(), true);
    assert.equal(await page.locator('#saved-return').innerText(), data.ui.en.continue);
    assert.ok((await page.locator('#installed-names').innerText()).includes('English'));
    const textOnly = await page.locator('#audio-warning').isVisible();
    if (textOnly) {
      // Windows Playwright WebKit lacks a decoder for blob audio. On other
      // platforms a failed local decoding probe is a test failure.
      assert.equal(agent.name(), 'webkit');
      assert.equal(process.platform, 'win32');
      assert.equal(await page.evaluate(() => typeof AudioContext), 'undefined');
      assert.equal(await page.locator('#audio-warning').innerText(), data.ui.en.soundHelp);
    }
    await shot('verified');
    const scope = await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.scope);
    assert.equal(scope, base + mount + '/pae-');
    await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
    if (agent === chromium) {
      // A bus or public hotspot may return a sign-in page with HTTP 200 even
      // though the browser reports an active connection. Try both clean URLs.
      const before = await saved();
      portalPages = new Set();
      try {
        await page.goto(base + mount + '/pae-study?lang=en');
        await screen('home');
        assert.equal(await page.evaluate(() => navigator.onLine), true);
        await page.goto(base + mount + '/pae-library?lang=en');
        await page.locator('#library-notice').waitFor();
        assert.equal(new URL(page.url()).pathname, mount + '/pae-study.html');
        assert.equal(new URL(page.url()).search, '?lang=en');
        assert.deepEqual(await saved(), before);
        assert.ok(portalPages.has('pae-study.html') && portalPages.has('pae-library.html'));
        await waitStatus(data.ui.en.ready);
        console.log('PASS verified guide and progress survived a Wi-Fi sign-in page on both clean URLs');
      } finally { portalPages = undefined; }
    }
    await offline(true);
    await page.locator('#audio-test-quiet button').click();
    assert.equal((await saved()).quiet, false);
    await checkSavedSound('en', textOnly);
    await page.locator('a.library').first().click();
    await page.locator('#library-notice').waitFor();
    assert.ok((await page.locator('#library-notice').innerText()).includes(data.ui.en.libraryOffline));
    await shot('missing-library');
    assert.equal((await saved()).evidence.length, 2);
    await page.goto(base + mount + '/pae-library.html?lang=en', { waitUntil: 'domcontentloaded' });
    await page.locator('#library-notice').waitFor();
    assert.equal(new URL(page.url()).pathname, mount + '/pae-study.html');
    assert.equal((await saved()).evidence.length, 2);
    console.log('PASS unsaved full library returns to the downloaded guide offline');
    await click('menu');
    await click('quiet');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await screen('home');
    await click('menu');
    await click('goal-edit');
    await click('goal:english');
    await screen('learn');
    await click('quiet');
    assert.equal((await saved()).quiet, false);
    await page.locator('[data-do^="play:card-"]').first().click();
    if (textOnly) {
      await page.waitForFunction(text => document.querySelector('#message')?.textContent === text, data.ui.en.soundHelp);
      assert.ok((await page.locator('.english-line').first().innerText()).trim());
      console.log('LIMIT Windows WebKit has no local blob MP3 decoder. Offline audio unavailable, warning and transcript verified.');
    } else {
      await page.waitForFunction(() => window.ended.some(time => time > 0) && window.played.some(url => url.startsWith('blob:')));
      console.log('PASS verified offline English recording played through to the end');
    }
    await complete();
    const count = (await saved()).evidence.length;
    assert.equal(count, 3);
    for (const id of ['route', 'visit']) {
      await click('menu');
      await click('focus');
      await click('unit:' + id);
      await click('next');
      await click('answer:' + model.question(model.lesson(await saved()), 'picture').answer);
      await click('next');
      await shot('practice-' + id);
      assert.equal(await page.locator('.scenes .answer svg.art').count(), 3);
      if (agent === chromium) {
        await page.setViewportSize({ width: 320, height: 740 });
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        await shot('large-' + id);
        const layout = await page.locator('.scenes .choice').evaluateAll(items => items.map(el => {
          const box = el.getBoundingClientRect();
          const answer = el.querySelector('.answer').getBoundingClientRect();
          const speaker = el.querySelector('.sound').getBoundingClientRect();
          return [box.x, box.y, answer.right <= speaker.left || speaker.right <= answer.left];
        }));
        assert.equal(new Set(layout.map(row => row[0])).size, 1);
        assert.equal(new Set(layout.map(row => row[1])).size, 3);
        assert.ok(layout.every(row => row[2]), 'Every picture needs a separate replay target');
        await page.evaluate(() => { document.documentElement.style.removeProperty('font-size'); });
        await page.setViewportSize(compact);
      }
      assert.equal(await page.locator('.scenes .answer').evaluateAll(nodes =>
        new Set(nodes.map(node => getComputedStyle(node).backgroundColor)).size), 1);
      const n = await page.evaluate(() => window.played.length);
      await click('play:option-0');
      if (!textOnly) await page.waitForFunction(start => window.played.slice(start).some(url => url.startsWith('blob:')), n);
    }
    await click('menu');
    await click('focus');
    await shot('resume-topic');
    await click('unit:route');
    assert.equal(model.lesson(await saved()).step, 2);
    assert.equal((await saved()).evidence.length, count);
    console.log('PASS return to unfinished bus and clock practice, including visual and spoken answer controls');
    await offline(false);
    await page.goto(courseUrl + '?lang=ar');
    await screen('home');
    await click('offline');
    await click('download:library');
    await waitStatus(data.ui.ar.ready);
    await offline(true);
    await checkSavedSound('ar', textOnly);
    await page.goto(courseUrl + '?lang=ar#coach', { waitUntil: 'domcontentloaded' });
    await page.locator('body[data-pae-mode=coach]').waitFor();
    assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
    assert.equal(await page.locator('#tvm-tbody tr').count(), 26);
    if (!textOnly) {
      await page.locator('#studio-tab-esol').click();
      await page.locator('#more-tools-esol > summary').click();
      await page.locator('#pb-lang-select').selectOption('ar');
      await page.locator('[data-pb-listen-id="pb-lab-01"][data-pb-listen-lang="ar"]').first().click();
      await page.waitForFunction(() => window.ended.some(time => time > 0) && window.played.some(url => url.startsWith('blob:')));
      console.log('PASS offline Arabic phrase in full library');
    }
    await page.goto(courseUrl + '#playlist=PAE-ESOL1');
    await page.locator('#assigned-playlist-banner').waitFor();
    assert.equal(await page.locator('#assigned-playlist-code').innerText(), 'PAE-ESOL1');
    await page.locator('#pae-return-guided').click();
    await screen('home');
    assert.equal((await saved()).evidence.length, count);
    console.log('PASS interrupted transfer, retry, exact verification, offline lesson, full library, coach and playlist');
    await offline(false);
    await page.goto(courseUrl + '?lang=en');
    await screen('home');
    await click('offline');
    await click('remove');
    await click('confirmed');
    await waitStatus(data.ui.en.removed);
    assert.equal(await page.locator('#audio-check').isVisible(), false);
    assert.equal((await saved()).evidence.length, count);
    await click('menu');
    await click('privacy');
    await shot('privacy');
    const download = page.waitForEvent('download');
    await click('backup');
    const item = await download;
    const pathToFile = await item.path();
    // Open a second, still unprotected view of the same synthetic learner.
    const older = await context.newPage();
    older.setDefaultTimeout(18000);
    await older.goto(courseUrl + '?lang=en');
    await older.locator('[data-do="record"]').first().click();
    await older.locator('#receipt').waitFor();
    await page.bringToFront();
    await click('protect');
    await shot('pin');
    await page.fill('#code', '۱۲۳۴۵۶');
    await page.fill('#repeat-code', '123457');
    await click('submit-code');
    await screen('pin');
    assert.equal(await page.locator('#code').inputValue(), '');
    assert.equal(await page.locator('#repeat-code').inputValue(), '');
    await page.fill('#code', '۱۲۳۴۵۶');
    await page.fill('#repeat-code', '123456');
    await click('submit-code');
    await screen('people');
    await shot('profiles');
    await older.bringToFront();
    await older.locator('body[data-screen="people"]').waitFor();
    assert.equal(await older.locator('#receipt, [data-do="share"]').count(), 0);
    await older.close();
    await page.bringToFront();
    console.log('PASS adding a code closed the older tab’s unprotected receipt');
    assert.equal(await page.evaluate(() => Object.values(localStorage).some(s => s.includes('evidence'))), false);
    await click('person:bus');
    await page.fill('#code', '111111');
    await click('submit-code');
    await page.locator('#message').waitFor();
    await screen('pin');
    await page.fill('#code', '123456');
    await click('submit-code');
    await screen('home');
    await click('record');
    await page.locator('#receipt').waitFor();
    const beforeLeaving = page.url();
    await page.goto(courseUrl + '?shared=1');
    await screen('people');
    await page.goBack();
    await screen('people');
    assert.equal(page.url(), beforeLeaving);
    assert.equal(await page.locator('#receipt, [data-do="continue"]').count(), 0);
    console.log('PASS browser Back returns to the profile picker without a protected receipt');
    await click('guest');
    await screen('goal'); // Keep the English language hint on this invitation.
    await click('goal:job');
    await click('next');
    await click('people');
    await click('confirmed');
    await screen('people');
    assert.equal(await page.locator('.profile').count(), 1);
    await page.setInputFiles('#backup-file', {name: 'learning.json', mimeType: 'application/json', buffer: fs.readFileSync(pathToFile)});
    await click('read-guest');
    await screen('home');
    await click('record');
    assert.equal(await page.locator('.stats dd').nth(1).innerText(), String(count));
    await click('people');
    await click('confirmed');
    await screen('people');
    assert.equal(await page.locator('.profile').count(), 1);
    await page.setInputFiles('#backup-file', {name: 'learning.json', mimeType: 'application/json', buffer: fs.readFileSync(pathToFile)});
    await click('confirmed');
    await screen('pin');
    await page.fill('#code', '៤៥៦៧៨៩');
    await page.fill('#repeat-code', '456789');
    await click('submit-code');
    await screen('home');
    assert.equal(await page.evaluate(() => Object.values(localStorage).some(s => s.includes('evidence'))), false);
    await click('record');
    assert.equal(await page.locator('.stats dd').nth(1).innerText(), String(count));
    await click('people');
    assert.equal(await page.locator('.profile').count(), 2);
    console.log('PASS code confirmation, guest isolation and shared-device restore with or without a protected copy');
    if (audit) console.log('Accessibility results', errors.filter(e => e.startsWith('Accessibility')).length, 'flagged screens');
    assert.deepEqual(errors, []);
    console.log('Browser ' + agent.name() + ' checked. Total local transfer ' + byteCount + ' bytes.');
  } catch (error) {
    console.error('At',page.url(), (await page.locator('body').innerText().catch(() => '')).slice(0, 440), errors.slice(0, 4));
    console.error(await page.evaluate(() => ({ playback: window.played?.slice(-2), finished: window.ended?.slice(-2),
      audio: window.soundErrors?.slice(-2), controller: navigator.serviceWorker?.controller?.scriptURL })).catch(() => ''));
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
}
host.listen(0, '127.0.0.1', () => {
  run('http://127.0.0.1:' + host.address().port).catch(error => { console.error(error); process.exitCode = 1; }).finally(() => host.close());
});
