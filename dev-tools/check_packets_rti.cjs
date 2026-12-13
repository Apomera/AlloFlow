#!/usr/bin/env node
// One local browser, made-up staff codes only. Optional --root points at a
// built Packets site. Only files named by the site's asset plan are served.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const http = require('node:http');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const zip = require('../packets_zip.js');
const { plan, MANIFEST } = require('./build_packets_site.cjs');
const asset = arg => process.argv.find(a => a.startsWith('--' + arg + '='))?.split('=').slice(1).join('=');
const root = path.resolve(asset('root') || path.join(__dirname, '..'));
const capture = asset('capture');
const pages = ['packets.html', 'packets-results.html', 'packets-rti.html'];
const allowed = new Set(plan({ pages }).files.keys());
// A Learning Lab build adds these assets to Packets pages. Serve exactly
// those declared additions so the HTTP test exercises the same UI as file:.
if (asset('root') && fs.existsSync(path.join(root, MANIFEST))) {
  const built = JSON.parse(fs.readFileSync(path.join(root, MANIFEST), 'utf8'));
  if (built.source === 'dev-tools/learning-bridge/build.cjs') {
    for (const name of ['themes.js', 'brand.js', 'mark.svg']) {
      assert(built.entries.some(entry => entry.path === name), 'Missing Lab asset ' + name);
      allowed.add(name);
    }
  }
}
const server = http.createServer((request, reply) => {
  const file = request.url.slice(1).split('?')[0];
  if (!allowed.has(file) || !fs.existsSync(path.join(root, file))) return reply.writeHead(404).end();
  const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }[path.extname(file)];
  reply.setHeader('Content-Type', (type || 'application/octet-stream') + ';charset=utf-8');
  fs.createReadStream(path.join(root, file)).pipe(reply);
});
async function run() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch({ headless: true });
  try {
    const errors = [], issues = [];
    const page = await browser.newPage({ viewport: { width: 1240, height: 880 }, acceptDownloads: true });
    page.setDefaultTimeout(18000);
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('request', r => {
      if (!r.url().startsWith(address) && !r.url().startsWith('blob:') && !r.url().startsWith('data:')) errors.push(r.url());
    });
    const click = selector => page.locator(selector).click();
    const step = key => click('[data-step="' + key + '"]');
    const upload = async (selector, name, source) => {
      const chooser = page.waitForEvent('filechooser');
      await click(selector);
      await (await chooser).setFiles({ name, mimeType: name.endsWith('.csv') ? 'text/csv' : 'application/json', buffer: Buffer.from(source) });
    };
    const download = async (selector, encoding = 'utf8') => {
      const dl = page.waitForEvent('download');
      await click(selector);
      return fs.readFileSync(await (await dl).path(), encoding);
    };
    // These fixtures never use real staff or student records. Check the downloaded
    // file, not just the status message, and decrypt it only inside this test page.
    const testPass = 'maple river window seven';
    const lockBox = page.locator('dialog.rti-lock[open]');
    const plainStudy = (text, pass = testPass) => page.evaluate(async ([raw, secret]) =>
      (await window.AlloRTIVault.unlock(JSON.parse(raw), secret)).file, [text, pass]);
    async function setLock(pass = testPass) {
      const fields = lockBox.locator('input[type=password]');
      await fields.nth(0).fill(pass);
      await fields.nth(1).fill(pass);
      await fields.nth(1).press('Enter');
      const code = await lockBox.locator('.rti-code').textContent();
      assert.match(code, /^([A-Z0-9]{4}-){4}[A-Z0-9]{4}$/);
      assert.equal(await lockBox.getByRole('button', { name: 'Save study' }).isDisabled(), true);
      assert.equal(await lockBox.locator('h2').evaluate(el => el === document.activeElement), true);
      return code;
    }
    async function firstSave(selector, pass = testPass) {
      await click(selector);
      const code = await setLock(pass);
      await lockBox.getByRole('checkbox').check();
      const [dl] = await Promise.all([page.waitForEvent('download'), lockBox.getByRole('button', { name: 'Save study' }).click()]);
      assert.doesNotMatch(dl.suggestedFilename(), /TESTONLY|TRIAL|EAST|P001|arithmetic|maze/);
      const text = fs.readFileSync(await dl.path(), 'utf8');
      assert.equal(JSON.parse(text).kind, 'packets-rti-locked/1');
      assert.equal(text.includes(pass) || text.includes(code), false);
      return { text, code };
    }
    async function unlockStudy(secret = testPass) {
      const field = lockBox.locator('input[type=password]');
      await field.fill(secret);
      await field.press('Enter');
      await lockBox.waitFor({ state: 'hidden' });
      await page.locator('#main[aria-busy]').waitFor({ state: 'hidden' });
    }
    const allowExport = () => page.once('dialog', async d => {
      const message = d.message();
      await d.accept();
      assert.match(message, /not encrypted/);
    });
    const printReport = async (selector, name) => {
      await page.evaluate(() => { window.print = () => {}; });
      await click(selector);
      await page.waitForSelector('body.print-rti');
      await page.emulateMedia({ media: 'print' });
      assert.equal(await page.isVisible('#printout'), true, name + ' report should be printable');
      assert.equal(await page.isHidden('#main'), true, name + ' cannot include the staff workspace');
      assert.equal(await page.isHidden('#staff-print-note'), true);
      // Separate table cells so a percentile heading and the value on the
      // next line cannot look like a three-digit student code.
      const text = await page.locator('#printout').evaluate(root => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), lines = [];
        while (walker.nextNode()) lines.push(walker.currentNode.nodeValue);
        return lines.join(' ');
      });
      if (['aggregate', 'pilot'].includes(name)) assert.doesNotMatch(text, /P\d{3}|EAST|WEST|R001|EXAMPLE|strategy|G[12]\b/);
      if (['instruction', 'analysis-plan', 'evidence', 'reference-review'].includes(name)) assert.doesNotMatch(text, /[PZ]\d{3}|EAST|WEST|TESTSITE|R001|Model a short/);
      if (name === 'reference-review') assert.match(text, /Current minus earlier/);
      if (name === 'instruction') assert.match(text, /Missing logs/);
      if (name === 'analysis-plan') assert.match(text, /PRACTICE/);
      if (name === 'pilot') assert.match(text, /Primary class periods/);
      if (name === 'room') {
        assert.match(text, /180 seconds/);
        assert.match(text, /120 seconds/);
        assert.doesNotMatch(text, /P\d{3}/);
      }
      if (capture) await page.pdf({ path: path.join(capture, name + '.pdf'), format: 'Letter',
        margin: { top: '12mm', bottom: '12mm', left: '15mm', right: '15mm' } });
      await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
      await page.emulateMedia({ media: null });
      await page.waitForSelector('body:not(.print-rti)');
    };
    const check = async (name, id, text) => {
      if (id) {
        const actual = await page.locator('#' + id).innerText();
        assert.ok(actual.includes(text), name + ' • ' + actual + ' • ' + (await page.locator('#status').innerText()));
      }
      // Run the bundled axe script in the test context without changing the site's CSP.
      const violations = await page.evaluate(async () => {
        const report = await window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } });
        return report.violations.map(v => [v.id, v.nodes.slice(0, 4).map(n => n.target)]);
      });
      if (violations.length) issues.push([name, violations]);
      if (capture) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: path.join(capture, name + '.png'), fullPage: true });
      }
      await page.setViewportSize({ width: 340, height: 770 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Phone overflow on ' + name);
      await page.setViewportSize({ width: 1240, height: 880 });
    };
    await page.goto(address + 'packets.html');
    await click('.guide-links a[href="#results"]');
    await click('#results a[href="packets-rti.html"]');
    await page.waitForLoadState('load');
    await page.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'));
    await check('setup', 'scope', 'No study');
    await page.locator('#setup details').filter({ has: page.locator('#estimate') }).locator('summary').click();
    await click('#estimate');
    assert.match(await page.locator('#sample-result').innerText(), /19 of 24/);
    assert.match(await page.locator('#sample-result').innerText(), /110 of 138/);
    await page.fill('#sample-share', '30');
    await click('#estimate');
    assert.match(await page.locator('#sample-result').innerText(), /6 of 7/);
    await check('sample-planning', 'sample-result', '5467');
    await page.locator('#setup details').filter({ has: page.locator('#generate') }).locator('summary').click();
    await page.fill('#roster-size', '2');
    await page.fill('#site', 'EAST');
    await page.fill('#prefix', 'P');
    assert.match(await download('#generate'), /^code,site\r\n(P\d{8},EAST\r\n){2}$/);
    await click('#demo');
    await check('norms', 'summary', '124');
    await click('#stability-fold > summary');
    await check('site-sensitivity', 'landmarks', 'one site at a time');
    assert.equal(await page.isDisabled('#earlier-load'), true);
    assert.match(await page.locator('#summary').innerText(), /Coverage differs/);
    assert.match(await page.locator('#summary').innerText(), /Effect of missing results/);
    await printReport('#print-summary', 'aggregate');
    assert.equal(await page.isDisabled('#freeze'), true);
    await step('support');
    await check('support', 'progress', '200 of 220');
    await printReport('#print-progress', 'progress');
    await click('#instruction-title');
    await check('instruction', 'delivery-list', 'Missing log');
    assert.deepEqual(await page.locator('#delivery-report .stat-grid b').allTextContents(), ['12', '11', '1', '0']);
    assert.equal(await page.isHidden('#instruction-editor'), true);
    await printReport('#print-delivery', 'instruction');
    await page.locator('#support details').first().locator('summary').click();
    await page.waitForSelector('#follow-up table');
    assert.match(await page.locator('#follow-up').innerText(), /P001/);
    await step('evidence');
    await click('#analysis-fold > summary');
    assert.equal(await page.isDisabled('#cut'), true);
    assert.equal(await page.inputValue('#cut'), '14');
    await printReport('#print-plan', 'analysis-plan');
    await click('#analyze');
    await check('evidence', 'research', 'Sensitivity');
    assert.match(await page.locator('#research').innerText(), /Planned comparison with D/);
    await printReport('#print-evidence', 'evidence');
    await step('pilot');
    await click('#pair-fold summary');
    await click('#room-fold summary');
    await click('#schedule-fold summary');
    await check('pilot', 'pilot-report', '119');
    assert.match(await page.locator('#pair-list').innerText(), /Exposed/);
    assert.deepEqual(await page.locator('#pair-list .stat-grid b').allTextContents(), ['115', '9', '4', '2']);
    assert.match(await page.locator('#pilot-report').innerText(), /8 of 10 \(80%\)/);
    assert.match(await page.locator('#pilot-report').innerText(), /15 percentage points/);
    assert.equal(await page.isDisabled('#pair-save'), true);
    assert.equal(await page.isDisabled('#room-record'), true);
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.isHidden('#pair-list'), true);
    assert.equal(await page.isVisible('#staff-print-note'), true);
    assert.doesNotMatch(await page.locator('body').innerText(), /P00[1-9]|EAST|WEST/);
    await page.emulateMedia({ media: null });
    await printReport('#pilot-print', 'pilot');
    await printReport('#room-print', 'room');
    await click('#clear');
    assert.doesNotMatch(await page.locator('body').textContent(), /P001 ·|P128|EXAMPLE|R001 · Complete/);
    await click('#rehearse');
    await check('rehearsal', 'scope', 'Staff rehearsal only');
    assert.equal(await page.isDisabled('#merge'), true);
    assert.equal(await page.isDisabled('#roster'), true);
    await click('#partner-setup summary');
    const practiceMath = await download('#partner-save');
    assert.equal(JSON.parse(practiceMath).data.config.rehearsal, true);
    // Follow the Portland exercise using the actual downloaded files on
    // isolated student pages. No preset scores enter these two studies.
    const verifyDownload = async () => {
      const file = await download('#save-study');
      await upload('#verify-study', 'latest.json', file);
      await page.waitForFunction(() => document.querySelector('#state').textContent.includes('Saved copy verified'));
      return file;
    };
    const practiceDay = await page.inputValue('#miss-date');
    const timedRehearsal = async (body, measure) => {
      const exercise = await browser.newPage();
      try {
        exercise.setDefaultTimeout(12000);
        await exercise.clock.install({ time: new Date(practiceDay + 'T12:00:00') });
        await exercise.route(address + 'practice.html', r => r.fulfill({ body, contentType: 'text/html' }));
        await exercise.goto(address + 'practice.html');
        assert.equal(await exercise.inputValue('#learner-name'), 'H001');
        await exercise.getByRole('button', { name: 'Next', exact: true }).first().click();
        const practice = await page.evaluate(m => window.AlloRTIForms.get(m, '9', document.getElementById('letter').value)
          .items.filter(r => r.practice).map(r => r.answer), measure);
        const respond = async answer => {
          await exercise.clock.fastForward(1300);
          if (measure === 'maze') await exercise.locator(answer ? '[data-mz-word="' + answer + '"]' : '[data-mz-choice="0"]').click();
          else {
            for (const digit of String(answer || '1')) await exercise.locator('[data-key="' + digit + '"]').click();
            await exercise.locator('[data-key="next"]').click();
          }
        };
        for (const key of practice) {
          await respond(key);
          await exercise.locator('[data-practice-next]').click();
        }
        await exercise.locator('[data-check-begin]').click();
        for (let i = 0; i < 4; i++) await respond();
        await exercise.clock.runFor(measure === 'maze' ? 181000 : 121000);
        const dl = exercise.waitForEvent('download');
        await exercise.locator('[data-save-json]').evaluate(e => e.click());
        return fs.readFileSync(await (await dl).path(), 'utf8');
      } finally { await exercise.close(); }
    };
    const initial = await verifyDownload();
    await step('checks');
    await page.selectOption('#recipient', 'H001');
    const practiceHtml = await download('#download');
    assert.match(practiceHtml, /rti1-maze-g9-[abc]-staff-rehearsal/);
    assert.match(practiceHtml, /"learner":"H001"/);
    const practiceReadReturn = await timedRehearsal(practiceHtml, 'maze');
    const rehearseImport = async (data, expected) => {
      await click('#attest');
      await upload('#returns', 'H001.json', data);
      await page.waitForFunction(value => document.querySelector('#status').textContent.includes(value), expected);
    };
    await rehearseImport(practiceReadReturn, '1 added');
    await rehearseImport(practiceReadReturn, '1 copies skipped');
    await page.locator('#checks details').filter({ has: page.locator('#miss') }).locator('summary').click();
    await page.selectOption('#miss-code', 'H002');
    await page.selectOption('#miss-reason', 'Exposed without score');
    await click('#miss');
    const readCopy = await verifyDownload();
    await click('#clear');
    await upload('#open', 'math.json', practiceMath);
    await step('checks');
    await rehearseImport(practiceReadReturn, '1 not imported');
    await page.selectOption('#recipient', 'H001');
    const mathReturn = await timedRehearsal(await download('#download'), 'arithmetic');
    await rehearseImport(mathReturn, '1 added');
    const mathCopy = await verifyDownload();
    await click('#clear');
    await upload('#open', 'reading.json', readCopy);
    await step('pilot');
    await upload('#partner-open', 'practice-companion.json', mathCopy);
    await page.waitForSelector('#pair-fold summary');
    assert.match(await page.locator('#pilot-report').innerText(), /12 eligible students/);
    await click('#pair-fold summary');
    assert.deepEqual(await page.locator('#pair-list .stat-grid b').allTextContents(), ['1', '0', '0', '11']);
    assert.match(await download('#pair-save'), /H002,PRACTICE,[ABC],Exposed,No record/);
    await click('#room-fold summary');
    const roomCsv = (await download('#room-template')).replace('R001,Pending,,,,,,', 'R001,Complete,' + practiceDay + ',19,Yes,As planned,Reconciled,None')
      .replace('R002,Pending,,,,,,', 'R002,Missed,' + practiceDay + ',,,,,Schedule');
    await upload('#room-import', 'class-periods.csv', roomCsv);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('2 checklists added'));
    assert.match(await page.locator('#pilot-report').innerText(), /1 of 2 \(50%\)/);
    await upload('#verify-study', 'first.json', initial);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('does not match'));
    await step('norms');
    assert.equal(await page.isDisabled('#load-reference'), true);
    assert.match(await page.locator('#gates').textContent(), /Staff rehearsal/);
    const savedPractice = await verifyDownload();
    await click('#clear');
    await upload('#open', 'restored.json', savedPractice);
    await step('pilot');
    assert.match(await page.locator('#pilot-report').innerText(), /1 of 2 \(50%\)/);
    assert.equal(await page.isHidden('#pair-fold'), true);
    await click('#clear');
    // A separate, closed synthetic cohort exercises the positive approval path.
    // The built-in sample itself must always remain ineligible for release.
    const priorStudy = await page.evaluate(() => {
      const T = window.AlloRTI, F = window.AlloRTIForms;
      const d = T.study({ study: 'TESTONLY', year: 2024, windows: T.defaults(2024), grade: '9', measure: 'maze' });
      T.setRoster(d, 'code,site\n' + Array.from({ length: 120 }, (_, i) => 'Z' + (100 + i) + ',TESTSITE').join('\n'));
      const f = T.canonical(d, 'A');
      T.append(d, d.roster.slice(0, 115).map(({ code }, i) => ({
        code, letter: 'A', fp: f.fp, date: '2024-09-16', sid: F.digest(['synthetic', code]), condition: 'Standard',
        correct: 1 + i % 30, score: 1 + i % 30, attempted: 31, flag: '', digits: null, seconds: f.limit
      })));
      return JSON.stringify(T.save(d));
    });
    const openPrior = async () => {
      await upload('#open', 'practice-study.json', priorStudy);
      await page.waitForFunction(() => document.querySelector('#state').textContent.includes('120 eligible'));
      await step('norms');
    };
    await openPrior();
    await page.locator('#norms details').filter({ has: page.locator('#freeze') }).locator('summary').click();
    await page.fill('#version', 'REV1');
    await click('#freeze');
    assert.match(await page.locator('#status').innerText(), /Review the roster/);
    await click('#approval');
    const ref = await download('#freeze');
    assert.equal(JSON.parse(ref).data.n, 115);
    assert.doesNotMatch(ref, /TESTSITE|Z105|"rows"|"roster"|"sid"/);
    await click('#clear');
    await openPrior();
    assert.equal((await page.locator('#comparison').innerText()).trim(), '');
    await upload('#load-reference', 'practice-reference.json', ref);
    await page.waitForSelector('#comparison table');
    assert.match(await page.locator('#comparison').innerText(), /Below P10/);
    page.once('dialog', d => d.dismiss());
    await click('#export-scores');
    assert.match(await page.locator('#status').innerText(), /Nothing was downloaded/);
    allowExport();
    const exportsBefore = await download('#export-scores');
    assert.match(exportsBefore, /"REV1","Below P10"/);
    await click('#stability-fold > summary');
    const historical = await page.evaluate(study => {
      const T = window.AlloRTI, d = T.open(JSON.parse(study));
      const old = T.study({ ...d.config, study: 'PREVIOUS', year: 2023, windows: T.defaults(2023) });
      T.setRoster(old, 'code,site\n' + d.roster.map(r => r.code + ',NORTH').join('\n'));
      T.append(old, d.rows.slice(0, 103).map(r => ({ ...r, date: '2023-09-15' })));
      return JSON.stringify(T.freeze(old, 0, 'OLD1', '2023-11-01', true));
    }, priorStudy);
    await upload('#earlier-load', 'same-year.json', ref);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('earlier school year'));
    await upload('#earlier-load', 'previous.json', historical);
    await page.waitForSelector('#year-comparison table');
    await check('reference-review', 'year-comparison', '2023');
    await printReport('#print-landmarks', 'reference-review');
    assert.equal(await download('#export-scores'), exportsBefore);
    await click('#earlier-clear');
    assert.doesNotMatch(await page.locator('#year-comparison').textContent(), /2023|OLD1/);
    await step('evidence');
    await click('#order-fold summary');
    page.once('dialog', d => d.accept());
    await upload('#order-import', 'exposed.csv', 'code\nZ112\nZ113');
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('prior exposure'));
    page.once('dialog', d => d.accept());
    await upload('#order-import', 'volunteers.csv', 'code\nZ215\nZ216\nZ217\nZ218');
    await page.waitForSelector('#order-list table');
    const orders = await download('#order-save');
    assert.equal(orders.match(/,D,A,/g).length, 2);
    assert.equal(orders.match(/,A,D,/g).length, 2);
    const extras = zip.readZip(await download('#alternate-zip', null));
    assert.equal(extras.length, 2);
    for (const f of extras) assert.ok(orders.includes(f.name.match(/Z21[5-8]/)[0] + ',TESTSITE,D,A,'));
    await page.selectOption('#alternate-order', 'benchmark');
    await click('#alternate-zip');
    assert.match(await page.locator('#status').innerText(), /eligible codes/);
    await check('order', 'order-list', '4 assigned');
    let abortedDownloads = 0;
    const countAborted = () => { abortedDownloads++; };
    page.on('download', countAborted);
    await click('#save-study');
    await lockBox.waitFor();
    await page.keyboard.press('Escape');
    await lockBox.waitFor({ state: 'hidden' });
    await click('#save-study');
    await setLock();
    await lockBox.getByRole('button', { name: 'Cancel' }).click();
    await lockBox.waitFor({ state: 'hidden' });
    page.off('download', countAborted);
    assert.equal(abortedDownloads, 0);
    const { text: withOrder } = await firstSave('#save-study');
    await upload('#verify-study', 'unencrypted.json', priorStudy);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('not locked'));
    await upload('#verify-study', 'order.json', withOrder);
    await page.waitForFunction(() => document.querySelector('#state').textContent.includes('Saved copy verified'));
    await click('#clear');
    await upload('#open', 'order.json', withOrder);
    await lockBox.waitFor();
    await page.keyboard.press('Escape');
    await lockBox.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('Not opened'));
    await upload('#open', 'order.json', withOrder);
    await lockBox.locator('input').fill('a different test passphrase');
    await lockBox.getByRole('button', { name: 'Open' }).click();
    await lockBox.getByRole('alert').filter({ hasText: 'does not open' }).waitFor();
    await unlockStudy();
    await step('evidence');
    await click('#order-fold summary');
    allowExport();
    assert.equal(await download('#order-save'), orders);
    await click('#analysis-fold > summary');
    await page.fill('#allocation-share', '30');
    page.once('dialog', d => d.accept());
    await click('#allocation-draw');
    assert.equal(await page.isHidden('#allocation-editor'), true);
    const splitCsv = await download('#allocation-save');
    assert.equal(splitCsv.match(/,holdout/g).length, 36);
    assert.doesNotMatch(splitCsv, /TESTSITE|score|risk/);
    await page.selectOption('#rule-season', 'Fall');
    await page.fill('#rule-name', 'READ_FALL');
    await page.fill('#rule-version', 'V001');
    await page.fill('#rule-cut', '12');
    page.once('dialog', d => d.accept());
    await click('#rule-add');
    await check('analysis-rule', 'rule-list', 'READ_FALL');
    assert.equal(await page.isDisabled('#timing'), true);
    assert.equal(await page.inputValue('#cut'), '12');
    assert.equal(await page.isDisabled('#cut'), true);
    const comp = (await download('#outcome-template')).split('\r\n').map((line, i) => !i ? line :
      [line.split(',')[0], '2024-09-18', 'READ_FALL', i + 60, i % 2, line.split(',')[5], '', '', ''].join(',')).join('\n');
    page.once('dialog', d => d.accept());
    await upload('#outcomes', 'planned.csv', comp);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('120 rows loaded'));
    await page.selectOption('#split', 'holdout');
    assert.equal(await page.isHidden('#rule-editor'), true);
    page.once('dialog', d => d.dismiss());
    await click('#analyze');
    assert.equal(await page.isDisabled('#print-evidence'), true);
    page.once('dialog', d => d.accept());
    await click('#analyze');
    assert.match(await page.locator('#research').innerText(), /of 36 assigned students matched/);
    const locked = await download('#save-study');
    await upload('#verify-study', 'planned.json', locked);
    await page.waitForFunction(() => document.querySelector('#state').textContent.includes('Saved copy verified'));
    await click('#clear');
    await upload('#open', 'planned.json', locked);
    await unlockStudy();
    allowExport();
    await step('evidence');
    await click('#analysis-fold > summary');
    assert.equal(await download('#allocation-save'), splitCsv);
    assert.equal(await page.inputValue('#cut'), '12');
    assert.equal(await page.isDisabled('#cut'), true);
    await click('#clear');
    assert.equal(await page.evaluate(() => document.body.textContent.includes('Z105')), false);
    await page.fill('#study', 'TRIAL');
    await page.fill('#year', '2027');
    await page.locator('#year').blur();
    await click('#create');
    await upload('#roster', 'roster.csv', 'code,site\nP001,EAST\nP002,EAST');
    await page.waitForFunction(() => document.querySelector('#state').textContent.includes('2 eligible'));
    await click('#partner-setup summary');
    const { text: second, code: recovery } = await firstSave('#partner-save');
    const partner = await plainStudy(second);
    assert.equal(partner.data.config.measure, 'arithmetic');
    assert.equal(partner.data.roster.length, 2);
    assert.equal(partner.data.rows.length, 0);
    const emptyStaff = await download('#save-study');
    await upload('#verify-study', 'empty.json', emptyStaff);
    await page.waitForFunction(() => document.querySelector('#state').textContent.includes('Saved copy verified'));
    await step('checks');
    await check('checks', 'form-meta', '180 seconds');
    allowExport();
    const html = await download('#download');
    assert.ok(html.includes('rti1-maze-g9-a'));
    await page.selectOption('#recipient', 'P002');
    const assigned = await download('#download');
    assert.ok(assigned.includes('"learner":"P002"'));
    await page.selectOption('#recipient', 'zip-0');
    const entries = zip.readZip(await download('#download', null));
    assert.equal(entries.length, 2);
    for (const entry of entries) {
      const id = entry.name.match(/P00[12]/)[0];
      assert.ok(entry.crcOk && Buffer.from(entry.bytes).toString().includes('"learner":"' + id + '"'));
    }
    // Drive the actual file saved by the UI, including its own scoring and timer.
    const student = await browser.newPage();
    student.setDefaultTimeout(12000);
    let now = Date.parse('2027-09-14T16:00:00Z');
    await student.clock.install({ time: new Date(now) });
    await student.route(address + 'student.html', route => route.fulfill({ body: html, contentType: 'text/html' }));
    await student.goto(address + 'student.html');
    await student.getByRole('button', { name: 'Type my study code' }).click();
    await student.fill('#learner-name', 'P001');
    await student.getByRole('button', { name: 'Next', exact: true }).first().click();
    for (const word of ['room', 'buy']) {
      await student.clock.fastForward(1100);
      await student.locator('[data-mz-word="' + word + '"]').click();
      await student.locator('[data-practice-next]').click();
    }
    await student.locator('[data-check-begin]').click();
    for (let i = 0; i < 4; i++) {
      await student.clock.fastForward(1200);
      await student.locator('[data-mz-choice="0"]').click();
    }
    await student.clock.runFor(181000);
    const dl = student.waitForEvent('download');
    await student.locator('[data-save-json]').evaluate(e => e.click());
    const text = fs.readFileSync(await (await dl).path(), 'utf8');
    await student.close();
    await click('#attest');
    await upload('#returns', 'student.json', text);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('added'));
    assert.ok((await page.locator('#status').textContent()).startsWith('1 added'),
      await page.locator('#import-report').innerText() + ' ' + JSON.stringify(JSON.parse(text).score));
    const repeats = zip.create();
    repeats.add('copy.json', text);
    await click('#attest');
    await upload('#returns', 'makeup.zip', Buffer.concat(repeats.finish()));
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('1 copies skipped'));
    const makeup = zip.readZip(await download('#download', null));
    assert.equal(makeup.length, 1);
    assert.match(makeup[0].name, /P002/);
    await page.locator('#checks details').filter({ has: page.locator('#miss') }).locator('summary').click();
    await page.selectOption('#miss-code', 'P002');
    await page.fill('#miss-date', '2027-09-14');
    await page.selectOption('#miss-reason', 'Exposed without score');
    await click('#miss');
    await step('norms');
    assert.equal(await page.isDisabled('#makeup-list'), true);
    await step('support');
    await page.locator('#plan-fold summary').click();
    for (const [id, v] of Object.entries({ 'plan-date': '2027-09-20', goal: '15', baseline: '6', minutes: '20',
      frequency: '2', size: '4', target: '2028-02-01', focus: 'Context', strategy: 'Model and explain' })) await page.fill('#' + id, v);
    await click('#log-plan');
    await page.locator('#support details').first().locator('summary').click();
    await page.locator('#follow-up input').first().check();
    const probes = zip.readZip(await download('#probe-zip', null));
    assert.equal(probes.length, 1);
    assert.match(probes[0].name, /maze-E-.*P001/);
    assert.ok(Buffer.from(probes[0].bytes).toString().includes('"learner":"P001"'));
    await click('#instruction-title');
    await click('#instruction-editor > summary');
    await page.fill('#instruction-first', '2027-09-20');
    await page.fill('#instruction-last', '2027-09-30');
    await page.fill('#instruction-through', '2027-09-26');
    await page.check('#instruction-days input[value="1"]');
    await page.check('#instruction-days input[value="3"]');
    await page.fill('#instruction-codes', 'P001');
    const instruction = await download('#instruction-draft');
    assert.equal(instruction.split('\r\n').length, 5);
    assert.match(instruction, /P001,2027-09-22,20/);
    assert.doesNotMatch(instruction, /P002|Context|Model/);
    page.once('dialog', d => d.accept());
    await upload('#instruction-load', 'instruction.csv', instruction);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('4 instruction days'));
    assert.equal(await download('#instruction-copy'), instruction);
    await check('calendar', 'instruction-title', '2 missing logs');
    await page.locator('#support details').filter({ has: page.locator('#visit-template') }).locator('summary').click();
    await page.fill('#visit-date', '2027-09-22');
    const daily = await download('#visit-template');
    assert.match(daily, /P001,2027-09-22,,,/);
    await upload('#visit-import', 'daily.csv', daily.replace(/,,,$/, ',Present,20,As planned'));
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('daily logs added'));
    assert.match(await page.locator('#progress').innerText(), /20 of 20/);
    assert.match(await page.locator('#progress').innerText(), /20 of 40 minutes documented/);
    assert.equal(await download('#instruction-missing'), 'code,date,attendance,minutes,fidelity\r\nP001,2027-09-20,,,');
    const status = await download('#instruction-status');
    assert.match(status, /P001,2027-09-20,20,,Missing log/);
    assert.match(status, /P001,2027-09-22,20,20,Present,As planned/);
    assert.doesNotMatch(status, /Context|Model|P002/);
    await click('#delivery-list button[aria-label="Enter day for P001 on 2027-09-20"]');
    assert.equal(await page.inputValue('#visit-date'), '2027-09-20');
    assert.equal(await page.inputValue('#delivered'), '');
    await page.selectOption('#attendance', 'Absent');
    await click('#log-visit');
    assert.equal(await page.isDisabled('#instruction-missing'), true);
    assert.match(await page.locator('#progress').innerText(), /2 of 2 scheduled days logged/);
    assert.match(await page.locator('#progress').innerText(), /20 of 40 minutes documented/);
    await click('#next-probe');
    assert.equal(await page.inputValue('#purpose'), 'Monitor');
    assert.equal(await page.inputValue('#recipient'), 'P001');
    assert.equal(await page.inputValue('#letter'), 'E');
    await step('pilot');
    await upload('#partner-open', 'wrong.json', emptyStaff);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('other domain'));
    assert.equal(await page.isHidden('#pair-fold'), true);
    await upload('#partner-open', 'other.json', second);
    await click('#pair-fold summary');
    const followUp = await download('#pair-save');
    assert.match(followUp, /P001,EAST,A,Included,No record/);
    assert.match(followUp, /P002,EAST,A,Exposed,No record/);
    assert.doesNotMatch(followUp, /score|group|strategy|baseline/);
    assert.equal(await page.isDisabled('#pilot-print'), true);
    await click('#room-fold summary');
    await page.fill('#room-count', '2');
    page.once('dialog', d => d.accept());
    await click('#room-plan');
    await page.selectOption('#room-status', 'Complete');
    await page.fill('#room-date', '2027-09-14');
    await page.fill('#room-minutes', '20');
    for (const [id, value] of Object.entries({ observed: 'Yes', protocol: 'As planned', barrier: 'None', returns: 'Reconciled' })) {
      await page.selectOption('#room-' + id, value);
    }
    await click('#room-record');
    const log = await download('#room-template');
    assert.match(log, /R001,Complete,2027-09-14,20,Yes,As planned,Reconciled,None/);
    await upload('#room-import', 'rooms.csv', log.replace(/R002,Pending.*$/, 'R002,Missed,2027-09-15,,,,,Schedule'));
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('1 checklists added'));
    await click('#schedule-fold summary');
    await page.fill('#schedule-start', '2027-09-23');
    await page.fill('#schedule-count', '3');
    const draft = await download('#schedule-draft');
    assert.match(draft, /P001,2027-10-07,/);
    page.once('dialog', d => d.accept());
    await upload('#schedule-load', 'schedule.csv', draft);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('3 scheduled'));
    await page.fill('#pilot-through', '2027-10-08');
    await page.locator('#pilot-through').blur();
    assert.equal(await download('#schedule-copy'), draft);
    assert.match(await download('#schedule-export'), /P001,2027-10-07,,2027-10-07,No record/);
    await check('delivery', 'pilot-report', 'Below 80%');
    await page.selectOption('#pilot-season', 'Winter');
    assert.equal(await page.isHidden('#pair-fold'), true);
    assert.doesNotMatch(await page.locator('#pilot-report').innerText(), /Foundational arithmetic/);
    await step('evidence');
    const cols = 'code,date,criterion,value,risk,split,group,second,retest\n';
    await click('#analysis-fold > summary');
    page.once('dialog', d => d.accept());
    await upload('#allocation-load', 'split.csv', 'code,split\nP001,development\nP002,development');
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('Sample assignment saved'));
    page.once('dialog', d => d.dismiss());
    await upload('#outcomes', 'first.csv', cols + 'P001,2027-09-18,NEAR,120,0,development,,,');
    await page.waitForFunction(() => !document.querySelector('#main').hasAttribute('aria-busy'));
    assert.equal(await page.isVisible('#rule-editor'), true);
    assert.equal(await page.inputValue('#criterion'), '');
    page.once('dialog', d => d.accept());
    await upload('#outcomes', 'first.csv', cols + 'P001,2027-09-18,NEAR,120,0,development,,,');
    await page.waitForFunction(() => document.querySelector('#criterion').value === 'NEAR');
    await upload('#outcomes', 'later.csv', cols + 'P001,2028-02-18,LATER,125,0,development,,,');
    await page.waitForFunction(() => document.querySelector('#criterion').value === 'LATER');
    const outcomesTemplate = await download('#outcome-template');
    assert.match(outcomesTemplate, /P001,,,,,development,,,/);
    assert.doesNotMatch(outcomesTemplate, /NEAR|LATER|H001|2027-/);
    await page.selectOption('#timing', 'later');
    await click('#analyze');
    assert.match(await page.locator('#research').innerText(), /LATER.*1 matched/);
    assert.equal(await download('#linkage-save'), 'code,status\r\nP002,Neither record usable');
    await page.selectOption('#criterion', 'NEAR');
    assert.equal(await page.isDisabled('#print-evidence'), true);
    assert.equal(await page.isHidden('#linkage-save'), true);
    await page.selectOption('#timing', 'later');
    await click('#analyze');
    assert.match(await page.locator('#research').innerText(), /NEAR.*0 matched/);
    const staff = await download('#save-study');
    const reopened = await plainStudy(staff);
    assert.equal(reopened.data.plans.length, 1);
    assert.equal(reopened.data.visits.length, 2);
    assert.equal(reopened.data.unscored.length, 1);
    assert.equal(reopened.data.rows.length, 1);
    assert.equal(reopened.data.outcomes.length, 2);
    assert.equal(reopened.data.rooms.length, 2);
    assert.equal(reopened.data.schedule.length, 3);
    assert.equal(reopened.data.instruction.length, 4);
    assert.equal(reopened.data.allocation.method, 'list');
    assert.equal(JSON.stringify(reopened).includes('arithmetic'), false);
    assert.equal(JSON.stringify(reopened).includes('responses'), false);
    await upload('#verify-study', 'stale.json', emptyStaff);
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('does not match'));
    page.once('dialog', d => d.dismiss());
    await click('#clear');
    assert.equal(await page.isVisible('#clear'), true);
    await upload('#verify-study', 'current.json', staff);
    await page.waitForFunction(() => document.querySelector('#state').textContent.includes('Saved copy verified'));
    await click('#clear');
    await upload('#open', 'staff.json', staff);
    await unlockStudy(recovery);
    await page.waitForFunction(() => document.querySelector('#state').textContent.includes('1 record'));
    await step('norms');
    await check('reopen', 'summary', '50%');
    assert.match(await page.locator('#summary').innerText(), /Still needed · 99.*too small/);
    await step('evidence');
    assert.equal(await page.locator('#criterion option').count(), 2);
    await step('pilot');
    assert.match(await page.locator('#pilot-report').innerText(), /Schedule 1/);
    assert.equal(await page.isHidden('#pair-fold'), true);
    assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
    const again = await firstSave('#save-study', 'meadow river chalk board');
    assert.notEqual(again.code, recovery);
    assert.deepEqual((await plainStudy(again.text, again.code)).data, reopened.data);
    await upload('#verify-study', 'saved-again.json', again.text);
    await page.waitForFunction(() => document.querySelector('#state').textContent.includes('Saved copy verified'));
    await click('#clear');
    await page.fill('#study', 'READ');
    await page.selectOption('#measure', 'orf');
    await click('#create');
    await upload('#roster', 'roster.csv', 'code,site\nQ012,WEST');
    await page.waitForFunction(() => document.querySelector('#state').textContent.includes('1 eligible'));
    await step('checks');
    await page.fill('#attempted', '72');
    await page.fill('#errors', '4');
    await click('#attest');
    await click('#record');
    await check('examiner', 'status', '68 words');
    await printReport('#print-probe', 'probe');
    if (capture) for (const measure of ['ran', 'lnf', 'nwf']) {
      page.once('dialog', d => d.accept());
      await click('#clear');
      await page.fill('#study', 'EARLY');
      await page.selectOption('#grade', 'K');
      await page.selectOption('#measure', measure);
      await click('#create');
      await step('checks');
      await printReport('#print-probe', measure);
    }
    const local = await browser.newPage();
    local.on('pageerror', err => errors.push(err.message));
    await local.route(/^https?:/, r => { errors.push(r.request().url()); return r.abort(); });
    await local.goto(pathToFileURL(path.join(root, 'packets-rti.html')).href);
    await local.click('#demo');
    assert.match(await local.locator('#summary').innerText(), /124/);
    await local.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(issues, []);
    console.log('RTI browser checks passed • hub, planner, rehearsal, paired studies, room logs, scheduling, instruction calendar, volunteer orders, planned comparisons, holdout, linkage, growth, ZIPs, timed return, encrypted saves, recovery, cancellation, backup checks, oral scoring, phone width, axe');
  } finally { await browser.close(); }
}
run().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
