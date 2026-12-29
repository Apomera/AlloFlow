'use strict';

/**
 * Pure, zero-egress standards & compliance export formatters for AlloFlow MCP.
 * Converts QA / validation results into machine-readable W3C EARL 1.0 JSON-LD,
 * OASIS SARIF 2.1.0 (GitHub Code Scanning / CI), GSA OpenACR v1 draft JSON, and
 * normalized `alloflow.doc_validation.v1` summaries.
 *
 * Honesty contract: Every export explicitly labels automated findings as advisory
 * pre-screens requiring human assistive-technology testing and never claims legal
 * WCAG, Section 508, or ADA Title II certification.
 */

const CONNECTOR_VERSION = (() => {
  try { return require('./connector_version.cjs'); } catch (_) { return '0.0.0'; }
})();

const ADVISORY_DISCLAIMER = 'Automated pre-screen generated on-device by AlloFlow MCP. Advisory only — does not certify legal WCAG, Section 508, EN 301 549, PDF/UA, or ADA Title II conformance. Human assistive-technology review is required.';

function normalizeWtpdfAudits(qaResult) {
  const qa = qaResult && typeof qaResult === 'object' ? qaResult : {};
  const raw = qa.wtpdfAudit;
  const items = Array.isArray(raw) ? raw : (raw && typeof raw === 'object' ? [raw] : []);
  const out = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const profile = String(item.profile || '').trim().toLowerCase();
    if (profile !== 'wt1a' && profile !== 'wt1r') continue;
    const standardLabel = profile === 'wt1r'
      ? 'WTPDF 1.0 Reuse (wt1r)'
      : 'WTPDF 1.0 Accessibility (wt1a)';
    const numOrNull = (v) => (Number.isSafeInteger(v) && v >= 0 ? v : null);
    const failedChecks = numOrNull(item.failedChecks);
    const passedChecks = numOrNull(item.passedChecks);
    const failedRules = numOrNull(item.failedRules !== undefined ? item.failedRules : item.failedRuleCount);
    const passedRules = numOrNull(item.passedRules !== undefined ? item.passedRules : item.passedRuleCount);
    const hasFailure = item.compliant === false
      || item.status === 'noncompliant'
      || (failedChecks !== null && failedChecks > 0)
      || (failedRules !== null && failedRules > 0);
    const hasPass = !hasFailure && (item.compliant === true || item.status === 'compliant');
    const status = hasFailure ? 'failed' : (hasPass ? 'passed' : 'unknown');
    const countsText = (failedRules !== null || failedChecks !== null || passedChecks !== null)
      ? `${failedRules !== null ? failedRules : '?'} failed rule(s), ${failedChecks !== null ? failedChecks : '?'} failed check(s)${passedChecks !== null ? `, ${passedChecks} passed check(s)` : ''}`
      : 'check counts unavailable';
    const description = `${standardLabel} (distinct from ISO 14289 PDF/UA): ${countsText}.`;
    out.push({ profile, standardLabel, status, failedChecks, passedChecks, failedRules, passedRules, description });
  }
  return out;
}

