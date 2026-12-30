#!/usr/bin/env node
'use strict';
// One-command turnkey district release packager for AlloFlow Packets.
// Runs: config preflight -> static site build (<out>/site/) -> post-build SHA-256 & secret-leak audit
//       -> companion IT bundle (Domain Portal Apps Script + playbook + IT-RELEASE-SUMMARY.txt outside site/).
//
// Usage:
//   node dev-tools/build_district_release.cjs --out=../springfield-release \
//     [--district-config=../springfield-district-config.json] [--offline-only] [--meaning-audio=...] [--pages=...]
//
// Zero external dependencies, zero network calls. Exits 0 on verified release, 1 on any check failure.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
const initDistrict = require(path.join(ROOT, 'dev-tools', 'init_district_config.cjs'));
const verifier = require(path.join(ROOT, 'dev-tools', 'verify_district_build.cjs'));
const districtSetup = require(path.join(ROOT, 'packets_district_setup.js'));
const packetDocx = require(path.join(ROOT, 'packets_docx.js'));
const buildMailboxLite = require(path.join(ROOT, 'dev-tools', 'build_mailbox_lite.cjs'));

const PORTAL_FILES = ['Code.gs', 'Index.html', 'appsscript.json', 'README.md'];
const LITE_FILES = ['Code.gs', 'appsscript.json', 'README.md'];

function formatMailboxLiteReadme(domain) {
  const dom = domain || '<your-school-domain>';
  return [
    '# AlloFlow Mailbox Lite — Zero-Scope E2EE Live Session Relay',
    '',
    'Mailbox Lite runs inside a teacher-owned Google Apps Script project with **zero Google OAuth scopes (`"oauthScopes": []`)**.',
    'It touches only `CacheService`, `ContentService`, `LockService`, `PropertiesService`, and `Utilities` — never `DriveApp`, `UrlFetchApp`, `Session`, `GmailApp`, `FormApp`, or `ScriptApp`.',
    '',
    '## What Mailbox Lite Does (and Does Not Do)',
    '- **Does:** End-to-end encrypted (`AES-GCM`, per-session 256-bit key in `#allo_mb=L1...` URL fragment) live classroom sessions, polls, roster check-ins, and quiz receipts in AlloFlow.',
    '- Encrypted Packets practice and live returns use temporary storage. Keep the original teacher tab open. Check for missing returns and save results before leaving. Full Class Mailbox supports saved Drive work and optional Forms.',
    '- Standard Packets requests omit Google credentials. A Workspace address cannot authenticate students. If the school requires sign-in, review `apps-script/packets_domain_portal/` with IT or use offline files.',
    '',
    '## Deployment Steps (School Account)',
    '1. Open `script.new` under a school Google Workspace account (`' + dom + '`) and create a private project named **AlloFlow Mailbox Lite**.',
    '2. Replace `Code.gs` with the `Code.gs` in this folder (or copy directly from AlloFlow -> Live class without accounts -> Mailbox Lite, which auto-generates a `lite1_...` key).',
    '3. If deploying manually from this folder, set `PRECONFIGURED_ADMIN_TOKEN` to a fresh random secret starting with `lite1_` (at least 24 chars, e.g. `lite1_` + 64 random hex chars). Non-`lite1_` tokens are rejected fail-closed.',
    '4. *(Recommended for IT)* In **Project Settings**, enable **Show `appsscript.json` manifest file** and paste the included zero-scope `appsscript.json` (`"oauthScopes": []`).',
    '5. Click **Deploy -> New deployment -> Web app** (`Execute as: Me`). Both `/macros/s/.../exec` and Workspace `/a/macros/' + dom + '/s/.../exec` URLs are supported.',
    '',
    '## Retention & Security Notes',
    '- Ordinary live messages request 45 minutes in cache. Current Packets sessions request their selected window up to 6 hours for lesson pieces and returns. Entries can disappear early.',
    '- The room encryption key (`L1.<64 hex>`) stays in the browser URL `#fragment` and never reaches Google Apps Script; Apps Script receives only a domain-separated SHA-256 join proof (`lh1_...`).',
    '- Keep the admin token (`lite1_...`) private. If exposed, end active sessions, rotate it in AlloFlow and replace private backups. Keep the current `admin` property in place.',
    ''
  ].join('\n');
}

