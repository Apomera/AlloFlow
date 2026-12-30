#!/usr/bin/env node
'use strict';

/**
 * Reusable zero-dependency hygiene & integrity auditor for AlloFlow review_kits/.
 * Safe on Windows: skips symlinks/NTFS junctions via lstatSync.
 *
 * Usage:
 *   node dev-tools/audit_review_kits.cjs [--json] [--markdown] [--kit <name>] [--fix-checksums <name>]
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const REPO_ROOT = path.resolve(__dirname, '..');
const KITS_ROOT = path.join(REPO_ROOT, 'review_kits');
const { normalizeValidationSummary } = require(path.join(REPO_ROOT, 'desktop', 'mcp', 'remediation_compliance_exports.cjs'));

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, 'r');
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

function verifyDocJsonDigests(docFolder, relJsonPath, rawJson) {
  const mismatches = [];
  if (!rawJson || typeof rawJson !== 'object') return mismatches;
  let folderFiles;
  try {
    folderFiles = fs.readdirSync(docFolder);
  } catch (_) {
    return mismatches;
  }
  const HEX64 = /^[a-f0-9]{64}$/i;
  const resolveLocal = (fileName) => {
    if (typeof fileName !== 'string' || !fileName.trim()) return null;
    const base = path.resolve(docFolder);
    const full = path.resolve(docFolder, fileName);
    const relCheck = path.relative(base, full);
    if (!relCheck || relCheck.startsWith('..') || path.isAbsolute(relCheck)) return null;
    try {
      const st = fs.lstatSync(full);
      if (st.isSymbolicLink() || !st.isFile()) return null;
      return { full, bytes: st.size };
    } catch (_) {
      return null;
    }
  };
  const checkFileDigest = (candName, shaField, recordedSha, bytesField, recordedBytes) => {
    if (!candName) return;
    const info = resolveLocal(candName);
    if (!info) return;
    if (typeof recordedSha === 'string' && HEX64.test(recordedSha) && sha256File(info.full) !== recordedSha.toLowerCase()) {
      mismatches.push(`${relJsonPath}:${shaField}`);
    }
    if (typeof recordedBytes === 'number' && Number.isFinite(recordedBytes) && info.bytes !== recordedBytes) {
      mismatches.push(`${relJsonPath}:${bytesField}`);
    }
  };

  const htmlCand = folderFiles.find((f) => /^0[13]_.*(?:ACCESSIBLE|REMEDIATED).*\.html$/i.test(f));
  const pdfCand = folderFiles.find((f) => /^02_.*\.pdf$/i.test(f));
  const origCand = folderFiles.find((f) => /^0[01]_ORIGINAL.*\.(?:pdf|docx|pptx|xlsx|html?)$/i.test(f));

  // 1. Nested sourceFidelity.{htmlSha256, pdfSha256}
  const sf = rawJson.sourceFidelity;
  if (sf && typeof sf === 'object') {
    checkFileDigest(htmlCand, 'htmlSha256', sf.htmlSha256 || sf.accessibleHtmlSha256, null, null);
    checkFileDigest(pdfCand, 'pdfSha256', sf.pdfSha256 || sf.taggedPdfSha256, null, null);
  }

  // 2. Top-level remediated HTML / PDF / source digests & byte counts
  checkFileDigest(htmlCand, 'remediatedHtmlSha256', rawJson.remediatedHtmlSha256, 'remediatedHtmlBytes', rawJson.remediatedHtmlBytes);
  checkFileDigest(pdfCand, 'remediatedPdfSha256', rawJson.remediatedPdfSha256, 'remediatedPdfBytes', rawJson.remediatedPdfBytes);
  checkFileDigest(origCand, 'sourceSha256', rawJson.sourceSha256, 'sourceBytes', rawJson.sourceBytes);
  if (rawJson.source && typeof rawJson.source === 'object') {
    checkFileDigest(origCand, 'source.sha256', rawJson.source.sha256, 'source.bytes', rawJson.source.bytes);
  }

  // 3. altFormats.*.{file, sha256, bytes}
  if (rawJson.altFormats && typeof rawJson.altFormats === 'object') {
    for (const [fmtKey, entry] of Object.entries(rawJson.altFormats)) {
      if (!entry || typeof entry !== 'object' || typeof entry.file !== 'string' || !entry.file.trim()) continue;
      const info = resolveLocal(entry.file);
      if (!info) {
        mismatches.push(`${relJsonPath}:altFormats.${fmtKey}.file(missing:${entry.file})`);
        continue;
      }
      if (typeof entry.sha256 === 'string' && HEX64.test(entry.sha256) && sha256File(info.full) !== entry.sha256.toLowerCase()) {
        mismatches.push(`${relJsonPath}:altFormats.${fmtKey}.sha256`);
      }
      if (typeof entry.bytes === 'number' && Number.isFinite(entry.bytes) && info.bytes !== entry.bytes) {
        mismatches.push(`${relJsonPath}:altFormats.${fmtKey}.bytes`);
      }
    }
  }
  return mismatches;
}

function safeWalk(dir, cb, depth = 0) {
  if (depth > 8) return;
  let ents;
  try {
    ents = fs.readdirSync(dir, { withFileTypes: true });
  } catch (_) {
    return;
  }
  ents.sort((a, b) => a.name.localeCompare(b.name));
  for (const ent of ents) {
    if (ent.isSymbolicLink()) continue;
    const full = path.join(dir, ent.name);
    let st;
    try {
      st = fs.lstatSync(full);
    } catch (_) {
      continue;
    }
    if (st.isSymbolicLink()) continue;
    cb(full, ent, st, depth);
    if (st.isDirectory()) safeWalk(full, cb, depth + 1);
  }
}

function atomicWriteFile(filePath, content) {
  const tmp = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, filePath);
}

function fixChecksums(kitName) {
  const kitDir = path.join(KITS_ROOT, path.basename(kitName));
  if (!fs.existsSync(kitDir) || fs.lstatSync(kitDir).isSymbolicLink() || !fs.lstatSync(kitDir).isDirectory()) {
    throw new Error(`Invalid kit directory: ${kitName}`);
  }
  const files = [];
  safeWalk(kitDir, (full, ent, st) => {
    if (st.isFile() && ent.name !== 'SHA256SUMS.txt' && !/\.tmp-\d+-\d+$/.test(ent.name)) {
      files.push(full);
    }
  });
  const lines = files.map((f) => `${sha256File(f)}  ${path.relative(kitDir, f).replace(/\\/g, '/')}`);
  const outPath = path.join(kitDir, 'SHA256SUMS.txt');
  atomicWriteFile(outPath, `${lines.join('\n')}\n`);
  return { kit: path.basename(kitDir), checksumsWritten: lines.length, path: outPath };
}

function stripScriptsAndStyles(html) {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
}

function checkHtmlLinksAndAnchors(htmlPath, opts = {}) {
  const raw = fs.readFileSync(htmlPath, 'utf8');
  const html = stripScriptsAndStyles(raw);
  let checked = 0;
  const broken = [];
  const brokenAnchors = [];
  const ids = new Set();
  for (const im of html.matchAll(/\b(?:id|name)\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const v = (im[1] ?? im[2] ?? '').trim();
    if (v) ids.add(v);
  }
  for (const m of html.matchAll(/\b(?:href|src)\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const ref = (m[1] ?? m[2] ?? '').trim();
    if (!ref || ref === '#') continue;
    if (ref.startsWith('#')) {
      const targetId = ref.slice(1).trim();
      if (targetId && !ids.has(targetId)) brokenAnchors.push(ref);
      continue;
    }
    if (/^(?:https?:|mailto:|tel:|sms:|data:|javascript:|blob:)/i.test(ref)) continue;
    const clean = ref.split('#')[0].split('?')[0];
    if (!clean) continue;
    let decoded = clean;
    try {
      decoded = decodeURIComponent(clean);
    } catch (_) {
      broken.push(ref);
      checked++;
      continue;
    }
    checked++;
    const resolved = path.resolve(path.dirname(htmlPath), decoded);
    if (!fs.existsSync(resolved)) broken.push(ref);
  }
  return { checked, broken, brokenAnchors: opts.checkAnchors ? [...new Set(brokenAnchors)] : [] };
}

function checkHubHtmlLinks(kitDir, htmlPath) {
  const res = checkHtmlLinksAndAnchors(htmlPath, { checkAnchors: false });
  return { checked: res.checked, broken: res.broken };
}

function scanHtmlDeepQuality(relPath, htmlRaw, opts = {}) {
  const stripped = stripScriptsAndStyles(htmlRaw);
  const findings = {
    mathParseErrors: 0,
    doubleEscapedEntities: 0,
    puaGlyphs: 0,
    barePageHeadings: 0,
    emptyBeforeAfterTranscript: false,
    reportUncaptionedTables: 0,
    hubPdfUaLabelMismatches: 0,
    sandboxedPdfIframe: false,
    cspInlineScriptHashMismatches: 0,
    stubbedFigureDescriptions: 0,
    missingSkipLink: false,
    duplicateAmbiguousLinkTexts: 0,
  };

  // 1. Temml / KaTeX / MathJax / merror / ParseError
  const mathErrTags = stripped.match(/class\s*=\s*(?:"[^"]*\b(?:temml-error|katex-error|mjx-merror)\b[^"]*"|'[^']*\b(?:temml-error|katex-error|mjx-merror)\b[^']*')|<merror\b/gi);
  const parseErrTxt = stripped.match(/\bParseError\s*(?::|colon\b)/gi);
  findings.mathParseErrors = (mathErrTags ? mathErrTags.length : 0) + (parseErrTxt ? parseErrTxt.length : 0);

  // 2. Double-escaped HTML entities in visible text or aria-label/alt/title attributes
  const doubleEsc = stripped.match(/&amp;(?:amp|lt|gt|quot|nbsp|ndash|mdash|ldquo|rdquo|lsquo|rsquo|#\d+|#x[0-9a-f]+);|&amp;[a-z]{1,6}(?=["'])/gi);
  findings.doubleEscapedEntities = doubleEsc ? doubleEsc.length : 0;

  // 3. Private Use Area glyphs in visible text
  const textOnly = stripped.replace(/<[^>]+>/g, ' ');
  const pua = textOnly.match(/[\uE000-\uF8FF]/g);
  findings.puaGlyphs = pua ? pua.length : 0;

  // 4. Bare "Page N" headings
  const barePageH = stripped.match(/<h[2-6]\b[^>]*>\s*Page\s+\d+\s*<\/h[2-6]>/gi);
  findings.barePageHeadings = barePageH ? barePageH.length : 0;

  // 5. Empty Before/After screen-reader transcript
  if (/BEFORE_AFTER_TRANSCRIPT\.html$/i.test(relPath)) {
    const m = stripped.match(/<ul\b[^>]*\bid\s*=\s*"after-transcript"[^>]*>([\s\S]*?)<\/ul>/i);
    if (m && !/<li\b/i.test(m[1])) findings.emptyBeforeAfterTranscript = true;
  }

  // 6. Uncaptioned tables inside Accessibility / Validation Report HTMLs
  if (/(?:ACCESSIBILITY_(?:CHECK_)?REPORT|VALIDATION_SUMMARY)[^/]*\.html$/i.test(relPath)) {
    const tables = stripped.match(/<table\b[\s\S]*?<\/table>/gi) || [];
    for (const tbl of tables) {
      const openTag = (tbl.match(/^<table\b[^>]*>/i) || [''])[0];
      const hasAria = /\baria-label(?:ledby)?\s*=\s*(?:"[^"]+"|'[^']+')/i.test(openTag);
      const hasCap = /<caption\b[^>]*>[\s\S]*?\S[\s\S]*?<\/caption>/i.test(tbl);
      if (!hasAria && !hasCap) findings.reportUncaptionedTables += 1;
    }
  }

  // 7. Hub link PDF/UA-1 vs PDF/UA-2 label mismatch
  if (opts.isRootHub) {
    for (const lm of stripped.matchAll(/<a\b[^>]*\bhref\s*=\s*"([^"]+\.pdf)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      const href = lm[1];
      const label = lm[2].replace(/<[^>]+>/g, ' ').trim();
      if (/UA1\.pdf$/i.test(href) && /\bPDF\/UA-2\b/i.test(label) && !/\bPDF\/UA-1\b/i.test(label)) {
        findings.hubPdfUaLabelMismatches += 1;
      } else if (/UA2\.pdf$/i.test(href) && /\bPDF\/UA-1\b/i.test(label) && !/\bPDF\/UA-2\b/i.test(label)) {
        findings.hubPdfUaLabelMismatches += 1;
      }
    }
  }

  // 8. Sandboxed PDF iframe in BEFORE_AFTER_DEMO.html
  if (/^BEFORE_AFTER_DEMO\.html$/i.test(path.basename(relPath))) {
    const hasIframeSandbox = /<iframe\b[^>]*\bid\s*=\s*"(?:leftFrame|rightFrame)"[^>]*\bsandbox\s*=/i.test(htmlRaw);
    const dynamicallyUnsandboxesPdf = /removeAttribute\(\s*['"]sandbox['"]\s*\)|\.sandbox\s*=\s*['"]['"]/i.test(htmlRaw);
    if (hasIframeSandbox && !dynamicallyUnsandboxesPdf) {
      findings.sandboxedPdfIframe = true;
    }
  }

  // 9. Inline <script> CSP 'sha256-...' hash parity (on hubs, LP18, and any HTML with strict CSP script-src)
  const cspM = String(htmlRaw || '').match(/<meta\b[^>]*http-equiv\s*=\s*["']?Content-Security-Policy["']?[^>]*content\s*=\s*"([^"]+)"/i)
    || String(htmlRaw || '').match(/<meta\b[^>]*content\s*=\s*"([^"]+)"[^>]*http-equiv\s*=\s*["']?Content-Security-Policy["']?/i);
  if (cspM) {
    const directives = cspM[1].split(';').map((s) => s.trim()).filter(Boolean);
    const scriptDir = directives.find((d) => /^script-src\b/i.test(d)) || directives.find((d) => /^default-src\b/i.test(d)) || '';
    if (scriptDir && !/'unsafe-inline'/i.test(scriptDir)) {
      const allowedHashes = new Set();
      for (const hm of scriptDir.matchAll(/'sha256-([A-Za-z0-9+/=]+)'/gi)) allowedHashes.add(hm[1]);
      if (allowedHashes.size > 0 || /'none'/i.test(scriptDir)) {
        for (const sm of String(htmlRaw || '').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
          const attrs = sm[1] || '';
          const body = sm[2] || '';
          if (/\bsrc\s*=/i.test(attrs)) continue;
          if (/\btype\s*=\s*["']?application\/(?:ld\+)?json\b/i.test(attrs)) continue;
          if (!body.trim()) continue;
          const actual = crypto.createHash('sha256').update(body, 'utf8').digest('base64');
          if (!allowedHashes.has(actual)) findings.cspInlineScriptHashMismatches += 1;
        }
      }
    }
  }

  // 10. Stubbed figure descriptions ("[Diagram: ... see original PDF]" or "Draft visual N from source page")
  const stubDiagram = stripped.match(/\[Diagram\s*:[^\]]*see\s+original\s+pdf[^\]]*\]|Draft\s+visual\s+\d+\s+(?:extracted\s+)?from\s+source\s+page\s+\d+/gi);
  findings.stubbedFigureDescriptions = stubDiagram ? stubDiagram.length : 0;

  // 11. Missing skip-link when <header>/<nav> precedes <main> in a document
  const bodyIdx = stripped.search(/<body\b/i);
  const mainIdx = stripped.search(/<main\b/i);
  if (bodyIdx >= 0 && mainIdx > bodyIdx) {
    const beforeMain = stripped.slice(bodyIdx, mainIdx);
    const hasSkip = /<a\b[^>]*href\s*=\s*["']#[^"']+["'][^>]*(?:class\s*=\s*["'][^"']*skip-link[^"']*["']|>)[\s\S]*?(?:skip|saltar|تخطي|aller\s+au\s+contenu)/i.test(beforeMain)
      || /<a\b[^>]*class\s*=\s*["'][^"']*skip-link[^"']*["'][^>]*href\s*=\s*["']#[^"']+["']/i.test(beforeMain);
    if (!hasSkip && /<(?:header|nav)\b/i.test(beforeMain)) {
      findings.missingSkipLink = true;
    }
  }

  // 12. Duplicate ambiguous external link texts (identical label pointing to >1 different http(s) URLs)
  if (!opts.isRootHub) {
    const labelToUrls = new Map();
    for (const am of stripped.matchAll(/<a\b[^>]*\bhref\s*=\s*["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      const href = am[1].trim().replace(/\/+$/, '');
      const txt = am[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
      if (!txt || txt.length < 3) continue;
      if (!labelToUrls.has(txt)) labelToUrls.set(txt, new Set());
      labelToUrls.get(txt).add(href);
    }
    for (const urls of labelToUrls.values()) {
      if (urls.size > 1) findings.duplicateAmbiguousLinkTexts += 1;
    }
  }

  return findings;
}

// A recorded failure count is evidence that a check ran, even when the draft failed.
// Keep the baseline and human decisions independent of the automated result.
function classifyValidation(raw) {
  const norm = normalizeValidationSummary(raw);
  const result = raw?.remediated;
  const after = raw?.after;
  const facts = raw?.sourceFidelity;
  const baseline = raw?.status === 'baseline_audited_pending_remediation' && norm.before.failedChecks !== null;
  // Older kits put the mobile, QA and validator details in different places.
  // An explicit failure in any recorded output must survive normalization.
  const zeroOrAbsent = value => value == null || value === 0 || value === '0' ||
    (Array.isArray(value) && value.length === 0);
  const validators = [result, result?.verapdf, result?.veraPdf, after, after?.verapdf, after?.veraPdf,
    raw?.verapdfUa2?.after, raw?.verapdfPdfUa2?.after, raw?.verapdfUa1?.after, result?.wt1a];
  const axe = [result?.axe, result?.axe320, after?.axe, after?.axeMobile, raw?.axeMobile320,
    raw?.axeDesktop, raw?.axeCoreWcag22Aa320px, raw?.axeCore, raw?.axeCoreWcag22Aa, raw?.axeCoreWcag22AA]
    .flatMap(a => [a, a?.desktop, a?.mobile320, ...Object.values(a?.byViewport || {})]);
  const otherFailures = [
    raw?.overflow320Px, raw?.overflow320px, after?.mobileOverflowPx,
    raw?.axeCoreWcag22AA?.mobile320OverflowPx, raw?.axeCoreWcag22AA?.mobile320Violations,
    result?.stage1Qa?.failCount, result?.stage2Speech?.failCount, after?.stage1Fails, after?.stage2Fails,
    raw?.stage1Qa?.failCount, raw?.stage2SpeechDryRun?.failCount, raw?.comprehensiveQa?.stage1Fails,
    raw?.comprehensiveQa?.stage1FailCount, raw?.comprehensiveQa?.stage2FailCount,
  ];
  const clean = !baseline && norm.verified && norm.before.failedChecks !== null && norm.after.passedChecks > 0
    && validators.every(v => v?.compliant !== false && v?.isCompliant !== false &&
      zeroOrAbsent(v?.failedChecks) && zeroOrAbsent(v?.failedRules))
    && axe.every(a => zeroOrAbsent(a?.violations) && zeroOrAbsent(a?.overflowPx) && zeroOrAbsent(a?.overflow))
    && otherFailures.every(zeroOrAbsent)
    && (facts == null || (facts.htmlMatched === true && facts.pdfMatched === true));
  return { baseline, clean, humanReviewed: norm.humanReviewed };
}

function auditReviewKits(opts = {}) {
  const filterKit = opts.kit ? path.basename(opts.kit) : null;
  if (!fs.existsSync(KITS_ROOT)) throw new Error('review_kits/ directory not found');
  const kitNames = fs.readdirSync(KITS_ROOT)
    .filter((name) => {
      if (filterKit && name !== filterKit) return false;
      const p = path.join(KITS_ROOT, name);
      try {
        const st = fs.lstatSync(p);
        return st.isDirectory() && !st.isSymbolicLink();
      } catch (_) {
        return false;
      }
    })
    .sort();

  const origPdfBySha = new Map();
  const docFolderByName = new Map();
  const kits = [];
  let totalBytes = 0;
  let totalMp3Bytes = 0;
  let totalValJsons = 0;
  let totalValNormalizedClean = 0;
  let totalValBaselineAudited = 0;
  let totalValIncompleteOrFailed = 0;
  let totalBrokenLinks = 0;

  for (const kitName of kitNames) {
    const kitDir = path.join(KITS_ROOT, kitName);
    let bytes = 0;
    let mp3Bytes = 0;
    let fileCount = 0;
    let valCount = 0;
    let valClean = 0;
    let valHumanReviewed = 0;
    let valBaselineAudited = 0;
    let valIncompleteOrFailed = 0;
    let valParseErrors = 0;
    let valNeedsHumanAttention = 0;
    let altReportJsons = 0;
    let docDirs = 0;
    let missingSummaries = 0;
    let missingAnyReportJson = 0;
    const sourceFidelityShaMismatches = [];
    const kitOwnFiles = new Set();
    const deepQa = {
      mathParseErrorFiles: 0,
      mathParseErrorCount: 0,
      brokenInternalAnchorFiles: 0,
      nestedBrokenRelLinksCount: 0,
      doubleEscapedEntityFiles: 0,
      puaGlyphFiles: 0,
      barePageHeadingFiles: 0,
      emptyBeforeAfterTranscripts: 0,
      reportUncaptionedTableFiles: 0,
      hubPdfUaLabelMismatches: 0,
      sandboxedPdfIframe: false,
      staleShowcaseData: false,
      cspInlineScriptHashMismatchFiles: 0,
      stubbedFigureDescriptionFiles: 0,
      missingSkipLinkFiles: 0,
      duplicateAmbiguousLinkTextFiles: 0,
      samples: [],
    };
    const addSample = (msg) => {
      if (deepQa.samples.length < 25) deepQa.samples.push(msg);
    };
    const remDir = path.join(kitDir, 'remediated_documents');

    if (fs.existsSync(remDir) && !fs.lstatSync(remDir).isSymbolicLink() && fs.lstatSync(remDir).isDirectory()) {
      const subs = fs.readdirSync(remDir).filter((s) => {
        const sp = path.join(remDir, s);
        const st = fs.lstatSync(sp);
        return st.isDirectory() && !st.isSymbolicLink();
      }).sort();
      docDirs = subs.length;
      for (const s of subs) {
        if (!docFolderByName.has(s)) docFolderByName.set(s, []);
        docFolderByName.get(s).push(kitName);
        const hasSummary = fs.existsSync(path.join(remDir, s, '03_VALIDATION_SUMMARY.json'));
        const hasAltReport = fs.existsSync(path.join(remDir, s, '03_ACCESSIBILITY_REPORT.json'));
        if (!hasSummary) missingSummaries++;
        if (!hasSummary && !hasAltReport) missingAnyReportJson++;
      }
    }

    safeWalk(kitDir, (full, ent, st) => {
      if (!st.isFile()) return;
      fileCount++;
      bytes += st.size;
      const rel = path.relative(kitDir, full).replace(/\\/g, '/');
      if (ent.name !== 'SHA256SUMS.txt' && !/\.tmp-\d+-\d+$/.test(ent.name)) {
        kitOwnFiles.add(rel);
      }
      if (/\.mp3$/i.test(ent.name)) mp3Bytes += st.size;
      if (/^0[01]_original.*\.pdf$/i.test(ent.name)) {
        const sha = sha256File(full);
        if (!origPdfBySha.has(sha)) origPdfBySha.set(sha, []);
        origPdfBySha.get(sha).push(`${kitName}/${path.relative(kitDir, path.dirname(full)).replace(/\\/g, '/')}`);
      }
      if (/\.html?$/i.test(ent.name) && st.size <= 10 * 1024 * 1024) {
        try {
          const rawHtml = fs.readFileSync(full, 'utf8');
          const isRootHub = !rel.includes('/');
          const dq = scanHtmlDeepQuality(rel, rawHtml, { isRootHub });
          if (dq.mathParseErrors > 0) {
            deepQa.mathParseErrorFiles += 1;
            deepQa.mathParseErrorCount += dq.mathParseErrors;
            addSample(`math_parse_error(${dq.mathParseErrors}): ${rel}`);
          }
          if (dq.doubleEscapedEntities > 0) {
            deepQa.doubleEscapedEntityFiles += 1;
            addSample(`double_escaped_entities(${dq.doubleEscapedEntities}): ${rel}`);
          }
          if (dq.puaGlyphs > 0) {
            deepQa.puaGlyphFiles += 1;
            addSample(`pua_glyphs(${dq.puaGlyphs}): ${rel}`);
          }
          if (dq.barePageHeadings > 0) {
            deepQa.barePageHeadingFiles += 1;
            addSample(`bare_page_headings(${dq.barePageHeadings}): ${rel}`);
          }
          if (dq.emptyBeforeAfterTranscript) {
            deepQa.emptyBeforeAfterTranscripts += 1;
            addSample(`empty_before_after_transcript: ${rel}`);
          }
          if (dq.reportUncaptionedTables > 0) {
            deepQa.reportUncaptionedTableFiles += 1;
            addSample(`report_uncaptioned_tables(${dq.reportUncaptionedTables}): ${rel}`);
          }
          if (dq.hubPdfUaLabelMismatches > 0) {
            deepQa.hubPdfUaLabelMismatches += dq.hubPdfUaLabelMismatches;
            addSample(`hub_pdfua_label_mismatch(${dq.hubPdfUaLabelMismatches}): ${rel}`);
          }
          if (dq.sandboxedPdfIframe) {
            deepQa.sandboxedPdfIframe = true;
            addSample(`sandboxed_pdf_iframe: ${rel}`);
          }
          if (dq.cspInlineScriptHashMismatches > 0) {
            deepQa.cspInlineScriptHashMismatchFiles += 1;
            addSample(`csp_inline_script_hash_mismatch(${dq.cspInlineScriptHashMismatches}): ${rel}`);
          }
          if (dq.stubbedFigureDescriptions > 0) {
            deepQa.stubbedFigureDescriptionFiles += 1;
            addSample(`stubbed_figure_descriptions(${dq.stubbedFigureDescriptions}): ${rel}`);
          }
          if (dq.missingSkipLink) {
            deepQa.missingSkipLinkFiles += 1;
            addSample(`missing_skip_link: ${rel}`);
          }
          if (dq.duplicateAmbiguousLinkTexts > 0) {
            deepQa.duplicateAmbiguousLinkTextFiles += 1;
            addSample(`duplicate_ambiguous_link_texts(${dq.duplicateAmbiguousLinkTexts}): ${rel}`);
          }
          const linkRes = checkHtmlLinksAndAnchors(full, { checkAnchors: true });
          if (linkRes.brokenAnchors.length > 0) {
            deepQa.brokenInternalAnchorFiles += 1;
            addSample(`broken_anchors(${linkRes.brokenAnchors.slice(0, 3).join(',')}): ${rel}`);
          }
          if (!isRootHub && linkRes.broken.length > 0) {
            deepQa.nestedBrokenRelLinksCount += linkRes.broken.length;
            addSample(`nested_broken_link(${linkRes.broken[0]}): ${rel}`);
          }
        } catch (_) {}
      }
      if (ent.name === '03_ACCESSIBILITY_REPORT.json') {
        altReportJsons++;
        try {
          const rawAlt = JSON.parse(fs.readFileSync(full, 'utf8'), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
          if (rawAlt?.sourceCoverage?.reviewRequired === true || rawAlt?.status === 'UNSIGNED_DRAFT_HELD_FOR_HUMAN_REVIEW') {
            valNeedsHumanAttention++;
          }
          for (const m of verifyDocJsonDigests(path.dirname(full), rel, rawAlt)) {
            sourceFidelityShaMismatches.push(m);
          }
        } catch (_) {}
      }
      if (ent.name === '03_VALIDATION_SUMMARY.json') {
        valCount++;
        try {
          const raw = JSON.parse(fs.readFileSync(full, 'utf8'), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
          const status = classifyValidation(raw);
          if (status.humanReviewed) valHumanReviewed++;
          if (raw?.status === 'UNSIGNED_DRAFT_HELD_FOR_HUMAN_REVIEW' || raw?.sourceCoverage?.reviewRequired === true || raw?.fidelityHold === true) {
            valNeedsHumanAttention++;
          }
          // Verify sourceFidelity, top-level remediated/source, and altFormats SHA-256/byte digests against disk
          for (const m of verifyDocJsonDigests(path.dirname(full), rel, raw)) {
            sourceFidelityShaMismatches.push(m);
          }
          if (status.clean) {
            valClean++;
          } else if (status.baseline) {
            valBaselineAudited++;
          } else {
            valIncompleteOrFailed++;
          }
        } catch (_) {
          valParseErrors++;
          valIncompleteOrFailed++;
        }
      }
    });

    // Check BEFORE_AFTER_DEMO.html embedded #showcase-data freshness vs showcase_summary.json
    const summaryJsonPath = path.join(kitDir, 'showcase_summary.json');
    const demoHtmlPath = path.join(kitDir, 'BEFORE_AFTER_DEMO.html');
    if (fs.existsSync(summaryJsonPath) && fs.existsSync(demoHtmlPath)
        && !fs.lstatSync(summaryJsonPath).isSymbolicLink() && !fs.lstatSync(demoHtmlPath).isSymbolicLink()) {
      try {
        const diskSummary = JSON.parse(fs.readFileSync(summaryJsonPath, 'utf8'));
        const demoRaw = fs.readFileSync(demoHtmlPath, 'utf8');
        const dm = demoRaw.match(/<script\b[^>]*\bid\s*=\s*"showcase-data"[^>]*>([\s\S]*?)<\/script>/i);
        if (dm) {
          const emb = JSON.parse(dm[1].trim());
          if ((diskSummary.generatedAt && emb.generatedAt && diskSummary.generatedAt !== emb.generatedAt)
              || diskSummary.totalDocs !== emb.totalDocs
              || diskSummary.verifiedAfterCount !== emb.verifiedAfterCount) {
            deepQa.staleShowcaseData = true;
            addSample(`stale_showcase_data: BEFORE_AFTER_DEMO.html (${emb.generatedAt || emb.verifiedAfterCount}) != showcase_summary.json (${diskSummary.generatedAt || diskSummary.verifiedAfterCount})`);
          }
        }
      } catch (_) {}
    }

    totalBytes += bytes;
    totalMp3Bytes += mp3Bytes;
    totalValJsons += valCount;
    totalValNormalizedClean += valClean;
    totalValBaselineAudited += valBaselineAudited;
    totalValIncompleteOrFailed += valIncompleteOrFailed;

    // Hub parity & link audit (top-level HTML files in kitDir)
    const startPath = path.join(kitDir, '00_START_HERE.html');
    const indexPath = path.join(kitDir, 'index.html');
    const hasStart = fs.existsSync(startPath) && !fs.lstatSync(startPath).isSymbolicLink();
    const hasIndex = fs.existsSync(indexPath) && !fs.lstatSync(indexPath).isSymbolicLink();
    const hubParity = hasStart && hasIndex ? fs.readFileSync(startPath).equals(fs.readFileSync(indexPath)) : false;
    const primaryHubText = hasStart ? fs.readFileSync(startPath, 'utf8') : (hasIndex ? fs.readFileSync(indexPath, 'utf8') : '');
    const hasSort = /id="(?:doc-sort|sortFilter)"/.test(primaryHubText);
    const hasReset = /id="(?:reset-filters-btn|resetFilter)"/.test(primaryHubText);
    const hasEmptyState = /id="(?:empty-state-row|emptyRow)"/.test(primaryHubText);
    const hasSearchShortcut = /ev\.key !== '\/'/.test(primaryHubText);
    let linksChecked = 0;
    const brokenLinks = [];
    for (const f of fs.readdirSync(kitDir).filter((n) => /\.html$/i.test(n)).sort()) {
      const hp = path.join(kitDir, f);
      if (fs.lstatSync(hp).isSymbolicLink()) continue;
      const res = checkHubHtmlLinks(kitDir, hp);
      linksChecked += res.checked;
      for (const b of res.broken) brokenLinks.push(`${f}:${b}`);
    }
    totalBrokenLinks += brokenLinks.length;

    // SHA256SUMS.txt audit (verifies integrity, completeness against kit disk files, and flags ../ escapes)
    const shaPath = path.join(kitDir, 'SHA256SUMS.txt');
    let shaStatus = {
      present: false, lines: 0, ok: 0, bad: 0, missing: 0,
      ownFilesTotal: kitOwnFiles.size, ownFilesHashed: 0, unlisted: kitOwnFiles.size,
      externalRefs: 0, complete: false,
    };
    if (fs.existsSync(shaPath) && !fs.lstatSync(shaPath).isSymbolicLink()) {
      const lines = fs.readFileSync(shaPath, 'utf8').split(/\r?\n/).filter(Boolean);
      let ok = 0;
      let bad = 0;
      let missing = 0;
      let externalRefs = 0;
      const hashedOwn = new Set();
      const externalSamples = [];
      for (const line of lines) {
        const m = line.match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
        if (!m) continue;
        const rawRel = m[2].trim();
        const target = path.resolve(kitDir, rawRel);
        const relToKit = path.relative(kitDir, target).replace(/\\/g, '/');
        const isExternal = relToKit.startsWith('..') || path.isAbsolute(relToKit);
        if (isExternal) {
          externalRefs++;
          if (externalSamples.length < 5) externalSamples.push(rawRel);
        } else {
          hashedOwn.add(relToKit);
        }
        if (!fs.existsSync(target) || fs.lstatSync(target).isSymbolicLink()) {
          missing++;
          continue;
        }
        if (sha256File(target) === m[1].toLowerCase()) ok++;
        else bad++;
      }
      const unlistedFiles = [...kitOwnFiles].filter((f) => !hashedOwn.has(f)).sort();
      shaStatus = {
        present: true,
        lines: lines.length,
        ok,
        bad,
        missing,
        ownFilesTotal: kitOwnFiles.size,
        ownFilesHashed: hashedOwn.size,
        unlisted: unlistedFiles.length,
        externalRefs,
        complete: bad === 0 && missing === 0 && unlistedFiles.length === 0 && externalRefs === 0 && ok === kitOwnFiles.size,
        ...(unlistedFiles.length ? { unlistedSamples: unlistedFiles.slice(0, 10) } : {}),
        ...(externalSamples.length ? { externalSamples } : {}),
      };
    }

    kits.push({
      kit: kitName,
      mb: +(bytes / 1048576).toFixed(2),
      mp3Mb: +(mp3Bytes / 1048576).toFixed(2),
      files: fileCount,
      docDirs,
      valJsons: valCount,
      valNormalizedClean: valClean,
      valHumanReviewed,
      valBaselineAudited,
      valIncompleteOrFailed,
      valParseErrors,
      valNeedsHumanAttention,
      altReportJsons,
      missingSummaries,
      missingAnyReportJson,
      sourceFidelityShaMismatchCount: sourceFidelityShaMismatches.length,
      ...(sourceFidelityShaMismatches.length ? { sourceFidelityShaMismatches: sourceFidelityShaMismatches.slice(0, 10) } : {}),
      hubParity,
      hasSort,
      hasReset,
      hasEmptyState,
      hasSearchShortcut,
      linksChecked,
      brokenLinksCount: brokenLinks.length,
      ...(brokenLinks.length ? { brokenLinks: brokenLinks.slice(0, 10) } : {}),
      sha256Sums: shaStatus,
      deepHtmlAudit: deepQa,
    });
  }

  const duplicateOriginalPdfHashes = [];
  for (const [sha, locations] of origPdfBySha.entries()) {
    if (locations.length > 1) duplicateOriginalPdfHashes.push({ sha12: sha.slice(0, 12), locations });
  }
  const duplicateFolderNames = [];
  for (const [name, list] of docFolderByName.entries()) {
    if (list.length > 1) duplicateFolderNames.push({ folder: name, kits: list });
  }

  const hubsWithSort = kits.filter((k) => k.hasSort).length;
  const hubsWithReset = kits.filter((k) => k.hasReset).length;
  const hubsWithEmptyState = kits.filter((k) => k.hasEmptyState).length;
  const hubsWithSearchShortcut = kits.filter((k) => k.hasSearchShortcut).length;
  const kitsWithChecksums = kits.filter((k) => k.sha256Sums.present).length;
  const checksumCoveragePct = kits.length ? +((kitsWithChecksums * 100) / kits.length).toFixed(1) : 0;

  const totalUnindexedDocs = kits.reduce((sum, k) => sum + k.missingSummaries, 0);
  const totalAltReportJsons = kits.reduce((sum, k) => sum + k.altReportJsons, 0);
  const totalDeepHtmlFlags = kits.reduce((sum, k) => {
    const d = k.deepHtmlAudit;
    return sum + d.mathParseErrorFiles + d.brokenInternalAnchorFiles + d.nestedBrokenRelLinksCount
      + d.doubleEscapedEntityFiles + d.puaGlyphFiles + d.barePageHeadingFiles
      + d.emptyBeforeAfterTranscripts + d.reportUncaptionedTableFiles
      + d.hubPdfUaLabelMismatches + (d.sandboxedPdfIframe ? 1 : 0) + (d.staleShowcaseData ? 1 : 0)
      + (d.cspInlineScriptHashMismatchFiles || 0) + (d.stubbedFigureDescriptionFiles || 0)
      + (d.missingSkipLinkFiles || 0) + (d.duplicateAmbiguousLinkTextFiles || 0);
  }, 0);

  return {
    schema: 'alloflow.review_kits_audit.v1',
    kitsCount: kits.length,
    totalMb: +(totalBytes / 1048576).toFixed(2),
    totalMp3Mb: +(totalMp3Bytes / 1048576).toFixed(2),
    mp3Pct: totalBytes ? +((totalMp3Bytes * 100) / totalBytes).toFixed(1) : 0,
    checksumCoveragePct,
    hubsWithSort,
    hubsWithReset,
    hubsWithEmptyState,
    hubsWithSearchShortcut,
    totalValJsons,
    totalAltReportJsons,
    totalUnindexedDocs,
    totalValNormalizedClean,
    totalValHumanReviewed: kits.reduce((sum, kit) => sum + kit.valHumanReviewed, 0),
    totalValBaselineAudited,
    totalValIncompleteOrFailed,
    totalBrokenLinks,
    totalDeepHtmlFlags,
    duplicateOriginalPdfHashes,
    duplicateFolderNames,
    kits,
  };
}

function formatMarkdown(report) {
  const lines = [
    `# Review Kits Hygiene Dashboard`,
    '',
    `- **Kits:** ${report.kitsCount} | **Total Size:** ${report.totalMb} MB (MP3: ${report.totalMp3Mb} MB, ${report.mp3Pct}%) | **Checksums:** ${report.checksumCoveragePct}%`,
    `- **Validation JSONs:** ${report.totalValNormalizedClean} clean automated summaries · ${report.totalValBaselineAudited} baseline-audited (pending remediation) · ${report.totalValIncompleteOrFailed} incomplete/failed (of ${report.totalValJsons} total)`,
    `- **Human review recorded:** ${report.totalValHumanReviewed} of ${report.totalValJsons} summaries. Check the reviewed version and scope before release.`,
    `- **Hub UX adoption:** sort=${report.hubsWithSort}/${report.kitsCount}, reset=${report.hubsWithReset}/${report.kitsCount}, emptyState=${report.hubsWithEmptyState}/${report.kitsCount}, slashShortcut=${report.hubsWithSearchShortcut}/${report.kitsCount}`,
    `- **Broken local hub links:** ${report.totalBrokenLinks} | **Duplicate original PDFs:** ${report.duplicateOriginalPdfHashes.length} | **Shared folder names:** ${report.duplicateFolderNames.length}`,
    '',
    '| Kit | Docs | Size (MB) | MP3 % | JSON Status (Clean / Base / Inc) | Broken Links | SHA-256 | Hub UX (S/R/E/K) |',
    '| --- | ---: | ---: | ---: | --- | ---: | --- | --- |',
  ];
  for (const k of report.kits) {
    const mp3Pct = k.mb > 0 ? `${((k.mp3Mb * 100) / k.mb).toFixed(1)}%` : '0.0%';
    const jsonCol = k.valJsons > 0
      ? `${k.valNormalizedClean} / ${k.valBaselineAudited} / ${k.valIncompleteOrFailed}`
      : (k.missingSummaries > 0 ? `0 / 0 / 0 (${k.missingSummaries} unindexed)` : '—');
    const shaCol = k.sha256Sums.present
      ? `${k.sha256Sums.ok}/${k.sha256Sums.lines}${k.sha256Sums.unlisted ? ` (${k.sha256Sums.unlisted} unlisted)` : ''}${k.sha256Sums.externalRefs ? ` (${k.sha256Sums.externalRefs} ext)` : ''}`
      : 'none';
    const uxCol = [k.hasSort ? 'S' : '·', k.hasReset ? 'R' : '·', k.hasEmptyState ? 'E' : '·', k.hasSearchShortcut ? 'K' : '·'].join('/');
    lines.push(`| \`${k.kit}\` | ${k.docDirs} | ${k.mb.toFixed(2)} | ${mp3Pct} | ${jsonCol} | ${k.brokenLinksCount} | ${shaCol} | ${uxCol} |`);
  }
  lines.push('', '_Hub UX key: `S` = sort, `R` = reset, `E` = empty state, `K` = `/` keyboard shortcut. Automated validation summaries are advisory pre-screens requiring human assistive-technology review._', '');
  return lines.join('\n');
}

function main() {
  const args = process.argv.slice(2);
  let asJson = false;
  let asMarkdown = false;
  let kit = null;
  let fixKit = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--json') asJson = true;
    else if (args[i] === '--markdown') asMarkdown = true;
    else if (args[i] === '--kit' && args[i + 1]) kit = args[++i];
    else if (args[i] === '--fix-checksums' && args[i + 1]) fixKit = args[++i];
  }
  if (fixKit) {
    const fixed = fixChecksums(fixKit);
    process.stdout.write(`${JSON.stringify(fixed, null, 2)}\n`);
    return;
  }
  const report = auditReviewKits({ kit });
  if (asJson) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    return;
  }
  if (asMarkdown) {
    process.stdout.write(formatMarkdown(report));
    return;
  }
  console.log(`Review kits: ${report.kitsCount} | Total: ${report.totalMb} MB (MP3: ${report.totalMp3Mb} MB, ${report.mp3Pct}%) | Checksums: ${report.checksumCoveragePct}%`);
  console.log(`Wave 4/7 hub features: sort=${report.hubsWithSort}/${report.kitsCount}, reset=${report.hubsWithReset}/${report.kitsCount}, emptyState=${report.hubsWithEmptyState}/${report.kitsCount}, slashShortcut=${report.hubsWithSearchShortcut}/${report.kitsCount}`);
  console.log(`Validation JSONs: ${report.totalValNormalizedClean} clean, ${report.totalValBaselineAudited} baseline-audited, ${report.totalValIncompleteOrFailed} incomplete/failed (of ${report.totalValJsons}) | Broken links: ${report.totalBrokenLinks}`);
  console.log(`Cross-kit duplicate original PDFs: ${report.duplicateOriginalPdfHashes.length} | Shared folder names: ${report.duplicateFolderNames.length}`);
  for (const k of report.kits) {
    console.log(`  - ${k.kit}: ${k.mb} MB, ${k.docDirs} docs, JSON clean=${k.valNormalizedClean} base=${k.valBaselineAudited} inc=${k.valIncompleteOrFailed}/${k.valJsons} (miss ${k.missingSummaries}), parity=${k.hubParity}, broken=${k.brokenLinksCount}, sha256=${k.sha256Sums.present ? `${k.sha256Sums.ok}/${k.sha256Sums.lines}` : 'none'}`);
  }
}

if (require.main === module) {
  main();
} else {
  module.exports = { auditReviewKits, classifyValidation, fixChecksums, formatMarkdown, scanHtmlDeepQuality, checkHtmlLinksAndAnchors, verifyDocJsonDigests };
}
