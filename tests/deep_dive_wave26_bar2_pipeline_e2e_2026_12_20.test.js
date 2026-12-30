import { describe, expect, it } from 'vitest';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const buildMcpb = require('../desktop/mcp/build_mcpb.cjs');
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');
const Workbench = require('../desktop/mcp/review_workbench_builder.cjs');

const STDIO_SERVER = path.resolve(__dirname, '../desktop/mcp/alloflow-remediation-mcp-stdio.cjs');
const BAR2_MODULES = [
  'messy_pdf_heuristics.cjs',
  'ocr_routing_policy.cjs',
  'day2_intake_queue.cjs',
  'review_workbench_builder.cjs',
  'cms_adapters.cjs',
];

function startMcpServer(envOverrides = {}) {
  const child = spawn(process.execPath, [STDIO_SERVER], {
    env: {
      ...process.env,
      ...envOverrides,
    },
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let stdoutBuf = '';
  let stderrBuf = '';
  let nextId = 1;
  const pending = new Map();

  child.stdout.on('data', (chunk) => {
    stdoutBuf += chunk.toString('utf8');
    let nl;
    while ((nl = stdoutBuf.indexOf('\n')) !== -1) {
      const line = stdoutBuf.slice(0, nl).trim();
      stdoutBuf = stdoutBuf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch (_) {
        continue;
      }
      if (msg && msg.id !== undefined && pending.has(msg.id)) {
        const { resolve } = pending.get(msg.id);
        pending.delete(msg.id);
        resolve(msg);
      }
    }
  });
  child.stderr.on('data', (chunk) => {
    stderrBuf += chunk.toString('utf8');
  });

  function call(method, params) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Timeout waiting for ${method} (stderr: ${stderrBuf.slice(-400)})`));
      }, 15000);
      pending.set(id, {
        resolve: (msg) => {
          clearTimeout(timer);
          resolve(msg);
        },
      });
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  }

  function close() {
    return new Promise((resolve) => {
      if (child.exitCode !== null) return resolve();
      child.once('close', () => resolve());
      try { child.stdin.end(); } catch (_) {}
      setTimeout(() => {
        try { child.kill(); } catch (_) {}
        resolve();
      }, 1500);
    });
  }

  return { call, close, getStderr: () => stderrBuf };
}

describe('Wave 26 Section C.1 — Bar 2 Pipeline, Driver, MCP Stdio & MCPB Integration', () => {
  it('registers all 5 Bar 2 modules in build_mcpb.cjs SERVER_FILES and passes transitive require closure', () => {
    for (const mod of BAR2_MODULES.concat(['messy_pdf_auto_rescue.cjs', 'review_hotspot_analyzer.cjs', 'decision_model_adapter.cjs'])) {
      expect(buildMcpb.SERVER_FILES, `missing ${mod} in SERVER_FILES`).toContain(mod);
    }
    const closure = buildMcpb.assertServerFilesClosure();
    expect(closure.checked).toBe(buildMcpb.SERVER_FILES.length);
  });

  it('wires additive read-only heuristics and OCR routing hooks on remediation_headless_driver.cjs', () => {
    expect(typeof Driver.analyzeMessyPdfHeuristics).toBe('function');
    expect(typeof Driver.planDocumentOcrRoute).toBe('function');
    expect(Driver.MessyPdfHeuristics).toBeTruthy();
    expect(Driver.OcrRoutingPolicy).toBeTruthy();

    const kern = Driver.analyzeMessyPdfHeuristics({
      text: 'D E E R I N G H I G H S C H O O L\nM T W T F',
      hasImages: false,
      hasFonts: true,
      pageCount: 1,
      previewRepair: true,
    });
    expect(kern.advisoryOnly).toBe(true);
    expect(kern.complianceClaim).toBe(false);
    expect(kern.needsDeKerning).toBe(true);
    expect(kern.repairedPreview).toContain('DEERING');

    // Fail-closed: student records hard-block external vision even when explicitly requested
    const ocr = Driver.planDocumentOcrRoute(
      { classification: 'PURE_IMAGE_SCAN', detectedLang: 'so', containsStudentRecords: true },
      { allowExternalVision: true }
    );
    expect(ocr.advisoryOnly).toBe(true);
    expect(ocr.complianceClaim).toBe(false);
    expect(ocr.primarySubtag).toBe('so');
    expect(ocr.packStatus).toBe('NO_UPSTREAM_TESSERACT_PACK');
    expect(ocr.visionBlockedReason).toBe('STUDENT_RECORDS_HARD_BLOCK');
    expect(ocr.externalEgressAllowed).toBe(false);
  });

  it('keeps default MCP stdio tool list at 50 (manifest parity) and blocks opt-in day2_* tools when disabled', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w26-default-'));
    const env = { ALLOFLOW_MCP_ALLOWED_ROOTS: tmp };
    delete env.ALLOFLOW_MCP_TOOLSETS;
    const srv = startMcpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: tmp, ALLOFLOW_MCP_TOOLSETS: '' });
    try {
      const init = await srv.call('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } });
      expect(init.result).toBeTruthy();
      const listed = await srv.call('tools/list', {});
      expect(listed.result.tools).toHaveLength(50);

      const blocked = await srv.call('tools/call', {
        name: 'day2_inspect_pdf_heuristics',
        arguments: { text: 'hello' },
      });
      expect(blocked.error).toBeTruthy();
      expect(blocked.error.message).toMatch(/disabled/i);
    } finally {
      await srv.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('runs full opt-in Day-2 E2E pipeline: PDF drop → heuristics/OCR route → queue → WORKBENCH.html → 3-stage sign-off → Finalsite dry-run plan', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w26-e2e-'));
    const ws = path.join(tmp, 'workspace');
    const srv = startMcpServer({
      ALLOFLOW_MCP_ALLOWED_ROOTS: tmp,
      ALLOFLOW_MCP_TOOLSETS: 'all,day2',
    });
    try {
      await srv.call('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } });
      const listed = await srv.call('tools/list', {});
      const names = listed.result.tools.map((t) => t.name);
      expect(names).toHaveLength(65);
      for (const expected of [
        'day2_inspect_pdf_heuristics',
        'day2_plan_ocr_route',
        'day2_intake_queue',
        'day2_build_review_workbench',
        'day2_plan_cms_sync',
        'day2_check_runtime_prerequisites',
        'day2_auto_rescue_messy_pdf',
        'day2_run_local_ocr',
        'day2_run_remediation',
        'day2_analyze_review_hotspots',
        'day2_generate_speech_walkthrough',
        'day2_evaluate_decision_rubric',
        'create_accessible_form',
        'day2_monitor_site_pdfs',
        'day2_evaluate_visual_fidelity',
      ]) {
        expect(names).toContain(expected);
      }

      // 1. Heuristics inspection
      const hRes = await srv.call('tools/call', {
        name: 'day2_inspect_pdf_heuristics',
        arguments: { text: 'D E E R I N G\nN S B A C o d e', has_fonts: true, page_count: 1, preview_repair: true },
      });
      expect(hRes.result.isError).toBe(false);
      expect(hRes.result.structuredContent.complianceClaim).toBe(false);
      expect(hRes.result.structuredContent.repairedPreview).toContain('DEERING');

      // 2. OCR routing (missing Somali pack disclosed + FERPA hard block)
      const oRes = await srv.call('tools/call', {
        name: 'day2_plan_ocr_route',
        arguments: {
          doc_signals: { classification: 'PURE_IMAGE_SCAN', detectedLang: 'so' },
          allow_external_vision: true,
          contains_student_records: true,
        },
      });
      expect(oRes.result.isError).toBe(false);
      expect(oRes.result.structuredContent.primarySubtag).toBe('so');
      expect(oRes.result.structuredContent.packStatus).toBe('NO_UPSTREAM_TESSERACT_PACK');
      expect(oRes.result.structuredContent.visionBlockedReason).toBe('STUDENT_RECORDS_HARD_BLOCK');
      expect(oRes.result.structuredContent.externalEgressAllowed).toBe(false);
      expect(oRes.result.structuredContent.complianceClaim).toBe(false);

      // 3. Init workspace, drop PDF into inbox/, ingest
      const initWs = await srv.call('tools/call', {
        name: 'day2_intake_queue',
        arguments: { action: 'init', root_dir: ws },
      });
      expect(initWs.result.structuredContent.ok).toBe(true);

      const samplePdf = Buffer.from('%PDF-1.4\n1 0 obj << /Type /Font /BaseFont /Helvetica >> endobj\nBT (Family Handbook 2026) Tj ET\n%%EOF\n', 'latin1');
      fs.writeFileSync(path.join(ws, 'inbox', 'family_handbook_2026.pdf'), samplePdf);

      const ingestRes = await srv.call('tools/call', {
        name: 'day2_intake_queue',
        arguments: { action: 'ingest', root_dir: ws },
      });
      expect(ingestRes.result.structuredContent.ingestedCount).toBe(1);

      const qState = JSON.parse(fs.readFileSync(path.join(ws, 'queue_state.json'), 'utf8'));
      const docId = qState.items[0].id;
      expect(qState.items[0].qualityGate).toBe('NEEDS_HUMAN_QA');

      // 4. Build standalone WORKBENCH.html
      const wbRes = await srv.call('tools/call', {
        name: 'day2_build_review_workbench',
        arguments: { root_dir: ws, title: 'E2E Test Workbench' },
      });
      expect(wbRes.result.structuredContent.ok).toBe(true);
      expect(wbRes.result.structuredContent.csp).toBe(Workbench.WORKBENCH_CSP);
      expect(wbRes.result.structuredContent.complianceClaim).toBe(false);
      const wbHtml = fs.readFileSync(path.join(ws, 'WORKBENCH.html'), 'utf8');
      expect(wbHtml).toContain('<meta name="robots" content="noindex, nofollow">');
      expect(wbHtml).toContain('family_handbook_2026.pdf');

      // 5. Fail-closed stage skip rejected (cannot jump straight to legal_approver)
      const skipRes = await srv.call('tools/call', {
        name: 'day2_intake_queue',
        arguments: { action: 'decide', root_dir: ws, id: docId, stage: 'legal_approver', decision: 'approved', reviewer: 'Counsel', role: 'legal_approver' },
      });
      expect(skipRes.error).toBeTruthy();

      // 6. Proper 3-stage sign-off progression + audit hash-chain verification
      const d1 = await srv.call('tools/call', {
        name: 'day2_intake_queue',
        arguments: { action: 'decide', root_dir: ws, id: docId, stage: 'drafter', decision: 'approved', reviewer: 'Drafter A', role: 'drafter' },
      });
      expect(d1.result.structuredContent.ok).toBe(true);
      const d2 = await srv.call('tools/call', {
        name: 'day2_intake_queue',
        arguments: { action: 'decide', root_dir: ws, id: docId, stage: 'reviewer', decision: 'approved', reviewer: 'Reviewer B', role: 'reviewer' },
      });
      expect(d2.result.structuredContent.qualityGate).toBe('NEEDS_LEGAL_APPROVAL');
      const d3 = await srv.call('tools/call', {
        name: 'day2_intake_queue',
        arguments: { action: 'decide', root_dir: ws, id: docId, stage: 'legal_approver', decision: 'approved', reviewer: 'Counsel C', role: 'legal_approver' },
      });
      expect(d3.result.structuredContent.qualityGate).toBe('APPROVED_FOR_PUBLISH');

      const logRes = await srv.call('tools/call', {
        name: 'day2_intake_queue',
        arguments: { action: 'verify_log', root_dir: ws },
      });
      expect(logRes.result.structuredContent.ok).toBe(true);
      expect(logRes.result.structuredContent.valid).toBe(true);

      // 7. Finalsite dry-run publish plan:
      //    (a) raw Day-2 CSV without live SourceURL fails closed (BLOCKED_INVALID_URL)
      const manifestCsv = fs.readFileSync(path.join(ws, 'CMS_PUBLISH_MANIFEST.csv'), 'utf8');
      const liveSourceUrl = 'https://resources.finalsite.net/images/v1/portlandschoolsorg/family_handbook_2026.pdf';
      const rawCmsRes = await srv.call('tools/call', {
        name: 'day2_plan_cms_sync',
        arguments: {
          adapter: 'finalsite',
          options: {
            manifestCsv,
            finalsiteCsv: `ResourceID,Title,URL\r\nrs-1,Family Handbook 2026,${liveSourceUrl}\r\n`,
            remediatedBaseUrl: 'https://alloflow-pps-a11y-showcase.pages.dev/remediated_documents/',
          },
        },
      });
      expect(rawCmsRes.result.isError).toBe(false);
      expect(rawCmsRes.result.structuredContent.liveRequestSent).toBe(false);
      expect(rawCmsRes.result.structuredContent.plan.planCsv).toContain('BLOCKED_INVALID_URL');

      //    (b) enriched manifest carrying live SourceURL produces REPLACE_READY dry-run row
      const manifestLines = manifestCsv.trimEnd().split('\r\n');
      const enrichedManifestCsv = `${manifestLines[0]},"SourceURL"\r\n${manifestLines[1]},"${liveSourceUrl}"\r\n`;
      const cmsRes = await srv.call('tools/call', {
        name: 'day2_plan_cms_sync',
        arguments: {
          adapter: 'finalsite',
          options: {
            manifestCsv: enrichedManifestCsv,
            finalsiteCsv: `ResourceID,Title,URL\r\nrs-1,Family Handbook 2026,${liveSourceUrl}\r\n`,
            remediatedBaseUrl: 'https://alloflow-pps-a11y-showcase.pages.dev/remediated_documents/',
          },
        },
      });
      expect(cmsRes.result.isError).toBe(false);
      expect(cmsRes.result.structuredContent.liveRequestSent).toBe(false);
      expect(cmsRes.result.structuredContent.complianceClaim).toBe(false);
      expect(cmsRes.result.structuredContent.plan.summary.replaceReadyCount).toBe(1);
      expect(cmsRes.result.structuredContent.plan.planCsv).toContain('"REPLACE_READY"');
      expect(cmsRes.result.structuredContent.plan.planCsv).toContain('family_handbook_2026.pdf');

      // 8. Live apply strictly rejected fail-closed (both top-level apply and nested options.apply)
      const applyRefused = await srv.call('tools/call', {
        name: 'day2_plan_cms_sync',
        arguments: { adapter: 'finalsite', options: {}, apply: true },
      });
      expect(applyRefused.error).toBeTruthy();
      expect(applyRefused.error.message).toMatch(/fail-closed|disabled/i);

      const nestedApplyRefused = await srv.call('tools/call', {
        name: 'day2_plan_cms_sync',
        arguments: { adapter: 'finalsite', options: { apply: true } },
      });
      expect(nestedApplyRefused.error).toBeTruthy();
      expect(nestedApplyRefused.error.message).toMatch(/fail-closed|disabled/i);
    } finally {
      await srv.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
