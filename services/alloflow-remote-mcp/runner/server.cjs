#!/usr/bin/env node
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { Readable, Transform, Writable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { StringDecoder } = require('node:string_decoder');
const zlib = require('node:zlib');

const SERVICE_NAME = 'alloflow-remediation-runner';
const SERVICE_VERSION = '0.3.0';
const RUN_SCHEMA = 1;
const CHECKPOINT_SCHEMA = 1;
const CHECKPOINT_ENGINE_ABI = 1;
const DEFAULT_PORT = 8080;
const DEFAULT_MAX_INPUT_BYTES = 25 * 1024 * 1024;
const DEFAULT_MAX_RESULT_BYTES = 64 * 1024 * 1024;
const MAX_JSON_BYTES = 32 * 1024;
const MAX_REPORT_BYTES = 1024 * 1024;
const MAX_HTML_RESULT_BYTES = 32 * 1024 * 1024;
const MAX_RUN_MINUTES = 25;
const MAX_CHECKPOINT_COMPRESSED_BYTES = 32 * 1024 * 1024;
const MAX_CHECKPOINT_JSON_BYTES = 128 * 1024 * 1024;
const CHECKPOINT_JSON_CHUNK_CHARS = 256 * 1024;
const INLINE_CHECKPOINT_UPLOAD_THRESHOLD = 256 * 1024;
const BASE64_DECODE_CHUNK_CHARS = 4 * 1024 * 1024;
const MAX_CHECKPOINT_TELEMETRY_EVENTS = 16;
const DEFAULT_CHECKPOINT_GEMINI_MODEL = 'gemini-3-flash-preview';
const DEFAULT_CHECKPOINT_GEMINI_FALLBACK_MODEL = 'gemini-2.5-flash-lite';
const DEFAULT_CHECKPOINT_GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_MODEL_RETRY_BUDGET = 6;
const MAX_MODEL_RETRY_BUDGET = 20;
const MAX_FINALIZATION_RESERVE_MS = 2 * 60 * 1000;
const MIN_FINALIZATION_RESERVE_MS = 15 * 1000;
const FINAL_UPLOAD_RESERVE_MS = 30 * 1000;
const STORAGE_TIMEOUT_MS = 2 * 60 * 1000;
const JOB_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;
const SHA256_RE = /^[a-f0-9]{64}$/;
const CHECKPOINT_STAGES = new Set(['extraction', 'primary', 'round']);
const CHECKPOINT_TERMINAL_CAPSULE_KEYS = Object.freeze([
  'checkpointCapsuleSchema',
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
  'sourceText',
  '_sourceCoverageExtraction',
  'ocrAccuracy',
  '_experimentEarlyGetPages',
  '_perLeafScannedOptOut',
  'runId',
  '_runId',
  'axeAudit',
  'secondEngineAudit',
]);
const SUPPORTED_OCR_LANGUAGE_BASES = new Set([
  'en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'ru', 'uk', 'pl',
  'tr', 'sv', 'da', 'nb', 'no', 'fi', 'cs', 'sk', 'ro', 'hu', 'el', 'bg',
  'hr', 'sr', 'he', 'ar', 'fa', 'ps', 'ur', 'hi', 'bn', 'pa', 'gu', 'ta',
  'te', 'kn', 'ml', 'th', 'lo', 'km', 'my', 'vi', 'id', 'ms', 'tl', 'ja',
  'ko', 'am', 'ti', 'sw', 'so', 'ht', 'zh',
]);
const OCR_LANGUAGE_TAG_RE = /^[a-z]{2}(?:-[a-z]{2,4})?$/;

function isSupportedOcrLanguage(value) {
  if (value === '') return true;
  if (
    typeof value !== 'string' ||
    value.length > 12 ||
    !OCR_LANGUAGE_TAG_RE.test(value)
  ) return false;
  return SUPPORTED_OCR_LANGUAGE_BASES.has(value.slice(0, 2));
}

class RunnerError extends Error {
  constructor(code, status, retryable = false, metadata = {}) {
    super(code);
    this.name = 'RunnerError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
    const retryAfterMs = Number(metadata && metadata.retryAfterMs);
    if (Number.isSafeInteger(retryAfterMs) && retryAfterMs >= 0) {
      this.retryAfterMs = Math.min(10 * 60 * 1000, retryAfterMs);
    }
    if (metadata && metadata.retryBudgetExhausted === true) {
      this.retryBudgetExhausted = true;
    }
  }
}

class CancelledError extends RunnerError {
  constructor() {
    super('job_cancelled', 409, false);
    this.name = 'CancelledError';
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasExactKeys(value, expected) {
  if (!isPlainObject(value)) return false;
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  return actual.length === wanted.length && actual.every((key, i) => key === wanted[i]);
}

function integerInRange(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

function validateJobId(value) {
  if (typeof value !== 'string' || !JOB_ID_RE.test(value)) {
    throw new RunnerError('invalid_job_id', 400);
  }
  return value;
}

function safeJsonReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
    return undefined;
  }
  return value;
}

function normalizeInternalUrl(value, allowedHosts) {
  if (
    typeof value !== 'string' ||
    value.length > 2048 ||
    value.includes('?') ||
    value.includes('#') ||
    value.includes('\\') ||
    /[\x00-\x1f\x7f]/.test(value)
  ) {
    throw new RunnerError('invalid_storage_url', 400);
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new RunnerError('invalid_storage_url', 400);
  }

  const hostname = url.hostname.toLowerCase();
  const rawPath = value.slice(value.indexOf(url.host) + url.host.length);
  if (
    url.protocol !== 'http:' ||
    url.port ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !allowedHosts.has(hostname) ||
    !url.pathname.startsWith('/') ||
    url.pathname.startsWith('//') ||
    /(^|\/)\.\.?(\/|$)/.test(rawPath) ||
    /%2e/i.test(rawPath)
  ) {
    throw new RunnerError('invalid_storage_url', 400);
  }

  return `${url.origin}${url.pathname}`;
}

function validateRunPayload(value, allowedHosts) {
  const baseKeys = ['schema', 'jobId', 'input', 'output', 'options'];
  const hasCheckpoint = isPlainObject(value) && Object.hasOwn(value, 'checkpoint');
  if (!hasExactKeys(value, hasCheckpoint ? [...baseKeys, 'checkpoint'] : baseKeys)) {
    throw new RunnerError('invalid_run_request', 400);
  }
  if (value.schema !== RUN_SCHEMA) throw new RunnerError('unsupported_schema', 400);
  if (!hasExactKeys(value.input, ['url', 'contentType'])) {
    throw new RunnerError('invalid_input', 400);
  }
  const hasAccessibleHtml = isPlainObject(value.output) &&
    Object.hasOwn(value.output, 'accessibleHtmlUrl');
  if (!hasExactKeys(
    value.output,
    hasAccessibleHtml
      ? ['taggedPdfUrl', 'reportUrl', 'accessibleHtmlUrl']
      : ['taggedPdfUrl', 'reportUrl'],
  )) {
    throw new RunnerError('invalid_output', 400);
  }
  if (hasCheckpoint && !hasExactKeys(value.checkpoint, ['readUrl', 'writeUrl'])) {
    throw new RunnerError('invalid_checkpoint', 400);
  }
  const optionKeys = [
    'targetScore',
    'fixPasses',
    'effortProfile',
    'ocrLanguage',
    'polishPasses',
    'taggedPdf',
    'autoContinue',
    'autoContinueRounds',
    'validateUa',
    'maxRunMinutes',
  ];
  const hasModelRetryBudget = isPlainObject(value.options) &&
    Object.hasOwn(value.options, 'modelRetryBudget');
  const hasPdfuaPart = isPlainObject(value.options) &&
    Object.hasOwn(value.options, 'pdfuaPart');
  const allowedOptionKeys = optionKeys.slice();
  if (hasModelRetryBudget) allowedOptionKeys.push('modelRetryBudget');
  if (hasPdfuaPart) allowedOptionKeys.push('pdfuaPart');
  if (!hasExactKeys(value.options, allowedOptionKeys)) {
    throw new RunnerError('invalid_options', 400);
  }

  if (value.input.contentType !== 'application/pdf') {
    throw new RunnerError('unsupported_input_type', 415);
  }
  const standardEffort =
    value.options.effortProfile === 'standard' &&
    value.options.polishPasses === 0 &&
    value.options.autoContinue === false &&
    value.options.autoContinueRounds === 0;
  const thoroughEffort =
    value.options.effortProfile === 'thorough' &&
    value.options.polishPasses === 1 &&
    value.options.autoContinue === true &&
    value.options.autoContinueRounds === 2;
  if (
    !integerInRange(value.options.targetScore, 80, 100) ||
    !integerInRange(value.options.fixPasses, 1, 3) ||
    !isSupportedOcrLanguage(value.options.ocrLanguage) ||
    (!standardEffort && !thoroughEffort) ||
    value.options.taggedPdf !== true ||
    value.options.validateUa !== false ||
    !integerInRange(value.options.maxRunMinutes, 1, MAX_RUN_MINUTES) ||
    (hasModelRetryBudget &&
      !integerInRange(value.options.modelRetryBudget, 0, MAX_MODEL_RETRY_BUDGET)) ||
    (hasPdfuaPart && value.options.pdfuaPart !== 1 && value.options.pdfuaPart !== 2)
  ) {
    throw new RunnerError('unsupported_options', 400);
  }

  const inputUrl = normalizeInternalUrl(value.input.url, allowedHosts);
  const taggedPdfUrl = normalizeInternalUrl(value.output.taggedPdfUrl, allowedHosts);
  const reportUrl = normalizeInternalUrl(value.output.reportUrl, allowedHosts);
  const accessibleHtmlUrl = hasAccessibleHtml
    ? normalizeInternalUrl(value.output.accessibleHtmlUrl, allowedHosts)
    : undefined;
  if (
    taggedPdfUrl === reportUrl ||
    (accessibleHtmlUrl && (accessibleHtmlUrl === taggedPdfUrl || accessibleHtmlUrl === reportUrl))
  ) {
    throw new RunnerError('duplicate_output_url', 400);
  }
  if (
    inputUrl === taggedPdfUrl ||
    inputUrl === reportUrl ||
    (accessibleHtmlUrl && inputUrl === accessibleHtmlUrl)
  ) {
    throw new RunnerError('duplicate_storage_url', 400);
  }

  let checkpoint;
  if (hasCheckpoint) {
    const readUrl = normalizeInternalUrl(value.checkpoint.readUrl, allowedHosts);
    const writeUrl = normalizeInternalUrl(value.checkpoint.writeUrl, allowedHosts);
    const outputUrls = [inputUrl, taggedPdfUrl, reportUrl];
    if (accessibleHtmlUrl) outputUrls.push(accessibleHtmlUrl);
    if (readUrl !== writeUrl || outputUrls.includes(readUrl)) {
      throw new RunnerError('invalid_checkpoint', 400);
    }
    checkpoint = { readUrl, writeUrl };
  }
  return {
    schema: RUN_SCHEMA,
    jobId: validateJobId(value.jobId),
    input: {
      url: inputUrl,
      contentType: 'application/pdf',
    },
    output: {
      taggedPdfUrl,
      reportUrl,
      ...(accessibleHtmlUrl ? { accessibleHtmlUrl } : {}),
    },
    options: {
      targetScore: value.options.targetScore,
      fixPasses: value.options.fixPasses,
      effortProfile: value.options.effortProfile,
      ocrLanguage: value.options.ocrLanguage,
      polishPasses: value.options.polishPasses,
      taggedPdf: true,
      autoContinue: value.options.autoContinue,
      autoContinueRounds: value.options.autoContinueRounds,
      validateUa: false,
      maxRunMinutes: value.options.maxRunMinutes,
      ...(hasModelRetryBudget
        ? { modelRetryBudget: value.options.modelRetryBudget }
        : {}),
      ...(hasPdfuaPart
        ? { pdfuaPart: value.options.pdfuaPart }
        : {}),
    },
    ...(checkpoint ? { checkpoint } : {}),
  };
}

function requestDigest(spec) {
  return crypto.createHash('sha256').update(JSON.stringify(spec)).digest('hex');
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function attemptTiming(maxRunMinutes, startedAt = Date.now()) {
  const totalMs = Math.max(60_000, Number(maxRunMinutes) * 60_000);
  const reserveMs = Math.min(
    MAX_FINALIZATION_RESERVE_MS,
    Math.max(MIN_FINALIZATION_RESERVE_MS, Math.floor(totalMs * 0.1)),
  );
  return {
    startedAt,
    deadlineAt: startedAt + totalMs,
    remediationDeadlineAt: startedAt + totalMs - reserveMs,
    finalizationReserveMs: reserveMs,
  };
}

function checkpointOptionsDigest(options) {
  const normalized = {
    targetScore: options.targetScore,
    fixPasses: options.fixPasses,
    effortProfile: options.effortProfile,
    ocrLanguage: options.ocrLanguage,
    polishPasses: options.polishPasses,
    taggedPdf: options.taggedPdf,
    autoContinue: options.autoContinue,
    autoContinueRounds: options.autoContinueRounds,
    validateUa: options.validateUa,
    maxRunMinutes: options.maxRunMinutes,
    ...(options.pdfuaPart === 2 ? { pdfuaPart: 2 } : {}),
  };
  return sha256(Buffer.from(JSON.stringify(normalized), 'utf8'));
}

function checkpointEngineConfigDigest(environment = process.env) {
  const source = environment && typeof environment === 'object' ? environment : {};
  const effectiveModel = (key, fallback) => {
    const value = source[key];
    return typeof value === 'string' && value.length > 0 ? value : fallback;
  };
  const effectiveBase = effectiveModel('ALLOFLOW_MCP_GEMINI_BASE', DEFAULT_CHECKPOINT_GEMINI_BASE);
  let geminiBase = effectiveBase;
  try {
    geminiBase = new URL(effectiveBase).toString();
  } catch {}
  const normalized = {
    geminiBase,
    geminiModel: effectiveModel('ALLOFLOW_MCP_GEMINI_MODEL', DEFAULT_CHECKPOINT_GEMINI_MODEL),
    geminiFallbackModel: effectiveModel('ALLOFLOW_MCP_GEMINI_FALLBACK_MODEL', DEFAULT_CHECKPOINT_GEMINI_FALLBACK_MODEL),
  };
  return sha256(Buffer.from(JSON.stringify(normalized), 'utf8'));
}

function checkpointEngineDigest(manifestBytes, serverBytes = fs.readFileSync(__filename), engineEnvironment = process.env) {
  const manifest = Buffer.isBuffer(manifestBytes)
    ? manifestBytes
    : Buffer.from(String(manifestBytes || ''), 'utf8');
  const server = Buffer.isBuffer(serverBytes)
    ? serverBytes
    : Buffer.from(String(serverBytes || ''), 'utf8');
  let parsed;
  try {
    parsed = JSON.parse(manifest.toString('utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  } catch {
    throw new RunnerError('checkpoint_engine_manifest_invalid', 500);
  }
  if (
    !isPlainObject(parsed) ||
    parsed.schema !== 1 ||
    !Array.isArray(parsed.files) ||
    parsed.files.length === 0 ||
    !parsed.files.every((file) => (
      isPlainObject(file) &&
      typeof file.path === 'string' &&
      file.path.length > 0 &&
      Number.isSafeInteger(file.bytes) &&
      file.bytes >= 0 &&
      typeof file.sha256 === 'string' &&
      SHA256_RE.test(file.sha256)
    ))
  ) {
    throw new RunnerError('checkpoint_engine_manifest_invalid', 500);
  }
  return sha256(Buffer.concat([
    Buffer.from(`alloflow-checkpoint-engine-abi:${CHECKPOINT_ENGINE_ABI}\n`, 'utf8'),
    Buffer.from(sha256(manifest), 'ascii'),
    Buffer.from('\n', 'ascii'),
    Buffer.from(sha256(server), 'ascii'),
    Buffer.from('\n', 'ascii'),
    Buffer.from(checkpointEngineConfigDigest(engineEnvironment), 'ascii'),
  ]));
}

function resolveCheckpointManifestPath() {
  const configuredRoot = process.env.ALLOFLOW_MCP_ASSETS_DIR;
  const candidates = [
    configuredRoot ? path.join(configuredRoot, 'manifest.json') : null,
    path.join(__dirname, 'alloflow', 'manifest.json'),
    path.join(__dirname, '..', '.runner-context', 'manifest.json'),
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new RunnerError('checkpoint_engine_manifest_missing', 500);
  return found;
}

function checkpointSequence(value) {
  return integerInRange(value, 1, 1_000_000) ? value : 0;
}

function checkpointAudit(value) {
  if (
    !hasExactKeys(value, [
      'score',
      'documentLanguage',
      'requestedAuditors',
      'auditorCount',
      'sliced',
    ]) ||
    !(
      value.score === null ||
      (typeof value.score === 'number' && Number.isFinite(value.score) &&
        value.score >= 0 && value.score <= 100)
    ) ||
    !(
      value.documentLanguage === null ||
      (typeof value.documentLanguage === 'string' &&
        value.documentLanguage.length <= 32)
    ) ||
    !integerInRange(value.requestedAuditors, 3, 5) ||
    !integerInRange(value.auditorCount, value.requestedAuditors, 5) ||
    value.sliced !== false
  ) return null;
  return value;
}

function checkpointExtraction(value) {
  // Older checkpoints omit alignment evidence; current pipeline snapshots retain it.
  const alignmentKeys = Object.hasOwn(value || {}, 'ocrVisionAlignments') ? ['ocrVisionAlignments'] : [];
  if (!hasExactKeys(value, [
    'fileName',
    'documentDigest',
    'text',
    'groundTruthCharCount',
    'groundTruthMethod',
    'groundTruthPages',
    'ocrMethod',
    'ocrTesseractText',
    'ocrVisionText',
    'ocrDisagreements',
    'ocrPageErrors',
    'ocrLowConfidencePages',
    'detectedFolios',
    'ocrDupeCollapses',
    'ocrColumnReorders',
    'strippedEdgeLines',
    'visionStripTrail',
    ...alignmentKeys,
  ])) return null;
  if (
    value.fileName !== 'input.pdf' ||
    !/^sha256:[a-f0-9]{64}$/.test(value.documentDigest) ||
    typeof value.text !== 'string' ||
    value.text.length === 0 ||
    !Number.isSafeInteger(value.groundTruthCharCount) ||
    value.groundTruthCharCount < 0 ||
    !(value.groundTruthMethod === null || (
      typeof value.groundTruthMethod === 'string' && value.groundTruthMethod.length <= 128
    )) ||
    !(value.groundTruthPages === null || Array.isArray(value.groundTruthPages)) ||
    !(value.ocrMethod === null || (
      typeof value.ocrMethod === 'string' && value.ocrMethod.length <= 128
    )) ||
    typeof value.ocrTesseractText !== 'string' ||
    typeof value.ocrVisionText !== 'string' ||
    ![
      value.ocrDisagreements,
      value.ocrPageErrors,
      value.ocrLowConfidencePages,
      value.detectedFolios,
      value.ocrDupeCollapses,
      value.ocrColumnReorders,
      value.strippedEdgeLines,
      value.visionStripTrail,
      ...alignmentKeys.map(key => value[key]),
    ].every(Array.isArray)
  ) return null;
  return value;
}

function checkpointRemediationSnapshot(value) {
  if (!hasExactKeys(value, [
    'schema',
    'stage',
    'audit',
    'remediation',
    'nextRound',
    'roundsRun',
    'roundLog',
    'loopState',
    'autoContinueDone',
  ])) return null;
  if (
    value.schema !== CHECKPOINT_SCHEMA ||
    !['primary', 'round'].includes(value.stage) ||
    !checkpointAudit(value.audit) ||
    !isPlainObject(value.remediation) ||
    typeof value.remediation.accessibleHtml !== 'string' ||
    value.remediation.accessibleHtml.length === 0 ||
    !integerInRange(value.nextRound, 0, 5) ||
    !integerInRange(value.roundsRun, 0, 5) ||
    !Array.isArray(value.roundLog) ||
    value.roundLog.length > 64 ||
    !value.roundLog.every((line) => typeof line === 'string' && line.length <= 1000) ||
    !hasExactKeys(value.loopState, [
      'lastViolations',
      'lastDet',
      'lastIssues',
      'stagnant',
    ]) ||
    ![value.loopState.lastViolations, value.loopState.lastDet,
      value.loopState.lastIssues].every((entry) => (
      entry === null || (typeof entry === 'number' && Number.isFinite(entry))
    )) ||
    !integerInRange(value.loopState.stagnant, 0, 10) ||
    typeof value.autoContinueDone !== 'boolean' ||
    (value.stage === 'primary' && (value.nextRound !== 0 || value.roundsRun !== 0)) ||
    (value.stage === 'round' &&
      (value.nextRound === 0 || value.nextRound !== value.roundsRun))
  ) return null;
  return value;
}

function checkpointVerificationBinding(value, accessibleHtml) {
  if (
    !hasExactKeys(value, [
      'version',
      'algorithm',
      'digest',
      'utf8ByteLength',
    ]) ||
    value.version !== 1 ||
    value.algorithm !== 'SHA-256' ||
    typeof value.digest !== 'string' ||
    !SHA256_RE.test(value.digest) ||
    !Number.isSafeInteger(value.utf8ByteLength) ||
    value.utf8ByteLength <= 0
  ) return null;
  const html = Buffer.from(accessibleHtml, 'utf8');
  return html.length === value.utf8ByteLength && sha256(html) === value.digest
    ? value
    : null;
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
  return hasExactKeys(value, [
    'schema',
    'complete',
    'pageScanFailures',
    'unexaminedStructures',
    'any',
    'findings',
    'externalLinks',
  ]) &&
    value.schema === 1 &&
    value.complete === true &&
    value.pageScanFailures === 0 &&
    value.unexaminedStructures === 0 &&
    typeof value.any === 'boolean' &&
    Number.isSafeInteger(value.externalLinks) &&
    value.externalLinks >= 0 &&
    Array.isArray(value.findings) &&
    value.findings.every((finding) => (
      hasExactKeys(finding, ['type', 'count', 'label']) &&
      types.has(finding.type) &&
      Number.isSafeInteger(finding.count) &&
      finding.count > 0 &&
      typeof finding.label === 'string' &&
      finding.label.length > 0
    )) &&
    value.any === (value.findings.length > 0);
}

function checkpointSourceCoverageExtraction(value) {
  const pages = input => input === null || (Array.isArray(input)
    && input.every(page => page === null || (Number.isSafeInteger(page) && page > 0)));
  return hasExactKeys(value, ['pageErrors', 'lowConfidencePages'])
    && pages(value.pageErrors) && pages(value.lowConfidencePages);
}

function checkpointTerminalCapsule(value) {
  const keys = CHECKPOINT_TERMINAL_CAPSULE_KEYS.filter(key =>
    !['candidateRejectionCount', 'candidateRejections', 'sourceRelationScope', 'sourceCountBaseline'].includes(key) || Object.hasOwn(value || {}, key));
  if (
    !hasExactKeys(value, keys) ||
    !(value.sourceRelationScope === undefined ||
      value.sourceRelationScope === null ||
      isPlainObject(value.sourceRelationScope)) ||
    !(value.sourceCountBaseline === undefined ||
      value.sourceCountBaseline === null ||
      isPlainObject(value.sourceCountBaseline)) ||
    value.checkpointCapsuleSchema !== 2 ||
    typeof value.accessibleHtml !== 'string' ||
    value.accessibleHtml.length === 0 ||
    !checkpointVerificationBinding(
      value.verificationHtmlBinding,
      value.accessibleHtml,
    ) ||
    !isPlainObject(value.verificationCoverage) ||
    !checkpointActiveContent(value.activeContent) ||
    typeof value.sourceKind !== 'string' ||
    value.sourceKind.length === 0 ||
    !(value.groundTruthMethod === null ||
      typeof value.groundTruthMethod === 'string') ||
    !(value.groundTruthPages === null ||
      Array.isArray(value.groundTruthPages)) ||
    !(value.sourceStructTree === null ||
      isPlainObject(value.sourceStructTree)) ||
    typeof value.sourceText !== 'string' || value.sourceText.length === 0 ||
    !checkpointSourceCoverageExtraction(value._sourceCoverageExtraction) ||
    typeof value.finalText !== 'string' ||
    value.finalText.length === 0 ||
    !(value.ocrAccuracy === null ||
      isPlainObject(value.ocrAccuracy)) ||
    typeof value.isScanned !== 'boolean' ||
    typeof value._experimentEarlyGetPages !== 'boolean' ||
    typeof value._perLeafScannedOptOut !== 'boolean' ||
    ![
      'complete',
      'complete-for-tested-scope',
      'review-required',
      'partial',
      'unavailable',
    ].includes(value.verificationState) ||
    typeof value.afterScoreVerified !== 'boolean' ||
    typeof value.requiresManualReview !== 'boolean' ||
    !hasExactKeys(value.axeAudit, ['score', 'totalViolations']) ||
    !hasExactKeys(value.secondEngineAudit, ['score', 'failViolations']) ||
    !(
      value.axeAudit.score === null ||
      (typeof value.axeAudit.score === 'number' &&
        Number.isFinite(value.axeAudit.score) &&
        value.axeAudit.score >= 0 &&
        value.axeAudit.score <= 100)
    ) ||
    !(
      value.axeAudit.totalViolations === null ||
      (Number.isSafeInteger(value.axeAudit.totalViolations) &&
        value.axeAudit.totalViolations >= 0)
    ) ||
    !(
      value.secondEngineAudit.score === null ||
      (typeof value.secondEngineAudit.score === 'number' &&
        Number.isFinite(value.secondEngineAudit.score) &&
        value.secondEngineAudit.score >= 0 &&
        value.secondEngineAudit.score <= 100)
    ) ||
    !(
      value.secondEngineAudit.failViolations === null ||
      (Number.isSafeInteger(value.secondEngineAudit.failViolations) &&
        value.secondEngineAudit.failViolations >= 0)
    )
  ) return null;
  return { ...value, ...getVerificationPolicy().normalizeCandidateRejectionEvidence(value) };
}

function checkpointCompactRemediationSnapshot(value) {
  const remediation = checkpointTerminalCapsule(value && value.remediation);
  if (
    !hasExactKeys(value, [
      'schema',
      'stage',
      'audit',
      'remediation',
      'nextRound',
      'roundsRun',
      'roundLog',
      'loopState',
      'autoContinueDone',
    ]) ||
    value.schema !== CHECKPOINT_SCHEMA ||
    !['primary', 'round'].includes(value.stage) ||
    !checkpointAudit(value.audit) ||
    !remediation ||
    value.autoContinueDone !== true ||
    !integerInRange(value.nextRound, 0, 5) ||
    !integerInRange(value.roundsRun, 0, 5) ||
    !Array.isArray(value.roundLog) ||
    value.roundLog.length > 64 ||
    !value.roundLog.every(
      (line) => typeof line === 'string' && line.length <= 1000,
    ) ||
    !hasExactKeys(value.loopState, [
      'lastViolations',
      'lastDet',
      'lastIssues',
      'stagnant',
    ]) ||
    ![
      value.loopState.lastViolations,
      value.loopState.lastDet,
      value.loopState.lastIssues,
    ].every((entry) => (
      entry === null || (typeof entry === 'number' && Number.isFinite(entry))
    )) ||
    !integerInRange(value.loopState.stagnant, 0, 10) ||
    (value.stage === 'primary' &&
      (value.nextRound !== 0 || value.roundsRun !== 0)) ||
    (value.stage === 'round' &&
      (value.nextRound === 0 || value.nextRound !== value.roundsRun))
  ) return null;
  return { ...value, remediation };
}



function validateCheckpointEnvelope(value, expected = {}) {
  if (!hasExactKeys(value, [
    'schema',
    'sequence',
    'stage',
    'inputSha256',
    'optionsSha256',
    'engineSha256',
    'snapshot',
  ])) return null;
  if (
    value.schema !== CHECKPOINT_SCHEMA ||
    checkpointSequence(value.sequence) === 0 ||
    !CHECKPOINT_STAGES.has(value.stage) ||
    ![value.inputSha256, value.optionsSha256, value.engineSha256]
      .every((digest) => typeof digest === 'string' && SHA256_RE.test(digest)) ||
    (expected.inputSha256 && value.inputSha256 !== expected.inputSha256) ||
    (expected.optionsSha256 && value.optionsSha256 !== expected.optionsSha256) ||
    (expected.engineSha256 && value.engineSha256 !== expected.engineSha256)
  ) return null;
  let snapshot = null;
  if (
    value.stage === 'extraction' &&
    hasExactKeys(value.snapshot, ['schema', 'stage', 'audit', 'extraction']) &&
    value.snapshot.schema === CHECKPOINT_SCHEMA &&
    value.snapshot.stage === 'extraction' &&
    checkpointAudit(value.snapshot.audit)
  ) {
    snapshot = checkpointExtraction(value.snapshot.extraction)
      ? value.snapshot
      : null;
  } else if (value.stage === 'primary' || value.stage === 'round') {
    const markedCompact = isPlainObject(value.snapshot) &&
      isPlainObject(value.snapshot.remediation) &&
      Object.hasOwn(value.snapshot.remediation, 'checkpointCapsuleSchema');
    snapshot = markedCompact
      ? checkpointCompactRemediationSnapshot(value.snapshot)
      : checkpointRemediationSnapshot(value.snapshot);
  }
  if (!snapshot || snapshot.stage !== value.stage) return null;
  return { ...value, snapshot };
}
function contentTypeOnly(value) {
  return String(value || '').split(';', 1)[0].trim().toLowerCase();
}

function jsonHeaders(extra = {}) {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extra,
  };
}

function sendJson(res, status, value, headers = {}) {
  if (res.destroyed || res.writableEnded) return;
  const body = Buffer.from(JSON.stringify(value));
  res.writeHead(status, {
    ...jsonHeaders(headers),
    'Content-Length': body.length,
  });
  res.end(body);
}

function errorBody(error) {
  const known = error instanceof RunnerError;
  const retryAfterMs = known && Number.isSafeInteger(error.retryAfterMs)
    ? error.retryAfterMs : null;
  return {
    schema: RUN_SCHEMA,
    status: 'error',
    error: {
      code: known ? error.code : 'internal_error',
      retryable: known ? error.retryable : false,
      ...(retryAfterMs !== null ? { retryAfterMs } : {}),
      ...(known && error.retryBudgetExhausted === true
        ? { retryBudgetExhausted: true }
        : {}),
    },
  };
}

function sendError(res, error) {
  const known = error instanceof RunnerError;
  const status = known ? error.status : 500;
  const headers = {
    ...(status === 401
      ? { 'WWW-Authenticate': 'Bearer realm="alloflow-runner"' }
      : {}),
    ...(status === 413
      ? { Connection: 'close' }
      : {}),
    ...(known && Number.isSafeInteger(error.retryAfterMs)
      ? { 'Retry-After': String(Math.max(0, Math.ceil(error.retryAfterMs / 1000))) }
      : {}),
  };
  sendJson(res, status, errorBody(error), headers);
}

async function readJsonBody(req) {
  if (contentTypeOnly(req.headers['content-type']) !== 'application/json') {
    throw new RunnerError('unsupported_content_type', 415);
  }
  if (req.headers['content-encoding'] && req.headers['content-encoding'] !== 'identity') {
    throw new RunnerError('unsupported_content_encoding', 415);
  }

  const declared = req.headers['content-length'];
  if (declared !== undefined) {
    if (!/^\d+$/.test(declared)) throw new RunnerError('invalid_content_length', 400);
    if (Number(declared) > MAX_JSON_BYTES) throw new RunnerError('request_too_large', 413);
  }

  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += buffer.length;
    if (bytes > MAX_JSON_BYTES) throw new RunnerError('request_too_large', 413);
    chunks.push(buffer);
  }
  if (bytes === 0) throw new RunnerError('empty_request', 400);

  let parsed;
  try {
    parsed = JSON.parse(Buffer.concat(chunks, bytes).toString('utf8'), safeJsonReviver);
  } catch {
    throw new RunnerError('invalid_json', 400);
  }
  return parsed;
}

function bearerMatches(req, expectedToken) {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || header.length > 1024 || !header.startsWith('Bearer ')) return false;
  if (typeof expectedToken !== 'string' || !expectedToken) return false;
  const given = header.slice(7);
  if (!given) return false;
  const received = crypto.createHash('sha256').update(given, 'utf8').digest();
  const expected = crypto.createHash('sha256').update(expectedToken, 'utf8').digest();
  return crypto.timingSafeEqual(received, expected);
}

function parseAllowedHosts(value) {
  const hosts = new Set(
    String(value || 'r2.internal')
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean),
  );
  if (!hosts.size) throw new RunnerError('storage_hosts_not_configured', 500);
  for (const host of hosts) {
    if (!/^[a-z0-9.-]+$/.test(host) || host.startsWith('.') || host.endsWith('.')) {
      throw new RunnerError('invalid_storage_host_configuration', 500);
    }
  }
  return hosts;
}

async function atomicReplaceFile(tempPath, destinationPath) {
  try {
    await fsp.rename(tempPath, destinationPath);
  } catch (error) {
    if (error && (error.code === 'EEXIST' || error.code === 'EPERM')) {
      try {
        await fsp.rm(destinationPath, { force: true });
        await fsp.rename(tempPath, destinationPath);
        return;
      } catch (retryError) {
        await fsp.rm(tempPath, { force: true }).catch(() => {});
        throw retryError;
      }
    }
    await fsp.rm(tempPath, { force: true }).catch(() => {});
    throw error;
  }
}

function createStateStore(root) {
  const resolvedRoot = path.resolve(root);

  function pathsFor(jobId) {
    validateJobId(jobId);
    const dir = path.join(resolvedRoot, jobId);
    if (path.dirname(dir) !== resolvedRoot) throw new RunnerError('invalid_job_id', 400);
    return {
      dir,
      state: path.join(dir, 'state.json'),
      input: path.join(dir, 'input.pdf'),
      taggedPdf: path.join(dir, 'tagged.pdf'),
      accessibleHtml: path.join(dir, 'accessible.html'),
      report: path.join(dir, 'report.json'),
    };
  }

  async function read(jobId) {
    const files = pathsFor(jobId);
    try {
      const parsed = JSON.parse(await fsp.readFile(files.state, 'utf8'), safeJsonReviver);
      return isPlainObject(parsed) ? parsed : null;
    } catch (error) {
      if (error && error.code === 'ENOENT') return null;
      throw new RunnerError('state_read_failed', 500, true);
    }
  }

  async function write(jobId, value) {
    const files = pathsFor(jobId);
    await fsp.mkdir(files.dir, { recursive: true, mode: 0o700 });
    const temp = path.join(files.dir, `.state-${process.pid}-${crypto.randomUUID()}.tmp`);
    try {
      await fsp.writeFile(temp, JSON.stringify(value), { encoding: 'utf8', mode: 0o600, flag: 'wx' });
    } catch (error) {
      await fsp.rm(temp, { force: true }).catch(() => {});
      throw error;
    }
    await atomicReplaceFile(temp, files.state);
  }

  return { pathsFor, read, write };
}

function throwIfCancelled(signal) {
  if (!signal || !signal.aborted) return;
  if (signal.reason instanceof RunnerError) throw signal.reason;
  throw new CancelledError();
}

function storageAbortError(controller, parentSignal) {
  if (parentSignal && parentSignal.aborted) {
    if (parentSignal.reason instanceof RunnerError) return parentSignal.reason;
    return new CancelledError();
  }
  return controller.signal.reason instanceof RunnerError
    ? controller.signal.reason
    : new RunnerError('storage_request_failed', 502, true);
}

function timedResponseBody(body, controller, parentSignal, cleanup) {
  const reader = body.getReader();
  const read = () => {
    if (controller.signal.aborted) {
      return Promise.reject(storageAbortError(controller, parentSignal));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const onAbort = () => {
        if (settled) return;
        settled = true;
        controller.signal.removeEventListener('abort', onAbort);
        reject(storageAbortError(controller, parentSignal));
      };
      controller.signal.addEventListener('abort', onAbort, { once: true });
      reader.read().then(
        (result) => {
          if (settled) return;
          settled = true;
          controller.signal.removeEventListener('abort', onAbort);
          resolve(result);
        },
        (error) => {
          if (settled) return;
          settled = true;
          controller.signal.removeEventListener('abort', onAbort);
          reject(controller.signal.aborted
            ? storageAbortError(controller, parentSignal)
            : (error instanceof RunnerError
              ? error
              : new RunnerError('storage_request_failed', 502, true)));
        },
      );
    });
  };
  return new ReadableStream({
    async pull(output) {
      try {
        const result = await read();
        if (result.done) {
          cleanup();
          output.close();
        } else {
          output.enqueue(result.value);
        }
      } catch (error) {
        cleanup();
        reader.cancel(error).catch(() => {});
        output.error(error);
      }
    },
    cancel(reason) {
      cleanup();
      reader.cancel(reason).catch(() => {});
    },
  });
}

async function fetchWithTimeout(fetchImpl, url, init, timeoutMs, parentSignal) {
  if (parentSignal && parentSignal.aborted) {
    throwIfCancelled(parentSignal);
  }
  const controller = new AbortController();
  let timer = null;
  let cleaned = false;
  const abort = () => {
    controller.abort(parentSignal.reason);
    cleanup();
  };
  if (parentSignal) {
    if (parentSignal.aborted) controller.abort(parentSignal.reason);
    else parentSignal.addEventListener('abort', abort, { once: true });
  }
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    clearTimeout(timer);
    parentSignal?.removeEventListener('abort', abort);
  };
  timer = setTimeout(() => {
    controller.abort(new RunnerError('storage_request_failed', 502, true));
    cleanup();
  }, timeoutMs);
  timer.unref?.();
  let response;
  try {
    response = await fetchImpl(url, { ...init, signal: controller.signal });
  } catch {
    cleanup();
    if (parentSignal && parentSignal.aborted) throwIfCancelled(parentSignal);
    if (controller.signal.reason instanceof RunnerError) {
      throw controller.signal.reason;
    }
    throw new RunnerError('storage_request_failed', 502, true);
  }
  if (controller.signal.aborted) {
    response.body?.cancel().catch(() => {});
    cleanup();
    if (parentSignal && parentSignal.aborted) throwIfCancelled(parentSignal);
    throw storageAbortError(controller, parentSignal);
  }
  if (!response.body) {
    cleanup();
    return response;
  }
  return {
    status: response.status,
    statusText: response.statusText,
    ok: response.ok,
    headers: response.headers,
    body: timedResponseBody(
      response.body,
      controller,
      parentSignal,
      cleanup,
    ),
  };
}



