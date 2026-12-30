#!/usr/bin/env node
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const {
  PKG,
  defaultCacheRoot,
  readCachedBundleIfValid,
  ensureBundle,
  pruneCache,
} = require('../lib/bundle_manager.cjs');
const {
  SERVER_NAME,
  SUPPORTED_HOSTS,
  buildServerEnv,
  detectInstalledHosts,
  inspectConfiguredHosts,
  configureHost,
  uninstallHost,
  formatHostConfigSnippet,
} = require('../lib/host_setup.cjs');

function logErr(msg) {
  process.stderr.write('[alloflow-mcp] ' + msg + '\n');
}

function parseNodeVersion(v) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(v || ''));
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
}

function isNodeSupported(v = process.version) {
  const [maj, min] = parseNodeVersion(v);
  return maj > 22 || (maj === 22 && min >= 12);
}

function checkJava(explicitJavaBin = null) {
  const candidates = [];
  const seen = new Set();
  const push = (p) => {
    if (!p || typeof p !== 'string') return;
    const key = process.platform === 'win32' ? p.toLowerCase() : p;
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push(p);
  };
  const explicit = (typeof explicitJavaBin === 'string' && explicitJavaBin.trim())
    ? explicitJavaBin.trim()
    : (process.env.ALLOFLOW_MCP_JAVA_BIN && String(process.env.ALLOFLOW_MCP_JAVA_BIN).trim() ? String(process.env.ALLOFLOW_MCP_JAVA_BIN).trim() : '');
  if (explicit) {
    push(explicit);
  } else {
    if (process.env.JAVA_HOME && String(process.env.JAVA_HOME).trim()) {
      push(path.join(String(process.env.JAVA_HOME).trim(), 'bin', process.platform === 'win32' ? 'java.exe' : 'java'));
    }
    push('java');
    const scanSubdirs = (baseDir, prefixRe, suffixParts) => {
      try {
        if (!baseDir || !fs.existsSync(baseDir)) return;
        const dirs = fs.readdirSync(baseDir, { withFileTypes: true })
          .filter((e) => e && !e.isSymbolicLink() && e.isDirectory() && (!prefixRe || prefixRe.test(e.name)))
          .map((e) => e.name)
          .sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' }));
        for (const name of dirs) {
          const cand = path.join(baseDir, name, ...suffixParts);
          try {
            const st = fs.lstatSync(cand);
            if (!st.isSymbolicLink() && st.isFile()) push(cand);
          } catch (_) {}
        }
      } catch (_) {}
    };
    if (process.platform === 'win32') {
      const pf = process.env.ProgramFiles || 'C:\\Program Files';
      scanSubdirs(path.join(pf, 'Eclipse Adoptium'), null, ['bin', 'java.exe']);
      scanSubdirs(path.join(pf, 'Microsoft'), /^jdk/i, ['bin', 'java.exe']);
      scanSubdirs(path.join(pf, 'Java'), null, ['bin', 'java.exe']);
      scanSubdirs(path.join(pf, 'Zulu'), null, ['bin', 'java.exe']);
    } else if (process.platform === 'darwin') {
      for (const opt of ['/opt/homebrew/opt', '/usr/local/opt']) {
        scanSubdirs(opt, /^openjdk(?:@[\d.]+)?$/i, ['libexec', 'openjdk.jdk', 'Contents', 'Home', 'bin', 'java']);
        scanSubdirs(opt, /^openjdk(?:@[\d.]+)?$/i, ['bin', 'java']);
      }
      scanSubdirs('/Library/Java/JavaVirtualMachines', null, ['Contents', 'Home', 'bin', 'java']);
    } else {
      scanSubdirs('/usr/lib/jvm', null, ['bin', 'java']);
    }
  }
  let lastDetail = 'java not found';
  for (const bin of candidates) {
    const res = spawnSync(bin, ['-version'], { encoding: 'utf8', timeout: 10000, windowsHide: true });
    if (!res.error && res.status === 0) {
      const firstLine = String(res.stderr || res.stdout || '').split(/\r?\n/).find((l) => l.trim()) || 'java available';
      return { available: true, binary: bin, detail: firstLine.trim() };
    }
    lastDetail = res.error ? res.error.message : String(res.stderr || res.stdout || '').trim().slice(0, 200);
  }
  return { available: false, detail: lastDetail };
}

