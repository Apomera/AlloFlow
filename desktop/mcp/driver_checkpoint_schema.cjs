'use strict';

/**
 * Terminal checkpoint capsule schema & verification-binding helpers for AlloFlow MCP driver.
 *
 * Extracted from remediation_headless_driver.cjs so checkpoint schema enforcement
 * can be reasoned about, audited, and unit-tested independently of Playwright.
 */

const crypto = require('crypto');
const Verification = require('./remediation_verification.cjs');

// A terminal primary/round checkpoint will never feed another fix pass: the
// persisted loop boundary says autoContinueDone=true and the resume path honors
// that fence before entering the loop. Persist only the fields consumed by
// final publication/verification in that state. Unfinished checkpoints retain
// the full remediation result because their audit node evidence, source text,
// issue-resolution baseline, and OCR state can all affect the next accepted
// round. Schema-1 full snapshots remain valid and resumable.
const TERMINAL_CHECKPOINT_CAPSULE_SCHEMA = 2;
const TERMINAL_CHECKPOINT_REMEDIATION_FIELDS = Object.freeze([
  'accessibleHtml',
  'verificationHtmlBinding',
  'verificationCoverage',
  'verificationState',
  'executionState',
  'outcomeState',
  'verificationScope',
  'testedScopeComplete',
  'engineExecutionComplete',
  'fullyVerifiedSuccess',
  'success',
  'afterScoreVerified',
  'requiresManualReview',
  'verificationReviewCount',
  'verificationReasons',
  'knownFindingCount',
  'knownFindings',
  'scoreEvidence',
  'evidenceSchemaVersion',
  'evidenceProfile',
  'evidenceProvenance',
  'evidenceManifest',
  'afterScore',
  '_aiVerificationIncomplete',
  '_scoreSource',
  '_estimatedMinimumScore',
  'integrityCoverage',
  'integrityWarning',
  'fidelityNotes',
  'sourceRelationScope',
  'sourceCountBaseline',
  'candidateRejectionCount',
  'candidateRejections',
  'needsExpertReview',
  'expertReviewReason',
  'activeContent',
  'documentLanguage',
  'sourceKind',
  'isScanned',
  'groundTruthMethod',
  'groundTruthPages',
  'sourceStructTree',
  'finalText',
  // Source fidelity is recomputed at publication, including after resume.
  'sourceText',
  '_sourceCoverageExtraction',
  'ocrAccuracy',
  '_experimentEarlyGetPages',
  '_perLeafScannedOptOut',
  'runId',
  '_runId',
]);

function checkpointPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function checkpointHasExactKeys(value, expected) {
  if (!checkpointPlainObject(value)) return false;
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  return actual.length === wanted.length && actual.every((key, index) => (
    key === wanted[index]
  ));
}

function checkpointVerificationBinding(value, accessibleHtml) {
  if (!checkpointHasExactKeys(value, [
    'version',
    'algorithm',
    'digest',
    'utf8ByteLength',
  ]) || typeof accessibleHtml !== 'string') return false;
  const html = Buffer.from(accessibleHtml, 'utf8');
  return value.version === 1
    && value.algorithm === 'SHA-256'
    && /^[a-f0-9]{64}$/.test(String(value.digest || ''))
    && Number.isSafeInteger(value.utf8ByteLength)
    && value.utf8ByteLength > 0
    && value.utf8ByteLength === html.length
    && value.digest === crypto.createHash('sha256').update(html).digest('hex');
}

function checkpointActiveContent(value) {
  const types = new Set([
    'open-action',
    'javascript',
    'launch',
    'embedded-files',
    'additional-actions',
    'other-actions',
    'multimedia',
  ]);
  return checkpointHasExactKeys(value, [
    'schema',
    'complete',
    'pageScanFailures',
    'unexaminedStructures',
    'any',
    'findings',
    'externalLinks',
  ])
    && value.schema === 1
    && value.complete === true
    && value.pageScanFailures === 0
    && value.unexaminedStructures === 0
    && typeof value.any === 'boolean'
    && Number.isSafeInteger(value.externalLinks)
    && value.externalLinks >= 0
    && Array.isArray(value.findings)
    && value.findings.every((finding) => checkpointHasExactKeys(finding, [
      'type',
      'count',
      'label',
    ])
      && types.has(finding.type)
      && Number.isSafeInteger(finding.count)
      && finding.count > 0
      && typeof finding.label === 'string'
      && finding.label.length > 0)
    && value.any === (value.findings.length > 0);
}

