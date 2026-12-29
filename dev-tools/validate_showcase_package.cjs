#!/usr/bin/env node
/**
 * District-agnostic pre-deploy showcase package validator.
 *
 * Fail-closed checks for static Cloudflare Pages accessibility showcase packages:
 *   (a) index.html and 00_START_HERE.html exist and match byte-for-byte
 *   (b) _headers contains X-Robots-Tag: noindex, nofollow and X-Content-Type-Options: nosniff
 *   (c) robots.txt contains Disallow: /
 *   (d) 0 files exceed 25 MiB (Cloudflare Pages limit)
 *   (e) 0 broken relative links across root *.html hubs
 *   (f) 0 local host path leaks (Windows/macOS user-home or file-URI paths)
 *   (g) 0 premature legal certification claims (negative disclosures allowed)
 *   (h) 0 unsafe CSV formula cells in root *.csv manifests
 *   (i) 0 inline on*= event handlers inside HTML declaring script-src 'none' CSP (blocker)
 *   (j) Advisory: static .table-wrap role="region" tabindex="0" or bare .skip-link outside <nav>/<header>
 *   (k) Advisory: missing custom 404.html (prevents Cloudflare Pages SPA 200 fallback on unknown routes)
 *
 * Usage:
 *   node dev-tools/validate_showcase_package.cjs --dir <showcase-dir> [--json] [--max-file-bytes <n>]
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const MAX_CLOUDFLARE_FILE_BYTES = 25 * 1024 * 1024;
const CLOUDFLARE_FILE_COUNT_WARN = 20000;
const MAX_TEXT_SCAN_BYTES = 10 * 1024 * 1024;

function readRegularFileBounded(filePath, maxBytes, encoding) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile()) {
    throw new Error(`Expected regular file (symlink or non-file rejected): ${filePath}`);
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) throw new Error(`Expected regular file: ${filePath}`);
    if (maxBytes && st.size > maxBytes) {
      throw new Error(`File exceeds maximum scan size (${maxBytes} bytes): ${filePath}`);
    }
    return encoding ? fs.readFileSync(fd, encoding) : fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

const TEXT_EXTS = new Set([
  '.html', '.htm', '.css', '.js', '.cjs', '.mjs', '.json', '.csv', '.txt', '.md', '.xml', '.svg',
]);

const HOST_PATH_LEAK_RE = /(?:[A-Za-z]:[\\/]+Users[\\/]+[A-Za-z0-9._-]+|file:\/\/\/[A-Za-z]:[\\/]|(?:^|[\s"'(=:])\/Users\/[A-Za-z0-9._-]+\/)/i;

const CERT_CLAIM_RE = /\b(?:ADA\s+Title\s+II\s+(?:compliant|certified)|WCAG\s+2\.[012]\s+AA\s+(?:certified|100%\s+compliant)|PDF\/UA(?:-[12])?\s+certified|Section\s+508\s+certified|legally\s+certified|100%\s+(?:WCAG|PDF\/UA|ADA|Section\s+508)\s+(?:compliant|certified)|fully\s+(?:WCAG|ADA\s+Title\s+II|PDF\/UA(?:-[12])?|Section\s+508)\s+(?:compliant|certified))\b/gi;
const NEGATION_PREFIX_RE = /\b(?:not|never|no|non-|cannot|can't|does\s+not|do\s+not|don't|without|neither|nor|zero|unlike|pre-?screen[^.]{0,20}not|isn't|aren't|won't|avoid(?:ing)?|claims?\s+of|premature)\b[^.!?;]{0,40}$/i;
const NEGATION_SUFFIX_RE = /^\s*(?:claim|claims|certification|status)?\s*(?:is\s+not|are\s+not|not\s+claimed)\b/i;

const REL_ATTR_RE = /\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/gi;

// RFC 4180 CSV parser supporting quoted newlines and doubled-quote escapes.
function parseCsv(text) {
  const src = String(text || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (src[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function isUnsafeFormulaCell(value) {
  const raw = String(value == null ? '' : value);
  if (!raw) return false;
  const trimmed = raw.replace(/^[ \t]+/, '');
  if (!trimmed) return false;
  if (trimmed[0] === "'") return false;
  // Allow literal '-' placeholder or plain signed numeric values like -42.5.
  if (trimmed === '-' || /^-\d+(?:\.\d+)?$/.test(trimmed)) return false;
  return /^[=+\-@\t\r]/.test(raw) || /^[=+\-@\t\r]/.test(trimmed);
}

function walkFiles(rootDir) {
  const out = [];
  const stack = [rootDir];
  while (stack.length > 0) {
    const cur = stack.pop();
    const entries = fs.readdirSync(cur, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(cur, ent.name);
      if (ent.isSymbolicLink()) continue;
      if (ent.isDirectory()) {
        if (ent.name === '.git' || ent.name === 'node_modules') continue;
        stack.push(full);
      } else if (ent.isFile()) {
        out.push(full);
      }
    }
  }
  out.sort();
  return out;
}

function stripNonLinkMarkup(html) {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
}

function stripVisibleTextForClaims(html) {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function findPrematureCertClaims(text) {
  const hits = [];
  CERT_CLAIM_RE.lastIndex = 0;
  let m;
  while ((m = CERT_CLAIM_RE.exec(text)) !== null) {
    const before = text.slice(Math.max(0, m.index - 65), m.index);
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 40);
    if (NEGATION_PREFIX_RE.test(before) || NEGATION_SUFFIX_RE.test(after)) continue;
    hits.push(m[0]);
    if (hits.length >= 5) break;
  }
  return hits;
}

function hasScriptSrcNoneCsp(html) {
  const metaRe = /<meta\b[^>]*>/gi;
  let m;
  while ((m = metaRe.exec(String(html || ''))) !== null) {
    const tag = m[0];
    if (!/\bhttp-equiv\s*=\s*(?:"content-security-policy"|'content-security-policy'|content-security-policy(?:\s|\/?>))/i.test(tag)) continue;
    const cm = tag.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const csp = (cm && (cm[1] ?? cm[2])) || '';
    if (!csp) continue;
    const parts = csp.split(';').map((p) => p.trim()).filter(Boolean);
    const scriptDir = parts.find((p) => /^script-src\b/i.test(p))
      || parts.find((p) => /^default-src\b/i.test(p));
    if (scriptDir && /'none'/i.test(scriptDir) && !/'unsafe-inline'/i.test(scriptDir)) {
      return true;
    }
  }
  return false;
}

function findInlineEventHandlers(html) {
  const stripped = String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const tagRe = /<[a-zA-Z][a-zA-Z0-9:-]*\b([^>]*)>/g;
  const hits = [];
  let m;
  while ((m = tagRe.exec(stripped)) !== null) {
    // Blank quoted attribute values so text like aria-label="uses onclick=" never false-positives.
    const attrs = m[1].replace(/=\s*(?:"[^"]*"|'[^']*')/g, '=""');
    const hm = attrs.match(/(?:^|\s)(on[a-z]{3,20})\s*=/i);
    if (hm) {
      hits.push(hm[1].toLowerCase());
      if (hits.length >= 5) break;
    }
  }
  return hits;
}

function findA11yMarkupAdvisories(html) {
  const stripped = String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  let staticTableWraps = 0;
  let bareSkipLinks = 0;
  let navDepth = 0;
  let headerDepth = 0;
  const tokRe = /<\/?(nav|header|div|a)\b([^>]*)>/gi;
  let m;
  while ((m = tokRe.exec(stripped)) !== null) {
    const raw = m[0];
    const tag = m[1].toLowerCase();
    const attrs = m[2] || '';
    const isClose = raw[1] === '/';
    const isSelfClose = /\/\s*>$/.test(raw);
    if (tag === 'nav') {
      if (isClose) navDepth = Math.max(0, navDepth - 1);
      else if (!isSelfClose) navDepth += 1;
      continue;
    }
    if (tag === 'header') {
      if (isClose) headerDepth = Math.max(0, headerDepth - 1);
      else if (!isSelfClose) headerDepth += 1;
      continue;
    }
    if (isClose) continue;
    if (tag === 'div') {
      const clsMatch = attrs.match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/i);
      const cls = (clsMatch && (clsMatch[1] ?? clsMatch[2] ?? clsMatch[3])) || '';
      const hasTableWrap = /\btable-wrap\b/i.test(cls);
      const hasRegion = /\brole\s*=\s*(?:"region"|'region'|region(?:\s|$))/i.test(attrs);
      const hasTabZero = /\btabindex\s*=\s*(?:"0"|'0'|0(?:\s|$))/i.test(attrs);
      if (hasTableWrap && hasRegion && hasTabZero) staticTableWraps += 1;
    } else if (tag === 'a') {
      const clsMatch = attrs.match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/i);
      const cls = (clsMatch && (clsMatch[1] ?? clsMatch[2] ?? clsMatch[3])) || '';
      if (/\bskip-link\b/i.test(cls) && navDepth === 0 && headerDepth === 0) {
        bareSkipLinks += 1;
      }
    }
  }
  return { staticTableWraps, bareSkipLinks };
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const buf = Buffer.allocUnsafe(65536);
    let n;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(buf.subarray(0, n));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

function checkShowcaseChecksums(dir, files, allowSiblingKits) {
  const shaPath = path.join(dir, 'SHA256SUMS.txt');
  let raw;
  try {
    raw = readRegularFileBounded(shaPath, MAX_TEXT_SCAN_BYTES, 'utf8');
  } catch (_) {
    return { pass: true, present: false, checked: 0, bad: 0, missing: 0, unlisted: 0, externalRefs: 0 };
  }
  const ownSet = new Set(
    files
      .map((f) => path.relative(dir, f).replace(/\\/g, '/'))
      .filter((rel) => rel !== 'SHA256SUMS.txt' && !/\.tmp-\d+-\d+$/.test(rel)),
  );
  const lines = raw.split(/\r?\n/).filter(Boolean);
  let ok = 0;
  let bad = 0;
  let missing = 0;
  let externalRefs = 0;
  const hashedOwn = new Set();
  const badSamples = [];
  const missingSamples = [];
  const externalSamples = [];
  for (const line of lines) {
    const m = line.match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
    if (!m) continue;
    const rawRel = m[2].trim();
    const target = path.resolve(dir, rawRel);
    const relToDir = path.relative(dir, target).replace(/\\/g, '/');
    const isExternal = relToDir.startsWith('..') || path.isAbsolute(relToDir);
    if (isExternal) {
      externalRefs += 1;
      if (externalSamples.length < 10) externalSamples.push(rawRel);
    } else {
      hashedOwn.add(relToDir);
    }
    try {
      const tls = fs.lstatSync(target);
      if (tls.isSymbolicLink() || !tls.isFile()) {
        missing += 1;
        if (missingSamples.length < 10) missingSamples.push(rawRel);
        continue;
      }
      if (sha256File(target) === m[1].toLowerCase()) ok += 1;
      else {
        bad += 1;
        if (badSamples.length < 10) badSamples.push(rawRel);
      }
    } catch (_) {
      missing += 1;
      if (missingSamples.length < 10) missingSamples.push(rawRel);
    }
  }
  const unlistedFiles = [...ownSet].filter((f) => !hashedOwn.has(f)).sort();
  const extBlocked = !allowSiblingKits && externalRefs > 0;
  const pass = bad === 0 && missing === 0 && unlistedFiles.length === 0 && !extBlocked;
  return {
    pass,
    present: true,
    checked: lines.length,
    ok,
    bad,
    missing,
    unlisted: unlistedFiles.length,
    externalRefs,
    ...(badSamples.length ? { badSamples } : {}),
    ...(missingSamples.length ? { missingSamples } : {}),
    ...(unlistedFiles.length ? { unlistedSamples: unlistedFiles.slice(0, 10) } : {}),
    ...(externalSamples.length ? { externalSamples } : {}),
  };
}

function checkBeforeAfterDemo(dir) {
  const demoPath = path.join(dir, 'BEFORE_AFTER_DEMO.html');
  let demoRaw;
  try {
    demoRaw = readRegularFileBounded(demoPath, MAX_TEXT_SCAN_BYTES, 'utf8');
  } catch (_) {
    return { pass: true, present: false, sandboxedPdfIframe: false, staleShowcaseData: false };
  }
  const hasIframeSandbox = /<iframe\b[^>]*\bid\s*=\s*"(?:leftFrame|rightFrame)"[^>]*\bsandbox\s*=/i.test(demoRaw);
  const dynamicallyUnsandboxesPdf = /removeAttribute\(\s*['"]sandbox['"]\s*\)|\.sandbox\s*=\s*['"]['"]/i.test(demoRaw);
  const sandboxedPdfIframe = hasIframeSandbox && !dynamicallyUnsandboxesPdf;

  let staleShowcaseData = false;
  let staleDetail = '';
  const summaryPath = path.join(dir, 'showcase_summary.json');
  try {
    const summaryRaw = readRegularFileBounded(summaryPath, MAX_TEXT_SCAN_BYTES, 'utf8');
    const diskSummary = JSON.parse(summaryRaw);
    const dm = demoRaw.match(/<script\b[^>]*\bid\s*=\s*"showcase-data"[^>]*>([\s\S]*?)<\/script>/i);
    if (dm) {
      const emb = JSON.parse(dm[1].trim());
      if ((diskSummary.generatedAt && emb.generatedAt && diskSummary.generatedAt !== emb.generatedAt)
          || diskSummary.totalDocs !== emb.totalDocs
          || diskSummary.verifiedAfterCount !== emb.verifiedAfterCount) {
        staleShowcaseData = true;
        staleDetail = `embedded(${emb.generatedAt || '?'}, verified=${emb.verifiedAfterCount}) != showcase_summary.json(${diskSummary.generatedAt || '?'}, verified=${diskSummary.verifiedAfterCount})`;
      }
    }
  } catch (_) {}

  return {
    pass: !sandboxedPdfIframe && !staleShowcaseData,
    present: true,
    sandboxedPdfIframe,
    staleShowcaseData,
    ...(staleDetail ? { staleDetail } : {}),
  };
}

function isRootOrHubHtml(rel) {
  return !rel.includes('/') || /(?:^|\/)(?:00_START_HERE|index)\.html?$/i.test(rel);
}

/**
 * Run pre-deploy validation checks (8 blockers + CSP dead-handler blocker + 2 advisories) on a showcase directory.
 * @param {object} opts
 * @param {string} opts.dir Showcase directory path
 * @param {number} [opts.maxFileBytes] Max single file size (default 25 MiB)
 * @returns {object} Validation report with ok, checks, blockers, warnings, summary
 */