function parseArgs(argv) {
  const args = argv.slice();
  const serverArgs = [];
  const dashDash = args.indexOf('--');
  if (dashDash >= 0) {
    serverArgs.push(...args.splice(dashDash + 1));
    args.pop();
  }

  let command = 'run';
  if (args[0] && !args[0].startsWith('-')) {
    command = args.shift();
  }

  const opts = {
    version: PKG.version,
    bundle: process.env.ALLOFLOW_MCP_BUNDLE_PATH || null,
    fromCheckout: null,
    sha256: null,
    cacheDir: null,
    host: 'auto',
    allowedRoots: [],
    toolsets: null,
    javaBin: null,
    stateDir: null,
    maxAgeDays: 30,
    workspace: null,
    dryRun: false,
    uninstall: false,
    force: false,
    keep: 1,
    supportBundle: null,
    noDownload: false,
    json: false,
    help: false,
    showVersion: false,
  };

  for (let i = 0; i < args.length; i += 1) {
    const token = args[i];
    const nextVal = () => {
      if (i + 1 >= args.length) throw new Error(`Missing value for ${token}`);
      i += 1;
      return args[i];
    };
    if (token === '-h' || token === '--help') opts.help = true;
    else if (token === '-v' || token === '--version') {
      if (command === 'run' && args.length === 1) opts.showVersion = true;
      else opts.version = nextVal();
    } else if (token.startsWith('--version=')) opts.version = token.slice('--version='.length);
    else if (token === '--bundle') opts.bundle = nextVal();
    else if (token.startsWith('--bundle=')) opts.bundle = token.slice('--bundle='.length);
    else if (token === '--from-checkout') opts.fromCheckout = nextVal();
    else if (token.startsWith('--from-checkout=')) opts.fromCheckout = token.slice('--from-checkout='.length);
    else if (token === '--sha256') opts.sha256 = nextVal();
    else if (token.startsWith('--sha256=')) opts.sha256 = token.slice('--sha256='.length);
    else if (token === '--cache-dir') opts.cacheDir = nextVal();
    else if (token.startsWith('--cache-dir=')) opts.cacheDir = token.slice('--cache-dir='.length);
    else if (token === '--host') opts.host = nextVal();
    else if (token.startsWith('--host=')) opts.host = token.slice('--host='.length);
    else if (token === '--allowed-roots') opts.allowedRoots.push(nextVal());
    else if (token.startsWith('--allowed-roots=')) opts.allowedRoots.push(token.slice('--allowed-roots='.length));
    else if (token === '--toolsets') opts.toolsets = nextVal();
    else if (token.startsWith('--toolsets=')) opts.toolsets = token.slice('--toolsets='.length);
    else if (token === '--java-bin') opts.javaBin = nextVal();
    else if (token.startsWith('--java-bin=')) opts.javaBin = token.slice('--java-bin='.length);
    else if (token === '--state-dir') opts.stateDir = nextVal();
    else if (token.startsWith('--state-dir=')) opts.stateDir = token.slice('--state-dir='.length);
    else if (token === '--max-age-days' || token.startsWith('--max-age-days=')) {
      const rawDays = token === '--max-age-days' ? nextVal() : token.slice('--max-age-days='.length);
      if (!/^\d+$/.test(String(rawDays).trim())) {
        throw new Error(`Invalid --max-age-days value "${rawDays}" (expected a non-negative integer).`);
      }
      opts.maxAgeDays = Number(rawDays);
    }
    else if (token === '--workspace') opts.workspace = nextVal();
    else if (token.startsWith('--workspace=')) opts.workspace = token.slice('--workspace='.length);
    else if (token === '--dry-run') opts.dryRun = true;
    else if (token === '--uninstall') opts.uninstall = true;
    else if (token === '--force') opts.force = true;
    else if (token === '--keep' || token.startsWith('--keep=')) {
      const rawKeep = token === '--keep' ? nextVal() : token.slice('--keep='.length);
      if (!/^\d+$/.test(String(rawKeep).trim())) {
        throw new Error(`Invalid --keep value "${rawKeep}" (expected a non-negative integer).`);
      }
      opts.keep = Number(rawKeep);
    }
    else if (token === '--support-bundle') opts.supportBundle = nextVal();
    else if (token.startsWith('--support-bundle=')) opts.supportBundle = token.slice('--support-bundle='.length);
    else if (token === '--no-download') opts.noDownload = true;
    else if (token === '--json') opts.json = true;
    else if (command === 'run' && token === '--http') {
      if (i + 1 < args.length && /^\d+$/.test(args[i + 1])) {
        i += 1;
        serverArgs.push('--http=' + args[i]);
      } else {
        serverArgs.push('--http');
      }
    }
    else if (command === 'run' && token.startsWith('--http=')) serverArgs.push(token);
    else throw new Error('Unknown option: ' + token);
  }

  return { command, opts, serverArgs };
}

