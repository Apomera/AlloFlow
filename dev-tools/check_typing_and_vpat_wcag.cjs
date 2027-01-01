#!/usr/bin/env node
// Permanent reproducible WCAG 2.1 Level A & AA audit gate for:
// - packets-typing.html (16 live states including Switch Scanning, State Test Writing, OT Rubric, High-Contrast, 320px Reflow)
// - packets-typing-vpat.html
// - packets-vpat.html (Light, Dark, Display/Lexend/Ruler, Focus View, 320px Reflow, ROI & Self-Check)
// - packets-it.html (Strict CSP + Spaced fallback + Reading Ruler)
// - packets-results.html (Cross-Domain SETT IEP / 504 AT Trial Report panel)
// Run directly by developers or district IT reviewers:
//   node dev-tools/check_typing_and_vpat_wcag.cjs
'use strict';

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');
const axe = require('axe-core');

const ROOT = path.resolve(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/__axe_audit__.js') {
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
        res.end(axe.source);
        return;
      }
      if (cleanUrl === '/__wcag_sc1412__.css') {
        res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
        res.end('* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }');
        return;
      }
      const rel = cleanUrl === '/' ? 'packets-vpat.html' : cleanUrl.replace(/^\/+/, '');
      const fullPath = path.resolve(ROOT, rel);
      if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function gotoClean(page, url, clearStorage = true) {
  if (clearStorage && page.url().startsWith('http')) {
    await page.evaluate(() => {
      try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    });
  }
  await page.goto('about:blank');
  await page.goto(url, { waitUntil: 'networkidle' });
}

async function waitForTypingApp(page) {
  await page.waitForSelector('#typing-app-root button', { timeout: 10000 });
  await page.waitForTimeout(150);
}

// Navigate through the same two levels a learner sees. A direct lesson
// opens live practice. The library and its lesson path keep an introduction.
async function openTypingLibrary(page, name = 'Choose practice') {
  await page.getByRole('button', { name, exact: true }).click();
  await page.locator('#tp-drill-library').waitFor({ state: 'visible' });
}

async function startTypingLesson(page) {
  await page.locator('[data-tp-primary]').click();
  await page.locator('#tp-typing-capture').waitFor({ state: 'visible' });
}

async function startTypingIntro(page) {
  await page.locator('#typing-app-root button', { hasText: /Start drill/i }).click();
  await page.locator('#tp-typing-capture').waitFor({ state: 'visible' });
}

// A small phone should show the first action before scrolling, even when
// the teacher controls and localized host buttons share the same screen.
async function checkTypingStart(page) {
  const viewport = page.viewportSize();
  try {
    await page.setViewportSize({ width: 320, height: 568 });
    return await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const controls = ['[data-tp-primary]', '#tp-teacher-link-builder > summary', '#udl-comfort-bar > summary'];
      const bottom = {};
      const visible = controls.every(selector => {
        const el = document.querySelector(selector);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        bottom[selector] = Math.ceil(r.bottom);
        return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth
          && r.height >= 44 && el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      });
      return { bottom, fits: visible && document.documentElement.scrollWidth <= innerWidth };
    });
  } finally {
    await page.setViewportSize(viewport);
  }
}

async function runAxe(page, baseUrl, label) {
  const hasAxe = await page.evaluate(() => Boolean(window.axe));
  if (!hasAxe) await page.addScriptTag({ url: `${baseUrl}/__axe_audit__.js` });
  const results = await page.evaluate(async () => {
    return await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'] },
    });
  });
  return {
    label,
    passes: results.passes.length,
    violations: results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 4).map((n) => ({
        target: n.target,
        html: n.html.slice(0, 160),
        summary: n.failureSummary,
      })),
    })),
  };
}

async function checkTargetSizes258(page, label, selector = 'button, summary, a.btn, a.stem-host-btn, a.tp-host-btn, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select') {
  const undersized = await page.evaluate((sel) => {
    const els = Array.from(document.querySelectorAll(sel));
    const visible = [];
    for (const el of els) {
      if (el.closest('[hidden], [inert], [aria-hidden="true"]')) continue;
      if (el.disabled) continue;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      visible.push({ el, r });
    }
    const fails = [];
    for (const item of visible) {
      if (item.r.width >= 24 && item.r.height >= 24) continue;
      // WCAG 2.2 SC 2.5.8 spacing exemption: 24px diameter circle centered on target intersects no other target.
      const cx = item.r.left + item.r.width / 2;
      const cy = item.r.top + item.r.height / 2;
      let overlapsOther = false;
      for (const other of visible) {
        if (other.el === item.el) continue;
        const nearX = Math.max(other.r.left, Math.min(cx, other.r.right));
        const nearY = Math.max(other.r.top, Math.min(cy, other.r.bottom));
        const dist = Math.hypot(cx - nearX, cy - nearY);
        if (dist < 12) { overlapsOther = true; break; }
      }
      if (overlapsOther) {
        fails.push({
          tag: item.el.tagName.toLowerCase(),
          id: item.el.id || '',
          text: (item.el.getAttribute('aria-label') || item.el.textContent || '').trim().slice(0, 32),
          w: Math.round(item.r.width),
          h: Math.round(item.r.height),
        });
      }
    }
    return { checked: visible.length, fails: fails.slice(0, 8) };
  }, selector);
  return { label, checked: undersized.checked, fails: undersized.fails, ok: undersized.fails.length === 0 };
}

