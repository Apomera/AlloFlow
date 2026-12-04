#!/usr/bin/env node
/**
 * Post-deploy live-origin Service Worker integrity gate.
 *
 * Verifies that the live served HTML at `<origin>/app/` matches the exact
 * byte length and SHA-384 digest declared in `<origin>/app/sw.js` for
 * `./index.html`, and contains no unexpected third-party edge-injected
 * `<script>` tags (such as Cloudflare Web Analytics `beacon.min.js`).
 *
 * Why this exists (Dec 3, 2026):
 *   Cloudflare RUM auto-injected a 367-byte `beacon.min.js` script on
 *   `https://alloflow.dev/app/` (17,281 bytes vs 16,914 bytes in `app/sw.js`)
 *   while `alloflow-cdn.pages.dev/app/` stayed clean. Returning Chrome users
 *   with an active SW received `503 This approved AlloFlow release is unavailable`
 *   on `/app/` and on double-clicked `.html` lesson files.
 *
 * Usage:
 *   node dev-tools/check_live_sw_integrity.cjs
 *   node dev-tools/check_live_sw_integrity.cjs --origin=https://alloflow.dev
 *   node dev-tools/check_live_sw_integrity.cjs --origin=https://alloflow-cdn.pages.dev
 */
'use strict';

const https = require('node:https');
const http = require('node:http');
const crypto = require('node:crypto');

const KNOWN_EDGE_INJECTORS = [
  { name: 'Cloudflare Web Analytics / RUM beacon', pattern: /static\.cloudflareinsights\.com\/beacon\.min\.js|data-cf-beacon/i },
  { name: 'Cloudflare Rocket Loader', pattern: /cdn-cgi\/scripts\/[^"']*rocket-loader/i },
  { name: 'Cloudflare Email Obfuscation', pattern: /cdn-cgi\/scripts\/[^"']*email-decode/i },
];

function parseSwExpectedEntry(swSource, assetPath = './index.html') {
  const src = String(swSource || '');
  const escaped = assetPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`"${escaped}"\\s*:\\s*\\{([^}]+)\\}`);
  const match = src.match(re);
  if (!match) return null;
  const body = match[1];
  const shaMatch = body.match(/"sha384"\s*:\s*"([a-f0-9]{96})"/i);
  const bytesMatch = body.match(/"bytes"\s*:\s*(\d+)/);
  if (!shaMatch || !bytesMatch) return null;
  return {
    assetPath,
    sha384: shaMatch[1].toLowerCase(),
    bytes: Number(bytesMatch[1]),
  };
}

function detectUnexpectedInjectedScripts(htmlText) {
  const html = String(htmlText || '');
  const findings = [];
  const scriptMatches = html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi) || [];
  for (const tag of scriptMatches) {
    for (const sig of KNOWN_EDGE_INJECTORS) {
      if (sig.pattern.test(tag)) {
        findings.push({
          injector: sig.name,
          snippet: tag.slice(0, 180),
        });
      }
    }
  }
  return findings;
}

function verifyLiveOriginHtml({ htmlBuf, swSource, assetPath = './index.html', htmlCacheControl = null, swCacheControl = null }) {
  const buf = Buffer.isBuffer(htmlBuf) ? htmlBuf : Buffer.from(String(htmlBuf || ''), 'utf8');
  const htmlText = buf.toString('utf8');
  const expected = parseSwExpectedEntry(swSource, assetPath);
  const actualBytes = buf.length;
  const actualSha384 = crypto.createHash('sha384').update(buf).digest('hex');
  const injectedScripts = detectUnexpectedInjectedScripts(htmlText);
  const errors = [];

  if (!expected) {
    errors.push(`Could not parse expected { sha384, bytes } entry for "${assetPath}" in sw.js.`);
  } else {
    if (actualBytes !== expected.bytes) {
      const delta = actualBytes - expected.bytes;
      const sign = delta > 0 ? '+' : '';
      errors.push(`Byte length mismatch for ${assetPath}: live=${actualBytes} bytes, sw.js expects=${expected.bytes} bytes (${sign}${delta} bytes).`);
    }
    if (actualSha384 !== expected.sha384) {
      errors.push(`SHA-384 mismatch for ${assetPath}: live=${actualSha384.slice(0, 16)}..., sw.js expects=${expected.sha384.slice(0, 16)}...`);
    }
  }

  for (const hit of injectedScripts) {
    errors.push(`Detected edge-injected script (${hit.injector}): ${hit.snippet}`);
  }

  if (typeof htmlCacheControl === 'string' && /(?:^|,)\s*(?:private|no-store)(?:\s|,|=|$)/i.test(htmlCacheControl)) {
    errors.push(`Shell HTML returned Cache-Control "${htmlCacheControl}" (no-store/private blocks app/sw.js from caching ./index.html, causing 503 on returning devices after every deploy). Use "no-cache".`);
  }

  if (typeof swCacheControl === 'string') {
    const maxAgeMatch = swCacheControl.match(/(?:^|,)\s*max-age\s*=\s*(\d+)/i);
    if (maxAgeMatch && Number(maxAgeMatch[1]) > 0) {
      errors.push(`sw.js returned Cache-Control "${swCacheControl}" (positive max-age keeps returning devices pinned to stale SW after deploys). Use "no-store, no-cache, must-revalidate, max-age=0".`);
    }
  }

  return {
    ok: errors.length === 0,
    assetPath,
    actualBytes,
    actualSha384,
    expected,
    injectedScripts,
    htmlCacheControl,
    swCacheControl,
    errors,
  };
}

function fetchBuffer(url, redirectsLeft = 3) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const transport = parsed.protocol === 'http:' ? http : https;
    const req = transport.get(
      parsed,
      {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
          'User-Agent': 'AlloFlow-Live-SW-Integrity-Gate/1.0',
        },
        timeout: 15000,
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirectsLeft > 0) {
          res.resume();
          const nextUrl = new URL(res.headers.location, parsed).toString();
          resolve(fetchBuffer(nextUrl, redirectsLeft - 1));
          return;
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve({
          url: parsed.toString(),
          status: res.statusCode,
          headers: res.headers,
          buf: Buffer.concat(chunks),
        }));
      }
    );
    req.on('timeout', () => { req.destroy(new Error(`Timeout fetching ${url}`)); });
    req.on('error', reject);
  });
}