function helpText() {
  return `AlloFlow Document Accessibility MCP Launcher (v${PKG.version})

Usage:
  npx -y alloflow-remediation-mcp [run] [options] [-- <server-args>]
  npx -y alloflow-remediation-mcp setup [options]
  npx -y alloflow-remediation-mcp doctor [options]
  npx -y alloflow-remediation-mcp doctor --support-bundle <path>
  npx -y alloflow-remediation-mcp cache-prune [--keep <n>] [--dry-run] [--json]
  npx -y alloflow-remediation-mcp state-prune [--max-age-days <n>] [--state-dir <dir>] [--dry-run] [--json]
  npx -y alloflow-remediation-mcp print-config --host <name> [options]

Commands:
  run             Download/verify the MCPB bundle if needed and start the MCP server (default).
                  Stdio JSON-RPC by default; pass --http=<port> for Streamable HTTP.
  setup           Configure one or more AI hosts (MCP config + bundled SKILL.md) in one step.
  doctor          Check Node.js, Java (for veraPDF/EPUBCheck), cached bundle, and host configs.
  cache-prune     Remove stale cached bundle versions while keeping the active version.
  state-prune     Remove expired job/agent-run/narration-completion state files under ~/.alloflow-mcp/jobs.
  print-config    Print the MCP config snippet for a host without modifying any files.

Options:
  --host <list>          Host(s): auto (default), all, or comma-separated from:
                         ${SUPPORTED_HOSTS.join(', ')}
  --bundle <path>        Use a local alloflow-remediation.mcpb file (offline / no GitHub download)
  --from-checkout <dir>  Point directly at an AlloFlow git repository checkout
  --version <x.y.z>      Release version to fetch (default: ${PKG.version})
  --sha256 <hex>         Expected SHA-256 of the .mcpb bundle (optional; defaults to SHA256SUMS.txt)
  --cache-dir <dir>      Override bundle cache directory (default: ~/.alloflow-mcp/bundles)
  --allowed-roots <dir>  Optional folder restriction (ALLOFLOW_MCP_ALLOWED_ROOTS)
  --toolsets <list>      Optional toolset preset/filter (e.g. quick, auditor, all,day2,compliance)
  --java-bin <path>      Optional explicit Java executable path (ALLOFLOW_MCP_JAVA_BIN)
  --state-dir <dir>      Override MCP state directory for state-prune/doctor (default: ~/.alloflow-mcp/jobs)
  --max-age-days <n>     Retention age in days for state-prune (default: 30)
  --workspace <dir>      Workspace directory for VS Code (.vscode/mcp.json) or Claude Code (.mcp.json)
  --dry-run              Preview setup/uninstall changes without writing files
  --uninstall            Remove AlloFlow MCP config and skill for the selected host(s)
  --force                Re-extract / re-download the bundle even if cached
  --no-download          Fail instead of downloading from GitHub if bundle is not cached
  --json                 Machine-readable JSON output (setup, doctor)
  --support-bundle <f>   Write redacted zero-egress diagnostics JSON (doctor)
  -h, --help             Show this help message
`;
}

