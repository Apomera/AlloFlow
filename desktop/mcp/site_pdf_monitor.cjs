'use strict';

/**
 * AlloFlow Polite Site-Wide PDF Delta Monitor (Wave 42).
 *
 * Zero external dependencies; reuses `CmsAdapters.validateHttpsPublicUrl` for
 * strict SSRF/userinfo/private-IP blocking on every seed URL, sitemap <loc>,
 * HTML link, and discovered PDF URL. Rejects XML DTD/ENTITY (XXE).
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const CmsAdapters = require('./cms_adapters.cjs');
const Queue = require('./day2_intake_queue.cjs');

const SNAPSHOT_SCHEMA = 'alloflow.site_pdf_snapshot.v1';
const DELTA_SCHEMA = 'alloflow.site_pdf_delta.v1';
const DEFAULT_USER_AGENT = 'AlloFlow-PDF-Monitor/1.0 (+https://alloflow.dev)';
const MAX_FETCH_BODY_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECT_HOPS = 3;

function xmlDecodeBasic(s) {
  return String(s || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => {
      const cp = parseInt(h, 16);
      if (!Number.isFinite(cp) || cp <= 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) return '';
      return String.fromCodePoint(cp);
    })
    .replace(/&#(\d+);/g, (_, d) => {
      const cp = parseInt(d, 10);
      if (!Number.isFinite(cp) || cp <= 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) return '';
      return String.fromCodePoint(cp);
    })
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

function assertValidHttpsUrl(rawUrl, allowedHosts) {
  const opts = Array.isArray(allowedHosts) && allowedHosts.length > 0 ? { allowedHosts } : {};
  const check = CmsAdapters.validateHttpsPublicUrl(rawUrl, opts);
  if (!check.valid) {
    const err = new Error(`Blocked unsafe URL (${check.reason}): ${check.message}`);
    err.code = check.reason;
    throw err;
  }
  return check;
}

function resolveCandidateUrl(rawHref, baseUrl, opts = {}) {
  const trimmed = String(rawHref || '').trim();
  if (!trimmed || /^(?:javascript|data|vbscript|mailto|tel|file|ftp):/i.test(trimmed)) {
    return { valid: false, reason: 'UNSUPPORTED_SCHEME' };
  }
  let resolved;
  try {
    resolved = new URL(trimmed, baseUrl).href;
  } catch (_) {
    return { valid: false, reason: 'INVALID_URL' };
  }
  const urlCheck = CmsAdapters.validateHttpsPublicUrl(
    resolved,
    Array.isArray(opts.allowedHosts) && opts.allowedHosts.length > 0 ? { allowedHosts: opts.allowedHosts } : {},
  );
  if (!urlCheck.valid) return { valid: false, reason: urlCheck.reason, url: resolved };
  // Strip hash fragments for canonical deduplication
  const canonical = new URL(urlCheck.url);
  canonical.hash = '';
  return { valid: true, url: canonical.href, origin: canonical.origin, pathname: canonical.pathname };
}

function isPdfPathname(rawUrl) {
  try {
    return /\.pdf$/i.test(new URL(rawUrl).pathname);
  } catch (_) {
    return false;
  }
}

function parseSitemapXml(xmlText, baseUrl, opts = {}) {
  const xml = String(xmlText || '');
  if (/<!\s*(?:DOCTYPE|ENTITY)\b/i.test(xml)) {
    throw new Error('XML DTD/ENTITY declarations are forbidden in sitemap parsing (XXE guard).');
  }
  const isIndex = /<(?:\w+:)?sitemapindex\b/i.test(xml);
  const urls = [];
  const sitemaps = [];
  const rejectedUrls = [];
  const seen = new Set();

  const blockRe = isIndex
    ? /<(?:\w+:)?sitemap\b[^>]*>([\s\S]*?)<\/(?:\w+:)?sitemap>/gi
    : /<(?:\w+:)?url\b[^>]*>([\s\S]*?)<\/(?:\w+:)?url>/gi;
  let m;
  while ((m = blockRe.exec(xml)) !== null) {
    const inner = m[1] || '';
    const locM = /<(?:\w+:)?loc\b[^>]*>([\s\S]*?)<\/(?:\w+:)?loc>/i.exec(inner);
    if (!locM) continue;
    const rawLoc = xmlDecodeBasic(locM[1]).trim();
    const lastModM = /<(?:\w+:)?lastmod\b[^>]*>([\s\S]*?)<\/(?:\w+:)?lastmod>/i.exec(inner);
    const lastModified = lastModM ? xmlDecodeBasic(lastModM[1]).trim() : null;
    const res = resolveCandidateUrl(rawLoc, baseUrl, opts);
    if (!res.valid) {
      rejectedUrls.push({ raw: rawLoc, reason: res.reason });
      continue;
    }
    if (seen.has(res.url)) continue;
    seen.add(res.url);
    if (isIndex) {
      sitemaps.push(res.url);
    } else {
      urls.push({ url: res.url, lastModified, isPdf: isPdfPathname(res.url) });
    }
  }
  return {
    kind: isIndex ? 'sitemapindex' : 'urlset',
    urls,
    sitemaps,
    rejectedUrls,
  };
}

function extractPdfLinksFromHtml(htmlText, pageUrl, opts = {}) {
  const html = String(htmlText || '');
  const pdfs = [];
  const pageLinks = [];
  const rejectedUrls = [];
  const seenPdf = new Set();
  const seenPage = new Set();
  let baseOrigin = '';
  try { baseOrigin = new URL(pageUrl).origin; } catch (_) {}

  const anchorRe = /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))[^>]*>/gi;
  let m;
  while ((m = anchorRe.exec(html)) !== null) {
    const rawHref = xmlDecodeBasic(m[1] !== undefined ? m[1] : (m[2] !== undefined ? m[2] : (m[3] || '')));
    const res = resolveCandidateUrl(rawHref, pageUrl, opts);
    if (!res.valid) {
      if (rawHref && !rawHref.startsWith('#')) rejectedUrls.push({ raw: rawHref, reason: res.reason });
      continue;
    }
    if (opts.sameOriginOnly !== false && baseOrigin && res.origin !== baseOrigin) continue;
    if (isPdfPathname(res.url)) {
      if (!seenPdf.has(res.url)) {
        seenPdf.add(res.url);
        pdfs.push(res.url);
      }
    } else if (!/\.(?:png|jpe?g|gif|webp|svg|ico|css|js|mp3|mp4|zip|woff2?)$/i.test(res.pathname)) {
      if (!seenPage.has(res.url)) {
        seenPage.add(res.url);
        pageLinks.push(res.url);
      }
    }
  }
  return { pdfs, pageLinks, rejectedUrls };
}

async function readBoundedResponseText(res, maxBytes = MAX_FETCH_BODY_BYTES) {
  const cl = res && res.headers && typeof res.headers.get === 'function'
    ? Number(res.headers.get('content-length') || 0)
    : 0;
  if (Number.isFinite(cl) && cl > maxBytes) {
    if (res.body && typeof res.body.cancel === 'function') { try { await res.body.cancel(); } catch (_) {} }
    throw new Error(`Response exceeds maximum allowed size (${cl} > ${maxBytes} bytes).`);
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
          throw new Error(`Response stream exceeds maximum allowed size (${total} > ${maxBytes} bytes).`);
        }
        chunks.push(buf);
      }
    } finally {
      try { reader.releaseLock(); } catch (_) {}
    }
    return Buffer.concat(chunks, total).toString('utf8');
  }
  const text = await res.text();
  if (Buffer.byteLength(String(text || ''), 'utf8') > maxBytes) {
    throw new Error(`Response body exceeds maximum allowed size (${maxBytes} bytes).`);
  }
  return String(text || '');
}

async function fetchWithTimeout(fetchImpl, url, init, timeoutMs, redirectOpts = null) {
  let currentUrl = url;
  const maxRedirects = redirectOpts && Number.isInteger(redirectOpts.maxRedirects)
    ? Math.max(0, Math.min(5, redirectOpts.maxRedirects))
    : MAX_REDIRECT_HOPS;
  const allowedHosts = redirectOpts && Array.isArray(redirectOpts.allowedHosts) && redirectOpts.allowedHosts.length > 0
    ? { allowedHosts: redirectOpts.allowedHosts }
    : {};
  const requiredOrigin = redirectOpts && redirectOpts.sameOriginOnly && redirectOpts.seedOrigin
    ? redirectOpts.seedOrigin
    : null;

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    if (typeof CmsAdapters.shouldVerifyDns === 'function' && CmsAdapters.shouldVerifyDns(fetchImpl, redirectOpts || {})) {
      await CmsAdapters.resolveAndVerifyPublicHost(currentUrl, redirectOpts || {});
    }
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    if (timer && typeof timer.unref === 'function') timer.unref();
    let res;
    try {
      res = await fetchImpl(currentUrl, {
        ...init,
        redirect: 'manual',
        credentials: 'omit',
        signal: ctrl ? ctrl.signal : undefined,
      });
    } finally {
      if (timer) clearTimeout(timer);
    }
    if (res && res.status >= 300 && res.status < 400) {
      const loc = res.headers && typeof res.headers.get === 'function'
        ? String(res.headers.get('location') || '').trim()
        : '';
      if (res.body && typeof res.body.cancel === 'function') {
        try { await res.body.cancel(); } catch (_) {}
      }
      if (!loc || hop === maxRedirects) return res;
      let nextUrl;
      try { nextUrl = new URL(loc, currentUrl).href; } catch (_) {
        throw new Error(`Blocked invalid redirect location from ${currentUrl}`);
      }
      const nextCheck = CmsAdapters.validateHttpsPublicUrl(nextUrl, allowedHosts);
      if (!nextCheck.valid) {
        const err = new Error(`Blocked unsafe redirect (${nextCheck.reason}): ${nextCheck.message}`);
        err.code = nextCheck.reason;
        throw err;
      }
      if (requiredOrigin && new URL(nextCheck.url).origin !== requiredOrigin) {
        const err = new Error(`Blocked cross-origin redirect to ${new URL(nextCheck.url).origin}`);
        err.code = 'CROSS_ORIGIN_REDIRECT';
        throw err;
      }
      currentUrl = nextCheck.url;
      continue;
    }
    return res;
  }
  return null;
}

async function discoverSitePdfs(opts = {}) {
  const o = opts || {};
  const seedCheck = assertValidHttpsUrl(o.seedUrl, o.allowedHosts);
  const seedOrigin = new URL(seedCheck.url).origin;
  const sameOriginOnly = o.sameOriginOnly !== false;
  const maxPages = Math.max(1, Math.min(200, Math.floor(Number(o.maxPages) || 20)));
  const maxPdfs = Math.max(1, Math.min(2000, Math.floor(Number(o.maxPdfs) || 200)));
  const timeoutMs = Math.max(500, Math.min(30000, Math.floor(Number(o.timeoutMs) || 10000)));
  const userAgent = String(o.userAgent || DEFAULT_USER_AGENT);
  const fetchImpl = typeof o.fetchImpl === 'function' ? o.fetchImpl : globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new Error('fetch implementation is required');

  const pdfMap = new Map();
  const rejectedUrls = [];
  const pageQueue = [seedCheck.url];
  const visitedPages = new Set();
  const sitemapQueue = o.skipSitemap === true ? [] : [`${seedOrigin}/sitemap.xml`];
  const visitedSitemaps = new Set();
  const errors = [];

  const headers = { 'User-Agent': userAgent, Accept: 'text/html,application/xml,text/xml,*/*;q=0.8' };

  // 1. Optional bounded sitemap discovery (first 5 sitemaps)
  while (sitemapQueue.length > 0 && visitedSitemaps.size < 5 && pdfMap.size < maxPdfs) {
    const smUrl = sitemapQueue.shift();
    if (visitedSitemaps.has(smUrl)) continue;
    visitedSitemaps.add(smUrl);
    try {
      const check = CmsAdapters.validateHttpsPublicUrl(smUrl, o.allowedHosts ? { allowedHosts: o.allowedHosts } : {});
      if (!check.valid) { rejectedUrls.push({ raw: smUrl, reason: check.reason }); continue; }
      const res = await fetchWithTimeout(fetchImpl, check.url, { method: 'GET', headers }, timeoutMs, {
        allowedHosts: o.allowedHosts,
        sameOriginOnly,
        seedOrigin,
        dnsLookup: o.dnsLookup,
        verifyDns: o.verifyDns,
      });
      if (!res || !res.ok) continue;
      const body = await readBoundedResponseText(res, Number.isFinite(Number(o.maxResponseBytes)) ? Math.max(1024, Number(o.maxResponseBytes)) : MAX_FETCH_BODY_BYTES);
      if (!/<(?:\w+:)?(?:urlset|sitemapindex)\b/i.test(body)) continue;
      const parsed = parseSitemapXml(body, check.url, o);
      rejectedUrls.push(...parsed.rejectedUrls);
      for (const childSm of parsed.sitemaps) {
        if (sameOriginOnly && new URL(childSm).origin !== seedOrigin) continue;
        if (!visitedSitemaps.has(childSm)) sitemapQueue.push(childSm);
      }
      for (const u of parsed.urls) {
        if (sameOriginOnly && new URL(u.url).origin !== seedOrigin) continue;
        if (u.isPdf) {
          if (pdfMap.size < maxPdfs && !pdfMap.has(u.url)) {
            pdfMap.set(u.url, {
              url: u.url,
              discoveredVia: check.url,
              lastModified: u.lastModified || null,
              etag: null,
              contentLength: null,
              sha256: null,
            });
          }
        } else if (!visitedPages.has(u.url) && pageQueue.length < maxPages * 3) {
          pageQueue.push(u.url);
        }
      }
    } catch (err) {
      errors.push({ url: smUrl, error: err && err.message ? err.message : String(err) });
    }
  }

  // 2. Polite bounded HTML BFS crawl
  while (pageQueue.length > 0 && visitedPages.size < maxPages && pdfMap.size < maxPdfs) {
    const pageUrl = pageQueue.shift();
    if (visitedPages.has(pageUrl)) continue;
    visitedPages.add(pageUrl);
    try {
      const check = CmsAdapters.validateHttpsPublicUrl(pageUrl, o.allowedHosts ? { allowedHosts: o.allowedHosts } : {});
      if (!check.valid) { rejectedUrls.push({ raw: pageUrl, reason: check.reason }); continue; }
      if (sameOriginOnly && new URL(check.url).origin !== seedOrigin) continue;
      const res = await fetchWithTimeout(fetchImpl, check.url, { method: 'GET', headers }, timeoutMs, {
        allowedHosts: o.allowedHosts,
        sameOriginOnly,
        seedOrigin,
        dnsLookup: o.dnsLookup,
        verifyDns: o.verifyDns,
      });
      if (!res || !res.ok) continue;
      const ctype = String((res.headers && typeof res.headers.get === 'function' ? res.headers.get('content-type') : '') || '');
      if (ctype && !/html|xml/i.test(ctype)) continue;
      const html = await readBoundedResponseText(res, Number.isFinite(Number(o.maxResponseBytes)) ? Math.max(1024, Number(o.maxResponseBytes)) : MAX_FETCH_BODY_BYTES);
      const extracted = extractPdfLinksFromHtml(html, check.url, { sameOriginOnly, allowedHosts: o.allowedHosts });
      rejectedUrls.push(...extracted.rejectedUrls);
      for (const pdfUrl of extracted.pdfs) {
        if (pdfMap.size >= maxPdfs) break;
        if (!pdfMap.has(pdfUrl)) {
          pdfMap.set(pdfUrl, {
            url: pdfUrl,
            discoveredVia: check.url,
            lastModified: null,
            etag: null,
            contentLength: null,
            sha256: null,
          });
        }
      }
      for (const next of extracted.pageLinks) {
        if (!visitedPages.has(next) && pageQueue.length < maxPages * 3) pageQueue.push(next);
      }
    } catch (err) {
      errors.push({ url: pageUrl, error: err && err.message ? err.message : String(err) });
    }
  }

  // 3. Optional HEAD metadata enrichment for delta tracking (ETag / Last-Modified / Content-Length)
  if (o.fetchHeadMetadata !== false) {
    for (const entry of pdfMap.values()) {
      try {
        const res = await fetchWithTimeout(fetchImpl, entry.url, { method: 'HEAD', headers: { 'User-Agent': userAgent } }, timeoutMs, {
          allowedHosts: o.allowedHosts,
          sameOriginOnly,
          seedOrigin,
          dnsLookup: o.dnsLookup,
          verifyDns: o.verifyDns,
        });
        if (res && res.ok && res.headers && typeof res.headers.get === 'function') {
          const etag = res.headers.get('etag');
          const lm = res.headers.get('last-modified');
          const cl = res.headers.get('content-length');
          if (etag) entry.etag = String(etag).trim();
          if (lm) entry.lastModified = String(lm).trim();
          if (cl && /^\d+$/.test(String(cl).trim())) entry.contentLength = Number(cl.trim());
        }
      } catch (_) {
        // Keep discovered PDF record even if origin rejects HEAD
      }
    }
  }

  const pdfs = Array.from(pdfMap.values()).sort((a, b) => a.url.localeCompare(b.url));
  return {
    schema: SNAPSHOT_SCHEMA,
    seedUrl: seedCheck.url,
    scannedAt: o.nowIso || new Date().toISOString(),
    pagesScanned: visitedPages.size,
    sitemapsScanned: visitedSitemaps.size,
    pdfCount: pdfs.length,
    pdfs,
    rejectedUrls,
    errors,
    advisoryOnly: true,
    complianceClaim: false,
  };
}

