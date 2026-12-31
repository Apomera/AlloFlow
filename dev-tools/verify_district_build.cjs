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
    const allowMap = siteBuilder.ALLOW || {};
    const verifiedMicRoutes = [];
    for (const [page, perms] of Object.entries(allowMap)) {
      if (!perms || !perms.microphone) continue;
      if (!fs.existsSync(path.join(siteDir, page))) continue;
      const base = page.replace(/\.html$/i, '');
      const hasHtmlRoute = hdr.includes('/' + page + '\n') && new RegExp('/' + page.replace('.', '\\.') + '\\r?\\n[^\\n]*microphone=\\(self\\)').test(hdr);
      const hasBaseRoute = hdr.includes('/' + base + '\n') && new RegExp('/' + base + '\\r?\\n[^\\n]*microphone=\\(self\\)').test(hdr);
      if (!hasHtmlRoute || !hasBaseRoute) {
        errors.push('_headers missing Permissions-Policy microphone=(self) override for: ' + page);
      } else {
        verifiedMicRoutes.push(page);
      }
    }
    checks.push('Security _headers verified (DENY framing, nosniff, no-referrer' +
      (verifiedMicRoutes.length ? ('; microphone=(self) on ' + verifiedMicRoutes.length + ' page(s)') : '') + ')');
  }

  // 2b. Embedded Math Intervention Studio presence check
  if (fs.existsSync(path.join(siteDir, 'packets-math-studio.html'))) {
    const studioEntry = path.join(siteDir, 'math-studio', 'Start.html');
    if (!fs.existsSync(studioEntry)) {
      errors.push('packets-math-studio.html is present but embedded math-studio/Start.html bundle is missing.');
    } else {
      checks.push('Embedded Math Intervention Studio bundle verified (math-studio/Start.html present)');
    }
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
    let stampedPages = 0;
    let zeroExternalCspPages = 0;
    for (const f of diskFiles) {
      if (!/^(?:index|packets(?:-[a-z0-9-]+)?|allopedia-k3|pae-study|pae-library)\.html$/i.test(f.rel)) continue;
      const html = fs.readFileSync(f.full, 'utf8');
      if (!html.includes('<meta name="alloflow-offline-only" content="1">')) {
        errors.push('--offline-only page is missing alloflow-offline-only meta tag: ' + f.rel);
      } else {
        stampedPages++;
      }
      const cspMatch = /<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*\bcontent="([^"]*)"/i.exec(html);
      if (!cspMatch) {
        errors.push('--offline-only page is missing Content-Security-Policy meta tag: ' + f.rel);
      } else {
        const extHosts = (cspMatch[1].match(/https?:\/\/[^\s;'"]+/gi) || []).filter((tok) =>
          !(opt.allowLoopbackHub && /^http:\/\/(?:localhost|127\.0\.0\.1)(?::(?:\d+|\*))?(?:\/.*)?$/i.test(tok))
        );
        if (extHosts.length) {
          errors.push('--offline-only page CSP still allows external origin(s): ' + f.rel + ' (' + extHosts.join(', ') + ')');
        } else {
          zeroExternalCspPages++;
        }
      }
    }
    checks.push('Offline-only exclusion & air-gap meta verified (' + stampedPages + ' page(s), zero outbound helpers)');
    checks.push('Zero external CSP origins verified across ' + zeroExternalCspPages + ' built HTML page(s)');
  }

  // 4b. Slim-voices verification (when requested)
  if (opt.slimVoices) {
    const omitted = siteBuilder.SLIM_OMITTED_VOICES ? [...siteBuilder.SLIM_OMITTED_VOICES] : [];
    for (const v of omitted) {
      if (fs.existsSync(path.join(siteDir, v))) {
        errors.push('--slim-voices build must omit optional ONNX voice model: ' + v);
      }
    }
    const requiredDefault = 'runtime_assets/tts/heart_v2g_noint8.onnx';
    if (!fs.existsSync(path.join(siteDir, requiredDefault))) {
      errors.push('--slim-voices build is missing default ONNX voice model: ' + requiredDefault);
    } else {
      checks.push('Slim-voices verified: default heart_v2g_noint8.onnx present, ' + omitted.length + ' optional voice model(s) omitted');
    }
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
        const domainPages = Array.isArray(siteBuilder.MAILBOX_DOMAIN_PAGES)
          ? siteBuilder.MAILBOX_DOMAIN_PAGES
          : ['packets-class.html', 'packets-lesson.html', 'packets-drive.html', 'packets-pathway.html', 'packets-math-pathway.html', 'packets-story-trail.html', 'packets-district-console.html'];
        for (const page of domainPages) {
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

function verifyChecksumsFile(checksumsPath) {
  const errors = [];
  const warnings = [];
  const checks = [];
  const absPath = path.resolve(String(checksumsPath || ''));
  if (!checksumsPath || !fs.existsSync(absPath) || !fs.statSync(absPath).isFile()) {
    return { ok: false, errors: ['Checksums file not found: ' + absPath], warnings, checks, verifiedCount: 0, totalCount: 0 };
  }
  const baseDir = path.dirname(absPath);
  const raw = fs.readFileSync(absPath, 'utf8').replace(/^\uFEFF/, '');
  if (SECRET_CONTENT_RE.test(raw)) {
    return { ok: false, errors: ['Detected secret key or credential material inside checksums file: ' + absPath], warnings, checks, verifiedCount: 0, totalCount: 0 };
  }
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) {
    return { ok: false, errors: ['Checksums file is empty: ' + absPath], warnings, checks, verifiedCount: 0, totalCount: 0 };
  }

  let verifiedCount = 0;
  const seen = new Set();
  const schools = new Set();
  let hasManifest = false;

  for (let i = 0; i < lines.length; i++) {
    const m = /^([a-f0-9]{64}) [ *](.+)$/i.exec(lines[i]);
    if (!m) {
      errors.push('Malformed POSIX sha256sum entry at line ' + (i + 1));
      continue;
    }
    const expectedHex = m[1].toLowerCase();
    const relPosix = m[2].trim();
    if (!relPosix || relPosix.startsWith('/') || /^[A-Za-z]:[\\/]/.test(relPosix) || /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(relPosix)) {
      errors.push('Unsafe or traversal path at line ' + (i + 1) + ': ' + relPosix);
      continue;
    }
    if (seen.has(relPosix)) {
      errors.push('Duplicate path in checksums file: ' + relPosix);
      continue;
    }
    seen.add(relPosix);
    if (SECRET_FILE_RE.test(relPosix) || /district-config\.json$/i.test(relPosix)) {
      errors.push('Forbidden secret or config file listed in checksums: ' + relPosix);
      continue;
    }
    const targetAbs = path.resolve(baseDir, relPosix);
    const relBack = path.relative(baseDir, targetAbs);
    if (!relBack || relBack.startsWith('..') || path.isAbsolute(relBack)) {
      errors.push('Path escapes release root: ' + relPosix);
      continue;
    }
    if (!fs.existsSync(targetAbs) || !fs.statSync(targetAbs).isFile()) {
      errors.push('Listed file missing on disk: ' + relPosix);
      continue;
    }
    const actualHex = sha256File(targetAbs);
    if (actualHex !== expectedHex) {
      errors.push('SHA-256 mismatch for ' + relPosix + ' (expected ' + expectedHex.slice(0, 12) + '..., got ' + actualHex.slice(0, 12) + '...)');
      continue;
    }
    verifiedCount++;
    const sm = /^schools\/([^/]+)\/site\//.exec(relPosix);
    if (sm && sm[1]) schools.add(sm[1]);
    if (/(?:^|\/)site\/packets-site-manifest\.json$/i.test(relPosix)) hasManifest = true;
  }

  if (!hasManifest) {
    errors.push('Checksums file does not cover site/packets-site-manifest.json.');
  }
  checks.push('POSIX SHA-256 verified: ' + verifiedCount + ' / ' + lines.length + ' file(s)' + (schools.size ? (' across ' + schools.size + ' school(s)') : ''));

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    checks,
    verifiedCount,
    totalCount: lines.length,
    schools: [...schools].sort(),
    hasManifest
  };
}

