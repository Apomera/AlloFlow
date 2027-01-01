'use strict';

/**
 * AlloFlow — Standalone Non-Technical Browser Review Workbench Builder.
 *
 * Generates a single self-contained, zero-egress, offline-first HTML app
 * (`WORKBENCH.html`) that works on both `file://` and `https://` under a
 * strict Content Security Policy (`default-src 'none'; script-src 'unsafe-inline';
 * style-src 'unsafe-inline'; img-src data:; frame-src 'self'; base-uri 'none'; form-action 'none'`).
 *
 * Zero external npm dependencies, zero Chromium, zero network calls.
 *
 * Honesty contract: Automated checks never certify legal WCAG, Section 508,
 * EN 301 549, PDF/UA, Title VI, or ADA Title II conformance. Approval is
 * strictly fail-closed and requires authorized human review.
 */

let ADVISORY_DISCLAIMER = 'Automated pre-screen generated on-device by AlloFlow MCP. Advisory only — does not certify legal WCAG, Section 508, EN 301 549, PDF/UA, or ADA Title II conformance. Human assistive-technology review is required.';
try {
  const compliance = require('./remediation_compliance_exports.cjs');
  if (compliance && typeof compliance.ADVISORY_DISCLAIMER === 'string' && compliance.ADVISORY_DISCLAIMER.trim()) {
    ADVISORY_DISCLAIMER = compliance.ADVISORY_DISCLAIMER;
  }
} catch (_) {
  // Standalone fallback disclaimer remains active.
}

const OcrPreReview = require('./ocr_pre_review_qa.cjs');
const WORKBENCH_SCHEMA = 'alloflow.review_workbench.v1';
const QUEUE_SCHEMA = 'alloflow.day2_intake_queue.v1';
const WORKBENCH_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; frame-src 'self'; base-uri 'none'; form-action 'none'";
const MAX_IMPORT_BYTES = 25 * 1024 * 1024;

const REVIEWER_ROLES = Object.freeze([
  'at_specialist',
  'mmc_native_speaker',
  'comms_lead',
  'ada_coordinator',
  'legal_approver',
]);

const ROLES = Object.freeze([
  Object.freeze({ id: 'drafter', label: 'Drafter (Prep / Remediation)' }),
  Object.freeze({ id: 'reviewer', label: 'Reviewer (AT & Bilingual QA)' }),
  Object.freeze({ id: 'at_specialist', label: 'AT Specialist (NVDA / JAWS / VoiceOver)' }),
  Object.freeze({ id: 'mmc_native_speaker', label: 'MMC Native-Language Reviewer (Bilingual QA)' }),
  Object.freeze({ id: 'comms_lead', label: 'Communications Lead (Editorial & Links)' }),
  Object.freeze({ id: 'ada_coordinator', label: 'ADA Coordinator (Title II Program Sign-off)' }),
  Object.freeze({ id: 'legal_approver', label: 'Legal Approver (Final Publish Sign-off)' }),
]);

const ROLE_IDS = Object.freeze(ROLES.map((r) => r.id));

const DECISIONS = Object.freeze([
  Object.freeze({ id: 'approved', label: 'Approved (cleared by human reviewer for next publish step)' }),
  Object.freeze({ id: 'needs_rework', label: 'Needs Rework (return to Drafter queue)' }),
  Object.freeze({ id: 'rejected', label: 'Rejected (do not publish)' }),
]);

const DECISION_IDS = Object.freeze(DECISIONS.map((d) => d.id));

const BLOCKED_GATES = Object.freeze(['REQUIRES_RE_EXTRACTION', 'OCR_PENDING']);

const RUBRIC_ITEMS = Object.freeze([
  Object.freeze({
    id: 'readingOrder',
    label: 'NVDA / JAWS / VoiceOver reading order',
    description: 'Headings (H1–H6), reading sequence, keyboard focus order, and language attributes match the visual source.',
  }),
  Object.freeze({
    id: 'tableHeaders',
    label: 'Table headers & scope',
    description: 'Data tables use real table markup with accurate row/column headers, scope, and captions (or confirmed N/A).',
  }),
  Object.freeze({
    id: 'imageAlt',
    label: 'Image alt accuracy',
    description: 'Informative images, diagrams, and charts carry accurate concise alt text; decorative visuals are marked empty/artifact (or confirmed N/A).',
  }),
  Object.freeze({
    id: 'acroformKeyboard',
    label: 'AcroForm keyboard & labels',
    description: 'Interactive form fields have programmatic labels, logical tab order, required hints, and keyboard-only usability (or confirmed N/A).',
  }),
  Object.freeze({
    id: 'numbersDatesUrls',
    label: 'Numbers, dates & URLs preserved',
    description: 'Signed values (e.g., -5%, -$12), dates, phone numbers, citations, URLs, and bilingual terms match the original source.',
  }),
]);

const QUEUE_TABS = Object.freeze([
  Object.freeze({ id: 'all', label: 'All' }),
  Object.freeze({ id: 'drafter', label: 'Drafter Queue' }),
  Object.freeze({ id: 'reviewer', label: 'Reviewer Queue' }),
  Object.freeze({ id: 'legal_approver', label: 'Legal Approver Queue' }),
  Object.freeze({ id: 'stale', label: 'Stale (Needs Rebuild)' }),
  Object.freeze({ id: 'blocked', label: 'Blocked' }),
]);

const HOTSPOT_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'all', label: 'All Hotspots' }),
  Object.freeze({ id: 'math', label: 'Math' }),
  Object.freeze({ id: 'tables', label: 'Tables' }),
  Object.freeze({ id: 'images', label: 'Images' }),
  Object.freeze({ id: 'forms', label: 'Forms' }),
  Object.freeze({ id: 'headings', label: 'Headings' }),
]);

function matchesHotspotCategory(item, categoryId) {
  if (!categoryId || categoryId === 'all') return true;
  if (!item || typeof item !== 'object') return false;
  const cat = String(categoryId).toLowerCase();
  const explicit = Array.isArray(item.hotspotCategories)
    ? item.hotspotCategories.map((x) => String(x || '').toLowerCase())
    : [];
  if (explicit.includes(cat)) return true;
  const haystack = [
    Array.isArray(item.reasons) ? item.reasons.join(' ') : '',
    Array.isArray(item.hotspots) ? item.hotspots.map((h) => (typeof h === 'string' ? h : (h && (h.category || h.type || h.label || h.message)) || '')).join(' ') : '',
    String(item.title || ''),
    String(item.notes || ''),
  ].join(' ').toLowerCase();
  if (cat === 'math') return /\b(?:math|mathml|latex|temml|katex|equation|formula|nemeth)\b/.test(haystack);
  if (cat === 'tables') return /\b(?:table|tables|header|headers|colspan|rowspan|th|caption|kerning)\b/.test(haystack);
  if (cat === 'images') return /\b(?:image|images|alt|figure|graphic|diagram|chart|svg|ocr|scan)\b/.test(haystack);
  if (cat === 'forms') return /\b(?:form|forms|acroform|widget|radio|checkbox|input|fillable|field)\b/.test(haystack);
  if (cat === 'headings') return /\b(?:heading|headings|outline|reading[_ ]order|landmark|skip[_ ]link|toc|h[1-6])\b/.test(haystack);
  return true;
}

const CSV_HEADERS = Object.freeze([
  'ID',
  'Title',
  'SourceRelativePath',
  'FileType',
  'SHA256',
  'TriageTier',
  'QualityGate',
  'Stale',
  'Blocked',
  'LegalApproveBlocked',
  'BlockReasons',
  'Decision',
  'Reviewer',
  'Role',
  'ReviewedAt',
  'RubricCompleted',
  'RubricReadingOrder',
  'RubricTableHeaders',
  'RubricImageAlt',
  'RubricAcroFormKeyboard',
  'RubricNumbersDatesUrls',
  'Notes',
  'ComplianceClaim',
  'AdvisoryOnly',
]);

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

function safeJsonReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
    return undefined;
  }
  return value;
}

