import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path, { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const root = resolve(import.meta.dirname, '..');
const builderPath = resolve(root, 'dev-tools/build_test_prep_pack_manifest.cjs');
const manifestPath = resolve(root, 'test_prep/pack_manifest.json');
const deployManifestPath = resolve(root, 'desktop/web-app/public/test_prep/pack_manifest.json');
const qaPath = resolve(root, 'test_prep/ap_psychology_pilot_qa.json');
const deployQaPath = resolve(root, 'desktop/web-app/public/test_prep/ap_psychology_pilot_qa.json');
const apBiologyQaPath = resolve(root, 'test_prep/ap_biology_foundation_pilot_qa.json');
const deployApBiologyQaPath = resolve(root, 'desktop/web-app/public/test_prep/ap_biology_foundation_pilot_qa.json');
const epppLibraryDeployPath = resolve(root, 'desktop/web-app/public/test_prep/eppp_learning_library.json');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

// The first test runs the FULL rebuild in place: about 45 builders write into test_prep/. That
// is fine in CI, where the checkout is thrown away. In a working tree it is not: on 2026-11-29
// the rebuild threw partway and this test left 14 AP bank files without their rationales, with
// nothing but `git status` to show it, in a tree other sessions were editing. So it runs only
// in CI, or when someone asks for it with ALLOFLOW_RUN_BANK_REBUILD_TEST=1 in a checkout they
// can afford to rewrite.
const mayRebuildInPlace = Boolean(process.env.CI) || process.env.ALLOFLOW_RUN_BANK_REBUILD_TEST === '1';

describe('Test Prep manifest-bound AP QA pipeline', () => {
  it.skipIf(!mayRebuildInPlace)('regenerates byte-stable QA before binding its final deploy digest', () => {
    const beforeManifest = fs.readFileSync(manifestPath);
    const beforeQa = fs.readFileSync(qaPath);
    const beforeApBiologyQa = fs.readFileSync(apBiologyQaPath);
    const beforeMtimes = new Map(
      [manifestPath, deployManifestPath, epppLibraryDeployPath, deployApBiologyQaPath]
        .map((filePath) => [filePath, fs.statSync(filePath).mtimeMs]),
    );
    const result = spawnSync(process.execPath, [builderPath], {
      cwd: root,
      encoding: 'utf8',
    });

    expect(result.status, result.stderr || result.stdout).toBe(0);
    expect(result.stdout).toContain('release remains blocked by 8 independent/human gates');
    expect(result.stdout).toContain('AP Biology foundation QA pass');
    expect(fs.readFileSync(manifestPath).equals(beforeManifest)).toBe(true);
    expect(fs.readFileSync(qaPath).equals(beforeQa)).toBe(true);
    expect(fs.readFileSync(apBiologyQaPath).equals(beforeApBiologyQa)).toBe(true);
    expect(fs.readFileSync(deployManifestPath).equals(beforeManifest)).toBe(true);
    expect(fs.readFileSync(deployQaPath).equals(beforeQa)).toBe(true);
    expect(fs.readFileSync(deployApBiologyQaPath).equals(beforeApBiologyQa)).toBe(true);
    for (const [filePath, mtimeMs] of beforeMtimes) {
      expect(fs.statSync(filePath).mtimeMs, filePath).toBe(mtimeMs);
    }

    const manifest = JSON.parse(beforeManifest.toString('utf8'));
    const apEntry = manifest.entries.find((entry) => entry.id === 'ap-psychology-pilot');
    expect(apEntry.nativeQaUrl).toBe('./test_prep/ap_psychology_pilot_qa.json');
    expect(apEntry.nativeQaSha256).toBe(sha256(qaPath));
    const apBiologyEntry = manifest.entries.find((entry) => entry.id === 'ap-biology-foundation-pilot');
    expect(apBiologyEntry.nativeQaUrl).toBe('./test_prep/ap_biology_foundation_pilot_qa.json');
    expect(apBiologyEntry.nativeQaSha256).toBe(sha256(apBiologyQaPath));
    // 2026-12-15: a full rebuild took 41-51 min on a dev laptop; 3 min only fit a run that crashed early.
  }, 3_600_000);

  it('does not treat an unknown flag as "rebuild everything", and --check writes nothing', () => {
    // `--check` used to be ignored, so asking whether the manifest was current rewrote the banks.
    // It is now a real read-only mode (2026-12-09); any other unknown flag is still refused.
    const bankDir = resolve(root, 'test_prep');
    const stamp = () => fs.readdirSync(bankDir).map((name) => name + ':' + fs.statSync(path.join(bankDir, name)).mtimeMs).join('|');
    const before = stamp();
    const typo = spawnSync(process.execPath, [builderPath, '--chek'], { cwd: root, encoding: 'utf8' });
    expect(typo.status).toBe(2);
    expect(typo.stderr).toContain('Unknown argument: --chek');
    expect(typo.stderr).toContain('--manifest-only');
    expect(typo.stderr).toContain('Nothing was run.');
    const check = spawnSync(process.execPath, [builderPath, '--check'], { cwd: root, encoding: 'utf8' });
    expect([0, 1], check.stderr).toContain(check.status);
    expect(check.stdout + check.stderr).toMatch(/\[test-prep manifest\] (up to date|STALE)/);
    expect(stamp()).toBe(before);
  }, 120_000);

  it('only the full rebuild takes the rollback path, and it marks itself finished last', () => {
    const source = fs.readFileSync(builderPath, 'utf8').replace(/\r\n/g, '\n');
    expect(source).toContain("const knownFlags = new Set(['--manifest-only', '--check']);");
    expect(source).toContain("const manifestOnly = checkOnly || process.argv.includes('--manifest-only');");
    expect(source).toContain('rebuildRollback.snapshotBankFiles([');
    expect(source).toContain('if (rebuildFinished) return;');
    expect(source).toContain('  manifest = buildManifest();\n  rebuildFinished = true;\n}');
  });
});

describe('rollback of a full rebuild that stopped partway', () => {
  const { snapshotBankFiles, restoreAfterFailedRebuild, describeRestore } = require(resolve(root, 'dev-tools/test_prep_rebuild_rollback.cjs'));
  const withFolders = (run) => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-bank-rollback-'));
    const source = path.join(base, 'test_prep');
    const mirror = path.join(base, 'mirror');
    fs.mkdirSync(source); fs.mkdirSync(mirror);
    const put = (dir, name, text) => fs.writeFileSync(path.join(dir, name), text);
    const read = (dir, name) => fs.readFileSync(path.join(dir, name), 'utf8');
    try {
      for (const name of ['a.json', 'b.json', 'c.json']) { put(source, name, 'reviewed ' + name); put(mirror, name, 'reviewed ' + name); }
      put(source, 'source_only.json', 'only here');
      return run({ source, mirror, put, read, folders: [{ label: 'test_prep', dir: source }, { label: 'mirror', dir: mirror }] });
    } finally { fs.rmSync(base, { recursive: true, force: true }); }
  };

  it('puts a changed file back from its mirror copy, in either direction', () => {
    withFolders(({ source, mirror, put, read, folders }) => {
      const snapshot = snapshotBankFiles(folders);
      put(source, 'a.json', 'bare builder output');
      put(mirror, 'b.json', 'bare builder output');
      const report = restoreAfterFailedRebuild(snapshot);
      expect(read(source, 'a.json')).toBe('reviewed a.json');
      expect(read(mirror, 'b.json')).toBe('reviewed b.json');
      expect(report.restored.sort()).toEqual(['mirror/b.json', 'test_prep/a.json']);
      expect(report.unrestorable).toEqual([]);
    });
  });

  it('leaves alone, and names, what it cannot prove', () => {
    withFolders(({ source, mirror, put, read, folders }) => {
      const snapshot = snapshotBankFiles(folders);
      put(source, 'c.json', 'changed here'); put(mirror, 'c.json', 'and changed there');   // no clean twin
      put(source, 'source_only.json', 'changed, and it has no mirror');
      put(source, 'new.json', 'a file the rebuild created');
      fs.rmSync(path.join(source, 'b.json'));                                               // deleted, twin intact
      const report = restoreAfterFailedRebuild(snapshot);
      expect(read(source, 'c.json')).toBe('changed here');
      expect(read(mirror, 'c.json')).toBe('and changed there');
      expect(read(source, 'b.json')).toBe('reviewed b.json');
      expect(report.restored).toEqual(['test_prep/b.json']);
      expect(report.unrestorable.sort()).toEqual(['mirror/c.json', 'test_prep/c.json', 'test_prep/source_only.json']);
      expect(report.created).toEqual(['test_prep/new.json']);
      const text = describeRestore(report);
      expect(text).toContain('1 changed file(s) were put back');
      expect(text).toContain('3 changed file(s) could NOT be put back');
    });
  });

  it('reports a clean stop when nothing changed', () => {
    withFolders(({ folders }) => {
      const report = restoreAfterFailedRebuild(snapshotBankFiles(folders));
      expect(report).toEqual({ restored: [], unrestorable: [], created: [] });
      expect(describeRestore(report)).toContain('no bank file had changed');
    });
  });
});