async function runCli(argv = process.argv.slice(2)) {
  let origin = 'https://alloflow.dev';
  let assetPath = './index.html';
  for (const arg of argv) {
    if (arg.startsWith('--origin=')) origin = arg.slice('--origin='.length).replace(/\/+$/, '');
    else if (arg.startsWith('--asset=')) assetPath = arg.slice('--asset='.length);
  }
  const appUrl = `${origin}/app/`;
  const swUrl = `${origin}/app/sw.js`;

  const [appRes, swRes] = await Promise.all([fetchBuffer(appUrl), fetchBuffer(swUrl)]);
  if (appRes.status !== 200) {
    console.error(`❌ ${appUrl} returned HTTP ${appRes.status}`);
    process.exitCode = 1;
    return;
  }
  if (swRes.status !== 200) {
    console.error(`❌ ${swUrl} returned HTTP ${swRes.status}`);
    process.exitCode = 1;
    return;
  }

  const report = verifyLiveOriginHtml({
    htmlBuf: appRes.buf,
    swSource: swRes.buf.toString('utf8'),
    assetPath,
    htmlCacheControl: String(appRes.headers['cache-control'] || ''),
    swCacheControl: String(swRes.headers['cache-control'] || ''),
  });

  if (report.ok) {
    console.log(`✅ Live SW integrity verified for ${appUrl}`);
    console.log(`   bytes:  ${report.actualBytes} (matches sw.js)`);
    console.log(`   sha384: ${report.actualSha384.slice(0, 24)}... (matches sw.js)`);
    console.log(`   edge-injected scripts: 0`);
    console.log(`   headers: html="${report.htmlCacheControl || '(default)'}" | sw.js="${report.swCacheControl || '(default)'}"`);
    return;
  }

  console.error(`❌ Live SW integrity FAILED for ${appUrl}`);
  for (const err of report.errors) console.error(`   - ${err}`);
  if (report.injectedScripts.length > 0) {
    console.error('   Tip: Check Cloudflare Rules → Configuration Rules on the custom domain to ensure Real User Monitoring (RUM) is disabled for /app/.');
  }
  process.exitCode = 1;
}

module.exports = {
  KNOWN_EDGE_INJECTORS,
  parseSwExpectedEntry,
  detectUnexpectedInjectedScripts,
  verifyLiveOriginHtml,
  fetchBuffer,
  runCli,
};

if (require.main === module) {
  runCli().catch((err) => {
    console.error(`❌ Live SW integrity gate error: ${err && err.message ? err.message : err}`);
    process.exitCode = 1;
  });
}
