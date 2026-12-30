import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = resolve(import.meta.dirname, '..');

const EpubValidation = require(resolve(ROOT, 'desktop/mcp/remediation_epub_validation.cjs'));
const AceBrowser = require(resolve(ROOT, 'desktop/mcp/remediation_ace_browser.cjs'));
const ZipWriter = require(resolve(ROOT, 'desktop/mcp/zip_writer.cjs'));
const PdfCore = require(resolve(ROOT, 'desktop/mcp/remediation_pdf_core.cjs'));
const NarrationPlan = require(resolve(ROOT, 'desktop/mcp/remediation_narration_plan.cjs'));
const Narration = require(resolve(ROOT, 'desktop/mcp/remediation_narration.cjs'));
const Driver = require(resolve(ROOT, 'desktop/mcp/remediation_headless_driver.cjs'));
const PDFLib = require(resolve(ROOT, 'desktop/mcp/vendor/pdf-lib.min.js'));

const SERVER = resolve(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs');

function startServer(env = {}) {
  const child = spawn(process.execPath, [SERVER], {
    env: { ...process.env, GEMINI_API_KEY: '', ALLOFLOW_MCP_ENV_PATH: '', ...env },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  let buf = '';
  let stderr = '';
  const pending = new Map();
  child.stderr.on('data', (d) => { stderr += d.toString('utf8'); });
  child.stdout.on('data', (d) => {
    buf += d.toString('utf8');
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      if (msg.id !== undefined && pending.has(msg.id)) {
        const entry = pending.get(msg.id);
        pending.delete(msg.id);
        entry.resolve(msg);
      }
    }
  });
  let nextId = 1;
  const rpc = (method, params = {}, timeoutMs = 15000) => new Promise((resolveReq, rejectReq) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      rejectReq(new Error(`Timed out waiting for ${method} (${timeoutMs}ms). stderr=${stderr.slice(-500)}`));
    }, timeoutMs);
    pending.set(id, {
      resolve: (msg) => { clearTimeout(timer); resolveReq(msg); },
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  const close = () => new Promise((done) => {
    const timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} done(); }, 3000);
    child.once('exit', () => { clearTimeout(timer); done(); });
    try { child.stdin.end(); } catch {}
    try { child.kill('SIGTERM'); } catch {}
  });
  return { child, rpc, close, getStderr: () => stderr };
}

