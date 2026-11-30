// 2026-11-29: check_tool_registry.cjs only recognised window.<Registry>.registerTool('id', {...}).
// Four registrations in other shapes (fractions x2 through a variable, microbiology through an
// alias of window, roadReady through a wrapper call) were invisible: the published STEM count
// read 150 while the app registered 154, and those tools skipped the contract check silently.
import { describe, it, expect } from 'vitest';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = resolve(__dirname, '..');
const run = (...args) => spawnSync(process.execPath, ['dev-tools/check_tool_registry.cjs', ...args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const verbose = run('--verbose');
const listed = new Set(Array.from(verbose.stdout.matchAll(/\(((?:stem|sel)_tool_[A-Za-z0-9_]+\.js):\d+\)/g), (m) => m[1]));
// Files that register no tool of their own: shared code loaded by another tool.
const HELPERS = new Set(['stem_tool_geometryworld_builder.js']);

describe('tool registry check', () => {
  it('passes', () => {
    expect(verbose.status, verbose.stdout.slice(-600)).toBe(0);
  }, 120000);

  it('sees a registration in every STEM and SEL tool file', () => {
    const files = [
      ...readdirSync(resolve(ROOT, 'stem_lab')).filter((n) => /^stem_tool_.*\.js$/.test(n)),
      ...readdirSync(resolve(ROOT, 'sel_hub')).filter((n) => /^sel_tool_.*\.js$/.test(n)),
    ];
    expect(files.length).toBeGreaterThan(200);
    expect(files.filter((f) => !HELPERS.has(f) && !listed.has(f)), 'tool files the registry check cannot see').toEqual([]);
  });

  it('counts the three shapes it used to miss', () => {
    for (const id of ['fractionViz', 'fractions', 'microbiology', 'roadReady']) {
      expect(verbose.stdout, id).toContain('StemLab.' + id + '  (');
    }
    expect(verbose.stdout).toMatch(/StemLab\.fractions {2}\(stem_tool_fractions\.js:\d+\) — via variable fracPlugin/);
    expect(verbose.stdout).toMatch(/StemLab\.roadReady {2}\(stem_tool_roadready\.js:\d+\) — via wrapper rrWithDir\(\.\.\.\)/);
  });

  it('reports a count that matches the tools it lists', () => {
    const stem = Number(verbose.stdout.match(/StemLab tools:\s+(\d+)/)[1]);
    const ids = new Set(Array.from(verbose.stdout.matchAll(/✓ StemLab\.([A-Za-z0-9_$]+) {2}\(/g), (m) => m[1]));
    expect(ids.size).toBe(stem);
  });
});
