#!/usr/bin/env node
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const crypto = require('crypto');
const http = require('http');

// Boots the extracted server a second time with the Streamable HTTP transport and proves a
// non-Claude host (Codex, Cursor, ChatGPT through a tunnel) can talk to it: bearer auth is
// enforced, initialize answers with the same server identity, and the process survives a closed
// stdin. Runs after the stdio checks so a transport regression cannot hide behind a passing stdio boot.
function probeHttpTransport(entry, env, manifestVersion) {
  return new Promise((resolve, reject) => {
    const token = crypto.randomBytes(16).toString('hex');
    const proc = spawn(process.execPath, [entry, '--http=0'], {
      cwd: path.dirname(entry), env: { ...env, ALLOFLOW_MCP_HTTP_TOKEN: token }, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true,
    });
    let stderr = '';
    let done = false;
    let probing = false;
    const finish = (error, result) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (proc.exitCode === null && proc.signalCode === null) proc.kill();
      error ? reject(error) : resolve(result);
    };
    const timer = setTimeout(() => finish(new Error('Extracted artifact did not start its HTTP transport: ' + stderr.slice(-800))), DEFAULT_RPC_TIMEOUT_MS);
    const post = (port, body, auth, extraHeaders = {}) => new Promise((res, rej) => {
      const data = JSON.stringify(body);
      const MAX_PROBE_BYTES = 4 * 1024 * 1024;
      const req = http.request({ host: '127.0.0.1', port, path: '/mcp', method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...(auth ? { Authorization: 'Bearer ' + auth } : {}), ...extraHeaders } }, (r) => {
        let text = '';
        let bytes = 0;
        let overflow = false;
        r.setEncoding('utf8');
        r.on('data', (chunk) => {
          if (overflow) return;
          bytes += Buffer.byteLength(chunk, 'utf8');
          if (bytes > MAX_PROBE_BYTES) {
            overflow = true;
            req.destroy(new Error('HTTP probe response exceeded 4 MiB'));
            return;
          }
          text += chunk;
        });
        r.on('end', () => {
          if (overflow) return;
          let parsedBody = null;
          if (text && /json/.test(String(r.headers['content-type']))) {
            try {
              parsedBody = JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
            } catch (err) {
              return rej(new Error('HTTP probe returned invalid JSON: ' + err.message));
            }
          }
          res({ status: r.statusCode, headers: r.headers || {}, body: parsedBody });
        });
      });
      req.setTimeout(15000, () => req.destroy(new Error('HTTP probe request timed out')));
      req.on('error', rej);
      req.end(data);
    });
    proc.stderr.on('data', async (chunk) => {
      stderr += chunk;
      const match = /http transport listening on http:\/\/127\.0\.0\.1:(\d+)\/mcp/.exec(stderr);
      if (!match || done || probing) return;
      probing = true;
      const port = Number(match[1]);
      try {
        proc.stdin.end(); // a service-style host closes stdin; the HTTP transport must keep the process alive
        const denied = await post(port, { jsonrpc: '2.0', id: 1, method: 'ping' }, null);
        if (denied.status !== 401) throw new Error('HTTP transport answered without a bearer token (status ' + denied.status + ')');
        const init = await post(port, { jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'mcpb-artifact-verifier-http', version: '1' } } }, token);
        if (init.status !== 200 || !init.body || !init.body.result || init.body.result.serverInfo.name !== 'alloflow-remediation') throw new Error('HTTP initialize failed: status ' + init.status);
        if (init.body.result.serverInfo.version !== manifestVersion) throw new Error('HTTP transport served version ' + init.body.result.serverInfo.version + ', manifest says ' + manifestVersion);
        const sessionHeaders = init.headers['mcp-session-id'] ? { 'Mcp-Session-Id': String(init.headers['mcp-session-id']) } : {};
        const caps = await post(port, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'remediation_capabilities', arguments: {} } }, token, sessionHeaders);
        const transports = caps.body && caps.body.result && caps.body.result.structuredContent && caps.body.result.structuredContent.transports;
        if (!transports || !transports.http || !transports.http.listening) throw new Error('remediation_capabilities over HTTP did not report the HTTP transport as listening');
        finish(null, { port, httpTransport: true });
      } catch (error) { finish(error); }
    });
    proc.on('exit', (code) => finish(new Error('Extracted artifact exited (' + code + ') before the HTTP probe finished: ' + stderr.slice(-800))));
  });
}

