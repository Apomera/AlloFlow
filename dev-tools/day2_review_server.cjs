'use strict';

/**
 * AlloFlow — Unified Zero-Terminal Remediation Studio Server (Wave 34 + Wave 37 + Wave 39).
 *
 * Zero-dependency (reuses bundled jsdom inside desktop/mcp/runtime/node_modules/jsdom when present),
 * strictly localhost-only (127.0.0.1 / ::1 / localhost) HTTP server backing
 * desktop/mcp/day2_intake_queue.cjs, accessible_html_edit.cjs, and cms_adapters.cjs.
 *
 * Security invariants:
 *   - Strict loopback bind (refuses 0.0.0.0 / non-loopback hosts)
 *   - Host header + Origin validation (DNS rebinding & cross-site defenses)
 *   - Per-session random 256-bit CSRF token (X-AlloFlow-CSRF, timingSafeEqual)
 *   - Nonce-based Content-Security-Policy (zero external CDNs/fonts/network egress)
 *   - Prototype-pollution safe JSON.parse reviver + 1 MiB JSON cap (36 MiB solely for /api/upload)
 *   - Magic-byte verification on uploads (PDF / DOCX / XLSX / HTML) + 25 MiB decoded cap
 *   - Strict path-traversal & realpathSync symlink rejection (never mutates inbox/ originals)
 *   - Atomic file writes + hash-chained audit_log.jsonl parity with day2_intake_queue.cjs
 *
 * Honesty contract: Advisory human-review workbench only. Never certifies legal WCAG,
 * Section 508, Title VI, PDF/UA, or ADA Title II conformance. Never auto-approves docs.
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { URL } = require('node:url');

function requireMcpModule(name) {
  const candidates = [
    path.join(__dirname, name),
    path.join(__dirname, '..', 'desktop', 'mcp', name),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand)) return require(cand);
  }
  return require(candidates[1]);
}

const Queue = requireMcpModule('day2_intake_queue.cjs');
const CmsAdapters = requireMcpModule('cms_adapters.cjs');
const AccessibleHtmlEdit = requireMcpModule('accessible_html_edit.cjs');
const SitePdfMonitor = requireMcpModule('site_pdf_monitor.cjs');
const VisualFidelity = requireMcpModule('remediation_visual_fidelity.cjs');
const ValidateShowcasePackage = require(path.join(__dirname, 'validate_showcase_package.cjs'));
const EvidenceBinder = requireMcpModule('compliance_evidence_binder.cjs');

let ReviewHotspotAnalyzer = null;
try {
  ReviewHotspotAnalyzer = requireMcpModule('review_hotspot_analyzer.cjs');
} catch (_) {
  ReviewHotspotAnalyzer = null;
}

const MAX_BODY_BYTES = 1024 * 1024;
const MAX_UPLOAD_DECODED_BYTES = 25 * 1024 * 1024;
const MAX_UPLOAD_BODY_BYTES = 36 * 1024 * 1024;
const MAX_ALT_LENGTH = 2000;
const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);
const PROXY_AUTH_ROLES = new Set(['viewer', 'reviewer', 'approver', 'admin']);
const SAFE_DOC_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/;
const ALLOWED_UPLOAD_EXTS = new Set(['.pdf', '.docx', '.xlsx', '.html', '.htm']);

const REVIEWER_ROLES = Object.freeze([
  'at_specialist',
  'mmc_native_speaker',
  'comms_lead',
  'ada_coordinator',
  'legal_approver',
]);
const ALL_ROLES = Object.freeze(['drafter', 'reviewer', ...REVIEWER_ROLES]);
const RUBRIC_KEYS = Object.freeze([
  'readingOrder',
  'tableHeaders',
  'imageAlt',
  'acroformKeyboard',
  'numbersDatesUrls',
]);
const BLOCKED_GATES = new Set(['OCR_DRAFT_NEEDS_PROOFREAD', 'OCR_PENDING', 'REQUIRES_RE_EXTRACTION']);

const DRAFT_ALT_RE = /^(?:$|draft\s+extracted\s+visual\b|image\s*\d*$|graphic\s*\d*$|figure\s*\d*$|photo\s*\d*$|untitled\b|img[_-]?\d+|screenshot\b|placeholder\b)/i;

const OPERATION_NAME_SET = new Set(AccessibleHtmlEdit.OPERATION_NAMES || []);

function safeReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
  return value;
}

function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex');
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

const MAX_READ_TEXT_BYTES = 32 * 1024 * 1024;
const MAX_PREVIEW_FILE_BYTES = 64 * 1024 * 1024;

function readRegularFileBounded(filePath, maxBytes, encoding) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile()) {
    throw httpError(400, 'Expected a regular file (symlink or non-file rejected).');
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) throw httpError(400, 'Expected a regular file.');
    if (maxBytes && st.size > maxBytes) {
      throw httpError(413, `File exceeds read limit (${maxBytes} bytes).`);
    }
    return encoding ? fs.readFileSync(fd, encoding) : fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function writeFileAtomic(targetPath, content, encoding = 'utf8') {
  try {
    const existing = fs.lstatSync(targetPath);
    if (existing.isSymbolicLink() || existing.isDirectory()) {
      throw httpError(400, 'Refusing to overwrite symlink or directory.');
    }
  } catch (err) {
    if (!err || err.code !== 'ENOENT') throw err;
  }
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const stamp = `${process.pid}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const tmpPath = `${targetPath}.${stamp}.tmp`;
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), encoding);
  let fd = null;
  let renamed = false;
  try {
    fd = fs.openSync(tmpPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    let written = 0;
    while (written < buf.length) {
      written += fs.writeSync(fd, buf, written, buf.length - written);
    }
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fd = null;
    fs.renameSync(tmpPath, targetPath);
    renamed = true;
  } finally {
    if (fd !== null) { try { fs.closeSync(fd); } catch (_) {} }
    if (!renamed) { try { fs.unlinkSync(tmpPath); } catch (_) {} }
  }
}

function isInsideRealDir(realBase, candidatePath) {
  try {
    const realCandidate = fs.realpathSync(candidatePath);
    return realCandidate === realBase || realCandidate.startsWith(realBase + path.sep);
  } catch (_) {
    return false;
  }
}

function runDocPreflight(html, opts = {}) {
  const src = String(html || '');
  const noComments = src.replace(/<!--[\s\S]*?-->/g, ' ');
  const strippedMarkup = noComments
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');

  const langMatch = /<html\b[^>]*\blang\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>"']+))/i.exec(strippedMarkup);
  const langVal = ((langMatch && (langMatch[1] || langMatch[2] || langMatch[3])) || '').trim();
  const lang = { pass: /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(langVal), value: langVal || null };

  const adv = ValidateShowcasePackage.findA11yMarkupAdvisories(src);
  const hasSkipLink = /<a\b[^>]*\bclass\s*=\s*(?:"[^"]*\bskip-link\b[^"]*"|'[^']*\bskip-link\b[^']*')/i.test(strippedMarkup);
  const skipNav = {
    pass: hasSkipLink && adv.bareSkipLinks === 0,
    hasSkipLink,
    wrappedInNav: hasSkipLink && adv.bareSkipLinks === 0,
    bareSkipLinks: adv.bareSkipLinks,
  };

  let robotsContent = '';
  const metaRe = /<meta\b[^>]*>/gi;
  let mm;
  while ((mm = metaRe.exec(strippedMarkup)) !== null) {
    const tag = mm[0];
    if (!/\bname\s*=\s*(?:"robots"|'robots'|robots(?:\s|\/?>))/i.test(tag)) continue;
    const cm = /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    robotsContent = (cm && (cm[1] ?? cm[2])) || '';
    if (/\bnoindex\b/i.test(robotsContent)) break;
  }
  const noindex = { pass: /\bnoindex\b/i.test(robotsContent), content: robotsContent || null };

  const sinkMatches = noComments.match(/\b(?:innerHTML|outerHTML|document\.write|insertAdjacentHTML)\b/g) || [];
  const zeroInnerHtml = { pass: sinkMatches.length === 0, count: sinkMatches.length, hits: sinkMatches.slice(0, 10) };

  const scriptSrcNone = ValidateShowcasePackage.hasScriptSrcNoneCsp(src);
  const inlineHandlers = ValidateShowcasePackage.findInlineEventHandlers(src);
  const zeroInlineHandlers = { pass: inlineHandlers.length === 0, scriptSrcNone, handlers: inlineHandlers };

  const headingLevels = [];
  const hRe = /<h([1-6])\b[^>]*>/gi;
  let hm;
  while ((hm = hRe.exec(strippedMarkup)) !== null) headingLevels.push(Number(hm[1]));
  const h1Count = headingLevels.filter((l) => l === 1).length;
  const skippedLevels = [];
  for (let i = 1; i < headingLevels.length; i += 1) {
    if (headingLevels[i] > headingLevels[i - 1] + 1) {
      skippedLevels.push(`h${headingLevels[i - 1]}->h${headingLevels[i]}`);
    }
  }
  const headings = {
    pass: h1Count === 1 && skippedLevels.length === 0,
    h1Count,
    total: headingLevels.length,
    skippedLevels,
  };

  let imgTotal = 0;
  let missingAlt = 0;
  let draftAlt = 0;
  const imgRe = /<img\b([^>]*)>/gi;
  let im;
  while ((im = imgRe.exec(strippedMarkup)) !== null) {
    imgTotal += 1;
    const attrs = im[1] || '';
    const altM = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/i.exec(attrs);
    if (!altM) {
      missingAlt += 1;
      continue;
    }
    const altVal = (altM[1] ?? altM[2] ?? altM[3] ?? '').trim();
    if (altVal !== '' && DRAFT_ALT_RE.test(altVal)) {
      draftAlt += 1;
    }
  }
  const images = { pass: missingAlt === 0 && draftAlt === 0, total: imgTotal, missingAlt, draftAlt };

  const topLevelTables = [];
  const tblTokRe = /<(\/?)table\b[^>]*>/gi;
  let tblDepth = 0;
  let tblStart = -1;
  let tm;
  while ((tm = tblTokRe.exec(strippedMarkup)) !== null) {
    const isClose = tm[1] === '/';
    if (!isClose) {
      if (tblDepth === 0) tblStart = tm.index;
      tblDepth += 1;
    } else if (tblDepth > 0) {
      tblDepth -= 1;
      if (tblDepth === 0 && tblStart !== -1) {
        topLevelTables.push(strippedMarkup.slice(tblStart, tm.index + tm[0].length));
        tblStart = -1;
      }
    }
  }
  let tablesMissingHeaders = 0;
  for (const tbl of topLevelTables) {
    if (!/<th\b/i.test(tbl)) tablesMissingHeaders += 1;
  }
  const tables = {
    pass: tablesMissingHeaders === 0 && adv.staticTableWraps === 0,
    total: topLevelTables.length,
    tablesMissingHeaders,
    staticTableWraps: adv.staticTableWraps,
  };

  const checks = { lang, skipNav, noindex, zeroInnerHtml, zeroInlineHandlers, headings, images, tables };
  const keys = Object.keys(checks);
  const passed = keys.filter((k) => checks[k].pass).length;
  const packageValidation = opts.packageValidation || null;
  const ok = passed === keys.length && (packageValidation ? packageValidation.ok === true : true);
  return {
    ok,
    score: { passed, total: keys.length },
    checks,
    packageValidation,
    advisoryOnly: true,
    complianceClaim: false,
  };
}

function httpError(statusCode, message, code) {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (code) err.code = code;
  return err;
}

function loadDOMParserCtor() {
  const candidates = [
    path.join(__dirname, '..', 'desktop', 'mcp', 'runtime', 'node_modules', 'jsdom'),
    'jsdom',
  ];
  for (const c of candidates) {
    try {
      const mod = require(c);
      if (mod && typeof mod.JSDOM === 'function') {
        const win = new mod.JSDOM('').window;
        if (win && typeof win.DOMParser === 'function') return win.DOMParser;
      }
    } catch (_) {
      // Try next candidate
    }
  }
  return null;
}

function canonicalAuditPayload(entry) {
  return JSON.stringify({
    seq: entry.seq,
    ts: entry.ts,
    docId: entry.docId,
    stage: entry.stage,
    actor: entry.actor,
    role: entry.role,
    decision: entry.decision,
    prevGate: entry.prevGate,
    nextGate: entry.nextGate,
    contentSha256: entry.contentSha256,
    prevEntrySha256: entry.prevEntrySha256,
  });
}

function appendAuditLog(rootDir, event) {
  const logPath = path.join(path.resolve(rootDir), Queue.AUDIT_LOG_FILE);
  let seq = 1;
  let prevEntrySha256 = 'GENESIS';
  if (fs.existsSync(logPath)) {
    const rawLines = readRegularFileBounded(logPath, MAX_READ_TEXT_BYTES, 'utf8').split(/\r?\n/).filter(Boolean);
    if (rawLines.length > 0) {
      const last = JSON.parse(rawLines[rawLines.length - 1], safeReviver);
      seq = Number(last.seq || rawLines.length) + 1;
      prevEntrySha256 = String(last.entrySha256 || 'GENESIS');
    }
  }
  const entry = {
    seq,
    ts: event.ts || new Date().toISOString(),
    docId: String(event.docId || ''),
    stage: String(event.stage || ''),
    actor: String(event.actor || 'reviewer'),
    role: String(event.role || 'reviewer'),
    decision: String(event.decision || ''),
    prevGate: event.prevGate == null ? null : String(event.prevGate),
    nextGate: event.nextGate == null ? null : String(event.nextGate),
    contentSha256: String(event.contentSha256 || ''),
    prevEntrySha256,
  };
  entry.entrySha256 = sha256Text(canonicalAuditPayload(entry));
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  try {
    const ls = fs.lstatSync(logPath);
    if (ls.isSymbolicLink() || !ls.isFile()) throw httpError(400, 'Refusing to append to symlinked audit log.');
  } catch (err) {
    if (!err || err.code !== 'ENOENT') throw err;
  }
  const lineBuf = Buffer.from(JSON.stringify(entry) + '\n', 'utf8');
  const fd = fs.openSync(logPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_APPEND | (fs.constants.O_NOFOLLOW || 0), 0o600);
  try {
    fs.writeSync(fd, lineBuf, 0, lineBuf.length);
  } finally {
    fs.closeSync(fd);
  }
  return entry;
}

function readAuditLogEntries(rootDir) {
  const logPath = path.join(path.resolve(rootDir), Queue.AUDIT_LOG_FILE);
  if (!fs.existsSync(logPath)) return [];
  return readRegularFileBounded(logPath, MAX_READ_TEXT_BYTES, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      try { return JSON.parse(line, safeReviver); } catch (_) { return null; }
    })
    .filter(Boolean);
}

function decodeBasicEntities(raw) {
  return String(raw == null ? '' : raw)
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#160;|&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function normalizeAltInput(value) {
  if (typeof value !== 'string') throw httpError(400, 'newAlt must be a string.');
  if (value.includes('\0')) throw httpError(400, 'newAlt contains disallowed NUL byte.');
  const collapsed = value.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  if (collapsed.length > MAX_ALT_LENGTH) {
    throw httpError(400, `newAlt exceeds maximum length (${MAX_ALT_LENGTH} chars).`);
  }
  return collapsed;
}

function normalizeRubric(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const out = {};
  for (const k of RUBRIC_KEYS) out[k] = src[k] === true;
  return out;
}

function countRubricCompleted(rubric) {
  const r = normalizeRubric(rubric);
  let n = 0;
  for (const k of RUBRIC_KEYS) if (r[k]) n += 1;
  return n;
}

function isDraftAltText(alt) {
  return DRAFT_ALT_RE.test(String(alt == null ? '' : alt).trim());
}

/**
 * Character-level scanner locating real <img> tags while skipping comments,
 * <script>, and <style> contents and honoring quoted attributes containing '>'.
 */
function scanHtmlImgTags(html) {
  const src = String(html || '');
  const len = src.length;
  const tags = [];
  let i = 0;

  while (i < len) {
    const lt = src.indexOf('<', i);
    if (lt === -1) break;

    if (src.startsWith('<!--', lt)) {
      const endComment = src.indexOf('-->', lt + 4);
      i = endComment === -1 ? len : endComment + 3;
      continue;
    }

    const nameMatch = /^<([a-zA-Z][a-zA-Z0-9:-]*)(?=[\s/>]|$)/.exec(src.slice(lt, lt + 40));
    if (!nameMatch) { i = lt + 1; continue; }
    const tagName = nameMatch[1].toLowerCase();

    let pos = lt + nameMatch[0].length;
    let quote = '';
    while (pos < len) {
      const ch = src[pos];
      if (quote) { if (ch === quote) quote = ''; }
      else if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '>') break;
      pos++;
    }
    if (pos >= len) break;
    const tagEnd = pos + 1;

    if (tagName === 'script' || tagName === 'style') {
      const closeRe = new RegExp(`</${tagName}\\s*>`, 'ig');
      closeRe.lastIndex = tagEnd;
      const closeMatch = closeRe.exec(src);
      i = closeMatch ? closeMatch.index + closeMatch[0].length : len;
      continue;
    }

    if (tagName === 'img') {
      const rawTag = src.slice(lt, tagEnd);
      const attrs = parseTagAttributes(rawTag, nameMatch[0].length);
      const altAttr = attrs.find((a) => a.nameLower === 'alt') || null;
      const srcAttr = attrs.find((a) => a.nameLower === 'src') || null;
      const dataIdxAttr = attrs.find((a) => a.nameLower === 'data-index') || null;
      const altVal = altAttr ? decodeBasicEntities(altAttr.value) : '';
      const srcVal = srcAttr ? decodeBasicEntities(srcAttr.value) : '';
      tags.push({
        index: tags.length,
        dataIndex: dataIdxAttr ? dataIdxAttr.value.trim() : null,
        start: lt,
        end: tagEnd,
        rawTag,
        attrs,
        altAttr,
        hasAlt: Boolean(altAttr),
        alt: altVal,
        src: srcVal,
        isDraftAlt: !altAttr || isDraftAltText(altVal),
      });
    }
    i = tagEnd;
  }
  return tags;
}

function parseTagAttributes(rawTag, startOffset) {
  const attrs = [];
  const len = rawTag.length;
  let pos = startOffset;
  while (pos < len) {
    while (pos < len && /\s/.test(rawTag[pos])) pos++;
    if (pos >= len || rawTag[pos] === '>' || (rawTag[pos] === '/' && rawTag[pos + 1] === '>')) break;
    const nameStart = pos;
    while (pos < len && !/[\s=/>]/.test(rawTag[pos])) pos++;
    if (pos === nameStart) { pos++; continue; }
    const name = rawTag.slice(nameStart, pos);
    const nameLower = name.toLowerCase();
    while (pos < len && /\s/.test(rawTag[pos])) pos++;
    if (rawTag[pos] !== '=') {
      attrs.push({ name, nameLower, value: '', hasValue: false, start: nameStart, end: pos, valStart: pos, valEnd: pos, quote: '' });
      continue;
    }
    pos++;
    while (pos < len && /\s/.test(rawTag[pos])) pos++;
    let value = '';
    let quote = '';
    let valStart = pos;
    let valEnd = pos;
    if (rawTag[pos] === '"' || rawTag[pos] === "'") {
      quote = rawTag[pos];
      pos++;
      valStart = pos;
      while (pos < len && rawTag[pos] !== quote) pos++;
      valEnd = pos;
      value = rawTag.slice(valStart, valEnd);
      if (pos < len && rawTag[pos] === quote) pos++;
    } else {
      valStart = pos;
      while (pos < len && !/[\s>]/.test(rawTag[pos])) {
        if (rawTag[pos] === '/' && rawTag[pos + 1] === '>') break;
        pos++;
      }
      valEnd = pos;
      value = rawTag.slice(valStart, valEnd);
    }
    attrs.push({ name, nameLower, value, hasValue: true, start: nameStart, end: pos, valStart, valEnd, quote });
  }
  return attrs;
}

function replaceImgAltInHtml(html, tag, escapedAlt) {
  const raw = tag.rawTag;
  let updatedTag;
  if (tag.altAttr) {
    const attr = tag.altAttr;
    updatedTag = `${raw.slice(0, attr.start)}alt="${escapedAlt}"${raw.slice(attr.end)}`;
  } else {
    const selfCloseIdx = raw.search(/\s*\/\s*>$/);
    const insertAt = selfCloseIdx !== -1 ? selfCloseIdx : raw.length - 1;
    updatedTag = `${raw.slice(0, insertAt)} alt="${escapedAlt}"${raw.slice(insertAt)}`;
  }
  return `${html.slice(0, tag.start)}${updatedTag}${html.slice(tag.end)}`;
}

