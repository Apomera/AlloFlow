import { afterEach, describe, expect, it } from 'vitest';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const requireCjs = createRequire(import.meta.url);
const Driver = requireCjs(path.resolve('desktop/mcp/remediation_headless_driver.cjs'));
const Builder = requireCjs(path.resolve('desktop/mcp/build_mcpb.cjs'));
const BundleManager = requireCjs(path.resolve('desktop/mcp/launcher/lib/bundle_manager.cjs'));
const HostSetup = requireCjs(path.resolve('desktop/mcp/launcher/lib/host_setup.cjs'));

const SERVER = path.resolve('desktop/mcp/alloflow-remediation-mcp-stdio.cjs');
const TOKEN = 'wave12-http-secret-0123456789abcdef';
const children = [];
const tempDirs = [];

afterEach(() => {
  for (const c of children) { try { c.kill(); } catch (_) {} }
  children.length = 0;
  for (const d of tempDirs) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {} }
  tempDirs.length = 0;
});

function makeTempDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function startHttpServer(extraEnv = {}) {
  const stateDir = makeTempDir('alloflow-wave12-http-');
  const env = {
    ...process.env,
    ALLOFLOW_MCP_NO_KEY_FILES: '1',
    ALLOFLOW_MCP_STATE_DIR: path.join(stateDir, 'state'),
    ALLOFLOW_MCP_HTTP_PORT: '0',
    ALLOFLOW_MCP_HTTP_TOKEN: TOKEN,
    ...extraEnv,
  };
  delete env.GEMINI_API_KEY;
  const child = spawn(process.execPath, [SERVER], { env, stdio: ['pipe', 'pipe', 'pipe'] });
  children.push(child);
  let stderr = '';
  let stdout = '';
  child.stdout.on('data', (d) => { stdout += d.toString('utf8'); });
  const port = new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('no listen line: ' + stderr)), 30000);
    child.stderr.on('data', (d) => {
      stderr += d.toString('utf8');
      const m = /http transport listening on http:\/\/[^:]+:(\d+)\/mcp/.exec(stderr);
      if (m) { clearTimeout(t); res(Number(m[1])); }
    });
  });
  return { child, port, stateDir: env.ALLOFLOW_MCP_STATE_DIR, stderr: () => stderr, stdout: () => stdout };
}

