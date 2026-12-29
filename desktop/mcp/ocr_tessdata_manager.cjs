'use strict';

/**
 * AlloFlow Offline Tesseract `tessdata_fast` Language-Pack Resolver & Cache.
 *
 * Security & Privacy Invariants:
 * - Strict allowlist of 12 Tesseract codes (no traversal, no arbitrary URLs).
 * - Zero egress by default (`allowDownload: false` — FERPA/offline fail-closed).
 * - When `allowDownload === true`, fetches strictly from pinned GitHub
 *   `tessdata_fast` HTTPS URL with AbortController timeout, 20 MiB streaming cap,
 *   binary header/magic validation, and atomic `.tmp -> final` write.
 * - Rejects symlinks when reading local/bundled/cache packs.
 * - Never substitutes `eng` for a missing non-English pack.
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');

const ALLOWED_TESSDATA_LANGS = Object.freeze([
  'eng',
  'ara',
  'khm',
  'fas',
  'urd',
  'vie',
  'spa',
  'fra',
  'por',
  'som',
  'heb',
  'chi_sim',
]);

const ALLOWED_TESSDATA_LANG_SET = new Set(ALLOWED_TESSDATA_LANGS);

const TESSDATA_FAST_BASE_URL = 'https://github.com/tesseract-ocr/tessdata_fast/raw/main';
const ALLOWED_REDIRECT_HOSTS = new Set(['github.com', 'raw.githubusercontent.com']);
const MAX_PACK_BYTES = 20 * 1024 * 1024;
const MIN_TRAINEDDATA_BYTES = 256;
const MIN_GZIP_BYTES = 64;
const DEFAULT_TIMEOUT_MS = 30000;

const BCP47_TO_TESSDATA_CODE = Object.freeze({
  en: 'eng',
  ar: 'ara',
  km: 'khm',
  fa: 'fas',
  ur: 'urd',
  vi: 'vie',
  es: 'spa',
  fr: 'fra',
  pt: 'por',
  so: 'som',
  he: 'heb',
  iw: 'heb',
  zh: 'chi_sim',
  'zh-hans': 'chi_sim',
  'zh-cn': 'chi_sim',
});

function normalizeTessdataCode(input) {
  if (typeof input !== 'string') return null;
  const raw = input.trim().toLowerCase();
  if (!raw || raw.includes('..') || raw.includes('/') || raw.includes('\\') || raw.includes('\0')) {
    return null;
  }
  if (ALLOWED_TESSDATA_LANG_SET.has(raw)) return raw;
  const bcp = raw.replace(/_/g, '-');
  if (Object.prototype.hasOwnProperty.call(BCP47_TO_TESSDATA_CODE, bcp)) {
    return BCP47_TO_TESSDATA_CODE[bcp];
  }
  const primary = bcp.split('-')[0];
  if (Object.prototype.hasOwnProperty.call(BCP47_TO_TESSDATA_CODE, primary)) {
    return BCP47_TO_TESSDATA_CODE[primary];
  }
  return null;
}

function getDefaultBundledDir() {
  return path.join(__dirname, 'vendor', 'tessdata');
}

function getDefaultCacheDir() {
  return path.join(os.homedir(), '.alloflow', 'tessdata');
}

/**
 * Validates a `.traineddata` (TessdataManager little-endian header) or
 * `.traineddata.gz` (RFC 1952 gzip magic) buffer.
 * Verified against real `desktop/mcp/vendor/tessdata/eng.traineddata.gz`:
 * `entryCount = 24`, unused slots carry `-1n` (`int64_le`), active slots carry
 * offsets in `[4 + entryCount * 8, buf.length)`.
 */
