import { isSupportedOcrLanguage } from "./remediation-options";
import { normalizePdfUaValidation, pdfDeliveryState, normalizeCandidateRejectionEvidence, type CandidateRejectionEvidence, type PdfUaValidation } from "../../../desktop/mcp/remediation_verification.cjs";
export type { PdfUaValidation } from "../../../desktop/mcp/remediation_verification.cjs";

const SHA256_RE = /^[a-f0-9]{64}$/iu;

export type EffortProfile = "standard" | "thorough";
export type RemediationDistributionLevel = "ready" | "caution" | "review";
export type RemediationVerificationState =
  | "complete"
  | "complete-for-tested-scope"
  | "review-required"
  | "partial"
  | "unavailable";
export type TaggedPdfDelivery = "verified" | "review-required";
export type TaggedPdfExportMode = "original_layout";

export interface RemediationAuditCoverage {
  configuredAuditorCap: 5;
  requestedAuditors: number;
  completedAuditors: number;
  sliced: false;
}

export type PdfUaNotRunReason =
  | "disabled_for_institution_pilot"
  | "independent_validator_not_packaged"
  | "tagged_pdf_withheld_for_review";

export interface RemediationReportExpectation {
  jobId: string;
  resultSizeBytes: number | null;
  resultSha256: string | null;
  htmlSizeBytes?: number | null;
  htmlSha256?: string | null;
  targetScore: number;
  fixPasses: number;
  effortProfile: EffortProfile;
  ocrLanguage: string;
  pdfuaPart?: 1 | 2;
  polishPasses: number;
  autoContinueRounds: number;
  autoContinueRoundsRun: number;
  beforeScore: number | null;
  afterScore: number | null;
}

export interface PublicRemediationReport {
  schema: 1;
  jobId: string;
  status: "succeeded";
  options: {
    targetScore: number;
    fixPasses: number;
    polishPasses: 0 | 1;
    taggedPdf: true;
    autoContinue: boolean;
    validateUa: false;
    maxRunMinutes: number;
    effortProfile: EffortProfile;
    ocrLanguage: string;
    pdfuaPart?: 1 | 2;
    autoContinueRounds: number;
  };
  summary: CandidateRejectionEvidence & {
    beforeScore: number | null;
    afterScore: number | null;
    estimatedMinimumScore: number | null;
    integrityCoverage: number | null;
    aiVerificationIncomplete: boolean;
    autoContinueRoundsRun: number;
    activeContentScanVerified: true;
    activeContentDetected: false;
    distributionLevel: RemediationDistributionLevel;
    verificationState: RemediationVerificationState;
    htmlVerificationState: RemediationVerificationState;
    reviewRequired: boolean;
    deliveryStatus: "review-required" | "complete-for-tested-scope";
    verificationHtmlBound: true;
    taggedPdfDelivery: TaggedPdfDelivery;
    taggedPdfExportMode: TaggedPdfExportMode;
    remainingAxeViolations: number | null;
    remainingEqualAccessFailures: number | null;
    auditCoverage: RemediationAuditCoverage;
  };
  artifact:
    | {
        kind: "tagged_pdf";
        contentType: "application/pdf";
        size: number;
        sha256: string;
      }
    | {
        kind: "accessible_html";
        contentType: "text/html; charset=utf-8";
        size: number;
        sha256: string;
      };
  pdfUaValidation: PdfUaValidation;
}

export type RemediationReportErrorCode =
  | "invalid_report_expectation"
  | "remediation_report_malformed"
  | "remediation_report_job_mismatch"
  | "remediation_report_job_state_mismatch"
  | "remediation_report_artifact_mismatch";

export class RemediationReportError extends Error {
  readonly code: RemediationReportErrorCode;

  constructor(code: RemediationReportErrorCode) {
    super(code);
    this.name = "RemediationReportError";
    this.code = code;
  }
}

function fail(code: RemediationReportErrorCode): never {
  throw new RemediationReportError(code);
}

function record(value: unknown): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return fail("remediation_report_malformed");
  }
  return value as Record<string, unknown>;
}

function integer(
  value: unknown,
  minimum: number,
  maximum: number,
): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < minimum ||
    value > maximum
  ) {
    return fail("remediation_report_malformed");
  }
  return value;
}

function scoreOrNull(value: unknown): number | null {
  if (value === null) {
    return null;
  }
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 100
  ) {
    return fail("remediation_report_malformed");
  }
  return value;
}

function boolean(value: unknown): boolean {
  if (typeof value !== "boolean") {
    return fail("remediation_report_malformed");
  }
  return value;
}

function distributionLevel(
  value: unknown,
): RemediationDistributionLevel {
  if (value !== "ready" && value !== "caution" && value !== "review") {
    return fail("remediation_report_malformed");
  }
  return value;
}

