import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const ROOT = resolve(process.cwd());
const AUDIT = resolve(ROOT, 'dev-tools', 'audit_command_coverage.cjs');

function runAudit(...args) {
  return spawnSync(process.execPath, [AUDIT, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
}

describe('voice command coverage regression gate', () => {
  it('passes the reviewed repository baseline and exposes machine-readable evidence', () => {
    const result = runAudit('--check', '--json');

    expect(result.status, result.stderr).toBe(0);
    const report = JSON.parse(result.stdout);
    expect(report.check?.ok).toBe(true);
    expect(report.registryCommands).toBeGreaterThanOrEqual(174);
    expect(report.helpKeySurfaces).toBeGreaterThanOrEqual(545);
    // 326 as of 2026-08-17 (X6): the 2026-08-16 additions got their doors —
    // use_gemini_canvas, open_brainstorm_modes, open_discussion_builder,
    // open_jigsaw_builder, jump_to_lesson_plan, open_block_suggestions
    // (reachability-pinned in tests/new_surface_commands_reachability.test.js).
    // One new surface joined: sidebar_ai_setup_notice — itself a doorway whose
    // destination already has two commands (open_ai_settings, use_gemini_canvas).
    // The audit tool itself says to treat this list as a menu, not a debt register.
    // Re-pinned 2026-12-09 (owner-approved) to 419 with the baseline (written by the tool's own
    // --write-baseline): the 12-02..12-09 surfaces (Adventure settings, Launch Pad, hubs, reading
    // settings, video library...) have no voice command yet. The cap still stops further growth.
    expect(report.uncoveredCount).toBeLessThanOrEqual(419);
  });

  it('fails when a surface becomes newly uncovered', () => {
    const currentResult = runAudit('--json');
    expect(currentResult.status, currentResult.stderr).toBe(0);
    const current = JSON.parse(currentResult.stdout);
    const newlyUncovered = current.uncovered[0];
    expect(newlyUncovered?.key).toBeTruthy();

    const scratch = mkdtempSync(join(tmpdir(), 'alloflow-voice-coverage-'));
    const baselinePath = join(scratch, 'strict-baseline.json');
    try {
      writeFileSync(baselinePath, JSON.stringify({
        schemaVersion: 1,
        minRegistryCommands: current.registryCommands,
        minHelpKeySurfaces: current.helpKeySurfaces,
        maxUncovered: current.uncoveredCount,
        knownUncovered: current.uncovered.slice(1).map((item) => item.key),
      }), 'utf8');

      const result = runAudit('--check', '--baseline', baselinePath);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain('new uncovered surfaces:');
      expect(result.stderr).toContain(newlyUncovered.key);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  });
});
