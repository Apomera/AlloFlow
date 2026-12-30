export interface CandidateRejectionEvidence {
  candidateRejectionCount: number;
  candidateRejections: Array<{ pass?: number; chunkId: string; phase: string; reason: string; sourceLocation?: string }>;
}
export function normalizeCandidateRejectionEvidence(value: unknown): CandidateRejectionEvidence;
export const CANDIDATE_REJECTION_SCHEMA: Record<string, unknown>;
export type PdfUaProfile = 'ua1' | 'ua2';
export type VerapdfFlavour = 'ua1' | 'ua2' | 'wt1a' | 'wt1r';
export type PdfUaValidation =
  | { status: 'not_run'; reason: 'disabled_for_institution_pilot' | 'independent_validator_not_packaged' | 'tagged_pdf_withheld_for_review' }
  | { status: 'unavailable'; reason: 'validator_not_available' | 'validator_timeout' | 'validator_error' | 'attempt_finalization_reserve' | 'validator_evidence_unbound' }
  | { status: 'compliant' | 'noncompliant'; validator: 'veraPDF'; profile: PdfUaProfile; validatorVersion: string | null;
      failedRules: number; failedChecks: number; passedRules: number; passedChecks: number;
      inputSha256: string; inputBytes: number; validatedAt: string; validationDurationMs: number };
export interface VerapdfCounts {
  failedRules: number;
  failedChecks: number;
  passedRules: number;
  passedChecks: number;
}
export interface VerapdfRuleSummary {
  specification: string;
  clause: string;
  testNumber: number;
  description: string;
  failedChecks: number;
}
export interface ParsedVerapdfJobResult extends VerapdfCounts {
  itemName: string;
  itemBaseName: string;
  itemSize: number | null;
  status: 'compliant' | 'noncompliant';
  compliant: boolean;
  validator: 'veraPDF';
  profile: VerapdfFlavour;
  standard: string;
  validatorVersion: string | null;
  failedRuleSummaries: VerapdfRuleSummary[];
}
export function normalizePdfUaValidation(value: unknown, artifact?: { sha256: string; size: number }, options?: { allowLegacyUnbound?: boolean; profile?: PdfUaProfile }): PdfUaValidation;
export function parseVerapdfCliReport(parsed: unknown, exitCode: number, options?: { profile?: VerapdfFlavour }): { report: unknown; validation: unknown; counts: VerapdfCounts; profile: VerapdfFlavour; standard: string };
export function parsePdfUaCliReport(parsed: unknown, exitCode: number, options?: { profile?: PdfUaProfile }): { report: unknown; validation: unknown; counts: VerapdfCounts; profile: PdfUaProfile; standard: string };
export function parseVerapdfCliBatchReport(parsed: unknown, exitCode: number, expectedItems?: Array<string | { immutablePath?: string; name?: string; filePath?: string }>, options?: { profile?: VerapdfFlavour }): { report: unknown; profile: VerapdfFlavour; standard: string; validatorVersion: string | null; results: ParsedVerapdfJobResult[] };
export function parseVerapdfMrrBatchXml(xmlText: string, options?: { profile?: VerapdfFlavour }): { profile: VerapdfFlavour; standard: string; validatorVersion: string | null; results: ParsedVerapdfJobResult[] };
export function pdfDeliveryState(input: { hasPdf: boolean; pdfStatus: string; verificationState: string; level: 'ready' | 'caution' | 'review'; taggedPdfVerified: boolean }): {
  verificationState: string; reviewRequired: boolean; distributionLevel: 'ready' | 'caution' | 'review';
  taggedPdfDelivery: 'verified' | 'review-required'; deliveryStatus: 'review-required' | 'complete-for-tested-scope';
};
export function pdfUaEvidence(raw: unknown, options?: { hasPdf?: boolean; requested?: boolean; profile?: PdfUaProfile; sha256?: string; bytes?: number }): Record<string, unknown>;
export function applyPdfDeliveryEvidence<T extends Record<string, unknown>>(summary: T, evidence: Record<string, unknown>): T;
export function explainDelivery(summary: Record<string, unknown>): Record<string, unknown>;
export function colourMeaningCues(html: string, limit?: number): Array<{ match: string; quote: string }>;
export function auditChecks(input: Record<string, unknown>): Record<string, { status: string; findings: number | null; reviewFindings: number | null }>;
export function compactVerificationEvidence(source: unknown): Record<string, unknown> | null;
export function selectStratifiedVisualQaPages(totalPages: number, opts?: { maxPages?: number | 'auto'; pagesPerBatch?: number; priorityPages?: number[] }): { pageNumbers: number[]; totalPdfPages: number; samplingStrategy: string; maxPagesBudget: number; batchCount: number };
export function formatVisualQaPageRanges(pageNumbers: number[]): string;
export function normalizeAiVisualQa(raw: unknown): Record<string, unknown> | null;
export function findLookalikeCorrections(sourceText: string, outputText: string): Array<{ before: string; after: string; count: number; rule: string }>;
export function applyLookalikeCorrections(text: string, corrections: Array<{ before: string; after: string; count?: number }>): string;
export function coverageReleaseStatus(summary: Record<string, unknown>): { eligible: boolean; code: string; message: string; fingerprint?: string };
export function applyCoverageRelease<T extends Record<string, unknown>>(report: T, options: { confirmedBy: string; at: string; taggedPdfPath: string; note?: string }): T;
export function retryValidatorTimeoutOnce<T>(run: () => Promise<T>, onProgress?: (msg: string) => void, signal?: AbortSignal): Promise<T>;
