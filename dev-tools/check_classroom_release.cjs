#!/usr/bin/env node
'use strict';

// Run the candidate's real loader with a fresh browser profile and no external traffic.
// A successful render using an unexpected backup is still a release failure.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readEmbeddedManifest } = require('./build_browser_delivery_manifest.cjs');
const { modulePath, verifiedBytes } = require('./prepare_versioned_modules.cjs');

const root = path.resolve(__dirname, '..');
const site = 'https://alloflow.dev';
const primary = 'https://alloflow-cdn.pages.dev';
const secondary = 'https://cdn.jsdelivr.net';
const original = 'instructional_context_module.js';
const sample = '/allopacks/current/photosynthesis_grade7.allopack.json';
const ancillary = new Set([
  'tool_index.json', 'ui_strings_studios.js', 'ui_strings_boot.js', 'rainbow-book.jpg',
  'help_strings.js', 'lang/manifest.json', 'audio_bank/index.json', 'audio_bank_kokoro.json'
]);

async function showStudentView(page) {
  const student = page.locator('[data-help-key="header_view_student"]:visible').first();
  const more = page.locator('[data-help-key="header_settings_toggle"]:visible').first();
  if (!await student.isVisible()) await more.click();
  await student.click();
  await page.locator('[data-student-activity-shell]').waitFor();
  if (await page.locator('[data-header-expanded="true"]').isVisible()) await more.click();
  await page.getByRole('button', { name: /Exit full-page/i }).first().waitFor();
}