function validateTraineddataBuffer(buf, options = {}) {
  const isGzip = Boolean(options && options.isGzip);
  if (!Buffer.isBuffer(buf)) {
    return { valid: false, reason: 'NOT_A_BUFFER' };
  }
  if (buf.length > MAX_PACK_BYTES) {
    return { valid: false, reason: 'PACK_EXCEEDS_MAX_BYTES' };
  }
  if (isGzip) {
    if (buf.length < MIN_GZIP_BYTES) return { valid: false, reason: 'PACK_TOO_SMALL' };
    if (buf[0] !== 0x1f || buf[1] !== 0x8b) return { valid: false, reason: 'INVALID_GZIP_MAGIC' };
    let inflated;
    try {
      inflated = zlib.gunzipSync(buf, { maxOutputLength: MAX_PACK_BYTES });
    } catch (err) {
      if (err && err.code === 'ERR_BUFFER_TOO_LARGE') return { valid: false, reason: 'PACK_EXCEEDS_MAX_BYTES' };
      return { valid: false, reason: 'INVALID_GZIP_STREAM' };
    }
    return validateTraineddataBuffer(inflated, { isGzip: false });
  }
  if (buf.length < MIN_TRAINEDDATA_BYTES) {
    return { valid: false, reason: 'PACK_TOO_SMALL' };
  }
  const firstByte = buf[0];
  if (firstByte === 0x3c || firstByte === 0x7b) {
    // Reject HTML ('<') or JSON ('{') error pages
    return { valid: false, reason: 'INVALID_TRAINEDDATA_HEADER' };
  }
  const entryCount = buf.readInt32LE(0);
  if (entryCount < 1 || entryCount > 64) {
    return { valid: false, reason: 'INVALID_TRAINEDDATA_HEADER' };
  }
  const headerEnd = 4 + entryCount * 8;
  if (buf.length <= headerEnd) {
    return { valid: false, reason: 'PACK_TRUNCATED' };
  }
  const bufLenBig = BigInt(buf.length);
  const headerEndBig = BigInt(headerEnd);
  let validOffsets = 0;
  for (let i = 0; i < entryCount; i++) {
    const off = buf.readBigInt64LE(4 + i * 8);
    if (off === -1n) continue;
    if (off < headerEndBig || off >= bufLenBig) {
      return { valid: false, reason: 'INVALID_TRAINEDDATA_OFFSET' };
    }
    validOffsets++;
  }
  if (validOffsets === 0) {
    return { valid: false, reason: 'EMPTY_TRAINEDDATA_DIRECTORY' };
  }
  return { valid: true, reason: null, entryCount, validOffsets };
}

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function inspectCandidateFile(dirPath, code) {
  if (!dirPath || typeof dirPath !== 'string') return null;
  const resolvedDir = path.resolve(dirPath);
  const candidates = [
    { fileName: `${code}.traineddata`, format: 'traineddata', isGzip: false },
    { fileName: `${code}.traineddata.gz`, format: 'traineddata.gz', isGzip: true },
  ];
  for (const cand of candidates) {
    const full = path.join(resolvedDir, cand.fileName);
    let st;
    try {
      st = fs.lstatSync(full);
    } catch (_err) {
      continue;
    }
    if (st.isSymbolicLink() || !st.isFile()) continue;
    if (st.size <= 0 || st.size > MAX_PACK_BYTES) continue;
    let buf;
    try {
      const fd = fs.openSync(full, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
      try {
        const fst = fs.fstatSync(fd);
        if (!fst.isFile() || fst.size <= 0 || fst.size > MAX_PACK_BYTES) continue;
        buf = fs.readFileSync(fd);
      } finally {
        fs.closeSync(fd);
      }
    } catch (_err) {
      continue;
    }
    const check = validateTraineddataBuffer(buf, { isGzip: cand.isGzip });
    if (!check.valid) continue;
    return {
      path: full,
      bytes: buf.length,
      sha256: sha256Hex(buf),
      format: cand.format,
    };
  }
  return null;
}

function getSearchTiers(options = {}) {
  const envDir = options.envDir !== undefined ? options.envDir : process.env.ALLOFLOW_TESSDATA_DIR;
  const bundledDir = options.bundledDir !== undefined ? options.bundledDir : getDefaultBundledDir();
  const cacheDir = options.cacheDir !== undefined ? options.cacheDir : getDefaultCacheDir();
  return [
    { source: 'env', dir: envDir || null },
    { source: 'bundled', dir: bundledDir || null },
    { source: 'cache', dir: cacheDir || null },
  ];
}

function listAvailableOcrPacks(options = {}) {
  const tiers = getSearchTiers(options);
  const packs = [];
  const availableLocalTesseractLangs = [];
  for (const code of ALLOWED_TESSDATA_LANGS) {
    let hit = null;
    let source = null;
    for (const tier of tiers) {
      if (!tier.dir) continue;
      const found = inspectCandidateFile(tier.dir, code);
      if (found) {
        hit = found;
        source = tier.source;
        break;
      }
    }
    if (hit) {
      availableLocalTesseractLangs.push(code);
      packs.push({ lang: code, available: true, source, ...hit });
    } else {
      packs.push({ lang: code, available: false, source: null, path: null, bytes: 0, sha256: null, format: null });
    }
  }
  return {
    allowedLangs: [...ALLOWED_TESSDATA_LANGS],
    availableLocalTesseractLangs,
    tiers: tiers.map((t) => ({ source: t.source, dir: t.dir })),
    packs,
    networkUsed: false,
  };
}

async function readResponseWithCap(response, maxBytes) {
  const clHeader = response.headers && typeof response.headers.get === 'function'
    ? response.headers.get('content-length')
    : null;
  if (clHeader != null && /^\d+$/.test(clHeader.trim())) {
    const declared = Number(clHeader.trim());
    if (declared > maxBytes) {
      const err = new Error('PACK_EXCEEDS_MAX_BYTES');
      err.code = 'PACK_EXCEEDS_MAX_BYTES';
      throw err;
    }
  }
  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = Buffer.from(value);
      total += chunk.length;
      if (total > maxBytes) {
        try { await reader.cancel(); } catch (_e) {}
        const err = new Error('PACK_EXCEEDS_MAX_BYTES');
        err.code = 'PACK_EXCEEDS_MAX_BYTES';
        throw err;
      }
      chunks.push(chunk);
    }
    return Buffer.concat(chunks, total);
  }
  const ab = await response.arrayBuffer();
  const buf = Buffer.from(ab);
  if (buf.length > maxBytes) {
    const err = new Error('PACK_EXCEEDS_MAX_BYTES');
    err.code = 'PACK_EXCEEDS_MAX_BYTES';
    throw err;
  }
  return buf;
}

function assertAllowedDownloadUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch (_err) {
    const err = new Error('DISALLOWED_DOWNLOAD_URL');
    err.code = 'DISALLOWED_DOWNLOAD_URL';
    throw err;
  }
  if (parsed.protocol !== 'https:' || !ALLOWED_REDIRECT_HOSTS.has(parsed.hostname.toLowerCase())) {
    const err = new Error('DISALLOWED_DOWNLOAD_HOST');
    err.code = 'DISALLOWED_DOWNLOAD_HOST';
    throw err;
  }
  return parsed.toString();
}

function writeFileAtomically(cacheDir, fileName, buf) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const finalPath = path.join(cacheDir, fileName);
  try {
    const existing = fs.lstatSync(finalPath);
    if (existing.isSymbolicLink() || existing.isDirectory()) {
      const err = new Error('Refusing to overwrite symlink or directory: ' + finalPath);
      err.code = 'UNSAFE_CACHE_TARGET';
      throw err;
    }
  } catch (err) {
    if (!err || err.code !== 'ENOENT') throw err;
  }
  const tmpName = `${fileName}.${process.pid}.${Date.now()}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  const tmpPath = path.join(cacheDir, tmpName);
  let fd;
  try {
    fd = fs.openSync(tmpPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    let written = 0;
    while (written < buf.length) {
      written += fs.writeSync(fd, buf, written, buf.length - written);
    }
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fd = null;
    fs.renameSync(tmpPath, finalPath);
    return finalPath;
  } catch (err) {
    if (fd !== null && fd !== undefined) { try { fs.closeSync(fd); } catch (_e) {} }
    try { fs.unlinkSync(tmpPath); } catch (_e) {}
    throw err;
  }
}

/**
 * Resolves a Tesseract language pack using strict offline-first tier order:
 *   1. `ALLOFLOW_TESSDATA_DIR` (`options.envDir`)
 *   2. Bundled `desktop/mcp/vendor/tessdata/` (`options.bundledDir`)
 *   3. User cache `~/.alloflow/tessdata/` (`options.cacheDir`)
 *   4. ONLY if `options.allowDownload === true` (default `false`):
 *      pinned `https://github.com/tesseract-ocr/tessdata_fast/raw/main/<lang>.traineddata`
 */
