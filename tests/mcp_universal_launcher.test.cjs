'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { spawn, spawnSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const CONNECTOR_VERSION = require(path.join(REPO_ROOT, 'desktop', 'mcp', 'connector_version.cjs'));
const LAUNCHER_ROOT = path.join(REPO_ROOT, 'desktop', 'mcp', 'launcher');
const LAUNCHER_PKG = require(path.join(LAUNCHER_ROOT, 'package.json'));
const LAUNCHER_BIN = path.join(LAUNCHER_ROOT, 'bin', 'alloflow-remediation-mcp.cjs');
const bm = require(path.join(LAUNCHER_ROOT, 'lib', 'bundle_manager.cjs'));
const hs = require(path.join(LAUNCHER_ROOT, 'lib', 'host_setup.cjs'));

// Minimal ZIP builder for deterministic positive and negative security tests.
function buildZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const rawData = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(String(entry.data || ''), 'utf8');
    const method = entry.method === 8 ? 8 : 0;
    const payload = method === 8 ? zlib.deflateRawSync(rawData) : rawData;
    const crc = entry.corruptCrc ? 0xdeadbeef : (zlib.crc32(rawData) >>> 0);
    const externalAttr = entry.externalAttr || 0;
    const versionMadeBy = entry.versionMadeBy !== undefined ? entry.versionMadeBy : (3 << 8) | 20;

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(0, 6);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(0, 10);
    lfh.writeUInt16LE(0, 12);
    lfh.writeUInt32LE(crc >>> 0, 14);
    lfh.writeUInt32LE(payload.length, 18);
    lfh.writeUInt32LE(rawData.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(versionMadeBy, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0, 8);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0, 14);
    cdh.writeUInt32LE(crc >>> 0, 16);
    cdh.writeUInt32LE(payload.length, 20);
    cdh.writeUInt32LE(rawData.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE(externalAttr >>> 0, 38);
    cdh.writeUInt32LE(offset, 42);

    localParts.push(lfh, nameBuf, payload);
    centralParts.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + payload.length;
  }

  const cdBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-launcher-test-'));
  return Promise.resolve()
    .then(() => fn(dir))
    .finally(() => {
      fs.rmSync(dir, { recursive: true, force: true });
    });
}

test('launcher package version matches desktop/mcp/connector_version.cjs and has zero runtime deps', () => {
  assert.equal(LAUNCHER_PKG.version, CONNECTOR_VERSION);
  assert.deepEqual(LAUNCHER_PKG.dependencies || {}, {});
});

test('download URL and SHA256SUMS guards reject untrusted URLs and malformed inputs', () => {
  const goodUrl = bm.releaseAssetUrl('0.12.0', 'alloflow-remediation.mcpb');
  assert.equal(goodUrl, 'https://github.com/Apomera/AlloFlow/releases/download/mcpb-v0.12.0/alloflow-remediation.mcpb');
  assert.doesNotThrow(() => bm.assertAllowedDownloadUrl(goodUrl));

  assert.throws(() => bm.assertAllowedDownloadUrl('http://github.com/Apomera/AlloFlow/x'), /non-HTTPS/i);
  assert.throws(() => bm.assertAllowedDownloadUrl('https://evil.example.com/a.mcpb'), /untrusted download host/i);
  assert.throws(() => bm.releaseAssetUrl('../0.12.0', 'alloflow-remediation.mcpb'), /Invalid release version/i);

  const sampleHash = 'a'.repeat(64);
  assert.equal(bm.parseSha256Sums(`${sampleHash}  alloflow-remediation.mcpb\n`), sampleHash);
  assert.throws(() => bm.parseSha256Sums(`${sampleHash}  other-file.zip\n`), /Could not find SHA-256/i);
});

