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
const dns = require('node:dns');
const fs = require('node:fs');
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
const BLOCKED_QUALITY_GATES = new Set(['REQUIRES_RE_EXTRACTION', 'OCR_PENDING', 'OCR_DRAFT_NEEDS_PROOFREAD', 'REJECTED']);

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
  if (a === 192 && b === 0 && c === 2) return true;  // 192.0.2.0/24 (RFC 5737 TEST-NET-1)
  if (a === 192 && b === 168) return true;           // 192.168.0.0/16 (RFC 1918)
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 (benchmark)
  if (a === 198 && b === 51 && c === 100) return true;  // 198.51.100.0/24 (RFC 5737 TEST-NET-2)
  if (a === 203 && b === 0 && c === 113) return true;   // 203.0.113.0/24 (RFC 5737 TEST-NET-3)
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
    if (g[0] === 0x2001 && g[1] === 0x0db8) return true; // 2001:db8::/32 (documentation)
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
    const docSlug = get('DocSlug', 'doc_slug');
    const id = get('ID', 'DocID', 'doc_id') || docSlug || `row-${idx + 1}`;
    const title = get('Title', 'DocumentTitle', 'Name');
    const sourceUrl = get('SourceURL', 'OriginalURL', 'OriginalUrl', 'original_url', 'MatchedLiveURL', 'matchedLiveUrl', 'matched_live_url', 'URL', 'Url');
    const targetUrl = get('TargetURL', 'RemediatedURL', 'remediated_url', 'NewURL');
    const sourceRelPath = get('SourceRelativePath', 'source_rel_path', 'SourcePath', 'FileName', 'filename');
    const targetSlug = get('TargetSlug', 'target_slug', 'Slug', 'slug') || docSlug;
    const bytes = parseByteCount(get('Bytes', 'FileSize', 'SizeBytes', 'size_bytes'));
    const sha256 = get('SHA256', 'sha256', 'Hash');
    const publishReady = get('PublishReady', 'publish_ready');
    const qualityGate = get('QualityGate', 'quality_gate');
    const triageTier = get('TriageTier', 'triage_tier');
    const sharedMeetingPortalUrl = get('SharedMeetingPortalURL', 'shared_meeting_portal_url');
    const matchStatus = get('MatchStatus', 'match_status');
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
      sharedMeetingPortalUrl,
      matchStatus,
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
          alloflow_quality_gate: qg || 'UNSPECIFIED',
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
      qualityGate: qg || 'UNSPECIFIED',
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

const ROLLBACK_LEDGER_FILE = 'cms_rollback_ledger.jsonl';
const SECRET_KEY_RE = /(?:authorization|auth[_-]?header|bearer|token|password|app[_-]?pass|api[_-]?key|secret|cookie)/i;

function safeReviver(key, value) {
  if (FORBIDDEN_OBJECT_KEYS.has(key)) return undefined;
  return value;
}

function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex');
}

