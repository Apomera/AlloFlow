#!/usr/bin/env node
'use strict';

// Zero-dependency deployment verifier for the PAE Waitlist Bridge static site
// bundle (`site/`, `SHA256SUMS.txt`, all 4 audio manifests, and `site/_headers`)
// with optional opt-in `--live-url=https://...` parity verification.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const DEFAULT_ROOT = path.resolve(__dirname, '..');
const DEFAULT_SITE_DIR = path.join(DEFAULT_ROOT, 'output', 'PAE-Waitlist-Bridge', 'site');
const DEFAULT_SUMS_PATH = path.join(DEFAULT_ROOT, 'output', 'PAE-Waitlist-Bridge', 'SHA256SUMS.txt');
const AUDIO_BANKS = ['pae_audio', 'pae_bridge_audio', 'pae_multilingual_audio', 'pae_prelit_audio'];
const REQUIRED_CORE_SITE_FILES = ['pae-study.html', 'pae-library.html', 'pae-offline-sw.js', '_headers'];

const sha256Hex = bytes => createHash('sha256').update(bytes).digest('hex');

function parseHeadersText(text) {
  const blocks = new Map();
  let currentRoute = null;
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (!/^\s/.test(rawLine)) {
      currentRoute = trimmed;
      if (!blocks.has(currentRoute)) {
        blocks.set(currentRoute, { headers: new Map(), removed: [] });
      }
      continue;
    }
    if (!currentRoute) continue;
    const block = blocks.get(currentRoute);
    if (trimmed.startsWith('!')) {
      block.removed.push(trimmed.slice(1).trim().toLowerCase());
      continue;
    }
    const colon = trimmed.indexOf(':');
    if (colon <= 0) continue;
    const name = trimmed.slice(0, colon).trim().toLowerCase();
    const value = trimmed.slice(colon + 1).trim();
    if (!block.headers.has(name)) block.headers.set(name, []);
    block.headers.get(name).push(value);
  }
  return blocks;
}

function headerValues(block, name) {
  if (!block) return [];
  return block.headers.get(name.toLowerCase()) || [];
}

function hasDirectiveToken(values, tokenRe) {
  return values.some(val => tokenRe.test(val));
}

/**
 * Audits a Cloudflare Pages / Netlify `_headers` file (or raw text when
 * `options.rawText === true`) for required PAE security and caching directives.
 */