function pdfChangeReason(prev, curr) {
  if (prev.sha256 && curr.sha256) {
    return prev.sha256 !== curr.sha256 ? 'sha256_changed' : null;
  }
  const reasons = [];
  if (prev.etag && curr.etag && prev.etag !== curr.etag) reasons.push('etag_changed');
  if (prev.lastModified && curr.lastModified && prev.lastModified !== curr.lastModified) reasons.push('last_modified_changed');
  if (prev.contentLength != null && curr.contentLength != null && prev.contentLength !== curr.contentLength) {
    reasons.push('content_length_changed');
  }
  return reasons.length > 0 ? reasons.join(',') : null;
}

function diffSitePdfSnapshots(previousSnapshot, currentSnapshot) {
  const prevList = previousSnapshot && Array.isArray(previousSnapshot.pdfs) ? previousSnapshot.pdfs : [];
  const currList = currentSnapshot && Array.isArray(currentSnapshot.pdfs) ? currentSnapshot.pdfs : [];
  const prevMap = new Map(prevList.filter((p) => p && p.url).map((p) => [p.url, p]));
  const currMap = new Map(currList.filter((p) => p && p.url).map((p) => [p.url, p]));

  const added = [];
  const modified = [];
  const removed = [];
  const unchanged = [];

  for (const [url, curr] of currMap.entries()) {
    const prev = prevMap.get(url);
    if (!prev) {
      added.push(curr);
      continue;
    }
    const reason = pdfChangeReason(prev, curr);
    if (reason) {
      modified.push({ url, reason, previous: prev, current: curr });
    } else {
      unchanged.push(curr);
    }
  }
  for (const [url, prev] of prevMap.entries()) {
    if (!currMap.has(url)) removed.push(prev);
  }

  return {
    schema: DELTA_SCHEMA,
    previousScannedAt: (previousSnapshot && previousSnapshot.scannedAt) || null,
    currentScannedAt: (currentSnapshot && currentSnapshot.scannedAt) || null,
    added,
    modified,
    removed,
    unchanged,
    counts: {
      added: added.length,
      modified: modified.length,
      removed: removed.length,
      unchanged: unchanged.length,
    },
    advisoryOnly: true,
    complianceClaim: false,
  };
}