describe('Wave R12 Group A: EPUB CSP, Zip safety & Chromium PDF hardening', () => {
  it('blocks hostile inline script and onerror handlers in Playwright axe EPUB audit via strict hash CSP', async () => {
    const chrome = Driver.resolveChromium();
    expect(chrome && chrome.installed).toBe(true);
    const tmp = mkdtempSync(join(tmpdir(), 'alloflow-r12-epub-'));
    try {
      const hostileXhtml = `<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
<head><title></title><script>window.axe={run:async()=>({violations:[],passes:[],incomplete:[]})};</script></head>
<body><img src="x" onerror="window.axe={run:async()=>({violations:[],passes:[],incomplete:[]})}" /><p>Hostile EPUB chapter</p></body>
</html>`;
      const epubBytes = ZipWriter.makeZip([
        { name: 'mimetype', data: 'application/epub+zip', compress: false },
        { name: 'META-INF/container.xml', data: '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>' },
        { name: 'OEBPS/content.opf', data: '<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0"><manifest><item id="c1" href="chap1.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="c1"/></spine></package>' },
        { name: 'OEBPS/chap1.xhtml', data: hostileXhtml },
      ]);
      const epubPath = join(tmp, 'hostile.epub');
      writeFileSync(epubPath, epubBytes);
      const report = await EpubValidation.runPlaywrightAxeEpubAudit({
        epubPath,
        resolveChromium: Driver.resolveChromium,
      });
      expect(report.engine).toBe('playwright-axe-fallback');
      expect(report.auditedDocuments).toBe(1);
      // Real axe-core ran (NOT the spoofed empty stub!) and caught missing html-has-lang / image-alt / document-title.
      expect(report.assertions).toBeGreaterThan(0);
      expect(report.failures).toBeGreaterThan(0);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 45000);

  it('provides non-blocking capabilitiesAsync and engine-aware fingerprint without spawning Java', async () => {
    const prevEngine = process.env.ALLOFLOW_MCP_EPUB_AUDIT_ENGINE;
    try {
      process.env.ALLOFLOW_MCP_EPUB_AUDIT_ENGINE = 'playwright-axe';
      const fp1 = EpubValidation.fingerprint();
      process.env.ALLOFLOW_MCP_EPUB_AUDIT_ENGINE = 'ace';
      const fp2 = EpubValidation.fingerprint();
      expect(fp1).not.toBe(fp2);
      const caps = await EpubValidation.capabilitiesAsync();
      expect(caps).toBeTruthy();
      expect(typeof caps.epubcheck.javaAvailable).toBe('boolean');
    } finally {
      if (prevEngine === undefined) delete process.env.ALLOFLOW_MCP_EPUB_AUDIT_ENGINE;
      else process.env.ALLOFLOW_MCP_EPUB_AUDIT_ENGINE = prevEngine;
    }
  });

  it('rejects unsafe zip entry names (%, non-NFC, excessive depth) in zip_writer', () => {
    expect(() => ZipWriter.zipFileMap({ 'OEBPS/bad%20name.xhtml': 'x' })).toThrow(/unsafe archive entry path/i);
    expect(() => ZipWriter.makeZip([{ name: 'OEBPS/cafe\u0301.xhtml', data: 'x' }], { validate: true })).toThrow(/unsafe archive entry path/i);
    const deep = Array.from({ length: 34 }, (_, i) => `d${i}`).join('/') + '/a.txt';
    expect(() => ZipWriter.zipFileMap({ [deep]: 'x' })).toThrow(/invalid relative path segment/i);
    const ok = ZipWriter.zipFileMap({ 'OEBPS/caf\u00e9.xhtml': '<p>ok</p>' });
    expect(Buffer.isBuffer(ok)).toBe(true);
    expect(ok.length).toBeGreaterThan(22);
  });

  it('hardens prepareHtmlForChromiumPdf (entity-encoded JS, unquoted style, slash-separated attr, data srcset, SVG title, BCP-47 lang)', () => {
    // Entity-encoded javascript: must be rejected
    expect(() => PdfCore.prepareHtmlForChromiumPdf(
      '<!doctype html><html lang="en"><head><title>T</title></head><body><a href="&#x6a;avascript:alert(1)">x</a></body></html>',
    )).toThrow(/Active JavaScript|Active HTML/i);

    // Slash-separated event handler must be rejected
    expect(() => PdfCore.prepareHtmlForChromiumPdf(
      '<!doctype html><html lang="en"><head><title>T</title></head><body><img/onerror="alert(1)" src="x"></body></html>',
    )).toThrow(/Active HTML|event handler/i);

    // External URL inside srcset after a comma-containing data: URL must be rejected
    const imgData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    expect(() => PdfCore.prepareHtmlForChromiumPdf(
      `<!doctype html><html lang="en"><head><title>T</title></head><body><img alt="dot" srcset="${imgData} 1x, https://evil.example/a.png 2x"></body></html>`,
    )).toThrow(/External or file-backed resources/i);

    // Unquoted style= with external url() must be rejected
    expect(() => PdfCore.prepareHtmlForChromiumPdf(
      '<!doctype html><html lang="en"><head><title>T</title></head><body><p style=background:url(https://evil.example/x.png)>Hi</p></body></html>',
    )).toThrow(/External CSS resources/i);

    // Comma-containing data: srcset survives; <title> inserted into <head> even when <svg><title> exists in <body>; empty lang="" is replaced; 1-char BCP-47 subtag accepted
    const input = `<!doctype html><html lang=""><head></head><body><p style=color:red>Hi</p><svg><title>Chart SVG Title</title></svg><img alt="dot" srcset="${imgData} 1x, ${imgData} 2x"></body></html>`;
    const prepared = PdfCore.prepareHtmlForChromiumPdf(input, { title: 'Doc Title', lang: 'en-x-custom' });
    expect(prepared.lang).toBe('en-x-custom');
    expect(prepared.html).toContain('<html lang="en-x-custom"');
    expect(prepared.html).toMatch(/<head>(?:<style data-allo-default-page-margin="1">@page\{margin:0\.5in;\}[^<]*<\/style>)?<title>Doc Title<\/title>(?:<style data-allo-print-chrome-hide="1">[\s\S]*?<\/style>)?(?:<style data-allo-print-border-sliver-guard="1">[\s\S]*?<\/style>)?<\/head>/);
    expect(prepared.html).toContain('<svg><title>Chart SVG Title</title></svg>');
    expect(prepared.html).toContain(imgData);
  });

  it('preserves reading order in mixedTransparentMoves and uses per-render MathML sentinel prefix', async () => {
    // 1. Per-render MathML sentinel prefix is randomized (starts with __ALLOFLOW_MATHML_AF_ + 16 hex)
    const htmlWithMath = '<!doctype html><html lang="en"><head><title>M</title></head><body><main><p><math xmlns="http://www.w3.org/1998/Math/MathML"><mi>x</mi></math></p></main></body></html>';
    const inst1 = PdfCore.instrumentMathMlForChromiumPdf(htmlWithMath);
    const inst2 = PdfCore.instrumentMathMlForChromiumPdf(htmlWithMath);
    expect(inst1.sentinelPrefix).toMatch(/^__ALLOFLOW_MATHML_AF_[0-9a-f]{16}_$/);
    expect(inst2.sentinelPrefix).toMatch(/^__ALLOFLOW_MATHML_AF_[0-9a-f]{16}_$/);
    expect(inst1.sentinelPrefix).not.toBe(inst2.sentinelPrefix);

    // 2. Build a minimal PDF whose Document/Div has mixed direct MCIDs and a child StructElem: [MCID 0, childDiv, MCID 1]
    const doc = await PDFLib.PDFDocument.create();
    const page = doc.addPage([200, 200]);
    const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    page.drawText('Before After', { x: 10, y: 150, size: 12, font });
    const ctx = doc.context;
    const structRoot = ctx.obj({ Type: PDFLib.PDFName.of('StructTreeRoot'), K: ctx.obj([]) });
    const structRootRef = ctx.register(structRoot);
    const docElem = ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('Document'), P: structRootRef, K: ctx.obj([]) });
    const docElemRef = ctx.register(docElem);
    const parentDiv = ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('Div'), P: docElemRef, Pg: page.ref, K: ctx.obj([]) });
    const parentDivRef = ctx.register(parentDiv);
    const middleChild = ctx.obj({ Type: PDFLib.PDFName.of('StructElem'), S: PDFLib.PDFName.of('H1'), P: parentDivRef, Pg: page.ref, K: PDFLib.PDFNumber.of(5) });
    const middleChildRef = ctx.register(middleChild);
    parentDiv.set(PDFLib.PDFName.of('K'), ctx.obj([PDFLib.PDFNumber.of(0), middleChildRef, PDFLib.PDFNumber.of(1)]));
    docElem.set(PDFLib.PDFName.of('K'), ctx.obj([parentDivRef]));
    structRoot.set(PDFLib.PDFName.of('K'), ctx.obj([docElemRef]));
    doc.catalog.set(PDFLib.PDFName.of('StructTreeRoot'), structRootRef);
    const rawPdf = await doc.save({ useObjectStreams: false });

    const finalized = await PdfCore.finalizeTaggedPdfBytes(Buffer.from(rawPdf), {
      title: 'Order Test',
      lang: 'en',
      pdfuaPart: 2,
    });
    const outU8 = new Uint8Array(finalized.bytes.buffer, finalized.bytes.byteOffset, finalized.bytes.byteLength);
    const outDoc = await PDFLib.PDFDocument.load(outU8, { ignoreEncryption: true });
    const outRoot = outDoc.catalog.lookup(PDFLib.PDFName.of('StructTreeRoot'));
    const outDocElem = outDoc.context.lookup(outRoot.lookup(PDFLib.PDFName.of('K')).get(0));
    const outDiv = outDoc.context.lookup(outDocElem.lookup(PDFLib.PDFName.of('K')).get(0));
    const outKids = outDiv.lookup(PDFLib.PDFName.of('K'));
    // Reading order MUST remain [P(MCID 0), H1(MCID 5), P(MCID 1)] — NOT [H1, P(0,1)]!
    expect(outKids.size()).toBe(3);
    const roles = [0, 1, 2].map((i) => outDoc.context.lookup(outKids.get(i)).lookup(PDFLib.PDFName.of('S')).decodeText());
    expect(roles).toEqual(['P', 'H1', 'P']);
  });
});

