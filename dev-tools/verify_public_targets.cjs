#!/usr/bin/env node
'use strict';

/**
 * Safe public showcase target catalog validator & optional HTTP HEAD verifier.
 * Zero external dependencies. Defaults strictly to --dry-run (no network calls).
 *
 * Usage:
 *   node dev-tools/verify_public_targets.cjs [--dry-run] [--json]
 *   node dev-tools/verify_public_targets.cjs --probe [--json]   # explicit HTTP HEAD only; never downloads PDFs
 */

const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');

const CATALOG_PATH = path.resolve(__dirname, '..', 'docs', 'public-showcase-targets.json');
const MAX_REDIRECTS = 3;
const HEAD_TIMEOUT_MS = 10000;

function isPrivateOrLocalHost(hostname) {
  const h = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
  if (!h || h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal')) return true;
  const ipKind = net.isIP(h);
  if (ipKind === 4) {
    const parts = h.split('.').map(Number);
    if (parts[0] === 0 || parts[0] === 10 || parts[0] === 127) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    return false;
  }
  if (ipKind === 6) {
    if (h === '::1' || h === '::' || /^fe[89ab]/i.test(h) || /^f[cd]/i.test(h)) return true;
    return false;
  }
  return false;
}

function validateTargetUrl(rawUrl, allowedHostsSet) {
  if (!rawUrl || typeof rawUrl !== 'string') return { ok: false, reason: 'missing_url' };
  let u;
  try {
    u = new URL(rawUrl);
  } catch (_) {
    return { ok: false, reason: 'invalid_url' };
  }
  if (u.protocol !== 'https:') return { ok: false, reason: 'non_https_blocked' };
  if (u.username || u.password) return { ok: false, reason: 'url_credentials_blocked' };
  if (net.isIP(u.hostname.replace(/^\[|\]$/g, ''))) return { ok: false, reason: 'ip_literal_blocked' };
  if (isPrivateOrLocalHost(u.hostname)) return { ok: false, reason: 'private_or_local_host_blocked' };
  if (/[?&](?:token|key|secret|password|sig|signature|auth)=/i.test(u.search)) {
    return { ok: false, reason: 'query_credential_blocked' };
  }
  if (!allowedHostsSet.has(u.hostname.toLowerCase())) {
    return { ok: false, reason: `host_not_allowlisted:${u.hostname}` };
  }
  return { ok: true, url: u.toString(), host: u.hostname.toLowerCase() };
}

async function probeHeadSafe(startUrl, allowedHostsSet) {
  let current = startUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const check = validateTargetUrl(current, allowedHostsSet);
    if (!check.ok) return { ok: false, status: null, finalUrl: current, error: check.reason };
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), HEAD_TIMEOUT_MS);
    try {
      const res = await fetch(check.url, {
        method: 'HEAD',
        redirect: 'manual',
        signal: ac.signal,
        headers: { 'user-agent': 'AlloFlow-PublicTargetVerifier/1.0 (+HEAD-only)' },
      });
      if (res.status === 403 || res.status === 429) {
        return { ok: false, status: res.status, finalUrl: check.url, error: 'rate_limited_or_blocked_stop' };
      }
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) return { ok: false, status: res.status, finalUrl: check.url, error: 'redirect_without_location' };
        current = new URL(loc, check.url).toString();
        continue;
      }
      const cfMitigated = res.headers.get('cf-mitigated');
      if (cfMitigated) {
        return { ok: false, status: res.status, finalUrl: check.url, error: `anti_bot_challenge:${cfMitigated}` };
      }
      return {
        ok: res.status >= 200 && res.status < 300,
        status: res.status,
        contentType: res.headers.get('content-type') || null,
        contentLength: res.headers.get('content-length') || null,
        finalUrl: check.url,
      };
    } catch (err) {
      return { ok: false, status: null, finalUrl: check.url, error: String((err && err.message) || err) };
    } finally {
      clearTimeout(timer);
    }
  }
  return { ok: false, status: null, finalUrl: current, error: 'too_many_redirects' };
}

async function main() {
  const args = process.argv.slice(2);
  const probe = args.includes('--probe');
  const asJson = args.includes('--json');
  const catalog = JSON.parse(
    fs.readFileSync(CATALOG_PATH, 'utf8'),
    (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v
  );
  const allowedHostsSet = new Set((catalog.allowedHosts || []).map((h) => String(h).toLowerCase()));
  const results = [];
  let validUrls = 0;
  let invalidUrls = 0;

  for (const t of catalog.targets || []) {
    const landingCheck = validateTargetUrl(t.landingUrl, allowedHostsSet);
    const rawCheck = t.rawUrl ? validateTargetUrl(t.rawUrl, allowedHostsSet) : null;
    if (landingCheck.ok) validUrls++; else invalidUrls++;
    if (rawCheck) {
      if (rawCheck.ok) validUrls++; else invalidUrls++;
    }
    const row = {
      rank: t.rank,
      id: t.id,
      org: t.org,
      urlStatus: t.urlStatus,
      landing: landingCheck,
      raw: rawCheck,
    };
    if (probe) {
      if (rawCheck && rawCheck.ok) row.rawProbe = await probeHeadSafe(rawCheck.url, allowedHostsSet);
      else if (landingCheck.ok) row.landingProbe = await probeHeadSafe(landingCheck.url, allowedHostsSet);
    }
    results.push(row);
  }

  const out = {
    schema: 'alloflow.public_target_verification.v1',
    mode: probe ? 'probe-head-only' : 'dry-run',
    targetsCount: results.length,
    allowedHostsCount: allowedHostsSet.size,
    validUrls,
    invalidUrls,
    results,
  };
  if (asJson) {
    process.stdout.write(`${JSON.stringify(out, null, 2)}\n`);
  } else {
    console.log(`Public target check (${out.mode}): ${out.targetsCount} targets, ${out.validUrls} valid HTTPS allow-listed URLs, ${out.invalidUrls} rejected.`);
    for (const r of results) {
      const targetStr = r.raw ? `${r.raw.ok ? 'OK' : 'REJECT:' + r.raw.reason} (${r.raw.url || ''})` : `LANDING ${r.landing.ok ? 'OK' : 'REJECT:' + r.landing.reason}`;
      console.log(`  #${r.rank} [${r.urlStatus}] ${r.id}: ${targetStr}`);
      if (r.rawProbe) console.log(`      HEAD -> status=${r.rawProbe.status} ok=${r.rawProbe.ok} type=${r.rawProbe.contentType || r.rawProbe.error}`);
      if (r.landingProbe) console.log(`      HEAD -> status=${r.landingProbe.status} ok=${r.landingProbe.ok} type=${r.landingProbe.contentType || r.landingProbe.error}`);
    }
  }
  if (invalidUrls > 0) process.exitCode = 1;
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  module.exports = { isPrivateOrLocalHost, validateTargetUrl, probeHeadSafe };
}
