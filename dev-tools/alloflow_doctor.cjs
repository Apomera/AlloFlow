#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Wave 36 — 1-Command Onboarding & Preflight Doctor.
 *
 * Read-only local environment check verifying Node, Java, veraPDF, epubcheck,
 * Playwright/Chromium, Tesseract OCR, Python PDF libraries, .mcpb SHA-256 integrity,
 * remote-MCP runner manifest, and C: free disk space — printing exact copy-paste
 * fixes for any missing item. NEVER reads or prints any API keys or env secrets.
 *
 * Usage:
 *   node dev-tools/alloflow_doctor.cjs [--json] [--strict] [--help]
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');

function compareSemver(actual, minMajor, minMinor, minPatch) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(actual || ''));
  if (!m) return false;
  const a = [Number(m[1]), Number(m[2]), Number(m[3])];
  const b = [minMajor, minMinor, minPatch];
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return true;
}

const MAX_DOCTOR_TEXT_BYTES = 4 * 1024 * 1024;
const MAX_DOCTOR_MCPB_BYTES = 512 * 1024 * 1024;

function safeJsonReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
  return value;
}

function readBoundedUtf8NoFollow(filePath, maxBytes = MAX_DOCTOR_TEXT_BYTES) {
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
    return fs.readFileSync(fd, 'utf8');
  } finally {
    fs.closeSync(fd);
  }
}

function sha256FileWithSize(filePath, maxBytes = MAX_DOCTOR_MCPB_BYTES) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error(`Unsafe, non-regular, or oversized file: ${filePath}`);
  }
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  let totalBytes = 0;
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error(`Unsafe, non-regular, or oversized file after open: ${filePath}`);
    }
    const buf = Buffer.allocUnsafe(1024 * 1024);
    let bytesRead;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      totalBytes += bytesRead;
      if (totalBytes > maxBytes) {
        throw new Error(`File exceeded size bound while hashing: ${filePath}`);
      }
      hash.update(buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return { sha256: hash.digest('hex'), bytes: totalBytes };
}

function sha256File(filePath) {
  return sha256FileWithSize(filePath).sha256;
}

function checkNodeVersion() {
  const version = process.versions.node;
  const ok = compareSemver(version, 22, 12, 0);
  return {
    id: 'node_version',
    label: 'Node.js runtime (>= 22.12.0)',
    status: ok ? 'pass' : 'fail',
    detail: `Detected Node v${version}`,
    ...(ok ? {} : { fix: 'Install Node.js LTS >= 22.12.0 from https://nodejs.org/ (or run: nvm install 22 && nvm use 22).' }),
  };
}

function checkJava() {
  const candidates = ['java'];
  const javaHome = String(process.env.JAVA_HOME || '').trim();
  if (javaHome) {
    const homeBin = path.join(javaHome, 'bin', process.platform === 'win32' ? 'java.exe' : 'java');
    try {
      const st = fs.lstatSync(homeBin);
      if (!st.isSymbolicLink() && st.isFile()) candidates.push(homeBin);
    } catch (_) {}
  }
  for (const javaBin of candidates) {
    try {
      // java -version typically prints to stderr; capture both via stdio pipe + error object
      const out = execFileSync(javaBin, ['-version'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        shell: false,
        timeout: 5000,
      });
      const first = String(out || '').split(/\r?\n/)[0].trim();
      return {
        id: 'java',
        label: 'Java runtime (for veraPDF / epubcheck)',
        status: 'pass',
        detail: first || `${javaBin} available`,
      };
    } catch (err) {
      const stderr = err && err.stderr ? String(err.stderr).trim() : '';
      if (stderr && /version/i.test(stderr)) {
        return {
          id: 'java',
          label: 'Java runtime (for veraPDF / epubcheck)',
          status: 'pass',
          detail: stderr.split(/\r?\n/)[0].trim(),
        };
      }
    }
  }
  return {
    id: 'java',
    label: 'Java runtime (for veraPDF / epubcheck)',
    status: 'fail',
    detail: 'java executable not found on PATH',
    fix: process.platform === 'win32'
      ? 'winget install EclipseAdoptium.Temurin.21.JDK'
      : 'Install OpenJDK 17+ (e.g., brew install openjdk@21 or apt-get install -y default-jre-headless).',
  };
}

