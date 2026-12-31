import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';

const requireCjs = createRequire(import.meta.url);
const ROOT = process.cwd();
const Verification = requireCjs(resolve(ROOT, 'desktop/mcp/remediation_verification.cjs'));

function createMinimalPdf(filePath, lines = ['Portland Public Schools Accessibility Notice', 'All students have equal access to school programs and materials.']) {
  const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const textOps = lines.map((l, i) => `BT /F1 12 Tf 72 ${720 - i * 18} Td (${esc(l)}) Tj ET`).join('\n');
  const stream = textOps + '\n';
  const objs = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream\nendobj\n`,
  ];
  let out = '%PDF-1.4\n';
  const offsets = [0];
  for (const o of objs) {
    offsets.push(Buffer.byteLength(out, 'latin1'));
    out += o;
  }
  const xrefPos = Buffer.byteLength(out, 'latin1');
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) out += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  writeFileSync(filePath, Buffer.from(out, 'latin1'));
  return filePath;
}

function startMcpServer(extraEnv = {}) {
  const serverPath = resolve(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs');
  const env = { ...process.env, ALLOFLOW_MCP_NO_KEY_FILES: '1', ALLOFLOW_MCP_DISABLE_SAMPLING: '1', ...extraEnv };
  delete env.GEMINI_API_KEY;
  const proc = spawn(process.execPath, [serverPath], { cwd: ROOT, env, stdio: ['pipe', 'pipe', 'pipe'] });
  proc.stdout.setEncoding('utf8');
  proc.stderr.setEncoding('utf8');
  let buf = '';
  let stderr = '';
  let nextId = 1;
  const pending = new Map();

  proc.stdout.on('data', (chunk) => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch (_) { continue; }
      if (msg.id !== undefined && pending.has(msg.id)) {
        const resolveFn = pending.get(msg.id);
        pending.delete(msg.id);
        resolveFn(msg);
      }
    }
  });
  proc.stderr.on('data', (c) => { stderr += c; });

  const rpc = (method, params = {}, timeoutMs = 60000) => new Promise((res, rej) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      rej(new Error(`RPC timeout on ${method}: ${stderr.slice(-800)}`));
    }, timeoutMs);
    pending.set(id, (msg) => { clearTimeout(timer); res(msg); });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });

  const call = async (name, args, timeoutMs = 90000) => {
    const msg = await rpc('tools/call', { name, arguments: args }, timeoutMs);
    if (msg.error) throw new Error(`${name} RPC error: ${JSON.stringify(msg.error)}`);
    const r = msg.result || {};
    let parsed = r.structuredContent || null;
    if (!parsed && Array.isArray(r.content) && r.content[0] && r.content[0].text) {
      try { parsed = JSON.parse(r.content[0].text); } catch (_) { parsed = r.content[0].text; }
    }
    if (r.isError) throw new Error(`${name} tool error: ${JSON.stringify(parsed)}`);
    return parsed;
  };

  const close = () => new Promise((res) => {
    try { proc.stdin.end(); } catch (_) {}
    const t = setTimeout(() => { try { proc.kill(); } catch (_) {} res(); }, 3000);
    proc.once('exit', () => { clearTimeout(t); res(); });
  });

  return { rpc, call, close, getStderr: () => stderr };
}

describe('Round 10 — Keyless Host-Agent Semantic Review, Cryptographic HTML Binding & Clearer MCP Guidance', () => {
  let tmpDir;

  beforeAll(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'alloflow-round10-'));
  });

  afterAll(() => {
    try { rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  });

  it('Bug #50: initialize.instructions, bundled skill, and tool descriptions clearly identify host agent as keyless AI reviewer within 49 tools < 65 KB', async () => {
    const skillText = readFileSync(resolve(ROOT, 'agent_skills/alloflow-pdf-remediation/SKILL.md'), 'utf8');
    expect(skillText).toMatch(/YOU \(the host model\) ARE the AI remediator AND the AI semantic reviewer/i);
    expect(skillText).toContain('edited_html_path');

    const stateDir = join(tmpDir, 'state-init');
    mkdirSync(stateDir, { recursive: true });
    const srv = startMcpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: tmpDir, ALLOFLOW_MCP_STATE_DIR: stateDir });
    try {
      const init = await srv.rpc('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'round10-test', version: '1.0' },
      });
      const instr = String(init.result.instructions || '');
      expect(instr).toMatch(/YOU \(the host model\) ARE the AI remediator AND the AI semantic reviewer/i);
      expect(instr).toContain('edited_html_path');
      expect(instr).toContain('pdf_remediate_agent_start');

      const listed = await srv.rpc('tools/list', {});
      const tools = listed.result.tools;
      expect(tools).toHaveLength(50);
      expect(Buffer.byteLength(JSON.stringify(tools), 'utf8')).toBeLessThan(65000);

      const agentStart = tools.find((t) => t.name === 'pdf_remediate_agent_start');
      expect(agentStart.inputSchema.properties).toHaveProperty('edited_html_path');
      expect(agentStart.description).toMatch(/Keyless AI remediation\/review.*edited_html_path/i);

      const finTool = tools.find((t) => t.name === 'pdf_finalize_edited_html');
      expect(finTool.description).toMatch(/pdf_remediate_agent_start/);
    } finally {
      await srv.close();
    }
  }, 45000);

  it('Bug #51: explainDelivery distinguishes host-agent AI semantic review from no-AI edited finalization', () => {
    const withAi = Verification.explainDelivery({
      personEdit: { confirmedBy: 'Communications Team' },
      aiVerificationIncomplete: false,
      verification: { ai: { score: 96, issueCount: 0, reviewIssueCount: 0 } },
      verdict: { level: 'caution' },
    });
    expect(withAi.headline).toContain('reviewed with host-agent AI semantic audit: 96/100');
    expect(withAi.headline).not.toContain('AI review was not repeated');

    const withoutAi = Verification.explainDelivery({
      personEdit: { confirmedBy: 'Communications Team' },
      aiVerificationIncomplete: true,
      verification: { ai: null },
      verdict: { level: 'caution' },
    });
    expect(withoutAi.headline).toContain('the AI review was not repeated on the edits');
  });

  it('Bugs #48 & #49: keyless pdf_remediate_agent_start(edited_html_path) completes AI semantic audit, binds HTML SHA-256, fails closed on tampered HTML, and renders clean no-AI UI on pdf_finalize_edited_html', async () => {
    const workDir = join(tmpDir, 'e2e');
    const stateDir = join(tmpDir, 'state-e2e');
    const outAiDir = join(workDir, 'out-ai');
    const outDetDir = join(workDir, 'out-det');
    mkdirSync(workDir, { recursive: true });
    mkdirSync(stateDir, { recursive: true });
    mkdirSync(outAiDir, { recursive: true });
    mkdirSync(outDetDir, { recursive: true });

    const pdfPath = createMinimalPdf(join(workDir, 'notice.pdf'), [
      'Portland Public Schools Accessibility Notice',
      'All students have equal access to school programs and materials.',
    ]);
    const htmlPath = join(workDir, 'notice-edited.html');
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Portland Public Schools Accessibility Notice</title>
<style>
  body { font-family: Arial, sans-serif; color: #111827; background: #ffffff; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
  .skip-link { position: absolute; left: -9999px; background: #0b2545; color: #ffffff; padding: 8px 12px; }
  .skip-link:focus { left: 12px; top: 12px; }
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<header><h1>Portland Public Schools Accessibility Notice</h1></header>
<main id="main-content">
  <p>All students have equal access to school programs and materials.</p>
</main>
<footer><p>Portland Public Schools</p></footer>
</body>
</html>`;
    writeFileSync(htmlPath, htmlContent, 'utf8');

    const srv = startMcpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: workDir, ALLOFLOW_MCP_STATE_DIR: stateDir });
    try {
      await srv.rpc('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'round10-e2e', version: '1.0' },
      });

      // 1. Keyless host-agent semantic review on edited HTML
      const started = await srv.call('pdf_remediate_agent_start', {
        file_path: pdfPath,
        edited_html_path: htmlPath,
        output_dir: outAiDir,
        export_mode: 'clean_rebuild',
        validate_ua: false,
        pdfua_part: 2,
        confirmed_by: 'District Communications Pilot',
      });
      expect(started.mode).toBe('edited-html-semantic-review');
      const runId = started.runId;

      let finalPoll = null;
      let answeredCount = 0;
      for (let i = 0; i < 12; i++) {
        const poll = await srv.call('remediation_agent_requests', { run_id: runId, wait_seconds: 10, include_images: false });
        if (poll.status !== 'running') {
          finalPoll = poll;
          break;
        }
        const reqs = Array.isArray(poll.pendingRequests) ? poll.pendingRequests : [];
        if (reqs.length > 0) {
          const auditReply = JSON.stringify({
            score: 100,
            summary: 'The notice demonstrates strong WCAG 2.2 AA accessibility with declared language, descriptive title, landmarks, skip navigation, and high contrast.',
            issues: [],
            passes: [
              '1. LANGUAGE: html declares lang=en.',
              '2. TITLE: Descriptive title matches the document.',
              '3. HEADINGS: Single h1 heading with clean outline.',
              '4. LANDMARKS: Includes header, main, and footer.',
              '7. CONTRAST: #111827 on #ffffff exceeds 4.5:1 AA contrast.',
              '10. SKIP NAV: Focus-visible skip link targets #main-content.',
            ],
          });
          await srv.call('remediation_agent_respond_batch', {
            run_id: runId,
            responses: reqs.map((r) => ({ request_id: r.requestId, text: auditReply })),
            wait_seconds: 5,
          });
          answeredCount += reqs.length;
        }
      }
      expect(answeredCount).toBeGreaterThanOrEqual(1);
      expect(finalPoll && finalPoll.status).toBe('completed');
      const res = finalPoll.result;
      expect(res.aiVerificationIncomplete).toBe(false);
      expect(res.verification.ai.score).toBe(100);
      expect(typeof res.afterScore).toBe('number');
      expect(res.afterScore).toBeGreaterThanOrEqual(90);
      expect(res.verificationHtmlBound).toBe(true);
      expect(res.verificationHtmlBinding && res.verificationHtmlBinding.algorithm).toBe('SHA-256');
      expect(res.deliveryExplanation.headline).toContain('reviewed with host-agent AI semantic audit: 100/100');

      // 2. Generate report with MATCHING accessible HTML -> AI complete, verified score, ZERO stale-binding warning
      const reportGoodPath = join(outAiDir, 'report-good.html');
      await srv.call('generate_conformance_report', {
        audit_json: res.files.report,
        accessible_html: res.files.accessibleHtml,
        output_path: reportGoodPath,
        document_name: 'PPS Accessibility Notice',
      });
      const goodHtml = readFileSync(reportGoodPath, 'utf8');
      expect(goodHtml).toContain('weakest-layer score');
      expect(goodHtml).not.toContain('verification-html-binding-missing-or-stale');
      expect(goodHtml).not.toContain('ai-unavailable');
      expect(goodHtml).not.toContain('pending final AI');

      // 3. Tamper accessible HTML -> MUST fail closed and surface verification-html-binding-missing-or-stale!
      const tamperedHtmlPath = join(outAiDir, 'notice-tampered.html');
      writeFileSync(tamperedHtmlPath, readFileSync(res.files.accessibleHtml, 'utf8').replace('equal access', 'tampered text'), 'utf8');
      const reportTamperedPath = join(outAiDir, 'report-tampered.html');
      await srv.call('generate_conformance_report', {
        audit_json: res.files.report,
        accessible_html: tamperedHtmlPath,
        output_path: reportTamperedPath,
        document_name: 'PPS Accessibility Notice (Tampered)',
      });
      const tamperedReportHtml = readFileSync(reportTamperedPath, 'utf8');
      expect(tamperedReportHtml).toContain('verification-html-binding-missing-or-stale');

      // 4. Intentional no-AI deterministic finalize -> clean "Deterministic Checks Only" UI + bound HTML!
      const detRes = await srv.call('pdf_finalize_edited_html', {
        file_path: pdfPath,
        edited_html_path: htmlPath,
        output_dir: outDetDir,
        export_mode: 'clean_rebuild',
        validate_ua: false,
        confirmed_by: 'District Communications Pilot',
      });
      expect(detRes.verificationHtmlBound).toBe(true);
      expect(detRes.verificationChecks.ai.status).toBe('not-run');
      const reportDetPath = join(outDetDir, 'report-det.html');
      await srv.call('generate_conformance_report', {
        audit_json: detRes.files.report,
        accessible_html: detRes.files.accessibleHtml,
        output_path: reportDetPath,
        document_name: 'PPS Accessibility Notice (No-AI Export)',
      });
      const detHtml = readFileSync(reportDetPath, 'utf8');
      expect(detHtml).toContain('Deterministic Checks Only');
      expect(detHtml).toContain('pdf_remediate_agent_start');
      expect(detHtml).not.toContain('pending final AI');
      expect(detHtml).not.toContain('verification-html-binding-missing-or-stale');
    } finally {
      await srv.close();
    }
  }, 180000);
});