function collectNormalizedFindings(qaResult) {
  const qa = qaResult && typeof qaResult === 'object' ? qaResult : {};
  const findings = [];
  const push = (stage, item, fallbackSeverity) => {
    if (!item || typeof item !== 'object') return;
    const rawSev = String(item.severity || fallbackSeverity || 'info').toLowerCase();
    const severity = (rawSev === 'fail' || rawSev === 'error' || rawSev === 'high' || rawSev === 'critical' || rawSev === 'serious')
      ? 'error'
      : ((rawSev === 'warn' || rawSev === 'warning' || rawSev === 'medium' || rawSev === 'moderate') ? 'warning' : 'note');
    findings.push({
      stage,
      ruleId: String(item.code || item.id || item.ruleId || `${stage}.finding`).slice(0, 120),
      severity,
      message: String(item.detail || item.message || item.name || item.description || item.code || 'Accessibility finding').slice(0, 600),
      ...(item.location ? { location: String(item.location).slice(0, 200) } : {}),
    });
  };

  // Stage 1 pillars (4-pillar deterministic pre-screen)
  const s1 = qa.stage1 && typeof qa.stage1 === 'object' ? qa.stage1 : (Array.isArray(qa.pillars) ? qa : null);
  if (s1) {
    const pillars = Array.isArray(s1.pillars) ? s1.pillars : Object.values(s1.pillars || {});
    for (const p of pillars) {
      if (!p || !Array.isArray(p.findings)) continue;
      for (const f of p.findings) push(`stage1.${p.pillar || 'pillar'}`, f, 'warn');
    }
  }

  // Stage 1B Matterhorn tag-tree checkpoints (only failed checkpoints emit error findings)
  const mh = qa.pdfMatterhornAudit;
  if (mh && Array.isArray(mh.checkpoints)) {
    for (const cp of mh.checkpoints) {
      if (cp && cp.pass === false) {
        push('stage1b.matterhorn', { code: `matterhorn.${cp.id}`, severity: 'error', detail: `${cp.name}: ${cp.detail}` });
      }
    }
  }

  // Stage 1C WTPDF 1.0 Accessibility (wt1a) / Reuse (wt1r) checks — distinct from ISO 14289 PDF/UA.
  for (const w of normalizeWtpdfAudits(qa)) {
    if (w.status === 'failed') {
      push('stage1c.wtpdf', { code: `wtpdf.${w.profile}`, severity: 'error', detail: w.description });
    }
  }

  // Stage 2 AXTree & speech dry-run
  if (qa.stage2 && qa.stage2.ran && Array.isArray(qa.stage2.findings)) {
    for (const f of qa.stage2.findings) push('stage2.axtree_speech', f, 'warn');
  }

  // Stage 3 Vision QA
  if (qa.stage3 && qa.stage3.ran && Array.isArray(qa.stage3.findings)) {
    for (const f of qa.stage3.findings) push('stage3.vision_qa', f, 'warn');
  }

  return findings;
}

/**
 * Build a W3C EARL 1.0 JSON-LD report representing automated checkpoints and overall outcome.
 */