function analyzeDocHtmlHotspots(html) {
  const src = String(html || '');
  const images = scanHtmlImgTags(src);
  const draftAltCount = images.filter((img) => img.isDraftAlt).length;
  const tableCount = (src.match(/<table\b/gi) || []).length;
  const formFieldCount = (src.match(/<(?:input|select|textarea)\b/gi) || []).length;
  const linkMatches = src.match(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi) || [];
  const externalLinkCount = linkMatches.filter((m) => /\bhttps?:\/\//i.test(m)).length;
  const hasNoindex = /<meta\b[^>]*name\s*=\s*["']robots["'][^>]*noindex/i.test(src);

  return {
    hasHtml: true,
    imageCount: images.length,
    draftAltCount,
    tableCount,
    formFieldCount,
    linkCount: linkMatches.length,
    externalLinkCount,
    hasNoindex,
  };
}

function sanitizeUploadFilename(rawName) {
  const s = String(rawName == null ? '' : rawName).trim();
  if (!s || s.includes('\0') || /^file:/i.test(s)) {
    throw httpError(400, 'Invalid upload filename.', 'INVALID_UPLOAD_FILENAME');
  }
  if (s.includes('..') || s.includes('/') || s.includes('\\')) {
    throw httpError(400, 'Upload filename must not contain path separators or "..".', 'UPLOAD_PATH_TRAVERSAL');
  }
  const base = path.basename(s).replace(/[\x00-\x1f\x7f]/g, '').trim();
  if (!base || base.startsWith('.')) {
    throw httpError(400, 'Invalid upload filename.', 'INVALID_UPLOAD_FILENAME');
  }
  const ext = path.extname(base).toLowerCase();
  if (!ALLOWED_UPLOAD_EXTS.has(ext)) {
    throw httpError(400, `Unsupported file extension "${ext || '(none)'}". Allowed: ${Array.from(ALLOWED_UPLOAD_EXTS).join(', ')}.`, 'UNSUPPORTED_UPLOAD_TYPE');
  }
  const stem = base.slice(0, base.length - ext.length).replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 96) || 'document';
  return { safeName: `${stem}${ext}`, ext };
}

function validateUploadBuffer(ext, buf) {
  if (!Buffer.isBuffer(buf) || buf.length === 0) {
    throw httpError(400, 'Uploaded file is empty.', 'EMPTY_UPLOAD');
  }
  if (buf.length > MAX_UPLOAD_DECODED_BYTES) {
    throw httpError(413, `Uploaded file exceeds maximum size (${MAX_UPLOAD_DECODED_BYTES} bytes).`, 'UPLOAD_TOO_LARGE');
  }
  if (ext === '.pdf') {
    if (buf.length < 5 || buf.subarray(0, 5).toString('latin1') !== '%PDF-') {
      throw httpError(400, 'PDF magic-byte check failed (expected %PDF- header).', 'MAGIC_BYTE_MISMATCH');
    }
    return 'application/pdf';
  }
  if (ext === '.docx' || ext === '.xlsx') {
    if (buf.length < 4 || buf[0] !== 0x50 || buf[1] !== 0x4b || buf[2] !== 0x03 || buf[3] !== 0x04) {
      throw httpError(400, `${ext.toUpperCase()} magic-byte check failed (expected ZIP PK\\x03\\x04 header).`, 'MAGIC_BYTE_MISMATCH');
    }
    return ext === '.docx'
      ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  }
  if (ext === '.html' || ext === '.htm') {
    const head = buf.subarray(0, Math.min(buf.length, 256)).toString('utf8').replace(/^\uFEFF/, '').trimStart();
    if (!head.startsWith('<')) {
      throw httpError(400, 'HTML content check failed (expected leading "<" markup).', 'MAGIC_BYTE_MISMATCH');
    }
    return 'text/html; charset=utf-8';
  }
  throw httpError(400, `Unsupported upload extension: ${ext}`, 'UNSUPPORTED_UPLOAD_TYPE');
}

function parseMultipartFormData(rawBuf, contentTypeHeader) {
  const ct = String(contentTypeHeader || '');
  const bm = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(ct);
  if (!bm) throw httpError(400, 'Missing multipart boundary.');
  const boundary = `--${bm[1] || bm[2]}`;
  const bBuf = Buffer.from(boundary, 'latin1');
  let pos = rawBuf.indexOf(bBuf);
  if (pos === -1) throw httpError(400, 'Malformed multipart payload.');
  while (pos !== -1) {
    pos += bBuf.length;
    if (rawBuf.subarray(pos, pos + 2).toString('latin1') === '--') break;
    if (rawBuf.subarray(pos, pos + 2).toString('latin1') === '\r\n') pos += 2;
    const headerEnd = rawBuf.indexOf(Buffer.from('\r\n\r\n', 'latin1'), pos);
    if (headerEnd === -1) break;
    const headerText = rawBuf.subarray(pos, headerEnd).toString('utf8');
    const dataStart = headerEnd + 4;
    const nextB = rawBuf.indexOf(bBuf, dataStart);
    if (nextB === -1) break;
    let dataEnd = nextB;
    if (rawBuf.subarray(dataEnd - 2, dataEnd).toString('latin1') === '\r\n') dataEnd -= 2;
    const fnMatch = /filename="([^"]+)"/i.exec(headerText);
    if (fnMatch) {
      return { filename: fnMatch[1], buffer: rawBuf.subarray(dataStart, dataEnd) };
    }
    pos = nextB;
  }
  throw httpError(400, 'No file field found in multipart upload.');
}

function listStaleKinds(item) {
  const derived = item && item.derivedArtifacts && typeof item.derivedArtifacts === 'object' ? item.derivedArtifacts : {};
  return Object.keys(derived).filter((k) => derived[k] && derived[k].status === 'STALE_REGENERATION_REQUIRED');
}

function computeGateCounts(items) {
  const counts = {
    total: items.length,
    NEEDS_HUMAN_QA: 0,
    READY_FOR_HUMAN_QA: 0,
    NEEDS_LEGAL_APPROVAL: 0,
    NEEDS_RE_APPROVAL: 0,
    REQUIRES_RE_EXTRACTION: 0,
    OCR_PENDING: 0,
    OCR_DRAFT_NEEDS_PROOFREAD: 0,
    APPROVED_FOR_PUBLISH: 0,
    REJECTED: 0,
    staleDocs: 0,
  };
  for (const item of items) {
    if (Object.prototype.hasOwnProperty.call(counts, item.qualityGate)) {
      counts[item.qualityGate] += 1;
    }
    if (item.hasStaleArtifacts || listStaleKinds(item).length > 0) {
      counts.staleDocs += 1;
    }
  }
  return counts;
}

function resolveDocHtmlForRead(absRoot, item) {
  const realRoot = fs.realpathSync(absRoot);
  const derivedHtml = item && item.derivedArtifacts && item.derivedArtifacts.html;
  if (derivedHtml && typeof derivedHtml.path === 'string' && derivedHtml.path.trim()) {
    const { cleanRel, resolvedTarget } = Queue.resolveSafeChild(absRoot, derivedHtml.path);
    if (fs.existsSync(resolvedTarget) && !fs.lstatSync(resolvedTarget).isSymbolicLink() && isInsideRealDir(realRoot, resolvedTarget)) {
      return { relPath: cleanRel, absPath: resolvedTarget, sourceKind: 'derived' };
    }
  }
  if (item && item.fileType === 'html' && item.sourceRelPath) {
    const inboxDir = path.join(absRoot, 'inbox');
    if (fs.existsSync(inboxDir)) {
      const realInbox = fs.realpathSync(inboxDir);
      const { cleanRel, resolvedTarget } = Queue.resolveSafeChild(inboxDir, item.sourceRelPath);
      if (fs.existsSync(resolvedTarget) && !fs.lstatSync(resolvedTarget).isSymbolicLink() && isInsideRealDir(realInbox, resolvedTarget)) {
        return { relPath: `inbox/${cleanRel}`, absPath: resolvedTarget, sourceKind: 'inbox' };
      }
    }
  }
  return null;
}

function resolveArtifactForPreview(absRoot, item, kind) {
  const realRoot = fs.realpathSync(absRoot);
  if (kind === 'source') {
    if (!item || !item.sourceRelPath) return null;
    const inboxDir = path.join(absRoot, 'inbox');
    if (!fs.existsSync(inboxDir)) return null;
    const realInbox = fs.realpathSync(inboxDir);
    const { resolvedTarget } = Queue.resolveSafeChild(inboxDir, item.sourceRelPath);
    if (!fs.existsSync(resolvedTarget) || fs.lstatSync(resolvedTarget).isSymbolicLink() || !isInsideRealDir(realInbox, resolvedTarget)) {
      return null;
    }
    const ext = path.extname(resolvedTarget).toLowerCase();
    const ct = ext === '.pdf' ? 'application/pdf' : (ext === '.html' || ext === '.htm' ? 'text/html; charset=utf-8' : 'application/octet-stream');
    return { absPath: resolvedTarget, contentType: ct, isHtml: ext === '.html' || ext === '.htm' };
  }
  if (kind === 'remediated') {
    const loc = resolveDocHtmlForRead(absRoot, item);
    if (!loc) return null;
    return { absPath: loc.absPath, contentType: 'text/html; charset=utf-8', isHtml: true };
  }
  const map = {
    walkthrough: { key: 'walkthrough', ct: 'text/html; charset=utf-8', isHtml: true },
    audio: { key: 'audioMp3', ct: 'audio/mpeg', isHtml: false },
    pdf: { key: 'taggedPdf', ct: 'application/pdf', isHtml: false },
  };
  const spec = map[kind];
  if (!spec) return null;
  const meta = item && item.derivedArtifacts && item.derivedArtifacts[spec.key];
  if (!meta || !meta.path) return null;
  const { resolvedTarget } = Queue.resolveSafeChild(absRoot, meta.path);
  if (!fs.existsSync(resolvedTarget) || fs.lstatSync(resolvedTarget).isSymbolicLink() || !isInsideRealDir(realRoot, resolvedTarget)) {
    return null;
  }
  return { absPath: resolvedTarget, contentType: spec.ct, isHtml: spec.isHtml };
}

function buildHotspotsById(absRoot, state) {
  const hotspotsById = {};
  for (const item of state.items) {
    const staleArtifacts = listStaleKinds(item);
    let docHotspots = {
      hasHtml: false,
      imageCount: 0,
      draftAltCount: 0,
      tableCount: 0,
      formFieldCount: 0,
      linkCount: 0,
      externalLinkCount: 0,
      hasNoindex: false,
    };
    try {
      const located = resolveDocHtmlForRead(absRoot, item);
      if (located) {
        const html = readRegularFileBounded(located.absPath, MAX_READ_TEXT_BYTES, 'utf8');
        docHotspots = analyzeDocHtmlHotspots(html);
      }
    } catch (_) {
      // Leave defaults if path fails validation.
    }
    const attentionTotal =
      docHotspots.draftAltCount +
      staleArtifacts.length +
      (item.qualityGate === 'OCR_PENDING' ? 1 : 0) +
      (item.qualityGate === 'OCR_DRAFT_NEEDS_PROOFREAD' ? 1 : 0) +
      (item.qualityGate === 'REQUIRES_RE_EXTRACTION' ? 1 : 0);
    const derived = item.derivedArtifacts || {};
    hotspotsById[item.id] = {
      ...docHotspots,
      staleCount: staleArtifacts.length,
      staleArtifacts,
      attentionTotal,
      hasWalkthrough: Boolean(derived.walkthrough && derived.walkthrough.path),
      hasAudio: Boolean(derived.audioMp3 && derived.audioMp3.path),
      hasTaggedPdf: Boolean(derived.taggedPdf && derived.taggedPdf.path),
    };
  }
  return hotspotsById;
}

function sortItems(items, mode) {
  const m = String(mode || 'risk').toLowerCase();
  return (Array.isArray(items) ? items.slice() : []).sort((a, b) => {
    if (m === 'risk') {
      const ra = Number.isFinite(Number(a && a.riskScore)) ? Number(a.riskScore) : -1;
      const rb = Number.isFinite(Number(b && b.riskScore)) ? Number(b.riskScore) : -1;
      if (rb !== ra) return rb - ra;
    } else if (m === 'gate') {
      const ga = String(a && a.qualityGate || '').localeCompare(String(b && b.qualityGate || ''));
      if (ga !== 0) return ga;
    }
    return String(a && a.title || '').localeCompare(String(b && b.title || ''));
  });
}

function computeDocRevision(absRoot, item, auditTailHash = null) {
  let htmlMeta = null;
  const located = resolveDocHtmlForRead(absRoot, item);
  if (located && located.absPath) {
    try {
      const st = fs.lstatSync(located.absPath);
      if (!st.isSymbolicLink() && st.isFile()) {
        htmlMeta = { rel: located.relPath, size: st.size, mtimeMs: Math.floor(st.mtimeMs) };
      }
    } catch (_) {}
  }
  const basis = {
    id: item.id,
    qualityGate: item.qualityGate || null,
    updatedAt: item.updatedAt || null,
    signOff: item.signOff || null,
    artifacts: item.artifacts || null,
    htmlMeta,
    auditTailHash: auditTailHash || null,
  };
  return sha256Text(JSON.stringify(basis)).slice(0, 16);
}

function buildStateSnapshot(absRoot, sortMode) {
  const state = Queue.loadState(absRoot);
  const sortBy = sortMode ? String(sortMode).toLowerCase() : 'risk';
  const auditEntries = readAuditLogEntries(absRoot);
  const auditTailHash = auditEntries.length > 0 ? (auditEntries[auditEntries.length - 1].entrySha256 || null) : null;
  const sortedItems = sortItems(state.items, sortBy).map((it) => ({
    ...it,
    revision: computeDocRevision(absRoot, it, auditTailHash),
  }));
  const scoredItems = state.items.filter((it) => Number.isFinite(Number(it.riskScore)));
  const riskSummary = {
    scoredCount: scoredItems.length,
    highRiskCount: scoredItems.filter((it) => Number(it.riskScore) >= 2.6).length,
    maxRiskScore: scoredItems.length ? Math.max(...scoredItems.map((it) => Number(it.riskScore))) : 0,
  };
  const counts = computeGateCounts(state.items);
  const auditChain = Queue.verifyAuditLogChain(absRoot);
  const hotspotsById = buildHotspotsById(absRoot, state);
  return {
    ok: true,
    rootDir: absRoot,
    schema: Queue.SCHEMA_VERSION,
    advisoryOnly: true,
    complianceClaim: false,
    disclaimer: Queue.ADVISORY_DISCLAIMER,
    sortBy,
    riskSummary,
    state: { ...state, items: sortedItems },
    counts,
    auditChain,
    hotspotsById,
    supportedOps: Array.from(OPERATION_NAME_SET),
    reviewerRoles: ALL_ROLES,
    rubricKeys: RUBRIC_KEYS,
  };
}

function validateDocId(rawId) {
  const id = String(rawId == null ? '' : rawId).trim();
  if (!id || !SAFE_DOC_ID_RE.test(id) || id.includes('..')) {
    throw httpError(400, 'Invalid document id.');
  }
  return id;
}

function timingSafeTokenMatch(expectedHex, supplied) {
  if (typeof supplied !== 'string' || !supplied) return false;
  const a = Buffer.from(expectedHex, 'utf8');
  const b = Buffer.from(supplied, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function readRawBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        reject(httpError(413, `Request body exceeds ${maxBytes} bytes.`));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks));
    });
    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(httpError(400, `Request stream error: ${err.message}`));
    });
  });
}