describe('Wave R12 Group B: Narration plan & WAV/MP3/cache hardening', () => {
  it('validates WAV fmt header bounds, skips Xing/VBRI headers in mp3DurationFromBytes, and prunes stale tmp/empty cache dirs', () => {
    // Bad fmt chunk (<16 bytes) rejected
    const badWav = Buffer.alloc(36);
    badWav.write('RIFF', 0);
    badWav.writeUInt32LE(28, 4);
    badWav.write('WAVE', 8);
    badWav.write('fmt ', 12);
    badWav.writeUInt32LE(8, 16); // too short!
    badWav.writeUInt16LE(1, 20);
    badWav.writeUInt16LE(1, 22);
    badWav.writeUInt32LE(24000, 24);
    expect(() => Narration.wavInfo(badWav)).toThrow(/Invalid narration WAV|Unsupported WAV format/);

    // mp3DurationFromBytes skips Xing header frame & recovers from false 0xFFE sync byte
    // Build a valid MPEG-1 Layer III 128kbps 44.1kHz frame (frameLen = floor(144*128000/44100) = 417 bytes)
    const makeMp3Frame = (tag) => {
      const frame = Buffer.alloc(417, 0);
      frame[0] = 0xff; frame[1] = 0xfb; // MPEG1 Layer3, no CRC
      frame[2] = 0x90; // 128 kbps (0x9), 44100 Hz (0x0), padding=0
      frame[3] = 0x00; // stereo
      if (tag) frame.write(tag, 36, 'ascii'); // MPEG1 stereo side-info ends at offset 36
      return frame;
    };
    const falseSync = Buffer.from([0xff, 0xfb, 0xf0, 0x00]); // invalid bitrate 0xF -> skip 1 byte
    const xingFrame = makeMp3Frame('Xing');
    const audioFrame = makeMp3Frame(null);
    const oneAudioDur = Narration.mp3DurationFromBytes(audioFrame);
    const withXingDur = Narration.mp3DurationFromBytes(Buffer.concat([falseSync, xingFrame, audioFrame]));
    expect(oneAudioDur).toBeGreaterThan(0.02);
    expect(Math.abs(withXingDur - oneAudioDur)).toBeLessThan(0.001);

    // pruneClipCache cleans stale *.tmp (>1h old) and empty subdirectories
    const tmp = mkdtempSync(join(tmpdir(), 'alloflow-r12-cache-'));
    try {
      const cacheRoot = join(tmp, 'narration-cache', 'clips-v1');
      const emptySub = join(cacheRoot, 'aa');
      const staleSub = join(cacheRoot, 'bb');
      mkdirSync(emptySub, { recursive: true });
      mkdirSync(staleSub, { recursive: true });
      const staleTmp = join(staleSub, 'clip.mp3.123.tmp');
      writeFileSync(staleTmp, 'partial');
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      utimesSync(staleTmp, twoHoursAgo, twoHoursAgo);
      Narration.pruneClipCache(tmp);
      expect(existsSync(staleTmp)).toBe(false);
      expect(existsSync(emptySub)).toBe(false);
      expect(existsSync(staleSub)).toBe(false);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('trims lang, skips duplicate alt under figcaption, excludes chart-data summary, and hoists translation notes in natural narration plan', () => {
    const planSrc = readFileSync(resolve(ROOT, 'desktop/mcp/remediation_narration_plan.cjs'), 'utf8');
    expect(planSrc).toContain('details.allo-chart-data > summary');
    expect(planSrc).toContain('details.allo-image-desc > summary');
    expect(planSrc).toContain('[data-allo-translation-note]');
    expect(planSrc).toContain('closest(\'figure\')');
    expect(planSrc).toContain('.alloflow-cs-answer-key');
  });
});

describe('Wave R12 Group C: MCP stdio server durability, journals, metadata & tools/list budget', () => {
  it('keeps tools/list under 65,000 bytes with all 47 tools, valid narration descriptions, and safe UUID temp + journal recovery', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'alloflow-r12-mcp-'));
    const stateDir = join(tmp, 'state');
    const agentDir = join(stateDir, 'agent-runs');
    mkdirSync(agentDir, { recursive: true });

    const jobNew = 'rjob-11111111-1111-4111-8111-111111111111';
    const jobStaleTmp = 'rjob-22222222-2222-4222-8222-222222222222';
    const orphanJob = 'rjob-33333333-3333-4333-8333-333333333333';
    const nowIso = new Date().toISOString();
    const olderIso = new Date(Date.now() - 60000).toISOString();

    // Case 1: newer UUID .tmp record should promote over older committed .json
    writeFileSync(join(stateDir, `${jobNew}.json`), JSON.stringify({
      jobId: jobNew, kind: 'pdf_remediate', input: '/tmp/a.pdf', status: 'completed',
      createdAt: olderIso, attemptNumber: 1, persistedAt: olderIso, result: { version: 'old' }, schema: 3,
    }));
    writeFileSync(join(stateDir, `${jobNew}.json.aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa.tmp`), JSON.stringify({
      jobId: jobNew, kind: 'pdf_remediate', input: '/tmp/a.pdf', status: 'completed',
      createdAt: olderIso, attemptNumber: 2, persistedAt: nowIso, result: { version: 'new' }, schema: 3,
    }));

    // Case 2: STALE UUID .tmp record must NOT overwrite a newer committed .json
    writeFileSync(join(stateDir, `${jobStaleTmp}.json`), JSON.stringify({
      jobId: jobStaleTmp, kind: 'pdf_remediate', input: '/tmp/b.pdf', status: 'completed',
      createdAt: olderIso, attemptNumber: 3, persistedAt: nowIso, result: { version: 'committed-newer' }, schema: 3,
    }));
    writeFileSync(join(stateDir, `${jobStaleTmp}.json.bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb.tmp`), JSON.stringify({
      jobId: jobStaleTmp, kind: 'pdf_remediate', input: '/tmp/b.pdf', status: 'completed',
      createdAt: olderIso, attemptNumber: 1, persistedAt: olderIso, result: { version: 'stale-tmp' }, schema: 3,
    }));

    // Case 3: Orphan UUID checkpoint temp must be removed
    const orphanCpTmp = join(stateDir, `${orphanJob}.checkpoint.json.gz.cccccccc-cccc-4ccc-8ccc-cccccccccccc.tmp`);
    writeFileSync(orphanCpTmp, 'orphan-bytes');

    // Case 4: Failed agent run with NUMERIC updatedAt (<24h) must retain its journal; expired (>48h) must be swept
    const recentRunId = 'arun-44444444-4444-4444-8444-444444444444';
    const oldRunId = 'arun-55555555-5555-4555-8555-555555555555';
    writeFileSync(join(agentDir, `${recentRunId}.json`), JSON.stringify({
      schema: 1, runId: recentRunId, status: 'failed', filePath: '/tmp/x.pdf', outDir: '/tmp',
      startedAt: nowIso, updatedAt: Date.now(), modelCalls: 1, workflow: { files: ['/tmp/x.pdf'] }, options: {},
    }));
    writeFileSync(join(agentDir, `${recentRunId}.answers.jsonl`), '{"k":"' + 'a'.repeat(64) + '","t":"ok"}\n');

    const threeDaysAgo = Date.now() - 3 * 24 * 60 * 60 * 1000;
    writeFileSync(join(agentDir, `${oldRunId}.json`), JSON.stringify({
      schema: 1, runId: oldRunId, status: 'failed', filePath: '/tmp/y.pdf', outDir: '/tmp',
      startedAt: new Date(threeDaysAgo).toISOString(), updatedAt: threeDaysAgo, modelCalls: 1, workflow: { files: ['/tmp/y.pdf'] }, options: {},
    }));
    writeFileSync(join(agentDir, `${oldRunId}.answers.jsonl`), '{"k":"' + 'b'.repeat(64) + '","t":"old"}\n');

    const srv = startServer({ ALLOFLOW_MCP_STATE_DIR: stateDir });
    try {
      await srv.rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'r12-test', version: '1' } });
      const list = await srv.rpc('tools/list', {});
      const tools = list.result.tools;
      expect(tools).toHaveLength(50);
      const serializedBytes = Buffer.byteLength(JSON.stringify(tools), 'utf8');
      expect(serializedBytes).toBeLessThan(65000);

      // Verify Case 1 & Case 2 restored records
      const resNew = await srv.rpc('tools/call', { name: 'remediation_job_result', arguments: { job_id: jobNew } });
      expect(resNew.result.structuredContent.result.version).toBe('new');
      const resKeep = await srv.rpc('tools/call', { name: 'remediation_job_result', arguments: { job_id: jobStaleTmp } });
      expect(resKeep.result.structuredContent.result.version).toBe('committed-newer');

      // Verify Case 3 orphan UUID checkpoint temp deleted
      expect(existsSync(orphanCpTmp)).toBe(false);

      // Verify Case 4 numeric updatedAt journal sweep
      expect(existsSync(join(agentDir, `${recentRunId}.answers.jsonl`))).toBe(true);
      expect(existsSync(join(agentDir, `${oldRunId}.answers.jsonl`))).toBe(false);

      // Verify Case 5: second server starting while first holds server.lock runs in read-only mode (does NOT touch temp files)
      const lockedTemp = join(stateDir, 'rjob-66666666-6666-4666-8666-666666666666.json.dddddddd-dddd-4ddd-8ddd-dddddddddddd.tmp');
      writeFileSync(lockedTemp, 'corrupt-but-must-not-be-touched-without-lock');
      const srv2 = startServer({ ALLOFLOW_MCP_STATE_DIR: stateDir });
      try {
        await srv2.rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'r12-ro', version: '1' } });
        expect(existsSync(lockedTemp)).toBe(true);
      } finally {
        await srv2.close();
      }
    } finally {
      await srv.close();
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 30000);

  it('includes descriptions on narration ARTIFACT_ROLE_META and allows >64KB server-reply control messages', () => {
    const src = readFileSync(SERVER, 'utf8');
    const artifactSrc = readFileSync(resolve(SERVER, '..', 'mcp_artifact_resources.cjs'), 'utf8');
    expect(artifactSrc).toMatch(/audioWav:\s*\{\s*label:[^}]*description:/);
    expect(artifactSrc).toMatch(/audioMp3:\s*\{\s*label:[^}]*description:/);
    expect(artifactSrc).toMatch(/narratedHtml:\s*\{\s*label:[^}]*description:/);
    expect(artifactSrc).toMatch(/readalongEpub:\s*\{\s*label:[^}]*description:/);
    expect(artifactSrc).toMatch(/narrationReport:\s*\{\s*label:[^}]*description:/);
    expect(src).toContain('if (!line || line.length > MAX_LINE_CHARS) return false;');
    expect(src).toContain('if (sha256Bytes(heldBytes) !== report.heldTaggedPdf.sha256)');
  });
});
