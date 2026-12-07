import { afterAll, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

vi.setConfig({ testTimeout: 180000, hookTimeout: 60000 });

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const PDFLib = require(resolve(ROOT, 'desktop/mcp/vendor/pdf-lib.min.js'));
const Driver = require(resolve(ROOT, 'desktop/mcp/remediation_headless_driver.cjs'));
const PdfValidator = require(resolve(ROOT, 'view_pdf_validator_module.js'));
const SERVER = resolve(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs');

const scratch = mkdtempSync(join(tmpdir(), 'alloflow-wave18-'));
afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

function spawnInteractiveMcp(extraEnv = {}) {
  const stateDir = mkdtempSync(join(scratch, 'mcp-state-'));
  const env = {
    ...process.env,
    ALLOFLOW_MCP_NO_KEY_FILES: '1',
    ALLOFLOW_MCP_STATE_DIR: stateDir,
    ALLOFLOW_MCP_ALLOW_ROOTS: scratch,
    ...extraEnv,
  };
  delete env.GEMINI_API_KEY;
  delete env.ALLOFLOW_MCP_ENV_PATH;
  delete env.ALLOFLOW_MCP_GEMINI_BASE;

  const child = spawn(process.execPath, [SERVER], { cwd: ROOT, env, stdio: ['pipe', 'pipe', 'pipe'] });
  let nextId = 1;
  let buf = '';
  const pending = new Map();
  const serverRequestHandlers = new Map();
  const notifications = [];

  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    buf += chunk;
    let idx;
    while ((idx = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, idx);
      buf = buf.slice(idx + 1);
      if (!line.trim()) continue;
      let msg;
      try { msg = JSON.parse(line); } catch (_) { continue; }
      if (msg.method && msg.id !== undefined) {
        const handler = serverRequestHandlers.get(msg.method);
        Promise.resolve()
          .then(() => (handler ? handler(msg.params, msg) : Promise.reject(new Error('Unhandled server request: ' + msg.method))))
          .then(
            (result) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result }) + '\n'),
            (err) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, error: { code: -32603, message: String((err && err.message) || err) } }) + '\n'),
          );
        continue;
      }
      if (msg.method && msg.id === undefined) {
        notifications.push(msg);
        continue;
      }
      if (msg.id !== undefined && pending.has(msg.id)) {
        const resolveFn = pending.get(msg.id);
        pending.delete(msg.id);
        resolveFn(msg);
      }
    }
  });

  const rpc = (method, params) => new Promise((resolveFn, rejectFn) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        rejectFn(new Error('Timed out waiting for ' + method));
      }
    }, 120000);
    timer.unref?.();
    pending.set(id, (msg) => {
      clearTimeout(timer);
      resolveFn(msg);
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });

  const notify = (method, params) => {
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, ...(params !== undefined ? { params } : {}) }) + '\n');
  };

  const close = async () => {
    if (child.exitCode === null) {
      const closed = new Promise((r) => child.once('close', r));
      child.kill();
      await closed;
    }
  };

  return { child, rpc, notify, serverRequestHandlers, notifications, close };
}

