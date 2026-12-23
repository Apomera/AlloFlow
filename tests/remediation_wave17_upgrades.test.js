import { afterAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

vi.setConfig({ testTimeout: 180000, hookTimeout: 60000 });

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const PDFLib = require(resolve(ROOT, 'desktop/mcp/vendor/pdf-lib.min.js'));
const Driver = require(resolve(ROOT, 'desktop/mcp/remediation_headless_driver.cjs'));
const PdfValidator = require(resolve(ROOT, 'view_pdf_validator_module.js'));
const SERVER = resolve(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs');

const scratch = mkdtempSync(join(tmpdir(), 'alloflow-wave17-'));
afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

function sha256File(p) {
  return createHash('sha256').update(readFileSync(p)).digest('hex');
}

function loadDocPipelineInstance({ withSheetJs = false } = {}) {
  const dom = new JSDOM('<!DOCTYPE html><html lang="en"><head><title>Wave 17</title></head><body></body></html>', {
    url: 'http://localhost/',
    runScripts: 'outside-only',
  });
  const win = dom.window;
  const vmCtx = dom.getInternalVMContext();
  const warnings = [];
  win.PDFLib = PDFLib;
  win.TextEncoder = TextEncoder;
  win.TextDecoder = TextDecoder;
  win.Uint8Array = Uint8Array;
  win.ArrayBuffer = ArrayBuffer;
  win.AlloModules = {};
  win.console.warn = (...args) => warnings.push(args.map((a) => String(a)).join(' '));
  const vm = require('node:vm');
  vm.runInContext(readFileSync(resolve(ROOT, 'runtime_assets/document/dompurify-3.4.17/purify.min.js'), 'utf8'), vmCtx);
  if (withSheetJs) {
    vm.runInContext(readFileSync(resolve(ROOT, 'runtime_assets/document/sheetjs-0.20.3/xlsx.full.min.js'), 'utf8'), vmCtx);
  }
  vm.runInContext(readFileSync(resolve(ROOT, 'verification_policy_module.js'), 'utf8'), vmCtx);
  vm.runInContext(readFileSync(resolve(ROOT, 'view_pdf_validator_module.js'), 'utf8'), vmCtx);
  vm.runInContext(readFileSync(resolve(ROOT, 'doc_pipeline_module.js'), 'utf8'), vmCtx);
  const pipeline = win.AlloModules.createDocPipeline({
    state: {},
    callGemini: null,
    callGeminiVision: null,
    callImagen: null,
    addToast() {},
    t: (k) => k,
    updateExportPreview() {},
    getDefaultTitle: () => 'Wave 17 Doc',
  });
  return { dom, win, pipeline, warnings };
}

function pdfStringValue(obj) {
  if (!obj) return '';
  if (typeof obj.decodeText === 'function') return obj.decodeText();
  if (typeof obj.asString === 'function') return obj.asString();
  return String(obj);
}

async function inspectPdfUa2Structure(pdfBytes) {
  const u8 = new Uint8Array(pdfBytes.buffer, pdfBytes.byteOffset, pdfBytes.byteLength);
  const doc = await PDFLib.PDFDocument.load(u8, { ignoreEncryption: true });
  const { PDFName, PDFDict, PDFArray } = PDFLib;
  const versionObj = doc.catalog.get(PDFName.of('Version'));
  const stRoot = doc.catalog.lookupMaybe(PDFName.of('StructTreeRoot'), PDFDict);
  const namespaces = stRoot ? stRoot.lookupMaybe(PDFName.of('Namespaces'), PDFArray) : null;
  let pdf2NsRef = null;
  let hasPdf2Ssn = false;
  if (namespaces) {
    for (let i = 0; i < namespaces.size(); i++) {
      const ref = namespaces.get(i);
      const nsDict = doc.context.lookup(ref);
      if (nsDict instanceof PDFDict) {
        const nsVal = pdfStringValue(doc.context.lookup(nsDict.get(PDFName.of('NS'))));
        if (nsVal === 'http://iso.org/pdf2/ssn') {
          hasPdf2Ssn = true;
          pdf2NsRef = ref;
        }
      }
    }
  }
  let rootDocHasNs = false;
  let formulaHasAf = false;
  if (stRoot) {
    const kVal = stRoot.get(PDFName.of('K'));
    const topItems = [];
    const kObj = doc.context.lookup(kVal);
    if (kObj instanceof PDFArray) {
      for (let i = 0; i < kObj.size(); i++) topItems.push(doc.context.lookup(kObj.get(i)));
    } else if (kObj instanceof PDFDict) {
      topItems.push(kObj);
    }
    const queue = [...topItems];
    const visited = new Set();
    while (queue.length) {
      const node = queue.shift();
      if (!(node instanceof PDFDict) || visited.has(node)) continue;
      visited.add(node);
      const sName = String(node.get(PDFName.of('S')) || '');
      if (sName === '/Document' && node.get(PDFName.of('NS')) && pdf2NsRef) {
        rootDocHasNs = node.get(PDFName.of('NS')) === pdf2NsRef;
      }
      if (sName === '/Formula' && node.get(PDFName.of('AF'))) {
        formulaHasAf = true;
      }
      const kids = doc.context.lookup(node.get(PDFName.of('K')));
      if (kids instanceof PDFArray) {
        for (let i = 0; i < kids.size(); i++) {
          const item = doc.context.lookup(kids.get(i));
          if (item instanceof PDFDict) queue.push(item);
        }
      } else if (kids instanceof PDFDict) {
        queue.push(kids);
      }
    }
  }

  let outlineCount = 0;
  let outlinesWithSd = 0;
  let outlinesWithSe = 0;
  const outlinesRoot = doc.catalog.lookupMaybe(PDFName.of('Outlines'), PDFDict);
  const walkOutline = (itemRef, seen) => {
    let curRef = itemRef;
    while (curRef && !seen.has(curRef)) {
      seen.add(curRef);
      const item = doc.context.lookup(curRef);
      if (!(item instanceof PDFDict)) break;
      outlineCount++;
      if (item.get(PDFName.of('SE'))) outlinesWithSe++;
      const act = doc.context.lookup(item.get(PDFName.of('A')));
      if (act instanceof PDFDict && String(act.get(PDFName.of('S')) || '') === '/GoTo') {
        const sd = doc.context.lookup(act.get(PDFName.of('SD')));
        if (sd instanceof PDFArray && sd.size() >= 2) outlinesWithSd++;
      }
      const firstChild = item.get(PDFName.of('First'));
      if (firstChild) walkOutline(firstChild, seen);
      curRef = item.get(PDFName.of('Next'));
    }
  };
  if (outlinesRoot) {
    const first = outlinesRoot.get(PDFName.of('First'));
    if (first) walkOutline(first, new Set());
  }

  let internalGoToLinks = 0;
  let internalGoToLinksWithSd = 0;
  for (const page of doc.getPages()) {
    const annots = page.node.lookupMaybe(PDFName.of('Annots'), PDFArray);
    if (!annots) continue;
    for (let i = 0; i < annots.size(); i++) {
      const a = doc.context.lookup(annots.get(i));
      if (!(a instanceof PDFDict)) continue;
      if (String(a.get(PDFName.of('Subtype')) || '') !== '/Link') continue;
      const act = doc.context.lookup(a.get(PDFName.of('A')));
      if (act instanceof PDFDict && String(act.get(PDFName.of('S')) || '') === '/GoTo') {
        internalGoToLinks++;
        const sd = doc.context.lookup(act.get(PDFName.of('SD')));
        if (sd instanceof PDFArray && sd.size() >= 2) internalGoToLinksWithSd++;
      }
    }
  }

  const namesDict = doc.catalog.lookupMaybe(PDFName.of('Names'), PDFDict);
  const embeddedFiles = namesDict ? namesDict.lookupMaybe(PDFName.of('EmbeddedFiles'), PDFDict) : null;
  const embeddedNamesArr = embeddedFiles ? embeddedFiles.lookupMaybe(PDFName.of('Names'), PDFArray) : null;

  return {
    version: versionObj ? String(versionObj) : null,
    hasPdf2Ssn,
    rootDocHasNs,
    formulaHasAf,
    outlineCount,
    outlinesWithSd,
    outlinesWithSe,
    internalGoToLinks,
    internalGoToLinksWithSd,
    hasEmbeddedFiles: !!(embeddedNamesArr && embeddedNamesArr.size() >= 2),
  };
}

describe('Wave 17: Portable render_tagged_pdf.cjs mirrors & standalone PDF/UA-2 compliance', () => {
  it('keeps all 3 portable render_tagged_pdf.cjs skill mirrors byte-identical', () => {
    const mirrors = [
      resolve(ROOT, 'agent_skills/alloflow-portable-remediation/scripts/render_tagged_pdf.cjs'),
      resolve(ROOT, 'platform_packages/claude-alloflow/skills/alloflow-portable-remediation/scripts/render_tagged_pdf.cjs'),
      resolve(ROOT, 'plugins/alloflow-pdf-remediation/skills/alloflow-portable-remediation/scripts/render_tagged_pdf.cjs'),
    ];
    for (const m of mirrors) expect(existsSync(m), m).toBe(true);
    const hashes = mirrors.map(sha256File);
    expect(hashes[1]).toBe(hashes[0]);
    expect(hashes[2]).toBe(hashes[0]);
  });

  it('produces zero-failure veraPDF PDF/UA-2 output through the standalone fallback finalizer', async () => {
    const htmlPath = join(scratch, 'portable-ua2.html');
    const pdfPath = join(scratch, 'portable-ua2.pdf');
    writeFileSync(htmlPath, `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Wave 17 Portable PDF/UA-2 Check</title></head>
<body>
  <main>
    <h1 id="top">Wave 17 Portable PDF/UA-2 Check</h1>
    <p>Jump to the <a href="#equations">governing equation section</a> below.</p>
    <section id="equations">
      <h2>Governing Equations</h2>
      <p>The quadratic solution is <math xmlns="http://www.w3.org/1998/Math/MathML"><mi>x</mi><mo>=</mo><mfrac><mrow><mo>-</mo><mi>b</mi></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac></math>.</p>
      <table>
        <caption>Summary Metrics</caption>
        <thead><tr><th scope="col">Profile</th><th scope="col">Status</th></tr></thead>
        <tbody><tr><th scope="row">PDF/UA-2</th><td>Verified</td></tr></tbody>
      </table>
    </section>
  </main>
</body>
</html>`, 'utf8');

    const script = resolve(ROOT, 'agent_skills/alloflow-portable-remediation/scripts/render_tagged_pdf.cjs');
    const run = spawnSync(
      process.execPath,
      [script, '--html', htmlPath, '--pdf', pdfPath, '--title', 'Wave 17 Portable PDF/UA-2 Check', '--lang', 'en', '--pdfua-id', '2'],
      {
        cwd: ROOT,
        encoding: 'utf8',
        timeout: 90000,
        env: { ...process.env, ALLOFLOW_PORTABLE_FORCE_STANDALONE_FINALIZE: '1' },
      },
    );
    expect(run.status, `portable script failed: ${run.stderr || run.stdout}`).toBe(0);
    expect(existsSync(pdfPath)).toBe(true);

    const bytes = readFileSync(pdfPath);
    const struct = await inspectPdfUa2Structure(bytes);
    expect(struct.version).toBe('/2.0');
    expect(struct.hasPdf2Ssn).toBe(true);
    expect(struct.rootDocHasNs).toBe(true);
    expect(struct.outlineCount).toBeGreaterThanOrEqual(2);
    expect(struct.outlinesWithSd).toBe(struct.outlineCount);
    expect(struct.internalGoToLinks).toBeGreaterThanOrEqual(1);
    expect(struct.internalGoToLinksWithSd).toBe(struct.internalGoToLinks);

    // Run real veraPDF --flavour ua2 via offline Java CLI when available on this machine.
    const driver = Driver.createDriver({ onLog: () => {} });
    try {
      const verdict = await driver.validatePdfUaCli({ filePath: pdfPath, profile: 'ua2' });
      expect(verdict.validator).toBe('veraPDF');
      expect(verdict.profile).toBe('ua2');
      expect(verdict.status, JSON.stringify(verdict.failedRuleSummaries || [])).toBe('compliant');
      expect(verdict.failedRules).toBe(0);
      expect(verdict.failedChecks).toBe(0);
      expect(verdict.passedRules).toBeGreaterThan(0);
      expect(verdict.passedChecks).toBeGreaterThan(0);
    } finally {
      await driver.close();
    }
  });
});

describe('Wave 17: Browser in-place createTaggedPdf PDF/UA-2 parity', () => {
  it('emits PDF 2.0 /Namespace, /Document /NS, outline /SD + /SE, and MathML /AF only when pdfuaPart === 2', async () => {
    const srcDoc = await PDFLib.PDFDocument.create();
    const font = await srcDoc.embedFont(PDFLib.StandardFonts.Helvetica);
    const page = srcDoc.addPage([612, 792]);
    page.drawText('Wave 17 STEM Report', { x: 54, y: 730, size: 18, font });
    page.drawText('Quadratic Formula', { x: 54, y: 690, size: 14, font });
    page.drawText('The solution is x equals minus b over 2a.', { x: 54, y: 660, size: 11, font });
    const srcBytes = await srcDoc.save({ useObjectStreams: false });

    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Wave 17 STEM Report</title></head><body><main><h1>Wave 17 STEM Report</h1><h2>Quadratic Formula</h2><p>The solution is given by the quadratic formula below.</p><math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mi>x</mi><mo>=</mo><mfrac><mrow><mo>-</mo><mi>b</mi></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac></math></main></body></html>`;

    const { dom, pipeline } = loadDocPipelineInstance();
    try {
      const fixLike = { accessibleHtml: html, isScanned: false, sourceKind: 'pdf' };
      const ua2Res = await pipeline.createTaggedPdf(new Uint8Array(srcBytes), fixLike, {
        title: 'Wave 17 STEM Report',
        lang: 'en',
        pdfuaPart: 2,
      });
      const ua2Bytes = ua2Res && (ua2Res.bytes || ua2Res);
      expect(ua2Bytes && ua2Bytes.length).toBeGreaterThan(500);

      const struct2 = await inspectPdfUa2Structure(ua2Bytes);
      expect(struct2.version).toBe('/2.0');
      expect(struct2.hasPdf2Ssn).toBe(true);
      expect(struct2.rootDocHasNs).toBe(true);
      expect(struct2.outlineCount).toBeGreaterThanOrEqual(2);
      expect(struct2.outlinesWithSd).toBe(struct2.outlineCount);
      expect(struct2.outlinesWithSe).toBe(struct2.outlineCount);
      expect(struct2.formulaHasAf).toBe(true);
      expect(struct2.hasEmbeddedFiles).toBe(true);

      const val2 = await PdfValidator.validateExportedPdfBytes(ua2Bytes);
      expect(val2.catalogChecks.pdfVersion).toBe('2.0');
      expect(val2.catalogChecks.hasOutline).toBe(true);
      expect(val2.cellChecks.formulaCount).toBeGreaterThanOrEqual(1);
      expect(val2.cellChecks.formulasWithMathMlAf).toBeGreaterThanOrEqual(1);

      // Default PDF/UA-1 mode must remain untouched (no /Version /2.0, no PDF 2.0 /Namespaces).
      const ua1Res = await pipeline.createTaggedPdf(new Uint8Array(srcBytes), fixLike, {
        title: 'Wave 17 STEM Report',
        lang: 'en',
      });
      const ua1Bytes = ua1Res && (ua1Res.bytes || ua1Res);
      const struct1 = await inspectPdfUa2Structure(ua1Bytes);
      expect(struct1.version).toBeNull();
      expect(struct1.hasPdf2Ssn).toBe(false);
    } finally {
      dom.window.close();
    }
  });
});

describe('Wave 17: Live bidirectional Local MCP protocol (elicitation, sampling, completion/complete, job resources, pdfua_part)', () => {
  function spawnBidirectionalMcp(extraEnv = {}) {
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
    const receivedServerRequests = [];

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
          receivedServerRequests.push(msg);
          const handler = serverRequestHandlers.get(msg.method);
          Promise.resolve()
            .then(() => (handler ? handler(msg.params, msg) : Promise.reject(new Error('Unhandled server request: ' + msg.method))))
            .then(
              (result) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result }) + '\n'),
              (err) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, error: { code: -32603, message: String((err && err.message) || err) } }) + '\n'),
            );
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

    return { child, rpc, notify, serverRequestHandlers, receivedServerRequests, close };
  }

  it('advertises completions, enforces <65 KB tools/list with pdfua_part, handles live elicitation/create, completion/complete, and live job resources', async () => {
    const mcp = spawnBidirectionalMcp();
    try {
      const init = (await mcp.rpc('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: { sampling: {}, elicitation: {} },
        clientInfo: { name: 'wave17-bidi-test', version: '1.0' },
      })).result;
      expect(init.capabilities.completions).toEqual({});
      mcp.notify('notifications/initialized');

      const { tools } = (await mcp.rpc('tools/list', {})).result;
      const serializedBytes = Buffer.byteLength(JSON.stringify(tools), 'utf8');
      expect(serializedBytes).toBeLessThan(65_000);
      for (const toolName of [
        'pdf_remediate',
        'pdf_remediate_start',
        'pdf_batch_remediate_start',
        'pdf_remediate_from_scoreboard_start',
        'pdf_remediate_agent_start',
        'pdf_finalize_edited_html',
        'pdf_finalize_edited_html_start',
      ]) {
        const tool = tools.find((t) => t.name === toolName);
        expect(tool, toolName).toBeDefined();
        expect(tool.inputSchema.properties.pdfua_part).toEqual({ type: 'integer', enum: [1, 2] });
      }

      // Reject invalid pdfua_part value.
      const badPart = await mcp.rpc('tools/call', {
        name: 'pdf_finalize_edited_html',
        arguments: {
          file_path: join(scratch, 'missing.pdf'),
          edited_html_path: join(scratch, 'missing.html'),
          confirmed_by: 'Ada Lovelace',
          pdfua_part: 3,
        },
      });
      expect(badPart.error?.code).toBe(-32602);

      // 1. Live elicitation/create — decline path.
      let elicitationMode = 'decline';
      const elicitationPayloads = [];
      mcp.serverRequestHandlers.set('elicitation/create', (params) => {
        elicitationPayloads.push(params);
        if (elicitationMode === 'decline') {
          return { action: 'decline' };
        }
        return {
          action: 'accept',
          content: {
            confirmed_by: 'Grace Hopper',
            approved: true,
            note: 'Checked against source',
          },
        };
      });

      // Missing report fails closed BEFORE popping any human elicitation prompt.
      const missingReport = join(scratch, 'missing-remediation-report.json');
      const missingRes = await mcp.rpc('tools/call', {
        name: 'pdf_release_held_tagged_pdf',
        arguments: { report_path: missingReport, coverage_fingerprint: '0123456789abcdef' },
      });
      expect(missingRes.error).toBeUndefined();
      expect(missingRes.result.structuredContent).toEqual(
        expect.objectContaining({ released: false, code: 'report-unreadable' }),
      );
      expect(elicitationPayloads).toHaveLength(0);

      // Build a real eligible held-PDF + report + completion manifest so elicitation runs after validation.
      const Verification = require(resolve(ROOT, 'desktop/mcp/remediation_verification.cjs'));
      const releaseDir = join(scratch, 'elicit-release');
      mkdirSync(releaseDir, { recursive: true });
      const holdSrcPdf = join(releaseDir, 'demo.pdf');
      const holdHtml = join(releaseDir, 'demo-accessible.html');
      const heldPdf = join(releaseDir, 'demo-tagged-held-for-review.pdf');
      const dummyReport = join(releaseDir, 'demo-remediation-report.json');
      const holdManifest = join(releaseDir, 'demo-remediation-completion.json');
      writeFileSync(holdSrcPdf, Buffer.from('%PDF-1.4\n%%EOF\n'));
      writeFileSync(holdHtml, '<!DOCTYPE html><html lang="en"><head><title>Demo</title></head><body><main><h1>Demo</h1><p>Body</p></main></body></html>');
      writeFileSync(heldPdf, Buffer.from('%PDF-1.7\n%held\n%%EOF\n'));
      const srcSha = sha256File(holdSrcPdf);
      const htmlSha = sha256File(holdHtml);
      const heldSha = sha256File(heldPdf);
      const draftReport = {
        input: holdSrcPdf,
        taggedPdfError: 'content_coverage_requires_review',
        files: {
          accessibleHtml: holdHtml,
          heldTaggedPdf: heldPdf,
          report: dummyReport,
          completionManifest: holdManifest,
        },
        heldTaggedPdf: {
          path: heldPdf,
          sha256: heldSha,
          pdfUa: { status: 'passed', compliant: true },
        },
        contentCoverage: {
          status: 'review_required',
          reviewRequired: true,
          sourceSha256: srcSha,
          htmlSha256: htmlSha,
          sourceTokens: 100,
          matchedTokens: 99,
          missingTokens: 1,
          tokenRecall: 0.99,
          missingWords: [{ word: 'footnote', count: 1 }],
          extraction: { pageErrorCount: 0, lowConfidencePages: [] },
        },
        verdict: { level: 'review', reviewCount: 1, cautionCount: 0 },
        deliveryStatus: 'review-required',
        deliveryExplanation: { headline: 'Needs review', items: [] },
      };
      const elig = Verification.coverageReleaseStatus(draftReport);
      expect(elig.eligible).toBe(true);
      const reportJson = JSON.stringify(draftReport, null, 2);
      writeFileSync(dummyReport, reportJson, 'utf8');
      writeFileSync(holdManifest, JSON.stringify({
        schema: 1,
        kind: 'alloflow-remediation-completion',
        source: { path: holdSrcPdf, sizeBytes: readFileSync(holdSrcPdf).length, sha256: srcSha },
        compatibility: { optionsSha256: 'a'.repeat(64), engineSha256: 'b'.repeat(64) },
        attempt: { jobId: null, attemptId: null, attemptNumber: 0 },
        completedAt: new Date().toISOString(),
        artifacts: [
          { role: 'accessibleHtml', relativePath: 'demo-accessible.html', sizeBytes: readFileSync(holdHtml).length, sha256: htmlSha },
          { role: 'report', relativePath: 'demo-remediation-report.json', sizeBytes: Buffer.byteLength(reportJson, 'utf8'), sha256: sha256File(dummyReport) },
        ],
      }, null, 2), 'utf8');

      // 1. Live elicitation/create — decline path prevents release.
      const declinedRes = await mcp.rpc('tools/call', {
        name: 'pdf_release_held_tagged_pdf',
        arguments: { report_path: dummyReport, coverage_fingerprint: elig.fingerprint },
      });
      expect(declinedRes.error).toBeUndefined();
      expect(declinedRes.result.structuredContent).toEqual(
        expect.objectContaining({ released: false, code: 'elicitation-declined' }),
      );
      expect(elicitationPayloads).toHaveLength(1);
      expect(elicitationPayloads[0].message).toContain('Release held tagged PDF');
      expect(elicitationPayloads[0].requestedSchema.required).toEqual(expect.arrayContaining(['confirmed_by', 'approved']));

      // 2. Live elicitation/create — accept path populates confirmed_by and releases the held PDF.
      elicitationMode = 'accept';
      const acceptedRes = await mcp.rpc('tools/call', {
        name: 'pdf_release_held_tagged_pdf',
        arguments: { report_path: dummyReport, coverage_fingerprint: elig.fingerprint },
      });
      expect(acceptedRes.error).toBeUndefined();
      expect(acceptedRes.result.structuredContent).toEqual(
        expect.objectContaining({ released: true, alreadyReleased: false, confirmedBy: 'Grace Hopper' }),
      );
      expect(existsSync(acceptedRes.result.structuredContent.taggedPdf)).toBe(true);
      expect(elicitationPayloads).toHaveLength(2);

      // 3. Prompt argument completion/complete.
      const promptComp = (await mcp.rpc('completion/complete', {
        ref: { type: 'ref/prompt', name: 'remediate_document' },
        argument: { name: 'goal', value: 'PDF/UA-2' },
      })).result;
      expect(promptComp.completion.values).toEqual(['Remediate for WCAG 2.2 AA and PDF/UA-2 with MathML']);
      expect(promptComp.completion.total).toBe(1);
      expect(promptComp.completion.hasMore).toBe(false);

      const badComp = await mcp.rpc('completion/complete', {
        ref: { type: 'ref/invalid', uri: 'x' },
        argument: { name: 'job_id', value: '' },
      });
      expect(badComp.error?.code).toBe(-32602);

      // 4. Live pdf_finalize_edited_html_start with pdfua_part: 2 -> completion/complete(job_id) -> live alloflow://jobs/{job_id}/status|events|result!
      const finalizeDir = join(scratch, 'finalize-job');
      mkdirSync(finalizeDir, { recursive: true });
      const srcPdfPath = join(finalizeDir, 'wave17-sample.pdf');
      const editedHtmlPath = join(finalizeDir, 'wave17-sample-edited.html');
      const pdfDoc = await PDFLib.PDFDocument.create();
      const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
      const pg = pdfDoc.addPage([612, 792]);
      pg.drawText('Wave 17 Finalize Test', { x: 54, y: 730, size: 18, font });
      pg.drawText('This paragraph confirms live PDF/UA-2 finalization.', { x: 54, y: 695, size: 12, font });
      writeFileSync(srcPdfPath, await pdfDoc.save({ useObjectStreams: false }));
      writeFileSync(
        editedHtmlPath,
        '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Wave 17 Finalize Test</title></head><body><main><h1>Wave 17 Finalize Test</h1><p>This paragraph confirms live PDF/UA-2 finalization.</p></main></body></html>',
        'utf8',
      );

      const startedJob = (await mcp.rpc('tools/call', {
        name: 'pdf_finalize_edited_html_start',
        arguments: {
          file_path: srcPdfPath,
          edited_html_path: editedHtmlPath,
          confirmed_by: 'Ada Lovelace',
          output_dir: finalizeDir,
          validate_ua: false,
          pdfua_part: 2,
        },
      })).result.structuredContent;
      expect(startedJob.jobId).toBeTruthy();

      const jobComp = (await mcp.rpc('completion/complete', {
        ref: { type: 'ref/resource', uri: 'alloflow://jobs/{job_id}/status' },
        argument: { name: 'job_id', value: startedJob.jobId.slice(0, 6) },
      })).result;
      expect(jobComp.completion.values).toContain(startedJob.jobId);

      // Poll live resource alloflow://jobs/{job_id}/status until terminal.
      let statusPayload = null;
      const deadline = Date.now() + 90000;
      while (Date.now() < deadline) {
        const resRead = (await mcp.rpc('resources/read', { uri: `alloflow://jobs/${startedJob.jobId}/status` })).result;
        statusPayload = JSON.parse(resRead.contents[0].text);
        if (statusPayload.status !== 'queued' && statusPayload.status !== 'running') break;
        await new Promise((r) => setTimeout(r, 350));
      }
      expect(statusPayload.status, JSON.stringify(statusPayload)).toBe('completed');

      const eventsRead = (await mcp.rpc('resources/read', { uri: `alloflow://jobs/${startedJob.jobId}/events` })).result;
      const eventsPayload = JSON.parse(eventsRead.contents[0].text);
      expect(eventsPayload.jobId).toBe(startedJob.jobId);
      expect(Array.isArray(eventsPayload.events)).toBe(true);
      expect(eventsPayload.events.length).toBeGreaterThan(0);

      const resultRead = (await mcp.rpc('resources/read', { uri: `alloflow://jobs/${startedJob.jobId}/result` })).result;
      const resultPayload = JSON.parse(resultRead.contents[0].text);
      expect(resultPayload.ok).toBe(true);
      expect(resultPayload.status).toBe('completed');
      const taggedPdfPath = resultPayload.result?.files?.taggedPdf;
      expect(taggedPdfPath && existsSync(taggedPdfPath), JSON.stringify(resultPayload.result)).toBe(true);

      // Verify the PDF produced via MCP pdfua_part: 2 actually carries PDF 2.0 /Version & /Namespace!
      const struct = await inspectPdfUa2Structure(readFileSync(taggedPdfPath));
      expect(struct.version).toBe('/2.0');
      expect(struct.hasPdf2Ssn).toBe(true);
      expect(struct.rootDocHasNs).toBe(true);
    } finally {
      await mcp.close();
    }
  });

  it('completes pdf_remediate_agent_start end-to-end via live MCP sampling/createMessage without manual respond calls', async () => {
    const mcp = spawnBidirectionalMcp();
    const helperDriver = Driver.createDriver({ onLog: () => {} });
    try {
      const init = (await mcp.rpc('initialize', {
        protocolVersion: '2025-06-18',
        capabilities: { sampling: {} },
        clientInfo: { name: 'wave17-sampling-test', version: '1.0' },
      })).result;
      expect(init.capabilities.tools).toBeDefined();
      mcp.notify('notifications/initialized');

      const samplingCalls = [];
      mcp.serverRequestHandlers.set('sampling/createMessage', (params) => {
        samplingCalls.push(params);
        const firstMsg = params && Array.isArray(params.messages) ? params.messages[0] : null;
        const content = firstMsg ? firstMsg.content : '';
        let promptText = '';
        if (typeof content === 'string') promptText = content;
        else if (Array.isArray(content)) promptText = content.filter((b) => b && b.type === 'text').map((b) => b.text).join('\n');
        else if (content && content.type === 'text') promptText = content.text;
        const replyText = helperDriver._selfTestScriptedReply(promptText);
        return {
          role: 'assistant',
          model: 'wave17-mock-sampling',
          content: { type: 'text', text: replyText },
        };
      });

      const samplingDir = join(scratch, 'sampling-run');
      mkdirSync(samplingDir, { recursive: true });
      const pdfPath = join(samplingDir, 'sampling-selftest.pdf');
      writeFileSync(pdfPath, helperDriver._buildSelfTestPdf());

      const started = (await mcp.rpc('tools/call', {
        name: 'pdf_remediate_agent_start',
        arguments: {
          file_path: pdfPath,
          output_dir: samplingDir,
          target_score: 100,
          fix_passes: 0,
          validate_ua: false,
        },
      })).result.structuredContent;
      expect(started.runId).toMatch(/^arun-/);
      expect(started.status).toBe('running');

      // Poll status ONLY (zero remediation_agent_respond calls!); all model answers flow over sampling/createMessage.
      let view;
      const deadline = Date.now() + 120000;
      while (Date.now() < deadline) {
        view = (await mcp.rpc('tools/call', {
          name: 'remediation_agent_requests',
          arguments: { run_id: started.runId, wait_seconds: 5 },
        })).result.structuredContent;
        expect(view.pendingRequests || []).toHaveLength(0);
        if (view.status !== 'running') break;
      }

      expect(view.status, `sampling run failed: ${view?.error} — log: ${JSON.stringify((view?.log || []).slice(-6))}`).toBe('completed');
      expect(samplingCalls.length).toBeGreaterThanOrEqual(5);
      expect(samplingCalls[0].maxTokens).toBe(16384);
      expect(view.result?.files?.accessibleHtml && existsSync(view.result.files.accessibleHtml)).toBe(true);
    } finally {
      await helperDriver.close();
      await mcp.close();
    }
  });
});