const DEFAULT_BUNDLE = path.resolve(__dirname, '..', 'dist', 'mcpb', 'alloflow-remediation.mcpb');
const DEFAULT_RPC_TIMEOUT_MS = 60000;

const canonicalJson = value => Array.isArray(value) ? value.map(canonicalJson)
  : value && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonicalJson(value[key])])) : value;

const MAX_ARTIFACT_FILE_BYTES = 128 * 1024 * 1024;

function readRegularFileBounded(filePath, maxBytes, encoding) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile()) throw new Error('not a bounded regular file');
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || (maxBytes && st.size > maxBytes)) throw new Error('not a bounded regular file');
    return encoding ? fs.readFileSync(fd, encoding) : fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function verifyPackagedEpubRuntime(extraction, options = {}) {
  const harness = path.resolve(__dirname, '../../dev-tools/security/test-mcp-runtime-dependencies.cjs');
  const browserPolicy = path.resolve(__dirname, '../../tests/mcp_ace_browser_security.test.cjs');
  if (!fs.existsSync(harness)) throw new Error('Packaged EPUB runtime verification harness is missing');
  if (!fs.existsSync(browserPolicy)) throw new Error('Packaged browser policy verification harness is missing');
  const environment = { ...(options.env || process.env),
    SECURITY_MCP_RUNTIME: extraction, SECURITY_MCP_SERVER: path.join(extraction, 'server'), ALLOFLOW_TEST_ACE_BROWSER: '1' };
  for (const key of Object.keys(environment)) {
    if (key === 'NODE_PATH' || /(?:API_KEY|TOKEN|SECRET|PASSWORD)/i.test(key)) delete environment[key];
  }
  const result = (options.spawnSync || spawnSync)(process.execPath,
    ['--test', '--test-concurrency=1', harness, browserPolicy],
    { cwd: extraction, env: environment, encoding: 'utf8', windowsHide: true,
      timeout: 300000, maxBuffer: 4 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  if (result.error || result.signal || result.status !== 0) {
    const detail = result.error ? result.error.message : String(result.stdout || '') + String(result.stderr || '');
    throw new Error('Exact artifact EPUB runtime validation failed: ' + detail.slice(-4000));
  }
  return { passed: true };
}

function validatedToolNames(tools, label) {
  const source = String(label || 'Tool registry');
  if (!Array.isArray(tools) || !tools.length) throw new Error(source + ' must advertise at least one tool');
  const names = tools.map((tool) => tool && tool.name);
  if (names.some((name) => typeof name !== 'string' || !name.trim())) throw new Error(source + ' contains a tool without a valid name');
  if (new Set(names).size !== names.length) throw new Error(source + ' contains duplicate tool names');
  return names.slice().sort();
}

function assertSourceParity(manifest) {
  const sourceManifest = require('./build_mcpb.cjs').buildManifest();
  if (manifest.version !== sourceManifest.version) {
    throw new Error('Artifact version ' + manifest.version + ' does not match current source version ' + sourceManifest.version);
  }
  const artifactNames = validatedToolNames(manifest.tools, 'Artifact manifest');
  const sourceNames = validatedToolNames(sourceManifest.tools, 'Current source manifest');
  if (JSON.stringify(artifactNames) !== JSON.stringify(sourceNames)) {
    throw new Error('Artifact tool registry does not match the current source manifest');
  }
  if (manifest.compatibility?.runtimes?.node !== sourceManifest.compatibility.runtimes.node) {
    throw new Error('Artifact Node runtime requirement does not match the current source manifest');
  }
  if (JSON.stringify(canonicalJson(manifest.server)) !== JSON.stringify(canonicalJson(sourceManifest.server))) {
    throw new Error('Artifact server configuration does not match the current source manifest');
  }
  return { version: sourceManifest.version, tools: sourceNames };
}

function assertRuntimeManifest(extraction, expected = JSON.parse(readRegularFileBounded(path.join(__dirname, 'runtime', 'package.json'), 256 * 1024, 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; })) {
  const file = path.join(fs.realpathSync(extraction), 'package.json');
  let raw;
  try {
    raw = readRegularFileBounded(file, 256 * 1024, 'utf8');
  } catch (error) {
    throw new Error('Artifact runtime manifest is missing or unsafe: ' + error.message);
  }
  const actual = JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  if (!actual || typeof actual !== 'object' || Array.isArray(actual)) throw new Error('Artifact runtime manifest must be an object');
  for (const field of ['dependencies', 'overrides', 'engines']) {
    if (JSON.stringify(canonicalJson(actual[field])) !== JSON.stringify(canonicalJson(expected[field]))) {
      throw new Error('Artifact runtime manifest differs from current source: ' + field);
    }
  }
  return { passed: true };
}

function assertSourceBytes(extraction, sourceFiles, { requirePlaywright = false, corePdf = false } = {}) {
  // Lean diagnostic bundles deliberately omit the runtime. Distribution checks
  // require it even if an incomplete archive also omitted its root package.json.
  const includeRuntime = requirePlaywright || fs.existsSync(path.join(extraction, 'package.json'));
  const wasDefaultMap = sourceFiles === undefined;
  const Builder = require('./build_mcpb.cjs');
  if (wasDefaultMap) sourceFiles = Builder.getBundleSourceFiles({ includeRuntime, corePdf });
  if (!sourceFiles || typeof sourceFiles !== 'object' || Array.isArray(sourceFiles)
      || Object.keys(sourceFiles).length === 0) throw new Error('Bundle source-file map is missing or invalid');
  const root = fs.realpathSync(extraction);
  let checkedFiles = 0;
  for (const [relativePath, sourcePath] of Object.entries(sourceFiles)) {
    const segments = relativePath.split('/');
    if (!/^[A-Za-z0-9._/-]+$/.test(relativePath)
        || segments.some(segment => !segment || segment === '.' || segment === '..')
        || typeof sourcePath !== 'string' || !path.isAbsolute(sourcePath)) {
      throw new Error('Invalid bundle source-file mapping: ' + relativePath);
    }
    const artifactPath = path.join(root, ...segments);
    let current = root;
    try {
      for (const segment of segments) {
        current = path.join(current, segment);
        if (fs.lstatSync(current).isSymbolicLink()) throw new Error('symbolic link');
      }
      const real = fs.realpathSync(artifactPath);
      const relative = path.relative(root, real);
      if (!relative || relative === '..' || relative.startsWith('..' + path.sep)
          || path.isAbsolute(relative) || !fs.lstatSync(real).isFile()) throw new Error('not a contained regular file');
    } catch (error) {
      throw new Error('Artifact source file is missing or unsafe: ' + relativePath + ' (' + error.message + ')');
    }
    let artifactBytes;
    let sourceBytes;
    try {
      artifactBytes = readRegularFileBounded(artifactPath, MAX_ARTIFACT_FILE_BYTES);
    } catch (error) {
      throw new Error('Artifact source file is missing or unsafe: ' + relativePath + ' (' + error.message + ')');
    }
    sourceBytes = readRegularFileBounded(sourcePath, MAX_ARTIFACT_FILE_BYTES);
    if (artifactBytes.length !== sourceBytes.length) {
      throw new Error('Artifact source bytes differ from current source: ' + relativePath);
    }
    const hashBytes = buf => crypto.createHash('sha256').update(buf).digest('hex');
    if (hashBytes(artifactBytes) !== hashBytes(sourceBytes)) throw new Error('Artifact source bytes differ from current source: ' + relativePath);
    checkedFiles++;
  }
  if (wasDefaultMap) {
    const safeParse = (filePath) => JSON.parse(readRegularFileBounded(filePath, 4 * 1024 * 1024, 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    const artifactManifestPath = path.join(root, 'server', 'vendor', 'manifest.json');
    if (!fs.existsSync(artifactManifestPath) || fs.lstatSync(artifactManifestPath).isSymbolicLink()) {
      throw new Error('Artifact vendor manifest is missing or a symbolic link');
    }
    const expectedManifest = Builder.computeExpectedStagedVendorManifest({ corePdf });
    if (JSON.stringify(canonicalJson(safeParse(artifactManifestPath))) !== JSON.stringify(canonicalJson(expectedManifest))) {
      throw new Error('Artifact vendor manifest does not match expected staged manifest');
    }
    for (const entry of expectedManifest.files) {
      if (!entry || typeof entry.assetsAlias !== 'string') continue;
      const dupPath = path.join(root, 'server', 'vendor', ...entry.path.split('/'));
      if (fs.existsSync(dupPath)) {
        throw new Error('Artifact vendor asset was not deduplicated: server/vendor/' + entry.path);
      }
      const aliasTarget = path.join(root, 'assets', ...entry.assetsAlias.split('/'));
      let buf;
      try {
        buf = readRegularFileBounded(aliasTarget, MAX_ARTIFACT_FILE_BYTES);
      } catch (_) {
        throw new Error('Artifact vendor assetsAlias target is missing or unsafe: assets/' + entry.assetsAlias);
      }
      const sha = crypto.createHash('sha256').update(buf).digest('hex');
      if (buf.length !== entry.bytes || sha !== entry.sha256) {
        throw new Error('Artifact vendor assetsAlias target hash mismatch: assets/' + entry.assetsAlias);
      }
    }
    checkedFiles++;
  }
  if (corePdf) {
    if (fs.existsSync(path.join(root, 'server', 'vendor', 'epubcheck'))) {
      throw new Error('Core PDF artifact unexpectedly includes server/vendor/epubcheck');
    }
    if (fs.existsSync(path.join(root, 'assets', 'verapdf'))) {
      throw new Error('Core PDF artifact unexpectedly includes assets/verapdf');
    }
  }
  if (includeRuntime) assertRuntimeManifest(extraction);
  const verapdfPath = path.join(root, 'assets', 'verapdf', 'verapdf-cli.jar');
  if (requirePlaywright || fs.existsSync(verapdfPath)) {
    Builder.assertVerapdfCliIntegrity(path.join(root, 'assets'));
  }
  return { checkedFiles };
}

function assertSafeMcpbEntries(bundle) {
  const tarCmd = process.platform === 'win32' ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
  const listAttempts = process.platform === 'win32'
    ? [[tarCmd, ['-tf', path.basename(bundle)], { cwd: path.dirname(bundle) }]]
    : [['unzip', ['-Z1', bundle], {}], ['tar', ['-tf', bundle], {}]];
  let listed = null;
  let usedTar = process.platform === 'win32';
  for (const [cmd, args, extra] of listAttempts) {
    const res = spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024, ...extra });
    if (!res.error && res.status === 0) {
      listed = res;
      usedTar = (cmd === tarCmd || cmd === 'tar');
      break;
    }
  }
  if (!listed) {
    throw new Error('Could not inspect MCPB archive entries before extraction.');
  }
  const entries = String(listed.stdout || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (entries.length > 10000) throw new Error('MCPB archive exceeds entry limit.');
  for (const entry of entries) {
    const norm = entry.replace(/\\/g, '/');
    const segments = norm.split('/').filter((seg, idx, arr) => !(idx === arr.length - 1 && seg === ''));
    if (norm.startsWith('/') || /^[A-Za-z]:/.test(norm) || /[\x00-\x1f\x7f:]/.test(norm)
      || segments.some(seg => seg === '..' || /[. ]$/.test(seg) || /^(?:con|prn|aux|nul|clock\$|com[0-9¹²³]|lpt[0-9¹²³])(?:\.|$)/i.test(seg))) {
      throw new Error('MCPB archive contains an unsafe entry path: ' + entry);
    }
  }
  const verbose = usedTar
    ? spawnSync(tarCmd, ['-tvf', process.platform === 'win32' ? path.basename(bundle) : bundle], {
        encoding: 'utf8',
        windowsHide: true,
        ...(process.platform === 'win32' ? { cwd: path.dirname(bundle) } : {}),
        maxBuffer: 8 * 1024 * 1024,
      })
    : spawnSync('unzip', ['-Zl', bundle], { encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
  if (verbose.error || verbose.status !== 0) {
    throw new Error('Could not inspect MCPB archive entry modes before extraction.');
  }
  for (const line of String(verbose.stdout || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean)) {
    if (/^[lhcbps][rwxst-]{9}\b/.test(line) || (/^[-dlhcbps][rwxst-]{9}\b/.test(line) && /\s->\s/.test(line))) {
      throw new Error('MCPB archive contains a disallowed symlink or special entry.');
    }
  }
}

function extractArchive(bundle, destination) {
  assertSafeMcpbEntries(bundle);
  // (2026-08-16) Windows repair — BOTH prior rungs were broken here and had never worked:
  //   - tar.exe is bsdtar, which parses "C:\..." as a REMOTE host:path ("tar: Cannot connect
  //     to C: resolve failed"). Run it from the bundle's directory with a colon-free archive
  //     name instead.
  //   - `powershell -Command "...$args[0]..."` never populates $args (that only works with
  //     -File), so Expand-Archive received a null -LiteralPath every time. And Expand-Archive
  //     refuses non-.zip extensions like .mcpb anyway. Use the .NET ZipFile API with the
  //     quoted paths inlined — extension-agnostic and 5.1-safe.
  const psQuote = (s) => "'" + String(s).replace(/'/g, "''") + "'";
  const sysRoot = process.env.SystemRoot || 'C:\\Windows';
  const winTar = path.join(sysRoot, 'System32', 'tar.exe');
  const winPs = path.join(sysRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const attempts = process.platform === 'win32'
    ? [
        [winTar, ['-xf', path.basename(bundle), '-C', destination], { cwd: path.dirname(bundle) }],
        [winPs, ['-NoProfile', '-NonInteractive', '-Command',
          'Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory(' + psQuote(bundle) + ', ' + psQuote(destination) + ')']],
      ]
    : [['unzip', ['-q', bundle, '-d', destination]], ['tar', ['-xf', bundle, '-C', destination]]];
  const failures = [];
  for (const [command, args, opts] of attempts) {
    const result = spawnSync(command, args, { encoding: 'utf8', windowsHide: true, ...(opts || {}) });
    if (!result.error && result.status === 0) return;
    failures.push(command + ': ' + (result.error ? result.error.message : (result.stderr || 'exit ' + result.status).trim()));
  }
  throw new Error('Could not extract MCPB archive. ' + failures.join(' | '));
}

function rpcClient(proc, defaultTimeoutMs = DEFAULT_RPC_TIMEOUT_MS) {
  let buffer = '';
  let stderr = '';
  const pending = new Map();
  proc.stderr.setEncoding('utf8');
  proc.stderr.on('data', (chunk) => {
    stderr += chunk;
    if (stderr.length > 65536) stderr = stderr.slice(-65536);
  });
  proc.stdout.setEncoding('utf8');
  proc.stdout.on('data', (chunk) => {
    buffer += chunk;
    let newline;
    while ((newline = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      if (!line) continue;
      let message;
      try { message = JSON.parse(line, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { continue; }
      const reply = pending.get(message.id);
      if (reply) { pending.delete(message.id); reply(message); }
    }
  });
  return (id, method, params, timeoutMs = defaultTimeoutMs) => new Promise((resolve, reject) => {
    const boundedTimeoutMs = Math.max(1000, Math.min(300000, Number(timeoutMs) || DEFAULT_RPC_TIMEOUT_MS));
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error('Extracted MCPB timed out on ' + method + ': ' + stderr.slice(-1000)));
    }, boundedTimeoutMs);
    pending.set(id, (message) => {
      clearTimeout(timer);
      if (message.error) reject(new Error(method + ' failed: ' + JSON.stringify(message.error)));
      else resolve(message.result);
    });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
}

async function verifyArtifact(bundlePath = DEFAULT_BUNDLE, options = {}) {
  const bundle = path.resolve(bundlePath);
  if (!fs.existsSync(bundle)) throw new Error('MCPB artifact not found: ' + bundle);
  const extraction = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-mcpb-artifact-'));
  let proc;
  try {
    extractArchive(bundle, extraction);
    const manifest = JSON.parse(readRegularFileBounded(path.join(extraction, 'manifest.json'), 2 * 1024 * 1024, 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    if (manifest.manifest_version !== '0.4') throw new Error('Unexpected manifest version: ' + manifest.manifest_version);
    const manifestNames = validatedToolNames(manifest.tools, 'Artifact manifest');
    if (options.assertSourceParity !== false) {
      assertSourceParity(manifest);
      assertSourceBytes(extraction, undefined, options);
      if (options.onVerifiedFiles) options.onVerifiedFiles(extraction);
    }
    if (!manifest.server || typeof manifest.server.entry_point !== 'string' || !manifest.server.entry_point.trim()) {
      throw new Error('Artifact manifest is missing server.entry_point');
    }
    const realExtraction = fs.realpathSync(extraction);
    const candidateEntry = path.resolve(realExtraction, manifest.server.entry_point);
    if (!fs.existsSync(candidateEntry)) throw new Error('Artifact server entry point is missing: ' + manifest.server.entry_point);
    const entry = fs.realpathSync(candidateEntry);
    const relEntry = path.relative(realExtraction, entry);
    if (!relEntry || relEntry === '..' || relEntry.startsWith('..' + path.sep) || path.isAbsolute(relEntry) || !fs.lstatSync(entry).isFile()) {
      throw new Error('Artifact server entry point escapes extraction directory: ' + manifest.server.entry_point);
    }
    const env = {
      ...process.env,
      ALLOFLOW_MCP_ASSETS_DIR: path.join(extraction, 'assets'),
      ALLOFLOW_MCP_SKILLS_DIR: path.join(extraction, 'skills'),
      ALLOFLOW_MCP_STATE_DIR: path.join(extraction, '.verification-state'),
      ALLOFLOW_MCP_NO_KEY_FILES: '1',
    };
    delete env.GEMINI_API_KEY;
    delete env.NODE_PATH;
    proc = spawn(process.execPath, [entry], { cwd: extraction, env, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    const rpc = rpcClient(proc);
    const initialized = await rpc(1, 'initialize', {
      protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'mcpb-artifact-verifier', version: '1' },
    });
    if (initialized.serverInfo.name !== 'alloflow-remediation') throw new Error('Extracted artifact started the wrong MCP server');
    if (initialized.serverInfo.version !== manifest.version) {
      throw new Error('Extracted server version ' + initialized.serverInfo.version + ' does not match artifact manifest version ' + manifest.version);
    }
    if (!initialized.capabilities || !initialized.capabilities.extensions || !initialized.capabilities.extensions['io.modelcontextprotocol/skills']) throw new Error('Extracted artifact did not advertise its bundled skill');
    if (!initialized.capabilities.prompts || initialized.capabilities.prompts.listChanged !== false) throw new Error('Extracted artifact did not advertise its stable prompt registry');
    const skillUri = 'skill://alloflow-remediation/alloflow-pdf-remediation/SKILL.md';
    const skillList = await rpc(2, 'skills/list', {});
    if (!skillList.skills || skillList.skills.length !== 1 || skillList.skills[0].uri !== skillUri) throw new Error('Extracted artifact did not list exactly the canonical remediation skill');
    const skillRead = await rpc(3, 'resources/read', { uri: skillUri });
    const skillText = skillRead && skillRead.contents && skillRead.contents[0] && skillRead.contents[0].text;
    if (!skillText || !skillText.includes('## Inspect capabilities before choosing a path')) throw new Error('Extracted artifact returned stale or missing skill content');
    const digest = 'sha256:' + crypto.createHash('sha256').update(Buffer.from(skillText, 'utf8')).digest('hex');
    if (skillList.skills[0].resources[0].digest !== digest) throw new Error('Extracted artifact skill digest does not match its bytes');
    const promptList = await rpc(4, 'prompts/list', {});
    if (!promptList.prompts || promptList.prompts.length !== 1 || promptList.prompts[0].name !== 'remediate_document') throw new Error('Extracted artifact did not list exactly the remediation prompt');
    const prompt = await rpc(5, 'prompts/get', { name: 'remediate_document', arguments: { document: 'the user-attached PDF', goal: 'full accessibility remediation' } });
    const promptText = prompt && prompt.messages && prompt.messages[0] && prompt.messages[0].content && prompt.messages[0].content.text;
    if (!promptText || !promptText.includes('## Inspect capabilities before choosing a path') || !promptText.includes('Document reference: the user-attached PDF')) throw new Error('Extracted artifact prompt is not backed by the canonical skill');
    const listed = await rpc(6, 'tools/list', {});
    const servedNames = validatedToolNames(listed && listed.tools, 'Extracted server');
    if (JSON.stringify(manifestNames) !== JSON.stringify(servedNames)) throw new Error('Artifact manifest and extracted server tool registries differ');
    const called = await rpc(7, 'tools/call', { name: 'remediation_capabilities', arguments: {} });
    const capabilities = called.structuredContent;
    if (!capabilities || !capabilities.vendorAssets || !capabilities.vendorAssets.hashVerified) throw new Error('Extracted artifact vendor hashes did not verify');
    if (!Object.values(capabilities.pipelineModulesPresent || {}).every(Boolean)) throw new Error('Extracted artifact is missing remediation pipeline modules');
    if (!capabilities.keylessModeAvailable) throw new Error('Extracted artifact did not expose keyless mode');
    if (options.requirePlaywright && !capabilities.playwrightAvailable) throw new Error('Distribution artifact does not contain a resolvable Playwright runtime');
    if(options.requirePlaywright && (!capabilities.narration?.epubVerification?.epubcheck?.installed || !capabilities.narration?.epubVerification?.ace?.installed))throw new Error('Distribution artifact is missing its EPUB verification runtimes');
    const epubRuntime = options.requirePlaywright ? verifyPackagedEpubRuntime(extraction, { env }) : { passed: false };
    const httpProbe = options.skipHttpProbe ? { httpTransport: false } : await probeHttpTransport(entry, env, manifest.version);
    return {
      httpTransport: httpProbe.httpTransport,
      bundle,
      version: manifest.version,
      bytes: fs.statSync(bundle).size,
      tools: servedNames.length,
      skills: skillList.skills.length,
      prompts: promptList.prompts.length,
      vendorFiles: capabilities.vendorAssets.files,
      playwrightAvailable: capabilities.playwrightAvailable,
      chromiumInstalled: capabilities.chromiumInstalled,
      epubRuntimeVerified: epubRuntime.passed,
    };
  } finally {
    if (proc && proc.exitCode === null && proc.signalCode === null) {
      await new Promise((resolveExit) => {
        const timer = setTimeout(resolveExit, 5000);
        proc.once('exit', () => { clearTimeout(timer); resolveExit(); });
        proc.stdin.end();
        proc.kill();
      });
    }
    fs.rmSync(extraction, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

async function main() {
  const args = process.argv.slice(2);
  const requirePlaywright = args.includes('--require-playwright');
  const corePdf = args.includes('--core-pdf');
  const allowSourceDrift = args.includes('--allow-source-drift');
  const bundle = args.find((arg) => arg !== '--require-playwright' && arg !== '--core-pdf' && arg !== '--allow-source-drift') || DEFAULT_BUNDLE;
  const result = await verifyArtifact(bundle, { requirePlaywright, corePdf, assertSourceParity: !allowSourceDrift });
  process.stdout.write('MCPB ARTIFACT: PASS (v' + result.version + ', ' + result.tools + ' tools, ' + result.skills + ' skill, ' + result.prompts + ' prompt, ' + result.vendorFiles + ' hashed vendor files, ' + (result.httpTransport ? 'HTTP transport probed, ' : '') + result.bytes + ' bytes)\n');
}

module.exports = { extractArchive, rpcClient, verifyArtifact, verifyPackagedEpubRuntime, validatedToolNames, assertSourceParity, assertSourceBytes, assertRuntimeManifest, DEFAULT_BUNDLE, DEFAULT_RPC_TIMEOUT_MS };
if (require.main === module) main().catch((error) => { console.error('[verify-mcpb] ERROR: ' + error.stack); process.exitCode = 1; });
