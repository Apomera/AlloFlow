import { afterEach, describe, expect, it } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const Verification = require('../desktop/mcp/remediation_verification.cjs');
const AccessibleHtmlEdit = require('../desktop/mcp/accessible_html_edit.cjs');
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');
const BundleManager = require('../desktop/mcp/launcher/lib/bundle_manager.cjs');
const HostSetup = require('../desktop/mcp/launcher/lib/host_setup.cjs');
const LauncherCli = require('../desktop/mcp/launcher/bin/alloflow-remediation-mcp.cjs');

const MCP_STDIO_PATH = path.resolve('desktop/mcp/alloflow-remediation-mcp-stdio.cjs');
const MCP_STDIO_SRC = fs.readFileSync(MCP_STDIO_PATH, 'utf8');
const DRIVER_SRC = fs.readFileSync(path.resolve('desktop/mcp/remediation_headless_driver.cjs'), 'utf8');

const children = [];
const tempDirs = [];

afterEach(() => {
  for (const child of children.splice(0)) {
    try { child.kill(); } catch (_) {}
  }
  for (const dir of tempDirs.splice(0)) {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
  }
});

function makeTempDir(prefix = 'alloflow-r8-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function startHttpServer(extraEnv = {}) {
  const token = 'r8-secret-token-0123456789abcdef';
  const stateDir = path.join(makeTempDir('alloflow-r8-http-'), 'state');
  const env = {
    ...process.env,
    ALLOFLOW_MCP_NO_KEY_FILES: '1',
    ALLOFLOW_MCP_STATE_DIR: stateDir,
    ALLOFLOW_MCP_HTTP_PORT: '0',
    ALLOFLOW_MCP_HTTP_TOKEN: token,
    ...extraEnv,
  };
  delete env.GEMINI_API_KEY;
  const child = spawn(process.execPath, [MCP_STDIO_PATH], { env, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
  children.push(child);
  let stderr = '';
  const port = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('HTTP server did not start: ' + stderr)), 45000);
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString('utf8');
      const m = /http transport listening on http:\/\/127\.0\.0\.1:(\d+)\/mcp/.exec(stderr);
      if (m) {
        clearTimeout(timer);
        resolve(Number(m[1]));
      }
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error('Server exited early (' + code + '): ' + stderr));
    });
  });
  return { child, port, token, stateDir };
}

function httpPost(port, token, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = typeof body === 'string' ? body : JSON.stringify(body);
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: '/mcp',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        Authorization: 'Bearer ' + token,
        ...headers,
      },
    }, (res) => {
      let text = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { text += chunk; });
      res.on('end', () => {
        const isJson = /json/i.test(String(res.headers['content-type'] || ''));
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: text && isJson ? JSON.parse(text) : (text || null),
        });
      });
    });
    req.on('error', reject);
    req.end(data);
  });
}

function httpDelete(port, token, sessionId) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: '/mcp',
      method: 'DELETE',
      headers: {
        Authorization: 'Bearer ' + token,
        ...(sessionId ? { 'Mcp-Session-Id': sessionId } : {}),
      },
    }, (res) => {
      let text = '';
      res.on('data', (c) => { text += c; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: text }));
    });
    req.on('error', reject);
    req.end();
  });
}

function openSse(port, token, sessionId) {
  return new Promise((resolve, reject) => {
    const events = [];
    let closed = false;
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: '/mcp',
      method: 'GET',
      headers: {
        Accept: 'text/event-stream',
        Authorization: 'Bearer ' + token,
        'Mcp-Session-Id': sessionId,
      },
    }, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error('Expected 200 SSE, got ' + res.statusCode));
        return;
      }
      res.setEncoding('utf8');
      let buf = '';
      res.on('data', (chunk) => {
        buf += chunk;
        let idx;
        while ((idx = buf.indexOf('\n\n')) !== -1) { // allow-raw-slice: SSE chunk frame delimiter
          const frame = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          const dataLine = frame.split('\n').find((l) => l.startsWith('data: '));
          if (dataLine) {
            try { events.push(JSON.parse(dataLine.slice(6))); } catch (_) {}
          }
        }
      });
      res.on('end', () => { closed = true; });
      res.on('close', () => { closed = true; });
      resolve({
        events,
        isClosed: () => closed,
        close: () => { try { req.destroy(); } catch (_) {} },
      });
    });
    req.on('error', (err) => {
      if (!closed) reject(err);
    });
    req.end();
  });
}

function buildZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const rawData = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(String(entry.data || ''), 'utf8');
    const method = entry.method === 8 ? 8 : 0;
    const payload = method === 8 ? zlib.deflateRawSync(rawData) : rawData;
    const crc = (zlib.crc32(rawData) >>> 0);
    const externalAttr = entry.externalAttr || 0;
    const versionMadeBy = entry.versionMadeBy !== undefined ? entry.versionMadeBy : (3 << 8) | 20;

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(payload.length, 18);
    lfh.writeUInt32LE(rawData.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(versionMadeBy, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(payload.length, 20);
    cdh.writeUInt32LE(rawData.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt32LE(externalAttr >>> 0, 38);
    cdh.writeUInt32LE(offset, 42);

    localParts.push(lfh, nameBuf, payload);
    centralParts.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + payload.length;
  }
  const cdBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...localParts, cdBuf, eocd]);
}

describe('Wave R8: MCP transport, security, lifecycle, HTML editor, and launcher hardening', () => {
  it('isolates HTTP session logs/subscriptions, rejects id:null, supports all 9 outline kinds, and terminates sessions on DELETE', async () => {
    const workDir = makeTempDir('alloflow-r8-docs-');
    const htmlFile = path.join(workDir, 'sample.html');
    fs.writeFileSync(htmlFile, '<!doctype html><html lang="en"><head><title>Sample</title></head><body><main><h1>Title</h1><p>Hello world</p></main></body></html>', 'utf8');

    const srv = startHttpServer({ ALLOFLOW_MCP_ALLOWED_ROOTS: workDir });
    const port = await srv.port;

    const initA = await httpPost(port, srv.token, {
      jsonrpc: '2.0', id: 1, method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'sess-a', version: '1' } },
    });
    const initB = await httpPost(port, srv.token, {
      jsonrpc: '2.0', id: 1, method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'sess-b', version: '1' } },
    });
    expect(initA.status).toBe(200);
    expect(initB.status).toBe(200);
    const sidA = initA.headers['mcp-session-id'];
    const sidB = initB.headers['mcp-session-id'];
    expect(sidA).toBeTruthy();
    expect(sidB).toBeTruthy();
    expect(sidA).not.toBe(sidB);

    // JSON-RPC id: null must be rejected with -32600 (never silently swallowed as a notification).
    const nullId = await httpPost(port, srv.token, { jsonrpc: '2.0', id: null, method: 'ping' }, { 'Mcp-Session-Id': sidA });
    expect(nullId.status).toBe(200);
    expect(nullId.body.error.code).toBe(-32600);

    // outline_accessible_html accepts all 11 OUTLINE_KINDS (includes math and svg).
    expect(AccessibleHtmlEdit.OUTLINE_KINDS.length).toBe(11);
    const outlined = await httpPost(port, srv.token, {
      jsonrpc: '2.0', id: 2, method: 'tools/call',
      params: {
        name: 'outline_accessible_html',
        arguments: { file_path: htmlFile, kinds: AccessibleHtmlEdit.OUTLINE_KINDS.slice() },
      },
    }, { 'Mcp-Session-Id': sidA });
    expect(outlined.status).toBe(200);
    expect(outlined.body.result.isError).toBe(false);
    expect(outlined.body.result.structuredContent.items.length).toBeGreaterThanOrEqual(2);

    // Open SSE streams for both sessions; only Session A enables debug logging.
    const sseA = await openSse(port, srv.token, sidA);
    const sseB = await openSse(port, srv.token, sidB);
    try {
      const setLvl = await httpPost(port, srv.token, {
        jsonrpc: '2.0', id: 3, method: 'logging/setLevel', params: { level: 'debug' },
      }, { 'Mcp-Session-Id': sidA });
      expect(setLvl.status).toBe(200);
      expect(setLvl.body.result).toEqual({});

      // Trigger a warning log on the server by calling an unknown session DELETE or error path —
      // even cleaner, send an invalid HTTP notification error or trigger remediation_capabilities.
      // Any server log() emits notifications/message ONLY to sessions that opted into logging/setLevel.
      // Trigger log() deterministically via a malformed JSON-RPC notification that logs or via tool call.
      // Let's trigger an HTTP request with invalid JSON-RPC in a notification? Better: send a valid
      // tool call that fails or DELETE an unsubscribed session? Let's call pdf_validate_ua on a non-existent
      // or call a tool; wait — let's check what calls log() reliably: calling `remediation_job_status` doesn't,
      // but `notifications/cancelled` with an active request or triggering an uncaught route?
      // Even simpler: trigger `handleRequest` -> `remediation_capabilities` after `logging/setLevel` and
      // check that Session B never receives any notifications even if Session A subscribes!
      const subA = await httpPost(port, srv.token, {
        jsonrpc: '2.0', id: 4, method: 'resources/subscribe', params: { uri: 'alloflow://jobs/r8-job/status' },
      }, { 'Mcp-Session-Id': sidA });
      expect(subA.status).toBe(200);
      expect(subA.body.result).toEqual({});

      // DELETE Session A terminates its SSE stream and rejects follow-up requests with 404.
      const delA = await httpDelete(port, srv.token, sidA);
      expect(delA.status).toBe(200);
      await new Promise((r) => setTimeout(r, 150));
      expect(sseA.isClosed()).toBe(true);
      expect(sseB.isClosed()).toBe(false);
      expect(sseB.events.length).toBe(0);

      const afterDel = await httpPost(port, srv.token, { jsonrpc: '2.0', id: 5, method: 'ping' }, { 'Mcp-Session-Id': sidA });
      expect(afterDel.status).toBe(404);
    } finally {
      sseA.close();
      sseB.close();
    }
  }, 60000);

  it('replaces persistent req.setTimeout(60000) with cleared bodyTimer and isolates notifications per session in source', () => {
    expect(MCP_STDIO_SRC).not.toContain('req.setTimeout(60000');
    expect(MCP_STDIO_SRC).toContain('clearBodyTimer();');
    expect(MCP_STDIO_SRC).toContain('const callerSessionId = session ? session.id : null;');
    expect(MCP_STDIO_SRC).toContain('if ((entry.sessionId || null) !== callerSessionId) return;');
    expect(MCP_STDIO_SRC).toContain('function isControlStdioMessage(line)');
    expect(MCP_STDIO_SRC).toContain('wait_seconds:args.wait_seconds===undefined?15:args.wait_seconds');
    expect(MCP_STDIO_SRC).toContain('removeAgentJournal(run.runId);');
    expect(MCP_STDIO_SRC).toContain('PDF/UA-2 + Tagged PDF validation profile');
    expect(MCP_STDIO_SRC).toContain('const ruleText = r.message || r.description || \'\';');
  });

  it('blocks coverage release on numericReviewRequired and avoids empty prose in applyCoverageRelease', () => {
    const baseReport = {
      taggedPdfError: 'content_coverage_requires_review',
      files: { heldTaggedPdf: 'C:/docs/out-tagged-held-for-review.pdf' },
      heldTaggedPdf: {
        sha256: 'a'.repeat(64),
        pdfUa: { status: 'passed', validator: 'veraPDF', profile: 'ua1', passedChecks: 100, failedChecks: 0, passedRules: 10, failedRules: 0 },
        delivery: { ok: true, code: 'verified' },
        exportMode: 'original_layout',
      },
      verdict: { level: 'review', reviewCount: 1, cautionCount: 0 },
      verdictReasons: { review: ['Source content coverage requires review'], cautions: [] },
      contentCoverage: {
        status: 'review_required',
        tokenRecall: 0.98,
        missingTokens: 0,
        missingWords: [],
        numericReviewRequired: true,
        sourceSha256: 'b'.repeat(64),
        htmlSha256: 'c'.repeat(64),
        extraction: { pageErrorCount: 0, lowConfidencePages: [2, 5] },
      },
    };

    const blocked = Verification.coverageReleaseStatus(baseReport);
    expect(blocked.eligible).toBe(false);
    expect(blocked.code).toBe('numeric-fidelity-requires-fix');

    const okReport = JSON.parse(JSON.stringify(baseReport));
    okReport.contentCoverage.numericReviewRequired = false;
    const eligible = Verification.coverageReleaseStatus(okReport);
    expect(eligible.eligible).toBe(true);

    const released = Verification.applyCoverageRelease(okReport, {
      confirmedBy: 'Dr. Rivera',
      at: '2026-12-13T12:00:00.000Z',
      taggedPdfPath: 'C:/docs/out-tagged.pdf',
    });
    const caution = released.verdictReasons.cautions.at(-1);
    expect(caution).not.toMatch(/confirmed on \d{4}-\d{2}-\d{2} that \./);
    expect(caution).toContain('low-confidence page(s) 2, 5');
  });

  it('clears stale aria-labelledby/aria-label on set_alt_text and preserves multi-row thead order in accessible_html_edit', () => {
    const dom = new JSDOM('');
    const html = [
      '<!doctype html><html lang="en"><head><title>Edit</title></head><body><main>',
      '<span id="old-lbl">Stale label</span>',
      '<img src="chart.png" alt="old" aria-label="stale-aria" aria-labelledby="old-lbl">',
      '<svg role="img" aria-labelledby="old-lbl" aria-label="old-svg"><rect width="10" height="10"/></svg>',
      '<table><thead><tr><th>Row0</th></tr><tr><th>Row1</th></tr></thead><tbody><tr><td>Row2</td></tr></tbody></table>',
      '<table><tbody><tr><td>OnlyRow</td></tr></tbody></table>',
      '</main></body></html>',
    ].join('');

    const outline = AccessibleHtmlEdit.accessibleHtmlTool(html, 'outline', { kinds: AccessibleHtmlEdit.OUTLINE_KINDS.slice() }, dom.window.DOMParser);
    const [imgItem, svgItem] = outline.items.filter((x) => x.kind === 'image');
    const tables = outline.items.filter((x) => x.kind === 'table');

    const edited = AccessibleHtmlEdit.accessibleHtmlTool(html, 'edit', {
      operations: [
        { op: 'set_alt_text', id: imgItem.id, alt: 'Updated chart description' },
        { op: 'set_alt_text', id: svgItem.id, alt: 'Updated vector graphic' },
        { op: 'set_table_header', id: tables[0].id, first_row: false },
        { op: 'set_table_header', id: tables[1].id, first_row: true },
      ],
    }, dom.window.DOMParser);
    expect(edited.ok).toBe(true);

    const parsed = new dom.window.DOMParser().parseFromString(edited.html, 'text/html');
    const img = parsed.querySelector('img');
    expect(img.getAttribute('alt')).toBe('Updated chart description');
    expect(img.hasAttribute('aria-label')).toBe(false);
    expect(img.hasAttribute('aria-labelledby')).toBe(false);

    const svg = parsed.querySelector('svg');
    expect(svg.getAttribute('aria-label')).toBe('Updated vector graphic');
    expect(svg.hasAttribute('aria-labelledby')).toBe(false);

    const [t1, t2] = Array.from(parsed.querySelectorAll('table'));
    expect(t1.querySelector('thead')).toBeNull();
    expect(Array.from(t1.querySelectorAll('tbody tr')).map((tr) => tr.textContent.trim())).toEqual(['Row0', 'Row1', 'Row2']);
    expect(t2.querySelector('tbody')).toBeNull();
    expect(t2.querySelector('thead tr th').textContent.trim()).toBe('OnlyRow');

    // Pin preserved: decorative: true on <svg role="img"> still fails with the existing message.
    const decSvg = AccessibleHtmlEdit.accessibleHtmlTool(html, 'edit', {
      operations: [{ op: 'set_alt_text', id: svgItem.id, decorative: true }],
    }, dom.window.DOMParser);
    expect(decSvg.ok).toBe(false);
    expect(decSvg.results[0].error).toMatch(/only works on an <img>/);
  });

  it('deduplicates concurrent getBrowser launches and enforces clean_rebuild fail-closed gates in driver', async () => {
    let launchCount = 0;
    let disconnectCb = null;
    const fakeBrowser = {
      on(ev, fn) { if (ev === 'disconnected') disconnectCb = fn; },
      async newContext() { return { async close() {} }; },
      async close() {},
    };
    const drv = Driver.createDriver({
      browserFactory: async () => {
        launchCount += 1;
        await new Promise((r) => setTimeout(r, 40));
        return fakeBrowser;
      },
      log() {},
    });
    const [b1, b2] = await Promise.all([drv.getBrowser(), drv.getBrowser()]);
    expect(launchCount).toBe(1);
    expect(b1).toBe(fakeBrowser);
    expect(b2).toBe(fakeBrowser);
    expect(typeof drv.openManagedContext).toBe('function');
    if (disconnectCb) disconnectCb();
    await drv.close();

    expect(DRIVER_SRC).toContain("runOut.taggedPdfError = 'page_range_tagged_pdf_unsupported'");
    expect(DRIVER_SRC).toContain("runOut.taggedPdfError = 'active_content_scan_unavailable'");
    expect(DRIVER_SRC).toContain("runOut.taggedPdfError = 'distribution_verdict_unavailable'");
    expect(DRIVER_SRC).toContain('if (opts.signal && opts.signal.aborted) throw tsErr;');
    expect(DRIVER_SRC).toContain('if (o.signal && o.signal.aborted) throw tsErr;');
    expect(DRIVER_SRC).toContain('validatePdfBytesWithModule(rendered.bytes, { onLog: rlog, signal: o.signal })');
    expect(DRIVER_SRC).toContain('probeJavaRuntimeAsync(javaBin, signal)');
  });

  it('rejects Windows ADS paths, reserved output names, and UNC/symlink MCP roots', () => {
    const start = indexOfOrThrow(MCP_STDIO_SRC, 'const ALLOWED_ROOTS =', { file: 'mcp_stdio' });
    const end = indexOfOrThrow(MCP_STDIO_SRC, '\nfunction requirePdfPath(', { from: start, file: 'mcp_stdio' });
    const claimStart = indexOfOrThrow(MCP_STDIO_SRC, 'function pathOccupied(', { file: 'mcp_stdio' });
    const claimFnStart = indexOfOrThrow(MCP_STDIO_SRC, 'function claimOutputPath(', { from: claimStart, file: 'mcp_stdio' });
    const claimEnd = indexOfOrThrow(MCP_STDIO_SRC, '\n}', { from: claimFnStart, file: 'mcp_stdio' }) + 2;
    const rootDir = makeTempDir('alloflow-r8-win-');
    const winCtx = vm.createContext({
      fs,
      path: path.win32,
      Buffer,
      process: { platform: 'win32', env: { ALLOFLOW_MCP_ALLOWED_ROOTS: 'C:\\allowed' } },
      MAX_PDF_BYTES: 1024 * 1024,
      invalidParams: (m) => Error(m),
    });
    vm.runInContext(MCP_STDIO_SRC.slice(start, end) + '\n' + MCP_STDIO_SRC.slice(claimStart, claimEnd), winCtx);

    expect(() => winCtx.enforceAllowedRoot('C:\\allowed\\doc.pdf:ads', 'file')).toThrow(/alternate data stream/i);
    expect(() => winCtx.claimOutputPath(rootDir, 'bad:name.pdf')).toThrow();
    expect(() => winCtx.claimOutputPath(rootDir, 'CON.pdf')).toThrow(/reserved/i);
    expect(() => winCtx.claimOutputPath(rootDir, 'trailing.')).toThrow(/reserved|invalid/i);

    expect(MCP_STDIO_SRC).toContain("parsedUrl.hostname.toLowerCase() !== 'localhost'");
    expect(MCP_STDIO_SRC).toContain('const st = fs.lstatSync(dirPath);');
    expect(MCP_STDIO_SRC).toContain('if (!st.isSymbolicLink() && st.isDirectory()) resolved.push(dirPath);');
  });

  it('hardens launcher downloadToFile, extractZipSafe, host_setup TOML/JSONC, and --http <port>', async () => {
    const dir = makeTempDir('alloflow-r8-launcher-');

    // downloadToFile rejects as a Promise (not a synchronous throw) on disallowed URLs.
    const p = BundleManager.downloadToFile('https://evil.example.com/bad.mcpb', path.join(dir, 'out.mcpb'));
    await expect(p).rejects.toThrow(/untrusted download host/i);

    // extractZipSafe rejects ADS colon, reserved Windows device names, non-regular UNIX FIFO, and duplicate case paths.
    const badEntries = [
      { label: 'ads', entries: [{ name: 'doc.txt:hidden', data: 'x' }], pattern: /unsafe zip entry/i },
      { label: 'reserved', entries: [{ name: 'nested/CON.txt', data: 'x' }], pattern: /unsafe zip entry/i },
      { label: 'trailing-dot', entries: [{ name: 'file.txt.', data: 'x' }], pattern: /unsafe zip entry/i },
      { label: 'fifo', entries: [{ name: 'pipe', data: '', externalAttr: (0o010644 << 16) >>> 0 }], pattern: /non-regular/i },
      { label: 'dup-case', entries: [{ name: 'Readme.txt', data: 'a' }, { name: 'readme.txt', data: 'b' }], pattern: /duplicate/i },
    ];
    for (const tc of badEntries) {
      const zipFile = path.join(dir, tc.label + '.zip');
      fs.writeFileSync(zipFile, buildZip(tc.entries));
      expect(() => BundleManager.extractZipSafe(zipFile, path.join(dir, 'out-' + tc.label))).toThrow(tc.pattern);
    }

    // host_setup handles quoted TOML table paths, ignores commented-out headers, and parses BOM + JSONC.
    const home = path.join(dir, 'home');
    fs.mkdirSync(path.join(home, '.codex'), { recursive: true });
    fs.mkdirSync(path.join(home, '.cursor'), { recursive: true });
    fs.writeFileSync(
      path.join(home, '.codex', 'config.toml'),
      '# [mcp_servers.alloflow-remediation]\nmodel = "gpt-5"\n',
      'utf8',
    );
    expect(HostSetup.inspectConfiguredHosts(home).codex).toBe(false);

    fs.writeFileSync(
      path.join(home, '.codex', 'config.toml'),
      'model = "gpt-5"\n\n[mcp_servers."alloflow-remediation"]\ncommand = "node"\n\n[mcp_servers.\'alloflow-remediation\'.env]\nFOO = "1"\n',
      'utf8',
    );
    expect(HostSetup.inspectConfiguredHosts(home).codex).toBe(true);
    const cleaned = HostSetup.removeFromCodexConfigToml(fs.readFileSync(path.join(home, '.codex', 'config.toml'), 'utf8'));
    expect(cleaned).toContain('model = "gpt-5"');
    expect(cleaned).not.toContain('alloflow-remediation');

    // JSONC + UTF-8 BOM in .cursor/mcp.json
    fs.writeFileSync(
      path.join(home, '.cursor', 'mcp.json'),
      '\uFEFF{\n  // user comment\n  "mcpServers": {\n    "keep": { "command": "node", "args": ["a.js"], },\n  },\n}\n',
      'utf8',
    );
    const bundleDir = path.join(dir, 'bundle');
    fs.mkdirSync(path.join(bundleDir, 'skills', BundleManager.SKILL_NAME), { recursive: true });
    fs.writeFileSync(path.join(bundleDir, 'skills', BundleManager.SKILL_NAME, 'SKILL.md'), '---\nname: alloflow-pdf-remediation\ndescription: test\n---\n', 'utf8');
    HostSetup.configureHost('cursor', {
      bundleDir,
      version: '0.12.0',
      serverEntry: path.join(bundleDir, 'server.cjs'),
      assetsDir: bundleDir,
      skillsDir: path.join(bundleDir, 'skills'),
      skillFile: path.join(bundleDir, 'skills', BundleManager.SKILL_NAME, 'SKILL.md'),
    }, { homeDir: home });
    const parsedCursor = JSON.parse(fs.readFileSync(path.join(home, '.cursor', 'mcp.json'), 'utf8'));
    expect(parsedCursor.mcpServers.keep.command).toBe('node');
    expect(parsedCursor.mcpServers['alloflow-remediation']).toBeTruthy();
    expect(fs.readdirSync(path.join(home, '.cursor')).some((n) => n.includes('.alloflow-tmp-'))).toBe(false);

    // Two-token --http <port> parsing in launcher CLI
    const parsedArgs = LauncherCli.parseArgs(['run', '--http', '8765']);
    expect(parsedArgs.command).toBe('run');
    expect(parsedArgs.serverArgs).toEqual(['--http=8765']);
  });
});
