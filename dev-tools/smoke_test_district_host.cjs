#!/usr/bin/env node
'use strict';
// Post-deploy live-host security, header, and SHA-256 manifest smoke test for AlloFlow Packets static hosts.
// Usage:
//   node dev-tools/smoke_test_district_host.cjs --url=https://packets.school.edu [--offline-only] [--domain=school.edu] [--json]
//
// Zero external dependencies. Exits 0 on pass, 1 on any failure.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const https = require('node:https');
const crypto = require('node:crypto');

const SECRET_CONTENT_RE = /(?:AFSK1\.[A-Za-z0-9_-]{10,}|GOCSPX-[A-Za-z0-9_-]{8,}|"client_secret"\s*:|"adminToken"\s*:|BEGIN\s+PRIVATE\s+KEY)/;
const DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

const CORE_PAGES = [
  'packets.html',
  'packets-verify.html',
  'packets-open.html',
  'packets-make.html',
  'packets-read-along.html',
  'packets-qr.html',
  'packets-quiz-export.html'
];

const OUTBOUND_EXCLUDED_IN_OFFLINE = [
  'packets-drive.html',
  'packets-pictures.html',
  'packets-vocab-lookup.html',
  'packets-voice.html',
  'packets-feedback.html',
  'classroom-import.html',
  'classroom_import_config.js'
];

const EXPECTED_PERMISSIONS = {
  'packets.html': { camera: '()', microphone: '()' },
  'packets-verify.html': { camera: '()', microphone: '()' },
  'packets-open.html': { camera: '()', microphone: '()' },
  'packets-make.html': { camera: '()', microphone: '(self)' },
  'packets-read-along.html': { camera: '()', microphone: '(self)' },
  'packets-qr.html': { camera: '(self)', microphone: '()' },
  'packets-quiz-export.html': { camera: '()', microphone: '()' }
};

function sha256Buf(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function defaultFetch(targetUrl, timeoutMs) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch (e) {
      reject(new Error('Invalid URL: ' + targetUrl));
      return;
    }
    const lib = parsed.protocol === 'https:' ? https : http;
    const req = lib.request(parsed, {
      method: 'GET',
      timeout: timeoutMs || 10000,
      headers: {
        'User-Agent': 'AlloFlow-District-SmokeTest/1',
        'Accept-Encoding': 'identity',
        'Cache-Control': 'no-cache'
      }
    }, (res) => {
      const chunks = [];
      let total = 0;
      const MAX_BYTES = 16 * 1024 * 1024;
      res.on('data', (chunk) => {
        total += chunk.length;
        if (total > MAX_BYTES) {
          req.destroy(new Error('Response exceeded 16 MiB limit for ' + targetUrl));
          return;
        }
        chunks.push(chunk);
      });
      res.on('end', () => {
        const headers = Object.create(null);
        for (const [k, v] of Object.entries(res.headers || {})) {
          headers[k.toLowerCase()] = Array.isArray(v) ? v.join(', ') : String(v == null ? '' : v);
        }
        resolve({
          status: Number(res.statusCode || 0),
          headers,
          body: Buffer.concat(chunks)
        });
      });
    });
    req.on('timeout', () => {
      req.destroy(new Error('Request timed out after ' + (timeoutMs || 10000) + 'ms: ' + targetUrl));
    });
    req.on('error', reject);
    req.end();
  });
}

function normalizeBaseUrl(rawUrl, allowHttp) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch (_) {
    return { ok: false, error: 'Invalid --url. Provide a full https:// address (or http://127.0.0.1:... for local testing).' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'Unsupported URL protocol: ' + parsed.protocol };
  }
  const host = parsed.hostname.toLowerCase();
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
  if (parsed.protocol === 'http:' && !isLocal && !allowHttp) {
    return { ok: false, error: 'Refusing plain HTTP for non-local host (' + host + '). Use https:// (or pass --allow-http for an internal intranet).' };
  }
  const pathname = parsed.pathname.replace(/\/+$/, '');
  return { ok: true, baseUrl: parsed.origin + pathname, parsed };
}