function checkJar(id, label, candidates, fix) {
  for (const rel of candidates) {
    const abs = path.resolve(REPO_ROOT, rel);
    let ls = null;
    try {
      ls = fs.lstatSync(abs);
    } catch (_) {
      ls = null;
    }
    if (ls) {
      if (ls.isSymbolicLink() || !ls.isFile()) {
        return {
          id,
          label,
          status: 'fail',
          detail: `${rel} is a symlink or non-regular file`,
          fix,
        };
      }
      const bytes = ls.size;
      return {
        id,
        label,
        status: bytes > 0 ? 'pass' : 'fail',
        detail: `${rel} (${bytes.toLocaleString('en-US')} B)`,
        ...(bytes > 0 ? {} : { fix }),
      };
    }
  }
  return {
    id,
    label,
    status: 'fail',
    detail: `Not found (checked: ${candidates.join(', ')})`,
    fix,
  };
}

function checkPlaywrightChromium() {
  const candidates = [
    path.join(REPO_ROOT, 'desktop', 'mcp', 'runtime', 'node_modules', 'playwright-core'),
    path.join(REPO_ROOT, 'desktop', 'mcp', 'runtime', 'node_modules', 'playwright'),
    path.join(REPO_ROOT, 'node_modules', 'playwright-core'),
    path.join(REPO_ROOT, 'node_modules', 'playwright'),
    'playwright-core',
    'playwright',
  ];
  let pw = null;
  let source = '';
  for (const c of candidates) {
    try {
      pw = require(c);
      source = c.startsWith(REPO_ROOT) ? path.relative(REPO_ROOT, c) : c;
      break;
    } catch (_) {
      // keep probing
    }
  }
  if (!pw || !pw.chromium) {
    return {
      id: 'playwright_chromium',
      label: 'Playwright & Chromium executable',
      status: 'fail',
      detail: 'playwright-core / playwright module not installed',
      fix: 'npm install --no-save playwright-core && npx playwright-core install chromium',
    };
  }
  let exe = '';
  try {
    exe = typeof pw.chromium.executablePath === 'function' ? String(pw.chromium.executablePath() || '') : '';
  } catch (_) {
    exe = '';
  }
  const hasExe = Boolean(exe && fs.existsSync(exe));
  return {
    id: 'playwright_chromium',
    label: 'Playwright & Chromium executable',
    status: hasExe ? 'pass' : 'warn',
    detail: hasExe ? `Loaded from ${source} (executable present)` : `Module ${source} loaded, default Chromium executable not found`,
    ...(hasExe ? {} : { fix: 'npx playwright-core install chromium' }),
  };
}