function checkpointHeaderMetadata(headers) {
  const sequence = checkpointSequence(
    Number(headers.get('x-alloflow-checkpoint-sequence')),
  );
  const schema = Number(headers.get('x-alloflow-checkpoint-schema'));
  const stage = headers.get('x-alloflow-checkpoint-stage');
  const inputSha256 = headers.get('x-alloflow-input-sha256');
  const optionsSha256 = headers.get('x-alloflow-options-sha256');
  const engineSha256 = headers.get('x-alloflow-engine-sha256');
  const compressedSha256 = headers.get('x-alloflow-sha256');
  return {
    sequence,
    schema,
    stage,
    inputSha256,
    optionsSha256,
    engineSha256,
    compressedSha256,
    valid:
      schema === CHECKPOINT_SCHEMA &&
      sequence > 0 &&
      CHECKPOINT_STAGES.has(stage) &&
      [inputSha256, optionsSha256, engineSha256, compressedSha256]
        .every((digest) => typeof digest === 'string' && SHA256_RE.test(digest)),
  };
}

async function destroyReadStreamAndWait(stream) {
  if (!stream) return;
  if (stream.closed) {
    stream.destroy();
    return;
  }
  await new Promise((resolve) => {
    let done = false;
    let timer = null;
    const finish = () => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      stream.removeListener('close', finish);
      stream.removeListener('error', finish);
      resolve();
    };
    timer = setTimeout(finish, 500);
    timer.unref?.();
    stream.once('close', finish);
    stream.once('error', finish);
    stream.destroy();
    if (stream.closed) finish();
  });
}