function checkSecurityHeaders(page, headers, errors) {
  const xfo = String(headers['x-frame-options'] || '').trim().toUpperCase();
  if (xfo !== 'DENY') {
    errors.push(page + ': expected X-Frame-Options: DENY, got "' + (headers['x-frame-options'] || '(missing)') + '"');
  }
  const csp = String(headers['content-security-policy'] || '');
  if (!/frame-ancestors\s+'none'/i.test(csp)) {
    errors.push(page + ': HTTP Content-Security-Policy header missing "frame-ancestors \'none\'"');
  }
  const xcto = String(headers['x-content-type-options'] || '').trim().toLowerCase();
  if (xcto !== 'nosniff') {
    errors.push(page + ': expected X-Content-Type-Options: nosniff, got "' + (headers['x-content-type-options'] || '(missing)') + '"');
  }
  const ref = String(headers['referrer-policy'] || '').trim().toLowerCase();
  if (ref !== 'no-referrer') {
    errors.push(page + ': expected Referrer-Policy: no-referrer, got "' + (headers['referrer-policy'] || '(missing)') + '"');
  }
  const expectedPerm = EXPECTED_PERMISSIONS[page];
  if (expectedPerm) {
    const pp = String(headers['permissions-policy'] || '');
    for (const [feat, val] of Object.entries(expectedPerm)) {
      const want = feat + '=' + val;
      if (!pp.includes(want)) {
        errors.push(page + ': Permissions-Policy missing "' + want + '" (got "' + (pp || '(missing)') + '")');
      }
    }
  }
}

