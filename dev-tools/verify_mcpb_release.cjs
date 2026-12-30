#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Wave 37 — Cross-Platform .mcpb Release Verifier.
 *
 * Verifies:
 *   1. alloflow_doctor.cjs reports 0 fail checks and verified .mcpb SHA-256.
 *   2. Exact version parity across connector_version.cjs, launcher/package.json,
 *      runtime/package.json, runtime/package-lock.json, buildManifest().version,
 *      MCPB_RELEASE.md, and the packaged .mcpb manifest.json.
 *   3. .mcpb ZIP integrity: staging/ absent, 512x512 icon.png, >= 4 prompts,
 *      50 default tools, user_config.toolsets, and 8/8 Bar 2 modules byte-identical.
 *   4. services/alloflow-remote-mcp runner:check + typecheck (unless --skip-remote).
 *   5. Sequential Wave 20–37 Vitest regression sweep (unless --skip-vitest).
 *
 * Usage:
 *   node dev-tools/verify_mcpb_release.cjs [--skip-vitest] [--skip-remote] [--json] [--help]
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { execFileSync } = require('node:child_process');
const Doctor = require('./alloflow_doctor.cjs');

const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_MCPB_PATH = path.join(REPO_ROOT, 'desktop', 'dist', 'mcpb', 'alloflow-remediation.mcpb');
const DEFAULT_STAGING_DIR = path.join(REPO_ROOT, 'desktop', 'dist', 'mcpb', 'staging');

const BAR2_MODULES = Object.freeze([
  'cms_adapters.cjs',
  'day2_intake_queue.cjs',
  'decision_model_adapter.cjs',
  'messy_pdf_auto_rescue.cjs',
  'messy_pdf_heuristics.cjs',
  'ocr_routing_policy.cjs',
  'review_hotspot_analyzer.cjs',
  'review_workbench_builder.cjs',
]);

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function readPngDimensions(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 24) return null;
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!buf.subarray(0, 8).equals(sig)) return null;
  if (buf.subarray(12, 16).toString('ascii') !== 'IHDR') return null;
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function resolveNpmCliJs() {
  const candidates = [
    path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    path.join(path.dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

const MAX_RELEASE_JSON_BYTES = 16 * 1024 * 1024;
const MAX_RELEASE_SOURCE_BYTES = 16 * 1024 * 1024;
const MAX_MCPB_ARCHIVE_BYTES = 512 * 1024 * 1024;
const MAX_MCPB_ENTRY_UNCOMPRESSED_BYTES = 64 * 1024 * 1024;

function safeJsonReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
  return value;
}

function readRegularBufferNoFollow(filePath, maxBytes) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error(`Unsafe, non-regular, or oversized file: ${filePath}`);
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error(`Unsafe, non-regular, or oversized file after open: ${filePath}`);
    }
    const buf = Buffer.allocUnsafe(st.size);
    let offset = 0;
    while (offset < st.size) {
      const n = fs.readSync(fd, buf, offset, st.size - offset, offset);
      if (n <= 0) break;
      offset += n;
    }
    return offset === st.size ? buf : buf.subarray(0, offset);
  } finally {
    fs.closeSync(fd);
  }
}

function readJsonFile(filePath) {
  return JSON.parse(readRegularBufferNoFollow(filePath, MAX_RELEASE_JSON_BYTES).toString('utf8'), safeJsonReviver);
}

function readConnectorVersion(rootDir) {
  const mod = require(path.join(rootDir, 'desktop', 'mcp', 'connector_version.cjs'));
  if (typeof mod === 'string') return mod;
  if (mod && typeof mod.CONNECTOR_VERSION === 'string') return mod.CONNECTOR_VERSION;
  if (mod && typeof mod.VERSION === 'string') return mod.VERSION;
  if (mod && typeof mod.version === 'string') return mod.version;
  return null;
}

