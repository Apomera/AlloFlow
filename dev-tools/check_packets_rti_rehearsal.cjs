#!/usr/bin/env node
// Point this check at a freshly extracted staff kit. Only the bundled
// fictional case files are opened. No server or persistent profile is used.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readZip } = require('../packets_zip.js');
const { filename } = require('./build_packets_rti_rehearsal.cjs');

async function run() {
  assert.ok(process.argv[2], 'Pass the folder containing the extracted Start-here.html file.');
  const folder = path.resolve(process.argv[2]);
  const entries = readZip(fs.readFileSync(path.join(__dirname, '..', filename)));
  assert.ok(entries.some(e => e.name === 'Start-here.html'));
  for (const e of entries) assert.ok(e.crcOk && fs.readFileSync(path.join(folder, e.name)).equals(Buffer.from(e.bytes)), e.name);
  const browser = await chromium.launch({ headless: true });
  try {
    const p = await browser.newPage({ offline: true, acceptDownloads: true, viewport: { width: 1240, height: 860 } });
    p.setDefaultTimeout(18000);
    const problems = [];
    p.on('request', req => {
      if (!/^(file:|blob:|data:)/.test(req.url())) problems.push(req.url());
    });
    p.on('pageerror', e => problems.push(e.message));
    p.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
    const click = selector => p.locator(selector).click();
    const section = id => click('[data-step="' + id + '"]');
    const yes = () => p.once('dialog', d => d.accept());
    const load = async (selector, file) => {
      const pending = p.waitForEvent('filechooser');
      await click(selector);
      await (await pending).setFiles(typeof file === 'string' ? path.join(folder, 'Practice', file) : file);
      await p.waitForFunction(() => !document.querySelector('#main').hasAttribute('aria-busy'));
    };
    const download = async selector => {
      const pending = p.waitForEvent('download');
      await click(selector);
      return fs.readFileSync(await (await pending).path());
    };
    const check = async (selector, re) => assert.match(await p.locator(selector).innerText(), re);
    const pageAudit = async () => {
      // file: styles already loaded via <link>. The axe preloader would try
      // to fetch them again, which the page's connect-src 'none' forbids.
      assert.ok(await p.evaluate(() => document.styleSheets.length >= 2 &&
        getComputedStyle(document.querySelector('.steps')).display === 'flex' &&
        getComputedStyle(document.body).getPropertyValue('--ink').trim() !== ''));
      const result = await p.evaluate(async () => (await window.axe.run({
        preload: false,
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }
      })).violations.map(v => [v.id, v.nodes[0].target]));
      assert.deepEqual(result, []);
      await p.setViewportSize({ width: 340, height: 740 });
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await p.setViewportSize({ width: 1240, height: 860 });
    };
    await p.goto(pathToFileURL(path.join(folder, 'Start-here.html')).href);
    await p.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'));
    const codeMentions = () => p.evaluate(() => (document.body.textContent.match(/READ_SPRING/g) || []).length);
    const exampleMentions = await codeMentions();
    await pageAudit();
    await check('h1', /Practice the Grade 9/);
    for (const id of ['config', 'roster', 'create', 'merge', 'generate']) assert.ok(await p.isHidden('#' + id));
    const ordinary = await p.evaluate(() => {
      const t = window.AlloRTI;
      return JSON.stringify(t.save(t.study({ study: 'TEST', grade: '9', measure: 'maze', year: 2027, windows: t.defaults(2027) })));
    });
    await load('#open', { name: 'ordinary.json', mimeType: 'application/json', buffer: Buffer.from(ordinary) });
    await check('#status', /fictional practice studies only/);
    await click('#demo');
    await section('norms');
    await check('#summary', /124/);
    await click('#clear');
    await click('#rehearse');
    await section('checks');
    await p.selectOption('#recipient', 'H001');
    const timed = await download('#download');
    assert.match(timed.toString(), /rti1-maze-g9-[abc]-staff-rehearsal/);
    assert.match(timed.toString(), /"learner":"H001"/);
    yes();
    await click('#clear');

    await load('#open', '01-reading.json');
    await section('pilot');
    await p.selectOption('#pilot-season', 'Fall');
    await p.fill('#pilot-through', '2027-10-20');
    await p.locator('#pilot-through').blur();
    await load('#partner-open', '02-arithmetic.json');
    await click('#pair-fold > summary');
    assert.deepEqual(await p.locator('#pair-list .stat-grid b').allTextContents(), ['9', '1', '1', '1']);
    await check('#pilot-report', /87.5%/);
    await check('#pilot-report', /withheld/);
    await check('#pair-list', /H010\s+PRACTICE\s+Included\s+Exposed/);
    await check('#pair-list', /H011\s+PRACTICE\s+Held\s+Included/);
    await check('#pair-list', /H012\s+PRACTICE\s+Absent\s+Absent/);
    await section('support');
    await click('#instruction-title');
    await p.fill('#instruction-through', '2027-10-20');
    await check('#delivery-report', /89.58%/);
    await check('#delivery-list', /H003\s+2027-10-13/);
    await check('#delivery-list', /H004\s+2027-10-19/);
    await pageAudit();
    await click('#visit-fold > summary');
    const enter = '#delivery-list button[aria-label="Enter day for H003 on 2027-10-13"]';
    await p.fill('#visit-note', 'Unfinished practice entry');
    p.once('dialog', d => d.dismiss());
    await click(enter);
    assert.equal(await p.inputValue('#student'), 'H001');
    assert.equal(await p.inputValue('#visit-note'), 'Unfinished practice entry');
    yes();
    await click(enter);
    assert.equal(await p.inputValue('#student'), 'H003');
    assert.equal(await p.inputValue('#visit-date'), '2027-10-13');
    assert.equal(await p.inputValue('#delivered'), '');
    assert.equal(await p.inputValue('#visit-note'), '');
    await check('#visit-student', /H003/);
    await check('#instruction-title', /1 missing/);
    await load('#visit-import', '03-late-log.csv');
    await check('#delivery-report', /480\s+460\s+450\s+93.75%/);
    await check('#instruction-title', /0 missing/);
    await section('evidence');
    await click('#analysis-fold > summary');
    yes();
    await click('#allocation-draw');
    for (const [code, timing] of [['READ_FALL', 'near'], ['READ_SPRING', 'later']]) {
      await p.selectOption('#rule-season', 'Fall');
      await p.fill('#rule-version', 'LAB01');
      await p.fill('#rule-name', code);
      await p.selectOption('#rule-timing', timing);
      yes();
      await click('#rule-add');
    }
    await pageAudit();
    yes();
    await load('#outcomes', '04-fall-outcomes.csv');
    await click('#analyze');
    await check('#research', /8 of 12 assigned/);
    const missing = (await download('#linkage-save')).toString().split('\r\n');
    assert.deepEqual(missing, ['code,status', 'H009,No outcome', 'H010,Outside date range',
      'H011,No usable benchmark', 'H012,Neither record usable']);
    await load('#outcomes', '05-spring-outcomes.csv');
    await click('#analyze');
    await check('#research', /10 of 12 assigned/);
    await check('#research', /Pearson correlation/);
    assert.doesNotMatch(await p.locator('#research').innerText(), /Risk analysis at/);
    const saved = { name: 'rehearsal.json', mimeType: 'application/json', buffer: await download('#save-study') };
    await load('#verify-study', saved);
    await check('#state', /Saved copy verified/);
    await click('#clear');
    assert.doesNotMatch(await p.locator('body').textContent(), /H003|LAB01/);
    // The static instructions contain an example using this same name.
    assert.equal(await codeMentions(), exampleMentions);
    const fields = await p.locator('input,select,textarea').evaluateAll(all => all.map(field => field.value));
    assert.doesNotMatch(fields.join(' '), /H003|READ_SPRING|LAB01/);
    await load('#open', saved);
    await section('evidence');
    await p.selectOption('#research-season', 'Fall');
    await p.selectOption('#criterion', 'READ_SPRING');
    assert.equal(await p.inputValue('#timing'), 'later');
    assert.equal(await p.isDisabled('#timing'), true);
    await click('#analyze');
    await check('#research', /10 of 12 assigned/);
    await section('norms');
    assert.equal(await p.isDisabled('#freeze'), true);
    assert.deepEqual(problems, []);
    console.log('Offline staff exercise passed. Fictional files only, 9 paired, 7/8 probes, 430 then 450 of 480 minutes, 8 then 10 matches, verified restore, no external requests.');
  } finally { await browser.close(); }
}
run().catch(e => { console.error(e); process.exitCode = 1; });