function writeFileAtomic(targetPath, content) {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const stamp = `${process.pid}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const tmpPath = `${targetPath}.${stamp}.tmp`;
  let renamed = false;
  try {
    fs.writeFileSync(tmpPath, content, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    fs.renameSync(tmpPath, targetPath);
    renamed = true;
  } finally {
    if (!renamed) {
      try { fs.unlinkSync(tmpPath); } catch (_) {}
    }
  }
}

function sanitizeLedgerPath(ledgerPath) {
  const raw = String(ledgerPath == null ? '' : ledgerPath).trim();
  if (!raw || raw.includes('\0') || /^file:/i.test(raw)) {
    const err = new Error('Invalid rollback ledger path.');
    err.code = 'INVALID_ROLLBACK_LEDGER_PATH';
    throw err;
  }
  return path.resolve(raw);
}

function redactSecretsDeep(value, depth = 0) {
  if (depth > 4 || value == null) return value;
  if (Array.isArray(value)) return value.map((v) => redactSecretsDeep(v, depth + 1));
  if (typeof value !== 'object') return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (FORBIDDEN_OBJECT_KEYS.has(k)) continue;
    if (SECRET_KEY_RE.test(k)) continue;
    out[k] = redactSecretsDeep(v, depth + 1);
  }
  return out;
}

function canonicalLedgerPayload(entry) {
  return JSON.stringify({
    seq: entry.seq,
    ts: entry.ts,
    adapter: entry.adapter,
    action: entry.action,
    targetId: entry.targetId,
    remoteId: entry.remoteId,
    remoteUrl: entry.remoteUrl,
    localSha256: entry.localSha256,
    prevRemoteUrl: entry.prevRemoteUrl,
    prevContentSha256: entry.prevContentSha256,
    reversible: entry.reversible,
    metadata: entry.metadata,
    prevEntrySha256: entry.prevEntrySha256,
  });
}

function readBoundedFileNoFollow(filePath, maxBytes = 25 * 1024 * 1024) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error('Rejected symlink, non-file, or oversized file: ' + path.basename(String(filePath)));
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('Rejected non-file or oversized file: ' + path.basename(String(filePath)));
    }
    return fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function writeRollbackLedgerEntry(ledgerPath, entry = {}) {
  const absLedger = sanitizeLedgerPath(ledgerPath);
  const existing = fs.existsSync(absLedger)
    ? readBoundedFileNoFollow(absLedger, 25 * 1024 * 1024).toString('utf8').split(/\r?\n/).filter(Boolean)
    : [];
  let seq = 1;
  let prevEntrySha256 = 'GENESIS';
  if (existing.length > 0) {
    const last = JSON.parse(existing[existing.length - 1], safeReviver);
    seq = Number(last.seq || existing.length) + 1;
    prevEntrySha256 = String(last.entrySha256 || 'GENESIS');
  }
  const record = {
    seq,
    ts: entry.ts || new Date().toISOString(),
    adapter: sanitizeText(entry.adapter || 'unknown', 40),
    action: sanitizeText(entry.action || 'unknown', 60),
    targetId: sanitizeText(entry.targetId || '', 160),
    remoteId: entry.remoteId == null ? null : sanitizeText(String(entry.remoteId), 160),
    remoteUrl: entry.remoteUrl == null ? null : sanitizeText(String(entry.remoteUrl), 500),
    localSha256: entry.localSha256 == null ? null : sanitizeText(String(entry.localSha256).toLowerCase(), 128),
    prevRemoteUrl: entry.prevRemoteUrl == null ? null : sanitizeText(String(entry.prevRemoteUrl), 500),
    prevContentSha256: entry.prevContentSha256 == null ? null : sanitizeText(String(entry.prevContentSha256).toLowerCase(), 128),
    reversible: entry.reversible !== false,
    metadata: entry.metadata && typeof entry.metadata === 'object' ? redactSecretsDeep(entry.metadata) : {},
    prevEntrySha256,
  };
  record.entrySha256 = sha256Text(canonicalLedgerPayload(record));
  const nextContent = existing.concat(JSON.stringify(record)).join('\n') + '\n';
  writeFileAtomic(absLedger, nextContent);
  return record;
}

function verifyRollbackLedger(ledgerPath) {
  const absLedger = sanitizeLedgerPath(ledgerPath);
  if (!fs.existsSync(absLedger)) {
    return { valid: true, count: 0, brokenAtSeq: null, reason: null, entries: [] };
  }
  const lines = readBoundedFileNoFollow(absLedger, 25 * 1024 * 1024).toString('utf8').split(/\r?\n/).filter(Boolean);
  let expectedPrev = 'GENESIS';
  const entries = [];
  for (let i = 0; i < lines.length; i += 1) {
    let parsed;
    try {
      parsed = JSON.parse(lines[i], safeReviver);
    } catch (_) {
      return { valid: false, count: lines.length, brokenAtSeq: i + 1, reason: 'invalid_json', entries: [] };
    }
    const expectedSeq = i + 1;
    if (parsed.seq !== expectedSeq) {
      return { valid: false, count: lines.length, brokenAtSeq: expectedSeq, reason: 'sequence_mismatch', entries: [] };
    }
    if (parsed.prevEntrySha256 !== expectedPrev) {
      return { valid: false, count: lines.length, brokenAtSeq: parsed.seq, reason: 'prev_hash_mismatch', entries: [] };
    }
    const recomputed = sha256Text(canonicalLedgerPayload(parsed));
    if (parsed.entrySha256 !== recomputed) {
      return { valid: false, count: lines.length, brokenAtSeq: parsed.seq, reason: 'entry_hash_mismatch', entries: [] };
    }
    expectedPrev = parsed.entrySha256;
    entries.push(parsed);
  }
  return { valid: true, count: lines.length, brokenAtSeq: null, reason: null, entries };
}

function buildWordPressAuthHeader(env) {
  const e = env && typeof env === 'object' ? env : process.env;
  const bearer = String(e.WP_BEARER_TOKEN || '').trim();
  if (bearer) return { scheme: 'Bearer', headerValue: `Bearer ${bearer}` };
  const user = String(e.WP_USERNAME || '').trim();
  const appPass = String(e.WP_APP_PASSWORD || '').trim();
  if (user && appPass) {
    return { scheme: 'Basic', headerValue: `Basic ${Buffer.from(`${user}:${appPass}`, 'utf8').toString('base64')}` };
  }
  return null;
}

const MAX_CMS_RESPONSE_BYTES = 10 * 1024 * 1024;

function extractHostnameForDns(hostnameOrUrl) {
  const raw = String(hostnameOrUrl || '').trim();
  if (!raw) return '';
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
    try {
      return new URL(raw).hostname.replace(/^\[|\]$/g, '').replace(/\.+$/, '').toLowerCase();
    } catch (_) {
      return '';
    }
  }
  return raw.replace(/^\[|\]$/g, '').replace(/\.+$/, '').toLowerCase();
}

function shouldVerifyDns(fetchImpl, opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  if (typeof o.dnsLookup === 'function' || o.verifyDns === true) return true;
  return Boolean(typeof globalThis.fetch === 'function' && fetchImpl === globalThis.fetch);
}

async function resolveAndVerifyPublicHost(hostnameOrUrl, opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const host = extractHostnameForDns(hostnameOrUrl);
  if (!host) {
    const err = new Error('Refusing outbound request: empty or invalid hostname for DNS check.');
    err.code = 'DNS_INVALID_HOST';
    throw err;
  }
  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      const err = new Error(`Refusing outbound request: IP "${host}" is private or reserved.`);
      err.code = 'DNS_PRIVATE_IP_BLOCKED';
      throw err;
    }
    return { host, addresses: [host] };
  }
  const lookupFn = typeof o.dnsLookup === 'function'
    ? o.dnsLookup
    : (h) => dns.promises.lookup(h, { all: true, verbatim: true });
  let rawRecords;
  try {
    rawRecords = await lookupFn(host, { all: true, verbatim: true });
  } catch (lookupErr) {
    const err = new Error(`Refusing outbound request: DNS resolution failed for "${host}" (${(lookupErr && lookupErr.code) || 'LOOKUP_ERROR'}).`);
    err.code = 'DNS_RESOLUTION_FAILED';
    throw err;
  }
  const list = Array.isArray(rawRecords) ? rawRecords : (rawRecords ? [rawRecords] : []);
  const addresses = [];
  for (const rec of list) {
    const addr = typeof rec === 'string'
      ? rec.trim()
      : (rec && typeof rec.address === 'string' ? rec.address.trim() : '');
    if (addr) addresses.push(addr);
  }
  if (addresses.length === 0) {
    const err = new Error(`Refusing outbound request: DNS returned zero IP addresses for "${host}".`);
    err.code = 'DNS_RESOLUTION_EMPTY';
    throw err;
  }
  for (const addr of addresses) {
    const bare = addr.replace(/^\[|\]$/g, '');
    if (net.isIP(bare) === 0 || isPrivateOrReservedIp(bare)) {
      const err = new Error(`Refusing outbound request: host "${host}" resolved to private/reserved IP "${bare}".`);
      err.code = 'DNS_PRIVATE_IP_BLOCKED';
      throw err;
    }
  }
  return { host, addresses };
}

async function readBoundedResponseText(res, maxBytes = MAX_CMS_RESPONSE_BYTES) {
  const limit = Number.isFinite(Number(maxBytes)) && Number(maxBytes) > 0 ? Math.floor(Number(maxBytes)) : MAX_CMS_RESPONSE_BYTES;
  const cl = res && res.headers && typeof res.headers.get === 'function' ? Number(res.headers.get('content-length')) : NaN;
  if (Number.isFinite(cl) && cl > limit) {
    if (res.body && typeof res.body.cancel === 'function') {
      try { await res.body.cancel(); } catch (_) {}
    }
    const err = new Error(`Upstream response exceeded ${limit} byte safety limit.`);
    err.code = 'RESPONSE_TOO_LARGE';
    throw err;
  }
  if (res && res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const buf = Buffer.from(value);
        total += buf.length;
        if (total > limit) {
          try { await reader.cancel(); } catch (_) {}
          const err = new Error(`Upstream response exceeded ${limit} byte safety limit.`);
          err.code = 'RESPONSE_TOO_LARGE';
          throw err;
        }
        chunks.push(buf);
      }
    } finally {
      try { reader.releaseLock(); } catch (_) {}
    }
    return Buffer.concat(chunks, total).toString('utf8');
  }
  const txt = res && typeof res.text === 'function'
    ? await res.text()
    : (res && typeof res.json === 'function' ? JSON.stringify(await res.json()) : '');
  if (Buffer.byteLength(String(txt || ''), 'utf8') > limit) {
    const err = new Error(`Upstream response exceeded ${limit} byte safety limit.`);
    err.code = 'RESPONSE_TOO_LARGE';
    throw err;
  }
  return String(txt || '');
}

async function fetchWithTimeout(fetchImpl, url, init, timeoutMs, netOpts = {}) {
  const o = netOpts && typeof netOpts === 'object' ? netOpts : {};
  const urlCheck = validateHttpsPublicUrl(url, Array.isArray(o.allowedHosts) && o.allowedHosts.length > 0 ? { allowedHosts: o.allowedHosts } : {});
  if (!urlCheck.valid) {
    const err = new Error(`Refusing outbound CMS request (${urlCheck.reason}): ${urlCheck.message}`);
    err.code = urlCheck.reason;
    throw err;
  }
  if (shouldVerifyDns(fetchImpl, o)) {
    await resolveAndVerifyPublicHost(urlCheck.url, o);
  }
  const controller = new AbortController();
  const ms = Number.isFinite(Number(timeoutMs)) && Number(timeoutMs) >= 100
    ? Math.min(60000, Math.round(Number(timeoutMs)))
    : 15000;
  const timer = setTimeout(() => controller.abort(), ms);
  if (typeof timer.unref === 'function') timer.unref();
  try {
    const res = await fetchImpl(urlCheck.url, {
      ...init,
      redirect: 'manual',
      credentials: 'omit',
      signal: controller.signal,
    });
    if (res && res.status >= 300 && res.status < 400) {
      if (res.body && typeof res.body.cancel === 'function') {
        try { await res.body.cancel(); } catch (_) {}
      }
      const err = new Error(`Refusing unexpected HTTP ${res.status} redirect on CMS request.`);
      err.code = 'UNEXPECTED_REDIRECT';
      throw err;
    }
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function readSafeResponseJson(res, maxBytes = MAX_CMS_RESPONSE_BYTES) {
  const txt = await readBoundedResponseText(res, maxBytes);
  try {
    return txt ? JSON.parse(txt, safeReviver) : {};
  } catch (_) {
    return {};
  }
}

/**
 * Opt-in WordPress REST live apply transport with pre-upload backup & rollback ledger.
 * Fail-closed: zero HTTP calls unless opts.apply === true, HTTPS non-private host,
 * valid env credentials, rollback ledger path, and EVERY item is APPROVED_FOR_PUBLISH.
 */
async function applyWordPressSync(plan, opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const p = plan && typeof plan === 'object' ? plan : {};
  if (o.apply !== true) {
    const err = new Error('Refusing WordPress live apply: pass apply: true explicitly (default is dry-run).');
    err.code = 'APPLY_OPT_IN_REQUIRED';
    throw err;
  }

  const rawLedger = o.ledgerPath || (o.rootDir ? path.join(path.resolve(o.rootDir), ROLLBACK_LEDGER_FILE) : '');
  if (!rawLedger) {
    const err = new Error('Refusing WordPress live apply: ledgerPath (or rootDir) is required for pre-upload rollback recording.');
    err.code = 'ROLLBACK_LEDGER_REQUIRED';
    throw err;
  }
  const ledgerPath = sanitizeLedgerPath(rawLedger);

  const allowedHosts = Array.isArray(o.allowedHosts) ? o.allowedHosts : [];
  const siteUrlRaw = String(p.siteUrl || o.siteUrl || '').trim();
  const siteCheck = validateHttpsPublicUrl(siteUrlRaw, { allowedHosts });
  if (!siteCheck.valid) {
    const err = new Error(`Refusing WordPress live apply: unsafe siteUrl (${siteCheck.message})`);
    err.code = `UNSAFE_WORDPRESS_HOST_${siteCheck.reason}`;
    throw err;
  }

  const env = o.env && typeof o.env === 'object' ? o.env : process.env;
  const auth = buildWordPressAuthHeader(env);
  if (!auth) {
    const err = new Error('Refusing WordPress live apply: missing WP_BEARER_TOKEN or WP_USERNAME + WP_APP_PASSWORD.');
    err.code = 'MISSING_WORDPRESS_CREDENTIALS';
    throw err;
  }

  if (Array.isArray(p.blockedItems) && p.blockedItems.length > 0) {
    const err = new Error(`Refusing WordPress live apply: plan contains ${p.blockedItems.length} blocked item(s).`);
    err.code = 'QUALITY_GATE_NOT_APPROVED';
    throw err;
  }
  if (Array.isArray(p.staleMediaFlags) && p.staleMediaFlags.length > 0) {
    const err = new Error(`Refusing WordPress live apply: plan contains ${p.staleMediaFlags.length} stale media flag(s).`);
    err.code = 'STALE_MEDIA_BLOCKED';
    throw err;
  }

  const mediaPayloads = Array.isArray(p.mediaPayloads) ? p.mediaPayloads : [];
  const postPayloads = Array.isArray(p.postRewritePayloads) ? p.postRewritePayloads : [];
  const itemById = new Map();
  if (Array.isArray(o.items)) {
    for (const it of o.items) {
      if (it && typeof it === 'object' && it.id) {
        itemById.set(String(it.id), it);
        const qg = String(it.qualityGate || '').trim().toUpperCase();
        if (qg !== 'APPROVED_FOR_PUBLISH' || it.hasStaleArtifacts === true || it.stale === true) {
          const err = new Error(`Refusing WordPress live apply: item "${it.id}" is not APPROVED_FOR_PUBLISH (got ${qg || 'UNSPECIFIED'}).`);
          err.code = 'QUALITY_GATE_NOT_APPROVED';
          throw err;
        }
      }
    }
  }
  for (const mp of mediaPayloads) {
    const itemId = String(mp && mp.itemId || '');
    const explicitItem = itemById.get(itemId);
    const metaGate = mp && mp.body && mp.body.meta && mp.body.meta.alloflow_quality_gate;
    const effectiveGate = String(
      (explicitItem && explicitItem.qualityGate) || (mp && mp.qualityGate) || metaGate || ''
    ).trim().toUpperCase();
    if (effectiveGate !== 'APPROVED_FOR_PUBLISH') {
      const err = new Error(`Refusing WordPress live apply: media payload "${itemId}" qualityGate is "${effectiveGate || 'UNSPECIFIED'}" (must be APPROVED_FOR_PUBLISH).`);
      err.code = 'QUALITY_GATE_NOT_APPROVED';
      throw err;
    }
  }

  const fetchImpl = typeof o.fetchImpl === 'function' ? o.fetchImpl : (typeof globalThis.fetch === 'function' ? globalThis.fetch : null);
  if (!fetchImpl) {
    const err = new Error('Fetch API is unavailable for WordPress live apply.');
    err.code = 'FETCH_UNAVAILABLE';
    throw err;
  }

  const nowIso = o.nowIso || new Date().toISOString();
  const baseSite = siteCheck.url.replace(/\/+$/, '');
  const uploadedMedia = [];
  const updatedPosts = [];
  const uploadedUrlByItemId = new Map();
  let ledgerEntriesWritten = 0;

  for (const mp of mediaPayloads) {
    const itemId = String(mp.itemId || '');
    const endpoint = `${baseSite}/wp-json/wp/v2/media`;
    const localSha256 = (mp.body && mp.body.meta && mp.body.meta.alloflow_sha256) || null;
    writeRollbackLedgerEntry(ledgerPath, {
      ts: nowIso,
      adapter: 'wordpress',
      action: 'wordpress_media_pre_upload',
      targetId: itemId,
      remoteId: null,
      remoteUrl: endpoint,
      localSha256,
      prevRemoteUrl: null,
      reversible: true,
      metadata: { title: mp.body && mp.body.title ? mp.body.title : itemId },
    });
    ledgerEntriesWritten += 1;

    const reqHeaders = {
      ...(mp.headers && typeof mp.headers === 'object' ? mp.headers : {}),
      'Content-Type': 'application/json',
      Authorization: auth.headerValue,
    };
    const res = await fetchWithTimeout(fetchImpl, endpoint, {
      method: 'POST',
      headers: reqHeaders,
      body: JSON.stringify(mp.body || {}),
    }, o.timeoutMs, { allowedHosts, dnsLookup: o.dnsLookup, verifyDns: o.verifyDns });
    if (!res || !res.ok) {
      const status = res && Number.isFinite(res.status) ? res.status : 'unknown';
      const err = new Error(`WordPress media upload failed for "${itemId}" (HTTP ${status}).`);
      err.code = 'WORDPRESS_MEDIA_UPLOAD_FAILED';
      err.httpStatus = status;
      throw err;
    }
    const data = await readSafeResponseJson(res);
    const remoteId = data.id != null ? String(data.id) : null;
    const remoteUrl = data.source_url ? String(data.source_url) : null;
    if (remoteUrl) uploadedUrlByItemId.set(itemId, remoteUrl);
    writeRollbackLedgerEntry(ledgerPath, {
      ts: nowIso,
      adapter: 'wordpress',
      action: 'wordpress_media_uploaded',
      targetId: itemId,
      remoteId,
      remoteUrl,
      localSha256,
      prevRemoteUrl: null,
      reversible: Boolean(remoteId),
      metadata: { title: mp.body && mp.body.title ? mp.body.title : itemId },
    });
    ledgerEntriesWritten += 1;
    uploadedMedia.push({ itemId, remoteId, remoteUrl });
  }

  for (const pp of postPayloads) {
    const postId = String(pp.postId);
    const endpoint = `${baseSite}/wp-json/wp/v2/posts/${encodeURIComponent(postId)}`;
    const preRes = await fetchWithTimeout(fetchImpl, endpoint, {
      method: 'GET',
      headers: { Authorization: auth.headerValue },
    }, o.timeoutMs, { allowedHosts, dnsLookup: o.dnsLookup, verifyDns: o.verifyDns });
    if (!preRes || !preRes.ok) {
      const status = preRes && Number.isFinite(preRes.status) ? preRes.status : 'unknown';
      const err = new Error(`WordPress pre-update fetch failed for post "${postId}" (HTTP ${status}).`);
      err.code = 'WORDPRESS_POST_BACKUP_FAILED';
      err.httpStatus = status;
      throw err;
    }
    const preData = await readSafeResponseJson(preRes);
    const prevContent = preData && preData.content
      ? (typeof preData.content.raw === 'string' ? preData.content.raw : String(preData.content.rendered || ''))
      : '';
    const prevContentSha256 = sha256Text(prevContent);

    writeRollbackLedgerEntry(ledgerPath, {
      ts: nowIso,
      adapter: 'wordpress',
      action: 'wordpress_post_pre_update',
      targetId: postId,
      remoteId: postId,
      remoteUrl: endpoint,
      localSha256: null,
      prevRemoteUrl: endpoint,
      prevContentSha256,
      reversible: true,
      metadata: { prevContent },
    });
    ledgerEntriesWritten += 1;

    let nextContent = String((pp.body && pp.body.content) || '');
    for (const [itemId, realUrl] of uploadedUrlByItemId.entries()) {
      const placeholder = `{{MEDIA_URL:${itemId}}}`;
      if (nextContent.includes(placeholder)) {
        nextContent = nextContent.split(placeholder).join(escapeHtmlAttr(realUrl));
      }
    }

    const updateRes = await fetchWithTimeout(fetchImpl, endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: auth.headerValue,
      },
      body: JSON.stringify({ content: nextContent }),
    }, o.timeoutMs, { allowedHosts, dnsLookup: o.dnsLookup, verifyDns: o.verifyDns });
    if (!updateRes || !updateRes.ok) {
      const status = updateRes && Number.isFinite(updateRes.status) ? updateRes.status : 'unknown';
      const err = new Error(`WordPress post update failed for post "${postId}" (HTTP ${status}).`);
      err.code = 'WORDPRESS_POST_UPDATE_FAILED';
      err.httpStatus = status;
      throw err;
    }
    const newSha = sha256Text(nextContent);
    writeRollbackLedgerEntry(ledgerPath, {
      ts: nowIso,
      adapter: 'wordpress',
      action: 'wordpress_post_updated',
      targetId: postId,
      remoteId: postId,
      remoteUrl: endpoint,
      localSha256: newSha,
      prevRemoteUrl: endpoint,
      prevContentSha256,
      reversible: true,
      metadata: { replacements: Array.isArray(pp.replacements) ? pp.replacements.length : 0 },
    });
    ledgerEntriesWritten += 1;
    updatedPosts.push({ postId, endpoint, prevContentSha256, newContentSha256: newSha });
  }

  return {
    ok: true,
    adapter: 'wordpress',
    mode: 'applied',
    applied: true,
    liveRequestSent: true,
    ledgerPath,
    ledgerEntriesWritten,
    uploadedMedia,
    updatedPosts,
    disclaimer: ADVISORY_DISCLAIMER,
    complianceClaim: false,
  };
}

/**
 * Rolls back WordPress post edits & uploaded media using a verified rollback ledger.
 */
async function rollbackWordPressSync(ledgerPath, opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const absLedger = sanitizeLedgerPath(ledgerPath);
  const check = verifyRollbackLedger(absLedger);
  if (!check.valid) {
    const err = new Error(`Refusing rollback: ledger integrity check failed (${check.reason} at seq ${check.brokenAtSeq}).`);
    err.code = 'INVALID_ROLLBACK_LEDGER';
    throw err;
  }

  const allowedHosts = Array.isArray(o.allowedHosts) ? o.allowedHosts : [];
  const siteCheck = validateHttpsPublicUrl(String(o.siteUrl || ''), { allowedHosts });
  if (!siteCheck.valid) {
    const err = new Error(`Refusing WordPress rollback: unsafe siteUrl (${siteCheck.message})`);
    err.code = `UNSAFE_WORDPRESS_HOST_${siteCheck.reason}`;
    throw err;
  }
  const auth = buildWordPressAuthHeader(o.env || process.env);
  if (!auth) {
    const err = new Error('Refusing WordPress rollback: missing WP_BEARER_TOKEN or WP_USERNAME + WP_APP_PASSWORD.');
    err.code = 'MISSING_WORDPRESS_CREDENTIALS';
    throw err;
  }
  const fetchImpl = typeof o.fetchImpl === 'function' ? o.fetchImpl : (typeof globalThis.fetch === 'function' ? globalThis.fetch : null);
  if (!fetchImpl) {
    const err = new Error('Fetch API is unavailable for WordPress rollback.');
    err.code = 'FETCH_UNAVAILABLE';
    throw err;
  }

  const baseSite = siteCheck.url.replace(/\/+$/, '');
  const nowIso = o.nowIso || new Date().toISOString();
  const updatedPostIds = new Set(
    check.entries.filter((e) => e.adapter === 'wordpress' && e.action === 'wordpress_post_updated' && e.remoteId).map((e) => String(e.remoteId))
  );
  const alreadyRestoredPosts = new Set(
    check.entries.filter((e) => e.adapter === 'wordpress' && e.action === 'wordpress_post_rolled_back' && e.remoteId).map((e) => String(e.remoteId))
  );
  const alreadyDeletedMedia = new Set(
    check.entries.filter((e) => e.adapter === 'wordpress' && e.action === 'wordpress_media_rolled_back' && e.remoteId).map((e) => String(e.remoteId))
  );

  const restoredPosts = [];
  const deletedMedia = [];

  for (let i = check.entries.length - 1; i >= 0; i -= 1) {
    const entry = check.entries[i];
    if (entry.adapter !== 'wordpress') continue;
    if (
      entry.action === 'wordpress_post_pre_update' &&
      entry.remoteId &&
      updatedPostIds.has(String(entry.remoteId)) &&
      !alreadyRestoredPosts.has(String(entry.remoteId)) &&
      entry.metadata &&
      typeof entry.metadata.prevContent === 'string'
    ) {
      const postId = String(entry.remoteId);
      const endpoint = `${baseSite}/wp-json/wp/v2/posts/${encodeURIComponent(postId)}`;
      const res = await fetchWithTimeout(fetchImpl, endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: auth.headerValue,
        },
        body: JSON.stringify({ content: entry.metadata.prevContent }),
      }, o.timeoutMs, { allowedHosts, dnsLookup: o.dnsLookup, verifyDns: o.verifyDns });
      if (!res || !res.ok) {
        const err = new Error(`WordPress post rollback failed for "${postId}".`);
        err.code = 'WORDPRESS_ROLLBACK_FAILED';
        throw err;
      }
      alreadyRestoredPosts.add(postId);
      writeRollbackLedgerEntry(absLedger, {
        ts: nowIso,
        adapter: 'wordpress',
        action: 'wordpress_post_rolled_back',
        targetId: postId,
        remoteId: postId,
        remoteUrl: endpoint,
        localSha256: entry.prevContentSha256,
        prevRemoteUrl: endpoint,
        reversible: false,
        metadata: { restoredFromSeq: entry.seq },
      });
      restoredPosts.push(postId);
    } else if (
      entry.action === 'wordpress_media_uploaded' &&
      entry.remoteId &&
      !alreadyDeletedMedia.has(String(entry.remoteId))
    ) {
      const mediaId = String(entry.remoteId);
      const endpoint = `${baseSite}/wp-json/wp/v2/media/${encodeURIComponent(mediaId)}?force=true`;
      const res = await fetchWithTimeout(fetchImpl, endpoint, {
        method: 'DELETE',
        headers: { Authorization: auth.headerValue },
      }, o.timeoutMs, { allowedHosts, dnsLookup: o.dnsLookup, verifyDns: o.verifyDns });
      if (!res || !res.ok) {
        const err = new Error(`WordPress media rollback failed for "${mediaId}".`);
        err.code = 'WORDPRESS_ROLLBACK_FAILED';
        throw err;
      }
      alreadyDeletedMedia.add(mediaId);
      writeRollbackLedgerEntry(absLedger, {
        ts: nowIso,
        adapter: 'wordpress',
        action: 'wordpress_media_rolled_back',
        targetId: entry.targetId,
        remoteId: mediaId,
        remoteUrl: endpoint,
        localSha256: entry.localSha256,
        prevRemoteUrl: entry.remoteUrl,
        reversible: false,
        metadata: { deletedFromSeq: entry.seq },
      });
      deletedMedia.push(mediaId);
    }
  }

  return {
    ok: true,
    adapter: 'wordpress',
    rolledBack: true,
    ledgerPath: absLedger,
    ledgerValid: true,
    restoredPosts,
    deletedMedia,
    disclaimer: ADVISORY_DISCLAIMER,
    complianceClaim: false,
  };
}

function builtinValidateStaticPackage(packageDir, maxFileBytes = CLOUDFLARE_MAX_FILE_BYTES) {
  const absDir = path.resolve(packageDir);
  const blockers = [];
  if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) {
    return { ok: false, blockers: ['Package directory does not exist'], warnings: [], summary: { blockerCount: 1, warningCount: 0 } };
  }
  const indexPath = path.join(absDir, 'index.html');
  const startPath = path.join(absDir, '00_START_HERE.html');
  if (!fs.existsSync(indexPath) || !fs.existsSync(startPath)) {
    blockers.push('Missing index.html or 00_START_HERE.html');
  } else if (!readBoundedFileNoFollow(indexPath, maxFileBytes).equals(readBoundedFileNoFollow(startPath, maxFileBytes))) {
    blockers.push('index.html and 00_START_HERE.html do not match byte-for-byte');
  }
  const headersPath = path.join(absDir, '_headers');
  if (!fs.existsSync(headersPath)) {
    blockers.push('Missing _headers file');
  } else {
    const hdr = readBoundedFileNoFollow(headersPath, 1024 * 1024).toString('utf8');
    if (!/X-Robots-Tag\s*:\s*[^\r\n]*noindex/i.test(hdr) || !/nofollow/i.test(hdr)) {
      blockers.push('_headers missing X-Robots-Tag: noindex, nofollow');
    }
    if (!/X-Content-Type-Options\s*:\s*nosniff/i.test(hdr)) {
      blockers.push('_headers missing X-Content-Type-Options: nosniff');
    }
  }
  const robotsPath = path.join(absDir, 'robots.txt');
  if (!fs.existsSync(robotsPath) || !/Disallow\s*:\s*\//i.test(readBoundedFileNoFollow(robotsPath, 1024 * 1024).toString('utf8'))) {
    blockers.push('robots.txt missing Disallow: /');
  }
  const leakRe = /(?:[A-Za-z]:[\\/]+Users[\\/]+[A-Za-z0-9._-]+|file:\/\/\/[A-Za-z]:[\\/]|(?:^|[\s"'(=:])\/Users\/[A-Za-z0-9._-]+\/)/i;
  const textExts = new Set(['.html', '.htm', '.css', '.js', '.cjs', '.mjs', '.json', '.csv', '.txt', '.md', '.xml', '.svg']);
  const stack = [absDir];
  while (stack.length > 0) {
    const cur = stack.pop();
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, ent.name);
      if (ent.isSymbolicLink()) continue;
      if (ent.isDirectory()) {
        if (ent.name === '.git' || ent.name === 'node_modules') continue;
        stack.push(full);
      } else if (ent.isFile()) {
        const st = fs.lstatSync(full);
        if (st.isSymbolicLink()) continue;
        if (st.size > maxFileBytes) {
          blockers.push(`Oversized file (> ${maxFileBytes} B): ${path.relative(absDir, full)}`);
        }
        if (textExts.has(path.extname(ent.name).toLowerCase()) && st.size <= 10 * 1024 * 1024) {
          if (leakRe.test(readBoundedFileNoFollow(full, 10 * 1024 * 1024).toString('utf8'))) {
            blockers.push(`Host path leak detected in: ${path.relative(absDir, full)}`);
          }
        }
      }
    }
  }
  return {
    ok: blockers.length === 0,
    blockers,
    warnings: [],
    summary: { blockerCount: blockers.length, warningCount: 0 },
  };
}

function runPreDeployPackageValidator(packageDir, opts = {}) {
  if (typeof opts.validatePackageFn === 'function') {
    return opts.validatePackageFn({ dir: packageDir, maxFileBytes: CLOUDFLARE_MAX_FILE_BYTES });
  }
  for (const cand of [
    path.join(__dirname, 'validate_showcase_package.cjs'),
    path.join(__dirname, '..', '..', 'dev-tools', 'validate_showcase_package.cjs'),
  ]) {
    try {
      if (!fs.existsSync(cand)) continue;
      const validatorMod = require(cand);
      if (validatorMod && typeof validatorMod.validateShowcasePackage === 'function') {
        return validatorMod.validateShowcasePackage({ dir: packageDir, maxFileBytes: CLOUDFLARE_MAX_FILE_BYTES });
      }
    } catch (_) {
      // Try next candidate / fallback
    }
  }
  return builtinValidateStaticPackage(packageDir, CLOUDFLARE_MAX_FILE_BYTES);
}

/**
 * Opt-in Static Hub live deploy transport with pre-deploy showcase gate & rollback ledger.
 */
async function applyStaticHubDeploy(plan, opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const p = plan && typeof plan === 'object' ? plan : {};
  if (o.apply !== true) {
    const err = new Error('Refusing static-hub live deploy: pass apply: true explicitly (default is dry-run).');
    err.code = 'APPLY_OPT_IN_REQUIRED';
    throw err;
  }

  const env = o.env && typeof o.env === 'object' ? o.env : process.env;
  const hasCreds = Boolean(String(env.CLOUDFLARE_API_TOKEN || '').trim() || String(env.SQUARESPACE_API_KEY || '').trim());
  if (!hasCreds && o.deployerConfirmed !== true) {
    const err = new Error('Refusing static-hub live deploy: missing CLOUDFLARE_API_TOKEN / SQUARESPACE_API_KEY and deployerConfirmed !== true.');
    err.code = 'MISSING_STATIC_HUB_CREDENTIALS';
    throw err;
  }

  if (Array.isArray(p.blockedFiles) && p.blockedFiles.length > 0) {
    const err = new Error(`Refusing static-hub live deploy: plan contains ${p.blockedFiles.length} blocked file(s).`);
    err.code = 'STATIC_HUB_PLAN_HAS_BLOCKED_ITEMS';
    throw err;
  }
  if (p.summary && Number(p.summary.oversizedCount || 0) > 0) {
    const err = new Error('Refusing static-hub live deploy: plan contains file(s) exceeding 25 MiB cap.');
    err.code = 'OVERSIZED_EXCEEDS_25_MIB';
    throw err;
  }
  const itemsToCheck = Array.isArray(o.items) ? o.items : (Array.isArray(p.deployableFiles) ? p.deployableFiles : []);
  for (const it of itemsToCheck) {
    const qg = String(it && it.qualityGate || '').trim().toUpperCase();
    if (BLOCKED_QUALITY_GATES.has(qg) || (o.requireApprovedGate !== false && qg !== 'APPROVED_FOR_PUBLISH')) {
      const err = new Error(`Refusing static-hub live deploy: item "${it && it.id}" qualityGate is "${qg || 'UNSPECIFIED'}" (must be APPROVED_FOR_PUBLISH).`);
      err.code = 'QUALITY_GATE_NOT_APPROVED';
      throw err;
    }
  }

  const packageDir = o.packageDir || p.packageDir || '';
  if (!packageDir || !fs.existsSync(packageDir)) {
    const err = new Error('Refusing static-hub live deploy: packageDir does not exist.');
    err.code = 'MISSING_PACKAGE_DIR';
    throw err;
  }

  const validation = runPreDeployPackageValidator(packageDir, o);
  if (!validation || validation.ok !== true || (validation.summary && Number(validation.summary.blockerCount || 0) > 0)) {
    const count = validation && validation.summary ? validation.summary.blockerCount : (validation && Array.isArray(validation.blockers) ? validation.blockers.length : 1);
    const err = new Error(`Refusing static-hub live deploy: pre-deploy showcase gate failed with ${count} blocker(s).`);
    err.code = 'STATIC_HUB_PREDEPLOY_GATE_FAILED';
    err.validation = validation;
    throw err;
  }

  const rawLedger = o.ledgerPath || (o.rootDir ? path.join(path.resolve(o.rootDir), ROLLBACK_LEDGER_FILE) : '');
  if (!rawLedger) {
    const err = new Error('Refusing static-hub live deploy: ledgerPath (or rootDir) is required for pre-deploy rollback recording.');
    err.code = 'ROLLBACK_LEDGER_REQUIRED';
    throw err;
  }
  const ledgerPath = sanitizeLedgerPath(rawLedger);

  if (typeof o.deployImpl !== 'function') {
    const err = new Error('Static hub live deploy requires an explicit deployImpl transport (no implicit shell/wrangler execution).');
    err.code = 'DEPLOY_TRANSPORT_REQUIRED';
    throw err;
  }

  const nowIso = o.nowIso || new Date().toISOString();
  const indexPath = path.join(path.resolve(packageDir), 'index.html');
  const localSha256 = fs.existsSync(indexPath)
    ? crypto.createHash('sha256').update(readBoundedFileNoFollow(indexPath, CLOUDFLARE_MAX_FILE_BYTES)).digest('hex')
    : null;

  writeRollbackLedgerEntry(ledgerPath, {
    ts: nowIso,
    adapter: 'static-hub',
    action: 'static_hub_pre_deploy',
    targetId: path.basename(path.resolve(packageDir)),
    remoteId: null,
    remoteUrl: p.baseUrl || null,
    localSha256,
    prevRemoteUrl: o.previousDeployUrl || null,
    reversible: true,
    metadata: { platform: p.platform || 'cloudflare-pages', draftMode: p.draftMode !== false },
  });

  const deployResult = await o.deployImpl({
    plan: p,
    packageDir: path.resolve(packageDir),
    platform: p.platform || 'cloudflare-pages',
    draftMode: p.draftMode !== false,
    validation,
  });

  writeRollbackLedgerEntry(ledgerPath, {
    ts: nowIso,
    adapter: 'static-hub',
    action: 'static_hub_deployed',
    targetId: path.basename(path.resolve(packageDir)),
    remoteId: deployResult && deployResult.deploymentId ? String(deployResult.deploymentId) : null,
    remoteUrl: deployResult && deployResult.url ? String(deployResult.url) : null,
    localSha256,
    prevRemoteUrl: o.previousDeployUrl || null,
    reversible: true,
    metadata: { platform: p.platform || 'cloudflare-pages' },
  });

  return {
    ok: true,
    adapter: 'static-hub',
    mode: 'applied',
    applied: true,
    platform: p.platform || 'cloudflare-pages',
    packageDir: path.resolve(packageDir),
    ledgerPath,
    validation,
    deployResult,
    disclaimer: ADVISORY_DISCLAIMER,
    complianceClaim: false,
  };
}

const SAFE_CF_PROJECT_RE = /^[a-z0-9][a-z0-9-]{0,62}$/i;
const SAFE_CF_DEPLOYMENT_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/;
const SAFE_ID_TOKEN_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const SAFE_DRIVE_ID_RE = /^[A-Za-z0-9!._-]{4,160}$/;
const SAFE_SFTP_FILENAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,140}$/;
const SHELL_META_RE = /[;&|`$(){}<>'"\\!\r\n\0*?~#]/;

/**
 * Roll back a Cloudflare Pages Static Hub deployment (dry-run default).
 * Refuses execution unless dryRun === false, deployerConfirmed === true,
 * rollbackLedgerPath is valid, and an explicit deployImpl transport is provided.
 */
async function rollbackStaticHubDeploy(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const projectName = String(o.projectName || '').trim();
  const deploymentId = String(o.deploymentId || '').trim();
  if (!SAFE_CF_PROJECT_RE.test(projectName)) {
    const err = new Error(`Invalid Cloudflare Pages projectName "${projectName}".`);
    err.code = 'INVALID_PROJECT_NAME';
    throw err;
  }
  if (!SAFE_CF_DEPLOYMENT_ID_RE.test(deploymentId)) {
    const err = new Error(`Invalid Cloudflare Pages deploymentId "${deploymentId}".`);
    err.code = 'INVALID_DEPLOYMENT_ID';
    throw err;
  }

  const dryRun = o.dryRun !== false;
  const command = ['wrangler', 'pages', 'deployment', 'rollback', deploymentId, '--project-name', projectName];
  const nowIso = o.nowIso || new Date().toISOString();

  if (dryRun) {
    return {
      ok: true,
      adapter: 'static-hub',
      action: 'rollback_static_hub',
      dryRun: true,
      applied: false,
      executed: false,
      projectName,
      deploymentId,
      command,
      ledgerPath: o.rollbackLedgerPath ? sanitizeLedgerPath(o.rollbackLedgerPath) : null,
      disclaimer: ADVISORY_DISCLAIMER,
      complianceClaim: false,
    };
  }

  if (o.deployerConfirmed !== true) {
    const err = new Error('Refusing static-hub rollback: pass deployerConfirmed: true explicitly.');
    err.code = 'DEPLOYER_CONFIRMATION_REQUIRED';
    throw err;
  }

  const rawLedger = o.rollbackLedgerPath || o.ledgerPath || '';
  if (!rawLedger) {
    const err = new Error('Refusing static-hub rollback: rollbackLedgerPath is required.');
    err.code = 'ROLLBACK_LEDGER_REQUIRED';
    throw err;
  }
  const absLedger = sanitizeLedgerPath(rawLedger);
  const ledgerCheck = verifyRollbackLedger(absLedger);
  if (!ledgerCheck.valid) {
    const err = new Error(`Refusing static-hub rollback: ledger integrity check failed (${ledgerCheck.reason} at seq ${ledgerCheck.brokenAtSeq}).`);
    err.code = 'INVALID_ROLLBACK_LEDGER';
    throw err;
  }

  if (typeof o.deployImpl !== 'function') {
    const err = new Error('Static hub rollback requires an explicit deployImpl transport (no implicit shell/wrangler execution).');
    err.code = 'DEPLOY_TRANSPORT_REQUIRED';
    throw err;
  }

  const deployResult = await o.deployImpl({
    projectName,
    deploymentId,
    command,
    rollbackLedgerPath: absLedger,
  });

  writeRollbackLedgerEntry(absLedger, {
    ts: nowIso,
    adapter: 'static-hub',
    action: 'rollback_static_hub',
    targetId: projectName,
    remoteId: deploymentId,
    remoteUrl: deployResult && deployResult.url ? String(deployResult.url) : null,
    localSha256: null,
    prevRemoteUrl: null,
    reversible: false,
    metadata: {
      projectName,
      deploymentId,
      command: command.join(' '),
      result: deployResult && typeof deployResult === 'object' ? redactSecretsDeep(deployResult) : null,
    },
  });

  return {
    ok: true,
    adapter: 'static-hub',
    action: 'rollback_static_hub',
    dryRun: false,
    applied: true,
    executed: true,
    projectName,
    deploymentId,
    command,
    ledgerPath: absLedger,
    ledgerValid: true,
    deployResult,
    disclaimer: ADVISORY_DISCLAIMER,
    complianceClaim: false,
  };
}

const MATCH_STOPWORDS = new Set(['the', 'of', 'and', 'for', 'to', 'in', 'on', 'a', 'an', 'pdf', 'doc', 'docx', 'html', 'file', 'document', 'resource']);

function tokenizeForMatch(text) {
  const cleaned = String(text || '')
    .toLowerCase()
    .replace(/\.[a-z0-9]{1,8}$/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const out = new Set();
  for (const tok of cleaned.split(/\s+/)) {
    if (!tok || tok.length < 2 || MATCH_STOPWORDS.has(tok)) continue;
    out.add(tok);
  }
  return out;
}

function jaccardScore(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersect = 0;
  for (const tok of setA) {
    if (setB.has(tok)) intersect += 1;
  }
  const union = setA.size + setB.size - intersect;
  return union > 0 ? intersect / union : 0;
}

function normalizedBasename(raw) {
  const s = String(raw || '').split(/[?#]/)[0];
  const base = path.basename(s.replace(/\\/g, '/'));
  return base.toLowerCase().replace(/\.[a-z0-9]{1,8}$/i, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/**
 * Deterministic Day-1 Finalsite CSV fuzzy-matcher.
 * Categorizes rows into EXACT_UUID, HIGH_CONFIDENCE, AMBIGUOUS_NEEDS_HUMAN, or UNMATCHED.
 * Never auto-claims ambiguous rows or duplicate URL collisions.
 */
function matchFinalsiteExportCsv(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const rawThreshold = Number(o.threshold);
  const threshold = Number.isFinite(rawThreshold) ? Math.min(0.99, Math.max(0.3, rawThreshold)) : 0.72;
  const nowIso = o.nowIso || new Date().toISOString();

  const rawManifestList = Array.isArray(o.manifestRows)
    ? o.manifestRows
    : (typeof o.manifestCsv === 'string' && o.manifestCsv.trim() ? parseCsv(o.manifestCsv).rows : []);
  const manifestRows = normalizeFinalsiteManifestRows(rawManifestList).map((r, idx) => {
    const raw = rawManifestList[idx] || {};
    const get = buildNormalizedFieldGetter(raw);
    const uuid = get('UUID', 'uuid', 'ResourceUUID', 'FinalsiteUUID', 'resource_uuid') || r.id;
    return { ...r, uuid: String(uuid || '').trim() };
  });

  const parsedExport = parseCsv(String(o.finalsiteCsvText || o.finalsiteCsv || ''));
  const exportRows = parsedExport.rows.map((row, idx) => {
    const get = buildNormalizedFieldGetter(row);
    const uuid = get('UUID', 'uuid', 'ResourceID', 'resource_id', 'Resource UUID', 'ID', 'id') || `fs-${idx + 1}`;
    const url = get('URL', 'Resource URL', 'ResourceURL', 'PublicURL', 'File Path', 'FilePath', 'Href', 'SourceURL', 'Link');
    const title = get('Title', 'Name', 'ResourceTitle', 'Document Title');
    const fileName = get('Filename', 'FileName', 'File', 'File Name', 'File Path');
    const folder = get('Folder', 'Collection', 'Category', 'Path');
    const bytes = parseByteCount(get('Bytes', 'FileSize', 'Size', 'size_bytes'));
    return {
      index: idx,
      uuid: String(uuid || '').trim(),
      url: String(url || '').trim(),
      title: String(title || fileName || uuid).trim(),
      fileName: String(fileName || '').trim(),
      folder: String(folder || '').trim(),
      bytes,
      tokens: tokenizeForMatch(`${title} ${fileName}`),
      baseName: normalizedBasename(fileName || url || title),
    };
  });

  const byUuid = new Map();
  const byUrlCount = new Map();
  for (const er of exportRows) {
    const uk = er.uuid.toLowerCase();
    if (uk) {
      if (!byUuid.has(uk)) byUuid.set(uk, []);
      byUuid.get(uk).push(er);
    }
    if (er.url) {
      const urlKey = er.url.toLowerCase().replace(/#.*$/, '');
      byUrlCount.set(urlKey, (byUrlCount.get(urlKey) || 0) + 1);
    }
  }

  const matches = [];
  for (const mr of manifestRows) {
    const mUuidKey = mr.uuid.toLowerCase();
    const uuidHits = mUuidKey ? (byUuid.get(mUuidKey) || []) : [];

    if (uuidHits.length === 1) {
      const hit = uuidHits[0];
      const urlCollides = hit.url && (byUrlCount.get(hit.url.toLowerCase().replace(/#.*$/, '')) || 0) > 1;
      matches.push({
        matchStatus: urlCollides ? 'AMBIGUOUS_NEEDS_HUMAN' : 'EXACT_UUID',
        docId: mr.id,
        manifestTitle: mr.title,
        finalsiteUuid: hit.uuid,
        finalsiteTitle: hit.title,
        existingUrl: hit.url,
        proposedUrl: mr.targetUrl || '',
        confidenceScore: 1.0,
        reason: urlCollides ? 'exact_uuid_but_duplicate_export_url' : 'exact_uuid_match',
        candidates: [{ uuid: hit.uuid, title: hit.title, url: hit.url, score: 1.0 }],
        requiresHumanReview: urlCollides,
        complianceClaim: false,
      });
      continue;
    }
    if (uuidHits.length > 1) {
      matches.push({
        matchStatus: 'AMBIGUOUS_NEEDS_HUMAN',
        docId: mr.id,
        manifestTitle: mr.title,
        finalsiteUuid: '',
        finalsiteTitle: '',
        existingUrl: '',
        proposedUrl: '',
        confidenceScore: 0.9,
        reason: 'multiple_export_rows_share_uuid',
        candidates: uuidHits.map((h) => ({ uuid: h.uuid, title: h.title, url: h.url, score: 0.9 })),
        requiresHumanReview: true,
        complianceClaim: false,
      });
      continue;
    }

    const mTokens = tokenizeForMatch(`${mr.title} ${mr.sourceRelPath || ''} ${mr.targetSlug || ''}`);
    const mBase = normalizedBasename(mr.sourceRelPath || mr.targetSlug || mr.title);
    const scored = [];
    for (const er of exportRows) {
      const jac = jaccardScore(mTokens, er.tokens);
      const baseMatch = mBase && er.baseName && mBase === er.baseName ? 0.35 : 0;
      const score = Number(Math.min(1.0, jac + baseMatch).toFixed(4));
      if (score >= 0.40) {
        scored.push({ er, score, jaccard: Number(jac.toFixed(4)), baseMatch: baseMatch > 0 });
      }
    }
    scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.er.uuid.localeCompare(b.er.uuid)));

    if (scored.length === 0) {
      matches.push({
        matchStatus: 'UNMATCHED',
        docId: mr.id,
        manifestTitle: mr.title,
        finalsiteUuid: '',
        finalsiteTitle: '',
        existingUrl: '',
        proposedUrl: '',
        confidenceScore: 0,
        reason: 'no_candidate_above_floor',
        candidates: [],
        requiresHumanReview: true,
        complianceClaim: false,
      });
      continue;
    }

    const top = scored[0];
    const second = scored[1] || null;
    const margin = second ? Number((top.score - second.score).toFixed(4)) : 1.0;
    const urlCollides = top.er.url && (byUrlCount.get(top.er.url.toLowerCase().replace(/#.*$/, '')) || 0) > 1;
    const isHighConfidence = top.score >= threshold && margin >= 0.12 && !urlCollides;

    if (isHighConfidence) {
      matches.push({
        matchStatus: 'HIGH_CONFIDENCE',
        docId: mr.id,
        manifestTitle: mr.title,
        finalsiteUuid: top.er.uuid,
        finalsiteTitle: top.er.title,
        existingUrl: top.er.url,
        proposedUrl: mr.targetUrl || '',
        confidenceScore: top.score,
        reason: top.baseMatch ? 'basename_and_token_match' : 'high_jaccard_token_match',
        candidates: scored.slice(0, 3).map((c) => ({ uuid: c.er.uuid, title: c.er.title, url: c.er.url, score: c.score })),
        requiresHumanReview: true,
        complianceClaim: false,
      });
    } else {
      matches.push({
        matchStatus: 'AMBIGUOUS_NEEDS_HUMAN',
        docId: mr.id,
        manifestTitle: mr.title,
        finalsiteUuid: '',
        finalsiteTitle: '',
        existingUrl: '',
        proposedUrl: '',
        confidenceScore: top.score,
        reason: urlCollides
          ? 'duplicate_export_url_collision'
          : (top.score >= threshold ? 'insufficient_margin_between_candidates' : 'below_high_confidence_threshold'),
        candidates: scored.slice(0, 3).map((c) => ({ uuid: c.er.uuid, title: c.er.title, url: c.er.url, score: c.score })),
        requiresHumanReview: true,
        complianceClaim: false,
      });
    }
  }

  const csvHeaders = [
    'MatchStatus',
    'DocID',
    'ManifestTitle',
    'FinalsiteResourceID',
    'FinalsiteTitle',
    'ExistingURL',
    'ProposedURL',
    'ConfidenceScore',
    'MatchReason',
    'RequiresHumanReview',
    'ComplianceClaim',
  ];
  const csvRows = matches.map((m) => ({
    MatchStatus: m.matchStatus,
    DocID: m.docId,
    ManifestTitle: m.manifestTitle,
    FinalsiteResourceID: m.finalsiteUuid,
    FinalsiteTitle: m.finalsiteTitle,
    ExistingURL: m.existingUrl,
    ProposedURL: m.proposedUrl,
    ConfidenceScore: m.confidenceScore.toFixed(2),
    MatchReason: m.reason,
    RequiresHumanReview: m.requiresHumanReview ? 'YES' : 'NO',
    ComplianceClaim: 'NO',
  }));

  const count = (status) => matches.filter((m) => m.matchStatus === status).length;
  return {
    schema: SCHEMA_VERSION,
    adapter: 'finalsite-match',
    generatedAt: nowIso,
    threshold,
    summary: {
      totalManifestRows: manifestRows.length,
      totalFinalsiteRows: exportRows.length,
      exactUuidCount: count('EXACT_UUID'),
      highConfidenceCount: count('HIGH_CONFIDENCE'),
      ambiguousCount: count('AMBIGUOUS_NEEDS_HUMAN'),
      unmatchedCount: count('UNMATCHED'),
    },
    matches,
    replacementCsv: toFormulaSafeCsv(csvHeaders, csvRows),
    disclaimer: ADVISORY_DISCLAIMER,
    complianceClaim: false,
  };
}

function assertSafeIdToken(val, fieldName) {
  const s = String(val == null ? '' : val).trim();
  if (!s || s.includes('..') || !SAFE_ID_TOKEN_RE.test(s)) {
    const err = new Error(`Invalid ${fieldName} "${s}".`);
    err.code = `INVALID_${fieldName.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
    throw err;
  }
  return s;
}

function gateEcosystemItems(rawItems) {
  const items = Array.isArray(rawItems) ? rawItems : [];
  const ready = [];
  const blocked = [];
  for (let i = 0; i < items.length; i += 1) {
    const it = items[i] && typeof items[i] === 'object' ? items[i] : {};
    const id = sanitizeText(it.id || `item-${i + 1}`, 120);
    const title = sanitizeText(it.title || id, 250);
    const qg = String(it.qualityGate || '').trim().toUpperCase();
    const stale = Boolean(it.stale || it.hasStaleArtifacts || String(it.status || '').toUpperCase() === 'STALE_REGENERATION_REQUIRED');
    if (stale) {
      blocked.push({ id, title, reason: 'STALE_REGENERATION_REQUIRED', qualityGate: qg || 'UNSPECIFIED' });
      continue;
    }
    if (qg !== 'APPROVED_FOR_PUBLISH' || BLOCKED_QUALITY_GATES.has(qg)) {
      blocked.push({ id, title, reason: 'QUALITY_GATE_NOT_APPROVED', qualityGate: qg || 'UNSPECIFIED' });
      continue;
    }
    ready.push({
      id,
      title,
      uuid: it.uuid ? sanitizeText(String(it.uuid), 128) : id,
      fileName: path.basename(String(it.fileName || it.sourceRelPath || `${sanitizeSlug(title || id)}.pdf`)),
      sha256: sanitizeText(it.sha256 || '', 128).toLowerCase(),
      bytes: parseByteCount(it.bytes),
      altText: sanitizeText(it.altText || '', 500),
      mimeType: inferMimeType(it.fileName || it.sourceRelPath || '.pdf', it.mimeType),
      qualityGate: qg,
    });
  }
  return { ready, blocked };
}

function requireValidatedHttpsSite(siteUrl, allowedHosts, label) {
  const check = validateHttpsPublicUrl(String(siteUrl || ''), { allowedHosts: Array.isArray(allowedHosts) ? allowedHosts : [] });
  if (!check.valid) {
    const err = new Error(`Refusing ${label} plan: unsafe siteUrl (${check.message})`);
    err.code = `UNSAFE_${label.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_HOST_${check.reason}`;
    throw err;
  }
  return check;
}

function stampEcosystemEnvelope(platform, siteUrl, readyCount, blocked, payloads, extra = {}) {
  return {
    schema: SCHEMA_VERSION,
    adapter: platform,
    platform,
    mode: 'dry-run',
    applied: false,
    httpPermitted: false,
    liveRequestSent: false,
    siteUrl,
    ledgerFile: ROLLBACK_LEDGER_FILE,
    requiresHumanReview: true,
    complianceClaim: false,
    summary: {
      totalItems: readyCount + blocked.length,
      readyCount,
      blockedCount: blocked.length,
    },
    payloads,
    blockedItems: blocked,
    disclaimer: ADVISORY_DISCLAIMER,
    ...extra,
  };
}

function buildApptegyThrillsharePlan(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const siteCheck = requireValidatedHttpsSite(o.siteUrl, o.allowedHosts, 'apptegy');
  const orgId = o.organizationId ? assertSafeIdToken(o.organizationId, 'organizationId') : null;
  const folderId = o.folderId ? assertSafeIdToken(o.folderId, 'folderId') : null;
  const { ready, blocked } = gateEcosystemItems(o.items);
  const base = siteCheck.url.replace(/\/+$/, '');
  const payloads = ready.map((it) => ({
    itemId: it.id,
    method: 'POST',
    endpoint: `${base}/api/documents`,
    body: {
      title: it.title,
      file_name: sanitizeHeaderToken(it.fileName, 140),
      mime_type: it.mimeType,
      alt_text: it.altText,
      organization_id: orgId,
      folder_id: folderId,
      alloflow_sha256: it.sha256,
      alloflow_quality_gate: 'APPROVED_FOR_PUBLISH',
      alloflow_compliance_claim: false,
    },
  }));
  return stampEcosystemEnvelope('apptegy', siteCheck.url, ready.length, blocked, payloads, {
    credentialsRequired: ['APPTEGY_API_TOKEN'],
    organizationId: orgId,
    folderId,
  });
}

function buildCivicPlusPlan(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const siteCheck = requireValidatedHttpsSite(o.siteUrl, o.allowedHosts, 'civicplus');
  const mod = String(o.module || 'DocumentCenter').trim();
  if (mod !== 'DocumentCenter' && mod !== 'AgendaCenter') {
    const err = new Error(`Unsupported CivicPlus module "${mod}". Use "DocumentCenter" or "AgendaCenter".`);
    err.code = 'INVALID_CIVICPLUS_MODULE';
    throw err;
  }
  const categoryId = o.categoryId ? assertSafeIdToken(o.categoryId, 'categoryId') : null;
  const { ready, blocked } = gateEcosystemItems(o.items);
  const base = siteCheck.url.replace(/\/+$/, '');
  const payloads = ready.map((it) => ({
    itemId: it.id,
    method: 'POST',
    endpoint: mod === 'AgendaCenter'
      ? `${base}/AgendaCenter/UpdateFile/${encodeURIComponent(categoryId || 'default')}`
      : `${base}/DocumentCenter/View/${encodeURIComponent(it.id)}`,
    body: {
      module: mod,
      categoryId,
      displayName: it.title,
      fileName: sanitizeHeaderToken(it.fileName, 140),
      description: it.altText,
      sha256: it.sha256,
      qualityGate: 'APPROVED_FOR_PUBLISH',
      complianceClaim: false,
    },
  }));
  return stampEcosystemEnvelope('civicplus', siteCheck.url, ready.length, blocked, payloads, {
    credentialsRequired: ['CIVICPLUS_API_KEY'],
    module: mod,
    categoryId,
  });
}

function buildDrupalJsonApiPlan(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const siteCheck = requireValidatedHttpsSite(o.siteUrl, o.allowedHosts, 'drupal');
  const mediaBundle = assertSafeIdToken(o.mediaBundle || 'document', 'mediaBundle');
  const { ready, blocked } = gateEcosystemItems(o.items);
  const base = siteCheck.url.replace(/\/+$/, '');
  const payloads = ready.map((it) => {
    const entityId = assertSafeIdToken(it.uuid || it.id, 'drupalUuid');
    return {
      itemId: it.id,
      method: 'PATCH',
      endpoint: `${base}/jsonapi/media/${encodeURIComponent(mediaBundle)}/${encodeURIComponent(entityId)}`,
      headers: { 'Content-Type': 'application/vnd.api+json', Accept: 'application/vnd.api+json' },
      body: {
        data: {
          type: `media--${mediaBundle}`,
          id: entityId,
          attributes: {
            name: it.title,
            field_media_sha256: it.sha256,
            field_alt_text: it.altText,
            status: true,
          },
        },
      },
    };
  });
  return stampEcosystemEnvelope('drupal', siteCheck.url, ready.length, blocked, payloads, {
    credentialsRequired: ['DRUPAL_OAUTH_TOKEN'],
    mediaBundle,
  });
}

function buildLmsCoursePlan(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const platform = String(o.platform || 'canvas').trim().toLowerCase();
  if (platform !== 'canvas' && platform !== 'blackboard') {
    const err = new Error(`Unsupported LMS platform "${platform}". Use "canvas" or "blackboard".`);
    err.code = 'UNSUPPORTED_LMS_PLATFORM';
    throw err;
  }
  const siteCheck = requireValidatedHttpsSite(o.baseUrl || o.siteUrl, o.allowedHosts, platform);
  const courseId = assertSafeIdToken(o.courseId, 'courseId');
  const { ready, blocked } = gateEcosystemItems(o.items);
  const base = siteCheck.url.replace(/\/+$/, '');
  const payloads = ready.map((it) => ({
    itemId: it.id,
    method: 'POST',
    endpoint: platform === 'canvas'
      ? `${base}/api/v1/courses/${encodeURIComponent(courseId)}/files`
      : `${base}/learn/api/public/v1/courses/${encodeURIComponent(courseId)}/contents`,
    body: platform === 'canvas'
      ? {
        name: sanitizeHeaderToken(it.fileName, 140),
        content_type: it.mimeType,
        size: it.bytes,
        on_duplicate: 'rename',
        locked: false,
        alloflow_sha256: it.sha256,
        alloflow_alt_text: it.altText,
      }
      : {
        title: it.title,
        body: it.altText,
        contentHandler: { id: 'resource/x-bb-file' },
        availability: { available: 'Yes' },
        alloflow_sha256: it.sha256,
      },
  }));
  return stampEcosystemEnvelope(platform, siteCheck.url, ready.length, blocked, payloads, {
    credentialsRequired: [platform === 'canvas' ? 'CANVAS_API_TOKEN' : 'BLACKBOARD_OAUTH_TOKEN'],
    courseId,
  });
}

function buildSharePointGraphPlan(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const rawSite = String(o.siteUrl || 'https://graph.microsoft.com').trim();
  const siteCheck = requireValidatedHttpsSite(rawSite, o.allowedHosts, 'sharepoint');
  if (siteCheck.host !== 'graph.microsoft.com' && (!Array.isArray(o.allowedHosts) || o.allowedHosts.length === 0)) {
    const err = new Error(`Refusing sharepoint plan: host "${siteCheck.host}" must be graph.microsoft.com or explicitly allow-listed via allowedHosts.`);
    err.code = 'DISALLOWED_SHAREPOINT_HOST';
    throw err;
  }
  const driveId = String(o.driveId || '').trim();
  if (!SAFE_DRIVE_ID_RE.test(driveId)) {
    const err = new Error(`Invalid SharePoint driveId "${driveId}".`);
    err.code = 'INVALID_DRIVE_ID';
    throw err;
  }
  const folderPath = String(o.folderPath || 'Accessible').trim().replace(/^\/+|\/+$/g, '');
  if (folderPath && (folderPath.includes('..') || folderPath.includes('\\') || SHELL_META_RE.test(folderPath))) {
    const err = new Error(`Unsafe SharePoint folderPath "${folderPath}".`);
    err.code = 'UNSAFE_SHAREPOINT_PATH';
    throw err;
  }
  const { ready, blocked } = gateEcosystemItems(o.items);
  const base = siteCheck.url.replace(/\/+$/, '');
  const payloads = ready.map((it) => {
    const safeFile = assertSafeIdToken(it.fileName.replace(/\s+/g, '_'), 'fileName');
    const relTarget = folderPath ? `${folderPath}/${safeFile}` : safeFile;
    return {
      itemId: it.id,
      method: 'PUT',
      endpoint: `${base}/v1.0/drives/${encodeURIComponent(driveId)}/root:/${relTarget.split('/').map(encodeURIComponent).join('/')}:/content`,
      headers: { 'Content-Type': it.mimeType },
      body: {
        '@microsoft.graph.conflictBehavior': 'rename',
        name: safeFile,
        description: it.altText,
        alloflow_sha256: it.sha256,
        alloflow_quality_gate: 'APPROVED_FOR_PUBLISH',
      },
    };
  });
  return stampEcosystemEnvelope('sharepoint', siteCheck.url, ready.length, blocked, payloads, {
    credentialsRequired: ['MS_GRAPH_ACCESS_TOKEN'],
    driveId,
    folderPath,
  });
}

function validateSafeSftpRemoteDir(rawDir) {
  const s = String(rawDir == null ? '' : rawDir).trim();
  if (!s) {
    const err = new Error('SFTP remoteDir is required.');
    err.code = 'INVALID_SFTP_PATH';
    throw err;
  }
  if (SHELL_META_RE.test(s) || /\s/.test(s) || s.startsWith('-')) {
    const err = new Error(`Rejected unsafe characters in SFTP remoteDir "${s}".`);
    err.code = 'UNSAFE_SFTP_PATH';
    throw err;
  }
  const parts = s.split('/');
  for (const part of parts) {
    if (part === '..') {
      const err = new Error(`Rejected path traversal in SFTP remoteDir "${s}".`);
      err.code = 'PATH_TRAVERSAL';
      throw err;
    }
  }
  return s.replace(/\/+$/, '') || '/';
}

function validateSafeSftpHost(rawHost) {
  const host = String(rawHost || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!host || SHELL_META_RE.test(host) || /\s/.test(host) || host.includes('/') || host.includes(':')) {
    const err = new Error(`Invalid SFTP remoteHost "${rawHost}".`);
    err.code = 'INVALID_SFTP_HOST';
    throw err;
  }
  if (isInternalHostname(host) || isPrivateOrReservedIp(host)) {
    const err = new Error(`Rejected private/loopback/internal SFTP remoteHost "${host}".`);
    err.code = 'PRIVATE_OR_LOOPBACK_HOST';
    throw err;
  }
  return host;
}

function buildSftpDropPlan(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const remoteHost = validateSafeSftpHost(o.remoteHost || o.host);
  const remoteDir = validateSafeSftpRemoteDir(o.remoteDir || '/accessible');
  const port = o.port == null ? 22 : Number(o.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    const err = new Error(`Invalid SFTP port "${o.port}".`);
    err.code = 'INVALID_SFTP_PORT';
    throw err;
  }
  const { ready, blocked } = gateEcosystemItems(o.items);
  const batchCommands = [];
  const checksumLines = [];
  const payloads = [];

  for (const it of ready) {
    if (SHELL_META_RE.test(it.fileName) || it.fileName.includes('..') || !SAFE_SFTP_FILENAME_RE.test(it.fileName)) {
      const err = new Error(`Rejected unsafe SFTP fileName "${it.fileName}".`);
      err.code = 'UNSAFE_SFTP_FILENAME';
      throw err;
    }
    const baseDir = remoteDir === '/' ? '' : remoteDir;
    const tmpTarget = `${baseDir}/.${it.fileName}.${it.sha256 ? it.sha256.slice(0, 8) : 'tmp'}.part`;
    const finalTarget = `${baseDir}/${it.fileName}`;
    batchCommands.push(`put ${it.fileName} ${tmpTarget}`);
    batchCommands.push(`rename ${tmpTarget} ${finalTarget}`);
    if (it.sha256) {
      checksumLines.push(`${it.sha256}  ${it.fileName}`);
    }
    payloads.push({
      itemId: it.id,
      fileName: it.fileName,
      remoteTempPath: tmpTarget,
      remoteFinalPath: finalTarget,
      sha256: it.sha256,
      bytes: it.bytes,
    });
  }

  return stampEcosystemEnvelope('sftp', null, ready.length, blocked, payloads, {
    credentialsRequired: ['SFTP_USERNAME', 'SFTP_PRIVATE_KEY_PATH'],
    remoteHost,
    port,
    remoteDir,
    sftpBatchCommands: batchCommands,
    checksumsSha256: checksumLines.join('\n') + (checksumLines.length ? '\n' : ''),
  });
}

const CMS_ECOSYSTEM_ADAPTERS = Object.freeze({
  apptegy: buildApptegyThrillsharePlan,
  civicplus: buildCivicPlusPlan,
  drupal: buildDrupalJsonApiPlan,
  canvas: (opts) => buildLmsCoursePlan({ ...opts, platform: 'canvas' }),
  blackboard: (opts) => buildLmsCoursePlan({ ...opts, platform: 'blackboard' }),
  sharepoint: buildSharePointGraphPlan,
  sftp: buildSftpDropPlan,
});

function buildEcosystemSyncPlan(platform, opts = {}) {
  const key = String(platform || '').trim().toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(CMS_ECOSYSTEM_ADAPTERS, key)) {
    const err = new Error(`Unsupported CMS ecosystem platform "${platform}". Allowed: ${Object.keys(CMS_ECOSYSTEM_ADAPTERS).join(', ')}`);
    err.code = 'UNSUPPORTED_ECOSYSTEM_PLATFORM';
    throw err;
  }
  return CMS_ECOSYSTEM_ADAPTERS[key](opts);
}

module.exports = {
  SCHEMA_VERSION,
  CLOUDFLARE_MAX_FILE_BYTES,
  ROLLBACK_LEDGER_FILE,
  ADVISORY_DISCLAIMER,
  ALLOWED_DRIVE_HOSTS,
  CMS_ECOSYSTEM_ADAPTERS,
  csvEscape,
  toFormulaSafeCsv,
  parseCsv,
  validateHttpsPublicUrl,
  isPrivateOrReservedIp,
  resolveAndVerifyPublicHost,
  shouldVerifyDns,
  readBoundedResponseText,
  sanitizeSlug,
  writeRollbackLedgerEntry,
  verifyRollbackLedger,
  planFinalsiteSync,
  matchFinalsiteExportCsv,
  planWordPressSync,
  applyWordPressSync,
  rollbackWordPressSync,
  planStaticHubDeploy,
  applyStaticHubDeploy,
  rollbackStaticHubDeploy,
  buildApptegyThrillsharePlan,
  buildCivicPlusPlan,
  buildDrupalJsonApiPlan,
  buildLmsCoursePlan,
  buildSharePointGraphPlan,
  buildSftpDropPlan,
  buildEcosystemSyncPlan,
  normalizeDriveIntakeItem,
  ...require('./cms_discovery_scanners.cjs'),
};