function unwrapJsonValue(value, key = '') {
  let current = value;
  if (
    current !== null &&
    (typeof current === 'object' || typeof current === 'function') &&
    typeof current.toJSON === 'function'
  ) {
    current = current.toJSON(key);
  }
  if (current instanceof Number || current instanceof String || current instanceof Boolean) {
    current = current.valueOf();
  }
  return current;
}

function* streamJsonStringTokens(str, sliceChars) {
  yield '"';
  const step = Math.max(2, sliceChars);
  for (let offset = 0; offset < str.length; ) {
    let end = Math.min(offset + step, str.length);
    if (end < str.length && end > offset) {
      const lastCode = str.charCodeAt(end - 1);
      const nextCode = str.charCodeAt(end);
      if (
        lastCode >= 0xd800 && lastCode <= 0xdbff &&
        nextCode >= 0xdc00 && nextCode <= 0xdfff
      ) {
        end += 1;
      }
    }
    yield JSON.stringify(str.slice(offset, end)).slice(1, -1);
    offset = end;
  }
  yield '"';
}

function* streamJsonTokens(rawValue, seen, depth, sliceChars, alreadyUnwrapped = false) {
  if (depth > 256) {
    throw new RunnerError('checkpoint_snapshot_invalid', 500, false);
  }
  const value = alreadyUnwrapped ? rawValue : unwrapJsonValue(rawValue, '');
  if (value === null) {
    yield 'null';
    return;
  }
  const type = typeof value;
  if (type === 'boolean') {
    yield value ? 'true' : 'false';
    return;
  }
  if (type === 'number') {
    yield Number.isFinite(value) ? String(value) : 'null';
    return;
  }
  if (type === 'string') {
    yield* streamJsonStringTokens(value, sliceChars);
    return;
  }
  if (type === 'bigint' || type === 'undefined' || type === 'function' || type === 'symbol') {
    throw new RunnerError('checkpoint_snapshot_invalid', 500, false);
  }
  if (seen.has(value)) {
    throw new RunnerError('checkpoint_snapshot_invalid', 500, false);
  }
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      yield '[';
      for (let i = 0; i < value.length; i += 1) {
        if (i > 0) yield ',';
        const elem = unwrapJsonValue(value[i], String(i));
        const elemType = typeof elem;
        if (elem === undefined || elemType === 'function' || elemType === 'symbol') {
          yield 'null';
        } else {
          yield* streamJsonTokens(elem, seen, depth + 1, sliceChars, true);
        }
      }
      yield ']';
      return;
    }
    yield '{';
    const keys = Object.keys(value);
    let wroteAny = false;
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      const prop = unwrapJsonValue(value[k], k);
      const propType = typeof prop;
      if (prop === undefined || propType === 'function' || propType === 'symbol') {
        continue;
      }
      if (wroteAny) yield ',';
      wroteAny = true;
      yield* streamJsonStringTokens(k, sliceChars);
      yield ':';
      yield* streamJsonTokens(prop, seen, depth + 1, sliceChars, true);
    }
    yield '}';
  } finally {
    seen.delete(value);
  }
}