function resolveTargetHosts(hostSpec, homeDir) {
  const raw = String(hostSpec || 'auto').trim().toLowerCase();
  if (raw === 'all') return SUPPORTED_HOSTS.slice();
  if (raw === 'auto') {
    const detected = detectInstalledHosts(homeDir);
    return detected.length ? detected : ['antigravity', 'codex'];
  }
  const list = raw.split(',').map((h) => h.trim()).filter(Boolean);
  for (const h of list) {
    if (!SUPPORTED_HOSTS.includes(h)) {
      throw new Error(`Unsupported host "${h}". Choose from: auto, all, ${SUPPORTED_HOSTS.join(', ')}`);
    }
  }
  return Array.from(new Set(list));
}

async function cmdRun(opts, serverArgs) {
  if (!isNodeSupported()) {
    throw new Error(`Node.js >= 22.12.0 is required (found ${process.version}).`);
  }
  const bundle = await ensureBundle({
    version: opts.version,
    bundlePath: opts.bundle,
    fromCheckout: opts.fromCheckout,
    sha256: opts.sha256,
    cacheDir: opts.cacheDir,
    allowDownload: !opts.noDownload,
    force: opts.force,
    log: logErr,
  });

  const env = {
    ...process.env,
    ...buildServerEnv(bundle, { allowedRoots: opts.allowedRoots, toolsets: opts.toolsets, javaBin: opts.javaBin }),
  };
  // Preserve caller-supplied env overrides if they were explicitly set.
  if (process.env.ALLOFLOW_MCP_NO_KEY_FILES !== undefined) {
    env.ALLOFLOW_MCP_NO_KEY_FILES = process.env.ALLOFLOW_MCP_NO_KEY_FILES;
  }
  if ((!opts.allowedRoots || !opts.allowedRoots.length) && process.env.ALLOFLOW_MCP_ALLOWED_ROOTS !== undefined) {
    env.ALLOFLOW_MCP_ALLOWED_ROOTS = process.env.ALLOFLOW_MCP_ALLOWED_ROOTS;
  }

  const child = spawn(process.execPath, [bundle.serverEntry, ...serverArgs], {
    cwd: path.dirname(bundle.serverEntry),
    env,
    stdio: 'inherit',
    windowsHide: true,
  });
  const forwardSignal = (sig) => {
    try { child.kill(sig); } catch (_) {}
  };
  process.on('SIGINT', forwardSignal);
  process.on('SIGTERM', forwardSignal);

  const code = await new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('exit', (exitCode, signal) => {
      if (signal) resolve(1);
      else resolve(typeof exitCode === 'number' ? exitCode : 0);
    });
  });
  process.exitCode = code;
}

async function cmdSetup(opts) {
  const homeDir = os.homedir();
  const hosts = resolveTargetHosts(opts.host, homeDir);

  if (opts.uninstall) {
    const results = hosts.map((host) => uninstallHost(host, {
      homeDir,
      workspaceDir: opts.workspace,
      dryRun: opts.dryRun,
    }));
    if (opts.json) {
      process.stdout.write(JSON.stringify({ action: 'uninstall', dryRun: opts.dryRun, results }, null, 2) + '\n');
    } else {
      for (const r of results) {
        process.stdout.write(`${r.host}: ${r.status} (${r.changes.length} change(s))\n`);
        for (const c of r.changes) process.stdout.write(`  - [${c.action}] ${c.path}\n`);
      }
    }
    return;
  }

  const bundle = await ensureBundle({
    version: opts.version,
    bundlePath: opts.bundle,
    fromCheckout: opts.fromCheckout,
    sha256: opts.sha256,
    cacheDir: opts.cacheDir,
    allowDownload: !opts.noDownload,
    force: opts.force,
    log: logErr,
  });

  const results = hosts.map((host) => configureHost(host, bundle, {
    homeDir,
    workspaceDir: opts.workspace,
    allowedRoots: opts.allowedRoots,
    toolsets: opts.toolsets,
    javaBin: opts.javaBin,
    dryRun: opts.dryRun,
  }));

  if (opts.json) {
    process.stdout.write(JSON.stringify({
      action: 'setup',
      dryRun: opts.dryRun,
      bundle: {
        version: bundle.version,
        bundleDir: bundle.bundleDir,
        serverEntry: bundle.serverEntry,
        sha256: bundle.sha256 || null,
        source: bundle.source || null,
      },
      results,
    }, null, 2) + '\n');
    return;
  }

  process.stdout.write(`\nAlloFlow Remediation MCP v${bundle.version} ready (${bundle.bundleDir})\n`);
  for (const r of results) {
    process.stdout.write(`\n[${r.host}] ${r.status}\n`);
    for (const c of r.changes) {
      process.stdout.write(`  - ${c.action}: ${c.path}${c.backupPath ? ` (backup: ${c.backupPath})` : ''}\n`);
    }
    for (const n of r.notes) process.stdout.write(`  * ${n}\n`);
  }
  const java = checkJava(opts.javaBin);
  if (!java.available) {
    const installHint = process.platform === 'win32'
      ? 'winget install EclipseAdoptium.Temurin.21.JRE'
      : (process.platform === 'darwin'
        ? 'brew install --cask temurin@21'
        : 'sudo apt install openjdk-21-jre-headless');
    process.stdout.write(`\nNote: Local Java was not detected on PATH. Install Java 11+ (e.g., ${installHint}) to enable local veraPDF (PDF/UA-1 & PDF/UA-2) and EPUBCheck validation.\n`);
  }
  process.stdout.write('\nNext step in your AI host: ask it to run "remediation_capabilities" (and "remediation_setup" once if Chromium is not installed yet).\n');
}