function csvEscape(value) {
  const raw = String(value == null ? '' : value);
  let normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const dangerous = /^\s*[=+\-@]|^[\t\r\n\v\f]/.test(normalized);
  if (dangerous) normalized = "'" + normalized;
  return '"' + normalized.replace(/"/g, '""') + '"';
}

function sanitizeRelativeUrl(rawInput) {
  if (typeof rawInput !== 'string') return '';
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return '';
  if (trimmed.indexOf('\\') !== -1) return '';
  if (trimmed.charAt(0) === '/' || /^[a-zA-Z]:/.test(trimmed)) return '';
  if (/^[a-zA-Z][a-zA-Z0-9+.\-]*:/.test(trimmed)) return '';

  let check = trimmed;
  for (let round = 0; round < 3; round++) {
    let decoded;
    try {
      decoded = decodeURIComponent(check);
    } catch (_) {
      return '';
    }
    if (decoded === check) break;
    check = decoded;
    if (/[\u0000-\u001f\u007f]/.test(check) || check.indexOf('\\') !== -1) return '';
    if (check.charAt(0) === '/' || /^[a-zA-Z]:/.test(check) || /^[a-zA-Z][a-zA-Z0-9+.\-]*:/.test(check)) return '';
  }

  const collapsed = check.replace(/\s+/g, '');
  if (/^[a-zA-Z][a-zA-Z0-9+.\-]*:/.test(collapsed) || collapsed.indexOf('//') === 0) return '';

  const pathPart = trimmed.split(/[?#]/)[0];
  const decodedPathPart = check.split(/[?#]/)[0];
  if (pathPart.indexOf(':') !== -1 || decodedPathPart.indexOf(':') !== -1) return '';
  if (decodedPathPart.charAt(0) === '/' || pathPart.charAt(0) === '/') return '';

  const rawSegs = pathPart.split('/');
  const decSegs = decodedPathPart.split('/');
  for (let i = 0; i < rawSegs.length; i++) {
    if (rawSegs[i] === '..') return '';
  }
  for (let j = 0; j < decSegs.length; j++) {
    if (decSegs[j] === '..') return '';
  }

  const cleanSegs = [];
  for (let k = 0; k < rawSegs.length; k++) {
    const seg = rawSegs[k];
    if (!seg || seg === '.') continue;
    cleanSegs.push(seg);
  }
  if (!cleanSegs.length) return '';

  const suffix = trimmed.slice(pathPart.length);
  return cleanSegs.join('/') + suffix;
}

function extractStaleDerivedKinds(derivedArtifacts) {
  if (!derivedArtifacts || typeof derivedArtifacts !== 'object') return [];
  const kinds = [];
  const keys = Object.keys(derivedArtifacts);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    const meta = derivedArtifacts[k];
    if (meta && typeof meta === 'object' && String(meta.status || '').toUpperCase() === 'STALE_REGENERATION_REQUIRED') {
      kinds.push(k);
    }
  }
  return kinds;
}

function getStaleReasons(item) {
  const out = [];
  if (!item || typeof item !== 'object') return out;
  const artifacts = item.artifacts && typeof item.artifacts === 'object' ? item.artifacts : null;

  if (item.stale === true || item.isStale === true || item.derivedStale === true || item.needsRebuild === true || item.hasStaleArtifacts === true) {
    out.push(typeof item.staleReason === 'string' && item.staleReason.trim()
      ? item.staleReason.trim()
      : 'Derived artifacts are marked stale and require rebuild.');
  }
  if (item.staleArtifacts === true) {
    out.push('Derived artifacts are marked stale (staleArtifacts=true).');
  } else if (Array.isArray(item.staleArtifacts) && item.staleArtifacts.length > 0) {
    const names = item.staleArtifacts.map((v) => String(v || '').trim()).filter(Boolean).slice(0, 8);
    out.push('Stale derived artifact(s): ' + (names.length ? names.join(', ') : 'unspecified'));
  }
  const staleDerivedKinds = extractStaleDerivedKinds(item.derivedArtifacts);
  if (staleDerivedKinds.length > 0) {
    out.push('STALE_REGENERATION_REQUIRED: ' + staleDerivedKinds.join(', '));
  }
  if (item.artifactStatus === 'stale' || item.rebuildStatus === 'stale' || item.qualityGate === 'STALE' || item.qualityGate === 'NEEDS_RE_APPROVAL') {
    out.push('Artifact status is stale / NEEDS_RE_APPROVAL and must be rebuilt before approval.');
  }
  if (artifacts && (artifacts.stale === true || artifacts.isStale === true || artifacts.needsRebuild === true)) {
    out.push('Linked artifacts bundle is flagged stale.');
  }
  if (typeof item.sha256 === 'string' && item.sha256.trim() && typeof item.derivedFromSha256 === 'string' && item.derivedFromSha256.trim() && item.sha256.trim() !== item.derivedFromSha256.trim()) {
    out.push('Source SHA-256 differs from derivedFromSha256 (source updated after build).');
  }
  if (typeof item.sourceSha256 === 'string' && item.sourceSha256.trim() && typeof item.derivedFromSha256 === 'string' && item.derivedFromSha256.trim() && item.sourceSha256.trim() !== item.derivedFromSha256.trim()) {
    out.push('sourceSha256 differs from derivedFromSha256 (source updated after build).');
  }
  if (typeof item.sourceUpdatedAt === 'string' && typeof item.remediatedUpdatedAt === 'string') {
    const srcMs = Date.parse(item.sourceUpdatedAt);
    const remMs = Date.parse(item.remediatedUpdatedAt);
    if (Number.isFinite(srcMs) && Number.isFinite(remMs) && remMs < srcMs) {
      out.push('Remediated artifact timestamp is older than source document timestamp.');
    }
  }
  if (Array.isArray(item.reasons)) {
    for (let i = 0; i < item.reasons.length; i++) {
      const r = String(item.reasons[i] || '');
      if (/(?:^|[^a-z0-9])(?:stale|needs_rebuild|derived_stale|needs_re_approval)(?:[^a-z0-9]|$)/i.test(r)) {
        out.push('Queue reason: ' + r);
      }
    }
  }
  return Array.from(new Set(out));
}

function isItemStale(item) {
  return getStaleReasons(item).length > 0;
}

function isItemBlocked(item) {
  const gate = item && typeof item.qualityGate === 'string' ? item.qualityGate : '';
  return gate === 'REQUIRES_RE_EXTRACTION' || gate === 'OCR_PENDING';
}

function getLegalApproveBlockReasons(item) {
  const reasons = [];
  if (!item || typeof item !== 'object') {
    reasons.push('Missing document record.');
    return reasons;
  }
  const gate = String(item.qualityGate || '');
  if (gate === 'REQUIRES_RE_EXTRACTION') {
    reasons.push('Quality gate is REQUIRES_RE_EXTRACTION — document must be re-extracted and remediated before legal approval.');
  }
  if (gate === 'OCR_PENDING') {
    reasons.push('Quality gate is OCR_PENDING — OCR and human accuracy verification must complete before legal approval.');
  }
  const staleList = getStaleReasons(item);
  for (let i = 0; i < staleList.length; i++) {
    reasons.push(staleList[i]);
  }
  return reasons;
}

function matchesQueueTab(item, tabId) {
  if (!item || typeof item !== 'object') return false;
  const blocked = isItemBlocked(item);
  const stale = isItemStale(item);
  const gate = String(item.qualityGate || '');
  const assigned = String(item.assignedRole || '').toLowerCase();
  const decision = String(item.decision || '').toLowerCase();
  switch (tabId) {
    case 'all':
      return true;
    case 'blocked':
      return blocked;
    case 'stale':
      return stale;
    case 'drafter':
      return blocked || stale || decision === 'needs_rework' || assigned === 'drafter';
    case 'reviewer':
      return !blocked && !stale && gate === 'NEEDS_HUMAN_QA' && assigned !== 'legal_approver';
    case 'legal_approver':
      return !blocked && !stale && gate !== 'REJECTED' && (gate === 'NEEDS_LEGAL_APPROVAL' || gate === 'NEEDS_HUMAN_QA' || gate === 'APPROVED_FOR_PUBLISH' || assigned === 'legal_approver');
    default:
      return true;
  }
}

function normalizeRubric(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    readingOrder: src.readingOrder === true,
    tableHeaders: src.tableHeaders === true,
    imageAlt: src.imageAlt === true,
    acroformKeyboard: src.acroformKeyboard === true,
    numbersDatesUrls: src.numbersDatesUrls === true,
  };
}

function countRubricCompleted(rubric) {
  const r = normalizeRubric(rubric);
  let n = 0;
  for (let i = 0; i < RUBRIC_ITEMS.length; i++) {
    if (r[RUBRIC_ITEMS[i].id] === true) n += 1;
  }
  return n;
}

function sanitizeDerivedArtifacts(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  const keys = Object.keys(raw);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    const meta = raw[k];
    if (meta && typeof meta === 'object') {
      out[k] = { status: typeof meta.status === 'string' ? meta.status : '' };
    }
  }
  return out;
}

function normalizeItem(raw, index) {
  const it = raw && typeof raw === 'object' ? raw : {};
  const artifacts = it.artifacts && typeof it.artifacts === 'object' ? it.artifacts : {};
  const id = String(it.id || `doc-${index + 1}`).trim();
  const sourceRelPath = String(it.sourceRelPath || it.originalRelPath || it.originalPath || '').trim();
  const rawOriginal = it.originalUrl || it.originalPath || it.originalRelPath || artifacts.original || sourceRelPath || '';
  const rawRemediated = it.remediatedUrl || it.remediatedHtmlUrl || it.remediatedPath || it.remediatedRelPath || artifacts.remediatedHtml || artifacts.remediated || '';
  const rawReport = it.reportUrl || it.accessibilityReportUrl || it.a11yReportUrl || it.equalAccessReportUrl || artifacts.accessibilityReport || artifacts.report || '';

  const normalized = {
    id,
    title: String(it.title || sourceRelPath || id),
    sourceRelPath,
    fileType: String(it.fileType || '').toLowerCase() || (sourceRelPath.includes('.') ? sourceRelPath.split('.').pop().toLowerCase() : 'unknown'),
    sha256: String(it.sha256 || ''),
    derivedFromSha256: String(it.derivedFromSha256 || ''),
    sourceSha256: String(it.sourceSha256 || ''),
    sourceUpdatedAt: String(it.sourceUpdatedAt || ''),
    remediatedUpdatedAt: String(it.remediatedUpdatedAt || ''),
    bytes: Number.isFinite(Number(it.bytes)) && Number(it.bytes) >= 0 ? Number(it.bytes) : 0,
    triageTier: String(it.triageTier || 'UNCLASSIFIED'),
    qualityGate: String(it.qualityGate || 'NEEDS_HUMAN_QA'),
    reasons: Array.isArray(it.reasons) ? it.reasons.map((r) => String(r)) : [],
    needsHumanReview: it.needsHumanReview !== false,
    complianceClaim: false,
    assignedRole: typeof it.assignedRole === 'string' ? it.assignedRole.trim().toLowerCase() : '',
    stale: it.stale === true,
    isStale: it.isStale === true,
    derivedStale: it.derivedStale === true,
    needsRebuild: it.needsRebuild === true,
    hasStaleArtifacts: it.hasStaleArtifacts === true,
    derivedArtifacts: sanitizeDerivedArtifacts(it.derivedArtifacts),
    staleArtifacts: Array.isArray(it.staleArtifacts)
      ? it.staleArtifacts.map((s) => String(s))
      : (it.staleArtifacts === true),
    staleReason: typeof it.staleReason === 'string' ? it.staleReason : '',
    artifactStatus: typeof it.artifactStatus === 'string' ? it.artifactStatus : '',
    rebuildStatus: typeof it.rebuildStatus === 'string' ? it.rebuildStatus : '',
    artifacts: {
      stale: artifacts.stale === true,
      isStale: artifacts.isStale === true,
      needsRebuild: artifacts.needsRebuild === true,
    },
    originalUrlRaw: typeof rawOriginal === 'string' ? rawOriginal : '',
    remediatedUrlRaw: typeof rawRemediated === 'string' ? rawRemediated : '',
    reportUrlRaw: typeof rawReport === 'string' ? rawReport : '',
    decision: typeof it.decision === 'string' && DECISION_IDS.includes(it.decision.toLowerCase())
      ? it.decision.toLowerCase()
      : '',
    reviewer: typeof it.reviewer === 'string' ? it.reviewer : '',
    role: typeof it.role === 'string' && ROLE_IDS.includes(it.role.toLowerCase())
      ? it.role.toLowerCase()
      : '',
    reviewedAt: typeof it.reviewedAt === 'string' ? it.reviewedAt : '',
    notes: typeof it.notes === 'string' ? it.notes : '',
    rubric: normalizeRubric(it.rubric),
    ...(it.ocrPreReview && typeof it.ocrPreReview === 'object' ? { ocrPreReview: it.ocrPreReview } : {}),
  };

  normalized.originalUrl = sanitizeRelativeUrl(normalized.originalUrlRaw);
  normalized.remediatedUrl = sanitizeRelativeUrl(normalized.remediatedUrlRaw);
  normalized.reportUrl = sanitizeRelativeUrl(normalized.reportUrlRaw);
  return normalized;
}

function normalizeQueueState(rawState) {
  let source = rawState;
  if (typeof source === 'string') {
    source = JSON.parse(source, safeJsonReviver);
  }
  if (Array.isArray(source)) {
    source = { schema: QUEUE_SCHEMA, items: source };
  }
  if (!source || typeof source !== 'object') {
    return {
      schema: QUEUE_SCHEMA,
      updatedAt: '',
      disclaimer: ADVISORY_DISCLAIMER,
      items: [],
    };
  }
  const rawItems = Array.isArray(source.items) ? source.items : [];
  return {
    schema: typeof source.schema === 'string' ? source.schema : QUEUE_SCHEMA,
    updatedAt: typeof source.updatedAt === 'string' ? source.updatedAt : '',
    disclaimer: typeof source.disclaimer === 'string' && source.disclaimer.trim()
      ? source.disclaimer.trim()
      : ADVISORY_DISCLAIMER,
    items: rawItems.map((it, idx) => normalizeItem(it, idx)),
  };
}

function buildAuditCsv(items, decisionsById) {
  const list = Array.isArray(items) ? items : [];
  const dMap = decisionsById && typeof decisionsById === 'object' ? decisionsById : Object.create(null);
  const rows = [CSV_HEADERS.map(csvEscape).join(',')];
  for (let i = 0; i < list.length; i++) {
    const it = list[i] && typeof list[i] === 'object' ? list[i] : {};
    const rec = Object.prototype.hasOwnProperty.call(dMap, it.id) ? dMap[it.id] : null;
    const stale = isItemStale(it);
    const blocked = isItemBlocked(it);
    const blockReasons = getLegalApproveBlockReasons(it);
    const decision = rec ? rec.decision : (it.decision || '');
    const reviewer = rec ? rec.reviewer : (it.reviewer || '');
    const role = rec ? rec.role : (it.role || '');
    const reviewedAt = rec ? rec.reviewedAt : (it.reviewedAt || '');
    const notes = rec ? rec.notes : (it.notes || '');
    const rubric = normalizeRubric(rec ? rec.rubric : it.rubric);
    const completed = countRubricCompleted(rubric);
    rows.push([
      it.id || '',
      it.title || '',
      it.sourceRelPath || '',
      it.fileType || '',
      it.sha256 || '',
      it.triageTier || '',
      it.qualityGate || '',
      stale ? 'YES' : 'NO',
      blocked ? 'YES' : 'NO',
      blockReasons.length > 0 ? 'YES' : 'NO',
      blockReasons.join(' | '),
      decision,
      reviewer,
      role,
      reviewedAt,
      `${completed}/${RUBRIC_ITEMS.length}`,
      rubric.readingOrder ? 'YES' : 'NO',
      rubric.tableHeaders ? 'YES' : 'NO',
      rubric.imageAlt ? 'YES' : 'NO',
      rubric.acroformKeyboard ? 'YES' : 'NO',
      rubric.numbersDatesUrls ? 'YES' : 'NO',
      notes,
      'NO',
      'YES',
    ].map(csvEscape).join(','));
  }
  return rows.join('\r\n') + '\r\n';
}

function buildClientScript() {
  return `(function () {
  'use strict';

  var WORKBENCH_SCHEMA = ${safeJsonForScript(WORKBENCH_SCHEMA)};
  var QUEUE_SCHEMA = ${safeJsonForScript(QUEUE_SCHEMA)};
  var MAX_IMPORT_BYTES = ${MAX_IMPORT_BYTES};
  var ROLE_IDS = ${safeJsonForScript(ROLE_IDS)};
  var DECISION_IDS = ${safeJsonForScript(DECISION_IDS)};
  var RUBRIC_META = ${safeJsonForScript(RUBRIC_ITEMS)};
  var TAB_IDS = ${safeJsonForScript(QUEUE_TABS.map((t) => t.id))};
  var DEFAULT_DISCLAIMER = ${safeJsonForScript(ADVISORY_DISCLAIMER)};

  var state = {
    schema: QUEUE_SCHEMA,
    updatedAt: '',
    disclaimer: DEFAULT_DISCLAIMER,
    items: []
  };
  var decisionsById = Object.create(null);
  var activeTab = 'all';
  var activeHotspot = 'all';
  var HOTSPOT_IDS = ['all', 'math', 'tables', 'images', 'forms', 'headings'];
  var selectedId = '';
  var rightPaneMode = 'remediated';
  var dirtyCount = 0;

  var dom = {
    status: document.getElementById('wb-status'),
    updated: document.getElementById('wb-updated'),
    disclaimer: document.getElementById('wb-disclaimer-text'),
    fileInput: document.getElementById('queue-file-input'),
    searchInput: document.getElementById('queue-search'),
    resetFilterBtn: document.getElementById('reset-filter-btn'),
    exportJsonBtn: document.getElementById('export-json-btn'),
    exportCsvBtn: document.getElementById('export-csv-btn'),
    printBtn: document.getElementById('print-summary-btn'),
    dirtyBadge: document.getElementById('dirty-badge'),
    queueList: document.getElementById('queue-list'),
    queueCount: document.getElementById('queue-count-label'),
    tabBtns: Array.prototype.slice.call(document.querySelectorAll('.tab-btn[data-tab]')),
    hotspotBtns: Array.prototype.slice.call(document.querySelectorAll('.hotspot-btn[data-hotspot]') || []),
    prevDocBtn: document.getElementById('wb-prev-doc-btn'),
    nextDocBtn: document.getElementById('wb-next-doc-btn'),
    inspectorEmpty: document.getElementById('inspector-empty'),
    inspectorBody: document.getElementById('inspector-body'),
    docTitle: document.getElementById('doc-title'),
    docMeta: document.getElementById('doc-meta'),
    docBadges: document.getElementById('doc-badges'),
    docReasons: document.getElementById('doc-reasons'),
    staleAlert: document.getElementById('stale-alert'),
    staleAlertText: document.getElementById('stale-alert-text'),
    paneModeBtns: Array.prototype.slice.call(document.querySelectorAll('.pane-btn[data-pane]')),
    origStatus: document.getElementById('orig-pane-status'),
    origLink: document.getElementById('orig-open-link'),
    origFrame: document.getElementById('orig-frame'),
    rightHeading: document.getElementById('right-pane-heading'),
    rightStatus: document.getElementById('right-pane-status'),
    rightLink: document.getElementById('right-open-link'),
    rightFrame: document.getElementById('right-frame'),
    rubricCount: document.getElementById('rubric-count'),
    rubricForm: document.getElementById('decision-form'),
    reviewerName: document.getElementById('reviewer-name'),
    reviewerRole: document.getElementById('reviewer-role'),
    decisionRadios: Array.prototype.slice.call(document.querySelectorAll('input[name="decision"]')),
    decisionApproved: document.getElementById('decision-approved'),
    approveGuardBox: document.getElementById('approve-guard-reason'),
    roleNoteBox: document.getElementById('role-note-box'),
    decisionNotes: document.getElementById('decision-notes'),
    saveBtn: document.getElementById('save-decision-btn'),
    clearDraftBtn: document.getElementById('clear-draft-btn'),
    savedIndicator: document.getElementById('saved-indicator'),
    printSummaryBody: document.getElementById('print-summary-body'),
    printSummaryMeta: document.getElementById('print-summary-meta'),
    kpiTotal: document.getElementById('kpi-total'),
    kpiDrafter: document.getElementById('kpi-drafter'),
    kpiReviewer: document.getElementById('kpi-reviewer'),
    kpiLegal: document.getElementById('kpi-legal'),
    kpiStale: document.getElementById('kpi-stale'),
    kpiBlocked: document.getElementById('kpi-blocked'),
    kpiDecided: document.getElementById('kpi-decided')
  };

  function announce(msg) {
    if (dom.status) dom.status.textContent = String(msg || '');
  }

  function safeJsonReviver(key, value) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return undefined;
    }
    return value;
  }

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function sanitizeRelativeUrl(rawInput) {
    if (typeof rawInput !== 'string') return '';
    var trimmed = rawInput.trim();
    if (!trimmed) return '';
    if (/[\\u0000-\\u001f\\u007f]/.test(trimmed)) return '';
    if (trimmed.indexOf('\\\\') !== -1) return '';
    if (trimmed.charAt(0) === '/' || /^[a-zA-Z]:/.test(trimmed)) return '';
    if (/^[a-zA-Z][a-zA-Z0-9+.\\-]*:/.test(trimmed)) return '';

    var check = trimmed;
    for (var round = 0; round < 3; round++) {
      var decoded;
      try {
        decoded = decodeURIComponent(check);
      } catch (_) {
        return '';
      }
      if (decoded === check) break;
      check = decoded;
      if (/[\\u0000-\\u001f\\u007f]/.test(check) || check.indexOf('\\\\') !== -1) return '';
      if (check.charAt(0) === '/' || /^[a-zA-Z]:/.test(check) || /^[a-zA-Z][a-zA-Z0-9+.\\-]*:/.test(check)) return '';
    }

    var collapsed = check.replace(/\\s+/g, '');
    if (/^[a-zA-Z][a-zA-Z0-9+.\\-]*:/.test(collapsed) || collapsed.indexOf('//') === 0) return '';

    var pathPart = trimmed.split(/[?#]/)[0];
    var decodedPathPart = check.split(/[?#]/)[0];
    if (pathPart.indexOf(':') !== -1 || decodedPathPart.indexOf(':') !== -1) return '';
    if (decodedPathPart.charAt(0) === '/' || pathPart.charAt(0) === '/') return '';

    var rawSegs = pathPart.split('/');
    var decSegs = decodedPathPart.split('/');
    var i;
    for (i = 0; i < rawSegs.length; i++) {
      if (rawSegs[i] === '..') return '';
    }
    for (i = 0; i < decSegs.length; i++) {
      if (decSegs[i] === '..') return '';
    }

    var cleanSegs = [];
    for (i = 0; i < rawSegs.length; i++) {
      if (!rawSegs[i] || rawSegs[i] === '.') continue;
      cleanSegs.push(rawSegs[i]);
    }
    if (!cleanSegs.length) return '';

    var suffix = trimmed.slice(pathPart.length);
    return cleanSegs.join('/') + suffix;
  }

  function csvEscape(value) {
    var raw = String(value == null ? '' : value);
    var normalized = raw.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n');
    var dangerous = /^\\s*[=+\\-@]|^[\\t\\r\\n\\v\\f]/.test(normalized);
    if (dangerous) normalized = "'" + normalized;
    return '"' + normalized.replace(/"/g, '""') + '"';
  }

  function extractStaleDerivedKinds(derivedArtifacts) {
    var kinds = [];
    if (!derivedArtifacts || typeof derivedArtifacts !== 'object') return kinds;
    var keys = Object.keys(derivedArtifacts);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      var meta = derivedArtifacts[k];
      if (meta && typeof meta === 'object' && String(meta.status || '').toUpperCase() === 'STALE_REGENERATION_REQUIRED') {
        kinds.push(k);
      }
    }
    return kinds;
  }

  function sanitizeDerivedArtifacts(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object') return out;
    var keys = Object.keys(raw);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      var meta = raw[k];
      if (meta && typeof meta === 'object') {
        out[k] = { status: typeof meta.status === 'string' ? meta.status : '' };
      }
    }
    return out;
  }

  function getStaleReasons(item) {
    var out = [];
    if (!item || typeof item !== 'object') return out;
    var artifacts = item.artifacts && typeof item.artifacts === 'object' ? item.artifacts : null;
    if (item.stale === true || item.isStale === true || item.derivedStale === true || item.needsRebuild === true || item.hasStaleArtifacts === true) {
      out.push(typeof item.staleReason === 'string' && item.staleReason.trim()
        ? item.staleReason.trim()
        : 'Derived artifacts are marked stale and require rebuild.');
    }
    if (item.staleArtifacts === true) {
      out.push('Derived artifacts are marked stale (staleArtifacts=true).');
    } else if (Array.isArray(item.staleArtifacts) && item.staleArtifacts.length > 0) {
      var names = item.staleArtifacts.map(function (v) { return String(v || '').trim(); }).filter(Boolean).slice(0, 8);
      out.push('Stale derived artifact(s): ' + (names.length ? names.join(', ') : 'unspecified'));
    }
    var staleDerivedKinds = extractStaleDerivedKinds(item.derivedArtifacts);
    if (staleDerivedKinds.length > 0) {
      out.push('STALE_REGENERATION_REQUIRED: ' + staleDerivedKinds.join(', '));
    }
    if (item.artifactStatus === 'stale' || item.rebuildStatus === 'stale' || item.qualityGate === 'STALE' || item.qualityGate === 'NEEDS_RE_APPROVAL') {
      out.push('Artifact status is stale / NEEDS_RE_APPROVAL and must be rebuilt before approval.');
    }
    if (artifacts && (artifacts.stale === true || artifacts.isStale === true || artifacts.needsRebuild === true)) {
      out.push('Linked artifacts bundle is flagged stale.');
    }
    if (item.sha256 && item.derivedFromSha256 && item.sha256 !== item.derivedFromSha256) {
      out.push('Source SHA-256 differs from derivedFromSha256 (source updated after build).');
    }
    if (item.sourceSha256 && item.derivedFromSha256 && item.sourceSha256 !== item.derivedFromSha256) {
      out.push('sourceSha256 differs from derivedFromSha256 (source updated after build).');
    }
    if (item.sourceUpdatedAt && item.remediatedUpdatedAt) {
      var srcMs = Date.parse(item.sourceUpdatedAt);
      var remMs = Date.parse(item.remediatedUpdatedAt);
      if (isFinite(srcMs) && isFinite(remMs) && remMs < srcMs) {
        out.push('Remediated artifact timestamp is older than source document timestamp.');
      }
    }
    if (Array.isArray(item.reasons)) {
      for (var i = 0; i < item.reasons.length; i++) {
        var r = String(item.reasons[i] || '');
        if (/(?:^|[^a-z0-9])(?:stale|needs_rebuild|derived_stale|needs_re_approval)(?:[^a-z0-9]|$)/i.test(r)) {
          out.push('Queue reason: ' + r);
        }
      }
    }
    return out.filter(function (v, idx, arr) { return arr.indexOf(v) === idx; });
  }

  function isItemStale(item) {
    return getStaleReasons(item).length > 0;
  }

  function isItemBlocked(item) {
    var gate = item && typeof item.qualityGate === 'string' ? item.qualityGate : '';
    return gate === 'REQUIRES_RE_EXTRACTION' || gate === 'OCR_PENDING';
  }

  function getLegalApproveBlockReasons(item) {
    var reasons = [];
    if (!item || typeof item !== 'object') {
      reasons.push('Missing document record.');
      return reasons;
    }
    if (item.qualityGate === 'REQUIRES_RE_EXTRACTION') {
      reasons.push('Quality gate is REQUIRES_RE_EXTRACTION — document must be re-extracted and remediated before legal approval.');
    }
    if (item.qualityGate === 'OCR_PENDING') {
      reasons.push('Quality gate is OCR_PENDING — OCR and human accuracy verification must complete before legal approval.');
    }
    var staleList = getStaleReasons(item);
    for (var i = 0; i < staleList.length; i++) {
      reasons.push(staleList[i]);
    }
    return reasons;
  }

  function matchesQueueTab(item, tabId) {
    if (!item || typeof item !== 'object') return false;
    var blocked = isItemBlocked(item);
    var stale = isItemStale(item);
    var gate = String(item.qualityGate || '');
    var assigned = String(item.assignedRole || '').toLowerCase();
    var rec = hasOwn(decisionsById, item.id) ? decisionsById[item.id] : null;
    var decision = rec ? rec.decision : String(item.decision || '').toLowerCase();
    if (tabId === 'all') return true;
    if (tabId === 'blocked') return blocked;
    if (tabId === 'stale') return stale;
    if (tabId === 'drafter') return blocked || stale || decision === 'needs_rework' || assigned === 'drafter';
    if (tabId === 'reviewer') return !blocked && !stale && gate === 'NEEDS_HUMAN_QA' && assigned !== 'legal_approver';
    if (tabId === 'legal_approver') return !blocked && !stale && gate !== 'REJECTED' && (gate === 'NEEDS_LEGAL_APPROVAL' || gate === 'NEEDS_HUMAN_QA' || gate === 'APPROVED_FOR_PUBLISH' || assigned === 'legal_approver');
    return true;
  }

  function matchesHotspotCategory(item, catId) {
    if (!catId || catId === 'all') return true;
    if (!item || typeof item !== 'object') return false;
    var cat = String(catId).toLowerCase();
    if (Array.isArray(item.hotspotCategories)) {
      for (var hc = 0; hc < item.hotspotCategories.length; hc++) {
        if (String(item.hotspotCategories[hc] || '').toLowerCase() === cat) return true;
      }
    }
    var hsText = '';
    if (Array.isArray(item.hotspots)) {
      for (var hi = 0; hi < item.hotspots.length; hi++) {
        var h = item.hotspots[hi];
        hsText += ' ' + (typeof h === 'string' ? h : ((h && (h.category || h.type || h.label || h.message)) || ''));
      }
    }
    var hay = [(Array.isArray(item.reasons) ? item.reasons.join(' ') : ''), hsText, String(item.title || ''), String(item.notes || '')].join(' ').toLowerCase();
    if (cat === 'math') return /\\b(?:math|mathml|latex|temml|katex|equation|formula|nemeth)\\b/.test(hay);
    if (cat === 'tables') return /\\b(?:table|tables|header|headers|colspan|rowspan|th|caption|kerning)\\b/.test(hay);
    if (cat === 'images') return /\\b(?:image|images|alt|figure|graphic|diagram|chart|svg|ocr|scan)\\b/.test(hay);
    if (cat === 'forms') return /\\b(?:form|forms|acroform|widget|radio|checkbox|input|fillable|field)\\b/.test(hay);
    if (cat === 'headings') return /\\b(?:heading|headings|outline|reading[_ ]order|landmark|skip[_ ]link|toc|h[1-6])\\b/.test(hay);
    return true;
  }

  function normalizeRubric(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    return {
      readingOrder: src.readingOrder === true,
      tableHeaders: src.tableHeaders === true,
      imageAlt: src.imageAlt === true,
      acroformKeyboard: src.acroformKeyboard === true,
      numbersDatesUrls: src.numbersDatesUrls === true
    };
  }

  function countRubric(rubric) {
    var r = normalizeRubric(rubric);
    var count = 0;
    for (var i = 0; i < RUBRIC_META.length; i++) {
      if (r[RUBRIC_META[i].id] === true) count++;
    }
    return count;
  }

  function normalizeItem(raw, idx) {
    var it = raw && typeof raw === 'object' ? raw : {};
    var artifacts = it.artifacts && typeof it.artifacts === 'object' ? it.artifacts : {};
    var id = String(it.id || ('doc-' + (idx + 1))).trim();
    var sourceRelPath = String(it.sourceRelPath || it.originalRelPath || it.originalPath || '').trim();
    var rawOriginal = it.originalUrlRaw !== undefined ? it.originalUrlRaw : (it.originalUrl || it.originalPath || it.originalRelPath || artifacts.original || sourceRelPath || '');
    var rawRemediated = it.remediatedUrlRaw !== undefined ? it.remediatedUrlRaw : (it.remediatedUrl || it.remediatedHtmlUrl || it.remediatedPath || it.remediatedRelPath || artifacts.remediatedHtml || artifacts.remediated || '');
    var rawReport = it.reportUrlRaw !== undefined ? it.reportUrlRaw : (it.reportUrl || it.accessibilityReportUrl || it.a11yReportUrl || it.equalAccessReportUrl || artifacts.accessibilityReport || artifacts.report || '');
    var item = {
      id: id,
      title: String(it.title || sourceRelPath || id),
      sourceRelPath: sourceRelPath,
      fileType: String(it.fileType || '').toLowerCase() || (sourceRelPath.indexOf('.') !== -1 ? sourceRelPath.split('.').pop().toLowerCase() : 'unknown'),
      sha256: String(it.sha256 || ''),
      derivedFromSha256: String(it.derivedFromSha256 || ''),
      sourceSha256: String(it.sourceSha256 || ''),
      sourceUpdatedAt: String(it.sourceUpdatedAt || ''),
      remediatedUpdatedAt: String(it.remediatedUpdatedAt || ''),
      bytes: isFinite(Number(it.bytes)) && Number(it.bytes) >= 0 ? Number(it.bytes) : 0,
      triageTier: String(it.triageTier || 'UNCLASSIFIED'),
      qualityGate: String(it.qualityGate || 'NEEDS_HUMAN_QA'),
      reasons: Array.isArray(it.reasons) ? it.reasons.map(function (r) { return String(r); }) : [],
      hotspotCategories: Array.isArray(it.hotspotCategories) ? it.hotspotCategories.map(function (c) { return String(c); }) : [],
      hotspots: Array.isArray(it.hotspots) ? it.hotspots.slice(0, 60) : [],
      needsHumanReview: it.needsHumanReview !== false,
      complianceClaim: false,
      assignedRole: typeof it.assignedRole === 'string' ? it.assignedRole.trim().toLowerCase() : '',
      stale: it.stale === true,
      isStale: it.isStale === true,
      derivedStale: it.derivedStale === true,
      needsRebuild: it.needsRebuild === true,
      hasStaleArtifacts: it.hasStaleArtifacts === true,
      derivedArtifacts: sanitizeDerivedArtifacts(it.derivedArtifacts),
      staleArtifacts: Array.isArray(it.staleArtifacts) ? it.staleArtifacts.map(function (s) { return String(s); }) : (it.staleArtifacts === true),
      staleReason: typeof it.staleReason === 'string' ? it.staleReason : '',
      artifactStatus: typeof it.artifactStatus === 'string' ? it.artifactStatus : '',
      rebuildStatus: typeof it.rebuildStatus === 'string' ? it.rebuildStatus : '',
      artifacts: {
        stale: artifacts.stale === true,
        isStale: artifacts.isStale === true,
        needsRebuild: artifacts.needsRebuild === true
      },
      originalUrlRaw: typeof rawOriginal === 'string' ? rawOriginal : '',
      remediatedUrlRaw: typeof rawRemediated === 'string' ? rawRemediated : '',
      reportUrlRaw: typeof rawReport === 'string' ? rawReport : '',
      originalUrl: sanitizeRelativeUrl(typeof rawOriginal === 'string' ? rawOriginal : ''),
      remediatedUrl: sanitizeRelativeUrl(typeof rawRemediated === 'string' ? rawRemediated : ''),
      reportUrl: sanitizeRelativeUrl(typeof rawReport === 'string' ? rawReport : ''),
      decision: typeof it.decision === 'string' && DECISION_IDS.indexOf(it.decision.toLowerCase()) !== -1 ? it.decision.toLowerCase() : '',
      reviewer: typeof it.reviewer === 'string' ? it.reviewer : '',
      role: typeof it.role === 'string' && ROLE_IDS.indexOf(it.role.toLowerCase()) !== -1 ? it.role.toLowerCase() : '',
      reviewedAt: typeof it.reviewedAt === 'string' ? it.reviewedAt : '',
      notes: typeof it.notes === 'string' ? it.notes : '',
      rubric: normalizeRubric(it.rubric)
    };
    return item;
  }

  function loadStateObject(raw) {
    var src = Array.isArray(raw) ? { schema: QUEUE_SCHEMA, items: raw } : raw;
    if (!src || typeof src !== 'object' || !Array.isArray(src.items)) {
      throw new Error('Expected a queue_state.json object containing an "items" array.');
    }
    state = {
      schema: typeof src.schema === 'string' ? src.schema : QUEUE_SCHEMA,
      updatedAt: typeof src.updatedAt === 'string' ? src.updatedAt : '',
      disclaimer: typeof src.disclaimer === 'string' && src.disclaimer.trim() ? src.disclaimer.trim() : DEFAULT_DISCLAIMER,
      items: src.items.map(function (it, idx) { return normalizeItem(it, idx); })
    };
    decisionsById = Object.create(null);
    dirtyCount = 0;
    selectedId = state.items.length > 0 ? state.items[0].id : '';
    updateHeaderAndMeta();
    renderAll();
  }

  function updateHeaderAndMeta() {
    if (dom.updated) dom.updated.textContent = state.updatedAt || 'Loaded locally';
    if (dom.disclaimer) dom.disclaimer.textContent = state.disclaimer;
    if (dom.dirtyBadge) {
      dom.dirtyBadge.hidden = dirtyCount === 0;
      dom.dirtyBadge.textContent = dirtyCount + ' unsaved decision(s) — export bundle to save';
    }
  }

  function getSelectedItem() {
    for (var i = 0; i < state.items.length; i++) {
      if (state.items[i].id === selectedId) return state.items[i];
    }
    return null;
  }

  function clearChildren(el) {
    if (!el) return;
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function makeBadge(text, cls) {
    var span = document.createElement('span');
    span.className = 'badge ' + cls;
    span.textContent = String(text || '');
    return span;
  }

  function gateBadgeClass(gate) {
    if (gate === 'APPROVED_FOR_PUBLISH') return 'badge-ok';
    if (gate === 'REQUIRES_RE_EXTRACTION') return 'badge-warn';
    if (gate === 'OCR_PENDING') return 'badge-ocr';
    if (gate === 'NEEDS_RE_APPROVAL' || gate === 'STALE') return 'badge-stale';
    if (gate === 'REJECTED') return 'badge-rej';
    return 'badge-info';
  }

  function computeTabCounts() {
    var counts = { all: state.items.length, drafter: 0, reviewer: 0, legal_approver: 0, stale: 0, blocked: 0, decided: 0 };
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      if (matchesQueueTab(it, 'drafter')) counts.drafter++;
      if (matchesQueueTab(it, 'reviewer')) counts.reviewer++;
      if (matchesQueueTab(it, 'legal_approver')) counts.legal_approver++;
      if (matchesQueueTab(it, 'stale')) counts.stale++;
      if (matchesQueueTab(it, 'blocked')) counts.blocked++;
      if (hasOwn(decisionsById, it.id) || it.decision) counts.decided++;
    }
    return counts;
  }

  function getVisibleItems() {
    var term = dom.searchInput ? String(dom.searchInput.value || '').toLowerCase().trim() : '';
    return state.items.filter(function (it) {
      if (!matchesQueueTab(it, activeTab)) return false;
      if (!matchesHotspotCategory(it, activeHotspot)) return false;
      if (!term) return true;
      var rec = hasOwn(decisionsById, it.id) ? decisionsById[it.id] : null;
      var hay = [
        it.id, it.title, it.sourceRelPath, it.fileType, it.triageTier, it.qualityGate,
        it.reasons.join(' '), rec ? rec.reviewer : it.reviewer, rec ? rec.notes : it.notes
      ].join(' ').toLowerCase();
      return hay.indexOf(term) !== -1;
    });
  }

  function stepVisibleSelection(delta) {
    var vis = getVisibleItems();
    if (!vis.length) {
      announce('No visible documents to jump to.');
      return null;
    }
    var curIdx = -1;
    for (var i = 0; i < vis.length; i++) {
      if (vis[i].id === selectedId) { curIdx = i; break; }
    }
    var nextIdx = curIdx === -1 ? 0 : (curIdx + delta + vis.length) % vis.length;
    selectedId = vis[nextIdx].id;
    renderQueueList();
    renderInspector();
    announce('Selected ' + (nextIdx + 1) + ' of ' + vis.length + ': ' + vis[nextIdx].title + ' (' + vis[nextIdx].qualityGate + ').');
    return vis[nextIdx];
  }

  function renderCountsAndTabs() {
    var counts = computeTabCounts();
    if (dom.kpiTotal) dom.kpiTotal.textContent = String(counts.all);
    if (dom.kpiDrafter) dom.kpiDrafter.textContent = String(counts.drafter);
    if (dom.kpiReviewer) dom.kpiReviewer.textContent = String(counts.reviewer);
    if (dom.kpiLegal) dom.kpiLegal.textContent = String(counts.legal_approver);
    if (dom.kpiStale) dom.kpiStale.textContent = String(counts.stale);
    if (dom.kpiBlocked) dom.kpiBlocked.textContent = String(counts.blocked);
    if (dom.kpiDecided) dom.kpiDecided.textContent = String(counts.decided);

    for (var i = 0; i < dom.tabBtns.length; i++) {
      var btn = dom.tabBtns[i];
      var tid = btn.getAttribute('data-tab') || 'all';
      var baseLabel = btn.getAttribute('data-label') || tid;
      btn.setAttribute('aria-pressed', tid === activeTab ? 'true' : 'false');
      if (hasOwn(counts, tid)) {
        btn.textContent = baseLabel + ' (' + counts[tid] + ')';
      }
    }
    for (var h = 0; h < dom.hotspotBtns.length; h++) {
      var hBtn = dom.hotspotBtns[h];
      var hid = hBtn.getAttribute('data-hotspot') || 'all';
      hBtn.setAttribute('aria-pressed', hid === activeHotspot ? 'true' : 'false');
    }
  }

  function renderQueueList() {
    if (!dom.queueList) return;
    var vis = getVisibleItems();
    var term = dom.searchInput ? String(dom.searchInput.value || '').trim() : '';
    if (dom.resetFilterBtn) dom.resetFilterBtn.hidden = (activeTab === 'all' && activeHotspot === 'all' && !term);
    if (dom.queueCount) dom.queueCount.textContent = 'Showing ' + vis.length + ' of ' + state.items.length;

    clearChildren(dom.queueList);
    if (!vis.length) {
      var liEmpty = document.createElement('li');
      liEmpty.className = 'queue-empty';
      liEmpty.textContent = state.items.length ? 'No documents match this queue tab and search.' : 'Queue is empty. Use "Load queue_state.json" above to open a local queue.';
      dom.queueList.appendChild(liEmpty);
      return;
    }

    for (var i = 0; i < vis.length; i++) {
      var it = vis[i];
      var rec = hasOwn(decisionsById, it.id) ? decisionsById[it.id] : null;
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'queue-item-btn';
      btn.setAttribute('aria-current', it.id === selectedId ? 'true' : 'false');
      btn.setAttribute('data-id', it.id);

      var title = document.createElement('span');
      title.className = 'qi-title';
      title.textContent = it.title;
      btn.appendChild(title);

      var sub = document.createElement('span');
      sub.className = 'qi-sub';
      sub.textContent = it.id + ' · ' + it.triageTier;
      btn.appendChild(sub);

      var badges = document.createElement('span');
      badges.className = 'qi-badges';
      badges.appendChild(makeBadge(it.qualityGate, gateBadgeClass(it.qualityGate)));
      if (isItemStale(it)) badges.appendChild(makeBadge('STALE', 'badge-stale'));
      if (rec) badges.appendChild(makeBadge('DRAFT: ' + rec.decision.toUpperCase(), 'badge-draft'));
      else if (it.decision) badges.appendChild(makeBadge(it.decision.toUpperCase(), 'badge-info'));
      btn.appendChild(badges);

      (function (docId) {
        btn.addEventListener('click', function () {
          selectedId = docId;
          renderQueueList();
          renderInspector();
          var picked = getSelectedItem();
          if (picked) {
            var guardNote = getLegalApproveBlockReasons(picked).length ? ' Legal approval blocked (fail-closed).' : '';
            announce('Selected ' + picked.title + ' (' + picked.qualityGate + ').' + guardNote);
          }
        });
      })(it.id);

      li.appendChild(btn);
      dom.queueList.appendChild(li);
    }
  }

  function applyPreviewPane(frameEl, linkEl, statusEl, rawUrl, safeUrl, label, allowPdfNoSandbox) {
    if (!frameEl || !linkEl || !statusEl) return;
    if (!rawUrl) {
      frameEl.removeAttribute('src');
      frameEl.setAttribute('sandbox', '');
      frameEl.hidden = true;
      linkEl.hidden = true;
      linkEl.removeAttribute('href');
      statusEl.className = 'pane-status';
      statusEl.textContent = 'No ' + label + ' path provided for this document.';
      return;
    }
    if (!safeUrl) {
      frameEl.removeAttribute('src');
      frameEl.setAttribute('sandbox', '');
      frameEl.hidden = true;
      linkEl.hidden = true;
      linkEl.removeAttribute('href');
      statusEl.className = 'pane-status pane-blocked';
      statusEl.textContent = 'Blocked unsafe ' + label + ' URL (only clean relative paths are permitted). Preview disabled.';
      return;
    }
    var isPdf = /\\.pdf(?:[?#]|$)/i.test(safeUrl);
    if (allowPdfNoSandbox && isPdf) {
      frameEl.removeAttribute('sandbox');
    } else {
      frameEl.setAttribute('sandbox', '');
    }
    frameEl.setAttribute('referrerpolicy', 'no-referrer');
    frameEl.setAttribute('src', safeUrl);
    frameEl.setAttribute('title', label + ' preview');
    frameEl.hidden = false;
    linkEl.setAttribute('href', safeUrl);
    linkEl.textContent = 'Open ' + label;
    linkEl.hidden = false;
    statusEl.className = 'pane-status pane-ok';
    statusEl.textContent = safeUrl + (isPdf ? ' (if blank on file://, use Open link)' : ' (sandboxed preview)');
  }

  function getSelectedDecisionValue() {
    for (var i = 0; i < dom.decisionRadios.length; i++) {
      if (dom.decisionRadios[i].checked) return dom.decisionRadios[i].value;
    }
    return '';
  }

  function setSelectedDecisionValue(val) {
    for (var i = 0; i < dom.decisionRadios.length; i++) {
      dom.decisionRadios[i].checked = (dom.decisionRadios[i].value === val);
    }
  }

  function updateRubricCounter() {
    var count = 0;
    for (var i = 0; i < RUBRIC_META.length; i++) {
      var cb = document.getElementById('rubric-' + RUBRIC_META[i].id);
      if (cb && cb.checked) count++;
    }
    if (dom.rubricCount) dom.rubricCount.textContent = count + ' of ' + RUBRIC_META.length + ' checks completed';
  }

  function readRubricFromForm() {
    var r = {};
    for (var i = 0; i < RUBRIC_META.length; i++) {
      var id = RUBRIC_META[i].id;
      var cb = document.getElementById('rubric-' + id);
      r[id] = !!(cb && cb.checked);
    }
    return r;
  }

  function writeRubricToForm(rubric) {
    var r = normalizeRubric(rubric);
    for (var i = 0; i < RUBRIC_META.length; i++) {
      var id = RUBRIC_META[i].id;
      var cb = document.getElementById('rubric-' + id);
      if (cb) cb.checked = r[id] === true;
    }
    updateRubricCounter();
  }

  function updateFailClosedGuard() {
    var it = getSelectedItem();
    var role = dom.reviewerRole ? dom.reviewerRole.value : 'reviewer';
    var blockReasons = getLegalApproveBlockReasons(it);
    var isLegalBlocked = (role === 'legal_approver' && blockReasons.length > 0);

    if (dom.decisionApproved) {
      dom.decisionApproved.disabled = isLegalBlocked;
      dom.decisionApproved.setAttribute('aria-disabled', isLegalBlocked ? 'true' : 'false');
    }
    if (isLegalBlocked && getSelectedDecisionValue() === 'approved') {
      setSelectedDecisionValue('needs_rework');
    }

    if (dom.approveGuardBox) {
      if (isLegalBlocked) {
        dom.approveGuardBox.hidden = false;
        dom.approveGuardBox.textContent = 'Fail-closed guard: Legal Approver Approve is disabled for this document. ' + blockReasons.join(' ');
      } else {
        dom.approveGuardBox.hidden = true;
        dom.approveGuardBox.textContent = '';
      }
    }

    if (dom.roleNoteBox) {
      if (role !== 'legal_approver' && blockReasons.length > 0) {
        dom.roleNoteBox.hidden = false;
        dom.roleNoteBox.textContent = 'Note: Final legal publish approval is blocked until these issues clear: ' + blockReasons.join(' ') + ' Recommend recording "needs_rework" or "rejected".';
      } else {
        dom.roleNoteBox.hidden = true;
        dom.roleNoteBox.textContent = '';
      }
    }

    var currentDecision = getSelectedDecisionValue();
    if (dom.saveBtn) {
      dom.saveBtn.disabled = !it || (isLegalBlocked && currentDecision === 'approved');
    }
  }

  function renderInspector() {
    var it = getSelectedItem();
    if (!it) {
      if (dom.inspectorEmpty) dom.inspectorEmpty.hidden = false;
      if (dom.inspectorBody) dom.inspectorBody.hidden = true;
      return;
    }
    if (dom.inspectorEmpty) dom.inspectorEmpty.hidden = true;
    if (dom.inspectorBody) dom.inspectorBody.hidden = false;

    if (dom.docTitle) dom.docTitle.textContent = it.title;
    if (dom.docMeta) {
      dom.docMeta.textContent = 'ID: ' + it.id + ' · Type: ' + it.fileType.toUpperCase() + ' · Size: ' + it.bytes.toLocaleString('en-US') + ' B · SHA-256: ' + (it.sha256 ? it.sha256.slice(0, 12) : 'n/a') + ' · Path: ' + (it.sourceRelPath || 'n/a');
    }
    if (dom.docBadges) {
      clearChildren(dom.docBadges);
      dom.docBadges.appendChild(makeBadge(it.triageTier, 'badge-tier'));
      dom.docBadges.appendChild(makeBadge(it.qualityGate, gateBadgeClass(it.qualityGate)));
      if (isItemStale(it)) dom.docBadges.appendChild(makeBadge('STALE — NEEDS REBUILD', 'badge-stale'));
      if (isItemBlocked(it)) dom.docBadges.appendChild(makeBadge('BLOCKED FROM LEGAL APPROVE', 'badge-warn'));
    }
    if (dom.docReasons) {
      clearChildren(dom.docReasons);
      if (it.reasons.length) {
        for (var i = 0; i < it.reasons.length; i++) {
          var li = document.createElement('li');
          li.textContent = it.reasons[i];
          dom.docReasons.appendChild(li);
        }
      } else {
        var liNone = document.createElement('li');
        liNone.textContent = 'No gate reason codes recorded.';
        dom.docReasons.appendChild(liNone);
      }
    }

    var staleList = getStaleReasons(it);
    if (dom.staleAlert && dom.staleAlertText) {
      if (staleList.length) {
        dom.staleAlert.hidden = false;
        dom.staleAlertText.textContent = 'Stale-artifact warning: ' + staleList.join(' ');
      } else {
        dom.staleAlert.hidden = true;
        dom.staleAlertText.textContent = '';
      }
    }

    applyPreviewPane(dom.origFrame, dom.origLink, dom.origStatus, it.originalUrlRaw, it.originalUrl, 'Original', true);
    for (var p = 0; p < dom.paneModeBtns.length; p++) {
      var pb = dom.paneModeBtns[p];
      pb.setAttribute('aria-pressed', pb.getAttribute('data-pane') === rightPaneMode ? 'true' : 'false');
    }
    if (rightPaneMode === 'report') {
      if (dom.rightHeading) dom.rightHeading.textContent = 'Accessibility Report';
      applyPreviewPane(dom.rightFrame, dom.rightLink, dom.rightStatus, it.reportUrlRaw, it.reportUrl, 'Accessibility Report', false);
    } else {
      if (dom.rightHeading) dom.rightHeading.textContent = 'Remediated HTML';
      applyPreviewPane(dom.rightFrame, dom.rightLink, dom.rightStatus, it.remediatedUrlRaw, it.remediatedUrl, 'Remediated HTML', false);
    }

    var rec = hasOwn(decisionsById, it.id) ? decisionsById[it.id] : null;
    if (dom.reviewerName) dom.reviewerName.value = rec ? rec.reviewer : (it.reviewer || '');
    if (dom.reviewerRole) dom.reviewerRole.value = rec ? rec.role : (it.role && ROLE_IDS.indexOf(it.role) !== -1 ? it.role : (isItemBlocked(it) || isItemStale(it) ? 'drafter' : 'reviewer'));
    setSelectedDecisionValue(rec ? rec.decision : (it.decision || 'needs_rework'));
    if (dom.decisionNotes) dom.decisionNotes.value = rec ? rec.notes : (it.notes || '');
    writeRubricToForm(rec ? rec.rubric : it.rubric);
    if (dom.savedIndicator) {
      dom.savedIndicator.textContent = rec
        ? 'Draft decision saved in workbench by ' + rec.reviewer + ' (' + rec.role + ') at ' + rec.reviewedAt + ' — export bundle to persist.'
        : (it.reviewedAt ? 'Prior queue decision by ' + (it.reviewer || 'unknown') + ' (' + (it.role || 'unknown') + ') at ' + it.reviewedAt : 'No new workbench decision saved for this document.');
    }
    updateFailClosedGuard();
  }

  function renderPrintSummary() {
    if (!dom.printSummaryBody) return;
    clearChildren(dom.printSummaryBody);
    if (dom.printSummaryMeta) {
      dom.printSummaryMeta.textContent = 'Documents: ' + state.items.length + ' · Updated: ' + (state.updatedAt || 'Loaded locally') + ' · Unsaved workbench decisions: ' + dirtyCount;
    }
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      var rec = hasOwn(decisionsById, it.id) ? decisionsById[it.id] : null;
      var tr = document.createElement('tr');
      var cells = [
        it.title + ' (' + it.id + ')',
        it.triageTier,
        it.qualityGate + (isItemStale(it) ? ' [STALE]' : ''),
        rec ? (rec.decision + ' (draft)') : (it.decision || 'pending'),
        rec ? (rec.reviewer + ' [' + rec.role + ']') : (it.reviewer ? (it.reviewer + (it.role ? ' [' + it.role + ']' : '')) : '—'),
        countRubric(rec ? rec.rubric : it.rubric) + '/' + RUBRIC_META.length,
        rec ? rec.notes : (it.notes || '')
      ];
      for (var c = 0; c < cells.length; c++) {
        var td = document.createElement(c === 0 ? 'th' : 'td');
        if (c === 0) td.setAttribute('scope', 'row');
        td.textContent = String(cells[c] || '');
        tr.appendChild(td);
      }
      dom.printSummaryBody.appendChild(tr);
    }
  }

  function renderAll() {
    renderCountsAndTabs();
    renderQueueList();
    renderInspector();
    renderPrintSummary();
    updateHeaderAndMeta();
  }

  function shellSingleQuote(val) {
    var clean = String(val == null ? '' : val).replace(/[\\u0000-\\u001f\\u007f]/g, ' ');
    return "'" + clean.replace(/'/g, "'\\\\''") + "'";
  }

  function buildExportBundle() {
    var list = [];
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      var rec = hasOwn(decisionsById, it.id) ? decisionsById[it.id] : null;
      if (!rec) continue;
      var blockReasons = getLegalApproveBlockReasons(it);
      var mappedStage = rec.role === 'legal_approver' ? 'legal_approver' : (rec.role === 'drafter' ? 'drafter' : 'reviewer');
      var cliArgs = [
        'decide',
        '--root', '.',
        '--id', it.id,
        '--stage', mappedStage,
        '--decision', rec.decision,
        '--reviewer', rec.reviewer,
        '--role', rec.role,
        '--notes', rec.notes
      ];
      list.push({
        id: it.id,
        title: it.title,
        sourceRelPath: it.sourceRelPath,
        sha256: it.sha256,
        triageTier: it.triageTier,
        priorQualityGate: it.qualityGate,
        decision: rec.decision,
        reviewer: rec.reviewer,
        role: rec.role,
        reviewedAt: rec.reviewedAt,
        notes: rec.notes,
        rubric: rec.rubric,
        rubricCompleted: countRubric(rec.rubric) + '/' + RUBRIC_META.length,
        stale: isItemStale(it),
        blocked: isItemBlocked(it),
        legalApproveBlocked: blockReasons.length > 0,
        blockReasons: blockReasons,
        complianceClaim: false,
        cliArgs: cliArgs,
        cliCommand: 'node dev-tools/day2_intake_cli.cjs ' + cliArgs.map(shellSingleQuote).join(' ')
      });
    }
    return {
      schema: WORKBENCH_SCHEMA,
      sourceQueueSchema: state.schema,
      exportedAt: new Date().toISOString(),
      complianceClaim: false,
      disclaimer: state.disclaimer,
      cliHint: 'Pass each decision record to dev-tools/day2_intake_cli.cjs decide (automated checks never certify conformance).',
      decisions: list
    };
  }

  function buildAuditCsvString() {
    var headers = ${safeJsonForScript(CSV_HEADERS)};
    var rows = [headers.map(csvEscape).join(',')];
    for (var i = 0; i < state.items.length; i++) {
      var it = state.items[i];
      var rec = hasOwn(decisionsById, it.id) ? decisionsById[it.id] : null;
      var blockReasons = getLegalApproveBlockReasons(it);
      var rubric = normalizeRubric(rec ? rec.rubric : it.rubric);
      rows.push([
        it.id,
        it.title,
        it.sourceRelPath,
        it.fileType,
        it.sha256,
        it.triageTier,
        it.qualityGate,
        isItemStale(it) ? 'YES' : 'NO',
        isItemBlocked(it) ? 'YES' : 'NO',
        blockReasons.length > 0 ? 'YES' : 'NO',
        blockReasons.join(' | '),
        rec ? rec.decision : (it.decision || ''),
        rec ? rec.reviewer : (it.reviewer || ''),
        rec ? rec.role : (it.role || ''),
        rec ? rec.reviewedAt : (it.reviewedAt || ''),
        countRubric(rubric) + '/' + RUBRIC_META.length,
        rubric.readingOrder ? 'YES' : 'NO',
        rubric.tableHeaders ? 'YES' : 'NO',
        rubric.imageAlt ? 'YES' : 'NO',
        rubric.acroformKeyboard ? 'YES' : 'NO',
        rubric.numbersDatesUrls ? 'YES' : 'NO',
        rec ? rec.notes : (it.notes || ''),
        'NO',
        'YES'
      ].map(csvEscape).join(','));
    }
    return rows.join('\\r\\n') + '\\r\\n';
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

  function handleSaveDecision(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var it = getSelectedItem();
    if (!it) { announce('Select a document before saving a decision.'); return; }
    var reviewer = dom.reviewerName ? String(dom.reviewerName.value || '').trim() : '';
    var role = dom.reviewerRole ? String(dom.reviewerRole.value || '').trim() : '';
    var decision = getSelectedDecisionValue();
    var notes = dom.decisionNotes ? String(dom.decisionNotes.value || '').trim() : '';

    if (!reviewer) {
      announce('Reviewer name is required.');
      if (dom.reviewerName) dom.reviewerName.focus();
      return;
    }
    if (ROLE_IDS.indexOf(role) === -1) {
      announce('Select a valid reviewer role.');
      return;
    }
    if (DECISION_IDS.indexOf(decision) === -1) {
      announce('Select a valid decision.');
      return;
    }
    var blockReasons = getLegalApproveBlockReasons(it);
    if (role === 'legal_approver' && decision === 'approved' && blockReasons.length > 0) {
      updateFailClosedGuard();
      announce('Fail-closed block: Legal Approver cannot approve this document. ' + blockReasons.join(' '));
      return;
    }

    var isNew = !hasOwn(decisionsById, it.id);
    decisionsById[it.id] = {
      id: it.id,
      reviewer: reviewer,
      role: role,
      decision: decision,
      notes: notes,
      rubric: readRubricFromForm(),
      reviewedAt: new Date().toISOString()
    };
    if (isNew) dirtyCount++;
    renderAll();
    announce('Saved ' + decision + ' decision draft for ' + it.title + ' (' + reviewer + ', ' + role + '). Export Decision Bundle to persist.');
  }

  // Event bindings (zero inline handlers)
  for (var t = 0; t < dom.tabBtns.length; t++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var tid = btn.getAttribute('data-tab') || 'all';
        if (TAB_IDS.indexOf(tid) === -1) return;
        activeTab = tid;
        renderCountsAndTabs();
        renderQueueList();
        var visCount = getVisibleItems().length;
        announce('Filtered queue to ' + (btn.getAttribute('data-label') || tid) + ': ' + visCount + ' document(s).');
      });
    })(dom.tabBtns[t]);
  }

  if (dom.searchInput) {
    dom.searchInput.addEventListener('input', function () {
      renderQueueList();
      announce('Showing ' + getVisibleItems().length + ' matching document(s).');
    });
  }
  if (dom.resetFilterBtn) {
    dom.resetFilterBtn.addEventListener('click', function () {
      activeTab = 'all';
      activeHotspot = 'all';
      if (dom.searchInput) dom.searchInput.value = '';
      renderCountsAndTabs();
      renderQueueList();
      if (dom.searchInput) dom.searchInput.focus();
      announce('Filters reset. Showing all ' + state.items.length + ' document(s).');
    });
  }

  for (var hb = 0; hb < dom.hotspotBtns.length; hb++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var hid = btn.getAttribute('data-hotspot') || 'all';
        if (HOTSPOT_IDS.indexOf(hid) === -1) return;
        activeHotspot = hid;
        renderCountsAndTabs();
        renderQueueList();
        announce('Filtered hotspots to ' + (btn.textContent || hid) + ': ' + getVisibleItems().length + ' document(s).');
      });
    })(dom.hotspotBtns[hb]);
  }
  if (dom.prevDocBtn) dom.prevDocBtn.addEventListener('click', function () { stepVisibleSelection(-1); });
  if (dom.nextDocBtn) dom.nextDocBtn.addEventListener('click', function () { stepVisibleSelection(1); });

  if (typeof window.addEventListener === 'function') {
    window.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing) return;
      var k = String(ev.key || '').toLowerCase();
      if (k !== 'j' && k !== 'k') return;
      var t = ev.target;
      var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && (t.isContentEditable || (typeof t.getAttribute === 'function' && t.getAttribute('contenteditable') === 'true')))) return;
      ev.preventDefault();
      stepVisibleSelection(k === 'j' ? 1 : -1);
    });
  }

  for (var p = 0; p < dom.paneModeBtns.length; p++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        rightPaneMode = btn.getAttribute('data-pane') === 'report' ? 'report' : 'remediated';
        renderInspector();
        announce('Inspector right pane switched to ' + (rightPaneMode === 'report' ? 'Accessibility Report' : 'Remediated HTML') + '.');
      });
    })(dom.paneModeBtns[p]);
  }

  for (var r = 0; r < RUBRIC_META.length; r++) {
    var cbEl = document.getElementById('rubric-' + RUBRIC_META[r].id);
    if (cbEl) cbEl.addEventListener('change', updateRubricCounter);
  }
  if (dom.reviewerRole) dom.reviewerRole.addEventListener('change', updateFailClosedGuard);
  for (var d = 0; d < dom.decisionRadios.length; d++) {
    dom.decisionRadios[d].addEventListener('change', updateFailClosedGuard);
  }
  if (dom.rubricForm) dom.rubricForm.addEventListener('submit', handleSaveDecision);
  if (dom.clearDraftBtn) {
    dom.clearDraftBtn.addEventListener('click', function () {
      var it = getSelectedItem();
      if (!it || !hasOwn(decisionsById, it.id)) return;
      delete decisionsById[it.id];
      dirtyCount = Math.max(0, dirtyCount - 1);
      renderAll();
      announce('Cleared unsaved draft decision for ' + it.title + '.');
    });
  }

  if (dom.fileInput) {
    dom.fileInput.addEventListener('change', function () {
      var files = dom.fileInput.files;
      if (!files || !files.length) return;
      var file = files[0];
      if (file.size > MAX_IMPORT_BYTES) {
        announce('Rejected file: exceeds 25 MiB safety limit.');
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ''), safeJsonReviver);
          loadStateObject(parsed);
          announce('Loaded ' + state.items.length + ' document(s) from ' + file.name + '.');
        } catch (err) {
          announce('Could not load queue_state.json: ' + (err && err.message ? err.message : String(err)));
        }
      };
      reader.onerror = function () {
        announce('Could not read selected file.');
      };
      reader.readAsText(file, 'utf-8');
    });
  }

  if (dom.exportJsonBtn) {
    dom.exportJsonBtn.addEventListener('click', function () {
      var bundle = buildExportBundle();
      if (!bundle.decisions.length) {
        announce('No workbench decisions saved yet. Record at least one decision before exporting the Decision Bundle.');
        return;
      }
      downloadText('alloflow-review-decisions.json', JSON.stringify(bundle, null, 2) + '\\n', 'application/json;charset=utf-8');
      announce('Exported ' + bundle.decisions.length + ' decision record(s) to alloflow-review-decisions.json.');
    });
  }

  if (dom.exportCsvBtn) {
    dom.exportCsvBtn.addEventListener('click', function () {
      downloadText('alloflow-review-audit.csv', buildAuditCsvString(), 'text/csv;charset=utf-8');
      announce('Exported ' + state.items.length + ' document row(s) to formula-safe alloflow-review-audit.csv.');
    });
  }

  if (dom.printBtn) {
    dom.printBtn.addEventListener('click', function () {
      renderPrintSummary();
      if (typeof window.print === 'function') window.print();
    });
  }

  window.addEventListener('beforeunload', function (ev) {
    if (dirtyCount > 0) {
      ev.preventDefault();
      ev.returnValue = '';
    }
  });

  // Expose pure test hook on non-enumerable global property for deterministic offline inspection
  try {
    Object.defineProperty(window, '__ALLOFLOW_WORKBENCH_API__', {
      configurable: false,
      enumerable: false,
      writable: false,
      value: {
        sanitizeRelativeUrl: sanitizeRelativeUrl,
        csvEscape: csvEscape,
        isItemStale: isItemStale,
        isItemBlocked: isItemBlocked,
        getLegalApproveBlockReasons: getLegalApproveBlockReasons,
        matchesQueueTab: matchesQueueTab,
        matchesHotspotCategory: matchesHotspotCategory,
        setHotspotCategory: function (cat) {
          activeHotspot = HOTSPOT_IDS.indexOf(cat) !== -1 ? cat : 'all';
          renderCountsAndTabs();
          renderQueueList();
        },
        stepVisibleSelection: stepVisibleSelection,
        buildExportBundle: buildExportBundle,
        buildAuditCsvString: buildAuditCsvString,
        loadStateObject: loadStateObject,
        getState: function () { return state; }
      }
    });
  } catch (_) {}

  // Boot from embedded queue_state JSON
  var dataEl = document.getElementById('workbench-data');
  try {
    var embedded = JSON.parse(dataEl ? (dataEl.textContent || '{}') : '{}', safeJsonReviver);
    loadStateObject(embedded);
    announce('Workbench ready. Loaded ' + state.items.length + ' document(s).');
  } catch (err) {
    announce('Embedded queue data could not be parsed: ' + (err && err.message ? err.message : String(err)));
    renderAll();
  }
})();`;
}

function buildReviewWorkbenchHtml(queueState, options) {
  const opts = options && typeof options === 'object' ? options : {};
  const state = normalizeQueueState(queueState);
  if (typeof opts.updatedAt === 'string' && opts.updatedAt.trim()) {
    state.updatedAt = opts.updatedAt.trim();
  }
  if (typeof opts.disclaimer === 'string' && opts.disclaimer.trim()) {
    state.disclaimer = opts.disclaimer.trim();
  }

  const pageTitle = String(opts.title || 'AlloFlow Human Review Workbench');
  const subtitle = String(opts.subtitle || 'Zero-egress, offline-first human review workbench — works on file:// and https:// with no CLI required.');

  const counts = {
    all: state.items.length,
    drafter: 0,
    reviewer: 0,
    legal_approver: 0,
    stale: 0,
    blocked: 0,
    decided: 0,
  };
  for (let i = 0; i < state.items.length; i++) {
    const it = state.items[i];
    if (matchesQueueTab(it, 'drafter')) counts.drafter += 1;
    if (matchesQueueTab(it, 'reviewer')) counts.reviewer += 1;
    if (matchesQueueTab(it, 'legal_approver')) counts.legal_approver += 1;
    if (matchesQueueTab(it, 'stale')) counts.stale += 1;
    if (matchesQueueTab(it, 'blocked')) counts.blocked += 1;
    if (it.decision) counts.decided += 1;
  }

  const tabsHtml = QUEUE_TABS.map((tab, idx) => (
    `<button type="button" class="tab-btn" data-tab="${escapeHtml(tab.id)}" data-label="${escapeHtml(tab.label)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${escapeHtml(tab.label)} (${counts[tab.id]})</button>`
  )).join('\n      ');

  const hotspotHtml = HOTSPOT_CATEGORIES.map((cat, idx) => (
    `<button type="button" class="hotspot-btn" data-hotspot="${escapeHtml(cat.id)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${escapeHtml(cat.label)}</button>`
  )).join('\n      ');

  const rubricHtml = RUBRIC_ITEMS.map((item) => (
    `<label class="rubric-row" for="rubric-${escapeHtml(item.id)}">` +
    `<input type="checkbox" id="rubric-${escapeHtml(item.id)}" name="rubric-${escapeHtml(item.id)}">` +
    `<span class="rubric-copy"><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.description)}</small></span>` +
    `</label>`
  )).join('\n          ');

  let ocrPreReviewPanelHtml = '';
  if (opts.ocrPreReview && typeof opts.ocrPreReview === 'object') {
    ocrPreReviewPanelHtml = OcrPreReview.renderOcrPreReviewPanelHtml(opts.ocrPreReview, { headingTag: 'h2' });
  } else {
    const itemFindings = [];
    let itemHigh = 0;
    let itemMed = 0;
    let hasOcrItem = false;
    for (let i = 0; i < state.items.length; i++) {
      const it = state.items[i];
      if (it && it.ocrPreReview && typeof it.ocrPreReview === 'object') {
        hasOcrItem = true;
        itemHigh += Number(it.ocrPreReview.highCount || 0);
        itemMed += Number(it.ocrPreReview.mediumCount || 0);
        for (const f of (it.ocrPreReview.findings || []).slice(0, 10)) {
          itemFindings.push({ ...f, detail: `[${it.title || it.id}] ${f.detail}` });
        }
      }
    }
    if (hasOcrItem && itemFindings.length > 0) {
      ocrPreReviewPanelHtml = OcrPreReview.renderOcrPreReviewPanelHtml({
        schema: OcrPreReview.OCR_QA_SCHEMA,
        complianceClaim: false,
        lang: 'multi',
        highCount: itemHigh,
        mediumCount: itemMed,
        infoCount: Math.max(0, itemFindings.length - itemHigh - itemMed),
        totalFlags: itemFindings.length,
        findings: itemFindings,
        honestyNotice: OcrPreReview.HONESTY_NOTICE,
      }, { headingTag: 'h2' });
    }
  }

  const rolesHtml = ROLES.map((r) => (
    `<option value="${escapeHtml(r.id)}">${escapeHtml(r.label)}</option>`
  )).join('\n            ');

  const decisionsHtml = DECISIONS.map((d) => (
    `<label class="radio-row" for="decision-${escapeHtml(d.id)}">` +
    `<input type="radio" id="decision-${escapeHtml(d.id)}" name="decision" value="${escapeHtml(d.id)}"${d.id === 'approved' ? ' aria-describedby="approve-guard-reason"' : ''}${d.id === 'needs_rework' ? ' checked' : ''}>` +
    `<span>${escapeHtml(d.label)}</span>` +
    `</label>`
  )).join('\n            ');

  const printRowsHtml = state.items.map((it) => (
    `<tr><th scope="row">${escapeHtml(it.title)} (${escapeHtml(it.id)})</th>` +
    `<td>${escapeHtml(it.triageTier)}</td>` +
    `<td>${escapeHtml(it.qualityGate)}${isItemStale(it) ? ' [STALE]' : ''}</td>` +
    `<td>${escapeHtml(it.decision || 'pending')}</td>` +
    `<td>${escapeHtml(it.reviewer ? `${it.reviewer}${it.role ? ` [${it.role}]` : ''}` : '—')}</td>` +
    `<td>${countRubricCompleted(it.rubric)}/${RUBRIC_ITEMS.length}</td>` +
    `<td>${escapeHtml(it.notes || '')}</td></tr>`
  )).join('\n        ');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="${WORKBENCH_CSP}">
<title>${escapeHtml(pageTitle)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  :root {
    --navy: #0b2545;
    --blue: #005a8d;
    --focus: #0b57d0;
    --ink: #0f172a;
    --muted: #475569;
    --border: #64748b;
    --line: #cbd5e1;
    --bg: #f1f5f9;
    --surface: #ffffff;
  }
  body {
    margin: 0;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
    color: var(--ink);
    background: var(--bg);
    line-height: 1.5;
  }
  .skip-link {
    position: absolute;
    left: -9999px;
    top: 0;
    background: var(--navy);
    color: #fff;
    padding: 10px 16px;
    font-weight: 700;
    text-decoration: none;
    z-index: 1000;
    min-height: 36px;
  }
  .skip-link:focus {
    left: 10px;
    top: 10px;
    outline: 3px solid #ffd166;
    outline-offset: 2px;
  }
  a:focus-visible,
  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible,
  summary:focus-visible,
  [tabindex]:focus-visible {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
  }
  header {
    background: var(--navy);
    color: #fff;
    padding: 20px;
    border-bottom: 5px solid #f4c44e;
  }
  .inner { max-width: 1440px; margin: 0 auto; }
  .kicker {
    margin: 0 0 4px;
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #fde68a;
  }
  h1 { margin: 0 0 6px; font-size: clamp(1.4rem, 2.5vw, 1.9rem); line-height: 1.2; }
  header p { margin: 0; color: #e2e8f0; max-width: 82ch; }
  main { max-width: 1440px; margin: 0 auto; padding: 18px 20px 44px; }
  .honesty-banner {
    background: #fef3c7;
    border: 1px solid #b45309;
    border-inline-start: 5px solid #b45309;
    color: #78350f;
    border-radius: 8px;
    padding: 12px 16px;
    margin-bottom: 14px;
    font-size: 0.92rem;
  }
  .dirty-badge {
    display: inline-block;
    margin-top: 8px;
    padding: 4px 10px;
    border-radius: 999px;
    background: #fde68a;
    color: #451a03;
    font-weight: 700;
    font-size: 0.82rem;
  }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 10px;
    margin-bottom: 14px;
  }
  .kpi-card {
    background: var(--surface);
    border: 1px solid var(--line);
    border-top: 4px solid var(--blue);
    border-radius: 8px;
    padding: 10px 12px;
  }
  .kpi-val { display: block; font-size: 1.35rem; font-weight: 800; color: var(--navy); }
  .kpi-lbl { display: block; font-size: 0.78rem; color: var(--muted); }
  .card {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 14px 16px;
    margin-bottom: 14px;
  }
  .toolbar-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
  }
  .tab-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 10px;
  }
  .btn, .tab-btn, .hotspot-btn, .pane-btn, .file-input {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 36px;
    padding: 6px 12px;
  }
  .hotspot-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    margin-bottom: 10px;
  }
  .hotspot-btn {
    border: 1px solid var(--border);
    border-radius: 999px;
    background: #fff;
    color: var(--ink);
    font: inherit;
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
  }
  .hotspot-btn[aria-pressed="true"] {
    background: var(--blue);
    border-color: var(--blue);
    color: #fff;
  }
    border-radius: 6px;
    border: 1px solid var(--border);
    background: #fff;
    color: var(--navy);
    font: inherit;
    font-size: 0.86rem;
    font-weight: 700;
    cursor: pointer;
    text-decoration: none;
  }
  .tab-btn { border-radius: 999px; }
  .tab-btn[aria-pressed="true"],
  .pane-btn[aria-pressed="true"] {
    background: var(--navy);
    color: #fff;
    border-color: var(--navy);
  }
  .btn.primary { background: var(--blue); color: #fff; border-color: var(--blue); }
  .btn:disabled {
    background: #e2e8f0;
    color: #475569;
    border-color: #94a3b8;
    cursor: not-allowed;
  }
  .file-label {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    font-weight: 700;
    font-size: 0.88rem;
  }
  .file-input {
    max-width: 100%;
    padding: 4px 8px;
    font-weight: 400;
  }
  .search-input {
    flex: 1;
    min-width: 220px;
    min-height: 36px;
    padding: 6px 10px;
    border: 1px solid var(--border);
    border-radius: 6px;
    font: inherit;
    font-size: 0.9rem;
    color: var(--ink);
    background: #fff;
  }
  .status-line {
    font-weight: 700;
    font-size: 0.88rem;
    color: var(--navy);
    min-height: 1.4em;
    margin: 8px 0 0;
  }
  .workspace-grid {
    display: grid;
    grid-template-columns: minmax(280px, 340px) minmax(0, 1fr);
    gap: 14px;
    align-items: start;
  }
  .queue-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 78vh;
    overflow-y: auto;
  }
  .queue-item-btn {
    width: 100%;
    min-height: 54px;
    text-align: start;
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid var(--line);
    background: #f8fafc;
    color: var(--ink);
    font: inherit;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .queue-item-btn[aria-current="true"] {
    border: 2px solid var(--blue);
    background: #e0f2fe;
  }
  .qi-title { font-weight: 700; font-size: 0.9rem; word-break: break-word; }
  .qi-sub { font-size: 0.78rem; color: var(--muted); }
  .qi-badges { display: flex; flex-wrap: wrap; gap: 4px; }
  .queue-empty { padding: 14px; color: var(--muted); font-size: 0.9rem; border: 1px dashed var(--border); border-radius: 8px; text-align: center; }
  h2 { margin: 0 0 8px; font-size: 1.15rem; color: var(--navy); }
  h3 { margin: 0 0 6px; font-size: 1rem; color: var(--navy); }
  .badge {
    display: inline-block;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 999px;
    border: 1px solid transparent;
  }
  .badge-tier { background: #e0f2fe; color: #0c4a6e; border-color: #7dd3fc; }
  .badge-ok { background: #dcfce7; color: #14532d; border-color: #86efac; }
  .badge-info { background: #dbeafe; color: #1e3a8a; border-color: #93c5fd; }
  .badge-warn { background: #fee2e2; color: #991b1b; border-color: #fca5a5; }
  .badge-ocr { background: #f3e8ff; color: #581c87; border-color: #d8b4fe; }
  .badge-stale { background: #fef3c7; color: #78350f; border-color: #f59e0b; }
  .badge-rej { background: #e2e8f0; color: #1e293b; border-color: #94a3b8; }
  .badge-draft { background: #ccfbf1; color: #134e4a; border-color: #5eead4; }
  .doc-meta { font-size: 0.84rem; color: var(--muted); margin: 4px 0 8px; word-break: break-word; }
  .reasons-list { margin-block: 6px 10px; margin-inline: 18px 0; padding: 0; font-size: 0.86rem; }
  .alert-box {
    background: #fee2e2;
    border: 1px solid #b91c1c;
    border-inline-start: 5px solid #b91c1c;
    color: #7f1d1d;
    border-radius: 8px;
    padding: 10px 12px;
    margin: 10px 0;
    font-size: 0.88rem;
    font-weight: 600;
  }
  .warn-box {
    background: #fef3c7;
    border: 1px solid #b45309;
    border-inline-start: 5px solid #b45309;
    color: #78350f;
    border-radius: 8px;
    padding: 10px 12px;
    margin: 10px 0;
    font-size: 0.88rem;
  }
  .panes-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin: 12px 0;
  }
  .pane-card {
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 10px;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .pane-head {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    justify-content: space-between;
  }
  .pane-status { font-size: 0.8rem; color: var(--muted); word-break: break-word; }
  .pane-status.pane-blocked { color: #991b1b; font-weight: 700; }
  .pane-status.pane-ok { color: #0c4a6e; }
  .preview-frame {
    width: 100%;
    height: 360px;
    border: 1px solid var(--border);
    border-radius: 6px;
    background: #fff;
  }
  fieldset {
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 10px 12px;
    margin: 10px 0;
    background: #f8fafc;
  }
  legend { font-weight: 700; color: var(--navy); padding: 0 6px; }
  .rubric-row, .radio-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    min-height: 36px;
    padding: 6px 4px;
    cursor: pointer;
    border-bottom: 1px solid #e2e8f0;
  }
  .rubric-row:last-child, .radio-row:last-child { border-bottom: none; }
  .rubric-row input[type="checkbox"],
  .radio-row input[type="radio"] {
    width: 20px;
    height: 20px;
    margin-top: 2px;
    flex-shrink: 0;
  }
  .rubric-copy { display: flex; flex-direction: column; gap: 2px; }
  .rubric-copy small { color: var(--muted); font-size: 0.8rem; }
  .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 10px;
    margin: 10px 0;
  }
  .field { display: flex; flex-direction: column; gap: 4px; }
  .field label { font-weight: 700; font-size: 0.86rem; color: var(--navy); }
  .field input, .field select, .field textarea {
    min-height: 36px;
    padding: 6px 10px;
    border: 1px solid var(--border);
    border-radius: 6px;
    font: inherit;
    font-size: 0.9rem;
    color: var(--ink);
    background: #fff;
  }
  .table-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--line); border-radius: 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
  caption { caption-side: top; text-align: start; font-weight: 700; padding: 8px 10px; background: #f1f5f9; color: var(--navy); border-bottom: 1px solid var(--line); }
  th, td { padding: 8px 9px; border-bottom: 1px solid #e2e8f0; text-align: start; vertical-align: top; }
  thead th { background: var(--navy); color: #fff; }
  footer {
    background: var(--navy);
    color: #e2e8f0;
    padding: 16px 20px;
    font-size: 0.84rem;
  }
  @media (max-width: 960px) {
    .workspace-grid { grid-template-columns: 1fr; }
    .panes-grid { grid-template-columns: 1fr; }
    .queue-list { max-height: 320px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      transition: none !important;
      animation: none !important;
      scroll-behavior: auto !important;
    }
  }
  @media (forced-colors: active) {
    .tab-btn[aria-pressed="true"],
    .pane-btn[aria-pressed="true"],
    .queue-item-btn[aria-current="true"],
    .badge,
    .btn {
      border: 2px solid CanvasText;
    }
    a:focus-visible,
    button:focus-visible,
    input:focus-visible,
    select:focus-visible,
    textarea:focus-visible {
      outline: 3px solid Highlight;
    }
  }
  @media print {
    body { background: #fff; color: #000; }
    .skip-nav, .skip-link, .no-print, .panes-grid, .queue-panel, #decision-form { display: none !important; }
    header { background: #fff; color: #000; border-bottom: 2px solid #000; padding: 12px 0; }
    header p, .kicker { color: #000; }
    main { max-width: none; padding: 10px 0; }
    .card { border: 1px solid #000; break-inside: avoid; }
    .workspace-grid { display: block; }
    thead th { background: #eee; color: #000; border-bottom: 2px solid #000; }
    tr { break-inside: avoid; }
    footer { background: #fff; color: #000; border-top: 1px solid #000; padding: 8px 0; }
  }
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to review workbench</a></nav>
<header>
  <div class="inner">
    <p class="kicker">AlloFlow Offline Review Workbench &middot; Zero-Egress Local App</p>
    <h1>${escapeHtml(pageTitle)}</h1>
    <p>${escapeHtml(subtitle)} Updated: <strong id="wb-updated">${escapeHtml(state.updatedAt || 'Loaded locally')}</strong></p>
    <span id="dirty-badge" class="dirty-badge" hidden>0 unsaved decision(s)</span>
  </div>
</header>

<main id="main-content">
  <div class="honesty-banner" role="note">
    <strong>Automated checks never certify conformance:</strong>
    <span id="wb-disclaimer-text">${escapeHtml(state.disclaimer)}</span>
  </div>

  <section class="kpi-grid" aria-label="Queue summary counts">
    <div class="kpi-card"><span class="kpi-val" id="kpi-total">${counts.all}</span><span class="kpi-lbl">Total Documents</span></div>
    <div class="kpi-card"><span class="kpi-val" id="kpi-drafter">${counts.drafter}</span><span class="kpi-lbl">Drafter Queue</span></div>
    <div class="kpi-card"><span class="kpi-val" id="kpi-reviewer">${counts.reviewer}</span><span class="kpi-lbl">Reviewer Queue</span></div>
    <div class="kpi-card"><span class="kpi-val" id="kpi-legal">${counts.legal_approver}</span><span class="kpi-lbl">Legal Approver Queue</span></div>
    <div class="kpi-card"><span class="kpi-val" id="kpi-stale">${counts.stale}</span><span class="kpi-lbl">Stale (Needs Rebuild)</span></div>
    <div class="kpi-card"><span class="kpi-val" id="kpi-blocked">${counts.blocked}</span><span class="kpi-lbl">Blocked</span></div>
    <div class="kpi-card"><span class="kpi-val" id="kpi-decided">${counts.decided}</span><span class="kpi-lbl">Recorded Decisions</span></div>
  </section>

  <section class="card no-print" aria-labelledby="controls-h">
    <h2 id="controls-h">Load Queue, Filter by Role &amp; Export</h2>
    <div class="toolbar-row" style="margin-bottom:10px;">
      <label class="file-label" for="queue-file-input">Load queue_state.json
        <input id="queue-file-input" class="file-input" type="file" accept=".json,application/json">
      </label>
      <button type="button" id="export-json-btn" class="btn primary">Export Decision Bundle (.json)</button>
      <button type="button" id="export-csv-btn" class="btn">Export Audit CSV</button>
      <button type="button" id="print-summary-btn" class="btn">Print Summary</button>
    </div>

    <nav aria-label="Role review queues">
      <div class="tab-row" role="group" aria-label="Filter documents by role queue or blocker status">
      ${tabsHtml}
      </div>
    </nav>

    <div class="hotspot-row" role="group" aria-label="Hotspot category quick-jump filters">
      <span style="font-size:0.84rem;font-weight:700;color:var(--navy);">Hotspots:</span>
      ${hotspotHtml}
      <button type="button" id="wb-prev-doc-btn" class="btn" title="Previous document (shortcut: k)">&larr; Prev (k)</button>
      <button type="button" id="wb-next-doc-btn" class="btn" title="Next document (shortcut: j)">Next (j) &rarr;</button>
    </div>

    <div class="toolbar-row">
      <label for="queue-search"><strong>Search:</strong></label>
      <input id="queue-search" class="search-input" type="search" placeholder="Title, ID, path, gate, tier, reviewer, notes...">
      <button type="button" id="reset-filter-btn" class="btn" hidden>Reset filters</button>
      <span id="queue-count-label" style="font-weight:700;font-size:0.86rem;color:#0b2545;">Showing ${counts.all} of ${counts.all}</span>
    </div>
    <p id="wb-status" class="status-line" role="status" aria-live="polite">Workbench ready. Loaded ${counts.all} document(s).</p>
  </section>

  <div class="workspace-grid">
    <section class="card queue-panel no-print" aria-labelledby="queue-list-h">
      <h2 id="queue-list-h">Documents</h2>
      <ul id="queue-list" class="queue-list"></ul>
    </section>

    <section class="card" aria-labelledby="inspector-h">
      <h2 id="inspector-h">Document Inspector &amp; Human Review Rubric</h2>
      <p id="inspector-empty" style="color:#475569;">Select a document from the queue or load a local <code>queue_state.json</code> file to inspect artifacts and record a review decision.</p>

      <div id="inspector-body" hidden>
        <h3 id="doc-title"></h3>
        <p id="doc-meta" class="doc-meta"></p>
        <div id="doc-badges" class="qi-badges" style="margin-bottom:8px;"></div>
        <div id="stale-alert" class="warn-box" hidden><span id="stale-alert-text"></span></div>
        <ul id="doc-reasons" class="reasons-list"></ul>

        <div class="panes-grid" aria-label="Side-by-side document comparison">
          <div class="pane-card">
            <div class="pane-head">
              <h3>Original Source</h3>
              <a id="orig-open-link" class="btn" target="_blank" rel="noopener noreferrer" hidden>Open Original</a>
            </div>
            <p id="orig-pane-status" class="pane-status"></p>
            <iframe id="orig-frame" class="preview-frame" title="Original document preview" sandbox="" referrerpolicy="no-referrer" hidden></iframe>
          </div>

          <div class="pane-card">
            <div class="pane-head">
              <h3 id="right-pane-heading">Remediated HTML</h3>
              <div style="display:flex;flex-wrap:wrap;gap:6px;" role="group" aria-label="Choose comparison view">
                <button type="button" class="pane-btn" data-pane="remediated" aria-pressed="true">Remediated HTML</button>
                <button type="button" class="pane-btn" data-pane="report" aria-pressed="false">Accessibility Report</button>
              </div>
              <a id="right-open-link" class="btn" target="_blank" rel="noopener noreferrer" hidden>Open View</a>
            </div>
            <p id="right-pane-status" class="pane-status"></p>
            <iframe id="right-frame" class="preview-frame" title="Remediated or accessibility report preview" sandbox="" referrerpolicy="no-referrer" hidden></iframe>
          </div>
        </div>

        <form id="decision-form" novalidate>
          <fieldset>
            <legend>Structured Human AT &amp; Bilingual Spot-Check Rubric (<span id="rubric-count">0 of ${RUBRIC_ITEMS.length} checks completed</span>)</legend>
          ${rubricHtml}
          </fieldset>

          <div class="form-grid">
            <div class="field">
              <label for="reviewer-name">Reviewer Name (required)</label>
              <input id="reviewer-name" type="text" autocomplete="name" required placeholder="Full name">
            </div>
            <div class="field">
              <label for="reviewer-role">Reviewer Role</label>
              <select id="reviewer-role">
            ${rolesHtml}
              </select>
            </div>
          </div>

          <fieldset>
            <legend>Human Review Decision</legend>
            ${decisionsHtml}
            <p id="approve-guard-reason" class="alert-box" role="alert" hidden></p>
            <p id="role-note-box" class="warn-box" hidden></p>
          </fieldset>

          <div class="field" style="margin-bottom:10px;">
            <label for="decision-notes">Notes / Rationale (AT tested, bilingual checks, required fixes)</label>
            <textarea id="decision-notes" rows="3" placeholder="Document findings, NVDA/JAWS/VoiceOver results, and exact remediation items..."></textarea>
          </div>

          <div class="toolbar-row">
            <button type="submit" id="save-decision-btn" class="btn primary">Save Decision Draft</button>
            <button type="button" id="clear-draft-btn" class="btn">Clear Draft</button>
          </div>
          <p id="saved-indicator" class="doc-meta" style="margin-top:8px;"></p>
        </form>
      </div>
    </section>
  </div>

  ${ocrPreReviewPanelHtml}
  <section id="print-summary" class="card" aria-labelledby="print-summary-h">
    <h2 id="print-summary-h">Printable Review Summary</h2>
    <p id="print-summary-meta" class="doc-meta">Documents: ${counts.all} &middot; Updated: ${escapeHtml(state.updatedAt || 'Loaded locally')}</p>
    <div class="table-wrap" data-scroll-label="Summary of queued documents and recorded decisions">
      <table>
        <caption>AlloFlow review summary (automated checks never certify conformance; human AT review required)</caption>
        <thead>
          <tr>
            <th scope="col">Document</th>
            <th scope="col">Tier</th>
            <th scope="col">Gate</th>
            <th scope="col">Decision</th>
            <th scope="col">Reviewer [Role]</th>
            <th scope="col">Rubric</th>
            <th scope="col">Notes</th>
          </tr>
        </thead>
        <tbody id="print-summary-body">
        ${printRowsHtml}
        </tbody>
      </table>
    </div>
  </section>
</main>

<footer>
  <div class="inner">
    <p>Zero-egress offline review workbench. Export Decision Bundle (<code>.json</code>) feeds <code>node dev-tools/day2_intake_cli.cjs decide</code>. Original files are never deleted or modified by this page.</p>
  </div>
</footer>

<script id="workbench-data" type="application/json">${safeJsonForScript(state)}</script>
<script>
${buildClientScript()}
</script>
<script data-allo-scroll-tabindex="1">(function(){function sync(){document.querySelectorAll('.table-wrap').forEach(function(w){if(w.scrollWidth>w.clientWidth+1){w.setAttribute('tabindex','0');w.setAttribute('role','group');w.setAttribute('aria-label',w.getAttribute('data-scroll-label')||'Scrollable data table');}else{w.removeAttribute('tabindex');w.removeAttribute('role');w.removeAttribute('aria-label');}});}if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',sync,{once:true});}else{sync();}window.addEventListener('resize',sync,{passive:true});})();</script>
</body>
</html>
`;
}

module.exports = {
  WORKBENCH_SCHEMA,
  QUEUE_SCHEMA,
  WORKBENCH_CSP,
  ADVISORY_DISCLAIMER,
  ROLES,
  REVIEWER_ROLES,
  DECISIONS,
  BLOCKED_GATES,
  RUBRIC_ITEMS,
  QUEUE_TABS,
  HOTSPOT_CATEGORIES,
  CSV_HEADERS,
  escapeHtml,
  safeJsonForScript,
  safeJsonReviver,
  csvEscape,
  sanitizeRelativeUrl,
  getStaleReasons,
  isItemStale,
  isItemBlocked,
  getLegalApproveBlockReasons,
  matchesQueueTab,
  matchesHotspotCategory,
  normalizeRubric,
  countRubricCompleted,
  normalizeQueueState,
  buildAuditCsv,
  buildReviewWorkbenchHtml,
};
