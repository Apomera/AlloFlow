/**
 * Wave 29 — Tracked dev-tools Showcase CLIs Tests.
 *
 * Covers pass and fail-closed behavior for:
 *   - dev-tools/validate_showcase_package.cjs (all 8 pre-deploy gates + FPAE read-only CLI check)
 *   - dev-tools/rescore_multilingual_fidelity.cjs (active vs archived, chrome stripping, CLI exit codes)
 */
import { describe, it, expect } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const VALIDATE_CLI = path.join(REPO_ROOT, 'dev-tools', 'validate_showcase_package.cjs');
const RESCORE_CLI = path.join(REPO_ROOT, 'dev-tools', 'rescore_multilingual_fidelity.cjs');
const FPAE_DIR = 'C:\\Users\\cabba\\OneDrive\\Desktop\\AlloFlow-FPAE-Evidence-Package';

const { validateShowcasePackage } = require(VALIDATE_CLI);
const { rescoreMultilingualDir } = require(RESCORE_CLI);

function withTempDir(prefix, fn) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  try {
    return fn(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function writeCleanShowcase(dir) {
  const hub = [
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="robots" content="noindex, nofollow"><title>Demo Hub</title></head><body>',
    '<main><p>Draft pre-screen only; not ADA Title II compliant and not WCAG 2.1 AA certified without human review.</p>',
    '<a href="docs/sample.html">Sample Doc</a></main></body></html>',
  ].join('\n');
  fs.writeFileSync(path.join(dir, 'index.html'), hub, 'utf8');
  fs.writeFileSync(path.join(dir, '00_START_HERE.html'), hub, 'utf8');
  fs.writeFileSync(path.join(dir, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'sample.html'), '<!DOCTYPE html><html lang="en"><head><title>Sample</title></head><body><p>Hello world.</p></body></html>', 'utf8');
  fs.writeFileSync(path.join(dir, 'manifest.csv'), 'DocSlug,Title,Score\nsample,"Safe, Title",-12\n', 'utf8');
}

describe('Wave 29 dev-tools showcase CLIs', () => {
  it('contains zero hardcoded local C:\\Users paths in either tracked CLI', () => {
    for (const cliPath of [VALIDATE_CLI, RESCORE_CLI]) {
      const src = fs.readFileSync(cliPath, 'utf8');
      expect(src).not.toMatch(/[A-Za-z]:[\\/]+Users[\\/]+/i);
      expect(src).not.toMatch(/\/Users\/[A-Za-z0-9._-]+\//);
    }
  });

  it('validate_showcase_package.cjs passes a clean fixture and catches all 8 fail-closed defects', () => {
    withTempDir('w29-val-pass-', (dir) => {
      writeCleanShowcase(dir);
      const rep = validateShowcasePackage({ dir });
      expect(rep.ok).toBe(true);
      expect(rep.blockers).toEqual([]);
      expect(rep.checks.entryHtmlParity.pass).toBe(true);
      expect(rep.checks.headers.pass).toBe(true);
      expect(rep.checks.robotsTxt.pass).toBe(true);
      expect(rep.checks.fileSizeLimit.pass).toBe(true);
      expect(rep.checks.rootHubLinks.pass).toBe(true);
      expect(rep.checks.hostPathLeaks.pass).toBe(true);
      expect(rep.checks.certificationClaims.pass).toBe(true);
      expect(rep.checks.csvFormulaSafety.pass).toBe(true);
    });

    withTempDir('w29-val-fail-', (dir) => {
      writeCleanShowcase(dir);
      // (a) entry mismatch
      fs.writeFileSync(path.join(dir, 'index.html'), '<html><body>Mismatch</body></html>', 'utf8');
      // (b) missing nosniff
      fs.writeFileSync(path.join(dir, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n', 'utf8');
      // (c) missing Disallow: /
      fs.writeFileSync(path.join(dir, 'robots.txt'), 'User-agent: *\nAllow: /\n', 'utf8');
      // (d) oversized file via custom cap
      fs.writeFileSync(path.join(dir, 'big.bin'), Buffer.alloc(2048));
      // (e) broken relative link
      fs.writeFileSync(path.join(dir, '00_START_HERE.html'), '<a href="missing.html">Broken</a>', 'utf8');
      // (f) host path leak + (g) premature cert claim
      fs.writeFileSync(
        path.join(dir, 'docs', 'sample.html'),
        '<html><body><p>Leaked C:\\Users\\someone\\secret.txt — this PDF is ADA Title II compliant and PDF/UA certified.</p></body></html>',
        'utf8',
      );
      // (h) unsafe CSV formula cell
      fs.writeFileSync(path.join(dir, 'manifest.csv'), 'DocSlug,Note\nbad,=CMD|\' /C calc\'!A0\n', 'utf8');

      const rep = validateShowcasePackage({ dir, maxFileBytes: 1024 });
      expect(rep.ok).toBe(false);
      expect(rep.checks.entryHtmlParity.pass).toBe(false);
      expect(rep.checks.headers.pass).toBe(false);
      expect(rep.checks.robotsTxt.pass).toBe(false);
      expect(rep.checks.fileSizeLimit.pass).toBe(false);
      expect(rep.checks.rootHubLinks.pass).toBe(false);
      expect(rep.checks.hostPathLeaks.pass).toBe(false);
      expect(rep.checks.certificationClaims.pass).toBe(false);
      expect(rep.checks.csvFormulaSafety.pass).toBe(false);
      expect(rep.blockers.length).toBeGreaterThanOrEqual(8);
    });
  });

  it('supports --help and validates the real AlloFlow-FPAE-Evidence-Package read-only with 0 blockers', () => {
    const valHelp = execFileSync(process.execPath, [VALIDATE_CLI, '--help'], { encoding: 'utf8' });
    expect(valHelp).toMatch(/--dir <showcase-dir>/);
    const resHelp = execFileSync(process.execPath, [RESCORE_CLI, '--help'], { encoding: 'utf8' });
    expect(resHelp).toMatch(/--fail-on-active-error/);

    if (fs.existsSync(FPAE_DIR)) {
      const raw = execFileSync(process.execPath, [VALIDATE_CLI, '--dir', FPAE_DIR, '--json'], { encoding: 'utf8' });
      const report = JSON.parse(raw);
      expect(report.ok).toBe(true);
      expect(report.blockers).toEqual([]);
      expect(report.checks.entryHtmlParity.pass).toBe(true);
      expect(report.checks.headers.pass).toBe(true);
      expect(report.checks.robotsTxt.pass).toBe(true);
      expect(report.checks.fileSizeLimit.pass).toBe(true);
      expect(report.checks.rootHubLinks.pass).toBe(true);
      expect(report.checks.hostPathLeaks.pass).toBe(true);
      expect(report.checks.certificationClaims.pass).toBe(true);
      expect(report.checks.csvFormulaSafety.pass).toBe(true);
    }
  });

  it('rescore_multilingual_fidelity.cjs separates active vs archived editions and strips injected chrome', () => {
    withTempDir('w29-ml-', (dir) => {
      const activeDir = path.join(dir, 'multilingual', '01_active_notice');
      const archDir = path.join(dir, 'multilingual', '99_old_notice');
      fs.mkdirSync(activeDir, { recursive: true });
      fs.mkdirSync(archDir, { recursive: true });

      const enHtml = [
        '<!DOCTYPE html><html lang="en"><body>',
        '<nav data-allo-lang-switcher="1"><a href="accessible_es.html">999</a></nav>',
        '<main><h1>School Notice 2026</h1><p>Open from 8:00 AM to 3:00 PM on October 15, 2026.</p></main>',
        '</body></html>',
      ].join('\n');

      const esPass = [
        '<!DOCTYPE html><html lang="es"><body>',
        '<nav data-allo-lang-switcher="1"><a href="accessible_en.html">English</a></nav>',
        '<main><h1>Aviso Escolar 2026</h1><p>Abierto de 8:00 a 3:00 el 15 de octubre de 2026.</p></main>',
        '</body></html>',
      ].join('\n');

      const esArchFail = [
        '<!DOCTYPE html><html lang="es"><body>',
        '<div data-allo-archive-exempt="1"><p>Archive copy.</p></div>',
        '<main><h1>Aviso Anterior</h1><p>Abierto en octubre.</p></main>',
        '</body></html>',
      ].join('\n');

      fs.writeFileSync(path.join(activeDir, 'accessible_en.html'), enHtml, 'utf8');
      fs.writeFileSync(path.join(activeDir, 'accessible_es.html'), esPass, 'utf8');

      fs.writeFileSync(path.join(archDir, 'accessible_en.html'), enHtml, 'utf8');
      fs.writeFileSync(path.join(archDir, 'accessible_es.html'), esArchFail, 'utf8');

      // Archived failure should NOT trigger --fail-on-active-error.
      const passRes = spawnSync(
        process.execPath,
        [RESCORE_CLI, '--dir', dir, '--archived-prefixes', '99_', '--fail-on-active-error', '--json'],
        { encoding: 'utf8' },
      );
      expect(passRes.status).toBe(0);
      const passJson = JSON.parse(passRes.stdout);
      expect(passJson.totalMlDocs).toBe(2);
      expect(passJson.activeFailed).toBe(0);
      expect(passJson.activeFailDocsCount).toBe(0);
      expect(passJson.archivedFailed).toBe(1);
      expect(passJson.archivedFailDocsCount).toBe(1);
      expect(passJson.activePassed).toBe(1);

      // Active numeric-fidelity failure MUST exit 1 with --fail-on-active-error.
      fs.writeFileSync(
        path.join(activeDir, 'accessible_es.html'),
        '<!DOCTYPE html><html lang="es"><body><main><h1>Aviso</h1><p>Sin fechas.</p></main></body></html>',
        'utf8',
      );
      const failRes = spawnSync(
        process.execPath,
        [RESCORE_CLI, '--dir', dir, '--fail-on-active-error', '--json'],
        { encoding: 'utf8' },
      );
      expect(failRes.status).toBe(1);
      const failJson = JSON.parse(failRes.stdout);
      expect(failJson.activeFailed).toBe(1);
      expect(failJson.activeFailDocsCount).toBe(1);

      // Programmatic call agrees.
      const prog = rescoreMultilingualDir({ dir, archivedPrefixes: ['99_'] });
      expect(prog.activeFailed).toBe(1);
      expect(prog.archivedFailed).toBe(1);
    });
  });
});