async function writeGzipCheckpointTempFile(envelope, options = {}) {
  const tempDir = (options && typeof options.tempDir === 'string' && options.tempDir)
    ? options.tempDir
    : os.tmpdir();
  const filePrefix = (options && typeof options.filePrefix === 'string' && options.filePrefix)
    ? options.filePrefix
    : 'alloflow-checkpoint';
  const maxUncompressedBytes = options && options.maxUncompressedBytes !== undefined
    ? options.maxUncompressedBytes
    : MAX_CHECKPOINT_JSON_BYTES;
  const maxCompressedBytes = options && options.maxCompressedBytes !== undefined
    ? options.maxCompressedBytes
    : MAX_CHECKPOINT_COMPRESSED_BYTES;
  const level = options && options.level !== undefined ? options.level : 6;
  const signal = (options && options.signal) || null;
  const chunkChars = (
    options &&
    Number.isSafeInteger(options.chunkChars) &&
    options.chunkChars > 0
  ) ? options.chunkChars : CHECKPOINT_JSON_CHUNK_CHARS;

  if (
    !Number.isSafeInteger(maxUncompressedBytes) || maxUncompressedBytes < 1 ||
    !Number.isSafeInteger(maxCompressedBytes) || maxCompressedBytes < 1
  ) {
    throw new RunnerError('checkpoint_snapshot_invalid', 500, false);
  }
  throwIfCancelled(signal);

  const rootValue = unwrapJsonValue(envelope, '');
  if (
    rootValue === undefined ||
    typeof rootValue === 'function' ||
    typeof rootValue === 'symbol' ||
    typeof rootValue === 'bigint'
  ) {
    throw new RunnerError('checkpoint_snapshot_invalid', 500, false);
  }

  await fsp.mkdir(tempDir, { recursive: true, mode: 0o700 });
  const tempPath = path.join(
    tempDir,
    `.${filePrefix}-${process.pid}-${crypto.randomUUID()}.tmp.gz`,
  );

  const hash = crypto.createHash('sha256');
  let uncompressedBytes = 0;
  let compressedBytes = 0;

  async function* jsonUtf8Chunks() {
    let pending = '';
    const flushPending = (forceAll) => {
      const out = [];
      while (pending.length >= chunkChars || (forceAll && pending.length > 0)) {
        let end = forceAll ? pending.length : Math.min(chunkChars, pending.length);
        if (end < pending.length && end > 0) {
          const lastCode = pending.charCodeAt(end - 1);
          const nextCode = pending.charCodeAt(end);
          if (
            lastCode >= 0xd800 && lastCode <= 0xdbff &&
            nextCode >= 0xdc00 && nextCode <= 0xdfff
          ) {
            end += 1;
          }
        }
        const chunk = Buffer.from(pending.slice(0, end), 'utf8');
        pending = pending.slice(end);
        uncompressedBytes += chunk.length;
        if (uncompressedBytes > maxUncompressedBytes) {
          throw new RunnerError('checkpoint_snapshot_too_large', 500, false);
        }
        out.push(chunk);
      }
      return out;
    };

    try {
      const seen = new Set();
      for (const token of streamJsonTokens(rootValue, seen, 0, chunkChars, true)) {
        throwIfCancelled(signal);
        pending += token;
        if (pending.length >= chunkChars) {
          for (const chunk of flushPending(false)) {
            yield chunk;
          }
        }
      }
      for (const chunk of flushPending(true)) {
        yield chunk;
      }
    } finally {
      pending = '';
    }
  }

  const gzipStream = zlib.createGzip({ level });
  const measureAndHash = new Transform({
    transform(chunk, _encoding, callback) {
      if (signal && signal.aborted) {
        try {
          throwIfCancelled(signal);
        } catch (err) {
          callback(err);
          return;
        }
      }
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      compressedBytes += buf.length;
      if (compressedBytes > maxCompressedBytes) {
        callback(new RunnerError('checkpoint_snapshot_too_large', 500, false));
        return;
      }
      hash.update(buf);
      callback(null, buf);
    },
  });
  const fileStream = fs.createWriteStream(tempPath, { flags: 'wx', mode: 0o600 });

  try {
    await pipeline(
      Readable.from(jsonUtf8Chunks(), { objectMode: false }),
      gzipStream,
      measureAndHash,
      fileStream,
    );
    if (uncompressedBytes === 0 || compressedBytes === 0) {
      throw new RunnerError('checkpoint_snapshot_invalid', 500, false);
    }
    return {
      tempPath,
      compressedBytes,
      uncompressedBytes,
      sha256: hash.digest('hex'),
    };
  } catch (error) {
    await fsp.rm(tempPath, { force: true, maxRetries: 3, retryDelay: 20 }).catch(() => {});
    if (signal && signal.aborted) throwIfCancelled(signal);
    if (error instanceof RunnerError) throw error;
    throw new RunnerError('checkpoint_snapshot_invalid', 500, false);
  }
}

async function readGzipCheckpointStream(readable, options = {}) {
  const maxCompressedBytes = options && options.maxCompressedBytes !== undefined
    ? options.maxCompressedBytes
    : MAX_CHECKPOINT_COMPRESSED_BYTES;
  const maxUncompressedBytes = options && options.maxUncompressedBytes !== undefined
    ? options.maxUncompressedBytes
    : MAX_CHECKPOINT_JSON_BYTES;
  const expectedCompressedBytes = options && options.expectedCompressedBytes !== undefined
    ? options.expectedCompressedBytes
    : null;
  const expectedSha256 = options && options.expectedSha256 !== undefined
    ? options.expectedSha256
    : null;
  const signal = (options && options.signal) || null;

  if (!readable) {
    throw new RunnerError('checkpoint_stream_empty', 422, false);
  }
  if (
    !Number.isSafeInteger(maxCompressedBytes) || maxCompressedBytes < 1 ||
    !Number.isSafeInteger(maxUncompressedBytes) || maxUncompressedBytes < 1
  ) {
    throw new RunnerError('checkpoint_gunzip_failed', 422, false);
  }
  if (
    expectedCompressedBytes !== null &&
    (!Number.isSafeInteger(expectedCompressedBytes) ||
      expectedCompressedBytes < 1 ||
      expectedCompressedBytes > maxCompressedBytes)
  ) {
    throw new RunnerError('checkpoint_compressed_too_large', 413, false);
  }

  const hash = crypto.createHash('sha256');
  const decoder = new StringDecoder('utf8');
  const textParts = [];
  let compressedBytes = 0;
  let uncompressedBytes = 0;

  async function* boundedCompressedSource() {
    try {
      for await (const chunk of readable) {
        throwIfCancelled(signal);
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        if (buf.length === 0) continue;
        compressedBytes += buf.length;
        if (compressedBytes > maxCompressedBytes) {
          throw new RunnerError('checkpoint_compressed_too_large', 413, false);
        }
        hash.update(buf);
        yield buf;
      }
    } catch (error) {
      if (error instanceof RunnerError) throw error;
      throw new RunnerError('checkpoint_stream_read_failed', 502, true);
    }
  }

  const gunzipStream = zlib.createGunzip({
    maxOutputLength: maxUncompressedBytes,
  });

  const collectText = new Writable({
    write(chunk, _encoding, callback) {
      if (signal && signal.aborted) {
        try {
          throwIfCancelled(signal);
        } catch (err) {
          callback(err);
          return;
        }
      }
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      uncompressedBytes += buf.length;
      if (uncompressedBytes > maxUncompressedBytes) {
        callback(new RunnerError('checkpoint_uncompressed_too_large', 413, false));
        return;
      }
      if (buf.length > 0) {
        textParts.push(decoder.write(buf));
      }
      callback();
    },
    final(callback) {
      const tail = decoder.end();
      if (tail) textParts.push(tail);
      callback();
    },
  });

  try {
    await pipeline(
      Readable.from(boundedCompressedSource(), { objectMode: false }),
      gunzipStream,
      collectText,
    );
  } catch (error) {
    textParts.length = 0;
    if (signal && signal.aborted) throwIfCancelled(signal);
    if (error instanceof RunnerError) throw error;
    if (error && error.code === 'ERR_BUFFER_TOO_LARGE') {
      throw new RunnerError('checkpoint_uncompressed_too_large', 413, false);
    }
    throw new RunnerError('checkpoint_gunzip_failed', 422, false);
  }

  if (compressedBytes === 0 || uncompressedBytes === 0) {
    textParts.length = 0;
    throw new RunnerError('checkpoint_stream_empty', 422, false);
  }
  if (expectedCompressedBytes !== null && compressedBytes !== expectedCompressedBytes) {
    textParts.length = 0;
    throw new RunnerError('checkpoint_length_mismatch', 422, false);
  }
  const compressedSha256 = hash.digest('hex');
  if (expectedSha256 !== null && compressedSha256 !== expectedSha256) {
    textParts.length = 0;
    throw new RunnerError('checkpoint_checksum_mismatch', 422, false);
  }

  let text = textParts.join('');
  textParts.length = 0;
  let parsed;
  try {
    parsed = JSON.parse(text, safeJsonReviver);
  } catch {
    throw new RunnerError('checkpoint_json_invalid', 422, false);
  } finally {
    text = null;
  }

  return {
    parsed,
    compressedBytes,
    uncompressedBytes,
    compressedSha256,
  };
}

const CHECKPOINT_CORRUPT_CODES = new Set([
  'checkpoint_stream_empty',
  'checkpoint_compressed_too_large',
  'checkpoint_uncompressed_too_large',
  'checkpoint_gunzip_failed',
  'checkpoint_length_mismatch',
  'checkpoint_checksum_mismatch',
  'checkpoint_json_invalid',
]);

async function loadCheckpoint(fetchImpl, url, expected, signal) {
  throwIfCancelled(signal);
  const response = await fetchWithTimeout(
    fetchImpl,
    url,
    {
      method: 'GET',
      headers: {
        Accept: 'application/gzip',
        'Cache-Control': 'no-store',
      },
      redirect: 'error',
    },
    STORAGE_TIMEOUT_MS,
    signal,
  );
  if (response.status === 404) {
    await response.body?.cancel().catch(() => {});
    return { baseSequence: 0, resumeCheckpoint: null };
  }
  if (response.status === 409) {
    await response.body?.cancel().catch(() => {});
    throw new RunnerError('checkpoint_fetch_failed', 502, true);
  }
  if ([403, 412].includes(response.status)) {
    await response.body?.cancel().catch(() => {});
    throw new RunnerError('checkpoint_ownership_lost', 409, false);
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    throw new RunnerError(
      'checkpoint_fetch_failed',
      502,
      response.status >= 500,
    );
  }

  const metadata = checkpointHeaderMetadata(response.headers);
  const baseFromHeaders = metadata.sequence;
  if (
    !metadata.valid ||
    !response.body ||
    contentTypeOnly(response.headers.get('content-type')) !== 'application/gzip' ||
    ![null, '', 'identity'].includes(response.headers.get('content-encoding'))
  ) {
    await response.body?.cancel().catch(() => {});
    return { baseSequence: baseFromHeaders, resumeCheckpoint: null };
  }

  const declaredText = response.headers.get('content-length');
  let declared = null;
  if (declaredText !== null) {
    if (!/^\d+$/.test(declaredText)) {
      await response.body?.cancel().catch(() => {});
      return { baseSequence: baseFromHeaders, resumeCheckpoint: null };
    }
    declared = Number(declaredText);
    if (!Number.isSafeInteger(declared) || declared < 1 || declared > MAX_CHECKPOINT_COMPRESSED_BYTES) {
      await response.body?.cancel().catch(() => {});
      return { baseSequence: baseFromHeaders, resumeCheckpoint: null };
    }
  }

  let decoded;
  try {
    decoded = await readGzipCheckpointStream(response.body, {
      maxCompressedBytes: MAX_CHECKPOINT_COMPRESSED_BYTES,
      maxUncompressedBytes: MAX_CHECKPOINT_JSON_BYTES,
      expectedCompressedBytes: declared,
      expectedSha256: metadata.compressedSha256,
      signal,
    });
  } catch (error) {
    await response.body?.cancel().catch(() => {});
    if (error instanceof RunnerError) {
      if (error.code === 'checkpoint_stream_read_failed') {
        throw new RunnerError('checkpoint_fetch_failed', 502, true);
      }
      if (CHECKPOINT_CORRUPT_CODES.has(error.code)) {
        return { baseSequence: baseFromHeaders, resumeCheckpoint: null };
      }
      throw error;
    }
    throw new RunnerError('checkpoint_fetch_failed', 502, true);
  }

  const { parsed, compressedBytes, uncompressedBytes } = decoded;
  const baseSequence = Math.max(
    baseFromHeaders,
    checkpointSequence(parsed && parsed.sequence),
  );
  const envelope = validateCheckpointEnvelope(parsed, expected);
  if (
    !envelope ||
    metadata.schema !== envelope.schema ||
    metadata.sequence !== envelope.sequence ||
    metadata.stage !== envelope.stage ||
    metadata.inputSha256 !== envelope.inputSha256 ||
    metadata.optionsSha256 !== envelope.optionsSha256 ||
    metadata.engineSha256 !== envelope.engineSha256
  ) {
    return { baseSequence, resumeCheckpoint: null };
  }
  return {
    baseSequence,
    resumeCheckpoint: envelope.snapshot,
    telemetry: {
      stage: envelope.stage,
      sequence: envelope.sequence,
      compressedBytes,
      uncompressedBytes,
    },
  };
}

