#!/usr/bin/env node
'use strict';

/**
 * Offline WCAG 2.2 AA axe-core auditor for static AlloFlow review_kits/ hub HTML pages.
 * Zero network egress: serves local kit files strictly from 127.0.0.1 ephemeral port
 * and aborts every external request via Playwright context.route().
 *
 * Usage:
 *   node dev-tools/audit_hub_axe.cjs [--kit <name>] [--json] [--mobile]
 *   --mobile checks a 320px viewport and flags wrapped amounts in data cells.
 *
 * Exit codes:
 *   0 — zero concrete axe-core violations across all audited hub pages
 *   1 — axe-core violations or a requested mobile layout check failed
 *   2 — missing dependency, invalid kit, or runtime failure
 */

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const REPO_ROOT = path.resolve(__dirname, '..');
const KITS_ROOT = path.join(REPO_ROOT, 'review_kits');
const AXE_VENDOR_PATH = path.join(REPO_ROOT, 'desktop', 'mcp', 'vendor', 'axe.min.js');
const HUB_TARGETS = [
  '00_START_HERE.html',
  'index.html',
  'BEFORE_AFTER_DEMO.html',
  'REQUEST_ACCESSIBLE_COPY.html',
  'caregiver.html',
  'caregiver-pilot.html',
  'caregiver-field-guide.html',
  'facility-practice.html',
  'chart-review.html',
  'remediated_documents/cutler_disability_doc1/01_ACCESSIBLE_HTML_PREFERRED.html',
  'remediated_documents/cutler_disability_doc1/03_VALIDATION_SUMMARY.html',
  'executive_analytics.html',
  'all_documents_index.html',
];
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
  '.brf': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

function isInsideDir(rootReal, candidate) {
  try {
    const resolved = fs.realpathSync(candidate);
    const norm = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
    const r = norm(rootReal);
    const c = norm(resolved);
    const sep = r.endsWith(path.sep) ? '' : path.sep;
    return c === r || c.startsWith(r + sep);
  } catch (_) {
    return false;
  }
}

function startStaticLoopbackServer(rootDir) {
  const rootReal = fs.realpathSync(rootDir);
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
        let relPath = decodeURIComponent(reqUrl.pathname || '/').replace(/^\/+/, '');
        if (!relPath) relPath = 'index.html';
        if (/(?:^|[/\\])\.\.(?:[/\\]|$)/.test(relPath) || relPath.includes('\0')) {
          res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
          res.end('Forbidden');
          return;
        }
        const full = path.join(rootReal, relPath);
        if (!isInsideDir(rootReal, full)) {
          res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
          res.end('Forbidden');
          return;
        }
        const st = fs.lstatSync(full);
        if (st.isSymbolicLink() || !st.isFile()) {
          res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
          res.end('Not found');
          return;
        }
        const ext = path.extname(full).toLowerCase();
        res.writeHead(200, {
          'content-type': MIME_TYPES[ext] || 'application/octet-stream',
          'x-content-type-options': 'nosniff',
        });
        fs.createReadStream(full).pipe(res);
      } catch (_) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Not found');
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port, origin: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function collectKitTargets(filterKit) {
  if (!fs.existsSync(KITS_ROOT)) throw new Error('review_kits/ directory not found');
  const kitNames = fs.readdirSync(KITS_ROOT)
    .filter((name) => {
      if (filterKit && name !== filterKit) return false;
      const p = path.join(KITS_ROOT, name);
      try {
        const st = fs.lstatSync(p);
        return st.isDirectory() && !st.isSymbolicLink();
      } catch (_) {
        return false;
      }
    })
    .sort();
  if (filterKit && !kitNames.length) {
    throw new Error(`Kit not found: ${filterKit}`);
  }
  const items = [];
  for (const kit of kitNames) {
    const kitDir = path.join(KITS_ROOT, kit);
    const pages = [];
    for (const file of HUB_TARGETS) {
      const full = path.join(kitDir, file);
      if (!fs.existsSync(full)) continue;
      const st = fs.lstatSync(full);
      if (st.isSymbolicLink() || !st.isFile()) continue;
      pages.push(file);
    }
    if (pages.length) items.push({ kit, kitDir, pages });
  }
  return items;
}

