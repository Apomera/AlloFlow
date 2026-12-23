/**
 * Wave 20: Browser PDF/UA-2 Remediation Studio UI, CheerpJ veraPDF ua2 profile,
 * and Local MCP v0.14.0 release-version parity tests.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');

function sha256File(relPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(REPO_ROOT, relPath))).digest('hex');
}

describe('Wave 20: In-browser CheerpJ veraPDF ua2 profile support', () => {
  const MIRRORS = presentCopies([
    'verapdf/verapdf_validator.html',
    'desktop/web-app/public/verapdf/verapdf_validator.html',
    'desktop/web-app/build/verapdf/verapdf_validator.html',
    'desktop/app-build/verapdf/verapdf_validator.html',
  ]);

  it('keeps verapdf/verapdf_validator.html byte-identical across root and all 3 desktop mirrors', () => {
    const rootHash = sha256File(MIRRORS[0]);
    for (const mirror of MIRRORS.slice(1)) {
      expect(sha256File(mirror), `${mirror} drifted from root`).toBe(rootHash);
    }
  });

  it('supports optional profile ua1/ua2 in postMessage and standalone picker with lazy ua2 flavour resolution', () => {
    const html = fs.readFileSync(path.join(REPO_ROOT, 'verapdf/verapdf_validator.html'), 'utf8');
    expect(html).toContain('id="profileSelect"');
    expect(html).toContain('value="ua1"');
    expect(html).toContain('value="ua2"');
    expect(html).toContain("PDFAFlavour.fromString('ua2')");
    expect(html).toContain('async function resolveFlavour(profile)');
    expect(html).toContain("const reqProfile = d.profile === 'ua2' ? 'ua2' : 'ua1'");
    expect(html).toContain('profile: normProfile');
    expect(html).toContain("type: 'verapdf-result', result: r");
    // Standalone / popup verdict renderer dynamically labels PDF/UA-2 and ISO 14289-2
    expect(html).toContain("const isUa2 = r && r.profile === 'ua2';");
    expect(html).toContain("const isoCode = isUa2 ? 'ISO 14289-2' : 'ISO 14289-1';");
  });
});

describe('Wave 20: Browser Remediation Studio PDF/UA-2 UI & diagnostics', () => {
  const MODULE_MIRRORS = presentCopies([
    'view_pdf_audit_module.js',
    'desktop/web-app/public/view_pdf_audit_module.js',
    'desktop/web-app/build/view_pdf_audit_module.js',
    'desktop/app-build/view_pdf_audit_module.js',
  ]);

  it('keeps built view_pdf_audit_module.js byte-identical across root and all 3 desktop mirrors', () => {
    const rootHash = sha256File(MODULE_MIRRORS[0]);
    for (const mirror of MODULE_MIRRORS.slice(1)) {
      expect(sha256File(mirror), `${mirror} drifted from root`).toBe(rootHash);
    }
  });

  it('wires pdfuaPart into every createTaggedPdf call site and forwards profile into veraPDF postMessage', () => {
    const src = fs.readFileSync(path.join(REPO_ROOT, 'remediation_modules/view/05_pdf_audit_view_core.jsx'), 'utf8');
    expect(src).toContain('alloflow_pdfua_part');
    expect(src).toContain('id="alloflow-pdfua-standard"');
    expect(src).toContain('PDF/UA-1 (ISO 14289-1');
    expect(src).toContain('PDF/UA-2 (ISO 14289-2');

    // Every createTaggedPdf(...) call in 05_pdf_audit_view_core.jsx must pass ..._pdfUaOpt()
    const callMatches = [...src.matchAll(/createTaggedPdf\([\s\S]*?\}\)/g)];
    expect(callMatches.length).toBeGreaterThanOrEqual(7);
    for (const match of callMatches) {
      expect(match[0]).toContain('..._pdfUaOpt()');
    }

    // Both warm-window and iframe verapdf-validate messages forward profile
    const postMsgMatches = [...src.matchAll(/type:\s*'verapdf-validate'[^}]*\}/g)];
    expect(postMsgMatches.length).toBeGreaterThanOrEqual(2);
    for (const match of postMsgMatches) {
      expect(match[0]).toContain('profile:');
    }

    // Diagnostics surfaced in both self-check panel and export report
    expect(src).toContain('pdfUa2Checks');
    expect(src).toContain('formulasWithMathMlAf');
    expect(src).toContain('widgetAnnots');
    expect(src).toContain('ISO 14289-2');
  });

  it('compiles all PDF/UA-2 UI controls and diagnostics into view_pdf_audit_module.js', () => {
    const built = fs.readFileSync(path.join(REPO_ROOT, 'view_pdf_audit_module.js'), 'utf8');
    expect(built).toContain('alloflow_pdfua_part');
    expect(built).toContain('alloflow-pdfua-standard');
    expect(built).toContain('pdfUa2Checks');
    expect(built).toContain('formulasWithMathMlAf');
    expect(built).toContain('widgetAnnots');
    expect(built).toContain('ISO 14289-2');
  });
});

describe('Wave 20/37/40/50/51/52/55/56/57: Local MCP v0.19.0 version & release parity', () => {
  it('aligns connector_version, launcher, runtime, runtime lockfile, MCPB manifest, and MCPB_RELEASE.md on 0.19.0', () => {
    const connectorVersion = require('../desktop/mcp/connector_version.cjs');
    const launcherPkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'desktop/mcp/launcher/package.json'), 'utf8'));
    const runtimePkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'desktop/mcp/runtime/package.json'), 'utf8'));
    const runtimeLock = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'desktop/mcp/runtime/package-lock.json'), 'utf8'));
    const { buildManifest } = require('../desktop/mcp/build_mcpb.cjs');
    const releaseNotes = fs.readFileSync(path.join(REPO_ROOT, 'desktop/mcp/MCPB_RELEASE.md'), 'utf8');

    expect(connectorVersion).toBe('0.19.0');
    expect(launcherPkg.version).toBe('0.19.0');
    expect(runtimePkg.version).toBe('0.19.0');
    expect(runtimeLock.version).toBe('0.19.0');
    expect(runtimeLock.packages[''].version).toBe('0.19.0');
    expect(buildManifest().version).toBe('0.19.0');

    expect(releaseNotes).toContain("## What's new in 0.19.0");
    expect(releaseNotes).toContain("## What's new in 0.18.0");
    expect(releaseNotes).toContain("## What's new in 0.17.0");
    expect(releaseNotes).toContain("## What's new in 0.16.3");
    expect(releaseNotes).toContain("## What's new in 0.16.2");
    expect(releaseNotes).toContain("## What's new in 0.16.1");
    expect(releaseNotes).toContain("## What's new in 0.16.0");
    expect(releaseNotes).toContain("## What's new in 0.15.0");
    expect(releaseNotes).toContain("## What's new in 0.14.0");
    expect(releaseNotes).toContain("## What's new in 0.13.8");
    expect(releaseNotes).toContain('pdf_remediate_build_batch_index');
    expect(releaseNotes).toContain("## What's new in 0.13.0");
    expect(releaseNotes).toContain('pdfua_part: 2');
    expect(releaseNotes).toContain('export_mode');
    expect(releaseNotes).toContain('resources/subscribe');
    expect(releaseNotes).toContain('elicitation/create');
    expect(releaseNotes).toContain('sampling/createMessage');
  });

  it('announces 0.19.0 from the live stdio MCP server initialize handshake', async () => {
    const serverEntry = path.join(REPO_ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs');
    const child = spawn(process.execPath, [serverEntry], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    try {
      const reply = await new Promise((resolve, reject) => {
        let stdout = '';
        let stderr = '';
        const timer = setTimeout(() => reject(new Error(`Timed out waiting for initialize: ${stderr}`)), 15000);
        child.stderr.on('data', (c) => { stderr += c.toString('utf8'); });
        child.stdout.on('data', (c) => {
          stdout += c.toString('utf8');
          const nl = stdout.indexOf('\n'); // allow-raw-slice: streaming chunk newline split
          if (nl >= 0) {
            clearTimeout(timer);
            try { resolve(JSON.parse(stdout.slice(0, nl))); } // allow-raw-slice: streaming chunk newline split
            catch (err) { reject(err); }
          }
        });
        child.on('error', (err) => { clearTimeout(timer); reject(err); });
        child.stdin.write(JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'initialize',
          params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'wave20-test', version: '1.0' } },
        }) + '\n');
      });

      expect(reply.result.serverInfo.name).toBe('alloflow-remediation');
      expect(reply.result.serverInfo.version).toBe('0.19.0');
    } finally {
      try { child.kill(); } catch (_) {}
    }
  });
});
