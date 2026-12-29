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

function checkHubHtmlLinks(kitDir, htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  let checked = 0;
  const broken = [];
  for (const m of html.matchAll(/\b(?:href|src)\s*=\s*"([^"]+)"/gi)) {
    const ref = m[1];
    if (/^(?:#|https?:|mailto:|tel:|data:|javascript:)/i.test(ref)) continue;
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
  return { checked, broken };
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
    let docDirs = 0;
    let missingSummaries = 0;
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
        if (!hasSummary) missingSummaries++;
      }
    }

    safeWalk(kitDir, (full, ent, st) => {
      if (!st.isFile()) return;
      fileCount++;
      bytes += st.size;
      if (/\.mp3$/i.test(ent.name)) mp3Bytes += st.size;
      if (/^00_original.*\.pdf$/i.test(ent.name)) {
        const sha = sha256File(full);
        if (!origPdfBySha.has(sha)) origPdfBySha.set(sha, []);
        origPdfBySha.get(sha).push(`${kitName}/${path.relative(kitDir, path.dirname(full)).replace(/\\/g, '/')}`);
      }
      if (ent.name === '03_VALIDATION_SUMMARY.json') {
        valCount++;
        try {
          const raw = JSON.parse(fs.readFileSync(full, 'utf8'), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
          const status = classifyValidation(raw);
          if (status.humanReviewed) valHumanReviewed++;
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

    // SHA256SUMS.txt audit
    const shaPath = path.join(kitDir, 'SHA256SUMS.txt');
    let shaStatus = { present: false, lines: 0, ok: 0, bad: 0, missing: 0 };
    if (fs.existsSync(shaPath) && !fs.lstatSync(shaPath).isSymbolicLink()) {
      const lines = fs.readFileSync(shaPath, 'utf8').split(/\r?\n/).filter(Boolean);
      let ok = 0;
      let bad = 0;
      let missing = 0;
      for (const line of lines) {
        const m = line.match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
        if (!m) continue;
        const target = path.resolve(kitDir, m[2]);
        if (!fs.existsSync(target) || fs.lstatSync(target).isSymbolicLink()) {
          missing++;
          continue;
        }
        if (sha256File(target) === m[1].toLowerCase()) ok++;
        else bad++;
      }
      shaStatus = { present: true, lines: lines.length, ok, bad, missing };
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
      missingSummaries,
      hubParity,
      hasSort,
      hasReset,
      hasEmptyState,
      hasSearchShortcut,
      linksChecked,
      brokenLinksCount: brokenLinks.length,
      ...(brokenLinks.length ? { brokenLinks: brokenLinks.slice(0, 10) } : {}),
      sha256Sums: shaStatus,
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
    totalValNormalizedClean,
    totalValHumanReviewed: kits.reduce((sum, kit) => sum + kit.valHumanReviewed, 0),
    totalValBaselineAudited,
    totalValIncompleteOrFailed,
    totalBrokenLinks,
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
    const shaCol = k.sha256Sums.present ? `${k.sha256Sums.ok}/${k.sha256Sums.lines}` : 'none';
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
  module.exports = { auditReviewKits, classifyValidation, fixChecksums, formatMarkdown };
}
