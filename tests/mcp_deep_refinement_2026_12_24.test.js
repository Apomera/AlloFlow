// Zero-Chromium regression tests for the 2026-12-24 Deep MCPB Refinement (Wave A).
// Covers:
//   - P0 writeRunArtifacts persistence of comprehensiveQa & autoMessyPdfAudit
//   - P0 stitched HTML extension + authorizedWriteFileSync in pdf_finalize_edited_html
//   - P0 remediation_agent_resume preserving editedHtmlParts & applySourceTheme
//   - P0 exhaustive/disjoint privacy classification across default 50, day2 65, compliance 67, and quick/auditor presets
//   - P0 bounded symlink-safe reads in day2_* handlers (oversized & symlink rejection)
//   - P0 day2_check_runtime_prerequisites bundled veraPDF lookup & Chromium truthiness
//   - P1 standalone alloflow-review CLI resolution & pure-Node verify_mcpb_release ZIP inspection
//   - P2 GUI JDK auto-discovery, exposed compliance/OCR tools, udl_reader_bar schema, and live agent-run resource subscriptions
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

vi.setConfig({ testTimeout: 45000 });

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const MCP_DIR = path.join(ROOT, 'desktop', 'mcp');
const STDIO_ENTRY = path.join(MCP_DIR, 'alloflow-remediation-mcp-stdio.cjs');
const DRIVER_PATH = path.join(MCP_DIR, 'remediation_headless_driver.cjs');

const Catalog = require(path.join(MCP_DIR, 'mcp_tool_catalog.cjs'));
const EpubValidation = require(path.join(MCP_DIR, 'remediation_epub_validation.cjs'));
const ReviewCli = require(path.join(MCP_DIR, 'launcher', 'bin', 'alloflow-review.cjs'));
const ReleaseVerifier = require(path.join(ROOT, 'dev-tools', 'verify_mcpb_release.cjs'));

const activeChildren = [];
const tempDirs = [];

function makeTempDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (activeChildren.length) {
    try { activeChildren.pop().kill(); } catch (_) {}
  }
  while (tempDirs.length) {
    try { fs.rmSync(tempDirs.pop(), { recursive: true, force: true }); } catch (_) {}
  }
});

function startMcpProcess({ scriptPath = STDIO_ENTRY, env = {} } = {}) {
  const child = spawn(process.execPath, [scriptPath], {
    cwd: ROOT,
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
    env: {
      ...process.env,
      ALLOFLOW_MCP_NO_KEY_FILES: '1',
      ...env,
    },
  });
  activeChildren.push(child);
  let buf = '';
  let stderr = '';
  let seq = 0;
  const pending = new Map();
  const notifications = [];

  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  child.stdout.on('data', (chunk) => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch (_) { continue; }
      if (msg.id === undefined && typeof msg.method === 'string') {
        notifications.push(msg);
        continue;
      }
      const cb = pending.get(msg.id);
      if (cb) { pending.delete(msg.id); cb({ msg, bytes: Buffer.byteLength(line, 'utf8') }); }
    }
  });

  const rpc = (method, params = {}, timeoutMs = 20000) => new Promise((resolve, reject) => {
    const id = ++seq;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`${method} timed out; stderr=${stderr.slice(-500)}`));
    }, timeoutMs);
    pending.set(id, ({ msg, bytes }) => {
      clearTimeout(timer);
      resolve({ msg, bytes });
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });

  const init = () => rpc('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'deep-refinement-test', version: '1.0' },
  });

  const call = async (name, args = {}) => {
    const { msg } = await rpc('tools/call', { name, arguments: args });
    return msg;
  };

  const close = () => new Promise((resolve) => {
    if (child.exitCode !== null || child.killed) return resolve();
    child.once('exit', () => resolve());
    child.kill();
  });

  return { child, rpc, init, call, close, notifications, getStderr: () => stderr };
}

function buildMinimalZip(entries) {
  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i += 1) {
      c ^= buf[i];
      for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
    return (c ^ 0xffffffff) >>> 0;
  }
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, content] of Object.entries(entries)) {
    const nameBuf = Buffer.from(name, 'utf8');
    const raw = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
    const comp = zlib.deflateRawSync(raw);
    const crc = crc32(raw);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(raw.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    locals.push(lh, nameBuf, comp);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(8, 10); ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(comp.length, 20);
    ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(nameBuf.length, 28); ch.writeUInt32LE(offset, 42);
    centrals.push(ch, nameBuf);
    offset += lh.length + nameBuf.length + comp.length;
  }
  const cdSize = centrals.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  const n = Object.keys(entries).length;
  eocd.writeUInt16LE(n, 8); eocd.writeUInt16LE(n, 10); eocd.writeUInt32LE(cdSize, 12); eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, ...centrals, eocd]);
}