function checkTesseractOcr() {
  let OcrPolicy = null;
  try {
    OcrPolicy = require(path.join(REPO_ROOT, 'desktop', 'mcp', 'ocr_routing_policy.cjs'));
  } catch (_) {
    OcrPolicy = null;
  }
  if (!OcrPolicy || typeof OcrPolicy.detectTesseractRuntime !== 'function') {
    return {
      id: 'tesseract_ocr',
      label: 'Tesseract OCR runtime & traineddata packs',
      status: 'warn',
      detail: 'ocr_routing_policy.cjs unavailable',
      fix: 'Verify desktop/mcp/ocr_routing_policy.cjs exists.',
    };
  }
  const rt = OcrPolicy.detectTesseractRuntime();
  const packs = typeof OcrPolicy.detectInstalledTesseractLangs === 'function'
    ? OcrPolicy.detectInstalledTesseractLangs()
    : { vendorLangs: [], systemLangs: [] };
  const vendorLangs = Array.isArray(packs.vendorLangs) ? packs.vendorLangs : [];
  const systemLangs = Array.isArray(packs.systemLangs) ? packs.systemLangs : [];

  if (rt && rt.available) {
    return {
      id: 'tesseract_ocr',
      label: 'Tesseract OCR runtime & traineddata packs',
      status: 'pass',
      detail: `system tesseract ${rt.version || 'available'}; system packs=[${systemLangs.join(',') || 'none'}], bundled WASM=[${vendorLangs.join(',') || 'none'}]`,
    };
  }
  if (vendorLangs.length > 0) {
    return {
      id: 'tesseract_ocr',
      label: 'Tesseract OCR runtime & traineddata packs',
      status: 'warn',
      detail: `System tesseract CLI not installed (${rt && rt.error ? rt.error : 'ENOENT'}); offline WASM packs present=[${vendorLangs.join(',')}]`,
      fix: process.platform === 'win32'
        ? 'Optional for non-English CLI OCR: winget install UB-Mannheim.TesseractOCR (or use AlloFlow remote-MCP 10-pack container).'
        : 'Optional for non-English CLI OCR: apt-get install -y tesseract-ocr tesseract-ocr-spa tesseract-ocr-ara tesseract-ocr-heb tesseract-ocr-fas tesseract-ocr-urd tesseract-ocr-fra tesseract-ocr-por tesseract-ocr-khm tesseract-ocr-vie',
    };
  }
  return {
    id: 'tesseract_ocr',
    label: 'Tesseract OCR runtime & traineddata packs',
    status: 'fail',
    detail: 'Neither system tesseract CLI nor bundled WASM traineddata found',
    fix: 'Install tesseract-ocr or bundle desktop/mcp/vendor/tessdata/eng.traineddata.gz.',
  };
}

function checkPythonPdfLibs() {
  const libs = ['pdfplumber', 'pypdfium2', 'pypdf'];
  try {
    const out = execFileSync(
      'python',
      [
        '-c',
        `import json; libs=${JSON.stringify(libs)}; res={}; ` +
        'exec("for l in libs:\\n try:\\n  __import__(l); res[l]=True\\n except Exception:\\n  res[l]=False"); ' +
        'print(json.dumps(res))',
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], shell: false, timeout: 10000 }
    ).trim();
    const statusMap = JSON.parse(out, safeJsonReviver);
    const missing = libs.filter((l) => !statusMap[l]);
    return {
      id: 'python_pdf_libs',
      label: 'Python + pdfplumber / pypdfium2 / pypdf',
      status: missing.length === 0 ? 'pass' : 'warn',
      detail: missing.length === 0
        ? `All present (${libs.join(', ')})`
        : `Missing: ${missing.join(', ')}`,
      ...(missing.length === 0 ? {} : { fix: `python -m pip install ${missing.join(' ')}` }),
    };
  } catch (_) {
    return {
      id: 'python_pdf_libs',
      label: 'Python + pdfplumber / pypdfium2 / pypdf',
      status: 'warn',
      detail: 'python executable or PDF packages unavailable',
      fix: 'Install Python 3.11+ and run: python -m pip install pdfplumber pypdfium2 pypdf',
    };
  }
}