async function putCheckpoint(
  fetchImpl,
  url,
  jobId,
  snapshot,
  compatibility,
  sequence,
  signal,
  options = {},
) {
  const envelope = {
    schema: CHECKPOINT_SCHEMA,
    sequence,
    stage: snapshot && snapshot.stage,
    inputSha256: compatibility.inputSha256,
    optionsSha256: compatibility.optionsSha256,
    engineSha256: compatibility.engineSha256,
    snapshot,
  };
  if (!validateCheckpointEnvelope(envelope, compatibility)) {
    throw new RunnerError('checkpoint_snapshot_invalid', 500, false);
  }
  const written = await writeGzipCheckpointTempFile(envelope, {
    tempDir: options && options.tempDir,
    maxUncompressedBytes: options && options.maxUncompressedBytes,
    maxCompressedBytes: options && options.maxCompressedBytes,
    signal,
  });
  let bodyStream = null;
  try {
    throwIfCancelled(signal);
    const useStreamBody = options && typeof options.streamBody === 'boolean'
      ? options.streamBody
      : (
        fetchImpl === globalThis.fetch ||
        written.compressedBytes > INLINE_CHECKPOINT_UPLOAD_THRESHOLD
      );
    const init = {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/gzip',
        'Content-Length': String(written.compressedBytes),
        'Cache-Control': 'no-store',
        'X-AlloFlow-Job-Id': jobId,
        'X-AlloFlow-SHA256': written.sha256,
        'X-AlloFlow-Checkpoint-Schema': String(CHECKPOINT_SCHEMA),
        'X-AlloFlow-Checkpoint-Sequence': String(sequence),
        'X-AlloFlow-Checkpoint-Stage': envelope.stage,
        'X-AlloFlow-Input-SHA256': envelope.inputSha256,
        'X-AlloFlow-Options-SHA256': envelope.optionsSha256,
        'X-AlloFlow-Engine-SHA256': envelope.engineSha256,
      },
      redirect: 'error',
    };
    if (useStreamBody) {
      bodyStream = fs.createReadStream(written.tempPath);
      bodyStream.on('error', () => {});
      init.body = bodyStream;
      init.duplex = 'half';
    } else {
      init.body = await fsp.readFile(written.tempPath);
    }
    const response = await fetchWithTimeout(
      fetchImpl,
      url,
      init,
      STORAGE_TIMEOUT_MS,
      signal,
    );
    if ([403, 409, 412].includes(response.status)) {
      await response.body?.cancel().catch(() => {});
      throw new RunnerError('checkpoint_ownership_lost', 409, false);
    }
    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      const retryable = response.status >= 500;
      throw new RunnerError(
        retryable ? 'checkpoint_upload_failed' : 'checkpoint_upload_rejected',
        502, retryable);
    }
    await response.body?.cancel().catch(() => {});
    return {
      saved: true,
      sequence,
      size: written.compressedBytes,
      jsonSize: written.uncompressedBytes,
      stage: envelope.stage,
      sha256: written.sha256,
    };
  } finally {
    if (bodyStream) {
      await destroyReadStreamAndWait(bodyStream);
    }
    await fsp.rm(written.tempPath, { force: true, maxRetries: 3, retryDelay: 20 }).catch(() => {});
  }
}
async function downloadPdf(fetchImpl, url, destination, maxBytes, signal) {
  throwIfCancelled(signal);
  const response = await fetchWithTimeout(
    fetchImpl,
    url,
    {
      method: 'GET',
      headers: {
        Accept: 'application/pdf',
        'Cache-Control': 'no-store',
      },
      redirect: 'error',
    },
    STORAGE_TIMEOUT_MS,
    signal,
  );

  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    throw new RunnerError('input_fetch_failed', 502, response.status >= 500);
  }
  if (contentTypeOnly(response.headers.get('content-type')) !== 'application/pdf') {
    await response.body?.cancel().catch(() => {});
    throw new RunnerError('input_type_mismatch', 422);
  }
  const encoding = response.headers.get('content-encoding');
  if (encoding && encoding !== 'identity') {
    await response.body?.cancel().catch(() => {});
    throw new RunnerError('input_encoding_unsupported', 422);
  }
  const declaredText = response.headers.get('content-length');
  let declared = null;
  if (declaredText !== null) {
    if (!/^\d+$/.test(declaredText)) {
      await response.body?.cancel().catch(() => {});
      throw new RunnerError('input_length_invalid', 422);
    }
    declared = Number(declaredText);
    if (declared > maxBytes) {
      await response.body?.cancel().catch(() => {});
      throw new RunnerError('input_too_large', 413);
    }
  }
  if (!response.body) throw new RunnerError('input_body_missing', 422);

  const temp = `${destination}.${crypto.randomUUID()}.tmp`;
  let handle = null;
  const hash = crypto.createHash('sha256');
  const prefixParts = [];
  let prefixBytes = 0;
  let size = 0;
  try {
    await fsp.mkdir(path.dirname(destination), { recursive: true, mode: 0o700 });
    handle = await fsp.open(temp, 'wx', 0o600);
    for await (const chunk of response.body) {
      throwIfCancelled(signal);
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buffer.length;
      if (size > maxBytes) throw new RunnerError('input_too_large', 413);
      if (prefixBytes < 5) {
        const part = buffer.subarray(0, 5 - prefixBytes);
        prefixParts.push(part);
        prefixBytes += part.length;
      }
      hash.update(buffer);
      for (let offset = 0; offset < buffer.length; ) {
        const { bytesWritten } = await handle.write(buffer, offset, buffer.length - offset);
        if (bytesWritten <= 0) throw new RunnerError('input_write_failed', 500, true);
        offset += bytesWritten;
      }
    }
    if (declared !== null && size !== declared) {
      throw new RunnerError('input_length_mismatch', 422);
    }
    const prefix = Buffer.concat(prefixParts, prefixBytes);
    if (prefix.length < 5 || prefix.toString('ascii') !== '%PDF-') {
      throw new RunnerError('input_not_pdf', 422);
    }
    const toClose = handle;
    handle = null;
    await toClose.close();
    await atomicReplaceFile(temp, destination);
  } catch (error) {
    await response.body?.cancel().catch(() => {});
    if (handle) {
      const toClose = handle;
      handle = null;
      await toClose.close().catch(() => {});
    }
    await fsp.rm(temp, { force: true }).catch(() => {});
    throw error;
  }
  return { size, sha256: hash.digest('hex') };
}

async function writeBufferAtomic(destination, buffer) {
  const temp = `${destination}.${crypto.randomUUID()}.tmp`;
  await fsp.mkdir(path.dirname(destination), { recursive: true, mode: 0o700 });
  try {
    await fsp.writeFile(temp, buffer, { mode: 0o600, flag: 'wx' });
  } catch (error) {
    await fsp.rm(temp, { force: true }).catch(() => {});
    throw error;
  }
  await atomicReplaceFile(temp, destination);
}

async function writeFullBuffer(handle, buffer, errorCode) {
  for (let offset = 0; offset < buffer.length; ) {
    const { bytesWritten } = await handle.write(buffer, offset, buffer.length - offset);
    if (bytesWritten <= 0) throw new RunnerError(errorCode, 500, true);
    offset += bytesWritten;
  }
}

async function writeBase64PdfAtomic(destination, b64, maxBytes, options = {}) {
  if (typeof b64 !== 'string' || b64.length === 0) {
    throw new RunnerError('tagged_pdf_not_produced', 500, false);
  }
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 5) {
    throw new RunnerError('tagged_pdf_invalid', 500, false);
  }
  const maximumBase64Length = Math.ceil(maxBytes / 3) * 4 + 4;
  if (b64.length > maximumBase64Length) {
    throw new RunnerError('result_too_large', 413, false);
  }
  const chunkChars = (
    options &&
    Number.isSafeInteger(options.chunkChars) &&
    options.chunkChars >= 4 &&
    options.chunkChars % 4 === 0
  ) ? options.chunkChars : BASE64_DECODE_CHUNK_CHARS;

  const temp = `${destination}.${crypto.randomUUID()}.tmp`;
  let handle = null;
  const hash = crypto.createHash('sha256');
  const prefixParts = [];
  let prefixBytes = 0;
  let totalBytes = 0;
  let carry = '';

  try {
    for (let offset = 0; offset < b64.length; offset += chunkChars) {
      let slice = b64.slice(offset, offset + chunkChars);
      if (/[\r\n\t ]/.test(slice)) {
        slice = slice.replace(/[\r\n\t ]+/g, '');
      }
      const combined = carry ? carry + slice : slice;
      const isLast = offset + chunkChars >= b64.length;
      let toDecode;
      if (isLast) {
        carry = '';
        toDecode = combined;
      } else {
        const aligned = combined.length - (combined.length % 4);
        carry = combined.slice(aligned);
        toDecode = aligned === combined.length ? combined : combined.slice(0, aligned);
      }
      if (toDecode.length === 0) continue;

      const decoded = Buffer.from(toDecode, 'base64');
      if (decoded.length === 0) continue;

      totalBytes += decoded.length;
      if (totalBytes > maxBytes) {
        throw new RunnerError('result_too_large', 413, false);
      }

      if (prefixBytes < 5) {
        const take = Math.min(decoded.length, 5 - prefixBytes);
        prefixParts.push(Buffer.from(decoded.subarray(0, take)));
        prefixBytes += take;
        if (prefixBytes === 5) {
          if (Buffer.concat(prefixParts, 5).toString('ascii') !== '%PDF-') {
            throw new RunnerError('tagged_pdf_invalid', 500, false);
          }
        }
      }

      if (!handle) {
        await fsp.mkdir(path.dirname(destination), { recursive: true, mode: 0o700 });
        handle = await fsp.open(temp, 'wx', 0o600);
      }
      hash.update(decoded);
      await writeFullBuffer(handle, decoded, 'tagged_pdf_write_failed');
    }

    if (totalBytes < 5 || prefixBytes < 5 || !handle) {
      throw new RunnerError('tagged_pdf_invalid', 500, false);
    }
    const toClose = handle;
    handle = null;
    await toClose.close();
    await atomicReplaceFile(temp, destination);
    return { size: totalBytes, sha256: hash.digest('hex') };
  } catch (error) {
    if (handle) {
      const toClose = handle;
      handle = null;
      await toClose.close().catch(() => {});
    }
    await fsp.rm(temp, { force: true, maxRetries: 3, retryDelay: 20 }).catch(() => {});
    throw error;
  }
}

async function stagePdfFileAtomic(sourcePath, destination, maxBytes) {
  if (typeof sourcePath !== 'string' || sourcePath.length === 0 || sourcePath.includes('\0')) {
    throw new RunnerError('tagged_pdf_invalid', 500, false);
  }
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 5) {
    throw new RunnerError('tagged_pdf_invalid', 500, false);
  }
  let stat;
  try {
    stat = await fsp.lstat(sourcePath);
  } catch {
    throw new RunnerError('tagged_pdf_invalid', 500, false);
  }
  if (stat.isSymbolicLink() || !stat.isFile() || stat.size === 0) {
    throw new RunnerError('tagged_pdf_invalid', 500, false);
  }
  if (stat.size > maxBytes) {
    throw new RunnerError('result_too_large', 413, false);
  }

  const temp = `${destination}.${crypto.randomUUID()}.tmp`;
  let handle = null;
  let readStream = null;
  const hash = crypto.createHash('sha256');
  const prefixParts = [];
  let prefixBytes = 0;
  let totalBytes = 0;

  try {
    readStream = fs.createReadStream(sourcePath);
    for await (const chunk of readStream) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      if (buf.length === 0) continue;
      totalBytes += buf.length;
      if (totalBytes > maxBytes) {
        throw new RunnerError('result_too_large', 413, false);
      }
      if (prefixBytes < 5) {
        const take = Math.min(buf.length, 5 - prefixBytes);
        prefixParts.push(Buffer.from(buf.subarray(0, take)));
        prefixBytes += take;
        if (prefixBytes === 5) {
          if (Buffer.concat(prefixParts, 5).toString('ascii') !== '%PDF-') {
            throw new RunnerError('tagged_pdf_invalid', 500, false);
          }
        }
      }
      if (!handle) {
        await fsp.mkdir(path.dirname(destination), { recursive: true, mode: 0o700 });
        handle = await fsp.open(temp, 'wx', 0o600);
      }
      hash.update(buf);
      await writeFullBuffer(handle, buf, 'tagged_pdf_write_failed');
    }
    if (totalBytes < 5 || prefixBytes < 5 || !handle) {
      throw new RunnerError('tagged_pdf_invalid', 500, false);
    }
    const toClose = handle;
    handle = null;
    await toClose.close();
    await destroyReadStreamAndWait(readStream);
    readStream = null;
    await atomicReplaceFile(temp, destination);
    return { size: totalBytes, sha256: hash.digest('hex') };
  } catch (error) {
    if (readStream) {
      await destroyReadStreamAndWait(readStream);
      readStream = null;
    }
    if (handle) {
      const toClose = handle;
      handle = null;
      await toClose.close().catch(() => {});
    }
    await fsp.rm(temp, { force: true, maxRetries: 3, retryDelay: 20 }).catch(() => {});
    throw error;
  }
}

