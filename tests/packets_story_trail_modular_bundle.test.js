import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const SCRIPT = path.join(ROOT, 'dev-tools', 'build_story_trail_bundle.cjs');
const BUNDLE = path.join(ROOT, 'packets_story_trail.js');
const SRC_DIR = path.join(ROOT, 'src', 'story_trail');
const require = createRequire(import.meta.url);
const bundler = require('../dev-tools/build_story_trail_bundle.cjs');

function sha256Buf(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function makeTempSandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'st-modular-bundle-'));
  const tmpBundle = path.join(dir, 'packets_story_trail.js');
  const tmpSrc = path.join(dir, 'src_story_trail');
  fs.copyFileSync(BUNDLE, tmpBundle);
  fs.mkdirSync(tmpSrc, { recursive: true });
  for (const name of fs.readdirSync(SRC_DIR)) {
    fs.copyFileSync(path.join(SRC_DIR, name), path.join(tmpSrc, name));
  }
  return {
    dir,
    tmpBundle,
    tmpSrc,
    cleanup() {
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

describe('Story Trail Stage B byte-identical modular source bundle', () => {
  it('ships 6 non-empty source modules with a valid manifest covering packets_story_trail.js contiguously', () => {
    const manifestPath = path.join(SRC_DIR, 'manifest.json');
    expect(fs.existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expect(manifest.version).toBe(1);
    expect(Array.isArray(manifest.modules)).toBe(true);
    expect(manifest.modules.length).toBe(6);

    const bundleBuf = fs.readFileSync(BUNDLE);
    expect(manifest.bundleSha256).toBe(sha256Buf(bundleBuf));
    expect(manifest.bundleBytes).toBe(bundleBuf.length);

    let expectedStart = 1;
    let totalBytes = 0;
    const chunks = [];
    for (const mod of manifest.modules) {
      const modPath = path.join(SRC_DIR, mod.file);
      expect(fs.existsSync(modPath), `missing module ${mod.file}`).toBe(true);
      const buf = fs.readFileSync(modPath);
      expect(buf.length, `empty module ${mod.file}`).toBeGreaterThan(0);
      expect(mod.bytes).toBe(buf.length);
      expect(mod.sha256).toBe(sha256Buf(buf));
      expect(mod.startLine).toBe(expectedStart);
      expect(mod.endLine).toBe(mod.startLine + mod.lines - 1);
      expectedStart = mod.endLine + 1;
      totalBytes += buf.length;
      chunks.push(buf);
    }

    expect(totalBytes).toBe(bundleBuf.length);
    expect(expectedStart - 1).toBe(manifest.bundleLines);
    expect(Buffer.concat(chunks).equals(bundleBuf)).toBe(true);
  });

  it('passes `build_story_trail_bundle.cjs --check` byte-identically against packets_story_trail.js', () => {
    const out = execFileSync(process.execPath, [SCRIPT, '--check'], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    expect(out).toContain('CHECK OK:');
    expect(out).toContain('6 modules concatenate byte-identically');
    const check = bundler.checkBundle({ bundlePath: BUNDLE, srcDir: SRC_DIR });
    expect(check.ok).toBe(true);
    expect(check.bundleSha256).toBe(sha256Buf(fs.readFileSync(BUNDLE)));
  });

  it('detects drift cleanly on a temp copy when either a module or the bundle is modified', () => {
    const sb = makeTempSandbox();
    try {
      // 1) Modify a source module -> --check must fail with clear diff hint
      const mod6 = path.join(sb.tmpSrc, '06_mount_views_exports.js');
      fs.appendFileSync(mod6, '// simulated source drift\n', 'utf8');
      const resMod = spawnSync(
        process.execPath,
        [SCRIPT, '--check', '--bundle', sb.tmpBundle, '--src', sb.tmpSrc],
        { cwd: ROOT, encoding: 'utf8' }
      );
      expect(resMod.status).toBe(1);
      expect(resMod.stderr).toContain('CHECK FAILED:');
      expect(resMod.stderr).toContain('06_mount_views_exports.js');
      expect(resMod.stderr).toContain('Hint:');

      // Restore module, then edit bundle directly -> --check must detect direct bundle edit
      fs.copyFileSync(path.join(SRC_DIR, '06_mount_views_exports.js'), mod6);
      fs.appendFileSync(sb.tmpBundle, '// simulated direct bundle edit\n', 'utf8');
      const resBundle = spawnSync(
        process.execPath,
        [SCRIPT, '--check', '--bundle', sb.tmpBundle, '--src', sb.tmpSrc],
        { cwd: ROOT, encoding: 'utf8' }
      );
      expect(resBundle.status).toBe(1);
      expect(resBundle.stderr).toContain('CHECK FAILED:');
      expect(resBundle.stderr).toContain('--sync-from-bundle');
    } finally {
      sb.cleanup();
    }
  });

  it('refuses to overwrite direct bundle edits unless --force is passed, and supports --sync-from-bundle', () => {
    const sb = makeTempSandbox();
    try {
      // Simulate direct agent edit to bundle (inside module 6)
      const directMarker = '// direct edit preserved check\n';
      fs.appendFileSync(sb.tmpBundle, directMarker, 'utf8');
      const editedBundleBuf = fs.readFileSync(sb.tmpBundle);
      const editedSha = sha256Buf(editedBundleBuf);

      // Default build MUST refuse and leave bundle untouched
      const refused = spawnSync(
        process.execPath,
        [SCRIPT, '--bundle', sb.tmpBundle, '--src', sb.tmpSrc],
        { cwd: ROOT, encoding: 'utf8' }
      );
      expect(refused.status).toBe(1);
      expect(refused.stderr).toContain('BUILD REFUSED:');
      expect(refused.stderr).toContain('--force');
      expect(sha256Buf(fs.readFileSync(sb.tmpBundle))).toBe(editedSha);

      // --sync-from-bundle pulls direct bundle edit cleanly into src/ and restores --check parity
      const synced = spawnSync(
        process.execPath,
        [SCRIPT, '--sync-from-bundle', '--bundle', sb.tmpBundle, '--src', sb.tmpSrc],
        { cwd: ROOT, encoding: 'utf8' }
      );
      expect(synced.status).toBe(0);
      expect(synced.stdout).toContain('SYNC OK:');
      expect(fs.readFileSync(path.join(sb.tmpSrc, '06_mount_views_exports.js'), 'utf8')).toContain(directMarker);

      const postSyncCheck = spawnSync(
        process.execPath,
        [SCRIPT, '--check', '--bundle', sb.tmpBundle, '--src', sb.tmpSrc],
        { cwd: ROOT, encoding: 'utf8' }
      );
      expect(postSyncCheck.status).toBe(0);

      // Modify bundle again and verify --force intentionally overwrites from src/
      fs.appendFileSync(sb.tmpBundle, '// ephemeral overwrite target\n', 'utf8');
      const forced = spawnSync(
        process.execPath,
        [SCRIPT, '--force', '--bundle', sb.tmpBundle, '--src', sb.tmpSrc],
        { cwd: ROOT, encoding: 'utf8' }
      );
      expect(forced.status).toBe(0);
      expect(forced.stdout).toContain('BUILD OK:');
      expect(sha256Buf(fs.readFileSync(sb.tmpBundle))).toBe(editedSha);
    } finally {
      sb.cleanup();
    }
  });
});