function inspectMcpbViaNode(mcpbPath, bar2Modules, allServerFiles = []) {
  const buf = readRegularBufferNoFollow(mcpbPath, MAX_MCPB_ARCHIVE_BYTES);
  if (buf.length < 22) {
    throw new Error('MCPB archive is missing or unsafe: ' + mcpbPath);
  }
  let eocdOffset = -1;
  const minOffset = Math.max(0, buf.length - 22 - 65535);
  for (let i = buf.length - 22; i >= minOffset; i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50 && i + 22 + buf.readUInt16LE(i + 20) === buf.length) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error('Invalid ZIP archive: EOCD not found.');
  const entryCount = buf.readUInt16LE(eocdOffset + 10);
  const cdSize = buf.readUInt32LE(eocdOffset + 12);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);
  if (cdOffset + cdSize > buf.length) throw new Error('Invalid ZIP archive: Central Directory out of bounds.');

  const wantedServerSet = new Set([
    ...bar2Modules.map((m) => 'server/' + m),
    ...allServerFiles.map((m) => 'server/' + m),
  ]);
  const readEntryBytes = (entry) => {
    const lfh = entry.localHeaderOffset;
    if (lfh + 30 > cdOffset || buf.readUInt32LE(lfh) !== 0x04034b50) {
      throw new Error('Invalid ZIP local header for ' + entry.name);
    }
    const nameLen = buf.readUInt16LE(lfh + 26);
    const extraLen = buf.readUInt16LE(lfh + 28);
    const start = lfh + 30 + nameLen + extraLen;
    if (start + entry.compressedSize > cdOffset) {
      throw new Error('ZIP entry payload out of bounds for ' + entry.name);
    }
    if (entry.uncompressedSize > MAX_MCPB_ENTRY_UNCOMPRESSED_BYTES) {
      throw new Error('ZIP entry exceeds uncompressed size bound for ' + entry.name);
    }
    const comp = buf.subarray(start, start + entry.compressedSize);
    if (entry.method === 0) return comp;
    if (entry.method === 8) return zlib.inflateRawSync(comp, { maxOutputLength: Math.max(entry.uncompressedSize, 1) });
    throw new Error('Unsupported ZIP compression method ' + entry.method + ' for ' + entry.name);
  };

  let cursor = cdOffset;
  const entries = new Map();
  for (let i = 0; i < entryCount; i += 1) {
    if (cursor + 46 > cdOffset + cdSize || buf.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error('Corrupt ZIP Central Directory.');
    }
    const method = buf.readUInt16LE(cursor + 10);
    const compressedSize = buf.readUInt32LE(cursor + 20);
    const uncompressedSize = buf.readUInt32LE(cursor + 24);
    const nameLen = buf.readUInt16LE(cursor + 28);
    const extraLen = buf.readUInt16LE(cursor + 30);
    const commentLen = buf.readUInt16LE(cursor + 32);
    const localHeaderOffset = buf.readUInt32LE(cursor + 42);
    const name = buf.subarray(cursor + 46, cursor + 46 + nameLen).toString('utf8');
    cursor += 46 + nameLen + extraLen + commentLen;
    entries.set(name, { name, method, compressedSize, uncompressedSize, localHeaderOffset });
  }

  const safeParse = (raw) => JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
  const out = {
    entryCount: entries.size,
    hasManifest: entries.has('manifest.json'),
    hasIcon: entries.has('icon.png'),
    bar2Hashes: {},
    serverHashes: {},
  };
  if (out.hasManifest) {
    out.manifest = safeParse(readEntryBytes(entries.get('manifest.json')).toString('utf8'));
  }
  if (out.hasIcon) {
    out.iconPngBase64 = readEntryBytes(entries.get('icon.png')).toString('base64');
  }
  for (const key of wantedServerSet) {
    const modName = key.slice('server/'.length);
    const hash = entries.has(key) ? sha256Buffer(readEntryBytes(entries.get(key))) : null;
    if (bar2Modules.includes(modName)) out.bar2Hashes[modName] = hash;
    if (allServerFiles.includes(modName)) out.serverHashes[modName] = hash;
  }
  return out;
}

