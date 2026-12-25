'use strict';

/**
 * Bounded Evidence & Telemetry Sanitizers (Phase 4 Wave 2 extraction from alloflow-remediation-mcp-stdio.cjs).
 *
 * Ensures driver-emitted verdicts, audit coverage, 3-stage Comprehensive QA, and
 * autoMessyPdfAudit summaries stay strictly schema-bounded and never carry legal
 * conformance claims or oversized untrusted strings into reports or MCP responses.
 */

function boundedEvidenceCount(value) {
  return Number.isSafeInteger(value) && value >= 0 && value <= 1000000 ? value : null;
}

function safeEvidenceBoolean(value) {
  return typeof value === 'boolean' ? value : null;
}

// The verdict's own teacher-readable sentences (what needs a person, what is a caution), so a report
// can say WHICH items to check instead of only how many (2026-10-25). Strings only, bounded.
function safeVerdictReasons(value) {
  const clean = (list) => (Array.isArray(list) ? list : [])
    .filter((item) => typeof item === 'string' && item.trim())
    .slice(0, 10)
    .map((item) => item.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 300));
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { review: [], cautions: [] };
  return { review: clean(value.review), cautions: clean(value.cautions) };
}

// Page-authored text can appear in a note (a quoted heading), so it stays bounded plain text. Advisory only.
function safeTaggedPdfReadingNotes(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 8).filter((x) => typeof x === 'string' && x.trim()).map((x) => x.slice(0, 400));
}

function safeAuditCoverage(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return {
    configuredAuditorCap: boundedEvidenceCount(value.configuredAuditorCap),
    requestedAuditors: boundedEvidenceCount(value.requestedAuditors),
    completedAuditors: boundedEvidenceCount(value.completedAuditors),
    sliced: safeEvidenceBoolean(value.sliced),
  };
}

const FORBIDDEN_METRIC_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeFlatMetricMap(value, { maxKeys = 24, maxStrLen = 120, maxDepth = 2 } = {}) {
  const cleanVal = (v, depth) => {
    if (v === null || typeof v === 'boolean') return v;
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    if (typeof v === 'string') return v.replace(/[\u0000-\u001f\u007f]+/g, ' ').slice(0, maxStrLen);
    if (depth < maxDepth && Array.isArray(v)) {
      return v.slice(0, 12).map((item) => cleanVal(item, depth + 1)).filter((item) => item !== undefined);
    }
    if (depth < maxDepth && v && typeof v === 'object') {
      const nested = {};
      let n = 0;
      for (const [nk, nv] of Object.entries(v)) {
        if (FORBIDDEN_METRIC_KEYS.has(nk)) continue;
        if (n >= 16) break;
        const cv = cleanVal(nv, depth + 1);
        if (cv !== undefined) {
          nested[String(nk).slice(0, 48)] = cv;
          n += 1;
        }
      }
      return nested;
    }
    return undefined;
  };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out = {};
  let count = 0;
  for (const [k, v] of Object.entries(value)) {
    if (FORBIDDEN_METRIC_KEYS.has(k)) continue;
    if (count >= maxKeys) break;
    const cv = cleanVal(v, 0);
    if (cv !== undefined) {
      out[String(k).slice(0, 48)] = cv;
      count += 1;
    }
  }
  return out;
}