function auditHeadersFile(headersPathOrText, options = {}) {
  let rawText;
  if (options.rawText) {
    rawText = String(headersPathOrText || '');
  } else {
    if (!fs.existsSync(headersPathOrText)) {
      return {
        ok: false,
        routesFound: [],
        checkedRoutes: [],
        errors: [`Missing _headers file: ${headersPathOrText}`],
      };
    }
    rawText = fs.readFileSync(headersPathOrText, 'utf8');
  }

  const blocks = parseHeadersText(rawText);
  const errors = [];
  const checkedRoutes = [];

  const requiredHtmlRoutes = ['/pae-study.html', '/pae-library.html'];
  const optionalHtmlRoutes = ['/pae-study', '/pae-library'].filter(r => blocks.has(r));
  for (const route of [...requiredHtmlRoutes, ...optionalHtmlRoutes]) {
    checkedRoutes.push(route);
    const block = blocks.get(route);
    if (!block) {
      errors.push(`_headers missing required route block: ${route}`);
      continue;
    }
    if (!hasDirectiveToken(headerValues(block, 'x-frame-options'), /^deny$/i)) {
      errors.push(`_headers ${route}: missing "X-Frame-Options: DENY"`);
    }
    if (!hasDirectiveToken(headerValues(block, 'referrer-policy'), /\bno-referrer\b/i)) {
      errors.push(`_headers ${route}: missing "Referrer-Policy: no-referrer"`);
    }
    const permVals = headerValues(block, 'permissions-policy');
    if (permVals.length === 0 || !permVals.some(v => v.length > 0)) {
      errors.push(`_headers ${route}: missing "Permissions-Policy" directive`);
    } else if ((route === '/pae-study' || route === '/pae-study.html') && !hasDirectiveToken(permVals, /\bmicrophone=\(\)/i)) {
      errors.push(`_headers ${route}: Permissions-Policy must deny microphone=() on guided page`);
    }
    if (!hasDirectiveToken(headerValues(block, 'cache-control'), /\bno-cache\b/i)) {
      errors.push(`_headers ${route}: missing "Cache-Control: no-cache"`);
    }
  }

  checkedRoutes.push('/pae-offline-sw.js');
  const swBlock = blocks.get('/pae-offline-sw.js');
  if (!swBlock) {
    errors.push('_headers missing required route block: /pae-offline-sw.js');
  } else {
    if (!hasDirectiveToken(headerValues(swBlock, 'cache-control'), /\bno-cache\b/i)) {
      errors.push('_headers /pae-offline-sw.js: missing "Cache-Control: no-cache"');
    }
    if (!hasDirectiveToken(headerValues(swBlock, 'x-content-type-options'), /^nosniff$/i)) {
      errors.push('_headers /pae-offline-sw.js: missing "X-Content-Type-Options: nosniff"');
    }
  }

  for (const bank of AUDIO_BANKS) {
    const route = `/${bank}/*`;
    checkedRoutes.push(route);
    const block = blocks.get(route);
    if (!block) {
      errors.push(`_headers missing required audio route block: ${route}`);
      continue;
    }
    if (!hasDirectiveToken(headerValues(block, 'x-content-type-options'), /^nosniff$/i)) {
      errors.push(`_headers ${route}: missing "X-Content-Type-Options: nosniff"`);
    }
    if (headerValues(block, 'cache-control').length === 0) {
      errors.push(`_headers ${route}: missing "Cache-Control" directive`);
    }
  }

  return {
    ok: errors.length === 0,
    routesFound: [...blocks.keys()],
    checkedRoutes,
    errors,
  };
}

function walkFiles(dirPath, baseDir = dirPath, acc = []) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, baseDir, acc);
    } else if (entry.isFile()) {
      acc.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return acc;
}

function isValidMp3Header(buf) {
  return Buffer.isBuffer(buf) && buf.length > 0 && (buf.subarray(0, 3).toString('ascii') === 'ID3' || buf[0] === 0xff);
}

/**
 * Verifies a local extracted `site/` bundle against `SHA256SUMS.txt`, all 4
 * audio manifests, and `site/_headers`.
 */