describe('Wave 18: In-place browser createTaggedPdf PDF/UA-2 internal /Link /SD compliance', () => {
  it('upgrades direct /Dest and /GoTo /Link annotations with /SD structure destinations and passes real veraPDF --flavour ua2 with 0 failures', async () => {
    const workDir = join(scratch, 'inplace-links-ua2');
    mkdirSync(workDir, { recursive: true });
    const srcPdf = join(workDir, 'internal-links.pdf');
    const outPdf = join(workDir, 'internal-links-ua2.pdf');

    const { PDFDocument, StandardFonts, PDFName, PDFArray, PDFDict } = PDFLib;
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const p1 = doc.addPage([612, 792]);
    const p2 = doc.addPage([612, 792]);

    p1.drawText('Wave 18 Internal Navigation Report', { x: 54, y: 730, size: 18, font });
    p1.drawText('Jump to Methods', { x: 54, y: 690, size: 12, font });
    p1.drawText('See Appendix', { x: 54, y: 660, size: 12, font });

    p2.drawText('Methods and Appendix', { x: 54, y: 730, size: 16, font });
    p2.drawText('This target section verifies ISO 14289-2 internal link structure destinations.', { x: 54, y: 695, size: 12, font });

    // Annot 1: direct /Dest array on /Link.
    const annot1Ref = doc.context.register(doc.context.obj({
      Type: PDFName.of('Annot'),
      Subtype: PDFName.of('Link'),
      Rect: [50, 684, 180, 706],
      Border: [0, 0, 0],
      Dest: [p2.ref, PDFName.of('XYZ'), null, null, null],
    }));
    // Annot 2: /A /S /GoTo action without /SD.
    const annot2Ref = doc.context.register(doc.context.obj({
      Type: PDFName.of('Annot'),
      Subtype: PDFName.of('Link'),
      Rect: [50, 654, 160, 676],
      Border: [0, 0, 0],
      A: {
        S: PDFName.of('GoTo'),
        D: [p2.ref, PDFName.of('Fit')],
      },
    }));
    p1.node.set(PDFName.of('Annots'), doc.context.obj([annot1Ref, annot2Ref]));
    writeFileSync(srcPdf, await doc.save({ useObjectStreams: false }));

    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Wave 18 Internal Navigation Report</title></head><body><main>
      <h1>Wave 18 Internal Navigation Report</h1>
      <p><a href="#methods">Jump to Methods</a></p>
      <p><a href="#methods">See Appendix</a></p>
      <h2 id="methods">Methods and Appendix</h2>
      <p>This target section verifies ISO 14289-2 internal link structure destinations.</p>
    </main></body></html>`;

    const driver = Driver.createDriver({ onLog: () => {} });
    try {
      const res = await driver.finalizeEdited({
        filePath: srcPdf,
        editedHtml: html,
        reviewer: 'Wave 18 QA',
        pdfuaPart: 2,
      });
      expect(res.taggedPdfB64, `finalizeEdited failed: ${res.taggedPdfError}`).toBeTruthy();
      const outBytes = Buffer.from(res.taggedPdfB64, 'base64');
      writeFileSync(outPdf, outBytes);

      const loaded = await PDFDocument.load(new Uint8Array(outBytes.buffer, outBytes.byteOffset, outBytes.byteLength), { ignoreEncryption: true });
      const annots = loaded.getPages()[0].node.lookupMaybe(PDFName.of('Annots'), PDFArray);
      expect(annots && annots.size()).toBe(2);
      for (let i = 0; i < annots.size(); i++) {
        const dict = loaded.context.lookup(annots.get(i));
        expect(dict instanceof PDFDict).toBe(true);
        // Direct /Dest must be upgraded to /A /S /GoTo with /SD.
        expect(dict.get(PDFName.of('Dest'))).toBeUndefined();
        const act = loaded.context.lookup(dict.get(PDFName.of('A')));
        expect(act instanceof PDFDict).toBe(true);
        expect(String(act.get(PDFName.of('S')))).toBe('/GoTo');
        const sd = loaded.context.lookup(act.get(PDFName.of('SD')));
        expect(sd instanceof PDFArray && sd.size() >= 2).toBe(true);
        const targetStruct = loaded.context.lookup(sd.get(0));
        expect(targetStruct instanceof PDFDict).toBe(true);
        expect(String(targetStruct.get(PDFName.of('Type')))).toBe('/StructElem');
      }

      const verdict = await driver.validatePdfUaCli({ filePath: outPdf, profile: 'ua2' });
      expect(verdict.validator).toBe('veraPDF');
      expect(verdict.profile).toBe('ua2');
      expect(verdict.status, JSON.stringify(verdict.failedRuleSummaries || [])).toBe('compliant');
      expect(verdict.failedRules).toBe(0);
      expect(verdict.failedChecks).toBe(0);
      expect(verdict.passedRules).toBeGreaterThan(1700);

      // Wave 19: Verify view_pdf_validator_module.js enforces ISO 14289-2 Clauses 8.2.5.2 & 8.8 offline.
      const valPass = await PdfValidator.validateExportedPdfBytes(new Uint8Array(outBytes.buffer, outBytes.byteOffset, outBytes.byteLength), { pdfLib: PDFLib });
      expect(valPass.pdfUa2Checks).toEqual(expect.objectContaining({
        hasPdf2SsnNamespace: true,
        rootDocumentHasPdf2Namespace: true,
        internalLinksTotal: 2,
        internalLinksWithSd: 2,
      }));
      expect(valPass.pdfUa2Checks.outlineItemsTotal).toBeGreaterThanOrEqual(2);
      expect(valPass.pdfUa2Checks.outlineItemsWithSd).toBe(valPass.pdfUa2Checks.outlineItemsTotal);
      const passRules = Object.fromEntries(valPass.checks.map((c) => [c.rule, c.status]));
      expect(passRules['PDF/UA-2 standard structure namespace (ISO 14289-2 8.2.5.2)']).toBe('pass');
      expect(passRules['PDF/UA-2 structure destinations /SD on outlines & internal links (ISO 14289-2 8.8)']).toBe('pass');

      // Mutate copy to drop root /Document /NS and remove /SD from an internal link -> both rules MUST fail.
      const stRoot = loaded.catalog.lookupMaybe(PDFName.of('StructTreeRoot'), PDFDict);
      const rootK = loaded.context.lookup(stRoot.get(PDFName.of('K')));
      const docElem = rootK instanceof PDFArray ? loaded.context.lookup(rootK.get(0)) : rootK;
      docElem.delete(PDFName.of('NS'));
      const firstAnnot = loaded.context.lookup(annots.get(0));
      const firstAct = loaded.context.lookup(firstAnnot.get(PDFName.of('A')));
      firstAct.delete(PDFName.of('SD'));
      const brokenBytes = await loaded.save({ useObjectStreams: false });
      const valFail = await PdfValidator.validateExportedPdfBytes(brokenBytes, { pdfLib: PDFLib });
      const failRules = Object.fromEntries(valFail.checks.map((c) => [c.rule, c.status]));
      expect(failRules['PDF/UA-2 standard structure namespace (ISO 14289-2 8.2.5.2)']).toBe('fail');
      expect(failRules['PDF/UA-2 structure destinations /SD on outlines & internal links (ISO 14289-2 8.8)']).toBe('fail');
      expect(valFail.pdfUa2Checks.rootDocumentHasPdf2Namespace).toBe(false);
      expect(valFail.pdfUa2Checks.internalLinksWithSd).toBe(1);
    } finally {
      await driver.close();
    }
  });

  it('keeps bundled MCP skill, portable SKILL.md mirrors, and README synced with Wave 17-18 capabilities', () => {
    const portableMirrors = [
      resolve(ROOT, 'agent_skills/alloflow-portable-remediation/SKILL.md'),
      resolve(ROOT, 'platform_packages/claude-alloflow/skills/alloflow-portable-remediation/SKILL.md'),
      resolve(ROOT, 'plugins/alloflow-pdf-remediation/skills/alloflow-portable-remediation/SKILL.md'),
    ];
    const hashes = portableMirrors.map((p) => createHash('sha256').update(readFileSync(p)).digest('hex'));
    expect(hashes[1]).toBe(hashes[0]);
    expect(hashes[2]).toBe(hashes[0]);
    expect(readFileSync(portableMirrors[0], 'utf8')).toContain('--pdfua-id 2');

    const mcpSkill = readFileSync(resolve(ROOT, 'agent_skills/alloflow-pdf-remediation/SKILL.md'), 'utf8');
    for (const token of ['pdfua_part', 'export_mode', 'clean_rebuild', 'resources/subscribe', 'completion/complete', 'logging/setLevel']) {
      expect(mcpSkill, token).toContain(token);
    }
    const readme = readFileSync(resolve(ROOT, 'desktop/mcp/README_REMEDIATION.md'), 'utf8');
    for (const token of ['pdfua_part', 'export_mode', 'clean_rebuild', 'resources/subscribe', 'completion/complete', 'logging/setLevel']) {
      expect(readme, token).toContain(token);
    }
  });
});

describe('Wave 18: Local MCP export_mode clean_rebuild, resources/subscribe, logging/setLevel, _start elicitation, and sampling fallback', () => {
  it('exposes export_mode under <65 KB tools/list and finalizes clean_rebuild PDF/UA-2 with MathML passing real veraPDF --flavour ua2', async () => {
    const mcp = spawnInteractiveMcp();
    try {
      const init = (await mcp.rpc('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: { elicitation: {} },
        clientInfo: { name: 'wave18-clean-rebuild', version: '1.0' },
      })).result;
      expect(init.capabilities.resources).toEqual({ subscribe: true, listChanged: true });
      expect(init.capabilities.logging).toEqual({});
      mcp.notify('notifications/initialized');

      const caps = (await mcp.rpc('tools/call', { name: 'remediation_capabilities', arguments: {} })).result.structuredContent;
      expect(caps.pdfUaProfiles).toEqual(['ua1', 'ua2']);
      expect(caps.exportModes).toEqual(['original_layout', 'clean_rebuild']);

      const { tools } = (await mcp.rpc('tools/list', {})).result;
      expect(Buffer.byteLength(JSON.stringify(tools), 'utf8')).toBeLessThan(65_000);
      for (const name of [
        'pdf_remediate',
        'pdf_remediate_start',
        'pdf_batch_remediate_start',
        'pdf_remediate_from_scoreboard_start',
        'pdf_remediate_agent_start',
        'pdf_finalize_edited_html',
        'pdf_finalize_edited_html_start',
      ]) {
        const t = tools.find((x) => x.name === name);
        expect(t, name).toBeDefined();
        expect(t.inputSchema.properties.export_mode).toEqual({
          type: 'string',
          enum: ['original_layout', 'clean_rebuild'],
        });
      }

      const workDir = join(scratch, 'clean-rebuild-finalize');
      mkdirSync(workDir, { recursive: true });
      const srcPdf = join(workDir, 'stem-source.pdf');
      const editedHtml = join(workDir, 'stem-edited.html');
      const doc = await PDFLib.PDFDocument.create();
      const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
      const pg = doc.addPage([612, 792]);
      pg.drawText('Wave 18 Clean Rebuild STEM', { x: 54, y: 730, size: 18, font });
      pg.drawText('Euler identity links exponential growth and trigonometry.', { x: 54, y: 690, size: 12, font });
      writeFileSync(srcPdf, await doc.save({ useObjectStreams: false }));
      writeFileSync(
        editedHtml,
        `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Wave 18 Clean Rebuild STEM</title></head><body><main>
          <h1>Wave 18 Clean Rebuild STEM</h1>
          <p>Euler identity links exponential growth and trigonometry.</p>
          <math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><msup><mi>e</mi><mrow><mi>i</mi><mi>&#960;</mi></mrow></msup><mo>+</mo><mn>1</mn><mo>=</mo><mn>0</mn></math>
        </main></body></html>`,
        'utf8',
      );

      // Reject invalid export_mode value.
      const badMode = await mcp.rpc('tools/call', {
        name: 'pdf_finalize_edited_html',
        arguments: {
          file_path: srcPdf,
          edited_html_path: editedHtml,
          confirmed_by: 'Wave 18 QA',
          export_mode: 'bogus_mode',
        },
      });
      expect(badMode.error?.code).toBe(-32602);

      // Run clean_rebuild + pdfua_part: 2 + validate_ua: true end-to-end!
      const res = await mcp.rpc('tools/call', {
        name: 'pdf_finalize_edited_html',
        arguments: {
          file_path: srcPdf,
          edited_html_path: editedHtml,
          confirmed_by: 'Wave 18 QA',
          output_dir: workDir,
          export_mode: 'clean_rebuild',
          pdfua_part: 2,
          validate_ua: true,
        },
      });
      expect(res.error).toBeUndefined();
      expect(res.result.isError).toBeFalsy();
      const sc = res.result.structuredContent;
      expect(sc.taggedPdfExportMode).toBe('clean_rebuild');
      expect(sc.pdfUa).toMatchObject({
        status: 'passed',
        profile: 'ua2',
        compliant: true,
        failedChecks: 0,
        failedRuleCount: 0,
      });
      expect(sc.files?.taggedPdf && existsSync(sc.files.taggedPdf)).toBe(true);
    } finally {
      await mcp.close();
    }
  });

  it('supports logging/setLevel, pdf_finalize_edited_html_start elicitation, and live resources/subscribe notifications', async () => {
    const mcp = spawnInteractiveMcp();
    try {
      await mcp.rpc('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: { elicitation: {} },
        clientInfo: { name: 'wave18-push-mcp', version: '1.0' },
      });
      mcp.notify('notifications/initialized');

      expect((await mcp.rpc('logging/setLevel', { level: 'info' })).result).toEqual({});
      expect((await mcp.rpc('logging/setLevel', { level: 'verbose' })).error?.code).toBe(-32602);
      expect((await mcp.rpc('resources/subscribe', { uri: 'invalid://uri' })).error?.code).toBe(-32602);

      const workDir = join(scratch, 'push-subscribe-job');
      mkdirSync(workDir, { recursive: true });
      const srcPdf = join(workDir, 'push-doc.pdf');
      const editedHtml = join(workDir, 'push-doc-edited.html');
      const doc = await PDFLib.PDFDocument.create();
      const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
      const pg = doc.addPage([612, 792]);
      pg.drawText('Wave 18 Push Subscriptions', { x: 54, y: 730, size: 18, font });
      pg.drawText('Push notifications confirm job progress without timer polling.', { x: 54, y: 690, size: 12, font });
      writeFileSync(srcPdf, await doc.save({ useObjectStreams: false }));
      writeFileSync(
        editedHtml,
        '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Wave 18 Push Subscriptions</title></head><body><main><h1>Wave 18 Push Subscriptions</h1><p>Push notifications confirm job progress without timer polling.</p></main></body></html>',
        'utf8',
      );

      // Elicitation decline on _start must cancel before creating a job.
      let mode = 'decline';
      mcp.serverRequestHandlers.set('elicitation/create', () => (
        mode === 'decline'
          ? { action: 'decline' }
          : { action: 'accept', content: { confirmed_by: 'Katherine Johnson', approved: true, note: 'Approved via _start elicitation' } }
      ));
      const declined = await mcp.rpc('tools/call', {
        name: 'pdf_finalize_edited_html_start',
        arguments: { file_path: srcPdf, edited_html_path: editedHtml, output_dir: workDir, validate_ua: false },
      });
      expect(declined.error?.code).toBe(-32602);

      // Elicitation accept starts the job cleanly.
      mode = 'accept';
      const started = (await mcp.rpc('tools/call', {
        name: 'pdf_finalize_edited_html_start',
        arguments: { file_path: srcPdf, edited_html_path: editedHtml, output_dir: workDir, validate_ua: false },
      })).result.structuredContent;
      const jobId = started.jobId;
      expect(jobId).toBeTruthy();

      const statusUri = `alloflow://jobs/${jobId}/status`;
      const eventsUri = `alloflow://jobs/${jobId}/events`;
      const resultUri = `alloflow://jobs/${jobId}/result`;
      expect((await mcp.rpc('resources/subscribe', { uri: statusUri })).result).toEqual({});
      expect((await mcp.rpc('resources/subscribe', { uri: eventsUri })).result).toEqual({});
      expect((await mcp.rpc('resources/subscribe', { uri: resultUri })).result).toEqual({});

      // Wait for job completion via resources/read while capturing push notifications.
      const deadline = Date.now() + 90000;
      let statusPayload = null;
      while (Date.now() < deadline) {
        const r = (await mcp.rpc('resources/read', { uri: statusUri })).result;
        statusPayload = JSON.parse(r.contents[0].text);
        if (statusPayload.status !== 'queued' && statusPayload.status !== 'running') break;
        await new Promise((res) => setTimeout(res, 250));
      }
      expect(statusPayload.status).toBe('completed');

      const updatedUris = mcp.notifications
        .filter((n) => n.method === 'notifications/resources/updated')
        .map((n) => n.params && n.params.uri);
      expect(updatedUris).toContain(statusUri);
      expect(updatedUris).toContain(resultUri);

      const logMsgs = mcp.notifications.filter((n) => n.method === 'notifications/message');
      expect(logMsgs.length).toBeGreaterThan(0);
      expect(logMsgs[0].params.logger).toBe('alloflow-remediation');

      expect((await mcp.rpc('resources/unsubscribe', { uri: statusUri })).result).toEqual({});
    } finally {
      await mcp.close();
    }
  });

  it('gracefully falls back from sampling/createMessage to remediation_agent_respond_batch if client rejects mid-run', async () => {
    const mcp = spawnInteractiveMcp();
    const helperDriver = Driver.createDriver({ onLog: () => {} });
    try {
      await mcp.rpc('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: { sampling: {} },
        clientInfo: { name: 'wave18-sampling-fallback', version: '1.0' },
      });
      mcp.notify('notifications/initialized');

      let samplingAttempts = 0;
      mcp.serverRequestHandlers.set('sampling/createMessage', (params) => {
        samplingAttempts++;
        if (samplingAttempts >= 2) {
          throw new Error('Client rejected sampling turn 2');
        }
        const firstMsg = params && Array.isArray(params.messages) ? params.messages[0] : null;
        const content = firstMsg ? firstMsg.content : '';
        let promptText = '';
        if (typeof content === 'string') promptText = content;
        else if (Array.isArray(content)) promptText = content.filter((b) => b && b.type === 'text').map((b) => b.text).join('\n');
        else if (content && content.type === 'text') promptText = content.text;
        return {
          role: 'assistant',
          model: 'wave18-mock-sampling',
          content: { type: 'text', text: helperDriver._selfTestScriptedReply(promptText) },
        };
      });

      const workDir = join(scratch, 'sampling-fallback');
      mkdirSync(workDir, { recursive: true });
      const pdfPath = join(workDir, 'fallback-selftest.pdf');
      writeFileSync(pdfPath, helperDriver._buildSelfTestPdf());

      const started = (await mcp.rpc('tools/call', {
        name: 'pdf_remediate_agent_start',
        arguments: {
          file_path: pdfPath,
          output_dir: workDir,
          target_score: 100,
          fix_passes: 0,
          validate_ua: false,
        },
      })).result.structuredContent;
      expect(started.runId).toMatch(/^arun-/);

      let fallbackAnswered = 0;
      let view;
      const deadline = Date.now() + 120000;
      while (Date.now() < deadline) {
        view = (await mcp.rpc('tools/call', {
          name: 'remediation_agent_requests',
          arguments: { run_id: started.runId, wait_seconds: 5 },
        })).result.structuredContent;
        if (view.status !== 'running') break;
        const reqs = Array.isArray(view.pendingRequests) ? view.pendingRequests : [];
        if (reqs.length) {
          const responses = reqs.map((rq) => ({
            request_id: rq.requestId,
            text: helperDriver._selfTestScriptedReply(rq.prompt),
          }));
          fallbackAnswered += responses.length;
          view = (await mcp.rpc('tools/call', {
            name: 'remediation_agent_respond_batch',
            arguments: { run_id: started.runId, responses, wait_seconds: 2 },
          })).result.structuredContent;
          if (view.status !== 'running') break;
        }
      }

      expect(view.status, `fallback run failed: ${view?.error}`).toBe('completed');
      // Baseline audit dispatches up to 3 parallel auditors concurrently, so turn 3 may be in flight
      // before turn 2's rejection flips samplingDisabledForRun=true; no subsequent turns use sampling.
      expect(samplingAttempts).toBeGreaterThanOrEqual(2);
      expect(samplingAttempts).toBeLessThanOrEqual(3);
      expect(fallbackAnswered).toBeGreaterThanOrEqual(3);
      expect(view.result?.files?.accessibleHtml && existsSync(view.result.files.accessibleHtml)).toBe(true);
    } finally {
      await helperDriver.close();
      await mcp.close();
    }
  });
});