function verificationState(
  value: unknown,
): RemediationVerificationState {
  if (
    value !== "complete" &&
    value !== "complete-for-tested-scope" &&
    value !== "review-required" &&
    value !== "partial" &&
    value !== "unavailable"
  ) {
    return fail("remediation_report_malformed");
  }
  return value;
}

function requiredTrue(value: unknown): true {
  if (value !== true) {
    return fail("remediation_report_malformed");
  }
  return true;
}

function findingCountOrNull(value: unknown): number | null {
  if (value === null) {
    return null;
  }
  return integer(value, 0, 1_000_000);
}

function auditCoverage(value: unknown): RemediationAuditCoverage {
  const coverage = record(value);
  const configuredAuditorCap = integer(
    coverage.configuredAuditorCap,
    5,
    5,
  );
  const requestedAuditors = integer(coverage.requestedAuditors, 3, 5);
  const completedAuditors = integer(coverage.completedAuditors, 3, 5);
  if (
    completedAuditors < requestedAuditors ||
    coverage.sliced !== false
  ) {
    return fail("remediation_report_malformed");
  }
  return {
    configuredAuditorCap: configuredAuditorCap as 5,
    requestedAuditors,
    completedAuditors,
    sliced: false,
  };
}

function normalizeEffortProfile(value: unknown): EffortProfile {
  if (value === undefined) {
    return "standard";
  }
  if (value !== "standard" && value !== "thorough") {
    return fail("remediation_report_malformed");
  }
  return value;
}

function normalizeOcrLanguage(value: unknown): string {
  if (value === undefined) {
    return "";
  }
  if (typeof value !== "string" || !isSupportedOcrLanguage(value)) {
    return fail("remediation_report_malformed");
  }
  return value;
}

function normalizeRounds(value: unknown): number {
  return value === undefined ? 0 : integer(value, 0, 2);
}

function normalizeSha256(value: unknown): string {
  if (typeof value !== "string" || !SHA256_RE.test(value)) {
    return fail("remediation_report_malformed");
  }
  return value.toLowerCase();
}

function validExpectedScore(value: unknown): value is number | null {
  return (
    value === null ||
    (
      typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0 &&
      value <= 100
    )
  );
}

function validateExpectation(
  expected: RemediationReportExpectation,
): RemediationReportExpectation & {
  resultSha256: string | null;
  htmlSizeBytes: number | null;
  htmlSha256: string | null;
} {
  if (expected === null || typeof expected !== "object") {
    return fail("invalid_report_expectation");
  }
  const hasPdf =
    expected.resultSizeBytes !== null || expected.resultSha256 !== null;
  const pdfValid =
    !hasPdf ||
    (
      typeof expected.resultSizeBytes === "number" &&
      Number.isSafeInteger(expected.resultSizeBytes) &&
      expected.resultSizeBytes >= 5 &&
      typeof expected.resultSha256 === "string" &&
      SHA256_RE.test(expected.resultSha256)
    );
  const htmlSizeBytes = expected.htmlSizeBytes ?? null;
  const htmlSha256 = expected.htmlSha256 ?? null;
  const hasHtml = htmlSizeBytes !== null || htmlSha256 !== null;
  const htmlValid =
    !hasHtml ||
    (
      typeof htmlSizeBytes === "number" &&
      Number.isSafeInteger(htmlSizeBytes) &&
      htmlSizeBytes >= 5 &&
      typeof htmlSha256 === "string" &&
      SHA256_RE.test(htmlSha256)
    );
  if (
    typeof expected.jobId !== "string" ||
    expected.jobId.length < 1 ||
    expected.jobId.length > 128 ||
    !pdfValid ||
    !htmlValid ||
    (!hasPdf && !hasHtml) ||
    !Number.isSafeInteger(expected.targetScore) ||
    expected.targetScore < 80 ||
    expected.targetScore > 100 ||
    !Number.isSafeInteger(expected.fixPasses) ||
    expected.fixPasses < 1 ||
    expected.fixPasses > 3 ||
    (
      expected.effortProfile !== "standard" &&
      expected.effortProfile !== "thorough"
    ) ||
    !isSupportedOcrLanguage(expected.ocrLanguage) ||
    !Number.isSafeInteger(expected.polishPasses) ||
    expected.polishPasses < 0 ||
    expected.polishPasses > 1 ||
    !Number.isSafeInteger(expected.autoContinueRounds) ||
    expected.autoContinueRounds < 0 ||
    expected.autoContinueRounds > 2 ||
    !Number.isSafeInteger(expected.autoContinueRoundsRun) ||
    expected.autoContinueRoundsRun < 0 ||
    expected.autoContinueRoundsRun > expected.autoContinueRounds ||
    !validExpectedScore(expected.beforeScore) ||
    !validExpectedScore(expected.afterScore)
  ) {
    return fail("invalid_report_expectation");
  }
  const expectedProfileIsValid =
    (
      expected.effortProfile === "standard" &&
      expected.polishPasses === 0 &&
      expected.autoContinueRounds === 0
    ) ||
    (
      expected.effortProfile === "thorough" &&
      expected.polishPasses === 1 &&
      expected.autoContinueRounds === 2
    );
  if (!expectedProfileIsValid) {
    return fail("invalid_report_expectation");
  }
  return {
    ...expected,
    resultSha256: expected.resultSha256
      ? expected.resultSha256.toLowerCase()
      : null,
    htmlSizeBytes,
    htmlSha256: htmlSha256 ? htmlSha256.toLowerCase() : null,
  };
}

