'use strict';

/**
 * Direct Public Google Docs / Sheets / Slides / Drive URL intake helper for AlloFlow MCP.
 * Converts public docs.google.com and drive.google.com file URLs to their official export/download
 * endpoints (.docx / .xlsx / .pptx / .pdf) with strict SSRF host & redirect validation,
 * streaming size caps, and magic-byte verification (to fail fast on private Sign-In HTML walls).
 */

const fs = require('fs');
const path = require('path');

const MAX_GOOGLE_EXPORT_BYTES = 25 * 1024 * 1024;

const GOOGLE_DOC_PATTERNS = [
  { kind: 'document', ext: '.docx', format: 'docx', expectedMagic: 'zip', re: /^https:\/\/docs\.google\.com\/document\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{15,128})(?:\/|$|\?|#)/i },
  { kind: 'spreadsheets', ext: '.xlsx', format: 'xlsx', expectedMagic: 'zip', re: /^https:\/\/docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{15,128})(?:\/|$|\?|#)/i },
  { kind: 'presentation', ext: '.pptx', format: 'pptx', expectedMagic: 'zip', re: /^https:\/\/docs\.google\.com\/presentation\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{15,128})(?:\/|$|\?|#)/i },
];

const GOOGLE_DRIVE_FILE_PATTERNS = [
  /^https:\/\/drive\.google\.com\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{15,128})(?:\/|$|\?|#)/i,
  /^https:\/\/drive\.google\.com\/open\?(?:[^#]*&)?id=([a-zA-Z0-9_-]{15,128})(?:&|$|#)/i,
  /^https:\/\/drive\.google\.com\/uc\?(?:[^#]*&)?id=([a-zA-Z0-9_-]{15,128})(?:&|$|#)/i,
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

function sniffDriveExtension(buf, headers) {
  const isPdf = buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-';
  if (isPdf) return { ext: '.pdf', format: 'pdf', valid: true };
  const isZip = buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4B;
  if (isZip) {
    const cdisp = headers && typeof headers.get === 'function' ? String(headers.get('content-disposition') || '') : '';
    const ctype = headers && typeof headers.get === 'function' ? String(headers.get('content-type') || '').toLowerCase() : '';
    if (/\.xlsx\b/i.test(cdisp) || ctype.includes('spreadsheetml')) return { ext: '.xlsx', format: 'xlsx', valid: true };
    if (/\.pptx\b/i.test(cdisp) || ctype.includes('presentationml')) return { ext: '.pptx', format: 'pptx', valid: true };
    return { ext: '.docx', format: 'docx', valid: true };
  }
  return { ext: '.pdf', format: 'unknown', valid: false };
}

async function fetchPublicGoogleDocToFile(rawUrl, destDir, opts = {}) {
  const info = parsePublicGoogleDocUrl(rawUrl);
  if (!info) {
    throw new Error('Unsupported URL. Provide a public https://docs.google.com/(document|spreadsheets|presentation)/d/<ID> or https://drive.google.com/file/d/<ID> URL.');
  }
  const fetchImpl = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
  const maxBytes = Number.isFinite(opts.maxBytes) ? Math.max(1024, opts.maxBytes) : MAX_GOOGLE_EXPORT_BYTES;
  const timeoutMs = Number.isFinite(opts.timeoutMs) ? Math.max(1000, opts.timeoutMs) : 30000;

  const res = await fetchImpl(info.exportUrl, {
    redirect: 'follow',
    credentials: 'omit',
    signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? AbortSignal.timeout(timeoutMs)
      : undefined,
    headers: { 'User-Agent': 'AlloFlow-MCP-Intake/1.0' },
  });
  if (!res || !res.ok) {
    throw new Error(`Google export failed (HTTP ${res ? res.status : 0}) for ${info.kind} ${info.docId}. Verify link sharing is set to "Anyone with the link can view".`);
  }
  // Guard against unexpected redirects to non-Google hosts.
  if (typeof res.url === 'string' && res.url.trim()) {
    let finalParsed;
    try { finalParsed = new URL(res.url); } catch (_) { finalParsed = null; }
    if (!finalParsed || finalParsed.protocol !== 'https:' || !isTrustedGoogleDownloadHost(finalParsed.hostname)) {
      throw new Error(`Refusing unexpected redirect outside trusted Google download hosts (${finalParsed ? finalParsed.hostname : 'invalid URL'}).`);
    }
  }
  const buf = await readBoundedResponseBuffer(res, maxBytes, info.ext);

  let finalExt = info.ext;
  let finalFormat = info.format;
  let magicValid = false;
  if (info.expectedMagic === 'zip') {
    // OOXML (.docx, .xlsx, .pptx) files are ZIP archives starting with PK\x03\x04.
    magicValid = buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4B;
  } else {
    const sniffed = sniffDriveExtension(buf, res.headers);
    magicValid = sniffed.valid;
    finalExt = sniffed.ext;
    finalFormat = sniffed.format;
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
  const baseName = rawStem.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '') || `google_${info.kind}`;
  const filePath = path.join(destDir, baseName + finalExt);
  fs.writeFileSync(filePath, buf);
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
  isTrustedGoogleDownloadHost,
  parsePublicGoogleDocUrl,
  fetchPublicGoogleDocToFile,
};