async function smokeTestHost(options) {
  const opt = options || {};
  const errors = [];
  const warnings = [];
  const checks = [];
  const fetchFn = typeof opt.fetchFn === 'function' ? opt.fetchFn : defaultFetch;
  const timeoutMs = Number(opt.timeoutMs) > 0 ? Number(opt.timeoutMs) : 10000;
  const offlineOnly = !!opt.offlineOnly;
  const domain = String(opt.domain || '').trim().toLowerCase();

  const norm = normalizeBaseUrl(opt.url, !!opt.allowHttp);
  if (!norm.ok) {
    return { ok: false, url: String(opt.url || ''), errors: [norm.error], warnings, checks };
  }
  if (domain && !DOMAIN_RE.test(domain)) {
    return { ok: false, url: norm.baseUrl, errors: ['Invalid --domain: ' + domain], warnings, checks };
  }

  const baseUrl = norm.baseUrl;
  const get = async (relPath) => {
    const clean = String(relPath || '').replace(/^\/+/, '');
    const fullUrl = baseUrl + '/' + clean;
    try {
      return await fetchFn(fullUrl, timeoutMs);
    } catch (e) {
      errors.push(clean + ': network request failed (' + (e && e.message ? e.message : String(e)) + ')');
      return null;
    }
  };

  // 1. Fetch and validate packets-site-manifest.json
  const manifestRes = await get('packets-site-manifest.json');
  const manifestSha = new Map();
  let manifest = null;
  if (!manifestRes) {
    return { ok: false, url: baseUrl, errors, warnings, checks };
  }
  if (manifestRes.status !== 200) {
    errors.push('packets-site-manifest.json returned HTTP ' + manifestRes.status + ' (expected 200)');
  } else {
    try {
      manifest = JSON.parse(manifestRes.body.toString('utf8'));
    } catch (e) {
      errors.push('packets-site-manifest.json is not valid JSON: ' + (e && e.message ? e.message : String(e)));
    }
    if (manifest) {
      if (manifest.kind !== 'alloflow-packets-site/1' || !Array.isArray(manifest.entries) || !manifest.entries.length) {
        errors.push('packets-site-manifest.json has unexpected kind or empty entries array.');
      } else {
        for (const ent of manifest.entries) {
          if (ent && typeof ent.path === 'string' && typeof ent.sha256 === 'string') {
            manifestSha.set(ent.path, ent.sha256.toLowerCase());
          }
        }
        if (offlineOnly && manifest.offlineOnly !== true) {
          errors.push('packets-site-manifest.json reports offlineOnly=' + String(manifest.offlineOnly) + ', but --offline-only was expected.');
        }
        checks.push('Manifest verified: ' + manifest.entries.length + ' entries (offlineOnly=' + Boolean(manifest.offlineOnly) + ')');
      }
    }
  }

  // 2. Probe core pages: HTTP 200, security headers, Permissions-Policy, SHA-256 byte integrity, secret scan
  const pagesToProbe = CORE_PAGES.filter((p) => !manifestSha.size || manifestSha.has(p));
  if (!pagesToProbe.length) pagesToProbe.push('packets.html', 'packets-verify.html', 'packets-open.html');
  let verifiedPages = 0;
  let shaMatches = 0;
  const htmlCache = new Map();

  for (const page of pagesToProbe) {
    const res = await get(page);
    if (!res) continue;
    if (res.status !== 200) {
      errors.push(page + ': expected HTTP 200, got ' + res.status);
      continue;
    }
    verifiedPages++;
    checkSecurityHeaders(page, res.headers || {}, errors);

    const expectedSha = manifestSha.get(page);
    if (expectedSha) {
      const actualSha = sha256Buf(res.body);
      if (actualSha !== expectedSha) {
        errors.push(page + ': served bytes SHA-256 mismatch vs packets-site-manifest.json (expected ' +
          expectedSha.slice(0, 12) + '..., got ' + actualSha.slice(0, 12) +
          '...). Check for proxy HTML injection, Rocket Loader, or stale cache.');
      } else {
        shaMatches++;
      }
    }

    const html = res.body.toString('utf8');
    htmlCache.set(page, html);
    if (SECRET_CONTENT_RE.test(html)) {
      errors.push(page + ': detected private key or secret token pattern in served HTML.');
    }

    if (offlineOnly) {
      if (!html.includes('<meta name="alloflow-offline-only" content="1">')) {
        errors.push(page + ': missing <meta name="alloflow-offline-only" content="1"> in --offline-only deployment.');
      }
      const cspMeta = /<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*\bcontent="([^"]*)"/i.exec(html);
      if (!cspMeta) {
        errors.push(page + ': missing Content-Security-Policy meta tag.');
      } else {
        const extHosts = cspMeta[1].match(/https?:\/\/[^\s;'"]+/gi) || [];
        if (extHosts.length) {
          errors.push(page + ': --offline-only HTML CSP still allows external origin(s): ' + extHosts.join(', '));
        }
      }
    }
  }
  checks.push('Core pages probed: ' + verifiedPages + ' / ' + pagesToProbe.length + ' returned HTTP 200 (' + shaMatches + ' matched manifest SHA-256)');

  // 3. Offline-only: verify outbound helper pages are NOT served (must not return 200)
  if (offlineOnly) {
    let blockedCount = 0;
    for (const omitted of OUTBOUND_EXCLUDED_IN_OFFLINE) {
      const res = await get(omitted);
      if (!res) continue;
      if (res.status === 200) {
        errors.push(omitted + ': returned HTTP 200 on an --offline-only host (must be absent / 404; check for SPA fallback rewrites or stale files).');
      } else {
        blockedCount++;
      }
    }
    checks.push('Offline-only exclusion verified: ' + blockedCount + ' / ' + OUTBOUND_EXCLUDED_IN_OFFLINE.length + ' outbound helpers absent (non-200)');
  }

  // 4. Optional school mailbox domain lock verification
  if (domain) {
    const domainPages = offlineOnly ? ['packets-class.html'] : ['packets-class.html', 'packets-drive.html'];
    const expectedMeta = '<meta name="alloflow-mailbox-domain" content="' + domain + '">';
    let lockedPages = 0;
    for (const dp of domainPages) {
      if (manifestSha.size && !manifestSha.has(dp)) continue;
      let html = htmlCache.get(dp);
      if (html == null) {
        const res = await get(dp);
        if (!res) continue;
        if (res.status !== 200) {
          errors.push(dp + ': expected HTTP 200 while checking --domain=' + domain + ', got ' + res.status);
          continue;
        }
        checkSecurityHeaders(dp, res.headers || {}, errors);
        html = res.body.toString('utf8');
        const expectedSha = manifestSha.get(dp);
        if (expectedSha && sha256Buf(res.body) !== expectedSha) {
          errors.push(dp + ': served bytes SHA-256 mismatch vs packets-site-manifest.json.');
        }
      }
      if (!html.includes(expectedMeta)) {
        errors.push(dp + ': missing expected school mailbox domain lock meta (' + domain + ').');
      } else {
        lockedPages++;
      }
    }
    checks.push('School mailbox domain lock verified (' + domain + ' on ' + lockedPages + ' live page(s))');
  }

  return {
    ok: errors.length === 0,
    url: baseUrl,
    offlineOnly,
    domain: domain || null,
    checks,
    warnings,
    errors
  };
}

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  const s = String(text || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s.charAt(i);
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < s.length && s.charAt(i + 1) === '"') { cell += '"'; i += 1; }
        else inQuotes = false;
      } else cell += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && i + 1 < s.length && s.charAt(i + 1) === '\n') i += 1;
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}