test('extractZipSafe extracts valid stored/deflated files and rejects zip-slip, symlinks, absolute paths, and bad CRC', async () => {
  await withTempDir(async (tmp) => {
    const validZip = path.join(tmp, 'valid.zip');
    fs.writeFileSync(validZip, buildZip([
      { name: 'hello.txt', data: 'stored hello', method: 0 },
      { name: 'nested/world.txt', data: 'deflated world '.repeat(20), method: 8 },
    ]));
    const outValid = path.join(tmp, 'out-valid');
    const res = bm.extractZipSafe(validZip, outValid);
    assert.equal(res.files, 2);
    assert.equal(fs.readFileSync(path.join(outValid, 'hello.txt'), 'utf8'), 'stored hello');
    assert.equal(fs.readFileSync(path.join(outValid, 'nested', 'world.txt'), 'utf8'), 'deflated world '.repeat(20));

    // Zip-slip traversal
    const slipZip = path.join(tmp, 'slip.zip');
    fs.writeFileSync(slipZip, buildZip([{ name: '../escape.txt', data: 'nope' }]));
    assert.throws(() => bm.extractZipSafe(slipZip, path.join(tmp, 'out-slip')), /traversal/i);

    // Absolute path
    const absZip = path.join(tmp, 'abs.zip');
    fs.writeFileSync(absZip, buildZip([{ name: '/etc/passwd', data: 'nope' }]));
    assert.throws(() => bm.extractZipSafe(absZip, path.join(tmp, 'out-abs')), /absolute/i);

    // Backslash path
    const bsZip = path.join(tmp, 'bs.zip');
    fs.writeFileSync(bsZip, buildZip([{ name: 'a\\..\\escape.txt', data: 'nope' }]));
    assert.throws(() => bm.extractZipSafe(bsZip, path.join(tmp, 'out-bs')), /backslash/i);

    // POSIX symlink
    const symZip = path.join(tmp, 'sym.zip');
    fs.writeFileSync(symZip, buildZip([{ name: 'link', data: '/tmp/target', externalAttr: (0o120777 << 16) >>> 0 }]));
    assert.throws(() => bm.extractZipSafe(symZip, path.join(tmp, 'out-sym')), /symlink/i);

    // Corrupted CRC-32
    const badCrcZip = path.join(tmp, 'badcrc.zip');
    fs.writeFileSync(badCrcZip, buildZip([{ name: 'file.txt', data: 'abc', corruptCrc: true }]));
    assert.throws(() => bm.extractZipSafe(badCrcZip, path.join(tmp, 'out-crc')), /CRC-32/i);
  });
});

