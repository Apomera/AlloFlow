'use strict';

/**
 * AlloFlow — Turnkey Day-2 Accessibility Intake Queue & CMS Manifest Engine (Bar 2).
 *
 * Zero-egress, local-first, zero external npm dependencies.
 * Features:
 *   - Folder-backed workspace: inbox/, drafts/, approved/, rejected/, archive_on_request/
 *   - 3-stage role-gated sign-off: drafter -> reviewer -> legal_approver
 *   - Tamper-evident append-only audit_log.jsonl hash chain (zero student PII)
 *   - Auto-invalidation of stale derived artifacts (taggedPdf/audioMp3/brf/epub)
 *     reverting legal_approver sign-off to NEEDS_RE_APPROVAL
 *   - Privacy-safe failure logging (privacy_safe_errors.jsonl — zero paths/URLs/text)
 *   - WCAG 2.2 AA, CSP-locked REVIEW_QUEUE.html + formula-safe CMS_PUBLISH_MANIFEST.csv
 *
 * Honesty contract: Automated heuristics and validators never certify legal
 * WCAG, Section 508, Title VI, or ADA Title II conformance. Ingestion is
 * fail-closed and never auto-approves documents for publication.
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

function safeReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
  return value;
}

let ADVISORY_DISCLAIMER = 'Automated pre-screen generated on-device by AlloFlow MCP. Advisory only — does not certify legal WCAG, Section 508, EN 301 549, PDF/UA, or ADA Title II conformance. Human assistive-technology review is required.';
try {
  const compliance = require('./remediation_compliance_exports.cjs');
  if (compliance && typeof compliance.ADVISORY_DISCLAIMER === 'string' && compliance.ADVISORY_DISCLAIMER.trim()) {
    ADVISORY_DISCLAIMER = compliance.ADVISORY_DISCLAIMER;
  }
} catch (_) {
  // Standalone fallback disclaimer above remains active.
}

const SCHEMA_VERSION = 'alloflow.day2_intake_queue.v2';
const AUDIT_LOG_FILE = 'audit_log.jsonl';
const PRIVACY_ERR_FILE = 'privacy_safe_errors.jsonl';

const WORKSPACE_DIRS = Object.freeze([
  'inbox',
  'drafts',
  'approved',
  'rejected',
  'archive_on_request',
]);

const SUPPORTED_EXTENSIONS = Object.freeze({
  '.pdf': 'pdf',
  '.docx': 'docx',
  '.html': 'html',
  '.htm': 'html',
  '.md': 'md',
  '.markdown': 'md',
});

const ALLOWED_GATES = Object.freeze([
  'NEEDS_HUMAN_QA',
  'NEEDS_LEGAL_APPROVAL',
  'NEEDS_RE_APPROVAL',
  'REQUIRES_RE_EXTRACTION',
  'OCR_PENDING',
  'APPROVED_FOR_PUBLISH',
  'REJECTED',
]);

const ALLOWED_STAGES = Object.freeze([
  'drafter',
  'reviewer',
  'legal_approver',
]);

const ALLOWED_DECISIONS = Object.freeze({
  approved: 'APPROVED_FOR_PUBLISH',
  rejected: 'REJECTED',
  needs_rework: 'REQUIRES_RE_EXTRACTION',
});

const DERIVED_ARTIFACT_KINDS = Object.freeze([
  'taggedPdf',
  'audioMp3',
  'brf',
  'epub',
]);

const CONNECTOR_BOUNDARY = Object.freeze({
  offlineToday: [
    'Local folder-backed inbox scan with SHA-256 deduplication and symlink/path-traversal protection',
    'Deterministic triage classification (T1_ACTIVE_VITAL..ARCHIVE_EXEMPT_35_201) and fail-closed heuristic quality gate',
    '3-stage role-gated sign-off (drafter -> reviewer -> legal_approver) with tamper-evident audit_log.jsonl',
    'Stale derived-artifact detection (taggedPdf/audioMp3/brf/epub) & privacy-safe failure logging',
    'Pluggable processor(entry) hook for local MCPB/Chromium remediation pipelines',
    'Atomic queue_state.json persistence, WCAG 2.2 AA REVIEW_QUEUE.html, and formula-safe CMS_PUBLISH_MANIFEST.csv',
  ],
  requiresCredentialsLater: [
    'Finalsite Resource Manager API / live URL replacement credentials and CMS permissions',
    'WordPress REST API Application Password or OAuth token for automated media uploads',
    'Squarespace Content/Forms API keys',
    'Google Drive / SharePoint webhook or service-account watch integration',
  ],
});

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function csvEscape(value) {
  const raw = String(value == null ? '' : value);
  const dangerous = /^\s*[=+\-@]|^[\t\r\n]/.test(raw);
  let normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (dangerous) normalized = `'${normalized}`;
  return `"${normalized.replace(/"/g, '""')}"`;
}

function writeFileAtomic(targetPath, content) {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const stamp = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const tmpPath = `${targetPath}.${stamp}.tmp`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex');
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
  const logPath = path.join(path.resolve(rootDir), AUDIT_LOG_FILE);
  let seq = 1;
  let prevEntrySha256 = 'GENESIS';
  if (fs.existsSync(logPath)) {
    const rawLines = fs.readFileSync(logPath, 'utf8').split(/\r?\n/).filter(Boolean);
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
    actor: String(event.actor || 'system'),
    role: String(event.role || 'system'),
    decision: String(event.decision || ''),
    prevGate: event.prevGate == null ? null : String(event.prevGate),
    nextGate: event.nextGate == null ? null : String(event.nextGate),
    contentSha256: String(event.contentSha256 || ''),
    prevEntrySha256,
  };
  entry.entrySha256 = sha256Text(canonicalAuditPayload(entry));
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  fs.appendFileSync(logPath, JSON.stringify(entry) + '\n', 'utf8');
  return entry;
}

function verifyAuditLogChain(rootDir) {
  const logPath = path.join(path.resolve(rootDir), AUDIT_LOG_FILE);
  if (!fs.existsSync(logPath)) {
    return { valid: true, count: 0, brokenAtSeq: null, reason: null };
  }
  const lines = fs.readFileSync(logPath, 'utf8').split(/\r?\n/).filter(Boolean);
  let expectedPrev = 'GENESIS';
  for (let i = 0; i < lines.length; i++) {
    let parsed;
    try {
      parsed = JSON.parse(lines[i], safeReviver);
    } catch (_) {
      return { valid: false, count: lines.length, brokenAtSeq: i + 1, reason: 'invalid_json' };
    }
    const expectedSeq = i + 1;
    if (parsed.seq !== expectedSeq) {
      return { valid: false, count: lines.length, brokenAtSeq: expectedSeq, reason: 'sequence_mismatch' };
    }
    if (parsed.prevEntrySha256 !== expectedPrev) {
      return { valid: false, count: lines.length, brokenAtSeq: parsed.seq, reason: 'prev_hash_mismatch' };
    }
    const recomputed = sha256Text(canonicalAuditPayload(parsed));
    if (parsed.entrySha256 !== recomputed) {
      return { valid: false, count: lines.length, brokenAtSeq: parsed.seq, reason: 'entry_hash_mismatch' };
    }
    expectedPrev = parsed.entrySha256;
  }
  return { valid: true, count: lines.length, brokenAtSeq: null, reason: null };
}

function logPrivacySafeFailure(rootDir, info = {}) {
  const errPath = path.join(path.resolve(rootDir), PRIVACY_ERR_FILE);
  const cleanStage = String(info.stage || 'unknown').toLowerCase().replace(/[^a-z0-9_.-]/g, '_').slice(0, 40) || 'unknown';
  const cleanCode = String(info.errorCode || 'UNKNOWN_ERROR').toUpperCase().replace(/[^A-Z0-9_]/g, '_').slice(0, 48) || 'UNKNOWN_ERROR';
  const rawHash = typeof info.sha256 === 'string' ? info.sha256 : (typeof info.sha256Prefix === 'string' ? info.sha256Prefix : '');
  const hexOnly = rawHash.toLowerCase().replace(/[^0-9a-f]/g, '').slice(0, 12);
  const record = {
    ts: info.ts || new Date().toISOString(),
    stage: cleanStage,
    errorCode: cleanCode,
    sha256Prefix: hexOnly || null,
    byteLength: (Number.isSafeInteger(info.byteLength) && info.byteLength >= 0) ? info.byteLength : null,
    recoverable: Boolean(info.recoverable),
  };
  fs.mkdirSync(path.dirname(errPath), { recursive: true });
  fs.appendFileSync(errPath, JSON.stringify(record) + '\n', 'utf8');
  return record;
}

function validateSafeRelativePath(relInput) {
  const raw = String(relInput == null ? '' : relInput);
  const trimmed = raw.trim();
  if (!trimmed || raw.includes('\0')) {
    throw new Error('Rejected unsafe path: empty or contains NUL byte.');
  }
  if (/^file:/i.test(trimmed)) {
    throw new Error(`Rejected unsafe file: URI: ${raw}`);
  }
  if (path.isAbsolute(raw) || path.isAbsolute(trimmed) || /^[a-zA-Z]:/.test(trimmed) || trimmed.startsWith('\\\\') || trimmed.startsWith('/')) {
    throw new Error(`Rejected unsafe absolute or drive-relative path: ${raw}`);
  }
  const parts = raw.split(/[\\/]+/);
  for (const part of parts) {
    if (part === '..') {
      throw new Error(`Rejected path traversal segment: ${raw}`);
    }
  }
  return parts.filter(Boolean).join('/');
}

function resolveSafeChild(baseDir, relPath) {
  const cleanRel = validateSafeRelativePath(relPath);
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, cleanRel);
  if (resolvedTarget !== resolvedBase && !resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error(`Rejected path escaping base directory: ${relPath}`);
  }
  return { cleanRel, resolvedTarget };
}

function isInsideRealDir(realBase, candidatePath) {
  try {
    const realCandidate = fs.realpathSync(candidatePath);
    return realCandidate === realBase || realCandidate.startsWith(realBase + path.sep);
  } catch (_) {
    return false;
  }
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  const data = fs.readFileSync(filePath);
  hash.update(data);
  return { sha256: hash.digest('hex'), bytes: data.length, headBuf: data.subarray(0, 131072) };
}

function classifyFileType(filename) {
  const ext = path.extname(String(filename || '')).toLowerCase();
  return SUPPORTED_EXTENSIONS[ext] || null;
}

function has2026Plus(text) {
  return /(?:202[6-9]|203\d|(?:^|[^a-z0-9])(?:fy|sy)\s*2[6-9](?:[^0-9]|$)|(?:^|[^a-z0-9])2[56][-_]2[67](?:[^a-z0-9]|$)|202[3-5][-_–—/]2[6-9]|202[3-5][-_–—/]202[6-9])/i.test(text);
}

function hasArchiveYear(text) {
  return /(?:(?:^|[^0-9])20(?:0\d|1\d|2[0-4])(?:[^0-9]|$)|(?:^|[^a-z0-9])(?:fy|sy)\s*(?:20)?(?:0\d|1\d|2[0-5])(?:[^0-9]|$)|(?:^|[^0-9])(?:2024|24)[-_ /]25(?:[^0-9]|$)|(?:^|[^0-9])(?:2023|23)[-_ /]24(?:[^0-9]|$)|(?:^|[^0-9])(?:2022|22)[-_ /]23(?:[^0-9]|$)|(?:^|[^0-9])(?:2021|21)[-_ /]22(?:[^0-9]|$))/i.test(text);
}

function classifyDefaultTriage(relName) {
  const text = String(relName || '');
  if (hasArchiveYear(text) && !has2026Plus(text)) return 'ARCHIVE_EXEMPT_35_201';
  if (/handbook|calendar|bell[_ -]?schedule|budget|enroll|registrat|health|immuniz|emergency|safety|iep|504|mckinney|ferpa|title[_ -]?ix|bus|transport|meal|lunch|form|rights|consent|multilingual/i.test(text)) {
    return 'T1_ACTIVE_VITAL';
  }
  if (/policy|guide|manual|contract|mou|cba|slide|deck|board|committee|plan|report|memo|curriculum/i.test(text)) {
    return 'T2_ACTIVE_CORE';
  }
  return 'T3_ACTIVE_LONG_TAIL';
}

function inspectPdfHeuristics(headBuf, relPath) {
  const latin = headBuf.toString('latin1');
  if (/\/Encrypt\b/.test(latin)) {
    return { qualityGate: 'REQUIRES_RE_EXTRACTION', reasons: ['encrypted_pdf_manual_unlock_required'] };
  }
  const hasFont = /\/Type\s*\/Font\b|\/BaseFont\b/.test(latin);
  const hasImage = /\/Subtype\s*\/Image\b/.test(latin);
  const hasTextOps = /\b(?:BT|Tj|TJ)\b/.test(latin);
  if (hasImage && !hasFont && !hasTextOps) {
    return { qualityGate: 'OCR_PENDING', reasons: ['image_only_scan_detected'] };
  }
  if (/(?:^|[^a-z0-9])(?:scan|scanned|ocr_pending)(?:[^a-z0-9]|$)/i.test(relPath) && !hasFont) {
    return { qualityGate: 'OCR_PENDING', reasons: ['scan_filename_without_embedded_fonts'] };
  }
  if (/(?:^|[^a-z0-9])(?:garbled|kerning|broken_cmap)(?:[^a-z0-9]|$)/i.test(relPath)) {
    return { qualityGate: 'REQUIRES_RE_EXTRACTION', reasons: ['flagged_garbled_or_kerning_cue'] };
  }
  return { qualityGate: 'NEEDS_HUMAN_QA', reasons: ['awaiting_human_at_and_accuracy_review'] };
}

function inspectGenericHeuristics(fileType, headBuf, relPath) {
  if (fileType === 'pdf') return inspectPdfHeuristics(headBuf, relPath);
  const txt = headBuf.toString('utf8');
  if (/(?:^|[^a-z0-9])(?:garbled|kerning|broken_cmap)(?:[^a-z0-9]|$)/i.test(relPath)) {
    return { qualityGate: 'REQUIRES_RE_EXTRACTION', reasons: ['flagged_garbled_or_kerning_cue'] };
  }
  if (fileType === 'html' && !/<h1\b/i.test(txt)) {
    return { qualityGate: 'NEEDS_HUMAN_QA', reasons: ['missing_h1_review_heading_structure'] };
  }
  if (txt.trim().length === 0) {
    return { qualityGate: 'REQUIRES_RE_EXTRACTION', reasons: ['empty_source_file'] };
  }
  return { qualityGate: 'NEEDS_HUMAN_QA', reasons: ['awaiting_human_at_and_accuracy_review'] };
}

function createEmptyState(nowIso) {
  return {
    schema: SCHEMA_VERSION,
    updatedAt: nowIso || new Date().toISOString(),
    disclaimer: ADVISORY_DISCLAIMER,
    connectorBoundary: CONNECTOR_BOUNDARY,
    items: [],
  };
}

function stateFilePath(rootDir) {
  return path.join(path.resolve(rootDir), 'queue_state.json');
}

function loadState(rootDir) {
  const sp = stateFilePath(rootDir);
  if (!fs.existsSync(sp)) return createEmptyState();
  const parsed = JSON.parse(fs.readFileSync(sp, 'utf8'), safeReviver);
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.items)) {
    throw new Error(`Invalid queue_state.json in ${rootDir}`);
  }
  return parsed;
}

function ensureSignOffObject(item) {
  if (!item.signOff || typeof item.signOff !== 'object') {
    item.signOff = { drafter: null, reviewer: null, legal_approver: null };
  }
  return item.signOff;
}

function listStaleArtifactKinds(item) {
  const derived = item && item.derivedArtifacts && typeof item.derivedArtifacts === 'object' ? item.derivedArtifacts : {};
  return Object.entries(derived)
    .filter(([, meta]) => meta && meta.status === 'STALE_REGENERATION_REQUIRED')
    .map(([kind]) => kind);
}

function buildCmsManifestCsv(state) {
  const headers = [
    'ID',
    'Title',
    'SourceRelativePath',
    'FileType',
    'SHA256',
    'Bytes',
    'TriageTier',
    'QualityGate',
    'PublishReady',
    'NeedsHumanReview',
    'ComplianceClaim',
    'DrafterStatus',
    'ReviewerStatus',
    'LegalApprovalStatus',
    'StaleArtifacts',
    'Decision',
    'Reviewer',
    'Role',
    'ReviewedAt',
    'Notes',
    'TargetCmsNote',
  ];
  const rows = [headers.map(csvEscape).join(',')];
  const items = Array.isArray(state && state.items) ? state.items : [];
  for (const item of items) {
    const so = item.signOff && typeof item.signOff === 'object' ? item.signOff : {};
    const staleKinds = listStaleArtifactKinds(item);
    const publishReady = (item.qualityGate === 'APPROVED_FOR_PUBLISH' && staleKinds.length === 0) ? 'YES' : 'NO';
    const legalStatus = so.legal_approver
      ? (so.legal_approver.status || so.legal_approver.decision || '')
      : (item.qualityGate === 'NEEDS_RE_APPROVAL' ? 'NEEDS_RE_APPROVAL' : 'PENDING');
    rows.push([
      item.id,
      item.title,
      item.sourceRelPath,
      item.fileType,
      item.sha256,
      item.bytes,
      item.triageTier,
      item.qualityGate,
      publishReady,
      item.needsHumanReview === false ? 'NO' : 'YES',
      item.complianceClaim === true ? 'YES' : 'NO',
      so.drafter ? (so.drafter.decision || '') : 'PENDING',
      so.reviewer ? (so.reviewer.decision || '') : 'PENDING',
      legalStatus,
      staleKinds.join('; '),
      item.decision || '',
      item.reviewer || '',
      item.role || '',
      item.reviewedAt || '',
      item.notes || '',
      publishReady === 'YES'
        ? '3-stage human-attested for Finalsite/WordPress/Squarespace manual upload (API connector requires credentials)'
        : (staleKinds.length > 0
          ? `Hold — regenerate stale derived artifact(s): ${staleKinds.join(', ')}`
          : 'Hold — complete 3-stage human QA / remediation before CMS upload'),
    ].map(csvEscape).join(','));
  }
  return rows.join('\r\n') + '\r\n';
}

function computeGateCounts(items) {
  const counts = {
    total: items.length,
    NEEDS_HUMAN_QA: 0,
    NEEDS_LEGAL_APPROVAL: 0,
    NEEDS_RE_APPROVAL: 0,
    REQUIRES_RE_EXTRACTION: 0,
    OCR_PENDING: 0,
    APPROVED_FOR_PUBLISH: 0,
    REJECTED: 0,
    staleDocs: 0,
  };
  for (const it of items) {
    if (Object.prototype.hasOwnProperty.call(counts, it.qualityGate)) {
      counts[it.qualityGate] += 1;
    }
    if (it.hasStaleArtifacts || listStaleArtifactKinds(it).length > 0) {
      counts.staleDocs += 1;
    }
  }
  return counts;
}

function renderReviewQueueHtml(state) {
  const safeState = state && typeof state === 'object' ? state : createEmptyState('1970-01-01T00:00:00.000Z');
  const items = Array.isArray(safeState.items) ? safeState.items : [];
  const counts = computeGateCounts(items);
  const updatedAt = String(safeState.updatedAt || '');
  const disclaimer = String(safeState.disclaimer || ADVISORY_DISCLAIMER);

  const BADGE_CLASSES = Object.freeze({
    APPROVED_FOR_PUBLISH: 'badge-ok',
    NEEDS_HUMAN_QA: 'badge-info',
    NEEDS_LEGAL_APPROVAL: 'badge-tier',
    NEEDS_RE_APPROVAL: 'badge-stale',
    REQUIRES_RE_EXTRACTION: 'badge-warn',
    OCR_PENDING: 'badge-ocr',
    REJECTED: 'badge-rej',
  });
  const badgeClass = (gate) => (Object.prototype.hasOwnProperty.call(BADGE_CLASSES, gate) ? BADGE_CLASSES[gate] : 'badge-info');

  const rowsHtml = items.map((item) => {
    const so = item.signOff && typeof item.signOff === 'object' ? item.signOff : {};
    const staleKinds = listStaleArtifactKinds(item);
    const searchBlob = `${item.id} ${item.title} ${item.sourceRelPath} ${item.fileType || ''} ${item.triageTier} ${item.qualityGate} ${item.reviewer || ''} ${item.notes || ''} ${staleKinds.join(' ')}`.toLowerCase();
    const reasonsText = Array.isArray(item.reasons) ? item.reasons.join(', ') : '';
    const stageSummary = [
      `Drafter: ${so.drafter ? so.drafter.decision : 'pending'}`,
      `Reviewer: ${so.reviewer ? so.reviewer.decision : 'pending'}`,
      `Legal: ${so.legal_approver ? (so.legal_approver.status || so.legal_approver.decision) : (item.qualityGate === 'NEEDS_RE_APPROVAL' ? 'NEEDS_RE_APPROVAL' : 'pending')}`,
    ].join(' · ');
    const revText = item.reviewer
      ? `${item.reviewer}${item.role ? ` (${item.role})` : ''}${item.reviewedAt ? ` · ${item.reviewedAt}` : ''}`
      : 'Pending human reviewer';
    const staleBadge = staleKinds.length > 0
      ? `<br><span class="badge badge-stale">STALE_REGENERATION_REQUIRED: ${escapeHtml(staleKinds.join(', '))}</span>`
      : '';
    return (
      `<tr data-gate="${escapeHtml(item.qualityGate)}" data-stale="${staleKinds.length > 0 ? '1' : '0'}" data-tier="${escapeHtml(item.triageTier)}" data-q="${escapeHtml(searchBlob)}">` +
      `<th scope="row"><strong>${escapeHtml(item.title)}</strong><br><code>${escapeHtml(item.sourceRelPath)}</code><br><small>ID: <code>${escapeHtml(item.id)}</code> &middot; ${escapeHtml(String(item.fileType || '').toUpperCase())} &middot; ${Number(item.bytes || 0).toLocaleString('en-US')} B</small></th>` +
      `<td><span class="badge badge-tier">${escapeHtml(item.triageTier)}</span></td>` +
      `<td><span class="badge ${badgeClass(item.qualityGate)}">${escapeHtml(item.qualityGate)}</span>${staleBadge}` +
      (reasonsText ? `<br><small>${escapeHtml(reasonsText)}</small>` : '') +
      `</td>` +
      `<td><small>${escapeHtml(stageSummary)}</small><br>${escapeHtml(revText)}` +
      (item.notes ? `<br><small>${escapeHtml(item.notes)}</small>` : '') +
      `</td>` +
      `<td><code>${escapeHtml(String(item.sha256 || '').slice(0, 12))}</code></td>` +
      `</tr>`
    );
  }).join('\n');

  const exportDecisionsPayload = items.map((it) => ({
    id: it.id,
    title: it.title,
    sourceRelPath: it.sourceRelPath,
    sha256: it.sha256,
    triageTier: it.triageTier,
    qualityGate: it.qualityGate,
    signOff: it.signOff || { drafter: null, reviewer: null, legal_approver: null },
    staleArtifacts: listStaleArtifactKinds(it),
    decision: it.decision || null,
    reviewer: it.reviewer || null,
    role: it.role || null,
    reviewedAt: it.reviewedAt || null,
    notes: it.notes || '',
    needsHumanReview: it.needsHumanReview !== false,
    complianceClaim: it.complianceClaim === true,
  }));

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;">
<title>AlloFlow Day-2 Intake &amp; Human Review Queue</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  :root { --navy:#0b2545; --blue:#005a8d; --ink:#0f172a; --muted:#475569; --border:#64748b; --line:#cbd5e1; --bg:#f8fafc; --focus:#0b57d0; }
  body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: var(--ink); background: var(--bg); margin: 0; line-height: 1.5; }
  .skip-link { position: absolute; left: -9999px; top: 0; background: var(--navy); color: #fff; padding: 10px 16px; font-weight: 700; text-decoration: none; z-index: 1000; }
  .skip-link:focus { left: 10px; top: 10px; outline: 3px solid #ffd166; }
  a:focus-visible, button:focus-visible, input:focus-visible, summary:focus-visible, .table-wrap:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
  header { background: var(--navy); color: #fff; padding: 24px 20px; border-bottom: 5px solid #f4c44e; }
  .inner { max-width: 1220px; margin: 0 auto; }
  .kicker { margin: 0 0 6px; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #fde68a; }
  h1 { margin: 0 0 6px; font-size: clamp(1.45rem, 2.8vw, 1.95rem); line-height: 1.2; }
  header p { margin: 0; color: #e2e8f0; max-width: 80ch; }
  main { max-width: 1220px; margin: 0 auto; padding: 20px 20px 44px; }
  .notice { background: #fef3c7; border: 1px solid #b45309; border-inline-start: 5px solid #b45309; color: #78350f; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; font-size: 0.92rem; }
  .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 0 0 18px; }
  .kpi-card { background: #fff; border: 1px solid var(--line); border-top: 4px solid var(--blue); border-radius: 8px; padding: 10px 14px; }
  .kpi-val { display: block; font-size: 1.35rem; font-weight: 800; color: var(--navy); }
  .kpi-lbl { display: block; font-size: 0.78rem; color: var(--muted); }
  .card { background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 16px 18px; margin-bottom: 16px; }
  h2 { margin: 0 0 10px; font-size: 1.2rem; color: var(--navy); border-left: 4px solid var(--blue); padding-left: 10px; }
  .filter-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 10px; }
  .filter-btn, .btn { cursor: pointer; display: inline-flex; align-items: center; min-height: 36px; padding: 6px 12px; border-radius: 6px; border: 1px solid var(--border); background: #fff; color: var(--navy); font: inherit; font-size: 0.84rem; font-weight: 700; }
  .filter-btn { border-radius: 999px; }
  .filter-btn[aria-pressed="true"] { background: var(--navy); color: #fff; border-color: var(--navy); }
  .btn.primary { background: var(--blue); color: #fff; border-color: var(--blue); }
  .search-input { flex: 1; min-width: 220px; min-height: 38px; padding: 7px 11px; border: 1px solid var(--border); border-radius: 6px; font: inherit; font-size: 0.92rem; color: var(--ink); background: #fff; }
  .table-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--line); border-radius: 8px; background: #fff; }
  table { width: 100%; border-collapse: collapse; font-size: 0.87rem; }
  caption { caption-side: top; text-align: left; font-weight: 700; padding: 8px 12px; background: #f1f5f9; color: var(--navy); border-bottom: 1px solid var(--line); }
  th, td { padding: 9px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; vertical-align: top; }
  thead th { background: var(--navy); color: #fff; font-size: 0.8rem; }
  tbody tr:nth-child(even) { background: #f8fafc; }
  tbody tr[hidden] { display: none; }
  .badge { display: inline-block; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; border: 1px solid transparent; margin: 1px 0; }
  .badge-tier { background: #e0f2fe; color: #0c4a6e; border-color: #7dd3fc; }
  .badge-ok { background: #dcfce7; color: #14532d; border-color: #86efac; }
  .badge-info { background: #dbeafe; color: #1e3a8a; border-color: #93c5fd; }
  .badge-warn { background: #fee2e2; color: #991b1b; border-color: #fca5a5; }
  .badge-stale { background: #b91c1c; color: #ffffff; border-color: #7f1d1d; }
  .badge-ocr { background: #f3e8ff; color: #581c87; border-color: #d8b4fe; }
  .badge-rej { background: #e2e8f0; color: #1e293b; border-color: #94a3b8; }
  code { font-size: 0.85em; background: #e2e8f0; color: #0f172a; padding: 1px 4px; border-radius: 3px; word-break: break-word; }
  pre { background: #f1f5f9; border: 1px solid var(--line); border-radius: 6px; padding: 10px 12px; overflow-x: auto; font-size: 0.84rem; margin: 8px 0; white-space: pre-wrap; }
  footer { background: var(--navy); color: #e2e8f0; padding: 16px 20px; font-size: 0.84rem; }
  footer a { color: #fde68a; }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; } }
  @media (forced-colors: active) { .filter-btn[aria-pressed="true"], .badge { border: 1px solid CanvasText; } a:focus-visible, button:focus-visible { outline: 3px solid Highlight; } }
  @media print { .skip-link, .controls-card { display: none !important; } header { background: #fff; color: #000; border-bottom: 2px solid #000; } header p, .kicker { color: #000; } tr { break-inside: avoid; } }
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to review queue</a>
<header><div class="inner">
  <p class="kicker">AlloFlow Local-First Day-2 Operations &middot; 3-Stage Role-Gated Intake Queue</p>
  <h1>Day-2 Accessibility Intake &amp; Human Review Queue</h1>
  <p>Updated: <strong>${escapeHtml(updatedAt)}</strong> &middot; Progression: <code>drafter</code> &rarr; <code>reviewer</code> &rarr; <code>legal_approver</code> &middot; Originals in <code>inbox/</code> are never deleted.</p>
</div></header>
<main id="main-content">
  <div class="notice" role="note">
    <strong>Automated checks never certify conformance:</strong> ${escapeHtml(disclaimer)} Documents remain blocked from CMS publish readiness until all 3 sign-off stages (<code>drafter</code> &rarr; <code>reviewer</code> &rarr; <code>legal_approver</code>) complete with zero stale derived artifacts.
  </div>

  <div class="kpi-grid" role="region" aria-label="Queue status counts">
    <div class="kpi-card"><span class="kpi-val">${counts.total}</span><span class="kpi-lbl">Total Queued Items</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.NEEDS_HUMAN_QA}</span><span class="kpi-lbl">Needs Human QA</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.NEEDS_LEGAL_APPROVAL}</span><span class="kpi-lbl">Needs Legal Approval</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.NEEDS_RE_APPROVAL}</span><span class="kpi-lbl">Needs Re-Approval</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.staleDocs}</span><span class="kpi-lbl">Stale Artifacts</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.REQUIRES_RE_EXTRACTION}</span><span class="kpi-lbl">Requires Re-Extraction</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.OCR_PENDING}</span><span class="kpi-lbl">OCR Pending</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.APPROVED_FOR_PUBLISH}</span><span class="kpi-lbl">Approved for Publish</span></div>
  </div>

  <section class="card controls-card" aria-labelledby="filter-h">
    <h2 id="filter-h">Filter &amp; Export Queue</h2>
    <div class="filter-row" role="group" aria-label="Filter queue items by gate status">
      <button type="button" class="filter-btn" data-gate="ALL" aria-pressed="true">All (${counts.total})</button>
      <button type="button" class="filter-btn" data-gate="NEEDS_HUMAN_QA" aria-pressed="false">Needs Human QA (${counts.NEEDS_HUMAN_QA})</button>
      <button type="button" class="filter-btn" data-gate="NEEDS_LEGAL_APPROVAL" aria-pressed="false">Needs Legal (${counts.NEEDS_LEGAL_APPROVAL})</button>
      <button type="button" class="filter-btn" data-gate="NEEDS_RE_APPROVAL" aria-pressed="false">Needs Re-Approval (${counts.NEEDS_RE_APPROVAL})</button>
      <button type="button" class="filter-btn" data-gate="STALE" aria-pressed="false">Stale Artifacts (${counts.staleDocs})</button>
      <button type="button" class="filter-btn" data-gate="REQUIRES_RE_EXTRACTION" aria-pressed="false">Re-Extract (${counts.REQUIRES_RE_EXTRACTION})</button>
      <button type="button" class="filter-btn" data-gate="OCR_PENDING" aria-pressed="false">OCR Pending (${counts.OCR_PENDING})</button>
      <button type="button" class="filter-btn" data-gate="APPROVED_FOR_PUBLISH" aria-pressed="false">Approved (${counts.APPROVED_FOR_PUBLISH})</button>
      <button type="button" class="filter-btn" data-gate="REJECTED" aria-pressed="false">Rejected (${counts.REJECTED})</button>
    </div>
    <div class="filter-row">
      <label for="queue-search"><strong>Search:</strong></label>
      <input id="queue-search" class="search-input" type="search" placeholder="Title, filename, tier, reviewer, notes...">
      <button type="button" id="reset-btn" class="btn" hidden>Reset</button>
      <button type="button" id="export-csv-btn" class="btn">Export CSV</button>
      <button type="button" id="export-json-btn" class="btn primary">Export Review Decisions JSON</button>
      <span id="queue-status" role="status" aria-live="polite" style="font-weight:700;color:#0b2545;">Showing ${counts.total} of ${counts.total}</span>
    </div>
  </section>

  <section aria-labelledby="table-h">
    <h2 id="table-h" style="margin-top:0;">Queued Documents</h2>
    <div class="table-wrap" role="region" tabindex="0" aria-label="Day-2 intake review queue table">
      <table>
        <caption>Day-2 intake documents (fail-closed until 3-stage sign-off completes)</caption>
        <thead>
          <tr>
            <th scope="col">Document &amp; Source Path</th>
            <th scope="col">Triage Tier</th>
            <th scope="col">Quality Gate &amp; Flags</th>
            <th scope="col">3-Stage Sign-Off</th>
            <th scope="col">SHA-256 (12)</th>
          </tr>
        </thead>
        <tbody id="queue-rows">
${rowsHtml}
          <tr id="empty-row"${items.length ? ' hidden' : ''}><td colspan="5" style="text-align:center;padding:18px;color:#475569;">No matching documents in queue.</td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <section class="card" style="margin-top:16px;" aria-labelledby="check-h">
    <h2 id="check-h">Human Reviewer Checklist (Copyable)</h2>
    <details>
      <summary style="cursor:pointer;font-weight:700;color:#005a8d;">Open 7-point review checklist before marking approved</summary>
      <pre id="checklist-text">[ ] 1. Currency &amp; Scope: Still active public document (zero student/private data).
[ ] 2. Extraction Cleanliness: No garbled kerning, missing pages, or broken CID glyphs.
[ ] 3. Reading Order &amp; Headings: Logical H1-H6 hierarchy matching visual layout.
[ ] 4. Tables &amp; Headers: Data tables use real table markup with accurate row/col headers.
[ ] 5. Signed Numbers &amp; Facts: Dates, amounts, minus signs, phone numbers, URLs verified against source.
[ ] 6. Visuals &amp; Forms: Informative alt text present; interactive AcroForms tested with keyboard + screen reader.
[ ] 7. Alternate Formats: Verify Braille (.brf) / audio / translations if included (human review required).</pre>
      <button type="button" id="copy-checklist-btn" class="btn">Copy Checklist</button>
    </details>
  </section>
</main>
<footer><div class="inner">
  <p>Connector boundary: local intake, SHA-256 dedup, tamper-evident <code>audit_log.jsonl</code>, <code>privacy_safe_errors.jsonl</code>, HTML queue, and formula-safe <code>CMS_PUBLISH_MANIFEST.csv</code> run 100% offline. Live Finalsite, WordPress, Squarespace, and Google Drive API uploads require institution credentials.</p>
</div></footer>
<script id="queue-decisions-data" type="application/json">${safeJsonForScript(exportDecisionsPayload)}</script>
<script>
(function () {
  var activeGate = 'ALL';
  var search = document.getElementById('queue-search');
  var resetBtn = document.getElementById('reset-btn');
  var statusEl = document.getElementById('queue-status');
  var emptyRow = document.getElementById('empty-row');
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var rows = Array.prototype.slice.call(document.querySelectorAll('#queue-rows tr[data-q]'));
  var safeReviver = ${safeReviver.toString()};
  var decisionsData = [];
  try { decisionsData = JSON.parse(document.getElementById('queue-decisions-data').textContent || '[]', safeReviver); } catch (_) {}

  function applyFilters() {
    var term = (search.value || '').toLowerCase().trim();
    var shown = 0;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var okG = activeGate === 'ALL' || r.dataset.gate === activeGate || (activeGate === 'STALE' && r.dataset.stale === '1');
      var okQ = !term || r.dataset.q.indexOf(term) !== -1;
      var vis = okG && okQ;
      r.hidden = !vis;
      if (vis) shown++;
    }
    emptyRow.hidden = shown > 0;
    resetBtn.hidden = (activeGate === 'ALL' && !term);
    statusEl.textContent = 'Showing ' + shown + ' of ' + rows.length;
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeGate = btn.dataset.gate;
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      applyFilters();
    });
  });
  search.addEventListener('input', applyFilters);
  resetBtn.addEventListener('click', function () {
    activeGate = 'ALL';
    search.value = '';
    filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.gate === 'ALL' ? 'true' : 'false'); });
    applyFilters();
    search.focus();
  });

  function csvCell(v) {
    var raw = String(v == null ? '' : v);
    var danger = /^\\s*[=+\\-@]|^[\\t\\r\\n]/.test(raw);
    var s = raw.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n');
    if (danger) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function downloadText(filename, text, mime) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  document.getElementById('export-csv-btn').addEventListener('click', function () {
    var vis = rows.filter(function (r) { return !r.hidden; });
    if (!vis.length) { statusEl.textContent = 'No visible rows to export.'; return; }
    var lines = [['Title', 'TriageTier', 'QualityGate', 'Attestation', 'SHA256_12'].map(csvCell).join(',')];
    vis.forEach(function (r) {
      var th = r.querySelector('th strong');
      var tds = r.querySelectorAll('td');
      lines.push([th ? th.textContent.trim() : '', r.dataset.tier, r.dataset.gate, tds[2] ? tds[2].textContent.trim() : '', tds[3] ? tds[3].textContent.trim() : ''].map(csvCell).join(','));
    });
    downloadText('day2-review-queue.csv', lines.join('\\r\\n') + '\\r\\n', 'text/csv;charset=utf-8');
    statusEl.textContent = 'Exported ' + vis.length + ' visible row(s) to CSV.';
  });

  document.getElementById('export-json-btn').addEventListener('click', function () {
    downloadText('day2-review-decisions.json', JSON.stringify({ schema: '${SCHEMA_VERSION}', disclaimer: ${safeJsonForScript(disclaimer)}, decisions: decisionsData }, null, 2) + '\\n', 'application/json;charset=utf-8');
    statusEl.textContent = 'Exported ' + decisionsData.length + ' review decision record(s) to JSON.';
  });

  document.getElementById('copy-checklist-btn').addEventListener('click', function () {
    var text = document.getElementById('checklist-text').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { statusEl.textContent = 'Copied reviewer checklist to clipboard.'; }).catch(function () { statusEl.textContent = 'Select and copy the checklist above.'; });
    } else {
      statusEl.textContent = 'Select and copy the checklist above.';
    }
  });
})();
</script>
</body>
</html>
`;
}

function writeQueueArtifacts(rootDir, state) {
  const absRoot = path.resolve(rootDir);
  writeFileAtomic(path.join(absRoot, 'queue_state.json'), JSON.stringify(state, null, 2) + '\n');
  writeFileAtomic(path.join(absRoot, 'CMS_PUBLISH_MANIFEST.csv'), buildCmsManifestCsv(state));
  writeFileAtomic(path.join(absRoot, 'REVIEW_QUEUE.html'), renderReviewQueueHtml(state));
}

function initWorkspace(rootDir) {
  const absRoot = path.resolve(rootDir);
  fs.mkdirSync(absRoot, { recursive: true });
  for (const sub of WORKSPACE_DIRS) {
    fs.mkdirSync(path.join(absRoot, sub), { recursive: true });
  }
  const sp = stateFilePath(absRoot);
  const state = fs.existsSync(sp) ? loadState(absRoot) : createEmptyState();
  writeQueueArtifacts(absRoot, state);
  return { rootDir: absRoot, state, counts: computeGateCounts(state.items) };
}

function walkInboxFiles(inboxDir, realInbox, currentDir, acc, rejected, rootDirForLog) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const ent of entries) {
    const abs = path.join(currentDir, ent.name);
    const rel = path.relative(inboxDir, abs).replace(/\\/g, '/');
    let lstat;
    try {
      lstat = fs.lstatSync(abs);
    } catch (_) {
      rejected.push({ path: rel, reason: 'stat_failed' });
      if (rootDirForLog) {
        logPrivacySafeFailure(rootDirForLog, { stage: 'ingest', errorCode: 'STAT_FAILED', recoverable: true });
      }
      continue;
    }
    if (lstat.isSymbolicLink()) {
      rejected.push({ path: rel, reason: 'symlink_rejected' });
      if (rootDirForLog) {
        logPrivacySafeFailure(rootDirForLog, { stage: 'ingest', errorCode: 'SYMLINK_REJECTED', recoverable: false });
      }
      continue;
    }
    if (!isInsideRealDir(realInbox, abs)) {
      rejected.push({ path: rel, reason: 'path_escape_rejected' });
      if (rootDirForLog) {
        logPrivacySafeFailure(rootDirForLog, { stage: 'ingest', errorCode: 'PATH_ESCAPE_REJECTED', recoverable: false });
      }
      continue;
    }
    if (lstat.isDirectory()) {
      walkInboxFiles(inboxDir, realInbox, abs, acc, rejected, rootDirForLog);
    } else if (lstat.isFile()) {
      acc.push({ abs, rel });
    }
  }
}

function makeTitleFromRel(relPath) {
  const base = path.basename(relPath, path.extname(relPath));
  return base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim() || base;
}

async function scanAndIngest(rootDir, opts = {}) {
  const absRoot = path.resolve(rootDir);
  const dryRun = Boolean(opts.dryRun);
  const processor = typeof opts.processor === 'function' ? opts.processor : null;
  const inboxDir = path.join(absRoot, 'inbox');
  if (!fs.existsSync(inboxDir)) {
    throw new Error(`Inbox directory not found: ${inboxDir}. Run init first.`);
  }
  const realInbox = fs.realpathSync(inboxDir);
  const state = loadState(absRoot);
  const seenHashes = new Set(state.items.map((it) => it.sha256));

  const rejected = [];
  if (Array.isArray(opts.validatePaths)) {
    for (const p of opts.validatePaths) {
      try {
        const { cleanRel, resolvedTarget } = resolveSafeChild(inboxDir, p);
        if (fs.existsSync(resolvedTarget)) {
          const st = fs.lstatSync(resolvedTarget);
          if (st.isSymbolicLink() || !isInsideRealDir(realInbox, resolvedTarget)) {
            rejected.push({ path: cleanRel, reason: 'symlink_or_escape_rejected' });
          }
        }
      } catch (err) {
        rejected.push({ path: String(p), reason: err.message });
      }
    }
  }

  const found = [];
  walkInboxFiles(inboxDir, realInbox, inboxDir, found, rejected, dryRun ? null : absRoot);

  const ingested = [];
  const duplicates = [];
  const skipped = [];
  const nowIso = opts.nowIso || new Date().toISOString();

  for (const f of found) {
    const fileType = classifyFileType(f.rel);
    if (!fileType) {
      skipped.push({ path: f.rel, reason: 'unsupported_extension' });
      continue;
    }
    const { sha256, bytes, headBuf } = sha256File(f.abs);
    if (seenHashes.has(sha256)) {
      duplicates.push({ path: f.rel, sha256 });
      continue;
    }

    const triageTier = classifyDefaultTriage(f.rel);
    const heuristic = inspectGenericHeuristics(fileType, headBuf, f.rel);
    let qualityGate = heuristic.qualityGate;
    let reasons = heuristic.reasons.slice();
    let title = makeTitleFromRel(f.rel);
    let processorMeta = null;

    if (processor) {
      try {
        const pRes = await processor({
          absPath: f.abs,
          sourceRelPath: f.rel,
          fileType,
          sha256,
          bytes,
          triageTier,
          dryRun,
        });
        if (pRes && typeof pRes === 'object') {
          if (pRes.title && typeof pRes.title === 'string') title = pRes.title;
          // Fail-closed: ingestion never auto-approves and never clears OCR_PENDING/REQUIRES_RE_EXTRACTION.
          if (pRes.qualityGate === 'REQUIRES_RE_EXTRACTION' || pRes.qualityGate === 'OCR_PENDING' || pRes.qualityGate === 'NEEDS_HUMAN_QA') {
            qualityGate = pRes.qualityGate;
            if (Array.isArray(pRes.reasons) && pRes.reasons.length) {
              reasons = pRes.reasons.map(String);
            }
          } else if (pRes.qualityGate === 'APPROVED_FOR_PUBLISH') {
            if (qualityGate !== 'OCR_PENDING' && qualityGate !== 'REQUIRES_RE_EXTRACTION') {
              qualityGate = 'NEEDS_HUMAN_QA';
            }
            const extra = Array.isArray(pRes.reasons) ? pRes.reasons.map(String) : [];
            const merged = reasons.concat(extra, ['processor_requested_auto_approve_capped_fail_closed']);
            reasons = Array.from(new Set(merged));
          } else if (Array.isArray(pRes.reasons) && pRes.reasons.length) {
            reasons = pRes.reasons.map(String);
          }
          processorMeta = pRes.meta || null;
        }
      } catch (err) {
        qualityGate = 'REQUIRES_RE_EXTRACTION';
        reasons = ['processor_error'];
        if (!dryRun) {
          logPrivacySafeFailure(absRoot, {
            stage: 'processor',
            errorCode: (err && err.code) ? String(err.code) : 'PROCESSOR_ERROR',
            sha256Prefix: sha256.slice(0, 12),
            byteLength: bytes,
            recoverable: true,
          });
        }
      }
    }

    const id = `doc-${sha256.slice(0, 12)}`;
    const entry = {
      id,
      title,
      sourceRelPath: f.rel,
      fileType,
      sha256,
      bytes,
      triageTier,
      qualityGate,
      reasons,
      needsHumanReview: true,
      complianceClaim: false,
      ingestedAt: nowIso,
      signOff: { drafter: null, reviewer: null, legal_approver: null },
      derivedArtifacts: {},
      hasStaleArtifacts: false,
      decision: null,
      reviewer: null,
      role: null,
      reviewedAt: null,
      notes: '',
      ...(processorMeta ? { processorMeta } : {}),
      history: [{ at: nowIso, event: 'ingested', qualityGate, reasons }],
    };

    seenHashes.add(sha256);
    ingested.push(entry);
    if (!dryRun) {
      state.items.push(entry);
      const draftNotePath = path.join(absRoot, 'drafts', `${id}.intake.json`);
      writeFileAtomic(draftNotePath, JSON.stringify(entry, null, 2) + '\n');
      appendAuditLog(absRoot, {
        ts: nowIso,
        docId: id,
        stage: 'ingest',
        actor: 'system',
        role: 'pipeline',
        decision: 'ingested',
        prevGate: null,
        nextGate: qualityGate,
        contentSha256: sha256,
      });
    }
  }

  if (!dryRun) {
    state.updatedAt = nowIso;
    writeQueueArtifacts(absRoot, state);
  }

  return {
    rootDir: absRoot,
    dryRun,
    ingested,
    duplicates,
    skipped,
    rejected,
    counts: computeGateCounts(dryRun ? state.items.concat(ingested) : state.items),
  };
}

function registerDerivedArtifact(rootDir, opts = {}) {
  const absRoot = path.resolve(rootDir);
  const id = String(opts.id || '').trim();
  const kind = String(opts.kind || '').trim();
  const sourceHtmlSha256 = String(opts.sourceHtmlSha256 || '').trim().toLowerCase();
  if (!id) throw new Error('Missing required field: id');
  if (!DERIVED_ARTIFACT_KINDS.includes(kind)) {
    throw new Error(`Invalid derived artifact kind "${kind}". Allowed: ${DERIVED_ARTIFACT_KINDS.join(', ')}`);
  }
  if (!/^[0-9a-f]{64}$/.test(sourceHtmlSha256)) {
    throw new Error('sourceHtmlSha256 must be a 64-char hex SHA-256 string.');
  }
  const state = loadState(absRoot);
  const item = state.items.find((it) => it.id === id);
  if (!item) throw new Error(`Queue item not found: ${id}`);

  const nowIso = opts.nowIso || new Date().toISOString();
  if (!item.derivedArtifacts || typeof item.derivedArtifacts !== 'object') item.derivedArtifacts = {};
  item.derivedArtifacts[kind] = {
    path: opts.artifactPath ? validateSafeRelativePath(opts.artifactPath) : null,
    sha256: opts.artifactSha256 ? String(opts.artifactSha256).toLowerCase() : null,
    sourceHtmlSha256,
    status: 'CURRENT',
    generatedAt: nowIso,
  };
  const remainingStale = listStaleArtifactKinds(item);
  item.hasStaleArtifacts = remainingStale.length > 0;
  state.updatedAt = nowIso;
  writeQueueArtifacts(absRoot, state);
  return { rootDir: absRoot, item, remainingStale };
}

function detectAndInvalidateStaleArtifacts(rootDir, targetId = null, opts = {}) {
  const absRoot = path.resolve(rootDir);
  const state = loadState(absRoot);
  const nowIso = opts.nowIso || new Date().toISOString();
  const inboxDir = path.join(absRoot, 'inbox');
  const realInbox = fs.existsSync(inboxDir) ? fs.realpathSync(inboxDir) : null;
  const invalidated = [];
  let changed = false;

  const candidates = targetId
    ? state.items.filter((it) => it.id === targetId)
    : state.items;

  if (targetId && candidates.length === 0) {
    throw new Error(`Queue item not found: ${targetId}`);
  }

  for (const item of candidates) {
    const derived = item.derivedArtifacts && typeof item.derivedArtifacts === 'object' ? item.derivedArtifacts : {};
    const keys = Object.keys(derived);
    if (!keys.length) continue;

    let currentHtmlSha256 = opts.currentHtmlSha256 ? String(opts.currentHtmlSha256).trim().toLowerCase() : '';
    if (!currentHtmlSha256 && item.fileType === 'html' && realInbox) {
      try {
        const { resolvedTarget } = resolveSafeChild(inboxDir, item.sourceRelPath);
        if (fs.existsSync(resolvedTarget) && !fs.lstatSync(resolvedTarget).isSymbolicLink() && isInsideRealDir(realInbox, resolvedTarget)) {
          currentHtmlSha256 = sha256File(resolvedTarget).sha256;
        }
      } catch (_) {
        logPrivacySafeFailure(absRoot, {
          stage: 'stale_check',
          errorCode: 'SOURCE_HASH_UNAVAILABLE',
          sha256Prefix: item.sha256.slice(0, 12),
          byteLength: item.bytes,
          recoverable: true,
        });
      }
    }
    if (!currentHtmlSha256) continue;

    const itemStaleKinds = [];
    for (const kind of keys) {
      const meta = derived[kind];
      if (!meta || typeof meta !== 'object') continue;
      if (meta.sourceHtmlSha256 && meta.sourceHtmlSha256 !== currentHtmlSha256 && meta.status !== 'STALE_REGENERATION_REQUIRED') {
        meta.status = 'STALE_REGENERATION_REQUIRED';
        meta.invalidatedAt = nowIso;
        meta.currentHtmlSha256 = currentHtmlSha256;
        itemStaleKinds.push(kind);
      }
    }

    if (itemStaleKinds.length > 0) {
      changed = true;
      item.hasStaleArtifacts = true;
      const prevGate = item.qualityGate;
      const so = ensureSignOffObject(item);
      if (so.legal_approver || prevGate === 'APPROVED_FOR_PUBLISH') {
        if (!so.legal_approver) so.legal_approver = {};
        so.legal_approver.status = 'NEEDS_RE_APPROVAL';
        so.legal_approver.invalidatedAt = nowIso;
        item.qualityGate = 'NEEDS_RE_APPROVAL';
        item.needsHumanReview = true;
        item.complianceClaim = false;
      }
      if (!Array.isArray(item.history)) item.history = [];
      item.history.push({ at: nowIso, event: 'stale_invalidation', staleArtifacts: itemStaleKinds, prevGate, nextGate: item.qualityGate });
      appendAuditLog(absRoot, {
        ts: nowIso,
        docId: item.id,
        stage: 'stale_check',
        actor: 'system',
        role: 'pipeline',
        decision: `invalidated:${itemStaleKinds.join(',')}`,
        prevGate,
        nextGate: item.qualityGate,
        contentSha256: currentHtmlSha256,
      });
      invalidated.push({ id: item.id, staleArtifacts: itemStaleKinds, prevGate, nextGate: item.qualityGate });
    }
  }

  if (changed) {
    state.updatedAt = nowIso;
    writeQueueArtifacts(absRoot, state);
  }
  return { rootDir: absRoot, invalidated, counts: computeGateCounts(state.items) };
}

function recordReviewDecision(rootDir, opts = {}) {
  const absRoot = path.resolve(rootDir);
  const id = String(opts.id || '').trim();
  const decision = String(opts.decision || '').trim().toLowerCase();
  const stage = String(opts.stage || 'reviewer').trim().toLowerCase();
  const reviewer = String(opts.reviewer || '').trim();
  const role = String(opts.role || '').trim() || stage;
  const notes = String(opts.notes || '').trim();

  if (!id) throw new Error('Missing required field: id');
  if (!ALLOWED_STAGES.includes(stage)) {
    throw new Error(`Invalid stage "${stage}". Allowed: ${ALLOWED_STAGES.join(', ')}`);
  }
  if (!Object.prototype.hasOwnProperty.call(ALLOWED_DECISIONS, decision)) {
    throw new Error(`Invalid decision "${decision}". Allowed: ${Object.keys(ALLOWED_DECISIONS).join(', ')}`);
  }
  if (!reviewer) throw new Error('Missing required field: reviewer');

  const state = loadState(absRoot);
  const item = state.items.find((it) => it.id === id);
  if (!item) throw new Error(`Queue item not found: ${id}`);

  const so = ensureSignOffObject(item);
  const prevGate = item.qualityGate;
  const staleKinds = listStaleArtifactKinds(item);

  // Role-gated progression & fail-closed guards
  if (stage === 'reviewer' && decision === 'approved') {
    if (!so.drafter || so.drafter.decision !== 'approved') {
      throw new Error('Stage gate blocked: drafter approval is required before reviewer approval.');
    }
    if (prevGate === 'REQUIRES_RE_EXTRACTION' || prevGate === 'OCR_PENDING') {
      throw new Error(`Stage gate blocked: cannot approve reviewer stage while qualityGate is ${prevGate}.`);
    }
  }

  if (stage === 'legal_approver' && decision === 'approved') {
    if (!so.drafter || so.drafter.decision !== 'approved') {
      throw new Error('Legal approval blocked: drafter stage must be approved first.');
    }
    if (!so.reviewer || so.reviewer.decision !== 'approved') {
      throw new Error('Legal approval blocked: reviewer stage must be approved first.');
    }
    if (prevGate === 'REQUIRES_RE_EXTRACTION' || prevGate === 'OCR_PENDING') {
      throw new Error(`Legal approval blocked: qualityGate is ${prevGate}.`);
    }
    if (item.hasStaleArtifacts || staleKinds.length > 0) {
      throw new Error(`Legal approval blocked: stale derived artifact(s) require regeneration (${staleKinds.join(', ') || 'flagged'}).`);
    }
  }

  const nowIso = opts.nowIso || new Date().toISOString();
  let newGate;
  if (decision === 'rejected') {
    newGate = 'REJECTED';
  } else if (decision === 'needs_rework') {
    newGate = 'REQUIRES_RE_EXTRACTION';
  } else if (stage === 'drafter') {
    newGate = (prevGate === 'REQUIRES_RE_EXTRACTION' || prevGate === 'OCR_PENDING') ? prevGate : 'NEEDS_HUMAN_QA';
  } else if (stage === 'reviewer') {
    newGate = staleKinds.length > 0 ? 'NEEDS_RE_APPROVAL' : 'NEEDS_LEGAL_APPROVAL';
  } else {
    newGate = 'APPROVED_FOR_PUBLISH';
  }

  so[stage] = {
    actor: reviewer,
    role,
    decision,
    status: decision === 'approved' ? 'APPROVED' : decision.toUpperCase(),
    at: nowIso,
    notes,
  };

  item.qualityGate = newGate;
  item.decision = decision;
  item.reviewer = reviewer;
  item.role = role;
  item.reviewedAt = nowIso;
  item.notes = notes;
  item.needsHumanReview = (newGate !== 'APPROVED_FOR_PUBLISH');
  item.complianceClaim = false;
  if (!Array.isArray(item.history)) item.history = [];
  item.history.push({ at: nowIso, event: 'decision', stage, decision, prevGate, nextGate: newGate, reviewer, role, notes });

  const outDirName = newGate === 'APPROVED_FOR_PUBLISH'
    ? 'approved'
    : (decision === 'rejected' ? 'rejected' : 'drafts');
  const outDirPath = path.join(absRoot, outDirName);
  const { resolvedTarget: decisionRecordPath } = resolveSafeChild(outDirPath, `${item.id}.${stage}.decision.json`);
  writeFileAtomic(decisionRecordPath, JSON.stringify({
    schema: SCHEMA_VERSION,
    id: item.id,
    title: item.title,
    sourceRelPath: item.sourceRelPath,
    sha256: item.sha256,
    stage,
    decision,
    prevGate,
    qualityGate: newGate,
    reviewer,
    role,
    reviewedAt: nowIso,
    notes,
    complianceClaim: false,
    originalRetainedInInbox: true,
    disclaimer: ADVISORY_DISCLAIMER,
  }, null, 2) + '\n');

  appendAuditLog(absRoot, {
    ts: nowIso,
    docId: item.id,
    stage,
    actor: reviewer,
    role,
    decision,
    prevGate,
    nextGate: newGate,
    contentSha256: item.sha256,
  });

  state.updatedAt = nowIso;
  writeQueueArtifacts(absRoot, state);
  return { rootDir: absRoot, item, decisionRecordPath, counts: computeGateCounts(state.items) };
}

module.exports = {
  SCHEMA_VERSION,
  ADVISORY_DISCLAIMER,
  AUDIT_LOG_FILE,
  PRIVACY_ERR_FILE,
  WORKSPACE_DIRS,
  ALLOWED_GATES,
  ALLOWED_STAGES,
  ALLOWED_DECISIONS,
  DERIVED_ARTIFACT_KINDS,
  CONNECTOR_BOUNDARY,
  escapeHtml,
  safeJsonForScript,
  csvEscape,
  validateSafeRelativePath,
  resolveSafeChild,
  classifyFileType,
  classifyDefaultTriage,
  initWorkspace,
  loadState,
  scanAndIngest,
  registerDerivedArtifact,
  detectAndInvalidateStaleArtifacts,
  recordReviewDecision,
  verifyAuditLogChain,
  logPrivacySafeFailure,
  buildCmsManifestCsv,
  renderReviewQueueHtml,
  writeQueueArtifacts,
};