function parseRolloutIndexCsv(rawText) {
  const rows = parseCsvRows(rawText);
  if (rows.length < 2) return { ok: false, error: 'Rollout index CSV has no school rows.' };
  const hdr = rows[0].map((h) => String(h || '').trim().toLowerCase());
  const col = (name) => hdr.indexOf(name);
  const idIdx = col('school_id');
  const nameIdx = col('school_name');
  const modeIdx = col('mode');
  const domainIdx = col('domain_lock');
  const postureIdx = col('egress_posture');
  const urlIdx = col('host_url');
  if (idIdx < 0 || modeIdx < 0) {
    return { ok: false, error: 'Rollout index CSV is missing required school_id or mode columns.' };
  }
  const stripFormulaQuote = (v) => String(v || '').trim().replace(/^'(?=[=+\-@|])/, '');
  const schools = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const id = stripFormulaQuote(r[idIdx]);
    if (!id) continue;
    const name = nameIdx >= 0 ? stripFormulaQuote(r[nameIdx]) : id;
    const mode = stripFormulaQuote(r[modeIdx]).toLowerCase();
    const rawDomain = domainIdx >= 0 ? stripFormulaQuote(r[domainIdx]) : '';
    const domain = rawDomain && !/^\(/.test(rawDomain) ? rawDomain.toLowerCase() : '';
    const posture = postureIdx >= 0 ? stripFormulaQuote(r[postureIdx]).toLowerCase() : '';
    const hostUrl = urlIdx >= 0 ? stripFormulaQuote(r[urlIdx]) : '';
    schools.push({
      id,
      name,
      mode,
      offlineOnly: mode === 'offline' || posture === 'zero-egress-csp',
      domain,
      hostUrl
    });
  }
  if (!schools.length) return { ok: false, error: 'No school entries found in rollout index CSV.' };
  return { ok: true, schools };
}

async function smokeTestRolloutIndex(options) {
  const opt = options || {};
  const errors = [];
  const schoolsOut = [];
  const indexAbs = path.resolve(String(opt.rolloutIndex || ''));
  if (!opt.rolloutIndex || !fs.existsSync(indexAbs)) {
    return { ok: false, rolloutIndex: indexAbs, total: 0, passed: 0, failed: 0, schools: [], errors: ['Rollout index CSV not found: ' + indexAbs] };
  }
  const raw = fs.readFileSync(indexAbs, 'utf8');
  if (SECRET_CONTENT_RE.test(raw)) {
    return { ok: false, rolloutIndex: indexAbs, total: 0, passed: 0, failed: 0, schools: [], errors: ['Refused rollout index CSV: secret material detected.'] };
  }
  const parsed = parseRolloutIndexCsv(raw);
  if (!parsed.ok) {
    return { ok: false, rolloutIndex: indexAbs, total: 0, passed: 0, failed: 0, schools: [], errors: [parsed.error] };
  }
  const urlMap = (opt.urlMap && typeof opt.urlMap === 'object') ? opt.urlMap : Object.create(null);
  let passed = 0;
  let failed = 0;
  for (const sc of parsed.schools) {
    const targetUrl = String(urlMap[sc.id] || sc.hostUrl || '').trim();
    if (!targetUrl) {
      failed += 1;
      const msg = sc.id + ': no host_url in DISTRICT-ROLLOUT-INDEX.csv (pass --url-map=' + sc.id + '=https://... or add a 3rd-column origin in the roster).';
      errors.push(msg);
      schoolsOut.push({ id: sc.id, name: sc.name, mode: sc.mode, url: '', ok: false, checks: [], errors: [msg] });
      continue;
    }
    const res = await smokeTestHost({
      url: targetUrl,
      offlineOnly: sc.offlineOnly,
      domain: sc.offlineOnly ? '' : sc.domain,
      allowHttp: !!opt.allowHttp,
      timeoutMs: opt.timeoutMs,
      fetchFn: opt.fetchFn
    });
    if (res.ok) passed += 1;
    else {
      failed += 1;
      for (const e of res.errors) errors.push(sc.id + ': ' + e);
    }
    schoolsOut.push({
      id: sc.id,
      name: sc.name,
      mode: sc.mode,
      url: res.url,
      ok: res.ok,
      checks: res.checks,
      errors: res.errors
    });
  }
  return {
    ok: failed === 0 && errors.length === 0,
    rolloutIndex: indexAbs,
    total: schoolsOut.length,
    passed,
    failed,
    schools: schoolsOut,
    errors
  };
}

function parseArgs(argv) {
  const out = { url: '', rolloutIndex: '', urlMap: Object.create(null), offlineOnly: false, domain: '', json: false, allowHttp: false, timeoutMs: 10000 };
  for (const a of argv) {
    if (a.startsWith('--url=')) out.url = a.slice(6);
    else if (a.startsWith('--rollout-index=')) out.rolloutIndex = a.slice(16);
    else if (a.startsWith('--url-map=')) {
      for (const pair of a.slice(10).split(',')) {
        const eq = pair.indexOf('=');
        if (eq > 0) out.urlMap[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
      }
    }
    else if (a === '--offline-only') out.offlineOnly = true;
    else if (a.startsWith('--domain=')) out.domain = a.slice(9);
    else if (a === '--json') out.json = true;
    else if (a === '--allow-http') out.allowHttp = true;
    else if (a.startsWith('--timeout-ms=')) out.timeoutMs = Number(a.slice(13)) || 10000;
    else if (a === '-h' || a === '--help') out.help = true;
  }
  return out;
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.url && !args.rolloutIndex)) {
    console.log('Usage:\n  node dev-tools/smoke_test_district_host.cjs --url=https://packets.school.edu [--offline-only] [--domain=school.edu] [--allow-http] [--timeout-ms=10000] [--json]\n  node dev-tools/smoke_test_district_host.cjs --rollout-index=./district-rollout/DISTRICT-ROLLOUT-INDEX.csv [--url-map=school-id=https://...] [--allow-http] [--json]');
    process.exit(args.help ? 0 : 1);
  }
  if (args.rolloutIndex) {
    smokeTestRolloutIndex(args).then((result) => {
      if (args.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log((result.ok ? 'PASS' : 'FAIL') + ' — Multi-School Live Host Smoke Test (' + result.passed + ' / ' + result.total + ' schools passed)');
        for (const sc of result.schools) {
          console.log('  [' + (sc.ok ? 'OK' : 'FAIL') + '] ' + sc.name + ' (' + sc.id + ', ' + sc.mode + ') -> ' + (sc.url || '(no URL)'));
          for (const e of sc.errors) console.error('        ERROR: ' + e);
        }
      }
      process.exit(result.ok ? 0 : 1);
    }).catch((err) => {
      console.error('FAIL — ' + (err && err.message ? err.message : String(err)));
      process.exit(1);
    });
  } else {
    smokeTestHost(args).then((result) => {
      if (args.json) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log((result.ok ? 'PASS' : 'FAIL') + ' — Live District Host Smoke Test (' + result.url + ')');
        for (const c of result.checks) console.log('  [OK] ' + c);
        for (const w of result.warnings) console.log('  [WARN] ' + w);
        for (const e of result.errors) console.error('  [FAIL] ' + e);
      }
      process.exit(result.ok ? 0 : 1);
    }).catch((err) => {
      console.error('FAIL — ' + (err && err.message ? err.message : String(err)));
      process.exit(1);
    });
  }
}

module.exports = {
  smokeTestHost,
  smokeTestRolloutIndex,
  parseRolloutIndexCsv,
  normalizeBaseUrl,
  checkSecurityHeaders,
  CORE_PAGES,
  OUTBOUND_EXCLUDED_IN_OFFLINE,
  EXPECTED_PERMISSIONS
};
