'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const https = require('node:https');
const crypto = require('node:crypto');

const PKG = require('../package.json');

const REPO_SLUG = 'Apomera/AlloFlow';
const BUNDLE_FILENAME = 'alloflow-remediation.mcpb';
const SUMS_FILENAME = 'SHA256SUMS.txt';
const SKILL_NAME = 'alloflow-pdf-remediation';

const ALLOWED_DOWNLOAD_HOSTS = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'github-releases.githubusercontent.com',
]);

const MAX_REDIRECTS = 5;
const MAX_SUMS_BYTES = 16 * 1024;
const MAX_BUNDLE_BYTES = 512 * 1024 * 1024;
const MAX_ZIP_ENTRIES = 25000;
const MAX_UNPACKED_BYTES = 768 * 1024 * 1024;
const DOWNLOAD_TIMEOUT_MS = 120000;

function isValidVersion(version) {
  return typeof version === 'string' && /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version);
}

function isValidSha256(hex) {
  return typeof hex === 'string' && /^[a-f0-9]{64}$/i.test(hex);
}

function defaultCacheRoot(env = process.env, homeDir = os.homedir()) {
  if (env && env.ALLOFLOW_MCP_CACHE_DIR && String(env.ALLOFLOW_MCP_CACHE_DIR).trim()) {
    return path.resolve(String(env.ALLOFLOW_MCP_CACHE_DIR).trim());
  }
  return path.join(homeDir, '.alloflow-mcp', 'bundles');
}

function releaseAssetUrl(version, filename) {
  if (!isValidVersion(version)) throw new Error('Invalid release version: ' + String(version));
  if (!/^[A-Za-z0-9._-]+$/.test(filename)) throw new Error('Invalid release filename: ' + String(filename));
  return `https://github.com/${REPO_SLUG}/releases/download/mcpb-v${version}/${filename}`;
}

function assertAllowedDownloadUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch (_) {
    throw new Error('Invalid download URL: ' + String(rawUrl));
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('Refusing non-HTTPS download URL: ' + parsed.protocol);
  }
  if (parsed.username || parsed.password) {
    throw new Error('Refusing download URL with embedded credentials.');
  }
  if (parsed.port && parsed.port !== '443') {
    throw new Error('Refusing non-443 download port: ' + parsed.port);
  }
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_DOWNLOAD_HOSTS.has(host)) {
    throw new Error('Refusing untrusted download host: ' + host);
  }
  return parsed;
}

