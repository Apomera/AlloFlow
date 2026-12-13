import { describe, it, expect, afterEach } from 'vitest';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const SERVER = path.join(ROOT, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs');

const spawned = [];
const tempDirs = [];

function makeTempDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function spawnStdio(extraEnv = {}) {
  const stateDir = makeTempDir('alloflow-r4-state-');
  const env = {
    ...process.env,
    ALLOFLOW_MCP_NO_KEY_FILES: '1',
    ALLOFLOW_MCP_STATE_DIR: stateDir,
    ...extraEnv,
  };
  if (!Object.prototype.hasOwnProperty.call(extraEnv, 'GEMINI_API_KEY')) delete env.GEMINI_API_KEY;
  if (!Object.prototype.hasOwnProperty.call(extraEnv, 'ALLOFLOW_MCP_ALLOWED_ROOTS')) delete env.ALLOFLOW_MCP_ALLOWED_ROOTS;
  if (!Object.prototype.hasOwnProperty.call(extraEnv, 'ALLOFLOW_MCP_TOOLSETS')) delete env.ALLOFLOW_MCP_TOOLSETS;

  const child = spawn(process.execPath, [SERVER], { cwd: ROOT, env, stdio: ['pipe', 'pipe', 'pipe'] });
  spawned.push(child);
  let stdoutBuf = '';
  let stderr = '';
  let nextId = 1;
  const pending = new Map();
  const serverRequests = [];
  let onServerRequest = null;

  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    stdoutBuf += chunk;
    let idx;
    while ((idx = stdoutBuf.indexOf('\n')) !== -1) {
      const line = stdoutBuf.slice(0, idx);
      stdoutBuf = stdoutBuf.slice(idx + 1);
      if (!line.trim()) continue;
      let msg;
      try { msg = JSON.parse(line); } catch (_) { continue; }
      if (msg.method && msg.id !== undefined && msg.id !== null) {
        serverRequests.push(msg);
        if (typeof onServerRequest === 'function') onServerRequest(msg);
        continue;
      }
      if (msg.id === undefined) continue;
      const key = msg.id === null ? 'null' : msg.id;
      const waiter = pending.get(key);
      if (waiter) {
        pending.delete(key);
        waiter(msg);
      }
    }
  });

  const sendRaw = (obj) => child.stdin.write(JSON.stringify(obj) + '\n');
  const request = (method, params, timeoutMs = 20000) => {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Timeout waiting for ${method}; stderr=${stderr.slice(-600)}`));
      }, timeoutMs);
      pending.set(id, (msg) => { clearTimeout(timer); resolve(msg); });
      sendRaw({ jsonrpc: '2.0', id, method, params });
    });
  };
  return {
    child,
    request,
    sendRaw,
    serverRequests,
    setServerRequestHandler(fn) { onServerRequest = fn; },
    getStderr: () => stderr,
  };
}

function startHttp(extraEnv = {}) {
  const token = 'r4-test-token-0123456789abcdef';
  const stateDir = makeTempDir('alloflow-r4-http-');
  const env = {
    ...process.env,
    ALLOFLOW_MCP_NO_KEY_FILES: '1',
    ALLOFLOW_MCP_STATE_DIR: stateDir,
    ALLOFLOW_MCP_HTTP_PORT: '0',
    ALLOFLOW_MCP_HTTP_TOKEN: token,
    ...extraEnv,
  };
  delete env.GEMINI_API_KEY;
  const child = spawn(process.execPath, [SERVER], { cwd: ROOT, env, stdio: ['pipe', 'pipe', 'pipe'] });
  spawned.push(child);
  let stderr = '';
  const port = new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('HTTP server did not listen: ' + stderr)), 30000);
    child.stderr.on('data', (d) => {
      stderr += String(d);
      const m = /http transport listening on http:\/\/127\.0\.0\.1:(\d+)\/mcp/.exec(stderr);
      if (m) { clearTimeout(t); resolve(Number(m[1])); }
    });
  });
  return { child, port, token, getStderr: () => stderr };
}

function httpReq({ port, method = 'POST', reqPath = '/mcp', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const payload = body == null ? null : (typeof body === 'string' ? body : JSON.stringify(body));
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: reqPath,
      method,
      headers: {
        ...(payload != null ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...headers,
      },
    }, (res) => {
      let raw = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { raw += c; });
      res.on('end', () => {
        const parsed = raw && /json/i.test(String(res.headers['content-type'] || ''))
          ? JSON.parse(raw)
          : (raw || null);
        resolve({ status: res.statusCode, headers: res.headers, body: parsed });
      });
    });
    req.on('error', reject);
    if (payload != null) req.end(payload);
    else req.end();
  });
}

afterEach(() => {
  while (spawned.length) {
    const c = spawned.pop();
    try { c.kill(); } catch (_) {}
  }
  while (tempDirs.length) {
    const d = tempDirs.pop();
    try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {}
  }
});

describe('Phase R4 — MCP Security Hardening, Streamable HTTP, Split-Build & Performance', () => {
  it('1. ALLOFLOW_MCP_TOOLSETS enforces tools/call, supports deprecated aliases with warning, and fails closed on unknown tokens', async () => {
    // Unknown token -> fail closed to setup tools only
    const unknownSrv = spawnStdio({ ALLOFLOW_MCP_TOOLSETS: 'totally_unknown_group' });
    await unknownSrv.request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'r4', version: '1' } });
    const listedUnknown = (await unknownSrv.request('tools/list', {})).result.tools.map((t) => t.name).sort();
    expect(listedUnknown).toEqual(['remediation_capabilities', 'remediation_selftest', 'remediation_setup', 'remediation_verify_key']);
    const blockedCall = await unknownSrv.request('tools/call', { name: 'document_narration_voices', arguments: {} });
    expect(blockedCall.error).toBeTruthy();
    expect(blockedCall.error.code).toBe(-32602);
    expect(blockedCall.error.message).toMatch(/disabled by ALLOFLOW_MCP_TOOLSETS/i);
    expect(unknownSrv.getStderr()).toMatch(/Unknown ALLOFLOW_MCP_TOOLSETS token/i);

    // Deprecated alias -> works with deprecation warning + blocks unlisted tools
    const aliasSrv = spawnStdio({ ALLOFLOW_MCP_TOOLSETS: 'narrate' });
    await aliasSrv.request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'r4', version: '1' } });
    const aliasList = (await aliasSrv.request('tools/list', {})).result.tools.map((t) => t.name);
    expect(aliasList).toContain('document_narration_voices');
    expect(aliasList).not.toContain('pdf_audit');
    const allowedCall = await aliasSrv.request('tools/call', { name: 'document_narration_voices', arguments: { language: 'en' } });
    expect(allowedCall.result.isError).toBe(false);
    const deniedCall = await aliasSrv.request('tools/call', { name: 'pdf_audit', arguments: { file_path: '/tmp/a.pdf' } });
    expect(deniedCall.error.code).toBe(-32602);
    expect(aliasSrv.getStderr()).toMatch(/alias "narrate" is deprecated/i);
  }, 45000);

  it('2. MCP roots/list is awaited before tools/call and fails closed when a roots-capable client returns roots: []', async () => {
    const workDir = makeTempDir('alloflow-r4-roots-');
    const htmlFile = path.join(workDir, 'sample.html');
    fs.writeFileSync(htmlFile, '<!doctype html><html lang="en"><body><main><h1>Hello</h1></main></body></html>');

    const srv = spawnStdio();
    srv.setServerRequestHandler((req) => {
      if (req.method === 'roots/list') {
        // Delay slightly to verify tools/call awaits SESSION_ROOTS_PROMISE before checking paths
        setTimeout(() => {
          srv.sendRaw({ jsonrpc: '2.0', id: req.id, result: { roots: [] } });
        }, 120);
      }
    });
    await srv.request('initialize', {
      protocolVersion: '2025-06-18',
      capabilities: { roots: { listChanged: true } },
      clientInfo: { name: 'r4-roots', version: '1' },
    });
    const res = await srv.request('tools/call', { name: 'outline_accessible_html', arguments: { file_path: htmlFile } });
    expect(res.error).toBeTruthy();
    expect(res.error.code).toBe(-32602);
    expect(res.error.message).toMatch(/returned no accessible roots/i);
  }, 30000);

  it('3. Schemas have no top-level oneOf, readOnlyHint is false for disk-writing text/structure tools, confirmed_by is optional for elicitation, and invalid calls fail before eliciting', async () => {
    const workDir = makeTempDir('alloflow-r4-elicit-');
    const srv = spawnStdio({ ALLOFLOW_MCP_ALLOWED_ROOTS: workDir });
    srv.setServerRequestHandler((req) => {
      if (req.method === 'elicitation/create') {
        srv.sendRaw({ jsonrpc: '2.0', id: req.id, result: { action: 'accept', content: { confirmed_by: 'Tester', approved: true } } });
      }
    });
    await srv.request('initialize', {
      protocolVersion: '2025-06-18',
      capabilities: { elicitation: {} },
      clientInfo: { name: 'r4-elicit', version: '1' },
    });
    const tools = (await srv.request('tools/list', {})).result.tools;
    for (const tool of tools) {
      expect(tool.inputSchema.oneOf, `${tool.name} must not have top-level oneOf`).toBeUndefined();
    }
    expect(tools.find((t) => t.name === 'extract_document_text').annotations.readOnlyHint).toBe(false);
    expect(tools.find((t) => t.name === 'check_document_structure').annotations.readOnlyHint).toBe(false);
    for (const name of ['pdf_release_held_tagged_pdf', 'pdf_finalize_edited_html', 'pdf_finalize_edited_html_start']) {
      const reqFields = tools.find((t) => t.name === name).inputSchema.required || [];
      expect(reqFields, `${name} should omit confirmed_by from schema required`).not.toContain('confirmed_by');
    }

    // Call pdf_release_held_tagged_pdf with an out-of-root report_path and omitted confirmed_by:
    // must reject on root boundary BEFORE ever sending elicitation/create.
    const outsideReport = path.join(os.tmpdir(), 'outside-remediation-report.json');
    const badRelease = await srv.request('tools/call', {
      name: 'pdf_release_held_tagged_pdf',
      arguments: { report_path: outsideReport, coverage_fingerprint: '0123456789abcdef' },
    });
    expect(badRelease.error).toBeTruthy();
    expect(badRelease.error.message).toMatch(/outside the folders/i);
    expect(srv.serverRequests.filter((r) => r.method === 'elicitation/create')).toHaveLength(0);
  }, 30000);

  it('4. Uninterpolated ${user_config.*} placeholders are treated as unset and host_setup preserves commas/spaces in multi-root paths', async () => {
    const srv = spawnStdio({
      GEMINI_API_KEY: '${user_config.gemini_api_key}',
      ALLOFLOW_MCP_ALLOWED_ROOTS: '${user_config.allowed_roots}',
    });
    await srv.request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'r4-mcpb', version: '1' } });
    const caps = (await srv.request('tools/call', { name: 'remediation_capabilities', arguments: {} })).result.structuredContent;
    expect(caps.geminiKeyPresent).toBe(false);
    expect(caps.allowedRoots).toBeNull();

    const hostSetup = require(path.join(ROOT, 'desktop', 'mcp', 'launcher', 'lib', 'host_setup.cjs'));
    const dirA = path.join(os.tmpdir(), 'Folder, With Comma');
    const dirB = path.join(os.tmpdir(), 'Second Folder');
    const env = hostSetup.buildServerEnv(
      { assetsDir: ROOT, skillsDir: path.join(ROOT, 'agent_skills') },
      { allowedRoots: [dirA, dirB] },
    );
    expect(env.ALLOFLOW_MCP_ALLOWED_ROOTS).toBe([path.resolve(dirA), path.resolve(dirB)].join(path.delimiter));
  }, 30000);

  it('5. Streamable HTTP supports OPTIONS CORS preflight, ALLOFLOW_MCP_HTTP_ALLOWED_HOSTS allowlist, and isolates sessions on DELETE', async () => {
    const srv = startHttp({
      ALLOFLOW_MCP_HTTP_ALLOWED_ORIGINS: 'https://chat.example',
      ALLOFLOW_MCP_HTTP_ALLOWED_HOSTS: 'tunnel.example.com',
    });
    const port = await srv.port;

    // OPTIONS CORS preflight succeeds without bearer token for allowed Origin
    const pre = await httpReq({
      port,
      method: 'OPTIONS',
      headers: { Origin: 'https://chat.example', Host: 'tunnel.example.com' },
    });
    expect(pre.status).toBe(204);
    expect(pre.headers['access-control-allow-origin']).toBe('https://chat.example');
    expect(pre.headers['access-control-expose-headers']).toContain('Mcp-Session-Id');
    expect(pre.headers['access-control-allow-methods']).toContain('OPTIONS');

    // Disallowed Host header still returns 403
    const badHost = await httpReq({
      port,
      method: 'POST',
      headers: { Authorization: 'Bearer ' + srv.token, Host: 'evil.example.com' },
      body: { jsonrpc: '2.0', id: 1, method: 'ping' },
    });
    expect(badHost.status).toBe(403);

    // Allowed tunneled Host + Origin returns CORS headers + session id
    const init = await httpReq({
      port,
      method: 'POST',
      headers: { Authorization: 'Bearer ' + srv.token, Host: 'tunnel.example.com', Origin: 'https://chat.example' },
      body: { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'http-r4', version: '1' } } },
    });
    expect(init.status).toBe(200);
    expect(init.headers['access-control-allow-origin']).toBe('https://chat.example');
    const sid = init.headers['mcp-session-id'];
    expect(sid).toMatch(/[0-9a-f-]{36}/);

    // DELETE without Mcp-Session-Id refuses (400) instead of terminating another caller's latestSession()
    const delMissing = await httpReq({
      port,
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + srv.token },
    });
    expect(delMissing.status).toBe(400);

    // Session is still alive after unheaded DELETE
    const pingAlive = await httpReq({
      port,
      method: 'POST',
      headers: { Authorization: 'Bearer ' + srv.token, 'Mcp-Session-Id': sid },
      body: { jsonrpc: '2.0', id: 2, method: 'ping' },
    });
    expect(pingAlive.status).toBe(200);
  }, 45000);

  it('6. lamejs loader verifies SHA-256 against vendored bytes, rejects tampered bytes, and pruneClipCache enforces TTL and byte caps', async () => {
    const Narration = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_narration.cjs'));
    expect(Narration.LAMEJS_SHA256).toMatch(/^[a-f0-9]{64}$/);
    const src = await Narration.loadVerifiedLameJs(ROOT);
    expect(src.length).toBeGreaterThan(50000);

    // Tampered local file in a fresh require cache must throw SHA-256 verification error
    const badDir = makeTempDir('alloflow-r4-lame-');
    fs.writeFileSync(path.join(badDir, 'lame.min.js'), 'console.log("tampered");');
    delete require.cache[require.resolve(path.join(ROOT, 'desktop', 'mcp', 'remediation_narration.cjs'))];
    const NarrationFresh = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_narration.cjs'));
    await expect(NarrationFresh.loadVerifiedLameJs(badDir)).rejects.toThrow(/SHA-256 verification/i);

    // pruneClipCache removes expired clips and enforces byte cap
    const stateDir = makeTempDir('alloflow-r4-clipcache-');
    const nsDir = path.join(stateDir, 'narration-cache', 'clips-v1', 'a'.repeat(64));
    fs.mkdirSync(nsDir, { recursive: true });
    const oldStem = '1'.repeat(64);
    const midStem = '2'.repeat(64);
    const newStem = '3'.repeat(64);
    const now = Date.now();
    for (const [stem, ageMs, size] of [[oldStem, 40 * 86400000, 1000], [midStem, 2 * 86400000, 2000], [newStem, 1000, 2000]]) {
      for (const ext of ['.json', '.wav', '.mp3']) {
        const f = path.join(nsDir, stem + ext);
        fs.writeFileSync(f, Buffer.alloc(ext === '.wav' ? size : 64));
        const ts = new Date(now - ageMs);
        fs.utimesSync(f, ts, ts);
      }
    }
    const pruned = NarrationFresh.pruneClipCache(stateDir, { maxAgeMs: 30 * 86400000, maxTotalBytes: 2500, now });
    expect(pruned.removedClips).toBe(2); // oldStem (TTL) + midStem (LRU byte cap)
    expect(fs.existsSync(path.join(nsDir, oldStem + '.wav'))).toBe(false);
    expect(fs.existsSync(path.join(nsDir, midStem + '.wav'))).toBe(false);
    expect(fs.existsSync(path.join(nsDir, newStem + '.wav'))).toBe(true);
  });

  it('7. Browser memory/perf fixes, unsigned WAV chunk parsing, and split-build AST hardening are present and valid', () => {
    const headSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/01b_core_orchestration_head.js'), 'utf8');
    expect(headSrc).toContain('var _chunkDbHandle = null;');
    expect(headSrc).toContain('if (_chunkWriteChains.get(sessionId) === tracked) _chunkWriteChains.delete(sessionId)');

    const helperSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/01_pure_helpers_and_policies.js'), 'utf8');
    expect(helperSrc).toContain('Math.min(n, m) < 65535 ? new Uint16Array');
    expect(helperSrc).toContain('maxTrialMs');

    const extSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/02_office_and_pdf_extractors.js'), 'utf8');
    expect(extSrc).toContain('file.__alloVerifiedBytes');
    expect(extSrc).toContain("workbookReader.read(_xBytes, { type: 'array' })");

    const loopSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/03b_core_fix_loop.js'), 'utf8');
    expect(loopSrc).toContain('window.__lastGroundTruthPageMap');
    expect(loopSrc).toContain('_pageBoundedText');

    const diagSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/view/04_doc_modes_and_diagnostics.jsx'), 'utf8');
    expect(diagSrc).toContain('bytes[pos + 7] << 24)) >>> 0');

    const splitSrc = fs.readFileSync(path.join(ROOT, 'dev-tools/build_doc_pipeline_browser.cjs'), 'utf8');
    expect(splitSrc).toContain('prologueMutatedShared');
    expect(splitSrc).toContain('expectedCounterStarts');
    expect(splitSrc).not.toContain('offsets.length !== 2');

    const stdioSrc = fs.readFileSync(SERVER, 'utf8');
    expect(stdioSrc).toContain("require('./agent_core_stdio_security.cjs')");
    expect(stdioSrc).toContain('new BoundedOutput(process.stdout');
    expect(stdioSrc).toContain('O_EXCL');
    expect(stdioSrc).toContain('inFlightSampling');
  });
});