function parseArgv(argv) {
  const opts = { offlineOnly: false, allowLoopbackHub: false, slimVoices: false, help: false };
  const list = Array.isArray(argv) ? argv : [];
  for (let i = 0; i < list.length; i++) {
    const a = String(list[i] || '');
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--offline-only') { opts.offlineOnly = true; continue; }
    if (a === '--allow-loopback-hub') { opts.allowLoopbackHub = true; continue; }
    if (a === '--slim-voices') { opts.slimVoices = true; continue; }
    const eq = a.indexOf('=');
    const key = eq >= 0 ? a.slice(0, eq) : a;
    const val = eq >= 0 ? a.slice(eq + 1) : (list[i + 1] && !String(list[i + 1]).startsWith('--') ? String(list[++i]) : '');
    if (key === '--site') opts.site = val;
    else if (key === '--district-config') opts.districtConfig = val;
    else if (key === '--checksums') opts.checksums = val;
  }
  return opts;
}

function runCli(argv, io) {
  const log = (io && io.log) || console.log;
  const errLog = (io && io.error) || console.error;
  const opts = parseArgv(argv);
  if (opts.help || (!opts.site && !opts.checksums)) {
    log('Usage: node dev-tools/verify_district_build.cjs (--site=<built-folder> [--district-config=<file.json>] [--offline-only] [--allow-loopback-hub] [--slim-voices] | --checksums=<SHA256SUMS.txt>)');
    return { ok: !!opts.help, help: true };
  }
  if (opts.checksums && !opts.site) {
    const sumRes = verifyChecksumsFile(opts.checksums);
    if (sumRes.ok) {
      log('PASS: POSIX SHA-256 checksums verified (' + path.resolve(opts.checksums) + ')');
      for (const c of sumRes.checks) log('  [OK] ' + c);
    } else {
      errLog('FAIL: POSIX SHA-256 checksum verification failed (' + sumRes.errors.length + ' error(s))');
      for (const e of sumRes.errors) errLog('  [FAIL] ' + e);
      for (const c of sumRes.checks) log('  [OK] ' + c);
    }
    return sumRes;
  }
  const res = verifyBuild(opts);
  if (opts.checksums) {
    const sumRes = verifyChecksumsFile(opts.checksums);
    res.checks.push(...sumRes.checks);
    res.warnings.push(...sumRes.warnings);
    res.errors.push(...sumRes.errors);
    res.ok = res.errors.length === 0;
  }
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

module.exports = { verifyBuild, verifyChecksumsFile, parseArgv, runCli };
