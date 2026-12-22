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

function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function readConnectorVersion(rootDir) {
  const mod = require(path.join(rootDir, 'desktop', 'mcp', 'connector_version.cjs'));
  if (typeof mod === 'string') return mod;
  if (mod && typeof mod.CONNECTOR_VERSION === 'string') return mod.CONNECTOR_VERSION;
  if (mod && typeof mod.VERSION === 'string') return mod.VERSION;
  if (mod && typeof mod.version === 'string') return mod.version;
  return null;
}

function inspectMcpbViaPython(mcpbPath, bar2Modules) {
  const pyCode = [
    'import base64, hashlib, json, sys, zipfile',
    'p = sys.argv[1]',
    'mods = json.loads(sys.argv[2])',
    'out = {}',
    'with zipfile.ZipFile(p, "r") as z:',
    '    names = set(z.namelist())',
    '    out["entryCount"] = len(names)',
    '    out["hasManifest"] = "manifest.json" in names',
    '    if "manifest.json" in names:',
    '        out["manifest"] = json.loads(z.read("manifest.json").decode("utf-8"))',
    '    out["hasIcon"] = "icon.png" in names',
    '    if "icon.png" in names:',
    '        out["iconPngBase64"] = base64.b64encode(z.read("icon.png")).decode("ascii")',
    '    bar2 = {}',
    '    for m in mods:',
    '        key = "server/" + m',
    '        bar2[m] = hashlib.sha256(z.read(key)).hexdigest() if key in names else None',
    '    out["bar2Hashes"] = bar2',
    'print(json.dumps(out))',
  ].join('\n');
  let lastErr = null;
  for (const bin of ['python', 'python3']) {
    try {
      const stdout = execFileSync(
        bin,
        ['-c', pyCode, mcpbPath, JSON.stringify(bar2Modules)],
        { encoding: 'utf8', shell: false, maxBuffer: 16 * 1024 * 1024, timeout: 30000 }
      );
      return JSON.parse(stdout);
    } catch (err) {
      lastErr = err;
      if (err && err.code === 'ENOENT') continue;
      throw err;
    }
  }
  throw lastErr || new Error('Neither python nor python3 was found on PATH.');
}

function verifyMcpbZipContents(opts = {}) {
  const rootDir = opts.repoRoot ? path.resolve(opts.repoRoot) : REPO_ROOT;
  const mcpbPath = opts.mcpbPath ? path.resolve(opts.mcpbPath) : DEFAULT_MCPB_PATH;
  const stagingDir = opts.stagingDir ? path.resolve(opts.stagingDir) : DEFAULT_STAGING_DIR;

  if (!fs.existsSync(mcpbPath)) {
    return { ok: false, error: `Missing .mcpb artifact: ${mcpbPath}` };
  }
  const zipData = inspectMcpbViaPython(mcpbPath, BAR2_MODULES);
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

  const bar2Details = {};
  let bar2Matches = 0;
  for (const modName of BAR2_MODULES) {
    const srcPath = path.join(rootDir, 'desktop', 'mcp', modName);
    const zipHash = zipData.bar2Hashes ? zipData.bar2Hashes[modName] : null;
    const srcHash = fs.existsSync(srcPath) ? sha256Buffer(fs.readFileSync(srcPath)) : null;
    const match = Boolean(zipHash && srcHash && zipHash === srcHash);
    if (match) bar2Matches++;
    bar2Details[modName] = { match, zipHash: zipHash ? zipHash.slice(0, 12) : null, srcHash: srcHash ? srcHash.slice(0, 12) : null };
  }
  const bar2AllMatch = bar2Matches === BAR2_MODULES.length;

  const ok = Boolean(
    stagingRemoved &&
    zipData.hasManifest &&
    icon512 &&
    promptsCount >= 4 &&
    toolsCount === 50 &&
    hasToolsetConfig &&
    bar2AllMatch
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
  const releaseNotes = fs.readFileSync(path.join(rootDir, 'desktop', 'mcp', 'MCPB_RELEASE.md'), 'utf8');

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
  readPngDimensions,
  verifyVersionParity,
  verifyMcpbZipContents,
  runReleaseVerification,
  parseArgs,
};