async function runAudit(opts = {}) {
  const filterKit = opts.kit ? path.basename(opts.kit) : null;
  if (!fs.existsSync(AXE_VENDOR_PATH)) {
    throw new Error(`Vendored axe-core not found at ${AXE_VENDOR_PATH}`);
  }
  const axeSource = fs.readFileSync(AXE_VENDOR_PATH, 'utf8');
  const { chromium } = require('playwright');
  const kitTargets = collectKitTargets(filterKit);
  const results = [];
  let totalViolations = 0;
  let totalIncomplete = 0;
  let totalPasses = 0;
  let totalBlockedRequests = 0;
  let mobileIssues = 0;
  const viewport = { width: opts.mobile ? 320 : 1280, height: 800 };

  const browser = await chromium.launch({ headless: true });
  try {
    for (const entry of kitTargets) {
      const { server, origin } = await startStaticLoopbackServer(entry.kitDir);
      const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
      let blockedInKit = 0;
      await context.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith(`${origin}/`) || url === 'about:blank' || url.startsWith('data:') || url.startsWith('blob:')) {
          return route.continue();
        }
        blockedInKit++;
        return route.abort('blockedbyclient');
      });

      try {
        for (const file of entry.pages) {
          const page = await context.newPage();
          const consoleErrors = [];
          page.on('pageerror', (err) => consoleErrors.push(String(err.message || err)));
          try {
            const t0 = Date.now();
            const url = `${origin}/${file.split('/').map(encodeURIComponent).join('/')}`;
            await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
            const cspMeta = await page.evaluate(() => {
              const el = document.querySelector('meta[http-equiv="Content-Security-Policy" i]');
              return el ? el.getAttribute('content') : null;
            });
            // Let the page enforce its own policy, including any pinned script.
            // Inject the local accessibility engine through Playwright's evaluation context.
            await page.evaluate(axeSource);
            const largeText = opts.mobile && file === 'caregiver.html';
            if (largeText) {
              const toggle = page.getByRole('button', { name: 'Large text' });
              await toggle.click({ timeout: 5000 });
              if (await toggle.getAttribute('aria-pressed') !== 'true') throw new Error('Large text did not activate');
            }
            const layout = opts.mobile ? await page.evaluate(() => {
              const overflowPx = Math.max(0, document.documentElement.scrollWidth - innerWidth);
              // A table can fit the viewport while the last digit wraps to another line.
              const amounts = Array.from(document.querySelectorAll('td')).filter(cell =>
                cell.getClientRects().length && /^\$[\d,]+(?:\.\d+)?$/.test(cell.textContent.trim()));
              const wrappedAmounts = amounts.filter(cell => {
                const range = document.createRange();
                range.selectNodeContents(cell);
                const boxes = Array.from(range.getClientRects()).filter(rect => rect.width > 0);
                return boxes.some(rect => rect.top >= boxes[0].bottom);
              }).length;
              return { overflowPx, amountsChecked: amounts.length, wrappedAmounts };
            }) : null;
            if (layout && (layout.overflowPx || layout.wrappedAmounts)) mobileIssues++;
            const hasAxe = await page.evaluate(() => Boolean(window.axe && typeof window.axe.run === 'function'));
            if (!hasAxe) {
              throw new Error(`axe-core failed to initialize on ${entry.kit}/${file}`);
            }
            const axeRes = await page.evaluate(async (tags) => {
              return window.axe.run(document, { iframes: false, runOnly: { type: 'tag', values: tags } });
            }, WCAG_TAGS);
            const violations = (axeRes.violations || []).map((v) => ({
              id: v.id,
              impact: v.impact || null,
              help: v.help,
              helpUrl: v.helpUrl,
              nodesCount: (v.nodes || []).length,
              sampleTargets: (v.nodes || []).slice(0, 3).map((n) => (n.target || []).join(' ')),
            }));
            const passesCount = (axeRes.passes || []).length;
            const incompleteCount = (axeRes.incomplete || []).length;
            totalViolations += violations.length;
            totalIncomplete += incompleteCount;
            totalPasses += passesCount;
            results.push({
              kit: entry.kit,
              file,
              cspMeta,
              ...(layout ? { layout: { ...layout, largeText } } : {}),
              durationMs: Date.now() - t0,
              violationsCount: violations.length,
              passesCount,
              incompleteCount,
              violations,
              consoleErrorsCount: consoleErrors.length,
              ...(consoleErrors.length ? { consoleErrors: consoleErrors.slice(0, 5) } : {}),
            });
          } finally {
            await page.close();
          }
        }
      } finally {
        totalBlockedRequests += blockedInKit;
        await context.close();
        if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
        await new Promise((r) => server.close(r));
      }
    }
  } finally {
    await browser.close();
  }

  return {
    schema: 'alloflow.hub_axe_audit.v1',
    tags: WCAG_TAGS,
    kitsAudited: kitTargets.length,
    pagesAudited: results.length,
    totalViolations,
    totalPasses,
    totalIncomplete,
    totalBlockedRequests,
    viewport,
    mobileIssues,
    note: 'Automated axe-core pre-screen only (zero network egress). Human assistive-technology review remains required.',
    results,
  };
}

function main() {
  const args = process.argv.slice(2);
  let kit = null;
  let asJson = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--json') asJson = true;
    else if (args[i] === '--kit' && args[i + 1]) kit = args[++i];
  }
  runAudit({ kit, mobile: args.includes('--mobile') })
    .then((report) => {
      if (asJson) {
        process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
      } else {
        console.log(`Hub axe-core audit (${report.tags.join(', ')}): ${report.pagesAudited} page(s) across ${report.kitsAudited} kit(s) | violations=${report.totalViolations}, incomplete=${report.totalIncomplete}, passes=${report.totalPasses}, blockedExternal=${report.totalBlockedRequests}`);
        for (const r of report.results) {
          console.log(`  - ${r.kit}/${r.file}: violations=${r.violationsCount}, incomplete=${r.incompleteCount}, passes=${r.passesCount}`);
          if (r.layout) console.log(`      320px overflow=${r.layout.overflowPx}px, wrapped amounts=${r.layout.wrappedAmounts}/${r.layout.amountsChecked}, large text=${r.layout.largeText}`);
          for (const v of r.violations) {
            console.log(`      [${v.impact || 'unknown'}] ${v.id} (${v.nodesCount} node(s)): ${v.help}`);
          }
        }
      }
      if (report.totalViolations > 0 || report.mobileIssues > 0) process.exitCode = 1;
    })
    .catch((err) => {
      console.error(`audit_hub_axe error: ${err && err.message ? err.message : err}`);
      process.exit(2);
    });
}

if (require.main === module) {
  main();
} else {
  module.exports = { runAudit, collectKitTargets, startStaticLoopbackServer, HUB_TARGETS, WCAG_TAGS };
}