describe('Deep MCPB Refinement (Wave A — Zero-Chromium)', () => {
  it('enforces exhaustive, disjoint privacy classifications across default 50, day2 65, compliance 67, and quick/auditor presets', async () => {
    expect(Catalog.TOOLS).toHaveLength(50);
    expect(Catalog.OPT_IN_DAY2_TOOLS).toHaveLength(15);
    expect(Catalog.OPT_IN_COMPLIANCE_TOOLS).toHaveLength(2);
    expect(Catalog.ALL_REGISTERED_TOOLS).toHaveLength(67);
    expect(Catalog.ALL_PRIVACY_CLASSIFIED_NAMES.size).toBe(67);
    expect(Catalog.TOOLS.find((t) => t.name === 'export_alt_format').inputSchema.properties.udl_reader_bar).toMatchObject({ type: 'boolean' });

    const dir = makeTempDir('alloflow-refine-presets-');

    // 1. Default 50 tools: comfortably under 65,000 B
    const defSrv = startMcpProcess({ env: { ALLOFLOW_MCP_TOOLSETS: '', ALLOFLOW_MCP_STATE_DIR: path.join(dir, 's-def') } });
    await defSrv.init();
    const defList = await defSrv.rpc('tools/list', {});
    expect(defList.msg.result.tools).toHaveLength(50);
    expect(defList.bytes).toBeLessThan(60000);
    const defCap = (await defSrv.call('remediation_capabilities', {})).result.structuredContent;
    expect(defCap.narration.providers).toContain('gemini');
    expect(defCap.resourceTemplates).toContain('alloflow://agent-runs/{run_id}/status');
    await defSrv.close();

    // 2. Quick preset (11 tools, <15 KB) & keyless alias
    expect(Array.from(Catalog.parseActiveToolsets('keyless'))).toContain('quick');
    const quickSrv = startMcpProcess({ env: { ALLOFLOW_MCP_TOOLSETS: 'quick', ALLOFLOW_MCP_STATE_DIR: path.join(dir, 's-quick') } });
    await quickSrv.init();
    const quickList = await quickSrv.rpc('tools/list', {});
    expect(quickList.msg.result.tools).toHaveLength(12); // quick (11) + setup (remediation_verify_key)
    expect(quickList.bytes).toBeLessThan(15000);
    await quickSrv.close();

    // 3. Auditor preset (<13 KB)
    const audSrv = startMcpProcess({ env: { ALLOFLOW_MCP_TOOLSETS: 'auditor', ALLOFLOW_MCP_STATE_DIR: path.join(dir, 's-aud') } });
    await audSrv.init();
    const audList = await audSrv.rpc('tools/list', {});
    expect(audList.msg.result.tools).toHaveLength(12); // auditor (10) + setup (verify_key, selftest)
    expect(audList.bytes).toBeLessThan(14000);
    await audSrv.close();

    // 4. all,day2,compliance (67 tools) — every single active tool classified cleanly & disjointly
    const fullSrv = startMcpProcess({ env: { ALLOFLOW_MCP_TOOLSETS: 'all,day2,compliance', ALLOFLOW_MCP_STATE_DIR: path.join(dir, 's-full') } });
    await fullSrv.init();
    const fullList = await fullSrv.rpc('tools/list', {});
    expect(fullList.msg.result.tools).toHaveLength(67);
    const fullCap = (await fullSrv.call('remediation_capabilities', {})).result.structuredContent;
    const dh = fullCap.dataHandling;
    const buckets = [
      dh.offlineToolNames,
      dh.publicDependencyDownloadToolNames,
      dh.credentialCheckToolNames,
      dh.geminiDocumentEgressToolNames,
      dh.conditionalOptInNetworkToolNames,
    ];
    expect(buckets.reduce((s, a) => s + a.length, 0)).toBe(67);
    expect(new Set(buckets.flat()).size).toBe(67);
    expect(dh.offlineToolNames).toContain('day2_build_title_ii_evidence_binder');
    expect(dh.offlineToolNames).toContain('day2_list_ocr_language_packs');
    expect(dh.conditionalOptInNetworkToolNames.sort()).toEqual(['day2_evaluate_decision_rubric', 'day2_monitor_site_pdfs']);
    expect(dh.conditionalDocumentEgressToolNames.day2_monitor_site_pdfs).toMatch(/allowlisted hosts/i);
    expect(dh.conditionalDocumentEgressToolNames.day2_evaluate_decision_rubric).toMatch(/offline_heuristic/i);
    await fullSrv.close();
  });

  it('persists bounded comprehensiveQa & autoMessyPdfAudit in writeRunArtifacts, fixes stitched .html finalize, preserves resume parts, and emits agent-run resource updates', async () => {
    const dir = makeTempDir('alloflow-refine-qa-');
    const outDir = path.join(dir, 'out');
    const srcTxt = path.join(dir, 'sample.txt');
    const srcPdf = path.join(dir, 'sample.pdf');
    const part1 = path.join(dir, 'part1.html');
    const part2 = path.join(dir, 'part2.html');
    fs.writeFileSync(srcTxt, 'Synthetic accessibility document for QA wiring verification.');
    fs.writeFileSync(srcPdf, '%PDF-1.7\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
    fs.writeFileSync(part1, '<!doctype html><html lang="fr"><body><main><h1>Partie 1</h1><p>Premier paragraphe.</p></main></body></html>');
    fs.writeFileSync(part2, '<!doctype html><html lang="fr"><body><main><h2>Partie 2</h2><p>Deuxieme paragraphe.</p></main></body></html>');

    const bootstrapPath = path.join(dir, 'fake-driver-mcp.cjs');
    const capturedLogPath = path.join(dir, 'captured-finalize.json');
    const bootstrap = `
      const fs = require('node:fs');
      const D = require(${JSON.stringify(DRIVER_PATH)});
      const ComprehensiveQa = require(${JSON.stringify(path.join(MCP_DIR, 'remediation_comprehensive_qa.cjs'))});
      const sampleQaHtml = '<!doctype html><html lang="en"><head><title>QA Test</title></head><body><main><h1>QA Test</h1><p>Body</p><img src="a.png" alt="photo.png"></main></body></html>';
      const buildRealQa = async () => {
        const qa = await ComprehensiveQa.runFullThreeStageQa({
          html: sampleQaHtml,
          skipSpeechDryRun: true,
          aiVisualQa: {
            status: 'pass-with-notes',
            pagesInspected: 2,
            totalPdfPages: 2,
            samplingStrategy: 'full',
            findings: [{ page: 1, area: 'alt-text', severity: 'moderate', finding: 'Check diagram caption' }],
          },
        });
        qa.pdfMatterhornAudit = {
          ok: false,
          failedChecks: 1,
          passedChecks: 11,
          totalChecks: 12,
          checkpoints: [{ id: '15-003', passed: false, detail: 'Missing /Scope on TH' }, { id: '01-001', passed: true, detail: 'OK' }],
        };
        qa.stage2 = { ran: true, status: 'warn', failCount: 0, warnCount: 1, issueCount: 1, findings: [{ severity: 'warn', category: 'images', code: 'suspicious-alt-text', detail: 'Filename alt', secretHtml: 'DO_NOT_LEAK_HTML' }] };
        qa.secretDebugBlob = 'SHOULD_BE_STRIPPED';
        return qa;
      };
      const mockMessy = {
        advisoryOnly: true,
        complianceClaim: false,
        rescue: { gateStatus: 'REVIEW_REQUIRED', deKernReplacements: 7, tableRescued: true },
        heuristics: { status: 'CLEAN_TEXT', flags: ['kerning_recovered'] },
        ocrRoute: { route: 'LOCAL_TEXT_OK', status: 'ok', reason: 'Clean text layer' },
        hotspots: { totalHotspots: 3, reviewTier: 'MODERATE', estimatedReviewMinutes: 4, counts: { table: 1, alt: 2 } },
        hugeRawBuffer: 'X'.repeat(50000),
      };
      D.createDriver = () => ({
        remediate: async (o) => {
          if (o.modelBridge) {
            const ans = await o.modelBridge({ kind: 'text', prompt: 'Respond OK' });
            if (ans !== 'OK') throw new Error('unexpected bridge reply: ' + ans);
          }
          return {
            runId: 'qa-wire-run-1',
            accessibleHtml: sampleQaHtml,
            taggedPdfB64: null,
            beforeScore: 55,
            afterScore: 96,
            verificationState: 'complete',
            verdict: { level: 'caution', review: [], cautions: [{ code: 'c1', message: 'Verify chart' }] },
            comprehensiveQa: await buildRealQa(),
            autoMessyPdfAudit: mockMessy,
            stats: { fixPasses: 1 },
          };
        },
        stitchHtmlSections: async ({ parts }) => ({
          ok: true,
          html: parts.map((p) => p.html).join('\\n'),
          stats: { partCount: parts.length },
        }),
        finalizeEdited: async (o) => {
          fs.writeFileSync(${JSON.stringify(capturedLogPath)}, JSON.stringify({
            editedHtmlPath: o.editedHtmlPath,
            applySourceTheme: o.applySourceTheme,
            htmlHasBothParts: String(o.editedHtml || '').includes('Partie 1') && String(o.editedHtml || '').includes('Partie 2'),
          }));
          return {
            runId: 'fin-wire-1',
            accessibleHtml: o.editedHtml,
            taggedPdfB64: null,
            beforeScore: 55,
            afterScore: 94,
            verificationState: 'complete',
            verdict: { level: 'ready', review: [], cautions: [] },
            comprehensiveQa: await buildRealQa(),
            autoMessyPdfAudit: mockMessy,
            stats: {},
          };
        },
        cancelActiveRun: async () => true,
        close: async () => {},
      });
      require(${JSON.stringify(STDIO_ENTRY)});
    `;
    fs.writeFileSync(bootstrapPath, bootstrap);

    const srv = startMcpProcess({
      scriptPath: bootstrapPath,
      env: {
        ALLOFLOW_MCP_ALLOWED_ROOTS: dir,
        ALLOFLOW_MCP_STATE_DIR: path.join(dir, 'state'),
      },
    });
    await srv.init();

    // Verify resource template advertisement
    const tmpl = (await srv.rpc('resources/templates/list', {})).msg.result;
    expect(tmpl.resourceTemplates.some((r) => r.uriTemplate === 'alloflow://agent-runs/{run_id}/status')).toBe(true);

    // Start agent run & subscribe to its live status resource
    const started = (await srv.call('pdf_remediate_agent_start', {
      file_path: srcTxt,
      output_dir: outDir,
      tagged_pdf: false,
    })).result.structuredContent;
    const statusUri = `alloflow://agent-runs/${started.runId}/status`;
    const subRes = await srv.rpc('resources/subscribe', { uri: statusUri });
    expect(subRes.msg.error).toBeUndefined();

    // Poll once, answer, wait for completion
    const req1 = (await srv.call('remediation_agent_requests', { run_id: started.runId, wait_seconds: 2 })).result.structuredContent;
    expect(req1.pendingRequests).toHaveLength(1);
    const done = (await srv.call('remediation_agent_respond_batch', {
      run_id: started.runId,
      responses: [{ request_id: req1.pendingRequests[0].requestId, text: 'OK' }],
      wait_seconds: 3,
    })).result.structuredContent;
    expect(done.status).toBe('completed');

    // Read subscribed resource & verify resource update notification fired
    const readStatus = (await srv.rpc('resources/read', { uri: statusUri })).msg.result;
    const parsedStatus = JSON.parse(readStatus.contents[0].text);
    expect(parsedStatus.runId).toBe(started.runId);
    expect(parsedStatus.status).toBe('completed');
    expect(srv.notifications.some((n) => n.method === 'notifications/resources/updated' && n.params && n.params.uri === statusUri)).toBe(true);

    // Verify comprehensiveQa & autoMessyPdfAudit made it to BOTH structuredContent and report JSON (and stripped internal fields)
    const reportPath = done.result.files.report;
    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    for (const target of [done.result, report]) {
      expect(target.comprehensiveQa).toMatchObject({
        schema: 'alloflow.comprehensive_qa.v1',
        advisoryOnly: true,
        complianceClaim: false,
        overallStatus: 'needs_fix',
        visionQaRan: true,
      });
      expect(target.comprehensiveQa.stage1.failCount).toBeGreaterThanOrEqual(1);
      expect(target.comprehensiveQa.stage1.pillars.visual_and_alt_text.findings[0]).toMatchObject({ code: 'generic-or-filename-alt', severity: 'fail' });
      expect(target.comprehensiveQa.pdfMatterhornAudit).toMatchObject({ ok: false, failedChecks: 1, passedChecks: 11, totalChecks: 12 });
      expect(target.comprehensiveQa.pdfMatterhornAudit.failedCheckpoints).toEqual([{ id: '15-003', detail: 'Missing /Scope on TH' }]);
      expect(target.comprehensiveQa.stage2).toMatchObject({ ran: true, status: 'warn', warnCount: 1 });
      expect(target.comprehensiveQa.stage3).toMatchObject({ ran: true, status: 'pass-with-notes', pagesInspected: 2, totalPdfPages: 2 });
      expect(target.comprehensiveQa.secretDebugBlob).toBeUndefined();
      expect(JSON.stringify(target.comprehensiveQa)).not.toContain('DO_NOT_LEAK_HTML');
      expect(target.autoMessyPdfAudit).toMatchObject({
        advisoryOnly: true,
        complianceClaim: false,
        rescue: { gateStatus: 'REVIEW_REQUIRED', deKernReplacements: 7, tableRescued: true },
        heuristics: { status: 'CLEAN_TEXT', flags: ['kerning_recovered'] },
        ocrRoute: { route: 'LOCAL_TEXT_OK', status: 'ok' },
        hotspots: { totalHotspots: 3, reviewTier: 'MODERATE', estimatedReviewMinutes: 4 },
      });
      expect(target.autoMessyPdfAudit.hugeRawBuffer).toBeUndefined();
    }

    // Verify pdf_finalize_edited_html with edited_html_parts writes a .html stitched file cleanly
    const finCall = await srv.call('pdf_finalize_edited_html', {
      file_path: srcPdf,
      edited_html_parts: [part1, part2],
      output_dir: outDir,
      confirmed_by: 'QA Reviewer',
      validate_ua: false,
      apply_source_theme: true,
    });
    expect(finCall.error).toBeUndefined();
    const finRes = finCall.result;
    expect(finRes.isError).toBe(false);
    const captured = JSON.parse(fs.readFileSync(capturedLogPath, 'utf8'));
    expect(captured.htmlHasBothParts).toBe(true);
    expect(captured.applySourceTheme).toBe(true);
    const stitchedFiles = fs.readdirSync(outDir).filter((f) => f.includes('-stitched'));
    expect(stitchedFiles.length).toBeGreaterThanOrEqual(1);
    expect(stitchedFiles.every((f) => f.endsWith('.html'))).toBe(true);

    // Verify pdf_remediate_agent_start + remediation_agent_resume preserves editedHtmlParts & applySourceTheme
    const partsStart = (await srv.call('pdf_remediate_agent_start', {
      file_path: srcPdf,
      edited_html_parts: [part1, part2],
      output_dir: outDir,
      confirmed_by: 'Resume Reviewer',
      apply_source_theme: true,
      validate_ua: false,
      export_mode: 'clean_rebuild',
    }));
    expect(partsStart.error).toBeUndefined();
    const partsRunId = partsStart.result.structuredContent.runId;
    let partsDone;
    for (let i = 0; i < 20; i += 1) {
      partsDone = (await srv.call('remediation_agent_requests', { run_id: partsRunId, wait_seconds: 1 })).result.structuredContent;
      if (partsDone.status !== 'running') break;
    }
    expect(partsDone.status).toBe('completed');
    const resumedCall = await srv.call('remediation_agent_resume', { run_id: partsRunId });
    expect(resumedCall.error).toBeUndefined();
    expect(resumedCall.result.isError).toBe(false);
    expect(resumedCall.result.structuredContent.runId).toBe(partsRunId);
    let finalResumed;
    for (let i = 0; i < 20; i += 1) {
      finalResumed = (await srv.call('remediation_agent_requests', { run_id: partsRunId, wait_seconds: 1 })).result.structuredContent;
      if (finalResumed.status !== 'running') break;
    }
    expect(finalResumed.status).toBe('completed');
    const capturedAfterResume = JSON.parse(fs.readFileSync(capturedLogPath, 'utf8'));
    expect(capturedAfterResume.htmlHasBothParts).toBe(true);
    expect(capturedAfterResume.applySourceTheme).toBe(true);

    await srv.close();
  });

  it('rejects oversized inputs in day2_* handlers, checks bundled veraPDF honestly, and runs exposed compliance & OCR tools offline', async () => {
    const dir = makeTempDir('alloflow-refine-day2-');
    const expectedVeraJar = path.join(ROOT, 'verapdf', 'verapdf-cli.jar');

    const hugeHtml = path.join(dir, 'oversized.html');
    fs.writeFileSync(hugeHtml, Buffer.alloc(25 * 1024 * 1024 + 512, 0x20));

    const pkgDir = path.join(dir, 'showcase-pkg');
    fs.mkdirSync(pkgDir, { recursive: true });
    fs.writeFileSync(path.join(pkgDir, 'README.txt'), 'Sample showcase package\n');

    const srv = startMcpProcess({
      env: {
        ALLOFLOW_MCP_TOOLSETS: 'all,day2,compliance',
        ALLOFLOW_MCP_ALLOWED_ROOTS: dir,
        ALLOFLOW_MCP_STATE_DIR: path.join(dir, 'state'),
      },
    });
    await srv.init();

    // 1. Oversized file rejected by authorizedReadBoundedFileSync in day2_* handlers
    for (const [toolName, args] of [
      ['day2_analyze_review_hotspots', { html_path: hugeHtml }],
      ['day2_generate_speech_walkthrough', { html_path: hugeHtml }],
      ['day2_evaluate_decision_rubric', { html_path: hugeHtml }],
      ['day2_auto_rescue_messy_pdf', { html_path: hugeHtml }],
    ]) {
      const resp = await srv.call(toolName, args);
      const errText = resp.error ? resp.error.message : JSON.stringify(resp.result);
      expect(resp.error || (resp.result && resp.result.isError), toolName).toBeTruthy();
      expect(errText, toolName).toMatch(/exceeds maximum allowed size/i);
    }

    // 2. day2_check_runtime_prerequisites resolves bundled veraPDF via ASSETS_ROOT & chromium.found === installed
    const prereq = (await srv.call('day2_check_runtime_prerequisites', {})).result;
    expect(prereq.isError).toBe(false);
    if (fs.existsSync(expectedVeraJar)) {
      expect(prereq.structuredContent.prerequisites.verapdf.source).toBe('bundled_jar');
    }
    const chrom = prereq.structuredContent.prerequisites.playwrightChromium.chromium;
    expect(chrom.found).toBe(Boolean(chrom.installed));

    // 3. day2_list_ocr_language_packs runs strictly offline
    const packs = (await srv.call('day2_list_ocr_language_packs', { include_missing: true })).result;
    expect(packs.isError).toBe(false);
    expect(packs.structuredContent.ok).toBe(true);
    expect(packs.structuredContent.advisoryOnly).toBe(true);
    expect(packs.structuredContent.complianceClaim).toBe(false);
    expect(packs.structuredContent.allowlistedCodes).toContain('eng');
    expect(Array.isArray(packs.structuredContent.packs)).toBe(true);

    // 4. day2_build_title_ii_evidence_binder builds offline HTML + manifest
    const binderOut = path.join(dir, 'BINDER_OUT.html');
    const binder = (await srv.call('day2_build_title_ii_evidence_binder', {
      package_dir: pkgDir,
      org_name: 'Sample School District',
      contact_email: 'accessibility@example.edu',
      output_path: binderOut,
    })).result;
    expect(binder.isError).toBe(false);
    expect(binder.structuredContent.ok).toBe(true);
    expect(binder.structuredContent.advisoryOnly).toBe(true);
    expect(binder.structuredContent.complianceClaim).toBe(false);
    expect(fs.existsSync(binderOut)).toBe(true);
    expect(fs.existsSync(binder.structuredContent.manifestPath)).toBe(true);
    expect(fs.readFileSync(binderOut, 'utf8')).toContain('Sample School District');

    await srv.close();
  });

  it('discovers GUI-installed JDKs across Windows/macOS/Linux newest-first while respecting explicit overrides', () => {
    const dir = makeTempDir('alloflow-jdk-discovery-');

    // Mock Windows Adoptium + Zulu layout
    const pf = path.join(dir, 'ProgramFiles');
    const jdk17 = path.join(pf, 'Eclipse Adoptium', 'jdk-17.0.10-hotspot', 'bin', 'java.exe');
    const jdk21 = path.join(pf, 'Eclipse Adoptium', 'jdk-21.0.5-hotspot', 'bin', 'java.exe');
    fs.mkdirSync(path.dirname(jdk17), { recursive: true });
    fs.mkdirSync(path.dirname(jdk21), { recursive: true });
    fs.writeFileSync(jdk17, 'stub');
    fs.writeFileSync(jdk21, 'stub');

    const winCands = EpubValidation.discoverJavaCandidates({
      platform: 'win32',
      env: { ProgramFiles: pf },
    });
    expect(winCands[0]).toBe('java');
    expect(winCands.indexOf(jdk21)).toBeGreaterThan(0);
    expect(winCands.indexOf(jdk21)).toBeLessThan(winCands.indexOf(jdk17));

    // Strict explicit override returns single candidate only
    expect(EpubValidation.discoverJavaCandidates({ explicitBin: '/custom/java' })).toEqual(['/custom/java']);

    // Candidate fallback when bare `java` fails with ENOENT
    const tried = [];
    const probe = EpubValidation.javaRuntime(null, {
      candidates: ['java', jdk21],
      spawnSync: (bin) => {
        tried.push(bin);
        if (bin === 'java') return { error: Object.assign(new Error('spawn java ENOENT'), { code: 'ENOENT' }) };
        return { status: 0, stderr: 'openjdk version "21.0.5" 2024-10-15\n', stdout: '' };
      },
    });
    expect(tried).toEqual(['java', jdk21]);
    expect(probe.present).toBe(true);
    expect(probe.java).toBe(jdk21);
    expect(probe.version).toBe('21.0.5');
  });

  it('supports standalone --bundle resolution in alloflow-review CLI and pure-Node ZIP inspection in verify_mcpb_release', async () => {
    const parsed = ReviewCli.parseArgs(['--root', './inbox', '--port', '4200', '--bundle', './test.mcpb', '--no-download', '--version', '0.19.0']);
    expect(parsed).toMatchObject({
      rootDir: './inbox',
      port: 4200,
      bundle: './test.mcpb',
      noDownload: true,
      version: '0.19.0',
    });

    // Resolve server/day2_review_server.cjs from a bundled .mcpb archive without requiring checkout path
    const dir = makeTempDir('alloflow-review-zip-');
    const fakeMcpb = path.join(dir, 'alloflow-remediation.mcpb');
    const fakeCache = path.join(dir, 'cache');
    const manifestObj = {
      manifest_version: '0.3',
      name: 'alloflow-remediation',
      version: '0.19.0',
      tools: Array.from({ length: 50 }, (_, i) => ({ name: 't' + i, description: 'd' })),
      prompts: [{ name: 'p1' }, { name: 'p2' }, { name: 'p3' }, { name: 'p4' }],
      user_config: { toolsets: { type: 'string' } },
    };
    // Minimal 512x512 PNG header (signature + length + 'IHDR' + width + height)
    const fakePng = Buffer.alloc(24);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(fakePng, 0);
    fakePng.writeUInt32BE(13, 8);
    Buffer.from('IHDR', 'ascii').copy(fakePng, 12);
    fakePng.writeUInt32BE(512, 16);
    fakePng.writeUInt32BE(512, 20);

    fs.writeFileSync(fakeMcpb, buildMinimalZip({
      'manifest.json': JSON.stringify(manifestObj),
      'icon.png': fakePng,
      'assets/placeholder.txt': 'ok',
      'skills/alloflow-pdf-remediation/SKILL.md': '# Skill\n',
      'server/alloflow-remediation-mcp-stdio.cjs': '// server',
      'server/day2_review_server.cjs': 'module.exports = { createReviewServer: () => ({}) };',
      'server/messy_pdf_heuristics.cjs': '// bar2',
    }));

    // Verify pure-Node ZIP reader works with zero Python dependency
    const zipInfo = ReleaseVerifier.inspectMcpbViaNode(fakeMcpb, ReleaseVerifier.BAR2_MODULES, ['alloflow-remediation-mcp-stdio.cjs', 'day2_review_server.cjs']);
    expect(ReleaseVerifier.BAR2_MODULES).toHaveLength(8);
    expect(zipInfo.hasManifest).toBe(true);
    expect(zipInfo.hasIcon).toBe(true);
    expect(zipInfo.manifest.version).toBe('0.19.0');
    expect(zipInfo.serverHashes['day2_review_server.cjs']).toMatch(/^[a-f0-9]{64}$/);
    expect(zipInfo.bar2Hashes['messy_pdf_heuristics.cjs']).toMatch(/^[a-f0-9]{64}$/);
    expect(ReleaseVerifier.readPngDimensions(Buffer.from(zipInfo.iconPngBase64, 'base64'))).toEqual({ width: 512, height: 512 });

    // Verify alloflow-review resolves bundled server/day2_review_server.cjs when --bundle is given
    const resolved = await ReviewCli.resolveReviewServerPath({
      bundle: fakeMcpb,
      cacheDir: fakeCache,
      noDownload: true,
    });
    expect(resolved).toBeTruthy();
    expect(resolved.replace(/\\/g, '/')).toMatch(/server\/day2_review_server\.cjs$/);
  });

  it('verifies staged vendor assetsAlias entries safely in bundle_manager and rejects traversal or hash mismatch', () => {
    const BundleManager = require(path.join(MCP_DIR, 'launcher', 'lib', 'bundle_manager.cjs'));
    const crypto = require('node:crypto');
    const dir = makeTempDir('alloflow-bm-alias-');
    const assetPayload = Buffer.from('console.log("deduped-asset");\n', 'utf8');
    const assetSha = crypto.createHash('sha256').update(assetPayload).digest('hex');
    const assetRel = 'runtime_assets/document/pdfjs.min.js';
    const assetPath = path.join(dir, 'assets', ...assetRel.split('/'));
    fs.mkdirSync(path.dirname(assetPath), { recursive: true });
    fs.writeFileSync(assetPath, assetPayload);

    const vendorDir = path.join(dir, 'server', 'vendor');
    fs.mkdirSync(vendorDir, { recursive: true });
    fs.writeFileSync(path.join(vendorDir, 'manifest.json'), JSON.stringify({
      schema: 1,
      files: [{ path: 'pdfjs.min.js', assetsAlias: assetRel, bytes: assetPayload.length, sha256: assetSha }],
    }));

    expect(BundleManager.verifyVendorManifestIfPresent(dir)).toEqual({ checked: 1 });

    // Tampered hash fails closed
    fs.writeFileSync(assetPath, Buffer.from('console.log("tampered-asset");\n', 'utf8'));
    expect(() => BundleManager.verifyVendorManifestIfPresent(dir)).toThrow(/size mismatch|SHA-256 mismatch/i);

    // Path traversal alias fails closed
    fs.writeFileSync(path.join(vendorDir, 'manifest.json'), JSON.stringify({
      schema: 1,
      files: [{ path: 'pdfjs.min.js', assetsAlias: 'runtime_assets/document/../../manifest.json', bytes: assetPayload.length, sha256: assetSha }],
    }));
    expect(() => BundleManager.verifyVendorManifestIfPresent(dir)).toThrow(/Unsafe vendor manifest assetsAlias/i);
  });

  it('hardens day2_intake_queue with cross-process lockfiles, stale-PID reclaim, and unified veraPDF/Playwright resolution', async () => {
    const Queue = require(path.join(MCP_DIR, 'day2_intake_queue.cjs'));
    const dir = makeTempDir('alloflow-queue-lock-');

    // Re-entrant sync & async locking works cleanly and removes .queue.lock on exit
    const res = Queue.withQueueLockSync(dir, () => Queue.withQueueLockSync(dir, () => 'nested-ok'));
    expect(res).toBe('nested-ok');
    expect(fs.existsSync(path.join(dir, '.queue.lock'))).toBe(false);

    // Stale lock from a dead PID is reclaimed automatically
    fs.writeFileSync(path.join(dir, '.queue.lock'), JSON.stringify({ pid: 999999, startedAt: Date.now() - 10 * 60 * 1000 }));
    const initRes = Queue.initWorkspace(dir);
    expect(initRes.rootDir).toBe(path.resolve(dir));
    expect(fs.existsSync(path.join(dir, '.queue.lock'))).toBe(false);

    // Unified veraPDF lookup respects ALLOFLOW_MCP_VERAPDF_CLI
    const fakeJar = path.join(dir, 'custom-verapdf.jar');
    fs.writeFileSync(fakeJar, 'jar');
    const prevCli = process.env.ALLOFLOW_MCP_VERAPDF_CLI;
    process.env.ALLOFLOW_MCP_VERAPDF_CLI = fakeJar;
    try {
      expect(Queue.findVerapdfJar()).toBe(fakeJar);
    } finally {
      if (prevCli === undefined) delete process.env.ALLOFLOW_MCP_VERAPDF_CLI;
      else process.env.ALLOFLOW_MCP_VERAPDF_CLI = prevCli;
    }
  });

  it('handles Google Drive virus-scan interstitial retry with atomic symlink-safe writes', async () => {
    const GoogleIntake = require(path.join(MCP_DIR, 'remediation_google_intake.cjs'));
    const dir = makeTempDir('alloflow-gdrive-a2-');
    const calls = [];
    const saved = await GoogleIntake.fetchPublicGoogleDocToFile(
      'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view',
      dir,
      {
        fileStem: 'large_district_budget',
        fetchImpl: async (url) => {
          calls.push(url);
          if (calls.length === 1) {
            return {
              ok: true,
              status: 200,
              url,
              headers: { get: () => 'text/html; charset=utf-8' },
              arrayBuffer: async () => Buffer.from('<!doctype html><html><body>Google Drive - Virus scan warning <a id="uc-download-link" href="/download?confirm=t">Download anyway</a></body></html>'),
            };
          }
          return {
            ok: true,
            status: 200,
            url,
            headers: { get: () => 'application/pdf' },
            arrayBuffer: async () => Buffer.from('%PDF-1.7\n1 0 obj<<>>endobj\n%%EOF'),
          };
        },
      }
    );
    expect(calls).toHaveLength(2);
    expect(calls[1]).toContain('drive.usercontent.google.com/download');
    expect(calls[1]).toContain('confirm=t');
    expect(saved.ext).toBe('.pdf');
    expect(fs.existsSync(saved.filePath)).toBe(true);
    expect(fs.readdirSync(dir).some((f) => f.endsWith('.tmp'))).toBe(false);
  });

  it('streams WAV headers and PCM slices in mergeWavs without full-file readFileSync', () => {
    const Narration = require(path.join(MCP_DIR, 'remediation_narration.cjs'));
    const dir = makeTempDir('alloflow-wav-stream-');
    const makeWav = (sampleRate, samples) => {
      const pcm = Buffer.alloc(samples.length * 2);
      samples.forEach((v, i) => pcm.writeInt16LE(v, i * 2));
      const hdr = Buffer.alloc(44);
      hdr.write('RIFF'); hdr.writeUInt32LE(pcm.length + 36, 4); hdr.write('WAVEfmt ', 8);
      hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22);
      hdr.writeUInt32LE(sampleRate, 24); hdr.writeUInt32LE(sampleRate * 2, 28);
      hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34);
      hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
      return Buffer.concat([hdr, pcm]);
    };
    const w1 = path.join(dir, 'c1.wav');
    const w2 = path.join(dir, 'c2.wav');
    const out = path.join(dir, 'merged.wav');
    fs.writeFileSync(w1, makeWav(24000, [10, -20, 30, -40]));
    fs.writeFileSync(w2, makeWav(24000, [50, -60]));

    const info1 = Narration.wavInfoFromFile(w1);
    expect(info1.length).toBe(8);
    expect(info1.start).toBe(44);
    const dur = Narration.mergeWavs([w1, w2], out);
    expect(dur).toBeCloseTo(6 / 24000, 6);
    const mergedBytes = fs.readFileSync(out);
    const mergedInfo = Narration.wavInfo(mergedBytes);
    expect(Array.from({ length: 6 }, (_, i) => mergedBytes.readInt16LE(mergedInfo.start + i * 2))).toEqual([10, -20, 30, -40, 50, -60]);
  });

  it('propagates --toolsets and --java-bin in launcher setup/print-config, prunes expired state files, and sweeps STATE_DIR at server boot + emits HTTP SSE heartbeats', async () => {
    const HostSetup = require(path.join(MCP_DIR, 'launcher', 'lib', 'host_setup.cjs'));
    const LauncherCli = require(path.join(MCP_DIR, 'launcher', 'bin', 'alloflow-remediation-mcp.cjs'));
    const http = require('node:http');

    // 1. Launcher CLI & host_setup --toolsets + --java-bin + state-prune
    const parsed = LauncherCli.parseArgs(['setup', '--host', 'codex', '--toolsets', 'quick', '--java-bin', '/opt/jdk/bin/java']);
    expect(parsed.opts.toolsets).toBe('quick');
    expect(parsed.opts.javaBin).toBe('/opt/jdk/bin/java');

    const bundle = {
      version: '0.19.0',
      serverEntry: '/tmp/server.cjs',
      assetsDir: '/tmp/assets',
      skillsDir: '/tmp/skills',
      skillFile: '/tmp/skills/alloflow-pdf-remediation/SKILL.md',
    };
    const codexBlock = HostSetup.formatHostConfigSnippet('codex', bundle, { toolsets: 'quick', javaBin: '/opt/jdk/bin/java' });
    expect(codexBlock).toContain('ALLOFLOW_MCP_TOOLSETS = "quick"');
    expect(codexBlock).toContain('ALLOFLOW_MCP_JAVA_BIN = "/opt/jdk/bin/java"');

    // 2. Expired state-prune dry-run + live delete
    const stateDir = makeTempDir('alloflow-state-prune-');
    const agentRunsDir = path.join(stateDir, 'agent-runs');
    const narrCompDir = path.join(stateDir, 'narration-completions');
    fs.mkdirSync(agentRunsDir, { recursive: true });
    fs.mkdirSync(narrCompDir, { recursive: true });
    const oldAgentFile = path.join(agentRunsDir, 'arun-11111111-1111-1111-1111-111111111111.json');
    const freshAgentFile = path.join(agentRunsDir, 'arun-22222222-2222-2222-2222-222222222222.json');
    const oldCompFile = path.join(narrCompDir, 'a'.repeat(64) + '.json');
    fs.writeFileSync(oldAgentFile, '{"schema":1}');
    fs.writeFileSync(freshAgentFile, '{"schema":1}');
    fs.writeFileSync(oldCompFile, '{"schema":1}');
    const oldDate = new Date(Date.now() - 40 * 86400000);
    fs.utimesSync(oldAgentFile, oldDate, oldDate);
    fs.utimesSync(oldCompFile, oldDate, oldDate);

    const dry = LauncherCli.pruneStateDir(stateDir, { maxAgeDays: 30, dryRun: true });
    expect(dry.removed).toHaveLength(2);
    expect(fs.existsSync(oldAgentFile)).toBe(true);

    // 3. Boot stdio+HTTP server against that stateDir -> auto-sweeps expired agent-runs & narration-completions,
    // reports stateDirBytes in capabilities, and emits periodic SSE keepalive heartbeats
    const token = 'test-heartbeat-token-0123456789abcdef';
    const srv = startMcpProcess({
      env: {
        ALLOFLOW_MCP_STATE_DIR: stateDir,
        ALLOFLOW_MCP_HTTP_PORT: '0',
        ALLOFLOW_MCP_HTTP_TOKEN: token,
        ALLOFLOW_MCP_SSE_HEARTBEAT_MS: '150',
      },
    });
    await srv.init();
    const cap = (await srv.call('remediation_capabilities', {})).result.structuredContent;
    expect(typeof cap.jobs.stateDirBytes).toBe('number');
    expect(cap.jobs.stateDirBytes).toBeGreaterThanOrEqual(0);
    expect(fs.existsSync(oldAgentFile)).toBe(false);
    expect(fs.existsSync(oldCompFile)).toBe(false);
    expect(fs.existsSync(freshAgentFile)).toBe(true);

    // Connect to SSE endpoint and verify `: keepalive` comment arrives
    const httpPort = cap.transports && cap.transports.http && cap.transports.http.port;
    expect(Number.isInteger(httpPort) && httpPort > 0).toBe(true);
    const sseData = await new Promise((resolve, reject) => {
      const req = http.request({
        host: '127.0.0.1',
        port: httpPort,
        path: '/mcp',
        method: 'GET',
        headers: { Authorization: 'Bearer ' + token, Accept: 'text/event-stream' },
      }, (res) => {
        let chunkAcc = '';
        const timer = setTimeout(() => { req.destroy(); reject(new Error('SSE keepalive timed out; got=' + chunkAcc)); }, 5000);
        res.setEncoding('utf8');
        res.on('data', (d) => {
          chunkAcc += d;
          if (chunkAcc.includes(': keepalive')) {
            clearTimeout(timer);
            req.destroy();
            resolve(chunkAcc);
          }
        });
      });
      req.on('error', (err) => {
        if (err && err.code === 'ECONNRESET') return;
        reject(err);
      });
      req.end();
    });
    expect(sseData).toContain(': keepalive');
    await srv.close();
  });

  it('bounds site_pdf_monitor response sizes, follows validated HTTPS redirects, blocks SSRF redirects, and hardens decision_model_adapter fetch & calibration reads', async () => {
    const SiteMonitor = require(path.join(MCP_DIR, 'site_pdf_monitor.cjs'));
    const Decision = require(path.join(MCP_DIR, 'decision_model_adapter.cjs'));

    // 1. Valid same-origin 301 redirect succeeds; private-IP redirect is blocked; oversized body fails cleanly
    const seenUrls = [];
    const snap = await SiteMonitor.discoverSitePdfs({
      seedUrl: 'https://district.example.org/docs',
      skipSitemap: true,
      fetchHeadMetadata: false,
      maxResponseBytes: 4096,
      fetchImpl: async (url) => {
        seenUrls.push(url);
        if (url === 'https://district.example.org/docs') {
          return { status: 301, ok: false, headers: { get: (k) => (k.toLowerCase() === 'location' ? '/docs/' : null) } };
        }
        if (url === 'https://district.example.org/docs/') {
          return {
            status: 200,
            ok: true,
            headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'text/html' : null) },
            text: async () => '<html><body><a href="/files/policy.pdf">Policy</a><a href="/huge">Huge</a><a href="/ssrf">SSRF</a></body></html>',
          };
        }
        if (url === 'https://district.example.org/huge') {
          return {
            status: 200,
            ok: true,
            headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'text/html' : null) },
            text: async () => 'A'.repeat(10000),
          };
        }
        if (url === 'https://district.example.org/ssrf') {
          return { status: 302, ok: false, headers: { get: (k) => (k.toLowerCase() === 'location' ? 'http://127.0.0.1/admin' : null) } };
        }
        return { status: 404, ok: false, headers: { get: () => null }, text: async () => '' };
      },
    });
    expect(seenUrls).toContain('https://district.example.org/docs/');
    expect(snap.pdfs.map((p) => p.url)).toEqual(['https://district.example.org/files/policy.pdf']);
    expect(snap.errors.some((e) => e.url.endsWith('/huge') && /exceeds maximum allowed size/i.test(e.error))).toBe(true);
    expect(snap.errors.some((e) => e.url.endsWith('/ssrf') && /Blocked unsafe redirect/i.test(e.error))).toBe(true);

    // 2. decision_model_adapter passes redirect:'error' & credentials:'omit' and rejects oversized responses fail-closed
    let capturedInit = null;
    const decRes = await Decision.evaluateDecisions({
      html: '<html><body><h1>Public Handbook</h1><p>Welcome.</p></body></html>',
      enableDecisionModel: true,
      isPublicNonFerpa: true,
      provider: 'gemini_decision',
      geminiApiKey: 'AIzaSyFakeTestKeyForUnitTest123456',
      fetchImpl: async (_url, init) => {
        capturedInit = init;
        return { ok: true, status: 200, text: async () => 'X'.repeat(3 * 1024 * 1024) };
      },
    });
    expect(capturedInit).toMatchObject({ redirect: 'error', credentials: 'omit' });
    expect(decRes.providerUsed).toBe('offline_heuristic');
    expect(decRes.fallbackUsed).toBe(true);
    expect(decRes.fallbackReason).toBe('RESPONSE_TOO_LARGE');
  });

  it('derives manifest tools programmatically, deduplicates all 9 vendor assets via assetsAlias, prunes staged types/maps, and stages dev-tools companions', { timeout: 60000 }, () => {
    const Builder = require(path.join(MCP_DIR, 'build_mcpb.cjs'));
    const Artifact = require(path.join(MCP_DIR, 'verify_mcpb_artifact.cjs'));
    const BundleManager = require(path.join(MCP_DIR, 'launcher', 'lib', 'bundle_manager.cjs'));
    const Driver = require(DRIVER_PATH);

    // 1. Manifest parity with live catalog + new optional user_config & env wiring
    const manifest = Builder.buildManifest();
    expect(manifest.tools).toEqual(Catalog.TOOLS.map((t) => ({ name: t.name, description: t.description })));
    expect(manifest.description).toContain('PDF/UA-2');
    expect(manifest.user_config.model_backend).toMatchObject({ type: 'string', required: false });
    expect(manifest.user_config.java_bin).toMatchObject({ type: 'string', required: false });
    expect(manifest.user_config.toolsets.description).toMatch(/quick.*auditor.*all,day2,compliance/i);
    expect(manifest.server.mcp_config.env.ALLOFLOW_MCP_MODEL_BACKEND).toBe('${user_config.model_backend}');
    expect(manifest.server.mcp_config.env.ALLOFLOW_MCP_JAVA_BIN).toBe('${user_config.java_bin}');

    // 2. Source-file inventory omits legacy view_pdf_audit_module.js, includes dev-tools companions, and finds all 9 exact vendor duplicates
    const sourceFiles = Builder.getBundleSourceFiles({ includeRuntime: false });
    expect(sourceFiles['assets/view_pdf_audit_module.js']).toBeUndefined();
    expect(sourceFiles['assets/document_exporters_module.js']).toBeTruthy();
    expect(sourceFiles['server/day2_review_server.cjs']).toBe(path.join(ROOT, 'dev-tools', 'day2_review_server.cjs'));
    expect(sourceFiles['server/validate_showcase_package.cjs']).toBe(path.join(ROOT, 'dev-tools', 'validate_showcase_package.cjs'));

    const aliasMap = Builder.computeVendorAssetAliasMap();
    expect(aliasMap.size).toBe(9);
    for (const expectedDup of [
      'pdfjs.min.js',
      'pdf.worker.min.js',
      'pdf-lib.min.js',
      'fontkit.umd.min.js',
      'pako.min.js',
      'tesseract.min.js',
      'tesseract.worker.min.js',
      'tesseract-core-simd-lstm.wasm',
      'tesseract-core-simd-lstm.wasm.js',
    ]) {
      expect(aliasMap.has(expectedDup), expectedDup).toBe(true);
      expect(sourceFiles['server/vendor/' + expectedDup]).toBeUndefined();
    }

    // 3. Real stageBundle() deduplicates vendor/, keeps git vendor/manifest.json untouched,
    // and passes Artifact.assertSourceBytes, BundleManager.verifyVendorManifestIfPresent, and Driver.loadVendorBundle
    const gitVendorManifestBefore = fs.readFileSync(path.join(MCP_DIR, 'vendor', 'manifest.json'), 'utf8');
    const staged = makeTempDir('alloflow-waveb-stage-');
    Builder.stageBundle(staged);
    expect(fs.readFileSync(path.join(MCP_DIR, 'vendor', 'manifest.json'), 'utf8')).toBe(gitVendorManifestBefore);
    expect(fs.existsSync(path.join(staged, 'server', 'day2_review_server.cjs'))).toBe(true);
    expect(fs.existsSync(path.join(staged, 'server', 'validate_showcase_package.cjs'))).toBe(true);
    expect(fs.existsSync(path.join(staged, 'assets', 'view_pdf_audit_module.js'))).toBe(false);
    for (const dup of aliasMap.keys()) {
      expect(fs.existsSync(path.join(staged, 'server', 'vendor', dup)), dup).toBe(false);
    }

    expect(Artifact.assertSourceBytes(staged, undefined, { requirePlaywright: false }).checkedFiles).toBeGreaterThan(50);
    const expectedStagedManifest = Builder.computeExpectedStagedVendorManifest({ corePdf: false });
    const bmRes = BundleManager.verifyVendorManifestIfPresent(staged);
    expect(bmRes.checked).toBe(expectedStagedManifest.files.filter((e) => e.normalization !== 'lf').length);
    const loadedVendor = Driver.verifyVendorBundle({
      vendorRoot: path.join(staged, 'server', 'vendor'),
      assetsRoot: path.join(staged, 'assets'),
    });
    expect(loadedVendor.present).toBe(true);
    expect(loadedVendor.hashVerified).toBe(true);
    expect(loadedVendor.files).toBe(expectedStagedManifest.files.length);

    // 4. pruneStagedNodeModules deletes .d.ts / .map while preserving .js, package.json, LICENSE
    const nmDir = path.join(makeTempDir('alloflow-prune-nm-'), 'node_modules', 'pkg');
    fs.mkdirSync(nmDir, { recursive: true });
    fs.writeFileSync(path.join(nmDir, 'index.js'), 'module.exports = 1;');
    fs.writeFileSync(path.join(nmDir, 'index.d.ts'), 'export declare const x: number;');
    fs.writeFileSync(path.join(nmDir, 'index.js.map'), '{"version":3}');
    fs.writeFileSync(path.join(nmDir, 'index.cjs.map'), '{"version":3}');
    fs.writeFileSync(path.join(nmDir, 'types.d.cts'), 'export {};');
    fs.writeFileSync(path.join(nmDir, 'LICENSE'), 'MIT');
    fs.writeFileSync(path.join(nmDir, 'package.json'), '{"name":"pkg"}');
    const pruned = Builder.pruneStagedNodeModules(path.dirname(nmDir));
    expect(pruned.filesRemoved).toBe(4);
    expect(fs.existsSync(path.join(nmDir, 'index.js'))).toBe(true);
    expect(fs.existsSync(path.join(nmDir, 'LICENSE'))).toBe(true);
    expect(fs.existsSync(path.join(nmDir, 'package.json'))).toBe(true);
    expect(fs.existsSync(path.join(nmDir, 'index.d.ts'))).toBe(false);
    expect(fs.existsSync(path.join(nmDir, 'index.js.map'))).toBe(false);
  });

  it('catches Wave B Stage 1 QA defects (title, lang, dangling label, figure empty alt, nested tables, accented hyphen splits) and resolves pdf-lib/CLI from deduplicated assets', async () => {
    const ComprehensiveQa = require(path.join(MCP_DIR, 'remediation_comprehensive_qa.cjs'));
    const AcroForm = require(path.join(MCP_DIR, 'remediation_acroform_overlay.cjs'));
    const Sanitizer = require(path.join(MCP_DIR, 'remediation_active_content_sanitizer.cjs'));
    const Driver = require(DRIVER_PATH);

    // 1. Stage 1 checks: missing title, missing html lang, dangling label for, figure caption w/ empty img alt,
    // nested table safe extraction, and accented/capitalized hyphen splits
    const badHtml = `<!doctype html><html><head></head><body><main>
      <h1>Quarterly Report</h1>
      <figure><img src="chart.png" alt=""><figcaption>Figure 1: Enrollment growth</figcaption></figure>
      <label for="nonexistent-field">Student Name</label>
      <p>Responsibil- ity across departments improved.</p>
      <p>Éduca- tion funding rose steadily.</p>
      <p>Communica- tion timelines were updated.</p>
      <table><caption>Outer</caption><tr><th scope="col">A</th><th scope="col">B</th></tr>
        <tr><td>1</td><td><table><tr><th>Inner</th></tr><tr><td>x</td></tr></table></td></tr>
      </table>
    </main></body></html>`;
    const qa = ComprehensiveQa.runComprehensiveQaPass(badHtml);
    const allCodes = Object.values(qa.pillars).flatMap((p) => (p.findings || []).map((f) => f.code));
    expect(allCodes).toContain('missing-document-title');
    expect(allCodes).toContain('missing-html-lang');
    expect(allCodes).toContain('dangling-label-for');
    expect(allCodes).toContain('empty-alt-inside-captioned-figure');
    expect(allCodes).toContain('hyphenated-line-breaks');
    // Balanced top-level table extractor counts the 1 outer table cleanly without corrupting column counts
    expect(qa.pillars.screen_reader_and_tables.metrics.tableCount).toBe(1);

    // Generic title warning
    const genericTitleQa = ComprehensiveQa.runComprehensiveQaPass(
      '<!doctype html><html lang="en"><head><title>Untitled Document</title></head><body><main><h1>Hello</h1><p>Body text.</p></main></body></html>'
    );
    const genCodes = Object.values(genericTitleQa.pillars).flatMap((p) => (p.findings || []).map((f) => f.code));
    expect(genCodes).toContain('generic-document-title');
    expect(genCodes).not.toContain('missing-html-lang');

    // 2. AcroForm & Sanitizer resolve pdf-lib from assets/runtime_assets/document/ when vendor/ copy is omitted
    const stagedDeps = makeTempDir('alloflow-dedup-deps-');
    const dstServer = path.join(stagedDeps, 'server');
    const dstAssets = path.join(stagedDeps, 'assets', 'runtime_assets', 'document');
    fs.mkdirSync(dstServer, { recursive: true });
    fs.mkdirSync(path.join(dstAssets, 'pdf-lib-1.17.1'), { recursive: true });
    fs.mkdirSync(path.join(dstAssets, 'fontkit-1.1.1'), { recursive: true });
    fs.copyFileSync(path.join(MCP_DIR, 'remediation_acroform_overlay.cjs'), path.join(dstServer, 'remediation_acroform_overlay.cjs'));
    fs.copyFileSync(path.join(MCP_DIR, 'remediation_active_content_sanitizer.cjs'), path.join(dstServer, 'remediation_active_content_sanitizer.cjs'));
    fs.copyFileSync(path.join(ROOT, 'runtime_assets', 'document', 'pdf-lib-1.17.1', 'pdf-lib.min.js'), path.join(dstAssets, 'pdf-lib-1.17.1', 'pdf-lib.min.js'));
    fs.copyFileSync(path.join(ROOT, 'runtime_assets', 'document', 'fontkit-1.1.1', 'fontkit.umd.min.js'), path.join(dstAssets, 'fontkit-1.1.1', 'fontkit.umd.min.js'));
    const stagedAcro = require(path.join(dstServer, 'remediation_acroform_overlay.cjs'));
    const stagedSan = require(path.join(dstServer, 'remediation_active_content_sanitizer.cjs'));
    expect(typeof stagedAcro.hasInteractiveFormControls).toBe('function');
    const deps = stagedAcro.resolveAcroFormDependencies({ assetsRoot: path.join(stagedDeps, 'assets') });
    expect(typeof deps.PDFLib.PDFDocument).toBe('function');
    expect(deps.fontkit).toBeTruthy();
    // Sanitizer inspects a real minimal PDF created via pdf-lib resolved from staged assetsRoot
    const pdfDoc = await deps.PDFLib.PDFDocument.create();
    pdfDoc.addPage([300, 300]);
    const pdfBytes = Buffer.from(await pdfDoc.save());
    const insp = await stagedSan.inspectPdfActiveContent(pdfBytes, { assetsRoot: path.join(stagedDeps, 'assets') });
    expect(insp.hasActiveContent).toBe(false);
    expect(typeof AcroForm.hasInteractiveFormControls).toBe('function');
    expect(typeof Sanitizer.inspectPdfActiveContent).toBe('function');

    // 3. Driver.resolveChromium() resolves cliPath cleanly
    const chrome = Driver.resolveChromium();
    expect(chrome.chromium).toBeTruthy();
    expect(typeof chrome.cliPath).toBe('string');
    expect(fs.existsSync(chrome.cliPath)).toBe(true);
  });

  it('exposes Phase 4 modular driver and stdio domain modules with full export, closure, and checkpoint coverage', async () => {
    const Driver = require(DRIVER_PATH);
    const Builder = require(path.join(MCP_DIR, 'build_mcpb.cjs'));
    const CheckpointSchema = require(path.join(MCP_DIR, 'driver_checkpoint_schema.cjs'));
    const RuntimeAssets = require(path.join(MCP_DIR, 'driver_runtime_assets.cjs'));
    const ProviderTransport = require(path.join(MCP_DIR, 'driver_provider_transport.cjs'));
    const HtmlTransforms = require(path.join(MCP_DIR, 'driver_html_transforms.cjs'));
    const ArtifactResources = require(path.join(MCP_DIR, 'mcp_artifact_resources.cjs'));
    const EvidenceSanitizers = require(path.join(MCP_DIR, 'mcp_evidence_sanitizers.cjs'));
    const Day2Handlers = require(path.join(MCP_DIR, 'mcp_day2_tool_handlers.cjs'));
    const DocHandlers = require(path.join(MCP_DIR, 'mcp_document_tool_handlers.cjs'));

    // 1. Driver re-export identity parity across all 4 extracted driver modules
    expect(Driver.TERMINAL_CHECKPOINT_CAPSULE_SCHEMA).toBe(CheckpointSchema.TERMINAL_CHECKPOINT_CAPSULE_SCHEMA);
    expect(Driver.compactTerminalCheckpointSnapshot).toBe(CheckpointSchema.compactTerminalCheckpointSnapshot);
    expect(Driver.terminalCheckpointRemediationCapsule).toBe(CheckpointSchema.terminalCheckpointRemediationCapsule);
    expect(Driver.checkpointSourceCoverageExtraction).toBe(CheckpointSchema.checkpointSourceCoverageExtraction);
    expect(Driver.validateTrueTypeFontBuffer).toBe(RuntimeAssets.validateTrueTypeFontBuffer);
    expect(Driver.normalizeVendorAssetBytes).toBe(RuntimeAssets.normalizeVendorAssetBytes);
    expect(Driver.classifyHttpFailure).toBe(ProviderTransport.classifyHttpFailure);
    expect(Driver.providerRetryAfterMs).toBe(ProviderTransport.providerRetryAfterMs);
    expect(Driver.resolveModelTransportConfig).toBe(ProviderTransport.resolveModelTransportConfig);
    expect(typeof Driver.createProviderTransport).toBe('function');
    expect(typeof ProviderTransport.createDriverProviderTransport).toBe('function');
    expect(Driver.visionPageWindow).toBe(ProviderTransport.visionPageWindow);

    // 2. Standalone behavior checks on extracted driver helpers
    expect(HtmlTransforms.buildSelfTestPdf().toString('latin1', 0, 8)).toBe('%PDF-1.4');
    expect(typeof HtmlTransforms.selfTestReply).toBe('function');
    expect(typeof HtmlTransforms.classifySelfTestFailure).toBe('function');
    expect(typeof HtmlTransforms.runFixContrast).toBe('function');
    expect(typeof HtmlTransforms.runExtractSourceVisualTheme).toBe('function');
    expect(typeof HtmlTransforms.runApplySourceTheme).toBe('function');
    expect(typeof HtmlTransforms.runStitchHtmlSections).toBe('function');
    expect(ProviderTransport.classifyHttpFailure(429, 'RESOURCE_EXHAUSTED')).toMatchObject({
      message: 'API_QUOTA_EXHAUSTED',
      isQuota: true,
      code: 'model_throttled',
    });
    expect(RuntimeAssets.validateTrueTypeFontBuffer(Buffer.from([0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]))).toBe(false);

    // 3. Standalone artifact resource store round-trip (register, persist, list, read)
    const tmp = makeTempDir('alloflow-phase4-artifacts-');
    const stateDir = path.join(tmp, 'state');
    const docsDir = path.join(tmp, 'docs');
    fs.mkdirSync(docsDir, { recursive: true });
    const srcPdf = path.join(docsDir, 'sample.pdf');
    const outHtml = path.join(docsDir, 'sample-accessible.html');
    fs.writeFileSync(srcPdf, HtmlTransforms.buildSelfTestPdf());
    fs.writeFileSync(outHtml, '<!doctype html><html lang="en"><head><title>Sample</title></head><body><main><h1>Sample</h1></main></body></html>');
    const notifications = [];
    const store = ArtifactResources.createArtifactResourceStore({
      stateDir,
      atomicWriteJson: (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2)),
      readBoundedJsonFileSync: (p) => JSON.parse(fs.readFileSync(p, 'utf8')),
      enforceAllowedRoot: (p) => p,
      authorizedOpenInputFile: (p) => fs.openSync(p, 'r'),
      isInitialized: () => true,
      send: (msg) => notifications.push(msg),
      log: () => {},
    });
    const published = store.publishRunArtifacts('run-phase4-1', srcPdf, docsDir, { accessibleHtml: outHtml });
    expect(published.map((e) => e.role)).toEqual(['source', 'accessibleHtml']);
    expect(notifications).toEqual([{ jsonrpc: '2.0', method: 'notifications/resources/list_changed' }]);
    expect(store.listArtifactResources().length).toBe(2);
    const parsedUri = ArtifactResources.parseArtifactUri(ArtifactResources.artifactUri('run-phase4-1', 'accessibleHtml'));
    expect(parsedUri).toEqual({ runId: 'run-phase4-1', role: 'accessibleHtml' });
    const readBack = store.readArtifactResource(parsedUri);
    expect(readBack.mimeType).toBe('text/html');
    expect(readBack.text).toContain('<h1>Sample</h1>');

    // 4. Standalone evidence sanitizers enforce advisory-only bounds
    const sanitizers = EvidenceSanitizers.createEvidenceSanitizers({
      distributionLevels: new Set(['ready', 'caution', 'review']),
      verificationStates: new Set(['complete', 'partial', 'review-required', 'unavailable']),
      taggedPdfDeliveryCodes: new Set(['verified', 'validator-failed']),
      taggedPdfExportModes: new Set(['original_layout', 'clean_rebuild']),
    });
    expect(sanitizers.safeDistributionVerdict({ level: 'ready', review: [], cautions: ['x'] })).toEqual({ level: 'ready', reviewCount: 0, cautionCount: 1 });
    expect(sanitizers.safeDistributionVerdict({ level: 'bogus', review: [], cautions: [] })).toBeNull();
    const qaClean = sanitizers.safeComprehensiveQa({ overallStatus: 'pass', stage1: { failCount: 0, warnCount: 1 } });
    expect(qaClean).toMatchObject({ advisoryOnly: true, complianceClaim: false, overallStatus: 'pass' });

    // 5. Day-2 and Document handler factories expose exact handler sets
    expect(Day2Handlers.DAY2_TOOL_HANDLER_NAMES.length).toBe(17);
    expect(DocHandlers.DOCUMENT_TOOL_HANDLER_NAMES.length).toBe(22);
    const day2Set = Day2Handlers.createDay2ToolHandlers({
      Driver,
      assertAllowedKeys: () => {},
      invalidParams: (m) => new Error(m),
      enforceAllowedRoot: (p) => p,
      atomicWriteBytes: () => {},
      authorizedReadBoundedFileSync: () => '',
      readBoundedJsonFileSync: () => ({}),
    });
    expect(Object.keys(day2Set).sort()).toEqual([...Day2Handlers.DAY2_TOOL_HANDLER_NAMES].sort());
    const heur = await day2Set.day2_inspect_pdf_heuristics({ text: 'H e l l o  w o r l d', has_images: false, has_fonts: true, page_count: 1 });
    expect(heur).toMatchObject({ advisoryOnly: true, complianceClaim: false });

    // 6. All 8 Phase 4 modules are registered in SERVER_FILES, pass closure, and are hashed in checkpointEngineFiles()
    const phase4Files = [
      'driver_checkpoint_schema.cjs',
      'driver_runtime_assets.cjs',
      'driver_provider_transport.cjs',
      'driver_html_transforms.cjs',
      'mcp_artifact_resources.cjs',
      'mcp_evidence_sanitizers.cjs',
      'mcp_day2_tool_handlers.cjs',
      'mcp_document_tool_handlers.cjs',
    ];
    const stdioSrc = fs.readFileSync(path.join(MCP_DIR, 'alloflow-remediation-mcp-stdio.cjs'), 'utf8');
    const cpSlice = stdioSrc.slice(stdioSrc.indexOf('function checkpointEngineFiles()'), stdioSrc.indexOf('function checkpointEngineFileState('));
    for (const mod of phase4Files) {
      expect(Builder.SERVER_FILES, mod + ' in SERVER_FILES').toContain(mod);
      expect(cpSlice, mod + ' in checkpointEngineFiles()').toContain(mod);
    }
    expect(Builder.assertServerFilesClosure().checked).toBe(Builder.SERVER_FILES.length);
  });
});