function verifyLocalSiteBundle(options = {}) {
  const siteDir = path.resolve(options.siteDir || DEFAULT_SITE_DIR);
  const sumsPath = path.resolve(options.sumsPath || DEFAULT_SUMS_PATH);
  const audioBanks = Array.isArray(options.audioBanks) ? options.audioBanks : AUDIO_BANKS;
  const errors = [];

  if (!fs.existsSync(siteDir) || !fs.statSync(siteDir).isDirectory()) {
    errors.push(`Site directory not found: ${siteDir}`);
    return {
      ok: false,
      siteDir,
      sumsPath,
      sums: { totalSiteEntries: 0, verified: 0, missing: 0, mismatched: 0, extraFiles: [] },
      audioBanks: [],
      totalAudioClips: 0,
      headers: { ok: false, routesFound: [], checkedRoutes: [], errors: [] },
      errors,
    };
  }
  if (!fs.existsSync(sumsPath) || !fs.statSync(sumsPath).isFile()) {
    errors.push(`SHA256SUMS file not found: ${sumsPath}`);
    return {
      ok: false,
      siteDir,
      sumsPath,
      sums: { totalSiteEntries: 0, verified: 0, missing: 0, mismatched: 0, extraFiles: [] },
      audioBanks: [],
      totalAudioClips: 0,
      headers: auditHeadersFile(path.join(siteDir, '_headers')),
      errors,
    };
  }

  // 1. Parse and verify every `site/*` entry (and optional `staff/*` kit entries) in SHA256SUMS.txt
  const sumsText = fs.readFileSync(sumsPath, 'utf8').replace(/\r\n/g, '\n');
  const expectedSiteHashes = new Map();
  const expectedStaffHashes = new Map();
  const lines = sumsText.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim()) continue;
    const m = /^([0-9a-f]{64})  (.+)$/.exec(line);
    if (!m) {
      errors.push(`Malformed SHA256SUMS line ${i + 1}: ${line.slice(0, 80)}`);
      continue;
    }
    const [, hash, relPath] = m;
    if (relPath.includes('\\') || relPath.startsWith('/') || relPath.split('/').includes('..')) {
      errors.push(`Unsafe path in SHA256SUMS line ${i + 1}: ${relPath}`);
      continue;
    }
    if (relPath.startsWith('staff/')) {
      const insideStaff = relPath.slice(6);
      if (expectedStaffHashes.has(insideStaff)) {
        errors.push(`Duplicate staff entry in SHA256SUMS: ${relPath}`);
        continue;
      }
      expectedStaffHashes.set(insideStaff, hash);
      continue;
    }
    if (!relPath.startsWith('site/')) continue;
    const insideSite = relPath.slice(5);
    if (expectedSiteHashes.has(insideSite)) {
      errors.push(`Duplicate site entry in SHA256SUMS: ${relPath}`);
      continue;
    }
    expectedSiteHashes.set(insideSite, hash);
  }

  if (expectedSiteHashes.size === 0) {
    errors.push(`No site/* entries found in ${sumsPath}`);
  }
  for (const coreFile of REQUIRED_CORE_SITE_FILES) {
    if (!expectedSiteHashes.has(coreFile)) {
      errors.push(`Required site file missing from SHA256SUMS: site/${coreFile}`);
    }
  }

  const diskHashes = new Map();
  const diskBytesMap = new Map();
  const diskMp3HeaderValid = new Map();
  let verified = 0;
  let missing = 0;
  let mismatched = 0;

  for (const [relInside, expectedHash] of expectedSiteHashes) {
    const absPath = path.join(siteDir, relInside);
    if (!fs.existsSync(absPath) || !fs.statSync(absPath).isFile()) {
      missing += 1;
      errors.push(`Missing file on disk: site/${relInside}`);
      continue;
    }
    const buf = fs.readFileSync(absPath);
    const actualHash = sha256Hex(buf);
    diskHashes.set(relInside, actualHash);
    diskBytesMap.set(relInside, buf.length);
    if (relInside.endsWith('.mp3')) {
      diskMp3HeaderValid.set(relInside, isValidMp3Header(buf));
    }
    if (actualHash !== expectedHash) {
      mismatched += 1;
      errors.push(`SHA-256 mismatch for site/${relInside} (expected ${expectedHash.slice(0, 12)}, got ${actualHash.slice(0, 12)})`);
    } else {
      verified += 1;
    }
  }

  const allDiskFiles = walkFiles(siteDir).sort();
  const extraFiles = allDiskFiles.filter(rel => !expectedSiteHashes.has(rel));
  for (const extra of extraFiles) {
    errors.push(`Unexpected file in site/ not listed in SHA256SUMS: site/${extra}`);
  }

  // 1b. Verify sibling `staff/*` kit entries (e.g. pae-tutor-companion.html & PDFs) when present in SHA256SUMS
  const staffDir = path.join(path.dirname(sumsPath), 'staff');
  let staffVerified = 0;
  let staffMissing = 0;
  let staffMismatched = 0;
  if (expectedStaffHashes.size > 0 && fs.existsSync(staffDir) && fs.statSync(staffDir).isDirectory()) {
    for (const [relInside, expectedHash] of expectedStaffHashes) {
      const absPath = path.join(staffDir, relInside);
      if (!fs.existsSync(absPath) || !fs.statSync(absPath).isFile()) {
        staffMissing += 1;
        errors.push(`Missing staff kit file on disk: staff/${relInside}`);
        continue;
      }
      const actualHash = sha256Hex(fs.readFileSync(absPath));
      if (actualHash !== expectedHash) {
        staffMismatched += 1;
        errors.push(`SHA-256 mismatch for staff/${relInside} (expected ${expectedHash.slice(0, 12)}, got ${actualHash.slice(0, 12)})`);
      } else {
        staffVerified += 1;
      }
    }
  }

  // 2. Verify all 4 audio manifests against disk MP3s
  const bankSummaries = [];
  let totalAudioClips = 0;
  for (const bank of audioBanks) {
    const manifestRel = `${bank}/manifest.json`;
    const manifestAbs = path.join(siteDir, manifestRel);
    const bankErrors = [];
    if (!fs.existsSync(manifestAbs) || !fs.statSync(manifestAbs).isFile()) {
      const msg = `Missing audio manifest: site/${manifestRel}`;
      bankErrors.push(msg);
      errors.push(msg);
      bankSummaries.push({
        bank,
        manifestFound: false,
        clipCount: 0,
        verified: 0,
        missing: 0,
        mismatched: 0,
        errors: bankErrors,
      });
      continue;
    }
    let manifest;
    try {
      manifest = JSON.parse(fs.readFileSync(manifestAbs, 'utf8'));
    } catch (err) {
      const msg = `Invalid JSON in site/${manifestRel}: ${err.message}`;
      bankErrors.push(msg);
      errors.push(msg);
      bankSummaries.push({
        bank,
        manifestFound: true,
        clipCount: 0,
        verified: 0,
        missing: 0,
        mismatched: 0,
        errors: bankErrors,
      });
      continue;
    }
    const clips = manifest && manifest.clips && typeof manifest.clips === 'object' ? Object.entries(manifest.clips) : [];
    if (clips.length === 0) {
      const msg = `No clips found in site/${manifestRel}`;
      bankErrors.push(msg);
      errors.push(msg);
    }
    let bankVerified = 0;
    let bankMissing = 0;
    let bankMismatched = 0;
    for (const [clipId, row] of clips) {
      totalAudioClips += 1;
      if (!row || typeof row.file !== 'string' || !/^(?:[a-z]{2}\/)?[a-z0-9_-]+\.mp3$/.test(row.file) ||
          !/^[0-9a-f]{64}$/.test(String(row.sha256 || '')) || !Number.isSafeInteger(row.bytes) || row.bytes <= 0) {
        const msg = `Invalid manifest entry ${bank}/${clipId}`;
        bankErrors.push(msg);
        errors.push(msg);
        bankMismatched += 1;
        continue;
      }
      const clipRel = `${bank}/${row.file}`;
      const clipAbs = path.join(siteDir, clipRel);
      if (!fs.existsSync(clipAbs) || !fs.statSync(clipAbs).isFile()) {
        const msg = `Missing audio clip referenced by ${manifestRel}: site/${clipRel}`;
        bankErrors.push(msg);
        errors.push(msg);
        bankMissing += 1;
        continue;
      }
      let actualHash = diskHashes.get(clipRel);
      let actualBytes = diskBytesMap.get(clipRel);
      let validHeader = diskMp3HeaderValid.get(clipRel);
      if (!actualHash || validHeader === undefined) {
        const buf = fs.readFileSync(clipAbs);
        actualHash = sha256Hex(buf);
        actualBytes = buf.length;
        validHeader = isValidMp3Header(buf);
        diskHashes.set(clipRel, actualHash);
        diskBytesMap.set(clipRel, actualBytes);
        diskMp3HeaderValid.set(clipRel, validHeader);
      }
      if (!validHeader) {
        const msg = `Invalid MP3 header for site/${clipRel}`;
        bankErrors.push(msg);
        errors.push(msg);
        bankMismatched += 1;
      } else if (actualBytes !== row.bytes || actualHash !== row.sha256) {
        const msg = `Audio manifest mismatch for site/${clipRel} (bytes ${actualBytes}/${row.bytes}, sha ${actualHash.slice(0, 12)}/${row.sha256.slice(0, 12)})`;
        bankErrors.push(msg);
        errors.push(msg);
        bankMismatched += 1;
      } else {
        bankVerified += 1;
      }
    }
    bankSummaries.push({
      bank,
      manifestFound: true,
      clipCount: clips.length,
      verified: bankVerified,
      missing: bankMissing,
      mismatched: bankMismatched,
      errors: bankErrors,
    });
  }

  // 3. Audit site/_headers
  const headersAudit = auditHeadersFile(path.join(siteDir, '_headers'));
  for (const err of headersAudit.errors) errors.push(err);

  return {
    ok: errors.length === 0,
    siteDir,
    sumsPath,
    sums: {
      totalSiteEntries: expectedSiteHashes.size,
      verified,
      missing,
      mismatched,
      extraFiles,
    },
    staff: {
      totalStaffEntries: expectedStaffHashes.size,
      verified: staffVerified,
      missing: staffMissing,
      mismatched: staffMismatched,
    },
    audioBanks: bankSummaries,
    totalAudioClips,
    headers: headersAudit,
    errors,
  };
}