function parseSha256Sums(text, filename = BUNDLE_FILENAME) {
  const escaped = filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^([a-f0-9]{64})\\s+\\*?${escaped}\\s*$`, 'i');
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = re.exec(line);
    if (match) return match[1].toLowerCase();
  }
  throw new Error(`Could not find SHA-256 entry for ${filename} in ${SUMS_FILENAME}.`);
}

function sha256File(filePath) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile()) {
    throw new Error('Expected a regular file to hash: ' + filePath);
  }
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) throw new Error('Expected a regular file to hash: ' + filePath);
    const chunk = Buffer.allocUnsafe(1024 * 1024);
    let read = 0;
    while ((read = fs.readSync(fd, chunk, 0, chunk.length, null)) > 0) {
      hash.update(read === chunk.length ? chunk : chunk.subarray(0, read));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex').toLowerCase();
}

function downloadToFile(rawUrl, destPath, { maxBytes, timeoutMs = DOWNLOAD_TIMEOUT_MS, redirects = 0 } = {}) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = assertAllowedDownloadUrl(rawUrl);
    } catch (err) {
      reject(err);
      return;
    }
    const req = https.get(parsed, {
      headers: {
        'User-Agent': `alloflow-remediation-mcp/${PKG.version}`,
        Accept: 'application/octet-stream, text/plain, */*',
      },
      timeout: timeoutMs,
    }, (res) => {
      const status = res.statusCode || 0;
      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume();
        if (redirects >= MAX_REDIRECTS) {
          reject(new Error('Too many redirects while downloading ' + parsed.href));
          return;
        }
        let nextUrl;
        try {
          nextUrl = new URL(res.headers.location, parsed).href;
        } catch (err) {
          reject(err);
          return;
        }
        downloadToFile(nextUrl, destPath, { maxBytes, timeoutMs, redirects: redirects + 1 }).then(resolve, reject);
        return;
      }
      if (status !== 200) {
        res.resume();
        reject(new Error(`HTTP ${status} while downloading ${parsed.href}`));
        return;
      }
      const contentLen = Number(res.headers['content-length'] || 0);
      if (maxBytes && Number.isFinite(contentLen) && contentLen > maxBytes) {
        res.destroy();
        reject(new Error(`Download exceeds byte limit (${contentLen} > ${maxBytes}): ${parsed.href}`));
        return;
      }
      const tmpPath = destPath + '.part-' + process.pid + '-' + crypto.randomBytes(6).toString('hex');
      const out = fs.createWriteStream(tmpPath, { flags: 'wx', mode: 0o600 });
      let received = 0;
      let settled = false;
      const fail = (err) => {
        if (settled) return;
        settled = true;
        res.destroy();
        out.destroy();
        try { fs.rmSync(tmpPath, { force: true }); } catch (_) {}
        reject(err);
      };
      res.on('data', (chunk) => {
        received += chunk.length;
        if (maxBytes && received > maxBytes) {
          fail(new Error(`Download exceeded byte limit (${received} > ${maxBytes}): ${parsed.href}`));
        }
      });
      res.on('aborted', () => fail(new Error(`Download aborted before completion: ${parsed.href}`)));
      res.on('error', fail);
      out.on('error', fail);
      out.on('finish', () => {
        if (settled) return;
        if (res.complete === false) {
          fail(new Error(`Download truncated before completion: ${parsed.href}`));
          return;
        }
        settled = true;
        try {
          fs.renameSync(tmpPath, destPath);
          resolve({ path: destPath, bytes: received });
        } catch (err) {
          try { fs.rmSync(tmpPath, { force: true }); } catch (_) {}
          reject(err);
        }
      });
      res.pipe(out);
    });
    req.on('timeout', () => {
      req.destroy(new Error(`Timed out after ${timeoutMs}ms downloading ${parsed.href}`));
    });
    req.on('error', reject);
  });
}

function findEocdOffset(buf) {
  const minOffset = Math.max(0, buf.length - 22 - 65535);
  for (let i = buf.length - 22; i >= minOffset; i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      const commentLen = buf.readUInt16LE(i + 20);
      if (i + 22 + commentLen === buf.length) return i;
    }
  }
  return -1;
}

function validateZipEntryPath(rawName) {
  if (typeof rawName !== 'string' || !rawName || rawName.includes('\0')) {
    throw new Error('Unsafe ZIP entry name: empty or NUL byte.');
  }
  if (rawName.includes('\\')) {
    throw new Error('Unsafe ZIP entry path containing backslash: ' + rawName);
  }
  if (rawName.startsWith('/') || /^[A-Za-z]:/.test(rawName)) {
    throw new Error('Unsafe absolute ZIP entry path: ' + rawName);
  }
  const isDir = rawName.endsWith('/');
  const trimmed = isDir ? rawName.slice(0, -1) : rawName;
  if (!trimmed) {
    if (isDir) return { relativePath: '', isDir: true };
    throw new Error('Unsafe empty ZIP entry name.');
  }
  const segments = trimmed.split('/');
  const WIN_RESERVED = /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i;
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') {
      throw new Error('Unsafe ZIP entry path traversal segment: ' + rawName);
    }
    if (seg.includes(':') || /[. ]$/.test(seg) || WIN_RESERVED.test(seg)) {
      throw new Error('Unsafe ZIP entry path segment: ' + rawName);
    }
  }
  return { relativePath: segments.join('/'), segments, isDir };
}

function readBoundedBufferNoFollow(filePath, maxBytes) {
  const ls = fs.lstatSync(filePath);
  if (!ls.isFile() || ls.isSymbolicLink()) {
    throw new Error('Input must be a regular file (not a symlink): ' + filePath);
  }
  if (ls.size > maxBytes) {
    throw new Error(`File size out of bounds (${ls.size} bytes > ${maxBytes}): ` + filePath);
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('File size or type rejected after open: ' + filePath);
    }
    return fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function readBoundedUtf8NoFollow(filePath, maxBytes = 4 * 1024 * 1024) {
  return readBoundedBufferNoFollow(filePath, maxBytes).toString('utf8');
}

function extractZipSafe(zipPath, destDir, { maxEntries = MAX_ZIP_ENTRIES, maxUnpackedBytes = MAX_UNPACKED_BYTES } = {}) {
  const stat = fs.lstatSync(zipPath);
  if (!stat.isFile() || stat.isSymbolicLink()) {
    throw new Error('ZIP input must be a regular file (not a symlink): ' + zipPath);
  }
  if (stat.size < 22 || stat.size > MAX_BUNDLE_BYTES) {
    throw new Error(`ZIP size out of bounds (${stat.size} bytes): ${zipPath}`);
  }
  const buf = readBoundedBufferNoFollow(zipPath, MAX_BUNDLE_BYTES);
  if (buf.length < 22) {
    throw new Error(`ZIP size out of bounds (${buf.length} bytes): ${zipPath}`);
  }
  const eocdOffset = findEocdOffset(buf);
  if (eocdOffset < 0) {
    throw new Error('Invalid ZIP archive: End-of-Central-Directory record not found.');
  }
  const entryCount = buf.readUInt16LE(eocdOffset + 10);
  const cdSize = buf.readUInt32LE(eocdOffset + 12);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);
  if (entryCount === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) {
    throw new Error('ZIP64 archives are not supported by this bounded extractor.');
  }
  if (entryCount > maxEntries) {
    throw new Error(`ZIP entry count exceeds limit (${entryCount} > ${maxEntries}).`);
  }
  if (cdOffset + cdSize > buf.length) {
    throw new Error('Invalid ZIP archive: Central Directory extends past end of file.');
  }

  fs.mkdirSync(destDir, { recursive: true });
  const rootReal = fs.realpathSync(destDir);
  let cursor = cdOffset;
  let totalUnpacked = 0;
  let extractedFiles = 0;
  const seenFilePaths = new Set();

  for (let i = 0; i < entryCount; i += 1) {
    if (cursor + 46 > cdOffset + cdSize) {
      throw new Error('Truncated ZIP Central Directory entry.');
    }
    if (buf.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error('Invalid ZIP Central Directory signature.');
    }
    const versionMadeBy = buf.readUInt16LE(cursor + 4);
    const flags = buf.readUInt16LE(cursor + 8);
    const method = buf.readUInt16LE(cursor + 10);
    const expectedCrc = buf.readUInt32LE(cursor + 16);
    const compressedSize = buf.readUInt32LE(cursor + 20);
    const uncompressedSize = buf.readUInt32LE(cursor + 24);
    const nameLen = buf.readUInt16LE(cursor + 28);
    const extraLen = buf.readUInt16LE(cursor + 30);
    const commentLen = buf.readUInt16LE(cursor + 32);
    const externalAttr = buf.readUInt32LE(cursor + 38);
    const localHeaderOffset = buf.readUInt32LE(cursor + 42);

    const nameStart = cursor + 46;
    const nameEnd = nameStart + nameLen;
    if (nameEnd + extraLen + commentLen > cdOffset + cdSize) {
      throw new Error('Truncated ZIP Central Directory metadata.');
    }
    const rawName = buf.subarray(nameStart, nameEnd).toString('utf8');
    cursor = nameEnd + extraLen + commentLen;

    if (flags & 0x0001) {
      throw new Error('Encrypted ZIP entries are not supported: ' + rawName);
    }

    // Reject POSIX symlinks and non-regular special file modes (FIFOs, devices, sockets).
    const hostOs = versionMadeBy >> 8;
    const unixMode = (externalAttr >>> 16) & 0xffff;
    const unixType = unixMode & 0o170000;
    if ((hostOs === 3 || hostOs === 19 || unixMode !== 0) && unixType === 0o120000) {
      throw new Error('Refusing symlink entry inside ZIP archive: ' + rawName);
    }
    if (unixType !== 0 && unixType !== 0o100000 && unixType !== 0o040000) {
      throw new Error('Refusing non-regular file mode inside ZIP archive: ' + rawName);
    }

    const { relativePath, segments, isDir } = validateZipEntryPath(rawName);
    if (!relativePath) continue;

    const targetPath = path.resolve(rootReal, ...segments);
    if (targetPath !== rootReal && !targetPath.startsWith(rootReal + path.sep)) {
      throw new Error('ZIP entry escapes destination root: ' + rawName);
    }

    if (isDir) {
      fs.mkdirSync(targetPath, { recursive: true });
      continue;
    }

    const canonicalKey = relativePath.toLowerCase();
    if (seenFilePaths.has(canonicalKey)) {
      throw new Error('Duplicate ZIP entry path: ' + rawName);
    }
    seenFilePaths.add(canonicalKey);

    totalUnpacked += uncompressedSize;
    if (totalUnpacked > maxUnpackedBytes) {
      throw new Error(`ZIP unpacked size exceeds limit (${totalUnpacked} > ${maxUnpackedBytes}).`);
    }

    if (localHeaderOffset + 30 > buf.length || buf.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
      throw new Error('Invalid ZIP local file header for: ' + rawName);
    }
    const lfhNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const lfhExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + lfhNameLen + lfhExtraLen;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > buf.length) {
      throw new Error('Truncated ZIP entry payload: ' + rawName);
    }
    const compressed = buf.subarray(dataStart, dataEnd);
    let data;
    if (method === 0) {
      data = compressed;
    } else if (method === 8) {
      data = zlib.inflateRawSync(compressed, { maxOutputLength: Math.max(uncompressedSize, 1) });
    } else {
      throw new Error(`Unsupported ZIP compression method ${method} for: ${rawName}`);
    }
    if (data.length !== uncompressedSize) {
      throw new Error(`ZIP entry size mismatch for ${rawName}: expected ${uncompressedSize}, got ${data.length}`);
    }
    if (typeof zlib.crc32 === 'function') {
      const actualCrc = zlib.crc32(data) >>> 0;
      if (actualCrc !== (expectedCrc >>> 0)) {
        throw new Error(`ZIP CRC-32 mismatch for ${rawName}`);
      }
    }

    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    // Guard against pre-existing symlinks in parent chain.
    const parentReal = fs.realpathSync(path.dirname(targetPath));
    if (parentReal !== rootReal && !parentReal.startsWith(rootReal + path.sep)) {
      throw new Error('ZIP target parent escaped root via symlink: ' + rawName);
    }
    fs.writeFileSync(targetPath, data, { flag: 'wx' });
    if (process.platform !== 'win32' && (unixMode & 0o111)) {
      try { fs.chmodSync(targetPath, unixMode & 0o777); } catch (_) {}
    }
    extractedFiles += 1;
  }

  return { root: rootReal, files: extractedFiles, bytes: totalUnpacked };
}

function validateExtractedBundle(bundleDir, expectedVersion = null) {
  const root = path.resolve(bundleDir);
  const manifestPath = path.join(root, 'manifest.json');
  const serverEntry = path.join(root, 'server', 'alloflow-remediation-mcp-stdio.cjs');
  const assetsDir = path.join(root, 'assets');
  const skillsDir = path.join(root, 'skills');
  const skillFile = path.join(skillsDir, SKILL_NAME, 'SKILL.md');

  for (const [label, target, kind] of [
    ['manifest.json', manifestPath, 'file'],
    ['server entry', serverEntry, 'file'],
    ['assets directory', assetsDir, 'dir'],
    ['skills directory', skillsDir, 'dir'],
    ['bundled SKILL.md', skillFile, 'file'],
  ]) {
    if (!fs.existsSync(target)) {
      throw new Error(`Extracted MCPB bundle is missing ${label}: ${target}`);
    }
    const st = fs.lstatSync(target);
    if (st.isSymbolicLink() || (kind === 'file' ? !st.isFile() : !st.isDirectory())) {
      throw new Error(`Extracted MCPB bundle has invalid ${label}: ${target}`);
    }
  }

  const manifest = JSON.parse(readBoundedUtf8NoFollow(manifestPath), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  if (!manifest || manifest.name !== 'alloflow-remediation' || !isValidVersion(manifest.version)) {
    throw new Error('Extracted MCPB manifest.json has unexpected name or version.');
  }
  if (expectedVersion && manifest.version !== expectedVersion) {
    throw new Error(`Extracted MCPB version ${manifest.version} does not match requested version ${expectedVersion}.`);
  }
  verifyVendorManifestIfPresent(root);

  return {
    bundleDir: root,
    version: manifest.version,
    manifest,
    serverEntry,
    assetsDir,
    skillsDir,
    skillFile,
  };
}

function resolveCheckoutBundle(checkoutDir) {
  const root = path.resolve(checkoutDir);
  const serverEntry = path.join(root, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs');
  const versionFile = path.join(root, 'desktop', 'mcp', 'connector_version.cjs');
  const skillsDir = path.join(root, 'agent_skills');
  const skillFile = path.join(skillsDir, SKILL_NAME, 'SKILL.md');
  if (!fs.existsSync(serverEntry) || !fs.existsSync(versionFile) || !fs.existsSync(skillFile)) {
    throw new Error('Directory does not look like an AlloFlow checkout: ' + root);
  }
  const version = require(versionFile);
  return {
    bundleDir: root,
    version,
    serverEntry,
    assetsDir: root,
    skillsDir,
    skillFile,
    mcpbPath: path.join(root, 'desktop', 'dist', 'mcpb', BUNDLE_FILENAME),
    source: 'checkout',
  };
}

function readCachedBundleIfValid(targetDir, expectedVersion, expectedSha256 = null) {
  const markerPath = path.join(targetDir, '.verified.json');
  if (!fs.existsSync(markerPath)) return null;
  try {
    const marker = JSON.parse(readBoundedUtf8NoFollow(markerPath, 1024 * 1024), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    if (expectedSha256 && marker.sha256 !== expectedSha256.toLowerCase()) return null;
    if (expectedVersion && marker.version !== expectedVersion) return null;
    const validated = validateExtractedBundle(targetDir, expectedVersion);
    const mcpbCopy = path.join(targetDir, BUNDLE_FILENAME);
    return {
      ...validated,
      sha256: marker.sha256 || null,
      mcpbPath: fs.existsSync(mcpbCopy) ? mcpbCopy : null,
      source: 'cache',
    };
  } catch (_) {
    return null;
  }
}

function swapDirAtomic(stagingDir, targetDir) {
  const backupDir = `${targetDir}.old-${process.pid}-${Date.now()}`;
  let backedUp = false;
  if (fs.existsSync(targetDir)) {
    fs.renameSync(targetDir, backupDir);
    backedUp = true;
  }
  try {
    fs.renameSync(stagingDir, targetDir);
  } catch (err) {
    if (backedUp && !fs.existsSync(targetDir) && fs.existsSync(backupDir)) {
      try { fs.renameSync(backupDir, targetDir); } catch (_) {}
    }
    throw err;
  }
  if (backedUp) {
    try { fs.rmSync(backupDir, { recursive: true, force: true }); } catch (_) {}
  }
}

function isProcessAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; }
  catch (err) { return !!(err && err.code === 'EPERM'); }
}

async function withInstallLock(cacheRoot, lockKey, fn) {
  const lockPath = path.join(cacheRoot, `.install-${lockKey}.lock`);
  const payload = JSON.stringify({ pid: process.pid, startedAt: Date.now() }) + '\n';
  let acquired = false;
  const deadline = Date.now() + 60000;
  while (!acquired) {
    try {
      const fd = fs.openSync(lockPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
      try { fs.writeSync(fd, payload); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
      acquired = true;
    } catch (err) {
      if (!err || err.code !== 'EEXIST') throw err;
      let stale = false;
      try {
        const st = fs.lstatSync(lockPath);
        if (!st.isFile() || st.isSymbolicLink()) stale = true;
        else {
          const info = JSON.parse(readBoundedUtf8NoFollow(lockPath, 64 * 1024), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
          const ageMs = Date.now() - (Number(info && info.startedAt) || st.mtimeMs);
          if (ageMs > 10 * 60 * 1000 || (info && info.pid && !isProcessAlive(info.pid))) stale = true;
        }
      } catch (_) {
        stale = true;
      }
      if (stale) {
        try { fs.rmSync(lockPath, { force: true }); } catch (_) {}
        continue;
      }
      if (Date.now() > deadline) {
        throw new Error('Timed out waiting for concurrent bundle installation lock: ' + lockPath);
      }
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  try {
    return await fn();
  } finally {
    try { fs.rmSync(lockPath, { force: true }); } catch (_) {}
  }
}

async function ensureBundle({
  version = PKG.version,
  bundlePath = null,
  fromCheckout = null,
  sha256 = null,
  cacheDir = null,
  allowDownload = true,
  force = false,
  log = (msg) => process.stderr.write('[alloflow-mcp] ' + msg + '\n'),
} = {}) {
  if (fromCheckout) {
    return resolveCheckoutBundle(fromCheckout);
  }

  const cacheRoot = path.resolve(cacheDir || defaultCacheRoot());
  fs.mkdirSync(cacheRoot, { recursive: true });

  if (bundlePath) {
    const absBundle = path.resolve(bundlePath);
    if (!fs.existsSync(absBundle)) throw new Error('Local bundle not found: ' + absBundle);
    const actualSha = sha256File(absBundle);
    let expectedSha = sha256 ? sha256.toLowerCase() : null;
    if (expectedSha && !isValidSha256(expectedSha)) {
      throw new Error('Invalid --sha256 value (expected 64 hex chars).');
    }
    if (!expectedSha) {
      const siblingSums = path.join(path.dirname(absBundle), SUMS_FILENAME);
      if (fs.existsSync(siblingSums)) {
        try {
          expectedSha = parseSha256Sums(readBoundedUtf8NoFollow(siblingSums, MAX_SUMS_BYTES), path.basename(absBundle));
        } catch (err) {
          throw new Error(`Invalid sibling ${SUMS_FILENAME} beside ${absBundle}: ${(err && err.message) || err}`);
        }
      }
    }
    if (expectedSha && actualSha !== expectedSha) {
      throw new Error(`SHA-256 mismatch for ${absBundle}: expected ${expectedSha}, got ${actualSha}`);
    }
    const targetDir = path.join(cacheRoot, 'local-' + actualSha.slice(0, 16));
    if (!force) {
      const cached = readCachedBundleIfValid(targetDir, null, actualSha);
      if (cached) return { ...cached, mcpbPath: absBundle };
    }
    return withInstallLock(cacheRoot, 'local-' + actualSha.slice(0, 16), async () => {
      if (!force) {
        const cached = readCachedBundleIfValid(targetDir, null, actualSha);
        if (cached) return { ...cached, mcpbPath: absBundle };
      }
      const stagingDir = path.join(cacheRoot, `.staging-local-${process.pid}-${Date.now()}`);
      try {
        log(`Extracting verified local bundle (${actualSha.slice(0, 12)}…)…`);
        extractZipSafe(absBundle, stagingDir);
        const validated = validateExtractedBundle(stagingDir, null);
        fs.writeFileSync(path.join(stagingDir, '.verified.json'), JSON.stringify({
          schemaVersion: 1,
          version: validated.version,
          sha256: actualSha,
          source: 'local',
          installedAt: new Date().toISOString(),
        }, null, 2), 'utf8');
        swapDirAtomic(stagingDir, targetDir);
        return {
          ...validateExtractedBundle(targetDir, validated.version),
          sha256: actualSha,
          mcpbPath: absBundle,
          source: 'local',
        };
      } catch (err) {
        try { fs.rmSync(stagingDir, { recursive: true, force: true }); } catch (_) {}
        throw err;
      }
    });
  }

  if (!isValidVersion(version)) {
    throw new Error('Invalid version: ' + String(version));
  }
  const targetDir = path.join(cacheRoot, 'v' + version);
  if (!force) {
    const cached = readCachedBundleIfValid(targetDir, version, sha256);
    if (cached) return cached;
  }
  if (!allowDownload) {
    throw new Error(`Cached bundle v${version} not found at ${targetDir} and downloads are disabled.`);
  }

  return withInstallLock(cacheRoot, 'v' + version, async () => {
    if (!force) {
      const cached = readCachedBundleIfValid(targetDir, version, sha256);
      if (cached) return cached;
    }
    const stagingDir = path.join(cacheRoot, `.staging-v${version}-${process.pid}-${Date.now()}`);
    fs.mkdirSync(stagingDir, { recursive: true });
    try {
      const sumsPath = path.join(stagingDir, SUMS_FILENAME);
      const downloadedBundlePath = path.join(stagingDir, BUNDLE_FILENAME);
      let expectedSha = sha256 ? sha256.toLowerCase() : null;
      if (expectedSha && !isValidSha256(expectedSha)) {
        throw new Error('Invalid --sha256 value (expected 64 hex chars).');
      }
      if (!expectedSha) {
        const sumsUrl = releaseAssetUrl(version, SUMS_FILENAME);
        log(`Fetching checksums from ${sumsUrl}…`);
        await downloadToFile(sumsUrl, sumsPath, { maxBytes: MAX_SUMS_BYTES });
        expectedSha = parseSha256Sums(readBoundedUtf8NoFollow(sumsPath, MAX_SUMS_BYTES), BUNDLE_FILENAME);
      }
      const bundleUrl = releaseAssetUrl(version, BUNDLE_FILENAME);
      log(`Downloading AlloFlow Remediation MCP v${version} (one-time release download)…`);
      await downloadToFile(bundleUrl, downloadedBundlePath, { maxBytes: MAX_BUNDLE_BYTES });
      const actualSha = sha256File(downloadedBundlePath);
      if (actualSha !== expectedSha) {
        throw new Error(`SHA-256 verification failed for mcpb-v${version}: expected ${expectedSha}, got ${actualSha}`);
      }
      log(`SHA-256 verified (${actualSha.slice(0, 16)}…). Extracting…`);
      extractZipSafe(downloadedBundlePath, stagingDir);
      const validated = validateExtractedBundle(stagingDir, version);
      fs.writeFileSync(path.join(stagingDir, '.verified.json'), JSON.stringify({
        schemaVersion: 1,
        version: validated.version,
        sha256: actualSha,
        source: 'github-release',
        releaseTag: 'mcpb-v' + version,
        installedAt: new Date().toISOString(),
      }, null, 2), 'utf8');
      swapDirAtomic(stagingDir, targetDir);
      const finalBundle = validateExtractedBundle(targetDir, version);
      return {
        ...finalBundle,
        sha256: actualSha,
        mcpbPath: path.join(targetDir, BUNDLE_FILENAME),
        source: 'github-release',
      };
    } catch (err) {
      try { fs.rmSync(stagingDir, { recursive: true, force: true }); } catch (_) {}
      throw err;
    }
  });
}

function verifyVendorManifestIfPresent(bundleDir) {
  const absBundle = path.resolve(bundleDir);
  const vendorRoot = path.join(absBundle, 'server', 'vendor');
  const assetsRoot = path.join(absBundle, 'assets');
  const manifestPath = path.join(vendorRoot, 'manifest.json');
  if (!fs.existsSync(manifestPath)) return { checked: 0 };
  const manifest = JSON.parse(readBoundedUtf8NoFollow(manifestPath), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  if (!manifest || manifest.schema !== 1 || !Array.isArray(manifest.files)) return { checked: 0 };
  let checked = 0;
  for (const entry of manifest.files) {
    if (!entry || typeof entry.path !== 'string' || entry.path.startsWith('/') || entry.path.includes('..')
      || !/^[A-Za-z0-9._/-]+$/.test(entry.path) || !Number.isSafeInteger(entry.bytes) || !/^[a-f0-9]{64}$/.test(entry.sha256)) {
      throw new Error('Unsafe vendor manifest entry in cached bundle: ' + JSON.stringify(entry));
    }
    let target;
    if (entry.assetsAlias !== undefined) {
      if (typeof entry.assetsAlias !== 'string'
        || entry.assetsAlias.startsWith('/')
        || entry.assetsAlias.includes('..')
        || !/^runtime_assets\/document\/[A-Za-z0-9._/-]+$/.test(entry.assetsAlias)) {
        throw new Error('Unsafe vendor manifest assetsAlias in cached bundle: ' + JSON.stringify(entry));
      }
      target = path.resolve(assetsRoot, ...entry.assetsAlias.split('/'));
      if (!target.startsWith(assetsRoot + path.sep)) {
        throw new Error('Vendor manifest assetsAlias escapes assets root: ' + entry.assetsAlias);
      }
    } else {
      target = path.resolve(vendorRoot, ...entry.path.split('/'));
      if (!target.startsWith(vendorRoot + path.sep)) throw new Error('Vendor manifest entry escapes vendor root: ' + entry.path);
    }
    const st = fs.lstatSync(target);
    if (st.isSymbolicLink() || !st.isFile()) throw new Error('Cached vendor file missing or unsafe: ' + entry.path);
    if (entry.normalization === 'lf' || entry.normalize === 'lf') continue; // text notice normalized only at stage time
    if (st.size !== entry.bytes) throw new Error('Cached vendor file size mismatch: ' + entry.path);
    if (sha256File(target) !== entry.sha256) throw new Error('Cached vendor file SHA-256 mismatch: ' + entry.path);
    checked += 1;
  }
  return { checked };
}

function isInstallLockActive(cacheRoot, lockKey) {
  const lockPath = path.join(cacheRoot, `.install-${lockKey}.lock`);
  if (!fs.existsSync(lockPath)) return false;
  try {
    const st = fs.lstatSync(lockPath);
    if (!st.isFile() || st.isSymbolicLink()) return false;
    const info = JSON.parse(readBoundedUtf8NoFollow(lockPath, 64 * 1024), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    const ageMs = Date.now() - (Number(info && info.startedAt) || st.mtimeMs);
    if (ageMs > 10 * 60 * 1000) return false;
    if (info && info.pid && !isProcessAlive(info.pid)) return false;
    return true;
  } catch (_) {
    return false;
  }
}

function acquirePruneLockSync(cacheRoot) {
  const lockPath = path.join(cacheRoot, '.install-prune.lock');
  const payload = JSON.stringify({ pid: process.pid, startedAt: Date.now() }) + '\n';
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const fd = fs.openSync(lockPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
      try { fs.writeSync(fd, payload); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
      return () => { try { fs.rmSync(lockPath, { force: true }); } catch (_) {} };
    } catch (err) {
      if (!err || err.code !== 'EEXIST') throw err;
      if (attempt === 0 && !isInstallLockActive(cacheRoot, 'prune')) {
        try { fs.rmSync(lockPath, { force: true }); } catch (_) {}
        continue;
      }
      throw new Error('Another cache prune operation is already running: ' + lockPath);
    }
  }
  throw new Error('Could not acquire cache prune lock: ' + lockPath);
}

function pruneCache(cacheRoot, { keepVersions = 1, activeVersion = PKG.version, dryRun = false } = {}) {
  if (typeof keepVersions !== 'number' || !Number.isInteger(keepVersions) || keepVersions < 0) {
    throw new Error(`Invalid keepVersions value "${String(keepVersions)}" (expected a non-negative integer).`);
  }
  const root = path.resolve(cacheRoot || defaultCacheRoot());
  if (!fs.existsSync(root)) return { cacheRoot: root, removed: [], kept: [], freedBytes: 0, dryRun: Boolean(dryRun) };
  const keep = keepVersions;
  const releaseLock = dryRun ? null : acquirePruneLockSync(root);
  try {
    const allDirs = fs.readdirSync(root, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.isSymbolicLink());
    const versionEntries = allDirs
      .filter((e) => /^v\d+\.\d+\.\d+/.test(e.name))
      .map((e) => {
        const full = path.join(root, e.name);
        const version = e.name.slice(1);
        let mtimeMs = 0;
        try { mtimeMs = fs.statSync(full).mtimeMs; } catch (_) {}
        return { name: e.name, version, full, mtimeMs };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs);
    const localEntries = allDirs
      .filter((e) => /^local-[a-f0-9]{16}$/i.test(e.name))
      .map((e) => {
        const full = path.join(root, e.name);
        let mtimeMs = 0;
        try { mtimeMs = fs.statSync(full).mtimeMs; } catch (_) {}
        return { name: e.name, full, mtimeMs };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs);
    const STALE_TEMP_AGE_MS = 10 * 60 * 1000;
    const now = Date.now();
    const staleTempEntries = allDirs
      .filter((e) => /^\.staging-/.test(e.name) || /\.old-\d+-\d+$/.test(e.name))
      .map((e) => {
        const full = path.join(root, e.name);
        let mtimeMs = now;
        try { mtimeMs = fs.statSync(full).mtimeMs; } catch (_) {}
        return { name: e.name, full, mtimeMs };
      })
      .filter((e) => (now - e.mtimeMs) > STALE_TEMP_AGE_MS);

    const kept = [];
    const toRemove = [];
    const activeEntries = versionEntries.filter((e) => e.version === activeVersion);
    const otherEntries = versionEntries.filter((e) => e.version !== activeVersion);
    for (const ent of activeEntries) kept.push(ent);
    for (const ent of otherEntries) {
      if (kept.length < keep || isInstallLockActive(root, ent.name)) kept.push(ent);
      else toRemove.push(ent);
    }
    // Retain at most `keep` most recent local-<sha16> bundles (or 0 when keep === 0), skipping actively locked dirs.
    for (const ent of localEntries) {
      if ((localEntries.indexOf(ent) < keep && keep > 0) || isInstallLockActive(root, ent.name)) kept.push(ent);
      else toRemove.push(ent);
    }
    for (const ent of staleTempEntries) toRemove.push(ent);

    const removed = [];
    let freedBytes = 0;
    const dirBytes = (dir) => {
      let sum = 0;
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.isSymbolicLink()) continue;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) sum += dirBytes(p);
        else if (e.isFile()) { try { sum += fs.statSync(p).size; } catch (_) {} }
      }
      return sum;
    };
    for (const ent of toRemove) {
      try { freedBytes += dirBytes(ent.full); } catch (_) {}
      if (!dryRun) fs.rmSync(ent.full, { recursive: true, force: true });
      removed.push(ent.name);
    }
    return { cacheRoot: root, removed, kept: kept.map((k) => k.name), freedBytes, dryRun: Boolean(dryRun) };
  } finally {
    if (releaseLock) releaseLock();
  }
}

module.exports = {
  PKG,
  REPO_SLUG,
  BUNDLE_FILENAME,
  SUMS_FILENAME,
  SKILL_NAME,
  ALLOWED_DOWNLOAD_HOSTS,
  isValidVersion,
  isValidSha256,
  defaultCacheRoot,
  releaseAssetUrl,
  assertAllowedDownloadUrl,
  downloadToFile,
  parseSha256Sums,
  sha256File,
  extractZipSafe,
  verifyVendorManifestIfPresent,
  validateExtractedBundle,
  pruneCache,
  swapDirAtomic,
  resolveCheckoutBundle,
  readCachedBundleIfValid,
  ensureBundle,
};