async function main() {
  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({ headless: true });
  const pageErrors = [];
  const report = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await context.newPage();
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    // --- Part A: Suite VPAT, Display/Focus & Results AT Panel (7 states) ---
    await gotoClean(page, `${baseUrl}/packets-vpat.html`);
    await page.click('#vpat-selfcheck-btn');
    await page.waitForSelector('#vpat-selfcheck-output:not([hidden])');
    report.push(await runAxe(page, baseUrl, '1. packets-vpat.html (Light + ROI + IT Self-Check)'));

    await page.click('#packets-display-menu');
    await page.selectOption('#packets-font-select', 'lexend');
    await page.click('#packets-ruler-toggle');
    await page.waitForTimeout(120);
    report.push(await runAxe(page, baseUrl, '2. packets-vpat.html (Display Menu + Lexend + Ruler)'));

    await gotoClean(page, `${baseUrl}/packets-vpat.html#zen=1`);
    report.push(await runAxe(page, baseUrl, '3. packets-vpat.html (Focus View #zen=1)'));

    await page.emulateMedia({ colorScheme: 'dark' });
    await gotoClean(page, `${baseUrl}/packets-vpat.html`);
    report.push(await runAxe(page, baseUrl, '4. packets-vpat.html (Dark Mode)'));

    await page.emulateMedia({ colorScheme: 'light' });
    await page.setViewportSize({ width: 320, height: 768 });
    await gotoClean(page, `${baseUrl}/packets-vpat.html`);
    report.push(await runAxe(page, baseUrl, '5. packets-vpat.html (320px Reflow)'));

    await page.setViewportSize({ width: 1366, height: 768 });
    await gotoClean(page, `${baseUrl}/packets-it.html#font=lexend&ruler=1`);
    report.push(await runAxe(page, baseUrl, '6. packets-it.html (Strict CSP + Spaced + Ruler)'));

    await gotoClean(page, `${baseUrl}/packets-results.html`);
    await page.click('#samples');
    await page.waitForSelector('#state-results:not([hidden])', { timeout: 10000 });
    await page.click('input[name="view"][value="learner"]');
    await page.waitForSelector('#learner-at-trial-panel', { timeout: 5000 });
    report.push(await runAxe(page, baseUrl, '7. packets-results.html (Learner AT Trial Panel)'));

    // --- Part B: Typing Practice VPAT + 16 Live Typing States ---
    await gotoClean(page, `${baseUrl}/packets-typing-vpat.html`);
    report.push(await runAxe(page, baseUrl, '8. packets-typing-vpat.html'));

    await gotoClean(page, `${baseUrl}/packets-typing.html`);
    await waitForTypingApp(page);
    report.push(await runAxe(page, baseUrl, '9. packets-typing.html (Default Menu)'));

    await page.click('#tp-teacher-link-builder > summary');
    await page.click('#tp-b-batch-details > summary');
    await page.waitForSelector('#tp-b-roster', { state: 'visible' });
    report.push(await runAxe(page, baseUrl, '10. Teacher Builder, Desk Mat & Roster Drawer'));

    await gotoClean(page, `${baseUrl}/packets-typing.html#zen=1`);
    await waitForTypingApp(page);
    report.push(await runAxe(page, baseUrl, '11. Typing Focus View (#zen=1)'));

    await gotoClean(page, `${baseUrl}/packets-typing.html`);
    await waitForTypingApp(page);
    await openTypingLibrary(page);
    await page.locator('#typing-app-root button', { hasText: /Lesson Path \(/i }).first().click();
    await page.locator('[data-tp-lesson-tile-grid]').first().waitFor({ state: 'visible' });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '12. Lesson Path'));

    await page.locator('[data-tp-lesson-tile-grid] button', { hasText: /Start lesson/i }).first().click();
    await startTypingIntro(page);
    const firstKey = (await page.locator('#tp-target-transcript span').textContent())[0];
    await page.keyboard.type(firstKey + 'z', { delay: 80 });
    await page.locator('#tp-mistake-feedback').waitFor({ state: 'visible' });
    report.push(await runAxe(page, baseUrl, '13. Live Typing Drill (Active + Error Cue)'));

    await gotoClean(page, `${baseUrl}/packets-typing.html#switchScan=1`);
    await waitForTypingApp(page);
    await startTypingLesson(page);
    await page.waitForSelector('[data-tp-switch-scan="true"]', { timeout: 5000 });
    report.push(await runAxe(page, baseUrl, '14. Row-Column Switch Scanning Drill (#switchScan=1)'));

    await gotoClean(page, `${baseUrl}/packets-typing.html`);
    await waitForTypingApp(page);
    await openTypingLibrary(page);
    await page.locator('[data-drill-filter="all"]').first().click();
    await page.waitForTimeout(150);
    await page.locator('button', { hasText: /Picture Words/i }).first().click();
    await startTypingIntro(page);
    report.push(await runAxe(page, baseUrl, '15. K-2 Picture Words Drill'));

    await gotoClean(page, `${baseUrl}/packets-typing.html#copyTyping=1`);
    await waitForTypingApp(page);
    await startTypingLesson(page);
    await page.locator('[data-tp-copy-typing]').waitFor({ state: 'visible' });
    report.push(await runAxe(page, baseUrl, '16. Split-Screen Copy-Typing'));

    await gotoClean(page, `${baseUrl}/packets-typing.html`);
    await waitForTypingApp(page);
    await openTypingLibrary(page);
    await page.locator('[data-drill-filter="cte"]').first().click();
    await page.waitForTimeout(150);
    await page.locator('button', { hasText: /10-Key Number Pad/i }).first().click();
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '17. 10-Key Number Pad'));

    await gotoClean(page, `${baseUrl}/packets-typing.html`);
    await waitForTypingApp(page);
    await openTypingLibrary(page);
    await page.locator('[data-drill-filter="cte"]').first().click();
    await page.waitForTimeout(150);
    await page.locator('button', { hasText: /State Test Writing/i }).first().click();
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '18. State Test Writing (OSAS / SBAC)'));

    await gotoClean(page, `${baseUrl}/packets-typing.html`);
    await waitForTypingApp(page);
    await page.getByRole('button', { name: 'My progress', exact: true }).click();
    await page.waitForTimeout(250);
    await page.click('[data-tp-ot-rubric="true"] > summary');
    await page.waitForTimeout(150);
    report.push(await runAxe(page, baseUrl, '19. Progress & IEP + OT Ergonomic Rubric'));

    await gotoClean(page, `${baseUrl}/packets-typing.html`);
    await waitForTypingApp(page);
    await openTypingLibrary(page);
    await page.locator('button', { hasText: /Curated Passages/i }).first().click();
    await page.waitForTimeout(950);
    report.push(await runAxe(page, baseUrl, '20. Curated Passages'));

    await gotoClean(page, `${baseUrl}/packets-typing.html`);
    await waitForTypingApp(page);
    await openTypingLibrary(page);
    await page.locator('button', { hasText: /Shortcuts/i }).first().click();
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '21. Everyday Shortcuts Lab'));

    await gotoClean(page, `${baseUrl}/packets-typing.html`);
    await waitForTypingApp(page);
    await openTypingLibrary(page);
    await page.locator('button', { hasText: /Accommodations/i }).first().click();
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '22. Settings & Accommodations'));
    for (const group of ['toggles', 'reading', 'motor', 'feedback', 'appearance', 'sample-len', 'student', 'presets', 'clinician', 'profile']) {
      const entry = page.locator('[data-tp-settings-group="tp-s-' + group + '"]');
      await entry.focus();
      await entry.press('Enter');
      await page.locator('#tp-s-' + group + ':focus').waitFor();
      report.push(await runAxe(page, baseUrl, '22. Settings · ' + group));
      await page.locator('[data-tp-all-settings]').first().click();
      await page.locator('#return-tp-s-' + group + ':focus').waitFor();
    }
    await gotoClean(page, `${baseUrl}/packets-typing.html#demo=1`);
    for (const group of ['filter', 'history', 'reports', 'keys', 'checks', 'calendar']) {
      const panel = page.locator('[data-tp-progress-panel="' + group + '"]');
      await panel.locator(':scope > summary').click();
      await panel.locator(':scope > div').first().waitFor();
    }
    report.push(await runAxe(page, baseUrl, '19. Progress with history, reports and goals'));

    await gotoClean(page, `${baseUrl}/packets-typing.html#preset=low-vision`);
    await waitForTypingApp(page);
    report.push(await runAxe(page, baseUrl, '23. High-Contrast Low-Vision Preset'));

    // --- Part C: Zero-AI Standalone STEM Pathways & Multi-Tool QR Desk Cards (3 states) ---
    await gotoClean(page, `${baseUrl}/packets-graphcalc.html`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '24. packets-graphcalc.html (Zero-AI Graphing Calculator)'));

    await gotoClean(page, `${baseUrl}/packets-algebra.html`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '25. packets-algebra.html (Zero-AI Algebra & Equation Lab)'));

    await gotoClean(page, `${baseUrl}/packets-desk-cards.html`);
    await page.waitForSelector('#dc-sheet .dc-student-card img', { timeout: 10000 });
    await page.waitForTimeout(150);
    report.push(await runAxe(page, baseUrl, '26. packets-desk-cards.html (Multi-Tool QR Desk Cards)'));

    await gotoClean(page, `${baseUrl}/packets-stats.html`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '27. packets-stats.html (Zero-AI Statistics & Data Lab)'));

    await gotoClean(page, `${baseUrl}/packets-optics.html`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '28. packets-optics.html (Zero-AI Optics & Wave Physics Lab)'));

    await gotoClean(page, `${baseUrl}/packets-magnetism.html`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '29. packets-magnetism.html (Zero-AI Magnetism & Electromagnetism Lab)'));

    await gotoClean(page, `${baseUrl}/packets-chemistry.html`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '30. packets-chemistry.html (Zero-AI Chemistry & Equation Balancing Lab)'));

    await gotoClean(page, `${baseUrl}/packets-genetics.html`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '31. packets-genetics.html (Zero-AI Genetics & Punnett Square Lab)'));

    await gotoClean(page, `${baseUrl}/packets-physics.html`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '32. packets-physics.html (Zero-AI Physics Mechanics & Projectile Lab)'));

    await gotoClean(page, `${baseUrl}/packets-dna.html`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '33. packets-dna.html (Zero-AI DNA & CRISPR Lab)'));

    await gotoClean(page, `${baseUrl}/packets-calculus.html`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(250);
    report.push(await runAxe(page, baseUrl, '34. packets-calculus.html (Zero-AI Calculus & Riemann Sums Lab)'));

    await gotoClean(page, `${baseUrl}/packets-stem-suite.html`);
    await page.waitForSelector('#suite-grid .suite-card', { timeout: 10000 });
    await page.waitForTimeout(150);
    report.push(await runAxe(page, baseUrl, '35. packets-stem-suite.html (Unified 10-Lab NGSS STEM Hub)'));

    await gotoClean(page, `${baseUrl}/packets-pilot-kit.html`);
    await page.waitForSelector('#pilot-verify-btn', { timeout: 10000 });
    await page.locator('#pilot-verify-btn').click();
    await page.waitForSelector('#pilot-verify-output:not([hidden])', { timeout: 5000 });
    report.push(await runAxe(page, baseUrl, '36. packets-pilot-kit.html (6-Week District Pilot-in-a-Box)'));

    await gotoClean(page, `${baseUrl}/packets-projector.html`);
    await page.waitForSelector('#proj-qr-host img', { timeout: 10000 });
    report.push(await runAxe(page, baseUrl, '37. packets-projector.html (Classroom Projector Launch Wall)'));

    // --- Part D: Windows Forced-Colors (forcedColors: 'active') + 320px Reflow & Keyboard Tab-Walk Checks ---
    await page.emulateMedia({ forcedColors: 'active' });
    await gotoClean(page, `${baseUrl}/packets-vpat.html`);
    report.push(await runAxe(page, baseUrl, '38. packets-vpat.html (Windows Forced-Colors)'));

    await gotoClean(page, `${baseUrl}/packets-desk-cards.html`);
    await page.waitForSelector('#dc-sheet .dc-student-card img', { timeout: 10000 });
    report.push(await runAxe(page, baseUrl, '39. packets-desk-cards.html (Windows Forced-Colors)'));

    await gotoClean(page, `${baseUrl}/packets-typing.html`);
    await waitForTypingApp(page);
    report.push(await runAxe(page, baseUrl, '40. packets-typing.html (Windows Forced-Colors)'));

    await gotoClean(page, `${baseUrl}/packets-pilot-kit.html`);
    report.push(await runAxe(page, baseUrl, '41. packets-pilot-kit.html (Windows Forced-Colors)'));

    await gotoClean(page, `${baseUrl}/packets-projector.html`);
    await page.waitForSelector('#proj-qr-host img', { timeout: 10000 });
    report.push(await runAxe(page, baseUrl, '42. packets-projector.html (Windows Forced-Colors)'));

    await page.emulateMedia({ forcedColors: 'none' });

    // Reflow & Keyboard Skip-Link / Tab-Walk Checks (WCAG 1.4.10, 2.1.1, 2.1.2, 2.4.1)
    const reflowChecks = [];
    await page.setViewportSize({ width: 320, height: 768 });
    for (const rel of ['packets-vpat.html', 'packets-desk-cards.html', 'packets-stem-suite.html', 'packets-pilot-kit.html', 'packets-projector.html']) {
      await gotoClean(page, `${baseUrl}/${rel}`);
      const ov = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth,
      }));
      reflowChecks.push({ page: rel, scrollW: ov.scrollW, clientW: ov.clientW, ok: ov.scrollW <= ov.clientW + 2 });
    }

    await page.setViewportSize({ width: 1366, height: 768 });
    const keyboardChecks = [];
    const targetSizeChecks = [];
    for (const rel of ['packets-vpat.html', 'packets-desk-cards.html', 'packets-stem-suite.html', 'packets-pilot-kit.html', 'packets-projector.html', 'packets-typing.html', 'packets-graphcalc.html#task=Graph%20y%20%3D%202x%20%2B%201']) {
      await gotoClean(page, `${baseUrl}/${rel}`);
      if (rel.startsWith('packets-graphcalc')) {
        await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
      } else if (rel.startsWith('packets-typing')) {
        await waitForTypingApp(page);
      }
      targetSizeChecks.push(await checkTargetSizes258(page, rel));
      await page.keyboard.press('Tab');
      const skipFocused = await page.evaluate(() => {
        const ae = document.activeElement;
        return !!(ae && ae.classList && ae.classList.contains('skip'));
      });
      await page.keyboard.press('Enter');
      const landedMain = await page.evaluate(() => document.activeElement && document.activeElement.id === 'main');
      const visited = new Set();
      let obscuredFocusCount = 0;
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Tab');
        const probe = await page.evaluate(() => {
          const ae = document.activeElement;
          if (!ae || ae === document.body || ae === document.documentElement) return { sig: 'none', obscured: false };
          const r = ae.getBoundingClientRect();
          let obscured = false;
          if (r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth) {
            const cx = Math.min(window.innerWidth - 1, Math.max(0, r.left + r.width / 2));
            const cy = Math.min(window.innerHeight - 1, Math.max(0, r.top + r.height / 2));
            const hit = document.elementFromPoint(cx, cy);
            if (hit && hit !== ae && !ae.contains(hit) && !hit.contains(ae)) {
              const hitPos = getComputedStyle(hit).position;
              if (hitPos === 'fixed' || hitPos === 'sticky') obscured = true;
            }
          }
          return {
            sig: ae.tagName + '#' + (ae.id || '') + ':' + (ae.textContent || '').trim().slice(0, 20),
            obscured,
          };
        });
        visited.add(probe.sig);
        if (probe.obscured) obscuredFocusCount++;
      }
      const scrollPaddingOk = await page.evaluate(() => {
        const st = getComputedStyle(document.documentElement);
        return parseFloat(st.scrollPaddingTop || '0') > 0;
      });
      keyboardChecks.push({
        page: rel,
        skipFocused,
        landedMain,
        distinctFocused: visited.size,
        obscuredFocusCount,
        scrollPaddingOk,
        ok: skipFocused && landedMain && visited.size >= 4 && obscuredFocusCount === 0 && scrollPaddingOk,
      });
    }

    // --- Part E: Live Chromium E2E Functional Round-Trip Checks ---
    const e2eChecks = [];

    // E2E 1: Typing #autoStart=timed-3 + #wpmGoal=25&accGoal=92 skips menu and boots straight into drill intro -> live drill
    await gotoClean(page, `${baseUrl}/packets-typing.html#student=BlueFox&wpmGoal=25&accGoal=92&autoStart=timed-3`);
    await waitForTypingApp(page);
    await page.waitForTimeout(300);
    const introText = await page.locator('#typing-app-root').innerText();
    const hasIepGoalIntro = /25\s*(?:net\s*)?WPM/i.test(introText) && /92%/.test(introText);
    const startBtn = page.locator('#typing-app-root button:visible', { hasText: /Start|Begin/i }).first();
    const hasStartBtn = (await startBtn.count()) > 0;
    if (hasStartBtn) {
      await startBtn.click();
      await page.waitForTimeout(250);
    }
    const drillText = await page.locator('#typing-app-root').innerText();
    const hasIepGoal = hasIepGoalIntro || (/25\s*(?:net\s*)?WPM/i.test(drillText) && /92%/.test(drillText));
    const drillMounted = await page.evaluate(() => {
      const root = document.getElementById('typing-app-root');
      return !!(root && (root.querySelector('[role="textbox"]') || root.querySelector('textarea') || /WPM/i.test(root.textContent || '')));
    });
    const hasWindowedPrompt = await page.evaluate(() => Boolean(document.querySelector('[data-tp-windowed="true"]')));
    e2eChecks.push({ name: 'typing-autoStart-and-iepGoal', hasIepGoal, hasStartBtn, drillMounted, hasWindowedPrompt, ok: hasIepGoal && hasStartBtn && drillMounted && hasWindowedPrompt });

    // E2E 2: VPAT Live 5-Second Browser IT Self-Check confirms 0 external hosts & 0 cookies in DOM receipt
    await gotoClean(page, `${baseUrl}/packets-vpat.html`);
    await page.locator('#vpat-selfcheck-btn').click();
    await page.waitForSelector('#vpat-selfcheck-output:not([hidden])', { timeout: 5000 });
    const receiptText = await page.locator('#vpat-selfcheck-output').innerText();
    const zeroExt = /External third-party hosts contacted:\s*0\s*\(PASS/i.test(receiptText);
    const zeroCookies = /Browser cookies set:\s*0\s*\(PASS/i.test(receiptText);
    e2eChecks.push({ name: 'vpat-live-it-selfcheck', zeroExt, zeroCookies, ok: zeroExt && zeroCookies });

    // E2E 3: Chemistry Lab #task= goal banner + Turn-In QR renders valid data:image/png;base64
    await gotoClean(page, `${baseUrl}/packets-chemistry.html#student=BlueFox&task=Balance%203%20equations`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    const taskBannerText = await page.locator('#stem-task-banner').innerText();
    const taskShown = /Balance 3 equations/i.test(taskBannerText);
    await page.locator('#stem-host-turnin-qr-btn').click();
    await page.waitForSelector('#stem-turnin-qr-host img', { timeout: 5000 });
    const qrSrc = await page.locator('#stem-turnin-qr-host img').first().getAttribute('src');
    const qrValid = /^data:image\/png;base64,/.test(String(qrSrc || ''));
    e2eChecks.push({ name: 'stem-chemistry-task-and-turnin-qr', taskShown, qrValid, ok: taskShown && qrValid });

    // E2E 4: Keep layout estimates separate from the counted benchmark rating.
    await gotoClean(page, `${baseUrl}/packets-typing.html#demo=1`);
    await page.locator('[data-tp-progress-panel="keys"] > summary').click();
    await page.locator('[data-tp-progress-panel="checks"] > summary').click();
    const groups = page.locator('[data-tp-finger-mastery="true"]');
    await groups.waitFor({ state: 'visible', timeout: 10000 });
    const demoFingerTxt = await groups.innerText();
    const demoHasFinger = /Keys by keyboard layout/i.test(demoFingerTxt)
      && /cannot tell which finger/i.test(demoFingerTxt)
      && !/Proficient|Exceeding|Approaching/i.test(demoFingerTxt);
    const demoBenchmarks = await page.locator('section[aria-labelledby="tp-probe-title"]').innerText();
    const demoHasRating = /Approaching/i.test(demoBenchmarks) && /Median of the latest 3 checks/i.test(demoBenchmarks)
      && /23 net WPM/i.test(demoBenchmarks) && /93% accuracy/i.test(demoBenchmarks);
    e2eChecks.push({ name: 'typing-demo-mode-analytics', demoHasFinger, demoHasRating, ok: demoHasFinger && demoHasRating });

    // E2E 5: Results #demo=1 opens straight to 6-student Typing Rollup + Synergy Gradebook CSV + Class RTI Sheet + STEM Rollup
    await gotoClean(page, `${baseUrl}/packets-results.html#demo=1`);
    await page.waitForSelector('#group-typing-export-gradebook', { timeout: 10000 });
    await page.waitForSelector('#group-typing-print-rti', { timeout: 10000 });
    await page.waitForSelector('#group-stem-export-csv', { timeout: 10000 });
    const demoTypingTitle = await page.locator('#group-typing-title').innerText();
    const demoResultsOk = /6 students/i.test(demoTypingTitle);
    e2eChecks.push({ name: 'results-demo-mode-synergy-rti-and-stem', demoResultsOk, ok: demoResultsOk });

    // E2E 6: Typing #autoStart=es-accents opens Spanish DLI track with US-INTL coaching & clickable ñ accent bar
    await gotoClean(page, `${baseUrl}/packets-typing.html#student=DemoES&autoStart=es-accents`);
    await waitForTypingApp(page);
    await page.waitForTimeout(250);
    const esStartBtn = page.locator('#typing-app-root button:visible', { hasText: /Start|Begin/i }).first();
    if ((await esStartBtn.count()) > 0) {
      await esStartBtn.click();
    }
    await page.waitForSelector('[data-tp-es-accents="true"]', { timeout: 8000 });
    const esBarText = await page.locator('[data-tp-es-accents="true"]').innerText();
    const hasUsIntlHint = /US-INTL|Spanish Accents/i.test(esBarText);
    const hasEnyeBtn = (await page.locator('[data-tp-es-accents="true"] button', { hasText: 'ñ' }).count()) > 0;
    e2eChecks.push({ name: 'typing-spanish-accents-dli', hasUsIntlHint, hasEnyeBtn, ok: hasUsIntlHint && hasEnyeBtn });

    // E2E 7: In-drill Quick Display & Audio popover (Sound Style cycler), Next-Key Finger Pill, and Tap-to-Type keyboard work mid-drill
    const hasNextKeyPill = (await page.locator('[data-tp-next-key-pill="true"]').count()) > 0;
    const hasTapKeys = (await page.locator('[data-tp-tap-key]').count()) >= 20;
    await page.locator('[data-tp-quick-prefs-btn="true"]').click();
    await page.waitForSelector('[data-tp-quick-prefs="true"]', { timeout: 5000 });
    const soundBtn = page.locator('[data-tp-sound-style-btn="true"]');
    await soundBtn.click();
    const soundCycled = /Mechanical|Chime|Soft/i.test(await soundBtn.innerText());
    const hasQuickPrefsPanel = (await page.locator('[data-tp-quick-prefs="true"] button').count()) >= 6;
    e2eChecks.push({ name: 'typing-in-drill-quick-prefs-tap-keys-and-sound', hasNextKeyPill, hasTapKeys, soundCycled, hasQuickPrefsPanel, ok: hasNextKeyPill && hasTapKeys && soundCycled && hasQuickPrefsPanel });

    // E2E 8: Projector Launch Wall honors #station & #goal hash prefill, toggles Hide QR (Timer Focus), and wires Track H Quick-Pick chips + opt-in chime
    await gotoClean(page, `${baseUrl}/packets-projector.html#station=packets-chemistry.html%23zen%3D1&goal=Balance%203%20equations&min=10`);
    await page.waitForSelector('#proj-qr-host img', { timeout: 10000 });
    const projGoalLive = await page.locator('#proj-wall-goal').innerText();
    const projTimerLive = await page.locator('#proj-timer-display').innerText();
    await page.locator('#proj-hide-qr-btn').click();
    const qrHiddenApplied = await page.evaluate(() => document.body.classList.contains('proj-qr-hidden'));
    const chimeDefaultOff = await page.evaluate(() => Boolean(document.getElementById('proj-chime-opt') && !document.getElementById('proj-chime-opt').checked));
    await page.locator('[data-proj-pick="dli-15"]').click();
    const dliPickOk = await page.evaluate(() => (
      document.getElementById('proj-bilingual-btn')?.getAttribute('aria-pressed') === 'true'
      && document.getElementById('proj-timer-display')?.textContent === '15:00'
    ));
    await page.locator('[data-proj-pick="chem-20"]').click();
    const chemPickOk = await page.evaluate(() => (
      /packets-chemistry\.html/.test(document.getElementById('proj-station')?.value || '')
      && document.getElementById('proj-timer-display')?.textContent === '20:00'
    ));
    e2eChecks.push({
      name: 'projector-hash-prefill-and-hide-qr',
      projGoalLive: /Balance 3 equations/.test(projGoalLive),
      projTimerLive: projTimerLive === '10:00',
      qrHiddenApplied,
      chimeDefaultOff,
      dliPickOk,
      chemPickOk,
      ok: /Balance 3 equations/.test(projGoalLive) && projTimerLive === '10:00' && qrHiddenApplied && chimeDefaultOff && dliPickOk && chemPickOk,
    });

    // E2E 9: Live Turn-In QR (tp-qr/1 + st-qr/1) PNG round-trip into packets-qr.html (NO password/key, real jsQR decode) -> packets-results.html
    const qrTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-turnin-qr-'));
    try {
      // 9a. Generate real Typing Turn-In QR PNG from a saved learner session (sample #demo=1 intentionally hides Turn-In)
      await gotoClean(page, `${baseUrl}/packets-typing.html#student=DemoRiverJay`);
      await waitForTypingApp(page);
      await page.evaluate(() => {
        localStorage.setItem('alloflow-packets-typing-state/1::demoriverjay', JSON.stringify({
          studentName: 'DemoRiverJay',
          sessions: [{
            date: new Date().toISOString(),
            drillId: 'home-row',
            drillName: 'Home Row',
            wpm: 28,
            netWpm: 26,
            accuracy: 96,
            durationSec: 60,
            errors: 2,
            charCount: 140
          }]
        }));
      });
      await page.reload({ waitUntil: 'networkidle' });
      await waitForTypingApp(page);
      const tpQrLazyBefore = await page.evaluate(() => !window.AlloPacketQrCrypto);
      await page.locator('#tp-host-turnin-qr-btn').click();
      await page.waitForSelector('#tp-turnin-qr-host img', { timeout: 6000 });
      const tpQrLazyAfter = await page.evaluate(() => Boolean(window.AlloPacketQrCrypto));
      const tpCopyVisible = await page.locator('#tp-turnin-qr-copy').isVisible();
      const tpQrSrc = await page.locator('#tp-turnin-qr-host img').first().getAttribute('src');
      const tpPngPath = path.join(qrTmpDir, 'typing-turnin.png');
      fs.writeFileSync(tpPngPath, Buffer.from(String(tpQrSrc || '').replace(/^data:image\/png;base64,/, ''), 'base64'));

      // 9b. Generate real STEM Turn-In QR PNG from packets-chemistry.html (verifying lazy-load of packets_qr_crypto.js + Copy code fallback)
      await gotoClean(page, `${baseUrl}/packets-chemistry.html#student=QrFox`);
      await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
      const stQrLazyBefore = await page.evaluate(() => !window.AlloPacketQrCrypto);
      await page.locator('#stem-host-turnin-qr-btn').click();
      await page.waitForSelector('#stem-turnin-qr-host img', { timeout: 6000 });
      const stQrLazyAfter = await page.evaluate(() => Boolean(window.AlloPacketQrCrypto));
      const stCopyVisible = await page.locator('#stem-turnin-qr-copy').isVisible();
      const stQrSrc = await page.locator('#stem-turnin-qr-host img').first().getAttribute('src');
      const stPngPath = path.join(qrTmpDir, 'stem-turnin.png');
      fs.writeFileSync(stPngPath, Buffer.from(String(stQrSrc || '').replace(/^data:image\/png;base64,/, ''), 'base64'));

      // 9c. Open packets-qr.html with BarcodeDetector disabled (forces real vendor/jsqr-1.4.0.js decode) and NO password/key
      const qrPage = await context.newPage();
      qrPage.on('pageerror', (err) => pageErrors.push('qrPage: ' + String(err)));
      await qrPage.addInitScript(() => {
        Object.defineProperty(window, 'BarcodeDetector', { value: undefined, configurable: true, writable: true });
      });
      await qrPage.goto(`${baseUrl}/packets-qr.html`, { waitUntil: 'networkidle' });
      await qrPage.setInputFiles('#qr-img-file', [tpPngPath, stPngPath]);
      await qrPage.waitForFunction(() => document.querySelectorAll('#collected-body tr').length >= 2, null, { timeout: 15000 });
      const collectedText = await qrPage.locator('#collected-body').innerText();
      const hasTypingRow = /WPM/i.test(collectedText) && /DemoRiverJay/i.test(collectedText);
      const hasStemRow = /milestones/i.test(collectedText) && /QrFox/i.test(collectedText);

      // 9c-ii. Track G Class Roster Check-Off Drawer: paste 3-student roster (2 scanned + MissingOwl) and verify live check-off + zero localStorage
      await qrPage.locator('#qr-roster-drawer > summary').click();
      await qrPage.fill('#qr-roster-input', 'DemoRiverJay\nQrFox\nMissingOwl');
      const rosterCheck = await qrPage.evaluate(() => {
        const sumEl = document.getElementById('qr-roster-summary');
        const missEl = document.getElementById('qr-roster-missing');
        const scanEl = document.getElementById('qr-roster-scanned');
        const summary = sumEl ? String(sumEl.textContent || '') : '';
        const missing = missEl ? String(missEl.textContent || '') : '';
        const scanned = scanEl ? String(scanEl.textContent || '') : '';
        return {
          summaryVisible: Boolean(sumEl && !sumEl.hidden),
          summaryOk: /2\s*\/\s*3/.test(summary) && /1\s+missing/i.test(summary),
          scannedOk: /DemoRiverJay/i.test(scanned) && /QrFox/i.test(scanned),
          missingOk: /MissingOwl/i.test(missing) && !/DemoRiverJay/i.test(missing) && !/QrFox/i.test(missing),
          zeroLocalStorage: window.localStorage.length === 0,
        };
      });
      const rosterCheckoffOk = Boolean(
        rosterCheck.summaryVisible
        && rosterCheck.summaryOk
        && rosterCheck.scannedOk
        && rosterCheck.missingOk
        && rosterCheck.zeroLocalStorage
      );

      // 9d. Click Open in Add up results and confirm both Typing & STEM rollups render
      await qrPage.locator('#open-results').click();
      await qrPage.waitForURL(/packets-results\.html/, { timeout: 10000 });
      await qrPage.waitForSelector('#state-results:not([hidden])', { timeout: 15000 });
      const resultsText = await qrPage.locator('#state-results').innerText();
      const resultsHasBoth = /DemoRiverJay/i.test(resultsText) && /QrFox/i.test(resultsText);
      await qrPage.close();

      e2eChecks.push({
        name: 'turnin-qr-roundtrip-no-password-to-results',
        tpQrLazyBefore,
        tpQrLazyAfter,
        tpCopyVisible,
        stQrLazyBefore,
        stQrLazyAfter,
        stCopyVisible,
        hasTypingRow,
        hasStemRow,
        rosterCheckoffOk,
        rosterCheck,
        resultsHasBoth,
        ok: tpQrLazyBefore && tpQrLazyAfter && tpCopyVisible && stQrLazyBefore && stQrLazyAfter && stCopyVisible && hasTypingRow && hasStemRow && rosterCheckoffOk && resultsHasBoth,
      });
    } finally {
      try { fs.rmSync(qrTmpDir, { recursive: true, force: true }); } catch (_) {}
    }

    // E2E 10: Graphing Calculator live interaction (stem_graph_access.js + Analyze / interactive control + host contract)
    await gotoClean(page, `${baseUrl}/packets-graphcalc.html#student=StemFox&task=Find%20intercepts`);
    await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
    const graphMeta = await page.evaluate(() => ({
      hasShellAttr: document.getElementById('stem-standalone-root')?.hasAttribute('data-stem-tool-shell'),
      hasGraphAccess: Boolean(window.StemGraphAccess || window.AlloStemGraphAccess || document.querySelector('script[src*="stem_graph_access.js"]')),
    }));
    const analyzeBtn = page.locator('#stem-standalone-root button:visible', { hasText: /Analyze|Table|Zeros|Sound|Sonify|Trace|Explore/i }).first();
    const hasAnalyzeBtn = (await analyzeBtn.count()) > 0;
    if (hasAnalyzeBtn) {
      await analyzeBtn.click();
      await page.waitForTimeout(200);
    }
    // Verify universal `?` keyboard shortcut opens #stem-help-dialog and Escape closes it
    await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    await page.keyboard.press('?');
    await page.waitForSelector('#stem-help-dialog[open]', { timeout: 5000 });
    const helpDialogOk = await page.evaluate(() => {
      const dlg = document.getElementById('stem-help-dialog');
      return Boolean(dlg && dlg.open && /keyboard|shortcut|audio/i.test(dlg.textContent || ''));
    });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    const helpClosedOk = await page.evaluate(() => {
      const dlg = document.getElementById('stem-help-dialog');
      return Boolean(dlg && !dlg.open);
    });
    const stemHostSummary = await page.evaluate(() => {
      const api = window.AlloPacketsStemHost;
      if (!api || typeof api.summarizeStemWork !== 'function') return null;
      return {
        mag: api.summarizeStemWork('magnetism', 'Magnetism Lab', {
          compassMoved: true,
          coilTouched: true,
          motorRan: true,
          peakEMF: 1.5,
          matPerfect: true,
          notebookTrials: [{ a: 1 }],
          notebookClaim: 'More coils increase force.',
        }),
        dna: api.summarizeStemWork('dnaLab', 'DNA Lab', {
          mRNA: 'AUG',
          protein: ['Met'],
          mutationApplied: true,
          guidedComplete: true,
        }),
      };
    });
    const milestonesOk = Boolean(
      stemHostSummary
      && stemHostSummary.mag && stemHostSummary.mag.milestonesDone === 6
      && stemHostSummary.dna && stemHostSummary.dna.milestonesDone === 4
    );
    e2eChecks.push({
      name: 'stem-graphcalc-analyze-and-host-milestones',
      hasShellAttr: graphMeta.hasShellAttr,
      hasGraphAccess: graphMeta.hasGraphAccess,
      hasAnalyzeBtn,
      helpDialogOk,
      helpClosedOk,
      milestonesOk,
      ok: graphMeta.hasShellAttr && graphMeta.hasGraphAccess && hasAnalyzeBtn && helpDialogOk && helpClosedOk && milestonesOk,
    });

    // E2E 11: True Offline Service Worker Coexistence (Typing + STEM on unified packets-offline-sw.js, context.setOffline(true) reload)
    const swContext = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const swPage = await swContext.newPage();
    swPage.on('pageerror', (err) => pageErrors.push('swPage: ' + String(err)));
    try {
      // 11a. Register unified SW + cache Typing pack
      await swPage.goto(`${baseUrl}/packets-typing.html`, { waitUntil: 'networkidle' });
      await waitForTypingApp(swPage);
      await swPage.locator('#tp-host-more-menu > summary').click();
      await swPage.locator('#tp-host-offline-btn').click();
      await swPage.waitForFunction(async () => {
        if (!navigator.serviceWorker) return false;
        const reg = await navigator.serviceWorker.ready;
        if (!reg || !reg.active || !/packets-offline-sw\.js/.test(reg.active.scriptURL)) return false;
        const keys = await caches.keys();
        for (const k of keys) {
          const c = await caches.open(k);
          if (await c.match('./packets-typing.html')) return true;
        }
        return false;
      }, null, { timeout: 15000 });

      // 11b. Navigate to STEM Chemistry lab and cache STEM pack (must NOT evict Typing cache!)
      await swPage.goto(`${baseUrl}/packets-chemistry.html`, { waitUntil: 'networkidle' });
      await swPage.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
      await swPage.locator('#stem-host-more-menu > summary').click();
      await swPage.locator('#stem-host-offline-btn').click();
      await swPage.waitForFunction(async () => {
        const keys = await caches.keys();
        let hasTyping = false;
        let hasChem = false;
        for (const k of keys) {
          const c = await caches.open(k);
          if (await c.match('./packets-typing.html')) hasTyping = true;
          if (await c.match('./packets-chemistry.html')) hasChem = true;
        }
        return hasTyping && hasChem;
      }, null, { timeout: 15000 });

      // 11c. Cut network completely and reload BOTH Typing and STEM pages offline!
      await swContext.setOffline(true);
      await swPage.goto(`${baseUrl}/packets-typing.html`, { waitUntil: 'load', timeout: 15000 });
      await waitForTypingApp(swPage);
      const offlineTypingOk = await swPage.evaluate(() => (document.getElementById('typing-app-root')?.textContent || '').includes('Typing Practice'));

      await swPage.goto(`${baseUrl}/packets-chemistry.html`, { waitUntil: 'load', timeout: 15000 });
      await swPage.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
      const offlineStemOk = await swPage.evaluate(() => Boolean(document.querySelector('#stem-standalone-root button')));
      await swContext.setOffline(false);

      e2eChecks.push({
        name: 'offline-sw-coexistence-typing-and-stem-reload',
        offlineTypingOk,
        offlineStemOk,
        ok: offlineTypingOk && offlineStemOk,
      });
    } finally {
      await swContext.close();
    }

    // E2E 12: All 10 standalone STEM labs interactive + 1366x768 & 820x1180 viewport polish + Typing lesson progress
    const stemPages = [
      'packets-graphcalc.html', 'packets-algebra.html', 'packets-stats.html', 'packets-calculus.html',
      'packets-physics.html', 'packets-optics.html', 'packets-magnetism.html', 'packets-chemistry.html',
      'packets-genetics.html', 'packets-dna.html',
    ];
    await page.setViewportSize({ width: 1366, height: 768 });
    const stemLabResults = [];
    for (const rel of stemPages) {
      await gotoClean(page, `${baseUrl}/${rel}`);
      const firstBtn = page.locator('#stem-standalone-root button:visible:not([disabled])').first();
      await firstBtn.waitFor({ timeout: 10000 });
      const errBefore = pageErrors.length;
      const hostChrome = await page.evaluate(() => ({
        hasMore: Boolean(document.getElementById('stem-host-more-menu')),
        hasCer: Boolean(document.getElementById('stem-host-cer-btn')),
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth,
      }));
      await firstBtn.click();
      await page.waitForTimeout(120);
      const ok = hostChrome.hasMore && hostChrome.hasCer && hostChrome.scrollW <= hostChrome.clientW + 2 && pageErrors.length === errBefore;
      stemLabResults.push({ page: rel, scrollW: hostChrome.scrollW, clientW: hostChrome.clientW, ok });
    }

    // The heading reports real position even for patterns that have no words.
    await gotoClean(page, `${baseUrl}/packets-typing.html#student=StageFox&autoStart=next-lesson`);
    await waitForTypingApp(page);
    await startTypingIntro(page);
    const lessonStage = page.locator('[data-tp-lesson-stage="true"]');
    const lessonText = await page.locator('#tp-target-transcript span').textContent();
    const firstHeading = await lessonStage.innerText();
    await page.keyboard.type(lessonText.slice(0, 3), { delay: 90 });
    const progress = '3 / ' + lessonText.length;
    await lessonStage.filter({ hasText: progress }).waitFor({ state: 'visible' });
    const lessonStageOk = /F and J/i.test(firstHeading)
      && firstHeading.endsWith('0 / ' + lessonText.length)
      && (await lessonStage.innerText()).endsWith(progress);

    // Verify 1366x768 & 820x1180 zero horizontal overflow across key classroom & procurement pages
    const viewportPages = [
      'packets-typing.html', 'packets-pilot-kit.html', 'packets-vpat.html',
      'packets-projector.html', 'packets-desk-cards.html', 'packets-stem-suite.html',
    ];
    const viewportFailures = [];
    for (const vp of [{ width: 1366, height: 768 }, { width: 820, height: 1180 }]) {
      await page.setViewportSize(vp);
      for (const rel of viewportPages) {
        await gotoClean(page, `${baseUrl}/${rel}`);
        if (rel === 'packets-typing.html') await waitForTypingApp(page);
        const ov = await page.evaluate(() => ({
          scrollW: document.documentElement.scrollWidth,
          clientW: document.documentElement.clientWidth,
        }));
        if (ov.scrollW > ov.clientW + 2) {
          viewportFailures.push({ page: rel, vp: `${vp.width}x${vp.height}`, scrollW: ov.scrollW, clientW: ov.clientW });
        }
      }
    }
    await page.setViewportSize({ width: 1366, height: 768 });

    const stemFailed = stemLabResults.filter((r) => !r.ok);
    e2eChecks.push({
      name: 'stem-10-lab-interactive-and-viewport-polish',
      stemLabsPassed: stemLabResults.length - stemFailed.length,
      stemLabsTotal: stemLabResults.length,
      stemFailed,
      lessonStageOk,
      viewportFailures,
      ok: stemFailed.length === 0 && lessonStageOk && viewportFailures.length === 0,
    });

    // E2E 13: Typing #theme=contrast (black inner #typing-app-root), #demo=1 (26/26 A-Z keys), and #drillLang=es|fr|de learner actions and library labels
    const e2e13ErrBefore = pageErrors.length;
    await gotoClean(page, `${baseUrl}/packets-typing.html#theme=contrast`);
    await waitForTypingApp(page);
    const hcCheck = await page.evaluate(() => {
      const root = document.getElementById('typing-app-root');
      const inner = root ? (root.firstElementChild || root) : null;
      const rootBg = root ? getComputedStyle(root).backgroundColor : '';
      const innerBg = inner ? getComputedStyle(inner).backgroundColor : '';
      const isBlack = (c) => /rgb\(\s*0\s*,\s*0\s*,\s*0\s*\)/.test(c);
      return {
        rootBg,
        innerBg,
        blackOk: isBlack(rootBg) || isBlack(innerBg),
        overflowOk: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2,
      };
    });

    await gotoClean(page, `${baseUrl}/packets-typing.html#demo=1`);
    await waitForTypingApp(page);
    const demoMenuBtn = page.locator('#typing-app-root button:visible', { hasText: /Menu/i }).first();
    if ((await demoMenuBtn.count()) > 0) {
      await demoMenuBtn.click();
      await page.waitForTimeout(200);
    }
    await openTypingLibrary(page);
    const demoLessonPathBtn = page.locator('#typing-app-root button:visible', { hasText: /Lesson Path/i }).first();
    if ((await demoLessonPathBtn.count()) > 0) {
      await demoLessonPathBtn.click();
      await page.waitForTimeout(250);
    }
    const demoRibbonCheck = await page.evaluate(() => {
      const keys = document.querySelectorAll('[data-tp-ribbon-key]');
      return {
        ribbonKeyCount: keys.length,
        overflowOk: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2,
      };
    });

    const langExpectations = [
      { lang: 'es', start: 'Comenzar F y J', browse: 'Elegir práctica', card2: 'Prueba de 1 minuto', card3: 'Historias sin conexión y Español' },
      { lang: 'fr', start: 'Commencer F et J', browse: 'Choisir un exercice', card2: "Test chrono d'1 minute", card3: 'Histoires hors ligne et Français' },
      { lang: 'de', start: 'F und J starten', browse: 'Übung wählen', card2: '1-Minuten-Tipptest', card3: 'Offline-Geschichten & Deutsch' },
    ];
    const worldLangChecks = [];
    for (const item of langExpectations) {
      await gotoClean(page, `${baseUrl}/packets-typing.html#drillLang=${item.lang}`);
      await waitForTypingApp(page);
      const startsInLanguage = (await page.locator('[data-tp-primary]').innerText()).trim() === item.start;
      const phone = await checkTypingStart(page);
      await openTypingLibrary(page, item.browse);
      const res = await page.evaluate((exp) => {
        const qs = document.querySelector('[data-tp-quickstart-row="true"]');
        const txt = qs ? String(qs.textContent || '') : '';
        return {
          hasQuickStart: Boolean(qs),
          hasCard2: txt.includes(exp.card2),
          hasCard3: txt.includes(exp.card3),
          overflowOk: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2,
        };
      }, item);
      worldLangChecks.push({ lang: item.lang, startsInLanguage, phone, ...res, ok: phone.fits && startsInLanguage && res.hasQuickStart && res.hasCard2 && res.hasCard3 && res.overflowOk });
    }
    // Track U Arcade Hub smoke check: verify 5-mode hub opens cleanly and launches rail-runner, sky-drift, and turbo-relay with 0 overflow
    const arcadeSmoke = [];
    for (const modeSpec of [
      { key: 'rail-runner', btnRe: /Rail Runner/i, svgSel: 'svg[viewBox="0 0 760 400"]' },
      { key: 'sky-drift', btnRe: /Sky Lanterns/i, svgSel: 'svg[viewBox="0 0 760 400"]' },
      { key: 'turbo-relay', btnRe: /Turbo Relay/i, svgSel: 'svg[viewBox="0 0 760 235"]' },
    ]) {
      await gotoClean(page, `${baseUrl}/packets-typing.html`);
      await waitForTypingApp(page);
      await openTypingLibrary(page);
      await page.locator('[data-tp-arcade-entry="true"]').first().click();
      await page.waitForTimeout(150);
      await page.locator('#typing-app-root button:visible', { hasText: modeSpec.btnRe }).first().click();
      await page.waitForTimeout(120);
      await page.locator('#typing-app-root button:visible', { hasText: /Start\s+|Launch|▶/i }).last().click();
      await page.waitForTimeout(250);
      const sm = await page.evaluate((sel) => ({
        hasSvg: Boolean(document.querySelector(`#typing-app-root ${sel}`)),
        overflowOk: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2,
      }), modeSpec.svgSel);
      arcadeSmoke.push({ mode: modeSpec.key, ...sm, ok: sm.hasSvg && sm.overflowOk });
    }

    const e2e13PageErrors = pageErrors.length - e2e13ErrBefore;
    e2eChecks.push({
      name: 'typing-themes-demo-and-world-lang',
      hcCheck,
      demoRibbonCheck,
      worldLangChecks,
      arcadeSmoke,
      e2e13PageErrors,
      ok: hcCheck.blackOk
        && hcCheck.overflowOk
        && demoRibbonCheck.ribbonKeyCount === 26
        && demoRibbonCheck.overflowOk
        && worldLangChecks.every((w) => w.ok)
        && arcadeSmoke.every((a) => a.ok)
        && e2e13PageErrors === 0,
    });

    // E2E 14: STEM #state= multi-equation hydration, 0 console/CSP errors on Stats & 3D Magnetism, Algebra zero-AI copy, and DNA & Genetics Dark Mode hero surfaces
    const e2e14ErrBefore = pageErrors.length;
    const e2e14ConsoleErrors = [];
    const onConsoleE2e14 = (msg) => {
      if (msg.type() === 'error') e2e14ConsoleErrors.push(msg.text());
    };
    page.on('console', onConsoleE2e14);
    try {
      const statePayload = Buffer.from(JSON.stringify({
        v: 1,
        t: 'graphCalc',
        d: {
          funcs: [
            { expr: '3*x - 2', color: '#2563eb', visible: true },
            { expr: 'x^2 - 5', color: '#dc2626', visible: true },
          ],
          xMin: -10,
          xMax: 10,
        },
      })).toString('base64url');
      await gotoClean(page, `${baseUrl}/packets-graphcalc.html#state=${statePayload}`);
      await page.locator('#stem-standalone-root input').first().waitFor({ timeout: 10000 });
      await page.waitForTimeout(250);
      const graphStateCheck = await page.evaluate(() => {
        const vals = [...document.querySelectorAll('#stem-standalone-root input')].map((i) => String(i.value || ''));
        return {
          hasEq1: vals.some((v) => v.includes('3*x - 2')),
          hasEq2: vals.some((v) => v.includes('x^2 - 5')),
        };
      });

      const statsErrStart = e2e14ConsoleErrors.length;
      await gotoClean(page, `${baseUrl}/packets-stats.html`);
      await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
      await page.waitForTimeout(300);
      const statsConsoleErrors = e2e14ConsoleErrors.length - statsErrStart;

      const magErrStart = e2e14ConsoleErrors.length;
      await gotoClean(page, `${baseUrl}/packets-magnetism.html`);
      await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
      const mag3dBtn = page.locator('#stem-standalone-root button:visible', { hasText: /3D field studio/i }).first();
      const hasMag3dBtn = (await mag3dBtn.count()) > 0;
      if (hasMag3dBtn) {
        await mag3dBtn.click();
        await page.waitForTimeout(350);
      }
      const magConsoleErrors = e2e14ConsoleErrors.length - magErrStart;

      await gotoClean(page, `${baseUrl}/packets-algebra.html`);
      await page.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
      const algebraZeroAiOk = await page.evaluate(() => {
        const txt = String(document.getElementById('stem-standalone-root')?.innerText || '');
        return !/\b(OpenAI|Gemini|Claude|Anthropic|AI Tutor|API key|Bring your own AI)\b/i.test(txt);
      });

      const parseRgb = (bg) => {
        const m = String(bg || '').match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
        return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
      };
      const isDarkNotWhite = (bg) => {
        const rgb = parseRgb(bg);
        if (!rgb) return false;
        return !(rgb[0] === 255 && rgb[1] === 255 && rgb[2] === 255) && rgb[0] < 80 && rgb[1] < 80 && rgb[2] < 90;
      };

      await gotoClean(page, `${baseUrl}/packets-dna.html#theme=dark`);
      await page.locator('#stem-standalone-root .dna-command-header').first().waitFor({ timeout: 10000 });
      const dnaDarkHeroBg = await page.evaluate(() => {
        const el = document.querySelector('#stem-standalone-root .dna-command-header');
        return el ? getComputedStyle(el).backgroundColor : '';
      });

      await gotoClean(page, `${baseUrl}/packets-genetics.html#theme=dark`);
      await page.locator('#stem-standalone-root .punnett-topbar').first().waitFor({ timeout: 10000 });
      const geneticsDarkHero = await page.evaluate(() => {
        const topbar = document.querySelector('#stem-standalone-root .punnett-topbar');
        const hero = document.querySelector('#stem-standalone-root [data-punnett-shell="hero"]');
        return {
          topbarBg: topbar ? getComputedStyle(topbar).backgroundColor : '',
          heroBg: hero ? getComputedStyle(hero).backgroundColor : '',
        };
      });

      const e2e14PageErrors = pageErrors.length - e2e14ErrBefore;
      const dnaDarkOk = isDarkNotWhite(dnaDarkHeroBg);
      const geneticsDarkOk = isDarkNotWhite(geneticsDarkHero.topbarBg) && (!geneticsDarkHero.heroBg || isDarkNotWhite(geneticsDarkHero.heroBg));
      e2eChecks.push({
        name: 'stem-zero-csp-state-and-dark-contrast',
        graphStateCheck,
        statsConsoleErrors,
        hasMag3dBtn,
        magConsoleErrors,
        algebraZeroAiOk,
        dnaDarkHeroBg,
        dnaDarkOk,
        geneticsDarkHero,
        geneticsDarkOk,
        e2e14PageErrors,
        ok: graphStateCheck.hasEq1
          && graphStateCheck.hasEq2
          && statsConsoleErrors === 0
          && hasMag3dBtn
          && magConsoleErrors === 0
          && algebraZeroAiOk
          && dnaDarkOk
          && geneticsDarkOk
          && e2e14PageErrors === 0,
      });
    } finally {
      page.off('console', onConsoleE2e14);
    }

    // E2E 15: Continuous Monday-morning QR Roster -> Paste Typing (with AT supports `ac`) + STEM -> #open-results -> Teacher Results handoff
    const qrFlowContext = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const qrFlowPage = await qrFlowContext.newPage();
    const e2e15ErrBefore = pageErrors.length;
    qrFlowPage.on('pageerror', (err) => pageErrors.push('qrFlowPage: ' + String(err)));
    try {
      await qrFlowPage.goto(`${baseUrl}/packets-qr.html`, { waitUntil: 'networkidle' });
      await qrFlowPage.locator('#qr-roster-drawer > summary').click();
      await qrFlowPage.fill('#qr-roster-input', 'RiverJay\nCedarFox\nWaitingOwl');

      const tpPayload = JSON.stringify({
        k: 'tp-qr/1',
        s: 'RiverJay',
        n: 3,
        w: 32,
        b: 35,
        a: 96,
        t: 'Home Row',
        sk: ['r:490'],
        ac: ['Lexend Font', '3-Line Reading Ruler'],
      });
      const stPayload = JSON.stringify({
        k: 'st-qr/1',
        s: 'CedarFox',
        t: 'chemBalance',
        l: 'Chemistry Lab',
        m: 4,
        tot: 5,
        sum: 'Balanced 4 equations',
        d: '2026-12-28',
      });
      await qrFlowPage.fill('#code-input', `${tpPayload}\n${stPayload}`);
      await qrFlowPage.locator('#code-add').click();
      await qrFlowPage.waitForFunction(() => document.querySelectorAll('#collected-body tr').length >= 2, null, { timeout: 10000 });

      const qrState = await qrFlowPage.evaluate(() => {
        const bodyTxt = String(document.getElementById('collected-body')?.innerText || '');
        const summary = String(document.getElementById('qr-roster-summary')?.textContent || '');
        const missing = String(document.getElementById('qr-roster-missing')?.textContent || '');
        return {
          hasRiverJay: /RiverJay/i.test(bodyTxt) && /32\s*WPM/i.test(bodyTxt),
          hasCedarFox: /CedarFox/i.test(bodyTxt) && /4\/5\s*milestones/i.test(bodyTxt),
          rosterOk: /2\s*\/\s*3/.test(summary) && /WaitingOwl/i.test(missing),
          zeroLocalStorage: window.localStorage.length === 0,
        };
      });

      await qrFlowPage.locator('#open-results').click();
      await qrFlowPage.waitForURL(/packets-results\.html/, { timeout: 10000 });
      await qrFlowPage.waitForSelector('#state-results:not([hidden])', { timeout: 15000 });
      // Wait for expectedRoster auto-population on #class-returns and select "Count all these activities together" (*) when 2 activities are loaded
      await qrFlowPage.waitForSelector('#returns-report:not([hidden])', { timeout: 10000 });
      const returnsPacketSel = qrFlowPage.locator('#returns-packet');
      if (await returnsPacketSel.isVisible()) {
        await returnsPacketSel.selectOption('*');
        await qrFlowPage.waitForTimeout(150);
      }

      const resultsHandoff = await qrFlowPage.evaluate(() => {
        const mainTxt = String(document.getElementById('state-results')?.innerText || '');
        const returnsEl = document.getElementById('class-returns');
        const returnsTotal = String(document.getElementById('returns-total')?.textContent || '');
        const returnsBreakdown = String(document.getElementById('returns-breakdown')?.textContent || '');
        return {
          hasRiverJay: /RiverJay/i.test(mainTxt),
          hasCedarFox: /CedarFox/i.test(mainTxt),
          hasTypingRollup: /Typing Practice/i.test(mainTxt),
          hasStemRollup: /Chemistry Lab|STEM/i.test(mainTxt),
          returnsVisible: Boolean(returnsEl && !returnsEl.hidden),
          returnsTotalOk: /2\s+of\s+3/i.test(returnsTotal),
          waitingOwlAutoPopulated: /WaitingOwl/i.test(returnsBreakdown),
        };
      });

      // Switch to One student view for RiverJay and confirm `ac` AT supports survived the QR -> Results handoff
      await qrFlowPage.locator('input[name="view"][value="learner"]').click();
      await qrFlowPage.waitForTimeout(200);
      const learnerSelect = qrFlowPage.locator('#pick-learner');
      if ((await learnerSelect.count()) > 0) {
        const riverOpt = await learnerSelect.evaluate((sel) => {
          const opt = [...sel.options].find((o) => /RiverJay/i.test(o.textContent || '') || /RiverJay/i.test(o.value || ''));
          return opt ? opt.value : null;
        });
        if (riverOpt) {
          await learnerSelect.selectOption(riverOpt);
          await qrFlowPage.waitForTimeout(200);
        }
      }
      const learnerAtSupportCheck = await qrFlowPage.evaluate(() => {
        const txt = String(document.getElementById('state-results')?.innerText || '');
        return /Lexend Font/i.test(txt) && /3-Line Reading Ruler/i.test(txt);
      });

      const e2e15PageErrors = pageErrors.length - e2e15ErrBefore;
      e2eChecks.push({
        name: 'end-to-end-qr-roster-to-results-handoff',
        qrState,
        resultsHandoff,
        learnerAtSupportCheck,
        e2e15PageErrors,
        ok: qrState.hasRiverJay
          && qrState.hasCedarFox
          && qrState.rosterOk
          && qrState.zeroLocalStorage
          && resultsHandoff.hasRiverJay
          && resultsHandoff.hasCedarFox
          && resultsHandoff.hasTypingRollup
          && resultsHandoff.hasStemRollup
          && resultsHandoff.returnsVisible
          && resultsHandoff.returnsTotalOk
          && resultsHandoff.waitingOwlAutoPopulated
          && learnerAtSupportCheck
          && e2e15PageErrors === 0,
      });
    } finally {
      await qrFlowContext.close();
    }

    // E2E 16: Physics -> Stats Lab numeric handoff (#stem-handoff-load-stats -> live twoColData >= 3 finite pairs + visible DOM/inputs)
    const handoffContext = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const handoffPage = await handoffContext.newPage();
    const e2e16ErrBefore = pageErrors.length;
    handoffPage.on('pageerror', (err) => pageErrors.push('handoffPage: ' + String(err)));
    try {
      await handoffPage.goto(`${baseUrl}/packets-physics.html#student=LabFox`, { waitUntil: 'networkidle' });
      await handoffPage.evaluate(() => {
        window.localStorage.setItem('alloflow-packets-stem/physics::labfox', JSON.stringify({
          runs: [
            { angle: 30, vel: 25, range: 55.2, maxH: 7.9 },
            { angle: 45, vel: 25, range: 63.8, maxH: 15.9 },
            { angle: 60, vel: 25, range: 55.1, maxH: 23.8 },
          ],
        }));
      });
      await handoffPage.reload({ waitUntil: 'networkidle' });
      await handoffPage.locator('#stem-standalone-root button:visible').first().waitFor({ timeout: 10000 });
      await handoffPage.locator('#stem-host-more-menu > summary').click();
      await handoffPage.locator('#stem-host-handoff-btn').click();
      await handoffPage.waitForURL(/packets-stats\.html/, { timeout: 10000 });
      await handoffPage.locator('#stem-handoff-load-stats').waitFor({ state: 'visible', timeout: 10000 });
      await handoffPage.locator('#stem-handoff-load-stats').click();
      await handoffPage.waitForTimeout(350);

      const statsLoadCheck = await handoffPage.evaluate(() => {
        const toastTxt = String(document.getElementById('stem-toast-region')?.textContent || '');
        const rawSaved = window.localStorage.getItem('alloflow-packets-stem/statsLab::labfox');
        let saved = null;
        try { saved = rawSaved ? JSON.parse(rawSaved) : null; } catch (_) {}
        const tc = saved && saved.twoColData;
        const aArr = tc && Array.isArray(tc.a) ? tc.a : [];
        const bArr = tc && Array.isArray(tc.b) ? tc.b : [];
        const finiteOk = aArr.length >= 3 && bArr.length >= 3
          && aArr.every((n) => typeof n === 'number' && Number.isFinite(n))
          && bArr.every((n) => typeof n === 'number' && Number.isFinite(n));
        const valuesMatch = aArr[0] === 30 && aArr[1] === 45 && aArr[2] === 60
          && Math.abs(bArr[0] - 55.2) < 0.01 && Math.abs(bArr[1] - 63.8) < 0.01 && Math.abs(bArr[2] - 55.1) < 0.01;
        const labelsClean = Boolean(tc && String(tc.aLabel || '').trim() && String(tc.bLabel || '').trim());
        const domTxt = String(document.getElementById('stem-standalone-root')?.innerText || '');
        const inputVals = [...document.querySelectorAll('#stem-standalone-root input, #stem-standalone-root textarea')].map((el) => String(el.value || '')).join(' ');
        const combinedDom = domTxt + ' ' + inputVals;
        const domShowsData = combinedDom.includes('55.2') && combinedDom.includes('63.8') && combinedDom.includes('55.1');
        return {
          toastOk: /Loaded\s+3\s+data\s+pairs/i.test(toastTxt),
          finiteOk,
          valuesMatch,
          labelsClean,
          aLabel: tc ? tc.aLabel : '',
          bLabel: tc ? tc.bLabel : '',
          modeOk: Boolean(saved && saved.mode === 'data' && saved.selectedTest === 'pearson'),
          domShowsData,
        };
      });
      const e2e16PageErrors = pageErrors.length - e2e16ErrBefore;
      e2eChecks.push({
        name: 'stem-numeric-handoff-to-stats-lab',
        statsLoadCheck,
        e2e16PageErrors,
        ok: statsLoadCheck.toastOk
          && statsLoadCheck.finiteOk
          && statsLoadCheck.valuesMatch
          && statsLoadCheck.labelsClean
          && statsLoadCheck.modeOk
          && statsLoadCheck.domShowsData
          && e2e16PageErrors === 0,
      });
    } finally {
      await handoffContext.close();
    }

    // E2E 17: Student Backpack v2 (Typing AT + slow keys + STEM CER) -> District Console (Skill Groups, SETT Section 5 AT, STEM separated from Reading)
    const bpTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-bp2-console-'));
    const bpContext = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
    const bpPage = await bpContext.newPage();
    const e2e17ErrBefore = pageErrors.length;
    bpPage.on('pageerror', (err) => pageErrors.push('bpPage: ' + String(err)));
    try {
      await bpPage.goto(`${baseUrl}/packets-my-progress.html`, { waitUntil: 'networkidle' });
      const recentIso = new Date().toISOString();
      await bpPage.evaluate((iso) => {
        window.localStorage.setItem('alloflow-packets-typing-state/1', JSON.stringify({
          studentName: 'BackpackFox',
          masteryLevel: 3,
          sessions: [
            {
              date: iso,
              drillId: 'home-row',
              drillName: 'Home Row',
              wpm: 24,
              accuracy: 93,
              durationSec: 180,
              masteryLevel: 3,
              tierLabel: 'Home Row',
              accommodationsUsed: ['Lexend Font', '3-Line Reading Ruler'],
              slowestKeys: [{ key: 'r', medianMs: 540 }, { key: 'p', medianMs: 510 }],
            },
          ],
        }));
        window.localStorage.setItem('alloflow-packets-stem/physics::backpackfox', JSON.stringify({
          runs: [{ angle: 45, vel: 25, range: 63.8, maxH: 15.9 }],
        }));
        window.localStorage.setItem('alloflow-packets-stem/cer::physics::backpackfox', JSON.stringify({
          claim: '45 degrees maximizes projectile range.',
          evidence: 'Range peaked at 63.8 m.',
          reasoning: 'Horizontal and vertical components balance.',
        }));
      }, recentIso);
      await bpPage.reload({ waitUntil: 'networkidle' });
      await bpPage.locator('#export-backpack').waitFor({ state: 'visible', timeout: 10000 });
      const [bpDownload] = await Promise.all([
        bpPage.waitForEvent('download', { timeout: 10000 }),
        bpPage.locator('#export-backpack').click(),
      ]);
      const bpJsonPath = path.join(bpTmpDir, 'backpack-v2.json');
      await bpDownload.saveAs(bpJsonPath);
      const bpParsed = JSON.parse(fs.readFileSync(bpJsonPath, 'utf8'));
      const bpSchemaOk = Boolean(
        bpParsed
        && bpParsed.kind === 'alloflow-student-backpack/2'
        && Array.isArray(bpParsed.typingSessions) && bpParsed.typingSessions.length >= 1
        && Array.isArray(bpParsed.stemLabs) && bpParsed.stemLabs.length >= 1
        && bpParsed.stemLabs[0].cer && /45 degrees maximizes/i.test(bpParsed.stemLabs[0].cer.claim || '')
      );

      await bpPage.goto(`${baseUrl}/packets-district-console.html`, { waitUntil: 'networkidle' });
      await bpPage.setInputFiles('#dc-drop-files', bpJsonPath);
      await bpPage.waitForFunction(() => /BackpackFox/i.test(document.body.innerText || ''), null, { timeout: 15000 });
      await bpPage.waitForTimeout(300);

      // Click student row / inspect button to open deep-dive and download 1-Page IEP / MTSS Progress Brief (.html)
      const foxRow = bpPage.locator('#dc-student-tbody tr', { hasText: /BackpackFox/i }).first();
      await foxRow.waitFor({ state: 'visible', timeout: 10000 });
      const inspectBtn = foxRow.locator('button').first();
      if ((await inspectBtn.count()) > 0) await inspectBtn.click();
      else await foxRow.click();
      await bpPage.locator('#dc-detail-iep-brief').waitFor({ state: 'visible', timeout: 10000 });

      const consoleDomCheck = await bpPage.evaluate(() => {
        const skillTxt = String(document.getElementById('dc-skill-groups')?.innerText || '');
        const hasTypingSkillGroup = /Practice these keys|Assign Focused Typing Practice/i.test(skillTxt)
          && /BackpackFox/i.test(skillTxt)
          && /\bR\b/.test(skillTxt);
        const stemPanel = document.querySelector('[data-dc-stem-labs="true"]');
        const stemTxt = stemPanel ? String(stemPanel.innerText || '') : '';
        const hasStemLabTracked = Boolean(stemPanel) && /Physics/i.test(stemTxt) && /45 degrees maximizes/i.test(stemTxt);
        const rowTxt = String(document.getElementById('dc-student-tbody')?.innerText || '');
        // Reading weekly minutes must stay 0 / separated from STEM & Typing (not inflated to 3m or more)
        const readingNotInflated = !/\b[1-9]\d*\s*m\b/i.test(rowTxt.replace(/24\s*WPM/gi, ''));
        return {
          hasTypingSkillGroup,
          hasStemLabTracked,
          readingNotInflated,
        };
      });

      const [iepDownload] = await Promise.all([
        bpPage.waitForEvent('download', { timeout: 10000 }),
        bpPage.locator('#dc-detail-iep-brief').click(),
      ]);
      const iepPath = path.join(bpTmpDir, 'iep-brief.html');
      await iepDownload.saveAs(iepPath);
      const iepHtml = fs.readFileSync(iepPath, 'utf8');
      const iepSettCheck = {
        hasSection5: /5\.\s*SETT Assistive Technology/i.test(iepHtml),
        hasLexend: /Lexend Font/i.test(iepHtml),
        hasRuler: /3-Line Reading Ruler/i.test(iepHtml),
      };

      const e2e17PageErrors = pageErrors.length - e2e17ErrBefore;
      e2eChecks.push({
        name: 'backpack-v2-to-district-console',
        bpSchemaOk,
        consoleDomCheck,
        iepSettCheck,
        e2e17PageErrors,
        ok: bpSchemaOk
          && consoleDomCheck.hasTypingSkillGroup
          && consoleDomCheck.hasStemLabTracked
          && consoleDomCheck.readingNotInflated
          && iepSettCheck.hasSection5
          && iepSettCheck.hasLexend
          && iepSettCheck.hasRuler
          && e2e17PageErrors === 0,
      });
    } finally {
      await bpContext.close();
      try { fs.rmSync(bpTmpDir, { recursive: true, force: true }); } catch (_) {}
    }

    // Permanent Track Q guard: WCAG 2.1 SC 1.4.12 Text Spacing (9 flagship pages @ 1366x768) + STEM Suite Cards 1-3 default baseline check
    const sc1412TextSpacing = [];
    const sc1412Pages = [
      'packets-typing.html',
      'packets-vpat.html',
      'packets-pilot-kit.html',
      'packets-projector.html',
      'packets-desk-cards.html',
      'packets-stem-suite.html',
      'packets-qr.html',
      'packets-my-progress.html',
      'packets-district-console.html',
    ];
    await page.setViewportSize({ width: 1366, height: 768 });
    let stemCards1to3Aligned = false;
    for (const rel of sc1412Pages) {
      const errBefore = pageErrors.length;
      await gotoClean(page, `${baseUrl}/${rel}`);
      if (rel === 'packets-typing.html') {
        await waitForTypingApp(page);
      } else if (rel === 'packets-desk-cards.html') {
        await page.locator('#dc-sample-btn').click();
        await page.waitForTimeout(150);
      } else if (rel === 'packets-district-console.html') {
        await page.locator('#dc-load-demo').click();
        await page.waitForTimeout(250);
      } else if (rel === 'packets-stem-suite.html') {
        // Confirm Cards 1-3 still share 1 crisp heading baseline at normal default spacing on 1366x768
        stemCards1to3Aligned = await page.evaluate(() => {
          const cards = [...document.querySelectorAll('.suite-card h3')].slice(0, 3);
          if (cards.length < 3) return false;
          const tops = cards.map((h) => Math.round(h.getBoundingClientRect().top));
          return Math.max(...tops) - Math.min(...tops) <= 2;
        });
      }
      await page.addStyleTag({ url: `${baseUrl}/__wcag_sc1412__.css` });
      await page.waitForTimeout(150);
      const spacing = await page.evaluate(() => {
        const scrollW = document.documentElement.scrollWidth;
        const clientW = document.documentElement.clientWidth;
        const clipped = [];
        for (const el of document.querySelectorAll('*')) {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const rect = el.getBoundingClientRect();
          if (rect.width < 20 || rect.height < 10) continue;
          if (el.classList.contains('sr-only') || el.classList.contains('dc-sr-input') || el.tagName === 'SVG' || el.tagName === 'INPUT' || el.tagName === 'SELECT') continue;
          const txt = String(el.innerText || '').trim();
          if (!txt) continue;
          if ((cs.overflowY === 'hidden' || cs.overflowY === 'clip') && el.scrollHeight > el.clientHeight + 4) {
            clipped.push({ axis: 'Y', tag: el.tagName, cls: String(el.className || '').slice(0, 48), sample: txt.slice(0, 40) });
          } else if ((cs.overflowX === 'hidden' || cs.overflowX === 'clip') && el.scrollWidth > el.clientWidth + 4) {
            clipped.push({ axis: 'X', tag: el.tagName, cls: String(el.className || '').slice(0, 48), sample: txt.slice(0, 40) });
          }
          if (clipped.length >= 6) break;
        }
        return { scrollW, clientW, overflowX: scrollW > clientW + 2, clipped };
      });
      const ok = !spacing.overflowX
        && spacing.clipped.length === 0
        && pageErrors.length === errBefore
        && (rel !== 'packets-stem-suite.html' || stemCards1to3Aligned);
      sc1412TextSpacing.push({ page: rel, ...spacing, ...(rel === 'packets-stem-suite.html' ? { stemCards1to3Aligned } : {}), ok });
    }

    // Permanent Track Q guard: Extended 320px Reflow across 7 additional core pages (including packets-district-console.html)
    const extendedReflow = [];
    const extReflowPages = [
      'packets-qr.html',
      'packets-results.html',
      'packets-my-progress.html',
      'packets-district-console.html',
      'packets-open.html',
      'packets-typing-vpat.html',
      'packets-it.html',
    ];
    await page.setViewportSize({ width: 320, height: 640 });
    for (const rel of extReflowPages) {
      const errBefore = pageErrors.length;
      await gotoClean(page, `${baseUrl}/${rel}`);
      await page.waitForTimeout(150);
      const ov = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth,
      }));
      extendedReflow.push({ page: rel, ...ov, ok: ov.scrollW <= ov.clientW + 2 && pageErrors.length === errBefore });
    }
    await page.setViewportSize({ width: 1366, height: 768 });

    const reflowFailures = reflowChecks.filter((r) => !r.ok);
    const keyboardFailures = keyboardChecks.filter((k) => !k.ok);
    const targetSizeFailures = targetSizeChecks.filter((t) => !t.ok);
    const e2eFailures = e2eChecks.filter((e) => !e.ok);
    const sc1412Failures = sc1412TextSpacing.filter((s) => !s.ok);
    const extendedReflowFailures = extendedReflow.filter((r) => !r.ok);
    const totalViolations = report.reduce((sum, r) => sum + r.violations.length, 0);
    console.log(JSON.stringify({
      auditedViews: report.length,
      totalViolations,
      pageErrors,
      reflowChecks,
      extendedReflow,
      sc1412TextSpacing,
      keyboardChecks,
      targetSizeChecks,
      e2eChecks,
      summary: report.map((r) => ({ label: r.label, passes: r.passes, violations: r.violations.length })),
      failures: report.filter((r) => r.violations.length > 0),
    }, null, 2));

    if (totalViolations > 0 || pageErrors.length > 0 || reflowFailures.length > 0 || extendedReflowFailures.length > 0 || sc1412Failures.length > 0 || keyboardFailures.length > 0 || targetSizeFailures.length > 0 || e2eFailures.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