async function cmdPrintConfig(opts) {
  if (!opts.host || opts.host === 'auto' || opts.host === 'all') {
    throw new Error('Specify a single host with --host <' + SUPPORTED_HOSTS.join('|') + '>');
  }
  const bundle = await ensureBundle({
    version: opts.version,
    bundlePath: opts.bundle,
    fromCheckout: opts.fromCheckout,
    sha256: opts.sha256,
    cacheDir: opts.cacheDir,
    allowDownload: !opts.noDownload,
    force: opts.force,
    log: logErr,
  });
  process.stdout.write(formatHostConfigSnippet(opts.host, bundle, {
    allowedRoots: opts.allowedRoots,
    toolsets: opts.toolsets,
    javaBin: opts.javaBin,
  }));
}

function defaultStateDir() {
  return process.env.ALLOFLOW_MCP_STATE_DIR
    ? path.resolve(process.env.ALLOFLOW_MCP_STATE_DIR)
    : path.join(os.homedir(), '.alloflow-mcp', 'jobs');
}

function measureDirBytesBounded(rootDir, maxEntries = 5000) {
  let bytes = 0;
  let files = 0;
  let truncated = false;
  if (!rootDir || !fs.existsSync(rootDir)) return { exists: false, bytes: 0, files: 0, truncated: false };
  const stack = [path.resolve(rootDir)];
  let visited = 0;
  while (stack.length) {
    const cur = stack.pop();
    let ents = [];
    try { ents = fs.readdirSync(cur, { withFileTypes: true }); } catch (_) { continue; }
    for (const ent of ents) {
      if (++visited > maxEntries) { truncated = true; return { exists: true, bytes, files, truncated }; }
      const full = path.join(cur, ent.name);
      try {
        const st = fs.lstatSync(full);
        if (st.isSymbolicLink()) continue;
        if (st.isDirectory()) stack.push(full);
        else if (st.isFile()) { bytes += st.size; files += 1; }
      } catch (_) {}
    }
  }
  return { exists: true, bytes, files, truncated };
}

function pruneStateDir(stateDir, { maxAgeDays = 30, dryRun = false, now = Date.now() } = {}) {
  const root = path.resolve(stateDir || defaultStateDir());
  const maxAgeMs = Math.max(0, Number(maxAgeDays) || 0) * 86400000;
  const removed = [];
  let freedBytes = 0;
  if (!fs.existsSync(root)) return { stateDir: root, removed, freedBytes, dryRun: Boolean(dryRun) };
  const sweepDir = (dirPath, fileRe) => {
    if (!fs.existsSync(dirPath)) return;
    let ents = [];
    try { ents = fs.readdirSync(dirPath, { withFileTypes: true }); } catch (_) { return; }
    for (const ent of ents) {
      if (!fileRe.test(ent.name)) continue;
      const full = path.join(dirPath, ent.name);
      try {
        const st = fs.lstatSync(full);
        if (st.isSymbolicLink() || !st.isFile()) continue;
        if ((now - st.mtimeMs) < maxAgeMs) continue;
        removed.push(path.relative(root, full).replace(/\\/g, '/'));
        freedBytes += st.size;
        if (!dryRun) fs.unlinkSync(full);
      } catch (_) {}
    }
  };
  sweepDir(root, /^rjob-[0-9a-f-]{36}\.(?:json|checkpoint\.json\.gz)(?:\..*\.tmp)?$/i);
  sweepDir(path.join(root, 'agent-runs'), /^arun-[0-9a-f-]{36}\.(?:json|answers\.jsonl)(?:\..*\.tmp)?$/i);
  sweepDir(path.join(root, 'narration-completions'), /^[0-9a-f]{64}\.json(?:\..*\.tmp)?$/i);
  return { stateDir: root, removed, freedBytes, dryRun: Boolean(dryRun) };
}