function terminalCheckpointAuditSummary(value, countKey) {
  const audit = checkpointPlainObject(value) ? value : {};
  const score = audit.score === undefined || audit.score === null
    ? null : audit.score;
  const count = audit[countKey] === undefined || audit[countKey] === null
    ? null : audit[countKey];
  if (
    !(score === null ||
      (typeof score === 'number' &&
        Number.isFinite(score) &&
        score >= 0 &&
        score <= 100)) ||
    !(count === null ||
      (Number.isSafeInteger(count) && count >= 0))
  ) return null;
  return { score, [countKey]: count };
}

function checkpointSourceCoverageExtraction(value) {
  const pages = (input) => input === null || (Array.isArray(input)
    && input.every((page) => page === null || (Number.isSafeInteger(page) && page > 0)));
  return checkpointHasExactKeys(value, ['pageErrors', 'lowConfidencePages'])
    && pages(value.pageErrors) && pages(value.lowConfidencePages);
}

function terminalCheckpointRemediationCapsule(remediation) {
  const axeAudit = terminalCheckpointAuditSummary(
    remediation && remediation.axeAudit,
    'totalViolations',
  );
  const secondEngineAudit = terminalCheckpointAuditSummary(
    remediation && remediation.secondEngineAudit,
    'failViolations',
  );
  if (
    !checkpointPlainObject(remediation) ||
    !axeAudit ||
    !secondEngineAudit ||
    typeof remediation.accessibleHtml !== 'string' ||
    remediation.accessibleHtml.length === 0 ||
    !checkpointVerificationBinding(
      remediation.verificationHtmlBinding,
      remediation.accessibleHtml,
    ) ||
    !checkpointPlainObject(remediation.verificationCoverage) ||
    !checkpointActiveContent(remediation.activeContent) ||
    typeof remediation.sourceKind !== 'string' ||
    remediation.sourceKind.length === 0 ||
    !(remediation.groundTruthMethod === null ||
      typeof remediation.groundTruthMethod === 'string') ||
    !(remediation.groundTruthPages === null ||
      Array.isArray(remediation.groundTruthPages)) ||
    !(remediation.sourceStructTree === null ||
      checkpointPlainObject(remediation.sourceStructTree)) ||
    typeof remediation.sourceText !== 'string' || remediation.sourceText.length === 0 ||
    !checkpointSourceCoverageExtraction(remediation._sourceCoverageExtraction) ||
    typeof remediation.finalText !== 'string' ||
    remediation.finalText.length === 0 ||
    !(remediation.ocrAccuracy === null ||
      checkpointPlainObject(remediation.ocrAccuracy)) ||
    !/^(?:complete|complete-for-tested-scope|review-required|partial|unavailable)$/.test(
      String(remediation.verificationState || ''),
    ) ||
    typeof remediation.afterScoreVerified !== 'boolean' ||
    typeof remediation.requiresManualReview !== 'boolean'
  ) return null;

  const capsule = { checkpointCapsuleSchema: TERMINAL_CHECKPOINT_CAPSULE_SCHEMA };
  for (const key of TERMINAL_CHECKPOINT_REMEDIATION_FIELDS) {
    capsule[key] = Object.hasOwn(remediation, key) && remediation[key] !== undefined
      ? remediation[key] : null;
  }
  Object.assign(capsule, Verification.normalizeCandidateRejectionEvidence(remediation));
  capsule.isScanned = remediation.isScanned === true
    || /tesseract|vision|ocr/i.test(String(remediation.groundTruthMethod || ''));
  capsule._experimentEarlyGetPages =
    remediation._experimentEarlyGetPages === true;
  capsule._perLeafScannedOptOut =
    remediation._perLeafScannedOptOut === true;
  capsule.axeAudit = axeAudit;
  capsule.secondEngineAudit = secondEngineAudit;
  return capsule;
}

function compactTerminalCheckpointSnapshot(snapshot) {
  if (
    !checkpointPlainObject(snapshot) ||
    snapshot.schema !== 1 ||
    !['primary', 'round'].includes(snapshot.stage) ||
    snapshot.autoContinueDone !== true
  ) return snapshot;
  const capsule = terminalCheckpointRemediationCapsule(snapshot.remediation);
  return capsule ? Object.assign({}, snapshot, { remediation: capsule }) : snapshot;
}

module.exports = {
  TERMINAL_CHECKPOINT_CAPSULE_SCHEMA,
  TERMINAL_CHECKPOINT_REMEDIATION_FIELDS,
  checkpointPlainObject,
  checkpointHasExactKeys,
  checkpointVerificationBinding,
  checkpointActiveContent,
  terminalCheckpointAuditSummary,
  checkpointSourceCoverageExtraction,
  terminalCheckpointRemediationCapsule,
  compactTerminalCheckpointSnapshot,
};