async function settleLayout(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function assertKeyboardTarget(locator, label) {
  await locator.waitFor();
  const result = await locator.evaluate(el => {
    const r = el.getBoundingClientRect();
    const info = { focused: el === document.activeElement, hits: 0, top: Math.round(r.top), height: Math.round(r.height) };
    for (let i = 1; i <= 5; i++) for (let j = 1; j <= 3; j++) {
      if (el.contains(document.elementFromPoint(r.left + r.width * i / 6, r.top + r.height * j / 4))) info.hits++;
    }
    return info;
  });
  assert(result.focused && result.hits === 15, label + ' failed ' + JSON.stringify(result));
}

async function checkOriginalReader(page) {
  await showStudentView(page);
  const start = page.locator('[data-reading-passage] [data-exact-sentence]:visible').first();
  await start.waitFor();
  for (const [width, height] of [[1366, 768], [320, 640], [342, 192]]) {
    await page.setViewportSize({ width, height });
    await settleLayout(page);
    if (height < 300) {
      await page.locator('[data-reader-skip]').first().focus();
      await page.keyboard.press('Enter');
      await settleLayout(page);
      assert(await start.evaluate(el => el.closest('[data-reading-passage]') === document.activeElement),
        'Skip must focus the original passage');
    }
    // Read the first rendered line, including at very high zoom. A paragraph
    // can be much taller than the viewport and still have the right focus.
    const visible = await start.evaluate(el => {
      const line = [...el.getClientRects()].find(r => r.width > 1 && r.height > 1);
      return line && line.top >= 0 && el.contains(document.elementFromPoint(line.left + line.width / 2, line.top + line.height / 2));
    });
    assert(visible, 'Opening line must be reachable at ' + width + 'x' + height);
  }
}

async function checkAssessment(page) {
  await page.locator('[data-lesson-map-shelf-open="quiz"]:visible,[data-lesson-map-open="quiz"]:visible').first().click();
  await page.locator('[data-quiz-view]').first().waitFor();
  await showStudentView(page);
  const skip = page.locator('[data-assessment-skip]:visible').first();
  const listen = page.locator('[data-quiz-listen="0"]:visible').first();
  for (const [width, height] of [[390, 844], [320, 640], [683, 384], [342, 192]]) {
    await page.setViewportSize({ width, height });
    await settleLayout(page);
    await skip.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await settleLayout(page);
    await assertKeyboardTarget(listen, 'Listen after Skip and Tab at ' + width + 'x' + height);
    await listen.click({ trial: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await settleLayout(page);
  const item = page.locator('#assessment-question-0');
  const choices = item.locator('[role="button"]');
  await choices.filter({ hasText: 'Minerals and soil' }).tap();
  await item.getByText(/willow grew much heavier/i).first().waitFor();
  await choices.filter({ hasText: 'Carbon dioxide from the air' }).focus();
  await page.keyboard.press('Enter');
  await item.getByText(/lettuce|Apply this idea/i).first().waitFor();
  await page.getByRole('button', { name: /Review (?:&|and) submit/i }).first().tap();
  const row = page.locator('[data-assessment-review-question="5"]');
  await row.waitFor();
  // Reproduce a partially visible question above the wrapped action bar.
  await page.setViewportSize({ width: 342, height: 192 });
  await settleLayout(page);
  await page.locator('[data-assessment-review-question="4"]').focus();
  await page.keyboard.press('Tab');
  await settleLayout(page);
  await assertKeyboardTarget(row, 'Question six in the assessment review');
}

async function exercise(browser, shell, manifest, scenario, assetRoot) {
  const phone = scenario === 'quiz';
  const context = await browser.newContext({
    viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 768 },
    isMobile: phone, hasTouch: phone, serviceWorkers: 'block', reducedMotion: 'reduce'
  });
  const page = await context.newPage();
  page.setDefaultTimeout(45000);
  const problems = [], backups = [], primaryScripts = new Set(), versioned = new Map();
  for (const [name, entry] of Object.entries(manifest.assets)) {
    if (entry.versioned) versioned.set('/app/' + modulePath(name, entry), name);
  }
  let release, intercept = 0, failFirst = scenario === 'recovery';
  const holdReader = new Promise(resolve => { release = resolve; });
  const prefix = '/gh/Apomera/AlloFlow@' + manifest.fallbackCommit + '/';
  page.on('console', msg => {
    if (/failed to find a valid digest|CDN-FALLBACK-FAIL/i.test(msg.text())) problems.push(msg.text().slice(0, 240));
  });
  page.on('pageerror', error => problems.push(error.message.slice(0, 240)));
  await context.route('**/*', async route => {
    const req = route.request();
    const { origin, pathname } = new URL(req.url());
    if (!['GET', 'HEAD'].includes(req.method())) return route.abort();
    let file;
    if (origin === site && pathname.startsWith('/app/') && !versioned.has(pathname)) {
      file = path.resolve(shell, pathname.slice(5) || 'index.html');
      if (!file.startsWith(shell + path.sep)) return route.abort();
    } else if (origin === secondary && pathname.startsWith('/gh/Apomera/AlloFlow@')) {
      backups.push(pathname);
      if (!manifest.fallbackCommit || pathname !== prefix + original || scenario !== 'recovery') {
        problems.push('Unexpected backup ' + pathname);
        return route.abort();
      }
      file = path.join(assetRoot, original);
    } else if (origin === primary || origin === site) {
      const name = versioned.get(pathname) || pathname.slice(1);
      if (pathname !== sample && !Object.hasOwn(manifest.assets, name) && !ancillary.has(name)) {
        if (req.resourceType() === 'script') problems.push('Unexpected script ' + pathname);
        return route.abort();
      }
      if (manifest.assets[name]?.versioned && !versioned.has(pathname)) {
        problems.push('Expected an immutable primary URL for ' + name);
        return route.abort();
      }
      if (req.resourceType() === 'script') primaryScripts.add(name);
      if (name === original && !phone) {
        intercept++;
        await holdReader;
        if (failFirst) {
          failFirst = false;
          return route.abort('failed');
        }
      }
      const base = versioned.has(pathname) ? shell : assetRoot;
      file = path.resolve(base, versioned.has(pathname) ? pathname.slice(5) : name);
      if (!file.startsWith(base + path.sep)) return route.abort();
    } else return route.abort();
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
      if (req.resourceType() === 'script' || pathname === sample) problems.push('Missing release file ' + pathname);
      return route.fulfill({ status: 404, body: '' });
    }
    return route.fulfill({ path: file, headers: { 'access-control-allow-origin': '*', 'cache-control': 'no-store' } });
  });
  try {
    await page.goto(site + '/app/?example=photosynthesis', { waitUntil: 'domcontentloaded' });
    const read = page.locator('[data-lesson-map-read-original]:visible').first();
    await read.waitFor();
    if (phone) {
      release();
      await checkAssessment(page);
    } else {
      await read.click();
      await page.waitForFunction(() => window.__alloModuleRegistry?.InstructionalContext?.status === 'pending');
      assert(await read.isVisible(), 'The lesson must remain open while the original loads');
      // Hold the response across the sample's deferred normalization pass. A
      // fast local load can mask a dropped intent after a metadata refresh.
      if (scenario === 'healthy') await page.waitForTimeout(3800);
      release();
      if (scenario === 'recovery' && !manifest.fallbackCommit) {
        await page.waitForFunction(() => window.__alloModuleRegistry?.InstructionalContext?.status === 'failed');
        await read.click();
      }
      const body = page.locator('[data-simplified-reading-body]:visible').first();
      await body.waitFor();
      assert.match(await body.innerText(), /tree gains mass/i);
      assert.equal(intercept, scenario === 'recovery' && !manifest.fallbackCommit ? 2 : 1);
      if (scenario === 'healthy') await checkOriginalReader(page);
    }
    assert(primaryScripts.has('view_lesson_map_module.js'), 'The shipped Lesson Map loader must run');
    assert.equal(backups.length, scenario === 'recovery' && manifest.fallbackCommit ? 1 : 0);
    assert.deepEqual(problems.slice(0, 5), []);
    console.log(scenario + ' passed. Primary scripts ' + primaryScripts.size + ', backups ' + backups.length);
  } catch (error) {
    console.error(scenario, problems.slice(0, 5), (await page.locator('body').innerText().catch(() => '')).slice(0, 500));
    throw error;
  } finally {
    release();
    await context.close();
  }
}

async function checkLocalExample(browser, shell) {
  // Use the actual desktop /app/ origin rules. No test fallback may silently
  // serve the root checkout when the packaged copy is missing.
  const origin = 'http://127.0.0.1:3459';
  const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' });
  const failures = [];
  const page = await context.newPage();
  page.setDefaultTimeout(45000);
  let requests = 0;
  page.on('pageerror', error => failures.push(error.message.slice(0, 220)));
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !url.pathname.startsWith('/app/')) {
      if (url.origin !== origin || url.pathname !== '/allo-shell-config.json') failures.push(url.origin + url.pathname);
      return route.abort();
    }
    const relative = decodeURIComponent(url.pathname.slice(5)) || 'index.html';
    const file = path.resolve(shell, relative);
    if (!file.startsWith(shell + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      failures.push('Missing local file ' + relative);
      return route.fulfill({ status: 404, body: '' });
    }
    if ('/' + relative === sample) requests++;
    return route.fulfill({ path: file });
  });
  try {
    await page.goto(origin + '/app/?example=photosynthesis', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-lesson-map-read-original]:visible').first().click();
    const body = page.locator('[data-simplified-reading-body]:visible').first();
    await body.waitFor();
    assert.match(await body.innerText(), /tree gains mass/i);
    assert.equal(requests, 1, 'Expected the bundled lesson on the first request');
    assert.deepEqual(failures.slice(0, 5), []);
    console.log('Bundled example passed with no external requests');
  } catch (error) {
    console.error('Local example', failures.slice(0, 5));
    throw error;
  } finally {
    await context.close();
  }
}

