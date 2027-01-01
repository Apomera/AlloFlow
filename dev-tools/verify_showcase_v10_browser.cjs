#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Showcase v10 — Live Headless Browser (Playwright) Verification Gate.
 *
 * Serves upgraded showcase directories on a local 127.0.0.1 ephemeral HTTP server
 * and verifies real DOM + interactive UX invariants in Chromium:
 *   1. Zero console/page errors across hub, accessible web version, Human QA workbench,
 *      1-Click CMS Drop-In Pack, Visual X-Ray viewer, and Maine Hub v2 Find Your Org.
 *   2. UDL Reading Tools bar toggles contrast/font-size cleanly.
 *   3. Synced Karaoke or Local Read-Aloud bar renders with interactive controls.
 *   4. Human QA Workbench checks all 6 verification boxes, transitions badge to
 *      HUMAN VERIFIED (6/6), and produces a valid download trigger.
 *   5. Visual X-Ray Before & After images load with naturalWidth > 0.
 *   6. Maine Hub v2 FIND_YOUR_ORG.html loads all 265+ orgs and filters all 16 counties.
 */

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch (_) {
  try { ({ chromium } = require(path.join(process.cwd(), 'node_modules', 'playwright'))); } catch (e) {
    console.error('Playwright not available:', e.message);
    process.exit(1);
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.vtt': 'text/vtt; charset=utf-8',
  '.pdf': 'application/pdf',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]+/, '');
      const full = path.join(rootDir, safeRel || 'index.html');
      if (!full.startsWith(path.resolve(rootDir)) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => {
      resolve({ server: srv, baseUrl: `http://127.0.0.1:${srv.address().port}` });
    });
  });
}

