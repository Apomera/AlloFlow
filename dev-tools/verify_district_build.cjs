#!/usr/bin/env node
'use strict';
// Post-build security, integrity, and BYO Google configuration verifier for AlloFlow Packets static deployments.
// Usage:
//   node dev-tools/verify_district_build.cjs --site=<built-folder> [--district-config=<file.json>] [--offline-only]
//
// Zero external dependencies, zero network calls. Exits 0 on pass, 1 on any failure.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));

const SECRET_FILE_RE = /(?:^|\/)(?:\.env(?:\.|$)|.*\.(?:key|pem|p12|pfx)$|.*PRIVATE-RECOVERY-KEY\.txt$)/i;
const SECRET_CONTENT_RE = /(?:AFSK1\.[A-Za-z0-9_-]{10,}|GOCSPX-[A-Za-z0-9_-]{8,}|"client_secret"\s*:|"adminToken"\s*:|BEGIN\s+PRIVATE\s+KEY)/;

function sha256File(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

function walkFiles(dir, prefix) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const full = path.join(dir, ent.name);
    const rel = prefix ? prefix + '/' + ent.name : ent.name;
    if (ent.isDirectory()) out.push(...walkFiles(full, rel));
    else if (ent.isFile()) out.push({ rel, full });
  }
  return out;
}

function verifyBuild(options) {
  const opt = options || {};
  const siteDir = path.resolve(String(opt.site || ''));
  const errors = [];
  const warnings = [];
  const checks = [];

  if (!opt.site || !fs.existsSync(siteDir) || !fs.statSync(siteDir).isDirectory()) {
    return { ok: false, errors: ['Built site folder not found: ' + siteDir], warnings, checks };
  }

  // 1. Manifest presence and full SHA-256 verification
  const manifestPath = path.join(siteDir, siteBuilder.MANIFEST);
  if (!fs.existsSync(manifestPath)) {
    errors.push('Missing ' + siteBuilder.MANIFEST + ' in ' + siteDir);
  } else {
    let manifest = null;
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch (e) {
      errors.push('Could not parse ' + siteBuilder.MANIFEST + ': ' + (e && e.message ? e.message : String(e)));
    }
    if (manifest && manifest.kind === 'alloflow-packets-site/1' && Array.isArray(manifest.entries)) {
      let verifiedHashes = 0;
      const expectedSet = new Set([siteBuilder.MANIFEST]);
      for (const entry of manifest.entries) {
        if (!entry || typeof entry.path !== 'string') continue;
        expectedSet.add(entry.path);
        const abs = path.join(siteDir, entry.path);
        if (!fs.existsSync(abs)) {
          errors.push('Manifest entry missing on disk: ' + entry.path);
          continue;
        }
        const actualSha = sha256File(abs);
        if (actualSha !== entry.sha256) {
          errors.push('SHA-256 mismatch for ' + entry.path + ' (expected ' + entry.sha256.slice(0, 12) + '..., got ' + actualSha.slice(0, 12) + '...)');
        } else {
          verifiedHashes++;
        }
      }
      checks.push('Manifest SHA-256 verified: ' + verifiedHashes + ' / ' + manifest.entries.length + ' files');

      const allDiskFiles = walkFiles(siteDir, '');
      for (const f of allDiskFiles) {
        if (!expectedSet.has(f.rel)) {
          errors.push('Unlisted file in build output: ' + f.rel);
        }
      }
    } else if (manifest) {
      errors.push(siteBuilder.MANIFEST + ' has unexpected kind or missing entries array.');
    }
  }

  // 2. Security headers check
  const headersPath = path.join(siteDir, '_headers');
  if (!fs.existsSync(headersPath)) {
    errors.push('Missing _headers file.');
  } else {
    const hdr = fs.readFileSync(headersPath, 'utf8');
    for (const req of ['X-Frame-Options: DENY', "Content-Security-Policy: frame-ancestors 'none'", 'X-Content-Type-Options: nosniff', 'Referrer-Policy: no-referrer']) {
      if (!hdr.includes(req)) errors.push('_headers missing required rule: ' + req);
    }
    checks.push('Security _headers verified (DENY framing, nosniff, no-referrer)');
  }

  // 3. Secret-file and secret-content scan on text files
  const diskFiles = walkFiles(siteDir, '');
  let scannedText = 0;
  for (const f of diskFiles) {
    if (SECRET_FILE_RE.test(f.rel)) {
      errors.push('Private key or secret filename present in build output: ' + f.rel);
    }
    if (/\.(?:html|js|json|txt|css|md)$/i.test(f.rel)) {
      const st = fs.statSync(f.full);
      if (st.size <= 4 * 1024 * 1024) {
        scannedText++;
        const text = fs.readFileSync(f.full, 'utf8');
        if (SECRET_CONTENT_RE.test(text)) {
          errors.push('Detected secret key or token material inside built file: ' + f.rel);
        }
      }
    }
  }
  checks.push('Secret-leak scan clean across ' + scannedText + ' text files');

  // 4. Offline-only enforcement check
  if (opt.offlineOnly) {
    for (const p of siteBuilder.OUTBOUND_OPTIONAL_PAGES.concat(['classroom-import.html', 'classroom_import_config.js'])) {
      if (fs.existsSync(path.join(siteDir, p))) {
        errors.push('--offline-only build must not contain outbound helper: ' + p);
      }
    }
    checks.push('Offline-only exclusion verified (no outbound helper pages)');
  }

  // 5. District config alignment check (when provided)
  if (opt.districtConfig) {
    let dc = null;
    try {
      dc = siteBuilder.loadDistrictConfig(opt.districtConfig);
    } catch (e) {
      errors.push('Invalid --district-config: ' + (e && e.message ? e.message : String(e)));
    }
    if (dc) {
      if (dc.allowedMailboxDomain) {
        const expectedMeta = '<meta name="alloflow-mailbox-domain" content="' + dc.allowedMailboxDomain + '">';
        let lockedCount = 0;
        for (const page of ['packets-class.html', 'packets-lesson.html', 'packets-drive.html']) {
          const abs = path.join(siteDir, page);
          if (!fs.existsSync(abs)) continue;
          const html = fs.readFileSync(abs, 'utf8');
          if (!html.includes(expectedMeta)) {
            errors.push(page + ' is missing expected school mailbox domain lock: ' + dc.allowedMailboxDomain);
          } else {
            lockedCount++;
          }
        }
        checks.push('School mailbox domain lock verified (' + dc.allowedMailboxDomain + ' on ' + lockedCount + ' page(s))');
      }
      if (dc.rtiDistrictPublicKey) {
        const rtiPath = path.join(siteDir, 'packets-rti.html');
        if (fs.existsSync(rtiPath)) {
          const rtiHtml = fs.readFileSync(rtiPath, 'utf8');
          const expectedRti = '<meta name="alloflow-rti-district-key" content="' + dc.rtiDistrictPublicKey + '">';
          if (!rtiHtml.includes(expectedRti)) {
            errors.push('packets-rti.html is missing expected rtiDistrictPublicKey meta tag.');
          } else {
            checks.push('District RTI recovery public key verified in packets-rti.html');
          }
        }
      }
      if (dc.classroomOAuth && dc.classroomOAuth.enabled && !opt.offlineOnly) {
        const cfgPath = path.join(siteDir, 'classroom_import_config.js');
        if (!fs.existsSync(cfgPath)) {
          errors.push('classroom_import_config.js missing even though classroomOAuth.enabled is true.');
        } else {
          const cfgJs = fs.readFileSync(cfgPath, 'utf8');
          if (!cfgJs.includes(dc.classroomOAuth.clientId)) {
            errors.push('classroom_import_config.js does not contain configured OAuth clientId.');
          }
          for (const origin of dc.classroomOAuth.allowedOrigins) {
            if (!cfgJs.includes(origin)) {
              errors.push('classroom_import_config.js is missing configured origin: ' + origin);
            }
          }
          checks.push('Teacher-only Google Classroom OAuth config verified (' + dc.classroomOAuth.allowedOrigins.join(', ') + ')');
        }
      }
    }
  }

  return { ok: errors.length === 0, errors, warnings, checks };
}

