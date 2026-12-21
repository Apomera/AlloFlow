'use strict';

/**
 * AlloFlow — Bar 2 CMS Integration & Round-Trip Adapters.
 *
 * Zero external npm dependencies, zero Chromium, zero automatic network calls.
 * Designed for non-technical schools, municipalities, and nonprofits:
 *   - planFinalsiteSync(options):        Finalsite Resource Manager CSV matcher,
 *                                        duplicate-URL collision disambiguator,
 *                                        HTTPS/SSRF validator, formula-safe CSV plan.
 *   - planWordPressSync(options):        WordPress REST media/post rewrite planner
 *                                        (dry-run default, preserves alt text, flags
 *                                        stale media, fail-closed on --apply).
 *   - planStaticHubDeploy(options):      Squarespace / Cloudflare Pages static hub
 *                                        planner (_redirects, slug map, 25 MiB cap,
 *                                        draftMode noindex/nofollow + robots.txt).
 *   - normalizeDriveIntakeItem(url,opt): Safe Google Docs/Sheets/Slides/Drive share
 *                                        URL normalizer & provenance stamper
 *                                        (allow-listed hosts/IDs only, zero scraping).
 *
 * Honesty contract: Automated checks and sync plans are advisory only and never
 * certify legal WCAG, Section 508, EN 301 549, PDF/UA, or ADA Title II conformance.
 */

const crypto = require('node:crypto');
const net = require('node:net');
const path = require('node:path');

let ADVISORY_DISCLAIMER = 'Automated pre-screen generated on-device by AlloFlow MCP. Advisory only — does not certify legal WCAG, Section 508, EN 301 549, PDF/UA, or ADA Title II conformance. Human assistive-technology review is required.';
try {
  const compliance = require('./remediation_compliance_exports.cjs');
  if (compliance && typeof compliance.ADVISORY_DISCLAIMER === 'string' && compliance.ADVISORY_DISCLAIMER.trim()) {
    ADVISORY_DISCLAIMER = compliance.ADVISORY_DISCLAIMER;
  }
} catch (_) {
  // Standalone fallback disclaimer remains active.
}

let parsePublicGoogleDocUrl = null;
try {
  const googleIntake = require('./remediation_google_intake.cjs');
  if (googleIntake && typeof googleIntake.parsePublicGoogleDocUrl === 'function') {
    parsePublicGoogleDocUrl = googleIntake.parsePublicGoogleDocUrl;
  }
} catch (_) {
  // Built-in strict allow-list parser below remains active.
}

const SCHEMA_VERSION = 'alloflow.cms_adapters.v1';
const CLOUDFLARE_MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MiB = 26,214,400 bytes
const FORBIDDEN_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const BLOCKED_QUALITY_GATES = new Set(['REQUIRES_RE_EXTRACTION', 'OCR_PENDING', 'REJECTED']);

const ALLOWED_DRIVE_HOSTS = Object.freeze(['docs.google.com', 'drive.google.com']);
const DRIVE_ID_RE = /^[A-Za-z0-9_-]{15,128}$/;

const DOC_KIND_KEYWORDS = Object.freeze([
  { kind: 'agenda', re: /\b(?:agenda|order\s+of\s+business)\b/i },
  { kind: 'packet', re: /\b(?:packet|board\s+packet|materials|backup)\b/i },
  { kind: 'minutes', re: /\b(?:minutes|summary\s+notes)\b/i },
  { kind: 'addendum', re: /\b(?:addendum|supplement|amended|revised)\b/i },
  { kind: 'policy', re: /\b(?:policy|procedure|bylaw)\b/i },
  { kind: 'budget', re: /\b(?:budget|financial|appropriation)\b/i },
  { kind: 'notice', re: /\b(?:notice|posting|announcement)\b/i },
]);

const MIME_BY_EXT = Object.freeze({
  '.pdf': 'application/pdf',
  '.html': 'text/html',
  '.htm': 'text/html',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.epub': 'application/epub+zip',
  '.brf': 'text/plain',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.csv': 'text/csv',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
});

function hasControlChars(str) {
  return /[\x00-\x1f\x7f]/.test(str);
}

function sanitizeText(val, maxLen = 500) {
  const s = String(val == null ? '' : val).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function sanitizeHeaderToken(val, maxLen = 120) {
  return String(val == null ? '' : val).replace(/[\r\n\x00-\x1f\x7f"]/g, '_').trim().slice(0, maxLen);
}

function csvEscape(value) {
  const raw = String(value == null ? '' : value);
  const dangerous = /^\s*[=+\-@\t\r]/.test(raw);
  let normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (dangerous) normalized = `'${normalized}`;
  return `"${normalized.replace(/"/g, '""')}"`;
}

function toFormulaSafeCsv(headers, rows) {
  const lines = [headers.map(csvEscape).join(',')];
  for (const row of rows) {
    lines.push(headers.map((h) => csvEscape(row[h])).join(','));
  }
  return lines.join('\r\n') + '\r\n';
}

function parseCsvMatrix(csvText) {
  const input = String(csvText == null ? '' : csvText).replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      if (field.length === 0) {
        inQuotes = true;
      } else {
        field += ch;
      }
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      if (input[i + 1] === '\n') i += 1;
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (inQuotes) {
    throw new Error('Malformed CSV: unclosed double-quoted field.');
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0].trim() === ''));
}

function parseCsv(csvText) {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length === 0) return { headers: [], rows: [] };
  const headers = matrix[0].map((h) => String(h == null ? '' : h).trim());
  const rows = [];
  for (let r = 1; r < matrix.length; r += 1) {
    const cells = matrix[r];
    const obj = {};
    for (let c = 0; c < headers.length; c += 1) {
      const key = headers[c];
      if (!key || FORBIDDEN_OBJECT_KEYS.has(key)) continue;
      obj[key] = cells[c] === undefined ? '' : cells[c];
    }
    rows.push(obj);
  }
  return { headers, rows };
}

function buildNormalizedFieldGetter(row) {
  const lookup = new Map();
  if (row && typeof row === 'object') {
    for (const [k, v] of Object.entries(row)) {
      if (FORBIDDEN_OBJECT_KEYS.has(k)) continue;
      const norm = k.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (norm && !lookup.has(norm)) lookup.set(norm, v);
    }
  }
  return (...aliases) => {
    for (const alias of aliases) {
      const norm = String(alias).toLowerCase().replace(/[^a-z0-9]/g, '');
      if (lookup.has(norm)) {
        const val = lookup.get(norm);
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          return String(val).trim();
        }
      }
    }
    return '';
  };
}

function parseIpv4Octets(ip) {
  const parts = String(ip).split('.');
  if (parts.length !== 4) return null;
  const nums = [];
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const n = Number(p);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    nums.push(n);
  }
  return nums;
}