function cmdDoctor(opts) {
  const homeDir = os.homedir();
  const cacheRoot = path.resolve(opts.cacheDir || defaultCacheRoot());
  const versionDir = path.join(cacheRoot, 'v' + opts.version);
  const cached = readCachedBundleIfValid(versionDir, opts.version);
  const java = checkJava(opts.javaBin);
  const detectedHosts = detectInstalledHosts(homeDir);
  const configured = inspectConfiguredHosts(homeDir, opts.workspace || process.cwd());

  let substituteFonts = { present: false, ttfCount: 0 };
  let sreAssets = { present: false };
  let verapdfJar = { present: false };
  let epubcheckJar = { present: false };
  let chromium = { checked: false, installed: null, executablePath: null };
  if (cached && cached.bundleDir) {
    const fontsDir = path.join(cached.bundleDir, 'assets', 'vendor', 'fonts', 'substitutes');
    try {
      if (fs.existsSync(fontsDir)) {
        const ttfCount = fs.readdirSync(fontsDir).filter((f) => /\.ttf$/i.test(f)).length;
        substituteFonts = { present: ttfCount > 0, ttfCount };
      }
    } catch (_) {}
    sreAssets = { present: fs.existsSync(path.join(cached.bundleDir, 'assets', 'sre-assets')) };
    verapdfJar = { present: fs.existsSync(path.join(cached.bundleDir, 'assets', 'verapdf', 'verapdf-cli.jar')) };
    epubcheckJar = { present: fs.existsSync(path.join(cached.bundleDir, 'server', 'vendor', 'epubcheck', 'epubcheck.jar')) };
    try {
      const driverPath = path.join(cached.bundleDir, 'server', 'remediation_headless_driver.cjs');
      if (fs.existsSync(driverPath)) {
        const drv = require(driverPath);
        if (drv && typeof drv.resolveChromium === 'function') {
          const c = drv.resolveChromium();
          chromium = { checked: true, playwrightAvailable: Boolean(c && c.chromium), installed: Boolean(c && c.installed), executablePath: (c && c.executablePath) || null };
        }
      }
    } catch (_) {}
  }

  const execSegs = path.resolve(process.execPath).split(/[\\/]+/).filter(Boolean);
  const NODE_MANAGER_DIRS = new Set(['.nvm', '.fnm', '.volta', '.nodenv', '.asdf', '.mise']);
  const isNodeManagerPath = execSegs.some((seg) => NODE_MANAGER_DIRS.has(seg.toLowerCase()))
    || /[\\/](?:nvm|fnm|volta|nodenv|asdf|mise)[\\/](?:versions|node|installs|shims)(?:[\\/]|$)/i.test(process.execPath)
    || /[\\/]n[\\/]versions[\\/]node(?:[\\/]|$)/i.test(process.execPath);
  const nodeManagerWarning = isNodeManagerPath
    ? `Current Node path (${process.execPath}) lives inside a version manager directory; host configs generated by setup may break after a Node upgrade.`
    : null;
  const stateDirPath = path.resolve(opts.stateDir || defaultStateDir());
  const stateDisk = measureDirBytesBounded(stateDirPath);
  const report = {
    launcherVersion: PKG.version,
    node: { version: process.version, execPath: process.execPath, supported: isNodeSupported(), ...(nodeManagerWarning ? { warning: nodeManagerWarning } : {}) },
    java,
    chromium,
    cacheRoot,
    stateDir: { path: stateDirPath, ...stateDisk },
    cachedBundle: cached
      ? { present: true, version: cached.version, bundleDir: cached.bundleDir, sha256: cached.sha256, substituteFonts, sreAssets, verapdfJar, epubcheckJar }
      : { present: false, expectedDir: versionDir },
    pdfUaProfiles: ['ua1', 'ua2'],
    wtpdfProfiles: ['wt1a', 'wt1r'],
    detectedHosts,
    configured,
  };

  if (opts.supportBundle) {
    const normHome = homeDir ? path.resolve(homeDir).replace(/[\\/]+$/, '') : '';
    const redactHome = (val) => {
      if (typeof val !== 'string' || !val || !normHome) return val;
      const escHome = normHome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Match home prefix only at a full path boundary (so C:\Users\sam2 is not mis-redacted as ~\2).
      const re = new RegExp(`(^|[\\s"'(\`=:])${escHome}(?=$|[\\\\/\\s"')\\],;:])`, process.platform === 'win32' ? 'gi' : 'g');
      return val.replace(re, (full, pre) => `${pre}~`);
    };
    const redactHomePath = (val) => {
      if (typeof val !== 'string' || !val || !normHome) return val;
      const cmpVal = process.platform === 'win32' ? val.toLowerCase() : val;
      const cmpHome = process.platform === 'win32' ? normHome.toLowerCase() : normHome;
      if (cmpVal === cmpHome) return '~';
      if (cmpVal.startsWith(cmpHome + '\\') || cmpVal.startsWith(cmpHome + '/')) {
        return '~' + val.slice(normHome.length).replace(/\\/g, '/');
      }
      return redactHome(val);
    };
    const bundlePayload = {
      schema: 'alloflow.mcp_support_bundle.v1',
      generatedAt: new Date().toISOString(),
      privacyNote: 'Zero document contents, zero API keys, zero environment secrets. Home paths redacted to ~.',
      platform: {
        os: process.platform,
        arch: process.arch,
        release: os.release(),
      },
      launcherVersion: report.launcherVersion,
      node: {
        ...report.node,
        execPath: redactHomePath(report.node.execPath),
        ...(report.node.warning ? { warning: report.node.warning.split(process.execPath).join(redactHomePath(process.execPath)) } : {}),
      },
      java: { available: report.java.available, detail: redactHome(report.java.detail) },
      chromium: { checked: report.chromium.checked, playwrightAvailable: report.chromium.playwrightAvailable ?? null, installed: report.chromium.installed, executablePath: redactHomePath(report.chromium.executablePath) },
      cacheRoot: redactHomePath(report.cacheRoot),
      stateDir: {
        path: redactHomePath(report.stateDir.path),
        exists: report.stateDir.exists,
        bytes: report.stateDir.bytes,
        files: report.stateDir.files,
        truncated: report.stateDir.truncated,
      },
      cachedBundle: cached
        ? { ...report.cachedBundle, bundleDir: redactHomePath(report.cachedBundle.bundleDir) }
        : { present: false, expectedDir: redactHomePath(versionDir) },
      pdfUaProfiles: report.pdfUaProfiles,
      wtpdfProfiles: report.wtpdfProfiles,
      detectedHosts: report.detectedHosts,
      configured: report.configured,
    };
    const outPath = path.resolve(opts.supportBundle);
    if (fs.existsSync(outPath)) {
      const existingStat = fs.lstatSync(outPath);
      if (existingStat.isSymbolicLink() || !existingStat.isFile()) {
        throw new Error(`Refusing to write support bundle to symlink or non-file path: ${outPath}`);
      }
    }
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const tmpPath = `${outPath}.${process.pid}-${crypto.randomBytes(6).toString('hex')}.tmp`;
    let renamed = false;
    try {
      const flags = fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0);
      const fd = fs.openSync(tmpPath, flags, 0o600);
      try {
        fs.writeFileSync(fd, JSON.stringify(bundlePayload, null, 2) + '\n', 'utf8');
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }
      fs.renameSync(tmpPath, outPath);
      renamed = true;
    } finally {
      if (!renamed) {
        try { fs.unlinkSync(tmpPath); } catch (_) {}
      }
    }
    if (opts.json) {
      process.stdout.write(JSON.stringify({ supportBundlePath: outPath, ...bundlePayload }, null, 2) + '\n');
    } else {
      process.stdout.write(`Wrote redacted diagnostics support bundle: ${outPath}\n`);
    }
    return;
  }

  if (opts.json) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    return;
  }

  process.stdout.write(`AlloFlow Remediation MCP Doctor (launcher v${PKG.version})\n`);
  process.stdout.write(`- Node.js: ${report.node.version} (${report.node.supported ? 'OK' : 'UPGRADE REQUIRED: >=22.12.0'})\n`);
  if (nodeManagerWarning) process.stdout.write(`  ! Warning: ${nodeManagerWarning}\n`);
  process.stdout.write(`- Java (veraPDF PDF/UA-1 & PDF/UA-2 / EPUBCheck): ${java.available ? 'OK (' + java.detail + ')' : 'NOT FOUND (' + java.detail + ')'}\n`);
  process.stdout.write(`- Chromium: ${chromium.checked ? (chromium.installed ? 'OK (' + (chromium.executablePath || 'installed') + ')' : 'NOT INSTALLED (run remediation_setup)') : 'not checked (bundle not cached yet)'}\n`);
  process.stdout.write(`- Cached bundle v${opts.version}: ${cached ? 'OK (' + cached.bundleDir + '; offline fonts: ' + substituteFonts.ttfCount + ' TTFs; SRE: ' + (sreAssets.present ? 'yes' : 'no') + '; veraPDF: ' + (verapdfJar.present ? 'yes' : 'no') + '; EPUBCheck: ' + (epubcheckJar.present ? 'yes' : 'no') + ')' : 'not cached yet (will fetch on first run/setup)'}\n`);
  process.stdout.write(`- Detected hosts: ${detectedHosts.length ? detectedHosts.join(', ') : 'none auto-detected'}\n`);
  process.stdout.write(`- Configured: ${Object.entries(configured).map(([k, v]) => `${k}=${v}`).join(', ')}\n`);
}