function validateShowcasePackage(opts = {}) {
  const dir = path.resolve(String(opts.dir || ''));
  if (!opts.dir || !fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    throw new Error(`Showcase directory not found: ${opts.dir || '(empty)'}`);
  }
  const allowSiblingKits = Boolean(opts.allowSiblingKits);
  const maxFileBytes = Number.isFinite(opts.maxFileBytes) && opts.maxFileBytes > 0
    ? opts.maxFileBytes
    : MAX_CLOUDFLARE_FILE_BYTES;

  const blockers = [];
  const warnings = [];
  const checks = {};

  // (a) index.html & 00_START_HERE.html exist and match byte-for-byte
  const indexPath = path.join(dir, 'index.html');
  const startPath = path.join(dir, '00_START_HERE.html');
  let indexBuf = null;
  let startBuf = null;
  try { indexBuf = readRegularFileBounded(indexPath, maxFileBytes); } catch (_) { indexBuf = null; }
  try { startBuf = readRegularFileBounded(startPath, maxFileBytes); } catch (_) { startBuf = null; }
  const indexExists = indexBuf !== null;
  const startExists = startBuf !== null;
  const entryParity = indexExists && startExists && indexBuf.equals(startBuf);
  checks.entryHtmlParity = { pass: entryParity, indexExists, startExists, byteEqual: entryParity };
  if (!indexExists) blockers.push('Missing index.html');
  if (!startExists) blockers.push('Missing 00_START_HERE.html');
  if (indexExists && startExists && !entryParity) {
    blockers.push('index.html and 00_START_HERE.html are not byte-identical');
  }

  // (b) _headers contains X-Robots-Tag: noindex, nofollow & X-Content-Type-Options: nosniff
  const headersPath = path.join(dir, '_headers');
  let hasNoindexHeader = false;
  let hasNosniffHeader = false;
  let headersExists = false;
  try {
    const hTxt = readRegularFileBounded(headersPath, 1024 * 1024, 'utf8');
    headersExists = true;
    hasNoindexHeader = /X-Robots-Tag\s*:\s*[^\r\n]*\bnoindex\b[^\r\n]*\bnofollow\b/i.test(hTxt);
    hasNosniffHeader = /X-Content-Type-Options\s*:\s*nosniff\b/i.test(hTxt);
  } catch (_) {
    headersExists = false;
  }
  checks.headers = {
    pass: headersExists && hasNoindexHeader && hasNosniffHeader,
    exists: headersExists,
    hasNoindexNofollow: hasNoindexHeader,
    hasNosniff: hasNosniffHeader,
  };
  if (!checks.headers.exists) blockers.push('Missing _headers');
  else {
    if (!hasNoindexHeader) blockers.push('_headers missing X-Robots-Tag: noindex, nofollow');
    if (!hasNosniffHeader) blockers.push('_headers missing X-Content-Type-Options: nosniff');
  }

  // (c) robots.txt contains Disallow: /
  const robotsPath = path.join(dir, 'robots.txt');
  let hasDisallowAll = false;
  let robotsExists = false;
  try {
    const rTxt = readRegularFileBounded(robotsPath, 256 * 1024, 'utf8');
    robotsExists = true;
    hasDisallowAll = /^\s*Disallow\s*:\s*\/\s*$/im.test(rTxt);
  } catch (_) {
    robotsExists = false;
  }
  checks.robotsTxt = {
    pass: robotsExists && hasDisallowAll,
    exists: robotsExists,
    hasDisallowAll,
  };
  if (!checks.robotsTxt.exists) blockers.push('Missing robots.txt');
  else if (!hasDisallowAll) blockers.push('robots.txt missing "Disallow: /"');

  // Walk all package files for (d), (f), (g)
  const files = walkFiles(dir);
  let totalBytes = 0;
  let maxFile = { rel: '', bytes: 0 };
  const oversizedFiles = [];
  const pathLeaks = [];
  const certClaims = [];
  const cspInlineHandlers = [];
  const hubStaticTableWraps = [];
  const hubBareSkipLinks = [];
  let totalStaticTableWrapFiles = 0;
  let totalBareSkipLinkFiles = 0;
  let textFilesScanned = 0;

  for (const full of files) {
    const rel = path.relative(dir, full).replace(/\\/g, '/');
    let st;
    try { st = fs.lstatSync(full); } catch (_) { continue; }
    if (st.isSymbolicLink() || !st.isFile()) continue;
    totalBytes += st.size;
    if (st.size > maxFile.bytes) maxFile = { rel, bytes: st.size };
    if (st.size > maxFileBytes) oversizedFiles.push({ file: rel, bytes: st.size });

    const ext = path.extname(full).toLowerCase();
    if (!TEXT_EXTS.has(ext) || st.size > MAX_TEXT_SCAN_BYTES) continue;
    textFilesScanned += 1;
    let raw;
    try { raw = readRegularFileBounded(full, MAX_TEXT_SCAN_BYTES, 'utf8'); } catch (_) { continue; }

    const leakMatch = raw.match(HOST_PATH_LEAK_RE);
    if (leakMatch) {
      pathLeaks.push({ file: rel, sample: leakMatch[0].trim().slice(0, 80) });
    }

    if (ext === '.html' || ext === '.htm') {
      const visible = stripVisibleTextForClaims(raw);
      const claimHits = findPrematureCertClaims(visible);
      if (claimHits.length > 0) {
        certClaims.push({ file: rel, claims: claimHits });
      }
      if (hasScriptSrcNoneCsp(raw)) {
        const inlineHits = findInlineEventHandlers(raw);
        if (inlineHits.length > 0) {
          cspInlineHandlers.push({ file: rel, handlers: inlineHits });
        }
      }
      const adv = findA11yMarkupAdvisories(raw);
      if (adv.staticTableWraps > 0) totalStaticTableWrapFiles += 1;
      if (adv.bareSkipLinks > 0) totalBareSkipLinkFiles += 1;
      if (isRootOrHubHtml(rel)) {
        if (adv.staticTableWraps > 0) hubStaticTableWraps.push({ file: rel, count: adv.staticTableWraps });
        if (adv.bareSkipLinks > 0) hubBareSkipLinks.push({ file: rel, count: adv.bareSkipLinks });
      }
    }
  }

  checks.fileSizeLimit = {
    pass: oversizedFiles.length === 0,
    maxFileBytes,
    totalFiles: files.length,
    totalBytes,
    maxFile,
    oversizedCount: oversizedFiles.length,
    oversizedFiles: oversizedFiles.slice(0, 20),
  };
  if (oversizedFiles.length > 0) {
    blockers.push(`${oversizedFiles.length} file(s) exceed ${(maxFileBytes / 1048576).toFixed(1)} MiB limit (e.g., ${oversizedFiles[0].file})`);
  }
  if (files.length > CLOUDFLARE_FILE_COUNT_WARN) {
    warnings.push(`Package has ${files.length} files (exceeds Cloudflare Pages ${CLOUDFLARE_FILE_COUNT_WARN} file limit)`);
  }

  // (e) 0 broken relative links across root *.html hubs (optional --allow-sibling-kits permits ../<sibling-kit>/... inside parent dir)
  const rootHtmls = fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && /\.html?$/i.test(d.name))
    .map((d) => d.name)
    .sort();
  const realRootDir = fs.realpathSync(dir);
  const realParentDir = fs.realpathSync(path.dirname(dir));
  const normCase = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
  const realRootNorm = normCase(realRootDir);
  const realParentNorm = normCase(realParentDir);
  const rootSep = realRootNorm.endsWith(path.sep) ? '' : path.sep;
  const parentSep = realParentNorm.endsWith(path.sep) ? '' : path.sep;
  let linksChecked = 0;
  let siblingLinksAllowed = 0;
  const brokenLinks = [];
  for (const name of rootHtmls) {
    const filePath = path.join(dir, name);
    let hubHtml;
    try { hubHtml = readRegularFileBounded(filePath, MAX_TEXT_SCAN_BYTES, 'utf8'); } catch (_) { continue; }
    const cleaned = stripNonLinkMarkup(hubHtml);
    REL_ATTR_RE.lastIndex = 0;
    let m;
    while ((m = REL_ATTR_RE.exec(cleaned)) !== null) {
      const val = (m[1] ?? m[2] ?? m[3] ?? '').trim();
      if (!val || val.startsWith('#') || /^(?:https?:|mailto:|tel:|sms:|data:|javascript:|blob:)/i.test(val) || val.includes('${')) {
        continue;
      }
      const refOnly = val.split('#')[0].split('?')[0];
      if (!refOnly) continue;
      let decoded = refOnly;
      try { decoded = decodeURIComponent(refOnly); } catch {}
      const target = path.resolve(dir, decoded);
      linksChecked += 1;
      const relToRoot = path.relative(dir, target);
      const escapesRoot = relToRoot.startsWith('..') || path.isAbsolute(relToRoot);
      if (!fs.existsSync(target)) {
        brokenLinks.push({ from: name, ref: val });
        continue;
      }
      try {
        const tls = fs.lstatSync(target);
        const treal = normCase(fs.realpathSync(target));
        const inRoot = treal === realRootNorm || treal.startsWith(realRootNorm + rootSep);
        const inParentSibling = allowSiblingKits && !path.isAbsolute(decoded)
          && (treal === realParentNorm || treal.startsWith(realParentNorm + parentSep))
          && !relToRoot.startsWith(`..${path.sep}..`);
        if (tls.isSymbolicLink() || (escapesRoot && !inParentSibling) || (!inRoot && !inParentSibling)) {
          brokenLinks.push({ from: name, ref: val });
        } else if (escapesRoot && inParentSibling) {
          siblingLinksAllowed += 1;
        }
      } catch (_) {
        brokenLinks.push({ from: name, ref: val });
      }
    }
  }
  checks.rootHubLinks = {
    pass: brokenLinks.length === 0,
    rootHubsChecked: rootHtmls.length,
    linksChecked,
    allowSiblingKits,
    siblingLinksAllowed,
    brokenCount: brokenLinks.length,
    brokenLinks: brokenLinks.slice(0, 30),
  };
  if (brokenLinks.length > 0) {
    blockers.push(`${brokenLinks.length} broken relative link(s) across root HTML hubs (e.g., ${brokenLinks[0].from} -> ${brokenLinks[0].ref})`);
  }

  // (f) Local host path leaks
  checks.hostPathLeaks = {
    pass: pathLeaks.length === 0,
    textFilesScanned,
    leakCount: pathLeaks.length,
    leaks: pathLeaks.slice(0, 20),
  };
  if (pathLeaks.length > 0) {
    blockers.push(`${pathLeaks.length} local host path leak(s) detected (e.g., ${pathLeaks[0].file})`);
  }

  // (g) Premature legal certification claims
  checks.certificationClaims = {
    pass: certClaims.length === 0,
    hitFileCount: certClaims.length,
    hits: certClaims.slice(0, 20),
  };
  if (certClaims.length > 0) {
    blockers.push(`${certClaims.length} HTML file(s) contain premature legal certification claims (e.g., ${certClaims[0].file}: ${certClaims[0].claims[0]})`);
  }

  // (h) Unsafe CSV formula cells in root *.csv manifests
  const rootCsvs = fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && /\.csv$/i.test(d.name))
    .map((d) => d.name)
    .sort();
  const unsafeCells = [];
  let csvRowsChecked = 0;
  for (const name of rootCsvs) {
    let csvRaw;
    try { csvRaw = readRegularFileBounded(path.join(dir, name), MAX_TEXT_SCAN_BYTES, 'utf8'); } catch (_) { continue; }
    const rows = parseCsv(csvRaw);
    for (let r = 0; r < rows.length; r += 1) {
      csvRowsChecked += 1;
      const row = rows[r];
      for (let c = 0; c < row.length; c += 1) {
        if (isUnsafeFormulaCell(row[c])) {
          unsafeCells.push({ file: name, row: r + 1, col: c + 1, sample: String(row[c]).slice(0, 40) });
        }
      }
    }
  }
  checks.csvFormulaSafety = {
    pass: unsafeCells.length === 0,
    csvFilesChecked: rootCsvs.length,
    csvRowsChecked,
    unsafeCellCount: unsafeCells.length,
    unsafeCells: unsafeCells.slice(0, 20),
  };
  if (unsafeCells.length > 0) {
    blockers.push(`${unsafeCells.length} unsafe CSV formula cell(s) in root CSV manifests (e.g., ${unsafeCells[0].file} r${unsafeCells[0].row}c${unsafeCells[0].col})`);
  }

  // (i) Dead inline event handlers under script-src 'none' CSP (blocker)
  checks.cspInlineHandlers = {
    pass: cspInlineHandlers.length === 0,
    hitFileCount: cspInlineHandlers.length,
    hits: cspInlineHandlers.slice(0, 20),
  };
  if (cspInlineHandlers.length > 0) {
    blockers.push(`${cspInlineHandlers.length} HTML file(s) with script-src 'none' CSP contain inline event handler(s) (e.g., ${cspInlineHandlers[0].file}: ${cspInlineHandlers[0].handlers[0]})`);
  }

  // (j) Accessibility markup advisories (IBM Equal Access regression guards — non-blocking warnings)
  const hubAdvisoryCount = hubStaticTableWraps.length + hubBareSkipLinks.length;
  checks.a11yMarkupAdvisories = {
    pass: hubAdvisoryCount === 0,
    hubStaticTableWrapCount: hubStaticTableWraps.length,
    hubStaticTableWraps: hubStaticTableWraps.slice(0, 20),
    hubBareSkipLinkCount: hubBareSkipLinks.length,
    hubBareSkipLinks: hubBareSkipLinks.slice(0, 20),
    totalStaticTableWrapFiles,
    totalBareSkipLinkFiles,
  };
  if (hubStaticTableWraps.length > 0) {
    warnings.push(`${hubStaticTableWraps.length} hub HTML file(s) use static .table-wrap role="region" tabindex="0" (switch to dynamic scrollWidth check; e.g., ${hubStaticTableWraps[0].file})`);
  }
  if (hubBareSkipLinks.length > 0) {
    warnings.push(`${hubBareSkipLinks.length} hub HTML file(s) have a bare .skip-link outside <nav>/<header> (wrap in <nav class="skip-nav" aria-label="Skip link">; e.g., ${hubBareSkipLinks[0].file})`);
  }

  // (k) Custom 404.html advisory (prevents Cloudflare Pages SPA 200 fallback on unknown routes)
  const notFoundExists = fs.existsSync(path.join(dir, '404.html'));
  checks.customNotFoundPage = { pass: notFoundExists, exists: notFoundExists };
  if (!notFoundExists) {
    warnings.push('Missing custom 404.html (Cloudflare Pages serves SPA 200 fallback on unknown or retired routes)');
  }

  // (l) SHA256SUMS.txt integrity & completeness (enforced fail-closed whenever SHA256SUMS.txt is present)
  const checksumRep = checkShowcaseChecksums(dir, files, allowSiblingKits);
  checks.checksums = checksumRep;
  if (checksumRep.present && !checksumRep.pass) {
    const parts = [];
    if (checksumRep.bad > 0) parts.push(`${checksumRep.bad} mismatched hash(es)`);
    if (checksumRep.missing > 0) parts.push(`${checksumRep.missing} missing target(s)`);
    if (checksumRep.unlisted > 0) parts.push(`${checksumRep.unlisted} unlisted disk file(s)`);
    if (!allowSiblingKits && checksumRep.externalRefs > 0) parts.push(`${checksumRep.externalRefs} external ../ path(s)`);
    blockers.push(`SHA256SUMS.txt failed integrity/completeness: ${parts.join(', ')}`);
  }

  // (m) BEFORE_AFTER_DEMO.html PDF iframe sandbox & embedded #showcase-data freshness
  const demoRep = checkBeforeAfterDemo(dir);
  checks.beforeAfterDemo = demoRep;
  if (demoRep.present && demoRep.sandboxedPdfIframe) {
    blockers.push('BEFORE_AFTER_DEMO.html applies sandbox= to PDF preview iframe(s) without un-sandboxing .pdf URLs (blocks Chromium PDF viewer)');
  }
  if (demoRep.present && demoRep.staleShowcaseData) {
    blockers.push(`BEFORE_AFTER_DEMO.html embedded #showcase-data is stale vs showcase_summary.json (${demoRep.staleDetail})`);
  }

  return {
    schema: 'alloflow.showcase_package_validation.v1',
    generatedAt: new Date().toISOString(),
    dirName: path.basename(dir),
    ok: blockers.length === 0,
    summary: {
      totalFiles: files.length,
      totalMiB: Number((totalBytes / 1048576).toFixed(2)),
      rootHtmls: rootHtmls.length,
      linksChecked,
      rootCsvs: rootCsvs.length,
      blockerCount: blockers.length,
      warningCount: warnings.length,
    },
    checks,
    blockers,
    warnings,
  };
}