function verifyMcpbZipContents(opts = {}) {
  const rootDir = opts.repoRoot ? path.resolve(opts.repoRoot) : REPO_ROOT;
  const mcpbPath = opts.mcpbPath ? path.resolve(opts.mcpbPath) : DEFAULT_MCPB_PATH;
  const stagingDir = opts.stagingDir ? path.resolve(opts.stagingDir) : DEFAULT_STAGING_DIR;

  if (!fs.existsSync(mcpbPath)) {
    return { ok: false, error: `Missing .mcpb artifact: ${mcpbPath}` };
  }
  let allServerFiles = [];
  try {
    const buildMcpb = require(path.join(rootDir, 'desktop', 'mcp', 'build_mcpb.cjs'));
    if (Array.isArray(buildMcpb.SERVER_FILES)) allServerFiles = buildMcpb.SERVER_FILES.slice();
  } catch (_) {
    allServerFiles = [];
  }
  const zipData = inspectMcpbViaNode(mcpbPath, BAR2_MODULES, allServerFiles);
  const stagingRemoved = !fs.existsSync(stagingDir);

  let iconDims = null;
  if (zipData.hasIcon && zipData.iconPngBase64) {
    iconDims = readPngDimensions(Buffer.from(zipData.iconPngBase64, 'base64'));
  }
  const icon512 = Boolean(iconDims && iconDims.width === 512 && iconDims.height === 512);

  const manifest = zipData.manifest || {};
  const toolsCount = Array.isArray(manifest.tools) ? manifest.tools.length : 0;
  const promptsCount = Array.isArray(manifest.prompts) ? manifest.prompts.length : 0;
  const hasToolsetConfig = Boolean(
    manifest.user_config &&
    typeof manifest.user_config === 'object' &&
    Object.prototype.hasOwnProperty.call(manifest.user_config, 'toolsets')
  );

  const hashSourceNoFollow = (srcPath) => {
    try {
      return sha256Buffer(readRegularBufferNoFollow(srcPath, MAX_RELEASE_SOURCE_BYTES));
    } catch (_) {
      return null;
    }
  };

  const bar2Details = {};
  let bar2Matches = 0;
  for (const modName of BAR2_MODULES) {
    const srcPath = path.join(rootDir, 'desktop', 'mcp', modName);
    const zipHash = zipData.bar2Hashes ? zipData.bar2Hashes[modName] : null;
    const srcHash = hashSourceNoFollow(srcPath);
    const match = Boolean(zipHash && srcHash && zipHash === srcHash);
    if (match) bar2Matches++;
    bar2Details[modName] = { match, zipHash: zipHash ? zipHash.slice(0, 12) : null, srcHash: srcHash ? srcHash.slice(0, 12) : null };
  }
  const bar2AllMatch = bar2Matches === BAR2_MODULES.length;

  let serverFilesPresent = 0;
  let serverFilesMatches = 0;
  const serverFilesMismatched = [];
  for (const modName of allServerFiles) {
    const srcPath = path.join(rootDir, 'desktop', 'mcp', modName);
    const zipHash = zipData.serverHashes ? zipData.serverHashes[modName] : null;
    if (zipHash) serverFilesPresent++;
    const srcHash = hashSourceNoFollow(srcPath);
    if (zipHash && srcHash && zipHash === srcHash) serverFilesMatches++;
    else serverFilesMismatched.push(modName);
  }
  const serverFilesAllMatch = allServerFiles.length === 0 || (serverFilesPresent === allServerFiles.length && serverFilesMatches === allServerFiles.length);

  const ok = Boolean(
    stagingRemoved &&
    zipData.hasManifest &&
    icon512 &&
    promptsCount >= 4 &&
    toolsCount === 50 &&
    hasToolsetConfig &&
    bar2AllMatch &&
    serverFilesAllMatch
  );

  return {
    ok,
    entryCount: zipData.entryCount,
    stagingRemoved,
    manifestVersion: manifest.version || null,
    iconDims,
    icon512,
    promptsCount,
    toolsCount,
    hasToolsetConfig,
    bar2Matches,
    bar2Total: BAR2_MODULES.length,
    bar2AllMatch,
    bar2Details,
    serverFilesPresent,
    serverFilesMatches,
    serverFilesTotal: allServerFiles.length,
    serverFilesAllMatch,
    serverFilesMismatched,
  };
}

