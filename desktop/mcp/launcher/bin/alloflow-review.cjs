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

function parseArgs(argv) {
  const opts = {
    rootDir: process.cwd(),
    port: 4173,
    host: '127.0.0.1',
    fullPipeline: false,
    enableDecisionModel: false,
    open: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--open') opts.open = true;
    else if (a === '--full-pipeline') opts.fullPipeline = true;
    else if (a === '--enable-decision-model') opts.enableDecisionModel = true;
    else if (a === '--root' && argv[i + 1]) opts.rootDir = argv[++i];
    else if (a === '--port' && argv[i + 1]) opts.port = Number(argv[++i]);
    else if (a === '--host' && argv[i + 1]) opts.host = argv[++i];
    else throw new Error(`Unknown or incomplete argument: ${a}`);
  }
  return opts;
}

function openBrowserUrl(url) {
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

function main() {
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
      'Usage: alloflow-review [--root <dir>] [--port 4173] [--host 127.0.0.1] [--full-pipeline] [--enable-decision-model] [--open]',
      '',
      'Starts the loopback-only browser Review Studio & Spot-Check Runner (zero external egress).',
    ].join('\n'));
    return;
  }

  const serverPath = path.resolve(__dirname, '..', '..', '..', '..', 'dev-tools', 'day2_review_server.cjs');
  if (!fs.existsSync(serverPath)) {
    console.error(`Unable to locate day2_review_server.cjs at ${serverPath}. Run from an AlloFlow checkout.`);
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
  main();
}

module.exports = { parseArgs, openBrowserUrl };