test('multi-host setup supports dry-run, preserves existing configs, installs Antigravity plugin & Codex skill, is idempotent, and uninstalls cleanly', async () => {
  await withTempDir(async (tmp) => {
    const home = path.join(tmp, 'home');
    const workspace = path.join(tmp, 'workspace');
    const bundleRoot = path.join(tmp, 'bundle');
    const allowedDir = path.join(tmp, 'docs');
    fs.mkdirSync(path.join(home, '.codex'), { recursive: true });
    fs.mkdirSync(path.join(home, '.gemini', 'config'), { recursive: true });
    fs.mkdirSync(path.join(home, '.cursor'), { recursive: true });
    fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
    fs.mkdirSync(workspace, { recursive: true });
    fs.mkdirSync(allowedDir, { recursive: true });

    // Minimal fixture bundle paths
    fs.mkdirSync(path.join(bundleRoot, 'server'), { recursive: true });
    fs.mkdirSync(path.join(bundleRoot, 'assets'), { recursive: true });
    fs.mkdirSync(path.join(bundleRoot, 'skills', bm.SKILL_NAME), { recursive: true });
    const skillSource = path.join(REPO_ROOT, 'agent_skills', bm.SKILL_NAME, 'SKILL.md');
    fs.copyFileSync(skillSource, path.join(bundleRoot, 'skills', bm.SKILL_NAME, 'SKILL.md'));
    const bundle = {
      bundleDir: bundleRoot,
      version: CONNECTOR_VERSION,
      serverEntry: path.join(bundleRoot, 'server', 'alloflow-remediation-mcp-stdio.cjs'),
      assetsDir: path.join(bundleRoot, 'assets'),
      skillsDir: path.join(bundleRoot, 'skills'),
      skillFile: path.join(bundleRoot, 'skills', bm.SKILL_NAME, 'SKILL.md'),
      mcpbPath: path.join(bundleRoot, 'alloflow-remediation.mcpb'),
    };

    // Pre-existing configs that MUST be preserved
    const initialCodexToml = '# User Codex settings\nmodel = "gpt-5"\n\n[mcp_servers.other-tool]\ncommand = "echo"\nargs = ["hi"]\n';
    fs.writeFileSync(path.join(home, '.codex', 'config.toml'), initialCodexToml, 'utf8');
    fs.writeFileSync(path.join(home, '.gemini', 'settings.json'), JSON.stringify({ theme: 'dark', mcpServers: { keepMe: { command: 'node', args: ['x.js'] } } }, null, 2), 'utf8');
    fs.writeFileSync(path.join(home, '.cursor', 'mcp.json'), JSON.stringify({ mcpServers: { existing: { command: 'python', args: ['a.py'] } } }, null, 2), 'utf8');

    const detected = hs.detectInstalledHosts(home);
    assert.deepEqual(detected.sort(), ['antigravity', 'claude-code', 'codex', 'cursor', 'gemini-cli']);

    // Dry-run must write nothing
    const dryAntigravity = hs.configureHost('antigravity', bundle, { homeDir: home, dryRun: true });
    assert.equal(dryAntigravity.status, 'dry-run');
    assert.equal(fs.existsSync(path.join(home, '.gemini', 'config', 'plugins', 'alloflow-remediation')), false);

    // Real setup across all hosts
    for (const host of hs.SUPPORTED_HOSTS) {
      hs.configureHost(host, bundle, { homeDir: home, workspaceDir: workspace, allowedRoots: allowedDir });
    }
    // Idempotent second run on Codex must not duplicate sections
    hs.configureHost('codex', bundle, { homeDir: home, allowedRoots: allowedDir });

    // Verify Antigravity plugin
    const agPluginDir = path.join(home, '.gemini', 'config', 'plugins', 'alloflow-remediation');
    const agPlugin = JSON.parse(fs.readFileSync(path.join(agPluginDir, 'plugin.json'), 'utf8'));
    const allowedTopFields = new Set(['name', 'displayName', 'version', 'description', 'author', 'homepage', 'repository', 'logo', 'suggestedPrompts', 'disabled']);
    for (const k of Object.keys(agPlugin)) assert.ok(allowedTopFields.has(k), `Unexpected plugin.json key: ${k}`);
    assert.equal(agPlugin.name, 'alloflow-remediation');
    assert.equal(agPlugin.version, CONNECTOR_VERSION);
    assert.equal(agPlugin.suggestedPrompts.length, 3);
    const agMcp = JSON.parse(fs.readFileSync(path.join(agPluginDir, 'mcp_config.json'), 'utf8'));
    assert.equal(agMcp.mcpServers['alloflow-remediation'].args[0], bundle.serverEntry);
    assert.equal(agMcp.mcpServers['alloflow-remediation'].env.ALLOFLOW_MCP_NO_KEY_FILES, '1');
    assert.equal(agMcp.mcpServers['alloflow-remediation'].env.ALLOFLOW_MCP_ALLOWED_ROOTS, path.resolve(allowedDir));
    assert.equal(fs.existsSync(path.join(agPluginDir, 'skills', bm.SKILL_NAME, 'SKILL.md')), true);

    // Verify Codex TOML & skill
    const codexToml = fs.readFileSync(path.join(home, '.codex', 'config.toml'), 'utf8');
    assert.match(codexToml, /model = "gpt-5"/);
    assert.match(codexToml, /\[mcp_servers\.other-tool\]/);
    assert.equal((codexToml.match(/\[mcp_servers\.alloflow-remediation\]/g) || []).length, 1);
    assert.match(codexToml, /tool_timeout_sec = 1800/);
    assert.match(codexToml, /ALLOFLOW_MCP_NO_KEY_FILES = "1"/);
    assert.doesNotMatch(codexToml, /GEMINI_API_KEY/);
    assert.equal(fs.existsSync(path.join(home, '.codex', 'config.toml.alloflow.bak')), true);
    assert.equal(fs.existsSync(path.join(home, '.agents', 'skills', bm.SKILL_NAME, 'SKILL.md')), true);

    // Verify Gemini CLI, Cursor, Claude Code, VS Code preserve existing keys
    const geminiSettings = JSON.parse(fs.readFileSync(path.join(home, '.gemini', 'settings.json'), 'utf8'));
    assert.equal(geminiSettings.theme, 'dark');
    assert.ok(geminiSettings.mcpServers.keepMe);
    assert.equal(geminiSettings.mcpServers['alloflow-remediation'].timeout, 1800000);

    const cursorCfg = JSON.parse(fs.readFileSync(path.join(home, '.cursor', 'mcp.json'), 'utf8'));
    assert.ok(cursorCfg.mcpServers.existing);
    assert.ok(cursorCfg.mcpServers['alloflow-remediation']);

    const vscodeCfg = JSON.parse(fs.readFileSync(path.join(workspace, '.vscode', 'mcp.json'), 'utf8'));
    assert.equal(vscodeCfg.servers['alloflow-remediation'].type, 'stdio');

    // Uninstall removes only AlloFlow entries and keeps unrelated configs
    for (const host of hs.SUPPORTED_HOSTS) {
      hs.uninstallHost(host, { homeDir: home, workspaceDir: workspace });
    }
    assert.equal(fs.existsSync(agPluginDir), false);
    assert.equal(fs.existsSync(path.join(home, '.agents', 'skills', bm.SKILL_NAME)), false);
    const codexAfter = fs.readFileSync(path.join(home, '.codex', 'config.toml'), 'utf8');
    assert.match(codexAfter, /\[mcp_servers\.other-tool\]/);
    assert.doesNotMatch(codexAfter, /\[mcp_servers\.alloflow-remediation\]/);
    const geminiAfter = JSON.parse(fs.readFileSync(path.join(home, '.gemini', 'settings.json'), 'utf8'));
    assert.ok(geminiAfter.mcpServers.keepMe);
    assert.equal('alloflow-remediation' in geminiAfter.mcpServers, false);
  });
});

