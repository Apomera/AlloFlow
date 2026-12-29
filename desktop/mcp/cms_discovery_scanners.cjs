'use strict';

/**
 * AlloFlow Read-Only Cloud / LMS Document Discovery Scanners (Wave 44).
 *
 * Strictly read-only, bounded pagination (maxPages <= 20), strict SSRF/host
 * validation reusing `CmsAdapters.validateHttpsPublicUrl`, bearer-token/secret/
 * cookie redaction, and injectable `fetchImpl` for 100% offline testing.
 * Never certifies WCAG or PDF/UA conformance (`advisoryOnly: true`, `complianceClaim: false`).
 */

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx', '.pptx', '.xlsx']);
const MAX_PAGES_HARD_CAP = 20;
const MAX_JSON_RESPONSE_BYTES = 10 * 1024 * 1024;
const DEFAULT_TIMEOUT_MS = 12000;
const REDACT_VALUE = '[REDACTED]';

function getValidateHttpsPublicUrl() {
  return require('./cms_adapters.cjs').validateHttpsPublicUrl;
}

function redactSecretString(raw, token) {
  let out = String(raw == null ? '' : raw);
  if (token && String(token).length >= 4) {
    out = out.split(String(token)).join(REDACT_VALUE);
  }
  out = out.replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, `Bearer ${REDACT_VALUE}`);
  out = out.replace(/(access_token|token|secret|cookie|authorization)=([^&\s]+)/gi, `$1=${REDACT_VALUE}`);
  return out;
}

function redactSecretsDeep(value, token) {
  if (value == null) return value;
  if (typeof value === 'string') return redactSecretString(value, token);
  if (Array.isArray(value)) return value.map((v) => redactSecretsDeep(v, token));
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (/(?:authorization|cookie|token|secret|password|apikey|api_key)/i.test(k)) {
        out[k] = REDACT_VALUE;
      } else {
        out[k] = redactSecretsDeep(v, token);
      }
    }
    return out;
  }
  return value;
}

function extractExt(nameOrUrl) {
  const s = String(nameOrUrl || '').split('?')[0].split('#')[0].trim().toLowerCase();
  const dot = s.lastIndexOf('.');
  if (dot < 0) return '';
  return s.slice(dot);
}