async function readJsonBody(req, maxBytes = MAX_BODY_BYTES) {
  const buf = await readRawBody(req, maxBytes);
  const raw = buf.toString('utf8').trim();
  if (!raw) return {};
  let parsed;
  try {
    parsed = JSON.parse(raw, safeReviver);
  } catch (_) {
    throw httpError(400, 'Malformed JSON request body.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw httpError(400, 'JSON request body must be an object.');
  }
  return parsed;
}

function renderReceiptHtml(receipt, nonce) {
  const r = receipt;
  const rubricRows = RUBRIC_KEYS.map((k) => {
    const val = r.rubric && r.rubric[k] === true ? 'PASS (Human Checked)' : 'Pending / Not Checked';
    return `<tr><th scope="row">${Queue.escapeHtml(k)}</th><td>${Queue.escapeHtml(val)}</td></tr>`;
  }).join('');
  const artRows = (r.artifacts || []).map((a) =>
    `<tr><th scope="row">${Queue.escapeHtml(a.kind)}</th><td>${Queue.escapeHtml(a.path || '—')}</td><td><code>${Queue.escapeHtml(a.sha256 || '—')}</code></td><td>${Queue.escapeHtml(a.status || 'CURRENT')}</td></tr>`
  ).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Human Verification &amp; Audit Receipt — ${Queue.escapeHtml(r.title)}</title>
<style nonce="${Queue.escapeHtml(nonce)}">
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:24px;color:#0f172a;background:#fff;line-height:1.5}
  h1{font-size:1.35rem;color:#0f2942;margin:0 0 6px}
  .notice{background:#fef3c7;border:1px solid #d97706;color:#78350f;border-radius:6px;padding:10px 14px;margin:12px 0;font-size:.9rem}
  table{width:100%;border-collapse:collapse;margin:12px 0;font-size:.88rem}
  th,td{border:1px solid #cbd5e1;padding:7px 10px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
  th{background:#f1f5f9}
  code{font-size:.8rem}
  @media print{.no-print{display:none!important}body{padding:0}}
</style>
</head>
<body>
<main>
  <h1>Human Verification &amp; Audit Receipt — Not an Automated Compliance Certification</h1>
  <p>Document: <strong>${Queue.escapeHtml(r.title)}</strong> (<code>${Queue.escapeHtml(r.docId)}</code>)</p>
  <div class="notice" role="note"><strong>Advisory Record Only (complianceClaim: false):</strong> This receipt documents human review decisions and artifact SHA-256 hashes. It never certifies legal WCAG, Section 508, Title VI, PDF/UA, or ADA Title II conformance.</div>
  <table>
    <caption>Verification Summary</caption>
    <tbody>
      <tr><th scope="row">Quality Gate</th><td>${Queue.escapeHtml(r.qualityGate)}</td></tr>
      <tr><th scope="row">Signer &amp; Role</th><td>${Queue.escapeHtml(r.signer.name || '—')} (${Queue.escapeHtml(r.signer.reviewerRole || '—')})</td></tr>
      <tr><th scope="row">UTC Timestamp</th><td><code>${Queue.escapeHtml(r.utcTimestamp)}</code></td></tr>
      <tr><th scope="row">Triage / Risk</th><td>${Queue.escapeHtml(r.triageTier || '—')} / ${r.riskScore != null ? Queue.escapeHtml(String(r.riskScore)) : '—'} (${Queue.escapeHtml(r.reviewTier || '—')})</td></tr>
      <tr><th scope="row">Rubric Completed</th><td>${Queue.escapeHtml(String(r.rubricCompleted))}</td></tr>
      <tr><th scope="row">Audit Chain Proof</th><td>Valid=${Queue.escapeHtml(String(r.auditChainProof.chainValid))} &bull; Seq=${Queue.escapeHtml(String(r.auditChainProof.seq != null ? r.auditChainProof.seq : '—'))} &bull; Entry SHA-256: <code>${Queue.escapeHtml(r.auditChainProof.entrySha256 || '—')}</code></td></tr>
    </tbody>
  </table>
  <table>
    <caption>5-Item Human AT &amp; Bilingual Spot-Check Rubric</caption>
    <thead><tr><th scope="col">Check</th><th scope="col">Status</th></tr></thead>
    <tbody>${rubricRows}</tbody>
  </table>
  <table>
    <caption>Bound Artifact SHA-256 Hashes</caption>
    <thead><tr><th scope="col">Kind</th><th scope="col">Relative Path</th><th scope="col">SHA-256</th><th scope="col">Status</th></tr></thead>
    <tbody>${artRows || '<tr><td colspan="4">No derived artifacts recorded yet.</td></tr>'}</tbody>
  </table>
  <button type="button" class="no-print" id="print-receipt-btn">Print / Save PDF Receipt</button>
</main>
<script nonce="${Queue.escapeHtml(nonce)}">(function(){var b=document.getElementById('print-receipt-btn');if(b)b.addEventListener('click',function(){window.print();});})();</script>
</body>
</html>`;
}

function renderSpotCheckHtml({ csrfToken, nonce, initialSnapshot }) {
  const boot = Queue.safeJsonForScript({
    csrfToken,
    items: (initialSnapshot.state && initialSnapshot.state.items) || [],
    roles: ALL_ROLES,
  });
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="alloflow-csrf" content="${Queue.escapeHtml(csrfToken)}">
<title>AlloFlow Interactive Human Spot-Check Runner</title>
<style nonce="${Queue.escapeHtml(nonce)}">
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:960px;margin:0 auto;padding:20px;background:#f8fafc;color:#0f172a;line-height:1.45}
  .skip-link{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .skip-link:focus{position:fixed;top:8px;left:8px;width:auto;height:auto;clip-path:none;background:#0f4c81;color:#fff;padding:8px 12px;border-radius:6px;z-index:100}
  :focus-visible{outline:3px solid #2563eb;outline-offset:2px}
  .card{background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:16px;margin-bottom:14px}
  .row{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:10px}
  .field{display:flex;flex-direction:column;gap:4px;flex:1;min-width:190px}
  label{font-size:.82rem;font-weight:600;color:#334155}
  input,select,textarea{font:inherit;padding:7px 10px;border:1px solid #94a3b8;border-radius:6px;min-height:36px}
  button{font:inherit;font-weight:600;padding:8px 14px;min-height:36px;border-radius:6px;border:1px solid #0f4c81;background:#0f4c81;color:#fff;cursor:pointer}
  button.secondary{background:#fff;color:#0f4c81}
  .notice{background:#fef3c7;border:1px solid #d97706;color:#78350f;border-radius:6px;padding:10px 14px;margin-bottom:12px;font-size:.88rem}
  .timer{font-size:1.5rem;font-weight:700;font-variant-numeric:tabular-nums;color:#0f4c81}
  .status{margin-top:8px;font-weight:600}
</style>
</head>
<body>
<a class="skip-link" href="#spot-main">Skip to spot-check runner</a>
<header class="card">
  <h1>Interactive Human Spot-Check Runner</h1>
  <p>Structured AT &amp; bilingual QA protocol (<code>HUMAN_SPOT_CHECK_PROTOCOL.md</code>). Records measured timings atomically to <code>time_trials.json</code>. <a href="/">Back to Remediation Studio</a></p>
</header>
<main id="spot-main">
  <div class="notice" role="note"><strong>Honesty Contract:</strong> Measured spot-checks never extrapolate into legal compliance certification. Results stay labeled as sample human QA evidence.</div>
  <section class="card" aria-label="Session timer and setup">
    <div class="row" style="align-items:center">
      <div class="timer" id="timer-display" aria-live="off">00:00</div>
      <button type="button" id="btn-timer-start">Start Timer</button>
      <button type="button" id="btn-timer-stop" class="secondary">Pause</button>
      <button type="button" id="btn-timer-reset" class="secondary">Reset</button>
    </div>
    <div class="row">
      <div class="field"><label for="sc-doc">Document ID</label><input id="sc-doc" type="text" placeholder="doc-..."></div>
      <div class="field"><label for="sc-reviewer">Reviewer Name / Initials</label><input id="sc-reviewer" type="text" value="local-tester"></div>
      <div class="field"><label for="sc-role">Reviewer Role</label><select id="sc-role"></select></div>
    </div>
    <div class="row">
      <div class="field"><label for="sc-at">AT / OS / Browser Tested</label><input id="sc-at" type="text" placeholder="Windows 11 · Chrome · NVDA 2025"></div>
      <div class="field"><label for="sc-lang">Language</label><input id="sc-lang" type="text" value="en"></div>
      <div class="field"><label for="sc-segs">Segments Reviewed</label><input id="sc-segs" type="number" min="0" value="0"></div>
    </div>
    <div class="row">
      <div class="field"><label for="sc-crit">Critical Meaning / Blocker Count</label><input id="sc-crit" type="number" min="0" value="0"></div>
      <div class="field"><label for="sc-minor">Minor / Terminology Edits</label><input id="sc-minor" type="number" min="0" value="0"></div>
      <div class="field"><label for="sc-rescue">Developer Rescue Required?</label><select id="sc-rescue"><option value="false">No</option><option value="true">Yes</option></select></div>
    </div>
    <div class="field"><label for="sc-notes">Structured Issue Notes</label><textarea id="sc-notes" rows="3" placeholder="Reading order, table headers, alt text, forms, or translation observations"></textarea></div>
    <div class="row" style="margin-top:12px">
      <button type="button" id="btn-submit-trial">Save Trial to time_trials.json</button>
    </div>
    <div id="sc-status" class="status" role="status" aria-live="polite"></div>
    <blockquote id="sc-disclosure" style="margin:12px 0 0;padding:10px;border-left:4px solid #0f4c81;background:#f1f5f9"></blockquote>
  </section>
</main>
<script id="sc-boot" type="application/json">${boot}</script>
<script nonce="${Queue.escapeHtml(nonce)}">
(function(){
  'use strict';
  var boot=JSON.parse(document.getElementById('sc-boot').textContent||'{}');
  var roleSel=document.getElementById('sc-role');
  (boot.roles||[]).forEach(function(r){var o=document.createElement('option');o.value=r;o.textContent=r;roleSel.appendChild(o);});
  roleSel.value='at_specialist';
  var docIn=document.getElementById('sc-doc');
  if(boot.items&&boot.items.length>0)docIn.value=boot.items[0].id;
  var elapsed=0,timerId=null;
  var disp=document.getElementById('timer-display');
  function fmt(s){var m=Math.floor(s/60),r=s%60;return (m<10?'0':'')+m+':'+(r<10?'0':'')+r;}
  function updateQuote(){
    var d=new Date().toISOString().slice(0,10);
    var at=document.getElementById('sc-at').value||'screen reader';
    var lg=document.getElementById('sc-lang').value||'en';
    var sg=document.getElementById('sc-segs').value||'0';
    var c=document.getElementById('sc-crit').value||'0';
    var mn=document.getElementById('sc-minor').value||'0';
    document.getElementById('sc-disclosure').textContent='Spot-checked on '+d+' by 1 reviewer ('+roleSel.value+', '+at+') across '+sg+' segment(s) ['+lg+']. Found '+c+' critical issue(s) and '+mn+' minor/terminology edit(s) — human verification remains mandatory before publication.';
  }
  updateQuote();
  ['sc-at','sc-lang','sc-segs','sc-crit','sc-minor','sc-role'].forEach(function(id){document.getElementById(id).addEventListener('input',updateQuote);});
  document.getElementById('btn-timer-start').addEventListener('click',function(){if(timerId)return;timerId=setInterval(function(){elapsed++;disp.textContent=fmt(elapsed);},1000);});
  document.getElementById('btn-timer-stop').addEventListener('click',function(){if(timerId){clearInterval(timerId);timerId=null;}});
  document.getElementById('btn-timer-reset').addEventListener('click',function(){if(timerId){clearInterval(timerId);timerId=null;}elapsed=0;disp.textContent='00:00';});
  document.getElementById('btn-submit-trial').addEventListener('click',function(){
    var st=document.getElementById('sc-status');
    var payload={
      docId:docIn.value.trim(),
      reviewerId:document.getElementById('sc-reviewer').value.trim(),
      reviewerRole:roleSel.value,
      activeMinutes:Math.max(0.01,+(elapsed/60).toFixed(2)),
      atTested:document.getElementById('sc-at').value.trim(),
      language:document.getElementById('sc-lang').value.trim()||'en',
      segmentsReviewed:Number(document.getElementById('sc-segs').value||0),
      criticalErrors:Number(document.getElementById('sc-crit').value||0),
      minorEdits:Number(document.getElementById('sc-minor').value||0),
      developerRescueRequired:document.getElementById('sc-rescue').value==='true',
      notes:document.getElementById('sc-notes').value.trim()
    };
    fetch('/api/spot-check-trial',{method:'POST',headers:{'Content-Type':'application/json','X-AlloFlow-CSRF':boot.csrfToken},body:JSON.stringify(payload)})
      .then(function(r){return r.json().then(function(j){if(!r.ok||!j.ok)throw new Error(j.error||('HTTP '+r.status));return j;});})
      .then(function(j){st.textContent='Saved trial #'+(j.totalTrials||1)+' to time_trials.json.';document.getElementById('sc-disclosure').textContent=j.disclosure||'';})
      .catch(function(e){st.textContent='Save failed: '+e.message;});
  });
})();
</script>
</body>
</html>`;
}

function renderWorkbenchHtml({ csrfToken, nonce, initialSnapshot }) {
  const bootstrapJson = Queue.safeJsonForScript({
    csrfToken,
    snapshot: initialSnapshot,
  });

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="alloflow-csrf" content="${Queue.escapeHtml(csrfToken)}">
<title>AlloFlow Day-2 Remediation Studio</title>
<style nonce="${Queue.escapeHtml(nonce)}">
  :root {
    --bg:#f8fafc;--surface:#ffffff;--ink:#0f172a;--muted:#475569;--line:#cbd5e1;
    --accent:#0f4c81;--accent-dark:#0a365c;--ok-bg:#dcfce7;--ok-ink:#14532d;
    --warn-bg:#fef3c7;--warn-ink:#78350f;--err-bg:#fee2e2;--err-ink:#7f1d1d;--focus:#2563eb;
  }
  *{box-sizing:border-box}
  body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg);color:var(--ink);line-height:1.45}
  .skip-link{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .skip-link:focus{position:fixed;top:8px;left:8px;width:auto;height:auto;padding:10px 14px;margin:0;overflow:visible;clip-path:none;background:var(--accent);color:#fff;border-radius:6px;z-index:1000;font-weight:600}
  :focus-visible{outline:3px solid var(--focus);outline-offset:2px}
  header,main,footer{max-width:1360px;margin:0 auto;padding:14px 20px}
  header{background:var(--surface);border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
  h1{margin:0;font-size:1.3rem;color:var(--accent-dark)}
  .subtitle{font-size:.86rem;color:var(--muted);margin-top:2px}
  .studio-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
  .disclaimer{background:var(--warn-bg);color:var(--warn-ink);border:1px solid #d97706;border-radius:8px;padding:10px 14px;font-size:.86rem;margin-bottom:12px}
  .kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:12px}
  .kpi-card{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:9px 11px;display:flex;flex-direction:column}
  .kpi-val{font-size:1.4rem;font-weight:700;color:var(--accent-dark)}
  .kpi-lbl{font-size:.78rem;color:var(--muted)}
  .upload-zone{background:#eff6ff;border:2px dashed #0f4c81;border-radius:8px;padding:12px 14px;margin-bottom:12px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
  .upload-zone.drag{background:#dbeafe}
  .toolbar,.panel{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:12px;margin-bottom:12px}
  .toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
  .field{display:flex;flex-direction:column;gap:4px}
  .field label{font-size:.78rem;font-weight:600;color:var(--muted)}
  input[type="text"],input[type="search"],select,textarea{font:inherit;padding:6px 9px;border:1px solid var(--line);border-radius:6px;color:var(--ink);background:#fff;min-height:36px}
  button,.btn-link{font:inherit;font-size:.84rem;font-weight:600;padding:6px 11px;min-height:36px;border-radius:6px;border:1px solid var(--accent);background:var(--accent);color:#fff;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
  button:hover,.btn-link:hover{background:var(--accent-dark)}
  button.secondary,.btn-link.secondary{background:#fff;color:var(--accent-dark)}
  button.secondary:hover,.btn-link.secondary:hover{background:#eff6ff}
  button.danger{background:#991b1b;border-color:#7f1d1d}
  button[aria-pressed="true"]{background:var(--accent-dark);color:#fff}
  .filter-row{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
  .rubric-bar{display:flex;flex-wrap:wrap;gap:10px;padding:8px 10px;background:#f1f5f9;border-radius:6px;margin-bottom:10px;font-size:.82rem}
  .rubric-bar label{display:inline-flex;align-items:center;gap:5px;min-height:30px;font-weight:600}
  .table-wrap{overflow-x:auto;background:var(--surface);border:1px solid var(--line);border-radius:8px}
  table{width:100%;border-collapse:collapse;font-size:.86rem}
  th,td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}
  th{background:#f1f5f9;font-weight:700}
  tr.kbd-selected{background:#eff6ff;outline:2px solid var(--focus)}
  .badge{display:inline-block;padding:2px 7px;border-radius:999px;font-size:.75rem;font-weight:700;border:1px solid transparent}
  .b-ok{background:var(--ok-bg);color:var(--ok-ink);border-color:#86efac}
  .b-warn{background:var(--warn-bg);color:var(--warn-ink);border-color:#d97706}
  .b-err{background:var(--err-bg);color:var(--err-ink);border-color:#fca5a5}
  .b-info{background:#e0f2fe;color:#0c4a6e;border-color:#7dd3fc}
  .b-ocr{background:#f3e8ff;color:#581c87;border-color:#d8b4fe}
  .b-rej{background:#e2e8f0;color:#1e293b;border-color:#94a3b8}
  .actions{display:flex;flex-wrap:wrap;gap:5px}
  .split-preview{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
  .split-preview iframe{width:100%;height:380px;border:1px solid var(--line);border-radius:6px;background:#fff}
  @media(max-width:780px){.split-preview{grid-template-columns:1fr}}
  .status-bar{min-height:24px;font-size:.86rem;margin-bottom:10px;padding:8px 12px;border-radius:6px;display:none}
  .status-bar.show{display:block}
  .status-bar.ok{background:var(--ok-bg);color:var(--ok-ink);border:1px solid #86efac}
  .status-bar.err{background:var(--err-bg);color:var(--err-ink);border:1px solid #fca5a5}
  dialog{width:min(760px,95vw);border:1px solid var(--line);border-radius:10px;padding:18px 20px;color:var(--ink)}
  dialog::backdrop{background:rgba(15,23,42,.45)}
  .img-card{border:1px solid var(--line);border-radius:8px;padding:10px 12px;margin-bottom:10px;background:#f8fafc}
  .img-card textarea{width:100%;min-height:56px;margin-top:6px}
  .muted{color:var(--muted);font-size:.8rem}
  footer{font-size:.78rem;color:var(--muted);text-align:center}
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<header>
  <div>
    <h1>AlloFlow Zero-Terminal Remediation Studio</h1>
    <div class="subtitle">Localhost-only &bull; Root: <code id="root-dir-label"></code> &bull; SSE: <span id="sse-state">connecting</span></div>
  </div>
  <div class="actions">
    <span id="audit-badge" class="badge b-ok">Audit Chain: Checking&hellip;</span>
    <a href="/spot-check" class="btn-link secondary">Spot-Check Runner</a>
    <a href="/api/backup-bundle" class="btn-link secondary" download>Download Verified Backup</a>
    <button type="button" id="btn-rebuild-all" class="secondary">Rebuild Stale Artifacts</button>
    <button type="button" id="btn-refresh" class="secondary">Refresh</button>
  </div>
</header>

<main id="main-content">
  <div class="disclaimer" role="note">
    <strong>Advisory Draft Notice:</strong> <span id="disclaimer-text"></span>
  </div>
  <div id="status-bar" class="status-bar" role="status" aria-live="polite"></div>

  <div class="studio-tabs" role="group" aria-label="Studio sections">
    <button type="button" class="secondary" data-view="queue" aria-pressed="true">Queue &amp; Studio</button>
    <button type="button" class="secondary" data-view="monitor" aria-pressed="false">Site Monitor</button>
    <button type="button" class="secondary" data-view="finalsite" aria-pressed="false">Finalsite Day-1 Matcher</button>
    <button type="button" class="secondary" data-view="cms" aria-pressed="false">CMS Publish &amp; Rollback</button>
  </div>

  <div id="view-queue">
    <section class="upload-zone" id="upload-zone" aria-label="Drag and drop upload">
      <div><strong>Drop public PDF, DOCX, XLSX, or HTML to queue</strong> <span class="muted">(max 25 MiB, magic-byte checked, zero student PII)</span></div>
      <div class="actions">
        <input type="file" id="upload-input" accept=".pdf,.docx,.xlsx,.html,.htm" aria-label="Choose document to upload">
        <button type="button" id="btn-upload">Upload &amp; Queue</button>
      </div>
    </section>

    <section class="kpi-grid" aria-label="Queue status summary" id="kpi-grid"></section>

    <section class="toolbar" aria-label="Reviewer identity and filtering">
      <div class="field">
        <label for="actor-input">Reviewer name (audit log)</label>
        <input type="text" id="actor-input" value="local-reviewer" autocomplete="off">
      </div>
      <div class="field">
        <label for="stage-select">Sign-off stage</label>
        <select id="stage-select">
          <option value="drafter">drafter</option>
          <option value="reviewer">reviewer</option>
          <option value="legal_approver">legal_approver</option>
        </select>
      </div>
      <div class="field">
        <label for="role-select">Specialist role</label>
        <select id="role-select">
          <option value="at_specialist">at_specialist</option>
          <option value="mmc_native_speaker">mmc_native_speaker</option>
          <option value="comms_lead">comms_lead</option>
          <option value="ada_coordinator">ada_coordinator</option>
          <option value="legal_approver">legal_approver</option>
          <option value="drafter">drafter</option>
          <option value="reviewer">reviewer</option>
        </select>
      </div>
      <div class="field">
        <label for="notes-input">Decision / edit note</label>
        <input type="text" id="notes-input" placeholder="Optional note" autocomplete="off">
      </div>
      <div class="field">
        <label for="search-input">Search queue</label>
        <input type="search" id="search-input" placeholder="Title, id, or path">
      </div>
      <div class="field">
        <label for="sort-select">Sort order</label>
        <select id="sort-select">
          <option value="risk">Highest Risk First</option>
          <option value="gate">Gate</option>
          <option value="title">Title</option>
        </select>
      </div>
      <div class="field">
        <label for="full-pipeline-toggle">Pipeline mode</label>
        <label style="display:inline-flex;align-items:center;gap:6px;min-height:36px;font-weight:600;color:#0f172a;">
          <input type="checkbox" id="full-pipeline-toggle"> Full Pipeline
        </label>
      </div>
    </section>

    <div class="rubric-bar" role="group" aria-label="5-item human AT and bilingual rubric">
      <strong>Rubric:</strong>
      <label><input type="checkbox" data-rubric="readingOrder"> Reading order</label>
      <label><input type="checkbox" data-rubric="tableHeaders"> Table headers</label>
      <label><input type="checkbox" data-rubric="imageAlt"> Image alt</label>
      <label><input type="checkbox" data-rubric="acroformKeyboard"> Forms / keyboard</label>
      <label><input type="checkbox" data-rubric="numbersDatesUrls"> Numbers / dates / URLs</label>
      <button type="button" id="btn-batch-approve" class="secondary">Batch Approve Selected (quick_pass_2m)</button>
      <span class="muted">Shortcuts: J/K select row &bull; A approve &bull; R rework</span>
    </div>

    <div class="filter-row" role="group" aria-label="Filter by quality gate" id="filter-row"></div>

    <div class="table-wrap">
      <table>
        <caption>Queued documents, attention hotspots, and human sign-off actions</caption>
        <thead>
          <tr>
            <th scope="col">Sel</th>
            <th scope="col">Document</th>
            <th scope="col">Tier / Gate</th>
            <th scope="col">Hotspots</th>
            <th scope="col">Sign-off Stages</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody id="queue-tbody"></tbody>
      </table>
    </div>

    <section class="panel" id="preview-panel" hidden aria-label="Side-by-side document preview">
      <div class="actions" style="justify-content:space-between;align-items:center">
        <strong id="preview-title">Document Preview</strong>
        <div class="actions">
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:.82rem"><input type="checkbox" id="sync-scroll-toggle" checked> Sync scroll</label>
          <a id="preview-walkthrough-link" href="#" class="btn-link secondary" hidden>Speech Walkthrough</a>
          <a id="preview-receipt-link" href="#" class="btn-link secondary">Audit Receipt</a>
          <button type="button" id="btn-preflight-doc" class="secondary">Run S-Tier Preflight</button>
          <button type="button" id="btn-export-binder" class="secondary">Export Title II Binder</button>
          <button type="button" id="btn-dual-output" class="secondary">Dual-Output Mode</button>
          <button type="button" id="btn-close-preview" class="secondary">Close Preview</button>
        </div>
      </div>
      <section id="preflight-panel" hidden aria-label="S-Tier preflight diagnostics" aria-live="polite" style="margin-top:8px;padding:10px 12px;border:1px solid #cbd5e1;border-left:4px solid #0b57d0;border-radius:6px;background:#f8fafc;color:#0f172a;font-size:.84rem"></section>
      <div id="dual-output-panel" hidden class="notice" style="margin-top:8px;padding:8px 10px;border:1px solid #cbd5e1;border-left:4px solid #0d6e6e;border-radius:6px;background:#f0fdfa;font-size:.82rem">
        <span class="badge b-ok" id="dual-output-badge">Dual-Output Mode (Advisory)</span>
        <span id="dual-output-summary" style="margin-left:6px"></span>
      </div>
      <div id="preview-audio-wrap" hidden style="margin-top:8px"><audio id="preview-audio" controls preload="none" style="width:100%"></audio></div>
      <div class="split-preview">
        <div>
          <div class="muted">Original Source</div>
          <iframe id="preview-src-frame" title="Original source preview" referrerpolicy="no-referrer"></iframe>
        </div>
        <div>
          <div class="muted">Remediated Accessible HTML (sandboxed)</div>
          <iframe id="preview-rem-frame" title="Remediated HTML preview" sandbox="" referrerpolicy="no-referrer"></iframe>
        </div>
      </div>
    </section>
  </div>

  <section class="panel" id="view-monitor" hidden aria-label="Site-wide PDF delta monitor">
    <h2>Site Monitor &mdash; Polite PDF Delta Discovery</h2>
    <p class="muted">Scan a public HTTPS district or library site (max 10 pages interactively, SSRF/XXE-guarded) to compare newly added or modified PDFs and enqueue deltas into <code>intake/</code> (dry-run default). Advisory discovery only; never certifies conformance.</p>
    <div class="toolbar" style="margin-bottom:8px">
      <div class="field" style="flex:1 1 280px"><label for="mon-seed-url">Seed HTTPS URL</label><input type="url" id="mon-seed-url" placeholder="https://www.portlandschools.org"></div>
      <div class="field"><label for="mon-max-pages">Max pages (1&ndash;10)</label><input type="number" id="mon-max-pages" value="5" min="1" max="10"></div>
      <div class="field"><label for="mon-label">Source label</label><input type="text" id="mon-label" value="site-monitor" autocomplete="off"></div>
    </div>
    <div class="actions">
      <button type="button" id="btn-mon-discover">Discover PDFs</button>
      <button type="button" id="btn-mon-diff" class="secondary">Diff vs. Previous Scan</button>
      <button type="button" id="btn-mon-enqueue-dry" class="secondary">Preview Enqueue (Dry Run)</button>
      <button type="button" id="btn-mon-enqueue-apply" class="secondary">Enqueue Delta to Intake</button>
    </div>
    <pre id="mon-output" class="muted" style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:10px"></pre>
  </section>

  <section class="panel" id="view-finalsite" hidden aria-label="Finalsite Day-1 CSV fuzzy matcher">
    <h2>Finalsite Day-1 CSV Fuzzy-Matcher</h2>
    <p class="muted">Paste or load a Finalsite resource export CSV to match unmatched rows into EXACT_UUID, HIGH_CONFIDENCE, AMBIGUOUS_NEEDS_HUMAN, and UNMATCHED (never auto-claims ambiguous rows).</p>
    <div class="field" style="margin-bottom:8px">
      <label for="fs-csv-input">Finalsite Export CSV</label>
      <textarea id="fs-csv-input" rows="5" placeholder="Resource UUID,Title,URL"></textarea>
    </div>
    <div class="actions">
      <button type="button" id="btn-fs-match">Run Fuzzy Match</button>
      <button type="button" id="btn-fs-download" class="secondary" hidden>Download Replacement CSV</button>
    </div>
    <div id="fs-result" style="margin-top:10px"></div>
  </section>

  <section class="panel" id="view-cms" hidden aria-label="CMS publish and rollback controls">
    <h2>CMS Publish (Dry-Run Default) &amp; Rollback</h2>
    <div class="toolbar" style="margin-bottom:8px">
      <div class="field"><label for="cms-adapter">Adapter</label><select id="cms-adapter"><option value="static-hub">static-hub</option><option value="wordpress">wordpress</option></select></div>
      <div class="field"><label for="cms-site">Site / Base URL</label><input type="text" id="cms-site" placeholder="https://example.org"></div>
      <div class="field"><label for="cms-project">Project Name (static-hub rollback)</label><input type="text" id="cms-project" placeholder="alloflow-pps-a11y-showcase"></div>
      <div class="field"><label for="cms-deploy-id">Deployment ID</label><input type="text" id="cms-deploy-id" placeholder="uuid"></div>
    </div>
    <div class="actions">
      <button type="button" id="btn-cms-dryrun">Preview Publish (Dry Run)</button>
      <button type="button" id="btn-cms-rollback" class="secondary">Preview Rollback (Dry Run)</button>
    </div>
    <pre id="cms-output" class="muted" style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:10px"></pre>
  </section>
</main>

<dialog id="alt-dialog" aria-labelledby="alt-dialog-title">
  <h2 id="alt-dialog-title">Inline Alt-Text Editor</h2>
  <p class="muted" id="alt-dialog-meta"></p>
  <div id="alt-dialog-body"></div>
  <div class="actions" style="margin-top:12px;justify-content:flex-end;">
    <button type="button" id="alt-dialog-close" class="secondary">Close</button>
  </div>
</dialog>

<dialog id="ops-dialog" aria-labelledby="ops-dialog-title">
  <h2 id="ops-dialog-title">18 Zero-Rewording Structure Editor</h2>
  <p class="muted" id="ops-dialog-meta"></p>
  <div id="ops-outline" style="max-height:200px;overflow:auto;border:1px solid #cbd5e1;padding:8px;border-radius:6px;margin-bottom:10px;font-size:.82rem"></div>
  <div class="field">
    <label for="ops-json-input">Operations JSON array (all 18 accessible_html_edit ops supported)</label>
    <textarea id="ops-json-input" rows="4">[{"op":"set_title","text":"Updated Title"}]</textarea>
  </div>
  <div class="actions" style="margin-top:10px;justify-content:flex-end;">
    <button type="button" id="ops-apply-btn">Apply Structure Ops</button>
    <button type="button" id="ops-dialog-close" class="secondary">Close</button>
  </div>
</dialog>

<footer>AlloFlow Zero-Terminal Remediation Studio &bull; Loopback only &bull; Zero external network egress</footer>

<script id="bootstrap-data" type="application/json">${bootstrapJson}</script>
<script nonce="${Queue.escapeHtml(nonce)}">
(function () {
  'use strict';
  function safeReviver(k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }
  var boot = JSON.parse(document.getElementById('bootstrap-data').textContent || '{}', safeReviver);
  var CSRF = boot.csrfToken || '';
  var snapshot = boot.snapshot || { state: { items: [] }, counts: {}, auditChain: { valid: true, count: 0 }, hotspotsById: {} };
  var activeGate = 'ALL';
  var selectedId = null;
  var batchIds = {};
  var opsDocId = null;
  var lastFsCsv = '';
  var DRAFT_KEY = 'alloflow.studio.draft.v1';

  var statusBar = document.getElementById('status-bar');
  var kpiGrid = document.getElementById('kpi-grid');
  var filterRow = document.getElementById('filter-row');
  var tbody = document.getElementById('queue-tbody');
  var auditBadge = document.getElementById('audit-badge');
  var searchInput = document.getElementById('search-input');
  var sortSelect = document.getElementById('sort-select');
  var fullPipelineToggle = document.getElementById('full-pipeline-toggle');
  var actorInput = document.getElementById('actor-input');
  var stageSelect = document.getElementById('stage-select');
  var roleSelect = document.getElementById('role-select');
  var notesInput = document.getElementById('notes-input');
  var altDialog = document.getElementById('alt-dialog');
  var altDialogMeta = document.getElementById('alt-dialog-meta');
  var altDialogBody = document.getElementById('alt-dialog-body');
  var opsDialog = document.getElementById('ops-dialog');
  var sseState = document.getElementById('sse-state');

  document.getElementById('root-dir-label').textContent = snapshot.rootDir || '';
  document.getElementById('disclaimer-text').textContent = snapshot.disclaimer || '';

  function readRubric() {
    var r = {};
    Array.prototype.slice.call(document.querySelectorAll('[data-rubric]')).forEach(function (el) {
      r[el.getAttribute('data-rubric')] = Boolean(el.checked);
    });
    return r;
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        actor: actorInput.value,
        stage: stageSelect.value,
        role: roleSelect.value,
        notes: notesInput.value,
        rubric: readRubric()
      }));
    } catch (_) {}
  }

  function loadDraft() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      var d = JSON.parse(raw, safeReviver);
      if (d.actor) actorInput.value = d.actor;
      if (d.stage) stageSelect.value = d.stage;
      if (d.role) roleSelect.value = d.role;
      if (d.notes) notesInput.value = d.notes;
      if (d.rubric) {
        Array.prototype.slice.call(document.querySelectorAll('[data-rubric]')).forEach(function (el) {
          el.checked = Boolean(d.rubric[el.getAttribute('data-rubric')]);
        });
      }
    } catch (_) {}
  }
  loadDraft();

  function showStatus(msg, isError) {
    statusBar.textContent = msg;
    statusBar.className = 'status-bar show ' + (isError ? 'err' : 'ok');
  }

  function badgeClass(gate) {
    if (gate === 'APPROVED_FOR_PUBLISH') return 'badge b-ok';
    if (gate === 'OCR_DRAFT_NEEDS_PROOFREAD') return 'badge b-warn';
    if (gate === 'OCR_PENDING') return 'badge b-ocr';
    if (gate === 'REQUIRES_RE_EXTRACTION' || gate === 'NEEDS_RE_APPROVAL') return 'badge b-err';
    if (gate === 'REJECTED') return 'badge b-rej';
    return 'badge b-info';
  }

  function apiFetch(url, options) {
    var opts = Object.assign({ headers: {} }, options || {});
    opts.headers['X-AlloFlow-CSRF'] = CSRF;
    if (opts.body && !opts.headers['Content-Type']) {
      opts.headers['Content-Type'] = 'application/json';
    }
    return fetch(url, opts).then(function (res) {
      return res.json().catch(function () { return { ok: false, error: 'Invalid server JSON' }; }).then(function (data) {
        if (!res.ok || data.ok === false) {
          var err = new Error(data.message || data.error || ('HTTP ' + res.status));
          err.status = res.status;
          err.code = data.error || null;
          err.data = data;
          throw err;
        }
        return data;
      });
    });
  }

  function getItemRevision(docId) {
    var items = (snapshot.state && Array.isArray(snapshot.state.items)) ? snapshot.state.items : [];
    var found = items.find(function (x) { return x.id === docId; });
    return found && found.revision ? String(found.revision) : '';
  }

  function formatMutationError(prefix, err) {
    if (err && err.status === 409 && err.code === 'revision_conflict') {
      return 'Updated by another reviewer — reload before saving. Your unsaved draft is preserved.';
    }
    return prefix + ': ' + (err && err.message ? err.message : 'Request failed.');
  }

  function getFilteredItems() {
    var term = (searchInput.value || '').toLowerCase().trim();
    var sortMode = sortSelect ? sortSelect.value : 'risk';
    var items = (snapshot.state && Array.isArray(snapshot.state.items)) ? snapshot.state.items : [];
    var hsMap = snapshot.hotspotsById || {};
    return items.filter(function (it) {
      var hs = hsMap[it.id] || { staleCount: 0 };
      if (activeGate === 'STALE' && !(it.hasStaleArtifacts || hs.staleCount > 0)) return false;
      if (activeGate !== 'ALL' && activeGate !== 'STALE' && it.qualityGate !== activeGate) return false;
      if (!term) return true;
      return (it.id + ' ' + (it.title || '') + ' ' + (it.sourceRelPath || '')).toLowerCase().indexOf(term) !== -1;
    }).sort(function (a, b) {
      if (sortMode === 'risk') {
        var ra = Number.isFinite(Number(a.riskScore)) ? Number(a.riskScore) : -1;
        var rb = Number.isFinite(Number(b.riskScore)) ? Number(b.riskScore) : -1;
        if (rb !== ra) return rb - ra;
      } else if (sortMode === 'gate') {
        var ga = String(a.qualityGate || '').localeCompare(String(b.qualityGate || ''));
        if (ga !== 0) return ga;
      }
      return String(a.title || '').localeCompare(String(b.title || ''));
    });
  }

  function render() {
    var counts = snapshot.counts || {};
    var chain = snapshot.auditChain || { valid: false, count: 0 };
    auditBadge.textContent = chain.valid
      ? ('Audit Chain: Valid (' + chain.count + ')')
      : ('Audit Chain: BROKEN (' + (chain.reason || 'error') + ')');
    auditBadge.className = 'badge ' + (chain.valid ? 'b-ok' : 'b-err');

    var kpis = [
      ['Total', counts.total || 0],
      ['Needs / Ready QA', (counts.NEEDS_HUMAN_QA || 0) + (counts.READY_FOR_HUMAN_QA || 0)],
      ['Needs Legal', counts.NEEDS_LEGAL_APPROVAL || 0],
      ['Needs Re-Approval', counts.NEEDS_RE_APPROVAL || 0],
      ['Stale Artifacts', counts.staleDocs || 0],
      ['OCR Pending', counts.OCR_PENDING || 0],
      ['OCR Draft', counts.OCR_DRAFT_NEEDS_PROOFREAD || 0],
      ['Approved', counts.APPROVED_FOR_PUBLISH || 0]
    ];
    kpiGrid.textContent = '';
    kpis.forEach(function (pair) {
      var card = document.createElement('div');
      card.className = 'kpi-card';
      var val = document.createElement('span');
      val.className = 'kpi-val';
      val.textContent = String(pair[1]);
      var lbl = document.createElement('span');
      lbl.className = 'kpi-lbl';
      lbl.textContent = pair[0];
      card.appendChild(val);
      card.appendChild(lbl);
      kpiGrid.appendChild(card);
    });

    var gates = ['ALL', 'NEEDS_HUMAN_QA', 'READY_FOR_HUMAN_QA', 'NEEDS_LEGAL_APPROVAL', 'NEEDS_RE_APPROVAL', 'STALE', 'REQUIRES_RE_EXTRACTION', 'OCR_PENDING', 'OCR_DRAFT_NEEDS_PROOFREAD', 'APPROVED_FOR_PUBLISH', 'REJECTED'];
    filterRow.textContent = '';
    gates.forEach(function (g) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'secondary';
      btn.setAttribute('aria-pressed', activeGate === g ? 'true' : 'false');
      btn.textContent = g === 'ALL' ? ('All (' + (counts.total || 0) + ')') : g;
      btn.addEventListener('click', function () { activeGate = g; render(); });
      filterRow.appendChild(btn);
    });

    var filtered = getFilteredItems();
    var hsMap = snapshot.hotspotsById || {};
    tbody.textContent = '';
    if (filtered.length === 0) {
      var emptyTr = document.createElement('tr');
      var emptyTd = document.createElement('td');
      emptyTd.colSpan = 6;
      emptyTd.textContent = 'No queued items match the current filter.';
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
      return;
    }

    filtered.forEach(function (it) {
      var hs = hsMap[it.id] || { imageCount: 0, draftAltCount: 0, staleArtifacts: [], attentionTotal: 0 };
      var tr = document.createElement('tr');
      if (selectedId === it.id) tr.className = 'kbd-selected';
      tr.addEventListener('click', function () { selectedId = it.id; });

      var tdSel = document.createElement('td');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(batchIds[it.id]);
      cb.setAttribute('aria-label', 'Select ' + (it.title || it.id));
      cb.addEventListener('change', function () { batchIds[it.id] = cb.checked; });
      tdSel.appendChild(cb);

      var tdDoc = document.createElement('td');
      var titleEl = document.createElement('div');
      titleEl.style.fontWeight = '700';
      titleEl.textContent = it.title || it.id;
      var metaEl = document.createElement('div');
      metaEl.className = 'muted';
      metaEl.textContent = it.id + ' • ' + (it.sourceRelPath || '');
      tdDoc.appendChild(titleEl);
      tdDoc.appendChild(metaEl);

      var tdGate = document.createElement('td');
      var tierEl = document.createElement('div');
      tierEl.className = 'muted';
      tierEl.textContent = (it.triageTier || '') + (Number.isFinite(Number(it.riskScore)) ? (' • Risk ' + Number(it.riskScore).toFixed(2) + (it.reviewTier ? ' (' + it.reviewTier + ')' : '')) : '');
      var badge = document.createElement('span');
      badge.className = badgeClass(it.qualityGate);
      badge.textContent = it.qualityGate;
      tdGate.appendChild(tierEl);
      tdGate.appendChild(badge);
      if (hs.staleArtifacts && hs.staleArtifacts.length > 0) {
        var st = document.createElement('div');
        st.className = 'badge b-err';
        st.style.marginTop = '4px';
        st.textContent = 'STALE: ' + hs.staleArtifacts.join(', ');
        tdGate.appendChild(st);
      }

      var tdHs = document.createElement('td');
      tdHs.textContent = hs.imageCount + ' img (' + hs.draftAltCount + ' draft) • ' + (hs.tableCount || 0) + ' tbl • ' + (hs.formFieldCount || 0) + ' form';

      var tdSo = document.createElement('td');
      var so = it.signOff || {};
      ['drafter', 'reviewer', 'legal_approver'].forEach(function (stName) {
        var row = document.createElement('div');
        row.className = 'muted';
        var val = so[stName];
        row.textContent = stName + ': ' + (val ? (val.status || val.decision || 'SET') + ' (' + (val.actor || '') + ')' : 'pending');
        tdSo.appendChild(row);
      });

      var tdAct = document.createElement('td');
      var actWrap = document.createElement('div');
      actWrap.className = 'actions';
      function addBtn(label, cls, fn) {
        var b = document.createElement('button');
        b.type = 'button';
        if (cls) b.className = cls;
        b.textContent = label;
        b.addEventListener('click', fn);
        actWrap.appendChild(b);
      }
      addBtn('Preview', 'secondary', function () { openPreview(it); });
      addBtn('Edit Alt', 'secondary', function () { openAltEditor(it.id); });
      addBtn('18 Ops', 'secondary', function () { openOpsEditor(it.id); });
      addBtn('Preflight', 'secondary', function () { openPreview(it); runPreflight(it.id); });
      addBtn('Approve', '', function () { submitDecision(it.id, 'approved'); });
      addBtn('Re-extract', 'secondary', function () { submitDecision(it.id, 'needs_rework'); });
      addBtn('Reject', 'danger', function () { submitDecision(it.id, 'rejected'); });
      addBtn('Rebuild Stale', 'secondary', function () { triggerRemediate([it.id]); });

      var recLink = document.createElement('a');
      recLink.href = '/api/receipt/' + encodeURIComponent(it.id) + '?format=html';
      recLink.className = 'btn-link secondary';
      recLink.textContent = 'Receipt';
      actWrap.appendChild(recLink);

      tdAct.appendChild(actWrap);
      tr.appendChild(tdSel);
      tr.appendChild(tdDoc);
      tr.appendChild(tdGate);
      tr.appendChild(tdHs);
      tr.appendChild(tdSo);
      tr.appendChild(tdAct);
      tbody.appendChild(tr);
    });
  }

  function openPreview(it) {
    selectedId = it.id;
    var hs = (snapshot.hotspotsById && snapshot.hotspotsById[it.id]) || {};
    document.getElementById('preview-title').textContent = 'Preview: ' + (it.title || it.id);
    document.getElementById('preview-src-frame').setAttribute('src', '/api/file/' + encodeURIComponent(it.id) + '/source');
    document.getElementById('preview-rem-frame').setAttribute('src', '/api/file/' + encodeURIComponent(it.id) + '/remediated');
    document.getElementById('preview-receipt-link').setAttribute('href', '/api/receipt/' + encodeURIComponent(it.id) + '?format=html');
    var wtLink = document.getElementById('preview-walkthrough-link');
    if (hs.hasWalkthrough) { wtLink.hidden = false; wtLink.setAttribute('href', '/api/file/' + encodeURIComponent(it.id) + '/walkthrough'); }
    else { wtLink.hidden = true; }
    var doPanel = document.getElementById('dual-output-panel');
    if (doPanel) doPanel.hidden = true;
    var pfPanel = document.getElementById('preflight-panel');
    if (pfPanel) pfPanel.hidden = true;
    var audioWrap = document.getElementById('preview-audio-wrap');
    if (hs.hasAudio) { audioWrap.hidden = false; document.getElementById('preview-audio').setAttribute('src', '/api/file/' + encodeURIComponent(it.id) + '/audio'); }
    else { audioWrap.hidden = true; }
    document.getElementById('preview-panel').hidden = false;
  }

  function submitDecision(id, decision) {
    saveDraft();
    var reviewer = (actorInput.value || '').trim();
    var stage = stageSelect.value;
    var reviewerRole = roleSelect.value;
    var notes = (notesInput.value || '').trim();
    if (!reviewer) {
      showStatus('Please enter a reviewer name before recording a decision.', true);
      actorInput.focus();
      return;
    }
    var expRev = getItemRevision(id);
    var decHeaders = expRev ? { 'If-Match': '"' + expRev + '"' } : {};
    apiFetch('/api/decision', {
      method: 'POST',
      headers: decHeaders,
      body: JSON.stringify({ id: id, stage: stage, decision: decision, reviewer: reviewer, role: stage, reviewerRole: reviewerRole, rubric: readRubric(), notes: notes, expectedRevision: expRev || undefined })
    }).then(function (data) {
      snapshot = data;
      render();
      showStatus('Recorded ' + stage + ' ' + decision + ' on ' + id + '.', false);
    }).catch(function (err) {
      showStatus(formatMutationError('Decision blocked', err), true);
    });
  }

  function triggerRemediate(ids) {
    var useFull = Boolean(fullPipelineToggle && fullPipelineToggle.checked);
    apiFetch('/api/remediate', {
      method: 'POST',
      body: JSON.stringify({ ids: ids || undefined, rebuildStale: true, fullPipeline: useFull })
    }).then(function (data) {
      snapshot = data;
      render();
      var rem = data.remediation || { processed: [], errors: [] };
      showStatus('Remediation/rebuild finished: ' + (rem.processed ? rem.processed.length : 0) + ' processed, ' + (rem.errors ? rem.errors.length : 0) + ' errors.', false);
    }).catch(function (err) {
      showStatus('Remediation failed: ' + err.message, true);
    });
  }

  function openAltEditor(id) {
    apiFetch('/api/doc-images?id=' + encodeURIComponent(id)).then(function (data) {
      altDialogMeta.textContent = 'Document ' + id + ' • ' + (data.htmlRelPath || '');
      altDialogBody.textContent = '';
      if (!data.images || data.images.length === 0) {
        var p = document.createElement('p');
        p.textContent = 'No <img> elements found in this document.';
        altDialogBody.appendChild(p);
      } else {
        data.images.forEach(function (img) {
          var card = document.createElement('div');
          card.className = 'img-card';
          var label = document.createElement('label');
          label.setAttribute('for', 'alt-input-' + img.index);
          label.textContent = 'Image #' + img.index + ' (' + (img.src || 'inline') + ')' + (img.isDraftAlt ? ' [Draft/Missing Alt]' : '');
          var ta = document.createElement('textarea');
          ta.id = 'alt-input-' + img.index;
          ta.value = img.alt || '';
          var saveBtn = document.createElement('button');
          saveBtn.type = 'button';
          saveBtn.textContent = 'Save Alt #' + img.index;
          saveBtn.style.marginTop = '6px';
          saveBtn.addEventListener('click', function () {
            var altRev = getItemRevision(id);
            apiFetch('/api/edit-alt', {
              method: 'POST',
              headers: altRev ? { 'If-Match': '"' + altRev + '"' } : {},
              body: JSON.stringify({ id: id, imageIndex: img.index, newAlt: ta.value, actor: (actorInput.value || 'local-reviewer').trim(), role: roleSelect.value, notes: (notesInput.value || '').trim(), expectedRevision: altRev || undefined })
            }).then(function (resData) {
              snapshot = resData;
              render();
              showStatus('Saved alt text for ' + id + ' image #' + img.index + '.', false);
            }).catch(function (err) { showStatus(formatMutationError('Alt save failed', err), true); });
          });
          card.appendChild(label);
          card.appendChild(ta);
          card.appendChild(saveBtn);
          altDialogBody.appendChild(card);
        });
      }
      if (typeof altDialog.showModal === 'function') altDialog.showModal();
    }).catch(function (err) { showStatus('Could not inspect images: ' + err.message, true); });
  }

  function openOpsEditor(id) {
    opsDocId = id;
    document.getElementById('ops-dialog-meta').textContent = 'Document ' + id;
    var outBox = document.getElementById('ops-outline');
    outBox.textContent = 'Loading element outline...';
    apiFetch('/api/doc-outline?id=' + encodeURIComponent(id)).then(function (data) {
      outBox.textContent = '';
      (data.outline && data.outline.items ? data.outline.items : []).forEach(function (item) {
        var row = document.createElement('div');
        row.textContent = item.id + ' [' + item.kind + '] ' + (item.text || item.alt || item.label || '');
        outBox.appendChild(row);
      });
      if (typeof opsDialog.showModal === 'function') opsDialog.showModal();
    }).catch(function (err) {
      outBox.textContent = 'Outline unavailable: ' + err.message;
      if (typeof opsDialog.showModal === 'function') opsDialog.showModal();
    });
  }

  function uploadFileObject(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var b64 = String(reader.result || '');
      var idx = b64.indexOf(',');
      if (idx !== -1) b64 = b64.slice(idx + 1);
      apiFetch('/api/upload', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, contentBase64: b64 })
      }).then(function (data) {
        snapshot = data;
        render();
        showStatus('Uploaded and queued ' + (data.uploaded && data.uploaded.filename ? data.uploaded.filename : file.name) + '.', false);
      }).catch(function (err) {
        showStatus('Upload rejected: ' + err.message, true);
      });
    };
    reader.readAsDataURL(file);
  }

  function renderPreflightPanel(data) {
    var panel = document.getElementById('preflight-panel');
    if (!panel) return;
    while (panel.firstChild) panel.removeChild(panel.firstChild);
    var head = document.createElement('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    head.style.alignItems = 'center';
    head.style.gap = '8px';
    var title = document.createElement('strong');
    var sc = data && data.score ? (data.score.passed + '/' + data.score.total) : '?/?';
    title.textContent = 'S-Tier Preflight: ' + (data && data.ok ? 'PASS' : 'NEEDS ATTENTION') + ' (' + sc + ' checks) — Advisory Only';
    title.style.color = data && data.ok ? '#14532d' : '#7f1d1d';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'secondary';
    closeBtn.textContent = 'Close Preflight';
    closeBtn.addEventListener('click', function () { panel.hidden = true; });
    head.appendChild(title);
    head.appendChild(closeBtn);
    panel.appendChild(head);
    var list = document.createElement('ul');
    list.style.margin = '8px 0 4px';
    list.style.paddingLeft = '18px';
    var checks = (data && data.checks) || {};
    Object.keys(checks).forEach(function (k) {
      var c = checks[k] || {};
      var li = document.createElement('li');
      var badge = document.createElement('span');
      badge.textContent = c.pass ? 'PASS' : 'WARN';
      badge.style.display = 'inline-block';
      badge.style.marginRight = '6px';
      badge.style.padding = '1px 6px';
      badge.style.borderRadius = '4px';
      badge.style.fontWeight = '700';
      badge.style.background = c.pass ? '#dcfce7' : '#fee2e2';
      badge.style.color = c.pass ? '#14532d' : '#7f1d1d';
      var lbl = document.createElement('span');
      lbl.textContent = k + ': ' + JSON.stringify(c);
      li.appendChild(badge);
      li.appendChild(lbl);
      list.appendChild(li);
    });
    panel.appendChild(list);
    if (data && data.packageValidation) {
      var pv = document.createElement('p');
      pv.style.margin = '6px 0 0';
      pv.style.color = data.packageValidation.ok ? '#14532d' : '#7f1d1d';
      pv.textContent = 'Package validation (' + (data.packageValidation.dirName || 'package') + '): ' + (data.packageValidation.ok ? 'PASS' : 'FAIL') + ' — ' + data.packageValidation.blockerCount + ' blocker(s), ' + data.packageValidation.warningCount + ' warning(s).';
      panel.appendChild(pv);
    }
    var note = document.createElement('p');
    note.style.margin = '6px 0 0';
    note.style.color = '#334155';
    note.textContent = 'Automated preflight never certifies WCAG, PDF/UA, Section 508, or ADA Title II conformance. Human AT review remains mandatory.';
    panel.appendChild(note);
    panel.hidden = false;
  }

  function runPreflight(docId) {
    if (!docId) { showStatus('Select a document before running S-Tier Preflight.', true); return; }
    apiFetch('/api/preflight-doc', {
      method: 'POST',
      body: JSON.stringify({ id: docId })
    }).then(function (data) {
      renderPreflightPanel(data);
      showStatus('Preflight complete for ' + docId + ': ' + (data.score ? (data.score.passed + '/' + data.score.total) : '') + ' checks passed.', !data.ok);
    }).catch(function (err) {
      showStatus('Preflight failed: ' + err.message, true);
    });
  }

  var btnPreflightDoc = document.getElementById('btn-preflight-doc');
  if (btnPreflightDoc) {
    btnPreflightDoc.addEventListener('click', function () { runPreflight(selectedId); });
  }

  var btnExportBinder = document.getElementById('btn-export-binder');
  if (btnExportBinder) {
    btnExportBinder.addEventListener('click', function () {
      apiFetch('/api/evidence-binder', {
        method: 'POST',
        body: JSON.stringify({})
      }).then(function (data) {
        if (data && data.html && typeof Blob === 'function' && typeof URL !== 'undefined' && URL.createObjectURL) {
          var blob = new Blob([data.html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = 'TITLE_II_EVIDENCE_BINDER.html';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        }
        showStatus('Exported DOJ Title II Good-Faith Evidence Binder (' + ((data && data.savedHtmlRelPath) || 'TITLE_II_EVIDENCE_BINDER.html') + ').', false);
      }).catch(function (err) {
        showStatus('Evidence binder export failed: ' + err.message, true);
      });
    });
  }

  Array.prototype.slice.call(document.querySelectorAll('[data-view]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-view');
      Array.prototype.slice.call(document.querySelectorAll('[data-view]')).forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      document.getElementById('view-queue').hidden = v !== 'queue';
      document.getElementById('view-monitor').hidden = v !== 'monitor';
      document.getElementById('view-finalsite').hidden = v !== 'finalsite';
      document.getElementById('view-cms').hidden = v !== 'cms';
    });
  });

  document.getElementById('btn-upload').addEventListener('click', function () {
    var inp = document.getElementById('upload-input');
    uploadFileObject(inp.files && inp.files[0]);
  });
  var uz = document.getElementById('upload-zone');
  uz.addEventListener('dragover', function (e) { e.preventDefault(); uz.classList.add('drag'); });
  uz.addEventListener('dragleave', function () { uz.classList.remove('drag'); });
  uz.addEventListener('drop', function (e) {
    e.preventDefault();
    uz.classList.remove('drag');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) uploadFileObject(e.dataTransfer.files[0]);
  });

  document.getElementById('alt-dialog-close').addEventListener('click', function () { if (typeof altDialog.close === 'function') altDialog.close(); });
  document.getElementById('ops-dialog-close').addEventListener('click', function () { if (typeof opsDialog.close === 'function') opsDialog.close(); });
  document.getElementById('ops-apply-btn').addEventListener('click', function () {
    var ops;
    try { ops = JSON.parse(document.getElementById('ops-json-input').value, safeReviver); }
    catch (_) { showStatus('Invalid operations JSON.', true); return; }
    var opsRev = getItemRevision(opsDocId);
    apiFetch('/api/html-ops', {
      method: 'POST',
      headers: opsRev ? { 'If-Match': '"' + opsRev + '"' } : {},
      body: JSON.stringify({ id: opsDocId, operations: ops, actor: (actorInput.value || 'local-reviewer').trim(), role: roleSelect.value, expectedRevision: opsRev || undefined })
    }).then(function (data) {
      snapshot = data;
      render();
      showStatus('Applied ' + ops.length + ' structure op(s) on ' + opsDocId + '.', false);
      if (typeof opsDialog.close === 'function') opsDialog.close();
    }).catch(function (err) { showStatus(formatMutationError('HTML op failed', err), true); });
  });

  document.getElementById('btn-batch-approve').addEventListener('click', function () {
    var ids = Object.keys(batchIds).filter(function (k) { return batchIds[k]; });
    if (ids.length === 0) { showStatus('Select one or more quick_pass_2m rows first.', true); return; }
    apiFetch('/api/batch-decision', {
      method: 'POST',
      body: JSON.stringify({ ids: ids, stage: stageSelect.value, decision: 'approved', reviewer: actorInput.value.trim(), reviewerRole: roleSelect.value, rubric: readRubric(), notes: notesInput.value.trim() })
    }).then(function (data) {
      snapshot = data;
      batchIds = {};
      render();
      showStatus('Batch decision applied to ' + (data.applied ? data.applied.length : 0) + ' item(s); skipped ' + (data.skipped ? data.skipped.length : 0) + '.', false);
    }).catch(function (err) { showStatus('Batch decision blocked: ' + err.message, true); });
  });

  var lastMonSnapshot = null;
  var lastMonDelta = null;
  var monOut = document.getElementById('mon-output');
  function callSiteMonitor(payload) {
    return apiFetch('/api/site-monitor', { method: 'POST', body: JSON.stringify(payload) })
      .then(function (data) {
        if (data.snapshot) lastMonSnapshot = data.snapshot;
        if (data.currentSnapshot) lastMonSnapshot = data.currentSnapshot;
        if (data.delta) lastMonDelta = data.delta;
        monOut.textContent = JSON.stringify(data, null, 2);
        return data;
      });
  }
  document.getElementById('btn-mon-discover').addEventListener('click', function () {
    callSiteMonitor({
      mode: 'discover',
      seedUrl: document.getElementById('mon-seed-url').value.trim(),
      maxPages: Number(document.getElementById('mon-max-pages').value || 5),
      sourceLabel: document.getElementById('mon-label').value.trim()
    }).then(function (d) { showStatus('Site monitor found ' + (d.snapshot ? d.snapshot.pdfCount : 0) + ' PDF link(s).', false); })
      .catch(function (err) { showStatus('Site monitor blocked: ' + err.message, true); });
  });
  document.getElementById('btn-mon-diff').addEventListener('click', function () {
    callSiteMonitor({
      mode: 'diff',
      seedUrl: document.getElementById('mon-seed-url').value.trim(),
      maxPages: Number(document.getElementById('mon-max-pages').value || 5),
      previousSnapshot: lastMonSnapshot || { pdfs: [] }
    }).then(function (d) { showStatus('Site diff complete: ' + JSON.stringify((d.delta && d.delta.counts) || {}), false); })
      .catch(function (err) { showStatus('Site diff failed: ' + err.message, true); });
  });
  document.getElementById('btn-mon-enqueue-dry').addEventListener('click', function () {
    callSiteMonitor({
      mode: 'enqueue', dryRun: true, delta: lastMonDelta || { added: lastMonSnapshot ? lastMonSnapshot.pdfs : [], modified: [] },
      sourceLabel: document.getElementById('mon-label').value.trim()
    }).then(function (d) { showStatus('Enqueue dry-run: ' + (d.result ? d.result.totalDelta : 0) + ' item(s) previewed.', false); })
      .catch(function (err) { showStatus('Enqueue preview failed: ' + err.message, true); });
  });
  document.getElementById('btn-mon-enqueue-apply').addEventListener('click', function () {
    callSiteMonitor({
      mode: 'enqueue', dryRun: false, delta: lastMonDelta || { added: lastMonSnapshot ? lastMonSnapshot.pdfs : [], modified: [] },
      sourceLabel: document.getElementById('mon-label').value.trim()
    }).then(function (d) { showStatus('Enqueued ' + (d.result ? d.result.totalDelta : 0) + ' delta item(s) to intake/.', false); })
      .catch(function (err) { showStatus('Enqueue failed: ' + err.message, true); });
  });
  document.getElementById('btn-dual-output').addEventListener('click', function () {
    apiFetch('/api/visual-fidelity', {
      method: 'POST',
      body: JSON.stringify({ docId: selectedId || undefined, minSsim: 0.985 })
    }).then(function (data) {
      var panel = document.getElementById('dual-output-panel');
      var badge = document.getElementById('dual-output-badge');
      var sum = document.getElementById('dual-output-summary');
      panel.hidden = false;
      badge.textContent = data.evaluated ? (data.fidelity && data.fidelity.ok ? 'Dual-Output: Fidelity OK (Advisory)' : 'Dual-Output: Review Required') : 'Dual-Output Mode (Advisory Plan)';
      badge.className = 'badge ' + (data.evaluated && data.fidelity && !data.fidelity.ok ? 'b-warn' : 'b-ok');
      sum.textContent = 'mode=' + (data.plan ? data.plan.mode : '') + ' | minSsim=' + (data.plan && data.plan.visualGate ? data.plan.visualGate.minSsim : '') + ' | actionOnFail=' + (data.plan && data.plan.visualGate ? data.plan.visualGate.actionOnFail : '') + ' (never certifies conformance)';
    }).catch(function (err) { showStatus('Dual-output check failed: ' + err.message, true); });
  });
  document.getElementById('btn-close-preview').addEventListener('click', function () { document.getElementById('preview-panel').hidden = true; });
  document.getElementById('btn-refresh').addEventListener('click', function () {
    apiFetch('/api/state').then(function (data) { snapshot = data; render(); showStatus('Queue refreshed.', false); }).catch(function (err) { showStatus('Refresh failed: ' + err.message, true); });
  });
  document.getElementById('btn-rebuild-all').addEventListener('click', function () { triggerRemediate(null); });
  document.getElementById('btn-fs-match').addEventListener('click', function () {
    apiFetch('/api/finalsite-match', {
      method: 'POST',
      body: JSON.stringify({ finalsiteCsvText: document.getElementById('fs-csv-input').value })
    }).then(function (data) {
      lastFsCsv = data.replacementCsv || '';
      var dl = document.getElementById('btn-fs-download');
      dl.hidden = !lastFsCsv;
      var box = document.getElementById('fs-result');
      box.textContent = 'Summary: ' + JSON.stringify(data.summary || {});
      showStatus('Finalsite fuzzy match complete.', false);
    }).catch(function (err) { showStatus('Finalsite match failed: ' + err.message, true); });
  });
  document.getElementById('btn-fs-download').addEventListener('click', function () {
    var blob = new Blob([lastFsCsv], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'finalsite_replacement_diff.csv';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });
  document.getElementById('btn-cms-dryrun').addEventListener('click', function () {
    apiFetch('/api/cms-publish', {
      method: 'POST',
      body: JSON.stringify({ adapter: document.getElementById('cms-adapter').value, siteUrl: document.getElementById('cms-site').value, baseUrl: document.getElementById('cms-site').value, dryRun: true, apply: false })
    }).then(function (data) { document.getElementById('cms-output').textContent = JSON.stringify(data, null, 2); }).catch(function (err) { showStatus('CMS dry run failed: ' + err.message, true); });
  });
  document.getElementById('btn-cms-rollback').addEventListener('click', function () {
    apiFetch('/api/cms-rollback', {
      method: 'POST',
      body: JSON.stringify({ adapter: document.getElementById('cms-adapter').value, siteUrl: document.getElementById('cms-site').value, projectName: document.getElementById('cms-project').value, deploymentId: document.getElementById('cms-deploy-id').value, dryRun: true })
    }).then(function (data) { document.getElementById('cms-output').textContent = JSON.stringify(data, null, 2); }).catch(function (err) { showStatus('CMS rollback preview failed: ' + err.message, true); });
  });

  document.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var list = getFilteredItems();
    if (list.length === 0) return;
    var curIdx = list.findIndex(function (x) { return x.id === selectedId; });
    if (e.key === 'j' || e.key === 'J') {
      selectedId = list[(curIdx + 1) % list.length].id;
      render();
    } else if (e.key === 'k' || e.key === 'K') {
      selectedId = list[curIdx <= 0 ? list.length - 1 : curIdx - 1].id;
      render();
    } else if ((e.key === 'a' || e.key === 'A') && selectedId) {
      submitDecision(selectedId, 'approved');
    } else if ((e.key === 'r' || e.key === 'R') && selectedId) {
      submitDecision(selectedId, 'needs_rework');
    }
  });

  [actorInput, stageSelect, roleSelect, notesInput].forEach(function (el) { el.addEventListener('change', saveDraft); });
  Array.prototype.slice.call(document.querySelectorAll('[data-rubric]')).forEach(function (el) { el.addEventListener('change', saveDraft); });
  searchInput.addEventListener('input', render);
  if (sortSelect) sortSelect.addEventListener('change', render);

  if (typeof EventSource === 'function') {
    try {
      var es = new EventSource('/api/events');
      es.onopen = function () { sseState.textContent = 'live'; };
      es.onerror = function () { sseState.textContent = 'reconnecting'; };
      es.addEventListener('complete', function () {
        apiFetch('/api/state').then(function (data) { snapshot = data; render(); }).catch(function () {});
      });
    } catch (_) { sseState.textContent = 'unavailable'; }
  } else {
    sseState.textContent = 'unavailable';
  }

  render();
})();
</script>
</body>
</html>
`;
}

function createReviewServer(opts = {}) {
  const rootDir = path.resolve(opts.rootDir || process.cwd());
  const host = String(opts.host || '127.0.0.1').trim();
  const port = opts.port == null ? 0 : Number(opts.port);
  const runner = typeof opts.runner === 'function' ? opts.runner : null;
  const ocrRunner = typeof opts.ocrRunner === 'function' ? opts.ocrRunner : null;
  const defaultFullPipeline = Boolean(opts.fullPipeline);
  const defaultEnableDecisionModel = Boolean(opts.enableDecisionModel);
  const fullPipelineHooks = {
    renderPdfFn: opts.renderPdfFn,
    verapdfFn: opts.verapdfFn,
    a11yAuditFn: opts.a11yAuditFn,
    launchBrowserFn: opts.launchBrowserFn,
    liveChromiumPdf: Boolean(opts.liveChromiumPdf),
    pdfuaPart: opts.pdfuaPart,
  };
  const cmsHooks = {
    wpFetchImpl: opts.wpFetchImpl,
    staticDeployImpl: opts.staticDeployImpl,
    validatePackageFn: opts.validatePackageFn,
    cmsEnv: opts.cmsEnv && typeof opts.cmsEnv === 'object' ? opts.cmsEnv : process.env,
    defaultLedgerPath: opts.rollbackLedgerPath
      ? path.resolve(opts.rollbackLedgerPath)
      : path.join(rootDir, CmsAdapters.ROLLBACK_LEDGER_FILE),
  };
  const siteMonitorFetchImpl = typeof opts.siteMonitorFetchImpl === 'function' ? opts.siteMonitorFetchImpl : undefined;
  const trustProxyAuth = opts.trustProxyAuth === true || (opts.trustProxyAuth == null && process.env.ALLOFLOW_TRUST_PROXY_AUTH === '1');
  const proxyAuthSecret = typeof opts.proxyAuthSecret === 'string'
    ? opts.proxyAuthSecret
    : (opts.trustProxyAuth === true ? '' : String(process.env.ALLOFLOW_PROXY_AUTH_SECRET || ''));

  if (!ALLOWED_HOSTS.has(host)) {
    throw new Error(`Refused non-loopback host "${host}". Only 127.0.0.1, ::1, or localhost are allowed.`);
  }
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid port "${opts.port}".`);
  }

  const csrfToken = crypto.randomBytes(32).toString('hex');
  const sseClients = new Set();

  function emitSse(eventName, payload) {
    const chunk = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of sseClients) {
      try {
        client.res.write(chunk);
      } catch (_) {
        sseClients.delete(client);
        clearInterval(client.timer);
      }
    }
  }

  function baseHeaders(nonce, frameAncestors = "'none'") {
    const csp = [
      "default-src 'none'",
      nonce ? `script-src 'nonce-${nonce}'` : "script-src 'none'",
      nonce ? `style-src 'nonce-${nonce}'` : "style-src 'none'",
      "img-src 'self' data:",
      "frame-src 'self'",
      "media-src 'self'",
      "connect-src 'self'",
      "base-uri 'none'",
      "form-action 'self'",
      `frame-ancestors ${frameAncestors}`,
    ].join('; ');
    return {
      'Content-Security-Policy': csp,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': frameAncestors === "'self'" ? 'SAMEORIGIN' : 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    };
  }

  function sendJson(res, statusCode, obj, extraHeaders = {}) {
    const body = JSON.stringify(obj);
    res.writeHead(statusCode, {
      ...baseHeaders(null),
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(body, 'utf8'),
      ...extraHeaders,
    });
    res.end(body);
  }

  function getHeaderSingle(req, name) {
    const v = req.headers[name];
    return Array.isArray(v) ? String(v[0] || '') : String(v || '');
  }

  function authenticateProxyRequest(req) {
    if (!trustProxyAuth) return null;
    if (!proxyAuthSecret) {
      throw httpError(503, 'Proxy auth is enabled without a configured proxyAuthSecret (fail-closed).');
    }
    const suppliedSecret = getHeaderSingle(req, 'x-alloflow-proxy-secret');
    if (!timingSafeTokenMatch(proxyAuthSecret, suppliedSecret)) {
      throw httpError(401, 'Missing or invalid proxy authentication secret (X-AlloFlow-Proxy-Secret).');
    }
    const user = getHeaderSingle(req, 'x-auth-user').trim().slice(0, 120);
    const email = getHeaderSingle(req, 'x-auth-email').trim().slice(0, 160);
    const role = getHeaderSingle(req, 'x-auth-role').trim().toLowerCase();
    if (!user && !email) {
      throw httpError(401, 'Missing authenticated proxy identity (X-Auth-User or X-Auth-Email).');
    }
    if (!PROXY_AUTH_ROLES.has(role)) {
      throw httpError(403, `Invalid or missing proxy role "${role}". Allowed: viewer, reviewer, approver, admin.`);
    }
    return { user: user || email, email: email || null, role, actorLabel: email ? `${user || email} <${email}>` : user };
  }

  function enforceProxyRbac(principal, pathname, method, body) {
    if (!principal) return;
    if (method === 'GET' || method === 'HEAD') return;
    if (principal.role === 'viewer') {
      throw httpError(403, 'Role "viewer" is read-only and cannot perform mutations.');
    }
    if (principal.role === 'reviewer') {
      const b = body && typeof body === 'object' ? body : {};
      if (pathname === '/api/decision' || pathname === '/api/batch-decision') {
        const st = String(b.stage || '').trim().toLowerCase();
        const rRole = String(b.reviewerRole || '').trim().toLowerCase();
        const dec = String(b.decision || '').trim().toUpperCase();
        if (st === 'legal_approver' || rRole === 'legal_approver' || dec === 'APPROVED_FOR_PUBLISH') {
          throw httpError(403, 'Role "reviewer" cannot grant legal_approver sign-off or APPROVED_FOR_PUBLISH.');
        }
      }
      if ((pathname === '/api/cms-publish' || pathname === '/api/cms-rollback') && (b.apply === true || b.dryRun === false)) {
        throw httpError(403, 'Role "reviewer" cannot execute live CMS publish or rollback.');
      }
      if (pathname === '/api/site-monitor' && String(b.mode || '').toLowerCase() === 'enqueue' && b.dryRun === false) {
        throw httpError(403, 'Role "reviewer" cannot apply site-monitor queue mutations.');
      }
    }
  }

  function getAuditTailHash() {
    const entries = readAuditLogEntries(rootDir);
    return entries.length > 0 ? (entries[entries.length - 1].entrySha256 || null) : null;
  }

  function getCurrentDocRevision(docId) {
    const state = Queue.loadState(rootDir);
    const item = state.items.find((it) => it.id === docId);
    if (!item) return null;
    return computeDocRevision(rootDir, item, getAuditTailHash());
  }

  function checkExpectedRevision(req, body, res, docId) {
    const rawIfMatch = getHeaderSingle(req, 'if-match').trim();
    const cleanedIfMatch = rawIfMatch ? rawIfMatch.replace(/^W\//i, '').replace(/^"|"$/g, '').trim() : '';
    const bodyRev = body && body.expectedRevision != null ? String(body.expectedRevision).trim() : '';
    const expectedRevision = cleanedIfMatch || bodyRev;
    if (!expectedRevision) return true;
    const currentRevision = getCurrentDocRevision(docId);
    if (currentRevision === null) throw httpError(404, `Queue item not found: ${docId}`);
    if (!timingSafeTokenMatch(currentRevision, expectedRevision)) {
      sendJson(res, 409, {
        ok: false,
        error: 'revision_conflict',
        message: 'Updated by another reviewer — reload before saving.',
        currentRevision,
        expectedRevision,
      }, { ETag: `"${currentRevision}"` });
      return false;
    }
    return true;
  }

  function sendHtml(res, statusCode, html, nonce, frameAncestors = "'none'") {
    res.writeHead(statusCode, {
      ...baseHeaders(nonce, frameAncestors),
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': Buffer.byteLength(html, 'utf8'),
    });
    res.end(html);
  }

  function isValidLoopbackHostHeader(hostHeader) {
    if (!hostHeader || typeof hostHeader !== 'string') return false;
    return /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d{1,5})?$/.test(hostHeader.trim().toLowerCase());
  }

  function isValidOriginHeader(originHeader) {
    if (!originHeader) return true;
    try {
      const parsed = new URL(originHeader);
      if (parsed.protocol !== 'http:') return false;
      if (parsed.hostname !== '127.0.0.1' && parsed.hostname !== 'localhost' && parsed.hostname !== '[::1]') return false;
      const addr = server.address();
      if (addr && typeof addr === 'object' && addr.port) {
        return String(parsed.port || '80') === String(addr.port);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function requireCsrf(req) {
    const headerVal = req.headers['x-alloflow-csrf'];
    const token = Array.isArray(headerVal) ? headerVal[0] : headerVal;
    if (!timingSafeTokenMatch(csrfToken, token)) {
      throw httpError(403, 'Invalid or missing CSRF token (X-AlloFlow-CSRF).');
    }
    if (!isValidOriginHeader(req.headers.origin)) {
      throw httpError(403, 'Cross-origin POST request blocked.');
    }
  }

  function resolveEditableHtmlOrThrow(docId) {
    const state = Queue.loadState(rootDir);
    const item = state.items.find((it) => it.id === docId);
    if (!item) throw httpError(404, `Queue item not found: ${docId}`);
    const located = resolveDocHtmlForRead(rootDir, item);
    if (!located) throw httpError(404, `No editable HTML found for ${docId}.`);
    let targetRel = located.relPath;
    let targetAbs = located.absPath;
    if (located.sourceKind === 'inbox') {
      targetRel = `drafts/${item.id}.html`;
      const resolved = Queue.resolveSafeChild(rootDir, targetRel);
      targetAbs = resolved.resolvedTarget;
      if (fs.existsSync(targetAbs) && fs.lstatSync(targetAbs).isSymbolicLink()) {
        throw httpError(400, 'Refused symlink target HTML.');
      }
    }
    const realRoot = fs.realpathSync(rootDir);
    const targetDir = path.dirname(targetAbs);
    fs.mkdirSync(targetDir, { recursive: true });
    if (!isInsideRealDir(realRoot, targetDir)) {
      throw httpError(400, 'Rejected target path escaping queue root.');
    }
    return { state, item, located, targetRel, targetAbs };
  }

  async function handleEditAlt(req, res, principal = null) {
    requireCsrf(req);
    const body = await readJsonBody(req);
    enforceProxyRbac(principal, '/api/edit-alt', 'POST', body);
    const docId = validateDocId(body.id);
    if (!checkExpectedRevision(req, body, res, docId)) return;
    const newAlt = normalizeAltInput(body.newAlt);
    const actor = principal ? principal.actorLabel : (String(body.actor || 'local-reviewer').trim().slice(0, 120) || 'local-reviewer');
    const role = String(body.role || 'reviewer').trim().slice(0, 40) || 'reviewer';
    const notes = String(body.notes || '').trim().slice(0, 500);

    if (body.htmlRelPath != null) {
      try { Queue.validateSafeRelativePath(body.htmlRelPath); } catch (err) { throw httpError(400, err.message); }
    }

    const { item, located, targetRel, targetAbs } = resolveEditableHtmlOrThrow(docId);
    const origHtml = readRegularFileBounded(located.absPath, MAX_READ_TEXT_BYTES, 'utf8');
    const prevHtmlSha256 = sha256Text(origHtml);
    const tags = scanHtmlImgTags(origHtml);
    if (tags.length === 0) {
      sendJson(res, 404, { ok: false, error: `No <img> elements found in ${targetRel}.` });
      return;
    }

    let matched = null;
    if (body.imageIndex != null) {
      const idx = Number(body.imageIndex);
      if (!Number.isInteger(idx) || idx < 0) throw httpError(400, 'imageIndex must be a non-negative integer.');
      matched = tags.find((t) => t.dataIndex === String(idx)) || tags[idx] || null;
    } else if (typeof body.matchSrc === 'string' && body.matchSrc.length > 0) {
      matched = tags.find((t) => t.src === body.matchSrc) || null;
    } else if (typeof body.matchAlt === 'string') {
      matched = tags.find((t) => t.alt === body.matchAlt) || null;
    } else {
      throw httpError(400, 'Provide imageIndex, matchSrc, or matchAlt to select an <img>.');
    }
    if (!matched) {
      sendJson(res, 404, { ok: false, error: 'Target <img> element not found.' });
      return;
    }

    const escapedAlt = Queue.escapeHtml(newAlt);
    const updatedHtml = replaceImgAltInHtml(origHtml, matched, escapedAlt);
    const newHtmlSha256 = sha256Text(updatedHtml);
    const nowIso = body.nowIso || new Date().toISOString();
    const preEditGate = item.qualityGate;

    writeFileAtomic(targetAbs, updatedHtml);
    Queue.registerDerivedArtifact(rootDir, {
      id: docId,
      kind: 'html',
      artifactPath: targetRel,
      artifactSha256: newHtmlSha256,
      sourceHtmlSha256: newHtmlSha256,
      nowIso,
    });
    const staleResult = Queue.detectAndInvalidateStaleArtifacts(rootDir, docId, { currentHtmlSha256: newHtmlSha256, nowIso });

    const freshState = Queue.loadState(rootDir);
    const freshItem = freshState.items.find((it) => it.id === docId);
    const postGate = freshItem ? freshItem.qualityGate : preEditGate;
    if (freshItem) {
      if (!Array.isArray(freshItem.history)) freshItem.history = [];
      freshItem.history.push({
        at: nowIso, event: 'alt_text_edited', decision: 'ALT_TEXT_EDITED', actor, role,
        imageIndex: matched.index, prevAlt: matched.alt, newAlt, prevHtmlSha256, newHtmlSha256,
        prevGate: preEditGate, nextGate: postGate, notes,
      });
      freshState.updatedAt = nowIso;
      Queue.writeQueueArtifacts(rootDir, freshState);
    }
    appendAuditLog(rootDir, {
      ts: nowIso, docId, stage: 'alt_edit', actor, role, decision: 'ALT_TEXT_EDITED',
      prevGate: preEditGate, nextGate: postGate, contentSha256: newHtmlSha256,
    });
    emitSse('edit', { docId, kind: 'alt_text', ts: nowIso });

    sendJson(res, 200, {
      ...buildStateSnapshot(rootDir),
      editResult: {
        id: docId, htmlRelPath: targetRel, imageIndex: matched.index, prevAlt: matched.alt,
        newAlt, prevHtmlSha256, newHtmlSha256, invalidated: staleResult.invalidated,
        remainingStale: freshItem ? listStaleKinds(freshItem) : [],
      },
    });
  }

  function safeDecodePathPart(raw) {
    try {
      return decodeURIComponent(raw);
    } catch (_) {
      throw httpError(400, 'Malformed URL path component.');
    }
  }

  async function handleRequest(req, res) {
    try {
      if (!isValidLoopbackHostHeader(req.headers.host)) {
        sendJson(res, 403, { ok: false, error: 'Rejected non-loopback Host header.' });
        return;
      }

      const method = String(req.method || 'GET').toUpperCase();
      const parsedUrl = new URL(req.url || '/', `http://${req.headers.host}`);
      const pathname = parsedUrl.pathname;
      const principal = authenticateProxyRequest(req);
      if (principal && method !== 'GET' && method !== 'HEAD') {
        enforceProxyRbac(principal, pathname, method, null);
      }

      if (pathname === '/favicon.ico' && method === 'GET') {
        res.writeHead(204, baseHeaders(null));
        res.end();
        return;
      }

      if ((pathname === '/' || pathname === '/index.html') && method === 'GET') {
        const nonce = crypto.randomBytes(16).toString('base64');
        const html = renderWorkbenchHtml({ csrfToken, nonce, initialSnapshot: buildStateSnapshot(rootDir) });
        sendHtml(res, 200, html, nonce);
        return;
      }

      if (pathname === '/spot-check' && method === 'GET') {
        const nonce = crypto.randomBytes(16).toString('base64');
        const html = renderSpotCheckHtml({ csrfToken, nonce, initialSnapshot: buildStateSnapshot(rootDir) });
        sendHtml(res, 200, html, nonce);
        return;
      }

      if (pathname === '/api/events' && method === 'GET') {
        res.writeHead(200, {
          ...baseHeaders(null),
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
          'X-Accel-Buffering': 'no',
        });
        res.write(': connected\n\n');
        res.write(`event: ready\ndata: ${JSON.stringify({ ok: true, ts: new Date().toISOString() })}\n\n`);
        const timer = setInterval(() => {
          try { res.write(': ping\n\n'); } catch (_) {}
        }, 15000);
        if (typeof timer.unref === 'function') timer.unref();
        const client = { res, timer };
        sseClients.add(client);
        req.on('close', () => {
          clearInterval(timer);
          sseClients.delete(client);
        });
        return;
      }

      if ((pathname === '/api/state' || pathname === '/api/queue') && method === 'GET') {
        sendJson(res, 200, buildStateSnapshot(rootDir, parsedUrl.searchParams.get('sort') || 'risk'));
        return;
      }

      if (pathname === '/api/backup-bundle' && method === 'GET') {
        const snapshot = buildStateSnapshot(rootDir);
        const auditLog = readAuditLogEntries(rootDir);
        const auditChain = Queue.verifyAuditLogChain(rootDir);
        const trialsPath = path.join(rootDir, 'time_trials.json');
        let timeTrials = null;
        if (fs.existsSync(trialsPath)) {
          try { timeTrials = JSON.parse(readRegularFileBounded(trialsPath, MAX_READ_TEXT_BYTES, 'utf8'), safeReviver); } catch (_) { timeTrials = null; }
        }
        const exportedAt = new Date().toISOString();
        const corePayload = {
          schema: 'alloflow.verified_ledger_backup.v1',
          exportedAt,
          rootDir,
          queueSnapshot: snapshot.state,
          counts: snapshot.counts,
          auditLog,
          auditChain,
          timeTrials,
          advisoryOnly: true,
          complianceClaim: false,
        };
        const bundleDigest = sha256Text(JSON.stringify(corePayload));
        const stamp = exportedAt.replace(/[:.]/g, '-');
        sendJson(res, 200, { ok: true, ...corePayload, bundleDigest }, {
          'Content-Disposition': `attachment; filename="alloflow-ledger-backup-${stamp}.json"`,
          'Cache-Control': 'no-store',
        });
        return;
      }

      if (pathname === '/api/doc-images' && method === 'GET') {
        const docId = validateDocId(parsedUrl.searchParams.get('id'));
        const state = Queue.loadState(rootDir);
        const item = state.items.find((it) => it.id === docId);
        if (!item) { sendJson(res, 404, { ok: false, error: `Queue item not found: ${docId}` }); return; }
        const located = resolveDocHtmlForRead(rootDir, item);
        if (!located) { sendJson(res, 200, { ok: true, id: docId, htmlRelPath: null, sourceKind: null, images: [] }); return; }
        const html = readRegularFileBounded(located.absPath, MAX_READ_TEXT_BYTES, 'utf8');
        const images = scanHtmlImgTags(html).map((t) => ({
          index: t.index, dataIndex: t.dataIndex, src: t.src, alt: t.alt, hasAlt: t.hasAlt, isDraftAlt: t.isDraftAlt,
        }));
        const rev = computeDocRevision(rootDir, item, getAuditTailHash());
        sendJson(res, 200, { ok: true, id: docId, revision: rev, htmlRelPath: located.relPath, sourceKind: located.sourceKind, images }, { ETag: `"${rev}"` });
        return;
      }

      if (pathname === '/api/doc-outline' && method === 'GET') {
        const docId = validateDocId(parsedUrl.searchParams.get('id'));
        const state = Queue.loadState(rootDir);
        const item = state.items.find((it) => it.id === docId);
        if (!item) { sendJson(res, 404, { ok: false, error: `Queue item not found: ${docId}` }); return; }
        const located = resolveDocHtmlForRead(rootDir, item);
        if (!located) { sendJson(res, 404, { ok: false, error: `No HTML found for ${docId}.` }); return; }
        const DOMParserCtor = loadDOMParserCtor();
        if (!DOMParserCtor) throw httpError(501, 'DOMParser (jsdom) unavailable in this runtime.');
        const html = readRegularFileBounded(located.absPath, MAX_READ_TEXT_BYTES, 'utf8');
        const outline = AccessibleHtmlEdit.accessibleHtmlTool(html, 'outline', { maxItems: 500 }, DOMParserCtor);
        const rev = computeDocRevision(rootDir, item, getAuditTailHash());
        sendJson(res, 200, { ok: true, id: docId, revision: rev, htmlRelPath: located.relPath, outline }, { ETag: `"${rev}"` });
        return;
      }

      // Root-confined preview/artifact route: GET /api/file/:docId/:kind
      const fileMatch = /^\/api\/file\/([^/]+)\/(source|remediated|walkthrough|audio|pdf)$/.exec(pathname);
      if (fileMatch && method === 'GET') {
        const docId = validateDocId(safeDecodePathPart(fileMatch[1]));
        const kind = fileMatch[2];
        const state = Queue.loadState(rootDir);
        const item = state.items.find((it) => it.id === docId);
        if (!item) { sendJson(res, 404, { ok: false, error: `Queue item not found: ${docId}` }); return; }
        const art = resolveArtifactForPreview(rootDir, item, kind);
        if (!art) { sendJson(res, 404, { ok: false, error: `Artifact "${kind}" not available for ${docId}.` }); return; }
        const buf = readRegularFileBounded(art.absPath, MAX_PREVIEW_FILE_BYTES);
        const rev = computeDocRevision(rootDir, item, getAuditTailHash());
        const headers = {
          ...baseHeaders(null, "'self'"),
          'Content-Type': art.contentType,
          'Content-Length': buf.length,
          ETag: `"${rev}"`,
        };
        if (art.isHtml) {
          headers['Content-Security-Policy'] = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; frame-ancestors 'self'";
        }
        res.writeHead(200, headers);
        res.end(buf);
        return;
      }

      // Tamper-evident receipt: GET /api/receipt/:docId?format=json|html
      const receiptMatch = /^\/api\/receipt\/([^/]+)$/.exec(pathname);
      if (receiptMatch && method === 'GET') {
        const docId = validateDocId(safeDecodePathPart(receiptMatch[1]));
        const format = String(parsedUrl.searchParams.get('format') || 'json').toLowerCase();
        const state = Queue.loadState(rootDir);
        const item = state.items.find((it) => it.id === docId);
        if (!item) { sendJson(res, 404, { ok: false, error: `Queue item not found: ${docId}` }); return; }

        const chain = Queue.verifyAuditLogChain(rootDir);
        const entries = readAuditLogEntries(rootDir).filter((e) => e.docId === docId);
        const lastEntry = entries.length > 0 ? entries[entries.length - 1] : null;
        const so = item.signOff || {};
        const lastSigner = so.legal_approver || so.reviewer || so.drafter || null;
        const rubric = normalizeRubric(item.rubric);
        const derived = item.derivedArtifacts || {};
        const artifacts = Object.keys(derived).map((k) => ({
          kind: k,
          path: derived[k].path || null,
          sha256: derived[k].sha256 || derived[k].artifactSha256 || null,
          status: derived[k].status || 'CURRENT',
        }));
        const receipt = {
          schema: 'alloflow.human_verification_receipt.v1',
          title: item.title || item.id,
          receiptTitle: 'Human Verification & Audit Receipt — Not an Automated Compliance Certification',
          docId: item.id,
          sourceSha256: item.sha256 || null,
          qualityGate: item.qualityGate,
          triageTier: item.triageTier || null,
          riskScore: Number.isFinite(Number(item.riskScore)) ? Number(item.riskScore) : null,
          reviewTier: item.reviewTier || null,
          signer: {
            name: (lastSigner && lastSigner.actor) || item.reviewer || null,
            reviewerRole: (lastSigner && (lastSigner.reviewerRole || lastSigner.role)) || item.reviewerRole || item.role || null,
            signOffStages: so,
          },
          utcTimestamp: (lastSigner && lastSigner.at) || (lastEntry && lastEntry.ts) || new Date().toISOString(),
          rubric,
          rubricCompleted: `${countRubricCompleted(rubric)}/${RUBRIC_KEYS.length}`,
          artifacts,
          auditChainProof: {
            chainValid: Boolean(chain.valid),
            chainLength: Number(chain.count || 0),
            seq: lastEntry ? lastEntry.seq : null,
            prevEntrySha256: lastEntry ? lastEntry.prevEntrySha256 : null,
            entrySha256: lastEntry ? lastEntry.entrySha256 : null,
            decision: lastEntry ? lastEntry.decision : null,
          },
          advisoryOnly: true,
          complianceClaim: false,
        };
        if (format === 'html') {
          const nonce = crypto.randomBytes(16).toString('base64');
          sendHtml(res, 200, renderReceiptHtml(receipt, nonce), nonce);
        } else {
          const rev = computeDocRevision(rootDir, item, getAuditTailHash());
          sendJson(res, 200, { ok: true, revision: rev, receipt }, { ETag: `"${rev}"` });
        }
        return;
      }

      if (pathname === '/api/upload' && method === 'POST') {
        requireCsrf(req);
        const ct = String(req.headers['content-type'] || '').toLowerCase();
        let rawFilename = '';
        let fileBuf = null;
        if (ct.includes('application/json')) {
          const body = await readJsonBody(req, MAX_UPLOAD_BODY_BYTES);
          rawFilename = body.filename;
          if (typeof body.contentBase64 !== 'string' || !body.contentBase64.trim()) {
            throw httpError(400, 'contentBase64 string is required for JSON upload.');
          }
          const cleaned = body.contentBase64.replace(/\s+/g, '');
          if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) {
            throw httpError(400, 'Malformed base64 upload payload.');
          }
          fileBuf = Buffer.from(cleaned, 'base64');
        } else if (ct.includes('multipart/form-data')) {
          const rawBuf = await readRawBody(req, MAX_UPLOAD_BODY_BYTES);
          const part = parseMultipartFormData(rawBuf, String(req.headers['content-type'] || ''));
          rawFilename = part.filename;
          fileBuf = part.buffer;
        } else {
          rawFilename = String(req.headers['x-filename'] || '');
          fileBuf = await readRawBody(req, MAX_UPLOAD_DECODED_BYTES);
        }

        const { safeName, ext } = sanitizeUploadFilename(rawFilename);
        const mimeType = validateUploadBuffer(ext, fileBuf);
        const digest = sha256Buffer(fileBuf);
        const inboxDir = path.join(rootDir, 'inbox');
        fs.mkdirSync(inboxDir, { recursive: true });
        let finalName = safeName;
        let { resolvedTarget } = Queue.resolveSafeChild(inboxDir, finalName);
        if (fs.existsSync(resolvedTarget)) {
          if (fs.lstatSync(resolvedTarget).isSymbolicLink()) {
            throw httpError(400, 'Refused symlink collision in inbox/.');
          }
          const existingSha = sha256Buffer(readRegularFileBounded(resolvedTarget, MAX_PREVIEW_FILE_BYTES));
          if (existingSha !== digest) {
            const stem = safeName.slice(0, safeName.length - ext.length);
            finalName = `${stem}-${digest.slice(0, 8)}${ext}`;
            resolvedTarget = Queue.resolveSafeChild(inboxDir, finalName).resolvedTarget;
          }
        }
        const realInbox = fs.realpathSync(inboxDir);
        if (!isInsideRealDir(realInbox, path.dirname(resolvedTarget))) {
          throw httpError(400, 'Rejected upload target escaping inbox/.');
        }

        emitSse('upload', { stage: 'upload', filename: finalName, bytes: fileBuf.length, sha256: digest });
        writeFileAtomic(resolvedTarget, fileBuf);
        const ingestResult = await Queue.scanAndIngest(rootDir, { enableDecisionModel: defaultEnableDecisionModel });
        emitSse('complete', { stage: 'complete', action: 'upload', filename: finalName, ingestedCount: ingestResult.ingested.length });

        sendJson(res, 200, {
          ...buildStateSnapshot(rootDir),
          uploaded: { filename: finalName, relPath: `inbox/${finalName}`, bytes: fileBuf.length, mimeType, sha256: digest },
          ingestResult,
        });
        return;
      }

      if (pathname === '/api/decision' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        enforceProxyRbac(principal, pathname, method, body);
        const docId = validateDocId(body.id);
        if (!checkExpectedRevision(req, body, res, docId)) return;
        const reviewerRole = body.reviewerRole != null ? String(body.reviewerRole).trim() : String(body.role || body.stage || 'reviewer').trim();
        if (!ALL_ROLES.includes(reviewerRole)) {
          throw httpError(400, `Invalid reviewerRole "${reviewerRole}". Allowed: ${ALL_ROLES.join(', ')}.`);
        }
        const verifiedReviewer = principal ? principal.actorLabel : body.reviewer;
        let result;
        try {
          result = Queue.recordReviewDecision(rootDir, {
            id: docId,
            stage: body.stage,
            decision: body.decision,
            reviewer: verifiedReviewer,
            role: reviewerRole,
            notes: body.notes,
            nowIso: body.nowIso,
          });
        } catch (err) {
          const msg = err && err.message ? err.message : 'Decision rejected.';
          const status = /not found/i.test(msg) ? 404 : (/blocked/i.test(msg) ? 409 : 400);
          sendJson(res, status, { ok: false, error: msg });
          return;
        }
        // Persist rubric + specialist reviewerRole atomically on queue item.
        const freshState = Queue.loadState(rootDir);
        const freshItem = freshState.items.find((it) => it.id === docId);
        if (freshItem) {
          freshItem.reviewerRole = reviewerRole;
          if (body.rubric && typeof body.rubric === 'object') {
            freshItem.rubric = normalizeRubric(body.rubric);
            freshItem.rubricUpdatedAt = body.nowIso || new Date().toISOString();
          }
          if (freshItem.signOff && freshItem.signOff[body.stage]) {
            freshItem.signOff[body.stage].reviewerRole = reviewerRole;
          }
          Queue.writeQueueArtifacts(rootDir, freshState);
        }
        sendJson(res, 200, { ...buildStateSnapshot(rootDir), decisionResult: result });
        return;
      }

      if (pathname === '/api/batch-decision' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        enforceProxyRbac(principal, pathname, method, body);
        if (!Array.isArray(body.ids) || body.ids.length === 0) {
          throw httpError(400, 'ids must be a non-empty array of document ids.');
        }
        const ids = body.ids.map(validateDocId);
        const reviewer = principal ? principal.actorLabel : String(body.reviewer || '').trim();
        if (!reviewer) throw httpError(400, 'reviewer name is required for batch decision.');
        const stage = String(body.stage || 'reviewer').trim();
        const decision = String(body.decision || 'approved').trim();
        const reviewerRole = String(body.reviewerRole || body.role || stage).trim();
        if (!ALL_ROLES.includes(reviewerRole)) {
          throw httpError(400, `Invalid reviewerRole "${reviewerRole}".`);
        }
        const rubric = normalizeRubric(body.rubric);
        if (decision === 'approved' && countRubricCompleted(rubric) < RUBRIC_KEYS.length) {
          throw httpError(400, `Batch approve requires all ${RUBRIC_KEYS.length} rubric checks completed.`);
        }
        const overrideHighRisk = body.overrideHighRisk === true;
        const applied = [];
        const skipped = [];
        const nowIso = body.nowIso || new Date().toISOString();

        for (const docId of ids) {
          const curState = Queue.loadState(rootDir);
          const item = curState.items.find((it) => it.id === docId);
          if (!item) { skipped.push({ id: docId, reason: 'not_found' }); continue; }
          const stale = listStaleKinds(item);
          if (BLOCKED_GATES.has(item.qualityGate)) {
            skipped.push({ id: docId, reason: `blocked_gate:${item.qualityGate}` });
            continue;
          }
          if (item.hasStaleArtifacts || stale.length > 0) {
            skipped.push({ id: docId, reason: `stale_artifacts:${stale.join(',')}` });
            continue;
          }
          const isQuickPass = !item.reviewTier || item.reviewTier === 'quick_pass_2m';
          const isHighRisk = Number.isFinite(Number(item.riskScore)) && Number(item.riskScore) >= 2.0;
          if ((!isQuickPass || isHighRisk) && !overrideHighRisk) {
            skipped.push({ id: docId, reason: `not_quick_pass_2m:${item.reviewTier || 'high_risk'}` });
            continue;
          }
          try {
            Queue.recordReviewDecision(rootDir, {
              id: docId, stage, decision, reviewer, role: reviewerRole, notes: body.notes, nowIso,
            });
            const fs2 = Queue.loadState(rootDir);
            const it2 = fs2.items.find((x) => x.id === docId);
            if (it2) {
              it2.reviewerRole = reviewerRole;
              it2.rubric = rubric;
              it2.rubricUpdatedAt = nowIso;
              if (it2.signOff && it2.signOff[stage]) it2.signOff[stage].reviewerRole = reviewerRole;
              Queue.writeQueueArtifacts(rootDir, fs2);
            }
            applied.push({ id: docId, stage, decision, reviewerRole });
          } catch (err) {
            skipped.push({ id: docId, reason: err && err.message ? err.message : 'rejected' });
          }
        }
        const status = applied.length === 0 && skipped.length > 0 ? 409 : 200;
        sendJson(res, status, {
          ok: applied.length > 0,
          applied,
          skipped,
          ...buildStateSnapshot(rootDir),
        });
        return;
      }

      if ((pathname === '/api/edit-alt' || pathname === '/api/alt-text') && method === 'POST') {
        await handleEditAlt(req, res, principal);
        return;
      }

      if (pathname === '/api/html-ops' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        enforceProxyRbac(principal, pathname, method, body);
        const docId = validateDocId(body.id);
        if (!checkExpectedRevision(req, body, res, docId)) return;
        if (!Array.isArray(body.operations) || body.operations.length === 0 || body.operations.length > 50) {
          throw httpError(400, 'operations must be an array of 1..50 accessible_html_edit operations.');
        }
        for (const opObj of body.operations) {
          if (!opObj || typeof opObj !== 'object' || Array.isArray(opObj)) {
            throw httpError(400, 'Each operation must be a JSON object.');
          }
          const opName = String(opObj.op || '');
          if (!OPERATION_NAME_SET.has(opName)) {
            throw httpError(400, `Unsupported HTML operation "${opName}".`);
          }
          const allowedKeys = new Set(AccessibleHtmlEdit.OPERATION_KEYS[opName] || ['op']);
          for (const k of Object.keys(opObj)) {
            if (!allowedKeys.has(k)) throw httpError(400, `Disallowed key "${k}" for operation "${opName}".`);
          }
        }
        const DOMParserCtor = loadDOMParserCtor();
        if (!DOMParserCtor) throw httpError(501, 'DOMParser (jsdom) unavailable in this runtime.');

        const { item, located, targetRel, targetAbs } = resolveEditableHtmlOrThrow(docId);
        const origHtml = readRegularFileBounded(located.absPath, MAX_READ_TEXT_BYTES, 'utf8');
        const prevHtmlSha256 = sha256Text(origHtml);
        const editOut = AccessibleHtmlEdit.accessibleHtmlTool(origHtml, 'edit', { operations: body.operations }, DOMParserCtor);
        if (!editOut || !editOut.ok || typeof editOut.html !== 'string') {
          sendJson(res, 400, { ok: false, error: 'HTML edit operations failed.', results: editOut && editOut.results });
          return;
        }
        const newHtmlSha256 = sha256Text(editOut.html);
        const nowIso = body.nowIso || new Date().toISOString();
        const actor = principal ? principal.actorLabel : (String(body.actor || 'local-reviewer').trim().slice(0, 120) || 'local-reviewer');
        const role = String(body.role || 'reviewer').trim().slice(0, 40) || 'reviewer';
        const preEditGate = item.qualityGate;

        writeFileAtomic(targetAbs, editOut.html);
        Queue.registerDerivedArtifact(rootDir, {
          id: docId, kind: 'html', artifactPath: targetRel, artifactSha256: newHtmlSha256, sourceHtmlSha256: newHtmlSha256, nowIso,
        });
        const staleResult = Queue.detectAndInvalidateStaleArtifacts(rootDir, docId, { currentHtmlSha256: newHtmlSha256, nowIso });
        const freshState = Queue.loadState(rootDir);
        const freshItem = freshState.items.find((it) => it.id === docId);
        const postGate = freshItem ? freshItem.qualityGate : preEditGate;
        if (freshItem) {
          if (!Array.isArray(freshItem.history)) freshItem.history = [];
          freshItem.history.push({
            at: nowIso, event: 'html_ops_edited', decision: 'HTML_OPS_EDITED', actor, role,
            ops: body.operations.map((o) => o.op), prevHtmlSha256, newHtmlSha256, prevGate: preEditGate, nextGate: postGate,
          });
          freshState.updatedAt = nowIso;
          Queue.writeQueueArtifacts(rootDir, freshState);
        }
        appendAuditLog(rootDir, {
          ts: nowIso, docId, stage: 'html_ops', actor, role, decision: 'HTML_OPS_EDITED',
          prevGate: preEditGate, nextGate: postGate, contentSha256: newHtmlSha256,
        });
        emitSse('edit', { docId, kind: 'html_ops', count: body.operations.length, ts: nowIso });

        sendJson(res, 200, {
          ...buildStateSnapshot(rootDir),
          editResult: {
            id: docId,
            htmlRelPath: targetRel,
            operationsCount: body.operations.length,
            applied: editOut.applied,
            results: editOut.results,
            headingSkips: editOut.headingSkips,
            words: editOut.words,
            prevHtmlSha256,
            newHtmlSha256,
            invalidated: staleResult.invalidated,
            remainingStale: freshItem ? listStaleKinds(freshItem) : [],
          },
        });
        return;
      }

      if (pathname === '/api/remediate' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        let ids;
        if (body.ids != null) {
          if (!Array.isArray(body.ids)) throw httpError(400, 'ids must be an array of document ids.');
          ids = body.ids.map(validateDocId);
        }
        const useFullPipeline = body.fullPipeline != null ? Boolean(body.fullPipeline) : defaultFullPipeline;
        const useDecisionModel = body.enableDecisionModel != null ? Boolean(body.enableDecisionModel) : defaultEnableDecisionModel;
        const remOpts = {
          ...(ids && ids.length > 0 ? { ids } : {}),
          dryRun: Boolean(body.dryRun),
          rebuildStale: body.rebuildStale !== false,
          allowLocalOcr: Boolean(body.allowLocalOcr),
          fullPipeline: useFullPipeline,
          enableDecisionModel: useDecisionModel,
          ...(body.nowIso ? { nowIso: body.nowIso } : {}),
          ...(runner ? { runner } : (useFullPipeline ? fullPipelineHooks : {})),
          ...(ocrRunner ? { ocrRunner } : {}),
        };
        emitSse('remediate_stage', { stage: 'rescue', ids: ids || 'all', fullPipeline: useFullPipeline });
        const remediation = await Queue.remediateQueuedItems(rootDir, remOpts);
        emitSse('remediate_stage', { stage: 'complete', processed: remediation.processed.length, errors: remediation.errors.length });
        emitSse('complete', { stage: 'complete', action: 'remediate', processed: remediation.processed.length });
        sendJson(res, 200, { ...buildStateSnapshot(rootDir), remediation });
        return;
      }

      if (pathname === '/api/cms-publish' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        enforceProxyRbac(principal, pathname, method, body);
        const adapter = String(body.adapter || 'wordpress').trim().toLowerCase();
        if (adapter !== 'wordpress' && adapter !== 'static-hub') {
          throw httpError(400, `Unsupported CMS adapter "${adapter}". Use "wordpress" or "static-hub".`);
        }
        const applyLive = body.apply === true && body.dryRun === false;
        const dryRun = !applyLive;

        const state = Queue.loadState(rootDir);
        let selected = state.items;
        if (body.ids != null) {
          if (!Array.isArray(body.ids)) throw httpError(400, 'ids must be an array of document ids.');
          const idSet = new Set(body.ids.map(validateDocId));
          selected = state.items.filter((it) => idSet.has(it.id));
          if (selected.length !== idSet.size) {
            sendJson(res, 404, { ok: false, error: 'One or more requested document ids were not found in queue.' });
            return;
          }
        }

        if (applyLive) {
          const blockers = [];
          for (const it of selected) {
            const stale = listStaleKinds(it);
            if (it.qualityGate !== 'APPROVED_FOR_PUBLISH') blockers.push({ id: it.id, reason: `qualityGate=${it.qualityGate}` });
            else if (it.hasStaleArtifacts || stale.length > 0) blockers.push({ id: it.id, reason: `staleArtifacts=${stale.join(',')}` });
          }
          if (selected.length === 0) { sendJson(res, 409, { ok: false, error: 'No queued items selected for live CMS publish.' }); return; }
          if (blockers.length > 0) {
            sendJson(res, 409, { ok: false, code: 'QUALITY_GATE_NOT_APPROVED', error: `Live CMS publish blocked: ${blockers.length} item(s) not APPROVED_FOR_PUBLISH or stale.`, blockers });
            return;
          }
        }

        let ledgerPath = cmsHooks.defaultLedgerPath;
        if (body.rollbackLedgerPath != null) {
          try {
            ledgerPath = Queue.resolveSafeChild(rootDir, String(body.rollbackLedgerPath)).resolvedTarget;
          } catch (err) {
            throw httpError(400, err.message);
          }
          if (fs.existsSync(ledgerPath) && (fs.lstatSync(ledgerPath).isSymbolicLink() || !isInsideRealDir(fs.realpathSync(rootDir), ledgerPath))) {
            throw httpError(400, 'Rejected rollbackLedgerPath escaping queue root.');
          }
        }

        const allowedHosts = Array.isArray(body.allowedHosts) ? body.allowedHosts : [];
        const nowIso = body.nowIso || new Date().toISOString();
        let result;
        try {
          if (adapter === 'wordpress') {
            const wpItems = selected.map((it) => ({
              id: it.id, title: it.title, sourceRelPath: it.sourceRelPath,
              fileName: path.basename(String(it.sourceRelPath || `${it.id}.pdf`)),
              sha256: it.sha256, bytes: it.bytes, qualityGate: it.qualityGate,
              hasStaleArtifacts: Boolean(it.hasStaleArtifacts || listStaleKinds(it).length > 0),
              altText: it.altText || '',
            }));
            const plan = CmsAdapters.planWordPressSync({
              siteUrl: String(body.siteUrl || ''), items: wpItems,
              posts: Array.isArray(body.posts) ? body.posts : [], allowedHosts,
              apply: applyLive, env: cmsHooks.cmsEnv, nowIso,
            });
            result = applyLive
              ? await CmsAdapters.applyWordPressSync(plan, {
                apply: true, siteUrl: String(body.siteUrl || ''), items: wpItems, allowedHosts,
                ledgerPath, fetchImpl: cmsHooks.wpFetchImpl, env: cmsHooks.cmsEnv, nowIso,
              })
              : plan;
          } else {
            const hubFiles = selected.map((it) => ({
              id: it.id, title: it.title, sourceRelPath: it.sourceRelPath, sha256: it.sha256,
              bytes: it.bytes, qualityGate: it.qualityGate,
              publishReady: it.qualityGate === 'APPROVED_FOR_PUBLISH' && listStaleKinds(it).length === 0,
              hasStaleArtifacts: Boolean(it.hasStaleArtifacts || listStaleKinds(it).length > 0),
            }));
            const plan = CmsAdapters.planStaticHubDeploy({
              platform: body.platform || 'cloudflare-pages',
              baseUrl: body.baseUrl || undefined,
              draftMode: body.draftMode !== false,
              allowedHosts, files: hubFiles, nowIso,
            });
            let safePackageDir = '';
            if (applyLive && body.packageDir != null && String(body.packageDir).trim() !== '') {
              try {
                safePackageDir = Queue.resolveSafeChild(rootDir, String(body.packageDir)).resolvedTarget;
              } catch (err) {
                throw httpError(400, err.message);
              }
              if (fs.existsSync(safePackageDir)) {
                if (fs.lstatSync(safePackageDir).isSymbolicLink() || !isInsideRealDir(fs.realpathSync(rootDir), safePackageDir)) {
                  throw httpError(400, 'Rejected packageDir escaping queue root.');
                }
              }
            }
            result = applyLive
              ? await CmsAdapters.applyStaticHubDeploy(plan, {
                apply: true, packageDir: safePackageDir, ledgerPath,
                deployerConfirmed: Boolean(body.deployerConfirmed), items: hubFiles,
                validatePackageFn: cmsHooks.validatePackageFn, deployImpl: cmsHooks.staticDeployImpl,
                env: cmsHooks.cmsEnv, nowIso,
              })
              : plan;
          }
        } catch (err) {
          const code = err && err.code ? err.code : 'CMS_PUBLISH_ERROR';
          const status = /NOT_APPROVED|BLOCKED|PREDEPLOY|STALE/i.test(code) ? 409 : 400;
          sendJson(res, status, { ok: false, code, error: err && err.message ? err.message : 'CMS publish failed.' });
          return;
        }

        if (applyLive) {
          appendAuditLog(rootDir, {
            ts: nowIso, docId: selected.length === 1 ? selected[0].id : `batch-${selected.length}`,
            stage: 'cms_publish', actor: principal ? principal.actorLabel : (String(body.actor || 'local-reviewer').trim().slice(0, 120) || 'local-reviewer'),
            role: 'legal_approver', decision: `CMS_PUBLISH_EXECUTED:${adapter}`,
            prevGate: 'APPROVED_FOR_PUBLISH', nextGate: 'APPROVED_FOR_PUBLISH',
            contentSha256: sha256Text(selected.map((s) => s.sha256).join('|')),
          });
        }
        const ledgerCheck = CmsAdapters.verifyRollbackLedger(ledgerPath);
        sendJson(res, 200, {
          ok: true, adapter, dryRun, applied: applyLive, ledgerPath,
          ledgerValid: ledgerCheck.valid, result, auditChain: Queue.verifyAuditLogChain(rootDir),
        });
        return;
      }

      if (pathname === '/api/cms-rollback' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        enforceProxyRbac(principal, pathname, method, body);
        const adapter = String(body.adapter || 'static-hub').trim().toLowerCase();
        if (adapter !== 'wordpress' && adapter !== 'static-hub') {
          throw httpError(400, `Unsupported rollback adapter "${adapter}".`);
        }
        const dryRun = !(body.dryRun === false && body.apply === true);
        let ledgerPath = cmsHooks.defaultLedgerPath;
        if (body.rollbackLedgerPath != null) {
          try {
            ledgerPath = Queue.resolveSafeChild(rootDir, String(body.rollbackLedgerPath)).resolvedTarget;
          } catch (err) {
            throw httpError(400, err.message);
          }
          if (fs.existsSync(ledgerPath) && (fs.lstatSync(ledgerPath).isSymbolicLink() || !isInsideRealDir(fs.realpathSync(rootDir), ledgerPath))) {
            throw httpError(400, 'Rejected rollbackLedgerPath escaping queue root.');
          }
        }
        let result;
        if (adapter === 'wordpress') {
          if (dryRun) {
            const check = CmsAdapters.verifyRollbackLedger(ledgerPath);
            result = { ok: true, adapter: 'wordpress', dryRun: true, ledgerPath, ledgerValid: check.valid, entryCount: check.count || 0 };
          } else {
            result = await CmsAdapters.rollbackWordPressSync(ledgerPath, {
              siteUrl: String(body.siteUrl || ''),
              allowedHosts: Array.isArray(body.allowedHosts) ? body.allowedHosts : [],
              fetchImpl: cmsHooks.wpFetchImpl,
              env: cmsHooks.cmsEnv,
            });
          }
        } else {
          result = await CmsAdapters.rollbackStaticHubDeploy({
            projectName: String(body.projectName || ''),
            deploymentId: String(body.deploymentId || ''),
            rollbackLedgerPath: ledgerPath,
            deployerConfirmed: Boolean(body.deployerConfirmed),
            dryRun,
            deployImpl: cmsHooks.staticDeployImpl,
          });
        }
        sendJson(res, 200, { ok: true, adapter, dryRun, ledgerPath, result });
        return;
      }

      if (pathname === '/api/finalsite-match' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        const finalsiteCsvText = String(body.finalsiteCsvText || '');
        if (!finalsiteCsvText.trim()) throw httpError(400, 'finalsiteCsvText is required.');
        let manifestCsv = typeof body.manifestCsv === 'string' && body.manifestCsv.trim() ? body.manifestCsv : '';
        let manifestRows = Array.isArray(body.manifestRows) ? body.manifestRows : undefined;
        if (!manifestCsv && !manifestRows) {
          const manifestFile = path.join(rootDir, 'CMS_PUBLISH_MANIFEST.csv');
          if (fs.existsSync(manifestFile)) {
            manifestCsv = readRegularFileBounded(manifestFile, MAX_READ_TEXT_BYTES, 'utf8');
          } else {
            manifestRows = Queue.loadState(rootDir).items.map((it) => ({
              ID: it.id, Title: it.title, FileName: path.basename(String(it.sourceRelPath || '')), SourceURL: it.sourceUrl || '',
            }));
          }
        }
        const matched = CmsAdapters.matchFinalsiteExportCsv({
          ...(manifestRows ? { manifestRows } : { manifestCsv }),
          finalsiteCsvText,
          threshold: body.threshold,
        });
        sendJson(res, 200, { ok: true, ...matched });
        return;
      }

      if (pathname === '/api/site-monitor' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        enforceProxyRbac(principal, pathname, method, body);
        const mode = String(body.mode || 'discover').trim().toLowerCase();
        if (mode !== 'discover' && mode !== 'diff' && mode !== 'enqueue') {
          throw httpError(400, `Unsupported site-monitor mode "${mode}".`);
        }
        const nowIso = body.nowIso || new Date().toISOString();
        const maxPages = Math.max(1, Math.min(10, Math.floor(Number(body.maxPages) || 5)));
        const maxPdfs = Math.max(1, Math.min(100, Math.floor(Number(body.maxPdfs) || 50)));
        const allowedHosts = Array.isArray(body.allowedHosts) ? body.allowedHosts : undefined;
        const sourceLabel = String(body.sourceLabel || 'site-monitor').replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 80) || 'site-monitor';

        const resolveConfined = (relPath, label) => {
          let target;
          try {
            target = Queue.resolveSafeChild(rootDir, String(relPath)).resolvedTarget;
          } catch (err) {
            throw httpError(400, `Invalid ${label}: ${err.message}`);
          }
          if (fs.existsSync(target) && (fs.lstatSync(target).isSymbolicLink() || !isInsideRealDir(fs.realpathSync(rootDir), target))) {
            throw httpError(400, `Rejected ${label} escaping queue root.`);
          }
          const parentDir = path.dirname(target);
          if (fs.existsSync(parentDir) && !isInsideRealDir(fs.realpathSync(rootDir), parentDir)) {
            throw httpError(400, `Rejected ${label} parent directory escaping queue root.`);
          }
          return target;
        };

        const runDiscover = async (seedUrl) => {
          const check = CmsAdapters.validateHttpsPublicUrl(String(seedUrl || '').trim(), allowedHosts && allowedHosts.length ? { allowedHosts } : {});
          if (!check.valid) throw httpError(400, `Blocked unsafe seedUrl (${check.reason}): ${check.message}`);
          return SitePdfMonitor.discoverSitePdfs({
            seedUrl: check.url,
            allowedHosts,
            maxPages,
            maxPdfs,
            sameOriginOnly: body.sameOriginOnly !== false,
            fetchHeadMetadata: body.fetchHeadMetadata !== false,
            fetchImpl: siteMonitorFetchImpl,
            nowIso,
          });
        };

        if (mode === 'discover') {
          const snapshot = await runDiscover(body.seedUrl);
          let savedSnapshotPath = null;
          if (body.saveSnapshotRelPath != null && String(body.saveSnapshotRelPath).trim()) {
            const safeSnap = resolveConfined(body.saveSnapshotRelPath, 'saveSnapshotRelPath');
            writeFileAtomic(safeSnap, JSON.stringify(snapshot, null, 2) + '\n');
            savedSnapshotPath = safeSnap;
          }
          sendJson(res, 200, { ok: true, mode, maxPages, maxPdfs, savedSnapshotPath, snapshot, advisoryOnly: true, complianceClaim: false });
          return;
        }

        const loadPrevSnapshot = () => {
          if (body.previousSnapshot && typeof body.previousSnapshot === 'object') return body.previousSnapshot;
          if (body.previousSnapshotRelPath != null && String(body.previousSnapshotRelPath).trim()) {
            const safePrev = resolveConfined(body.previousSnapshotRelPath, 'previousSnapshotRelPath');
            if (!fs.existsSync(safePrev)) throw httpError(404, 'previousSnapshotRelPath not found.');
            return JSON.parse(readRegularFileBounded(safePrev, MAX_READ_TEXT_BYTES, 'utf8'), safeReviver);
          }
          return { pdfs: [] };
        };

        if (mode === 'diff') {
          const previousSnapshot = loadPrevSnapshot();
          const currentSnapshot = (body.currentSnapshot && typeof body.currentSnapshot === 'object')
            ? body.currentSnapshot
            : await runDiscover(body.seedUrl);
          const delta = SitePdfMonitor.diffSitePdfSnapshots(previousSnapshot, currentSnapshot);
          sendJson(res, 200, { ok: true, mode, delta, currentSnapshot, advisoryOnly: true, complianceClaim: false });
          return;
        }

        // mode === 'enqueue' (strict dry-run default)
        const dryRun = body.dryRun !== false;
        let delta = body.delta && typeof body.delta === 'object' ? body.delta : null;
        if (!delta) {
          const previousSnapshot = loadPrevSnapshot();
          const currentSnapshot = (body.currentSnapshot && typeof body.currentSnapshot === 'object')
            ? body.currentSnapshot
            : await runDiscover(body.seedUrl);
          delta = SitePdfMonitor.diffSitePdfSnapshots(previousSnapshot, currentSnapshot);
        }
        const result = SitePdfMonitor.enqueueDeltaToDay2Queue({
          delta,
          queueRootDir: dryRun ? null : rootDir,
          sourceLabel,
          dryRun,
          nowIso,
        });
        if (!dryRun && result.manifestPath) {
          appendAuditLog(rootDir, {
            ts: nowIso, docId: `site-monitor-${sourceLabel}`.slice(0, 120), stage: 'site_monitor',
            actor: principal ? principal.actorLabel : (String(body.actor || 'local-reviewer').trim().slice(0, 120) || 'local-reviewer'),
            role: 'drafter', decision: `SITE_DELTA_ENQUEUED:${result.totalDelta}`,
            prevGate: null, nextGate: null,
            contentSha256: sha256Text(JSON.stringify(result.items || [])),
          });
          emitSse('site_monitor', { sourceLabel, totalDelta: result.totalDelta, manifestPath: path.basename(result.manifestPath) });
        }
        sendJson(res, 200, { ok: true, mode, dryRun, result, advisoryOnly: true, complianceClaim: false });
        return;
      }

      if (pathname === '/api/visual-fidelity' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        const docId = body.docId != null && String(body.docId).trim() ? String(body.docId).trim() : null;
        if (docId && !SAFE_DOC_ID_RE.test(docId)) throw httpError(400, 'Invalid docId.');
        const plan = VisualFidelity.buildDualOutputPlan({
          minSsim: body.minSsim,
          originalLayoutAvailable: body.originalLayoutAvailable,
          webCompanionAvailable: body.webCompanionAvailable,
        });
        const decodePage = (entry, label) => {
          if (!entry || typeof entry !== 'object') throw httpError(400, `Invalid ${label} page object.`);
          const w = Math.floor(Number(entry.width));
          const h = Math.floor(Number(entry.height));
          if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w < 1 || h < 1 || w > 2048 || h > 2048) {
            throw httpError(400, `${label} width/height must be integers in 1..2048.`);
          }
          let rgba;
          if (typeof entry.rgbaBase64 === 'string') {
            rgba = Buffer.from(entry.rgbaBase64, 'base64');
          } else if (Array.isArray(entry.rgba)) {
            rgba = Buffer.from(entry.rgba);
          } else {
            throw httpError(400, `${label} page requires rgbaBase64 or rgba array.`);
          }
          if (rgba.length !== w * h * 4) {
            throw httpError(400, `${label} RGBA buffer length mismatch: expected ${w * h * 4}, got ${rgba.length}.`);
          }
          return { width: w, height: h, rgba };
        };
        const hasBuffers = Array.isArray(body.originalPages) || Array.isArray(body.taggedPages);
        if (!hasBuffers) {
          sendJson(res, 200, { ok: true, docId, evaluated: false, plan, advisoryOnly: true, complianceClaim: false });
          return;
        }
        const origRaw = Array.isArray(body.originalPages) ? body.originalPages.slice(0, 10) : [];
        const tagRaw = Array.isArray(body.taggedPages) ? body.taggedPages.slice(0, 10) : [];
        const originalPages = origRaw.map((p) => decodePage(p, 'originalPages'));
        const taggedPages = tagRaw.map((p) => decodePage(p, 'taggedPages'));
        const fidelity = VisualFidelity.evaluateDualOutputFidelity({
          originalPages,
          taggedPages,
          minSsim: body.minSsim,
          edgePx: body.edgePx,
          inkThreshold: body.inkThreshold,
          minInkRatio: body.minInkRatio,
        });
        sendJson(res, 200, { ok: true, docId, evaluated: true, plan, fidelity, advisoryOnly: true, complianceClaim: false });
        return;
      }

      if (pathname === '/api/validate-package' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        enforceProxyRbac(principal, pathname, method, body);
        const rawDir = body.packageDir != null && String(body.packageDir).trim() ? String(body.packageDir).trim() : '.';
        let targetDir;
        if (rawDir === '.') {
          targetDir = path.resolve(rootDir);
        } else {
          try {
            targetDir = Queue.resolveSafeChild(rootDir, rawDir).resolvedTarget;
          } catch (err) {
            throw httpError(400, `Invalid packageDir: ${err.message}`);
          }
        }
        const realRoot = fs.realpathSync(rootDir);
        if (!fs.existsSync(targetDir)) {
          throw httpError(400, `Package directory not found: ${rawDir}`);
        }
        let st;
        try {
          st = fs.lstatSync(targetDir);
        } catch (err) {
          throw httpError(400, `Unable to inspect packageDir: ${err.message}`);
        }
        if (st.isSymbolicLink() || !st.isDirectory() || !isInsideRealDir(realRoot, targetDir)) {
          throw httpError(400, `Rejected packageDir escaping queue root or non-directory: ${rawDir}`);
        }
        const report = ValidateShowcasePackage.validateShowcasePackage({ dir: targetDir });
        sendJson(res, 200, {
          ok: report.ok,
          packageDir: rawDir,
          dirName: report.dirName,
          blockers: report.blockers,
          warnings: report.warnings,
          checks: report.checks,
          summary: report.summary,
          advisoryOnly: true,
          complianceClaim: false,
        });
        return;
      }

      if (pathname === '/api/preflight-doc' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        enforceProxyRbac(principal, pathname, method, body);
        const docId = validateDocId(body.id || body.docId);
        const state = Queue.loadState(rootDir);
        const item = state.items.find((it) => it.id === docId);
        if (!item) { sendJson(res, 404, { ok: false, error: `Queue item not found: ${docId}` }); return; }
        const located = resolveDocHtmlForRead(rootDir, item);
        if (!located) { sendJson(res, 404, { ok: false, error: `No HTML found for ${docId}.` }); return; }

        let packageValidation = null;
        if (body.packageDir != null && String(body.packageDir).trim()) {
          const rawDir = String(body.packageDir).trim();
          let targetDir;
          if (rawDir === '.') {
            targetDir = path.resolve(rootDir);
          } else {
            try {
              targetDir = Queue.resolveSafeChild(rootDir, rawDir).resolvedTarget;
            } catch (err) {
              throw httpError(400, `Invalid packageDir: ${err.message}`);
            }
          }
          const realRoot = fs.realpathSync(rootDir);
          if (!fs.existsSync(targetDir)) {
            throw httpError(400, `Package directory not found: ${rawDir}`);
          }
          let st;
          try {
            st = fs.lstatSync(targetDir);
          } catch (err) {
            throw httpError(400, `Unable to inspect packageDir: ${err.message}`);
          }
          if (st.isSymbolicLink() || !st.isDirectory() || !isInsideRealDir(realRoot, targetDir)) {
            throw httpError(400, `Rejected packageDir escaping queue root or non-directory: ${rawDir}`);
          }
          const pkg = ValidateShowcasePackage.validateShowcasePackage({ dir: targetDir });
          packageValidation = {
            ok: pkg.ok,
            packageDir: rawDir,
            dirName: pkg.dirName,
            blockerCount: pkg.summary.blockerCount,
            warningCount: pkg.summary.warningCount,
            blockers: pkg.blockers,
            warnings: pkg.warnings,
            summary: pkg.summary,
          };
        }

        const html = readRegularFileBounded(located.absPath, MAX_READ_TEXT_BYTES, 'utf8');
        const result = runDocPreflight(html, { packageValidation });
        const rev = computeDocRevision(rootDir, item, getAuditTailHash());
        emitSse('preflight', { stage: 'preflight', docId, ok: result.ok, score: result.score });
        sendJson(res, 200, {
          ...result,
          docId,
          htmlRelPath: located.relPath,
          sourceKind: located.sourceKind,
          revision: rev,
        }, { ETag: `"${rev}"` });
        return;
      }

      if (pathname === '/api/evidence-binder' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        enforceProxyRbac(principal, pathname, method, body);

        let packageDirAbs = null;
        if (body.packageDir != null && String(body.packageDir).trim()) {
          const rawDir = String(body.packageDir).trim();
          let targetDir;
          if (rawDir === '.') {
            targetDir = path.resolve(rootDir);
          } else {
            try {
              targetDir = Queue.resolveSafeChild(rootDir, rawDir).resolvedTarget;
            } catch (err) {
              throw httpError(400, `Invalid packageDir: ${err.message}`);
            }
          }
          const realRoot = fs.realpathSync(rootDir);
          if (!fs.existsSync(targetDir)) {
            throw httpError(400, `Package directory not found: ${rawDir}`);
          }
          let st;
          try {
            st = fs.lstatSync(targetDir);
          } catch (err) {
            throw httpError(400, `Unable to inspect packageDir: ${err.message}`);
          }
          if (st.isSymbolicLink() || !st.isDirectory() || !isInsideRealDir(realRoot, targetDir)) {
            throw httpError(400, `Rejected packageDir escaping queue root or non-directory: ${rawDir}`);
          }
          packageDirAbs = targetDir;
        }

        const outRelHtml = 'exports/TITLE_II_EVIDENCE_BINDER.html';
        const outAbsHtml = Queue.resolveSafeChild(rootDir, outRelHtml).resolvedTarget;
        fs.mkdirSync(path.dirname(outAbsHtml), { recursive: true });
        const realRoot = fs.realpathSync(rootDir);
        if (!isInsideRealDir(realRoot, path.dirname(outAbsHtml))) {
          throw httpError(400, 'Rejected binder output path escaping queue root.');
        }

        const binder = EvidenceBinder.generateTitleIIEvidenceBinder({
          packageDir: packageDirAbs || undefined,
          queueDir: rootDir,
          orgName: body.orgName ? String(body.orgName).slice(0, 160) : undefined,
          contactEmail: body.contactEmail ? String(body.contactEmail).slice(0, 160) : undefined,
          outputPath: outAbsHtml,
        });
        const savedManifestRelPath = path.relative(rootDir, binder.manifestPath).replace(/\\/g, '/');
        emitSse('evidence-binder', { stage: 'evidence-binder', htmlRelPath: outRelHtml, manifestRelPath: savedManifestRelPath });
        sendJson(res, 200, {
          ok: true,
          savedHtmlRelPath: outRelHtml,
          savedManifestRelPath,
          html: binder.html,
          manifest: binder.manifest,
          advisoryOnly: true,
          complianceClaim: false,
        });
        return;
      }

      if (pathname === '/api/spot-check-trial' && method === 'POST') {
        requireCsrf(req);
        const body = await readJsonBody(req);
        const docId = String(body.docId || '').trim();
        if (!docId || !SAFE_DOC_ID_RE.test(docId)) throw httpError(400, 'Valid docId is required.');
        const reviewerId = principal ? principal.actorLabel : String(body.reviewerId || '').trim().slice(0, 120);
        if (!reviewerId) throw httpError(400, 'reviewerId is required.');
        const reviewerRole = String(body.reviewerRole || 'at_specialist').trim();
        if (!ALL_ROLES.includes(reviewerRole)) throw httpError(400, `Invalid reviewerRole "${reviewerRole}".`);
        const activeMinutes = Number(body.activeMinutes);
        if (!Number.isFinite(activeMinutes) || activeMinutes < 0) throw httpError(400, 'activeMinutes must be a finite number >= 0.');
        const segmentsReviewed = Math.max(0, Math.floor(Number(body.segmentsReviewed || 0)));
        const criticalErrors = Math.max(0, Math.floor(Number(body.criticalErrors || 0)));
        const minorEdits = Math.max(0, Math.floor(Number(body.minorEdits || 0)));
        const language = String(body.language || 'en').trim().slice(0, 24) || 'en';
        const atTested = String(body.atTested || 'unspecified AT').trim().slice(0, 160);
        const nowIso = body.nowIso || new Date().toISOString();
        const disclosure = `Spot-checked on ${nowIso.slice(0, 10)} by 1 reviewer (${reviewerRole}, ${atTested}) across ${segmentsReviewed} segment(s) [${language}]. Found ${criticalErrors} critical issue(s) and ${minorEdits} minor/terminology edit(s) — human verification remains mandatory before publication.`;

        const trial = {
          docId,
          tool: 'alloflow',
          reviewerId,
          reviewerRole,
          recordedAt: nowIso,
          activeMinutes: Number(activeMinutes.toFixed(2)),
          developerRescueRequired: Boolean(body.developerRescueRequired),
          atTested,
          language,
          segmentsReviewed,
          criticalErrors,
          minorEdits,
          rubric: normalizeRubric(body.rubric),
          issues: Array.isArray(body.issues) ? body.issues.slice(0, 100) : [],
          notes: String(body.notes || '').trim().slice(0, 2000),
          disclosure,
          complianceClaim: false,
        };

        const trialsPath = path.join(rootDir, 'time_trials.json');
        let store = { schema: 'alloflow.messy_pdf_benchmark.time_trials.v1', trials: [] };
        if (fs.existsSync(trialsPath)) {
          try {
            const parsed = JSON.parse(readRegularFileBounded(trialsPath, MAX_READ_TEXT_BYTES, 'utf8'), safeReviver);
            if (parsed && Array.isArray(parsed.trials)) store = parsed;
          } catch (_) {}
        }
        store.trials.push(trial);
        writeFileAtomic(trialsPath, JSON.stringify(store, null, 2) + '\n');

        appendAuditLog(rootDir, {
          ts: nowIso, docId, stage: 'spot_check', actor: reviewerId, role: reviewerRole,
          decision: 'SPOT_CHECK_RECORDED', prevGate: null, nextGate: null,
          contentSha256: sha256Text(JSON.stringify(trial)),
        });
        emitSse('spot_check', { docId, reviewerRole, totalTrials: store.trials.length });
        sendJson(res, 200, { ok: true, totalTrials: store.trials.length, trialsPath: 'time_trials.json', trial, disclosure });
        return;
      }

      sendJson(res, 404, { ok: false, error: `Not found: ${method} ${pathname}` });
    } catch (err) {
      const code = Number.isInteger(err && err.statusCode) ? err.statusCode : 500;
      sendJson(res, code, { ok: false, ...(err && err.code ? { code: err.code } : {}), error: err && err.message ? err.message : 'Internal server error.' });
    }
  }

  const server = http.createServer((req, res) => { handleRequest(req, res); });

  return {
    server,
    rootDir,
    host,
    port,
    csrfToken,
    emitSse,
    start() {
      return new Promise((resolve, reject) => {
        const onError = (err) => reject(err);
        server.once('error', onError);
        server.listen(port, host, () => {
          server.removeListener('error', onError);
          const addr = server.address();
          const actualPort = addr && typeof addr === 'object' ? addr.port : port;
          const displayHost = host.includes(':') ? `[${host}]` : host;
          resolve({ url: `http://${displayHost}:${actualPort}`, host, port: actualPort, rootDir, csrfToken });
        });
      });
    },
    close() {
      for (const client of sseClients) {
        clearInterval(client.timer);
        try { client.res.end(); } catch (_) {}
      }
      sseClients.clear();
      return new Promise((resolve) => {
        if (!server.listening) { resolve(); return; }
        server.close(() => resolve());
      });
    },
  };
}

function parseCliArgs(argv) {
  const opts = { rootDir: null, port: 4173, host: '127.0.0.1', help: false, fullPipeline: false, enableDecisionModel: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--full-pipeline') opts.fullPipeline = true;
    else if (arg === '--enable-decision-model') opts.enableDecisionModel = true;
    else if (arg === '--root' && argv[i + 1]) opts.rootDir = argv[++i];
    else if (arg === '--port' && argv[i + 1]) opts.port = Number(argv[++i]);
    else if (arg === '--host' && argv[i + 1]) opts.host = argv[++i];
    else throw new Error(`Unknown or incomplete argument: ${arg}`);
  }
  return opts;
}

if (require.main === module) {
  try {
    const args = parseCliArgs(process.argv.slice(2));
    if (args.help || !args.rootDir) {
      console.log([
        'AlloFlow Zero-Terminal Remediation Studio (localhost-only)',
        '',
        'Usage: node dev-tools/day2_review_server.cjs --root <dir> [--port 4173] [--host 127.0.0.1] [--full-pipeline] [--enable-decision-model]',
        '',
        Queue.ADVISORY_DISCLAIMER,
      ].join('\n'));
      process.exit(args.help ? 0 : 1);
    }
    const app = createReviewServer({
      rootDir: args.rootDir, port: args.port, host: args.host,
      fullPipeline: args.fullPipeline, liveChromiumPdf: args.fullPipeline, enableDecisionModel: args.enableDecisionModel,
    });
    app.start().then((info) => {
      console.log(`AlloFlow Remediation Studio listening at ${info.url}/ (root: ${info.rootDir})`);
      console.log(`Spot-Check Runner: ${info.url}/spot-check`);
      const shutdown = () => { app.close().then(() => process.exit(0)); };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    }).catch((err) => {
      console.error(`Failed to start server: ${err.message}`);
      process.exit(1);
    });
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

module.exports = {
  createReviewServer,
  runDocPreflight,
  scanHtmlImgTags,
  replaceImgAltInHtml,
  analyzeDocHtmlHotspots,
  parseCliArgs,
  REVIEWER_ROLES,
  RUBRIC_KEYS,
  validateUploadBuffer,
  parseMultipartFormData,
};
