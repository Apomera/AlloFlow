import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');

describe('MCP narration verified engine runtime graph wiring', () => {
  it('build_mcpb.cjs packages engine_runtime_integrity.json in bundle source files', () => {
    const buildMcpb = require('../desktop/mcp/build_mcpb.cjs');
    const files = buildMcpb.getBundleSourceFiles({ includeRuntime: false });
    expect(files['assets/engine_runtime_integrity.json']).toBe(
      path.join(REPO_ROOT, 'engine_runtime_integrity.json')
    );
    expect(files['assets/runtime_graph_delivery_policy.js']).toBe(
      path.join(REPO_ROOT, 'runtime_graph_delivery_policy.js')
    );
    expect(files['assets/runtime_graph_host.js']).toBe(
      path.join(REPO_ROOT, 'runtime_graph_host.js')
    );
  });

  it('remediation_narration.cjs installs _alloInstallRuntimeGraphHost and serves/allows runtime_assets/engine/*', () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, 'desktop', 'mcp', 'remediation_narration.cjs'),
      'utf8'
    );
    expect(src).toContain("engine_runtime_integrity.json");
    expect(src).toContain("runtime_graph_delivery_policy.js");
    expect(src).toContain("runtime_graph_host.js");
    expect(src).toContain("_alloInstallRuntimeGraphHost(manifest,window)");
    expect(src).toContain("/runtime_assets/engine/");
    expect(src).toContain("alloflow-cdn.pages.dev");
  });

  it('engine_runtime_integrity.json defines kokoro and piper graphs whose local assets match SHA-384', () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'engine_runtime_integrity.json'), 'utf8')
    );
    expect(manifest.graphs).toHaveProperty('kokoro');
    expect(manifest.graphs).toHaveProperty('piper');
    for (const id of [...manifest.graphs.kokoro.assets, ...manifest.graphs.piper.assets]) {
      const rec = manifest.assets[id];
      expect(rec).toBeTruthy();
      const abs = path.join(REPO_ROOT, ...rec.path.split('/'));
      expect(fs.existsSync(abs)).toBe(true);
      const bytes = fs.readFileSync(abs);
      expect(bytes.length).toBe(rec.bytes);
      expect(crypto.createHash('sha384').update(bytes).digest('hex')).toBe(rec.sha384);
    }
  });
});