async function checkClassroomRelease(shell = path.join(root, 'app'), assetRoot = root, host = path.join(root, 'AlloFlowANTI.txt')) {
  shell = path.resolve(shell);
  assetRoot = path.resolve(assetRoot);
  const manifest = readEmbeddedManifest(fs.readFileSync(host, 'utf8'));
  for (const [name, entry] of Object.entries(manifest.assets)) {
    if (manifest.schemaVersion === 2 && /^[A-Za-z0-9_-]+_module\.js$/.test(name)) {
      assert(entry.versioned, name + ' must remain available to an already open lesson');
    }
    if (entry.versioned) verifiedBytes(path.join(shell, modulePath(name, entry)), entry);
  }
  const html = fs.readFileSync(path.join(shell, 'index.html'), 'utf8');
  const main = html.match(/src=["'](?:\.\/|\/)?(static\/js\/main\.[a-f0-9]+\.js)["']/);
  assert(main && fs.readFileSync(path.join(shell, main[1]), 'utf8').includes(manifest.releaseId),
    'The compiled shell does not contain the approved module manifest');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const name of ['healthy', 'recovery', 'quiz']) await exercise(browser, shell, manifest, name, assetRoot);
    await checkLocalExample(browser, shell);
  } finally { await browser.close(); }
}

module.exports = { checkClassroomRelease };
if (require.main === module) checkClassroomRelease().catch(error => { console.error(error); process.exitCode = 1; });