function checkMcpbSha256(rootDir) {
  const mcpbPath = path.join(rootDir, 'desktop', 'dist', 'mcpb', 'alloflow-remediation.mcpb');
  const sumsPath = path.join(rootDir, 'desktop', 'dist', 'mcpb', 'SHA256SUMS.txt');
  if (!fs.existsSync(mcpbPath)) {
    return {
      id: 'mcpb_artifact_sha256',
      label: '.mcpb bundle & SHA-256 verification',
      status: 'fail',
      detail: 'desktop/dist/mcpb/alloflow-remediation.mcpb not found',
      fix: 'node desktop/mcp/build_mcpb.cjs',
    };
  }
  if (!fs.existsSync(sumsPath)) {
    return {
      id: 'mcpb_artifact_sha256',
      label: '.mcpb bundle & SHA-256 verification',
      status: 'warn',
      detail: 'alloflow-remediation.mcpb exists, SHA256SUMS.txt missing',
      fix: 'node desktop/mcp/build_mcpb.cjs (to regenerate SHA256SUMS.txt)',
    };
  }
  let lines;
  try {
    lines = readBoundedUtf8NoFollow(sumsPath).split(/\r?\n/).filter(Boolean);
  } catch (_) {
    return {
      id: 'mcpb_artifact_sha256',
      label: '.mcpb bundle & SHA-256 verification',
      status: 'fail',
      detail: 'SHA256SUMS.txt is unreadable, symlinked, or oversized',
      fix: 'node desktop/mcp/build_mcpb.cjs',
    };
  }
  const entry = lines.find((l) => /alloflow-remediation\.mcpb\s*$/i.test(l));
  const expected = entry ? entry.trim().split(/\s+/)[0].toLowerCase() : '';
  if (!/^[a-f0-9]{64}$/.test(expected)) {
    return {
      id: 'mcpb_artifact_sha256',
      label: '.mcpb bundle & SHA-256 verification',
      status: 'fail',
      detail: 'SHA256SUMS.txt does not contain a valid SHA-256 entry for alloflow-remediation.mcpb',
      fix: 'node desktop/mcp/build_mcpb.cjs',
    };
  }
  let digestInfo;
  try {
    digestInfo = sha256FileWithSize(mcpbPath);
  } catch (_) {
    return {
      id: 'mcpb_artifact_sha256',
      label: '.mcpb bundle & SHA-256 verification',
      status: 'fail',
      detail: 'alloflow-remediation.mcpb is unreadable, symlinked, or oversized',
      fix: 'node desktop/mcp/build_mcpb.cjs',
    };
  }
  const actual = digestInfo.sha256.toLowerCase();
  const match = actual === expected;
  const bytes = digestInfo.bytes;
  return {
    id: 'mcpb_artifact_sha256',
    label: '.mcpb bundle & SHA-256 verification',
    status: match ? 'pass' : 'fail',
    detail: match
      ? `Verified match (${bytes.toLocaleString('en-US')} B, sha256=${actual.slice(0, 12)}...)`
      : `SHA-256 mismatch (actual=${actual.slice(0, 12)}..., expected=${expected.slice(0, 12)}...)`,
    ...(match ? {} : { fix: 'Rebuild bundle and checksums: node desktop/mcp/build_mcpb.cjs' }),
  };
}

function checkRemoteMcpRunnerManifest(rootDir) {
  const manifestPath = path.join(rootDir, 'services', 'alloflow-remote-mcp', '.runner-context', 'manifest.json');
  const pkgPath = path.join(rootDir, 'services', 'alloflow-remote-mcp', 'package.json');
  if (!fs.existsSync(manifestPath)) {
    return {
      id: 'remote_mcp_runner_manifest',
      label: 'Remote-MCP .runner-context/manifest.json',
      status: 'warn',
      detail: 'services/alloflow-remote-mcp/.runner-context/manifest.json not found',
      fix: 'npm --prefix services/alloflow-remote-mcp run runner:stage',
    };
  }
  try {
    const parsed = JSON.parse(readBoundedUtf8NoFollow(manifestPath), safeJsonReviver);
    const toolCount = Array.isArray(parsed.tools) ? parsed.tools.length : null;
    let version = parsed.version || parsed.manifest_version || '';
    if (!version && fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readBoundedUtf8NoFollow(pkgPath), safeJsonReviver);
        version = pkg && pkg.version ? String(pkg.version) : '';
      } catch (_) {
        version = '';
      }
    }
    return {
      id: 'remote_mcp_runner_manifest',
      label: 'Remote-MCP .runner-context/manifest.json',
      status: 'pass',
      detail: `Valid JSON (version=${version || 'unknown'}${toolCount !== null ? `, tools=${toolCount}` : ''})`,
    };
  } catch (_) {
    return {
      id: 'remote_mcp_runner_manifest',
      label: 'Remote-MCP .runner-context/manifest.json',
      status: 'fail',
      detail: 'manifest.json exists but is invalid JSON',
      fix: 'npm --prefix services/alloflow-remote-mcp run runner:stage',
    };
  }
}

