// Remediation-only edition smoke (2026-08-04) — first coverage for ?mode=remediation.
//
// The desktop "Document remediation only" edition serves the normal app bundle
// with ?mode=remediation (AlloFlowANTI.txt "Focused remediation mode"): skip
// onboarding, boot straight into the batch remediation screen, and NEVER expose
// the full app — a lock-in effect re-asserts the remediation screen if anything
// closes it. Serve the same /app/ path as the desktop runtime. A separate
// candidate build can be exercised before the normal package is replaced.
import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import * as http from 'http';

const candidate = process.env.ALLOFLOW_REMEDIATION_APP_BUILD;
const APP_BUILD = candidate ? path.resolve(candidate) : path.resolve(__dirname, '../../desktop/app-build');

const MIME: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm', '.txt': 'text/plain', '.mp3': 'audio/mpeg',
  '.mjs': 'text/javascript', '.woff2': 'font/woff2',
};

let server: http.Server;
let baseUrl = '';

test.beforeAll(async () => {
  test.skip(!candidate && !fs.existsSync(path.join(APP_BUILD, 'index.html')),
    'desktop/app-build not built (run desktop web:build)');
  const root = fs.realpathSync(APP_BUILD);
  for (const name of ['index.html', 'sw.js', 'asset-manifest.json']) {
    expect(fs.statSync(path.join(root, name)).isFile(), name).toBe(true);
  }
  server = http.createServer((req, res) => {
    const missing = () => { res.writeHead(404); res.end(); };
    if (req.method !== 'GET' || req.headers.host !== new URL(baseUrl).host) return missing();
    let pathname: string;
    try { pathname = decodeURIComponent(new URL(req.url || '/', baseUrl).pathname); }
    catch { return missing(); }
    if (!pathname.startsWith('/app/')) return missing();
    const relative = pathname.slice('/app/'.length) || 'index.html';
    if (relative.split('/').some(segment => !segment || segment.startsWith('.') || /[:\\\0]/.test(segment))) return missing();
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep)) return missing();
    // A missing module must never receive a 200 response containing the shell.
    fs.realpath(file, (err, actual) => {
      if (err || !actual.startsWith(root + path.sep)) return missing();
      fs.readFile(actual, (error, data) => {
        if (error) return missing();
        const ext = path.extname(actual);
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream',
          'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600' });
        res.end(data);
      });
    });
  });
  await new Promise<void>((resolve, reject) => server.on('error', reject).listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('Missing loopback address');
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.afterAll(async () => {
  if (server) await new Promise<void>(resolve => {
    server.close(() => resolve());
    server.closeAllConnections();
  });
});

test.beforeEach(async ({ context }) => {
  await context.route('**/*', route => new URL(route.request().url()).origin === baseUrl
    ? route.continue() : route.abort());
});

test('boots straight into the locked remediation screen and never exposes the full app', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto(`${baseUrl}/app/?mode=remediation`, { waitUntil: 'domcontentloaded' });
  // The local modules load and the batch screen mounts without any
  // launcher/role/wizard interaction.
  await page.waitForSelector('body.allo-remediation-only', { timeout: 90000 });

  // 1) No onboarding surfaces: the landing "Choose Your Learning Pathway" and the
  //    role picker must not be shown.
  await expect(page.locator('text=CHOOSE YOUR LEARNING PATHWAY')).toHaveCount(0);
  await expect(page.locator('text=How will you be using the app today?')).toHaveCount(0);

  // 2) The remediation surface is present (batch screen inside the audit dialog).
  const dialog = page.locator('[aria-label="PDF Accessibility Audit"]');
  await expect(dialog).toBeVisible({ timeout: 60000 });

  // 3) Lock-in: attempting to close (Escape) re-asserts the remediation screen
  //    rather than dropping to the full app.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1500);
  await expect(page.locator('body.allo-remediation-only')).toHaveCount(1);
  await expect(dialog).toBeVisible({ timeout: 15000 });
});

test('loads the signed-reading review and keeps help, storage and deferred modules working after reload', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 320, height: 640 });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' && /integrity|invalid digest/i.test(message.text())) errors.push(message.text());
  });
  const dialog = page.locator('[role="dialog"].pdf-workspace');
  const storage = dialog.locator('#pdf-work-storage');
  const help = dialog.locator('.pdf-workspace-help');
  const url = `${baseUrl}/app/?mode=remediation`;
  for (const phase of ['cold', 'reload', 'offline']) {
    if (phase === 'offline') await page.context().setOffline(true);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await expect(storage).toBeVisible({ timeout: 30000 });
    if (phase === 'cold') {
      await storage.selectOption('tab');
      const heading = dialog.locator('.pdf-workspace-identity h2');
      await expect(heading).toBeVisible();
      expect(await heading.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      expect(await storage.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      await dialog.locator('.pdf-workspace-log-button').first().focus();
      await page.keyboard.press('Tab');
      await expect(help).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(help).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Escape');
      await expect(help).toHaveAttribute('aria-pressed', 'false');
      await expect(storage).toBeVisible();
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 30000 });
    }
    await expect(storage).toHaveValue('tab');
    const state = await page.evaluate(async () => {
      const app = window as any;
      const modules = [];
      for (const name of ['__alloEnsureDocPipeline', '__alloEnsurePdfRemediation', '__alloEnsurePdfTagging']) {
        modules.push(typeof await app[name]());
      }
      const pipeline = app.AlloModules.createDocPipeline({});
      const source = 'Sunrise -5 degrees. Midday 3 degrees.';
      return {
        modules, unchanged: pipeline.numericFidelityLosses(source, source),
        moved: pipeline.numericFidelityLosses(source, 'Sunrise 5 degrees. Midday -3 degrees.'),
        controlled: !!navigator.serviceWorker.controller,
        tabOnly: app.__alloRemediationStorage.sessionOnly(),
      };
    });
    expect(state, phase).toEqual({ modules: ['function', 'function', 'function'],
      unchanged: [], moved: ['-5', '3'], controlled: true, tabOnly: true });
    expect(errors, phase).toEqual([]);
  }
});
