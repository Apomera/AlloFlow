#!/usr/bin/env node
'use strict';

/**
 * CLI wrapper for AlloFlow Polite Site-Wide PDF Delta Monitor (Wave 42).
 *
 * Usage:
 *   node dev-tools/site_pdf_monitor_cli.cjs discover <https://example.org> [--max-pages N] [--max-pdfs N] [--out-snapshot file.json] [--json]
 *   node dev-tools/site_pdf_monitor_cli.cjs diff <prev.json> <curr.json> [--queue-root dir] [--source-label name] [--apply] [--json]
 */

const fs = require('node:fs');
const path = require('node:path');
const Monitor = require(path.join(__dirname, '..', 'desktop', 'mcp', 'site_pdf_monitor.cjs'));

function parseFlags(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--json') flags.json = true;
    else if (tok === '--apply') flags.apply = true;
    else if (tok === '--skip-sitemap') flags.skipSitemap = true;
    else if (tok === '--max-pages' && argv[i + 1]) flags.maxPages = Number(argv[++i]);
    else if (tok === '--max-pdfs' && argv[i + 1]) flags.maxPdfs = Number(argv[++i]);
    else if (tok === '--out-snapshot' && argv[i + 1]) flags.outSnapshot = argv[++i];
    else if (tok === '--queue-root' && argv[i + 1]) flags.queueRoot = argv[++i];
    else if (tok === '--source-label' && argv[i + 1]) flags.sourceLabel = argv[++i];
    else positional.push(tok);
  }
  return { positional, flags };
}

function safeJsonParse(raw) {
  return JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
}

async function main() {
  const { positional, flags } = parseFlags(process.argv.slice(2));
  const [cmd, arg1, arg2] = positional;

  if (cmd === 'discover' && arg1) {
    const snapshot = await Monitor.discoverSitePdfs({
      seedUrl: arg1,
      maxPages: flags.maxPages,
      maxPdfs: flags.maxPdfs,
      skipSitemap: Boolean(flags.skipSitemap),
    });
    if (flags.outSnapshot) {
      const dest = path.resolve(flags.outSnapshot);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
    }
    if (flags.json) process.stdout.write(JSON.stringify(snapshot, null, 2) + '\n');
    else console.log(`Discovered ${snapshot.pdfCount} PDF(s) across ${snapshot.pagesScanned} page(s) (${snapshot.rejectedUrls.length} blocked URLs).`);
    return;
  }

  if (cmd === 'diff' && arg1 && arg2) {
    const prev = safeJsonParse(fs.readFileSync(path.resolve(arg1), 'utf8'));
    const curr = safeJsonParse(fs.readFileSync(path.resolve(arg2), 'utf8'));
    const delta = Monitor.diffSitePdfSnapshots(prev, curr);
    const enqueue = flags.queueRoot
      ? Monitor.enqueueDeltaToDay2Queue({
          delta,
          queueRootDir: flags.queueRoot,
          sourceLabel: flags.sourceLabel || 'site-monitor',
          dryRun: !flags.apply,
        })
      : null;
    const out = enqueue ? { delta, enqueue } : delta;
    if (flags.json) process.stdout.write(JSON.stringify(out, null, 2) + '\n');
    else console.log(`Delta: +${delta.counts.added} added, ~${delta.counts.modified} modified, -${delta.counts.removed} removed, =${delta.counts.unchanged} unchanged.`);
    return;
  }

  console.error('Usage: node dev-tools/site_pdf_monitor_cli.cjs <discover <https-url> | diff <prev.json> <curr.json>> [--json]');
  process.exitCode = 2;
}

if (require.main === module) {
  main().catch((err) => {
    console.error('[site-pdf-monitor] ERROR:', err && err.message ? err.message : String(err));
    process.exitCode = 1;
  });
}

module.exports = { parseFlags };