/**
 * Converts the private runner report into the only report shape safe to return
 * through MCP. Values not explicitly copied below are intentionally discarded.
 */
export function sanitizeRemediationReport(
  value: unknown,
  expectedValue: RemediationReportExpectation,
): PublicRemediationReport {
  const expected = validateExpectation(expectedValue);
  const report = record(value);

  if (
    report.schema !== 1 ||
    typeof report.jobId !== "string" ||
    report.status !== "succeeded"
  ) {
    return fail("remediation_report_malformed");
  }
  if (report.jobId !== expected.jobId) {
    return fail("remediation_report_job_mismatch");
  }

  const options = record(report.options);
  const targetScore = integer(options.targetScore, 80, 100);
  const fixPasses = integer(options.fixPasses, 1, 3);
  if (options.taggedPdf !== true || options.validateUa !== false) {
    return fail("remediation_report_malformed");
  }
  const polishPasses = integer(options.polishPasses, 0, 1) as 0 | 1;
  const autoContinue = boolean(options.autoContinue);
  const validateUa = false;
  const maxRunMinutes = integer(options.maxRunMinutes, 1, 25);
  const effortProfile = normalizeEffortProfile(options.effortProfile);
  const ocrLanguage = normalizeOcrLanguage(options.ocrLanguage);
  let pdfuaPart: 1 | 2 = 1;
  if (options.pdfuaPart !== undefined) {
    if (options.pdfuaPart !== 1 && options.pdfuaPart !== 2) {
      return fail("remediation_report_malformed");
    }
    pdfuaPart = options.pdfuaPart;
  }
  const expectedPdfuaPart: 1 | 2 = expected.pdfuaPart === 2 ? 2 : 1;
  const autoContinueRounds = normalizeRounds(options.autoContinueRounds);
  const standardEffort =
    effortProfile === "standard" &&
    polishPasses === 0 &&
    !autoContinue &&
    autoContinueRounds === 0;
  const thoroughEffort =
    effortProfile === "thorough" &&
    polishPasses === 1 &&
    autoContinue &&
    autoContinueRounds === 2;
  if (!standardEffort && !thoroughEffort) {
    return fail("remediation_report_malformed");
  }
  if (
    targetScore !== expected.targetScore ||
    fixPasses !== expected.fixPasses ||
    effortProfile !== expected.effortProfile ||
    ocrLanguage !== expected.ocrLanguage ||
    pdfuaPart !== expectedPdfuaPart ||
    polishPasses !== expected.polishPasses ||
    autoContinueRounds !== expected.autoContinueRounds
  ) {
    return fail("remediation_report_job_state_mismatch");
  }

  const summary = record(report.summary);
  const autoContinueRoundsRun = normalizeRounds(
    summary.autoContinueRoundsRun,
  );
  if (autoContinueRoundsRun > autoContinueRounds) {
    return fail("remediation_report_malformed");
  }
  const beforeScore = scoreOrNull(summary.beforeScore);
  const afterScore = scoreOrNull(summary.afterScore);
  const sanitizedDistributionLevel = distributionLevel(
    summary.distributionLevel,
  );
  const sanitizedVerificationState = verificationState(
    summary.verificationState,
  );
  const verificationHtmlBound = requiredTrue(
    summary.verificationHtmlBound,
  );
  if (
    (summary.taggedPdfDelivery !== "verified" && summary.taggedPdfDelivery !== "review-required") ||
    summary.activeContentScanVerified !== true ||
    summary.activeContentDetected !== false ||
    summary.taggedPdfExportMode !== "original_layout"
  ) {
    return fail("remediation_report_malformed");
  }
  const remainingAxeViolations = findingCountOrNull(
    summary.remainingAxeViolations,
  );
  const remainingEqualAccessFailures = findingCountOrNull(
    summary.remainingEqualAccessFailures,
  );
  const sanitizedAuditCoverage = auditCoverage(summary.auditCoverage);
  if (
    autoContinueRoundsRun !== expected.autoContinueRoundsRun ||
    beforeScore !== expected.beforeScore ||
    afterScore !== expected.afterScore
  ) {
    return fail("remediation_report_job_state_mismatch");
  }

  const artifact = record(report.artifact);
  const isPdfArtifact =
    artifact.kind === "tagged_pdf" &&
    artifact.contentType === "application/pdf";
  const isReviewHtmlArtifact =
    artifact.kind === "accessible_html" &&
    artifact.contentType === "text/html; charset=utf-8";
  if (!isPdfArtifact && !isReviewHtmlArtifact) {
    return fail("remediation_report_malformed");
  }
  const artifactSize = integer(artifact.size, 5, Number.MAX_SAFE_INTEGER);
  const artifactSha256 = normalizeSha256(artifact.sha256);
  if (isPdfArtifact) {
    if (
      expected.resultSizeBytes === null ||
      expected.resultSha256 === null ||
      artifactSize !== expected.resultSizeBytes ||
      artifactSha256 !== expected.resultSha256
    ) {
      return fail("remediation_report_artifact_mismatch");
    }
  } else {
    if (
      sanitizedDistributionLevel !== "review" ||
      summary.taggedPdfDelivery !== "review-required"
    ) {
      return fail("remediation_report_malformed");
    }
    if (
      expected.resultSha256 !== null ||
      expected.htmlSizeBytes === null ||
      expected.htmlSha256 === null ||
      artifactSize !== expected.htmlSizeBytes ||
      artifactSha256 !== expected.htmlSha256
    ) {
      return fail("remediation_report_artifact_mismatch");
    }
  }

  let sanitizedPdfUaValidation: PdfUaValidation;
  try {
    sanitizedPdfUaValidation = normalizePdfUaValidation(
      report.pdfUaValidation,
      isPdfArtifact
        ? { size: artifactSize, sha256: artifactSha256 }
        : undefined,
      {
        allowLegacyUnbound: isPdfArtifact,
        profile: expectedPdfuaPart === 2 ? "ua2" : "ua1",
      },
    );
  } catch (_) {
    return fail("remediation_report_malformed");
  }
  const htmlVerificationState = verificationState(summary.htmlVerificationState ?? sanitizedVerificationState);
  const delivery = pdfDeliveryState({
    hasPdf: isPdfArtifact,
    pdfStatus: sanitizedPdfUaValidation.status === "compliant" ? "passed" : sanitizedPdfUaValidation.status,
    verificationState: sanitizedVerificationState,
    level: sanitizedDistributionLevel,
    taggedPdfVerified: isPdfArtifact && summary.taggedPdfDelivery === "verified",
  });

  return {
    schema: 1,
    jobId: report.jobId,
    status: "succeeded",
    options: {
      targetScore,
      fixPasses,
      polishPasses,
      taggedPdf: true,
      autoContinue,
      validateUa,
      maxRunMinutes,
      effortProfile,
      ocrLanguage,
      ...(pdfuaPart === 2 ? { pdfuaPart: 2 as const } : {}),
      autoContinueRounds,
    },
    summary: {
      beforeScore,
      afterScore,
      estimatedMinimumScore: scoreOrNull(
        summary.estimatedMinimumScore,
      ),
      integrityCoverage: scoreOrNull(summary.integrityCoverage),
      ...normalizeCandidateRejectionEvidence(summary),
      aiVerificationIncomplete: boolean(
        summary.aiVerificationIncomplete,
      ),
      distributionLevel: delivery.distributionLevel,
      activeContentScanVerified: true,
      activeContentDetected: false,
      verificationState: verificationState(delivery.verificationState),
      htmlVerificationState,
      reviewRequired: delivery.reviewRequired,
      deliveryStatus: delivery.deliveryStatus,
      verificationHtmlBound,
      taggedPdfDelivery: delivery.taggedPdfDelivery,
      taggedPdfExportMode: "original_layout",
      remainingAxeViolations,
      remainingEqualAccessFailures,
      auditCoverage: sanitizedAuditCoverage,
      autoContinueRoundsRun,
    },
    artifact: isPdfArtifact
      ? {
          kind: "tagged_pdf",
          contentType: "application/pdf",
          size: artifactSize,
          sha256: artifactSha256,
        }
      : {
          kind: "accessible_html",
          contentType: "text/html; charset=utf-8",
          size: artifactSize,
          sha256: artifactSha256,
        },
    pdfUaValidation: sanitizedPdfUaValidation,
  };
}