function buildEarlJsonLdReport(qaResult, metadata = {}) {
  const qa = qaResult && typeof qaResult === 'object' ? qaResult : {};
  const meta = metadata && typeof metadata === 'object' ? metadata : {};
  const subjectUri = String(meta.documentUri || meta.artifactPath || 'urn:alloflow:document');
  const testedAt = String(meta.timestamp || new Date().toISOString());
  const assertorId = 'https://apomera.github.io/AlloFlow/#mcp-connector';
  const assertions = [];

  const encUri = (v) => encodeURIComponent(String(v || ''));
  const mh = qa.pdfMatterhornAudit;
  if (mh && Array.isArray(mh.checkpoints)) {
    for (const cp of mh.checkpoints) {
      const outcome = cp.pass === true ? 'earl:passed' : (cp.pass === false ? 'earl:failed' : 'earl:cantTell');
      assertions.push({
        '@type': 'earl:Assertion',
        'earl:assertedBy': assertorId,
        'earl:subject': subjectUri,
        'earl:mode': 'earl:automatic',
        'earl:test': {
          '@id': `urn:alloflow:matterhorn:${encUri(cp.id)}`,
          'dct:title': String(cp.name || cp.id),
        },
        'earl:result': {
          '@type': 'earl:TestResult',
          'earl:outcome': outcome,
          'dct:date': testedAt,
          'dct:description': String(cp.detail || ''),
        },
      });
    }
  }

  for (const w of normalizeWtpdfAudits(qa)) {
    const outcome = w.status === 'passed' ? 'earl:passed' : (w.status === 'failed' ? 'earl:failed' : 'earl:cantTell');
    assertions.push({
      '@type': 'earl:Assertion',
      'earl:assertedBy': assertorId,
      'earl:subject': subjectUri,
      'earl:mode': 'earl:automatic',
      'earl:test': {
        '@id': `urn:alloflow:wtpdf:${encUri(w.profile)}`,
        'dct:title': w.standardLabel,
      },
      'earl:result': {
        '@type': 'earl:TestResult',
        'earl:outcome': outcome,
        'dct:date': testedAt,
        'dct:description': w.description,
      },
    });
  }

  const findings = collectNormalizedFindings(qa);
  for (const f of findings) {
    if (f.stage === 'stage1b.matterhorn' || f.stage === 'stage1c.wtpdf') continue; // already represented above
    assertions.push({
      '@type': 'earl:Assertion',
      'earl:assertedBy': assertorId,
      'earl:subject': subjectUri,
      'earl:mode': 'earl:automatic',
      'earl:test': {
        '@id': `urn:alloflow:rule:${encUri(f.ruleId)}`,
        'dct:title': f.ruleId,
      },
      'earl:result': {
        '@type': 'earl:TestResult',
        'earl:outcome': f.severity === 'error' ? 'earl:failed' : 'earl:cantTell',
        'dct:date': testedAt,
        'dct:description': f.message,
      },
    });
  }

  // Always include a conservative human-review assertion so consumers never mistake automated pass for certification.
  assertions.push({
    '@type': 'earl:Assertion',
    'earl:assertedBy': assertorId,
    'earl:subject': subjectUri,
    'earl:mode': 'earl:manual',
    'earl:test': {
      '@id': 'urn:alloflow:manual:assistive_technology_review',
      'dct:title': 'Human Assistive-Technology & Conformance Review',
    },
    'earl:result': {
      '@type': 'earl:TestResult',
      'earl:outcome': 'earl:untested',
      'dct:date': testedAt,
      'dct:description': ADVISORY_DISCLAIMER,
    },
  });

  const hasFail = assertions.some((a) => a['earl:result']['earl:outcome'] === 'earl:failed');
  return {
    '@context': {
      earl: 'http://www.w3.org/ns/earl#',
      dct: 'http://purl.org/dc/terms/',
      foaf: 'http://xmlns.com/foaf/0.1/',
    },
    '@type': 'earl:Report',
    'dct:title': String(meta.title || 'AlloFlow Automated Accessibility Pre-Screen Report'),
    'dct:created': testedAt,
    'dct:description': ADVISORY_DISCLAIMER,
    'earl:assertor': {
      '@id': assertorId,
      '@type': 'earl:Software',
      'dct:title': 'AlloFlow Document Accessibility MCP',
      'dct:hasVersion': String(meta.version || CONNECTOR_VERSION),
    },
    'earl:result': {
      '@type': 'earl:TestResult',
      'earl:outcome': hasFail ? 'earl:failed' : 'earl:cantTell',
      'dct:description': hasFail
        ? 'Automated checks detected one or more failures requiring remediation.'
        : 'Automated checks alone cannot establish full conformance; human AT review remains required.',
    },
    assertions,
  };
}

/**
 * Build an OASIS SARIF 2.1.0 report suitable for CI gates and GitHub Code Scanning.
 */