function httpReq(port, { method = 'POST', path: reqPath = '/mcp', body = null, headers = {}, token = TOKEN } = {}) {
  return new Promise((res, rej) => {
    const data = body === null ? null : (typeof body === 'string' ? body : JSON.stringify(body));
    const reqHeaders = {
      Accept: 'application/json, text/event-stream',
      ...(data !== null ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...headers,
    };
    const req = http.request({ host: '127.0.0.1', port, path: reqPath, method, headers: reqHeaders }, (r) => {
      let b = '';
      r.on('data', (d) => { b += d; });
      r.on('end', () => {
        let parsed = b || null;
        if (b && /json/.test(String(r.headers['content-type'] || ''))) {
          try { parsed = JSON.parse(b); } catch (_) {}
        }
        res({ status: r.statusCode, headers: r.headers, body: parsed });
      });
    });
    req.on('error', rej);
    if (data !== null) req.end(data);
    else req.end();
  });
}

describe('Wave 12 Track B — Local MCP packaging, fast Node DOM, Streamable HTTP, locking & launcher', () => {
  it('bundles remediation_node_exporters.cjs and pinned jsdom into the MCPB runtime', () => {
    const src = fs.readFileSync(path.resolve('desktop/mcp/build_mcpb.cjs'), 'utf8');
    const serverFiles = src.match(/const SERVER_FILES\s*=\s*\[([^\]]+)\]/)?.[1] || '';
    expect(serverFiles).toContain("'remediation_node_exporters.cjs'");
    const runtimePkg = JSON.parse(fs.readFileSync(path.resolve('desktop/mcp/runtime/package.json'), 'utf8'));
    expect(runtimePkg.dependencies.jsdom).toBeTruthy();
    expect(runtimePkg.version).toBe(Builder.buildManifest().version);
  });

  it('executes outline/edit HTML fast path via in-process jsdom without Chromium', () => {
    const html = '<!DOCTYPE html><html lang="en"><head><title>Doc</title></head><body><main><h1>Main</h1><h3>Skipped</h3><p>Body words.</p></main></body></html>';
    const outlined = Driver.runAccessibleHtmlToolNode({ mode: 'outline', html, payload: {} });
    expect(outlined.supported).toBe(true);
    expect(outlined.executionEngine).toBe('node-jsdom');
    expect(outlined.result.document.headingSkips).toHaveLength(1);
    const h3Id = outlined.result.items.find((it) => it.kind === 'heading' && it.level === 3).id;
    const edited = Driver.runAccessibleHtmlToolNode({
      mode: 'edit',
      html,
      payload: { operations: [{ op: 'set_heading_level', id: h3Id, level: 2 }] },
    });
    expect(edited.supported).toBe(true);
    expect(edited.result.ok).toBe(true);
    expect(edited.result.headingSkips).toHaveLength(0);
  });

  it('enforces Streamable HTTP session lifecycle, protocol version, JSON depth cap, and remote Origin allowlist', async () => {
    const s = startHttpServer({
      ALLOFLOW_MCP_HTTP_ALLOW_REMOTE: '1',
      ALLOFLOW_MCP_HTTP_ALLOWED_ORIGINS: 'https://allowed.example',
    });
    const port = await s.port;

    // Foreign Origin must STILL be rejected under ALLOW_REMOTE=1 unless allowlisted
    const badOrigin = await httpReq(port, {
      body: { jsonrpc: '2.0', id: 1, method: 'ping' },
      headers: { Origin: 'https://evil.example' },
    });
    expect(badOrigin.status).toBe(403);

    // Explicitly allowlisted Origin succeeds
    const init = await httpReq(port, {
      body: { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } },
      headers: { Origin: 'https://allowed.example', 'MCP-Protocol-Version': '2025-06-18' },
    });
    expect(init.status).toBe(200);
    const sessionId = init.headers['mcp-session-id'];
    expect(sessionId).toMatch(/^[0-9a-f-]{36}$/);

    // Unsupported MCP-Protocol-Version header rejected with 400
    const badProto = await httpReq(port, {
      body: { jsonrpc: '2.0', id: 2, method: 'ping' },
      headers: { 'MCP-Protocol-Version': '1999-01-01', 'Mcp-Session-Id': sessionId },
    });
    expect(badProto.status).toBe(400);

    // Deeply nested JSON (>32 levels) rejected with 400
    let deep = { a: 1 };
    for (let i = 0; i < 40; i++) deep = { nested: deep };
    const tooDeep = await httpReq(port, {
      body: { jsonrpc: '2.0', id: 3, method: 'ping', params: deep },
      headers: { 'Mcp-Session-Id': sessionId },
    });
    expect(tooDeep.status).toBe(400);

    // DELETE /mcp terminates the session; reusing that session returns 404
    const del = await httpReq(port, { method: 'DELETE', headers: { 'Mcp-Session-Id': sessionId } });
    expect(del.status).toBe(200);
    const afterDel = await httpReq(port, {
      body: { jsonrpc: '2.0', id: 4, method: 'ping' },
      headers: { 'Mcp-Session-Id': sessionId },
    });
    expect(afterDel.status).toBe(404);
  }, 60000);

  it('acquires an advisory STATE_DIR lock and skips duplicate auto-requeue on a concurrent second server', async () => {
    const s1 = startHttpServer();
    await s1.port;
    const lockPath = path.join(s1.stateDir, 'server.lock');
    expect(fs.existsSync(lockPath)).toBe(true);
    const lockData = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    expect(lockData.pid).toBe(s1.child.pid);

    // Start a second server pointing at the SAME state directory
    const s2 = spawn(process.execPath, [SERVER], {
      env: { ...process.env, ALLOFLOW_MCP_NO_KEY_FILES: '1', ALLOFLOW_MCP_STATE_DIR: s1.stateDir },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    children.push(s2);
    const s2Err = await new Promise((resolve, reject) => {
      let buf = '';
      const t = setTimeout(() => reject(new Error('s2 did not emit lock warning: ' + buf)), 20000);
      s2.stderr.on('data', (d) => {
        buf += d.toString('utf8');
        if (buf.includes('skipping duplicate auto-requeue')) { clearTimeout(t); resolve(buf); }
      });
    });
    expect(s2Err).toContain('skipping duplicate auto-requeue');
  }, 45000);

  it('launcher fails closed on corrupt sibling SHA256SUMS.txt, preserves original backups, writes process.execPath, and inspects all 7 hosts', async () => {
    const tmp = makeTempDir('alloflow-launcher-w12-');
    const bundleFile = path.join(tmp, 'test.mcpb');
    fs.writeFileSync(bundleFile, 'dummy-bytes');
    fs.writeFileSync(path.join(tmp, 'SHA256SUMS.txt'), 'not-a-valid-checksum-line\n', 'utf8');
    await expect(BundleManager.ensureBundle({
      bundlePath: bundleFile,
      cacheDir: path.join(tmp, 'cache'),
      allowDownload: false,
      log: () => {},
    })).rejects.toThrow(/Invalid sibling SHA256SUMS\.txt/i);

    // swapDirAtomic rolls back targetDir if stagingDir does not exist
    const target = path.join(tmp, 'target');
    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, 'keep.txt'), 'original', 'utf8');
    expect(() => BundleManager.swapDirAtomic(path.join(tmp, 'missing-staging'), target)).toThrow();
    expect(fs.readFileSync(path.join(target, 'keep.txt'), 'utf8')).toBe('original');

    // host_setup writes process.execPath, preserves pre-AlloFlow .alloflow.bak across reruns, and inspects all 7 hosts
    const home = path.join(tmp, 'home');
    fs.mkdirSync(path.join(home, '.codex'), { recursive: true });
    const codexToml = path.join(home, '.codex', 'config.toml');
    const origContent = 'model = "gpt-5"\n\n[[projects]]\nname = "keep"\n';
    fs.writeFileSync(codexToml, origContent, 'utf8');
    const fakeBundle = {
      version: '0.12.0',
      serverEntry: path.join(tmp, 'server.cjs'),
      assetsDir: path.join(tmp, 'assets'),
      skillsDir: path.join(tmp, 'skills'),
      skillFile: path.resolve('agent_skills/alloflow-pdf-remediation/SKILL.md'),
    };
    HostSetup.configureHost('codex', fakeBundle, { homeDir: home });
    HostSetup.configureHost('codex', fakeBundle, { homeDir: home });
    expect(fs.readFileSync(codexToml + '.alloflow.bak', 'utf8')).toBe(origContent);
    const updatedToml = fs.readFileSync(codexToml, 'utf8');
    expect(updatedToml).toContain('[[projects]]');
    expect(updatedToml).toContain(JSON.stringify(process.execPath));

    const inspected = HostSetup.inspectConfiguredHosts(home, tmp);
    expect(Object.keys(inspected).sort()).toEqual([
      'antigravity', 'claude-code', 'claude-desktop', 'codex', 'cursor', 'gemini-cli', 'vscode',
    ]);
    expect(inspected.codex).toBe(true);
  });
});