function parseArgv(argv) {
  const out = {};
  for (const raw of argv) {
    if (raw === '--help' || raw === '-h') out.help = true;
    else if (raw === '--offline-only') out.offlineOnly = true;
    else if (raw.startsWith('--out=')) out.out = raw.slice('--out='.length);
    else if (raw.startsWith('--district-config=')) out.districtConfig = raw.slice('--district-config='.length);
    else if (raw.startsWith('--meaning-audio=')) out.meaningAudio = raw.slice('--meaning-audio='.length);
    else if (raw.startsWith('--pages=')) out.pages = raw.slice('--pages='.length).split(',').filter(Boolean);
    else throw new Error('Unknown argument: ' + raw);
  }
  return out;
}

function buildRelease(options) {
  const opt = options || {};
  const log = typeof opt.log === 'function' ? opt.log : console.log;
  if (!opt.out) {
    return { ok: false, errors: ['Missing required --out=<release-folder> argument.'] };
  }
  const releaseDir = path.resolve(String(opt.out));
  const siteDir = path.join(releaseDir, 'site');
  const offlineOnly = opt.offlineOnly === true;
  const districtConfigPath = opt.districtConfig ? path.resolve(String(opt.districtConfig)) : '';

  // Refuse writing directly inside the repository unless gitignored (delegate to build_packets_site checkOut)
  siteBuilder.checkOut(siteDir);

  let validatedConfig = null;
  if (districtConfigPath) {
    const preflight = initDistrict.verifyConfigFile(districtConfigPath);
    if (!preflight.ok) {
      return { ok: false, stage: 'config-preflight', errors: preflight.errors };
    }
    validatedConfig = Object.assign({}, preflight.validated || {});
    if (!validatedConfig.districtName) {
      try {
        const raw = JSON.parse(fs.readFileSync(districtConfigPath, 'utf8'));
        if (raw && typeof raw.districtName === 'string') validatedConfig.districtName = raw.districtName;
      } catch (_) {}
    }
  }

  fs.mkdirSync(releaseDir, { recursive: true });

  // 1. Build static site into <out>/site/
  const built = siteBuilder.build({
    out: siteDir,
    pages: Array.isArray(opt.pages) && opt.pages.length ? opt.pages : undefined,
    offlineOnly,
    districtConfig: districtConfigPath || undefined,
    meaningAudio: opt.meaningAudio || undefined,
    log: () => {}
  });

  // 2. Verify built site (SHA-256 manifest, _headers, zero secrets, domain lock, offline-only)
  const audit = verifier.verifyBuild({
    site: siteDir,
    districtConfig: districtConfigPath || undefined,
    offlineOnly
  });
  if (!audit.ok) {
    return { ok: false, stage: 'post-build-verify', errors: audit.errors, warnings: audit.warnings || [] };
  }

  // 3. Copy companion IT documentation and Apps Script bundle OUTSIDE site/
  const docsOut = path.join(releaseDir, 'docs');
  fs.mkdirSync(docsOut, { recursive: true });
  const playbookSrc = path.join(ROOT, 'docs', 'google_byo_district_playbook.md');
  if (fs.existsSync(playbookSrc)) {
    fs.copyFileSync(playbookSrc, path.join(docsOut, 'google_byo_district_playbook.md'));
  }

  // Generate tailored 1-page IT Security Brief, Allowlist Checklist, and Approval Email outside site/
  const inferredMode = offlineOnly
    ? 'offline'
    : (validatedConfig && validatedConfig.classroomOAuth && validatedConfig.classroomOAuth.enabled ? 'oauth' : 'apps-script');
  const setupResult = districtSetup.buildDistrictConfig({
    mode: inferredMode,
    name: (validatedConfig && validatedConfig.districtName) || 'School District',
    domain: (validatedConfig && validatedConfig.allowedMailboxDomain) || '',
    rtiPublicKey: (validatedConfig && validatedConfig.rtiDistrictPublicKey) || '',
    clientId: (validatedConfig && validatedConfig.classroomOAuth && validatedConfig.classroomOAuth.clientId) || '',
    origins: (validatedConfig && validatedConfig.classroomOAuth && Array.isArray(validatedConfig.classroomOAuth.allowedOrigins))
      ? validatedConfig.classroomOAuth.allowedOrigins.join(', ')
      : '',
    allowedAccountIds: (validatedConfig && validatedConfig.classroomOAuth && Array.isArray(validatedConfig.classroomOAuth.allowedAccountIds))
      ? validatedConfig.classroomOAuth.allowedAccountIds.join(', ')
      : ''
  });
  const briefPath = path.join(docsOut, 'IT-Security-Review-Brief.html');
  const briefDocxPath = path.join(docsOut, 'IT-Security-Review-Brief.docx');
  const runbookPath = path.join(docsOut, 'IT-Go-Live-Runbook.html');
  const teacherCardPath = path.join(docsOut, 'TEACHER-DAY-1-QUICK-CARD.html');
  const teacherCardDocxPath = path.join(docsOut, 'TEACHER-DAY-1-QUICK-CARD.docx');
  const checklistPath = path.join(docsOut, 'IT-Allowlist-Checklist.txt');
  const emailPath = path.join(docsOut, 'IT-Approval-Email.txt');
  const gadminPath = path.join(docsOut, 'GOOGLE-WORKSPACE-ADMIN-GUIDE.txt');
  fs.writeFileSync(briefPath, districtSetup.formatItSecurityBriefHtml(setupResult), 'utf8');
  const briefDocx = districtSetup.buildItSecurityBriefDocx(setupResult, { docxLib: packetDocx });
  if (briefDocx && briefDocx.bytes) fs.writeFileSync(briefDocxPath, Buffer.from(briefDocx.bytes));
  fs.writeFileSync(runbookPath, districtSetup.formatDistrictRunbookHtml(setupResult), 'utf8');
  fs.writeFileSync(teacherCardPath, districtSetup.formatTeacherRolloutCardHtml(setupResult), 'utf8');
  const teacherCardDocx = districtSetup.buildTeacherRolloutCardDocx(setupResult, { docxLib: packetDocx });
  if (teacherCardDocx && teacherCardDocx.bytes) fs.writeFileSync(teacherCardDocxPath, Buffer.from(teacherCardDocx.bytes));
  fs.writeFileSync(checklistPath, districtSetup.formatItChecklist(setupResult), 'utf8');
  fs.writeFileSync(emailPath, districtSetup.formatAdminEmailSnippet(setupResult), 'utf8');
  fs.writeFileSync(gadminPath, districtSetup.formatGoogleAdminGuide(setupResult), 'utf8');

  // Generate drop-in self-hosting server header configs (Nginx, Apache, IIS) strictly outside site/
  const headersDir = path.join(docsOut, 'server-headers');
  fs.mkdirSync(headersDir, { recursive: true });
  const serverHeaderPaths = {};
  for (const hostKind of ['nginx', 'apache', 'iis']) {
    const cfg = districtSetup.formatServerHeadersConfig(hostKind, setupResult);
    const dest = path.join(headersDir, cfg.filename);
    fs.writeFileSync(dest, cfg.content, 'utf8');
    serverHeaderPaths[hostKind] = dest;
  }

  let manifestSha256 = '';
  let checksumsPath = '';
  const manifestPath = path.join(siteDir, 'packets-site-manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifestRaw = fs.readFileSync(manifestPath);
    manifestSha256 = crypto.createHash('sha256').update(manifestRaw).digest('hex');
    const manifestAudit = districtSetup.inspectBuiltSiteManifest(manifestRaw.toString('utf8'));
    if (!manifestAudit.ok) {
      return { ok: false, stage: 'manifest-sanity', errors: ['Manifest sanity check failed: ' + (manifestAudit.error || manifestAudit.reportText)] };
    }
    const parsedManifest = JSON.parse(manifestRaw.toString('utf8'), (k, v) =>
      (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v
    );
    const sumLines = (Array.isArray(parsedManifest.entries) ? parsedManifest.entries : [])
      .filter((e) => e && e.sha256 && e.path)
      .map((e) => e.sha256 + '  site/' + e.path);
    sumLines.push(manifestSha256 + '  site/packets-site-manifest.json');
    checksumsPath = path.join(releaseDir, 'SHA256SUMS.txt');
    fs.writeFileSync(checksumsPath, sumLines.join('\n') + '\n', 'utf8');
  }

  let portalBundled = false;
  let liteBundled = false;
  if (!offlineOnly) {
    const portalSrcDir = path.join(ROOT, 'apps_script', 'packets_domain_portal');
    const portalOutDir = path.join(releaseDir, 'apps-script', 'packets_domain_portal');
    fs.mkdirSync(portalOutDir, { recursive: true });
    for (const f of PORTAL_FILES) {
      const src = path.join(portalSrcDir, f);
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(portalOutDir, f));
    }
    portalBundled = true;

    const liteOutDir = path.join(releaseDir, 'apps-script', 'mailbox_lite');
    fs.mkdirSync(liteOutDir, { recursive: true });
    fs.writeFileSync(path.join(liteOutDir, 'Code.gs'), buildMailboxLite(), 'utf8');
    fs.writeFileSync(path.join(liteOutDir, 'appsscript.json'), buildMailboxLite.buildManifest({ access: 'ANYONE_ANONYMOUS' }), 'utf8');
    fs.writeFileSync(path.join(liteOutDir, 'README.md'), formatMailboxLiteReadme(validatedConfig && validatedConfig.allowedMailboxDomain), 'utf8');
    liteBundled = true;
  }

  // 4. Write zero-secret IT-RELEASE-SUMMARY.txt receipt
  const summaryLines = [
    'AlloFlow Packets — Verified District Release Summary',
    'Built at: ' + new Date().toISOString(),
    'Mode: ' + (offlineOnly ? 'Air-Gapped Offline-Only (--offline-only)' : (validatedConfig ? 'District BYO Google Workspace' : 'Standard Static Site')),
    ''
  ];
  if (validatedConfig) {
    summaryLines.push(
      'District Configuration:',
      '  District name:        ' + (validatedConfig.districtName || '(not set)'),
      '  Mailbox domain lock:  ' + (validatedConfig.allowedMailboxDomain || '(open)'),
      '  RTI recovery pubkey:  ' + (validatedConfig.rtiDistrictPublicKey ? 'configured (public key only; private key kept outside build)' : '(not set)'),
      '  Classroom OAuth:      ' + (validatedConfig.classroomOAuth && validatedConfig.classroomOAuth.enabled
        ? ('enabled for ' + (validatedConfig.classroomOAuth.allowedOrigins || []).join(', '))
        : 'disabled'),
      ''
    );
  }
  summaryLines.push(
    'Static Web Root (upload ONLY this folder to Cloudflare Pages, Netlify, or internal web server):',
    '  Folder:          ' + siteDir,
    '  Pages:           ' + (built.plan && built.plan.pages ? built.plan.pages.length : 0),
    '  Files:           ' + built.count + ' (including packets-site-manifest.json)',
    '  Size:            ' + (built.total / 1048576).toFixed(1) + ' MiB',
    '  Manifest SHA256: ' + (manifestSha256 || '(unavailable)'),
    '',
    'Post-Build Verification (PASS):'
  );
  for (const c of audit.checks) summaryLines.push('  [OK] ' + c);
  const verifyCmds = typeof districtSetup.buildVerifyCommands === 'function'
    ? districtSetup.buildVerifyCommands(setupResult)
    : { checksumsCommand: 'node dev-tools/verify_district_build.cjs --checksums=SHA256SUMS.txt', smokeTestCommand: 'node dev-tools/smoke_test_district_host.cjs --url=https://packets.your-school.edu' };
  summaryLines.push(
    '',
    'Companion IT Materials (kept outside site/ web root):',
    '  - SHA256SUMS.txt (standard POSIX sha256sum -c verification list for every file in site/)',
    '  - docs/IT-Security-Review-Brief.html & .docx (1-page printable & editable Word privacy/CSP review brief)',
    '  - docs/IT-Go-Live-Runbook.html (step-by-step printable IT cutover & smoke-test checklist)',
    '  - docs/TEACHER-DAY-1-QUICK-CARD.html & .docx (1-page printable & editable Word teacher rollout quick-start card)',
    '  - docs/IT-Allowlist-Checklist.txt (exact domain allowlist & deployment checklist)',
    '  - docs/IT-Approval-Email.txt (ready-to-send IT / principal approval draft)',
    '  - docs/GOOGLE-WORKSPACE-ADMIN-GUIDE.txt (exact Cloud Console & Workspace Admin steps)',
    '  - docs/server-headers/ (drop-in security headers for Nginx, Apache .htaccess, Windows IIS web.config)',
    '  - docs/google_byo_district_playbook.md',
    portalBundled
      ? '  - apps-script/packets_domain_portal/ (optional DOMAIN-locked Workspace Student Portal v6: copyable links, reopen/extend, filter/search, formula-safe turn-in checklist CSV)'
      : '  - Apps Script portal omitted (--offline-only mode)',
    liteBundled
      ? '  - apps-script/mailbox_lite/ (optional zero-OAuth-scope E2EE Mailbox Lite live-session relay; AST-verified, oauthScopes: [])'
      : '  - Mailbox Lite bundle omitted (--offline-only mode)',
    '',
    'Verification Commands (pre-upload checksums & post-deploy live HTTPS host smoke test):',
    '  Pre-upload:  node dev-tools/verify_district_build.cjs --checksums="' + checksumsPath + '"',
    '  Post-deploy: ' + verifyCmds.smokeTestCommand,
    '',
    'Privacy & Security Receipt: Zero student data, zero private keys, and zero admin tokens are included in this release.'
  );
  const summaryText = summaryLines.join('\n') + '\n';
  const summaryPath = path.join(releaseDir, 'IT-RELEASE-SUMMARY.txt');
  fs.writeFileSync(summaryPath, summaryText, 'utf8');

  log('District release built and verified: ' + releaseDir);
  log('  Web root to upload: ' + siteDir + ' (' + built.count + ' files)');
  log('  Audit receipt:      ' + summaryPath);
  return {
    ok: true,
    releaseDir,
    siteDir,
    summaryPath,
    checksumsPath,
    manifestSha256,
    itDocs: { briefPath, briefDocxPath, runbookPath, teacherCardPath, teacherCardDocxPath, checklistPath, emailPath, gadminPath, serverHeaders: serverHeaderPaths },
    portalBundled,
    liteBundled,
    built,
    audit
  };
}

function runCli(argv, io) {
  const log = (io && io.log) || console.log;
  const errLog = (io && io.error) || console.error;
  const opts = parseArgv(argv);
  if (opts.help || !opts.out) {
    log('Usage: node dev-tools/build_district_release.cjs --out=<release-folder> [--district-config=<file.json>] [--offline-only] [--meaning-audio=<dir>] [--pages=a,b]');
    return { ok: !!opts.help, help: true };
  }
  const res = buildRelease({ ...opts, log });
  if (!res.ok) {
    errLog('DISTRICT RELEASE FAILED (' + (res.stage || 'error') + '):');
    for (const e of (res.errors || [])) errLog('  ERROR: ' + e);
  }
  return res;
}

if (require.main === module) {
  try {
    const res = runCli(process.argv.slice(2));
    if (!res.ok) process.exitCode = 1;
  } catch (err) {
    console.error('build_district_release: ' + (err && err.message ? err.message : String(err)));
    process.exitCode = 1;
  }
}

module.exports = { buildRelease, parseArgv, runCli, PORTAL_FILES, LITE_FILES, formatMailboxLiteReadme };
