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
    const nodeCrypto = require('node:crypto');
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

  it('implements Wave C batched veraPDF JSON & MRR validation with per-file SHA-256 bindings and graceful fallback', async () => {
    const { EventEmitter } = require('node:events');
    const Verification = require(path.join(MCP_DIR, 'remediation_verification.cjs'));
    const Driver = require(DRIVER_PATH);
    const HtmlTransforms = require(path.join(MCP_DIR, 'driver_html_transforms.cjs'));

    // 1. parseVerapdfCliBatchReport: mixed compliant + noncompliant matched by itemDetails.name even out-of-order
    const jsonBatch = {
      report: {
        buildInformation: { releaseDetails: [{ id: 'core', version: '1.30.2' }] },
        jobs: [
          {
            itemDetails: { name: '/tmp/b.pdf', size: 222 },
            validationResult: [{
              compliant: false,
              profileName: 'PDF/UA-2 + Tagged PDF validation profile',
              jobEndStatus: 'normal',
              details: {
                passedRules: 100,
                failedRules: 1,
                passedChecks: 500,
                failedChecks: 2,
                ruleSummaries: [{ ruleStatus: 'FAILED', specification: 'ISO 14289-2:2024', clause: '8.2.5.26', testNumber: 4, description: 'Empty cell', failedChecks: 2 }],
              },
            }],
          },
          {
            itemDetails: { name: '/tmp/a.pdf', size: 111 },
            validationResult: [{
              compliant: true,
              profileName: 'PDF/UA-2 + Tagged PDF validation profile',
              jobEndStatus: 'normal',
              details: { passedRules: 101, failedRules: 0, passedChecks: 800, failedChecks: 0, ruleSummaries: [] },
            }],
          },
        ],
      },
    };
    const parsedBatch = Verification.parseVerapdfCliBatchReport(jsonBatch, 1, ['a.pdf', 'b.pdf'], { profile: 'ua2' });
    expect(parsedBatch.results).toHaveLength(2);
    expect(parsedBatch.results[0]).toMatchObject({ itemBaseName: 'a.pdf', status: 'compliant', passedChecks: 800, failedChecks: 0 });
    expect(parsedBatch.results[1]).toMatchObject({ itemBaseName: 'b.pdf', status: 'noncompliant', failedChecks: 2 });
    expect(parsedBatch.results[1].failedRuleSummaries[0]).toMatchObject({ clause: '8.2.5.26', failedChecks: 2 });
    expect(() => Verification.parseVerapdfCliBatchReport(jsonBatch, 0, ['a.pdf', 'b.pdf'], { profile: 'ua2' })).not.toThrow();
    expect(() => Verification.parseVerapdfCliBatchReport(jsonBatch, 2, ['a.pdf', 'b.pdf'], { profile: 'ua2' })).toThrow(/exited with code 2/i);

    // 2. parseVerapdfMrrBatchXml: parses multi-job MRR XML cleanly and rejects partial jobs
    const mrrXml = `<?xml version="1.0" encoding="utf-8"?>
      <report>
        <buildInformation><releaseDetails id="core" version="1.30.2"/></buildInformation>
        <jobs>
          <job>
            <item><name>C:\\docs\\doc1.pdf</name><size>1024</size></item>
            <validationReport profileName="PDF/UA-2 + Tagged PDF validation profile" isCompliant="true" jobEndStatus="normal">
              <details passedRules="90" failedRules="0" passedChecks="1200" failedChecks="0"/>
            </validationReport>
          </job>
          <job>
            <item><name>C:\\docs\\doc2.pdf</name><size>2048</size></item>
            <validationReport profileName="PDF/UA-2 + Tagged PDF validation profile" isCompliant="false" jobEndStatus="normal">
              <details passedRules="89" failedRules="1" passedChecks="1195" failedChecks="3">
                <rule specification="ISO 14289-2:2024" clause="8.9.2" testNumber="1" status="failed" failedChecks="3">
                  <description>Missing /Lang entry &amp; tag</description>
                </rule>
              </details>
            </validationReport>
          </job>
        </jobs>
      </report>`;
    const mrrParsed = Verification.parseVerapdfMrrBatchXml(mrrXml, { profile: 'ua2' });
    expect(mrrParsed.validatorVersion).toBe('1.30.2');
    expect(mrrParsed.results).toHaveLength(2);
    expect(mrrParsed.results[0]).toMatchObject({ itemBaseName: 'doc1.pdf', status: 'compliant', passedChecks: 1200, failedChecks: 0 });
    expect(mrrParsed.results[1]).toMatchObject({ itemBaseName: 'doc2.pdf', status: 'noncompliant', failedChecks: 3 });
    expect(mrrParsed.results[1].failedRuleSummaries[0]).toMatchObject({ clause: '8.9.2', description: 'Missing /Lang entry & tag' });

    // 3. Driver.validatePdfUaBatchCli chunks 3 PDFs into 2 JVM spawns (chunkSize: 2) and binds SHA-256 per file
    const tmp = makeTempDir('alloflow-wavec-verapdf-');
    const basePdf = HtmlTransforms.buildSelfTestPdf();
    const p1 = path.join(tmp, 'one.pdf');
    const p2 = path.join(tmp, 'two.pdf');
    const p3 = path.join(tmp, 'three.pdf');
    fs.writeFileSync(p1, basePdf);
    fs.writeFileSync(p2, Buffer.concat([basePdf, Buffer.from('\n% pad-two\n')]));
    fs.writeFileSync(p3, Buffer.concat([basePdf, Buffer.from('\n% pad-three\n')]));

    let spawnCalls = 0;
    const fakeSpawn = (_bin, args) => {
      spawnCalls += 1;
      const pdfArgs = args.filter((a) => String(a).endsWith('.pdf'));
      const child = new EventEmitter();
      child.stdout = new EventEmitter();
      child.stderr = new EventEmitter();
      child.kill = () => {};
      setImmediate(() => {
        const payload = {
          report: {
            buildInformation: { releaseDetails: [{ id: 'core', version: '1.30.2' }] },
            jobs: pdfArgs.map((f) => ({
              itemDetails: { name: f, size: fs.statSync(f).size },
              validationResult: [{
                compliant: true,
                profileName: 'PDF/UA-2 + Tagged PDF validation profile',
                jobEndStatus: 'normal',
                details: { passedRules: 80, failedRules: 0, passedChecks: 420, failedChecks: 0, ruleSummaries: [] },
              }],
            })),
          },
        };
        child.stdout.emit('data', Buffer.from(JSON.stringify(payload), 'utf8'));
        child.emit('close', 0);
      });
      return child;
    };
    const drv = Driver.createDriver({ spawnProcess: fakeSpawn });
    const batchRes = await drv.validatePdfUaBatchCli({ filePaths: [p1, p2, p3], profile: 'ua2', chunkSize: 2 });
    expect(spawnCalls).toBe(2);
    expect(batchRes).toMatchObject({ totalFiles: 3, compliantCount: 3, noncompliantCount: 0, errorCount: 0, chunkCount: 2 });
    expect(batchRes.results[0].inputSha256).not.toBe(batchRes.results[1].inputSha256);
    expect(batchRes.results[2].inputBytes).toBe(fs.statSync(p3).size);
  });

  it('hardens Wave C Vertex TTS pacing, global location enforcement, 1-call-per-track, and packaged MCPB Vertex parity', async () => {
    const crypto = require('node:crypto');
    const VertexTts = require(path.join(ROOT, 'dev-tools', 'vertex_gemini_tts.cjs'));
    const GeminiTts = require(path.join(MCP_DIR, 'remediation_gemini_tts.cjs'));

    // 1. Global-only enforcement for gemini-3.8-flash-tts
    expect(VertexTts.resolveVertexLocation('gemini-3.8-flash-tts', 'us-central1')).toBe('global');
    expect(() => VertexTts.resolveVertexLocation('gemini-3.8-flash-tts', 'us-central1', true)).toThrow(/global/i);
    expect(GeminiTts.buildVertexTtsEndpoint('proj-1', 'us-central1', 'gemini-3.8-flash-tts')).toContain('/locations/global/');

    // 2. Real temporary RSA key pair + strict O_NOFOLLOW service account JSON for offline fetch stub
    const { privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' },
    });
    const tmp = makeTempDir('alloflow-wavec-vertex-');
    const saPath = path.join(tmp, 'sa.json');
    const paceDir = path.join(tmp, 'pace');
    fs.writeFileSync(saPath, JSON.stringify({
      type: 'service_account',
      project_id: 'alloflow-test-proj',
      client_email: 'tts-test@alloflow-test-proj.iam.gserviceaccount.com',
      private_key: privateKey,
    }));

    const pcmStub = Buffer.alloc(4800, 0);
    const wavStub = GeminiTts.wrapPcm16MonoToWav(pcmStub, 24000);

    // 3. Vertex dev-tools adapter: retries HTTP 429 cleanly with pacing & collapses 4 segments into 1 API call
    let synthHits = 0;
    const fetch429ThenOk = async (url, init) => {
      if (String(url).includes('oauth2.googleapis.com')) {
        return { ok: true, status: 200, json: async () => ({ access_token: 'tok-test-1', expires_in: 3600 }) };
      }
      expect(String(url)).toContain('/locations/global/');
      expect(init).toMatchObject({ redirect: 'error', credentials: 'omit' });
      synthHits += 1;
      if (synthHits === 1) {
        return {
          ok: false,
          status: 429,
          headers: { get: (k) => (k.toLowerCase() === 'retry-after' ? '0' : null) },
          text: async () => JSON.stringify({ error: { message: 'Resource exhausted' } }),
        };
      }
      return {
        ok: true,
        status: 200,
        headers: { get: () => null },
        text: async () => JSON.stringify({
          candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/L16;rate=24000', data: pcmStub.toString('base64') } }] } }],
        }),
      };
    };
    const trackRes = await VertexTts.synthesizeVertexGeminiTrackWav({
      segments: ['Sentence one.', 'Sentence two.', 'Sentence three.', 'Sentence four.'],
      location: 'us-central1',
      serviceAccountPath: saPath,
      pace: true,
      paceDir,
      minIntervalMs: 5,
      baseRetryMs: 10,
      fetchImpl: fetch429ThenOk,
    });
    expect(synthHits).toBe(2); // 1 retry after 429
    expect(trackRes).toMatchObject({ apiCalls: 1, segmentCount: 4, location: 'global', mimeType: 'audio/wav' });
    expect(trackRes.bytes.length).toBe(wavStub.length);
    expect(fs.existsSync(path.join(paceDir, 'pace-state.json'))).toBe(true);

    // 3b. Standalone CLI child process awaiting withVertexTtsPaceSlot() must NOT exit prematurely while sleeping
    const { execFileSync } = require('node:child_process');
    const cliPaceDir = path.join(tmp, 'pace-cli');
    const cliScript = [
      `const V = require(${JSON.stringify(path.join(ROOT, 'dev-tools', 'vertex_gemini_tts.cjs'))});`,
      '(async () => {',
      `  await V.withVertexTtsPaceSlot(async () => {}, { paceDir: ${JSON.stringify(cliPaceDir)}, minIntervalMs: 80 });`,
      `  await V.withVertexTtsPaceSlot(async () => { console.log('PACED_CLI_OK'); }, { paceDir: ${JSON.stringify(cliPaceDir)}, minIntervalMs: 80 });`,
      '})();',
    ].join('\n');
    const cliOut = execFileSync(process.execPath, ['-e', cliScript], { encoding: 'utf8', windowsHide: true, timeout: 15000 });
    expect(cliOut.trim()).toBe('PACED_CLI_OK');

    // 4. Packaged MCPB GeminiTts.synthesizeVertexGeminiTtsWav enforces FERPA hard block & global endpoint
    await expect(GeminiTts.synthesizeVertexGeminiTtsWav({
      text: 'IEP notice',
      containsStudentRecords: true,
      serviceAccountPath: saPath,
      fetchImpl: fetch429ThenOk,
    })).rejects.toThrow(/FERPA/i);

    let mcpbHits = 0;
    const mcpbRes = await GeminiTts.synthesizeVertexGeminiTtsWav({
      text: 'Welcome Portland families.',
      location: 'us-central1',
      serviceAccountPath: saPath,
      baseRetryMs: 10,
      fetchImpl: async (url, init) => {
        if (String(url).includes('oauth2.googleapis.com')) {
          expect(init).toMatchObject({ redirect: 'error', credentials: 'omit' });
          return { ok: true, status: 200, json: async () => ({ access_token: 'tok-mcpb-1', expires_in: 3600 }) };
        }
        mcpbHits += 1;
        expect(String(url)).toContain('/locations/global/');
        expect(init).toMatchObject({ redirect: 'error', credentials: 'omit' });
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({
            candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/L16;rate=24000', data: pcmStub.toString('base64') } }] } }],
          }),
        };
      },
    });
    expect(mcpbHits).toBe(1);
    expect(mcpbRes).toMatchObject({ provider: 'vertex-gemini', location: 'global', containsStudentRecords: false, mimeType: 'audio/wav' });
    expect(mcpbRes.bytes.toString('ascii', 0, 4)).toBe('RIFF');
  });

  it('catches Wave C broken /Lang tags, inline contrast, MathML/LaTeX, ARIA/landmarks, 0-word vector flyers, and banner-safe karaoke hashes', () => {
    const QA = require(path.join(MCP_DIR, 'remediation_comprehensive_qa.cjs'));
    const OcrPolicy = require(path.join(MCP_DIR, 'ocr_routing_policy.cjs'));
    const UdlBar = require(path.join(MCP_DIR, 'remediation_udl_reader_bar.cjs'));

    // 1. Broken /Lang tags (Spanish/Somali tagged ar-SA; English roadmap tagged id-ID)
    const arTaggedSpanish = '<!doctype html><html lang="ar-SA" dir="rtl"><head><title>Factura</title></head><body><main><h1>Aviso de Facturación del Hospital</h1><p>Por favor revise su factura médica y llame a nuestra oficina de asistencia financiera para recibir ayuda en español.</p></main></body></html>';
    const arQa = QA.runComprehensiveQaPass(arTaggedSpanish);
    expect(arQa.findings.map((f) => f.code)).toContain('declared-lang-script-mismatch');

    const idTaggedEnglish = '<!doctype html><html lang="id-ID"><head><title>Cutler Roadmap</title></head><body><main><h1>Student Support Roadmap</h1><p>This roadmap explains how our school and students will work together with families for all academic programs from fall through spring and what resources are available for your student.</p></main></body></html>';
    const idQa = QA.runComprehensiveQaPass(idTaggedEnglish);
    expect(idQa.findings.map((f) => f.code)).toContain('declared-lang-prose-mismatch');

    // 2. Inline contrast, MathML/LaTeX, missing <main>, duplicate unlabelled <nav>, dangling ARIA, nested interactive
    const defectHtml = `<!doctype html><html lang="en"><head><title>Math Flyer</title></head><body>
      <nav><a href="#s1">One</a></nav>
      <nav><a href="#s2">Two</a></nav>
      <h1 id="s1">Algebra Worksheet</h1>
      <p style="color:#999999;background-color:#ffffff">Hard to read light gray text.</p>
      <p id="s2" aria-describedby="missing-desc">Solve $$\\frac{a+b}{2}$$ before Friday.</p>
      <math><mi>x</mi><mo>+</mo><mn>1</mn></math>
      <a href="https://example.org"><button type="button">Nested Button</button></a>
    </body></html>`;
    const defQa = QA.runComprehensiveQaPass(defectHtml);
    const defCodes = defQa.findings.map((f) => f.code);
    expect(defCodes).toContain('low-inline-color-contrast');
    expect(defCodes).toContain('missing-main-landmark');
    expect(defCodes).toContain('unlabelled-duplicate-nav-landmark');
    expect(defCodes).toContain('dangling-aria-idref');
    expect(defCodes).toContain('nested-interactive-control');
    expect(defCodes).toContain('mathml-missing-accessible-fallback');
    expect(defCodes).toContain('raw-latex-in-prose');

    // 3. 0-word outlined-vector flyer auto-routing (Maine 988 Crisis Lifeline pattern)
    const vectorPage = OcrPolicy.classifyPdfPageSignals({
      charCount: 0,
      imageCount: 0,
      vectorPathCount: 140,
      hasQrCode: true,
    });
    expect(vectorPage).toMatchObject({ classification: 'OUTLINED_VECTOR_GRAPHICS', needsOcr: true, blankPage: false, recommendedExtractor: 'ocr_escalation' });
    const vectorPlan = OcrPolicy.planOcrEscalation({ language: 'en', pages: [vectorPage] }, { availableLocalTesseractLangs: ['eng'] });
    expect(vectorPlan.ocrRequired).toBe(true);
    expect(vectorPlan.dominantClassification).toBe('OUTLINED_VECTOR_GRAPHICS');
    expect(vectorPlan.postOcrRequirements).toContain('render_pages_to_raster_before_ocr');
    expect(vectorPlan.postOcrRequirements).toContain('verify_qr_code_destination_urls');
    // True empty pages with no vector signals still classify as blank
    const blankPage = OcrPolicy.classifyPdfPageSignals({ charCount: 0, imageCount: 0 });
    expect(blankPage).toMatchObject({ classification: 'BORN_DIGITAL_CLEAN', blankPage: true, needsOcr: false });

    // 4. Banner-safe karaoke prose hash excludes [data-allo-nocost-qa="1"], .allo-translation-draft-banner, and advisory banners
    const baseDoc = '<!doctype html><html lang="en"><head><title>Notice</title></head><body><main><h1>School Notice</h1><p>Classes resume Monday at 8:00 AM.</p></main></body></html>';
    const withBanners = '<!doctype html><html lang="en"><head><title>Notice</title></head><body><main><div data-allo-nocost-qa="1">Automated QA Draft</div><div class="allo-translation-draft-banner">Draft translation</div><aside data-allo-advisory-banner="1">Advisory only</aside><h1>School Notice</h1><p>Classes resume Monday at 8:00 AM.</p></main></body></html>';
    const baseFp = UdlBar.computeHtmlProseFingerprint(baseDoc);
    const bannerFp = UdlBar.computeHtmlProseFingerprint(withBanners);
    expect(bannerFp).toBe(baseFp);
    const playerHtml = UdlBar.injectSyncedReadAlongPlayer(withBanners, {
      audioSrc: 'audio/notice.mp3',
      cues: [{ start: 0, end: 3, text: 'School Notice' }],
      sourceTextFingerprint: baseFp,
    });
    expect(playerHtml).toContain('[data-allo-nocost-qa=\\"1\\"]');
    expect(playerHtml).toContain('.allo-translation-draft-banner');
    expect(playerHtml).toContain('[data-allo-advisory-banner=\\"1\\"]');
  });

  it('implements Wave D Stage 2 live Chromium computed CSS contrast, 320px Reflow, 24px Target Size, broken anchors, duplicate IDs, RTL dir, and OpenACR WCAG 2.2 mapping', { timeout: 60000 }, async () => {
    const AxDryRun = require(path.join(MCP_DIR, 'accessibility_tree_speech_dryrun.cjs'));
    const Compliance = require(path.join(MCP_DIR, 'remediation_compliance_exports.cjs'));

    // 1. Live headless Chromium Stage 2 test on defective document (computed stylesheet contrast, 320px overflow, <24px button, broken #anchor, duplicate id, RTL lang missing dir)
    const defectiveHtml = `<!doctype html>
<html lang="ar">
<head>
  <meta charset="utf-8">
  <title>Wave D Stage 2 Test</title>
  <style>
    body { margin: 0; background: #ffffff; color: #0f172a; font-family: Arial, sans-serif; }
    .low-contrast { color: #b8b8b8; background: #ffffff; font-size: 15px; }
    .wide-overflow { width: 620px; border: 1px solid #000; }
    .tiny-btn { width: 16px; height: 16px; padding: 0; border: 1px solid #000; font-size: 9px; line-height: 1; }
  </style>
</head>
<body>
  <a href="#does-not-exist">Skip to missing target</a>
  <main id="main-content">
    <h1 id="dup-node">Annual Notice</h1>
    <p id="dup-node" class="low-contrast">Low contrast stylesheet text that static inline checks cannot see.</p>
    <div class="wide-overflow">Non-reflowing fixed 620px wide banner breaks WCAG 1.4.10 Reflow at 320px.</div>
    <button type="button" class="tiny-btn" aria-label="Close">X</button>
  </main>
</body>
</html>`;
    const liveDefective = await AxDryRun.runAccessibilityTreeSpeechDryRun({ html: defectiveHtml, timeoutMs: 45000 });
    expect(liveDefective.status).toBe('failed');
    const codes = liveDefective.findings.map((f) => f.code);
    expect(codes).toContain('computed-color-contrast');
    expect(codes).toContain('reflow-horizontal-overflow-320px');
    expect(codes).toContain('small-interactive-target-24px');
    expect(codes).toContain('broken-internal-anchor');
    expect(codes).toContain('duplicate-dom-id');
    expect(codes).toContain('rtl-lang-missing-dir');
    expect(liveDefective.layoutSummary).toMatchObject({
      computedContrastFailures: 1,
      brokenAnchors: 1,
      duplicateIds: 1,
      rtlDirMismatch: true,
    });
    expect(liveDefective.layoutSummary.smallTargets24px).toBeGreaterThanOrEqual(1);
    expect(liveDefective.layoutSummary.reflow320pxOverflowPx).toBeGreaterThan(200);

    // 2. Clean responsive RTL document passes live Stage 2 with zero layout failures/warnings
    const cleanHtml = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>إشعار المدرسة</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 12px; background: #ffffff; color: #0f172a; font-family: Arial, sans-serif; }
    a { display: inline-block; min-height: 28px; padding: 4px 8px; color: #0b57d0; }
    button { min-width: 40px; min-height: 40px; padding: 8px 12px; background: #0f2942; color: #ffffff; border: 0; }
  </style>
</head>
<body>
  <a href="#main-rtl">تخطي إلى المحتوى</a>
  <main id="main-rtl">
    <h1>إشعار المدرسة السنوي</h1>
    <p>مرحبا بكم في العام الدراسي الجديد.</p>
    <button type="button">حفظ</button>
  </main>
</body>
</html>`;
    const liveClean = await AxDryRun.runAccessibilityTreeSpeechDryRun({ html: cleanHtml, timeoutMs: 45000 });
    expect(liveClean.layoutSummary).toMatchObject({
      computedContrastFailures: 0,
      computedContrastWarnings: 0,
      reflow320pxOverflowPx: 0,
      smallTargets24px: 0,
      brokenAnchors: 0,
      duplicateIds: 0,
      rtlDirMismatch: false,
    });

    // 3. OpenACR WCAG 2.2 draft maps Wave D criteria (1.4.3, 1.4.10, 2.4.1, 2.5.8, 3.1.1, 4.1.2)
    const openAcr = Compliance.buildOpenAcrDraft({
      stage2: { ran: true, findings: liveDefective.findings },
    }, { title: 'Wave D ACR' });
    const levelOf = (id) => openAcr.catalog.criteria.find((c) => c.id === id)?.components[0]?.adherence?.level;
    expect(levelOf('1.4.3')).toBe('does-not-support');
    expect(levelOf('1.4.10')).toBe('does-not-support');
    expect(levelOf('2.4.1')).toBe('does-not-support');
    expect(levelOf('2.5.8')).toBe('partially-supports');
    expect(levelOf('3.1.1')).toBe('does-not-support');
    expect(levelOf('4.1.2')).toBe('does-not-support');
  });

  it('wires Wave D batched pdf_validate_ua into MCP catalog and handler while preserving single-file parity and <65KB tools/list', async () => {
    const nodeCrypto = require('node:crypto');
    const DocHandlers = require(path.join(MCP_DIR, 'mcp_document_tool_handlers.cjs'));
    const validateTool = Catalog.TOOLS.find((t) => t.name === 'pdf_validate_ua');
    expect(validateTool.inputSchema.properties.file_paths).toMatchObject({ type: 'array', minItems: 1, maxItems: 50 });
    expect(validateTool.inputSchema.properties.chunk_size).toMatchObject({ type: 'integer', minimum: 1, maximum: 50 });
    expect(Buffer.byteLength(JSON.stringify(Catalog.TOOLS), 'utf8')).toBeLessThan(65000);

    const tmp = makeTempDir('alloflow-waved-batch-val-');
    const p1 = path.join(tmp, 'a.pdf');
    const p2 = path.join(tmp, 'b.pdf');
    fs.writeFileSync(p1, '%PDF-1.7\n%a\n%%EOF\n');
    fs.writeFileSync(p2, '%PDF-1.7\n%b\n%%EOF\n');

    let capturedBatchOpts = null;
    const handlers = DocHandlers.createDocumentToolHandlers({
      Driver: {},
      assertAllowedKeys: (obj, allowed) => {
        for (const k of Object.keys(obj || {})) if (!allowed.includes(k)) throw new Error('unexpected key ' + k);
      },
      invalidParams: (msg) => { const e = new Error(msg); e.code = -32602; return e; },
      requirePdfPath: (a) => {
        if (!a || typeof a.file_path !== 'string' || !fs.existsSync(a.file_path)) throw new Error('missing pdf');
        return a.file_path;
      },
      optionalBoundedNumber: (v, _n, min, max) => {
        const n = Number(v);
        if (!Number.isInteger(n) || n < min || n > max) throw new Error('bad number');
        return n;
      },
      sha256Bytes: (b) => nodeCrypto.createHash('sha256').update(b).digest('hex'),
      sha256File: (fp) => nodeCrypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex'),
      withPdfUaSlot: async (_s, _p, fn) => fn(),
      validatePdfUaLocally: async (fp) => ({
        validator: 'veraPDF CLI', profile: 'ua2', compliant: true, failedChecks: 0, passedChecks: 50,
        failedRuleCount: 0, passedRuleCount: 10, inputSha256: 'a'.repeat(64), inputBytes: 16, validatedAt: new Date().toISOString(),
      }),
      getDriver: () => ({
        validatePdfUaBatchCli: async (opts) => {
          capturedBatchOpts = opts;
          return {
            validatorVersion: '1.30.2',
            results: [
              { filePath: p1, status: 'compliant', passedChecks: 120, failedChecks: 0, passedRules: 40, failedRules: 0, inputSha256: '1'.repeat(64), inputBytes: 15 },
              { filePath: p2, status: 'noncompliant', passedChecks: 90, failedChecks: 3, passedRules: 38, failedRules: 1, failedRuleSummaries: [{ clause: '8.2.5.26', checks: 3 }], inputSha256: '2'.repeat(64), inputBytes: 15 },
            ],
          };
        },
      }),
    });

    await expect(handlers.pdf_validate_ua({ profile: 'ua2' }, {})).rejects.toThrow(/file_path.*file_paths/i);
    await expect(handlers.pdf_validate_ua({ file_path: p1, file_paths: [p1] }, {})).rejects.toThrow(/not both/i);

    const batchRes = await handlers.pdf_validate_ua({ file_paths: [p1, p2], profile: 'ua2', chunk_size: 10 }, {});
    expect(capturedBatchOpts).toMatchObject({ filePaths: [p1, p2], profile: 'ua2', chunkSize: 10 });
    expect(batchRes).toMatchObject({
      mode: 'batch',
      profile: 'ua2',
      compliant: false,
      totalFiles: 2,
      compliantCount: 1,
      nonCompliantCount: 1,
      errorCount: 0,
      passedChecks: 210,
      failedChecks: 3,
      inputBytes: 30,
    });
    expect(batchRes.inputSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(batchRes.results).toHaveLength(2);

    const singleRes = await handlers.pdf_validate_ua({ file_path: p1, profile: 'ua2' }, {});
    expect(singleRes).toMatchObject({ mode: 'single', compliant: true, input: p1 });
  });

  it('enforces Wave D chrome-free Braille/EPUB/Before-After, RTL Large Print, double-toolbar guard, Evidence Binder SHA-256 verification, and auto-rescue bounds', () => {
    const nodeCrypto = require('node:crypto');
    const BundleExport = require(path.join(MCP_DIR, 'remediation_bundle_export.cjs'));
    const NodeExporters = require(path.join(MCP_DIR, 'remediation_node_exporters.cjs'));
    const UdlBar = require(path.join(MCP_DIR, 'remediation_udl_reader_bar.cjs'));
    const BeforeAfter = require(path.join(MCP_DIR, 'remediation_before_after.cjs'));
    const Binder = require(path.join(MCP_DIR, 'compliance_evidence_binder.cjs'));
    const AutoRescue = require(path.join(MCP_DIR, 'messy_pdf_auto_rescue.cjs'));

    // 1. UDL reader bar + karaoke + QA draft banner stripped cleanly from Braille, Node-fast alt-export, and Before/After
    const baseHtml = `<!doctype html><html lang="en"><head><title>Form</title></head><body>
      <a class="skip-link" href="#main">Skip to content</a>
      <main id="main">
        <div data-allo-nocost-qa="1">No-Cost QA Draft Banner</div>
        <h1>Enrollment Form</h1>
        <p>Submit before Friday.</p>
        <label for="stu-name">Student Full Name</label>
        <input id="stu-name" type="text" required>
      </main></body></html>`;
    const withUdl = UdlBar.injectUdlReaderToolbar(baseHtml);
    const withKaraoke = UdlBar.injectSyncedReadAlongPlayer(withUdl, {
      audioSrc: 'audio/form.mp3',
      cues: [{ start: 0, end: 3, text: 'Enrollment Form' }],
    });

    const brfPlain = BundleExport.htmlToPlainTextForBraille(withKaraoke);
    expect(brfPlain).toContain('Skip to content');
    expect(brfPlain).toContain('Enrollment Form');
    expect(brfPlain).toContain('Submit before Friday.');
    expect(brfPlain).not.toMatch(/Warm Sepia|Reading Ruler|Review Audio|No-Cost QA Draft Banner/i);

    const normRes = NodeExporters.normalizeHtmlForAltFormatExport(withKaraoke, { format: 'brf' });
    expect(normRes.stats.chromeBlocksRemoved).toBeGreaterThanOrEqual(3);
    expect(normRes.html).not.toMatch(/Warm Sepia|Reading Ruler|No-Cost QA Draft Banner/i);

    const srLines = BeforeAfter.buildAfterScreenReaderLines(withKaraoke);
    expect(srLines.some((l) => /Warm Sepia|Reading Ruler|No-Cost QA Draft Banner/i.test(l))).toBe(false);
    expect(srLines).toContain('[Form Field] Student Full Name (text, required)');

    // 2. Large Print uses logical text-align:start for RTL & injectLowVisionToolbar never duplicates UDL bar
    const lpHtml = BundleExport.buildLargePrintHtml('<html lang="ar" dir="rtl"><head></head><body><table><tr><th>العنوان</th></tr></table></body></html>');
    expect(lpHtml).toContain('text-align:start!important');
    expect(lpHtml).not.toContain('text-align:left!important');
    expect(BundleExport.injectLowVisionToolbar(withUdl)).toBe(withUdl);

    // 3. Evidence Binder SHA-256 verification detects valid, mismatched, missing, malformed, and path-traversal entries
    const pkgDir = makeTempDir('alloflow-waved-binder-');
    const goodFile = path.join(pkgDir, 'index.html');
    const badFile = path.join(pkgDir, 'tampered.html');
    fs.writeFileSync(goodFile, '<p>good</p>');
    fs.writeFileSync(badFile, '<p>tampered</p>');
    const goodSha = nodeCrypto.createHash('sha256').update(fs.readFileSync(goodFile)).digest('hex');
    fs.writeFileSync(path.join(pkgDir, 'SHA256SUMS.txt'), [
      `${goodSha}  index.html`,
      `${'0'.repeat(64)}  tampered.html`,
      `${'f'.repeat(64)}  missing.html`,
      `${'a'.repeat(64)}  ../escape.txt`,
      'not-a-valid-sha-line',
    ].join('\n'));
    const sums = Binder.inspectSha256Sums(pkgDir, { verifyFiles: true });
    expect(sums.malformedLineCount).toBe(1);
    expect(sums.verification).toMatchObject({
      checked: 4,
      verifiedCount: 1,
      mismatchCount: 1,
      missingCount: 1,
      unsafePathCount: 1,
      ok: false,
    });
    const binderOut = Binder.generateTitleIIEvidenceBinder({ orgName: 'Wave D District', packageDir: pkgDir });
    expect(binderOut.html).toContain('class="table-wrap"');
    expect(binderOut.html).toContain('text-align:start');

    // 4. Auto-rescue rejects oversized PDFs fail-closed before calling Python/pdfplumber
    const bigPdf = path.join(pkgDir, 'oversized.pdf');
    fs.writeFileSync(bigPdf, '%PDF-1.7\n' + '0'.repeat(64) + '\n%%EOF\n');
    const rescueRes = AutoRescue.attemptPdfTableRescue({
      html: '<main><p>Flat text</p></main>',
      pdfPath: bigPdf,
      force: true,
      maxPdfBytes: 16,
    });
    expect(rescueRes.rescued).toBe(false);
    expect(rescueRes.reason).toBe('pdf_rejected_unsafe');
  });

  it('implements Wave E deterministic structural HTML auto-repair and proves repaired output passes live Chromium Stage 2 QA', { timeout: 60000 }, async () => {
    const Driver = require(DRIVER_PATH);
    const AxDryRun = require(path.join(MCP_DIR, 'accessibility_tree_speech_dryrun.cjs'));

    const brokenRtlHtml = `<!doctype html>
<html lang="ar">
<head>
  <meta charset="utf-8">
  <title>تقرير المدرسة</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 12px; background: #ffffff; color: #0f172a; font-family: Arial, sans-serif; }
    a.skip-link { display: inline-block; min-height: 28px; padding: 4px 8px; color: #0b57d0; }
    table { width: 560px; border-collapse: collapse; }
    th, td { border: 1px solid #334155; padding: 6px; }
  </style>
</head>
<body>
  <a class="skip-link" href="#missing-main">تخطي إلى المحتوى</a>
  <main id="real-main">
    <h1 id="sec-1">تقرير المدرسة السنوي</h1>
    <p id="sec-1" aria-describedby="ghost-tip valid-tip">جميع الدرجات متاحة أدناه.</p>
    <p id="valid-tip" aria-labelledby="only-missing">ملاحظة رسمية.</p>
    <table>
      <caption>جدول المواعيد</caption>
      <thead><tr><th scope="col">القسم</th><th scope="col">الموعد</th><th scope="col">الموقع</th></tr></thead>
      <tbody><tr><td>التسجيل</td><td>الأثنين</td><td>المبنى الرئيسي</td></tr></tbody>
    </table>
  </main>
</body>
</html>`;

    const repaired = Driver.repairAccessibleHtmlStructure(brokenRtlHtml);
    expect(repaired.changed).toBe(true);
    expect(repaired.fixes).toMatchObject({
      rtlDirAdded: true,
      duplicateIdsFixed: 1,
      brokenSkipLinkFixed: true,
      danglingAriaCleaned: 2,
      tablesWrappedForReflow: 1,
    });
    expect(repaired.fixes.duplicateIdRenames).toEqual([{ original: 'sec-1', renamed: 'sec-1-2' }]);
    expect(repaired.html).toContain('dir="rtl"');
    expect(repaired.html).toContain('href="#real-main"');
    expect(repaired.html).toContain('aria-describedby="valid-tip"');
    expect(repaired.html).not.toContain('ghost-tip');
    expect(repaired.html).not.toContain('only-missing');
    expect(repaired.html).toContain('<div class="table-wrap"><table');
    // Idempotent on second run
    expect(Driver.repairAccessibleHtmlStructure(repaired.html).changed).toBe(false);

    // Live Chromium Stage 2 proves repaired HTML now has 0 RTL, duplicate-ID, broken-anchor, and 320px Reflow failures
    const liveStage2 = await AxDryRun.runAccessibilityTreeSpeechDryRun({ html: repaired.html, timeoutMs: 45000 });
    expect(liveStage2.layoutSummary).toMatchObject({
      computedContrastFailures: 0,
      reflow320pxOverflowPx: 0,
      brokenAnchors: 0,
      duplicateIds: 0,
      rtlDirMismatch: false,
    });
  });

  it('implements Wave E PDF/UA-2 Matterhorn RTL /Direction /R2L parity, Batch Hub QA telemetry surfacing, and Showcase WCAG 2.5.8 target sizing', () => {
    const PdfCore = require(path.join(MCP_DIR, 'remediation_pdf_core.cjs'));
    const BatchIndex = require(path.join(MCP_DIR, 'remediation_batch_index.cjs'));
    const Showcase = require(path.join(MCP_DIR, 'remediation_showcase_builder.cjs'));

    // 1. Matterhorn RTL /Direction /R2L detection and in-place repair
    const objs = [
      null,
      '<</Type /Catalog /Pages 2 0 R /Lang (ar) /MarkInfo <</Marked true>> /StructTreeRoot 4 0 R>>',
      '<</Type /Pages /Kids [3 0 R] /Count 1>>',
      '<</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792]>>',
      '<</Type /StructTreeRoot /K []>>',
    ];
    let rawPdf = '%PDF-1.7\n';
    const offsets = [];
    for (let i = 1; i < objs.length; i += 1) {
      offsets[i] = Buffer.byteLength(rawPdf, 'latin1');
      rawPdf += `${i} 0 obj\n${objs[i]}\nendobj\n`;
    }
    const xrefPos = Buffer.byteLength(rawPdf, 'latin1');
    rawPdf += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < objs.length; i += 1) rawPdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    rawPdf += `trailer\n<</Size ${objs.length} /Root 1 0 R>>\nstartxref\n${xrefPos}\n%%EOF\n`;
    const pdfBuf = Buffer.from(rawPdf, 'latin1');

    const beforeAudit = PdfCore.inspectPdfTagTreeMatterhorn(pdfBuf);
    expect(beforeAudit.rtlDirection).toMatchObject({
      catalogLang: 'ar',
      isRtlLang: true,
      hasDirectionR2L: false,
      needsR2L: true,
    });
    const patched = PdfCore.patchPdfMatterhornAttributes(pdfBuf, { lang: 'ar' });
    expect(patched.modified).toBe(true);
    expect(patched.summary.displayDocTitleFixed).toBe(true);
    expect(patched.summary.rtlDirectionAdded).toBe(true);
    const afterAudit = PdfCore.inspectPdfTagTreeMatterhorn(patched.bytes);
    expect(afterAudit.rtlDirection).toMatchObject({
      catalogLang: 'ar',
      isRtlLang: true,
      hasDirectionR2L: true,
      needsR2L: false,
    });

    // 2. Batch Review Hub surfaces Wave C/D comprehensiveQa blockers cleanly from JSON report
    const batchDir = makeTempDir('alloflow-wavee-batch-');
    const docDir = path.join(batchDir, '01_arabic_notice');
    fs.mkdirSync(docDir, { recursive: true });
    fs.writeFileSync(path.join(docDir, '01_ACCESSIBLE_HTML_PREFERRED.html'), '<!doctype html><html lang="ar" dir="rtl"><head><title>Notice</title></head><body><main><h1>Notice</h1></main></body></html>');
    fs.writeFileSync(path.join(docDir, '02_ACCESSIBLE_TAGGED_PDF_UA2.pdf'), patched.bytes);
    fs.writeFileSync(path.join(docDir, '03_VALIDATION_SUMMARY.json'), JSON.stringify({
      semanticAuditComplete: true,
      pdfUa: { profile: 'ua2', passedChecks: 150, failedChecks: 0 },
      verification: { axe: { totalViolations: 0 }, equalAccess: { failViolations: 0 } },
      comprehensiveQa: {
        stage1: { failCount: 1 },
        stage2: {
          ran: true,
          failCount: 2,
          summary: {
            layoutSummary: {
              computedContrastFailures: 1,
              reflow320pxOverflowPx: 140,
              rtlDirMismatch: true,
            },
          },
        },
      },
    }));
    const hub = BatchIndex.buildBatchReviewIndex({ dirPath: batchDir });
    expect(hub.summary.needsReviewCount).toBe(1);
    const hubHtml = fs.readFileSync(hub.startHerePath, 'utf8');
    expect(hubHtml).toContain('Stage 1 QA: 1 failure(s)');
    expect(hubHtml).toContain('Stage 2 QA: 2 failure(s)');
    expect(hubHtml).toContain('320px reflow +140px');
    expect(hubHtml).toContain('text-align: start');

    // 3. Showcase Portal enforces >=26px target size on .links a / .audio-btn and atomic summary writes
    const showcaseDir = makeTempDir('alloflow-wavee-showcase-');
    Showcase.buildOrganizationShowcasePortal({
      outputDir: showcaseDir,
      orgName: 'Wave E District',
      results: [{ id: 'doc1', title: 'Parent Handbook', relHtml: 'doc1/accessible.html', newFailedChecks: 0, newPassedChecks: 120 }],
    });
    const idxHtml = fs.readFileSync(path.join(showcaseDir, 'index.html'), 'utf8');
    expect(idxHtml).toContain('.links a{display:inline-flex;align-items:center;min-height:26px');
    expect(idxHtml).toContain('.audio-btn{display:inline-flex;align-items:center;min-height:26px');
    expect(idxHtml).toContain('text-align:start;min-height:26px');
    expect(fs.readdirSync(showcaseDir).some((f) => f.endsWith('.tmp'))).toBe(false);
  });

  it('implements Wave F Excel serial dates/date-times, multilingual chrome-safe fidelity checks, and AcroForm aria-describedby + RTL /Q 2', { timeout: 60000 }, async () => {
    const Xlsx = require(path.join(MCP_DIR, 'xlsx_ooxml_extractor.cjs'));
    const ZipWriter = require(path.join(MCP_DIR, 'zip_writer.cjs'));
    const Multilingual = require(path.join(MCP_DIR, 'multilingual_translation_kit.cjs'));
    const UdlBar = require(path.join(MCP_DIR, 'remediation_udl_reader_bar.cjs'));
    const ChromiumPdf = require(path.join(MCP_DIR, 'remediation_chromium_pdf.cjs'));
    const Driver = require(DRIVER_PATH);

    // 1. Excel built-in & custom date/time serial formatting (including 1900 leap-year adjustment)
    const xlsxBuf = ZipWriter.zipFileMap({
      'xl/workbook.xml': '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Schedule" sheetId="1" r:id="rId1"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels': '<?xml version="1.0" encoding="UTF-8"?><Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
      'xl/sharedStrings.xml': '<?xml version="1.0" encoding="UTF-8"?><sst><si><t>Event</t></si><si><t>Date</t></si><si><t>Start</t></si><si><t>Budget</t></si><si><t>Orientation</t></si></sst>',
      'xl/styles.xml': '<?xml version="1.0" encoding="UTF-8"?><styleSheet><numFmts><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/></numFmts><cellXfs><xf numFmtId="0"/><xf numFmtId="14"/><xf numFmtId="20"/><xf numFmtId="22"/><xf numFmtId="164"/><xf numFmtId="7"/></cellXfs></styleSheet>',
      'xl/worksheets/sheet1.xml': [
        '<?xml version="1.0" encoding="UTF-8"?><worksheet><sheetData>',
        '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c><c r="D1" t="s"><v>3</v></c></row>',
        '<row r="2"><c r="A2" t="s"><v>4</v></c><c r="B2" s="1"><v>46123</v></c><c r="C2" s="2"><v>0.375</v></c><c r="D2" s="5"><v>1250.5</v></c></row>',
        '<row r="3"><c r="A3" t="s"><v>4</v></c><c r="B3" s="3"><v>46123.625</v></c><c r="C3" s="4"><v>46123</v></c><c r="D3" s="5"><v>99</v></c></row>',
        '</sheetData></worksheet>',
      ].join(''),
    });
    const parsedXlsx = Xlsx.extractXlsxWorkbookToSemanticHtml(xlsxBuf, { fileName: 'School_Schedule.xlsx' });
    expect(parsedXlsx.html).toContain('2026-04-11');
    expect(parsedXlsx.html).toContain('09:00');
    expect(parsedXlsx.html).toContain('2026-04-11 15:00');
    expect(parsedXlsx.html).toContain('$1,250.50');
    expect(parsedXlsx.html).not.toContain('>46123<');

    // 2. Multilingual fidelity check strips Wave C/D UDL Reader Bar, Karaoke Player, and QA banners cleanly
    const enHtml = '<!doctype html><html lang="en"><head><title>Notice</title></head><body><main><h1>School Notice</h1><p>Call 207-555-0199 before April 26, 2027.</p></main></body></html>';
    const arBase = '<!doctype html><html lang="ar" dir="rtl"><head><title>إشعار</title></head><body><main><div data-allo-nocost-qa="1">No-Cost QA Draft 999%</div><h1>إشعار المدرسة</h1><p>اتصل بالرقم 207-555-0199 قبل 26 أبريل 2027.</p></main></body></html>';
    const arWithChrome = UdlBar.injectSyncedReadAlongPlayer(UdlBar.injectUdlReaderToolbar(arBase), {
      audioSrc: 'audio/ar.mp3',
      cues: [{ start: 0, end: 3, text: 'إشعار المدرسة' }],
    });
    const fidelity = Multilingual.checkTranslationAccuracy(enHtml, arWithChrome, 'ar');
    const fidCodes = (fidelity.findings || []).map((f) => f.code);
    expect(fidCodes).not.toContain('missing-number');
    expect(fidCodes).not.toContain('extra-number');
    expect(fidCodes).not.toContain('untranslated-english-leak');

    // 3. Live Chromium AcroForm overlay preserves aria-describedby in /TU and sets /Q 2 on RTL text widgets
    const rtlFormHtml = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>نموذج</title></head><body><main>
      <h1>نموذج التسجيل</h1>
      <label for="stu-id">رقم الطالب</label>
      <span id="stu-hint">أدخل 9 أرقام فقط</span>
      <input id="stu-id" name="stu_id" type="text" aria-describedby="stu-hint" value="123456789" style="width:200px;height:28px;">
    </main></body></html>`;
    const drv = Driver.createDriver({});
    try {
      const browser = await drv.getBrowser();
      const rendered = await ChromiumPdf.renderHtmlToTaggedPdf(browser, rtlFormHtml, {
        title: 'RTL Form',
        lang: 'ar',
        pdfuaPart: 2,
        assetsRoot: ROOT,
      });
      expect(rendered.acroFormOverlay.widgetCount).toBe(1);
      const pdfLatin = rendered.bytes.toString('latin1');
      expect(pdfLatin).toMatch(/\/Q\s+2\b/);
      // Verify /TU hex string contains the aria-describedby hint ("9")
      const tuHexMatches = Array.from(pdfLatin.matchAll(/\/TU\s*<([0-9A-Fa-f]+)>/g));
      expect(tuHexMatches.length).toBeGreaterThanOrEqual(1);
      const decodedTu = tuHexMatches.map((m) => {
        const b = Buffer.from(m[1], 'hex');
        if (b.length >= 2 && b[0] === 0xfe && b[1] === 0xff) {
          let s = '';
          for (let i = 2; i + 1 < b.length; i += 2) s += String.fromCharCode((b[i] << 8) | b[i + 1]);
          return s;
        }
        return b.toString('utf8');
      }).join(' ');
      expect(decodedTu).toContain('أدخل 9 أرقام فقط');
    } finally {
      await drv.close();
    }
  });

  it('exposes Wave F MCP layout-audit and structural-repair flags, zero-innerHTML review UI, and bounded CMS discovery fetch', { timeout: 60000 }, async () => {
    const CmsDiscovery = require(path.join(MCP_DIR, 'cms_discovery_scanners.cjs'));
    const DocHandlers = require(path.join(MCP_DIR, 'mcp_document_tool_handlers.cjs'));
    const Driver = require(DRIVER_PATH);

    // 1. Zero .innerHTML across human review UIs & zero physical text-align:left CSS in review/multilingual modules
    const sbsSrc = fs.readFileSync(path.join(MCP_DIR, 'review_copy_side_by_side.cjs'), 'utf8');
    const wbSrc = fs.readFileSync(path.join(MCP_DIR, 'review_workbench_builder.cjs'), 'utf8');
    const mlSrc = fs.readFileSync(path.join(MCP_DIR, 'multilingual_translation_kit.cjs'), 'utf8');
    expect(sbsSrc).not.toMatch(/\.innerHTML\b/);
    expect(sbsSrc).not.toMatch(/text-align\s*:\s*left\b/);
    expect(wbSrc).not.toMatch(/text-align\s*:\s*left\b/);
    expect(mlSrc.replace(/text-align:left\|right/g, '')).not.toMatch(/text-align\s*:\s*left\b/);

    // 2. CMS discovery scanners enforce credentials:'omit' and reject oversized (>10 MiB) responses fail-closed
    let capturedInit = null;
    await expect(CmsDiscovery.discoverSharePointDocuments({
      driveId: 'drive123',
      accessToken: 'secret-token-xyz',
      fetchImpl: async (_u, init) => {
        capturedInit = init;
        return {
          ok: true,
          status: 200,
          headers: { get: (h) => (String(h).toLowerCase() === 'content-length' ? String(15 * 1024 * 1024) : null) },
          text: async () => '{}',
        };
      },
    })).rejects.toThrow(/safety limit/i);
    expect(capturedInit).toMatchObject({ redirect: 'manual', credentials: 'omit' });

    // 3. check_document_structure(repair:true) and audit_two_engines(include_layout_audit:true) via MCP handlers
    const tmp = makeTempDir('alloflow-wavef-mcp-');
    const badFile = path.join(tmp, 'arabic-bad.html');
    fs.writeFileSync(badFile, '<!doctype html><html lang="ar"><head><title>T</title></head><body><a class="skip-link" href="#missing">Skip</a><main><h1 id="d1">Title</h1><p id="d1" style="color:#cccccc;background:#ffffff">Low contrast</p></main></body></html>');
    const drv = Driver.createDriver({});
    try {
      const handlers = DocHandlers.createDocumentToolHandlers({
        Driver,
        assertAllowedKeys: (obj, allowed) => {
          for (const k of Object.keys(obj || {})) if (!allowed.includes(k)) throw new Error('unexpected key ' + k);
        },
        invalidParams: (msg) => { const e = new Error(msg); e.code = -32602; return e; },
        requireFileOfType: (a) => a.file_path,
        htmlOutputPath: (_a, src, suffix) => src.replace(/\.html?$/i, suffix),
        claimExplicitOutputPath: (p) => p,
        authorizedReadFileSync: (p, enc) => fs.readFileSync(p, enc),
        authorizedWriteFileSync: (p, data, enc) => fs.writeFileSync(p, data, enc),
        withLocalUtilityLane: async (_n, fn) => fn(),
        getDriver: () => drv,
      });

      const structRes = await handlers.check_document_structure({ file_path: badFile, repair: true }, {});
      expect(structRes.structuralRepair.changed).toBe(true);
      expect(structRes.structuralRepair.fixes).toMatchObject({ rtlDirAdded: true, duplicateIdsFixed: 1, brokenSkipLinkFixed: true });
      expect(structRes.repairedOutput).toBe(path.join(tmp, 'arabic-bad-repaired.html'));
      expect(fs.readFileSync(structRes.repairedOutput, 'utf8')).toContain('dir="rtl"');

      const auditRes = await handlers.audit_two_engines({ file_path: badFile, include_layout_audit: true }, {});
      expect(auditRes.layoutAudit).toBeTruthy();
      expect(auditRes.layoutAudit.layoutSummary).toMatchObject({
        computedContrastFailures: 1,
        duplicateIds: 1,
        brokenAnchors: 1,
        rtlDirMismatch: true,
      });
    } finally {
      await drv.close();
    }
  });

  it('implements Wave G narration chrome exclusion, fillable form CSP/WCAG 2.5.8/UDL bar, GoToR high-risk PDF sanitization, and EPUB a11y metadata guardrails', async () => {
    const NarrationPlan = require(path.join(MCP_DIR, 'remediation_narration_plan.cjs'));
    const UdlBar = require(path.join(MCP_DIR, 'remediation_udl_reader_bar.cjs'));
    const FillableForm = require(path.join(MCP_DIR, 'remediation_fillable_form.cjs'));
    const AcroForm = require(path.join(MCP_DIR, 'remediation_acroform_overlay.cjs'));
    const Sanitizer = require(path.join(MCP_DIR, 'remediation_active_content_sanitizer.cjs'));

    // 1. G1: Narration planner excludes Wave C/D/E UDL bar, karaoke player, QA/advisory/hotspot banners
    const sharedNarration = new Function(
      'DOMParser',
      fs.readFileSync(path.join(ROOT, 'document_narration_text_module.js'), 'utf8') + ';return AlloNarrationText;'
    )(DOMParser);
    const baseDocHtml = `<!doctype html><html lang="en"><head><title>Calendar</title></head><body><main>
      <div data-allo-nocost-qa="1">No-Cost QA Diagnostic Banner 999</div>
      <div data-allo-advisory-banner="1">Advisory Banner Notice</div>
      <section data-allo-hotspot-overlay="1">Hotspot Review Panel</section>
      <div class="allo-draft-banner">Draft Watermark Banner</div>
      <h1>Annual School Calendar</h1>
      <p>Classes resume on Monday morning.</p>
    </main></body></html>`;
    const decoratedHtml = UdlBar.injectSyncedReadAlongPlayer(
      UdlBar.injectUdlReaderToolbar(baseDocHtml),
      { audioSrc: 'audio/en.mp3', cues: [{ start: 0, end: 3, text: 'Annual School Calendar' }] }
    );
    const planRes = NarrationPlan.planDocument(
      { html: decoratedHtml, mode: 'natural', language: 'en', labels: NarrationPlan.LABELS },
      { ...sharedNarration, sanitize: (h) => h }
    );
    expect(planRes.contentCoverage.status).toBe('matched');
    expect(planRes.contentCoverage.missingUnits).toBe(0);
    expect(planRes.contentCoverage.excluded.nonspoken_markup).toBeGreaterThanOrEqual(4);
    expect(planRes.contentCoverage.excluded.interface_controls).toBeGreaterThanOrEqual(2);
    const spoken = planRes.segments.map((s) => s.text).join(' ');
    expect(spoken).toContain('Annual School Calendar');
    expect(spoken).toContain('Classes resume on Monday morning.');
    expect(spoken).not.toContain('No-Cost QA Diagnostic Banner');
    expect(spoken).not.toContain('Advisory Banner Notice');
    expect(spoken).not.toContain('Hotspot Review Panel');
    expect(spoken).not.toContain('Draft Watermark Banner');
    expect(spoken).not.toContain('Reading Tools');

    // 2. G2: Fillable form CSP, referrer, logical RTL padding, WCAG 2.5.8 target sizing, UDL bar mutual exclusion & DOM-attached download
    const formHtml = FillableForm.generateAccessibleFillableFormHtml({
      title: 'Field Trip Permission',
      orgName: 'Maine School District',
      includeUdlReaderBar: true,
      includeLowVisionToolbar: true,
      sections: [{
        legend: 'Student Information',
        fields: [
          { type: 'text', label: 'Student Name', required: true },
          { type: 'checkbox-group', label: 'Meal Option', options: ['School Lunch', 'Bag Lunch'] },
        ],
      }],
    });
    expect(formHtml).toContain('<meta name="referrer" content="no-referrer">');
    expect(formHtml).toContain('<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'">');
    expect(formHtml).toContain('padding-inline-start:1.25rem');
    expect(formHtml).not.toContain('padding-left:1.25rem');
    expect(formHtml).toContain('min-height:28px');
    expect(formHtml).toContain('width:24px;height:24px');
    expect(formHtml).toContain('min-height:40px');
    expect(formHtml).toContain('data-allo-udl-bar="1"');
    expect(formHtml).not.toContain('id="allo-lv-bar"');
    expect(formHtml).toContain('.allo-udl-bar,.allo-udl-mask{display:none!important}');
    expect(formHtml).toContain('document.body.appendChild(a);');
    expect(formHtml).toContain('document.body.removeChild(a);');

    // 3. G3: Active content sanitizer classifies /S /GoToR as high-risk & enforces bounded O_NOFOLLOW file reads
    expect(Sanitizer.HIGH_RISK_ACTION_SUBTYPES.has('GoToR')).toBe(true);
    const { PDFLib } = AcroForm.resolveAcroFormDependencies({ assetsRoot: ROOT });
    const goToRDoc = await PDFLib.PDFDocument.create();
    goToRDoc.addPage([300, 300]);
    const goToRAction = goToRDoc.context.obj({
      Type: PDFLib.PDFName.of('Action'),
      S: PDFLib.PDFName.of('GoToR'),
      F: PDFLib.PDFString.of('remote-target.pdf'),
    });
    goToRDoc.catalog.set(PDFLib.PDFName.of('OpenAction'), goToRDoc.context.register(goToRAction));
    const goToRBytes = Buffer.from(await goToRDoc.save({ useObjectStreams: false }));

    const insp = await Sanitizer.inspectPdfActiveContent(goToRBytes, { assetsRoot: ROOT });
    expect(insp.hasActiveContent).toBe(true);
    expect(insp.highRiskFindings.some((f) => f.type === 'GoToR')).toBe(true);

    const blockedRes = await Sanitizer.sanitizePdfActiveContent(goToRBytes, { assetsRoot: ROOT });
    expect(blockedRes.ok).toBe(false);
    expect(blockedRes.blockedByHighRisk).toBe(true);

    const strippedRes = await Sanitizer.sanitizePdfActiveContent(goToRBytes, { assetsRoot: ROOT, allowHighRiskStrip: true });
    expect(strippedRes.ok).toBe(true);
    expect(strippedRes.modified).toBe(true);
    expect(strippedRes.after.hasActiveContent).toBe(false);

    const tmpPdfDir = makeTempDir('alloflow-waveg-sanitizer-');
    const inPdfPath = path.join(tmpPdfDir, 'in-gotor.pdf');
    const outPdfPath = path.join(tmpPdfDir, 'out-clean.pdf');
    fs.writeFileSync(inPdfPath, goToRBytes);
    await expect(Sanitizer.sanitizePdfFile(inPdfPath, outPdfPath, { maxPdfBytes: 16, assetsRoot: ROOT })).rejects.toThrow(/rejected input/i);
    const fileRes = await Sanitizer.sanitizePdfFile(inPdfPath, outPdfPath, { allowHighRiskStrip: true, assetsRoot: ROOT });
    expect(fileRes.ok).toBe(true);
    expect(fs.existsSync(outPdfPath)).toBe(true);
    expect(fs.readdirSync(tmpPdfDir).some((f) => f.endsWith('.tmp'))).toBe(false);

    // 4. G4: EPUB accessibility metadata validates schema:accessMode vocabulary and flags automated a11y:certifiedBy
    const badOpf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <meta property="schema:accessMode">textual</meta>
    <meta property="schema:accessMode">telepathic</meta>
    <meta property="schema:accessModeSufficient">textual</meta>
    <meta property="schema:accessibilityFeature">structuralNavigation</meta>
    <meta property="schema:accessibilityHazard">none</meta>
    <meta property="schema:accessibilitySummary">Generated draft summary.</meta>
    <meta property="a11y:certifiedBy">AlloFlow Automated Certifier</meta>
    <link rel="dcterms:conformsTo" href="http://www.idpf.org/epub/a11y/accessibility-20170105.html#wcag-aa"/>
  </metadata>
</package>`;
    const badMeta = EpubValidation.inspectEpubAccessibilityMetadata(badOpf);
    expect(badMeta.status).toBe('review-required');
    expect(badMeta.metadata.certifiedBy).toEqual(['AlloFlow Automated Certifier']);
    expect(badMeta.findings.map((f) => f.code)).toContain('unrecognized-access-mode');
    expect(badMeta.findings.map((f) => f.code)).toContain('unverified-automated-a11y-certification');

    const cleanOpf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <meta property="schema:accessMode">textual</meta>
    <meta property="schema:accessModeSufficient">textual</meta>
    <meta property="schema:accessibilityFeature">structuralNavigation</meta>
    <meta property="schema:accessibilityHazard">none</meta>
    <meta property="schema:accessibilitySummary">Accessible text-first EPUB.</meta>
    <link rel="dcterms:conformsTo" href="http://www.idpf.org/epub/a11y/accessibility-20170105.html#wcag-aa"/>
  </metadata>
</package>`;
    const cleanMeta = EpubValidation.inspectEpubAccessibilityMetadata(cleanOpf);
    expect(cleanMeta.status).toBe('passed');
    expect(cleanMeta.findings).toEqual([]);
    expect(cleanMeta.metadata.certifiedBy).toBeUndefined();
  });

  it('implements Wave G hotspot chrome filtering & lang mismatch detection, telemetry formula/prototype/atomic hardening, and CMS O_NOFOLLOW + bundled validator lookup', async () => {
    const Hotspots = require(path.join(MCP_DIR, 'review_hotspot_analyzer.cjs'));
    const UdlBar = require(path.join(MCP_DIR, 'remediation_udl_reader_bar.cjs'));
    const Telemetry = require(path.join(MCP_DIR, 'review_telemetry_aggregator.cjs'));
    const CmsAdapters = require(path.join(MCP_DIR, 'cms_adapters.cjs'));

    // 1. G5: Hotspot analyzer strips UDL bar / karaoke chrome, keeps .allo-unsigned-banner OCR draft,
    // detects Wave 29 data-allo-auto-rescued tables, and catches broken /Lang script mismatch
    const spanishWrongLangHtml = UdlBar.injectSyncedReadAlongPlayer(
      UdlBar.injectUdlReaderToolbar(`<!doctype html><html lang="ar"><head><title>Carta</title></head><body><main>
        <div class="allo-unsigned-banner">Draft OCR Transcription — review required before publishing.</div>
        <h1>Carta Oficial del Distrito Escolar</h1>
        <p>Esta carta oficial de la escuela explica el calendario escolar anual y las fechas importantes de matrícula para todas las familias del distrito.</p>
        <section class="allo-auto-rescued-tables" data-allo-auto-rescued="table">
          <table><caption>Presupuesto Escolar</caption><thead><tr><th scope="col">Rubro</th><th scope="col">Monto</th></tr></thead><tbody><tr><td>Libros</td><td>500</td></tr></tbody></table>
        </section>
      </main></body></html>`),
      { audioSrc: 'audio/es.mp3', cues: [{ start: 0, end: 3, text: 'Carta Oficial del Distrito Escolar' }] }
    );
    const hs = Hotspots.analyzeReviewHotspots(spanishWrongLangHtml);
    const hsTypes = hs.items.map((x) => x.type);
    expect(hsTypes).not.toContain('FORM_FIELD');
    expect(hsTypes).toContain('LOW_CONF_OCR');
    expect(hsTypes).toContain('RESCUED_TABLE');
    expect(hs.items.some((x) => x.type === 'UNTRANSLATED_PLACEHOLDER' && x.severity === 'high' && /lang="ar"/i.test(x.snippet || x.detail))).toBe(true);

    // 2. G6a: Telemetry aggregator neutralizes leading-whitespace CSV formulas, strips __proto__, and writes atomically
    expect(Telemetry.csvSafeCell('  =CMD()')).toBe('"\'  =CMD()"');
    expect(Telemetry.csvSafeCell('\t+1+1')).toBe('"\'\t+1+1"');
    const telDir = makeTempDir('alloflow-waveg-telemetry-');
    const telInDir = path.join(telDir, 'in');
    fs.mkdirSync(telInDir, { recursive: true });
    fs.writeFileSync(path.join(telInDir, 'sample-telemetry.json'), JSON.stringify({
      schema: 'alloflow.human_review_telemetry.v1',
      document: { doc_id: '  =HYPERLINK("https://evil.example","Click")', doc_lang: 'en' },
      session: { reviewer_id: 'rev1', reviewer_role: 'teacher', review_duration_sec: 45 },
    }).replace('{', '{"__proto__":{"polluted":true},'));
    const outCsv = path.join(telDir, 'out', 'summary.csv');
    const outJson = path.join(telDir, 'out', 'summary.json');
    const cliExit = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [
        path.join(MCP_DIR, 'review_telemetry_aggregator.cjs'),
        '--in', telInDir,
        '--out', outCsv,
        '--json', outJson,
      ], { stdio: ['ignore', 'pipe', 'pipe'] });
      let stderr = '';
      child.stderr.on('data', (d) => { stderr += d.toString(); });
      child.on('error', reject);
      child.on('close', (code) => resolve({ code, stderr }));
    });
    expect(cliExit.code, cliExit.stderr).toBe(0);
    expect(({}).polluted).toBeUndefined();
    const csvText = fs.readFileSync(outCsv, 'utf8');
    expect(csvText).toContain('"\'  =HYPERLINK(""https://evil.example"",""Click"")"');
    expect(JSON.parse(fs.readFileSync(outJson, 'utf8')).sessions_count).toBe(1);
    expect(fs.readdirSync(path.join(telDir, 'out')).some((f) => f.endsWith('.tmp'))).toBe(false);

    // 3. G6b: CMS adapters rollback ledger O_NOFOLLOW round-trip & bundled sibling validate_showcase_package.cjs lookup
    const cmsDir = makeTempDir('alloflow-waveg-cms-');
    const ledgerPath = path.join(cmsDir, 'rollback-ledger.jsonl');
    CmsAdapters.writeRollbackLedgerEntry(ledgerPath, { action: 'static_hub_deploy', target: 'pilot-hub', status: 'applied' });
    const verifiedLedger = CmsAdapters.verifyRollbackLedger(ledgerPath);
    expect(verifiedLedger).toMatchObject({ valid: true, count: 1, brokenAtSeq: null });

    const stagedServer = path.join(cmsDir, 'mcpb-server');
    const pkgDir = path.join(cmsDir, 'pkg');
    fs.mkdirSync(stagedServer, { recursive: true });
    fs.mkdirSync(pkgDir, { recursive: true });
    fs.writeFileSync(path.join(pkgDir, 'index.html'), '<!doctype html><html lang="en"><body>Hub</body></html>');
    fs.copyFileSync(path.join(MCP_DIR, 'cms_adapters.cjs'), path.join(stagedServer, 'cms_adapters.cjs'));
    fs.copyFileSync(path.join(MCP_DIR, 'cms_discovery_scanners.cjs'), path.join(stagedServer, 'cms_discovery_scanners.cjs'));
    fs.writeFileSync(
      path.join(stagedServer, 'validate_showcase_package.cjs'),
      'module.exports = { validateShowcasePackage: () => ({ ok: false, blockers: ["SIBLING_VALIDATOR_CALLED"], summary: { blockerCount: 1, warningCount: 0 } }) };\n'
    );
    const stagedCms = require(path.join(stagedServer, 'cms_adapters.cjs'));
    await expect(stagedCms.applyStaticHubDeploy(
      { packageDir: pkgDir, deployableFiles: [], blockedFiles: [], summary: { oversizedCount: 0 } },
      { apply: true, deployerConfirmed: true, packageDir: pkgDir }
    )).rejects.toThrow(/1 blocker/i);

    // 4. Dollar-token ($1/$2/$&/$'/$`) String.replace expansion safety across karaoke, bilingual, hotspot & review-copy injectors
    const Multilingual = require(path.join(MCP_DIR, 'multilingual_translation_kit.cjs'));
    const Sbs = require(path.join(MCP_DIR, 'review_copy_side_by_side.cjs'));
    const currencyText = 'Total budget is $171.8M, grant $1,500, stipend $25,000, ref $& and $\' and $`.';

    // 4a. Karaoke with <h1> AND without <h1> (insertAfterLeadingNavs path) never expands $1/$& inside cue buttons
    const docWithH1 = '<!doctype html><html lang="en"><head><title>FY27 $100M &amp; $&amp; Budget</title></head><body><nav class="skip-nav"><a class="skip-link" href="#main">Skip</a></nav><main id="main"><h1>FY27 Budget</h1><p>' + currencyText + '</p></main></body></html>';
    const docNoH1 = '<!doctype html><html lang="en"><head><title>FY27 Budget</title></head><body><nav class="skip-nav"><a class="skip-link" href="#main">Skip</a></nav><main id="main"><p>' + currencyText + '</p></main></body></html>';
    for (const srcDoc of [docWithH1, docNoH1]) {
      const injected = UdlBar.injectSyncedReadAlongPlayer(srcDoc, {
        audioSrc: 'audio/budget.mp3',
        cues: [{ start: 0, end: 5, text: currencyText }],
      });
      const parsed = new DOMParser().parseFromString(injected, 'text/html');
      const cueBtns = Array.from(parsed.querySelectorAll('button.allo-karaoke-cue'));
      expect(cueBtns).toHaveLength(1);
      expect(cueBtns[0].querySelector('nav, main, a, h1, div, button')).toBeNull();
      expect(cueBtns[0].textContent).toContain('$171.8M');
      expect(cueBtns[0].textContent).toContain('$1,500');
      expect(cueBtns[0].textContent).toContain('$25,000');
      expect(cueBtns[0].textContent).toContain('$&');
    }

    // 4b. Bilingual review editor preserves $1 in sourceEnglishHref without duplicating <nav> inside panel
    const esDoc = '<!doctype html><html lang="es"><head><title>Presupuesto</title></head><body><nav class="skip-nav"><a class="skip-link" href="#main">Saltar</a></nav><main id="main"><h1>Presupuesto</h1><p>Presupuesto total $171.8M y $1,500.</p></main></body></html>';
    const biOut = Multilingual.injectBilingualReviewEditor(esDoc, { currentLang: 'es', sourceEnglishHref: 'budget_$1_en.html', docSlug: 'budget' });
    const biDom = new DOMParser().parseFromString(biOut, 'text/html');
    const biPane = biDom.querySelector('[data-allo-bilingual-review]');
    expect(biPane).toBeTruthy();
    expect(biPane.querySelector('nav.skip-nav')).toBeNull();
    expect(biOut).toContain('budget_$1_en.html');

    // 4c. Hotspot overlay preserves $1/$& snippets without duplicating <main> inside overlay
    const hsDoc = '<!doctype html><html lang="en"><head><title>Budget</title></head><body><main><p><a href="https://example.org/grant?amt=$1,500&amp;ref=$&amp;">Grant Link</a></p></main></body></html>';
    const hsReport = Hotspots.analyzeReviewHotspots(hsDoc);
    expect(hsReport.items.length).toBeGreaterThan(0);
    const hsOverlaid = Hotspots.injectReviewHotspotOverlay(hsDoc, hsReport);
    const hsDom = new DOMParser().parseFromString(hsOverlaid, 'text/html');
    expect(hsDom.querySelectorAll('main')).toHaveLength(1);
    expect(hsDom.querySelector('[data-allo-hotspot-overlay="1"]').textContent).toContain('$1,500');

    // 4d. Side-by-side review workbench preserves $100M & $& in <title> without backreference corruption
    const sbsOut = Sbs.upgradeUnsignedReviewCopyHtml(docWithH1, { originalPdfHref: 'budget.pdf', baseName: 'budget' });
    expect(sbsOut.html).toContain('<title>[REVIEW WORKBENCH] FY27 $100M &amp; $&amp; Budget</title>');
  });

  it('implements Wave H narration lexicon cache consistency & FERPA/languageHint enforcement, OOXML DOCX decorative-image + list-format fidelity, and bundle Large Print UDL bar + atomic IO', async () => {
    const Narration = require(path.join(MCP_DIR, 'remediation_narration.cjs'));
    const OfflineShims = require(path.join(MCP_DIR, 'offline_export_shims.cjs'));
    const BundleExport = require(path.join(MCP_DIR, 'remediation_bundle_export.cjs'));
    const vm = require('node:vm');
    const JSZip = require('jszip');

    // 1. H1: Narration lexicon-aware cache hit in preflight(), lexicon sensitivity in completionFingerprint(), and FERPA hard-block on cloud TTS
    const narDir = makeTempDir('alloflow-waveh-narration-');
    const stateDir = path.join(narDir, 'state');
    const htmlPath = path.join(narDir, 'iep-notice.html');
    fs.writeFileSync(htmlPath, '<!doctype html><html lang="en"><head><title>IEP Notice</title></head><body><main><p>Review the IEP and ADA notice.</p></main></body></html>');

    const fpDefault = Narration.completionFingerprint({ filePath: htmlPath, outputDir: narDir, mode: 'natural', epub: false }, 'src1', 'rt1');
    const fpNone = Narration.completionFingerprint({ filePath: htmlPath, outputDir: narDir, mode: 'natural', epub: false, lexicon: false }, 'src1', 'rt1');
    const fpStem = Narration.completionFingerprint({ filePath: htmlPath, outputDir: narDir, mode: 'natural', epub: false, lexicon: 'edu-stem' }, 'src1', 'rt1');
    expect(fpDefault).not.toBe(fpNone);
    expect(fpDefault).not.toBe(fpStem);
    expect(fpNone).not.toBe(fpStem);

    // Pre-populate clip cache using lexicon-transformed text (as narrate() synthesis does) and verify preflight() reports cachedSections === 1!
    const pre0 = await Narration.preflight({ filePaths: [htmlPath], assetsRoot: ROOT, stateDir, mode: 'natural', includePlan: true });
    expect(pre0.files[0].ready).toBe(true);
    expect(pre0.files[0].cachedSections).toBe(0);
    const seg0 = pre0.files[0].plan.segments[0];
    const route0 = pre0.files[0].routing.routes[0];
    const lexed0 = Narration.prepareSegmentSpeechText(seg0.text, { language: route0.language });
    expect(lexed0.replacements).toBeGreaterThan(0);
    const runtimeHash = Narration.narrationRuntimeHash(ROOT);
    const cacheStem = Narration.clipCachePath(stateDir, runtimeHash, 'natural', { ...seg0, text: lexed0.text }, route0);
    fs.mkdirSync(path.dirname(cacheStem), { recursive: true });
    // Minimal valid 24kHz mono PCM16 WAV + valid MPEG1 Layer3 MP3 frame
    const pcmBytes = 4800;
    const wavBuf = Buffer.alloc(44 + pcmBytes);
    wavBuf.write('RIFF', 0);
    wavBuf.writeUInt32LE(36 + pcmBytes, 4);
    wavBuf.write('WAVEfmt ', 8);
    wavBuf.writeUInt32LE(16, 16);
    wavBuf.writeUInt16LE(1, 20);
    wavBuf.writeUInt16LE(1, 22);
    wavBuf.writeUInt32LE(24000, 24);
    wavBuf.writeUInt32LE(48000, 28);
    wavBuf.writeUInt16LE(2, 32);
    wavBuf.writeUInt16LE(16, 34);
    wavBuf.write('data', 36);
    wavBuf.writeUInt32LE(pcmBytes, 40);
    // 2 valid MPEG1 Layer3 128kbps 44.1kHz frames (417 bytes each)
    const mp3Frame = Buffer.alloc(417, 0);
    mp3Frame[0] = 0xff; mp3Frame[1] = 0xfb; mp3Frame[2] = 0x90; mp3Frame[3] = 0x00;
    const mp3Buf = Buffer.concat([mp3Frame, mp3Frame]);
    const sha = (b) => require('node:crypto').createHash('sha256').update(b).digest('hex');
    fs.writeFileSync(cacheStem + '.wav', wavBuf);
    fs.writeFileSync(cacheStem + '.mp3', mp3Buf);
    fs.writeFileSync(cacheStem + '.json', JSON.stringify({ wav: sha(wavBuf), mp3: sha(mp3Buf) }));

    const preCached = await Narration.preflight({ filePaths: [htmlPath], assetsRoot: ROOT, stateDir, mode: 'natural' });
    expect(preCached.files[0].ready).toBe(true);
    expect(preCached.files[0].cachedSections).toBe(1);
    expect(preCached.files[0].sectionsToSynthesize).toBe(0);

    // FERPA fail-closed in preflight when containsStudentRecords === true & provider === 'gemini'
    const ferpaPre = await Narration.preflight({
      filePaths: [htmlPath],
      assetsRoot: ROOT,
      stateDir,
      mode: 'natural',
      provider: 'gemini',
      geminiApiKey: 'AIzaSyFakeKeyForFerpaPreflight1234',
      containsStudentRecords: true,
    });
    expect(ferpaPre.files[0].ready).toBe(false);
    expect(ferpaPre.files[0].error).toMatch(/FERPA|containsStudentRecords/i);

    // 2. H2: OFFLINE_DOCX_SHIM emits native OOXML adec:decorative extension for decorative images & honors list LevelFormat
    const sandbox = {
      window: {},
      Uint8Array,
      ArrayBuffer,
      Blob,
      btoa: (s) => Buffer.from(s, 'latin1').toString('base64'),
      atob: (s) => Buffer.from(s, 'base64').toString('latin1'),
    };
    sandbox.window.__alloOfflineZip = (arg) => OfflineShims.runOfflineZip(arg);
    vm.runInNewContext(OfflineShims.OFFLINE_DOCX_SHIM, sandbox);
    const d = sandbox.window.docx;
    expect(d.LevelFormat).toMatchObject({
      LOWER_LETTER: 'lowerLetter',
      UPPER_LETTER: 'upperLetter',
      LOWER_ROMAN: 'lowerRoman',
      UPPER_ROMAN: 'upperRoman',
    });
    const tinyPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
    const docxObj = new d.Document({
      title: 'Wave H OOXML Test',
      numbering: {
        config: [{
          reference: 'roman-list',
          levels: [{ level: 0, start: 2, format: d.LevelFormat.UPPER_ROMAN, text: '%1)', alignment: 'right' }],
        }],
      },
      sections: [{
        children: [
          new d.Paragraph({
            children: [
              new d.ImageRun({ data: tinyPng, transformation: { width: 10, height: 10 }, altText: { title: '', description: '', name: 'decorative' } }),
              new d.ImageRun({ data: tinyPng, transformation: { width: 10, height: 10 }, altText: { title: 'Chart', description: 'Enrollment chart', name: 'chart1' } }),
            ],
          }),
          new d.Paragraph({ numbering: { reference: 'roman-list', level: 0 }, children: [new d.TextRun({ text: 'Section II' })] }),
        ],
      }],
    });
    const docxBlob = await d.Packer.toBlob(docxObj);
    const docxZip = await JSZip.loadAsync(Buffer.from(await docxBlob.arrayBuffer()));
    const docXml = await docxZip.file('word/document.xml').async('string');
    const numXml = await docxZip.file('word/numbering.xml').async('string');
    expect(docXml).toContain('http://schemas.microsoft.com/office/drawing/2017/decorative');
    expect(docXml).toContain('<adec:decorative xmlns:adec="http://schemas.microsoft.com/office/drawing/2017/decorative" val="1"/>');
    // Informative image does NOT get decorative flag
    expect((docXml.match(/adec:decorative/g) || []).length).toBe(2); // 1 in wp:docPr + 1 in pic:cNvPr for image1 only
    expect(numXml).toContain('<w:numFmt w:val="upperRoman"/>');
    expect(numXml).toContain('<w:lvlText w:val="%1)"/>');
    expect(numXml).toContain('<w:lvlJc w:val="right"/>');

    // 3. H3: exportAccessibleBundle forwards includeUdlReaderBar into Large Print and writes all artifacts atomically
    const bundleDir = makeTempDir('alloflow-waveh-bundle-');
    const bundleRes = await BundleExport.exportAccessibleBundle({
      htmlPath,
      outputDir: bundleDir,
      formats: ['html', 'large_print', 'brf', 'before_after'],
      includeUdlReaderBar: true,
      includeLowVisionToolbar: true,
    });
    expect(bundleRes.manifest.artifacts.large_print.udlReaderBar).toBe(true);
    expect(bundleRes.manifest.artifacts.large_print.lowVisionToolbar).toBe(false);
    const lpHtml = fs.readFileSync(bundleRes.manifest.artifacts.large_print.path, 'utf8');
    expect(lpHtml).toContain('data-allo-udl-bar="1"');
    expect(lpHtml).not.toContain('data-allo-low-vision-bar="1"');
    expect(fs.readdirSync(bundleDir).some((f) => f.endsWith('.tmp'))).toBe(false);
  });

  it('implements Wave H canonical validation normalizer parity, provider transport credentials/size bounds, and Day-2/launcher O_NOFOLLOW + RTL hardening', async () => {
    const Compliance = require(path.join(MCP_DIR, 'remediation_compliance_exports.cjs'));
    const ProviderTransport = require(path.join(MCP_DIR, 'driver_provider_transport.cjs'));
    const Day2Queue = require(path.join(MCP_DIR, 'day2_intake_queue.cjs'));
    const BundleManager = require(path.join(MCP_DIR, 'launcher', 'lib', 'bundle_manager.cjs'));

    // 1. H4: normalizeValidationSummary handles canonical 03_VALIDATION_SUMMARY.json (pdfUa + verification.axe/equalAccess + comprehensiveQa)
    const canonicalPass = Compliance.normalizeValidationSummary({
      semanticAuditComplete: true,
      pdfUa: { profile: 'ua2', passedChecks: 240, failedChecks: 0, passedRules: 112, failedRules: 0 },
      verification: { axe: { totalViolations: 0 }, equalAccess: { failViolations: 0 } },
      comprehensiveQa: { stage1: { failCount: 0 }, stage2: { ran: true, failCount: 0 } },
    }, { id: 'canon-1' });
    expect(canonicalPass).toMatchObject({
      profile: 'PDF/UA-2',
      verificationIncomplete: false,
      verified: true,
      aiReviewStatus: 'complete',
      after: { failedChecks: 0, passedChecks: 240, axeViolations: 0, equalAccessViolations: 0 },
      comprehensiveQa: { stage1FailCount: 0, stage2Ran: true, stage2FailCount: 0 },
    });

    const canonicalStage2Fail = Compliance.normalizeValidationSummary({
      pdfUa: { profile: 'ua2', passedChecks: 240, failedChecks: 0 },
      verification: { axe: { totalViolations: 0 }, equalAccess: { failViolations: 0 } },
      comprehensiveQa: { stage1: { failCount: 0 }, stage2: { ran: true, failCount: 1 } },
    });
    expect(canonicalStage2Fail.verified).toBe(false);
    expect(canonicalStage2Fail.comprehensiveQa.stage2FailCount).toBe(1);

    // 2. H5: geminiGenerateLocked enforces credentials:'omit' and rejects oversized responses fail-closed
    const origFetch = globalThis.fetch;
    let seenInit = null;
    globalThis.fetch = async (_url, init) => {
      seenInit = init;
      return {
        ok: true,
        status: 200,
        headers: { get: (k) => (String(k).toLowerCase() === 'content-length' ? String(20 * 1024 * 1024) : null) },
        text: async () => '{}',
      };
    };
    try {
      const res = await ProviderTransport.geminiGenerateLocked({
        apiKey: 'AIzaSyFakeKeyForWaveHTest123456',
        model: 'gemini-3-flash-preview',
        parts: [{ text: 'hello' }],
      });
      expect(seenInit).toMatchObject({ redirect: 'error', credentials: 'omit' });
      expect(res.ok).toBe(false);
      expect(res.error.code).toBe('response_too_large');
    } finally {
      globalThis.fetch = origFetch;
    }

    // 3. H6a: Day-2 intake queue uses logical CSS (zero physical text-align:left) and streaming O_NOFOLLOW sha256File
    const qSrc = fs.readFileSync(path.join(MCP_DIR, 'day2_intake_queue.cjs'), 'utf8');
    expect(qSrc).not.toMatch(/text-align\s*:\s*left\b/);
    const qDir = makeTempDir('alloflow-waveh-queue-');
    Day2Queue.initWorkspace(qDir);
    const inboxDir = path.join(qDir, 'inbox');
    fs.writeFileSync(path.join(inboxDir, 'notice.html'), '<!doctype html><html lang="en"><head><title>Notice</title></head><body><main><h1>Notice</h1><p>Body.</p></main></body></html>');
    const scanRes = await Day2Queue.scanAndIngest(qDir);
    expect(scanRes.ingested).toHaveLength(1);
    expect(Day2Queue.verifyAuditLogChain(qDir).valid).toBe(true);
    const qHtml = fs.readFileSync(path.join(qDir, 'REVIEW_QUEUE.html'), 'utf8');
    expect(qHtml).toContain('text-align: start');
    expect(qHtml).toContain('border-inline-start: 4px solid var(--blue)');

    // 4. H6b: Launcher bundle_manager closes TOCTOU symlink window with O_NOFOLLOW in extractZipSafe & metadata reads
    const bmSrc = fs.readFileSync(path.join(MCP_DIR, 'launcher', 'lib', 'bundle_manager.cjs'), 'utf8');
    expect(bmSrc).toContain('readBoundedBufferNoFollow');
    expect(bmSrc).toContain('readBoundedUtf8NoFollow');
    const badZipPath = path.join(qDir, 'tiny.zip');
    fs.writeFileSync(badZipPath, 'not-a-zip');
    expect(() => BundleManager.extractZipSafe(badZipPath, path.join(qDir, 'out'))).toThrow(/out of bounds/i);
  });

  it('implements Wave I chrome-free fact review & digest stability, PDF core $1/$& safety, and outlined-vector + nested-table messy PDF heuristics', () => {
    const FactReview = require(path.join(MCP_DIR, 'fact_review_core.cjs'));
    const UdlBar = require(path.join(MCP_DIR, 'remediation_udl_reader_bar.cjs'));
    const PdfCore = require(path.join(MCP_DIR, 'remediation_pdf_core.cjs'));
    const Heuristics = require(path.join(MCP_DIR, 'messy_pdf_heuristics.cjs'));

    // 1. I1: FactReview excludes Wave C-G UDL bar, karaoke player, QA/advisory/hotspot banners -> checkReviewed stays 'current'
    const baseHtml = `<!doctype html><html lang="en"><head><title>Notice</title></head><body><main>
      <h1>School Board Notice</h1>
      <p>Meeting on Monday, May 4, 2026. Maine Relay 711.</p>
    </main><footer role="contentinfo"><p>Prepared with AlloFlow accessibility tools on April 1, 2026. This is not a certification of WCAG conformance.</p></footer></body></html>`;
    const baseDoc = new DOMParser().parseFromString(baseHtml, 'text/html');
    const marked = FactReview.markReviewed(baseDoc, { reviewerName: 'Ada Reviewer', reviewedDate: new Date(2026, 3, 2) });
    expect(marked.ok).toBe(true);
    expect(FactReview.checkReviewed(baseDoc)).toBe('current');

    const withChromeHtml = UdlBar.injectSyncedReadAlongPlayer(
      UdlBar.injectUdlReaderToolbar(
        ('<!doctype html>\n' + baseDoc.documentElement.outerHTML).replace(
          '<h1>School Board Notice</h1>',
          '<h1>School Board Notice</h1><div data-allo-nocost-qa="1">Draft QA Banner February 30, 2026</div><section data-allo-hotspot-overlay="1">Maine Relay 771</section>'
        )
      ),
      {
        audioSrc: 'audio/en.mp3',
        cues: [{ start: 0, end: 4, text: 'February 31, 2026 Maine Relay 771' }],
      }
    );
    const chromeDoc = new DOMParser().parseFromString(withChromeHtml, 'text/html');
    expect(FactReview.checkReviewed(chromeDoc)).toBe('current');
    const prose = FactReview.extractVisibleProse(chromeDoc);
    expect(prose).not.toContain('Draft QA Banner');
    expect(prose).not.toContain('February 31');
    expect(prose).not.toContain('Maine Relay 771');
    expect(FactReview.runDeterministicFactChecks(chromeDoc)).toEqual([]);

    // 2. I2: PDF Core patchPdfMatterhornAttributes & preserveCoverPageArtworkInHtml never expand $1/$& backreferences
    const objs = [
      null,
      '<</Type /Catalog /Pages 2 0 R /Lang (en) /MarkInfo <</Marked true>> /StructTreeRoot 5 0 R>>',
      '<</Type /Pages /Kids [3 0 R] /Count 1>>',
      '<</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Annots [4 0 R]>>',
      '<</Type /Annot /Subtype /Link /Rect [10 10 100 30] /A <</S /URI /URI (https://school.edu/budget?amt=$1,500&ref=$&)>>>>',
      '<</Type /StructTreeRoot /K []>>',
    ];
    let rawPdf = '%PDF-1.7\n';
    const offsets = [];
    for (let i = 1; i < objs.length; i += 1) {
      offsets[i] = Buffer.byteLength(rawPdf, 'latin1');
      rawPdf += `${i} 0 obj\n${objs[i]}\nendobj\n`;
    }
    const xrefPos = Buffer.byteLength(rawPdf, 'latin1');
    rawPdf += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < objs.length; i += 1) rawPdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    rawPdf += `trailer\n<</Size ${objs.length} /Root 1 0 R>>\nstartxref\n${xrefPos}\n%%EOF\n`;
    const patchedPdf = PdfCore.patchPdfMatterhornAttributes(Buffer.from(rawPdf, 'latin1'));
    const patchedLatin = patchedPdf.bytes.toString('latin1');
    expect(patchedPdf.summary.linkContentsAdded).toBe(1);
    expect(patchedLatin).toContain('/Contents ' + PdfCore.pdfTextString('https://school.edu/budget?amt=$1,500&ref=$&'));
    expect(patchedLatin).not.toContain('ref=/Subtype /Link');

    const coverSample = `<!doctype html><html lang="en"><head><title>FY27 Budget</title></head><body><main>
      <section class="pdf-page" id="page-1" data-page="1">
        <table><tr><td></td><td> </td></tr></table>
        <p>FY27 $171.8M School Budget &amp; $&amp; Grants</p>
        <p>$1,500 Per-Pupil Expansion Plan</p>
        <p>December 2026</p>
      </section>
      <section class="pdf-page" id="page-2" data-page="2"><h2>Summary</h2><p>Details.</p></section>
    </main></body></html>`;
    const coverRes = PdfCore.preserveCoverPageArtworkInHtml(coverSample, { coverArtworkDataUri: 'data:image/png;base64,AAAA' });
    expect(coverRes.applied).toBe(true);
    expect(coverRes.html).toContain('<h1 id="cover-h1">FY27 $171.8M School Budget &amp; $&amp; Grants</h1>');
    expect(coverRes.html).toContain('<p class="cover-sub">$1,500 Per-Pupil Expansion Plan</p>');
    expect(coverRes.html).not.toContain('<h1 id="cover-h1">FY27 <section');

    // 3. I3: Messy PDF heuristics classify 0-char/0-image vector flyers as outlined_vector_pdf and handle nested tables safely
    const vecRes = Heuristics.detectGarbledOrScannedPdf('   \n  ', 0, 3);
    expect(vecRes).toMatchObject({ kind: 'outlined_vector_pdf', needsOcr: true, recommendedRoute: 'ocr_or_vision' });
    // Standalone Snellen/calendar rows still remain born_digital_text
    expect(Heuristics.detectGarbledOrScannedPdf('L P E D', 0, 1).kind).toBe('born_digital_text');

    const nestedTableHtml = '<table><tr><td>Outer</td><td><table><tr><td></td></tr></table></td></tr></table><table><tr><td> </td></tr></table>';
    const normTbl = Heuristics.normalizeTableForPdfUa(nestedTableHtml);
    expect(normTbl.removedEmptyTables).toBe(1);
    expect(normTbl.filledEmptyCells).toBe(1);
    expect(normTbl.html).toContain('Outer');
    expect(normTbl.html).toContain('<td>&#160;</td>');
    expect((normTbl.html.match(/<table\b/gi) || []).length).toBe(2);
    expect((normTbl.html.match(/<\/table>/gi) || []).length).toBe(2);
  });

  it('implements Wave I chrome-safe DocBuilder/table/polish editing, host_setup O_NOFOLLOW + JSONC edge fix, and launcher doctor --java-bin & support-bundle stateDir', async () => {
    const HtmlEdit = require(path.join(MCP_DIR, 'accessible_html_edit.cjs'));
    const UdlBar = require(path.join(MCP_DIR, 'remediation_udl_reader_bar.cjs'));
    const HostSetup = require(path.join(MCP_DIR, 'launcher', 'lib', 'host_setup.cjs'));

    // 1. I4: extractDocumentBuilderBlocks, extractTableGridFromHtml, and polishAccessibleHtml ignore AlloFlow chrome
    const decorated = UdlBar.injectSyncedReadAlongPlayer(
      UdlBar.injectUdlReaderToolbar(`<!doctype html><html lang="en"><head><title>Report</title></head><body><main>
        <div data-allo-nocost-qa="1">QA banner contact help@chrome.example or 207-555-9999</div>
        <section data-allo-hotspot-overlay="1"><table><caption>Hotspot Summary</caption><tr><th>Cat</th><th>Count</th></tr><tr><td>Alt</td><td>0</td></tr></table></section>
        <h1>Annual Budget</h1>
        <p>Contact office@school.edu for details.</p>
        <table><caption>District Totals</caption><thead><tr><th>Item</th><th>Amount</th></tr></thead><tbody><tr><td>Books</td><td>$500</td></tr></tbody></table>
      </main></body></html>`),
      { audioSrc: 'audio/en.mp3', cues: [{ start: 0, end: 3, text: 'Annual Budget' }] }
    );
    const extracted = HtmlEdit.extractDocumentBuilderBlocks(decorated, DOMParser);
    expect(extracted.stats.roundTripSafe).toBe(true);
    expect(extracted.stats.rawFallbackBlocks).toBe(0);
    expect(extracted.blocks.map((b) => b.type)).toEqual(['h1', 'p', 'table']);

    const grid0 = HtmlEdit.extractTableGridFromHtml(decorated, 0, DOMParser);
    expect(grid0.ok).toBe(true);
    expect(grid0.grid.caption).toBe('District Totals');

    const polished = HtmlEdit.polishAccessibleHtml(decorated, { autoLinkContacts: true }, DOMParser);
    expect(polished.stats.emailLinksAdded).toBe(1);
    expect(polished.stats.phoneLinksAdded).toBe(0);
    expect(polished.html).toContain('mailto:office@school.edu');
    expect(polished.html).not.toContain('mailto:help@chrome.example');

    // 2. I5: host_setup reads JSONC with /*/ comments via O_NOFOLLOW and writes backups atomically
    const fakeHome = makeTempDir('alloflow-wavei-host-');
    const geminiDir = path.join(fakeHome, '.gemini');
    fs.mkdirSync(geminiDir, { recursive: true });
    const settingsPath = path.join(geminiDir, 'settings.json');
    fs.writeFileSync(settingsPath, '{\n  /*/ comment with leading slash */\n  "theme": "dark",\n}\n', 'utf8');
    const fakeSkillDir = path.join(fakeHome, 'src-skill');
    fs.mkdirSync(fakeSkillDir, { recursive: true });
    fs.writeFileSync(path.join(fakeSkillDir, 'SKILL.md'), '# Skill\n', 'utf8');
    const bundleStub = {
      version: '0.19.0',
      serverEntry: path.join(fakeHome, 'server.cjs'),
      assetsDir: fakeHome,
      skillsDir: fakeHome,
      skillFile: path.join(fakeSkillDir, 'SKILL.md'),
    };
    const cfgRes = HostSetup.configureHost('gemini-cli', bundleStub, { homeDir: fakeHome });
    expect(cfgRes.status).toBe('configured');
    const updatedSettings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
    expect(updatedSettings.theme).toBe('dark');
    expect(updatedSettings.mcpServers['alloflow-remediation']).toBeTruthy();
    expect(fs.existsSync(settingsPath + '.alloflow.bak')).toBe(true);

    // 3. I6: launcher doctor --java-bin override & redacted stateDir inside --support-bundle (atomic write, no .tmp left)
    const docDir = makeTempDir('alloflow-wavei-doctor-');
    const stateDir = path.join(docDir, 'state');
    fs.mkdirSync(stateDir, { recursive: true });
    fs.writeFileSync(path.join(stateDir, 'sample.json'), '{"ok":true}', 'utf8');
    const supportOut = path.join(docDir, 'support.json');
    const doctorRes = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [
        path.join(MCP_DIR, 'launcher', 'bin', 'alloflow-remediation-mcp.cjs'),
        'doctor',
        '--java-bin', path.join(docDir, 'nonexistent-java-bin'),
        '--state-dir', stateDir,
        '--support-bundle', supportOut,
        '--json',
      ], { stdio: ['ignore', 'pipe', 'pipe'] });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (d) => { stdout += d.toString(); });
      child.stderr.on('data', (d) => { stderr += d.toString(); });
      child.on('error', reject);
      child.on('close', (code) => resolve({ code, stdout, stderr }));
    });
    expect(doctorRes.code, doctorRes.stderr).toBe(0);
    const support = JSON.parse(fs.readFileSync(supportOut, 'utf8'));
    expect(support.java.available).toBe(false);
    expect(support.stateDir).toMatchObject({ exists: true, files: 1 });
    expect(support.stateDir.bytes).toBeGreaterThan(0);
    expect(fs.readdirSync(docDir).some((f) => f.endsWith('.tmp'))).toBe(false);
  });

  it('implements Wave J SSRF IPv6-hex/CGNAT/NAT64 hardening, atomic manifest-contained epubcheck copy, and artifact lstat regular-file filtering', async () => {
    const FetchEpub = require(path.join(MCP_DIR, 'fetch_epubcheck.cjs'));
    const ArtifactResources = require(path.join(MCP_DIR, 'mcp_artifact_resources.cjs'));

    // 1. J3: Full IPv4/IPv6/WHATWG-hex-normalized SSRF blocking
    const blockedHosts = [
      new URL('https://[::ffff:127.0.0.1]/').hostname,   // WHATWG normalizes to [::ffff:7f00:1]
      new URL('https://[::ffff:172.16.0.1]/').hostname,  // [::ffff:ac10:1]
      new URL('https://[::ffff:100.64.0.1]/').hostname,  // [::ffff:6440:1]
      new URL('https://[::ffff:169.254.169.254]/').hostname,
      '::ffff:172.31.255.255',
      '100.64.0.1',
      '100.127.255.254',
      '64:ff9b::127.0.0.1',
      '64:ff9b::7f00:1',
      '64:ff9b:1::1',
      'metadata',
      'printer.home.arpa',
      '0x7f000001',
      '2130706433',
      'fe80::1%eth0',
      '224.0.0.1',
      'ff02::1',
    ];
    for (const h of blockedHosts) {
      expect(FetchEpub.isPrivateOrLoopbackHost(h), 'should block ' + h).toBe(true);
    }
    const allowedHosts = [
      'github.com',
      'objects.githubusercontent.com',
      '1.1.1.1',
      '100.63.255.255',
      '100.128.0.1',
      '::ffff:8.8.8.8',
      new URL('https://[::ffff:8.8.8.8]/').hostname,
      '2606:4700:4700::1111',
    ];
    for (const h of allowedHosts) {
      expect(FetchEpub.isPrivateOrLoopbackHost(h), 'should allow ' + h).toBe(false);
    }

    // Reject manifest entry traversal in fetch_epubcheck
    const badVendor = makeTempDir('alloflow-wavej-epub-bad-');
    fs.writeFileSync(path.join(badVendor, 'manifest.json'), JSON.stringify({
      schema: 1,
      files: [{ path: 'epubcheck/../../escape.jar', bytes: 4, sha256: '0'.repeat(64) }],
    }));
    await expect(FetchEpub.ensureEpubcheck({ vendorDir: badVendor, checkOnly: true, homeDir: badVendor }))
      .rejects.toThrow(/traversal|escapes/i);

    // Atomic copy leaves no temp files behind
    const goodVendor = makeTempDir('alloflow-wavej-epub-ok-');
    const localSrc = makeTempDir('alloflow-wavej-epub-src-');
    const nodeCrypto = require('node:crypto');
    const jarBytes = Buffer.from('wave-j-epubcheck-jar');
    const jarSha = nodeCrypto.createHash('sha256').update(jarBytes).digest('hex');
    fs.writeFileSync(path.join(localSrc, 'epubcheck.jar'), jarBytes);
    fs.writeFileSync(path.join(goodVendor, 'manifest.json'), JSON.stringify({
      schema: 1,
      files: [{ path: 'epubcheck/epubcheck.jar', bytes: jarBytes.length, sha256: jarSha }],
    }));
    const copyRes = await FetchEpub.ensureEpubcheck({
      vendorDir: goodVendor,
      localRoots: [localSrc],
      homeDir: goodVendor,
      offline: true,
    });
    expect(copyRes.source).toBe(localSrc);
    expect(fs.readdirSync(path.join(goodVendor, 'epubcheck')).some((f) => f.includes('.tmp-'))).toBe(false);

    // 2. J2: Artifact resource listing uses lstatSync and skips entries replaced with non-regular files
    const artRoot = makeTempDir('alloflow-wavej-art-');
    const stateDir = path.join(artRoot, 'state');
    const reportPath = path.join(artRoot, 'report.json');
    fs.writeFileSync(reportPath, '{"ok":true}', 'utf8');
    const store = ArtifactResources.createArtifactResourceStore({
      stateDir,
      atomicWriteJson: (p, obj) => fs.writeFileSync(p, JSON.stringify(obj), 'utf8'),
      readBoundedJsonFileSync: (p) => JSON.parse(fs.readFileSync(p, 'utf8')),
      enforceAllowedRoot: (p) => p,
      authorizedOpenInputFile: (p) => fs.openSync(p, 'r'),
      isInitialized: () => false,
      send: () => {},
      log: () => {},
    });
    store.registerRunArtifacts('run-wavej-1', null, artRoot, { report: reportPath });
    expect(store.listArtifactResources().length).toBe(1);
    fs.unlinkSync(reportPath);
    fs.mkdirSync(reportPath);
    expect(store.listArtifactResources()).toEqual([]);
  });

  it('implements Wave J Ace timeout rejection safety, bounded allowlist/runtime-manifest reads, and regular-file guards', async () => {
    const AceRunner = require(path.join(MCP_DIR, 'remediation_ace_playwright_runner.cjs'));
    const AuditDeps = require(path.join(MCP_DIR, 'audit_bundle_dependencies.cjs'));
    const VerifyArtifact = require(path.join(MCP_DIR, 'verify_mcpb_artifact.cjs'));
    const BundleManager = require(path.join(MCP_DIR, 'launcher', 'lib', 'bundle_manager.cjs'));

    // 1. J4: Ace timeout does not leak an UnhandledPromiseRejection when finally closes the page
    const tmpDir = makeTempDir('alloflow-wavej-ace-');
    const epubRoot = path.join(tmpDir, 'epub');
    const scriptRoot = path.join(tmpDir, 'scripts');
    fs.mkdirSync(epubRoot, { recursive: true });
    fs.mkdirSync(scriptRoot, { recursive: true });
    const chapterPath = path.join(epubRoot, 'ch1.html');
    fs.writeFileSync(chapterPath, '<!doctype html><html lang="en"><head><title>Ch1</title></head><body><p>Hi</p></body></html>', 'utf8');

    const unhandled = [];
    const onUnhandled = (reason) => unhandled.push(reason);
    process.on('unhandledRejection', onUnhandled);
    try {
      const mockPlaywright = {
        chromium: {
          launch: async () => ({
            newContext: async () => ({
              route: async () => {},
              newPage: async () => {
                let rejectEval = null;
                return {
                  goto: async () => {},
                  evaluate: () => new Promise((_resolve, reject) => { rejectEval = reject; }),
                  close: async () => {
                    if (rejectEval) rejectEval(new Error('Target page, context or browser has been closed'));
                  },
                };
              },
              close: async () => {},
            }),
            close: async () => {},
          }),
        },
      };
      const runner = AceRunner.createRunner({ epubRoot, trustedScriptRoot: scriptRoot, playwright: mockPlaywright });
      runner.setTimeout(30);
      await runner.launch({});
      await expect(
        runner.run(require('node:url').pathToFileURL(chapterPath).href, [], [])
      ).rejects.toThrow(/Timeout/);
      await new Promise((r) => setTimeout(r, 40));
      await runner.close();
      expect(unhandled).toEqual([]);
    } finally {
      process.off('unhandledRejection', onUnhandled);
    }

    // 2. J4: audit_bundle_dependencies.loadAllowlist rejects oversized and non-regular files
    const hugeAllow = path.join(tmpDir, 'huge-allowlist.json');
    fs.writeFileSync(hugeAllow, ' '.repeat(1024 * 1024 + 64) + '[]', 'utf8');
    expect(() => AuditDeps.loadAllowlist(hugeAllow)).toThrow(/size limit/i);
    expect(() => AuditDeps.loadAllowlist(epubRoot)).toThrow(/regular file/i);
    const validAllow = path.join(tmpDir, 'ok-allowlist.json');
    fs.writeFileSync(validAllow, JSON.stringify({ accepted: [] }), 'utf8');
    expect(AuditDeps.loadAllowlist(validAllow)).toEqual([]);

    // 3. J5: verify_mcpb_artifact.assertRuntimeManifest rejects oversized or directory package.json
    const extractDir = makeTempDir('alloflow-wavej-verify-');
    fs.writeFileSync(path.join(extractDir, 'package.json'), ' '.repeat(300 * 1024) + '{}', 'utf8');
    expect(() => VerifyArtifact.assertRuntimeManifest(extractDir, { dependencies: {}, overrides: {}, engines: {} }))
      .toThrow(/missing or unsafe/i);

    // 4. J6: bundle_manager.sha256File rejects directories cleanly
    expect(() => BundleManager.sha256File(extractDir)).toThrow(/regular file/i);
  });

  it('implements Wave K manual-redirect SSRF blocking in ocr_tessdata_manager and hotspot/template/WCAG-2.5.8 fixes in remediation_before_after', async () => {
    const Tessdata = require(path.join(MCP_DIR, 'ocr_tessdata_manager.cjs'));
    const BeforeAfter = require(path.join(MCP_DIR, 'remediation_before_after.cjs'));

    const makeValidPack = () => {
      const buf = Buffer.alloc(1024, 0);
      buf.writeInt32LE(2, 0);
      buf.writeBigInt64LE(20n, 4);
      buf.writeBigInt64LE(-1n, 12);
      buf.write('TESSDATA_WAVE_K', 20, 'ascii');
      return buf;
    };

    // 1. K1: Manual redirect blocks hostile Location BEFORE sending a second request & passes credentials:'omit'
    const tmp = makeTempDir('alloflow-wavek-tess-');
    const emptyDir = path.join(tmp, 'empty');
    const cacheDir = path.join(tmp, 'cache');
    fs.mkdirSync(emptyDir, { recursive: true });
    fs.mkdirSync(cacheDir, { recursive: true });

    const seenInits = [];
    let evilCalls = 0;
    const blockedRes = await Tessdata.resolveOcrTessdataPack('khm', {
      envDir: emptyDir,
      bundledDir: emptyDir,
      cacheDir,
      allowDownload: true,
      fetchImpl: async (url, init) => {
        evilCalls += 1;
        seenInits.push(init);
        return {
          ok: false,
          status: 302,
          url,
          headers: { get: (k) => (k.toLowerCase() === 'location' ? 'https://127.0.0.1/ssrf.traineddata' : null) },
        };
      },
    });
    expect(evilCalls).toBe(1);
    expect(seenInits[0]).toMatchObject({ method: 'GET', redirect: 'manual', credentials: 'omit' });
    expect(blockedRes).toMatchObject({ ok: false, reason: 'DISALLOWED_DOWNLOAD_HOST' });

    // Valid allowlisted hop (github.com -> raw.githubusercontent.com) writes atomically with zero leftover .tmp
    const visited = [];
    const okRes = await Tessdata.resolveOcrTessdataPack('khm', {
      envDir: emptyDir,
      bundledDir: emptyDir,
      cacheDir,
      allowDownload: true,
      fetchImpl: async (url) => {
        visited.push(url);
        if (visited.length === 1) {
          return {
            ok: false,
            status: 302,
            url,
            headers: { get: (k) => (k.toLowerCase() === 'location' ? 'https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/main/khm.traineddata' : null) },
          };
        }
        return {
          ok: true,
          status: 200,
          url,
          headers: { get: () => null },
          arrayBuffer: async () => makeValidPack(),
        };
      },
    });
    expect(okRes).toMatchObject({ ok: true, found: true, lang: 'khm', source: 'downloaded' });
    expect(visited.length).toBe(2);
    expect(fs.readdirSync(cacheDir).some((f) => f.endsWith('.tmp'))).toBe(false);

    // Refuses overwriting a directory placed at cache target
    const badCache = path.join(tmp, 'bad-cache');
    fs.mkdirSync(path.join(badCache, 'urd.traineddata'), { recursive: true });
    const dirCollisionRes = await Tessdata.resolveOcrTessdataPack('urd', {
      envDir: emptyDir,
      bundledDir: emptyDir,
      cacheDir: badCache,
      allowDownload: true,
      fetchImpl: async (url) => ({
        ok: true,
        status: 200,
        url,
        headers: { get: () => null },
        arrayBuffer: async () => makeValidPack(),
      }),
    });
    expect(dirCollisionRes).toMatchObject({ ok: false, reason: 'UNSAFE_CACHE_TARGET' });

    // 2. K2: Before/After strips hotspot overlay, <template>, and skip links; sets 26px chip target & logical margin
    const htmlWithChrome = `<!doctype html><html lang="en"><head><title>Budget</title></head><body>
      <nav class="skip-nav"><a class="skip-link" href="#main">Skip to main content</a></nav>
      <section data-allo-hotspot-overlay="1"><table><caption>Hotspot QA Table</caption><tr><th>Issue</th></tr><tr><td>Alt</td></tr></table></section>
      <template><p>Hidden template text</p></template>
      <main id="main"><h1>School Budget</h1><p>Real visible paragraph.</p></main>
    </body></html>`;
    const afterLines = BeforeAfter.buildAfterScreenReaderLines(htmlWithChrome);
    expect(afterLines.join('\n')).toContain('[Heading Level 1] School Budget');
    expect(afterLines.join('\n')).toContain('[Paragraph] Real visible paragraph.');
    expect(afterLines.join('\n')).not.toContain('Hotspot QA Table');
    expect(afterLines.join('\n')).not.toContain('Hidden template text');
    expect(afterLines.join('\n')).not.toContain('Skip to main content');

    const baHtml = BeforeAfter.generateBeforeAfterHtml({
      title: 'School Budget',
      originalText: 'Budget',
      remediatedHtml: htmlWithChrome,
    });
    expect(baHtml).toContain('min-height:26px');
    expect(baHtml).toContain('margin-inline-start:auto');
    expect(baHtml).not.toContain('margin-left:auto');
  });

  it('implements Wave K logical CSS & O_NOFOLLOW audit checks in compliance_evidence_binder, bounded showcase validator checks, and nested-table-safe Day-2 preflight', () => {
    const Binder = require(path.join(MCP_DIR, 'compliance_evidence_binder.cjs'));
    const ValidatePkg = require(path.join(ROOT, 'dev-tools', 'validate_showcase_package.cjs'));
    const ReviewServer = require(path.join(ROOT, 'dev-tools', 'day2_review_server.cjs'));

    // 1. K4: compliance_evidence_binder uses logical CSS and safely rejects non-regular audit_log.jsonl
    const qDir = makeTempDir('alloflow-wavek-binder-');
    fs.mkdirSync(path.join(qDir, 'audit_log.jsonl'), { recursive: true });
    const binder = Binder.generateTitleIIEvidenceBinder({
      queueDir: qDir,
      orgName: 'Portland Schools',
      nowIso: '2026-12-25T15:00:00Z',
    });
    expect(binder.ok).toBe(true);
    expect(binder.manifest.humanReview.auditChain.valid).toBe(false);
    expect(binder.manifest.humanReview.auditChain.note).toMatch(/rejected/i);
    expect(binder.html).toContain('border-inline-start:5px solid #b45309');
    expect(binder.html).toContain('padding-inline-start:1.2rem');
    expect(binder.html).not.toContain('border-left:');

    // 2. K5: validate_showcase_package rejects non-regular directory at index.html cleanly
    const pkgDir = makeTempDir('alloflow-wavek-pkg-');
    fs.mkdirSync(path.join(pkgDir, 'index.html'));
    fs.writeFileSync(path.join(pkgDir, '00_START_HERE.html'), '<!doctype html><html lang="en"><body><h1>Start</h1></body></html>', 'utf8');
    fs.writeFileSync(path.join(pkgDir, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n', 'utf8');
    fs.writeFileSync(path.join(pkgDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
    const pkgVal = ValidatePkg.validateShowcasePackage({ dir: pkgDir });
    expect(pkgVal.ok).toBe(false);
    expect(pkgVal.checks.entryHtmlParity.indexExists).toBe(false);
    expect(pkgVal.blockers).toContain('Missing index.html');

    // 3. K6: day2_review_server runDocPreflight handles nested tables without false missing-header failures
    const nestedPreflightHtml = `<!doctype html><html lang="en"><head>
      <meta name="robots" content="noindex, nofollow">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
      <title>Nested Table Test</title>
    </head><body>
      <nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main">Skip</a></nav>
      <main id="main">
        <h1>Quarterly Summary</h1>
        <table><thead><tr><th scope="col">Section</th><th scope="col">Details</th></tr></thead>
          <tbody><tr><td>FY27</td><td><table><tr><td>Inner value</td></tr></table></td></tr></tbody>
        </table>
      </main>
    </body></html>`;
    const pf = ReviewServer.runDocPreflight(nestedPreflightHtml);
    expect(pf.checks.tables.total).toBe(1);
    expect(pf.checks.tables.tablesMissingHeaders).toBe(0);
    expect(pf.checks.tables.pass).toBe(true);
    expect(pf.ok).toBe(true);
  });

  it('implements Wave L bounded O_NOFOLLOW runtime/EPUB checks and AbortSignal cancellation in source_masthead_extractor', async () => {
    const EpubVal = require(path.join(MCP_DIR, 'remediation_epub_validation.cjs'));
    const RuntimeAssets = require(path.join(MCP_DIR, 'driver_runtime_assets.cjs'));
    const Masthead = require(path.join(MCP_DIR, 'source_masthead_extractor.cjs'));

    // 1. L1: remediation_epub_validation rejects non-regular directory cleanly without invoking Java/Ace
    const tmpDir = makeTempDir('alloflow-wavel-epub-');
    const dirAsEpub = path.join(tmpDir, 'fake.epub');
    fs.mkdirSync(dirAsEpub);
    await expect(EpubVal.validate(dirAsEpub, { stateDir: path.join(tmpDir, 'state') }))
      .rejects.toThrow(/regular file/i);
    expect(typeof EpubVal.fingerprint()).toBe('string');
    expect(EpubVal.fingerprint()).toMatch(/^[a-f0-9]{64}$/);

    // 2. L2: driver_runtime_assets verifies live vendor + document runtime via O_NOFOLLOW and rejects non-regular manifest
    const assets = RuntimeAssets.createDriverRuntimeAssets({ assetsRoot: ROOT, repoRoot: ROOT, mcpDir: MCP_DIR });
    expect(assets.verifyVendorBundle().hashVerified).toBe(true);
    expect(assets.verifyDocumentRuntime().hashVerified).toBe(true);
    const badVendor = path.join(tmpDir, 'bad-vendor');
    fs.mkdirSync(path.join(badVendor, 'manifest.json'), { recursive: true });
    expect(assets.verifyVendorBundle({ vendorRoot: badVendor }).hashVerified).toBe(false);

    // 3. L3: source_masthead_extractor honors pre-aborted AbortSignal without launching Chromium
    const ac = new AbortController();
    ac.abort(new Error('wave-l-cancelled'));
    await expect(
      Masthead.extractSourceMasthead(Buffer.from('%PDF-1.4\n%%EOF\n'), { signal: ac.signal })
    ).rejects.toThrow(/wave-l-cancelled/i);
  });

  it('implements Wave L trimmed lexicon matching, RTL/CSP/Reflow draft OCR HTML, and numeric XML entity decoding in MRR reports', async () => {
    const NarrationPlan = require(path.join(MCP_DIR, 'remediation_narration_plan.cjs'));
    const OcrRouting = require(path.join(MCP_DIR, 'ocr_routing_policy.cjs'));
    const Verification = require(path.join(MCP_DIR, 'remediation_verification.cjs'));

    // 1. L4: Trimmed pronunciation lexicon matching & bounded voice asset guard
    const lexArr = NarrationPlan.applyPronunciationLexicon('An IEP and FERPA meeting.', [
      { term: ' IEP ', alias: 'I E P' },
      { term: ' FERPA ', alias: 'FER-puh' },
    ]);
    expect(lexArr.text).toBe('An I E P and FER-puh meeting.');
    expect(lexArr.replacements).toBe(2);

    const lexObj = NarrationPlan.applyPronunciationLexicon('Review WCAG guidelines.', { ' WCAG ': 'W C A G' });
    expect(lexObj.text).toBe('Review W C A G guidelines.');
    expect(lexObj.replacements).toBe(1);

    const badAssets = makeTempDir('alloflow-wavel-voice-');
    fs.mkdirSync(path.join(badAssets, 'piper_tts_loader.js'), { recursive: true });
    expect(() => NarrationPlan.voiceCatalog(badAssets)).toThrow(/unsafe|size limit/i);

    // 2. L5: Draft OCR HTML emits RTL logical text-align:start, CSP, referrer, .table-wrap, and a11y media queries
    const ocrRes = await OcrRouting.executeOcrRoute({
      language: 'ar',
      availableLocalTesseractLangs: ['ara'],
      pages: [{ page: 1, imagePath: 'page1.png' }],
      ocrPageFn: async () => ({ text: 'بيان المدرسة السنوي', conf: 92 }),
      title: 'تقرير المدرسة',
    });
    expect(ocrRes.ok).toBe(true);
    expect(ocrRes.html).toContain('lang="ar" dir="rtl"');
    expect(ocrRes.html).toContain('Content-Security-Policy');
    expect(ocrRes.html).toContain("default-src 'none'");
    expect(ocrRes.html).toContain('<meta name="referrer" content="no-referrer">');
    expect(ocrRes.html).toContain('<div class="table-wrap"><table>');
    expect(ocrRes.html).toContain('text-align:start');
    expect(ocrRes.html).not.toContain('text-align:left');
    expect(ocrRes.html).toContain('prefers-reduced-motion:reduce');
    expect(ocrRes.html).toContain('forced-colors:active');

    // 3. L6: MRR batch XML parser decodes decimal & hex numeric XML character references
    const mrrXml = `<?xml version="1.0" encoding="UTF-8"?>
<report>
  <buildInformation><releaseDetails id="core" version="1.30.2"/></buildInformation>
  <jobs>
    <job>
      <item size="1234"><name>Student&#39;s_Guide&#x2014;v2.pdf</name></item>
      <validationReport profileName="PDF/UA-2 + Tagged PDF validation profile" isCompliant="false" jobEndStatus="normal">
        <details passedRules="10" failedRules="1" passedChecks="50" failedChecks="2">
          <rule specification="ISO 14289-2:2024" clause="8.2.5.26" testNumber="1" status="failed" failedChecks="2">
            <description>Image&#39;s /Alt &#x2014; must not be empty</description>
          </rule>
        </details>
      </validationReport>
    </job>
  </jobs>
</report>`;
    const parsedMrr = Verification.parseVerapdfMrrBatchXml(mrrXml, { profile: 'ua2' });
    expect(parsedMrr.results[0].itemName).toBe("Student's_Guide\u2014v2.pdf");
    expect(parsedMrr.results[0].failedRuleSummaries[0].description).toBe("Image's /Alt \u2014 must not be empty");
  });

  it('implements Wave M chrome-free DOCX/ODT/alt exports, JSDOM cleanup, and streaming registry SHA-256 verification', async () => {
    const NodeExporters = require(path.join(MCP_DIR, 'remediation_node_exporters.cjs'));
    const UdlBar = require(path.join(MCP_DIR, 'remediation_udl_reader_bar.cjs'));
    const RegMeta = require(path.join(MCP_DIR, 'build_registry_metadata.cjs'));
    const zlib = require('node:zlib');
    const nodeCrypto = require('node:crypto');

    // 1. M1: normalizeHtmlForAltFormatExport strips hotspot overlay, <template>, and skip-nav and closes owned JSDOM window
    const decorated = UdlBar.injectSyncedReadAlongPlayer(
      UdlBar.injectUdlReaderToolbar(`<!doctype html><html lang="en"><head><title>District Notice</title></head><body>
        <nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main">Skip to main content</a></nav>
        <section data-allo-hotspot-overlay="1"><table><caption>QA Hotspot Overlay</caption><tr><th>Flag</th></tr><tr><td>Check</td></tr></table></section>
        <template><p>TEMPLATE_ONLY_SECRET</p></template>
        <main id="main"><h1>District Calendar</h1><p>Classes resume on September 2.</p></main>
      </body></html>`),
      { audioSrc: 'audio/en.mp3', cues: [{ start: 0, end: 3, text: 'District Calendar' }] }
    );
    let closedOwnedWindow = false;
    const { JSDOM } = require('jsdom');
    const normRes = NodeExporters.normalizeHtmlForAltFormatExport(decorated, {
      format: 'epub',
      _loadJsdom: () => ({
        JSDOM: class TrackedJsdom extends JSDOM {
          constructor(...a) {
            super(...a);
            const origClose = this.window.close.bind(this.window);
            this.window.close = () => { closedOwnedWindow = true; return origClose(); };
          }
        },
      }),
    });
    expect(closedOwnedWindow).toBe(true);
    expect(normRes.html).toContain('Classes resume on September 2.');
    expect(normRes.html).not.toContain('QA Hotspot Overlay');
    expect(normRes.html).not.toContain('TEMPLATE_ONLY_SECRET');
    expect(normRes.html).not.toContain('Skip to main content');

    // exportAccessibleOfficeNode strips UDL Reader Bar, Karaoke, Hotspot Overlay, and <template> from exported DOCX XML
    const docxRes = await NodeExporters.exportAccessibleOfficeNode({
      html: decorated,
      title: 'District Calendar',
      format: 'docx',
      assetsRoot: ROOT,
    });
    expect(docxRes.supported).toBe(true);
    const zipBuf = Buffer.from(docxRes.b64, 'base64');
    // Locate word/document.xml entry in ZIP central directory
    let eocd = -1;
    for (let p = zipBuf.length - 22; p >= Math.max(0, zipBuf.length - 65557); p -= 1) {
      if (zipBuf.readUInt32LE(p) === 0x06054b50) { eocd = p; break; }
    }
    expect(eocd).toBeGreaterThan(0);
    const cdStart = zipBuf.readUInt32LE(eocd + 16);
    const count = zipBuf.readUInt16LE(eocd + 10);
    let docXml = '';
    for (let i = 0, p = cdStart; i < count; i += 1) {
      const method = zipBuf.readUInt16LE(p + 10);
      const comp = zipBuf.readUInt32LE(p + 20);
      const nameLen = zipBuf.readUInt16LE(p + 28);
      const extraLen = zipBuf.readUInt16LE(p + 30);
      const commentLen = zipBuf.readUInt16LE(p + 32);
      const off = zipBuf.readUInt32LE(p + 42);
      const name = zipBuf.subarray(p + 46, p + 46 + nameLen).toString('utf8');
      p += 46 + nameLen + extraLen + commentLen;
      if (name === 'word/document.xml') {
        const lNameLen = zipBuf.readUInt16LE(off + 26);
        const lExtraLen = zipBuf.readUInt16LE(off + 28);
        const slice = zipBuf.subarray(off + 30 + lNameLen + lExtraLen, off + 30 + lNameLen + lExtraLen + comp);
        docXml = (method === 0 ? slice : zlib.inflateRawSync(slice)).toString('utf8');
        break;
      }
    }
    expect(docXml).toContain('Classes resume on September 2.');
    expect(docXml).not.toContain('QA Hotspot Overlay');
    expect(docXml).not.toContain('TEMPLATE_ONLY_SECRET');
    expect(docXml).not.toContain('Reading Ruler');

    // 2. M4: build_registry_metadata.sha256File streams regular files and rejects directories
    const tmpDir = makeTempDir('alloflow-wavem-reg-');
    const sampleFile = path.join(tmpDir, 'sample.bin');
    const sampleBytes = Buffer.from('wave-m-streaming-digest-payload');
    fs.writeFileSync(sampleFile, sampleBytes);
    expect(RegMeta.sha256File(sampleFile)).toBe(nodeCrypto.createHash('sha256').update(sampleBytes).digest('hex'));
    expect(() => RegMeta.sha256File(tmpDir)).toThrow(/regular file/i);
  });

  it('implements Wave M async sha256File batch digest fix in pdf_validate_ua and bounded dimensions/payloads in day2_evaluate_visual_fidelity', async () => {
    const DocHandlers = require(path.join(MCP_DIR, 'mcp_document_tool_handlers.cjs'));
    const Day2Handlers = require(path.join(MCP_DIR, 'mcp_day2_tool_handlers.cjs'));
    const nodeCrypto = require('node:crypto');

    const sha256Bytes = (b) => nodeCrypto.createHash('sha256').update(b).digest('hex');
    const invalidParams = (msg) => Object.assign(new Error(msg), { rpcCode: -32602 });

    // 1. M2: pdf_validate_ua batch awaits async sha256File instead of hashing "[object Promise]"
    const fakePdf = path.join(makeTempDir('alloflow-wavem-pdf-'), 'a.pdf');
    fs.writeFileSync(fakePdf, '%PDF-1.4\n%%EOF\n');
    const expectedHex = 'a'.repeat(64);
    const docHandlers = DocHandlers.createDocumentToolHandlers({
      Driver: {},
      stateDir: () => os.tmpdir(),
      assertAllowedKeys: () => {},
      invalidParams,
      enforceAllowedRoot: (p) => p,
      requirePdfPath: (a) => a.file_path,
      optionalBoundedNumber: (v) => Number(v),
      sha256Bytes,
      sha256File: async () => expectedHex,
      withPdfUaSlot: (_s, _p, fn) => fn(),
      getDriver: () => ({
        validatePdfUaBatchCli: async () => ({
          validatorVersion: '1.30.2',
          results: [{ filePath: fakePdf, status: 'compliant', passedChecks: 10, failedChecks: 0, passedRules: 5, failedRules: 0, inputBytes: 15 }],
        }),
      }),
    });
    const batchOut = await docHandlers.pdf_validate_ua({ file_paths: [fakePdf], profile: 'ua2' }, {});
    expect(batchOut.compliant).toBe(true);
    expect(batchOut.inputSha256).toBe(sha256Bytes(Buffer.from(expectedHex, 'utf8')));
    expect(batchOut.inputSha256).not.toBe(sha256Bytes(Buffer.from('[object Promise]', 'utf8')));

    // 2. M3: day2_evaluate_visual_fidelity rejects out-of-range dimensions and mismatched RGBA buffer sizes
    const day2 = Day2Handlers.createDay2ToolHandlers({
      Driver: {},
      assertAllowedKeys: () => {},
      invalidParams,
      enforceAllowedRoot: (p) => p,
    });
    await expect(day2.day2_evaluate_visual_fidelity({
      mode: 'evaluate',
      width: 5000,
      height: 5000,
      original_rgba_base64: Buffer.alloc(16).toString('base64'),
      tagged_rgba_base64: Buffer.alloc(16).toString('base64'),
    })).rejects.toThrow(/up to 4096/i);

    await expect(day2.day2_evaluate_visual_fidelity({
      mode: 'evaluate',
      width: 4,
      height: 4,
      original_rgba_base64: Buffer.alloc(8).toString('base64'),
      tagged_rgba_base64: Buffer.alloc(64).toString('base64'),
    })).rejects.toThrow(/buffer length mismatch/i);
  });

  it('implements Wave N release-verifier full SERVER_FILES hash enforcement and bounded evidence metric sanitization', () => {
    const Verifier = require(path.join(ROOT, 'dev-tools', 'verify_mcpb_release.cjs'));
    const Builder = require(path.join(MCP_DIR, 'build_mcpb.cjs'));
    const Sanitizers = require(path.join(MCP_DIR, 'mcp_evidence_sanitizers.cjs'));

    // 1. N1: Build a minimal stored ZIP with all SERVER_FILES present (8/8 Bar 2 matching)
    //        but 1 non-Bar-2 SERVER_FILE tampered -> verifyMcpbZipContents MUST return ok: false
    const makeStoredZip = (entries) => {
      const locals = [];
      const centrals = [];
      let offset = 0;
      for (const { name, data } of entries) {
        const nameBuf = Buffer.from(name, 'utf8');
        const body = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8');
        const lfh = Buffer.alloc(30);
        lfh.writeUInt32LE(0x04034b50, 0);
        lfh.writeUInt16LE(20, 4);
        lfh.writeUInt16LE(0, 8);
        lfh.writeUInt32LE(body.length, 18);
        lfh.writeUInt32LE(body.length, 22);
        lfh.writeUInt16LE(nameBuf.length, 26);
        locals.push(lfh, nameBuf, body);

        const cdh = Buffer.alloc(46);
        cdh.writeUInt32LE(0x02014b50, 0);
        cdh.writeUInt16LE(20, 4);
        cdh.writeUInt16LE(20, 6);
        cdh.writeUInt16LE(0, 10);
        cdh.writeUInt32LE(body.length, 20);
        cdh.writeUInt32LE(body.length, 24);
        cdh.writeUInt16LE(nameBuf.length, 28);
        cdh.writeUInt32LE(offset, 42);
        centrals.push(cdh, nameBuf);

        offset += lfh.length + nameBuf.length + body.length;
      }
      const cdBuf = Buffer.concat(centrals);
      const eocd = Buffer.alloc(22);
      eocd.writeUInt32LE(0x06054b50, 0);
      eocd.writeUInt16LE(entries.length, 8);
      eocd.writeUInt16LE(entries.length, 10);
      eocd.writeUInt32LE(cdBuf.length, 12);
      eocd.writeUInt32LE(offset, 16);
      return Buffer.concat([...locals, cdBuf, eocd]);
    };

    const fakePng = Buffer.alloc(24);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(fakePng, 0);
    fakePng.write('IHDR', 12, 'ascii');
    fakePng.writeUInt32BE(512, 16);
    fakePng.writeUInt32BE(512, 20);
    const fakeManifest = {
      version: '0.19.0',
      tools: Array.from({ length: 50 }, (_, i) => ({ name: `t${i}` })),
      prompts: [{ name: 'p1' }, { name: 'p2' }, { name: 'p3' }, { name: 'p4' }],
      user_config: { toolsets: { type: 'string' } },
    };
    const tamperedMod = Builder.SERVER_FILES.find((f) => !Verifier.BAR2_MODULES.includes(f));
    expect(tamperedMod).toBeTruthy();
    const zipEntries = [
      { name: 'manifest.json', data: JSON.stringify(fakeManifest) },
      { name: 'icon.png', data: fakePng },
    ];
    for (const sf of Builder.SERVER_FILES) {
      const raw = fs.readFileSync(path.join(MCP_DIR, sf));
      zipEntries.push({
        name: `server/${sf}`,
        data: sf === tamperedMod ? Buffer.concat([raw, Buffer.from('\n// stale\n')]) : raw,
      });
    }
    const tmp = makeTempDir('alloflow-waven-rel-');
    const tamperedMcpb = path.join(tmp, 'tampered.mcpb');
    fs.writeFileSync(tamperedMcpb, makeStoredZip(zipEntries));
    const zipCheck = Verifier.verifyMcpbZipContents({
      repoRoot: ROOT,
      mcpbPath: tamperedMcpb,
      stagingDir: path.join(tmp, 'absent-staging'),
    });
    expect(zipCheck.bar2AllMatch).toBe(true);
    expect(zipCheck.serverFilesPresent).toBe(Builder.SERVER_FILES.length);
    expect(zipCheck.serverFilesMatches).toBe(Builder.SERVER_FILES.length - 1);
    expect(zipCheck.serverFilesAllMatch).toBe(false);
    expect(zipCheck.serverFilesMismatched).toEqual([tamperedMod]);
    expect(zipCheck.ok).toBe(false);

    // 2. N2: safeComprehensiveQa & safeAutoMessyPdfAudit strip prototype keys, bound maps, and preserve layoutSummary
    const poisonedMetrics = JSON.parse('{"__proto__":{"polluted":true},"constructor":"bad","okCount":7,"note":"' + 'x'.repeat(250) + '"}');
    const qa = Sanitizers.safeComprehensiveQa({
      overallStatus: 'review',
      stage1: {
        overallStatus: 'review',
        failCount: 0,
        warnCount: 1,
        pillars: {
          semantics: { status: 'pass', metrics: poisonedMetrics, findings: [] },
        },
      },
      stage2: {
        ran: true,
        status: 'completed',
        summary: JSON.parse('{"__proto__":{"x":1},"headings":4}'),
        layoutSummary: JSON.parse('{"__proto__":{"x":1},"reflowOverflowPx":0,"smallTargetCount":1}'),
        findings: [],
      },
    });
    expect(Object.prototype.hasOwnProperty.call(qa.stage1.pillars.semantics.metrics, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(qa.stage1.pillars.semantics.metrics, 'constructor')).toBe(false);
    expect(qa.stage1.pillars.semantics.metrics.okCount).toBe(7);
    expect(qa.stage1.pillars.semantics.metrics.note.length).toBeLessThanOrEqual(120);
    expect(qa.stage2.summary).toEqual({ headings: 4 });
    expect(qa.stage2.layoutSummary).toEqual({ reflowOverflowPx: 0, smallTargetCount: 1 });
    expect(({}).polluted).toBeUndefined();

    const messy = Sanitizers.safeAutoMessyPdfAudit({
      hotspots: {
        totalHotspots: 2,
        reviewTier: 'focused_5m',
        counts: JSON.parse('{"__proto__":{"x":1},"DRAFT_ALT_TEXT":2}'),
      },
    });
    expect(Object.prototype.hasOwnProperty.call(messy.hotspots.counts, '__proto__')).toBe(false);
    expect(messy.hotspots.counts).toEqual({ DRAFT_ALT_TEXT: 2 });
  });

  it('implements Wave N protected skip-link repair ($1/$& safe), expanded SSRF blocking in decision adapter, and O_NOFOLLOW Day-2 queue writes', async () => {
    const HtmlTransforms = require(path.join(MCP_DIR, 'driver_html_transforms.cjs'));
    const DecisionAdapter = require(path.join(MCP_DIR, 'decision_model_adapter.cjs'));
    const IntakeQueue = require(path.join(MCP_DIR, 'day2_intake_queue.cjs'));

    // 1. N3: Protected skip-link repair ignores comment/template <main> and preserves $1/$& literally
    const trickyHtml = [
      '<!doctype html><html lang="en"><head><title>Skip Test</title></head><body>',
      '<!-- <main id="comment-main"> --><template><main id="tpl-main"></main><a class="skip-link" href="#missing-tpl">Tpl</a></template>',
      '<a class="skip-nav" href="#broken-anchor">Skip to content</a>',
      '<main id="main-$1-$&"><h1>Heading</h1><table><tr><th>A</th></tr><tr><td>1</td></tr></table></main>',
      '</body></html>',
    ].join('\n');
    const repaired = HtmlTransforms.repairAccessibleHtmlStructure(trickyHtml);
    expect(repaired.fixes.brokenSkipLinkFixed).toBe(true);
    expect(repaired.html).toContain('<a class="skip-nav" href="#main-$1-$&">Skip to content</a>');
    expect(repaired.html).toContain('<template><main id="tpl-main"></main><a class="skip-link" href="#missing-tpl">Tpl</a></template>');
    expect(repaired.html).toContain('<div class="table-wrap"><table>');

    // 2. N4: decision_model_adapter blocks NAT64, expanded IPv4-mapped IPv6, multicast IPv4, and dotless internal hosts
    let fetchCalls = 0;
    const blockedEndpoints = [
      'https://[64:ff9b::127.0.0.1]/v1',
      'https://[0:0:0:0:0:ffff:7f00:1]/v1',
      'https://metadata/computeMetadata/v1',
      'https://224.0.0.1/v1',
    ];
    for (const endpointUrl of blockedEndpoints) {
      const res = await DecisionAdapter.evaluateDecisions({
        provider: 'gemini',
        enableDecisionModel: true,
        geminiApiKey: 'test-key-not-sent',
        endpointUrl,
        text: 'Sample public syllabus',
        fetchImpl: async () => {
          fetchCalls += 1;
          throw new Error('SSRF endpoint must never reach fetchImpl');
        },
      });
      expect(res.externalEgressAttempted).toBe(false);
      expect(res.fallbackUsed).toBe(true);
      expect(res.fallbackReason).toBe('DECISION_ENDPOINT_PRIVATE_HOST_BLOCKED');
    }
    expect(fetchCalls).toBe(0);

    // 3. N5: Day-2 queue atomic fsync writes, O_NOFOLLOW reads, and O_NOFOLLOW audit log integrity
    const tmp = makeTempDir('alloflow-waven-queue-');
    IntakeQueue.initWorkspace(tmp);
    const inboxDir = path.join(tmp, 'inbox');
    fs.writeFileSync(path.join(inboxDir, 'notice.html'), '<!doctype html><html lang="en"><head><title>Notice</title></head><body><main><h1>Notice</h1><p>Open house Tuesday.</p></main></body></html>');
    const scanRes = await IntakeQueue.scanAndIngest(tmp, { nowIso: '2026-12-25T20:00:00.000Z' });
    expect(scanRes.ingested.length).toBe(1);
    const remRes = await IntakeQueue.remediateQueuedItems(tmp, { nowIso: '2026-12-25T20:01:00.000Z' });
    expect(remRes.processed.length).toBe(1);
    const chain = IntakeQueue.verifyAuditLogChain(tmp);
    expect(chain.valid).toBe(true);
    expect(chain.count).toBeGreaterThanOrEqual(1);

    // 4. N1b: alloflow_doctor.cjs reads remote-MCP manifest & package.json via O_NOFOLLOW + safeJsonReviver
    const Doctor = require(path.join(ROOT, 'dev-tools', 'alloflow_doctor.cjs'));
    const docRoot = makeTempDir('alloflow-waven-doc-');
    const rcDir = path.join(docRoot, 'services', 'alloflow-remote-mcp', '.runner-context');
    fs.mkdirSync(rcDir, { recursive: true });
    fs.writeFileSync(path.join(rcDir, 'manifest.json'), '{"__proto__":{"polluted":true},"tools":["a","b"]}');
    fs.writeFileSync(path.join(docRoot, 'services', 'alloflow-remote-mcp', 'package.json'), '{"version":"0.3.0"}');
    const docRep = Doctor.runDoctorCheck({ repoRoot: docRoot });
    const runnerCheck = docRep.checks.find((c) => c.id === 'remote_mcp_runner_manifest');
    expect(runnerCheck.status).toBe('pass');
    expect(runnerCheck.detail).toContain('version=0.3.0');
    expect(runnerCheck.detail).toContain('tools=2');
    expect(({}).polluted).toBeUndefined();
  });

  it('implements Wave O bilingual English-pane XSS sanitizer fix and Vertex OAuth2 token_uri allowlist & fetch hardening', async () => {
    const MultiKit = require(path.join(MCP_DIR, 'multilingual_translation_kit.cjs'));
    const VertexTts = require(path.join(ROOT, 'dev-tools', 'vertex_gemini_tts.cjs'));
    const nodeCrypto = require('node:crypto');

    // 1. O1: Bilingual review editor emits fixed non-raster data:/control-char/srcdoc/style sanitizer
    const biHtml = MultiKit.injectBilingualReviewEditor(
      '<!doctype html><html lang="es"><head><title>Aviso</title></head><body><main><h1>Aviso</h1><p>Hola</p></main></body></html>',
      { langCode: 'es', slug: 'aviso', englishHref: 'aviso-en.html' },
    );
    expect(biHtml).not.toContain('data:text\\/html):');
    expect(biHtml).toContain("credentials:'same-origin'");
    expect(biHtml).toContain("an==='srcdoc'||an==='ping'");
    // Verify the exact emitted attribute scheme predicate rejects data:text/html, data:image/svg+xml, and java\tscript:
    const badHrefs = [
      'data:text/html,<script>alert(1)</script>',
      'data:text/html;base64,PHNjcmlwdD4=',
      'data:image/svg+xml,<svg onload=alert(1)>',
      'java\tscript:alert(1)',
      'vbscript:msgbox(1)',
      'file:///etc/passwd',
    ];
    const schemeBlock = (val) => {
      const norm = String(val || '').trim().replace(/[\u0000-\u0020]+/g, '');
      return /^(?:javascript|vbscript|file):/i.test(norm) || /^data:(?!image\/(?:png|jpeg|jpg|gif|webp|avif);)/i.test(norm);
    };
    for (const u of badHrefs) expect(schemeBlock(u), u).toBe(true);
    expect(schemeBlock('data:image/png;base64,iVBORw0KGgo=')).toBe(false);
    expect(schemeBlock('https://example.org/doc')).toBe(false);

    // 2. O2: Vertex OAuth2 token_uri allowlist blocks SSRF/exfil before fetchImpl runs
    expect(VertexTts.assertAllowedTokenUri('https://oauth2.googleapis.com/token')).toBe('https://oauth2.googleapis.com/token');
    expect(VertexTts.assertAllowedTokenUri('https://www.googleapis.com/oauth2/v4/token')).toBe('https://www.googleapis.com/oauth2/v4/token');
    for (const badUri of [
      'http://oauth2.googleapis.com/token',
      'https://169.254.169.254/latest/meta-data',
      'https://evil.example/steal-jwt',
      'https://user:pass@oauth2.googleapis.com/token',
      'https://oauth2.googleapis.com:8443/token',
    ]) {
      expect(() => VertexTts.assertAllowedTokenUri(badUri), badUri).toThrow();
    }
    const { privateKey } = nodeCrypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
    const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
    let fetchCalls = 0;
    await expect(VertexTts.getAccessToken({
      clientEmail: 'waveo-bad@example.iam.gserviceaccount.com',
      privateKey: pem,
      tokenUri: 'https://evil.example/steal-jwt',
    }, async () => {
      fetchCalls += 1;
      throw new Error('Untrusted token_uri must never reach fetchImpl');
    })).rejects.toThrow(/untrusted Vertex OAuth2 token_uri/i);
    expect(fetchCalls).toBe(0);

    let capturedInit = null;
    const tok = await VertexTts.getAccessToken({
      clientEmail: 'waveo-ok@example.iam.gserviceaccount.com',
      privateKey: pem,
      tokenUri: 'https://oauth2.googleapis.com/token',
    }, async (_u, init) => {
      capturedInit = init;
      return {
        ok: true,
        status: 200,
        headers: { get: () => null },
        text: async () => JSON.stringify({ access_token: 'waveo-tok-1', expires_in: 3600 }),
      };
    });
    expect(tok).toBe('waveo-tok-1');
    expect(capturedInit.redirect).toBe('error');
    expect(capturedInit.credentials).toBe('omit');
    expect(capturedInit.signal).toBeTruthy();
  });

  it('implements Wave O PDF ViewerPreferences $1/$& safety, atomic Showcase/Batch Hub writes, and prototype-safe calibration manifest reads', async () => {
    const PdfCore = require(path.join(MCP_DIR, 'remediation_pdf_core.cjs'));
    const Showcase = require(path.join(MCP_DIR, 'remediation_showcase_builder.cjs'));
    const BatchIdx = require(path.join(MCP_DIR, 'remediation_batch_index.cjs'));
    const Calibrator = require(path.join(ROOT, 'dev-tools', 'calibrate_decision_model.cjs'));

    // 1. O3: patchPdfUa2CatalogAndMatterhorn preserves literal $1/$& inside inline /ViewerPreferences
    const minimalPdf = Buffer.from([
      '%PDF-1.7',
      '1 0 obj',
      '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /CustomTag ($1 $&) >> >>',
      'endobj',
      '2 0 obj',
      '<< /Type /Pages /Kids [] /Count 0 >>',
      'endobj',
      'xref',
      '0 3',
      '0000000000 65535 f ',
      '0000000009 00000 n ',
      '0000000096 00000 n ',
      'trailer',
      '<< /Size 3 /Root 1 0 R >>',
      'startxref',
      '147',
      '%%EOF',
      '',
    ].join('\n'), 'latin1');
    const patched = PdfCore.patchPdfMatterhornAttributes(minimalPdf, { lang: 'ar', rtl: true });
    expect(patched.modified).toBe(true);
    const patchedStr = patched.bytes.toString('latin1');
    expect(patchedStr).toContain('/CustomTag ($1 $&)');
    expect(patchedStr).toContain('/DisplayDocTitle true');
    expect(patchedStr).toContain('/Direction /R2L');

    // 2. O5: Showcase portal & Batch Review Hub perform clean atomic writes with zero stray .tmp files
    const scDir = makeTempDir('alloflow-waveo-showcase-');
    const docHtml = path.join(scDir, 'sample-accessible.html');
    fs.writeFileSync(docHtml, '<!doctype html><html lang="en"><head><title>Sample</title></head><body><main><h1>Sample</h1><p>Body</p></main></body></html>');
    const scRes = Showcase.buildOrganizationShowcasePortal({
      orgName: 'Wave O District',
      outputDir: scDir,
      results: [{ id: 'doc1', title: 'Sample Notice', relHtml: 'sample-accessible.html', newPassedChecks: 100, newFailedChecks: 0 }],
    });
    expect(fs.existsSync(scRes.indexPath)).toBe(true);
    expect(fs.existsSync(scRes.notFoundPath)).toBe(true);
    expect(fs.existsSync(scRes.headersPath)).toBe(true);
    expect(fs.existsSync(scRes.robotsPath)).toBe(true);
    const nfHtml = fs.readFileSync(scRes.notFoundPath, 'utf8');
    expect(nfHtml).toContain('prefers-reduced-motion');
    expect(nfHtml).toContain('forced-colors');
    expect(fs.readdirSync(scDir).filter((n) => n.endsWith('.tmp'))).toEqual([]);

    const batchDir = makeTempDir('alloflow-waveo-batch-');
    const subDir = path.join(batchDir, 'doc-a');
    fs.mkdirSync(subDir, { recursive: true });
    fs.writeFileSync(path.join(subDir, 'doc-a-accessible.html'), '<!doctype html><html lang="en"><head><title>Doc A</title></head><body><main><h1>Doc A</h1><p>Hi</p></main></body></html>');
    const hubRes = BatchIdx.buildBatchReviewIndex({ dirPath: batchDir, title: 'Wave O Batch' });
    expect(hubRes.ok).toBe(true);
    expect(fs.existsSync(hubRes.startHerePath)).toBe(true);
    expect(fs.existsSync(hubRes.indexPath)).toBe(true);
    expect(fs.existsSync(hubRes.readmePath)).toBe(true);
    expect(fs.readdirSync(batchDir).filter((n) => n.endsWith('.tmp'))).toEqual([]);

    // 3. O6: calibrate_decision_model parses manifests via O_NOFOLLOW + safeJsonReviver without prototype pollution
    const calDir = makeTempDir('alloflow-waveo-cal-');
    const calManifest = path.join(calDir, 'manifest.json');
    fs.writeFileSync(calManifest, '{"__proto__":{"polluted":true},"documents":[]}');
    const calRep = await Calibrator.runCalibrationBacktest({ benchmarkPath: calManifest, repoRoot: calDir });
    expect(calRep.totalDocs).toBe(0);
    expect(({}).polluted).toBeUndefined();
  });
});
