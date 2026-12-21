#!/usr/bin/env node
'use strict';

/**
 * CLI for AlloFlow Bar 2 CMS Integration & Round-Trip Adapters.
 *
 * Commands:
 *   finalsite   --manifest <csv> --export <csv> [--allowed-hosts <a,b>] [--remediated-base-url <https://...>] [--out-csv <path>] [--dry-run] [--apply] [--json]
 *   wordpress   --site <https://...> [--items <json>] [--posts <json>] [--allowed-hosts <a,b>] [--dry-run] [--apply] [--json]
 *   static-hub  --files <json> [--platform <cloudflare-pages|squarespace>] [--base-url <https://...>] [--draft | --production] [--out-dir <dir>] [--dry-run] [--apply] [--json]
 *   drive-plan  --url <share-url> [--title <text>] [--preferred-format <docx|pdf|xlsx|pptx>] [--requested-by <name>] [--purpose <text>] [--student-records] [--json]
 *
 * Defaults to --dry-run (zero network requests). Fails closed on --apply without credentials
 * or on unsafe non-HTTPS / private-IP / disallowed-host targets.
 */

const fs = require('node:fs');
const path = require('node:path');
const Adapters = require('../desktop/mcp/cms_adapters.cjs');

function assertSafeCliPath(rawPath, flagName) {
  const s = String(rawPath == null ? '' : rawPath);
  if (!s || s.includes('\0')) {
    throw new Error(`Invalid path for ${flagName}: empty or contains NUL byte.`);
  }
  if (/^file:/i.test(s.trim())) {
    throw new Error(`Rejected file: URI for ${flagName}.`);
  }
  return path.resolve(s);
}

function readJsonArrayFile(rawPath, flagName) {
  const abs = assertSafeCliPath(rawPath, flagName);
  const parsed = JSON.parse(fs.readFileSync(abs, 'utf8'));
  if (!Array.isArray(parsed)) {
    throw new Error(`${flagName} must point to a JSON array file.`);
  }
  return parsed;
}