async function verifyLocalArtifact(filePath, metadata) {
  if (
    !metadata ||
    !Number.isSafeInteger(metadata.size) ||
    metadata.size < 1 ||
    typeof metadata.sha256 !== 'string' ||
    !SHA256_RE.test(metadata.sha256)
  ) {
    return false;
  }
  let stat;
  try {
    stat = await fsp.stat(filePath);
  } catch {
    return false;
  }
  if (!stat.isFile() || stat.size !== metadata.size) return false;
  const hash = crypto.createHash('sha256');
  let readBytes = 0;
  try {
    for await (const chunk of fs.createReadStream(filePath)) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      readBytes += buf.length;
      if (readBytes > metadata.size) return false;
      hash.update(buf);
    }
  } catch {
    return false;
  }
  return readBytes === metadata.size && hash.digest('hex') === metadata.sha256;
}

async function putArtifact(fetchImpl, url, filePath, contentType, metadata, signal) {
  throwIfCancelled(signal);
  const stat = await fsp.stat(filePath);
  const body = fs.createReadStream(filePath);
  body.on('error', () => {});
  let response;
  try {
    response = await fetchWithTimeout(
      fetchImpl,
      url,
      {
        method: 'PUT',
        headers: {
          'Content-Type': contentType,
          'Content-Length': String(stat.size),
          'Cache-Control': 'no-store',
          'X-AlloFlow-Job-Id': metadata.jobId,
          'X-AlloFlow-SHA256': metadata.sha256,
        },
        body,
        duplex: 'half',
        redirect: 'error',
      },
      STORAGE_TIMEOUT_MS,
      signal,
    );
  } finally {
    body.destroy();
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    throw new RunnerError('artifact_upload_failed', 502, response.status >= 500);
  }
  await response.body?.cancel().catch(() => {});
}

function safeOptionalNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function autoContinueRoundsRun(spec, result) {
  if (spec.options.autoContinueRounds === 0) return 0;
  const value = result && result.autoContinue && result.autoContinue.roundsRun;
  if (!integerInRange(value, 0, spec.options.autoContinueRounds)) {
    throw new RunnerError('driver_result_invalid', 500, false);
  }
  return value;
}

const VERIFICATION_STATES = new Set([
  'complete',
  'complete-for-tested-scope',
  'review-required',
  'partial',
  'unavailable',
]);

function nullableFindingCount(value) {
  if (value === null) return null;
  if (!Number.isSafeInteger(value) || value < 0 || value > 1_000_000) {
    throw new RunnerError('driver_result_invalid', 500, false);
  }
  return value;
}

function remediationAuditCoverage(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new RunnerError('driver_result_invalid', 500, false);
  }
  const configuredAuditorCap = value.configuredAuditorCap;
  const requestedAuditors = value.requestedAuditors;
  const completedAuditors = value.completedAuditors;
  if (
    configuredAuditorCap !== 5 ||
    !Number.isSafeInteger(requestedAuditors) ||
    requestedAuditors < 3 ||
    requestedAuditors > configuredAuditorCap ||
    !Number.isSafeInteger(completedAuditors) ||
    completedAuditors < requestedAuditors ||
    completedAuditors > configuredAuditorCap ||
    value.sliced !== false
  ) {
    throw new RunnerError('driver_result_invalid', 500, false);
  }
  return {
    configuredAuditorCap,
    requestedAuditors,
    completedAuditors,
    sliced: false,
  };
}

function remediationQuality(result, options = {}) {
  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new RunnerError('driver_result_invalid', 500, false);
  }
  if (result.activeContentScanVerified !== true) {
    throw new RunnerError('active_content_scan_unavailable', 422, false);
  }
  if (result.activeContentDetected === true) {
    throw new RunnerError('active_content_requires_review', 422, false);
  }
  if (result.activeContentDetected !== false) {
    throw new RunnerError('driver_result_invalid', 500, false);
  }
  if (result.verificationHtmlBound !== true) {
    throw new RunnerError('verification_binding_failed', 422, false);
  }
  if (!VERIFICATION_STATES.has(result.verificationState)) {
    throw new RunnerError('driver_result_invalid', 500, false);
  }
  if (result.taggedPdfExportMode !== 'original_layout') {
    throw new RunnerError('driver_result_invalid', 500, false);
  }
  const allowReviewHtml = options && options.allowReviewHtml === true;
  const level = result.verdict && result.verdict.level;
  const delivery = result.taggedPdfDelivery;
  const pdfVerified = Boolean(delivery && delivery.ok === true && delivery.code === 'verified');
  if (level !== 'ready' && level !== 'caution' && level !== 'review') {
    throw new RunnerError('driver_result_invalid', 500, false);
  }
  if (level === 'review' || !pdfVerified) {
    if (!allowReviewHtml) {
      if (level === 'review') {
        throw new RunnerError('distribution_review_required', 422, false);
      }
      throw new RunnerError('tagged_pdf_verification_failed', 422, false);
    }
    return {
      activeContentScanVerified: true,
      activeContentDetected: false,
      distributionLevel: 'review',
      verificationState: 'review-required',
      verificationHtmlBound: true,
      taggedPdfDelivery: 'review-required',
      taggedPdfExportMode: result.taggedPdfExportMode,
      remainingAxeViolations: nullableFindingCount(
        result.remainingAxeViolations,
      ),
      remainingEqualAccessFailures: nullableFindingCount(
        result.remainingEqualAccessFailures,
      ),
      auditCoverage: remediationAuditCoverage(result.auditCoverage),
      pdfWithheld: true,
    };
  }
  return {
    activeContentScanVerified: true,
    activeContentDetected: false,
    distributionLevel: level,
    verificationState: result.verificationState,
    verificationHtmlBound: true,
    taggedPdfDelivery: 'verified',
    taggedPdfExportMode: result.taggedPdfExportMode,
    remainingAxeViolations: nullableFindingCount(
      result.remainingAxeViolations,
    ),
    remainingEqualAccessFailures: nullableFindingCount(
      result.remainingEqualAccessFailures,
    ),
    auditCoverage: remediationAuditCoverage(result.auditCoverage),
    pdfWithheld: false,
  };
}

function getVerificationPolicy() {
  // Source checkouts use the matching current policy. The container carries the
  // identical module alongside its packaged driver.
  const source = path.join(__dirname, '..', '..', '..', 'desktop', 'mcp', 'remediation_verification.cjs');
  return require(fs.existsSync(source) ? source : path.join(path.dirname(resolveDriverPath()), 'remediation_verification.cjs'));
}

function normalizePdfUaValidation(value, artifact, profile = 'ua1') {
  const verification = getVerificationPolicy();
  try { return verification.normalizePdfUaValidation(value, artifact, { profile }); }
  catch (_) { return { status: 'unavailable', reason: 'validator_error' }; }
}
function buildReport(spec, inputMetadata, result, taggedMetadata, quality, pdfUaValidation, htmlMetadata = null) {
  const roundsRun = autoContinueRoundsRun(spec, result);
  const { pdfWithheld, ...publicQuality } = quality;
  const hasPdf = Boolean(taggedMetadata) && !pdfWithheld;
  const uaProfile = spec && spec.options && spec.options.pdfuaPart === 2 ? 'ua2' : 'ua1';
  const validation = hasPdf
    ? normalizePdfUaValidation(pdfUaValidation, taggedMetadata, uaProfile)
    : { status: 'not_run', reason: 'tagged_pdf_withheld_for_review' };
  const verification = getVerificationPolicy();
  const delivery = verification.pdfDeliveryState({
    hasPdf,
    pdfStatus: hasPdf
      ? (validation.status === 'compliant' ? 'passed' : validation.status)
      : 'not_run',
    verificationState: publicQuality.verificationState,
    level: publicQuality.distributionLevel,
    taggedPdfVerified: hasPdf && publicQuality.taggedPdfDelivery === 'verified',
  });
  return {
    schema: RUN_SCHEMA,
    jobId: spec.jobId,
    status: 'succeeded',
    input: {
      contentType: 'application/pdf',
      size: inputMetadata.size,
    },
    options: spec.options,
    summary: {
      beforeScore: safeOptionalNumber(result.beforeScore),
      afterScore: safeOptionalNumber(result.afterScore),
      estimatedMinimumScore: safeOptionalNumber(result.estimatedMinimumScore),
      integrityCoverage: safeOptionalNumber(result.integrityCoverage),
      ...getVerificationPolicy().normalizeCandidateRejectionEvidence(result),
      aiVerificationIncomplete: result.aiVerificationIncomplete === true,
      autoContinueRoundsRun: roundsRun,
      ...publicQuality,
      htmlVerificationState: publicQuality.verificationState,
      ...delivery,
    },
    artifact: hasPdf
      ? {
          kind: 'tagged_pdf',
          contentType: 'application/pdf',
          size: taggedMetadata.size,
          sha256: taggedMetadata.sha256,
        }
      : {
          kind: 'accessible_html',
          contentType: 'text/html; charset=utf-8',
          size: htmlMetadata.size,
          sha256: htmlMetadata.sha256,
        },
    pdfUaValidation: validation,
  };
}

function publicStatus(state, active, localOutputsReady = false) {
  if (state && state.status === 'succeeded' && state.result) return state.result;
  if (active) {
    return {
      schema: RUN_SCHEMA,
      jobId: active.jobId,
      status: active.stage,
      active: true,
      localOutputsReady: localOutputsReady === true,
    };
  }
  if (!state) return null;
  const status = (
    ['receiving', 'running', 'validating', 'uploading'].includes(state.status)
  ) ? 'interrupted' : state.status;
  return {
    schema: RUN_SCHEMA,
    jobId: state.jobId,
    status,
    localOutputsReady: localOutputsReady === true,
    error: state.error || undefined,
  };
}

function classifyDriverFailure(error) {
  const message = String((error && error.message) || '');
  if (error instanceof RunnerError) return error;
  if (/checkpoint_snapshot_invalid/i.test(message)) {
    return new RunnerError('checkpoint_snapshot_invalid', 500, false);
  }
  if (/checkpoint_snapshot_too_large/i.test(message)) {
    return new RunnerError('checkpoint_snapshot_too_large', 500, false);
  }
  if (/checkpoint_ownership_lost/i.test(message)) {
    return new RunnerError('checkpoint_ownership_lost', 409, false);
  }
  if (/checkpoint_upload_failed/i.test(message)) {
    return new RunnerError('checkpoint_upload_failed', 502, true);
  }

  if (/checkpoint_upload_rejected/i.test(message)) {
    return new RunnerError('checkpoint_upload_rejected', 502, false);
  }
  if (/\[model_quota_exhausted\]/i.test(message)) {
    return new RunnerError('model_quota_exhausted', 429, false);
  }
  if (/\b(?:model_throttled|RESOURCE_EXHAUSTED|rate[ _-]?limit|429)\b|quota\s+(?:exceeded|exhausted|limit)/i.test(message)) {
    const retryAfterMatch = /retryAfterMs=(\d{1,9})/i.exec(message);
    const retryAfterMs = retryAfterMatch ? Number(retryAfterMatch[1]) : undefined;
    const retryBudgetExhausted = /retryBudgetExhausted=true/i.test(message);
    return new RunnerError(
      'model_throttled',
      429,
      !retryBudgetExhausted,
      { retryAfterMs, retryBudgetExhausted },
    );
  }
  if (/\b(?:API_AUTH_FAILED|API[ _-]?key|401|403)\b|permission\s+denied/i.test(message)) {
    return new RunnerError('model_route_rejected', 502, false);
  }
  if (/Playwright|Chromium|browser binary|module file/i.test(message)) {
    return new RunnerError('runner_dependency_unavailable', 500, false);
  }
  if (/remediation_deadline_reached/i.test(message)) {
    return new RunnerError('remediation_deadline_reached', 504, true);
  }
  if (/exceeded|timeout|timed out/i.test(message)) {
    return new RunnerError('remediation_timed_out', 504, true);
  }
  return new RunnerError('remediation_failed', 500, false);
}

