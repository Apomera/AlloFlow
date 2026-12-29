#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Zero-Terminal Remediation Studio Launcher (`alloflow-review`).
 * Starts the localhost-only Day-2 Remediation Studio (`dev-tools/day2_review_server.cjs`)
 * on 127.0.0.1 and prints the clickable URL (optional --open).
 */

const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { PKG, ensureBundle } = require('../lib/bundle_manager.cjs');

function parseArgs(argv) {
  const opts = {
    rootDir: process.cwd(),
    port: 4173,
    host: '127.0.0.1',
    fullPipeline: false,
    enableDecisionModel: false,
    open: false,
    help: false,
    bundle: process.env.ALLOFLOW_MCP_BUNDLE_PATH || null,
    fromCheckout: null,
    version: PKG.version,
    cacheDir: null,
    noDownload: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--open') opts.open = true;
    else if (a === '--full-pipeline') opts.fullPipeline = true;
    else if (a === '--enable-decision-model') opts.enableDecisionModel = true;
    else if (a === '--no-download') opts.noDownload = true;
    else if (a === '--root' && argv[i + 1]) opts.rootDir = argv[++i];
    else if (a === '--port' && argv[i + 1]) opts.port = Number(argv[++i]);
    else if (a === '--host' && argv[i + 1]) opts.host = argv[++i];
    else if (a === '--bundle' && argv[i + 1]) opts.bundle = argv[++i];
    else if (a.startsWith('--bundle=')) opts.bundle = a.slice('--bundle='.length);
    else if (a === '--from-checkout' && argv[i + 1]) opts.fromCheckout = argv[++i];
    else if (a.startsWith('--from-checkout=')) opts.fromCheckout = a.slice('--from-checkout='.length);
    else if (a === '--version' && argv[i + 1]) opts.version = argv[++i];
    else if (a.startsWith('--version=')) opts.version = a.slice('--version='.length);
    else if (a === '--cache-dir' && argv[i + 1]) opts.cacheDir = argv[++i];
    else if (a.startsWith('--cache-dir=')) opts.cacheDir = a.slice('--cache-dir='.length);
    else throw new Error(`Unknown or incomplete argument: ${a}`);
  }
  return opts;
}

async function resolveReviewServerPath(opts = {}) {
  const explicitCheckout = opts.fromCheckout
    ? path.join(path.resolve(opts.fromCheckout), 'dev-tools', 'day2_review_server.cjs')
    : null;
  const repoCheckout = path.resolve(__dirname, '..', '..', '..', '..', 'dev-tools', 'day2_review_server.cjs');
  for (const cand of [explicitCheckout, !opts.bundle ? repoCheckout : null].filter(Boolean)) {
    if (fs.existsSync(cand)) return cand;
  }
  try {
    const bundle = await ensureBundle({
      version: opts.version || PKG.version,
      bundlePath: opts.bundle || null,
      fromCheckout: opts.fromCheckout || null,
      cacheDir: opts.cacheDir || null,
      allowDownload: !opts.noDownload,
      log: (m) => process.stderr.write('[alloflow-review] ' + m + '\n'),
    });
    const bundledCandidates = [
      bundle && bundle.bundleDir && path.join(bundle.bundleDir, 'server', 'day2_review_server.cjs'),
      bundle && bundle.bundleDir && path.join(bundle.bundleDir, 'dev-tools', 'day2_review_server.cjs'),
    ].filter(Boolean);
    for (const cand of bundledCandidates) {
      if (fs.existsSync(cand)) return cand;
    }
  } catch (_) {}
  if (!opts.bundle && fs.existsSync(repoCheckout)) return repoCheckout;
  return null;
}

const LOOPBACK_BROWSER_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]', '::1']);
const STRICT_LOOPBACK_BROWSER_URL_RE = /^http:\/\/(?:127\.0\.0\.1|localhost|\[::1\]):(\d{1,5})(?:\/[A-Za-z0-9._~\/?#=&%-]*)?$/;

function isSafeLoopbackBrowserUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  if (!rawUrl || /[\x00-\x1f\x7f\s"'<>`$|&;\\]/.test(rawUrl)) return false;
  const m = STRICT_LOOPBACK_BROWSER_URL_RE.exec(rawUrl);
  if (!m) return false;
  const port = Number(m[1]);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return false;
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch (_) {
    return false;
  }
  if (parsed.protocol !== 'http:') return false;
  if (parsed.username || parsed.password) return false;
  if (!LOOPBACK_BROWSER_HOSTS.has(parsed.hostname.toLowerCase())) return false;
  return true;
}

function openBrowserUrl(url) {
  if (!isSafeLoopbackBrowserUrl(url)) return false;
  try {
    if (process.platform === 'darwin') {
      spawn('open', [url], { stdio: 'ignore', detached: true, shell: false }).unref();
    } else if (process.platform === 'win32') {
      spawn('rundll32', ['url.dll,FileProtocolHandler', url], { stdio: 'ignore', detached: true, shell: false }).unref();
    } else {
      spawn('xdg-open', [url], { stdio: 'ignore', detached: true, shell: false }).unref();
    }
    return true;
  } catch (_) {
    return false;
  }
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
  if (opts.help) {
    console.log([
      'AlloFlow Zero-Terminal Remediation Studio Launcher',
      '',
      'Usage: alloflow-review [--root <dir>] [--port 4173] [--host 127.0.0.1] [--full-pipeline] [--enable-decision-model] [--bundle <mcpb>] [--from-checkout <dir>] [--open]',
      '',
      'Starts the loopback-only browser Review Studio & Spot-Check Runner (zero external egress).',
    ].join('\n'));
    return;
  }

  const serverPath = await resolveReviewServerPath(opts);
  if (!serverPath || !fs.existsSync(serverPath)) {
    console.error('Unable to locate day2_review_server.cjs in a local checkout or cached MCPB bundle. Pass --bundle <alloflow-remediation.mcpb> or --from-checkout <repo-dir>.');
    process.exit(1);
  }

  const { createReviewServer } = require(serverPath);
  const absRoot = path.resolve(opts.rootDir);
  fs.mkdirSync(absRoot, { recursive: true });
  const app = createReviewServer({
    rootDir: absRoot,
    port: opts.port,
    host: opts.host,
    fullPipeline: opts.fullPipeline,
    liveChromiumPdf: opts.fullPipeline,
    enableDecisionModel: opts.enableDecisionModel,
  });

  app.start().then((info) => {
    const url = `${info.url}/`;
    console.log(`AlloFlow Remediation Studio running at: ${url}`);
    console.log(`Spot-Check Runner: ${info.url}/spot-check`);
    console.log(`Workspace root:    ${info.rootDir}`);
    console.log('Bound strictly to loopback (zero external network egress). Press Ctrl+C to stop.');
    if (opts.open) openBrowserUrl(url);
    const shutdown = () => {
      app.close().then(() => process.exit(0));
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }).catch((err) => {
    console.error(`Failed to start AlloFlow Remediation Studio: ${err.message}`);
    process.exit(1);
  });
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`Failed to start AlloFlow Remediation Studio: ${(err && err.message) || err}`);
    process.exit(1);
  });
}

module.exports = { parseArgs, isSafeLoopbackBrowserUrl, openBrowserUrl, resolveReviewServerPath };
