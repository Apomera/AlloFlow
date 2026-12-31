'use strict';

import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const STDIO_ENTRY = path.join(ROOT, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs');
const BuildMcpb = require(path.join(ROOT, 'desktop', 'mcp', 'build_mcpb.cjs'));

function startStdio(allowedRoot) {
  const proc = spawn(process.execPath, [STDIO_ENTRY], {
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
    env: {
      ...process.env,
      ALLOFLOW_MCP_NO_KEY_FILES: '1',
      ALLOFLOW_MCP_ALLOWED_ROOTS: allowedRoot,
      ALLOFLOW_MCP_STATE_DIR: path.join(allowedRoot, '.state'),
    },
  });
  let buf = '';
  const pending = new Map();
  let seq = 0;
  proc.stdout.setEncoding('utf8');
  proc.stdout.on('data', (chunk) => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch (_) { continue; }
      const cb = pending.get(msg.id);
      if (cb) { pending.delete(msg.id); cb(msg); }
    }
  });
  const rpc = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq;
    const t = setTimeout(() => { pending.delete(id); reject(new Error(method + ' timed out')); }, 15000);
    pending.set(id, (msg) => {
      clearTimeout(t);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  return { proc, rpc, close: () => new Promise((r) => { proc.once('exit', r); proc.kill(); }) };
}

describe('Wave 6 engine wiring & integrity coverage', () => {
  it('generate_conformance_report emits valid EARL, SARIF, and OpenACR drafts offline and keeps tools/list < 65000 B', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave6-conformance-'));
    const srv = startStdio(dir);
    try {
      await srv.rpc('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'wave6-test', version: '1' } });
      const listed = await srv.rpc('tools/list', {});
      expect(Buffer.byteLength(JSON.stringify(listed.tools), 'utf8')).toBeLessThan(65000);
      const genTool = listed.tools.find((t) => t.name === 'generate_conformance_report');
      expect(genTool.inputSchema.properties.format.enum).toEqual(['html', 'earl', 'sarif', 'openacr']);

      const auditPath = path.join(dir, 'audit.json');
      fs.writeFileSync(auditPath, JSON.stringify({
        violations: [{ id: 'color-contrast', impact: 'serious', help: 'Insufficient contrast' }],
        pdfMatterhornAudit: {
          checkpoints: [{ id: '09-004', name: 'Tab order', pass: false, detail: 'Missing /Tabs /S' }],
        },
      }), 'utf8');

      for (const fmt of ['earl', 'sarif', 'openacr']) {
        const outPath = path.join(dir, `report-${fmt}.json`);
        const res = await srv.rpc('tools/call', {
          name: 'generate_conformance_report',
          arguments: { audit_json: auditPath, output_path: outPath, document_name: 'Wave 6 Fixture', format: fmt },
        });
        expect(res.isError).toBe(false);
        expect(res.structuredContent.format).toBe(fmt);
        expect(res.structuredContent.disclaimer).toMatch(/Advisory only/i);
        const body = JSON.parse(fs.readFileSync(outPath, 'utf8'));
        if (fmt === 'earl') {
          expect(body['@type']).toBe('earl:Report');
          expect(body['earl:result']['earl:outcome']).toBe('earl:failed');
        } else if (fmt === 'sarif') {
          expect(body.version).toBe('2.1.0');
          expect(body.runs[0].results.length).toBeGreaterThanOrEqual(2);
        } else {
          expect(body.schema).toBe('alloflow.openacr_draft.v1');
          const c243 = body.catalog.criteria.find((c) => c.id === '2.4.3');
          expect(c243.components[0].adherence.level).toBe('does-not-support');
        }
      }
    } finally {
      await srv.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('checkpointEngineFiles and SERVER_FILES include Playwright Ace runner and source masthead extractor', () => {
    const stdioSrc = fs.readFileSync(STDIO_ENTRY, 'utf8');
    const match = stdioSrc.match(/function checkpointEngineFiles\(\)[\s\S]*?return files;\s*\}/);
    expect(match).toBeTruthy();
    expect(match[0]).toContain('remediation_ace_playwright_runner.cjs');
    expect(match[0]).toContain('source_masthead_extractor.cjs');
    expect(BuildMcpb.SERVER_FILES).toContain('remediation_ace_playwright_runner.cjs');
    expect(BuildMcpb.SERVER_FILES).toContain('source_masthead_extractor.cjs');
    expect(() => BuildMcpb.assertServerFilesClosure()).not.toThrow();
  });

  it('getBundleSourceFiles covers server/vendor binaries including tesseract-core-simd-lstm.wasm.js 5.1.1', () => {
    const map = BuildMcpb.getBundleSourceFiles({ includeRuntime: false });
    // Wave B deduplicates exact byte-identical vendor files into assets/runtime_assets/document/
    // via assetsAlias in the staged server/vendor/manifest.json.
    const tessKey = map['server/vendor/tesseract-core-simd-lstm.wasm.js']
      ? 'server/vendor/tesseract-core-simd-lstm.wasm.js'
      : 'assets/runtime_assets/document/tesseract-core-5.1.1/tesseract-core-simd-lstm.wasm.js';
    expect(map[tessKey]).toBeTruthy();
    expect(fs.statSync(map[tessKey]).size).toBe(3938657);
    const expectedManifest = BuildMcpb.computeExpectedStagedVendorManifest({ corePdf: false });
    const tessEntry = expectedManifest.files.find((f) => f.path === 'tesseract-core-simd-lstm.wasm.js');
    expect(tessEntry && tessEntry.assetsAlias).toBe('runtime_assets/document/tesseract-core-5.1.1/tesseract-core-simd-lstm.wasm.js');
    // Staged vendor/manifest.json (with assetsAlias) and LF-normalized notice text files are verified by
    // computeExpectedStagedVendorManifest + materializeAndVerifyVendorBundle instead of raw byte compare.
    expect(map['server/vendor/THIRD_PARTY_NOTICES.md']).toBeUndefined();
  });

  it('wires source masthead hook in remediation_headless_driver.cjs with ALLOFLOW_DISABLE_SOURCE_MASTHEAD=1 opt-out', () => {
    const driverSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'remediation_headless_driver.cjs'), 'utf8');
    const mastheadSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'mcp', 'source_masthead_extractor.cjs'), 'utf8');
    expect(driverSrc).toContain("require('./source_masthead_extractor.cjs')");
    expect(driverSrc).toContain("process.env.ALLOFLOW_DISABLE_SOURCE_MASTHEAD !== '1'");
    expect(driverSrc).toContain('SourceMasthead.preparePageMasthead(page,');
    expect(driverSrc).toContain('window.__mcpApplySourceMasthead(workingHtml)');
    expect(mastheadSrc).toContain('page.evaluate(extractPage1MastheadFn, input)');
    expect(mastheadSrc).toContain("page.exposeFunction('__mcpApplySourceMasthead', html => applySourceMastheadToHtml(html, image))");
  });
});