function resolveDriverPath() {
  const candidates = [
    process.env.ALLOFLOW_RUNNER_DRIVER_PATH,
    path.join(__dirname, 'alloflow', 'desktop', 'mcp', 'remediation_headless_driver.cjs'),
    path.join(__dirname, '.runner-context', 'desktop', 'mcp', 'remediation_headless_driver.cjs'),
    path.join(__dirname, '..', '.runner-context', 'desktop', 'mcp', 'remediation_headless_driver.cjs'),
    path.join(__dirname, '..', '..', '..', 'desktop', 'mcp', 'remediation_headless_driver.cjs'),
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new RunnerError('runner_driver_missing', 500);
  return path.resolve(found);
}

function defaultDriverFactory(options) {
  const routingKey = process.env.ALLOFLOW_MCP_GEMINI_KEY;
  if (typeof routingKey !== 'string' || routingKey.length < 16) {
    throw new RunnerError('model_route_key_not_configured', 500);
  }
  const base = process.env.ALLOFLOW_MCP_GEMINI_BASE;
  let baseUrl;
  try {
    baseUrl = new URL(base);
  } catch {
    throw new RunnerError('model_route_not_configured', 500);
  }
  if (
    baseUrl.protocol !== 'http:' ||
    baseUrl.hostname !== 'gemini.internal' ||
    baseUrl.port ||
    baseUrl.username ||
    baseUrl.password ||
    baseUrl.pathname.startsWith('//') ||
    baseUrl.search ||
    baseUrl.hash
  ) {
    throw new RunnerError('model_route_not_internal', 500);
  }

  // The canonical driver reads GEMINI_API_KEY. This is only a routing
  // placeholder consumed by the Worker's outbound handler, never a real key.
  process.env.GEMINI_API_KEY = routingKey;
  process.env.ALLOFLOW_MCP_NO_KEY_FILES = '1';
  const loaded = require(resolveDriverPath());
  if (!loaded || typeof loaded.createDriver !== 'function') {
    throw new RunnerError('runner_driver_invalid', 500);
  }
  return loaded.createDriver(options);
}

function createRunnerServer(options = {}) {
  const allowInsecure = options.allowInsecure === true;
  const token = options.token ?? process.env.ALLOFLOW_RUNNER_TOKEN ?? '';
  if (!allowInsecure && (typeof token !== 'string' || token.length < 32)) {
    throw new RunnerError('runner_token_not_configured', 500);
  }

  const allowedHosts = options.allowedHosts
    ? new Set(options.allowedHosts)
    : parseAllowedHosts(process.env.ALLOFLOW_RUNNER_STORAGE_HOSTS);
  const stateDir = options.stateDir || process.env.ALLOFLOW_RUNNER_STATE_DIR || '/tmp/alloflow-runner';
  const maxInputBytes = options.maxInputBytes || DEFAULT_MAX_INPUT_BYTES;
  const maxResultBytes = options.maxResultBytes || DEFAULT_MAX_RESULT_BYTES;
  const fetchImpl = options.fetch || globalThis.fetch;
  const createDriver = options.createDriver || defaultDriverFactory;
  if (typeof fetchImpl !== 'function') throw new RunnerError('fetch_unavailable', 500);
  if (typeof createDriver !== 'function') throw new RunnerError('driver_factory_invalid', 500);

  const store = createStateStore(stateDir);
  let active = null;
  let shuttingDown = false;
  const engineManifestBytes = fs.readFileSync(
    options.engineManifestPath || resolveCheckpointManifestPath(),
  );
  const runnerBuildBytes = fs.readFileSync(__filename);
  const manifestSha256 = sha256(engineManifestBytes);
  const runnerBuildSha256 = sha256(runnerBuildBytes);
  const modelConfigSha256 = checkpointEngineConfigDigest();
  const engineSha256 = options.engineSha256 || checkpointEngineDigest(engineManifestBytes);
  if (typeof engineSha256 !== 'string' || !SHA256_RE.test(engineSha256)) {
    throw new RunnerError('checkpoint_engine_invalid', 500);
  }


  function requireAuth(req) {
    if (!allowInsecure && !bearerMatches(req, token)) {
      throw new RunnerError('unauthorized', 401);
    }
  }

  async function persist(jobId, value) {
    await store.write(jobId, value);
    return value;
  }

  async function executeRun(spec, digest, previous, context) {
    const files = store.pathsFor(spec.jobId);
    await fsp.mkdir(files.dir, { recursive: true, mode: 0o700 });
    let inputMetadata = previous && previous.inputMetadata;
    let taggedMetadata = previous && previous.taggedMetadata;
    let htmlMetadata = previous && previous.htmlMetadata;
    let reportMetadata = previous && previous.reportMetadata;
    let pendingResult = previous && previous.pendingResult;

    const localOutputsReady = Boolean(
      (taggedMetadata || htmlMetadata) &&
      reportMetadata &&
      pendingResult &&
      (!taggedMetadata || await verifyLocalArtifact(files.taggedPdf, taggedMetadata)) &&
      (!htmlMetadata || await verifyLocalArtifact(files.accessibleHtml, htmlMetadata)) &&
      await verifyLocalArtifact(files.report, reportMetadata),
    );

    try {
      if (!localOutputsReady) {
        context.stage = 'receiving';
        await persist(spec.jobId, {
          schema: RUN_SCHEMA,
          jobId: spec.jobId,
          requestDigest: digest,
          status: 'receiving',
        });
        inputMetadata = await downloadPdf(
          fetchImpl,
          spec.input.url,
          files.input,
          maxInputBytes,
          context.abort.signal,
        );
        throwIfCancelled(context.abort.signal);

        context.stage = 'running';
        await persist(spec.jobId, {
          schema: RUN_SCHEMA,
          jobId: spec.jobId,
          requestDigest: digest,
          status: 'running',
          inputMetadata,
        });
        const compatibility = {
          inputSha256: inputMetadata.sha256,
          optionsSha256: checkpointOptionsDigest(spec.options),
          engineSha256,
        };
        let checkpointSequenceValue = 0;
        let resumeCheckpoint = null;
        let onCheckpoint = null;
        if (spec.checkpoint) {
          const loadedCheckpoint = await loadCheckpoint(
            fetchImpl,
            spec.checkpoint.readUrl,
            compatibility,
            context.abort.signal,
          );
          checkpointSequenceValue = loadedCheckpoint.baseSequence;
          resumeCheckpoint = loadedCheckpoint.resumeCheckpoint;
          context.checkpointTelemetry.resumed =
            loadedCheckpoint.telemetry || null;
          let checkpointChain = Promise.resolve();
          onCheckpoint = (snapshot) => {
            const task = checkpointChain.then(async () => {
              throwIfCancelled(context.abort.signal);
              if (checkpointSequenceValue >= 1_000_000) {
                throw new RunnerError('checkpoint_sequence_overflow', 500, false);
              }
              const saved = await putCheckpoint(
                fetchImpl, spec.checkpoint.writeUrl, spec.jobId, snapshot,
                compatibility, checkpointSequenceValue + 1, context.abort.signal,
                { tempDir: files.dir, streamBody: true },
              );
              if (saved.saved) {
                checkpointSequenceValue = saved.sequence;
                if (
                  context.checkpointTelemetry.saved.length <
                  MAX_CHECKPOINT_TELEMETRY_EVENTS
                ) {
                  context.checkpointTelemetry.saved.push({
                    stage: saved.stage,
                    sequence: saved.sequence,
                    compressedBytes: saved.size,
                    uncompressedBytes: saved.jsonSize,
                  });
                }
              }
              return saved;
            });
            checkpointChain = task.then(() => undefined, () => undefined);
            return task;
          };
        }


        const driver = createDriver({
          log() {
            // Browser-pipeline diagnostics can contain filenames, document
            // excerpts, model errors, or credential-shaped strings. Never
            // forward that free-form text across the container log boundary.
            // Emit one fixed event so operators can see the suppression.
            if (!context.driverTelemetrySuppressed) {
              context.driverTelemetrySuppressed = true;
              process.stderr.write(
                '[alloflow-runner] event=driver_telemetry_suppressed\n',
              );
            }
          },
        });
        context.driver = driver;
        let remediation;
        try {
          const remediationOptions = {
            filePath: files.input,
            targetScore: spec.options.targetScore,
            fixPasses: spec.options.fixPasses,
            polishPasses: spec.options.polishPasses,
            taggedPdf: true,
            autoContinue: spec.options.autoContinue,
            autoContinueRounds: spec.options.autoContinueRounds,
            ocrLanguage: spec.options.ocrLanguage,
            validateUa: false,
            ...(spec.options.pdfuaPart === 2 ? { pdfuaPart: 2 } : {}),
            maxRunMinutes: spec.options.maxRunMinutes,
            modelRetryBudget: spec.options.modelRetryBudget ?? DEFAULT_MODEL_RETRY_BUDGET,
            deadlineAt: context.remediationDeadlineAt,
            signal: context.abort.signal,
          };
          if (spec.checkpoint) {
            remediationOptions.resumeCheckpoint = resumeCheckpoint;
            remediationOptions.onCheckpoint = onCheckpoint;
          }
          remediation = await driver.remediate(remediationOptions);
        } catch (error) {
          if (context.abort.signal.aborted) throwIfCancelled(context.abort.signal);
          throw classifyDriverFailure(error);
        } finally {
          context.driver = null;
          await driver.close().catch(() => {});
        }
        throwIfCancelled(context.abort.signal);

        const quality = remediationQuality(remediation, {
          allowReviewHtml: Boolean(spec.output.accessibleHtmlUrl),
        });
        taggedMetadata = null;
        htmlMetadata = null;
        let pdfUaValidation = {
          status: 'not_run',
          reason: quality.pdfWithheld
            ? 'tagged_pdf_withheld_for_review'
            : 'independent_validator_not_packaged',
        };

        const rawAccessibleHtml = typeof remediation.html === 'string'
          ? remediation.html
          : (typeof remediation.accessibleHtml === 'string' ? remediation.accessibleHtml : '');
        if (spec.output.accessibleHtmlUrl && rawAccessibleHtml.trim().length > 0) {
          const htmlBuffer = Buffer.from(rawAccessibleHtml, 'utf8');
          if (htmlBuffer.length > MAX_HTML_RESULT_BYTES) {
            throw new RunnerError('result_too_large', 413, false);
          }
          if (htmlBuffer.length >= 5) {
            htmlMetadata = {
              size: htmlBuffer.length,
              sha256: sha256(htmlBuffer),
            };
            await writeBufferAtomic(files.accessibleHtml, htmlBuffer);
          }
        }

        if (quality.pdfWithheld) {
          remediation.taggedPdfFilePath = null;
          remediation.taggedPdfB64 = null;
          if (!htmlMetadata) {
            throw new RunnerError('distribution_review_required', 422, false);
          }
        } else {
          const hasTaggedPdfPath = typeof remediation.taggedPdfFilePath === 'string' &&
            remediation.taggedPdfFilePath.length > 0;
          const hasTaggedPdfB64 = typeof remediation.taggedPdfB64 === 'string' &&
            remediation.taggedPdfB64.length > 0;
          if (hasTaggedPdfPath) {
            const taggedPdfFilePath = remediation.taggedPdfFilePath;
            remediation.taggedPdfFilePath = null;
            remediation.taggedPdfB64 = null;
            taggedMetadata = await stagePdfFileAtomic(
              taggedPdfFilePath,
              files.taggedPdf,
              maxResultBytes,
            );
          } else if (hasTaggedPdfB64) {
            const taggedPdfB64 = remediation.taggedPdfB64;
            remediation.taggedPdfB64 = null;
            taggedMetadata = await writeBase64PdfAtomic(
              files.taggedPdf,
              taggedPdfB64,
              maxResultBytes,
            );
          } else {
            throw new RunnerError('tagged_pdf_not_produced', 500, false);
          }

          const validatorBudgetMs = Math.min(
            120_000,
            context.deadlineAt - Date.now() - FINAL_UPLOAD_RESERVE_MS,
          );
          if (typeof driver.validatePdfUaCli === 'function' && validatorBudgetMs < 1_000) {
            pdfUaValidation = { status: 'unavailable', reason: 'attempt_finalization_reserve' };
          }
          if (typeof driver.validatePdfUaCli === 'function' && validatorBudgetMs >= 1_000) {
            context.stage = 'validating';
            context.driver = driver;
            try {
              pdfUaValidation = await driver.validatePdfUaCli({
                filePath: files.taggedPdf,
                profile: spec.options.pdfuaPart === 2 ? 'ua2' : 'ua1',
                signal: context.abort.signal,
                timeoutMs: Math.floor(validatorBudgetMs),
                maxBytes: maxResultBytes,
              });
            } catch (error) {
              if (context.abort.signal.aborted) throwIfCancelled(context.abort.signal);
              const message = String(error && error.message || '');
              pdfUaValidation = {
                status: 'unavailable',
                reason: /timed out/i.test(message)
                  ? 'validator_timeout'
                  : (/could not start|not packaged/i.test(message)
                    ? 'validator_not_available'
                    : 'validator_error'),
              };
            } finally {
              context.driver = null;
            }
          }
        }

        const report = buildReport(
          spec,
          inputMetadata,
          remediation,
          taggedMetadata,
          quality,
          pdfUaValidation,
          htmlMetadata,
        );
        const reportBuffer = Buffer.from(`${JSON.stringify(report, null, 2)}\n`, 'utf8');
        if (reportBuffer.length > MAX_REPORT_BYTES) {
          throw new RunnerError('report_too_large', 500, false);
        }
        reportMetadata = {
          size: reportBuffer.length,
          sha256: sha256(reportBuffer),
        };
        await writeBufferAtomic(files.report, reportBuffer);

        const artifacts = [];
        if (taggedMetadata) {
          artifacts.push({
            kind: 'tagged_pdf',
            url: spec.output.taggedPdfUrl,
            contentType: 'application/pdf',
            size: taggedMetadata.size,
            sha256: taggedMetadata.sha256,
          });
        }
        if (htmlMetadata && spec.output.accessibleHtmlUrl) {
          artifacts.push({
            kind: 'accessible_html',
            url: spec.output.accessibleHtmlUrl,
            contentType: 'text/html; charset=utf-8',
            size: htmlMetadata.size,
            sha256: htmlMetadata.sha256,
          });
        }
        artifacts.push({
          kind: 'report',
          url: spec.output.reportUrl,
          contentType: 'application/json',
          size: reportMetadata.size,
          sha256: reportMetadata.sha256,
        });

        pendingResult = {
          schema: RUN_SCHEMA,
          jobId: spec.jobId,
          status: 'succeeded',
          summary: report.summary,
          checkpointTelemetry: context.checkpointTelemetry,
          artifacts,
        };
      }

      context.stage = 'uploading';
      await persist(spec.jobId, {
        schema: RUN_SCHEMA,
        jobId: spec.jobId,
        requestDigest: digest,
        status: 'uploading',
        inputMetadata,
        taggedMetadata,
        htmlMetadata,
        reportMetadata,
        pendingResult,
      });

      if (taggedMetadata) {
        await putArtifact(
          fetchImpl,
          spec.output.taggedPdfUrl,
          files.taggedPdf,
          'application/pdf',
          { jobId: spec.jobId, sha256: taggedMetadata.sha256 },
          context.abort.signal,
        );
      }
      if (htmlMetadata && spec.output.accessibleHtmlUrl) {
        await putArtifact(
          fetchImpl,
          spec.output.accessibleHtmlUrl,
          files.accessibleHtml,
          'text/html; charset=utf-8',
          { jobId: spec.jobId, sha256: htmlMetadata.sha256 },
          context.abort.signal,
        );
      }
      await putArtifact(
        fetchImpl,
        spec.output.reportUrl,
        files.report,
        'application/json',
        { jobId: spec.jobId, sha256: reportMetadata.sha256 },
        context.abort.signal,
      );
      await withStateLock(async () => {
        throwIfCancelled(context.abort.signal);
        await persist(spec.jobId, {
          schema: RUN_SCHEMA,
          jobId: spec.jobId,
          requestDigest: digest,
          status: 'succeeded',
          result: pendingResult,
        });
      });
      await fsp.rm(files.taggedPdf, { force: true }).catch(() => {});
      await fsp.rm(files.accessibleHtml, { force: true }).catch(() => {});
      await fsp.rm(files.report, { force: true }).catch(() => {});
      return pendingResult;
    } finally {
      await fsp.rm(files.input, { force: true }).catch(() => {});
    }
  }

  let stateGate = Promise.resolve();
  function withStateLock(fn) {
    const run = stateGate.then(fn, fn);
    stateGate = run.then(() => undefined, () => undefined);
    return run;
  }

  async function handleRun(req, res) {
    const raw = await readJsonBody(req);
    const spec = validateRunPayload(raw, allowedHosts);
    const digest = requestDigest(spec);
    const claimed = await withStateLock(async () => {
      const previous = await store.read(spec.jobId);

      if (previous && previous.requestDigest && previous.requestDigest !== digest) {
        throw new RunnerError('idempotency_conflict', 409);
      }
      if (previous && previous.status === 'succeeded' && previous.result) {
        return { immediateStatus: 200, immediateBody: previous.result };
      }
      if (previous && ['failed', 'cancelled'].includes(previous.status)) {
        return { immediateStatus: 409, immediateBody: publicStatus(previous, null) };
      }
      if (active) {
        throw new RunnerError(
          active.jobId === spec.jobId ? 'job_already_running' : 'runner_busy',
          409,
          true,
        );
      }

      const timing = attemptTiming(spec.options.maxRunMinutes);
      const abort = new AbortController();
      let resolveDone;
      const done = new Promise((resolve) => { resolveDone = resolve; });
      const context = {
        jobId: spec.jobId,
        stage: 'receiving',
        abort,
        done,
        resolveDone,
        ...timing,
        driver: null,
        driverTelemetrySuppressed: false,
        checkpointTelemetry: { resumed: null, saved: [] },
      };
      const cancelAttempt = (reason) => {
        if (!abort.signal.aborted) abort.abort(reason);
        if (context.driver && typeof context.driver.cancelActiveRun === 'function') {
          Promise.resolve().then(() => context.driver.cancelActiveRun()).catch(() => {});
        }
      };
      const deadlineTimer = setTimeout(
        () => cancelAttempt(
          new RunnerError('attempt_deadline_exceeded', 504, true),
        ),
        Math.max(1, timing.deadlineAt - Date.now()),
      );
      deadlineTimer.unref?.();
      const clientAbort = () => cancelAttempt(new CancelledError());
      const responseAbort = () => {
        if (!res.writableEnded) clientAbort();
      };
      if (req.aborted || res.destroyed || res.closed) {
        clientAbort();
      } else {
        req.once('aborted', clientAbort);
        res.once('close', responseAbort);
      }
      active = context;
      return { previous, context, deadlineTimer, clientAbort, responseAbort };
    });

    if (claimed.immediateStatus) {
      sendJson(res, claimed.immediateStatus, claimed.immediateBody);
      return;
    }

    const { previous, context, deadlineTimer, clientAbort, responseAbort } = claimed;
    try {
      const result = await executeRun(spec, digest, previous, context);
      sendJson(res, 200, result);
    } catch (error) {
      const normalized = error instanceof RunnerError
        ? error
        : new RunnerError('internal_error', 500, false);
      const terminal = await withStateLock(async () => {
        const abortReason = context.abort.signal.reason;
        const cancelled = normalized instanceof CancelledError ||
          abortReason instanceof CancelledError;
        const chosen = cancelled
          ? new CancelledError()
          : (abortReason instanceof RunnerError ? abortReason : normalized);
        const latest = chosen.retryable
          ? await store.read(spec.jobId).catch(() => null)
          : null;
        const resumable = latest && latest.requestDigest === digest
          ? {
              inputMetadata: latest.inputMetadata,
              taggedMetadata: latest.taggedMetadata,
              reportMetadata: latest.reportMetadata,
              pendingResult: latest.pendingResult,
            }
          : {};
        await persist(spec.jobId, {
          schema: RUN_SCHEMA,
          jobId: spec.jobId,
          requestDigest: digest,
          ...resumable,
          status: cancelled ? 'cancelled' : (chosen.retryable ? 'retryable' : 'failed'),
          error: {
            code: chosen.code,
            retryable: chosen.retryable,
            ...(Number.isSafeInteger(chosen.retryAfterMs)
              ? { retryAfterMs: chosen.retryAfterMs }
              : {}),
            ...(chosen.retryBudgetExhausted === true
              ? { retryBudgetExhausted: true }
              : {}),
          },
        }).catch(() => {});
        if (!chosen.retryable) {
          const cleanupPaths = store.pathsFor(spec.jobId);
          await fsp.rm(cleanupPaths.taggedPdf, { force: true }).catch(() => {});
          await fsp.rm(cleanupPaths.report, { force: true }).catch(() => {});
        }
        return chosen;
      });
      throw terminal;
    } finally {
      clearTimeout(deadlineTimer);
      req.removeListener('aborted', clientAbort);
      res.removeListener('close', responseAbort);
      await withStateLock(async () => {
        if (active === context) active = null;
      }).catch(() => {
        if (active === context) active = null;
      });
      context.resolveDone?.();
    }
  }

  async function hasVerifiedLocalOutputs(jobId, state) {
    if (
      !state ||
      state.jobId !== jobId ||
      !state.taggedMetadata ||
      !state.reportMetadata ||
      !state.pendingResult
    ) {
      return false;
    }
    const files = store.pathsFor(jobId);
    return Boolean(
      await verifyLocalArtifact(files.taggedPdf, state.taggedMetadata) &&
      await verifyLocalArtifact(files.report, state.reportMetadata),
    );
  }

  async function handleStatus(url, res) {
    const values = url.searchParams.getAll('job_id');
    if (values.length !== 1 || url.searchParams.size !== 1) {
      throw new RunnerError('invalid_status_request', 400);
    }
    const jobId = validateJobId(values[0]);
    const state = await store.read(jobId);
    const activeForJob = active && active.jobId === jobId ? active : null;
    let localOutputsReady = false;
    if (
      !activeForJob &&
      state &&
      state.status !== 'succeeded' &&
      state.status !== 'failed' &&
      state.status !== 'cancelled'
    ) {
      localOutputsReady = await hasVerifiedLocalOutputs(jobId, state);
    }
    const status = publicStatus(state, activeForJob, localOutputsReady);
    if (!status) throw new RunnerError('job_not_found', 404);
    sendJson(res, 200, status);
  }

  async function handleCancel(req, res) {
    const raw = await readJsonBody(req);
    if (!hasExactKeys(raw, ['jobId'])) throw new RunnerError('invalid_cancel_request', 400);
    const jobId = validateJobId(raw.jobId);

    const outcome = await withStateLock(async () => {
      const current = active;
      if (current && current.jobId === jobId) {
        if (!current.abort.signal.aborted) {
          current.abort.abort(new CancelledError());
        }
        return {
          status: 202,
          body: {
            schema: RUN_SCHEMA,
            jobId,
            status: 'cancelling',
          },
          driver: current.driver,
        };
      }

      const state = await store.read(jobId);
      if (!state) throw new RunnerError('job_not_found', 404);
      if (state.status === 'succeeded') throw new RunnerError('job_already_succeeded', 409);
      if (state.status === 'cancelled') {
        return { status: 200, body: publicStatus(state, null), driver: null };
      }
      await persist(jobId, {
        schema: RUN_SCHEMA,
        jobId,
        requestDigest: state.requestDigest,
        status: 'cancelled',
        error: { code: 'job_cancelled', retryable: false },
      });
      const cancelPaths = store.pathsFor(jobId);
      await fsp.rm(cancelPaths.input, { force: true }).catch(() => {});
      await fsp.rm(cancelPaths.taggedPdf, { force: true }).catch(() => {});
      await fsp.rm(cancelPaths.report, { force: true }).catch(() => {});
      return {
        status: 200,
        body: {
          schema: RUN_SCHEMA,
          jobId,
          status: 'cancelled',
        },
        driver: null,
      };
    });

    if (outcome.driver && typeof outcome.driver.cancelActiveRun === 'function') {
      await Promise.resolve().then(() => outcome.driver.cancelActiveRun()).catch(() => {});
    }
    sendJson(res, outcome.status, outcome.body);
  }

  const server = http.createServer((req, res) => {
    (async () => {
      const rawUrl = typeof req.url === 'string' && req.url.length > 0 ? req.url : '/';
      if (!rawUrl.startsWith('/') || rawUrl.startsWith('//')) {
        throw new RunnerError('invalid_request_url', 400);
      }
      let url;
      try {
        url = new URL(rawUrl, 'http://runner.internal');
      } catch {
        throw new RunnerError('invalid_request_url', 400);
      }
      if (req.method === 'GET' && url.pathname === '/healthz' && !rawUrl.includes('?')) {
        sendJson(res, shuttingDown ? 503 : 200, {
          ok: !shuttingDown,
          service: SERVICE_NAME,
          version: SERVICE_VERSION,
          build: { runnerBuildSha256, manifestSha256, modelConfigSha256, checkpointEngineSha256: engineSha256 },
          active: active ? active.stage : null,
          protocol: {
            runSchema: RUN_SCHEMA,
            checkpointSchema: CHECKPOINT_SCHEMA,
            checkpointEngineAbi: CHECKPOINT_ENGINE_ABI,
          },
        });
        return;
      }

      if (shuttingDown) throw new RunnerError('runner_shutting_down', 503, true);
      requireAuth(req);
      if (req.method === 'POST' && url.pathname === '/v1/run' && !rawUrl.includes('?')) {
        await handleRun(req, res);
        return;
      }
      if (req.method === 'GET' && url.pathname === '/v1/status') {
        await handleStatus(url, res);
        return;
      }
      if (req.method === 'POST' && url.pathname === '/v1/cancel' && !rawUrl.includes('?')) {
        await handleCancel(req, res);
        return;
      }
      throw new RunnerError('not_found', 404);
    })().catch((error) => {
      if (!(error instanceof RunnerError)) {
        process.stderr.write('[alloflow-runner] unhandled=Error\n');
      }
      sendError(res, error);
    });
  });

  server.maxHeadersCount = 32;
  server.headersTimeout = 10_000;
  server.requestTimeout = 30_000;
  server.keepAliveTimeout = 5_000;

  let shutdownPromise = null;
  function shutdown() {
    if (shutdownPromise) return shutdownPromise;
    shuttingDown = true;
    shutdownPromise = (async () => {
      const current = active;
      if (current) {
        if (!current.abort.signal.aborted) {
          current.abort.abort(new RunnerError('runner_shutting_down', 503, true));
        }
        if (current.driver && typeof current.driver.cancelActiveRun === 'function') {
          await Promise.resolve().then(() => current.driver.cancelActiveRun()).catch(() => {});
        }
        if (current.done) {
          let drainTimer = null;
          await Promise.race([
            current.done,
            new Promise((resolve) => {
              drainTimer = setTimeout(resolve, 5_000);
              drainTimer.unref?.();
            }),
          ]);
          clearTimeout(drainTimer);
        }
      }
      if (server.listening) {
        server.closeIdleConnections?.();
        await new Promise((resolve) => server.close(resolve));
      }
    })();
    return shutdownPromise;
  }

  return {
    server,
    shutdown,
    getActiveJob() {
      return active ? { jobId: active.jobId, stage: active.stage } : null;
    },
  };
}

async function main() {
  let app;
  try {
    app = createRunnerServer();
  } catch (error) {
    const code = error instanceof RunnerError ? error.code : 'startup_failed';
    process.stderr.write(`[alloflow-runner] startup_error=${code}\n`);
    process.exitCode = 1;
    return;
  }

  const port = Number(process.env.PORT || DEFAULT_PORT);
  if (!integerInRange(port, 1, 65535)) {
    process.stderr.write('[alloflow-runner] startup_error=invalid_port\n');
    process.exitCode = 1;
    return;
  }
  app.server.on('error', () => {
    process.stderr.write('[alloflow-runner] startup_error=listen_failed\n');
    process.exitCode = 1;
  });
  app.server.listen(port, '0.0.0.0', () => {
    process.stderr.write(`[alloflow-runner] listening port=${port}\n`);
  });

  let stopping = false;
  const stop = async () => {
    if (stopping) return;
    stopping = true;
    const force = setTimeout(() => {
      app.server.closeAllConnections?.();
      process.exit(1);
    }, 10_000);
    force.unref?.();
    try {
      await app.shutdown();
    } catch {
      process.exitCode = 1;
    } finally {
      clearTimeout(force);
    }
  };
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
}

if (require.main === module) {
  main().catch(() => {
    process.stderr.write('[alloflow-runner] startup_error=unhandled\n');
    process.exitCode = 1;
  });
}

module.exports = {
  SERVICE_NAME,
  SERVICE_VERSION,
  RUN_SCHEMA,
  CHECKPOINT_SCHEMA,
  CHECKPOINT_ENGINE_ABI,
  MAX_CHECKPOINT_COMPRESSED_BYTES,
  MAX_CHECKPOINT_JSON_BYTES,
  BASE64_DECODE_CHUNK_CHARS,
  checkpointOptionsDigest,
  checkpointEngineConfigDigest,
  checkpointEngineDigest,
  validateCheckpointEnvelope,
  writeGzipCheckpointTempFile,
  readGzipCheckpointStream,
  writeBase64PdfAtomic,
  stagePdfFileAtomic,
  loadCheckpoint,
  putCheckpoint,
  checkpointSequence,
  attemptTiming,
  fetchWithTimeout,
  RunnerError,
  classifyDriverFailure,
  createRunnerServer,
  validateRunPayload,
  requestDigest,
};