function selectLiveSampleAudioPaths(siteDir, audioBanks = AUDIO_BANKS) {
  const samples = [];
  for (const bank of audioBanks) {
    const manifestAbs = path.join(siteDir, bank, 'manifest.json');
    if (!fs.existsSync(manifestAbs)) continue;
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestAbs, 'utf8'));
      const files = Object.values(manifest.clips || {})
        .map(c => c && c.file)
        .filter(f => typeof f === 'string')
        .sort();
      if (!files.length) continue;
      if (bank === 'pae_bridge_audio') {
        const preferred = ['goal.mp3', 'fa/card-pol-09.mp3'].filter(f => files.includes(f));
        if (preferred.length) {
          for (const f of preferred) samples.push(`${bank}/${f}`);
        } else {
          samples.push(`${bank}/${files[0]}`);
        }
      } else {
        samples.push(`${bank}/${files[0]}`);
      }
    } catch (_) {}
  }
  return samples;
}

function getResponseHeader(headers, name) {
  if (!headers) return '';
  if (typeof headers.get === 'function') return String(headers.get(name) || '');
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) return String(v || '');
  }
  return '';
}

/**
 * Opt-in live HTTPS deployment check. Fetches core pages, SW, and sampled
 * audio clips from `liveUrl`, verifying HTTP 200, security/cache headers,
 * and exact SHA-256 byte parity against the local `site/` release.
 */