test('launcher CLI boots the real built v0.12.0 MCPB bundle over stdio and passes SHA-256 verification', async (t) => {
  const realBundle = path.join(REPO_ROOT, 'desktop', 'dist', 'mcpb', 'alloflow-remediation.mcpb');
  if (!fs.existsSync(realBundle)) {
    t.skip('Built MCPB artifact not present at desktop/dist/mcpb/alloflow-remediation.mcpb');
    return;
  }

  await withTempDir(async (tmp) => {
    const cacheDir = path.join(tmp, 'cache');

    // Bad --sha256 must fail closed
    const badRes = spawnSync(process.execPath, [
      LAUNCHER_BIN, 'print-config', '--host', 'codex', '--bundle', realBundle, '--sha256', '0'.repeat(64), '--cache-dir', cacheDir,
    ], { encoding: 'utf8', windowsHide: true });
    assert.notEqual(badRes.status, 0);
    assert.match(badRes.stderr, /SHA-256 mismatch/i);

    // Valid print-config extracts via pure-Node ZIP reader & validates against sibling SHA256SUMS.txt
    const printRes = spawnSync(process.execPath, [
      LAUNCHER_BIN, 'print-config', '--host', 'codex', '--bundle', realBundle, '--cache-dir', cacheDir,
    ], { encoding: 'utf8', windowsHide: true, timeout: 60000 });
    assert.equal(printRes.status, 0, printRes.stderr);
    assert.match(printRes.stdout, /\[mcp_servers\.alloflow-remediation\]/);
    assert.match(printRes.stdout, /tool_timeout_sec = 1800/);

    // Boot real MCP server through the launcher (cache hit!) and verify stdio JSON-RPC initialize
    const child = spawn(process.execPath, [
      LAUNCHER_BIN, 'run', '--bundle', realBundle, '--cache-dir', cacheDir,
    ], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });

    const reply = await new Promise((resolve, reject) => {
      let stdout = '';
      let stderr = '';
      const timer = setTimeout(() => {
        child.kill();
        reject(new Error('Timed out waiting for MCP initialize over launcher stdio: ' + stderr));
      }, 30000);
      child.stderr.on('data', (c) => { stderr += c.toString('utf8'); });
      child.stdout.on('data', (c) => {
        stdout += c.toString('utf8');
        const idx = stdout.indexOf('\n'); // allow-raw-slice: streaming chunk newline split
        if (idx >= 0) {
          const line = stdout.slice(0, idx).trim(); // allow-raw-slice: streaming chunk newline split
          if (line) {
            clearTimeout(timer);
            try { resolve(JSON.parse(line)); }
            catch (err) { reject(err); }
          }
        }
      });
      child.on('error', (err) => { clearTimeout(timer); reject(err); });
      child.stdin.write(JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'launcher-e2e', version: '1' } },
      }) + '\n');
    });

    child.kill();
    assert.equal(reply.id, 1);
    assert.equal(reply.result.serverInfo.name, 'alloflow-remediation');
    assert.equal(reply.result.serverInfo.version, CONNECTOR_VERSION);

    // Doctor check runs cleanly
    const doctorRes = spawnSync(process.execPath, [
      LAUNCHER_BIN, 'doctor', '--json', '--cache-dir', cacheDir,
    ], { encoding: 'utf8', windowsHide: true });
    assert.equal(doctorRes.status, 0, doctorRes.stderr);
    const doctorJson = JSON.parse(doctorRes.stdout);
    assert.equal(doctorJson.launcherVersion, CONNECTOR_VERSION);
    assert.equal(doctorJson.node.supported, true);
  });
});
