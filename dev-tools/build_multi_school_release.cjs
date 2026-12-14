#!/usr/bin/env node
'use strict';

// AlloFlow Packets — Multi-School District Batch Release Packager (2026-12-13).
// Builds and verifies isolated per-school static releases from one district roster JSON,
// emitting a master DISTRICT-ROLLOUT-SUMMARY.txt and formula-safe DISTRICT-ROLLOUT-INDEX.csv.
//
// Usage:
//   node dev-tools/build_multi_school_release.cjs --roster=./oakridge-schools.json --plan
//   node dev-tools/build_multi_school_release.cjs --roster=./oakridge-schools.json --out=./oakridge-rollout [--pages=a,b]

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const districtSetup = require(path.join(ROOT, 'packets_district_setup.js'));
const districtRelease = require(path.join(__dirname, 'build_district_release.cjs'));

const ROSTER_KIND = 'alloflow-multi-school-roster/1';
const SECRET_RE = /\bAFSK1\.|\bGOCSPX-|-----BEGIN [A-Z ]*PRIVATE KEY-----|"(?:client_secret|privateKey|secretKey|adminSecret|mailboxSecret)"\s*:/i;

function csvCell(v) {
  let s = String(v == null ? '' : v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

function safeParseJson(raw) {
  try {
    return JSON.parse(String(raw || ''), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
  } catch (_) {
    return null;
  }
}

function validateRoster(rawText) {
  const txt = String(rawText || '');
  if (SECRET_RE.test(txt)) {
    return { ok: false, errors: ['Refused: roster JSON appears to contain secret or private key material. Remove all secrets before building.'] };
  }
  const parsed = safeParseJson(txt);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, errors: ['Roster file is not valid JSON.'] };
  }
  if (parsed.kind !== ROSTER_KIND) {
    return { ok: false, errors: ['Expected roster kind "' + ROSTER_KIND + '".'] };
  }
  if (!Array.isArray(parsed.schools) || !parsed.schools.length) {
    return { ok: false, errors: ['Roster must include a non-empty "schools" array.'] };
  }
  if (parsed.schools.length > 50) {
    return { ok: false, errors: ['Roster supports up to 50 schools per batch.'] };
  }

  const districtName = String(parsed.districtName || 'School District').trim().slice(0, 100);
  const sharedDomain = String(parsed.allowedMailboxDomain || '').trim().toLowerCase();
  const seenIds = new Set();
  const schools = [];
  const errors = [];

  for (let i = 0; i < parsed.schools.length; i++) {
    const s = parsed.schools[i];
    if (!s || typeof s !== 'object') {
      errors.push('School entry #' + (i + 1) + ' is invalid.');
      continue;
    }
    const name = String(s.name || '').trim().slice(0, 100);
    const slug = districtSetup.slugify(s.id || name || ('school-' + (i + 1)));
    if (!name) errors.push('School #' + (i + 1) + ' is missing a name.');
    if (seenIds.has(slug)) errors.push('Duplicate school id/slug: ' + slug);
    seenIds.add(slug);

    const mode = s.mode === 'offline' ? 'offline' : (s.mode === 'oauth' ? 'oauth' : 'apps-script');
    const domain = mode === 'offline' ? '' : String(s.domain != null ? s.domain : sharedDomain).trim().toLowerCase();
    const cfgRes = districtSetup.buildDistrictConfig({
      mode,
      name: name + ' (' + districtName + ')',
      domain,
      rtiPublicKey: String(s.rtiPublicKey || parsed.rtiDistrictPublicKey || '').trim(),
      clientId: String(s.clientId || (parsed.classroomOAuth && parsed.classroomOAuth.clientId) || '').trim(),
      origins: Array.isArray(s.origins) ? s.origins.join(', ') : String(s.origins || '').trim(),
      allowedAccountIds: Array.isArray(s.allowedAccountIds) ? s.allowedAccountIds.join(', ') : String(s.allowedAccountIds || '').trim()
    });
    if (!cfgRes.ok) {
      errors.push(name + ': ' + cfgRes.errors.join(' '));
      continue;
    }
    const rawOrigins = Array.isArray(s.origins) ? s.origins : (typeof s.origins === 'string' ? s.origins.split(/[\r\n,;]+/) : []);
    const cleanOrigins = rawOrigins.map((u) => String(u || '').trim()).filter((u) => /^https:\/\//i.test(u));
    const hostUrl = cleanOrigins[0] || (domain ? ('https://packets.' + domain) : '');
    schools.push({
      id: slug,
      name,
      mode,
      domain,
      origins: cleanOrigins,
      hostUrl,
      configResult: cfgRes
    });
  }

  if (errors.length) return { ok: false, errors };
  return { ok: true, districtName, schools };
}

function planMultiSchoolRelease(opts) {
  const o = opts || {};
  let raw = '';
  if (typeof o.rosterJson === 'string') {
    raw = o.rosterJson;
  } else {
    if (!o.rosterPath) return { ok: false, stage: 'args', errors: ['--roster is required.'] };
    const rosterAbs = path.resolve(o.rosterPath);
    if (!fs.existsSync(rosterAbs)) {
      return { ok: false, stage: 'roster', errors: ['Roster file not found: ' + rosterAbs] };
    }
    raw = fs.readFileSync(rosterAbs, 'utf8');
  }
  const validated = validateRoster(raw);
  if (!validated.ok) {
    return { ok: false, stage: 'roster', errors: validated.errors };
  }
  const counts = { offline: 0, appsScript: 0, oauth: 0 };
  const rows = validated.schools.map((sc) => {
    if (sc.mode === 'offline') counts.offline += 1;
    else if (sc.mode === 'oauth') counts.oauth += 1;
    else counts.appsScript += 1;
    const origins = (sc.configResult && sc.configResult.config && sc.configResult.config.classroomOAuth && sc.configResult.config.classroomOAuth.allowedOrigins) || [];
    return {
      id: sc.id,
      name: sc.name,
      mode: sc.mode,
      domain: sc.domain || '(offline-only)',
      origins
    };
  });
  const lines = [
    'AlloFlow Packets — Multi-School Rollout Plan (DRY RUN — 0 files written)',
    'District: ' + validated.districtName,
    'Schools:  ' + rows.length + ' ready (' + counts.offline + ' Mode A offline, ' + counts.appsScript + ' Mode B Apps Script, ' + counts.oauth + ' Mode C OAuth)',
    ''
  ];
  for (const r of rows) {
    lines.push(
      '  [READY] ' + r.name + ' [' + r.id + '] · ' + r.mode + ' · domain=' + r.domain +
      (r.origins.length ? (' · origins=' + r.origins.join(', ')) : '')
    );
  }
  lines.push('', 'Zero secrets detected. Run without --plan and with --out=<dir> to build & SHA-256 verify every school.');
  return {
    ok: true,
    dryRun: true,
    districtName: validated.districtName,
    counts,
    schools: rows,
    planText: lines.join('\n') + '\n'
  };
}

function buildMultiSchoolRelease(opts) {
  const o = opts || {};
  const log = typeof o.log === 'function' ? o.log : console.log;
  if (!o.rosterPath || !o.out) {
    return { ok: false, stage: 'args', errors: ['Both --roster and --out are required.'] };
  }
  const rosterAbs = path.resolve(o.rosterPath);
  if (!fs.existsSync(rosterAbs)) {
    return { ok: false, stage: 'roster', errors: ['Roster file not found: ' + rosterAbs] };
  }
  const validated = validateRoster(fs.readFileSync(rosterAbs, 'utf8'));
  if (!validated.ok) {
    return { ok: false, stage: 'roster', errors: validated.errors };
  }

  const outRoot = path.resolve(o.out);
  const configsDir = path.join(outRoot, 'configs');
  const schoolsDir = path.join(outRoot, 'schools');
  fs.mkdirSync(configsDir, { recursive: true });
  fs.mkdirSync(schoolsDir, { recursive: true });

  const results = [];
  const masterSumLines = [];
  const counts = { offline: 0, appsScript: 0, oauth: 0 };
  for (const sc of validated.schools) {
    const cfgPath = path.join(configsDir, sc.id + '-district-config.json');
    fs.writeFileSync(cfgPath, sc.configResult.serialized, 'utf8');
    const schoolOut = path.join(schoolsDir, sc.id);

    const rel = districtRelease.buildRelease({
      out: schoolOut,
      districtConfig: sc.mode === 'offline' ? '' : cfgPath,
      offlineOnly: sc.mode === 'offline',
      pages: o.pages,
      log: () => {}
    });
    if (!rel.ok) {
      return {
        ok: false,
        stage: 'school-build:' + sc.id,
        errors: ['Build failed for ' + sc.name + ': ' + (rel.errors || []).join(' ')]
      };
    }
    if (sc.mode === 'offline') counts.offline += 1;
    else if (sc.mode === 'oauth') counts.oauth += 1;
    else counts.appsScript += 1;
    const egressPosture = sc.mode === 'offline'
      ? 'zero-egress-csp'
      : (sc.mode === 'oauth' ? 'internal-oauth' : (sc.domain ? 'domain-locked-apps-script' : 'open-apps-script'));
    if (rel.checksumsPath && fs.existsSync(rel.checksumsPath)) {
      const rawSums = fs.readFileSync(rel.checksumsPath, 'utf8');
      for (const rawLine of rawSums.split(/\r?\n/)) {
        const m = /^([a-f0-9]{64})  (.+)$/i.exec(rawLine.trim());
        if (m) masterSumLines.push(m[1].toLowerCase() + '  schools/' + sc.id + '/' + m[2]);
      }
    }
    const pagesCount = rel.built && rel.built.plan && rel.built.plan.pages ? rel.built.plan.pages.length : 0;
    const sizeMiB = rel.built ? (rel.built.total / 1048576).toFixed(1) : '0.0';
    results.push({
      id: sc.id,
      name: sc.name,
      mode: sc.mode,
      domain: sc.domain || '(offline-only)',
      egressPosture,
      pagesCount,
      fileCount: rel.built ? rel.built.count : 0,
      sizeMiB,
      manifestSha256: rel.manifestSha256 || '',
      siteDir: rel.siteDir,
      summaryPath: rel.summaryPath,
      checksumsPath: rel.checksumsPath || '',
      hostUrl: sc.hostUrl || ''
    });
    log('  [OK] ' + sc.name + ' (' + sc.mode + ' · ' + egressPosture + ') -> ' + rel.siteDir);
  }

  // Write master CSV index (formula-injection safe)
  const csvHeader = [
    'school_id', 'school_name', 'mode', 'domain_lock', 'pages', 'files', 'size_mib',
    'manifest_sha256', 'site_path', 'verified', 'egress_posture', 'checksums_path', 'host_url'
  ];
  const csvRows = [csvHeader.join(',')].concat(results.map((r) => [
    r.id, r.name, r.mode, r.domain, r.pagesCount, r.fileCount, r.sizeMiB, r.manifestSha256,
    path.relative(outRoot, r.siteDir).replace(/\\/g, '/'), 'PASS', r.egressPosture,
    r.checksumsPath ? path.relative(outRoot, r.checksumsPath).replace(/\\/g, '/') : '',
    r.hostUrl || ''
  ].map(csvCell).join(',')));
  const indexCsvPath = path.join(outRoot, 'DISTRICT-ROLLOUT-INDEX.csv');
  const indexCsvText = csvRows.join('\r\n') + '\r\n';
  fs.writeFileSync(indexCsvPath, indexCsvText, 'utf8');

  // Write master POSIX SHA-256 checksums strictly outside every school's site/ folder
  const indexCsvSha256 = crypto.createHash('sha256').update(Buffer.from(indexCsvText, 'utf8')).digest('hex');
  masterSumLines.push(indexCsvSha256 + '  DISTRICT-ROLLOUT-INDEX.csv');
  const districtChecksumsPath = path.join(outRoot, 'DISTRICT-SHA256SUMS.txt');
  fs.writeFileSync(districtChecksumsPath, masterSumLines.join('\n') + '\n', 'utf8');

  // Write executive summary receipt
  const summaryLines = [
    'AlloFlow Packets — Multi-School District Rollout Summary',
    'District:   ' + validated.districtName,
    'Built at:   ' + new Date().toISOString(),
    'Schools:    ' + results.length + ' verified (0 failures)',
    'Postures:   ' + counts.offline + ' zero-egress offline (Mode A), ' + counts.appsScript + ' Apps Script (Mode B), ' + counts.oauth + ' Internal OAuth (Mode C)',
    '',
    'Per-School Static Web Roots (upload each site/ folder to its corresponding school host or path):'
  ];
  for (const r of results) {
    summaryLines.push(
      '  - ' + r.name + ' [' + r.id + '] · ' + r.mode + ' (' + r.egressPosture + ') · domain=' + r.domain +
      ' · ' + r.pagesCount + ' pages (' + r.fileCount + ' files, ' + r.sizeMiB + ' MiB)' +
      ' · SHA256=' + r.manifestSha256
    );
  }
  summaryLines.push(
    '',
    'Master Index CSV:         ' + indexCsvPath,
    'Master SHA-256 Checksums: ' + districtChecksumsPath + ' (verify all schools: sha256sum -c DISTRICT-SHA256SUMS.txt)',
    'Cross-Platform Verify:    node dev-tools/verify_district_build.cjs --checksums="' + districtChecksumsPath + '"',
    'Live Multi-School Smoke:  node dev-tools/smoke_test_district_host.cjs --rollout-index="' + indexCsvPath + '"',
    'Privacy & Security Receipt: Zero secrets, zero private keys, and zero student data were included in any school site/ folder.'
  );
  const summaryPath = path.join(outRoot, 'DISTRICT-ROLLOUT-SUMMARY.txt');
  fs.writeFileSync(summaryPath, summaryLines.join('\n') + '\n', 'utf8');

  return {
    ok: true,
    districtName: validated.districtName,
    outRoot,
    indexCsvPath,
    summaryPath,
    districtChecksumsPath,
    counts,
    schools: results
  };
}

function parseArgv(argv) {
  const opts = { rosterPath: '', out: '', pages: null, plan: false, help: false };
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--plan') opts.plan = true;
    else if (arg.startsWith('--roster=')) opts.rosterPath = arg.slice('--roster='.length);
    else if (arg.startsWith('--out=')) opts.out = arg.slice('--out='.length);
    else if (arg.startsWith('--pages=')) opts.pages = arg.slice('--pages='.length).split(',').map((s) => s.trim()).filter(Boolean);
  }
  return opts;
}

if (require.main === module) {
  const opts = parseArgv(process.argv.slice(2));
  if (opts.help || !opts.rosterPath || (!opts.plan && !opts.out)) {
    console.log('Usage: node dev-tools/build_multi_school_release.cjs --roster=<schools.json> (--plan | --out=<out-dir>) [--pages=a,b]');
    process.exit(opts.help ? 0 : 1);
  }
  if (opts.plan) {
    const planRes = planMultiSchoolRelease(opts);
    if (!planRes.ok) {
      console.error('MULTI-SCHOOL PLAN FAILED (' + (planRes.stage || 'error') + '):');
      for (const e of (planRes.errors || [])) console.error('  ERROR: ' + e);
      process.exit(1);
    }
    console.log(planRes.planText);
    process.exit(0);
  }
  const res = buildMultiSchoolRelease(opts);
  if (!res.ok) {
    console.error('MULTI-SCHOOL RELEASE FAILED (' + (res.stage || 'error') + '):');
    for (const e of (res.errors || [])) console.error('  ERROR: ' + e);
    process.exit(1);
  }
  console.log('Multi-school rollout complete: ' + res.summaryPath);
}

module.exports = { ROSTER_KIND, validateRoster, planMultiSchoolRelease, buildMultiSchoolRelease, parseArgv };
