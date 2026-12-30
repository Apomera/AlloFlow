import { describe, expect, it } from 'vitest';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const STDIO_SERVER = path.resolve(__dirname, '../desktop/mcp/alloflow-remediation-mcp-stdio.cjs');

function startMcpServer(envOverrides = {}) {
  const child = spawn(process.execPath, [STDIO_SERVER], {
    env: { ...process.env, ...envOverrides },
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
      try { msg = JSON.parse(line); } catch (_) { continue; }
      if (msg && msg.id !== undefined && pending.has(msg.id)) {
        const { resolve } = pending.get(msg.id);
        pending.delete(msg.id);
        resolve(msg);
      }
    }
  });
  child.stderr.on('data', (chunk) => { stderrBuf += chunk.toString('utf8'); });

  function call(method, params) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Timeout waiting for ${method} (stderr: ${stderrBuf.slice(-400)})`));
      }, 25000);
      pending.set(id, { resolve: (msg) => { clearTimeout(timer); resolve(msg); } });
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  }

  function close() {
    return new Promise((resolve) => {
      if (child.exitCode !== null) return resolve();
      child.once('close', () => resolve());
      try { child.stdin.end(); } catch (_) {}
      setTimeout(() => { try { child.kill(); } catch (_) {} resolve(); }, 1500);
    });
  }

  return { call, close };
}

function parseToolPayload(msg) {
  expect(msg.error, JSON.stringify(msg.error)).toBeUndefined();
  const sc = msg.result && msg.result.structuredContent;
  if (sc) return sc;
  return JSON.parse(msg.result.content[0].text);
}

describe('Wave 30 Track B1 — Opt-In Day-2 MCP Tools & Placeholder Hardening', () => {
  it('treats unsubstituted ${user_config.toolsets} placeholder as unset (default 50 tools, not setup-only)', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w30-ph-'));
    const srv = startMcpServer({
      ALLOFLOW_MCP_ALLOWED_ROOTS: tmp,
      ALLOFLOW_MCP_TOOLSETS: '${user_config.toolsets}',
    });
    try {
      await srv.call('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } });
      const listed = await srv.call('tools/list', {});
      expect(listed.result.tools).toHaveLength(50);

      const blocked = await srv.call('tools/call', { name: 'day2_check_runtime_prerequisites', arguments: {} });
      expect(blocked.error).toBeTruthy();
      expect(blocked.error.message).toMatch(/disabled/i);
    } finally {
      await srv.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('exposes 65 tools under ALLOFLOW_MCP_TOOLSETS=all,day2 and exercises all 7 Wave 30+34+35 tools + fail-closed guards over stdio JSON-RPC', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w30-tools-'));
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w30-outside-'));
    const ws = path.join(tmp, 'queue');
    const htmlIn = path.join(tmp, 'sample.html');
    const htmlOut = path.join(tmp, 'rescued.html');
    const outsideHtml = path.join(outside, 'escape.html');
    fs.writeFileSync(htmlIn, '<!DOCTYPE html><html lang="en"><head><title>T</title></head><body><main><h1>P R O C L A M A T I O N</h1><p>M T W T F · 1 2 : 2 5 P M</p></main></body></html>', 'utf8');
    fs.writeFileSync(outsideHtml, '<html><body><p>outside</p></body></html>', 'utf8');

    const srv = startMcpServer({
      ALLOFLOW_MCP_ALLOWED_ROOTS: tmp,
      ALLOFLOW_MCP_TOOLSETS: 'all,day2',
    });
    try {
      await srv.call('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } });
      const listed = await srv.call('tools/list', {});
      const names = listed.result.tools.map((t) => t.name);
      expect(names).toHaveLength(65);
      for (const n of ['day2_check_runtime_prerequisites', 'day2_auto_rescue_messy_pdf', 'day2_run_local_ocr', 'day2_run_remediation', 'day2_analyze_review_hotspots', 'day2_generate_speech_walkthrough', 'day2_evaluate_decision_rubric', 'create_accessible_form', 'day2_monitor_site_pdfs', 'day2_evaluate_visual_fidelity']) {
        expect(names).toContain(n);
      }

      // 1. day2_check_runtime_prerequisites
      const prereq = parseToolPayload(await srv.call('tools/call', { name: 'day2_check_runtime_prerequisites', arguments: {} }));
      expect(prereq.ok).toBe(true);
      expect(prereq.advisoryOnly).toBe(true);
      expect(prereq.complianceClaim).toBe(false);
      expect(prereq.prerequisites.node.available).toBe(true);
      expect(prereq.prerequisites.java.available).toBe(true);
      expect(prereq.prerequisites.java.error).toBeUndefined();
      expect(prereq.prerequisites.python.available).toBe(true);
      expect(prereq.prerequisites.python.pdfplumber).toBe(true);
      expect(prereq.prerequisites.python.error).toBeUndefined();
      expect(typeof prereq.prerequisites.tesseract.available).toBe('boolean');
      expect(prereq.prerequisites.verapdf.available).toBe(true);

      // 2. day2_auto_rescue_messy_pdf (de-kerning + allowed-root enforcement)
      const rescue = parseToolPayload(await srv.call('tools/call', {
        name: 'day2_auto_rescue_messy_pdf',
        arguments: { html_path: htmlIn, output_html_path: htmlOut, enable_table_rescue: false },
      }));
      expect(rescue.ok).toBe(true);
      expect(rescue.written).toBe(true);
      expect(rescue.rescued).toBe(true);
      expect(rescue.complianceClaim).toBe(false);
      const outContent = fs.readFileSync(htmlOut, 'utf8');
      expect(outContent).toContain('PROCLAMATION');
      expect(outContent).toContain('12:25 PM');
      expect(outContent).toContain('M T W T F');

      const escapedCall = await srv.call('tools/call', {
        name: 'day2_auto_rescue_messy_pdf',
        arguments: { html_path: outsideHtml },
      });
      expect(escapedCall.error).toBeTruthy();

      // 3. day2_run_local_ocr — FERPA/student hard-block + so/ach/ln/rw fail-closed
      const ferpaOcr = parseToolPayload(await srv.call('tools/call', {
        name: 'day2_run_local_ocr',
        arguments: { doc_signals: { language: 'en', needsOcr: true, containsStudentRecords: true }, contains_student_records: true },
      }));
      expect(ferpaOcr.externalEgressPerformed).toBe(false);
      expect(ferpaOcr.fabricatedText).toBe(false);
      expect(ferpaOcr.complianceClaim).toBe(false);

      const somaliOcr = parseToolPayload(await srv.call('tools/call', {
        name: 'day2_run_local_ocr',
        arguments: { doc_signals: { language: 'so', needsOcr: true, imageCount: 1 } },
      }));
      expect(somaliOcr.ok).toBe(false);
      expect(somaliOcr.qualityGate).toBe('OCR_PENDING');
      expect(somaliOcr.externalEgressPerformed).toBe(false);
      expect(somaliOcr.fabricatedText).toBe(false);

      // 4. day2_run_remediation — init, drop HTML, dry-run, execute
      parseToolPayload(await srv.call('tools/call', {
        name: 'day2_intake_queue',
        arguments: { action: 'init', root_dir: ws },
      }));
      fs.writeFileSync(path.join(ws, 'inbox', 'notice.html'), '<!DOCTYPE html><html lang="en"><head><title>Notice</title></head><body><main><h1>P R O C L A M A T I O N</h1><p>Board meeting text.</p></main></body></html>', 'utf8');
      parseToolPayload(await srv.call('tools/call', {
        name: 'day2_intake_queue',
        arguments: { action: 'ingest', root_dir: ws },
      }));
      const dryRun = parseToolPayload(await srv.call('tools/call', {
        name: 'day2_run_remediation',
        arguments: { root_dir: ws, dry_run: true },
      }));
      expect(dryRun.ok).toBe(true);
      expect(dryRun.dryRun).toBe(true);
      expect(dryRun.complianceClaim).toBe(false);

      const liveRem = parseToolPayload(await srv.call('tools/call', {
        name: 'day2_run_remediation',
        arguments: { root_dir: ws, dry_run: false, allow_local_ocr: false },
      }));
      expect(liveRem.ok).toBe(true);
      expect(liveRem.dryRun).toBe(false);
      expect(liveRem.complianceClaim).toBe(false);

      const outsideRem = await srv.call('tools/call', {
        name: 'day2_run_remediation',
        arguments: { root_dir: outside },
      });
      expect(outsideRem.error).toBeTruthy();

      // 5. day2_analyze_review_hotspots (Wave 34 — hotspot detection, overlay write, allowed-root guard)
      const hotspotIn = path.join(tmp, 'hotspot_sample.html');
      const hotspotOut = path.join(tmp, 'hotspot_overlay.html');
      fs.writeFileSync(
        hotspotIn,
        '<!DOCTYPE html><html lang="en"><head><title>Hotspot Sample</title></head><body><main><h1>Form Notice</h1><img src="x.png" alt="Draft extracted visual 1 from source page 1"><p>Please check [TODO] before publishing.</p></main></body></html>',
        'utf8'
      );
      const hsRes = parseToolPayload(await srv.call('tools/call', {
        name: 'day2_analyze_review_hotspots',
        arguments: { html_path: hotspotIn, output_html_path: hotspotOut, max_items: 50 },
      }));
      expect(hsRes.ok).toBe(true);
      expect(hsRes.written).toBe(true);
      expect(hsRes.advisoryOnly).toBe(true);
      expect(hsRes.complianceClaim).toBe(false);
      expect(hsRes.totalHotspots).toBeGreaterThanOrEqual(2);
      expect(hsRes.report.counts.DRAFT_ALT_TEXT).toBe(1);
      expect(hsRes.report.counts.UNTRANSLATED_PLACEHOLDER).toBe(1);
      const overlayContent = fs.readFileSync(hotspotOut, 'utf8');
      expect(overlayContent).toContain('data-allo-hotspot-overlay="1"');

      const outsideHs = await srv.call('tools/call', {
        name: 'day2_analyze_review_hotspots',
        arguments: { html_path: outsideHtml },
      });
      expect(outsideHs.error).toBeTruthy();

      // 6. day2_generate_speech_walkthrough (Wave 34 — offline HTML + JSON walkthrough, allowed-root guard)
      const wtHtmlOut = path.join(tmp, 'walkthrough.html');
      const wtJsonOut = path.join(tmp, 'walkthrough.json');
      const wtRes = parseToolPayload(await srv.call('tools/call', {
        name: 'day2_generate_speech_walkthrough',
        arguments: { html_path: hotspotIn, output_html_path: wtHtmlOut, output_json_path: wtJsonOut },
      }));
      expect(wtRes.ok).toBe(true);
      expect(wtRes.writtenHtml).toBe(true);
      expect(wtRes.writtenJson).toBe(true);
      expect(wtRes.advisoryOnly).toBe(true);
      expect(wtRes.complianceClaim).toBe(false);
      expect(wtRes.chapterCount).toBe(6);
      expect(wtRes.readingTime.wpm150Seconds).toBeGreaterThan(0);
      expect(wtRes.readingTime.wpm325Seconds).toBeGreaterThan(0);
      expect(fs.readFileSync(wtHtmlOut, 'utf8')).toContain('Screen-Reader Speech Walkthrough');
      const wtJson = JSON.parse(fs.readFileSync(wtJsonOut, 'utf8'));
      expect(wtJson.schema).toBe('alloflow.speech_walkthrough.v1');
      expect(wtJson.complianceClaim).toBe(false);

      const outsideWt = await srv.call('tools/call', {
        name: 'day2_generate_speech_walkthrough',
        arguments: { html_path: outsideHtml },
      });
      expect(outsideWt.error).toBeTruthy();

      // 7. day2_evaluate_decision_rubric (Wave 35 — offline zero-egress default, FERPA hard-block, allowed-root guard)
      const decDefault = parseToolPayload(await srv.call('tools/call', {
        name: 'day2_evaluate_decision_rubric',
        arguments: { html_path: hotspotIn, rubric: 'document_triage' },
      }));
      expect(decDefault.ok).toBe(true);
      expect(decDefault.provider).toBe('offline_heuristic');
      expect(decDefault.externalEgressAttempted).toBe(false);
      expect(decDefault.fallbackUsed).toBe(false);
      expect(decDefault.advisoryOnly).toBe(true);
      expect(decDefault.complianceClaim).toBe(false);
      expect(decDefault.canAutoApprovePublish).toBe(false);
      expect(decDefault.humanReviewRequired).toBe(true);
      expect(decDefault.decisions).toBeTruthy();

      const decFerpa = parseToolPayload(await srv.call('tools/call', {
        name: 'day2_evaluate_decision_rubric',
        arguments: {
          html: '<p>IEP accommodation notes</p>',
          enable_decision_model: true,
          contains_student_record: true,
          is_ferpa: true,
        },
      }));
      expect(decFerpa.provider).toBe('offline_heuristic');
      expect(decFerpa.routingReason).toBe('FERPA_STUDENT_RECORDS_HARD_BLOCK');
      expect(decFerpa.externalEgressAttempted).toBe(false);
      expect(decFerpa.canAutoApprovePublish).toBe(false);

      const outsideDec = await srv.call('tools/call', {
        name: 'day2_evaluate_decision_rubric',
        arguments: { html_path: outsideHtml },
      });
      expect(outsideDec.error).toBeTruthy();
    } finally {
      await srv.close();
      fs.rmSync(tmp, { recursive: true, force: true });
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });
});
