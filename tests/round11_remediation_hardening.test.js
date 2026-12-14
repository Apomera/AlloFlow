import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { createContext, runInContext } from 'node:vm';

const requireCjs = createRequire(import.meta.url);
const ROOT = process.cwd();
const NarrationPlan = requireCjs(resolve(ROOT, 'desktop/mcp/remediation_narration_plan.cjs'));

function createMinimalPdf(filePath, lines = ['Portland Public Schools Notice', 'The largest school district in Maine welcomes all families.']) {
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

function loadPipeline() {
  const src = readFileSync(resolve(ROOT, 'doc_pipeline_module.js'), 'utf8');
  const dom = new JSDOM('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"></head><body></body></html>', { url: 'http://localhost/' });
  const win = dom.window;
  const ctx = createContext({
    window: win, self: win, document: win.document, DOMParser: win.DOMParser,
    Node: win.Node, NodeFilter: win.NodeFilter, Element: win.Element, HTMLElement: win.HTMLElement,
    TextEncoder, TextDecoder, URL, console, setTimeout, clearTimeout, AbortController, performance,
  });
  win.DOMParser = win.DOMParser;
  runInContext(src, ctx);
  return win.AlloModules.createDocPipeline({ callGemini: async () => '', callGeminiVision: async () => '' });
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

  const callFull = async (name, args, timeoutMs = 90000) => {
    const msg = await rpc('tools/call', { name, arguments: args }, timeoutMs);
    if (msg.error) throw new Error(`${name} RPC error: ${JSON.stringify(msg.error)}`);
    const r = msg.result || {};
    let parsed = r.structuredContent || null;
    if (!parsed && Array.isArray(r.content) && r.content[0] && r.content[0].text) {
      try { parsed = JSON.parse(r.content[0].text); } catch (_) { parsed = r.content[0].text; }
    }
    if (r.isError) throw new Error(`${name} tool error: ${JSON.stringify(parsed)}`);
    return { data: parsed, content: Array.isArray(r.content) ? r.content : [] };
  };

  const call = async (name, args, timeoutMs = 90000) => (await callFull(name, args, timeoutMs)).data;
  const close = () => new Promise((res) => {
    try { proc.stdin.end(); } catch (_) {}
    const t = setTimeout(() => { try { proc.kill(); } catch (_) {} res(); }, 3000);
    proc.once('exit', () => { clearTimeout(t); res(); });
  });
  return { rpc, call, callFull, close };
}

describe('Round 11 — Multimodal AI Vision QA, Equal Access Pre-Triage, Curved-Diagram Coverage & Report Polish', () => {
  let tmpDir;

  beforeAll(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'alloflow-round11-'));
  });

  afterAll(() => {
    try { rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  });

  it('Upgrade #52: renders veraPDF Details (c.detail fallback), AI Semantic & Visual Review row in Table 1, Vision QA card, and Equal Access pre-triage badges honestly', () => {
    const pipeline = loadPipeline();
    const html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>PPS Strategic Plan</title></head><body><main><h1>Strategic Plan</h1><figure><img src="data:image/png;base64,AA==" alt="Circular framework diagram showing Equity at the center surrounded by four priorities."><figcaption>Framework diagram</figcaption></figure><p>The largest school district in Maine.</p></main></body></html>';
    const reportHtml = pipeline.generateAccessibilityReportHtml(
      {
        accessibleHtml: html,
        afterScore: 90,
        _scoreIsBlended: true,
        _aiVerificationIncomplete: false,
        verificationAudit: { score: 100, issues: [] },
        axeAudit: { score: 100, totalViolations: 0, totalIncomplete: 0 },
        secondEngineAudit: {
          score: 90, failViolations: 0, potentialViolations: 1, manualViolations: 0, reviewFindingCount: 1,
          reviewFindings: [{ id: 'text_sensory_misuse', nodes: 1, description: "Confirm the user instruction is still understandable without 'largest'" }],
        },
        aiVisualQa: {
          status: 'pass',
          pagesInspected: 4,
          imagesChecked: 1,
          layoutSummary: 'All 4 rendered pages have clean margins and zero orphaned headings.',
          altTextSummary: 'The circular diagram pixels match the declared alt text.',
          findings: [{ page: 2, area: 'page-break', severity: 'info', finding: 'Clean section break before diagram.', suggestion: '' }],
        },
        aiReviewTriage: {
          status: 'completed',
          assessedCount: 1,
          items: [{
            ruleId: 'text_sensory_misuse',
            assessment: 'likely-false-positive',
            rationale: "'largest' refers to district enrollment size, not a spatial UI instruction.",
            suggestedHumanCheck: 'Confirm factual prose reads as intended.',
          }],
        },
      },
      { score: null, issues: [] },
      {
        profile: 'ua2',
        standard: 'PDF/UA-2 (ISO 14289-2)',
        checks: [{ category: 'veraPDF (ISO 14289-2)', rule: 'Machine-checkable PDF/UA-2 rules (veraPDF)', status: 'pass', detail: '20120 checks passed, 0 failed rules' }],
        summary: { pass: 1, fail: 0, warn: 0, manual: 0, na: 0, conformancePct: 100 },
      },
      {
        fileName: 'PPS Strategic Plan',
        pdfUaPart: 2,
        veraPdf: { compliant: true, profile: 'ua2', passedChecks: 20120, failedChecks: 0, failedRuleCount: 0, failedRules: [] },
      },
    );

    // 1. Blank veraPDF Details column fixed via c.message || c.detail
    expect(reportHtml).toContain('20120 checks passed, 0 failed rules');
    // 2. Table 1 includes AI Semantic & Visual Review row
    expect(reportHtml).toContain('AI Semantic &amp; Visual Review (Advisory Pre-Screen)');
    expect(reportHtml).toContain('Visual QA: 4 rendered PDF page(s), 1 image(s) checked (pass)');
    expect(reportHtml).toContain('Pre-triaged 1 Equal Access prompt(s)');
    // 3. Step 3 includes AI Vision Alt-Text Pre-Screen and checklist includes Rendered PDF Layout step
    expect(reportHtml).toContain('AI Vision Alt-Text Pre-Screen');
    expect(reportHtml).toContain('Confirm Rendered PDF Layout &amp; Visual Polish');
    // 4. Equal Access prompt carries AI Pre-Assessment badge with advisory honesty notice
    expect(reportHtml).toContain('AI Pre-Assessment (likely-false-positive)');
    expect(reportHtml).toContain('Advisory pre-screen');
  });

  it('Upgrade #54: curved-diagram single-letter coverage credits rotated diagram letters ONLY when covered by a described figure and fails closed on omissions/digits', () => {
    const diagramSource = 'Strategic Plan Overview.\n\ni a n c n g A c a d e m i h c n E c e l l e n c E x e\n\nKeeping Equity at the Center\n\n335 Cumberland Ave';
    const goodHtml = '<!DOCTYPE html><html lang="en"><body><main><p>Strategic Plan Overview.</p><figure><img src="data:image/png;base64,AA==" alt="Circular framework diagram showing Keeping Equity at the Center surrounded by Enhancing Academic Excellence."><figcaption>Strategic Plan framework</figcaption></figure><p>335 Cumberland Ave</p></main></body></html>';
    const goodCov = NarrationPlan.assessSourceCoverage({
      sourceText: diagramSource,
      outputHtml: goodHtml,
      method: 'pdf-text-layer',
    });
    expect(goodCov.missingTokens).toBe(0);
    expect(goodCov.status).toBe('matched');
    expect(goodCov.figureWordsCredited).toBeGreaterThanOrEqual(20);

    // Tamper 1: remove the described figure -> MUST fail closed!
    const noFigHtml = '<!DOCTYPE html><html lang="en"><body><main><p>Strategic Plan Overview.</p><p>Keeping Equity at the Center</p><p>335 Cumberland Ave</p></main></body></html>';
    const noFigCov = NarrationPlan.assessSourceCoverage({
      sourceText: diagramSource,
      outputHtml: noFigHtml,
      method: 'pdf-text-layer',
    });
    expect(noFigCov.missingTokens).toBeGreaterThanOrEqual(20);
    expect(noFigCov.reviewRequired).toBe(true);

    // Tamper 2: figure alt omits "Enhancing Academic Excellence" -> letter multiset check fails closed!
    const shortAltHtml = '<!DOCTYPE html><html lang="en"><body><main><p>Strategic Plan Overview.</p><figure><img src="data:image/png;base64,AA==" alt="A blue decorative circle."><figcaption>Circle</figcaption></figure><p>Keeping Equity at the Center</p><p>335 Cumberland Ave</p></main></body></html>';
    const shortAltCov = NarrationPlan.assessSourceCoverage({
      sourceText: diagramSource,
      outputHtml: shortAltHtml,
      method: 'pdf-text-layer',
    });
    expect(shortAltCov.missingTokens).toBeGreaterThanOrEqual(20);
    expect(shortAltCov.reviewRequired).toBe(true);

    // Tamper 3: real missing word or digit MUST never be credited by the curved-letter rule!
    const missingRealWord = NarrationPlan.assessSourceCoverage({
      sourceText: diagramSource + '\nBudget 171 million dollars.',
      outputHtml: goodHtml,
      method: 'pdf-text-layer',
    });
    expect(missingRealWord.reviewRequired).toBe(true);
    expect(missingRealWord.missingWords.map((w) => w.word)).toContain('171');
    expect(missingRealWord.missingWords.map((w) => w.word)).toContain('budget');
  });

  it('Upgrade #53: live keyless MCP pdf_remediate_agent_start(edited_html_path) emits Equal Access pre-triage and multimodal rendered-PDF Vision QA requests, persists them, and renders them in the report', async () => {
    const workDir = join(tmpDir, 'mcp-r11');
    const stateDir = join(tmpDir, 'state-r11');
    const outDir = join(workDir, 'out');
    mkdirSync(outDir, { recursive: true });
    mkdirSync(stateDir, { recursive: true });

    const pdfPath = createMinimalPdf(join(workDir, 'district-notice.pdf'), [
      'Portland Public Schools Notice',
      'The largest school district in Maine welcomes all families.',
    ]);
    const htmlPath = join(workDir, 'district-notice.html');
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    writeFileSync(htmlPath, `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Portland Public Schools Notice</title>
<style>body{font-family:Arial,sans-serif;color:#111827;background:#fff;margin:20px}.skip-link{position:absolute;left:-9999px;background:#0b2545;color:#fff;padding:8px}.skip-link:focus{left:8px;top:8px}</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<header><h1>Portland Public Schools Notice</h1></header>
<main id="main-content">
  <p>The largest school district in Maine welcomes all families.</p>
  <figure><img src="${tinyPng}" alt="Portland Public Schools blue square icon." width="24" height="24"><figcaption>District icon</figcaption></figure>
</main>
<footer><p>Portland Public Schools</p></footer>
</body></html>`, 'utf8');

    const srv = startMcpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: workDir, ALLOFLOW_MCP_STATE_DIR: stateDir });
    try {
      await srv.rpc('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'round11-e2e', version: '1.0' },
      });

      const started = await srv.call('pdf_remediate_agent_start', {
        file_path: pdfPath,
        edited_html_path: htmlPath,
        output_dir: outDir,
        export_mode: 'clean_rebuild',
        validate_ua: false,
        pdfua_part: 2,
        confirmed_by: 'PPS Communications Pilot',
      });
      const runId = started.runId;

      let seenAudit = false;
      let seenTriage = false;
      let seenVision = false;
      let visionImageBlocks = 0;
      let finalPoll = null;

      for (let i = 0; i < 20; i++) {
        const pollRes = await srv.callFull('remediation_agent_requests', { run_id: runId, wait_seconds: 10, include_images: true });
        const poll = pollRes.data;
        if (poll.status !== 'running') {
          finalPoll = poll;
          break;
        }
        const reqs = Array.isArray(poll.pendingRequests) ? poll.pendingRequests : [];
        if (!reqs.length) continue;
        const responses = [];
        for (const r of reqs) {
          if (r.kind === 'vision') {
            seenVision = true;
            visionImageBlocks += pollRes.content.filter((c) => c && c.type === 'image' && c.data).length;
            responses.push({
              request_id: r.requestId,
              text: JSON.stringify({
                status: 'pass',
                pagesInspected: r.imageCount || 1,
                imagesChecked: 1,
                layoutSummary: 'Single rendered page displays clear heading, readable paragraph, and crisp margins with no clipping.',
                altTextSummary: 'Blue square district icon matches its declared alt text.',
                findings: [],
              }),
            });
          } else if (/pre-triage assistant/i.test(r.prompt || '')) {
            seenTriage = true;
            const ruleIds = [...String(r.prompt || '').matchAll(/"ruleId":\s*"([^"]+)"/g)].map((m) => m[1]);
            responses.push({
              request_id: r.requestId,
              text: JSON.stringify({
                items: ruleIds.map((ruleId) => ({
                  ruleId,
                  assessment: 'likely-false-positive',
                  rationale: 'Heuristic prompt reviewed against the HTML context; content is clear and non-visual.',
                  suggestedHumanCheck: 'Quick glance to confirm.',
                })),
              }),
            });
          } else {
            seenAudit = true;
            responses.push({
              request_id: r.requestId,
              text: JSON.stringify({
                score: 100,
                summary: 'The notice demonstrates strong WCAG 2.2 AA accessibility with declared language, landmarks, skip link, and descriptive alt text.',
                issues: [],
                passes: [
                  '1. LANGUAGE: lang=en set on html.',
                  '2. TITLE: Descriptive page title present.',
                  '3. HEADINGS: Single h1 with logical hierarchy.',
                  '4. LANDMARKS: Header, main, and footer landmarks present.',
                  '5. IMAGES: Image has meaningful alt text and figcaption.',
                  '10. SKIP NAV: Skip link targets #main-content.',
                ],
              }),
            });
          }
        }
        await srv.call('remediation_agent_respond_batch', { run_id: runId, responses, wait_seconds: 5 });
      }

      expect(seenAudit).toBe(true);
      expect(seenTriage).toBe(true);
      expect(seenVision).toBe(true);
      expect(visionImageBlocks).toBeGreaterThanOrEqual(1);
      expect(finalPoll && finalPoll.status).toBe('completed');

      const res = finalPoll.result;
      expect(res.aiReviewTriage && res.aiReviewTriage.assessedCount).toBeGreaterThanOrEqual(1);
      expect(res.aiVisualQa && res.aiVisualQa.status).toBe('pass');
      expect(res.aiVisualQa && res.aiVisualQa.pagesInspected).toBeGreaterThanOrEqual(1);

      const reportPath = join(outDir, 'r11-report.html');
      await srv.call('generate_conformance_report', {
        audit_json: res.files.report,
        accessible_html: res.files.accessibleHtml,
        output_path: reportPath,
        document_name: 'PPS District Notice',
      });
      const rHtml = readFileSync(reportPath, 'utf8');
      expect(rHtml).toContain('AI Semantic &amp; Visual Review (Advisory Pre-Screen)');
      expect(rHtml).toContain('Confirm Rendered PDF Layout &amp; Visual Polish');
      expect(rHtml).toContain('AI Pre-Assessment (likely-false-positive)');
      expect(rHtml).not.toContain('verification-html-binding-missing-or-stale');
    } finally {
      await srv.close();
    }
  }, 180000);
});
