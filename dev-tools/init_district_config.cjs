#!/usr/bin/env node
'use strict';
// Turnkey District IT config generator & preflight verifier for AlloFlow Packets BYO Google deployments.
// Generates a reviewed district-config.json consumed by:
//   node dev-tools/build_packets_site.cjs --out=<site-dir> --district-config=<district-config.json>
//
// Zero external dependencies, zero network calls. Keeps secret recovery keys strictly separate from
// district-config.json so the config JSON can safely be passed into static build pipelines.
const fs = require('node:fs');
const path = require('node:path');
if (!globalThis.crypto) globalThis.crypto = require('node:crypto').webcrypto;

const ROOT = path.resolve(__dirname, '..');
const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
const qrCrypto = require(path.join(ROOT, 'packets_qr_crypto.js'));

const SECRET_LEAK_RE = /(?:AFSK1\.[A-Za-z0-9_-]{10,}|GOCSPX-[A-Za-z0-9_-]{8,}|"client_secret"\s*:|"adminToken"\s*:|BEGIN\s+PRIVATE\s+KEY)/i;

function fail(msg) {
  const err = new Error(msg);
  err.districtCli = true;
  throw err;
}

function splitCsvArg(values) {
  const out = [];
  for (const raw of values || []) {
    for (const part of String(raw || '').split(',')) {
      const clean = part.trim();
      if (clean && !out.includes(clean)) out.push(clean);
    }
  }
  return out;
}

function parseArgv(argv) {
  const opts = {
    origins: [],
    allowedAccountIds: [],
    generateRtiKey: false,
    emitOauthLoader: false,
    force: false,
    help: false,
  };
  const list = Array.isArray(argv) ? argv : [];
  for (let i = 0; i < list.length; i++) {
    const a = String(list[i] || '');
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--generate-rti-key') { opts.generateRtiKey = true; continue; }
    if (a === '--emit-oauth-loader') { opts.emitOauthLoader = true; continue; }
    if (a === '--force') { opts.force = true; continue; }
    const eq = a.indexOf('=');
    const key = eq >= 0 ? a.slice(0, eq) : a;
    const val = eq >= 0 ? a.slice(eq + 1) : (list[i + 1] && !String(list[i + 1]).startsWith('--') ? String(list[++i]) : '');
    if (key === '--out') opts.out = val;
    else if (key === '--verify') opts.verify = val;
    else if (key === '--name') opts.name = val;
    else if (key === '--domain') opts.domain = val;
    else if (key === '--rti-key') opts.rtiKey = val;
    else if (key === '--client-id') opts.clientId = val;
    else if (key === '--origin' || key === '--origins') opts.origins.push(val);
    else if (key === '--allowed-account-ids') opts.allowedAccountIds.push(val);
    else fail('Unrecognized option: ' + a);
  }
  return opts;
}

function buildConfig(options) {
  const opt = options || {};
  if (opt.generateRtiKey && opt.rtiKey) {
    fail('Use either --generate-rti-key or --rti-key=<AFPK1...>, not both.');
  }
  const config = {
    kind: 'alloflow-district-config/1',
    version: 1,
  };
  if (opt.name && String(opt.name).trim()) {
    config.districtName = String(opt.name).trim().slice(0, 120);
  }
  if (opt.domain && String(opt.domain).trim()) {
    config.allowedMailboxDomain = String(opt.domain).trim().toLowerCase();
  }
  let recoveryKey = null;
  if (opt.generateRtiKey) {
    const label = (config.districtName || config.allowedMailboxDomain || 'District') + ' RTI recovery';
    const pair = qrCrypto.generateKeyPair(label);
    config.rtiDistrictPublicKey = pair.publicKey;
    recoveryKey = {
      label,
      publicKey: pair.publicKey,
      secretKey: pair.secretKey,
      fingerprint: pair.fingerprint,
      createdAt: new Date().toISOString(),
    };
  } else if (opt.rtiKey && String(opt.rtiKey).trim()) {
    config.rtiDistrictPublicKey = String(opt.rtiKey).trim();
  }

  const origins = splitCsvArg(opt.origins);
  const accountIds = splitCsvArg(opt.allowedAccountIds);
  const hasClientId = !!(opt.clientId && String(opt.clientId).trim());
  if (hasClientId || origins.length || accountIds.length) {
    if (!hasClientId) fail('--client-id=<...apps.googleusercontent.com> is required when configuring Classroom OAuth.');
    if (!origins.length) fail('Provide at least one --origin=https://... when configuring Classroom OAuth.');
    config.classroomOAuth = {
      enabled: true,
      reviewedDeployment: true,
      clientId: String(opt.clientId).trim(),
      allowedOrigins: origins,
      allowedAccountIds: accountIds,
    };
  }

  const validated = siteBuilder.loadDistrictConfig(config);
  const serialized = JSON.stringify(config, null, 2) + '\n';
  if (SECRET_LEAK_RE.test(serialized)) {
    fail('Refusing to write config: detected secret key material in config JSON.');
  }
  return { config, validated, serialized, recoveryKey };
}