// Bounded sanitizers preserving driver-computed 3-stage Comprehensive QA and Wave 23-29
// autoMessyPdfAudit telemetry in remediation reports and MCP structuredContent.
function safeComprehensiveQa(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const trimStr = (v, max = 300) => (typeof v === 'string' ? v.slice(0, max) : null);
  const safeFindings = (arr) => (Array.isArray(arr) ? arr.slice(0, 40).map((f) => {
    if (!f || typeof f !== 'object') return null;
    const out = {
      severity: trimStr(f.severity, 32) || 'info',
      code: trimStr(f.code, 80) || '',
      detail: trimStr(f.detail || f.finding || f.message, 320) || '',
    };
    if (typeof f.pillar === 'string' && f.pillar) out.pillar = f.pillar.slice(0, 48);
    if (typeof f.category === 'string' && f.category) out.category = f.category.slice(0, 48);
    if (Number.isSafeInteger(Number(f.page)) && Number(f.page) >= 1) out.page = Number(f.page);
    if (typeof f.area === 'string' && f.area) out.area = f.area.slice(0, 48);
    return out;
  }).filter(Boolean) : []);
  const s1 = value.stage1 && typeof value.stage1 === 'object' ? value.stage1 : null;
  const mh = (value.pdfMatterhornAudit && typeof value.pdfMatterhornAudit === 'object')
    ? value.pdfMatterhornAudit
    : (value.stage1b_pdf_matterhorn && typeof value.stage1b_pdf_matterhorn === 'object' ? value.stage1b_pdf_matterhorn : null);
  const s2 = (value.stage2 && typeof value.stage2 === 'object')
    ? value.stage2
    : (value.stage2_speech_dry_run && typeof value.stage2_speech_dry_run === 'object' ? value.stage2_speech_dry_run : null);
  const s3 = (value.stage3 && typeof value.stage3 === 'object')
    ? value.stage3
    : (value.stage3_vision_qa && typeof value.stage3_vision_qa === 'object' ? value.stage3_vision_qa : null);
  const stagesCompleted = Array.isArray(value.stagesCompleted)
    ? value.stagesCompleted.slice(0, 10).map((s) => String(s).slice(0, 80))
    : undefined;
  const incompleteStages = Array.isArray(value.incompleteStages) && value.incompleteStages.length
    ? value.incompleteStages.slice(0, 10).map((s) => String(s).slice(0, 80))
    : undefined;
  return {
    schema: trimStr(value.schema, 80) || 'alloflow.comprehensive_qa.v1',
    advisoryOnly: true,
    complianceClaim: false,
    overallStatus: trimStr(value.overallStatus || value.status, 40) || 'review',
    ...(stagesCompleted ? { stagesCompleted } : {}),
    ...(incompleteStages ? { incompleteStages } : {}),
    ...(typeof value.visionQaRan === 'boolean' ? { visionQaRan: value.visionQaRan } : {}),
    ...(trimStr(value.visionQaReason, 160) ? { visionQaReason: trimStr(value.visionQaReason, 160) } : {}),
    ...(s1 ? {
      stage1: {
        overallStatus: trimStr(s1.overallStatus || s1.status, 40) || 'review',
        failCount: boundedEvidenceCount(s1.failCount !== undefined ? s1.failCount : s1.needsFixCount) ?? 0,
        warnCount: boundedEvidenceCount(s1.warnCount !== undefined ? s1.warnCount : s1.reviewCount) ?? 0,
        pillars: s1.pillars && typeof s1.pillars === 'object' && !Array.isArray(s1.pillars)
          ? Object.fromEntries(
            Object.entries(s1.pillars)
              .filter(([k]) => !FORBIDDEN_METRIC_KEYS.has(k))
              .slice(0, 8)
              .map(([k, p]) => [
                String(k).slice(0, 48),
                p && typeof p === 'object' && !Array.isArray(p)
                  ? {
                    ...(trimStr(p.pillar, 48) ? { pillar: trimStr(p.pillar, 48) } : {}),
                    status: trimStr(p.status, 32) || 'review',
                    metrics: sanitizeFlatMetricMap(p.metrics),
                    findings: safeFindings(p.findings),
                  }
                  : null,
              ]),
          )
          : undefined,
      },
    } : {}),
    ...(mh ? {
      pdfMatterhornAudit: {
        ...(typeof mh.ok === 'boolean' ? { ok: mh.ok } : {}),
        ...(trimStr(mh.status, 40) ? { status: trimStr(mh.status, 40) } : {}),
        ...(boundedEvidenceCount(mh.failedChecks) !== null ? { failedChecks: boundedEvidenceCount(mh.failedChecks) } : {}),
        ...(boundedEvidenceCount(mh.passedChecks) !== null ? { passedChecks: boundedEvidenceCount(mh.passedChecks) } : {}),
        ...(boundedEvidenceCount(mh.totalChecks) !== null ? { totalChecks: boundedEvidenceCount(mh.totalChecks) } : {}),
        ...(trimStr(mh.error, 240) ? { error: trimStr(mh.error, 240) } : {}),
        ...(Array.isArray(mh.checkpoints) ? {
          failedCheckpoints: mh.checkpoints
            .filter((c) => c && typeof c === 'object' && c.passed === false)
            .slice(0, 25)
            .map((c) => ({
              id: trimStr(c.id || c.code, 64) || '',
              detail: trimStr(c.detail || c.message || c.title, 240) || '',
            })),
        } : {}),
        ...(Array.isArray(mh.findings) ? { findings: safeFindings(mh.findings) } : {}),
      },
    } : {}),
    ...(s2 ? {
      stage2: {
        ran: Boolean(s2.ran),
        status: trimStr(s2.status, 40) || (s2.ran ? 'completed' : 'skipped'),
        ...(trimStr(s2.reason, 240) ? { reason: trimStr(s2.reason, 240) } : {}),
        ...(boundedEvidenceCount(s2.failCount) !== null ? { failCount: boundedEvidenceCount(s2.failCount) } : {}),
        ...(boundedEvidenceCount(s2.warnCount) !== null ? { warnCount: boundedEvidenceCount(s2.warnCount) } : {}),
        ...(boundedEvidenceCount(s2.issueCount) !== null ? { issueCount: boundedEvidenceCount(s2.issueCount) } : {}),
        ...(typeof s2.findingsTruncated === 'boolean' ? { findingsTruncated: s2.findingsTruncated } : {}),
        ...(s2.summary && typeof s2.summary === 'object' && !Array.isArray(s2.summary) ? { summary: sanitizeFlatMetricMap(s2.summary) } : {}),
        ...(s2.layoutSummary && typeof s2.layoutSummary === 'object' && !Array.isArray(s2.layoutSummary) ? { layoutSummary: sanitizeFlatMetricMap(s2.layoutSummary) } : {}),
        findings: safeFindings(s2.findings || s2.issues),
      },
    } : {}),
    ...(s3 ? {
      stage3: {
        ran: Boolean(s3.ran !== undefined ? s3.ran : s3.visionQaRan),
        status: trimStr(s3.status, 40) || ((s3.ran || s3.visionQaRan) ? 'completed' : 'skipped'),
        ...(trimStr(s3.reason || s3.note, 300) ? { reason: trimStr(s3.reason || s3.note, 300) } : {}),
        ...(boundedEvidenceCount(s3.pagesInspected) !== null ? { pagesInspected: boundedEvidenceCount(s3.pagesInspected) } : {}),
        ...(boundedEvidenceCount(s3.totalPdfPages) !== null ? { totalPdfPages: boundedEvidenceCount(s3.totalPdfPages) } : {}),
        ...(trimStr(s3.samplingStrategy, 64) ? { samplingStrategy: trimStr(s3.samplingStrategy, 64) } : {}),
        ...(Array.isArray(s3.findings) ? { findings: safeFindings(s3.findings) } : {}),
      },
    } : {}),
    ...(trimStr(value.honestyScope, 400) ? { honestyScope: trimStr(value.honestyScope, 400) } : {}),
  };
}

