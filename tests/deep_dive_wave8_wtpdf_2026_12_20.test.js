'use strict';

import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const STDIO_ENTRY = path.join(ROOT, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs');
const LAUNCHER_BIN = path.join(ROOT, 'desktop', 'mcp', 'launcher', 'bin', 'alloflow-remediation-mcp.cjs');
const VERAPDF_JAR = path.join(ROOT, 'verapdf', 'verapdf-cli.jar');
const SAMPLE_PDF = path.join(ROOT, 'review_kits', 'federal-corpus-2026-12', 'remediated_documents', '01_ohchr_udhr_english', '02_ACCESSIBLE_TAGGED_PDF_UA1.pdf');
const Verification = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_verification.cjs'));

function startStdio(allowedRoot, extraEnv = {}) {
  const proc = spawn(process.execPath, [STDIO_ENTRY], {
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
    env: {
      ...process.env,
      ALLOFLOW_MCP_NO_KEY_FILES: '1',
      ALLOFLOW_MCP_ALLOWED_ROOTS: allowedRoot,
      ALLOFLOW_MCP_STATE_DIR: path.join(allowedRoot, '.state'),
      ALLOFLOW_MCP_VERAPDF_CLI: VERAPDF_JAR,
      ...extraEnv,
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
  const rpc = (method, params = {}, timeoutMs = 120000) => new Promise((resolve, reject) => {
    const id = ++seq;
    const t = setTimeout(() => { pending.delete(id); reject(new Error(method + ' timed out')); }, timeoutMs);
    pending.set(id, (msg) => {
      clearTimeout(t);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  return { proc, rpc, close: () => new Promise((r) => { proc.once('exit', r); proc.kill(); }) };
}

describe('Wave 8: Native WTPDF 1.0 (wt1a / wt1r) validation via veraPDF 1.30.2', () => {
  it('keeps PDF/UA gates strictly ua1/ua2 and labels WTPDF wt1a/wt1r honestly', () => {
    expect(Object.keys(Verification.PDF_UA_PROFILES)).toEqual(['ua1', 'ua2']);
    expect(Object.keys(Verification.WTPDF_PROFILES)).toEqual(['wt1a', 'wt1r']);
    expect(Verification.VERAPDF_VALIDATION_FLAVOURS).toEqual(['ua1', 'ua2', 'wt1a', 'wt1r']);
    expect(Verification.WTPDF_PROFILES.wt1a.standard).toBe('WTPDF 1.0 Accessibility (wt1a)');
    expect(Verification.WTPDF_PROFILES.wt1r.standard).toBe('WTPDF 1.0 Reuse (wt1r)');

    expect(() => Verification.resolveExpectedPdfUaProfile({ profile: 'wt1a' })).toThrow(/unsupported PDF\/UA/i);
    expect(() => Verification.resolveExpectedPdfUaProfile({ profile: 'wt1r' })).toThrow(/unsupported PDF\/UA/i);
    expect(Verification.resolveVerapdfFlavour({ profile: 'wt1a' })).toBe('wt1a');
    expect(Verification.resolveVerapdfFlavour({ profile: 'wt1r' })).toBe('wt1r');
    expect(() => Verification.resolveVerapdfFlavour({ profile: '1b' })).toThrow(/unsupported veraPDF/i);

    const mockReport = (profileName, compliant = true) => ({
      report: {
        jobs: [{
          validationResult: [{
            profileName,
            compliant,
            details: {
              passedRules: compliant ? 10 : 9,
              failedRules: compliant ? 0 : 1,
              passedChecks: compliant ? 100 : 95,
              failedChecks: compliant ? 0 : 5,
            },
          }],
        }],
      },
    });

    // Strict PDF/UA parser rejects WTPDF flavours
    expect(() => Verification.parsePdfUaCliReport(mockReport('WTPDF 1.0 Reuse validation profile'), 0, { profile: 'wt1r' })).toThrow(/unsupported PDF\/UA/i);
    // Multi-flavour parser accepts exact matching WTPDF profile names and rejects mismatches
    expect(Verification.parseVerapdfCliReport(mockReport('WTPDF 1.0 Accessibility validation profile'), 0, { profile: 'wt1a' })).toMatchObject({
      profile: 'wt1a',
      standard: 'WTPDF 1.0 Accessibility (wt1a)',
    });
    expect(Verification.parseVerapdfCliReport(mockReport('WTPDF 1.0 Reuse validation profile', false), 1, { profile: 'wt1r' })).toMatchObject({
      profile: 'wt1r',
      standard: 'WTPDF 1.0 Reuse (wt1r)',
    });
    expect(() => Verification.parseVerapdfCliReport(mockReport('PDF/UA-1 validation profile'), 0, { profile: 'wt1r' })).toThrow(/WTPDF 1\.0 Reuse/);
  });

  it('exposes wt1a/wt1r in tools/list (<65KB), capabilities, doctor, and executes live veraPDF 1.30.2 checks', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave8-wtpdf-'));
    const fixtureCopy = path.join(dir, 'sample-ua1.pdf');
    fs.copyFileSync(SAMPLE_PDF, fixtureCopy);

    const doctorRaw = execFileSync(process.execPath, [LAUNCHER_BIN, 'doctor', '--json'], { encoding: 'utf8', windowsHide: true });
    const doctor = JSON.parse(doctorRaw);
    expect(doctor.pdfUaProfiles).toEqual(['ua1', 'ua2']);
    expect(doctor.wtpdfProfiles).toEqual(['wt1a', 'wt1r']);

    const srv = startStdio(dir);
    try {
      await srv.rpc('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'wave8-wtpdf-test', version: '1' } });
      const listed = await srv.rpc('tools/list', {});
      const toolsBytes = Buffer.byteLength(JSON.stringify(listed.tools), 'utf8');
      console.log(`[wave8] tools/list: ${listed.tools.length} tools, ${toolsBytes} B (headroom ${65000 - toolsBytes} B)`);
      expect(toolsBytes).toBeLessThan(65000);

      const validateTool = listed.tools.find((t) => t.name === 'pdf_validate_ua');
      expect(validateTool.inputSchema.properties.profile.enum).toEqual(['ua1', 'ua2', 'wt1a', 'wt1r']);

      const caps = await srv.rpc('tools/call', { name: 'remediation_capabilities', arguments: {} });
      expect(caps.isError).toBe(false);
      expect(caps.structuredContent.pdfUaProfiles).toEqual(['ua1', 'ua2']);
      expect(caps.structuredContent.wtpdfProfiles).toEqual(['wt1a', 'wt1r']);

      await expect(srv.rpc('tools/call', {
        name: 'pdf_validate_ua',
        arguments: { file_path: fixtureCopy, profile: '1b' },
      })).rejects.toThrow(/ua1.*ua2.*wt1a.*wt1r/);

      for (const [flavour, expectedStd] of [
        ['wt1a', 'WTPDF 1.0 Accessibility (wt1a)'],
        ['wt1r', 'WTPDF 1.0 Reuse (wt1r)'],
      ]) {
        const res = await srv.rpc('tools/call', {
          name: 'pdf_validate_ua',
          arguments: { file_path: fixtureCopy, profile: flavour },
        }, 120000);
        expect(res.isError).toBe(false);
        const sc = res.structuredContent;
        console.log(`[wave8] live ${flavour}:`, JSON.stringify({
          standard: sc.standard,
          profile: sc.profile,
          validator: sc.validator,
          validatorVersion: sc.validatorVersion,
          compliant: sc.compliant,
          passedRules: sc.passedRuleCount,
          failedRules: sc.failedRuleCount,
          passedChecks: sc.passedChecks,
          failedChecks: sc.failedChecks,
          durationMs: sc.validationDurationMs,
        }));
        expect(sc.profile).toBe(flavour);
        expect(sc.standard).toBe(expectedStd);
        expect(sc.standard).not.toMatch(/14289|PDF\/UA/i);
        expect(sc.note).toMatch(/WTPDF 1\.0.*distinct from ISO 14289/i);
        expect(sc.validator).toBe('veraPDF CLI');
        expect(typeof sc.compliant).toBe('boolean');
        expect(Number.isSafeInteger(sc.passedChecks)).toBe(true);
        expect(Number.isSafeInteger(sc.failedChecks)).toBe(true);
        expect(sc.passedChecks + sc.failedChecks).toBeGreaterThan(0);
      }
    } finally {
      await srv.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 180000);
});