function isPrivateOrReservedIpv4Octets(o) {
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

function expandIpv6Groups(rawIp) {
  const ip = String(rawIp).toLowerCase();
  if (ip.includes('%')) return null; // Reject zone identifiers
  let working = ip;
  const lastColon = working.lastIndexOf(':');
  if (lastColon !== -1 && working.slice(lastColon + 1).includes('.')) {
    const v4 = parseIpv4Octets(working.slice(lastColon + 1));
    if (!v4) return null;
    const g1 = ((v4[0] << 8) | v4[1]).toString(16);
    const g2 = ((v4[2] << 8) | v4[3]).toString(16);
    working = `${working.slice(0, lastColon + 1)}${g1}:${g2}`;
  }

  const halves = working.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - (left.length + right.length);
  if (halves.length === 1 ? missing !== 0 : missing < 1) return null;
  const full = halves.length === 2
    ? [...left, ...Array(missing).fill('0'), ...right]
    : left;
  if (full.length !== 8) return null;
  const nums = [];
  for (const grp of full) {
    if (!/^[0-9a-f]{1,4}$/.test(grp)) return null;
    nums.push(parseInt(grp, 16));
  }
  return nums;
}

function isPrivateOrReservedIp(rawHost) {
  const host = String(rawHost || '').replace(/^\[|\]$/g, '').toLowerCase();
  if (host.includes('%')) return true;

  const ipVersion = net.isIP(host);
  if (ipVersion === 4) {
    const octets = parseIpv4Octets(host);
    return !octets || isPrivateOrReservedIpv4Octets(octets);
  }
  if (ipVersion === 6) {
    const g = expandIpv6Groups(host);
    if (!g) return true;
    const allZero = g.every((n) => n === 0);
    if (allZero) return true; // ::
    const isLoopback = g.slice(0, 7).every((n) => n === 0) && g[7] === 1;
    if (isLoopback) return true; // ::1
    if ((g[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 (ULA)
    if ((g[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 (link-local)
    if ((g[0] & 0xffc0) === 0xfec0) return true; // fec0::/10 (deprecated site-local)
    if ((g[0] & 0xff00) === 0xff00) return true; // ff00::/8 (multicast)
    // IPv4-mapped ::ffff:0:0/96, IPv4-compatible ::/96, or IPv4-translated ::ffff:0:0:0/96
    const isV4Mapped = g.slice(0, 5).every((n) => n === 0) && g[5] === 0xffff;
    const isV4Compat = g.slice(0, 6).every((n) => n === 0);
    const isV4Translated = g.slice(0, 4).every((n) => n === 0) && g[4] === 0xffff && g[5] === 0;
    if (isV4Mapped || isV4Compat || isV4Translated) {
      const octets = [g[6] >> 8, g[6] & 0xff, g[7] >> 8, g[7] & 0xff];
      return isPrivateOrReservedIpv4Octets(octets);
    }
    // NAT64 local-use 64:ff9b:1::/48
    if (g[0] === 0x0064 && g[1] === 0xff9b && g[2] === 0x0001) return true;
    // NAT64 64:ff9b::/96
    if (g[0] === 0x0064 && g[1] === 0xff9b && g.slice(2, 6).every((n) => n === 0)) {
      const octets = [g[6] >> 8, g[6] & 0xff, g[7] >> 8, g[7] & 0xff];
      return isPrivateOrReservedIpv4Octets(octets);
    }
    return false;
  }
  return false;
}

function isInternalHostname(bareHost) {
  if (!bareHost) return true;
  if (bareHost === 'localhost' || bareHost.endsWith('.localhost')) return true;
  if (bareHost.endsWith('.local') || bareHost.endsWith('.internal') || bareHost.endsWith('.home.arpa')) return true;
  if (bareHost === 'metadata' || bareHost === 'metadata.google.internal') return true;
  if (/^0x[0-9a-f]+$/i.test(bareHost) || /^\d+$/.test(bareHost)) return true;
  if (!bareHost.includes('.') && net.isIP(bareHost) === 0) return true; // Dotless single-label internal host
  return false;
}

function hostMatchesAllowList(bareHost, allowedHosts) {
  if (!Array.isArray(allowedHosts) || allowedHosts.length === 0) return true;
  for (const rawPattern of allowedHosts) {
    const pattern = String(rawPattern || '').trim().toLowerCase().replace(/\.+$/, '');
    if (!pattern) continue;
    if (pattern.startsWith('*.')) {
      const suffix = pattern.slice(2);
      if (suffix && (bareHost === suffix || bareHost.endsWith(`.${suffix}`))) return true;
    } else if (bareHost === pattern) {
      return true;
    }
  }
  return false;
}

function validateHttpsPublicUrl(rawUrl, opts = {}) {
  if (typeof rawUrl !== 'string') {
    return { valid: false, reason: 'INVALID_URL', message: 'URL must be a non-empty string.' };
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || hasControlChars(trimmed) || /\s/.test(trimmed)) {
    return { valid: false, reason: 'INVALID_URL', message: 'URL is empty or contains whitespace/control characters.' };
  }
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch (_) {
    return { valid: false, reason: 'INVALID_URL', message: 'URL could not be parsed.' };
  }

  const proto = parsed.protocol.toLowerCase();
  if (proto === 'file:' || proto === 'javascript:' || proto === 'vbscript:' || proto === 'data:') {
    return { valid: false, reason: 'FORBIDDEN_PROTOCOL', message: `Forbidden protocol "${proto}" rejected.` };
  }
  if (proto !== 'https:') {
    return { valid: false, reason: 'NON_HTTPS_PROTOCOL', message: `Only https:// URLs are allowed (got "${proto}").` };
  }
  if (parsed.username || parsed.password) {
    return { valid: false, reason: 'CREDENTIALS_IN_URL', message: 'Embedded credentials in URLs are forbidden.' };
  }
  if (parsed.port && parsed.port !== '443') {
    return { valid: false, reason: 'DISALLOWED_PORT', message: `Non-443 port "${parsed.port}" is rejected.` };
  }

  const rawHost = parsed.hostname.toLowerCase();
  const bareHost = rawHost.replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (!bareHost) {
    return { valid: false, reason: 'INVALID_URL', message: 'URL hostname is missing.' };
  }
  if (rawHost.includes('%')) {
    return { valid: false, reason: 'PRIVATE_OR_LOOPBACK_HOST', message: 'IPv6 zone identifiers are rejected.' };
  }
  if (isInternalHostname(bareHost)) {
    return { valid: false, reason: 'PRIVATE_OR_LOOPBACK_HOST', message: `Internal or loopback host "${bareHost}" rejected.` };
  }
  if (isPrivateOrReservedIp(bareHost)) {
    return { valid: false, reason: 'PRIVATE_OR_LOOPBACK_HOST', message: `Private, loopback, or reserved IP "${bareHost}" rejected.` };
  }
  if (!hostMatchesAllowList(bareHost, opts.allowedHosts)) {
    return { valid: false, reason: 'HOST_NOT_ALLOWLISTED', message: `Host "${bareHost}" is not in allowedHosts.` };
  }

  // Canonical key ignores fragment so #page=2 links still detect URL collisions accurately.
  const canonicalUrl = `https://${rawHost}${parsed.pathname}${parsed.search}`;
  return {
    valid: true,
    url: parsed.href,
    canonicalUrl,
    host: bareHost,
    pathname: parsed.pathname,
    search: parsed.search,
  };
}

function sanitizeSlug(input, fallback = 'document') {
  const cleaned = String(input == null ? '' : input)
    .toLowerCase()
    .replace(/\.[^./\\]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 90);
  if (!cleaned || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(cleaned)) {
    return fallback;
  }
  return cleaned;
}

function inferDocKind(text) {
  const s = String(text || '');
  for (const item of DOC_KIND_KEYWORDS) {
    if (item.re.test(s)) return item.kind;
  }
  return 'general';
}

function formatBytesLabel(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n < 0) return 'unknown size';
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MiB`;
  if (n >= 1024) return `${(n / 1024).toFixed(1)} KiB`;
  return `${n} B`;
}

function parseByteCount(val) {
  if (val === '' || val === null || val === undefined) return null;
  const n = Number(String(val).replace(/,/g, '').trim());
  return Number.isFinite(n) && n >= 0 ? Math.trunc(n) : null;
}

function isApprovedRow(publishReady, qualityGate) {
  const pr = String(publishReady || '').trim().toUpperCase();
  const qg = String(qualityGate || '').trim().toUpperCase();
  if (pr === 'YES' || pr === 'TRUE' || pr === '1') {
    return !BLOCKED_QUALITY_GATES.has(qg);
  }
  return qg === 'APPROVED_FOR_PUBLISH';
}

function normalizeFinalsiteManifestRows(input) {
  const rawRows = Array.isArray(input)
    ? input
    : (typeof input === 'string' && input.trim() ? parseCsv(input).rows : []);
  return rawRows.map((row, idx) => {
    const get = buildNormalizedFieldGetter(row);
    const id = get('ID', 'DocID', 'doc_id') || `row-${idx + 1}`;
    const title = get('Title', 'DocumentTitle', 'Name');
    const sourceUrl = get('SourceURL', 'OriginalURL', 'OriginalUrl', 'original_url', 'URL', 'Url');
    const targetUrl = get('TargetURL', 'RemediatedURL', 'remediated_url', 'NewURL');
    const sourceRelPath = get('SourceRelativePath', 'source_rel_path', 'SourcePath', 'FileName', 'filename');
    const targetSlug = get('TargetSlug', 'target_slug', 'Slug', 'slug');
    const bytes = parseByteCount(get('Bytes', 'FileSize', 'SizeBytes', 'size_bytes'));
    const sha256 = get('SHA256', 'sha256', 'Hash');
    const publishReady = get('PublishReady', 'publish_ready');
    const qualityGate = get('QualityGate', 'quality_gate');
    const triageTier = get('TriageTier', 'triage_tier');
    return {
      index: idx,
      id,
      title: title || path.basename(sourceRelPath || id),
      sourceUrl,
      targetUrl,
      sourceRelPath,
      targetSlug,
      bytes,
      sha256,
      publishReady,
      qualityGate,
      triageTier,
    };
  });
}

function normalizeFinalsiteExportRows(input) {
  const rawRows = Array.isArray(input)
    ? input
    : (typeof input === 'string' && input.trim() ? parseCsv(input).rows : []);
  return rawRows.map((row, idx) => {
    const get = buildNormalizedFieldGetter(row);
    const resourceId = get('ResourceID', 'resource_id', 'ID', 'UUID', 'uuid') || `fs-${idx + 1}`;
    const title = get('Title', 'Name', 'ResourceTitle');
    const url = get('URL', 'ResourceURL', 'PublicURL', 'Href', 'SourceURL', 'Link');
    const fileName = get('FileName', 'filename', 'File');
    const bytes = parseByteCount(get('Bytes', 'FileSize', 'Size', 'size_bytes'));
    const folder = get('Folder', 'Collection', 'Category', 'Path');
    return {
      index: idx,
      resourceId,
      title: title || fileName || resourceId,
      url,
      fileName,
      bytes,
      folder,
    };
  });
}

function buildDisambiguationHints(candidates, kindLabel) {
  const validSizes = candidates.map((c) => c.bytes).filter((b) => typeof b === 'number' && Number.isFinite(b));
  const maxBytes = validSizes.length ? Math.max(...validSizes) : null;
  const minBytes = validSizes.length ? Math.min(...validSizes) : null;
  const usedSlugs = new Set();

  return candidates.map((c, idx) => {
    const docKind = inferDocKind(`${c.title} ${c.sourceRelPath || c.fileName || ''} ${c.targetSlug || ''}`);
    const baseSlug = sanitizeSlug(c.targetSlug || c.title || c.fileName || c.id || c.resourceId, `item-${idx + 1}`);
    const kindTag = docKind !== 'general' && !baseSlug.includes(docKind) ? `-${docKind}` : '';
    const sizeTag = typeof c.bytes === 'number' ? `-${c.bytes}b` : '';
    const hashTag = c.sha256 ? `-${String(c.sha256).slice(0, 8).toLowerCase()}` : `-r${idx + 1}`;
    let suggestedSlug = `${baseSlug}${kindTag}${hashTag}`;
    if (usedSlugs.has(suggestedSlug)) suggestedSlug = `${baseSlug}${kindTag}${sizeTag}-${idx + 1}`;
    usedSlugs.add(suggestedSlug);

    let sizeRank = 'size_unavailable';
    if (typeof c.bytes === 'number' && maxBytes !== null && minBytes !== null && maxBytes !== minBytes) {
      sizeRank = c.bytes === maxBytes ? 'largest_in_group' : (c.bytes === minBytes ? 'smallest_in_group' : 'middle_size');
    } else if (typeof c.bytes === 'number') {
      sizeRank = 'size_recorded';
    }

    const hintParts = [
      `side=${kindLabel}`,
      `kind=${docKind}`,
      `size=${formatBytesLabel(c.bytes)} (${sizeRank})`,
      `suggestedSlug=${suggestedSlug}`,
    ];
    if (c.sha256) hintParts.push(`sha8=${String(c.sha256).slice(0, 8).toLowerCase()}`);
    return {
      side: kindLabel,
      id: c.id || c.resourceId,
      title: c.title,
      inferredKind: docKind,
      bytes: c.bytes,
      sizeRank,
      sha256Prefix: c.sha256 ? String(c.sha256).slice(0, 8).toLowerCase() : null,
      suggestedSlug,
      hintText: hintParts.join('; '),
    };
  });
}

function hasFinalsiteCredentials(env) {
  const e = env && typeof env === 'object' ? env : process.env;
  return Boolean(String(e.FINALSITE_BASE_URL || '').trim() && String(e.FINALSITE_API_KEY || '').trim());
}

/**
 * Finalsite Resource Manager adapter (dry-run / fail-closed).
 */
function planFinalsiteSync(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const env = opts.env && typeof opts.env === 'object' ? opts.env : process.env;
  const apply = Boolean(opts.apply);
  const allowedHosts = Array.isArray(opts.allowedHosts) ? opts.allowedHosts : [];
  const nowIso = opts.nowIso || new Date().toISOString();

  if (apply) {
    if (!hasFinalsiteCredentials(env)) {
      const err = new Error('Refusing Finalsite --apply: missing FINALSITE_BASE_URL and/or FINALSITE_API_KEY environment credentials.');
      err.code = 'MISSING_FINALSITE_CREDENTIALS';
      throw err;
    }
    const err = new Error('Finalsite live HTTP write is not enabled in this offline planner; use dry-run plan CSV for Resource Manager upload.');
    err.code = 'FINALSITE_APPLY_NOT_ENABLED';
    throw err;
  }

  let validatedBaseUrl = null;
  if (opts.remediatedBaseUrl) {
    const baseCheck = validateHttpsPublicUrl(opts.remediatedBaseUrl, { allowedHosts });
    if (!baseCheck.valid) {
      const err = new Error(`Invalid remediatedBaseUrl: ${baseCheck.message}`);
      err.code = baseCheck.reason;
      throw err;
    }
    validatedBaseUrl = baseCheck.url.replace(/\/+$/, '');
  }

  const manifestRows = normalizeFinalsiteManifestRows(opts.manifestRows || opts.manifestCsv || '');
  const finalsiteRows = normalizeFinalsiteExportRows(opts.finalsiteRows || opts.finalsiteCsv || '');

  const rejectedUrls = [];
  const manifestByUrl = new Map();
  const finalsiteByUrl = new Map();
  const manifestValidation = new Map();

  for (const row of manifestRows) {
    if (!row.sourceUrl) {
      manifestValidation.set(row.index, { valid: false, reason: 'MISSING_SOURCE_URL', message: 'Manifest row has no SourceURL.' });
      continue;
    }
    const check = validateHttpsPublicUrl(row.sourceUrl, { allowedHosts });
    manifestValidation.set(row.index, check);
    if (!check.valid) {
      rejectedUrls.push({ side: 'manifest', id: row.id, url: row.sourceUrl, reason: check.reason, message: check.message });
      continue;
    }
    if (!manifestByUrl.has(check.canonicalUrl)) manifestByUrl.set(check.canonicalUrl, []);
    manifestByUrl.get(check.canonicalUrl).push(row);
  }

  for (const row of finalsiteRows) {
    if (!row.url) {
      rejectedUrls.push({ side: 'finalsite', id: row.resourceId, url: '', reason: 'MISSING_RESOURCE_URL', message: 'Finalsite row has no URL.' });
      continue;
    }
    const check = validateHttpsPublicUrl(row.url, { allowedHosts });
    if (!check.valid) {
      rejectedUrls.push({ side: 'finalsite', id: row.resourceId, url: row.url, reason: check.reason, message: check.message });
      continue;
    }
    if (!finalsiteByUrl.has(check.canonicalUrl)) finalsiteByUrl.set(check.canonicalUrl, []);
    finalsiteByUrl.get(check.canonicalUrl).push({ ...row, canonicalUrl: check.canonicalUrl });
  }

  const actions = [];
  const duplicateConflicts = [];
  const matchedFinalsiteKeys = new Set();

  const seenConflictKeys = new Set();
  for (const [canonicalUrl, mGroup] of manifestByUrl.entries()) {
    const fGroup = finalsiteByUrl.get(canonicalUrl) || [];
    if (mGroup.length > 1 || fGroup.length > 1) {
      seenConflictKeys.add(canonicalUrl);
      if (fGroup.length > 0) matchedFinalsiteKeys.add(canonicalUrl);
      const reason = mGroup.length > 1 && fGroup.length > 1
        ? 'both_sides_duplicate_url'
        : (mGroup.length > 1 ? 'multiple_manifest_items_share_source_url' : 'multiple_finalsite_resources_share_url');
      const mHints = buildDisambiguationHints(mGroup, 'manifest');
      const fHints = buildDisambiguationHints(fGroup, 'finalsite');
      duplicateConflicts.push({
        conflictGroupKey: canonicalUrl,
        reason,
        manifestCount: mGroup.length,
        finalsiteCount: fGroup.length,
        requiresHumanDisambiguation: true,
        disambiguationHints: [...mHints, ...fHints],
      });
    }
  }

  // Also flag Finalsite-only duplicate URL collisions.
  for (const [canonicalUrl, fGroup] of finalsiteByUrl.entries()) {
    if (fGroup.length > 1 && !seenConflictKeys.has(canonicalUrl)) {
      seenConflictKeys.add(canonicalUrl);
      duplicateConflicts.push({
        conflictGroupKey: canonicalUrl,
        reason: 'multiple_finalsite_resources_share_url',
        manifestCount: 0,
        finalsiteCount: fGroup.length,
        requiresHumanDisambiguation: true,
        disambiguationHints: buildDisambiguationHints(fGroup, 'finalsite'),
      });
    }
  }

  const conflictMap = new Map(duplicateConflicts.map((g) => [g.conflictGroupKey, g]));

  for (const row of manifestRows) {
    const check = manifestValidation.get(row.index);
    if (!check || !check.valid) {
      actions.push({
        action: 'BLOCKED_INVALID_URL',
        docId: row.id,
        finalsiteResourceId: '',
        title: row.title,
        sourceUrl: row.sourceUrl,
        proposedReplacementUrl: '',
        suggestedSlug: sanitizeSlug(row.targetSlug || row.title || row.id),
        manifestBytes: row.bytes,
        finalsiteBytes: null,
        duplicateGroupSize: 0,
        disambiguationHint: '',
        validationReason: check ? check.reason : 'INVALID_URL',
        requiresHumanReview: true,
        complianceClaim: false,
      });
      continue;
    }

    const fGroup = finalsiteByUrl.get(check.canonicalUrl) || [];
    const mGroup = manifestByUrl.get(check.canonicalUrl) || [];
    const conflict = conflictMap.get(check.canonicalUrl);

    if (conflict) {
      const myHint = conflict.disambiguationHints.find((h) => h.side === 'manifest' && h.id === row.id);
      const counterpartIds = fGroup.map((f) => f.resourceId).join('|');
      actions.push({
        action: 'DUPLICATE_URL_CONFLICT',
        docId: row.id,
        finalsiteResourceId: counterpartIds,
        title: row.title,
        sourceUrl: check.canonicalUrl,
        proposedReplacementUrl: '',
        suggestedSlug: myHint ? myHint.suggestedSlug : sanitizeSlug(row.title || row.id),
        manifestBytes: row.bytes,
        finalsiteBytes: fGroup.length === 1 ? fGroup[0].bytes : null,
        duplicateGroupSize: Math.max(mGroup.length, fGroup.length),
        disambiguationHint: myHint
          ? `${conflict.reason}; ${myHint.hintText}`
          : conflict.reason,
        validationReason: 'DUPLICATE_URL_CONFLICT',
        requiresHumanReview: true,
        complianceClaim: false,
      });
      continue;
    }

    if (fGroup.length === 0) {
      actions.push({
        action: 'UNMATCHED_IN_FINALSITE',
        docId: row.id,
        finalsiteResourceId: '',
        title: row.title,
        sourceUrl: check.canonicalUrl,
        proposedReplacementUrl: '',
        suggestedSlug: sanitizeSlug(row.targetSlug || row.title || row.id),
        manifestBytes: row.bytes,
        finalsiteBytes: null,
        duplicateGroupSize: 1,
        disambiguationHint: 'No exact URL match in Finalsite export; confirm legacy URL or upload as new resource.',
        validationReason: 'OK',
        requiresHumanReview: true,
        complianceClaim: false,
      });
      continue;
    }

    matchedFinalsiteKeys.add(check.canonicalUrl);
    const fsRow = fGroup[0];

    let proposedUrl = '';
    const slug = sanitizeSlug(row.targetSlug || row.title || row.id);
    if (row.targetUrl) {
      const targetCheck = validateHttpsPublicUrl(row.targetUrl, { allowedHosts });
      if (!targetCheck.valid) {
        rejectedUrls.push({ side: 'manifest_target', id: row.id, url: row.targetUrl, reason: targetCheck.reason, message: targetCheck.message });
        actions.push({
          action: 'BLOCKED_INVALID_URL',
          docId: row.id,
          finalsiteResourceId: fsRow.resourceId,
          title: row.title,
          sourceUrl: check.canonicalUrl,
          proposedReplacementUrl: '',
          suggestedSlug: slug,
          manifestBytes: row.bytes,
          finalsiteBytes: fsRow.bytes,
          duplicateGroupSize: 1,
          disambiguationHint: '',
          validationReason: `TARGET_${targetCheck.reason}`,
          requiresHumanReview: true,
          complianceClaim: false,
        });
        continue;
      }
      proposedUrl = targetCheck.url;
    } else if (validatedBaseUrl) {
      proposedUrl = `${validatedBaseUrl}/${slug}`;
    }

    const approved = isApprovedRow(row.publishReady, row.qualityGate);
    actions.push({
      action: approved ? 'REPLACE_READY' : 'HOLD_NOT_APPROVED',
      docId: row.id,
      finalsiteResourceId: fsRow.resourceId,
      title: row.title,
      sourceUrl: check.canonicalUrl,
      proposedReplacementUrl: approved ? proposedUrl : '',
      suggestedSlug: slug,
      manifestBytes: row.bytes,
      finalsiteBytes: fsRow.bytes,
      duplicateGroupSize: 1,
      disambiguationHint: approved
        ? 'Dry-run match verified; human staff must execute replacement in Finalsite Resource Manager.'
        : `Hold — publish gate not approved (QualityGate=${row.qualityGate || 'UNSPECIFIED'}, PublishReady=${row.publishReady || 'NO'}).`,
      validationReason: approved ? 'OK' : 'UNAPPROVED_QUALITY_GATE',
      requiresHumanReview: true,
      complianceClaim: false,
    });
  }

  const unmatchedFinalsite = [];
  for (const [canonicalUrl, fGroup] of finalsiteByUrl.entries()) {
    if (!matchedFinalsiteKeys.has(canonicalUrl)) {
      for (const f of fGroup) {
        unmatchedFinalsite.push({
          resourceId: f.resourceId,
          title: f.title,
          url: canonicalUrl,
          bytes: f.bytes,
          folder: f.folder,
        });
      }
    }
  }

  const csvHeaders = [
    'Action',
    'DocID',
    'FinalsiteResourceID',
    'Title',
    'SourceURL',
    'ProposedReplacementURL',
    'SuggestedSlug',
    'ManifestBytes',
    'FinalsiteBytes',
    'DuplicateGroupSize',
    'DisambiguationHint',
    'ValidationReason',
    'RequiresHumanReview',
    'ComplianceClaim',
  ];
  const csvRows = actions.map((a) => ({
    Action: a.action,
    DocID: a.docId,
    FinalsiteResourceID: a.finalsiteResourceId,
    Title: a.title,
    SourceURL: a.sourceUrl,
    ProposedReplacementURL: a.proposedReplacementUrl,
    SuggestedSlug: a.suggestedSlug,
    ManifestBytes: a.manifestBytes === null ? '' : String(a.manifestBytes),
    FinalsiteBytes: a.finalsiteBytes === null ? '' : String(a.finalsiteBytes),
    DuplicateGroupSize: String(a.duplicateGroupSize),
    DisambiguationHint: a.disambiguationHint,
    ValidationReason: a.validationReason,
    RequiresHumanReview: 'YES',
    ComplianceClaim: 'NO',
  }));

  const countByAction = (name) => actions.filter((a) => a.action === name).length;
  return {
    schema: SCHEMA_VERSION,
    adapter: 'finalsite',
    mode: 'dry-run',
    applied: false,
    liveRequestSent: false,
    generatedAt: nowIso,
    credentialsRequired: ['FINALSITE_BASE_URL', 'FINALSITE_API_KEY'],
    credentialsPresent: hasFinalsiteCredentials(env),
    disclaimer: ADVISORY_DISCLAIMER,
    summary: {
      totalManifestRows: manifestRows.length,
      totalFinalsiteRows: finalsiteRows.length,
      replaceReadyCount: countByAction('REPLACE_READY'),
      duplicateConflictCount: countByAction('DUPLICATE_URL_CONFLICT'),
      duplicateConflictGroups: duplicateConflicts.length,
      holdNotApprovedCount: countByAction('HOLD_NOT_APPROVED'),
      blockedInvalidUrlCount: countByAction('BLOCKED_INVALID_URL'),
      unmatchedManifestCount: countByAction('UNMATCHED_IN_FINALSITE'),
      unmatchedFinalsiteCount: unmatchedFinalsite.length,
      rejectedUrlCount: rejectedUrls.length,
    },
    actions,
    duplicateConflicts,
    rejectedUrls,
    unmatchedFinalsite,
    planCsv: toFormulaSafeCsv(csvHeaders, csvRows),
  };
}

function resolveWordPressAuthInfo(env) {
  const e = env && typeof env === 'object' ? env : process.env;
  const bearer = String(e.WP_BEARER_TOKEN || '').trim();
  if (bearer) return { present: true, authScheme: 'Bearer' };
  const user = String(e.WP_USERNAME || '').trim();
  const appPass = String(e.WP_APP_PASSWORD || '').trim();
  if (user && appPass) return { present: true, authScheme: 'Basic' };
  return { present: false, authScheme: null };
}

function inferMimeType(fileName, explicitMime) {
  if (explicitMime && /^[a-z0-9.+-]+\/[a-z0-9.+-]+$/i.test(String(explicitMime).trim())) {
    return String(explicitMime).trim().toLowerCase();
  }
  const ext = path.extname(String(fileName || '')).toLowerCase();
  return MIME_BY_EXT[ext] || 'application/octet-stream';
}

function escapeHtmlAttr(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function rewritePostHtmlMediaLinks(htmlContent, rewriteRules, staleUrlSet, siteHost) {
  let updated = String(htmlContent == null ? '' : htmlContent);
  const replacements = [];
  const staleHits = [];
  const insecureHits = [];

  // Inspect img tags so alt text is strictly preserved (or populated only if missing).
  updated = updated.replace(/<img\b[^>]*>/gi, (imgTag) => {
    const srcMatch = /\bsrc\s*=\s*(["'])([^"']+)\1/i.exec(imgTag);
    if (!srcMatch) return imgTag;
    const rawSrc = srcMatch[2];
    if (/^http:\/\//i.test(rawSrc)) {
      insecureHits.push(rawSrc);
    }
    const rule = rewriteRules.get(rawSrc) || rewriteRules.get(rawSrc.replace(/#.*$/, ''));
    if (!rule) {
      if (staleUrlSet.has(rawSrc) || staleUrlSet.has(rawSrc.replace(/#.*$/, ''))) {
        staleHits.push({ url: rawSrc, reason: 'STALE_MEDIA_ARTIFACT' });
      } else if (/\/wp-content\/uploads\//i.test(rawSrc) && /^http:\/\//i.test(rawSrc)) {
        staleHits.push({ url: rawSrc, reason: 'INSECURE_HTTP_MEDIA_LINK' });
      }
      return imgTag;
    }

    const safeReplacementUrl = escapeHtmlAttr(rule.replacementUrl);
    let nextTag = imgTag.replace(srcMatch[0], () => `src=${srcMatch[1]}${safeReplacementUrl}${srcMatch[1]}`);
    const altMatch = /\balt\s*=\s*(["'])([^"']*)\1/i.exec(nextTag);
    let altPreserved = false;
    if (altMatch) {
      altPreserved = true;
      if (altMatch[2].trim() === '' && rule.altText) {
        const escapedAlt = escapeHtmlAttr(rule.altText);
        nextTag = nextTag.replace(altMatch[0], () => `alt="${escapedAlt}"`);
      }
    } else if (rule.altText) {
      const escapedAlt = escapeHtmlAttr(rule.altText);
      nextTag = nextTag.replace(/\/?>$/, (end) => ` alt="${escapedAlt}"${end}`);
    }
    replacements.push({ from: rawSrc, to: rule.replacementUrl, itemId: rule.itemId, tag: 'img', altTextPreserved: altPreserved || Boolean(rule.altText) });
    return nextTag;
  });

  // Rewrite anchor href attributes pointing at old media URLs.
  updated = updated.replace(/\bhref\s*=\s*(["'])([^"']+)\1/gi, (full, quote, rawHref) => {
    if (/^http:\/\//i.test(rawHref) && (!siteHost || rawHref.toLowerCase().includes(siteHost))) {
      insecureHits.push(rawHref);
    }
    const rule = rewriteRules.get(rawHref) || rewriteRules.get(rawHref.replace(/#.*$/, ''));
    if (!rule) {
      if (staleUrlSet.has(rawHref) || staleUrlSet.has(rawHref.replace(/#.*$/, ''))) {
        staleHits.push({ url: rawHref, reason: 'STALE_MEDIA_ARTIFACT' });
      }
      return full;
    }
    const safeReplacementUrl = escapeHtmlAttr(rule.replacementUrl);
    replacements.push({ from: rawHref, to: rule.replacementUrl, itemId: rule.itemId, tag: 'a', altTextPreserved: true });
    return `href=${quote}${safeReplacementUrl}${quote}`;
  });

  return { content: updated, replacements, staleHits, insecureHits };
}

/**
 * WordPress REST Media/Posts adapter.
 * Refuses apply: true unless explicit env creds AND HTTPS non-private host are valid.
 * Never makes live HTTP calls during planning and never echoes credentials.
 */
function planWordPressSync(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const env = opts.env && typeof opts.env === 'object' ? opts.env : process.env;
  const apply = Boolean(opts.apply);
  const allowedHosts = Array.isArray(opts.allowedHosts) ? opts.allowedHosts : [];
  const nowIso = opts.nowIso || new Date().toISOString();

  const authInfo = resolveWordPressAuthInfo(env);
  const siteCheck = validateHttpsPublicUrl(opts.siteUrl || '', { allowedHosts });

  if (apply) {
    if (!siteCheck.valid) {
      const err = new Error(`Refusing WordPress apply: unsafe siteUrl (${siteCheck.message})`);
      err.code = `UNSAFE_WORDPRESS_HOST_${siteCheck.reason}`;
      throw err;
    }
    if (!authInfo.present) {
      const err = new Error('Refusing WordPress apply: missing explicit credentials (set WP_BEARER_TOKEN or WP_USERNAME + WP_APP_PASSWORD).');
      err.code = 'MISSING_WORDPRESS_CREDENTIALS';
      throw err;
    }
  }

  const items = Array.isArray(opts.items) ? opts.items : [];
  const posts = Array.isArray(opts.posts) ? opts.posts : [];
  const rejectedUrls = [];
  const mediaPayloads = [];
  const staleMediaFlags = [];
  const blockedItems = [];
  const rewriteRules = new Map();
  const staleUrlSet = new Set();

  if (!siteCheck.valid) {
    rejectedUrls.push({ side: 'wordpress_site', id: 'siteUrl', url: String(opts.siteUrl || ''), reason: siteCheck.reason, message: siteCheck.message });
  }

  for (let i = 0; i < items.length; i += 1) {
    const it = items[i] && typeof items[i] === 'object' ? items[i] : {};
    const id = sanitizeText(it.id || `wp-item-${i + 1}`, 120);
    const title = sanitizeText(it.title || id, 250);
    const rawFileName = path.basename(String(it.fileName || it.sourceRelPath || `${sanitizeSlug(title || id)}.pdf`));
    const safeFileName = sanitizeHeaderToken(rawFileName, 140) || 'document.pdf';
    const altText = sanitizeText(it.altText || '', 500);
    const mimeType = inferMimeType(safeFileName, it.mimeType);
    const sha256 = sanitizeText(it.sha256 || '', 128);
    const bytes = parseByteCount(it.bytes);

    const hashStale = Boolean(
      it.expectedSourceHtmlSha256 &&
      it.artifactSourceHtmlSha256 &&
      it.expectedSourceHtmlSha256 !== it.artifactSourceHtmlSha256
    );
    const isStale = Boolean(it.stale) || String(it.status || '').toUpperCase() === 'STALE_REGENERATION_REQUIRED' || hashStale;

    if (isStale) {
      const reason = hashStale ? 'SOURCE_HTML_SHA256_MISMATCH' : 'STALE_REGENERATION_REQUIRED';
      staleMediaFlags.push({ itemId: id, title, oldUrl: it.oldUrl || it.sourceUrl || null, reason });
      if (it.oldUrl || it.sourceUrl) {
        staleUrlSet.add(String(it.oldUrl || it.sourceUrl).trim());
        staleUrlSet.add(String(it.oldUrl || it.sourceUrl).trim().replace(/#.*$/, ''));
      }
      blockedItems.push({ itemId: id, title, reason });
      continue;
    }

    const qg = String(it.qualityGate || '').toUpperCase();
    if (BLOCKED_QUALITY_GATES.has(qg)) {
      blockedItems.push({ itemId: id, title, reason: `QUALITY_GATE_${qg}` });
      continue;
    }

    const oldUrlRaw = String(it.oldUrl || it.sourceUrl || '').trim();
    const newUrlRaw = String(it.newUrl || it.targetUrl || '').trim();
    let replacementUrl = `{{MEDIA_URL:${id}}}`;

    if (newUrlRaw) {
      const newCheck = validateHttpsPublicUrl(newUrlRaw, { allowedHosts });
      if (!newCheck.valid) {
        rejectedUrls.push({ side: 'wordpress_target', id, url: newUrlRaw, reason: newCheck.reason, message: newCheck.message });
        blockedItems.push({ itemId: id, title, reason: `INVALID_TARGET_URL_${newCheck.reason}` });
        continue;
      }
      replacementUrl = newCheck.url;
    }

    if (oldUrlRaw) {
      // Allow rewriting legacy http:// links on valid public hosts, but reject forbidden/SSRF old URLs.
      const oldValid = validateHttpsPublicUrl(oldUrlRaw, { allowedHosts });
      let allowOldRewrite = oldValid.valid;
      if (!oldValid.valid && oldValid.reason === 'NON_HTTPS_PROTOCOL') {
        const upgradedCheck = validateHttpsPublicUrl(oldUrlRaw.replace(/^http:\/\//i, 'https://'), { allowedHosts });
        if (upgradedCheck.valid) {
          allowOldRewrite = true;
        } else {
          rejectedUrls.push({ side: 'wordpress_old_url', id, url: oldUrlRaw, reason: upgradedCheck.reason, message: upgradedCheck.message });
        }
      } else if (!oldValid.valid) {
        rejectedUrls.push({ side: 'wordpress_old_url', id, url: oldUrlRaw, reason: oldValid.reason, message: oldValid.message });
      }
      if (allowOldRewrite) {
        rewriteRules.set(oldUrlRaw, { itemId: id, replacementUrl, altText });
        rewriteRules.set(oldUrlRaw.replace(/#.*$/, ''), { itemId: id, replacementUrl, altText });
      }
    }

    const warnings = [];
    if ((mimeType.startsWith('image/') || it.requiresAltText) && !altText) {
      warnings.push('MISSING_ALT_TEXT');
    }

    mediaPayloads.push({
      itemId: id,
      method: 'POST',
      endpoint: siteCheck.valid ? `${siteCheck.url.replace(/\/+$/, '')}/wp-json/wp/v2/media` : '/wp-json/wp/v2/media',
      headers: {
        'Content-Disposition': `attachment; filename="${safeFileName}"`,
        'Content-Type': mimeType,
      },
      body: {
        title,
        alt_text: altText,
        caption: sanitizeText(it.caption || '', 500),
        description: sanitizeText(it.description || '', 1000),
        meta: {
          alloflow_id: id,
          alloflow_sha256: sha256,
          alloflow_bytes: bytes,
          alloflow_needs_human_review: true,
          alloflow_compliance_claim: false,
        },
      },
      warnings,
    });
  }

  const postRewritePayloads = [];
  for (const post of posts) {
    if (!post || typeof post !== 'object') continue;
    const postId = post.id;
    const rewritten = rewritePostHtmlMediaLinks(
      post.content || '',
      rewriteRules,
      staleUrlSet,
      siteCheck.valid ? siteCheck.host : ''
    );
    for (const sh of rewritten.staleHits) {
      staleMediaFlags.push({ postId, url: sh.url, reason: sh.reason });
    }
    if (rewritten.replacements.length > 0) {
      postRewritePayloads.push({
        postId,
        title: sanitizeText(post.title || '', 250),
        method: 'POST',
        endpoint: siteCheck.valid ? `${siteCheck.url.replace(/\/+$/, '')}/wp-json/wp/v2/posts/${encodeURIComponent(String(postId))}` : `/wp-json/wp/v2/posts/${encodeURIComponent(String(postId))}`,
        body: { content: rewritten.content },
        replacements: rewritten.replacements,
        insecureMediaLinksFound: rewritten.insecureHits,
        staleLinksSkipped: rewritten.staleHits,
      });
    }
  }

  return {
    schema: SCHEMA_VERSION,
    adapter: 'wordpress',
    mode: apply ? 'apply-ready' : 'dry-run',
    httpPermitted: Boolean(apply && siteCheck.valid && authInfo.present),
    liveRequestSent: false,
    generatedAt: nowIso,
    siteUrl: siteCheck.valid ? siteCheck.url : null,
    siteValidation: siteCheck.valid ? { valid: true, host: siteCheck.host } : siteCheck,
    credentialsRequired: ['WP_BEARER_TOKEN (or WP_USERNAME + WP_APP_PASSWORD)'],
    credentialsPresent: authInfo.present,
    authScheme: authInfo.authScheme,
    disclaimer: ADVISORY_DISCLAIMER,
    summary: {
      totalItems: items.length,
      totalPosts: posts.length,
      mediaPayloadCount: mediaPayloads.length,
      postRewriteCount: postRewritePayloads.length,
      staleMediaFlagCount: staleMediaFlags.length,
      blockedItemCount: blockedItems.length,
      rejectedUrlCount: rejectedUrls.length,
    },
    mediaPayloads,
    postRewritePayloads,
    staleMediaFlags,
    blockedItems,
    rejectedUrls,
  };
}

function hasRawPathTraversal(rawStr) {
  const s = String(rawStr == null ? '' : rawStr);
  const noQuery = s.split(/[?#]/)[0];
  return /%2e%2e|%2f|%5c/i.test(noQuery) || /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(noQuery);
}

function normalizeSafeRoutePath(rawPath, allowedHosts) {
  const s = String(rawPath == null ? '' : rawPath).trim();
  if (!s) return { valid: false, reason: 'EMPTY_PATH' };
  if (hasControlChars(s) || /\s/.test(s)) return { valid: false, reason: 'UNSAFE_CHARS_IN_PATH' };
  if (/^(?:javascript|vbscript|data|file):/i.test(s)) return { valid: false, reason: 'FORBIDDEN_PROTOCOL' };
  if (/^http:\/\//i.test(s)) return { valid: false, reason: 'NON_HTTPS_PROTOCOL' };
  if (/^[a-zA-Z]:/.test(s) || s.includes('\\')) return { valid: false, reason: 'UNSAFE_PATH' };
  if (/^https:\/\//i.test(s)) {
    const schemeRest = s.slice(s.indexOf('://') + 3);
    const pStart = schemeRest.search(/[/?#]/);
    const rawUrlPath = pStart === -1 ? '' : schemeRest.slice(pStart);
    if (hasRawPathTraversal(rawUrlPath)) return { valid: false, reason: 'PATH_TRAVERSAL' };
    const check = validateHttpsPublicUrl(s, { allowedHosts });
    if (!check.valid) return { valid: false, reason: check.reason };
    if (hasRawPathTraversal(check.pathname)) return { valid: false, reason: 'PATH_TRAVERSAL' };
    return { valid: true, routePath: check.pathname.startsWith('/') ? check.pathname : `/${check.pathname}` };
  }
  if (hasRawPathTraversal(s)) return { valid: false, reason: 'PATH_TRAVERSAL' };
  const route = s.startsWith('/') ? s : `/${s}`;
  return { valid: true, routePath: route.replace(/\/{2,}/g, '/') };
}

/**
 * Squarespace / Cloudflare Pages Static Hub adapter.
 * Enforces 25 MiB per-file Cloudflare cap and draftMode noindex/nofollow + robots.txt.
 */
function planStaticHubDeploy(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const env = opts.env && typeof opts.env === 'object' ? opts.env : process.env;
  if (opts.apply) {
    const hasCreds = Boolean(String(env.CLOUDFLARE_API_TOKEN || '').trim() || String(env.SQUARESPACE_API_KEY || '').trim());
    const err = new Error(
      hasCreds
        ? 'Static hub live deployment is not enabled in this offline planner; deploy generated artifacts via Wrangler or Squarespace UI.'
        : 'Refusing static-hub apply: missing deployment credentials (CLOUDFLARE_API_TOKEN or SQUARESPACE_API_KEY).'
    );
    err.code = hasCreds ? 'STATIC_HUB_APPLY_NOT_ENABLED' : 'MISSING_STATIC_HUB_CREDENTIALS';
    throw err;
  }
  const platform = String(opts.platform || 'cloudflare-pages').trim().toLowerCase();
  if (platform !== 'cloudflare-pages' && platform !== 'squarespace') {
    const err = new Error(`Unsupported static hub platform "${platform}". Use "cloudflare-pages" or "squarespace".`);
    err.code = 'UNSUPPORTED_PLATFORM';
    throw err;
  }

  // Fail-closed: default draftMode is true so unreviewed hubs are not indexed.
  const draftMode = opts.draftMode !== undefined ? Boolean(opts.draftMode) : true;
  const maxFileBytes = Math.min(
    CLOUDFLARE_MAX_FILE_BYTES,
    Number.isFinite(opts.maxFileBytes) && opts.maxFileBytes > 0 ? Math.trunc(opts.maxFileBytes) : CLOUDFLARE_MAX_FILE_BYTES
  );
  const redirectStatus = opts.redirectStatus === 301 || opts.redirectStatus === 302
    ? opts.redirectStatus
    : (draftMode ? 302 : 301);
  const allowedHosts = Array.isArray(opts.allowedHosts) ? opts.allowedHosts : [];
  const nowIso = opts.nowIso || new Date().toISOString();

  let validatedBaseUrl = null;
  if (opts.baseUrl) {
    const check = validateHttpsPublicUrl(opts.baseUrl, { allowedHosts });
    if (!check.valid) {
      const err = new Error(`Invalid static hub baseUrl: ${check.message}`);
      err.code = check.reason;
      throw err;
    }
    validatedBaseUrl = check.url.replace(/\/+$/, '');
  }

  const rawFiles = Array.isArray(opts.files) ? opts.files : [];
  const deployableFiles = [];
  const blockedFiles = [];
  const slugMap = [];
  const redirectLines = [];
  const squarespaceMappings = [];
  const usedSlugs = new Set();
  const rejectedRedirects = [];
  let slugCollisionsResolved = 0;

  for (let i = 0; i < rawFiles.length; i += 1) {
    const f = rawFiles[i] && typeof rawFiles[i] === 'object' ? rawFiles[i] : {};
    const id = sanitizeText(f.id || `file-${i + 1}`, 120);
    const title = sanitizeText(f.title || id, 250);
    const bytes = parseByteCount(f.bytes);
    const ext = path.extname(String(f.targetPath || f.sourceRelPath || '.html')).toLowerCase() || '.html';
    const safeExt = /^\.[a-z0-9]{1,10}$/.test(ext) ? ext : '.html';

    if (bytes === null) {
      blockedFiles.push({ id, title, bytes: f.bytes, reason: 'INVALID_FILE_SIZE', limitBytes: maxFileBytes });
      continue;
    }
    if (bytes > maxFileBytes) {
      blockedFiles.push({
        id,
        title,
        bytes,
        reason: 'OVERSIZED_EXCEEDS_25_MIB',
        limitBytes: maxFileBytes,
        excessBytes: bytes - maxFileBytes,
        remediation: 'Split PDF, downsample raster scans, or host externally with an accessible summary page.',
      });
      continue;
    }

    const qg = String(f.qualityGate || '').toUpperCase();
    const pr = f.publishReady;
    const statusUpper = String(f.status || '').toUpperCase();
    const legalUpper = String(f.legalApprovalStatus || '').toUpperCase();
    if (f.stale === true || f.hasStaleArtifacts === true || statusUpper === 'STALE_REGENERATION_REQUIRED' || legalUpper === 'NEEDS_RE_APPROVAL' || qg === 'NEEDS_RE_APPROVAL') {
      blockedFiles.push({
        id,
        title,
        bytes,
        reason: 'STALE_OR_NEEDS_RE_APPROVAL',
        qualityGate: qg || statusUpper || legalUpper || 'STALE',
      });
      continue;
    }
    if (BLOCKED_QUALITY_GATES.has(qg) || pr === false || String(pr || '').toUpperCase() === 'NO') {
      blockedFiles.push({
        id,
        title,
        bytes,
        reason: 'QUALITY_GATE_BLOCKED',
        qualityGate: qg || 'UNAPPROVED',
      });
      continue;
    }

    const baseSlug = sanitizeSlug(f.slug || title || f.sourceRelPath || id, `doc-${i + 1}`);
    let slug = baseSlug;
    let disambiguated = false;
    if (usedSlugs.has(slug)) {
      disambiguated = true;
      slugCollisionsResolved += 1;
      const hashHint = f.sha256 ? String(f.sha256).slice(0, 6).toLowerCase() : String(i + 1);
      slug = `${baseSlug}-${hashHint}`;
      let counter = 2;
      while (usedSlugs.has(slug)) {
        slug = `${baseSlug}-${hashHint}-${counter}`;
        counter += 1;
      }
    }
    usedSlugs.add(slug);

    let targetRoute = `/docs/${slug}${safeExt}`;
    if (f.targetPath) {
      const targetCheck = normalizeSafeRoutePath(f.targetPath, allowedHosts);
      if (!targetCheck.valid) {
        blockedFiles.push({ id, title, bytes, reason: `INVALID_TARGET_PATH_${targetCheck.reason}` });
        continue;
      }
      targetRoute = targetCheck.routePath;
    }

    deployableFiles.push({
      id,
      title,
      slug,
      slugDisambiguated: disambiguated,
      targetPath: targetRoute,
      bytes,
      contentType: inferMimeType(targetRoute, f.contentType),
      publicUrl: validatedBaseUrl ? `${validatedBaseUrl}${targetRoute}` : null,
      needsHumanReview: true,
      complianceClaim: false,
    });
    slugMap.push({ id, slug, targetPath: targetRoute, disambiguated });

    const legacyCandidate = f.legacyPath || f.legacyUrl;
    if (legacyCandidate) {
      const legCheck = normalizeSafeRoutePath(legacyCandidate, allowedHosts);
      if (!legCheck.valid) {
        rejectedRedirects.push({ id, legacy: String(legacyCandidate), reason: legCheck.reason });
      } else if (legCheck.routePath !== targetRoute) {
        redirectLines.push(`${legCheck.routePath} ${targetRoute} ${redirectStatus}`);
        squarespaceMappings.push(`${legCheck.routePath} -> ${targetRoute} ${redirectStatus}`);
      }
    }
  }

  const robotsMetaContent = draftMode ? 'noindex, nofollow, noarchive' : 'index, follow';
  const robotsTxt = draftMode
    ? 'User-agent: *\nDisallow: /\n'
    : 'User-agent: *\nAllow: /\n';

  const headerLines = [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: no-referrer',
    ...(draftMode ? ['  X-Robots-Tag: noindex, nofollow, noarchive'] : []),
  ];

  return {
    schema: SCHEMA_VERSION,
    adapter: 'static-hub',
    platform,
    mode: 'dry-run',
    applied: false,
    liveRequestSent: false,
    generatedAt: nowIso,
    draftMode,
    indexable: !draftMode,
    maxFileBytes,
    redirectStatus,
    robotsMetaContent,
    robotsTxt,
    headersFile: headerLines.join('\n') + '\n',
    redirectsContent: redirectLines.length ? redirectLines.join('\n') + '\n' : '',
    squarespaceMappings,
    disclaimer: ADVISORY_DISCLAIMER,
    summary: {
      totalFiles: rawFiles.length,
      deployableCount: deployableFiles.length,
      blockedCount: blockedFiles.length,
      oversizedCount: blockedFiles.filter((b) => b.reason === 'OVERSIZED_EXCEEDS_25_MIB').length,
      redirectCount: redirectLines.length,
      rejectedRedirectCount: rejectedRedirects.length,
      slugCollisionsResolved,
    },
    deployableFiles,
    blockedFiles,
    slugMap,
    rejectedRedirects,
  };
}

function parseGoogleShareUrlStrict(rawUrl) {
  if (typeof rawUrl !== 'string') {
    const err = new Error('Google Drive/Docs URL must be a non-empty string.');
    err.code = 'INVALID_DRIVE_URL';
    throw err;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || hasControlChars(trimmed) || /\s/.test(trimmed)) {
    const err = new Error('Google Drive/Docs URL is empty or contains whitespace/control characters.');
    err.code = 'INVALID_DRIVE_URL';
    throw err;
  }
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch (_) {
    const err = new Error('Google Drive/Docs URL could not be parsed.');
    err.code = 'INVALID_DRIVE_URL';
    throw err;
  }

  const proto = parsed.protocol.toLowerCase();
  if (proto === 'file:' || proto === 'javascript:' || proto === 'vbscript:' || proto === 'data:') {
    const err = new Error(`Forbidden protocol "${proto}" in Google Drive/Docs URL.`);
    err.code = 'FORBIDDEN_PROTOCOL';
    throw err;
  }
  if (proto !== 'https:') {
    const err = new Error(`Google Drive/Docs URL must use https:// (got "${proto}").`);
    err.code = 'NON_HTTPS_PROTOCOL';
    throw err;
  }
  if (parsed.username || parsed.password) {
    const err = new Error('Embedded credentials in Google Drive/Docs URL are forbidden.');
    err.code = 'CREDENTIALS_IN_URL';
    throw err;
  }
  if (parsed.port && parsed.port !== '443') {
    const err = new Error(`Disallowed port "${parsed.port}" in Google Drive/Docs URL.`);
    err.code = 'DISALLOWED_PORT';
    throw err;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_DRIVE_HOSTS.includes(host)) {
    const err = new Error(`Disallowed host "${host}". Only docs.google.com and drive.google.com are allow-listed.`);
    err.code = 'DISALLOWED_DRIVE_HOST';
    throw err;
  }
  const rawAfterScheme = trimmed.slice(trimmed.indexOf('://') + 3);
  const rawPathStart = rawAfterScheme.search(/[/?#]/);
  const rawPathPart = rawPathStart === -1 ? '' : rawAfterScheme.slice(rawPathStart);
  if (hasRawPathTraversal(rawPathPart) || hasRawPathTraversal(parsed.pathname)) {
    const err = new Error('Path traversal or encoded slash sequence rejected in Google Drive/Docs URL.');
    err.code = 'PATH_TRAVERSAL';
    throw err;
  }

  let info = parsePublicGoogleDocUrl ? parsePublicGoogleDocUrl(parsed.href) : null;
  if (!info) {
    const patterns = host === 'docs.google.com'
      ? [
        { kind: 'document', re: /^\/(?:a\/[^/]+\/)?document\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]{15,128})(?:\/|$)/i },
        { kind: 'spreadsheets', re: /^\/(?:a\/[^/]+\/)?spreadsheets\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]{15,128})(?:\/|$)/i },
        { kind: 'presentation', re: /^\/(?:a\/[^/]+\/)?presentation\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]{15,128})(?:\/|$)/i },
      ]
      : [
        { kind: 'drive_file', re: /^\/(?:a\/[^/]+\/)?file\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]{15,128})(?:\/|$)/i },
      ];
    for (const pat of patterns) {
      const m = pat.re.exec(parsed.pathname);
      if (m) {
        info = { kind: pat.kind, docId: m[1] };
        break;
      }
    }
    if (!info && host === 'drive.google.com' && /^\/(?:a\/[^/]+\/)?(?:open|uc)$/i.test(parsed.pathname)) {
      const qid = parsed.searchParams.get('id') || '';
      if (DRIVE_ID_RE.test(qid)) {
        info = { kind: 'drive_file', docId: qid };
      }
    }
  }

  if (!info || !DRIVE_ID_RE.test(info.docId)) {
    const err = new Error('Unsupported Google Drive/Docs URL path or invalid document ID.');
    err.code = 'INVALID_DRIVE_ID';
    throw err;
  }
  return { host, kind: info.kind, docId: info.docId };
}