async function main() {
  const { command, opts, serverArgs } = parseArgs(process.argv.slice(2));
  if (opts.help || command === 'help') {
    process.stdout.write(helpText());
    return;
  }
  if (opts.showVersion) {
    process.stdout.write(PKG.version + '\n');
    return;
  }
  if (command === 'run') {
    await cmdRun(opts, serverArgs);
  } else if (command === 'setup') {
    await cmdSetup(opts);
  } else if (command === 'doctor') {
    cmdDoctor(opts);
  } else if (command === 'cache-prune') {
    const res = await pruneCache(opts.cacheDir, { keepVersions: opts.keep, activeVersion: opts.version, dryRun: opts.dryRun });
    if (opts.json) {
      process.stdout.write(JSON.stringify(res, null, 2) + '\n');
    } else {
      const mb = (res.freedBytes / 1024 / 1024).toFixed(1);
      process.stdout.write(`${opts.dryRun ? '[dry-run] ' : ''}Removed ${res.removed.length} cached bundle(s) (~${mb} MB); kept: ${res.kept.join(', ') || 'none'}.\n`);
    }
  } else if (command === 'state-prune') {
    const res = pruneStateDir(opts.stateDir, { maxAgeDays: opts.maxAgeDays, dryRun: opts.dryRun });
    if (opts.json) {
      process.stdout.write(JSON.stringify(res, null, 2) + '\n');
    } else {
      const mb = (res.freedBytes / 1024 / 1024).toFixed(2);
      process.stdout.write(`${opts.dryRun ? '[dry-run] ' : ''}Removed ${res.removed.length} expired state file(s) (~${mb} MB) from ${res.stateDir}.\n`);
    }
  } else if (command === 'print-config') {
    await cmdPrintConfig(opts);
  } else {
    throw new Error(`Unknown command "${command}". Run with --help for usage.`);
  }
}

if (require.main === module) {
  main().catch((err) => {
    logErr('ERROR: ' + (err && err.message || String(err)));
    process.exitCode = 1;
  });
}

module.exports = { parseArgs, resolveTargetHosts, isNodeSupported, pruneStateDir, measureDirBytesBounded, main };
