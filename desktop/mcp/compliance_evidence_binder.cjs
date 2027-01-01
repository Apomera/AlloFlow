'use strict';

/**
 * AlloFlow — 1-Click DOJ Title II Good-Faith Evidence Binder Generator (Wave 56).
 *
 * Produces a self-contained, printable, zero-JS, zero-innerHTML, WCAG 2.2 AA
 * `TITLE_II_EVIDENCE_BINDER.html` plus a structured JSON manifest documenting:
 *   - Regulatory framing (DOJ 28 CFR Part 35, 89 FR 31320 + 91 FR 20902, April 26, 2027)
 *   - Package inventory & triage summary (vital documents prioritized, holds disclosed)
 *   - Cryptographic package integrity (`SHA256SUMS.txt` entry count & SHA-256 digest)
 *   - Live `validate_showcase_package.cjs` preflight verdict
 *   - Human / AT reviewer sign-off receipts & hash-chained audit log verification
 *   - Day-2 monitoring cadence & ongoing staff workflow
 *
 * Zero external npm dependencies, zero Chromium, zero network calls.
 *
 * Honesty contract: Advisory evidence binder only. Automated checks never certify
 * legal WCAG 2.2 AA, Section 508, PDF/UA, Title VI, or ADA Title II conformance.
 * Only authorized human/AT review and legal counsel can evaluate conformance.
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

let ValidateShowcasePackage = null;
for (const candidate of [
  path.join(__dirname, 'validate_showcase_package.cjs'),
  path.join(__dirname, '..', '..', 'dev-tools', 'validate_showcase_package.cjs'),
]) {
  try {
    if (fs.existsSync(candidate)) {
      ValidateShowcasePackage = require(candidate);
      break;
    }
  } catch (_) {}
}

let Day2Queue = null;
try {
  Day2Queue = require(path.join(__dirname, 'day2_intake_queue.cjs'));
} catch (_) {
  Day2Queue = null;
}

const BINDER_SCHEMA = 'alloflow.title_ii_evidence_binder.v1';
const ADVISORY_DISCLAIMER = 'Advisory good-faith evidence binder generated offline by AlloFlow. Automated checks never certify legal WCAG 2.2 AA, Section 508, EN 301 549, PDF/UA, Title VI, or ADA Title II conformance. Qualified human assistive-technology testing and legal review remain mandatory.';

function escHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
  return value;
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function sanitizeEmail(raw) {
  const s = String(raw || '').trim();
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(s) ? s : '';
}

function writeFileAtomic(targetPath, content) {
  try {
    const existing = fs.lstatSync(targetPath);
    if (existing.isSymbolicLink() || existing.isDirectory()) {
      throw new Error('Refusing to overwrite symlink or directory: ' + targetPath);
    }
  } catch (err) {
    if (!err || err.code !== 'ENOENT') throw err;
  }
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const stamp = `${process.pid}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const tmpPath = `${targetPath}.${stamp}.tmp`;
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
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
    if (!renamed) {
      try { fs.unlinkSync(tmpPath); } catch (_) {}
    }
  }
}

function readBoundedFileNoFollow(filePath, maxBytes = 25 * 1024 * 1024) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error('File rejected (symlink, non-file, or exceeds size cap).');
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('File rejected after open (non-file or exceeds size cap).');
    }
    return fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const buf = readBoundedFileNoFollow(filePath, 25 * 1024 * 1024);
    return JSON.parse(buf.toString('utf8'), safeReviver);
  } catch (_) {
    return null;
  }
}

function inspectSha256Sums(packageDir, opts = {}) {
  const sumsPath = path.join(packageDir, 'SHA256SUMS.txt');
  if (!fs.existsSync(sumsPath)) {
    return { present: false, entryCount: 0, malformedLineCount: 0, duplicatePaths: 0, fileDigestSha256: null, bytes: 0, note: 'No root SHA256SUMS.txt found.' };
  }
  const buf = readBoundedFileNoFollow(sumsPath, 25 * 1024 * 1024);
  const text = buf.toString('utf8');
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const entries = [];
  let malformedLineCount = 0;
  const seenPaths = new Set();
  let duplicatePaths = 0;
  for (const line of lines) {
    const m = /^([a-fA-F0-9]{64})\s+\*?(.+)$/.exec(line);
    if (!m) {
      malformedLineCount += 1;
      continue;
    }
    const digest = m[1].toLowerCase();
    const rel = m[2].trim().replace(/^\.\//, '').replace(/\\/g, '/');
    if (seenPaths.has(rel)) duplicatePaths += 1;
    else seenPaths.add(rel);
    entries.push({ digest, rel });
  }
  const result = {
    present: true,
    entryCount: entries.length,
    totalNonEmptyLines: lines.length,
    malformedLineCount,
    duplicatePaths,
    fileDigestSha256: sha256Buffer(buf),
    bytes: buf.length,
    note: `${entries.length} cryptographic SHA-256 entry line(s) recorded`
      + (malformedLineCount > 0 ? ` (${malformedLineCount} malformed line(s) flagged)` : '')
      + (duplicatePaths > 0 ? ` (${duplicatePaths} duplicate path(s) flagged)` : '')
      + '.',
  };
  if (opts && opts.verifyFiles === true) {
    const rootReal = fs.realpathSync(packageDir);
    const normCase = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
    const rootNorm = normCase(rootReal);
    let verifiedCount = 0;
    let missingCount = 0;
    let mismatchCount = 0;
    let unsafePathCount = 0;
    const issues = [];
    for (const { digest, rel } of entries) {
      if (!rel || rel.startsWith('/') || /^[A-Za-z]:/.test(rel) || rel.split('/').some((s) => s === '..')) {
        unsafePathCount += 1;
        if (issues.length < 15) issues.push(`unsafe path: ${rel}`);
        continue;
      }
      const candidate = path.resolve(rootReal, rel);
      const candNorm = normCase(candidate);
      const sep = rootNorm.endsWith(path.sep) ? '' : path.sep;
      if (candNorm !== rootNorm && !candNorm.startsWith(rootNorm + sep)) {
        unsafePathCount += 1;
        if (issues.length < 15) issues.push(`path escapes package root: ${rel}`);
        continue;
      }
      if (!fs.existsSync(candidate)) {
        missingCount += 1;
        if (issues.length < 15) issues.push(`missing file: ${rel}`);
        continue;
      }
      try {
        const ls = fs.lstatSync(candidate);
        if (ls.isSymbolicLink() || !ls.isFile()) {
          unsafePathCount += 1;
          if (issues.length < 15) issues.push(`symlink or non-file: ${rel}`);
          continue;
        }
        const real = fs.realpathSync(candidate);
        if (!normCase(real).startsWith(rootNorm + sep)) {
          unsafePathCount += 1;
          if (issues.length < 15) issues.push(`realpath escapes package root: ${rel}`);
          continue;
        }
        const hash = crypto.createHash('sha256');
        const fd = fs.openSync(candidate, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
        try {
          const chunk = Buffer.allocUnsafe(65536);
          let n;
          while ((n = fs.readSync(fd, chunk, 0, chunk.length, null)) > 0) hash.update(chunk.subarray(0, n));
        } finally {
          fs.closeSync(fd);
        }
        const actual = hash.digest('hex');
        if (actual === digest) verifiedCount += 1;
        else {
          mismatchCount += 1;
          if (issues.length < 15) issues.push(`hash mismatch: ${rel}`);
        }
      } catch (err) {
        unsafePathCount += 1;
        if (issues.length < 15) issues.push(`unreadable (${rel}): ${(err && err.message) || err}`);
      }
    }
    result.verification = {
      checked: entries.length,
      verifiedCount,
      missingCount,
      mismatchCount,
      unsafePathCount,
      ok: malformedLineCount === 0 && missingCount === 0 && mismatchCount === 0 && unsafePathCount === 0 && verifiedCount === entries.length,
      issues,
    };
  }
  return result;
}

function inspectPackageInventory(packageDir) {
  const mfPath = path.join(packageDir, 'showcase_manifest.json');
  const sumPath = path.join(packageDir, 'showcase_summary.json');
  const mf = readJsonSafe(mfPath);
  if (mf && typeof mf === 'object') {
    const docs = Array.isArray(mf.docs) ? mf.docs : [];
    const tierCounts = {};
    const gateCounts = {};
    let totalPassed = 0;
    let totalFailed = 0;
    const heldDocs = [];
    for (const d of docs) {
      if (!d || typeof d !== 'object') continue;
      const tier = String(d.triageTier || d.tier || 'UNCLASSIFIED');
      const gate = String(d.qualityGate || 'UNSPECIFIED');
      tierCounts[tier] = (tierCounts[tier] || 0) + 1;
      gateCounts[gate] = (gateCounts[gate] || 0) + 1;
      if (Number.isFinite(Number(d.afterPassed))) totalPassed += Number(d.afterPassed);
      if (Number.isFinite(Number(d.afterFailed))) totalFailed += Number(d.afterFailed);
      if (gate === 'REQUIRES_RE_EXTRACTION' || gate === 'OCR_DRAFT_NEEDS_PROOFREAD') {
        heldDocs.push({
          id: String(d.id || ''),
          title: String(d.title || d.id || ''),
          triageTier: tier,
          qualityGate: gate,
          reasons: Array.isArray(d.gateReasons) ? d.gateReasons.map((r) => String(r)) : [],
        });
      }
    }
    const totals = (mf.totals && typeof mf.totals === 'object') ? mf.totals : {};
    return {
      sourceFile: 'showcase_manifest.json',
      orgName: String(mf.orgName || mf.organization || ''),
      totalDocs: docs.length || Number(totals.totalDocs || 0),
      tierCounts,
      gateCounts: (mf.qualityGates && typeof mf.qualityGates === 'object') ? mf.qualityGates : gateCounts,
      afterPassed: Number.isFinite(Number(totals.afterPassed)) ? Number(totals.afterPassed) : totalPassed,
      afterFailed: Number.isFinite(Number(totals.afterFailed)) ? Number(totals.afterFailed) : totalFailed,
      activeEpubBrfCount: Number.isFinite(Number(totals.activeEpubBrfCount)) ? Number(totals.activeEpubBrfCount) : null,
      nativeHtmlDropInCount: Number.isFinite(Number(totals.nativeHtmlDropInCount)) ? Number(totals.nativeHtmlDropInCount) : null,
      heldDocs: heldDocs.slice(0, 50),
      heldCountTotal: heldDocs.length,
    };
  }

  const sum = readJsonSafe(sumPath);
  if (sum && typeof sum === 'object') {
    const results = Array.isArray(sum.results) ? sum.results : [];
    const tierCounts = {};
    const gateCounts = {};
    let totalPassed = 0;
    let totalFailed = 0;
    const heldDocs = [];
    for (const r of results) {
      if (!r || typeof r !== 'object') continue;
      const tier = String(r.triageTier || r.tier || 'UNCLASSIFIED');
      const gate = String(r.qualityGate || 'UNSPECIFIED');
      tierCounts[tier] = (tierCounts[tier] || 0) + 1;
      gateCounts[gate] = (gateCounts[gate] || 0) + 1;
      const pVal = Number(r.afterPassed ?? r.passedChecks ?? r.passed);
      const fVal = Number(r.afterFailed ?? r.failedChecks ?? r.failed);
      if (Number.isFinite(pVal) && pVal >= 0) totalPassed += pVal;
      if (Number.isFinite(fVal) && fVal >= 0) totalFailed += fVal;
      if (gate === 'REQUIRES_RE_EXTRACTION' || gate === 'OCR_DRAFT_NEEDS_PROOFREAD') {
        heldDocs.push({
          id: String(r.id || ''),
          title: String(r.title || r.id || ''),
          triageTier: tier,
          qualityGate: gate,
          reasons: Array.isArray(r.gateReasons) ? r.gateReasons.map((x) => String(x)) : [],
        });
      }
    }
    return {
      sourceFile: 'showcase_summary.json',
      orgName: String(sum.orgName || sum.organization || ''),
      totalDocs: Number.isFinite(Number(sum.totalDocs)) ? Number(sum.totalDocs) : results.length,
      tierCounts,
      gateCounts: (sum.qualityGates && typeof sum.qualityGates === 'object') ? sum.qualityGates : gateCounts,
      afterPassed: Number.isFinite(Number(sum.totalPassed)) ? Number(sum.totalPassed) : totalPassed,
      afterFailed: Number.isFinite(Number(sum.totalFailed)) ? Number(sum.totalFailed) : totalFailed,
      activeEpubBrfCount: Number.isFinite(Number(sum.activeEpubBrfCount)) ? Number(sum.activeEpubBrfCount) : null,
      nativeHtmlDropInCount: Number.isFinite(Number(sum.nativeHtmlDropInCount)) ? Number(sum.nativeHtmlDropInCount) : null,
      heldDocs: heldDocs.slice(0, 50),
      heldCountTotal: heldDocs.length,
    };
  }

  return {
    sourceFile: null,
    orgName: '',
    totalDocs: 0,
    tierCounts: {},
    gateCounts: {},
    afterPassed: 0,
    afterFailed: 0,
    activeEpubBrfCount: null,
    nativeHtmlDropInCount: null,
    heldDocs: [],
    heldCountTotal: 0,
  };
}

function inspectQueueEvidence(queueDir) {
  const absQueue = path.resolve(queueDir);
  let queueStat = null;
  try { queueStat = fs.lstatSync(absQueue); } catch (_) { queueStat = null; }
  if (!queueStat || queueStat.isSymbolicLink() || !queueStat.isDirectory()) {
    return { present: false, queueDirName: path.basename(absQueue), totalItems: 0, gateCounts: {}, approvedItems: [], auditChain: { valid: false, count: 0, tailSha256: null, note: 'Queue directory not found.' } };
  }
  const state = readJsonSafe(path.join(absQueue, 'queue_state.json'));
  const items = state && Array.isArray(state.items) ? state.items : [];
  const gateCounts = {};
  const approvedItems = [];
  for (const it of items) {
    if (!it || typeof it !== 'object') continue;
    const gate = String(it.qualityGate || 'UNSPECIFIED');
    gateCounts[gate] = (gateCounts[gate] || 0) + 1;
    const so = (it.signOff && typeof it.signOff === 'object') ? it.signOff : {};
    const rub = (it.rubric && typeof it.rubric === 'object') ? it.rubric : {};
    const rubDone = ['readingOrder', 'tableHeaders', 'imageAlt', 'acroformKeyboard', 'numbersDatesUrls']
      .filter((k) => rub[k] === true).length;
    if (gate === 'APPROVED_FOR_PUBLISH' || so.drafter || so.reviewer || so.legal_approver) {
      const last = so.legal_approver || so.reviewer || so.drafter || null;
      approvedItems.push({
        id: String(it.id || ''),
        title: String(it.title || it.id || ''),
        qualityGate: gate,
        triageTier: String(it.triageTier || ''),
        sourceSha256: it.sha256 ? String(it.sha256) : null,
        rubricCompleted: `${rubDone}/5`,
        lastActor: last && last.actor ? String(last.actor) : null,
        lastRole: last && (last.reviewerRole || last.role) ? String(last.reviewerRole || last.role) : null,
        lastAt: last && last.at ? String(last.at) : null,
      });
    }
  }

  let auditChain = { valid: false, count: 0, tailSha256: null, note: 'No audit_log.jsonl found.' };
  const logPath = path.join(absQueue, 'audit_log.jsonl');
  if (fs.existsSync(logPath)) {
    let rawLines = [];
    try {
      rawLines = readBoundedFileNoFollow(logPath, 25 * 1024 * 1024).toString('utf8').split(/\r?\n/).filter((l) => l.trim());
    } catch (err) {
      auditChain = { valid: false, count: 0, tailSha256: null, note: `Audit log rejected: ${err.message}` };
      rawLines = null;
    }
    if (rawLines !== null) {
      let tailSha256 = null;
      if (rawLines.length > 0) {
        try {
          const last = JSON.parse(rawLines[rawLines.length - 1], safeReviver);
          tailSha256 = last && last.entrySha256 ? String(last.entrySha256) : null;
        } catch (_) {}
      }
      if (Day2Queue && typeof Day2Queue.verifyAuditLogChain === 'function') {
        try {
          const v = Day2Queue.verifyAuditLogChain(absQueue);
          auditChain = {
            valid: Boolean(v && v.valid),
            count: Number((v && v.count) || rawLines.length),
            tailSha256,
            note: v && v.valid ? 'Hash-chained audit log verified intact.' : `Audit chain check reported failure: ${(v && v.error) || 'invalid chain'}`,
          };
        } catch (err) {
          auditChain = { valid: false, count: rawLines.length, tailSha256, note: `Audit chain verification error: ${err.message}` };
        }
      } else {
        auditChain = { valid: false, count: rawLines.length, tailSha256, note: 'Queue verifier unavailable; raw line count recorded.' };
      }
    }
  }

  return {
    present: Boolean(state || fs.existsSync(logPath)),
    queueDirName: path.basename(absQueue),
    totalItems: items.length,
    gateCounts,
    approvedItems: approvedItems.slice(0, 100),
    approvedCountTotal: approvedItems.length,
    auditChain,
  };
}

function renderKeyValueRows(mapObj, emptyLabel) {
  const keys = Object.keys(mapObj || {}).sort();
  if (!keys.length) return `<tr><td colspan="2">${escHtml(emptyLabel)}</td></tr>`;
  return keys.map((k) => `<tr><th scope="row">${escHtml(k)}</th><td>${escHtml(Number(mapObj[k]).toLocaleString('en-US'))}</td></tr>`).join('\n');
}

function renderBinderHtml(manifest) {
  const org = manifest.organization.name || 'Organization';
  const email = manifest.organization.contactEmail;
  const pkg = manifest.package;
  const val = pkg && pkg.validation ? pkg.validation : null;
  const sums = pkg && pkg.sha256Sums ? pkg.sha256Sums : null;
  const inv = pkg && pkg.inventory ? pkg.inventory : null;
  const q = manifest.humanReview;

  const valChecksRows = val && val.checks
    ? Object.keys(val.checks).map((k) => {
      const c = val.checks[k] || {};
      const ok = c.pass === true;
      return `<tr><th scope="row">${escHtml(k)}</th><td><span class="badge ${ok ? 'badge-ok' : 'badge-warn'}">${ok ? 'PASS' : 'CHECK'}</span></td><td>${escHtml(ok ? 'No issues detected' : 'See validation details below')}</td></tr>`;
    }).join('\n')
    : '<tr><td colspan="3">No showcase package directory was supplied for preflight validation.</td></tr>';

  const heldRows = inv && inv.heldDocs && inv.heldDocs.length
    ? inv.heldDocs.map((d) => `<tr><th scope="row">${escHtml(d.title)}</th><td>${escHtml(d.triageTier)}</td><td><span class="badge badge-warn">${escHtml(d.qualityGate)}</span></td><td>${escHtml(d.reasons.join('; ') || 'Manual review / source verification required')}</td></tr>`).join('\n')
      + (inv.heldCountTotal > inv.heldDocs.length
        ? `\n<tr><td colspan="4"><em>Showing ${escHtml(inv.heldDocs.length)} of ${escHtml(inv.heldCountTotal)} held documents; inspect package manifest for the complete list.</em></td></tr>`
        : '')
    : '<tr><td colspan="4">No OCR-draft or re-extraction holds listed in package manifest.</td></tr>';

  const receiptRows = q && q.approvedItems && q.approvedItems.length
    ? q.approvedItems.map((it) => `<tr><th scope="row">${escHtml(it.title)}</th><td><span class="badge ${it.qualityGate === 'APPROVED_FOR_PUBLISH' ? 'badge-ok' : 'badge-info'}">${escHtml(it.qualityGate)}</span></td><td>${escHtml(it.rubricCompleted)}</td><td>${escHtml(it.lastActor || 'Pending')} (${escHtml(it.lastRole || 'unspecified')})</td><td><code>${escHtml((it.sourceSha256 || '').slice(0, 12) || 'n/a')}</code></td></tr>`).join('\n')
      + (q.approvedCountTotal > q.approvedItems.length
        ? `\n<tr><td colspan="5"><em>Showing ${escHtml(q.approvedItems.length)} of ${escHtml(q.approvedCountTotal)} sign-off records; inspect queue_state.json for the complete list.</em></td></tr>`
        : '')
    : '<tr><td colspan="5">No human sign-off records present yet in the supplied queue directory.</td></tr>';

  let integrityBadgeClass = 'badge-warn';
  let integrityBadgeLabel = 'ABSENT';
  if (sums && sums.present) {
    if (sums.verification) {
      integrityBadgeClass = sums.verification.ok ? 'badge-ok' : 'badge-warn';
      integrityBadgeLabel = sums.verification.ok ? 'VERIFIED' : 'INTEGRITY FAILED';
    } else if ((sums.malformedLineCount || 0) > 0 || (sums.duplicatePaths || 0) > 0) {
      integrityBadgeClass = 'badge-warn';
      integrityBadgeLabel = 'WARNINGS';
    } else {
      integrityBadgeClass = 'badge-info';
      integrityBadgeLabel = 'PRESENT (UNVERIFIED)';
    }
  }
  const sumsVerifyHtml = sums && sums.verification
    ? `<p><strong>Package SHA-256 verification:</strong> ${escHtml(sums.verification.verifiedCount)}/${escHtml(sums.verification.checked)} matched &middot; ${escHtml(sums.verification.mismatchCount)} mismatch(es) &middot; ${escHtml(sums.verification.missingCount)} missing &middot; ${escHtml(sums.verification.unsafePathCount)} unsafe path(s).</p>`
      + (Array.isArray(sums.verification.issues) && sums.verification.issues.length
        ? `<h3>Integrity Issues (${sums.verification.issues.length})</h3><ul>${sums.verification.issues.slice(0, 20).map((iss) => `<li>${escHtml(iss)}</li>`).join('')}</ul>`
        : '')
    : '';

  const blockersBlock = val && val.blockers && val.blockers.length
    ? `<h3>Blockers (${val.blockers.length})</h3><ul>${val.blockers.map((b) => `<li>${escHtml(b)}</li>`).join('')}</ul>`
    : '';
  const warningsBlock = val && val.warnings && val.warnings.length
    ? `<h3>Advisories / Warnings (${val.warnings.length})</h3><ul>${val.warnings.map((w) => `<li>${escHtml(w)}</li>`).join('')}</ul>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>DOJ Title II Good-Faith Evidence Binder — ${escHtml(org)}</title>
<style>
  :root{--navy:#0b2545;--teal:#0d6e6e;--ink:#0f172a;--muted:#475569;--border:#cbd5e1;--bg:#f8fafc;--surface:#ffffff;--focus:#0b57d0;--ok-bg:#dcfce7;--ok-fg:#14532d;--warn-bg:#fef3c7;--warn-fg:#78350f;--info-bg:#e0f2fe;--info-fg:#0c4a6e;}
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;margin:0;background:var(--bg);color:var(--ink);line-height:1.55}
  nav.skip-nav{position:relative}
  .skip-link{position:absolute;left:-9999px;top:0;background:var(--navy);color:#fff;padding:0.6rem 1rem;font-weight:700;text-decoration:none;z-index:10}
  .skip-link:focus{left:0.5rem;top:0.5rem;outline:3px solid #ffd166;outline-offset:2px}
  a:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
  header{background:linear-gradient(135deg,var(--navy) 0%,#0d4a6b 100%);color:#fff;padding:1.75rem 1.25rem;border-bottom:4px solid #f4c44e}
  .wrap{max-width:980px;margin:0 auto}
  .kicker{margin:0 0 0.35rem;font-size:0.8rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#fde68a}
  header h1{margin:0 0 0.35rem;font-size:clamp(1.45rem,3vw,2rem);line-height:1.2}
  header p{margin:0;color:#e2e8f0}
  main{max-width:980px;margin:0 auto;padding:1.25rem 1.25rem 2.5rem}
  .notice{background:#fffbeb;border:1px solid #d97706;border-inline-start:5px solid #b45309;border-radius:8px;padding:0.9rem 1rem;margin-bottom:1.1rem;color:#451a03}
  .card{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:1.1rem 1.25rem;margin-bottom:1rem;break-inside:avoid}
  .card h2{margin:0 0 0.65rem;font-size:1.2rem;color:var(--navy);border-bottom:1px solid #e2e8f0;padding-bottom:0.35rem}
  .card h3{margin:0.85rem 0 0.35rem;font-size:1rem;color:var(--navy)}
  .kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:0.75rem;margin:0.5rem 0 0.25rem}
  .kpi{background:#f1f5f9;border:1px solid var(--border);border-radius:8px;padding:0.75rem 0.9rem}
  .kpi .val{display:block;font-size:1.35rem;font-weight:800;color:var(--navy);line-height:1.2}
  .kpi .lbl{display:block;font-size:0.82rem;color:var(--muted);margin-top:0.15rem}
  .table-wrap{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}
  table{width:100%;border-collapse:collapse;font-size:0.9rem;margin-top:0.4rem}
  caption{text-align:start;font-weight:700;color:var(--muted);margin-bottom:0.35rem;font-size:0.86rem}
  th,td{border:1px solid var(--border);padding:0.45rem 0.6rem;text-align:start;vertical-align:top;overflow-wrap:anywhere}
  thead th{background:#f1f5f9;color:var(--navy)}
  .badge{display:inline-block;padding:0.1rem 0.5rem;border-radius:999px;font-size:0.78rem;font-weight:700}
  .badge-ok{background:var(--ok-bg);color:var(--ok-fg)}
  .badge-warn{background:var(--warn-bg);color:var(--warn-fg)}
  .badge-info{background:var(--info-bg);color:var(--info-fg)}
  code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:0.82em;background:#e2e8f0;color:#0f172a;padding:0.08rem 0.3rem;border-radius:3px;word-break:break-all}
  ul{margin:0.35rem 0 0;padding-inline-start:1.2rem}
  li{margin-bottom:0.25rem}
  footer{border-top:1px solid var(--border);background:#fff;padding:1rem 1.25rem;font-size:0.85rem;color:var(--muted)}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
  @media (forced-colors:active){.card,.kpi,.badge{border:1px solid CanvasText}}
  @media print{
    body{background:#fff;color:#000}
    .skip-nav{display:none!important}
    header{background:#fff;color:#000;border-bottom:2px solid #000;padding:0.75rem 0}
    header p,.kicker{color:#000}
    main{padding:0.75rem 0}
    .card{border:1px solid #000;break-inside:avoid}
    footer{border-top:1px solid #000}
  }
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to binder contents</a></nav>
<header>
  <div class="wrap">
    <p class="kicker">AlloFlow &middot; ADA Title II Good-Faith Evidence Record</p>
    <h1>DOJ Title II Good-Faith Evidence Binder</h1>
    <p><strong>${escHtml(org)}</strong> &middot; Generated: ${escHtml(manifest.generatedAt)} &middot; Schema: ${escHtml(manifest.schema)}</p>
  </div>
</header>
<main id="main-content">
  <div class="notice" role="note">
    <strong>Honest Scope Disclosure (Not a Compliance Certification):</strong> ${escHtml(ADVISORY_DISCLAIMER)}
  </div>

  <section class="card" aria-labelledby="sec-reg">
    <h2 id="sec-reg">1. Regulatory Framing &amp; Compliance Timeline</h2>
    <ul>
      <li><strong>DOJ ADA Title II Final Rule:</strong> 28 CFR Part 35, <strong>89 FR 31320</strong> (technical standard: WCAG 2.1 Level AA; superseded/tested with WCAG 2.2 AA automated &amp; manual checks where applicable).</li>
      <li><strong>Extended Enforcement Timeline (Public Entities &ge; 50,000 Population):</strong> <strong>91 FR 20902</strong> &mdash; compliance date <strong>April 26, 2027</strong>.</li>
      <li><strong>Conventional Electronic Documents Exception (28 CFR &sect; 35.201):</strong> Archive exemptions depend on strict legal conditions and cease if a historical document is actively reused for current programs, services, or activities. Counsel confirmation is required.</li>
      <li><strong>Good-Faith Posture:</strong> This binder documents systematic prioritization, automated pre-screening, cryptographic integrity, transparent holds, and human review workflows.</li>
    </ul>
  </section>

  <section class="card" aria-labelledby="sec-inv">
    <h2 id="sec-inv">2. Package Inventory &amp; Triage Summary</h2>
    ${inv ? `
    <div class="kpi-grid">
      <div class="kpi"><span class="val">${escHtml(inv.totalDocs.toLocaleString('en-US'))}</span><span class="lbl">Documented Items (${escHtml(inv.sourceFile || 'none')})</span></div>
      <div class="kpi"><span class="val">${escHtml(inv.afterPassed.toLocaleString('en-US'))}</span><span class="lbl">Automated Checks Passed</span></div>
      <div class="kpi"><span class="val">${escHtml(inv.afterFailed.toLocaleString('en-US'))}</span><span class="lbl">Automated Checks Failed</span></div>
      <div class="kpi"><span class="val">${escHtml(inv.heldCountTotal.toLocaleString('en-US'))}</span><span class="lbl">Disclosed OCR / Re-Extraction Holds</span></div>
    </div>
    ${(inv.activeEpubBrfCount !== null || inv.nativeHtmlDropInCount !== null) ? `<p style="margin:0.65rem 0 0;font-size:0.9rem">${inv.activeEpubBrfCount !== null ? `<strong>Active EPUB 3 / UEB Braille (.brf):</strong> ${escHtml(inv.activeEpubBrfCount.toLocaleString('en-US'))} &nbsp;&middot;&nbsp; ` : ''}${inv.nativeHtmlDropInCount !== null ? `<strong>Native HTML CMS Drop-Ins:</strong> ${escHtml(inv.nativeHtmlDropInCount.toLocaleString('en-US'))}` : ''}</p>` : ''}
    <h3>Triage Tiers (Vital Documents Prioritized)</h3>
    <div class="table-wrap"><table>
      <caption>Document counts by triage tier</caption>
      <thead><tr><th scope="col">Triage Tier</th><th scope="col">Count</th></tr></thead>
      <tbody>${renderKeyValueRows(inv.tierCounts, 'No triage tier breakdown recorded.')}</tbody>
    </table></div>
    <h3>Quality Gates</h3>
    <div class="table-wrap"><table>
      <caption>Document counts by quality gate</caption>
      <thead><tr><th scope="col">Quality Gate</th><th scope="col">Count</th></tr></thead>
      <tbody>${renderKeyValueRows(inv.gateCounts, 'No quality gate breakdown recorded.')}</tbody>
    </table></div>
    <h3>Transparent Holds &amp; Human Proofreading Queue</h3>
    <div class="table-wrap"><table>
      <caption>Documents held for OCR proofreading or manual re-extraction</caption>
      <thead><tr><th scope="col">Document</th><th scope="col">Tier</th><th scope="col">Gate</th><th scope="col">Reason / Required Action</th></tr></thead>
      <tbody>${heldRows}</tbody>
    </table></div>
    ` : '<p>No showcase package directory was supplied when generating this binder.</p>'}
  </section>

  <section class="card" aria-labelledby="sec-integrity">
    <h2 id="sec-integrity">3. Cryptographic Package Integrity (SHA-256)</h2>
    ${sums ? `
    <p><span class="badge ${integrityBadgeClass}">${integrityBadgeLabel}</span> ${escHtml(sums.note)}</p>
    ${sums.present ? `<p><strong>SHA-256 of <code>SHA256SUMS.txt</code>:</strong> <code>${escHtml(sums.fileDigestSha256)}</code> (${escHtml(sums.bytes.toLocaleString('en-US'))} bytes)</p>` : ''}
    ${sumsVerifyHtml}
    ` : '<p>No package directory supplied for SHA-256 manifest inspection.</p>'}
  </section>

  <section class="card" aria-labelledby="sec-val">
    <h2 id="sec-val">4. Live Pre-Deploy Package Validation Verdict</h2>
    ${val ? `
    <p><span class="badge ${val.ok ? 'badge-ok' : 'badge-warn'}">${val.ok ? 'PASS' : 'FAIL'}</span> <strong>${escHtml(val.dirName)}</strong> &mdash; ${escHtml(val.summary.totalFiles.toLocaleString('en-US'))} file(s), ${escHtml(val.summary.totalMiB)} MiB, ${escHtml(val.summary.linksChecked.toLocaleString('en-US'))} root hub link(s) checked, <strong>${escHtml(val.summary.blockerCount)}</strong> blocker(s), <strong>${escHtml(val.summary.warningCount)}</strong> warning(s).</p>
    <div class="table-wrap"><table>
      <caption>Automated pre-deploy validation checks</caption>
      <thead><tr><th scope="col">Check</th><th scope="col">Status</th><th scope="col">Summary</th></tr></thead>
      <tbody>${valChecksRows}</tbody>
    </table></div>
    ${blockersBlock}
    ${warningsBlock}
    ` : '<p>Live showcase validation was not executed (no showcase package directory supplied).</p>'}
  </section>

  <section class="card" aria-labelledby="sec-human">
    <h2 id="sec-human">5. Human / AT Reviewer Sign-Off Receipts &amp; Audit Chain</h2>
    ${q && q.present ? `
    <p><span class="badge ${q.auditChain.valid ? 'badge-ok' : 'badge-warn'}">${q.auditChain.valid ? 'CHAIN VERIFIED' : 'CHAIN UNVERIFIED'}</span> ${escHtml(q.auditChain.note)} Entries: <strong>${escHtml(q.auditChain.count)}</strong>${q.auditChain.tailSha256 ? ` &middot; Tail SHA-256: <code>${escHtml(q.auditChain.tailSha256.slice(0, 16))}&hellip;</code>` : ''}</p>
    <p>Total queued items: <strong>${escHtml(q.totalItems)}</strong> &middot; Signed / reviewed records shown: <strong>${escHtml(q.approvedItems.length)}</strong> of ${escHtml(q.approvedCountTotal)}.</p>
    <div class="table-wrap"><table>
      <caption>Recorded human sign-off receipts (source SHA-256 prefix)</caption>
      <thead><tr><th scope="col">Document</th><th scope="col">Gate</th><th scope="col">Rubric</th><th scope="col">Last Signer (Role)</th><th scope="col">SHA-256</th></tr></thead>
      <tbody>${receiptRows}</tbody>
    </table></div>
    ` : '<p>No Day-2 human review queue directory was supplied; record AT, bilingual, and legal sign-offs via AlloFlow Studio before publication.</p>'}
  </section>

  <section class="card" aria-labelledby="sec-day2">
    <h2 id="sec-day2">6. Day-2 Monitoring &amp; Continuous Governance Cadence</h2>
    <ul>
      <li><strong>Authoring at the Source:</strong> Train staff to publish accessible native HTML or structured Word/Google Docs instead of untagged print-to-PDF exports.</li>
      <li><strong>Weekly Intake &amp; CMS Drift Check:</strong> Scan newly posted PDFs and CMS resource URLs (read-only delta monitor), routing vital updates into the 3-stage human review queue (<code>drafter</code> &rarr; <code>reviewer</code> &rarr; <code>legal_approver</code>).</li>
      <li><strong>Automatic Re-Approval on Edit:</strong> Any wording edit invalidates derived tagged PDFs/audio and automatically reverts legal approval until regenerated and re-checked.</li>
      <li><strong>Accessible Alternative Request Path:</strong> Maintain a published 28 CFR &sect; 35.160 accessible-copy request page${email ? ` (contact: <a href="mailto:${escHtml(email)}">${escHtml(email)}</a>)` : ''} for prompt individual accommodation.</li>
    </ul>
  </section>
</main>
<footer>
  <div class="wrap">
    <p>Generated offline by AlloFlow (<code>${escHtml(manifest.schema)}</code>). <code>complianceClaim: false</code> &mdash; automated evidence never substitutes for human assistive-technology testing or legal counsel.</p>
  </div>
</footer>
</body>
</html>
`;
}

/**
 * Generate a DOJ Title II Good-Faith Evidence Binder HTML + JSON manifest.
 * @param {object} opts
 * @param {string} [opts.packageDir] Optional showcase directory to inventory, hash-inspect, and validate
 * @param {string} [opts.queueDir] Optional Day-2 queue directory for human sign-off receipts & audit chain
 * @param {string} [opts.orgName] Organization display name
 * @param {string} [opts.contactEmail] Optional accessible-format contact email
 * @param {string} [opts.outputPath] Optional HTML output path (writes matching .json alongside it)
 * @param {string} [opts.nowIso] Optional ISO timestamp override for deterministic tests
 * @returns {object} { ok, html, manifest, htmlPath, manifestPath }
 */