function parseList(raw) {
  return String(raw || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseArgs(argv) {
  const opts = {
    command: '',
    help: false,
    json: false,
    dryRun: true,
    apply: false,
    manifest: '',
    exportCsv: '',
    allowedHosts: [],
    remediatedBaseUrl: '',
    outCsv: '',
    site: '',
    items: '',
    posts: '',
    files: '',
    platform: 'cloudflare-pages',
    baseUrl: '',
    draftMode: true,
    outDir: '',
    url: '',
    title: '',
    preferredFormat: '',
    requestedBy: '',
    purpose: '',
    triageTier: '',
    studentRecords: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--dry-run') { opts.dryRun = true; opts.apply = false; }
    else if (a === '--apply') { opts.apply = true; opts.dryRun = false; }
    else if (a === '--draft') opts.draftMode = true;
    else if (a === '--production') opts.draftMode = false;
    else if (a === '--student-records') opts.studentRecords = true;
    else if (a === '--manifest' && argv[i + 1]) opts.manifest = argv[++i];
    else if (a === '--export' && argv[i + 1]) opts.exportCsv = argv[++i];
    else if (a === '--allowed-hosts' && argv[i + 1]) opts.allowedHosts = parseList(argv[++i]);
    else if (a === '--remediated-base-url' && argv[i + 1]) opts.remediatedBaseUrl = argv[++i];
    else if (a === '--out-csv' && argv[i + 1]) opts.outCsv = argv[++i];
    else if (a === '--site' && argv[i + 1]) opts.site = argv[++i];
    else if (a === '--items' && argv[i + 1]) opts.items = argv[++i];
    else if (a === '--posts' && argv[i + 1]) opts.posts = argv[++i];
    else if (a === '--files' && argv[i + 1]) opts.files = argv[++i];
    else if (a === '--platform' && argv[i + 1]) opts.platform = argv[++i];
    else if (a === '--base-url' && argv[i + 1]) opts.baseUrl = argv[++i];
    else if (a === '--out-dir' && argv[i + 1]) opts.outDir = argv[++i];
    else if (a === '--url' && argv[i + 1]) opts.url = argv[++i];
    else if (a === '--title' && argv[i + 1]) opts.title = argv[++i];
    else if (a === '--preferred-format' && argv[i + 1]) opts.preferredFormat = argv[++i];
    else if (a === '--requested-by' && argv[i + 1]) opts.requestedBy = argv[++i];
    else if (a === '--purpose' && argv[i + 1]) opts.purpose = argv[++i];
    else if (a === '--triage-tier' && argv[i + 1]) opts.triageTier = argv[++i];
    else if (!opts.command && !a.startsWith('-')) opts.command = a;
    else throw new Error(`Unknown or incomplete argument: ${a}`);
  }
  return opts;
}

function printHelp() {
  console.log([
    'AlloFlow CMS Integration & Round-Trip Adapter CLI (dry-run default, fail-closed)',
    '',
    'Usage:',
    '  node dev-tools/cms_sync_cli.cjs <command> [options]',
    '',
    'Commands:',
    '  finalsite   Match CMS_PUBLISH_MANIFEST.csv vs. Finalsite export & flag duplicate URL conflicts',
    '  wordpress   Build WordPress REST media upload + post-link rewrite payloads (dry-run default)',
    '  static-hub  Plan Cloudflare Pages / Squarespace deploy (_redirects, 25 MiB cap, draftMode noindex)',
    '  drive-plan  Normalize allow-listed Google Docs/Sheets/Slides/Drive share URL & stamp provenance',
    '',
    'Common Options:',
    '  --dry-run                Preview plan with zero network requests (default)',
    '  --apply                  Refused fail-closed without credentials / HTTPS non-private host',
    '  --json                   Emit machine-readable JSON output',
    '  --help, -h               Show this help text',
    '',
    'Command Options:',
    '  finalsite:  --manifest <csv> --export <csv> [--allowed-hosts <a,b>] [--remediated-base-url <https://...>] [--out-csv <path>]',
    '  wordpress:  --site <https://...> [--items <json>] [--posts <json>] [--allowed-hosts <a,b>]',
    '  static-hub: --files <json> [--platform <cloudflare-pages|squarespace>] [--base-url <https://...>] [--draft|--production] [--out-dir <dir>]',
    '  drive-plan: --url <share-url> [--title <text>] [--preferred-format <docx|pdf|xlsx|pptx>] [--requested-by <name>] [--purpose <text>] [--student-records]',
    '',
    Adapters.ADVISORY_DISCLAIMER,
  ].join('\n'));
}

function emit(payload, asJson, textLines) {
  if (asJson) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(textLines.join('\n'));
  }
}

function run() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    const wantsJson = process.argv.includes('--json');
    if (wantsJson) console.error(JSON.stringify({ ok: false, code: 'INVALID_ARGS', error: err.message }));
    else console.error(err.message);
    process.exit(1);
  }

  if (opts.help || !opts.command) {
    printHelp();
    process.exit(opts.help ? 0 : 1);
  }

  try {
    if (opts.command === 'finalsite') {
      if (opts.apply) {
        // Delegate fail-closed credential / offline-planner check to adapter.
        Adapters.planFinalsiteSync({ apply: true, env: process.env });
      }
      if (!opts.manifest || !opts.exportCsv) {
        throw new Error('finalsite requires --manifest <csv> and --export <csv>.');
      }
      const manifestCsv = fs.readFileSync(assertSafeCliPath(opts.manifest, '--manifest'), 'utf8');
      const finalsiteCsv = fs.readFileSync(assertSafeCliPath(opts.exportCsv, '--export'), 'utf8');
      const plan = Adapters.planFinalsiteSync({
        manifestCsv,
        finalsiteCsv,
        allowedHosts: opts.allowedHosts,
        remediatedBaseUrl: opts.remediatedBaseUrl || undefined,
        apply: opts.apply,
        env: process.env,
      });

      let outCsvPath = null;
      if (opts.outCsv) {
        outCsvPath = assertSafeCliPath(opts.outCsv, '--out-csv');
        fs.mkdirSync(path.dirname(outCsvPath), { recursive: true });
        fs.writeFileSync(outCsvPath, plan.planCsv, 'utf8');
      }

      emit(
        { ok: true, command: 'finalsite', outCsvPath, ...plan },
        opts.json,
        [
          `Finalsite dry-run plan complete (${plan.summary.totalManifestRows} manifest / ${plan.summary.totalFinalsiteRows} Finalsite rows)`,
          `Replace ready: ${plan.summary.replaceReadyCount} | Duplicate URL conflicts: ${plan.summary.duplicateConflictCount} (${plan.summary.duplicateConflictGroups} groups) | Hold: ${plan.summary.holdNotApprovedCount} | Blocked URLs: ${plan.summary.blockedInvalidUrlCount}`,
          ...(outCsvPath ? [`Formula-safe CSV written: ${outCsvPath}`] : []),
        ]
      );
      return;
    }

    if (opts.command === 'wordpress') {
      if (!opts.site) {
        throw new Error('wordpress requires --site <https://...>.');
      }
      const items = opts.items ? readJsonArrayFile(opts.items, '--items') : [];
      const posts = opts.posts ? readJsonArrayFile(opts.posts, '--posts') : [];
      const plan = Adapters.planWordPressSync({
        siteUrl: opts.site,
        items,
        posts,
        allowedHosts: opts.allowedHosts,
        apply: opts.apply,
        env: process.env,
      });
      emit(
        { ok: true, command: 'wordpress', ...plan },
        opts.json,
        [
          `WordPress plan (${plan.mode}, liveRequestSent=${plan.liveRequestSent})`,
          `Media payloads: ${plan.summary.mediaPayloadCount} | Post rewrites: ${plan.summary.postRewriteCount} | Stale flags: ${plan.summary.staleMediaFlagCount} | Blocked: ${plan.summary.blockedItemCount} | Rejected URLs: ${plan.summary.rejectedUrlCount}`,
        ]
      );
      return;
    }

    if (opts.command === 'static-hub') {
      if (opts.apply) {
        const err = new Error('Refusing static-hub --apply: missing deployment credentials (use Wrangler/Squarespace UI with generated artifacts).');
        err.code = 'MISSING_STATIC_HUB_CREDENTIALS';
        throw err;
      }
      if (!opts.files) {
        throw new Error('static-hub requires --files <json>.');
      }
      const files = readJsonArrayFile(opts.files, '--files');
      const plan = Adapters.planStaticHubDeploy({
        platform: opts.platform,
        baseUrl: opts.baseUrl || undefined,
        draftMode: opts.draftMode,
        allowedHosts: opts.allowedHosts,
        files,
      });

      let wroteDir = null;
      if (opts.outDir) {
        wroteDir = assertSafeCliPath(opts.outDir, '--out-dir');
        fs.mkdirSync(wroteDir, { recursive: true });
        fs.writeFileSync(path.join(wroteDir, '_redirects'), plan.redirectsContent, 'utf8');
        fs.writeFileSync(path.join(wroteDir, '_headers'), plan.headersFile, 'utf8');
        fs.writeFileSync(path.join(wroteDir, 'robots.txt'), plan.robotsTxt, 'utf8');
      }

      emit(
        { ok: true, command: 'static-hub', outDir: wroteDir, ...plan },
        opts.json,
        [
          `Static Hub dry-run plan (${plan.platform}, draftMode=${plan.draftMode}, robots=${plan.robotsMetaContent})`,
          `Deployable: ${plan.summary.deployableCount} | Blocked: ${plan.summary.blockedCount} (oversized >25 MiB: ${plan.summary.oversizedCount}) | Redirects: ${plan.summary.redirectCount}`,
          ...(wroteDir ? [`Wrote _redirects, _headers, robots.txt to: ${wroteDir}`] : []),
        ]
      );
      return;
    }

    if (opts.command === 'drive-plan') {
      if (opts.apply) {
        const err = new Error('Refusing drive-plan --apply: Drive intake adapter is plan-only and performs zero unauthenticated scrapes.');
        err.code = 'DRIVE_APPLY_NOT_SUPPORTED';
        throw err;
      }
      if (!opts.url) {
        throw new Error('drive-plan requires --url <share-url>.');
      }
      const plan = Adapters.normalizeDriveIntakeItem(opts.url, {
        title: opts.title || undefined,
        preferredFormat: opts.preferredFormat || undefined,
        requestedBy: opts.requestedBy || undefined,
        purpose: opts.purpose || undefined,
        triageTier: opts.triageTier || undefined,
        containsStudentRecords: opts.studentRecords,
      });
      emit(
        { ok: true, command: 'drive-plan', ...plan },
        opts.json,
        [
          `Google Drive intake plan (${plan.kind}, format=${plan.exportExt}, networkCallMade=false)`,
          `Export URL: ${plan.exportUrl}`,
          `Provenance ID: ${plan.provenance.provenanceId} | Suggested file: ${plan.suggestedFilename}`,
        ]
      );
      return;
    }

    throw new Error(`Unknown command: ${opts.command}`);
  } catch (err) {
    if (opts.json) {
      console.error(JSON.stringify({ ok: false, code: err && err.code ? err.code : 'ERROR', error: err && err.message ? err.message : String(err) }));
    } else {
      console.error(err && err.message ? err.message : String(err));
    }
    process.exit(1);
  }
}

run();
