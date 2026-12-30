/**
 * Wave 37 Track 2: Doctor/Calibrator polish fixes, verify_mcpb_release.cjs,
 * and .github/workflows/mcpb-release-verify.yml validation tests.
 * Zero Chromium launches, zero network calls, zero hardcoded release version.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const Doctor = require('../dev-tools/alloflow_doctor.cjs');
const Calibrator = require('../dev-tools/calibrate_decision_model.cjs');
const Verifier = require('../dev-tools/verify_mcpb_release.cjs');

const VERIFY_CLI = path.join(REPO_ROOT, 'dev-tools', 'verify_mcpb_release.cjs');
const WORKFLOW_PATH = path.join(REPO_ROOT, '.github', 'workflows', 'mcpb-release-verify.yml');

describe('Wave 37: #416 doctor & calibrator polish fixes', () => {
  it('alloflow_doctor.cjs prints runner:stage (not runner:prepare) and reads remote-MCP package version', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wave37-doc-'));
    try {
      const missingRep = Doctor.runDoctorCheck({ repoRoot: tmp });
      const missingRunner = missingRep.checks.find((c) => c.id === 'remote_mcp_runner_manifest');
      expect(missingRunner.status).toBe('warn');
      expect(missingRunner.fix).toContain('runner:stage');
      expect(missingRunner.fix).not.toContain('runner:prepare');

      const liveRep = Doctor.runDoctorCheck({ repoRoot: REPO_ROOT });
      const liveRunner = liveRep.checks.find((c) => c.id === 'remote_mcp_runner_manifest');
      expect(liveRunner.status).toBe('pass');
      expect(liveRunner.detail).toContain('version=0.3.0');
      expect(liveRunner.detail).not.toContain('version=unknown');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('calibrate_decision_model.cjs blocks ambient ALLOFLOW_ENABLE_DECISION_MODEL=1 when enableLive is false', async () => {
    let fetchCalls = 0;
    const report = await Calibrator.runCalibrationBacktest({
      provider: 'gemini',
      enableLive: false,
      env: {
        ALLOFLOW_ENABLE_DECISION_MODEL: '1',
        ALLOFLOW_DECISION_PROVIDER: 'gemini',
        GEMINI_API_KEY: 'DUMMY_KEY_MUST_NOT_BE_USED',
      },
      fetchImpl: async () => {
        fetchCalls++;
        throw new Error('fetchImpl must not be called when enableLive is false');
      },
    });
    expect(fetchCalls).toBe(0);
    expect(report.externalEgressAttempted).toBe(false);
    expect(report.providersUsed).toEqual(['offline_heuristic']);
  });
});

describe('Wave 37: verify_mcpb_release.cjs & CI workflow', () => {
  it('validates PNG IHDR dimensions, BAR2_MODULES list, and CLI --help', () => {
    const fakePng = Buffer.alloc(24);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(fakePng, 0);
    fakePng.write('IHDR', 12, 'ascii');
    fakePng.writeUInt32BE(512, 16);
    fakePng.writeUInt32BE(512, 20);
    expect(Verifier.readPngDimensions(fakePng)).toEqual({ width: 512, height: 512 });
    expect(Verifier.BAR2_MODULES).toHaveLength(8);
    expect(Verifier.parseArgs(['--skip-vitest', '--json'])).toEqual({
      skipVitest: true,
      skipRemote: false,
      asJson: true,
      help: false,
    });
    const help = execFileSync(process.execPath, [VERIFY_CLI, '--help'], { encoding: 'utf8', shell: false });
    expect(help).toContain('--skip-vitest');
  });

  it('verifies .mcpb ZIP structural invariants cleanly (512x512 icon, 50 tools, >=4 prompts, 8/8 Bar 2)', () => {
    const zipRes = Verifier.verifyMcpbZipContents({ repoRoot: REPO_ROOT });
    expect(zipRes.icon512).toBe(true);
    expect(zipRes.iconDims).toEqual({ width: 512, height: 512 });
    expect(zipRes.toolsCount).toBe(50);
    expect(zipRes.promptsCount).toBeGreaterThanOrEqual(4);
    expect(zipRes.hasToolsetConfig).toBe(true);
    expect(zipRes.bar2Total).toBe(8);
    expect(zipRes.stagingRemoved).toBe(true);
  });

  it('mcpb-release-verify.yml parses as valid YAML with read-only permissions and 3-OS matrix', () => {
    expect(fs.existsSync(WORKFLOW_PATH)).toBe(true);
    const jsonText = execFileSync(
      'python',
      ['-c', 'import json, sys, yaml; print(json.dumps(yaml.safe_load(open(sys.argv[1], encoding="utf-8"))))', WORKFLOW_PATH],
      { encoding: 'utf8', shell: false }
    );
    const wf = JSON.parse(jsonText);
    expect(wf.permissions).toEqual({ contents: 'read' });
    expect(wf.jobs.verify.strategy.matrix.os).toEqual([
      'ubuntu-latest',
      'macos-latest',
      'windows-latest',
    ]);
    const stepText = wf.jobs.verify.steps.map((s) => String(s.run || '')).join('\n');
    expect(stepText).toContain('alloflow_doctor.cjs');
    expect(stepText).toContain('verify_mcpb_release.cjs');
    expect(stepText).toContain('runner:check');
    expect(stepText).toContain('typecheck');
    expect(stepText).toContain('vitest run --maxWorkers=1');
  });
});