function generateTitleIIEvidenceBinder(opts = {}) {
  const generatedAt = opts.nowIso ? String(opts.nowIso) : new Date().toISOString();
  const contactEmail = sanitizeEmail(opts.contactEmail);

  let pkgSection = null;
  let inferredOrg = '';
  if (opts.packageDir) {
    const absPkg = path.resolve(String(opts.packageDir));
    let pkgStat = null;
    try { pkgStat = fs.lstatSync(absPkg); } catch (_) { pkgStat = null; }
    if (!pkgStat || pkgStat.isSymbolicLink() || !pkgStat.isDirectory()) {
      throw new Error(`Showcase package directory not found: ${opts.packageDir}`);
    }
    const inventory = inspectPackageInventory(absPkg);
    inferredOrg = inventory.orgName || path.basename(absPkg);
    const sha256Sums = inspectSha256Sums(absPkg, { verifyFiles: opts.verifySha256Files === true });
    let validation = null;
    if (ValidateShowcasePackage && typeof ValidateShowcasePackage.validateShowcasePackage === 'function') {
      validation = ValidateShowcasePackage.validateShowcasePackage({ dir: absPkg });
    }
    pkgSection = {
      dirName: path.basename(absPkg),
      inventory,
      sha256Sums,
      validation,
    };
  }

  const queueSection = opts.queueDir
    ? inspectQueueEvidence(String(opts.queueDir))
    : { present: false, queueDirName: null, totalItems: 0, gateCounts: {}, approvedItems: [], approvedCountTotal: 0, auditChain: { valid: false, count: 0, tailSha256: null, note: 'No queue directory supplied.' } };

  const orgName = String(opts.orgName || inferredOrg || 'Organization').trim() || 'Organization';

  const manifest = {
    schema: BINDER_SCHEMA,
    generatedAt,
    organization: {
      name: orgName,
      contactEmail: contactEmail || null,
    },
    regulatoryFraming: {
      rule: 'DOJ ADA Title II Final Rule (28 CFR Part 35, 89 FR 31320)',
      extensionRule: '91 FR 20902',
      complianceDeadline: '2027-04-26',
      archiveExceptionCitation: '28 CFR § 35.201',
    },
    package: pkgSection,
    humanReview: queueSection,
    advisoryOnly: true,
    complianceClaim: false,
    disclaimer: ADVISORY_DISCLAIMER,
  };

  const html = renderBinderHtml(manifest);
  let htmlPath = null;
  let manifestPath = null;
  if (opts.outputPath) {
    htmlPath = path.resolve(String(opts.outputPath));
    manifestPath = htmlPath.replace(/\.html?$/i, '') + '.manifest.json';
    writeFileAtomic(htmlPath, html);
    writeFileAtomic(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  }

  return {
    ok: true,
    html,
    manifest,
    htmlPath,
    manifestPath,
  };
}

module.exports = {
  BINDER_SCHEMA,
  ADVISORY_DISCLAIMER,
  generateTitleIIEvidenceBinder,
  inspectSha256Sums,
  inspectPackageInventory,
  inspectQueueEvidence,
  renderBinderHtml,
};