describe('Wave 17: XLSX truncation disclosure, ruled-table page cap, and contextual fixButtonLinkLabels', () => {
  it('discloses per-sheet and aggregate row truncation in markdown, warnLog, and truncatedSheets metadata', async () => {
    const { dom, win, pipeline, warnings } = loadDocPipelineInstance({ withSheetJs: true });
    try {
      const XLSX = win.XLSX;
      expect(XLSX && XLSX.version).toBe('0.20.3');
      const wb = XLSX.utils.book_new();
      const smallRows = [['Course', 'Credits'], ['BIO 101', 4], ['CHEM 102', 4]];
      const largeRows = [['Student', 'Score']];
      for (let i = 1; i <= 75; i++) largeRows.push([`Student ${i}`, String(70 + (i % 30))]);
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(smallRows), 'Courses');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(largeRows), 'Grades');
      const b64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });

      const out = await pipeline.convertXlsxToMarkdownTables(b64, { maxRowsPerSheet: 20 });
      expect(out.sheets).toBe(2);
      expect(out.truncated).toBe(true);
      expect(out.truncatedRows).toBe(56); // 76 non-empty rows (header + 75) - 20 = 56
      expect(out.truncatedSheets).toEqual([
        { sheet: 'Grades', totalRows: 76, includedRows: 20, omittedRows: 56 },
      ]);
      expect(out.text).toContain('Sheet "Grades" has 76 non-empty rows; showing first 20 (56 omitted).');
      expect(out.text).toContain('56 additional data row(s) beyond the first 20 per sheet');
      expect(warnings.some((w) => w.includes('[XLSX] Truncated 56 row(s)') && w.includes('Grades (20/76 rows)'))).toBe(true);

      // Non-truncated workbook stays clean.
      const cleanOut = await pipeline.convertXlsxToMarkdownTables(b64, { maxRowsPerSheet: 200 });
      expect(cleanOut.truncated).toBe(false);
      expect(cleanOut.truncatedRows).toBe(0);
      expect(cleanOut.truncatedSheets).toEqual([]);
      expect(cleanOut.text).not.toContain('omitted');
    } finally {
      dom.window.close();
    }
  });

  it('raises the per-page table detection cap from 150 to 250 pages', () => {
    const src = readFileSync(resolve(ROOT, 'remediation_modules/pipeline/02_office_and_pdf_extractors.js'), 'utf8');
    expect(src).toContain('deps.publishSourceTelemetry !== false && p <= 250');
    expect(src).not.toContain('deps.publishSourceTelemetry !== false && p <= 150');
  });

  it('derives contextual WCAG labels in fixButtonLinkLabels while preserving anti-drift fallback behavior', () => {
    const src = readFileSync(resolve(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
    const anchor = 'const fixButtonLinkLabels = ';
    const at = src.indexOf(anchor);
    expect(at).toBeGreaterThan(-1);
    const braceStart = src.indexOf('{', src.indexOf('=>', at));
    let d = 0;
    let end = -1;
    for (let i = braceStart; i < src.length; i++) {
      if (src[i] === '{') d++;
      else if (src[i] === '}') {
        d--;
        if (d === 0) { end = i; break; }
      }
    }
    expect(end).toBeGreaterThan(braceStart);
    const head = src.slice(at + anchor.length, indexOfOrThrow(src, '=>', { from: at, file: 'source' }));
    // eslint-disable-next-line no-new-func
    const fixButtonLinkLabels = new Function('warnLog', `return (${head}=> ${src.slice(braceStart, end + 1)});`)(() => {});

    // Preserved anti-drift contracts:
    expect(fixButtonLinkLabels('<button></button>')).toEqual({ html: '<button aria-label="Button"></button>', fixCount: 1 });
    expect(fixButtonLinkLabels('<a href="mailto:x@y.com"></a>').html).toContain('aria-label="Email x@y.com"');
    expect(fixButtonLinkLabels('<a href="tel:+15551234"></a>').html).toContain('aria-label="Phone +15551234"');
    expect(fixButtonLinkLabels('<button><img alt="Go"></button>').fixCount).toBe(0);

    // Contextual upgrades:
    expect(fixButtonLinkLabels('<a href="#course-schedule"></a>').html).toContain('aria-label="Jump to course schedule"');
    expect(fixButtonLinkLabels('<a href="https://www.example.edu/files/syllabus_2026.pdf"></a>').html)
      .toContain('aria-label="Link to example.edu — syllabus 2026 (PDF)"');
    expect(fixButtonLinkLabels('<a href="/docs/annual-report.html"></a>').html)
      .toContain('aria-label="Link to annual report"');
    expect(fixButtonLinkLabels('<button data-action="close-modal"><svg></svg></button>').html)
      .toContain('aria-label="Close modal"');
    expect(fixButtonLinkLabels('<button name="download_csv"></button>').html)
      .toContain('aria-label="Download csv"');

    // Escapes quotes safely so attributes cannot break out.
    const quoted = fixButtonLinkLabels('<a href="https://example.org/test%22inject"></a>');
    expect(quoted.fixCount).toBe(1);
    expect(quoted.html).toContain('&quot;');
    expect(quoted.html).not.toContain('aria-label="Link to example.org — test"inject"');
  });
});