function verifyVersionParity(opts = {}) {
  const rootDir = opts.repoRoot ? path.resolve(opts.repoRoot) : REPO_ROOT;
  const zipManifestVersion = opts.zipManifestVersion || null;

  const connectorVersion = readConnectorVersion(rootDir);
  const launcherPkg = readJsonFile(path.join(rootDir, 'desktop', 'mcp', 'launcher', 'package.json'));
  const runtimePkg = readJsonFile(path.join(rootDir, 'desktop', 'mcp', 'runtime', 'package.json'));
  const runtimeLock = readJsonFile(path.join(rootDir, 'desktop', 'mcp', 'runtime', 'package-lock.json'));
  const buildMcpb = require(path.join(rootDir, 'desktop', 'mcp', 'build_mcpb.cjs'));
  const builtManifestVersion = buildMcpb.buildManifest().version;
  const releaseNotes = readRegularBufferNoFollow(path.join(rootDir, 'desktop', 'mcp', 'MCPB_RELEASE.md'), MAX_RELEASE_SOURCE_BYTES).toString('utf8');

  const versions = {
    connector_version: connectorVersion,
    launcher_package: launcherPkg.version || null,
    runtime_package: runtimePkg.version || null,
    runtime_lock_root: runtimeLock.version || null,
    runtime_lock_pkg: (runtimeLock.packages && runtimeLock.packages[''] && runtimeLock.packages[''].version) || null,
    buildManifest: builtManifestVersion || null,
    ...(zipManifestVersion !== null ? { mcpb_zip_manifest: zipManifestVersion } : {}),
  };

  const uniqueVersions = Array.from(new Set(Object.values(versions).filter(Boolean)));
  const allDefined = Object.values(versions).every(Boolean);
  const releaseNotesMatch = Boolean(
    connectorVersion && new RegExp(`^##\\s+What'?s\\s+new\\s+in\\s+${connectorVersion.replace(/\./g, '\\.')}\\b`, 'im').test(releaseNotes)
  );
  const ok = allDefined && uniqueVersions.length === 1 && releaseNotesMatch;

  return {
    ok,
    expectedVersion: connectorVersion,
    versions,
    uniqueVersions,
    releaseNotesHasSection: releaseNotesMatch,
  };
}

function runNpmScript(prefixRel, scriptName) {
  const npmCli = resolveNpmCliJs();
  const args = ['--prefix', prefixRel, 'run', scriptName];
  if (npmCli) {
    execFileSync(process.execPath, [npmCli, ...args], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
      timeout: 180000,
    });
  } else {
    execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
      timeout: 180000,
    });
  }
}

function findWaveRegressionTests(rootDir) {
  const testsDir = path.join(rootDir, 'tests');
  if (!fs.existsSync(testsDir)) return [];
  return fs.readdirSync(testsDir)
    .filter((f) => /^(?:deep_dive_wave(?:2\d|3\d)|remediation_wave20_ui_and_release).*\.test\.js$/i.test(f))
    .sort()
    .map((f) => path.posix.join('tests', f));
}