function checkDiskSpace(rootDir) {
  try {
    if (typeof fs.statfsSync === 'function') {
      const target = process.platform === 'win32' ? path.parse(rootDir).root : rootDir;
      const st = fs.statfsSync(target);
      const freeGb = (Number(st.bavail) * Number(st.bsize)) / (1024 ** 3);
      return {
        id: 'disk_free',
        label: `Free disk space on ${target}`,
        status: freeGb >= 2.0 ? 'pass' : 'warn',
        detail: `${freeGb.toFixed(2)} GB free`,
        ...(freeGb >= 2.0 ? {} : { fix: 'Free disk space (target >= 2.0 GB before large PDF/Chromium batches).' }),
      };
    }
  } catch (_) {
    // non-fatal
  }
  return {
    id: 'disk_free',
    label: 'Free disk space',
    status: 'warn',
    detail: 'Unable to query free disk space via fs.statfsSync',
  };
}

/**
 * Runs all local AlloFlow preflight checks. Never reads or returns secrets/API keys.
 */
function runDoctorCheck(opts = {}) {
  const rootDir = opts.repoRoot ? path.resolve(opts.repoRoot) : REPO_ROOT;
  const checks = [
    checkNodeVersion(),
    checkJava(),
    checkJar(
      'verapdf_jar',
      'veraPDF CLI JAR',
      ['verapdf/verapdf-cli.jar', 'desktop/app-build/verapdf/verapdf-cli.jar'],
      'Ensure verapdf/verapdf-cli.jar is present in the repo (or rebuild desktop runtime).'
    ),
    checkJar(
      'epubcheck_jar',
      'EPUBCheck JAR',
      ['desktop/mcp/vendor/epubcheck/epubcheck.jar'],
      'Ensure desktop/mcp/vendor/epubcheck/epubcheck.jar is present.'
    ),
    checkPlaywrightChromium(),
    checkTesseractOcr(),
    checkPythonPdfLibs(),
    checkMcpbSha256(rootDir),
    checkRemoteMcpRunnerManifest(rootDir),
    checkDiskSpace(rootDir),
  ];

  const passCount = checks.filter((c) => c.status === 'pass').length;
  const warnCount = checks.filter((c) => c.status === 'warn').length;
  const failCount = checks.filter((c) => c.status === 'fail').length;
  const overallStatus = failCount > 0 ? 'fail' : warnCount > 0 ? 'warn' : 'pass';

  return {
    schema: 'alloflow.doctor.v1',
    checkedAt: new Date().toISOString(),
    platform: process.platform,
    overallStatus,
    counts: { pass: passCount, warn: warnCount, fail: failCount, total: checks.length },
    checks,
    secretsPrinted: false,
  };
}

function formatDoctorReport(report) {
  const tagMap = { pass: '[PASS]', warn: '[WARN]', fail: '[FAIL]' };
  const lines = [
    `AlloFlow Setup Doctor — ${String(report.overallStatus || 'unknown').toUpperCase()} (${report.counts.pass} pass, ${report.counts.warn} warn, ${report.counts.fail} fail)`,
    '',
  ];
  for (const c of report.checks || []) {
    lines.push(`${tagMap[c.status] || '[INFO]'} ${c.label}: ${c.detail}`);
    if (c.fix) lines.push(`       Fix: ${c.fix}`);
  }
  return lines.join('\n') + '\n';
}

function parseArgs(argv) {
  const out = { asJson: false, strict: false, help: false };
  for (const a of argv) {
    if (a === '--json') out.asJson = true;
    else if (a === '--strict') out.strict = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return out;
}

function printHelp() {
  console.log([
    'Usage: node dev-tools/alloflow_doctor.cjs [--json] [--strict] [--help]',
    '',
    'Checks Node, Java, veraPDF, epubcheck, Playwright/Chromium, Tesseract OCR,',
    'Python PDF libs, .mcpb SHA-256, remote-MCP runner manifest, and disk space.',
    'Never reads or prints API keys or secrets.',
  ].join('\n'));
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }
  const report = runDoctorCheck();
  if (args.asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    process.stdout.write(formatDoctorReport(report));
  }
  if (report.counts.fail > 0 || (args.strict && report.counts.warn > 0)) {
    process.exitCode = 1;
  }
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
  runDoctorCheck,
  formatDoctorReport,
  parseArgs,
};