/**
 * Google Drive / Docs Intake adapter.
 * Parses allow-listed share URLs safely, maps to deterministic export formats (.docx / .pdf),
 * and stamps provenance metadata without making unauthenticated scrapes.
 */
function normalizeDriveIntakeItem(rawUrl, opts = {}) {
  const options = opts && typeof opts === 'object' ? opts : {};
  const { host, kind, docId } = parseGoogleShareUrlStrict(rawUrl);
  const nowIso = options.nowIso || new Date().toISOString();
  const preferred = String(options.preferredFormat || '').trim().toLowerCase().replace(/^\./, '');

  let exportSpec;
  if (kind === 'document') {
    const pdfUrl = `https://docs.google.com/document/d/${docId}/export?format=pdf`;
    const docxUrl = `https://docs.google.com/document/d/${docId}/export?format=docx`;
    const usePdf = preferred === 'pdf';
    exportSpec = {
      canonicalShareUrl: `https://docs.google.com/document/d/${docId}/view`,
      exportFormat: usePdf ? 'pdf' : 'docx',
      exportExt: usePdf ? '.pdf' : '.docx',
      exportUrl: usePdf ? pdfUrl : docxUrl,
      alternateExports: [
        usePdf
          ? { format: 'docx', ext: '.docx', url: docxUrl }
          : { format: 'pdf', ext: '.pdf', url: pdfUrl },
      ],
      contentTypeSniffRequired: false,
    };
  } else if (kind === 'presentation') {
    const pdfUrl = `https://docs.google.com/presentation/d/${docId}/export?format=pdf`;
    const pptxUrl = `https://docs.google.com/presentation/d/${docId}/export?format=pptx`;
    const usePptx = preferred === 'pptx';
    exportSpec = {
      canonicalShareUrl: `https://docs.google.com/presentation/d/${docId}/view`,
      exportFormat: usePptx ? 'pptx' : 'pdf',
      exportExt: usePptx ? '.pptx' : '.pdf',
      exportUrl: usePptx ? pptxUrl : pdfUrl,
      alternateExports: [
        usePptx
          ? { format: 'pdf', ext: '.pdf', url: pdfUrl }
          : { format: 'pptx', ext: '.pptx', url: pptxUrl },
      ],
      contentTypeSniffRequired: false,
    };
  } else if (kind === 'spreadsheets') {
    const pdfUrl = `https://docs.google.com/spreadsheets/d/${docId}/export?format=pdf`;
    const xlsxUrl = `https://docs.google.com/spreadsheets/d/${docId}/export?format=xlsx`;
    const useXlsx = preferred === 'xlsx';
    exportSpec = {
      canonicalShareUrl: `https://docs.google.com/spreadsheets/d/${docId}/view`,
      exportFormat: useXlsx ? 'xlsx' : 'pdf',
      exportExt: useXlsx ? '.xlsx' : '.pdf',
      exportUrl: useXlsx ? xlsxUrl : pdfUrl,
      alternateExports: [
        useXlsx
          ? { format: 'pdf', ext: '.pdf', url: pdfUrl }
          : { format: 'xlsx', ext: '.xlsx', url: xlsxUrl },
      ],
      contentTypeSniffRequired: false,
    };
  } else {
    exportSpec = {
      canonicalShareUrl: `https://drive.google.com/file/d/${docId}/view`,
      exportFormat: 'pdf',
      exportExt: '.pdf',
      exportUrl: `https://drive.google.com/uc?export=download&id=${docId}`,
      alternateExports: [],
      contentTypeSniffRequired: true,
    };
  }

  const containsStudentRecords = Boolean(options.containsStudentRecords);
  const provenanceId = `drv-${crypto.createHash('sha256').update(`${host}:${kind}:${docId}`).digest('hex').slice(0, 12)}`;
  const suggestedSlug = sanitizeSlug(options.title || `${kind}-${docId.slice(0, 8)}`, `drive-${docId.slice(0, 8).toLowerCase()}`);

  return {
    schema: SCHEMA_VERSION,
    adapter: 'google-drive',
    kind,
    docId,
    host,
    title: sanitizeText(options.title || `${kind} ${docId.slice(0, 8)}`, 250),
    suggestedFilename: `${suggestedSlug}${exportSpec.exportExt}`,
    ...exportSpec,
    fetchMode: 'plan_only_no_scrape',
    networkCallMade: false,
    scrapingAttempted: false,
    requiresAuthorizedExport: true,
    provenance: {
      provenanceId,
      sourceSystem: 'google_workspace',
      sourceHost: host,
      sourceKind: kind,
      documentId: docId,
      canonicalShareUrl: exportSpec.canonicalShareUrl,
      recordedAt: nowIso,
      requestedBy: options.requestedBy ? sanitizeText(options.requestedBy, 120) : null,
      purpose: options.purpose ? sanitizeText(options.purpose, 240) : null,
      triageTier: options.triageTier ? sanitizeText(options.triageTier, 60) : 'NEEDS_TRIAGE',
      containsStudentRecords,
      ...(containsStudentRecords ? { handlingWarning: 'FERPA_RESTRICTED_MANUAL_EXPORT_REQUIRED' } : {}),
      needsHumanReview: true,
      complianceClaim: false,
    },
    disclaimer: ADVISORY_DISCLAIMER,
  };
}

module.exports = {
  SCHEMA_VERSION,
  CLOUDFLARE_MAX_FILE_BYTES,
  ADVISORY_DISCLAIMER,
  ALLOWED_DRIVE_HOSTS,
  csvEscape,
  toFormulaSafeCsv,
  parseCsv,
  validateHttpsPublicUrl,
  isPrivateOrReservedIp,
  sanitizeSlug,
  planFinalsiteSync,
  planWordPressSync,
  planStaticHubDeploy,
  normalizeDriveIntakeItem,
};
