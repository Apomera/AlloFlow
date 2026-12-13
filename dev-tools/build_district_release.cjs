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

const PORTAL_FILES = ['Code.gs', 'Index.html', 'appsscript.json', 'README.md'];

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
  const checklistPath = path.join(docsOut, 'IT-Allowlist-Checklist.txt');
  const emailPath = path.join(docsOut, 'IT-Approval-Email.txt');
  const gadminPath = path.join(docsOut, 'GOOGLE-WORKSPACE-ADMIN-GUIDE.txt');
  fs.writeFileSync(briefPath, districtSetup.formatItSecurityBriefHtml(setupResult), 'utf8');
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
  const manifestPath = path.join(siteDir, 'packets-site-manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifestRaw = fs.readFileSync(manifestPath);
    manifestSha256 = crypto.createHash('sha256').update(manifestRaw).digest('hex');
    const manifestAudit = districtSetup.inspectBuiltSiteManifest(manifestRaw.toString('utf8'));
    if (!manifestAudit.ok) {
      return { ok: false, stage: 'manifest-sanity', errors: ['Manifest sanity check failed: ' + (manifestAudit.error || manifestAudit.reportText)] };
    }
  }

  let portalBundled = false;
  if (!offlineOnly) {
    const portalSrcDir = path.join(ROOT, 'apps_script', 'packets_domain_portal');
    const portalOutDir = path.join(releaseDir, 'apps-script', 'packets_domain_portal');
    fs.mkdirSync(portalOutDir, { recursive: true });
    for (const f of PORTAL_FILES) {
      const src = path.join(portalSrcDir, f);
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(portalOutDir, f));
    }
    portalBundled = true;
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
  summaryLines.push(
    '',
    'Companion IT Materials (kept outside site/ web root):',
    '  - docs/IT-Security-Review-Brief.html (1-page printable privacy & CSP review brief)',
    '  - docs/IT-Allowlist-Checklist.txt (exact domain allowlist & deployment checklist)',
    '  - docs/IT-Approval-Email.txt (ready-to-send IT / principal approval draft)',
    '  - docs/GOOGLE-WORKSPACE-ADMIN-GUIDE.txt (exact Cloud Console & Workspace Admin steps)',
    '  - docs/server-headers/ (drop-in security headers for Nginx, Apache .htaccess, Windows IIS web.config)',
    '  - docs/google_byo_district_playbook.md',
    portalBundled
      ? '  - apps-script/packets_domain_portal/ (optional DOMAIN-locked Workspace Student Portal)'
      : '  - Apps Script portal omitted (--offline-only mode)',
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
    manifestSha256,
    itDocs: { briefPath, checklistPath, emailPath, gadminPath, serverHeaders: serverHeaderPaths },
    portalBundled,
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

module.exports = { buildRelease, parseArgv, runCli, PORTAL_FILES };
