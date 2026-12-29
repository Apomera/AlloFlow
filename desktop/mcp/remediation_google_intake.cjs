'use strict';

/**
 * Direct Public Google Docs / Sheets / Slides / Drive URL intake helper for AlloFlow MCP.
 * Converts public docs.google.com and drive.google.com file URLs to their official export/download
 * endpoints (.docx / .xlsx / .pptx / .pdf) with strict SSRF host & redirect validation,
 * streaming size caps, and magic-byte verification (to fail fast on private Sign-In HTML walls).
 */

const fs = require('fs');
const path = require('path');
const net = require('net');
const dns = require('dns').promises;

const MAX_GOOGLE_EXPORT_BYTES = 25 * 1024 * 1024;

function isPrivateOrReservedIp(ipRaw) {
  const ip = String(ipRaw || '').trim().replace(/^\[|\]$/g, '').split('%')[0].toLowerCase();
  if (!ip) return true;
  if (ip.startsWith('::ffff:')) {
    return isPrivateOrReservedIp(ip.slice('::ffff:'.length));
  }
  const v = net.isIP(ip);
  if (v === 4) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
    const [a, b, c] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // RFC 1918
    if (a === 192 && b === 0 && c === 0) return true; // IETF protocol
    if (a === 192 && b === 0 && c === 2) return true; // RFC 5737 TEST-NET-1
    if (a === 192 && b === 168) return true; // RFC 1918
    if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
    if (a === 198 && b === 51 && c === 100) return true; // RFC 5737 TEST-NET-2
    if (a === 203 && b === 0 && c === 113) return true; // RFC 5737 TEST-NET-3
    if (a >= 224) return true; // multicast & reserved
    return false;
  }
  if (v === 6) {
    if (ip === '::' || ip === '::1') return true;
    if (/^(?:fc|fd)[0-9a-f]{2}:/i.test(ip)) return true; // ULA fc00::/7
    if (/^fe[89ab][0-9a-f]:/i.test(ip)) return true; // link-local fe80::/10
    if (/^ff[0-9a-f]{2}:/i.test(ip)) return true; // multicast ff00::/8
    if (/^2001:db8:/i.test(ip)) return true; // documentation
    return false;
  }
  return true;
}

async function verifyHostResolvesPublic(hostname, lookupImpl) {
  const host = String(hostname || '').trim().toLowerCase();
  if (!host || !isTrustedGoogleDownloadHost(host)) {
    throw new Error(`Refusing untrusted Google download host (${host || 'empty'}).`);
  }
  if (net.isIP(host)) {
    throw new Error(`Refusing direct IP address for Google download (${host}).`);
  }
  const doLookup = typeof lookupImpl === 'function' ? lookupImpl : (h) => dns.lookup(h, { all: true, verbatim: true });
  let addrs;
  try {
    addrs = await doLookup(host);
  } catch (err) {
    throw new Error(`DNS resolution failed for ${host}: ${err && err.message ? err.message : String(err)}`);
  }
  const list = Array.isArray(addrs) ? addrs : (addrs && addrs.address ? [addrs] : []);
  if (!list.length) {
    throw new Error(`DNS resolution returned no addresses for ${host}.`);
  }
  for (const entry of list) {
    const addr = typeof entry === 'string' ? entry : (entry && entry.address);
    if (isPrivateOrReservedIp(addr)) {
      throw new Error(`Refusing Google download host ${host} resolving to non-public IP (${addr || 'unknown'}).`);
    }
  }
}