function parseArgv(argv) {
  const opts = { offlineOnly: false, help: false };
  const list = Array.isArray(argv) ? argv : [];
  for (let i = 0; i < list.length; i++) {
    const a = String(list[i] || '');
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--offline-only') { opts.offlineOnly = true; continue; }
    const eq = a.indexOf('=');
    const key = eq >= 0 ? a.slice(0, eq) : a;
    const val = eq >= 0 ? a.slice(eq + 1) : (list[i + 1] && !String(list[i + 1]).startsWith('--') ? String(list[++i]) : '');
    if (key === '--site') opts.site = val;
    else if (key === '--district-config') opts.districtConfig = val;
  }
  return opts;
}

function runCli(argv, io) {
  const log = (io && io.log) || console.log;
  const errLog = (io && io.error) || console.error;
  const opts = parseArgv(argv);
  if (opts.help || !opts.site) {
    log('Usage: node dev-tools/verify_district_build.cjs --site=<built-folder> [--district-config=<file.json>] [--offline-only]');
    return { ok: !!opts.help, help: true };
  }
  const res = verifyBuild(opts);
  if (res.ok) {
    log('PASS: District Packets build verified (' + path.resolve(opts.site) + ')');
    for (const c of res.checks) log('  [OK] ' + c);
    for (const w of res.warnings) log('  [WARN] ' + w);
  } else {
    errLog('FAIL: District Packets build check failed (' + res.errors.length + ' error(s))');
    for (const e of res.errors) errLog('  [FAIL] ' + e);
    for (const c of res.checks) log('  [OK] ' + c);
  }
  return res;
}

if (require.main === module) {
  const out = runCli(process.argv.slice(2));
  if (!out.ok) process.exitCode = 1;
}

module.exports = { verifyBuild, parseArgv, runCli };
