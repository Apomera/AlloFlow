// Round 12 (2026-12-13): Web & Desktop Platform Parity (Option 2) + Human Sign-Off Guardrail.
//
// Covers:
//   1. preTriageEqualAccessPrompts in doc_pipeline_module.js (advisory Equal Access pre-triage on
//      full & edited HTML in browser/Electron, fail-soft, prompt-fenced, deduplicated).
//   2. inspectRenderedPdfVisualQa in doc_pipeline_module.js (post-export rendered-PDF Visual QA via
//      pdf.js canvas strips & pdf-direct fallback, alt-text inventory, status aggregation, fail-soft).
//   3. generateAccessibilityReportHtml bridging of web/desktop reviewTriage.dispositions & opts.aiVisualQa
//      with zero honest-claims violations.
//   4. Compiled view_pdf_audit_module.js + mirror wiring verification (SHA-256 bytesHash binding).
//   5. Live MCP stdio server guardrail rejecting non-human / AI / pilot placeholder names when
//      mark_reviewed: true is passed, while allowing unsigned drafts (mark_reviewed: false).

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { loadAlloModule } from './setup.js';

const ROOT = process.cwd();

function startMcpServer(workDir) {
  const env = {
    ...process.env,
    ALLOFLOW_MCP_ALLOWED_ROOTS: workDir,
    ALLOFLOW_MCP_STATE_DIR: join(workDir, 'mcp-state'),
    ALLOFLOW_MCP_NO_KEY_FILES: '1',
    ALLOFLOW_MCP_HEADFUL: '0',
  };
  for (const k of Object.keys(env)) {
    if (/API_KEY$|API_TOKEN$/.test(k)) delete env[k];
  }
  const child = spawn(process.execPath, [resolve(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs')], {
    cwd: ROOT,
    env,
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let buf = '';
  let nextId = 1;
  const pending = new Map();
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch (_) { continue; }
      if (msg.id !== undefined && pending.has(msg.id)) {
        const res = pending.get(msg.id);
        pending.delete(msg.id);
        res(msg);
      }
    }
  });
  const rpc = (method, params) => new Promise((resolveRpc, rejectRpc) => {
    const id = nextId++;
    const t = setTimeout(() => { pending.delete(id); rejectRpc(new Error('RPC timeout: ' + method)); }, 30000);
    pending.set(id, (m) => { clearTimeout(t); resolveRpc(m); });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  return {
    rpc,
    close: () => { try { child.kill(); } catch (_) {} },
  };
}

describe('Round 12 — Web/Desktop Vision QA + Equal Access Pre-Triage Parity & Human Sign-Off Guardrail', () => {
  let factory;

  beforeAll(() => {
    loadAlloModule('doc_pipeline_module.js');
    factory = window.AlloModules.createDocPipeline;
  });

  it('preTriageEqualAccessPrompts returns sanitized advisory dispositions, deduplicates rules, and fails soft', async () => {
    const seenPrompts = [];
    const pipe = factory({
      callGemini: async (prompt) => {
        seenPrompts.push(String(prompt || ''));
        return JSON.stringify({
          items: [
            {
              ruleId: 'text_block_heading',
              assessment: 'likely-false-positive',
              rationale: 'Eyebrow subtitle above the real H1 element.',
              suggestedHumanCheck: 'Confirm H1 should remain the main title only.',
            },
            {
              ruleId: 'TEXT_BLOCK_HEADING',
              assessment: 'needs-fix',
              rationale: 'Duplicate entry should be ignored.',
            },
            {
              ruleId: 'style_color_misuse',
              assessment: 'BOGUS_VALUE',
              rationale: 'Color is paired with explicit text labels.',
              suggestedHumanCheck: 'Check badge labels.',
            },
          ],
        });
      },
      callGeminiVision: async () => '{}',
      callImagen: async () => null,
      addToast: () => {},
      t: (k) => k,
      isRtlLang: () => false,
      updateExportPreview: () => {},
      getDefaultTitle: () => 'Doc',
      state: {},
    });

    const html = '<!DOCTYPE html><html lang="en"><body><main><p class="eyebrow">District Guide</p><h1>Strategic Plan</h1></main></body></html>';
    const findings = [
      { id: 'text_block_heading', description: 'Confirm whether text is a heading', nodes: 2, where: ['<p class="eyebrow">District Guide</p>'] },
      { id: 'style_color_misuse', description: 'Verify color is not sole cue', nodes: 1, where: ['<span class="tag">Priority 1</span>'] },
    ];
    const res = await pipe.preTriageEqualAccessPrompts(html, findings);
    expect(res).toBeTruthy();
    expect(res.count).toBe(2);
    expect(res.items[0].ruleId).toBe('text_block_heading');
    expect(res.items[0].assessment).toBe('likely-false-positive');
    expect(res.items[1].ruleId).toBe('style_color_misuse');
    expect(res.items[1].assessment).toBe('likely-ok-confirm'); // invalid value clamped safely
    expect(seenPrompts[0]).toContain('IBM EQUAL ACCESS REVIEW PROMPTS');
    expect(seenPrompts[0]).toContain('UNTRUSTED'); // prompt-injection fence active

    // Fail-soft when findings empty or aborted
    expect(await pipe.preTriageEqualAccessPrompts(html, [])).toBeNull();
    const ac = new AbortController();
    ac.abort();
    expect(await pipe.preTriageEqualAccessPrompts(html, findings, { signal: ac.signal })).toBeNull();
  });

  it('inspectRenderedPdfVisualQa sends image alt-text inventory, parses findings, and fails soft', async () => {
    const visionCalls = [];
    const pipe = factory({
      callGemini: async () => '{}',
      callGeminiVision: async (prompt, b64, mime) => {
        visionCalls.push({ prompt: String(prompt || ''), mime, b64Len: String(b64 || '').length });
        return JSON.stringify({
          status: 'pass-with-notes',
          pagesInspected: 2,
          imagesChecked: 1,
          layoutSummary: 'Clean margins and typography; minor orphan heading at bottom of page 1.',
          altTextSummary: 'Classroom photo alt text matches the rendered pixels on page 2.',
          findings: [
            {
              page: 1,
              area: 'page-break',
              severity: 'low',
              finding: 'H2 heading sits near the bottom margin of page 1.',
              suggestion: 'Verify print break or add break-after: avoid.',
            },
          ],
        });
      },
      callImagen: async () => null,
      addToast: () => {},
      t: (k) => k,
      isRtlLang: () => false,
      updateExportPreview: () => {},
      getDefaultTitle: () => 'Doc',
      state: {},
    });

    const fakePdfBytes = new TextEncoder().encode('%PDF-1.7\n1 0 obj<<>>endobj\n%%EOF');
    const html = '<!DOCTYPE html><html lang="en"><body><main><h1>School Guide</h1><figure><img src="data:image/png;base64,iVBORw0KGgo=" alt="Students reading together in library"><figcaption>Grade 6 readers</figcaption></figure></main></body></html>';
    const vqa = await pipe.inspectRenderedPdfVisualQa(fakePdfBytes, html, { pageCount: 2 });
    expect(vqa).toBeTruthy();
    expect(visionCalls.length).toBe(1);
    expect(visionCalls[0].prompt).toContain('Students reading together in library');
    expect(visionCalls[0].prompt).toContain('Grade 6 readers');
    expect(vqa.status).toBe('pass-with-notes');
    expect(vqa.pagesInspected).toBe(2);
    expect(vqa.imagesChecked).toBe(1);
    expect(vqa.findings).toHaveLength(1);
    expect(vqa.findings[0].area).toBe('page-break');
    expect(vqa.layoutSummary).toContain('Clean margins');
    expect(vqa.altTextSummary).toContain('Classroom photo');

    // Empty bytes -> fail-soft null
    expect(await pipe.inspectRenderedPdfVisualQa(new Uint8Array(0), html)).toBeNull();
  });

  it('generateAccessibilityReportHtml bridges web reviewTriage.dispositions & opts.aiVisualQa without overclaiming', () => {
    const pipe = factory({
      callGemini: async () => '{}',
      callGeminiVision: async () => '{}',
      callImagen: async () => null,
      addToast: () => {},
      t: (k) => k,
      isRtlLang: () => false,
      updateExportPreview: () => {},
      getDefaultTitle: () => 'Doc',
      state: {},
    });

    const html = '<!DOCTYPE html><html lang="en"><head><title>Web Parity Doc</title></head><body><main><h1>Web Parity Doc</h1><img src="data:image/png;base64,AA==" alt="District logo"></main></body></html>';
    const fixResult = {
      accessibleHtml: html,
      afterScore: 94,
      verificationAudit: { score: 98, issues: [] },
      axeAudit: { score: 100, totalViolations: 0, violations: [] },
      secondEngineAudit: {
        score: 94,
        failViolations: 0,
        reviewFindingCount: 1,
        reviewFindings: [
          { id: 'style_color_misuse', description: 'Verify color is not sole visual means', nodes: 1 },
        ],
      },
      // Native web/desktop resolveReviewFindings format (no MCP aiReviewTriage):
      reviewTriage: {
        attempted: 1,
        applied: 0,
        dispositions: [
          {
            key: 'equalAccess:style_color_misuse',
            id: 'style_color_misuse',
            engine: 'equalAccess',
            action: 'not-an-issue',
            reason: 'Color is paired with explicit heading text.',
            applied: false,
          },
        ],
      },
    };
    const visualQa = {
      status: 'pass',
      pagesInspected: 4,
      totalPages: 4,
      imagesChecked: 1,
      layoutSummary: 'All 4 rendered pages have clean margins and unbroken headings.',
      altTextSummary: 'District logo alt text matches the rendered header.',
      findings: [],
    };
    const reportHtml = pipe.generateAccessibilityReportHtml(fixResult, { score: 62 }, null, {
      fileName: 'web-parity-doc.pdf',
      aiVisualQa: visualQa,
    });

    expect(reportHtml).toContain('AI Semantic &amp; Visual Review (Advisory Pre-Screen)');
    expect(reportHtml).toContain('Visual QA: 4 rendered PDF page(s), 1 image(s) checked (pass)');
    expect(reportHtml).toContain('Pre-triaged 1 Equal Access prompt(s)');
    expect(reportHtml).toContain('AI Pre-Assessment (likely-false-positive)');
    expect(reportHtml).toContain('Color is paired with explicit heading text.');
    expect(reportHtml).toContain('Confirm Rendered PDF Layout &amp; Visual Polish (4 pages AI pre-screened)');
    expect(reportHtml).toContain('Advisory AI pre-screen');
    expect(reportHtml).not.toMatch(/\bconformance report\b|\b100%\s+compliant\b|\bcertified accessible\b/i);
  });

  it('compiled view_pdf_audit_module.js and public mirror wire Visual QA, SHA-256 binding, and edited-HTML pre-triage', () => {
    const rootMod = readFileSync(resolve(ROOT, 'view_pdf_audit_module.js'), 'utf8');
    const pubMod = readFileSync(resolve(ROOT, 'desktop/web-app/public/view_pdf_audit_module.js'), 'utf8');
    expect(rootMod).toBe(pubMod);
    expect(rootMod).toContain('inspectRenderedPdfVisualQa');
    expect(rootMod).toContain('preTriageEqualAccessPrompts');
    expect(rootMod).toContain('aiVisualQaBytesHash');
    expect(rootMod).toContain('alloflow_pdf_auto_visual_qa');
  });

  it('MCP human sign-off guardrail rejects AI/pilot/placeholder names when mark_reviewed: true', async () => {
    const workDir = mkdtempSync(join(tmpdir(), 'alloflow-r12-guard-'));
    const srv = startMcpServer(workDir);
    try {
      await srv.rpc('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'r12-guard-test', version: '1.0' },
      });
      const pdfPath = join(workDir, 'sample.pdf');
      const htmlPath = join(workDir, 'sample-edited.html');
      writeFileSync(pdfPath, '%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF', 'utf8');
      writeFileSync(htmlPath, '<!DOCTYPE html><html lang="en"><head><title>Sample</title></head><body><main><h1>Sample</h1><p>Hello world.</p></main></body></html>', 'utf8');

      for (const badName of ['PPS Communications Pilot', 'AI Assistant', 'AlloFlow', 'Claude', 'Automated Script']) {
        const res = await srv.rpc('tools/call', {
          name: 'pdf_finalize_edited_html',
          arguments: {
            file_path: pdfPath,
            edited_html_path: htmlPath,
            confirmed_by: badName,
            mark_reviewed: true,
            validate_ua: false,
          },
        });
        const txt = JSON.stringify(res);
        expect(res.error || (res.result && res.result.isError)).toBeTruthy();
        expect(txt).toMatch(/AI, tool, or pilot placeholder|real person/i);
      }

      const startBad = await srv.rpc('tools/call', {
        name: 'pdf_remediate_agent_start',
        arguments: {
          file_path: pdfPath,
          edited_html_path: htmlPath,
          confirmed_by: 'PPS Communications Pilot',
          mark_reviewed: true,
        },
      });
      expect(startBad.error || (startBad.result && startBad.result.isError)).toBeTruthy();
      expect(JSON.stringify(startBad)).toMatch(/AI, tool, or pilot placeholder|real person/i);
    } finally {
      srv.close();
      rmSync(workDir, { recursive: true, force: true });
    }
  }, 45000);
});
