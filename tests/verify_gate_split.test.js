// 2026-11-29: verify:gate was one 48-check `&&` chain that had been red for five weeks at check
// 7, hiding 12 more red checks and keeping the crash checks at the end from running in CI. It is
// now verify:gate:blocking (must pass) + verify:gate:backlog (counted backlog, all reported).
import { describe, it, expect } from 'vitest';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { sliceBetween } from './helpers/anchored_slice.js';

const ROOT = resolve(__dirname, '..');
const scripts = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8')).scripts;
const parts = (name) => scripts[name].split(' && ').map((s) => s.trim());
const workflow = readFileSync(resolve(ROOT, '.github/workflows/verify.yml'), 'utf8').replace(/\r\n/g, '\n');
// Job text between its own key and the next job's key; throws if either key moves.
const job = (id, nextId) => sliceBetween(workflow, '\n  ' + id + ':\n', '\n  ' + nextId + ':\n', { file: '.github/workflows/verify.yml', label: id + ' job' });

describe('verify:gate split', () => {
  it('the full gate still runs both halves', () => {
    expect(scripts['verify:gate']).toBe('npm run verify:gate:blocking && npm run verify:gate:backlog');
  });

  it('no check is in both halves', () => {
    const blocking = new Set(parts('verify:gate:blocking'));
    expect(parts('verify:gate:backlog').filter((c) => blocking.has(c))).toEqual([]);
  });

  it('every crash, load, privacy and promoted check stays in the blocking half', () => {
    const blocking = scripts['verify:gate:blocking'];
    const backlog = scripts['verify:gate:backlog'];
    for (const check of [
      'check_anti_canvas_compile.cjs', 'check_render_refs.cjs', 'check_keyless_map.cjs', 'check_stem_render.cjs',
      'check_stem_reachability.cjs', 'check_stem_i18n_registration.cjs', 'check_sel_render.cjs', 'check_sel_a11y.cjs',
      'check_module_render.cjs', 'check_lang_json.cjs', 'check_cmd_i18n.cjs',
      'check_build_smoke.cjs', 'verify_module_registry.cjs', 'check_view_props.cjs', 'check_iife_lazy_lookup.cjs',
      'scan_fn_in_tool_state.cjs', 'scan_answer_length_bias.cjs',
      'check_free_vars.cjs', 'check_tdz_render.cjs', 'check_pii_logging.cjs', 'check_student_ai_gating.cjs',
    ]) {
      expect(blocking.includes(check), check + ' must be in verify:gate:blocking').toBe(true);
      expect(backlog.includes(check), check + ' must not be in verify:gate:backlog').toBe(false);
    }
  });

  it('the backlog half may shrink but not grow past the 8 remaining checks (down from 13 on 2026-11-29)', () => {
    const allowed = [
      'check_hardcoded_aria_text.cjs', 'check_hardcoded_toast_text.cjs',
      'merge_cmd_ui_translations.cjs', 'check_cmd_value_staleness.cjs', 'audit_runtime_pack_coverage.cjs',
      'audit_ui_pack_coverage.cjs', 'scan_shell_i18n.cjs', 'check_anchored_slices.cjs',
    ];
    const strangers = parts('verify:gate:backlog').filter((c) => !allowed.some((a) => c.includes(a)));
    expect(strangers, 'a check was moved out of the blocking half; fix it instead').toEqual([]);
  });

  it('CI blocks on the blocking half and reports the backlog without stopping at the first failure', () => {
    const gate = job('gate', 'gate-backlog');
    expect(gate).toContain('run: npm run verify:gate:blocking');
    expect(gate).not.toMatch(/continue-on-error:\s*true/);
    const backlog = job('gate-backlog', 'security');
    expect(backlog).toMatch(/continue-on-error:\s*true/);
    expect(backlog).toContain('run: npm run verify:gate:report');
    expect(scripts['verify:gate:report']).toBe('node dev-tools/run_script_chain.cjs verify:gate:backlog');
  });
});

describe('run_script_chain', () => {
  const runner = resolve(ROOT, 'dev-tools/run_script_chain.cjs');
  const withPackage = (chain, fn) => {
    const dir = mkdtempSync(join(tmpdir(), 'allo-chain-'));
    try {
      writeFileSync(join(dir, 'package.json'), JSON.stringify({ scripts: { chain } }));
      return fn(spawnSync(process.execPath, [runner, 'chain', '--package=' + join(dir, 'package.json')], { encoding: 'utf8' }));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  };

  it('keeps running after a failure, names it, and exits 1', () => {
    withPackage('node -e "console.log(11*3)" && node -e "process.exit(3)" && node -e "console.log(7*6)"', (r) => {
      expect(r.status).toBe(1);
      expect(r.stdout).toContain('[3/3]');
      expect(r.stdout).toMatch(/ok\s+\d+s\s+\[3\/3\]/);
      expect(r.stdout).toContain('2 passed, 1 failed of 3');
      expect(r.stdout).toContain('FAIL node -e "process.exit(3)"');
    });
  }, 60000);

  it('exits 0 when every check passes and 2 for an unknown script', () => {
    withPackage('node -e "0" && node -e "0"', (r) => { expect(r.status).toBe(0); expect(r.stdout).toContain('2 passed, 0 failed of 2'); });
    const missing = spawnSync(process.execPath, [runner, 'no-such-script-xyz'], { encoding: 'utf8' });
    expect(missing.status).toBe(2);
  }, 60000);
});