function safeAutoMessyPdfAudit(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const trimStr = (v, max = 240) => (typeof v === 'string' ? v.slice(0, max) : null);
  return {
    advisoryOnly: true,
    complianceClaim: false,
    rescue: value.rescue && typeof value.rescue === 'object' ? {
      gateStatus: trimStr(value.rescue.gateStatus, 60),
      deKernReplacements: boundedEvidenceCount(value.rescue.deKernReplacements) ?? 0,
      tableRescued: Boolean(value.rescue.tableRescued),
    } : null,
    heuristics: value.heuristics && typeof value.heuristics === 'object' ? {
      status: trimStr(value.heuristics.status, 60),
      flags: Array.isArray(value.heuristics.flags) ? value.heuristics.flags.slice(0, 20).map((f) => String(f).slice(0, 120)) : [],
    } : null,
    ocrRoute: value.ocrRoute && typeof value.ocrRoute === 'object' ? {
      route: trimStr(value.ocrRoute.route, 80),
      status: trimStr(value.ocrRoute.status, 60),
      reason: trimStr(value.ocrRoute.reason, 240),
    } : null,
    hotspots: value.hotspots && typeof value.hotspots === 'object' ? {
      totalHotspots: boundedEvidenceCount(value.hotspots.totalHotspots) ?? 0,
      reviewTier: trimStr(value.hotspots.reviewTier, 60),
      estimatedReviewMinutes: Number.isFinite(Number(value.hotspots.estimatedReviewMinutes)) ? Number(value.hotspots.estimatedReviewMinutes) : null,
      counts: value.hotspots.counts && typeof value.hotspots.counts === 'object' && !Array.isArray(value.hotspots.counts)
        ? sanitizeFlatMetricMap(value.hotspots.counts, { maxKeys: 32, maxStrLen: 80, maxDepth: 1 })
        : undefined,
    } : null,
  };
}

function createEvidenceSanitizers({
  distributionLevels,
  verificationStates,
  taggedPdfDeliveryCodes,
  taggedPdfExportModes,
}) {
  function safeDistributionVerdict(value) {
    if (
      !value
      || typeof value !== 'object'
      || Array.isArray(value)
      || !distributionLevels.has(value.level)
      || !Array.isArray(value.review)
      || !Array.isArray(value.cautions)
      || value.review.length > 1000000
      || value.cautions.length > 1000000
    ) return null;
    return {
      level: value.level,
      reviewCount: value.review.length,
      cautionCount: value.cautions.length,
    };
  }

  function safeVerificationState(value) {
    return verificationStates.has(value) ? value : null;
  }

  function safeTaggedPdfDelivery(value) {
    if (
      !value
      || typeof value !== 'object'
      || Array.isArray(value)
      || typeof value.ok !== 'boolean'
      || !taggedPdfDeliveryCodes.has(value.code)
    ) return null;
    return { ok: value.ok, code: value.code };
  }

  function safeTaggedPdfExportMode(value) {
    return taggedPdfExportModes.has(value) ? value : null;
  }

  return {
    boundedEvidenceCount,
    safeEvidenceBoolean,
    safeVerdictReasons,
    safeDistributionVerdict,
    safeVerificationState,
    safeTaggedPdfDelivery,
    safeTaggedPdfExportMode,
    safeTaggedPdfReadingNotes,
    safeAuditCoverage,
    safeComprehensiveQa,
    safeAutoMessyPdfAudit,
  };
}

module.exports = {
  boundedEvidenceCount,
  safeEvidenceBoolean,
  safeVerdictReasons,
  safeTaggedPdfReadingNotes,
  safeAuditCoverage,
  sanitizeFlatMetricMap,
  safeComprehensiveQa,
  safeAutoMessyPdfAudit,
  createEvidenceSanitizers,
};
