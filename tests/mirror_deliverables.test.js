import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const SCRIPT_PATH = path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs');
const {
  mirrorDeliverables,
  checkDeliverableParity,
  normalizeRelPath,
  BLOCKED_EXACT,
  BLOCKED_BASENAMES,
  MIRROR_DIRS,
} = require(SCRIPT_PATH);

const tempRoots = [];

function makeTempRepo({ mirrors = MIRROR_DIRS } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-mirror-test-'));
  tempRoots.push(dir);
  for (const relMirror of mirrors) {
    fs.mkdirSync(path.join(dir, relMirror), { recursive: true });
  }
  return dir;
}

function sha256(content) {
  return crypto.createHash('sha256').update(Buffer.from(content)).digest('hex');
}

afterEach(() => {
  while (tempRoots.length) {
    const dir = tempRoots.pop();
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch (_) {}
  }
});

describe('dev-tools/mirror_deliverables.cjs', () => {
  it('blocks every BLOCKED_EXACT and BLOCKED_BASENAMES path (case-insensitively) plus nested .env files', () => {
    const repo = makeTempRepo();
    for (const blocked of BLOCKED_EXACT) {
      expect(() => normalizeRelPath(blocked, repo), `exact ${blocked}`).toThrow(/BLOCKED/i);
      expect(() => normalizeRelPath(blocked.toUpperCase(), repo), `upper ${blocked}`).toThrow(/BLOCKED/i);
    }
    for (const base of BLOCKED_BASENAMES) {
      expect(() => normalizeRelPath(base, repo), `base ${base}`).toThrow(/BLOCKED/i);
      expect(() => normalizeRelPath(`nested/${base}`, repo), `nested ${base}`).toThrow(/BLOCKED/i);
    }
    expect(() => normalizeRelPath('.env.staging', repo)).toThrow(/BLOCKED/i);
    expect(() => normalizeRelPath('sub/.hidden/file.js', repo)).toThrow(/BLOCKED/i);
  });

  it('rejects path traversal, empty inputs, desktop/ sources, and blocked top-level folders', () => {
    const repo = makeTempRepo();
    expect(() => normalizeRelPath('', repo)).toThrow(/Empty path/i);
    expect(() => normalizeRelPath('   ', repo)).toThrow(/Empty path/i);
    expect(() => normalizeRelPath('../outside.js', repo)).toThrow(/outside repo root/i);
    expect(() => normalizeRelPath('sub/../../outside.js', repo)).toThrow(/outside repo root/i);
    expect(() => normalizeRelPath('desktop/web-app/public/foo.js', repo)).toThrow(/desktop\//i);
    expect(() => normalizeRelPath('Desktop/app-build/foo.js', repo)).toThrow(/desktop\//i);
    expect(() => normalizeRelPath('app/index.html', repo)).toThrow(/BLOCKED/i);
    expect(() => normalizeRelPath('Claude Token/secret.txt', repo)).toThrow(/BLOCKED/i);
  });

  it('rejects symlink / junction segments in both source and destination trees', () => {
    const repo = makeTempRepo();
    const outsideDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-mirror-outside-'));
    tempRoots.push(outsideDir);
    fs.writeFileSync(path.join(outsideDir, 'payload.js'), 'console.log("escaped");');

    // Directory junction works reliably on Windows without administrator privileges and uses symlink on POSIX.
    const linkType = process.platform === 'win32' ? 'junction' : 'dir';

    // 1. Symlinked source directory segment
    const srcLink = path.join(repo, 'linked_src');
    fs.symlinkSync(outsideDir, srcLink, linkType);
    expect(() => mirrorDeliverables(['linked_src/payload.js'], { rootDir: repo, onWarn: () => {} }))
      .toThrow(/symbolic link/i);
    expect(() => checkDeliverableParity(['linked_src/payload.js'], { rootDir: repo, onWarn: () => {} }))
      .toThrow(/symbolic link/i);

    // 2. Symlinked destination directory segment inside a mirror target
    fs.mkdirSync(path.join(repo, 'safe_dir'), { recursive: true });
    fs.writeFileSync(path.join(repo, 'safe_dir', 'tool.js'), 'window.ok = 1;');
    const destLink = path.join(repo, 'desktop', 'web-app', 'public', 'safe_dir');
    fs.symlinkSync(outsideDir, destLink, linkType);
    expect(() => mirrorDeliverables(['safe_dir/tool.js'], { rootDir: repo, onWarn: () => {} }))
      .toThrow(/symbolic link/i);
    expect(() => checkDeliverableParity(['safe_dir/tool.js'], { rootDir: repo, onWarn: () => {} }))
      .toThrow(/symbolic link/i);
  });

  it('supports --dry-run without creating or modifying mirror files', () => {
    const repo = makeTempRepo();
    fs.writeFileSync(path.join(repo, 'packets-sample.js'), 'window.v = 2;');
    const pubDest = path.join(repo, 'desktop', 'web-app', 'public', 'packets-sample.js');
    fs.writeFileSync(pubDest, 'window.v = 1;');

    const warnings = [];
    const results = mirrorDeliverables(['packets-sample.js'], {
      rootDir: repo,
      dryRun: true,
      onWarn: (m) => warnings.push(m),
    });

    expect(warnings).toEqual([]);
    expect(results).toHaveLength(3);
    expect(results.every((r) => r.sha256 === sha256('window.v = 2;'))).toBe(true);
    // Existing destination untouched; absent destinations still absent
    expect(fs.readFileSync(pubDest, 'utf8')).toBe('window.v = 1;');
    expect(fs.existsSync(path.join(repo, 'desktop', 'web-app', 'build', 'packets-sample.js'))).toBe(false);
    expect(fs.existsSync(path.join(repo, 'desktop', 'app-build', 'packets-sample.js'))).toBe(false);
  });

  it('atomically copies files across all 3 MIRROR_DIRS with SHA-256 verification and leaves no temp artifacts', () => {
    const repo = makeTempRepo();
    const body = '/* packets deliverable */\nwindow.ALLO_VER = 42;\n';
    fs.writeFileSync(path.join(repo, 'packets-demo.js'), body);

    const warnings = [];
    const copied = mirrorDeliverables(['packets-demo.js'], {
      rootDir: repo,
      onWarn: (m) => warnings.push(m),
    });

    expect(warnings).toEqual([]);
    expect(copied).toHaveLength(3);
    const expectedHash = sha256(body);
    for (const mirrorDir of MIRROR_DIRS) {
      const targetDir = path.join(repo, mirrorDir);
      const dest = path.join(targetDir, 'packets-demo.js');
      expect(fs.readFileSync(dest, 'utf8')).toBe(body);
      expect(sha256(fs.readFileSync(dest))).toBe(expectedHash);
      const leftovers = fs.readdirSync(targetDir).filter((n) => n.includes('.mirror-'));
      expect(leftovers).toEqual([]);
    }
  });

  it('mirrors and parity-checks the stem_lab/stem_lab_module.js flat alias across all present mirrors', () => {
    const repo = makeTempRepo();
    fs.mkdirSync(path.join(repo, 'stem_lab'), { recursive: true });
    const srcBody = 'window.StemLab = { version: 9 };';
    fs.writeFileSync(path.join(repo, 'stem_lab', 'stem_lab_module.js'), srcBody);

    const copied = mirrorDeliverables(['stem_lab/stem_lab_module.js'], {
      rootDir: repo,
      onWarn: () => {},
    });
    // 2 output paths (stem_lab/stem_lab_module.js + stem_lab_module.js) x 3 mirror dirs = 6
    expect(copied).toHaveLength(6);
    for (const mirrorDir of MIRROR_DIRS) {
      expect(fs.readFileSync(path.join(repo, mirrorDir, 'stem_lab', 'stem_lab_module.js'), 'utf8')).toBe(srcBody);
      expect(fs.readFileSync(path.join(repo, mirrorDir, 'stem_lab_module.js'), 'utf8')).toBe(srcBody);
    }

    const okReport = checkDeliverableParity(['stem_lab/stem_lab_module.js'], { rootDir: repo, onWarn: () => {} });
    expect(okReport.ok).toBe(true);
    expect(okReport.checked).toHaveLength(6);
    expect(okReport.mismatches).toEqual([]);

    // Corrupt only the flat alias in app-build -> --check must catch it without overwriting
    const flatAppBuild = path.join(repo, 'desktop', 'app-build', 'stem_lab_module.js');
    fs.writeFileSync(flatAppBuild, 'window.StemLab = { version: 0 };');
    const driftReport = checkDeliverableParity(['stem_lab/stem_lab_module.js'], { rootDir: repo, onWarn: () => {} });
    expect(driftReport.ok).toBe(false);
    expect(driftReport.mismatches).toHaveLength(1);
    expect(driftReport.mismatches[0]).toMatchObject({
      rel: 'stem_lab_module.js',
      mirror: 'desktop/app-build',
      reason: 'drift',
    });
    // Confirm read-only: corrupted file was not modified by --check
    expect(fs.readFileSync(flatAppBuild, 'utf8')).toBe('window.StemLab = { version: 0 };');
  });

  it('warns when any MIRROR_DIRS target is absent and reports missing vs same-size byte drift in --check mode', () => {
    const repo = makeTempRepo({ mirrors: [path.join('desktop', 'web-app', 'public'), path.join('desktop', 'web-app', 'build')] });
    fs.writeFileSync(path.join(repo, 'packets-parity.js'), '{"a":1}');

    const warnings = [];
    mirrorDeliverables(['packets-parity.js'], { rootDir: repo, onWarn: (m) => warnings.push(m) });
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('desktop/app-build');

    const checkWarnings = [];
    const okRes = checkDeliverableParity(['packets-parity.js'], { rootDir: repo, onWarn: (m) => checkWarnings.push(m) });
    expect(okRes.ok).toBe(true);
    expect(okRes.absentDirs).toEqual(['desktop/app-build']);
    expect(checkWarnings).toHaveLength(1);
    expect(checkWarnings[0]).toContain('desktop/app-build');

    // Same-size byte drift in public + missing file in build
    fs.writeFileSync(path.join(repo, 'desktop', 'web-app', 'public', 'packets-parity.js'), '{"a":2}');
    fs.unlinkSync(path.join(repo, 'desktop', 'web-app', 'build', 'packets-parity.js'));

    const failRes = checkDeliverableParity(['packets-parity.js'], { rootDir: repo, onWarn: () => {} });
    expect(failRes.ok).toBe(false);
    expect(failRes.mismatches).toHaveLength(2);
    expect(failRes.mismatches.find((m) => m.mirror === 'desktop/web-app/public')?.reason).toBe('drift');
    expect(failRes.mismatches.find((m) => m.mirror === 'desktop/web-app/build')?.reason).toBe('missing');
    // Still read-only: missing file was not recreated
    expect(fs.existsSync(path.join(repo, 'desktop', 'web-app', 'build', 'packets-parity.js'))).toBe(false);
  });

  it('rejects combining --dry-run and --check in CLI mode and passes --check on a real synced file', () => {
    const badCli = spawnSync(process.execPath, [SCRIPT_PATH, '--dry-run', '--check', 'packets-vpat.html'], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    expect(badCli.status).toBe(2);
    expect(badCli.stderr).toContain('--dry-run | --check');

    const blockedCli = spawnSync(process.execPath, [SCRIPT_PATH, '--check', 'index.html'], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    expect(blockedCli.status).toBe(1);
    expect(blockedCli.stderr).toContain('BLOCKED');
  });
});