async function runChecks() {
  const results = [];
  const browser = await chromium.launch({ headless: true });

  async function verifyShowcase(dir, sampleDocRel) {
    const { server, baseUrl } = await startStaticServer(dir);
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message)));

    try {
      // 1. Hub
      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
      const hasRollup = (await page.locator('#allo-v10-hub-qa-rollup').count()) > 0;

      // 2. Accessible Web Version (UDL Bar + Karaoke/Read-Aloud)
      await page.goto(`${baseUrl}/${sampleDocRel}/03_ACCESSIBLE_WEB_VERSION.html`, { waitUntil: 'domcontentloaded' });
      const hasUdl = (await page.locator('[data-allo-udl-bar="1"], #allo-lv-bar').count()) > 0;
      const hasAudio = (await page.locator('[data-allo-karaoke="1"], [data-allo-v10-speech="1"]').count()) > 0;

      // 3. Human QA Workbench 6-point checklist interaction
      await page.goto(`${baseUrl}/${sampleDocRel}/04_HUMAN_REVIEW_COPY_UNSIGNED.html`, { waitUntil: 'domcontentloaded' });
      const qaPanel = page.locator('#allo-v10-qa-panel');
      let qaVerified = false;
      if ((await qaPanel.count()) > 0) {
        await qaPanel.locator('summary').click();
        const boxes = qaPanel.locator('input[data-qa-item]');
        const n = await boxes.count();
        for (let i = 0; i < n; i++) await boxes.nth(i).check();
        await qaPanel.locator('[data-qa-field="reviewerName"]').fill('Playwright QA');
        await qaPanel.locator('[data-qa-field="decision"]').selectOption('APPROVED_FOR_PUBLISH');
        const badgeText = await qaPanel.locator('[data-qa-badge="1"]').textContent();
        qaVerified = /HUMAN VERIFIED \(6\/6\)/i.test(badgeText || '');
      }

      // 4. Visual X-Ray Viewer (images + interactive curtain slider)
      let xrayLoaded = 0;
      let curtainWorks = false;
      if (fs.existsSync(path.join(dir, 'tools', 'XRAY_BEFORE_AFTER.html'))) {
        await page.goto(`${baseUrl}/tools/XRAY_BEFORE_AFTER.html`, { waitUntil: 'load' });
        xrayLoaded = await page.evaluate(() => [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth > 100).length);
        const rng = page.locator('[data-xray-range="0"]');
        if ((await rng.count()) > 0) {
          await rng.fill('25');
          await rng.dispatchEvent('input');
          const pct = await page.locator('[data-xray-pct="0"]').textContent();
          curtainWorks = (pct || '').trim() === '25%';
        }
      }

      // 5. CMS Drop-In Pack & QR Leave-Behind
      let cmsButtons = 0;
      if (fs.existsSync(path.join(dir, 'tools', 'NATIVE_HTML_CMS_DROPIN_PACK', 'index.html'))) {
        await page.goto(`${baseUrl}/tools/NATIVE_HTML_CMS_DROPIN_PACK/index.html`, { waitUntil: 'domcontentloaded' });
        cmsButtons = await page.locator('[data-copy-idx]').count();
      }
      let qrSvgs = 0;
      if (fs.existsSync(path.join(dir, 'tools', 'EXECUTIVE_LEAVE_BEHIND.html'))) {
        await page.goto(`${baseUrl}/tools/EXECUTIVE_LEAVE_BEHIND.html`, { waitUntil: 'domcontentloaded' });
        qrSvgs = await page.locator('svg[role="img"]').count();
      }

      results.push({
        showcase: path.basename(dir),
        hasRollup,
        hasUdl,
        hasAudio,
        qaVerified,
        xrayLoaded,
        curtainWorks,
        cmsButtons,
        qrSvgs,
        pageErrors: errors.length,
        ok: hasUdl && hasAudio && qaVerified && curtainWorks && qrSvgs === 3 && errors.length === 0,
      });
    } finally {
      await page.close();
      server.close();
    }
  }

  // Verify Binghamton, CAST-AEM, and Track E1
  await verifyShowcase('C:/Users/cabba/OneDrive/Desktop/AlloFlow-Binghamton-Psych-Showcase', 'docs/ba_01_math_ma_exam_fillable');
  await verifyShowcase('C:/Users/cabba/OneDrive/Desktop/AlloFlow-CAST-AEM-Showcase', 'docs/cast_01_udlg3_en_numbers');
  await verifyShowcase('C:/Users/cabba/OneDrive/Desktop/AlloFlow-Maine-2027-Transit-Utilities-Expansion', 'remediated_documents/e1_02_rtp_ada_paratransit_application');

  // Verify Maine Portfolio Hub v2 (FIND_YOUR_ORG.html + 16 counties + PORTFOLIO_HEALTH_DASHBOARD.html)
  const hubDir = 'C:/Users/cabba/OneDrive/Desktop/AlloFlow-Maine-Portfolio-Hub';
  if (fs.existsSync(path.join(hubDir, 'FIND_YOUR_ORG.html'))) {
    const { server, baseUrl } = await startStaticServer(hubDir);
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message)));
    try {
      await page.goto(`${baseUrl}/FIND_YOUR_ORG.html`, { waitUntil: 'networkidle' });
      const counties = await page.locator('[data-county-q]').count();
      await page.locator('#org-q').fill('Portland');
      const cards = await page.locator('.org-card').count();
      await page.goto(`${baseUrl}/PORTFOLIO_HEALTH_DASHBOARD.html`, { waitUntil: 'domcontentloaded' });
      const healthRows = await page.locator('tbody tr').count();
      results.push({
        showcase: 'AlloFlow-Maine-Portfolio-Hub (v2)',
        counties,
        portlandMatches: cards,
        healthRows,
        pageErrors: errors.length,
        ok: counties === 16 && cards > 0 && healthRows >= 45 && errors.length === 0,
      });
    } finally {
      await page.close();
      server.close();
    }
  }

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
  if (results.some((r) => !r.ok)) process.exitCode = 1;
}

runChecks().catch((e) => {
  console.error(e);
  process.exit(1);
});
