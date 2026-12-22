#!/usr/bin/env node
'use strict';

/**
 * CLI for AlloFlow Bar 2 CMS Integration & Round-Trip Adapters.
 *
 * Commands:
 *   finalsite   --manifest <csv> --export <csv> [--allowed-hosts <a,b>] [--remediated-base-url <https://...>] [--out-csv <path>] [--dry-run] [--apply] [--json]
 *   finalsite-match --manifest <csv> --export <csv> [--threshold 0.72] [--out-csv <path>] [--json]
 *   wordpress   --site <https://...> [--items <json>] [--posts <json>] [--allowed-hosts <a,b>] [--rollback-ledger <path>] [--dry-run] [--apply] [--json]
 *   rollback-wp --site <https://...> --rollback-ledger <path> [--allowed-hosts <a,b>] [--json]
 *   rollback-static-hub --project <name> --deployment-id <id> [--rollback-ledger <path>] [--deployer-confirmed] [--dry-run] [--apply] [--json]
 *   ecosystem-plan --platform <apptegy|civicplus|drupal|canvas|blackboard|sharepoint|sftp> [--site <https://...>] [--items <json>] [--course-id <id>] [--drive-id <id>] [--remote-host <host>] [--remote-dir <path>] [--allowed-hosts <a,b>] [--json]
 *   discover-remote --platform <sharepoint|gdrive|canvas|blackboard> [--drive-id <id>] [--folder-path <path>] [--folder-id <id>] [--course-id <id>] [--base-url <https://...>] [--max-pages N] [--source-label <label>] [--access-token-env <ENV_NAME>] [--allowed-hosts <a,b>] [--json]
 *   static-hub  --files <json> [--platform <cloudflare-pages|squarespace>] [--base-url <https://...>] [--package-dir <dir>] [--rollback-ledger <path>] [--draft | --production] [--out-dir <dir>] [--dry-run] [--apply] [--json]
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
    rollbackLedger: '',
    packageDir: '',
    deployerConfirmed: false,
    threshold: '',
    project: '',
    deploymentId: '',
    courseId: '',
    driveId: '',
    folderPath: '',
    organizationId: '',
    folderId: '',
    categoryId: '',
    moduleName: '',
    mediaBundle: '',
    remoteHost: '',
    remoteDir: '',
    port: '',
    maxPages: '',
    sourceLabel: '',
    accessTokenEnv: '',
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
    else if (a === '--deployer-confirmed') opts.deployerConfirmed = true;
    else if (a === '--rollback-ledger' && argv[i + 1]) opts.rollbackLedger = argv[++i];
    else if (a === '--package-dir' && argv[i + 1]) opts.packageDir = argv[++i];
    else if (a === '--threshold' && argv[i + 1]) opts.threshold = argv[++i];
    else if (a === '--project' && argv[i + 1]) opts.project = argv[++i];
    else if (a === '--deployment-id' && argv[i + 1]) opts.deploymentId = argv[++i];
    else if (a === '--course-id' && argv[i + 1]) opts.courseId = argv[++i];
    else if (a === '--drive-id' && argv[i + 1]) opts.driveId = argv[++i];
    else if (a === '--folder-path' && argv[i + 1]) opts.folderPath = argv[++i];
    else if (a === '--organization-id' && argv[i + 1]) opts.organizationId = argv[++i];
    else if (a === '--folder-id' && argv[i + 1]) opts.folderId = argv[++i];
    else if (a === '--category-id' && argv[i + 1]) opts.categoryId = argv[++i];
    else if (a === '--module' && argv[i + 1]) opts.moduleName = argv[++i];
    else if (a === '--max-pages' && argv[i + 1]) opts.maxPages = argv[++i];
    else if (a === '--source-label' && argv[i + 1]) opts.sourceLabel = argv[++i];
    else if (a === '--access-token-env' && argv[i + 1]) opts.accessTokenEnv = argv[++i];
    else if (a === '--media-bundle' && argv[i + 1]) opts.mediaBundle = argv[++i];
    else if (a === '--remote-host' && argv[i + 1]) opts.remoteHost = argv[++i];
    else if (a === '--remote-dir' && argv[i + 1]) opts.remoteDir = argv[++i];
    else if (a === '--port' && argv[i + 1]) opts.port = argv[++i];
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
    '  finalsite           Match CMS_PUBLISH_MANIFEST.csv vs. Finalsite export & flag duplicate URL conflicts',
    '  finalsite-match     Fuzzy-match unmatched manifest rows vs. Finalsite export CSV (UUID/Jaccard/basename)',
    '  wordpress           Build WordPress REST media upload + post-link rewrite payloads (dry-run default; --apply live opt-in)',
    '  rollback-wp         Roll back a WordPress live apply using a verified cms_rollback_ledger.jsonl',
    '  rollback-static-hub Roll back a Cloudflare Pages deployment (dry-run default; records rollback ledger)',
    '  ecosystem-plan      Build dry-run plan for apptegy/civicplus/drupal/canvas/blackboard/sharepoint/sftp',
    '  static-hub  Plan Cloudflare Pages / Squarespace deploy (_redirects, 25 MiB cap, draftMode noindex)',
    '  drive-plan  Normalize allow-listed Google Docs/Sheets/Slides/Drive share URL & stamp provenance',
    '',
    'Common Options:',
    '  --dry-run                Preview plan with zero network requests (default)',
    '  --apply                  Execute opt-in live transport (fail-closed without creds, APPROVED_FOR_PUBLISH & rollback ledger)',
    '  --rollback-ledger <path> Path to SHA-256 hash-chained JSONL rollback ledger (default: ./cms_rollback_ledger.jsonl)',
    '  --json                   Emit machine-readable JSON output',
    '  --help, -h               Show this help text',
    '',
    'Command Options:',
    '  finalsite:   --manifest <csv> --export <csv> [--allowed-hosts <a,b>] [--remediated-base-url <https://...>] [--out-csv <path>]',
    '  wordpress:   --site <https://...> [--items <json>] [--posts <json>] [--allowed-hosts <a,b>] [--rollback-ledger <path>]',
    '  rollback-wp: --site <https://...> --rollback-ledger <path> [--allowed-hosts <a,b>]',
    '  static-hub:  --files <json> [--platform <cloudflare-pages|squarespace>] [--base-url <https://...>] [--package-dir <dir>] [--draft|--production] [--out-dir <dir>] [--deployer-confirmed]',
    '  drive-plan:  --url <share-url> [--title <text>] [--preferred-format <docx|pdf|xlsx|pptx>] [--requested-by <name>] [--purpose <text>] [--student-records]',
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

async function run() {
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
      if (opts.apply) {
        const ledgerPath = assertSafeCliPath(opts.rollbackLedger || Adapters.ROLLBACK_LEDGER_FILE, '--rollback-ledger');
        const applied = await Adapters.applyWordPressSync(plan, {
          apply: true,
          siteUrl: opts.site,
          items,
          allowedHosts: opts.allowedHosts,
          ledgerPath,
          env: process.env,
        });
        emit(
          { ...applied, command: 'wordpress' },
          opts.json,
          [
            `WordPress live apply complete (uploaded=${applied.uploadedMedia.length}, updatedPosts=${applied.updatedPosts.length})`,
            `Rollback ledger: ${applied.ledgerPath} (${applied.ledgerEntriesWritten} entries)`,
          ]
        );
        return;
      }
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

    if (opts.command === 'rollback-wp') {
      if (!opts.site || !opts.rollbackLedger) {
        throw new Error('rollback-wp requires --site <https://...> and --rollback-ledger <path>.');
      }
      const ledgerPath = assertSafeCliPath(opts.rollbackLedger, '--rollback-ledger');
      const rolled = await Adapters.rollbackWordPressSync(ledgerPath, {
        siteUrl: opts.site,
        allowedHosts: opts.allowedHosts,
        env: process.env,
      });
      emit(
        { ...rolled, command: 'rollback-wp' },
        opts.json,
        [
          `WordPress rollback complete (restoredPosts=${rolled.restoredPosts.length}, deletedMedia=${rolled.deletedMedia.length})`,
          `Rollback ledger verified: ${rolled.ledgerPath}`,
        ]
      );
      return;
    }

    if (opts.command === 'static-hub') {
      if (!opts.files) {
        if (opts.apply) {
          Adapters.planStaticHubDeploy({ apply: true, env: process.env });
        }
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
      if (opts.apply) {
        const ledgerPath = assertSafeCliPath(opts.rollbackLedger || Adapters.ROLLBACK_LEDGER_FILE, '--rollback-ledger');
        const packageDir = opts.packageDir ? assertSafeCliPath(opts.packageDir, '--package-dir') : '';
        const applied = await Adapters.applyStaticHubDeploy(plan, {
          apply: true,
          packageDir,
          ledgerPath,
          deployerConfirmed: opts.deployerConfirmed,
          items: files,
          env: process.env,
        });
        emit(
          { ...applied, command: 'static-hub' },
          opts.json,
          [`Static Hub live deploy complete (${applied.platform}) — ledger: ${applied.ledgerPath}`]
        );
        return;
      }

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

    if (opts.command === 'finalsite-match') {
      if (!opts.manifest || !opts.exportCsv) {
        throw new Error('finalsite-match requires --manifest <csv> and --export <csv>.');
      }
      const manifestCsv = fs.readFileSync(assertSafeCliPath(opts.manifest, '--manifest'), 'utf8');
      const finalsiteCsvText = fs.readFileSync(assertSafeCliPath(opts.exportCsv, '--export'), 'utf8');
      const matched = Adapters.matchFinalsiteExportCsv({
        manifestCsv,
        finalsiteCsvText,
        ...(opts.threshold ? { threshold: Number(opts.threshold) } : {}),
      });
      let outCsvPath = null;
      if (opts.outCsv) {
        outCsvPath = assertSafeCliPath(opts.outCsv, '--out-csv');
        fs.mkdirSync(path.dirname(outCsvPath), { recursive: true });
        fs.writeFileSync(outCsvPath, matched.replacementCsv, 'utf8');
      }
      emit(
        { ok: true, command: 'finalsite-match', outCsvPath, ...matched },
        opts.json,
        [
          `Finalsite fuzzy-match complete (${matched.summary.totalManifestRows} manifest / ${matched.summary.totalFinalsiteRows} export rows)`,
          `EXACT_UUID: ${matched.summary.exactUuidCount} | HIGH_CONFIDENCE: ${matched.summary.highConfidenceCount} | AMBIGUOUS: ${matched.summary.ambiguousCount} | UNMATCHED: ${matched.summary.unmatchedCount}`,
          ...(outCsvPath ? [`Replacement diff CSV written: ${outCsvPath}`] : []),
        ]
      );
      return;
    }

    if (opts.command === 'rollback-static-hub') {
      if (!opts.project || !opts.deploymentId) {
        throw new Error('rollback-static-hub requires --project <name> and --deployment-id <id>.');
      }
      const rollbackLedgerPath = opts.rollbackLedger
        ? assertSafeCliPath(opts.rollbackLedger, '--rollback-ledger')
        : undefined;
      const rolled = await Adapters.rollbackStaticHubDeploy({
        projectName: opts.project,
        deploymentId: opts.deploymentId,
        rollbackLedgerPath,
        deployerConfirmed: opts.deployerConfirmed,
        dryRun: !opts.apply,
      });
      emit(
        { ...rolled, command: 'rollback-static-hub' },
        opts.json,
        [
          `Static Hub rollback (${rolled.dryRun ? 'dry-run' : 'applied'}): ${rolled.projectName} -> ${rolled.deploymentId}`,
          `Command: ${rolled.command.join(' ')}`,
        ]
      );
      return;
    }

    if (opts.command === 'ecosystem-plan') {
      if (!opts.platform) {
        throw new Error('ecosystem-plan requires --platform <apptegy|civicplus|drupal|canvas|blackboard|sharepoint|sftp>.');
      }
      const items = opts.items ? readJsonArrayFile(opts.items, '--items') : [];
      const plan = Adapters.buildEcosystemSyncPlan(opts.platform, {
        siteUrl: opts.site || undefined,
        baseUrl: opts.baseUrl || opts.site || undefined,
        allowedHosts: opts.allowedHosts,
        items,
        courseId: opts.courseId || undefined,
        driveId: opts.driveId || undefined,
        folderPath: opts.folderPath || undefined,
        organizationId: opts.organizationId || undefined,
        folderId: opts.folderId || undefined,
        categoryId: opts.categoryId || undefined,
        module: opts.moduleName || undefined,
        mediaBundle: opts.mediaBundle || undefined,
        remoteHost: opts.remoteHost || undefined,
        remoteDir: opts.remoteDir || undefined,
        ...(opts.port ? { port: Number(opts.port) } : {}),
      });
      emit(
        { ok: true, command: 'ecosystem-plan', ...plan },
        opts.json,
        [
          `Ecosystem dry-run plan (${plan.platform}): ready=${plan.summary.readyCount} | blocked=${plan.summary.blockedCount}`,
        ]
      );
      return;
    }

    if (opts.command === 'discover-remote') {
      const plat = String(opts.platform || '').trim().toLowerCase();
      const tokenEnvName = opts.accessTokenEnv && /^[A-Z_][A-Z0-9_]*$/.test(opts.accessTokenEnv) ? opts.accessTokenEnv : '';
      const accessToken = tokenEnvName ? process.env[tokenEnvName] : undefined;
      const maxPages = opts.maxPages ? Number(opts.maxPages) : 5;
      let res;
      if (plat === 'sharepoint') {
        res = await Adapters.discoverSharePointDocuments({
          driveId: opts.driveId,
          folderPath: opts.folderPath || undefined,
          baseUrl: opts.baseUrl || opts.site || undefined,
          allowedHosts: opts.allowedHosts,
          accessToken,
          maxPages,
        });
      } else if (plat === 'gdrive') {
        res = await Adapters.discoverGoogleDriveDocuments({
          folderId: opts.folderId,
          accessToken,
          maxPages,
        });
      } else if (plat === 'canvas' || plat === 'blackboard') {
        res = await Adapters.discoverLmsCourseDocuments({
          platform: plat,
          baseUrl: opts.baseUrl || opts.site,
          courseId: opts.courseId,
          allowedHosts: opts.allowedHosts,
          accessToken,
          maxPages,
        });
      } else {
        throw new Error(`discover-remote requires --platform <sharepoint|gdrive|canvas|blackboard> (got "${opts.platform}").`);
      }
      const intake = Adapters.normalizeDiscoveredDocsForDay2(res, opts.sourceLabel || `${plat}-discovery`);
      emit(
        { ok: true, command: 'discover-remote', ...res, day2Intake: intake },
        opts.json,
        [`Cloud/LMS discovery (${plat}): ${res.documentCount} document(s) across ${res.pagesFetched} page(s).`]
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

run().catch((err) => {
  const wantsJson = process.argv.includes('--json');
  if (wantsJson) console.error(JSON.stringify({ ok: false, code: err && err.code ? err.code : 'ERROR', error: err && err.message ? err.message : String(err) }));
  else console.error(err && err.message ? err.message : String(err));
  process.exit(1);
});