function isAllowedDoc(nameOrUrl, mimeType) {
  const ext = extractExt(nameOrUrl);
  if (ALLOWED_EXTENSIONS.has(ext)) return true;
  const mt = String(mimeType || '').toLowerCase();
  return (
    mt === 'application/pdf' ||
    mt === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mt === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
    mt === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
}

function validateSafeUrl(rawUrl, allowedHosts, validateFn) {
  const fn = typeof validateFn === 'function' ? validateFn : getValidateHttpsPublicUrl();
  const opts = Array.isArray(allowedHosts) && allowedHosts.length > 0 ? { allowedHosts } : {};
  const check = fn(rawUrl, opts);
  if (!check || !check.valid) {
    const err = new Error(`Blocked unsafe URL (${(check && check.reason) || 'INVALID_URL'}): ${(check && check.message) || rawUrl}`);
    err.code = (check && check.reason) || 'INVALID_URL';
    throw err;
  }
  return check.url;
}

function sanitizeId(raw, label, pattern = /^[A-Za-z0-9._~-]{1,128}$/) {
  const s = String(raw || '').trim();
  if (!s || !pattern.test(s) || s.includes('..')) {
    const err = new Error(`Invalid ${label}: must match ${pattern}`);
    err.code = 'INVALID_IDENTIFIER';
    throw err;
  }
  return s;
}

function parseLinkHeaderNext(linkHeader) {
  const raw = String(linkHeader || '');
  if (!raw) return null;
  for (const part of raw.split(',')) {
    const m = /<([^>]+)>\s*;\s*rel\s*=\s*"?next"?/i.exec(part);
    if (m && m[1]) return m[1].trim();
  }
  return null;
}

async function readBoundedResponseText(res, maxBytes = MAX_JSON_RESPONSE_BYTES) {
  const cl = res && res.headers && typeof res.headers.get === 'function' ? Number(res.headers.get('content-length')) : NaN;
  if (Number.isFinite(cl) && cl > maxBytes) {
    const err = new Error(`Upstream JSON response exceeds ${maxBytes} byte safety limit.`);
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
        if (total > maxBytes) {
          try { await reader.cancel(); } catch (_) {}
          const err = new Error(`Upstream JSON response exceeded ${maxBytes} byte safety limit.`);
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
  const text = await res.text();
  if (Buffer.byteLength(text, 'utf8') > maxBytes) {
    const err = new Error(`Upstream JSON response exceeded ${maxBytes} byte safety limit.`);
    err.code = 'RESPONSE_TOO_LARGE';
    throw err;
  }
  return text;
}

async function fetchJsonSafe(fetchImpl, url, accessToken, timeoutMs, netOpts = {}) {
  const cms = require('./cms_adapters.cjs');
  if (typeof cms.shouldVerifyDns === 'function' && cms.shouldVerifyDns(fetchImpl, netOpts)) {
    await cms.resolveAndVerifyPublicHost(url, netOpts);
  }
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  const headers = {
    Accept: 'application/json',
    'User-Agent': 'AlloFlow-Cloud-Discovery/1.0 (+https://alloflow.dev)',
  };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  try {
    const res = await fetchImpl(url, {
      method: 'GET',
      redirect: 'manual',
      credentials: 'omit',
      headers,
      signal: ctrl ? ctrl.signal : undefined,
    });
    if (res && res.status >= 300 && res.status < 400) {
      if (res.body && typeof res.body.cancel === 'function') {
        try { await res.body.cancel(); } catch (_) {}
      }
      const err = new Error(`Refusing unexpected HTTP ${res.status} redirect fetching ${redactSecretString(url, accessToken)}`);
      err.code = 'UNEXPECTED_REDIRECT';
      err.status = res.status;
      throw err;
    }
    if (!res || !res.ok) {
      const err = new Error(`HTTP ${(res && res.status) || 0} fetching ${redactSecretString(url, accessToken)}`);
      err.code = 'UPSTREAM_HTTP_ERROR';
      err.status = (res && res.status) || 0;
      throw err;
    }
    const text = await readBoundedResponseText(res, MAX_JSON_RESPONSE_BYTES);
    const json = JSON.parse(text, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
    const linkHeader = res.headers && typeof res.headers.get === 'function' ? res.headers.get('link') : null;
    return { json, linkHeader };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function clampMaxPages(raw) {
  const n = Math.floor(Number(raw) || 5);
  return Math.max(1, Math.min(MAX_PAGES_HARD_CAP, n));
}

async function discoverSharePointDocuments(opts = {}) {
  const o = opts || {};
  const driveId = sanitizeId(o.driveId, 'driveId', /^[A-Za-z0-9!._-]{1,160}$/);
  const baseUrlRaw = String(o.baseUrl || 'https://graph.microsoft.com').replace(/\/+$/, '');
  const allowedHosts = Array.isArray(o.allowedHosts) && o.allowedHosts.length > 0
    ? o.allowedHosts
    : ['graph.microsoft.com'];
  const baseUrl = validateSafeUrl(baseUrlRaw, allowedHosts, o.validateUrl);
  const cleanOrigin = new URL(baseUrl).origin;
  const rawFolder = String(o.folderPath || '').trim().replace(/^\/+|\/+$/g, '');
  if (rawFolder.includes('..') || rawFolder.includes('\\') || /[\u0000-\u001f]/.test(rawFolder)) {
    throw new Error('Invalid SharePoint folderPath.');
  }
  const encodedFolder = rawFolder
    ? `:/${rawFolder.split('/').filter(Boolean).map(encodeURIComponent).join('/')}:`
    : '';
  let nextUrl = `${cleanOrigin}/v1.0/drives/${encodeURIComponent(driveId)}/root${encodedFolder}/children?$top=100&$select=id,name,size,lastModifiedDateTime,webUrl,eTag,file,folder`;
  const fetchImpl = typeof o.fetchImpl === 'function' ? o.fetchImpl : globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new Error('fetch implementation required');
  const maxPages = clampMaxPages(o.maxPages);
  const timeoutMs = Math.max(500, Math.min(30000, Math.floor(Number(o.timeoutMs) || DEFAULT_TIMEOUT_MS)));

  const documents = [];
  let pagesFetched = 0;
  try {
    while (nextUrl && pagesFetched < maxPages) {
      const safeNext = validateSafeUrl(nextUrl, allowedHosts, o.validateUrl);
      const { json } = await fetchJsonSafe(fetchImpl, safeNext, o.accessToken, timeoutMs, { dnsLookup: o.dnsLookup, verifyDns: o.verifyDns });
      pagesFetched += 1;
      const items = json && Array.isArray(json.value) ? json.value : [];
      for (const item of items) {
        if (!item || item.folder) continue;
        const mime = item.file && item.file.mimeType ? String(item.file.mimeType) : '';
        if (!isAllowedDoc(item.name || '', mime)) continue;
        documents.push({
          id: String(item.id || ''),
          name: String(item.name || ''),
          ext: extractExt(item.name || ''),
          mimeType: mime || null,
          sizeBytes: Number.isFinite(Number(item.size)) ? Number(item.size) : null,
          lastModified: item.lastModifiedDateTime ? String(item.lastModifiedDateTime) : null,
          etag: item.eTag ? String(item.eTag) : null,
          webUrl: item.webUrl ? redactSecretString(item.webUrl, o.accessToken) : null,
          platform: 'sharepoint',
        });
      }
      nextUrl = json && typeof json['@odata.nextLink'] === 'string' ? json['@odata.nextLink'] : null;
    }
    return {
      ok: true,
      platform: 'sharepoint',
      driveId,
      folderPath: rawFolder || '/',
      pagesFetched,
      hasMore: Boolean(nextUrl),
      documentCount: documents.length,
      documents,
      authHeaderRedacted: true,
      advisoryOnly: true,
      complianceClaim: false,
    };
  } catch (err) {
    err.message = redactSecretString(err && err.message ? err.message : String(err), o.accessToken);
    throw err;
  }
}

async function discoverGoogleDriveDocuments(opts = {}) {
  const o = opts || {};
  const folderId = sanitizeId(o.folderId, 'folderId', /^[A-Za-z0-9_-]{1,128}$/);
  const allowedHosts = ['www.googleapis.com'];
  const fetchImpl = typeof o.fetchImpl === 'function' ? o.fetchImpl : globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new Error('fetch implementation required');
  const maxPages = clampMaxPages(o.maxPages);
  const timeoutMs = Math.max(500, Math.min(30000, Math.floor(Number(o.timeoutMs) || DEFAULT_TIMEOUT_MS)));

  const documents = [];
  let pageToken = null;
  let pagesFetched = 0;
  try {
    do {
      const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
      const fields = encodeURIComponent('nextPageToken,files(id,name,mimeType,size,modifiedTime,webViewLink,md5Checksum)');
      let reqUrl = `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=100&fields=${fields}`;
      if (pageToken) reqUrl += `&pageToken=${encodeURIComponent(pageToken)}`;
      validateSafeUrl(reqUrl, allowedHosts, o.validateUrl);
      const { json } = await fetchJsonSafe(fetchImpl, reqUrl, o.accessToken, timeoutMs, { dnsLookup: o.dnsLookup, verifyDns: o.verifyDns });
      pagesFetched += 1;
      const files = json && Array.isArray(json.files) ? json.files : [];
      for (const f of files) {
        if (!f || !isAllowedDoc(f.name || '', f.mimeType || '')) continue;
        documents.push({
          id: String(f.id || ''),
          name: String(f.name || ''),
          ext: extractExt(f.name || ''),
          mimeType: f.mimeType ? String(f.mimeType) : null,
          sizeBytes: Number.isFinite(Number(f.size)) ? Number(f.size) : null,
          lastModified: f.modifiedTime ? String(f.modifiedTime) : null,
          etag: f.md5Checksum ? String(f.md5Checksum) : null,
          webUrl: f.webViewLink ? redactSecretString(f.webViewLink, o.accessToken) : null,
          platform: 'gdrive',
        });
      }
      pageToken = json && typeof json.nextPageToken === 'string' && json.nextPageToken ? json.nextPageToken : null;
    } while (pageToken && pagesFetched < maxPages);

    return {
      ok: true,
      platform: 'gdrive',
      folderId,
      pagesFetched,
      hasMore: Boolean(pageToken),
      documentCount: documents.length,
      documents,
      authHeaderRedacted: true,
      advisoryOnly: true,
      complianceClaim: false,
    };
  } catch (err) {
    err.message = redactSecretString(err && err.message ? err.message : String(err), o.accessToken);
    throw err;
  }
}

async function discoverLmsCourseDocuments(opts = {}) {
  const o = opts || {};
  const platform = String(o.platform || '').trim().toLowerCase();
  if (platform !== 'canvas' && platform !== 'blackboard') {
    const err = new Error(`Unsupported LMS platform "${o.platform}". Allowed: canvas, blackboard`);
    err.code = 'UNSUPPORTED_LMS_PLATFORM';
    throw err;
  }
  const courseId = sanitizeId(o.courseId, 'courseId', /^[A-Za-z0-9._-]{1,64}$/);
  const allowedHosts = Array.isArray(o.allowedHosts) && o.allowedHosts.length > 0 ? o.allowedHosts : undefined;
  const safeBase = validateSafeUrl(String(o.baseUrl || ''), allowedHosts, o.validateUrl);
  const origin = new URL(safeBase).origin;
  const effectiveHosts = allowedHosts || [new URL(safeBase).hostname];
  const fetchImpl = typeof o.fetchImpl === 'function' ? o.fetchImpl : globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new Error('fetch implementation required');
  const maxPages = clampMaxPages(o.maxPages);
  const timeoutMs = Math.max(500, Math.min(30000, Math.floor(Number(o.timeoutMs) || DEFAULT_TIMEOUT_MS)));

  let nextUrl = platform === 'canvas'
    ? `${origin}/api/v1/courses/${encodeURIComponent(courseId)}/files?per_page=100`
    : `${origin}/learn/api/public/v1/courses/${encodeURIComponent(courseId)}/resources?limit=100`;

  const documents = [];
  let pagesFetched = 0;
  try {
    while (nextUrl && pagesFetched < maxPages) {
      const safeNext = validateSafeUrl(nextUrl, effectiveHosts, o.validateUrl);
      const { json, linkHeader } = await fetchJsonSafe(fetchImpl, safeNext, o.accessToken, timeoutMs, { dnsLookup: o.dnsLookup, verifyDns: o.verifyDns });
      pagesFetched += 1;
      const list = Array.isArray(json)
        ? json
        : (json && Array.isArray(json.results) ? json.results : []);
      for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        const name = String(item.display_name || item.filename || item.name || '');
        const mime = String(item['content-type'] || item.mimeType || '');
        if (!isAllowedDoc(name, mime)) continue;
        documents.push({
          id: String(item.id || ''),
          name,
          ext: extractExt(name),
          mimeType: mime || null,
          sizeBytes: Number.isFinite(Number(item.size)) ? Number(item.size) : null,
          lastModified: String(item.modified_at || item.updated_at || item.modified || '') || null,
          etag: item.uuid ? String(item.uuid) : null,
          webUrl: item.url ? redactSecretString(item.url, o.accessToken) : null,
          platform,
        });
      }
      if (platform === 'canvas') {
        nextUrl = parseLinkHeaderNext(linkHeader);
      } else {
        const nextPage = json && json.paging && typeof json.paging.nextPage === 'string' ? json.paging.nextPage : null;
        nextUrl = nextPage ? new URL(nextPage, origin).href : null;
      }
    }
    return {
      ok: true,
      platform,
      courseId,
      pagesFetched,
      hasMore: Boolean(nextUrl),
      documentCount: documents.length,
      documents,
      authHeaderRedacted: true,
      advisoryOnly: true,
      complianceClaim: false,
    };
  } catch (err) {
    err.message = redactSecretString(err && err.message ? err.message : String(err), o.accessToken);
    throw err;
  }
}

function normalizeDiscoveredDocsForDay2(result, sourceLabel = 'cloud-discovery') {
  const safeLabel = String(sourceLabel || 'cloud-discovery').replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 80) || 'cloud-discovery';
  const docs = result && Array.isArray(result.documents) ? result.documents : [];
  const items = docs.map((doc) => ({
    sourceLabel: safeLabel,
    platform: doc.platform || (result && result.platform) || 'unknown',
    externalId: String(doc.id || ''),
    filename: String(doc.name || ''),
    ext: doc.ext || extractExt(doc.name || ''),
    mimeType: doc.mimeType || null,
    sizeBytes: doc.sizeBytes ?? null,
    lastModified: doc.lastModified || null,
    etag: doc.etag || null,
    webUrl: doc.webUrl || null,
    status: 'PENDING_FETCH_AND_TRIAGE',
    triagePriority: doc.ext === '.pdf' ? 'STANDARD_PDF' : 'OFFICE_SOURCE',
    advisoryOnly: true,
    complianceClaim: false,
  }));
  return {
    schema: 'alloflow.day2_cloud_discovery_intake.v1',
    sourceLabel: safeLabel,
    platform: (result && result.platform) || 'unknown',
    totalItems: items.length,
    items,
    advisoryOnly: true,
    complianceClaim: false,
  };
}

module.exports = {
  ALLOWED_EXTENSIONS,
  MAX_PAGES_HARD_CAP,
  redactSecretString,
  redactSecretsDeep,
  discoverSharePointDocuments,
  discoverGoogleDriveDocuments,
  discoverLmsCourseDocuments,
  normalizeDiscoveredDocsForDay2,
};
