// 2026-12-09: asking the test-prep builders "is this current?" used to REWRITE files: the hub
// builder ignored --check and recompiled, and the manifest builder had no check mode (an unknown
// flag once ran the full in-place bank rebuild). Both now have a read-only --check and refuse
// unknown flags before doing any work.
import { describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const run = (script, args) => spawnSync(process.execPath, [script, ...args], { cwd: ROOT, encoding: 'utf8', timeout: 60_000 });
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('test-prep builders: read-only --check and refused unknown flags', () => {
  it.each([
    ['dev-tools/build_test_prep_pack_manifest.cjs', '--chek'],
    ['_build_test_prep_hub_module.js', '--chek'],
    ['dev-tools/build_test_prep_hub_release.cjs', '--chek'],
  ])('%s refuses %s and runs nothing', (script, flag) => {
    const result = run(script, [flag]);
    expect(result.status, result.stderr).toBe(2);
    expect(result.stderr).toMatch(/Unknown argument: --chek/);
    expect(result.stderr).toMatch(/Nothing was run/);
  });

  it('hub wrapper refuses --check together with --full', () => {
    const result = run('_build_test_prep_hub_module.js', ['--check', '--full']);
    expect(result.status).toBe(2);
  });

  it('manifest --check takes the manifest-only path and both write helpers record instead of writing', () => {
    const source = read('dev-tools/build_test_prep_pack_manifest.cjs');
    expect(source).toMatch(/const manifestOnly = checkOnly \|\| process\.argv\.includes\('--manifest-only'\)/);
    for (const helper of ['function copyFileIfChanged', 'function writeFileIfChanged']) {
      const helperAt = indexOfOrThrow(source, helper);
    const body = source.slice(helperAt, helperAt + 600);
      expect(body.indexOf('if (checkOnly)'), helper).toBeGreaterThan(-1);
      expect(body.indexOf('if (checkOnly)'), helper).toBeLessThan(body.indexOf('mkdirSync'));
    }
  });

  it('hub release --check skips every generator, stamp and manifest step and never writes the module', () => {
    const source = read('dev-tools/build_test_prep_hub_release.cjs');
    for (const flag of ['skipPackRebuild', 'skipEpppPreviewRebuild', 'skipReviewRefresh']) {
      expect(source).toMatch(new RegExp('const ' + flag + '=checkOnly\\|\\|'));
    }
    const guard = source.indexOf('if(!checkOnly){\nexecFileSync(process.execPath,[stampLearningLibraryIdentityPath]');
    expect(guard).toBeGreaterThan(-1);
    const checkExit = source.indexOf('if(checkOnly){\n  const stale=');
    expect(checkExit).toBeGreaterThan(-1);
    expect(checkExit).toBeLessThan(source.indexOf('writeGeneratedFile(outputPath, output);'));
  });
});