function buildSarifReport(qaResult, metadata = {}) {
  const qa = qaResult && typeof qaResult === 'object' ? qaResult : {};
  const meta = metadata && typeof metadata === 'object' ? metadata : {};
  const artifactUri = String(meta.artifactUri || meta.documentUri || 'document.html');
  const findings = collectNormalizedFindings(qa);
  const rulesMap = new Map();
  for (const f of findings) {
    if (!rulesMap.has(f.ruleId)) {
      rulesMap.set(f.ruleId, {
        id: f.ruleId,
        name: f.ruleId.replace(/[^a-zA-Z0-9]+/g, ' ').trim() || f.ruleId,
        shortDescription: { text: f.message.slice(0, 140) },
        defaultConfiguration: { level: f.severity },
        properties: { tags: ['accessibility', f.stage] },
      });
    }
  }
  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [{
      tool: {
        driver: {
          name: 'AlloFlow Document Accessibility MCP',
          version: String(meta.version || CONNECTOR_VERSION),
          informationUri: 'https://apomera.github.io/AlloFlow/',
          rules: Array.from(rulesMap.values()),
        },
      },
      properties: {
        disclaimer: ADVISORY_DISCLAIMER,
        overallStatus: String(qa.overallStatus || 'unknown'),
        incompleteStages: Array.isArray(qa.incompleteStages) ? qa.incompleteStages : [],
      },
      results: findings.map((f) => ({
        ruleId: f.ruleId,
        level: f.severity,
        message: { text: f.message },
        locations: [{
          physicalLocation: {
            artifactLocation: { uri: artifactUri },
          },
          ...(f.location ? { logicalLocations: [{ name: f.location }] } : {}),
        }],
        properties: {
          stage: f.stage,
          ...(f.location ? { location: f.location } : {}),
        },
      })),
    }],
  };
}

/**
 * Build a conservative GSA OpenACR v1 JSON draft. Never claims "supports" automatically —
 * clean automated checks emit "not-evaluated" / advisory remarks pending human AT sign-off,
 * while concrete automated failures map honestly to "does-not-support" or "partially-supports".
 */
function buildOpenAcrDraft(qaResult, metadata = {}) {
  const qa = qaResult && typeof qaResult === 'object' ? qaResult : {};
  const meta = metadata && typeof metadata === 'object' ? metadata : {};
  const findings = collectNormalizedFindings(qa);
  const byCode = (re) => findings.filter((f) => re.test(f.ruleId));

  const mapCriteria = (id, handle, level, re) => {
    const matched = byCode(re);
    const hasErr = matched.some((f) => f.severity === 'error');
    const hasWarn = matched.some((f) => f.severity === 'warning');
    const adherence = hasErr ? 'does-not-support' : (hasWarn ? 'partially-supports' : 'not-evaluated');
    const remarks = hasErr || hasWarn
      ? `Automated pre-screen flagged ${matched.length} item(s): ${matched.slice(0, 3).map((m) => m.message).join(' | ')}`
      : 'No automated failure detected by AlloFlow pre-screen; manual assistive-technology verification required before claiming Supports.';
    return {
      id,
      handle,
      level,
      components: [{
        name: 'web',
        adherence: { level: adherence, notes: remarks },
      }],
    };
  };

  return {
    schema: 'alloflow.openacr_draft.v1',
    title: String(meta.title || 'Draft Accessibility Conformance Report (Automated Pre-Screen Only)'),
    status: 'draft',
    version: String(meta.version || CONNECTOR_VERSION),
    date: String(meta.timestamp || new Date().toISOString()),
    product: {
      name: String(meta.productName || meta.title || 'Remediated Document'),
      version: String(meta.productVersion || '1.0'),
      description: ADVISORY_DISCLAIMER,
    },
    notes: ADVISORY_DISCLAIMER,
    catalog: {
      name: 'Revised Section 508 / WCAG 2.2 AA (Draft Mapping)',
      criteria: [
        mapCriteria('1.1.1', 'Non-text Content', 'A', /alt|figure|13-001|image/i),
        mapCriteria('1.3.1', 'Info and Relationships', 'A', /heading|table|list|14-001|15-003|16-001|01-005|01-006|dangling-label|missing-main-landmark|math[-_]?parse[-_]?error|temml[-_]?error|katex[-_]?error|merror/i),
        mapCriteria('1.3.2', 'Meaningful Sequence', 'A', /reading|multicolumn|order/i),
        mapCriteria('1.4.3', 'Contrast (Minimum)', 'AA', /contrast|color-contrast|low-inline-color-contrast|computed-color-contrast/i),
        mapCriteria('1.4.4', 'Resize Text', 'AA', /resize[-_]?text|viewport[-_]?zoom|user[-_]?scalable|maximum[-_]?scale/i),
        mapCriteria('1.4.10', 'Reflow', 'AA', /reflow|overflow-320px|horizontal-overflow/i),
        mapCriteria('1.4.12', 'Text Spacing', 'AA', /text[-_]?spacing|line[-_]?height|letter[-_]?spacing/i),
        mapCriteria('2.1.1', 'Keyboard', 'A', /09-004|tab[-_ ]?order|keyboard|nested-interactive/i),
        mapCriteria('2.4.1', 'Bypass Blocks', 'A', /skip-link|broken-internal-anchor|missing-main-landmark|unlabelled-duplicate-nav|unlabeled-multiple-nav/i),
        mapCriteria('2.4.2', 'Page Titled', 'A', /07-001|title/i),
        mapCriteria('2.4.3', 'Focus Order', 'A', /09-004|tab[-_ ]?order|focus[-_ ]?order/i),
        mapCriteria('2.4.4', 'Link Purpose (In Context)', 'A', /link|url|13-004/i),
        mapCriteria('2.4.5', 'Multiple Ways', 'AA', /outline|bookmark|pdf2-outlines|toc/i),
        mapCriteria('2.5.8', 'Target Size (Minimum)', 'AA', /target-size|small-interactive-target/i),
        mapCriteria('3.1.1', 'Language of Page', 'A', /11-001|lang|rtl-lang-missing-dir/i),
        mapCriteria('3.1.2', 'Language of Parts', 'AA', /lang[-_]?of[-_]?parts|inline[-_]?lang|mixed[-_]?lang|invalid[-_]?lang/i),
        mapCriteria('3.3.2', 'Labels or Instructions', 'A', /label|placeholder[-_]?only|fieldset|legend|form[-_]?instruction|missing[-_]?label/i),
        mapCriteria('4.1.2', 'Name, Role, Value', 'A', /unlabeled|dangling-aria|nested-interactive|duplicate-dom-id|mathml-missing-accessible-fallback|widget-missing-tooltip/i),
      ],
    },
  };
}

