import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const MCP_PATH = path.join(ROOT, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs');

function extractHelpers() {
  const src = fs.readFileSync(MCP_PATH, 'utf8');
  const start = src.indexOf('function validateAgentSemanticAuditReply(');
  const end = src.indexOf('// An accessible HTML file for the outline and edit tools:', start);
  if (start < 0 || end < 0) throw new Error('Could not locate guardrail helpers in MCP stdio file');
  return new Function(src.slice(start, end) + '\nreturn { validateAgentSemanticAuditReply, buildSemanticAuditActionRequired };')();
}

function runMcpRpc(calls, allowedRoot) {
  return new Promise((resolve, reject) => {
    const tmpState = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-mcp-guard-'));
    const child = spawn(process.execPath, [MCP_PATH], {
      cwd: ROOT,
      env: {
        ...process.env,
        ALLOFLOW_MCP_STATE_DIR: tmpState,
        ALLOFLOW_MCP_ALLOWED_ROOTS: allowedRoot,
        ALLOFLOW_MCP_HEADFUL: '0',
        ALLOFLOW_MCP_DISABLE_SAMPLING: '1',
      },
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let buf = '';
    const byId = new Map();
    const timer = setTimeout(() => {
      try { child.kill(); } catch (_) {}
      reject(new Error('MCP RPC timed out'));
    }, 60000);
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      buf += chunk;
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        try {
          const msg = JSON.parse(line);
          if (msg.id !== undefined) byId.set(msg.id, msg);
          if (byId.size >= calls.length) {
            clearTimeout(timer);
            try { child.stdin.end(); } catch (_) {}
            try { child.kill(); } catch (_) {}
            try { fs.rmSync(tmpState, { recursive: true, force: true }); } catch (_) {}
            resolve(calls.map((c) => byId.get(c.id)));
          }
        } catch (_) {}
      }
    });
    child.on('error', (err) => { clearTimeout(timer); reject(err); });
    for (const c of calls) {
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...c }) + '\n');
    }
  });
}

describe('Round 14 MCP incomplete semantic audit guardrails', () => {
  const { validateAgentSemanticAuditReply, buildSemanticAuditActionRequired } = extractHelpers();
  const auditPrompt = 'You are a WCAG 2.2 AA accessibility auditor. Audit this HTML section (section 1 of 24) for accessibility compliance.\nHTML section 1/24:\n"""<html lang="en"></html>"""';

  it('rejects <4 passes on empty-issues semantic audit replies while keeping the request pending', () => {
    const err3 = validateAgentSemanticAuditReply(
      auditPrompt,
      JSON.stringify({ score: 100, summary: 'Clean section.', issues: [], passes: ['a', 'b', 'c'] }),
      'mreq-1',
    );
    expect(err3).toMatch(/STILL PENDING/i);
    expect(err3).toMatch(/minimum 4/i);

    const errBadJson = validateAgentSemanticAuditReply(auditPrompt, 'Looks great!', 'mreq-2');
    expect(errBadJson).toMatch(/not valid JSON/i);
    expect(errBadJson).toMatch(/STILL PENDING/i);

    const ok4 = validateAgentSemanticAuditReply(
      auditPrompt,
      JSON.stringify({ score: 100, summary: 'Clean section.', issues: [], passes: ['a', 'b', 'c', 'd'] }),
      'mreq-3',
    );
    expect(ok4).toBeNull();

    // Non-audit prompts (Equal Access triage / Visual QA) pass untouched
    expect(validateAgentSemanticAuditReply('You are a WCAG 2.2 AA accessibility pre-triage assistant.', '{}', 'mreq-4')).toBeNull();
  });

  it('flags partial or skipped semantic AI audits with actionRequired and clears complete runs', () => {
    const partial = buildSemanticAuditActionRequired({
      aiVerificationIncomplete: true,
      scoreSource: 'deterministic-only',
      verification: { ai: { score: null, chunksAudited: 20, chunksRequested: 24, partial: true, scoreDegraded: true } },
    });
    expect(partial).toMatchObject({
      code: 'INCOMPLETE_SEMANTIC_AI_AUDIT',
      severity: 'action_required',
      chunksAudited: 20,
      chunksRequested: 24,
    });
    expect(partial.message).toMatch(/DO NOT DECLARE COMPLETE YET/);
    expect(partial.message).toMatch(/20\/24 sections audited/);

    const complete = buildSemanticAuditActionRequired({
      aiVerificationIncomplete: false,
      scoreSource: 'min',
      verification: { ai: { score: 100, chunksAudited: 24, chunksRequested: 24, partial: false, scoreDegraded: false } },
    });
    expect(complete).toBeNull();

    const batchPartial = buildSemanticAuditActionRequired({
      results: [
        { file: 'a.pdf', aiVerificationIncomplete: false, verification: { ai: { score: 98, chunksAudited: 1, chunksRequested: 1, partial: false } } },
        { file: 'b.pdf', aiVerificationIncomplete: true, scoreSource: 'deterministic-only', verification: { ai: { score: null, chunksAudited: 0, chunksRequested: 3, partial: true } } },
      ],
    });
    expect(batchPartial).toMatchObject({ code: 'INCOMPLETE_SEMANTIC_AI_AUDIT', incompleteCount: 1 });

    // Narration-only terminal results should not trigger a false positive
    expect(buildSemanticAuditActionRequired({ audioFiles: ['a.mp3'], mode: 'narration' })).toBeNull();
  });

  it('keeps MCP tools/list under 65,000 B and flags incomplete audit JSON in generate_conformance_report', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-mcp-rep-'));
    try {
      const htmlPath = path.join(tmpDir, 'sample.html');
      fs.writeFileSync(htmlPath, '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Sample</title></head><body><main><h1>Sample</h1><p>Hello world.</p></main></body></html>', 'utf8');
      const incompleteAuditPath = path.join(tmpDir, 'incomplete-audit.json');
      fs.writeFileSync(incompleteAuditPath, JSON.stringify({
        afterScore: null,
        aiVerificationIncomplete: true,
        scoreSource: 'deterministic-only',
        verification: {
          ai: { score: null, chunksAudited: 3, chunksRequested: 4, partial: true, scoreDegraded: true, issues: [], passCount: 10 },
          axe: { score: 100, totalViolations: 0, totalIncomplete: 0, violations: [] },
        },
      }), 'utf8');
      const outReport = path.join(tmpDir, 'report.html');

      const replies = await runMcpRpc([
        { id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } } },
        { id: 2, method: 'tools/list', params: {} },
        {
          id: 3,
          method: 'tools/call',
          params: {
            name: 'generate_conformance_report',
            arguments: { audit_json: incompleteAuditPath, accessible_html: htmlPath, output_path: outReport, document_name: 'Test Sample' },
          },
        },
      ], tmpDir);

      const toolsBytes = Buffer.byteLength(JSON.stringify(replies[1].result.tools), 'utf8');
      expect(toolsBytes).toBeLessThan(65000);

      const repStructured = replies[2].result.structuredContent;
      expect(repStructured.semanticAuditComplete).toBe(false);
      expect(repStructured.actionRequired).toMatchObject({
        code: 'INCOMPLETE_SEMANTIC_AI_AUDIT',
        chunksAudited: 3,
        chunksRequested: 4,
      });
      expect(repStructured.note).toMatch(/DO NOT DECLARE COMPLETE YET/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