const GOOGLE_DOC_PATTERNS = [
  { kind: 'document', ext: '.docx', format: 'docx', expectedMagic: 'zip', re: /^https:\/\/docs\.google\.com\/(?:a\/[^/]+\/)?document\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{15,128})(?:\/|$|\?|#)/i },
  { kind: 'spreadsheets', ext: '.xlsx', format: 'xlsx', expectedMagic: 'zip', re: /^https:\/\/docs\.google\.com\/(?:a\/[^/]+\/)?spreadsheets\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{15,128})(?:\/|$|\?|#)/i },
  { kind: 'presentation', ext: '.pptx', format: 'pptx', expectedMagic: 'zip', re: /^https:\/\/docs\.google\.com\/(?:a\/[^/]+\/)?presentation\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{15,128})(?:\/|$|\?|#)/i },
];

const GOOGLE_DRIVE_FILE_PATTERNS = [
  /^https:\/\/drive\.google\.com\/(?:a\/[^/]+\/)?file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{15,128})(?:\/|$|\?|#)/i,
  /^https:\/\/drive\.google\.com\/(?:a\/[^/]+\/)?open\?(?:[^#]*&)?id=([a-zA-Z0-9_-]{15,128})(?:&|$|#)/i,
  /^https:\/\/drive\.google\.com\/(?:a\/[^/]+\/)?uc\?(?:[^#]*&)?id=([a-zA-Z0-9_-]{15,128})(?:&|$|#)/i,
];

function isTrustedGoogleDownloadHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  if (!h) return false;
  return (
    h === 'docs.google.com' ||
    h === 'drive.google.com' ||
    h === 'drive.usercontent.google.com' ||
    h.endsWith('.googleusercontent.com')
  );
}

function parsePublicGoogleDocUrl(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) return null;
  let parsed;
  try { parsed = new URL(input); } catch (_) { return null; }
  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  if (parsed.port && parsed.port !== '443') return null;
  const host = parsed.hostname.toLowerCase();
  if (host === 'docs.google.com') {
    for (const pat of GOOGLE_DOC_PATTERNS) {
      const m = pat.re.exec(parsed.href);
      if (m) {
        const docId = m[1];
        return {
          kind: pat.kind,
          docId,
          ext: pat.ext,
          format: pat.format,
          expectedMagic: pat.expectedMagic,
          sourceUrl: parsed.href,
          exportUrl: `https://docs.google.com/${pat.kind}/d/${docId}/export?format=${pat.format}`,
        };
      }
    }
    return null;
  }
  if (host === 'drive.google.com') {
    for (const re of GOOGLE_DRIVE_FILE_PATTERNS) {
      const m = re.exec(parsed.href);
      if (m) {
        const docId = m[1];
        return {
          kind: 'drive_file',
          docId,
          ext: '.pdf',
          format: 'auto',
          expectedMagic: 'pdf_or_zip',
          sourceUrl: parsed.href,
          exportUrl: `https://drive.google.com/uc?export=download&id=${docId}`,
        };
      }
    }
  }
  return null;
}

async function readBoundedResponseBuffer(res, maxBytes, extLabel) {
  const contentLen = res.headers && typeof res.headers.get === 'function'
    ? Number(res.headers.get('content-length') || 0)
    : 0;
  if (Number.isFinite(contentLen) && contentLen > maxBytes) {
    throw new Error(`Exported ${extLabel} exceeds max size limit (${contentLen} > ${maxBytes} bytes).`);
  }
  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const piece = Buffer.from(value);
        total += piece.length;
        if (total > maxBytes) {
          try { await reader.cancel(); } catch (_) {}
          throw new Error(`Exported ${extLabel} exceeds max size limit (${total} > ${maxBytes} bytes).`);
        }
        chunks.push(piece);
      }
    } finally {
      try { reader.releaseLock(); } catch (_) {}
    }
    return Buffer.concat(chunks, total);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > maxBytes) {
    throw new Error(`Exported ${extLabel} exceeds max size limit (${buf.length} > ${maxBytes} bytes).`);
  }
  return buf;
}

function isZipMagic(buf) {
  return buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4B
    && ((buf[2] === 0x03 && buf[3] === 0x04) || (buf[2] === 0x05 && buf[3] === 0x06) || (buf[2] === 0x07 && buf[3] === 0x08));
}

function sniffDriveExtension(buf, headers) {
  const isPdf = buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-';
  if (isPdf) return { ext: '.pdf', format: 'pdf', valid: true };
  if (isZipMagic(buf)) {
    const cdisp = headers && typeof headers.get === 'function' ? String(headers.get('content-disposition') || '') : '';
    const ctype = headers && typeof headers.get === 'function' ? String(headers.get('content-type') || '').toLowerCase() : '';
    if (/\.xlsx\b/i.test(cdisp) || ctype.includes('spreadsheetml')) return { ext: '.xlsx', format: 'xlsx', valid: true };
    if (/\.pptx\b/i.test(cdisp) || ctype.includes('presentationml')) return { ext: '.pptx', format: 'pptx', valid: true };
    if (/\.odt\b/i.test(cdisp) || ctype.includes('opendocument.text')) return { ext: '.odt', format: 'odt', valid: true };
    if (/\.docx\b/i.test(cdisp) || ctype.includes('wordprocessingml')) return { ext: '.docx', format: 'docx', valid: true };
    // Inspect ZIP header/directory markers when response headers omit file type
    const sample = buf.length <= 256 * 1024
      ? buf.toString('latin1')
      : (buf.subarray(0, 65536).toString('latin1') + '\n' + buf.subarray(buf.length - 65536).toString('latin1'));
    if (sample.includes('xl/workbook.xml')) return { ext: '.xlsx', format: 'xlsx', valid: true };
    if (sample.includes('ppt/presentation.xml')) return { ext: '.pptx', format: 'pptx', valid: true };
    if (sample.includes('application/vnd.oasis.opendocument.text')) return { ext: '.odt', format: 'odt', valid: true };
    return { ext: '.docx', format: 'docx', valid: true };
  }
  return { ext: '.pdf', format: 'unknown', valid: false };
}

const MAX_GOOGLE_REDIRECTS = 5;

async function fetchGoogleWithTrustedRedirects(startUrl, fetchImpl, timeoutMs, info, lookupImpl, skipDnsCheck) {
  let currentUrl = startUrl;
  let res = null;
  for (let hop = 0; hop <= MAX_GOOGLE_REDIRECTS; hop++) {
    let curParsed;
    try { curParsed = new URL(currentUrl); } catch (_) { curParsed = null; }
    if (!curParsed || curParsed.protocol !== 'https:' || (curParsed.port && curParsed.port !== '443') || curParsed.username || curParsed.password || !isTrustedGoogleDownloadHost(curParsed.hostname)) {
      throw new Error(`Refusing unexpected Google download URL (${curParsed ? curParsed.hostname : 'invalid URL'}).`);
    }
    if (!skipDnsCheck) {
      await verifyHostResolvesPublic(curParsed.hostname, lookupImpl);
    }
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(new Error(`Google export timed out after ${timeoutMs}ms`)), timeoutMs) : null;
    if (timer && typeof timer.unref === 'function') timer.unref();
    try {
      res = await fetchImpl(currentUrl, {
        redirect: 'manual',
        credentials: 'omit',
        signal: ctrl ? ctrl.signal : undefined,
        headers: { 'User-Agent': 'AlloFlow-MCP-Intake/1.0' },
      });
    } finally {
      if (timer) clearTimeout(timer);
    }
    if (res && res.status >= 300 && res.status < 400) {
      const loc = res.headers && typeof res.headers.get === 'function' ? String(res.headers.get('location') || '').trim() : '';
      if (!loc) throw new Error(`Google export returned redirect (HTTP ${res.status}) with no Location header.`);
      let nextParsed;
      try { nextParsed = new URL(loc, currentUrl); } catch (_) { nextParsed = null; }
      if (!nextParsed || nextParsed.protocol !== 'https:' || (nextParsed.port && nextParsed.port !== '443') || nextParsed.username || nextParsed.password || !isTrustedGoogleDownloadHost(nextParsed.hostname)) {
        throw new Error(`Refusing unexpected redirect outside trusted Google download hosts (${nextParsed ? nextParsed.hostname : 'invalid URL'}).`);
      }
      if (hop === MAX_GOOGLE_REDIRECTS) {
        throw new Error(`Google export exceeded maximum redirect limit (${MAX_GOOGLE_REDIRECTS}).`);
      }
      if (res.body && typeof res.body.cancel === 'function') {
        try { await res.body.cancel(); } catch (_) {}
      }
      currentUrl = nextParsed.href;
      continue;
    }
    break;
  }
  if (!res || !res.ok) {
    throw new Error(`Google export failed (HTTP ${res ? res.status : 0}) for ${info.kind} ${info.docId}. Verify link sharing is set to "Anyone with the link can view".`);
  }
  // Guard against unexpected redirects reported via res.url (e.g. custom fetchImpl).
  if (typeof res.url === 'string' && res.url.trim()) {
    let finalParsed;
    try { finalParsed = new URL(res.url); } catch (_) { finalParsed = null; }
    if (!finalParsed || finalParsed.protocol !== 'https:' || (finalParsed.port && finalParsed.port !== '443') || finalParsed.username || finalParsed.password || !isTrustedGoogleDownloadHost(finalParsed.hostname)) {
      throw new Error(`Refusing unexpected redirect outside trusted Google download hosts (${finalParsed ? finalParsed.hostname : 'invalid URL'}).`);
    }
  }
  return res;
}

function looksLikeDriveVirusScanInterstitial(buf) {
  const sample = buf.subarray(0, Math.min(buf.length, 4096)).toString('utf8').toLowerCase();
  if (!sample.includes('<html') && !sample.includes('<!doctype html')) return false;
  if (sample.includes('accounts.google.com/servicelogin')) return false;
  return (
    sample.includes('virus scan warning') ||
    sample.includes('uc-download-link') ||
    sample.includes('confirm=t') ||
    sample.includes('download anyway') ||
    sample.includes('drive.usercontent.google.com/download')
  );
}

function writeBufferAtomicNoFollow(filePath, buf) {
  const crypto = require('node:crypto');
  const absTarget = path.resolve(filePath);
  const dir = path.dirname(absTarget);
  fs.mkdirSync(dir, { recursive: true });
  const dirReal = fs.realpathSync(dir);
  const targetRealPath = path.join(dirReal, path.basename(absTarget));
  if (fs.existsSync(targetRealPath)) {
    const existing = fs.lstatSync(targetRealPath);
    if (existing.isSymbolicLink() || !existing.isFile()) {
      throw new Error('Refusing to overwrite symlink or non-regular file: ' + targetRealPath);
    }
  }
  const tmpPath = path.join(dirReal, `.${path.basename(absTarget)}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`);
  let renamed = false;
  try {
    const fd = fs.openSync(tmpPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    try {
      let off = 0;
      while (off < buf.length) {
        const n = fs.writeSync(fd, buf, off, buf.length - off);
        if (n <= 0) throw new Error('Short write while saving Google Drive export');
        off += n;
      }
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(tmpPath, targetRealPath);
    renamed = true;
  } finally {
    if (!renamed) {
      try { fs.unlinkSync(tmpPath); } catch (_) {}
    }
  }
  return absTarget;
}

async function fetchPublicGoogleDocToFile(rawUrl, destDir, opts = {}) {
  const info = parsePublicGoogleDocUrl(rawUrl);
  if (!info) {
    throw new Error('Unsupported URL. Provide a public https://docs.google.com/(document|spreadsheets|presentation)/d/<ID> or https://drive.google.com/file/d/<ID> URL.');
  }
  const hasCustomFetch = typeof opts.fetchImpl === 'function';
  const fetchImpl = hasCustomFetch ? opts.fetchImpl : fetch;
  const lookupImpl = typeof opts.lookupImpl === 'function' ? opts.lookupImpl : null;
  // When a test injects a custom fetchImpl without a custom lookupImpl, avoid live network DNS queries.
  const skipDnsCheck = hasCustomFetch && !lookupImpl && opts.enforceDnsWithCustomFetch !== true;
  const maxBytes = Number.isFinite(opts.maxBytes) ? Math.max(1024, opts.maxBytes) : MAX_GOOGLE_EXPORT_BYTES;
  const timeoutMs = Number.isFinite(opts.timeoutMs) ? Math.max(1000, opts.timeoutMs) : 30000;

  let res = await fetchGoogleWithTrustedRedirects(info.exportUrl, fetchImpl, timeoutMs, info, lookupImpl, skipDnsCheck);
  let buf = await readBoundedResponseBuffer(res, maxBytes, info.ext);

  let finalExt = info.ext;
  let finalFormat = info.format;
  let magicValid = false;
  const validateMagic = (candidateBuf, candidateHeaders) => {
    if (info.expectedMagic === 'zip') {
      return { valid: isZipMagic(candidateBuf), ext: info.ext, format: info.format };
    }
    return sniffDriveExtension(candidateBuf, candidateHeaders);
  };
  let check = validateMagic(buf, res.headers);
  magicValid = check.valid;
  finalExt = check.ext;
  finalFormat = check.format;

  // Large public Drive files can return an HTML virus-scan confirmation page on /uc;
  // retry once against drive.usercontent.google.com/download with confirm=t.
  if (!magicValid && info.kind === 'drive_file' && looksLikeDriveVirusScanInterstitial(buf)) {
    const confirmUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(info.docId)}&export=download&confirm=t`;
    res = await fetchGoogleWithTrustedRedirects(confirmUrl, fetchImpl, timeoutMs, info, lookupImpl, skipDnsCheck);
    buf = await readBoundedResponseBuffer(res, maxBytes, info.ext);
    check = validateMagic(buf, res.headers);
    magicValid = check.valid;
    finalExt = check.ext;
    finalFormat = check.format;
  }

  if (!magicValid) {
    const head = buf.subarray(0, 260).toString('utf8').toLowerCase();
    const looksHtml = head.includes('<!doctype html') || head.includes('<html') || head.includes('accounts.google.com');
    throw new Error(
      looksHtml
        ? `Google ${info.kind} ${info.docId} is not publicly downloadable (Google returned an HTML sign-in/error page). Set sharing to "Anyone with the link can view".`
        : `Google ${info.kind} ${info.docId} export did not return a valid ${finalExt} document.`
    );
  }
  fs.mkdirSync(destDir, { recursive: true });
  const rawStem = path.basename(String(opts.fileStem || `google_${info.kind}_${info.docId.slice(0, 12)}`));
  let baseName = rawStem.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '') || `google_${info.kind}`;
  if (/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(baseName)) {
    baseName = '_' + baseName;
  }
  if (baseName.toLowerCase().endsWith(finalExt.toLowerCase()) && baseName.length > finalExt.length) {
    baseName = baseName.slice(0, -finalExt.length);
  }
  const filePath = path.join(destDir, baseName + finalExt);
  writeBufferAtomicNoFollow(filePath, buf);
  return {
    ...info,
    ext: finalExt,
    format: finalFormat,
    filePath,
    bytes: buf.length,
  };
}

module.exports = {
  MAX_GOOGLE_EXPORT_BYTES,
  isPrivateOrReservedIp,
  isTrustedGoogleDownloadHost,
  verifyHostResolvesPublic,
  parsePublicGoogleDocUrl,
  fetchPublicGoogleDocToFile,
};