function verifyConfigFile(filePath) {
  const abs = path.resolve(String(filePath || ''));
  if (!fs.existsSync(abs)) {
    return { ok: false, errors: ['Config file not found: ' + abs], warnings: [], summary: [] };
  }
  const rawText = fs.readFileSync(abs, 'utf8');
  const errors = [];
  const warnings = [];
  const summary = [];

  if (SECRET_LEAK_RE.test(rawText)) {
    errors.push('Detected secret key or token material (e.g. AFSK1 / GOCSPX / client_secret / adminToken) inside ' + abs + '. Remove secrets before using this file in any build.');
  }

  let validated = null;
  try {
    validated = siteBuilder.loadDistrictConfig(abs);
  } catch (err) {
    errors.push(err && err.message ? err.message : String(err));
  }

  if (validated) {
    if (validated.allowedMailboxDomain) {
      summary.push('Mailbox domain lock: ' + validated.allowedMailboxDomain + ' (packets-class.html, packets-lesson.html, packets-drive.html)');
    } else {
      warnings.push('allowedMailboxDomain is not set; Class Mailbox pages will accept any script.google.com mailbox URL.');
    }
    if (validated.rtiDistrictPublicKey) {
      summary.push('District RTI recovery public key: configured (packets-rti.html)');
    } else {
      summary.push('District RTI recovery public key: not set (optional)');
    }
    if (validated.classroomOAuth && validated.classroomOAuth.enabled) {
      summary.push('Google Classroom OAuth (teachers only): enabled for ' + validated.classroomOAuth.allowedOrigins.join(', '));
      if (!validated.classroomOAuth.allowedAccountIds.length) {
        warnings.push('classroomOAuth.allowedAccountIds is empty; any signed-in teacher in your Internal Workspace app may run roster import.');
      }
    } else {
      summary.push('Google Classroom OAuth: off (offline / manual roster mode)');
    }
  }

  return { ok: errors.length === 0, errors, warnings, summary, validated };
}

function formatRecoveryKeyFile(key) {
  return [
    'AlloFlow Packets — District RTI Recovery PRIVATE Key',
    '====================================================',
    'Label:       ' + key.label,
    'Created:     ' + key.createdAt,
    'Fingerprint: ' + key.fingerprint,
    '',
    'PUBLIC KEY (already placed in district-config.json; safe to ship in packets-rti.html):',
    key.publicKey,
    '',
    'SECRET RECOVERY KEY (STORE IN DISTRICT PASSWORD MANAGER ONLY — NEVER COMMIT OR UPLOAD):',
    key.secretKey,
    '',
    'Anyone holding the SECRET RECOVERY KEY can unlock RTI study backups created on your district copy of packets-rti.html.',
    'Move this file into your district password vault and delete it from build machines.',
    '',
  ].join('\n');
}