/**
 * Normalize divergent `03_VALIDATION_SUMMARY.json` schemas from historical and current
 * review kits into a single stable `alloflow.doc_validation.v1` record without losing provenance.
 */
function normalizeValidationSummary(raw, meta = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
  const toNonNegInt = (v) => {
    if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? Math.trunc(v) : null;
    if (typeof v === 'string' && v.trim() !== '') {
      const n = Number(v.trim());
      return Number.isFinite(n) && n >= 0 ? Math.trunc(n) : null;
    }
    return null;
  };
  const firstInt = (...vals) => {
    for (const v of vals) {
      const n = toNonNegInt(v);
      if (n !== null) return n;
    }
    return null;
  };

  const ua2Block = obj(src.verapdfUa2) || obj(src.verapdfPdfUa2) || obj(src.ua2) || obj(src.verapdf?.ua2);
  const ua1Block = obj(src.verapdfUa1) || obj(src.ua1) || obj(src.verapdf?.ua1);
  const pdfUaBlock = obj(src.pdfUa) || obj(src.pdfua);
  const verificationObj = obj(src.verification);
  const compQaObj = obj(src.comprehensiveQa);
  const remObj = obj(src.remediated);
  const remVera = obj(remObj?.verapdf) || obj(remObj?.veraPdf);
  const afterObj = obj(src.after);
  const afterVera = obj(afterObj?.veraPdf) || obj(afterObj?.verapdf);
  const baseObj = obj(src.baseline);
  const baseVera = obj(baseObj?.veraPdf) || obj(baseObj?.verapdf);
  const beforeObj = obj(src.before);
  const beforeVera = obj(beforeObj?.veraPdf) || obj(beforeObj?.verapdf);
  const veraObj = obj(src.verapdf);

  // Extract "after" primary stats across all historical review-kit schemas and canonical reports.
  const ua2After = obj(ua2Block?.after) || ua2Block;
  const ua1After = obj(ua1Block?.after) || ua1Block;
  const failedChecks = firstInt(
    ua2After?.failedChecks, ua2After?.failed,
    ua1After?.failedChecks, ua1After?.failed,
    pdfUaBlock?.failedChecks, pdfUaBlock?.failed,
    remVera?.failedChecks, remVera?.failed,
    remObj?.failedChecks, remObj?.failed,
    afterVera?.failedChecks, afterVera?.failed,
    afterObj?.failedChecks, afterObj?.failed,
    veraObj?.failedChecks, veraObj?.failed,
    src.rebuild_failed, src.afterFailed, src.failedChecks, src.verapdfFailed
  );
  const passedChecks = firstInt(
    ua2After?.passedChecks, ua2After?.passed,
    ua1After?.passedChecks, ua1After?.passed,
    pdfUaBlock?.passedChecks, pdfUaBlock?.passed,
    remVera?.passedChecks, remVera?.passed,
    remObj?.passedChecks, remObj?.passed,
    afterVera?.passedChecks, afterVera?.passed,
    afterObj?.passedChecks, afterObj?.passed,
    veraObj?.passedChecks, veraObj?.passed,
    src.rebuild_passed, src.afterPassed, src.passedChecks, src.verapdfPassed
  );
  const passedRules = firstInt(
    ua2After?.passedRules, ua1After?.passedRules,
    pdfUaBlock?.passedRules, pdfUaBlock?.passedRuleCount,
    remVera?.passedRules, remObj?.passedRules,
    afterVera?.passedRules, afterObj?.passedRules,
    veraObj?.passedRules
  );
  const failedRules = firstInt(
    ua2After?.failedRules, ua1After?.failedRules,
    pdfUaBlock?.failedRules, pdfUaBlock?.failedRuleCount,
    remVera?.failedRules, remObj?.failedRules,
    afterVera?.failedRules, afterObj?.failedRules,
    veraObj?.failedRules
  );

  // Extract "before" baseline failed checks across all shapes.
  const ua2Before = obj(ua2Block?.before);
  const ua1Before = obj(ua1Block?.before);
  const beforeFailed = firstInt(
    ua2Before?.failedChecks, ua2Before?.failed,
    ua1Before?.failedChecks, ua1Before?.failed,
    baseVera?.failedChecks, baseVera?.failed,
    baseObj?.failedChecks, baseObj?.failed,
    beforeVera?.failedChecks, beforeVera?.failed,
    beforeObj?.failedChecks, beforeObj?.failed,
    src.baseline_failed, src.beforeFailed, src.baselineFailed, src.origFailedChecks
  );

  const explicitProfile = String(src.profile || src.pdfUaProfile || pdfUaBlock?.profile || '');
  const totalRules = (passedRules !== null || failedRules !== null) ? ((passedRules || 0) + (failedRules || 0)) : null;
  const profile = (ua2Block || /ua-?2/i.test(explicitProfile) || afterObj?.pdfUaFinalization?.pdfuaPart === 2 || (totalRules !== null && totalRules >= 1000))
    ? 'PDF/UA-2'
    : ((ua1Block || /ua-?1/i.test(explicitProfile)) ? 'PDF/UA-1' : (explicitProfile || 'PDF/UA'));

  const axe = obj(src.axeCoreWcag22Aa)
    || obj(src.axeCoreWcag22AA)
    || obj(src.axeCoreWcag22Aa320px)
    || obj(src.axeCore)
    || obj(src.axeDesktop)
    || obj(verificationObj?.axe)
    || obj(remObj?.axe)
    || obj(afterObj?.axe)
    || obj(src.axe)
    || obj(src.wcag);
  const axeViolations = firstInt(
    axe?.violations, axe?.violationCount, axe?.totalViolations,
    axe?.desktop?.violations, src.axeViolations
  );
  const axe320Obj = obj(axe?.mobile320)
    || obj(axe?.mobile)
    || obj(src.axeCoreWcag22Aa320px)
    || obj(src.axeMobile320)
    || obj(src.axe320)
    || obj(verificationObj?.axe320)
    || obj(verificationObj?.axeMobile320);
  const axeMobileViolations = firstInt(
    axe320Obj?.violations, axe320Obj?.violationCount, axe320Obj?.totalViolations,
    src.mobile320?.axeViolations, src.axeMobileViolations
  );
  const reflowObj = obj(src.mobile320) || obj(src.reflow320) || obj(verificationObj?.reflow320);
  const reflow320Overflow = Boolean(
    reflowObj && (reflowObj.overflow === true || reflowObj.hasHorizontalOverflow === true || reflowObj.pass === false)
  );
  const eqObj = obj(verificationObj?.equalAccess) || obj(src.equalAccess);
  const equalAccessViolations = firstInt(
    eqObj?.failViolations, eqObj?.violations, eqObj?.totalViolations
  );
  const s1FailCount = firstInt(compQaObj?.stage1?.failCount);
  const s2FailCount = compQaObj?.stage2?.ran ? firstInt(compQaObj?.stage2?.failCount) : null;
  const s3FailCount = compQaObj?.stage3?.ran ? firstInt(compQaObj?.stage3?.failCount) : null;
  const incompleteStages = Array.isArray(compQaObj?.incompleteStages)
    ? compQaObj.incompleteStages
    : (Array.isArray(src.incompleteStages) ? src.incompleteStages : []);
  const aiStatus = String(src.aiReview?.status || src.aiSemanticReview || src.semanticReviewStatus || (src.semanticAuditComplete === true ? 'complete' : 'unknown'));
  const humanReviewed = src.humanReviewed === true || src.signoff?.signed === true;
  const rawSchema = String(src.schema || src.format || 'legacy-unversioned');
  const verificationIncomplete = failedChecks === null || passedChecks === null || axeViolations === null || incompleteStages.length > 0;
  const mobileAxeOk = (axeMobileViolations === null || axeMobileViolations === 0) && !reflow320Overflow;
  const equalAccessOk = equalAccessViolations === null || equalAccessViolations === 0;
  const compQaOk = (s1FailCount === null || s1FailCount === 0)
    && (s2FailCount === null || s2FailCount === 0)
    && (s3FailCount === null || s3FailCount === 0)
    && incompleteStages.length === 0;

  return {
    schema: 'alloflow.doc_validation.v1',
    id: meta.id ? String(meta.id) : (src.id ? String(src.id) : null),
    rawSchema,
    profile,
    before: {
      failedChecks: beforeFailed,
    },
    after: {
      failedChecks,
      passedChecks,
      axeViolations,
      ...(axeMobileViolations !== null ? { axeMobileViolations } : {}),
      ...(reflow320Overflow ? { reflow320Overflow: true } : {}),
      ...(equalAccessViolations !== null ? { equalAccessViolations } : {}),
    },
    ...(compQaObj ? {
      comprehensiveQa: {
        stage1FailCount: s1FailCount,
        stage2Ran: Boolean(compQaObj?.stage2?.ran),
        stage2FailCount: s2FailCount,
        ...(compQaObj?.stage3 ? { stage3Ran: Boolean(compQaObj.stage3.ran), stage3FailCount: s3FailCount } : {}),
        ...(incompleteStages.length ? { incompleteStages } : {}),
      },
    } : {}),
    aiReviewStatus: aiStatus,
    humanReviewed,
    humanReviewRequired: true,
    verificationIncomplete,
    verified: failedChecks === 0 && passedChecks !== null && passedChecks > 0 && axeViolations === 0 && mobileAxeOk && equalAccessOk && compQaOk,
    disclaimer: ADVISORY_DISCLAIMER,
  };
}

module.exports = {
  ADVISORY_DISCLAIMER,
  normalizeWtpdfAudits,
  collectNormalizedFindings,
  buildEarlJsonLdReport,
  buildSarifReport,
  buildOpenAcrDraft,
  normalizeValidationSummary,
};