function parseArgs(argv) {
  const opts = {
    dir: '',
    json: false,
    allowSiblingKits: false,
    maxFileBytes: MAX_CLOUDFLARE_FILE_BYTES,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--allow-sibling-kits') opts.allowSiblingKits = true;
    else if (a === '--dir') opts.dir = argv[++i] || '';
    else if (a.startsWith('--dir=')) opts.dir = a.slice(6);
    else if (a === '--max-file-bytes') opts.maxFileBytes = Number(argv[++i]);
    else if (a.startsWith('--max-file-bytes=')) opts.maxFileBytes = Number(a.slice(17));
    else if (a.startsWith('--')) throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function printHelp() {
  console.log([
    'Usage: node dev-tools/validate_showcase_package.cjs --dir <showcase-dir> [options]',
    '',
    'Options:',
    '  --dir <path>             Showcase root directory to validate (required)',
    '  --allow-sibling-kits     Permit ../<sibling-kit>/ links within parent review_kits/ dir (portfolio mode)',
    '  --max-file-bytes <n>     Single-file size limit (default: 26214400 / 25 MiB)',
    '  --json                   Print structured JSON report to stdout',
    '  --help, -h               Show this help text',
  ].join('\n'));
}

function runCli(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(2);
  }
  if (opts.help) {
    printHelp();
    return 0;
  }
  if (!opts.dir) {
    console.error('Error: --dir <showcase-dir> is required (use --help for usage).');
    process.exit(2);
  }
  let report;
  try {
    report = validateShowcasePackage(opts);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(2);
  }

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Showcase Package Validation — ${report.dirName}`);
    console.log(`Result: ${report.ok ? 'PASS' : 'FAIL'} (${report.summary.blockerCount} blocker(s), ${report.summary.warningCount} warning(s))`);
    console.log(`  Files: ${report.summary.totalFiles} (${report.summary.totalMiB} MiB) | Root hubs: ${report.summary.rootHtmls} (${report.summary.linksChecked} links) | Root CSVs: ${report.summary.rootCsvs}`);
    for (const b of report.blockers) console.log(`  [BLOCKER] ${b}`);
    for (const w of report.warnings) console.log(`  [WARN]    ${w}`);
  }
  return report.ok ? 0 : 1;
}

if (require.main === module) {
  process.exit(runCli(process.argv.slice(2)));
}

module.exports = {
  validateShowcasePackage,
  parseCsv,
  isUnsafeFormulaCell,
  findPrematureCertClaims,
  hasScriptSrcNoneCsp,
  findInlineEventHandlers,
  findA11yMarkupAdvisories,
  checkShowcaseChecksums,
  checkBeforeAfterDemo,
  parseArgs,
  MAX_CLOUDFLARE_FILE_BYTES,
};