function formatChecklist(outPath, result, recoveryPath, oauthLoaderPath) {
  const v = result.validated;
  const lines = [
    'District config created and verified: ' + outPath,
    '',
    'Summary:',
    '  - School mailbox domain lock: ' + (v.allowedMailboxDomain || '(not set)'),
    '  - District RTI public key:    ' + (v.rtiDistrictPublicKey ? 'configured' : '(not set)'),
    '  - Classroom OAuth (teachers): ' + (v.classroomOAuth ? 'enabled (' + v.classroomOAuth.allowedOrigins.join(', ') + ')' : 'off'),
  ];
  if (recoveryPath) {
    lines.push('  - PRIVATE RTI recovery key:   ' + recoveryPath + ' (store in district vault, never commit!)');
  }
  if (oauthLoaderPath) {
    lines.push('  - Local OAuth loader file:    ' + oauthLoaderPath + ' (optional for hosted classroom-import.html)');
  }
  lines.push(
    '',
    'Next steps for District IT:',
    '  1. Build your static Packets site:',
    '       node dev-tools/build_packets_site.cjs --out=../packets-district-site --district-config=' + outPath,
    '     (Add --offline-only for an air-gapped build with zero outbound helper pages.)'
  );
  if (v.classroomOAuth) {
    lines.push(
      '  2. In Google Cloud Console (User Type: Internal):',
      '       - Enable Google Classroom API.',
      '       - Scopes (read-only): classroom.courses.readonly, classroom.rosters.readonly.',
      '       - Authorized JavaScript origins: ' + v.classroomOAuth.allowedOrigins.join(', '),
      '  3. In Google Admin Console -> Security -> API controls -> App access control:',
      '       - Mark OAuth Client ID ' + v.classroomOAuth.clientId + ' as Trusted for teachers.'
    );
  }
  if (v.allowedMailboxDomain) {
    lines.push(
      '  ' + (v.classroomOAuth ? '4' : '2') + '. Verify Google Apps Script Web App policy for ' + v.allowedMailboxDomain + ':',
      '       - Standard Class Mailbox: script.google.com/a/macros/' + v.allowedMailboxDomain + '/s/.../exec',
      '       - Strict DOMAIN-only student portal: deploy apps_script/packets_domain_portal/ with access=DOMAIN.'
    );
  }
  return lines.join('\n');
}

function writeSafe(targetPath, content, force, mode) {
  if (fs.existsSync(targetPath) && !force) {
    fail('Refusing to overwrite existing file: ' + targetPath + ' (pass --force to replace it).');
  }
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, content, mode ? { encoding: 'utf8', mode } : 'utf8');
}

function usage() {
  return [
    'Usage:',
    '  Generate a district config:',
    '    node dev-tools/init_district_config.cjs --out=../district-config.json \\',
    '      --name="Springfield USD" \\',
    '      --domain=springfield.k12.us \\',
    '      --client-id=1234567890-abc.apps.googleusercontent.com \\',
    '      --origin=https://packets.springfield.k12.us \\',
    '      [--allowed-account-ids=id1,id2] \\',
    '      [--generate-rti-key | --rti-key=AFPK1...] \\',
    '      [--emit-oauth-loader] [--force]',
    '',
    '  Verify an existing district config:',
    '    node dev-tools/init_district_config.cjs --verify=../district-config.json',
  ].join('\n');
}

function runCli(argv, io) {
  const log = (io && io.log) || console.log;
  const errLog = (io && io.error) || console.error;
  const opts = parseArgv(argv);
  if (opts.help || (!opts.out && !opts.verify)) {
    log(usage());
    return { ok: true, help: true };
  }
  if (opts.verify) {
    const check = verifyConfigFile(opts.verify);
    if (!check.ok) {
      for (const e of check.errors) errLog('ERROR: ' + e);
      return check;
    }
    log('District config OK: ' + path.resolve(opts.verify));
    for (const s of check.summary) log('  - ' + s);
    for (const w of check.warnings) log('  WARN: ' + w);
    return check;
  }
  const outPath = path.resolve(opts.out);
  const result = buildConfig(opts);
  let recoveryPath = null;
  let oauthLoaderPath = null;
  if (result.recoveryKey) {
    recoveryPath = outPath + '.PRIVATE-RECOVERY-KEY.txt';
    writeSafe(recoveryPath, formatRecoveryKeyFile(result.recoveryKey), opts.force, 0o600);
  }
  writeSafe(outPath, result.serialized, opts.force);
  if (opts.emitOauthLoader && result.validated.classroomOAuth) {
    oauthLoaderPath = outPath.replace(/\.json$/i, '') + '.classroom-oauth-loader.json';
    writeSafe(oauthLoaderPath, JSON.stringify(result.validated.classroomOAuth, null, 2) + '\n', opts.force);
  }
  log(formatChecklist(outPath, result, recoveryPath, oauthLoaderPath));
  return { ok: true, outPath, recoveryPath, oauthLoaderPath, result };
}

if (require.main === module) {
  try {
    const out = runCli(process.argv.slice(2));
    if (!out.ok) process.exitCode = 1;
  } catch (err) {
    console.error(err && err.districtCli ? 'init_district_config: ' + err.message : err);
    process.exitCode = 1;
  }
}

module.exports = { parseArgv, buildConfig, verifyConfigFile, formatRecoveryKeyFile, formatChecklist, runCli, SECRET_LEAK_RE };