function runReleaseVerification(opts = {}) {
  const rootDir = opts.repoRoot ? path.resolve(opts.repoRoot) : REPO_ROOT;
  const skipVitest = opts.skipVitest === true;
  const skipRemote = opts.skipRemote === true;

  const doctor = Doctor.runDoctorCheck({ repoRoot: rootDir });
  const mcpbShaCheck = doctor.checks.find((c) => c.id === 'mcpb_artifact_sha256');
  const doctorOk = doctor.counts.fail === 0 && Boolean(mcpbShaCheck && mcpbShaCheck.status === 'pass');

  const zipContents = verifyMcpbZipContents({ repoRoot: rootDir });
  const versionParity = verifyVersionParity({
    repoRoot: rootDir,
    zipManifestVersion: zipContents.manifestVersion,
  });

  let remoteMcp = { skipped: true, ok: true };
  if (!skipRemote) {
    try {
      runNpmScript('services/alloflow-remote-mcp', 'runner:check');
      runNpmScript('services/alloflow-remote-mcp', 'typecheck');
      remoteMcp = { skipped: false, ok: true, runnerCheck: 'pass', typecheck: 'pass' };
    } catch (err) {
      remoteMcp = {
        skipped: false,
        ok: false,
        error: String((err && err.message) || err).slice(0, 500),
      };
    }
  }

  let vitest = { skipped: true, ok: true };
  if (!skipVitest) {
    const files = findWaveRegressionTests(rootDir);
    const vitestBin = path.join(rootDir, 'node_modules', 'vitest', 'vitest.mjs');
    try {
      if (fs.existsSync(vitestBin)) {
        execFileSync(process.execPath, [vitestBin, 'run', '--maxWorkers=1', ...files], {
          cwd: rootDir,
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
          shell: false,
          timeout: 300000,
        });
      } else {
        throw new Error('node_modules/vitest/vitest.mjs not found');
      }
      vitest = { skipped: false, ok: true, fileCount: files.length };
    } catch (err) {
      vitest = {
        skipped: false,
        ok: false,
        fileCount: files.length,
        error: String((err && err.message) || err).slice(0, 500),
      };
    }
  }

  const ok = doctorOk && zipContents.ok && versionParity.ok && remoteMcp.ok && vitest.ok;
  return {
    schema: 'alloflow.mcpb_release_verify.v1',
    verifiedAt: new Date().toISOString(),
    ok,
    doctor: { ok: doctorOk, counts: doctor.counts, mcpbShaStatus: mcpbShaCheck ? mcpbShaCheck.status : 'missing' },
    versionParity,
    zipContents,
    remoteMcp,
    vitest,
  };
}

function parseArgs(argv) {
  const out = { skipVitest: false, skipRemote: false, asJson: false, help: false };
  for (const a of argv) {
    if (a === '--skip-vitest') out.skipVitest = true;
    else if (a === '--skip-remote') out.skipRemote = true;
    else if (a === '--json') out.asJson = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return out;
}

function printHelp() {
  console.log([
    'Usage: node dev-tools/verify_mcpb_release.cjs [--skip-vitest] [--skip-remote] [--json] [--help]',
    '',
    'Verifies doctor preflight, version parity across all manifests/notes, .mcpb ZIP',
    'contents (512x512 icon, 4+ prompts, 50 default tools, user_config.toolsets, 8/8 Bar 2),',
    'remote-MCP runner:check + typecheck, and optional sequential Wave 20-37 Vitest.',
  ].join('\n'));
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }
  const report = runReleaseVerification({
    skipVitest: args.skipVitest,
    skipRemote: args.skipRemote,
  });
  if (args.asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`MCPB Release Verification — ${report.ok ? 'PASS' : 'FAIL'}`);
    console.log(`  Doctor:         ${report.doctor.ok ? 'PASS' : 'FAIL'} (${report.doctor.counts.pass} pass, ${report.doctor.counts.warn} warn, ${report.doctor.counts.fail} fail)`);
    console.log(`  Version parity: ${report.versionParity.ok ? 'PASS' : 'FAIL'} (${report.versionParity.uniqueVersions.join(', ')}; releaseNotes=${report.versionParity.releaseNotesHasSection})`);
    console.log(`  ZIP contents:   ${report.zipContents.ok ? 'PASS' : 'FAIL'} (tools=${report.zipContents.toolsCount}, prompts=${report.zipContents.promptsCount}, icon512=${report.zipContents.icon512}, bar2=${report.zipContents.bar2Matches}/${report.zipContents.bar2Total}, stagingRemoved=${report.zipContents.stagingRemoved})`);
    console.log(`  Remote MCP:     ${report.remoteMcp.skipped ? 'SKIPPED' : (report.remoteMcp.ok ? 'PASS' : 'FAIL')}`);
    console.log(`  Vitest sweep:   ${report.vitest.skipped ? 'SKIPPED' : (report.vitest.ok ? `PASS (${report.vitest.fileCount} files)` : 'FAIL')}`);
  }
  if (!report.ok) process.exitCode = 1;
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error(err && err.message ? err.message : String(err));
    process.exit(1);
  }
}

module.exports = {
  BAR2_MODULES,
  inspectMcpbViaNode,
  readPngDimensions,
  verifyVersionParity,
  verifyMcpbZipContents,
  runReleaseVerification,
  parseArgs,
};