function enqueueDeltaToDay2Queue(opts = {}) {
  const o = opts || {};
  const delta = o.delta && typeof o.delta === 'object' ? o.delta : { added: [], modified: [] };
  const sourceLabel = String(o.sourceLabel || 'site-monitor').replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 80) || 'site-monitor';
  const dryRun = o.dryRun !== false;
  const added = Array.isArray(delta.added) ? delta.added : [];
  const modified = Array.isArray(delta.modified) ? delta.modified : [];

  const items = [
    ...added.map((e) => ({
      url: e.url,
      sourceLabel,
      changeType: 'added',
      reason: 'new_pdf_discovered',
      discoveredVia: e.discoveredVia || null,
      etag: e.etag || null,
      lastModified: e.lastModified || null,
      contentLength: e.contentLength ?? null,
      sha256: e.sha256 || null,
      status: 'PENDING_FETCH_AND_TRIAGE',
      priorityHint: 'NEW_PUBLICATION',
    })),
    ...modified.map((e) => ({
      url: e.url || (e.current && e.current.url) || '',
      sourceLabel,
      changeType: 'modified',
      reason: e.reason || 'metadata_changed',
      discoveredVia: (e.current && e.current.discoveredVia) || null,
      etag: (e.current && e.current.etag) || null,
      lastModified: (e.current && e.current.lastModified) || null,
      contentLength: (e.current && e.current.contentLength) ?? null,
      sha256: (e.current && e.current.sha256) || null,
      status: 'PENDING_FETCH_AND_TRIAGE',
      priorityHint: 'UPDATED_PUBLICATION',
    })),
  ].filter((x) => x.url);

  let manifestPath = null;
  if (!dryRun && o.queueRootDir) {
    const rootDir = path.resolve(String(o.queueRootDir));
    let rootStat;
    try { rootStat = fs.lstatSync(rootDir); } catch (_) { rootStat = null; }
    if (!rootStat || rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
      throw new Error(`queueRootDir does not exist or is unsafe: ${rootDir}`);
    }
    const stamp = String(o.nowIso || new Date().toISOString()).replace(/[:.]/g, '-');
    const rel = `intake/site_monitor_delta_${sourceLabel}_${stamp}.json`;
    const safe = Queue.resolveSafeChild(rootDir, rel);
    const intakeDir = path.dirname(safe.resolvedTarget);
    fs.mkdirSync(intakeDir, { recursive: true });
    if (fs.existsSync(safe.resolvedTarget) && fs.lstatSync(safe.resolvedTarget).isSymbolicLink()) {
      throw new Error('Refused symlink target for site monitor delta manifest.');
    }
    const realRoot = fs.realpathSync(rootDir);
    const realIntake = fs.realpathSync(intakeDir);
    if (!realIntake.startsWith(realRoot + path.sep) && realIntake !== realRoot) {
      throw new Error('Rejected intake directory escaping queue root.');
    }
    const payload = {
      schema: 'alloflow.day2_site_delta_manifest.v1',
      sourceLabel,
      generatedAt: o.nowIso || new Date().toISOString(),
      items,
      advisoryOnly: true,
      complianceClaim: false,
    };
    const tmp = `${safe.resolvedTarget}.${process.pid}-${crypto.randomBytes(6).toString('hex')}.tmp`;
    let renamed = false;
    try {
      const fd = fs.openSync(tmp, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
      try {
        fs.writeFileSync(fd, JSON.stringify(payload, null, 2) + '\n', 'utf8');
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }
      fs.renameSync(tmp, safe.resolvedTarget);
      renamed = true;
    } finally {
      if (!renamed) {
        try { fs.unlinkSync(tmp); } catch (_) {}
      }
    }
    manifestPath = safe.resolvedTarget;
  }

  return {
    ok: true,
    dryRun,
    sourceLabel,
    totalDelta: items.length,
    addedCount: added.length,
    modifiedCount: modified.length,
    manifestPath,
    items,
    advisoryOnly: true,
    complianceClaim: false,
  };
}

module.exports = {
  SNAPSHOT_SCHEMA,
  DELTA_SCHEMA,
  parseSitemapXml,
  extractPdfLinksFromHtml,
  discoverSitePdfs,
  diffSitePdfSnapshots,
  enqueueDeltaToDay2Queue,
};