async function verifyLiveHostBundle(liveUrl, options = {}) {
  let parsedUrl;
  try {
    parsedUrl = new URL(liveUrl);
  } catch (_) {
    throw new Error(`Invalid --live-url value: ${liveUrl}`);
  }
  if (parsedUrl.protocol !== 'https:' && !(options.allowHttp && parsedUrl.protocol === 'http:')) {
    throw new Error(`--live-url must use https:// (got ${parsedUrl.protocol})`);
  }
  const baseUrl = liveUrl.replace(/\/+$/, '');
  const siteDir = path.resolve(options.siteDir || DEFAULT_SITE_DIR);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    throw new Error('Global fetch() is unavailable for --live-url verification.');
  }

  const audioSamples = Array.isArray(options.sampleAudioPaths)
    ? options.sampleAudioPaths
    : selectLiveSampleAudioPaths(siteDir, options.audioBanks || AUDIO_BANKS);

  const targets = [
    { relPath: 'pae-study.html', kind: 'html' },
    { relPath: 'pae-library.html', kind: 'html' },
    { relPath: 'pae-offline-sw.js', kind: 'sw' },
    ...audioSamples.map(relPath => ({ relPath, kind: 'audio' })),
  ];

  const results = [];
  const errors = [];

  for (const target of targets) {
    const localAbs = path.join(siteDir, target.relPath);
    const url = `${baseUrl}/${target.relPath}`;
    if (!fs.existsSync(localAbs)) {
      const msg = `Local reference file missing for live check: ${target.relPath}`;
      errors.push(msg);
      results.push({ path: target.relPath, url, status: 0, ok: false, error: msg });
      continue;
    }
    const localSha256 = sha256Hex(fs.readFileSync(localAbs));
    let res;
    try {
      res = await fetchImpl(url, { redirect: 'error', cache: 'no-store' });
    } catch (err) {
      const msg = `Live fetch failed for ${url}: ${err.message}`;
      errors.push(msg);
      results.push({ path: target.relPath, url, status: 0, ok: false, localSha256, remoteSha256: null, hashMatch: false, headerErrors: [], error: msg });
      continue;
    }

    const headerErrors = [];
    if (res.status !== 200) {
      headerErrors.push(`Expected HTTP 200, got ${res.status}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    const remoteSha256 = sha256Hex(buf);
    const hashMatch = remoteSha256 === localSha256;
    if (!hashMatch) {
      headerErrors.push(`SHA-256 mismatch (local ${localSha256.slice(0, 12)}, remote ${remoteSha256.slice(0, 12)})`);
    }

    const cacheControl = getResponseHeader(res.headers, 'cache-control');
    const xContentType = getResponseHeader(res.headers, 'x-content-type-options');
    if (target.kind === 'html') {
      const xfo = getResponseHeader(res.headers, 'x-frame-options');
      const refPol = getResponseHeader(res.headers, 'referrer-policy');
      const permPol = getResponseHeader(res.headers, 'permissions-policy');
      if (!/^deny$/i.test(xfo.trim())) headerErrors.push(`Missing/invalid X-Frame-Options (got "${xfo}")`);
      if (!/\bno-referrer\b/i.test(refPol)) headerErrors.push(`Missing/invalid Referrer-Policy (got "${refPol}")`);
      if (!permPol.trim()) headerErrors.push('Missing Permissions-Policy header');
      if (!/\bno-cache\b/i.test(cacheControl)) headerErrors.push(`Missing no-cache Cache-Control (got "${cacheControl}")`);
    } else if (target.kind === 'sw') {
      if (!/\bno-cache\b/i.test(cacheControl)) headerErrors.push(`Missing no-cache Cache-Control on SW (got "${cacheControl}")`);
      if (!/^nosniff$/i.test(xContentType.trim())) headerErrors.push(`Missing nosniff on SW (got "${xContentType}")`);
    } else if (target.kind === 'audio') {
      if (!/^nosniff$/i.test(xContentType.trim())) headerErrors.push(`Missing nosniff on audio clip (got "${xContentType}")`);
      if (!cacheControl.trim()) headerErrors.push('Missing Cache-Control header on audio clip');
    }

    const ok = headerErrors.length === 0;
    for (const hErr of headerErrors) errors.push(`${target.relPath}: ${hErr}`);
    results.push({
      path: target.relPath,
      url,
      status: res.status,
      ok,
      localSha256,
      remoteSha256,
      hashMatch,
      headerErrors,
    });
  }

  return {
    ok: errors.length === 0,
    liveUrl: baseUrl,
    checkedCount: results.length,
    passedCount: results.filter(r => r.ok).length,
    results,
    errors,
  };
}

function usageText() {
  return [
    'Usage:',
    '  node dev-tools/verify_pae_host_bundle.cjs [--site=<dir>] [--sums=<SHA256SUMS.txt>] [--live-url=https://...] [--json]',
    '',
    'Options:',
    '  --site=<dir>            Path to extracted site/ directory (default: output/PAE-Waitlist-Bridge/site)',
    '  --sums=<path>           Path to SHA256SUMS.txt (default: output/PAE-Waitlist-Bridge/SHA256SUMS.txt)',
    '  --live-url=https://...  Opt-in live HTTPS deployment check (HTTP 200, headers, exact SHA-256 parity)',
    '  --json                  Output structured JSON report',
    '  --help, -h              Show this help message',
  ].join('\n');
}

function parseCliArgs(argv) {
  const opts = {
    siteDir: DEFAULT_SITE_DIR,
    sumsPath: DEFAULT_SUMS_PATH,
    liveUrl: null,
    json: false,
    help: false,
  };
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg.startsWith('--site=')) {
      const val = arg.slice('--site='.length).trim();
      if (!val) throw new Error('Missing directory after --site=');
      opts.siteDir = path.resolve(val);
    } else if (arg.startsWith('--sums=')) {
      const val = arg.slice('--sums='.length).trim();
      if (!val) throw new Error('Missing file path after --sums=');
      opts.sumsPath = path.resolve(val);
    } else if (arg.startsWith('--live-url=')) {
      const val = arg.slice('--live-url='.length).trim();
      if (!val) throw new Error('Missing URL after --live-url=');
      opts.liveUrl = val;
    } else {
      throw new Error(`Unknown option or argument: ${arg}`);
    }
  }
  return opts;
}

function formatSummary(local, live) {
  const ok = local.ok && (!live || live.ok);
  const lines = [];
  lines.push(`[${ok ? 'PASS' : 'FAIL'}] PAE Host Bundle Verification`);
  lines.push(`- SHA256SUMS site/* entries: ${local.sums.verified}/${local.sums.totalSiteEntries} verified (${local.sums.missing} missing, ${local.sums.mismatched} mismatched, ${local.sums.extraFiles.length} unexpected)`);
  if (local.staff && local.staff.totalStaffEntries > 0) {
    lines.push(`- SHA256SUMS staff/* entries: ${local.staff.verified}/${local.staff.totalStaffEntries} verified (${local.staff.missing} missing, ${local.staff.mismatched} mismatched)`);
  }
  for (const b of local.audioBanks) {
    lines.push(`- Audio bank ${b.bank}: ${b.verified}/${b.clipCount} verified (${b.missing} missing, ${b.mismatched} mismatched)`);
  }
  lines.push(`- site/_headers audit: ${local.headers.ok ? 'PASS' : 'FAIL'} (${local.headers.checkedRoutes.length} routes checked)`);
  if (live) {
    lines.push(`- Live host (${live.liveUrl}): ${live.ok ? 'PASS' : 'FAIL'} (${live.passedCount}/${live.checkedCount} resources verified)`);
  }
  const allErrors = [...local.errors, ...(live ? live.errors : [])];
  if (allErrors.length > 0) {
    lines.push('');
    lines.push(`Errors (${allErrors.length}):`);
    for (const err of allErrors.slice(0, 25)) lines.push(`  - ${err}`);
    if (allErrors.length > 25) lines.push(`  ... and ${allErrors.length - 25} more`);
  }
  return lines.join('\n');
}

async function runCli(argv = process.argv.slice(2), options = {}) {
  const opts = parseCliArgs(argv);
  if (opts.help) {
    return { exitCode: 0, stdout: usageText(), ok: true };
  }
  const local = verifyLocalSiteBundle({ siteDir: opts.siteDir, sumsPath: opts.sumsPath });
  let live = null;
  if (opts.liveUrl) {
    live = await verifyLiveHostBundle(opts.liveUrl, {
      siteDir: opts.siteDir,
      fetchImpl: options.fetchImpl,
      allowHttp: options.allowHttp,
      sampleAudioPaths: options.sampleAudioPaths,
    });
  }
  const ok = local.ok && (!live || live.ok);
  const stdout = opts.json
    ? JSON.stringify({ ok, local, ...(live ? { live } : {}) }, null, 2)
    : formatSummary(local, live);
  return { exitCode: ok ? 0 : 1, ok, stdout, local, live };
}

if (require.main === module) {
  runCli(process.argv.slice(2)).then(result => {
    if (result.stdout) console.log(result.stdout);
    process.exit(result.exitCode);
  }).catch(err => {
    console.error('Error: ' + (err && err.message ? err.message : String(err)));
    console.error('\n' + usageText());
    process.exit(1);
  });
}

module.exports = {
  AUDIO_BANKS,
  REQUIRED_CORE_SITE_FILES,
  parseHeadersText,
  auditHeadersFile,
  verifyLocalSiteBundle,
  verifyLiveHostBundle,
  parseCliArgs,
  runCli,
};