async function resolveOcrTessdataPack(langInput, options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const allowDownload = opts.allowDownload === true;
  const code = normalizeTessdataCode(langInput);

  if (!code) {
    return {
      ok: false,
      found: false,
      lang: typeof langInput === 'string' ? langInput.trim() : null,
      path: null,
      source: null,
      bytes: 0,
      sha256: null,
      format: null,
      allowDownload,
      networkUsed: false,
      reason: 'DISALLOWED_LANGUAGE_CODE',
    };
  }

  const tiers = getSearchTiers(opts);
  for (const tier of tiers) {
    if (!tier.dir) continue;
    const hit = inspectCandidateFile(tier.dir, code);
    if (hit) {
      return {
        ok: true,
        found: true,
        lang: code,
        ...hit,
        source: tier.source,
        allowDownload,
        networkUsed: false,
        reason: null,
      };
    }
  }

  if (!allowDownload) {
    return {
      ok: false,
      found: false,
      lang: code,
      path: null,
      source: null,
      bytes: 0,
      sha256: null,
      format: null,
      allowDownload: false,
      networkUsed: false,
      reason: 'PACK_NOT_FOUND_OFFLINE',
    };
  }

  if (opts.containsStudentRecords === true) {
    return {
      ok: false,
      found: false,
      lang: code,
      path: null,
      source: null,
      bytes: 0,
      sha256: null,
      format: null,
      allowDownload: true,
      networkUsed: false,
      reason: 'DOWNLOAD_BLOCKED_STUDENT_RECORDS',
    };
  }

  const fetchImpl = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    return {
      ok: false,
      found: false,
      lang: code,
      path: null,
      source: null,
      bytes: 0,
      sha256: null,
      format: null,
      allowDownload: true,
      networkUsed: false,
      reason: 'FETCH_UNAVAILABLE',
    };
  }

  const targetUrl = assertAllowedDownloadUrl(`${TESSDATA_FAST_BASE_URL}/${code}.traineddata`);
  const timeoutMs = Number.isFinite(Number(opts.timeoutMs)) && Number(opts.timeoutMs) > 0
    ? Math.floor(Number(opts.timeoutMs))
    : DEFAULT_TIMEOUT_MS;
  const maxBytes = Number.isFinite(Number(opts.maxBytes)) && Number(opts.maxBytes) > 0
    ? Math.min(MAX_PACK_BYTES, Math.floor(Number(opts.maxBytes)))
    : MAX_PACK_BYTES;
  const cacheDir = opts.cacheDir !== undefined ? path.resolve(opts.cacheDir) : getDefaultCacheDir();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  if (typeof timer.unref === 'function') timer.unref();
  let response;
  try {
    let currentUrl = targetUrl;
    const MAX_REDIRECTS = 5;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      assertAllowedDownloadUrl(currentUrl);
      response = await fetchImpl(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        credentials: 'omit',
        signal: controller.signal,
      });
      if (response && response.url) {
        assertAllowedDownloadUrl(response.url);
      }
      if (response && [301, 302, 303, 307, 308].includes(response.status)) {
        const loc = response.headers && typeof response.headers.get === 'function'
          ? response.headers.get('location')
          : (response.headers && (response.headers.location || response.headers.Location));
        if (!loc) break;
        if (hop >= MAX_REDIRECTS) {
          const err = new Error('TOO_MANY_REDIRECTS');
          err.code = 'TOO_MANY_REDIRECTS';
          throw err;
        }
        let nextUrl;
        try {
          nextUrl = new URL(String(loc), currentUrl).toString();
        } catch (_e) {
          const err = new Error('DISALLOWED_DOWNLOAD_URL');
          err.code = 'DISALLOWED_DOWNLOAD_URL';
          throw err;
        }
        currentUrl = assertAllowedDownloadUrl(nextUrl);
        continue;
      }
      break;
    }
    if (!response || !response.ok) {
      return {
        ok: false,
        found: false,
        lang: code,
        path: null,
        source: null,
        bytes: 0,
        sha256: null,
        format: null,
        allowDownload: true,
        networkUsed: true,
        reason: response ? `DOWNLOAD_HTTP_${response.status}` : 'DOWNLOAD_FAILED',
      };
    }
    const buf = await readResponseWithCap(response, maxBytes);
    const check = validateTraineddataBuffer(buf, { isGzip: false });
    if (!check.valid) {
      return {
        ok: false,
        found: false,
        lang: code,
        path: null,
        source: null,
        bytes: buf.length,
        sha256: null,
        format: null,
        allowDownload: true,
        networkUsed: true,
        reason: check.reason,
      };
    }
    const savedPath = writeFileAtomically(cacheDir, `${code}.traineddata`, buf);
    return {
      ok: true,
      found: true,
      lang: code,
      path: savedPath,
      source: 'downloaded',
      bytes: buf.length,
      sha256: sha256Hex(buf),
      format: 'traineddata',
      allowDownload: true,
      networkUsed: true,
      reason: null,
    };
  } catch (err) {
    const codeReason = err && err.name === 'AbortError'
      ? 'DOWNLOAD_TIMEOUT'
      : (err && typeof err.code === 'string' ? err.code : 'DOWNLOAD_FAILED');
    return {
      ok: false,
      found: false,
      lang: code,
      path: null,
      source: null,
      bytes: 0,
      sha256: null,
      format: null,
      allowDownload: true,
      networkUsed: true,
      reason: codeReason,
    };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = {
  ALLOWED_TESSDATA_LANGS,
  TESSDATA_FAST_BASE_URL,
  MAX_PACK_BYTES,
  normalizeTessdataCode,
  validateTraineddataBuffer,
  listAvailableOcrPacks,
  resolveOcrTessdataPack,
};
