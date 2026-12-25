#!/usr/bin/env node
'use strict';
/**
 * Materialise the EPUBCheck distribution under desktop/mcp/vendor/epubcheck/ without keeping
 * 35 MB of Java bytecode in git. The vendor manifest (committed) pins the SHA-256 of every file
 * this connector ships, so whatever source supplies the bytes, the result is verified against it.
 *
 * Sources, in order:
 *   1. already present and manifest-verified (no-op)
 *   2. a local install at ~/.alloflow-tools/epubcheck-<version>/ (or EPUBCHECK_HOME)
 *   3. the official W3C release archive, whose SHA-256 is pinned below
 *
 *   node desktop/mcp/fetch_epubcheck.cjs            # ensure
 *   node desktop/mcp/fetch_epubcheck.cjs --check    # report only, exit 1 if incomplete
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const net = require('net');

const VERSION = '5.3.0';
const RELEASE_URL = 'https://github.com/w3c/epubcheck/releases/download/v' + VERSION + '/epubcheck-' + VERSION + '.zip';
const RELEASE_SHA256 = '6c07e68584b2e2ce2f89fe06e1246dfead3eb36b46b340e7d93524f29dcff6c5';
const DEFAULT_VENDOR_DIR = path.join(__dirname, 'vendor');
const TARGET = path.join(DEFAULT_VENDOR_DIR, 'epubcheck');
const PREFIX = 'epubcheck/';

const log = (m) => process.stderr.write('[fetch-epubcheck] ' + m + '\n');
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

const MAX_MANIFEST_BYTES = 4 * 1024 * 1024;
const MAX_VENDOR_ENTRY_BYTES = 64 * 1024 * 1024;

function readRegularFileBounded(filePath, maxBytes, encoding) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile()) throw new Error('Expected a regular file: ' + filePath);
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) throw new Error('Expected a regular file: ' + filePath);
    if (maxBytes && st.size > maxBytes) throw new Error('File exceeds size limit (' + maxBytes + ' bytes): ' + filePath);
    return encoding ? fs.readFileSync(fd, encoding) : fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function resolveContainedVendorPath(baseDir, relPath) {
  const root = path.resolve(baseDir);
  if (typeof relPath !== 'string' || !relPath || relPath.includes('\0') || path.isAbsolute(relPath)) {
    throw new Error('Invalid manifest relative path: ' + String(relPath));
  }
  const segments = relPath.split(/[\\/]+/);
  if (segments.some((s) => !s || s === '.' || s === '..')) {
    throw new Error('Path traversal in manifest entry: ' + relPath);
  }
  const resolved = path.resolve(root, ...segments);
  const rel = path.relative(root, resolved);
  if (!rel || rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel)) {
    throw new Error('Manifest path escapes vendor directory: ' + relPath);
  }
  return resolved;
}

function writeFileAtomicNoFollow(destPath, buffer) {
  try {
    const existing = fs.lstatSync(destPath);
    if (existing.isSymbolicLink() || existing.isDirectory()) {
      throw new Error('Refusing to overwrite symlink or directory: ' + destPath);
    }
  } catch (err) {
    if (!err || err.code !== 'ENOENT') throw err;
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const tmpPath = destPath + '.tmp-' + process.pid + '-' + crypto.randomBytes(6).toString('hex');
  let fd;
  try {
    fd = fs.openSync(tmpPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    let written = 0;
    while (written < buffer.length) {
      written += fs.writeSync(fd, buffer, written, buffer.length - written);
    }
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fd = null;
    fs.renameSync(tmpPath, destPath);
  } catch (err) {
    if (fd !== null && fd !== undefined) { try { fs.closeSync(fd); } catch (_) {} }
    try { fs.unlinkSync(tmpPath); } catch (_) {}
    throw err;
  }
}

function manifestEntries(vendorDir) {
  const manifest = JSON.parse(readRegularFileBounded(path.join(vendorDir, 'manifest.json'), MAX_MANIFEST_BYTES, 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  const entries = (manifest.files || []).filter((e) => e && typeof e.path === 'string' && e.path.startsWith(PREFIX));
  if (!entries.length) throw new Error('vendor/manifest.json declares no epubcheck/ entries');
  for (const e of entries) {
    resolveContainedVendorPath(vendorDir, e.path);
  }
  return entries;
}

function missingOrMismatched(vendorDir, entries) {
  const bad = [];
  for (const e of entries) {
    const abs = resolveContainedVendorPath(vendorDir, e.path);
    try {
      const bytes = readRegularFileBounded(abs, MAX_VENDOR_ENTRY_BYTES);
      if (bytes.length !== e.bytes || sha256(bytes) !== e.sha256) bad.push(e.path);
    } catch (_) {
      bad.push(e.path);
    }
  }
  return bad;
}

function copyTree(vendorDir, fromRoot, entries) {
  // Copy exactly the manifest-declared files; anything else in the source is ignored.
  let copied = 0;
  for (const e of entries) {
    const rel = e.path.slice(PREFIX.length);
    const src = resolveContainedVendorPath(fromRoot, rel);
    let bytes;
    try {
      bytes = readRegularFileBounded(src, MAX_VENDOR_ENTRY_BYTES);
    } catch (_) {
      continue;
    }
    const dest = resolveContainedVendorPath(vendorDir, e.path);
    writeFileAtomicNoFollow(dest, bytes);
    copied++;
  }
  return copied;
}

function localInstallRoots(options) {
  const roots = [];
  if (options.localRoots) roots.push(...options.localRoots);
  if (process.env.EPUBCHECK_HOME) roots.push(process.env.EPUBCHECK_HOME);
  const tools = path.join(options.homeDir || os.homedir(), '.alloflow-tools');
  roots.push(path.join(tools, 'epubcheck-' + VERSION));
  return roots.filter((r) => fs.existsSync(path.join(r, 'epubcheck.jar')));
}

const MAX_ARCHIVE_BYTES = 100 * 1024 * 1024;
const DOWNLOAD_TIMEOUT_MS = 60000;

function _parseIpv4Octets(str) {
  const parts = String(str).split('.');
  if (parts.length !== 4) return null;
  const nums = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith('0')) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    nums.push(n);
  }
  return nums;
}

function _isPrivateIpv4Octets(o) {
  const [a, b, c] = o;
  if (a === 0) return true;                          // 0.0.0.0/8
  if (a === 10) return true;                         // 10.0.0.0/8 (RFC 1918)
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a === 127) return true;                        // 127.0.0.0/8 (loopback)
  if (a === 169 && b === 254) return true;           // 169.254.0.0/16 (link-local / IMDS)
  if (a === 172 && b >= 16 && b <= 31) return true;  // 172.16.0.0/12 (RFC 1918)
  if (a === 192 && b === 0 && c === 0) return true;  // 192.0.0.0/24 (IETF protocol)
  if (a === 192 && b === 168) return true;           // 192.168.0.0/16 (RFC 1918)
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 (benchmark)
  if (a >= 224) return true;                         // multicast (224/4) & reserved (240/4)
  return false;
}

function _expandIpv6Groups(rawIp) {
  const ip = String(rawIp).toLowerCase();
  if (ip.includes('%')) return null;
  let working = ip;
  const lastColon = working.lastIndexOf(':');
  if (lastColon !== -1 && working.slice(lastColon + 1).includes('.')) {
    const v4 = _parseIpv4Octets(working.slice(lastColon + 1));
    if (!v4) return null;
    const g1 = ((v4[0] << 8) | v4[1]).toString(16);
    const g2 = ((v4[2] << 8) | v4[3]).toString(16);
    working = working.slice(0, lastColon + 1) + g1 + ':' + g2;
  }
  const halves = working.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - (left.length + right.length);
  if (halves.length === 1 ? missing !== 0 : missing < 1) return null;
  const full = halves.length === 2 ? [...left, ...Array(missing).fill('0'), ...right] : left;
  if (full.length !== 8) return null;
  const nums = [];
  for (const grp of full) {
    if (!/^[0-9a-f]{1,4}$/.test(grp)) return null;
    nums.push(parseInt(grp, 16));
  }
  return nums;
}

function isPrivateOrLoopbackHost(hostname) {
  const h = String(hostname || '').trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (!h || h.includes('%')) return true;
  if (
    h === 'localhost' || h === 'metadata' || h === 'metadata.google.internal'
    || h.endsWith('.local') || h.endsWith('.localhost') || h.endsWith('.internal') || h.endsWith('.home.arpa')
  ) return true;
  if (/^0x[0-9a-f]+$/i.test(h) || /^\d+$/.test(h)) return true;
  const ipVersion = net.isIP(h);
  if (ipVersion === 4) {
    const octets = _parseIpv4Octets(h);
    return !octets || _isPrivateIpv4Octets(octets);
  }
  if (ipVersion === 6) {
    const g = _expandIpv6Groups(h);
    if (!g) return true;
    if (g.every((n) => n === 0)) return true; // ::
    if (g.slice(0, 7).every((n) => n === 0) && g[7] === 1) return true; // ::1
    if ((g[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 (ULA)
    if ((g[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 (link-local)
    if ((g[0] & 0xffc0) === 0xfec0) return true; // fec0::/10 (deprecated site-local)
    if ((g[0] & 0xff00) === 0xff00) return true; // ff00::/8 (multicast)
    // IPv4-mapped (::ffff:0:0/96, including WHATWG hex form ::ffff:7f00:1), IPv4-compatible (::/96), IPv4-translated (::ffff:0:0:0/96)
    const isV4Mapped = g.slice(0, 5).every((n) => n === 0) && g[5] === 0xffff;
    const isV4Compat = g.slice(0, 6).every((n) => n === 0);
    const isV4Translated = g.slice(0, 4).every((n) => n === 0) && g[4] === 0xffff && g[5] === 0;
    if (isV4Mapped || isV4Compat || isV4Translated) {
      return _isPrivateIpv4Octets([g[6] >> 8, g[6] & 0xff, g[7] >> 8, g[7] & 0xff]);
    }
    // NAT64 local-use 64:ff9b:1::/48 and well-known 64:ff9b::/96
    if (g[0] === 0x0064 && g[1] === 0xff9b && g[2] === 0x0001) return true;
    if (g[0] === 0x0064 && g[1] === 0xff9b && g.slice(2, 6).every((n) => n === 0)) {
      return _isPrivateIpv4Octets([g[6] >> 8, g[6] & 0xff, g[7] >> 8, g[7] & 0xff]);
    }
    return false;
  }
  if (!h.includes('.')) return true; // Dotless internal hostname
  return false;
}

function download(url, dest, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 5) return reject(new Error('Too many redirects fetching ' + url));
    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch (_) {
      return reject(new Error('Invalid download URL: ' + url));
    }
    if (parsedUrl.protocol !== 'https:') {
      return reject(new Error('Refusing non-HTTPS download URL: ' + parsedUrl.protocol));
    }
    if (isPrivateOrLoopbackHost(parsedUrl.hostname)) {
      return reject(new Error('Refusing private or loopback download host: ' + parsedUrl.hostname));
    }
    let settled = false;
    const fail = (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    };
    const req = https.get(parsedUrl.href, { headers: { 'user-agent': 'alloflow-fetch-epubcheck' } }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        res.resume();
        let nextUrl;
        try {
          nextUrl = new URL(res.headers.location, parsedUrl.href);
        } catch (_) {
          return fail(new Error('Invalid redirect URL while fetching ' + parsedUrl.href));
        }
        if (nextUrl.protocol !== 'https:') {
          return fail(new Error('Refusing non-HTTPS redirect to ' + nextUrl.protocol));
        }
        if (isPrivateOrLoopbackHost(nextUrl.hostname)) {
          return fail(new Error('Refusing redirect to private or loopback host: ' + nextUrl.hostname));
        }
        settled = true;
        return resolve(download(nextUrl.href, dest, redirects + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return fail(new Error('HTTP ' + res.statusCode + ' fetching ' + parsedUrl.href)); }
      const contentLength = Number(res.headers['content-length'] || 0);
      if (Number.isFinite(contentLength) && contentLength > MAX_ARCHIVE_BYTES) {
        res.resume();
        return fail(new Error('Archive exceeds maximum allowed size (' + MAX_ARCHIVE_BYTES + ' bytes)'));
      }
      const out = fs.createWriteStream(dest, { flags: 'wx', mode: 0o600 });
      let received = 0;
      res.on('data', (chunk) => {
        received += chunk.length;
        if (received > MAX_ARCHIVE_BYTES) {
          res.unpipe(out);
          req.destroy();
          out.destroy();
          try { fs.unlinkSync(dest); } catch (_) {}
          fail(new Error('Archive download exceeded maximum allowed size (' + MAX_ARCHIVE_BYTES + ' bytes)'));
        }
      });
      res.pipe(out);
      out.on('finish', () => out.close(() => { if (!settled) { settled = true; resolve(); } }));
      out.on('error', (err) => { try { fs.unlinkSync(dest); } catch (_) {} fail(err); });
      res.on('error', (err) => { res.unpipe(out); out.destroy(); try { fs.unlinkSync(dest); } catch (_) {} fail(err); });
    });
    req.setTimeout(DOWNLOAD_TIMEOUT_MS, () => {
      try { fs.unlinkSync(dest); } catch (_) {}
      req.destroy(new Error('Timed out fetching ' + parsedUrl.href));
    });
    req.on('error', fail);
  });
}

async function fetchRelease(vendorDir, options) {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-epubcheck-'));
  const archive = path.join(scratch, 'epubcheck.zip');
  try {
    log('downloading ' + RELEASE_URL);
    await (options.download || download)(RELEASE_URL, archive);
    const digest = sha256(readRegularFileBounded(archive, MAX_ARCHIVE_BYTES));
    if (digest !== RELEASE_SHA256) throw new Error('Downloaded archive SHA-256 ' + digest + ' does not match the pinned ' + RELEASE_SHA256);
    const extracted = path.join(scratch, 'x');
    fs.mkdirSync(extracted);
    require('./verify_mcpb_artifact.cjs').extractArchive(archive, extracted);
    const root = path.join(extracted, 'epubcheck-' + VERSION);
    if (!fs.existsSync(path.join(root, 'epubcheck.jar'))) throw new Error('Archive did not contain epubcheck-' + VERSION + '/epubcheck.jar');
    return copyTree(vendorDir, root, manifestEntries(vendorDir));
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

async function ensureEpubcheck(options = {}) {
  const vendorDir = options.vendorDir || DEFAULT_VENDOR_DIR;
  const entries = manifestEntries(vendorDir);
  let bad = missingOrMismatched(vendorDir, entries);
  if (!bad.length) return { source: 'present', files: entries.length };
  if (options.checkOnly) return { source: 'missing', files: entries.length, missing: bad };
  for (const root of localInstallRoots(options)) {
    log('copying from local install ' + root);
    copyTree(vendorDir, root, entries);
    bad = missingOrMismatched(vendorDir, entries);
    if (!bad.length) return { source: root, files: entries.length };
  }
  if (options.offline || process.env.ALLOFLOW_MCP_OFFLINE === '1') {
    throw new Error('EPUBCheck is incomplete (' + bad.length + ' files) and downloads are disabled');
  }
  await fetchRelease(vendorDir, options);
  bad = missingOrMismatched(vendorDir, entries);
  if (bad.length) throw new Error('EPUBCheck files still missing or mismatched after download: ' + bad.slice(0, 5).join(', '));
  return { source: RELEASE_URL, files: entries.length };
}

module.exports = { ensureEpubcheck, isPrivateOrLoopbackHost, VERSION, RELEASE_URL, RELEASE_SHA256, TARGET };

if (require.main === module) {
  const checkOnly = process.argv.includes('--check');
  ensureEpubcheck({ checkOnly }).then((r) => {
    log(r.source === 'present' ? 'ok: ' + r.files + ' manifest-verified files present'
      : r.source === 'missing' ? 'INCOMPLETE: ' + r.missing.length + ' of ' + r.files + ' files missing or mismatched'
      : 'ok: ' + r.files + ' files materialised from ' + r.source);
    if (r.source === 'missing') process.exitCode = 1;
  }).catch((e) => { log('ERROR: ' + e.message); process.exitCode = 1; });
}
