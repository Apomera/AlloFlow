(function(){"use strict";
if(window.AlloModules&&window.AlloModules.VerificationPolicyModule){console.log("[CDN] VerificationPolicyModule already loaded, skipping"); return;}
// verification_policy_source.jsx - compatibility facade for shared remediation policy.
// AccessibilityEvidence owns the canonical implementation; this module preserves
// the historical VerificationPolicy API and its offline fallback.

function _alloDeriveVerificationState(input) {
  var _sharedEvidence = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.AccessibilityEvidence;
  if (_sharedEvidence && typeof _sharedEvidence.deriveVerificationState === 'function') {
    return _sharedEvidence.deriveVerificationState((input && typeof input === 'object') ? input : {});
  }
  input = (input && typeof input === 'object') ? input : {};
  var _stripCtl = function (v) {
    if (v == null || typeof v === 'symbol') return '';
    try { return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ''); } catch (_) { return ''; }
  };
  var rawEv = input.evidence && typeof input.evidence === 'object' ? input.evidence : null;
  var ai = input.ai || input.verificationAudit || (rawEv && (rawEv.ai || rawEv.verificationAudit)) || null;
  var axe = input.axe || input.axeAudit || (rawEv && (rawEv.axe || rawEv.axeAudit)) || null;
  var ea = input.equalAccess || input.secondEngineAudit || (rawEv && (rawEv.equalAccess || rawEv.secondEngineAudit)) || null;
  var reasons = [];
  var _finite = function (v) { return typeof v === 'number' && Number.isFinite(v); };
  var _count = function (v) { return _finite(v) ? Math.max(0, Math.floor(v)) : null; };
  var extraReasons = Array.isArray(input.extraReasons)
    ? input.extraReasons.slice(0, 50)
    : (input.extraReasons == null || input.extraReasons === '' ? [] : [input.extraReasons]);
  var _reasonText = extraReasons.map(function (reason) {
    return _stripCtl(reason).trim().slice(0, 400);
  }).filter(Boolean);
  // Static source checks can completely execute while still excluding runtime
  // scripts, external CSS, responsive states, and interaction behavior. Accept
  // an explicit scope for new callers and recognize the existing caveat text so
  // older callers fail closed without a lock-step deployment.
  var staticSourceScope = input.staticSourceScope === true
    || input.verificationScope === 'static-source'
    || input.scope === 'static-source'
    || _reasonText.some(function (reason) {
      return /static(?:[\s-]+html\/?)?[\s-]*source(?:[\s-]+audit)?|excludes live scripts|interaction behavior/i.test(reason);
    });

  var aiStatus = 'unavailable';
  var aiNotExecuted = !!(ai && ai.executed === false);
  var aiIssues = !aiNotExecuted && Array.isArray(ai && ai.issues)
    ? ai.issues.filter(function (issue) { return issue != null && issue !== ''; })
    : null;
  var aiFindingCount = null;
  var aiReviewCount = 0;
  if (aiNotExecuted || !_finite(ai && ai.score)) {
    reasons.push('ai-unavailable');
  } else {
    aiFindingCount = aiIssues
      ? aiIssues.length
      : (_count(ai && ai.issueCount) !== null ? _count(ai && ai.issueCount) : _count(ai && ai.totalIssues));
    aiReviewCount = aiIssues
      ? aiIssues.filter(function (issue) { return !!(issue && issue.requiresManualReview === true); }).length
      : (_count(ai && ai.reviewCount) !== null ? _count(ai && ai.reviewCount) : (_count(ai && ai.needsReview) !== null ? _count(ai && ai.needsReview) : 0));
    if (aiReviewCount > 0) reasons.push('ai-manual-review:' + aiReviewCount);
    var _aiPartial = !!(input.aiIncomplete || input.aiVerificationIncomplete || ai._partialAudit || ai.partial || ai._scoreDegraded || ai.scoreDegraded || ai.synthesized);
    if (_aiPartial) {
      aiStatus = 'partial';
      if (input.aiIncomplete || input.aiVerificationIncomplete) reasons.push('ai-verification-incomplete');
      if (ai._partialAudit || ai.partial) reasons.push('ai-partial-audit');
      if (ai._scoreDegraded || ai.scoreDegraded) reasons.push('ai-score-degraded');
      if (ai.synthesized) reasons.push('ai-synthesized');
    } else if (aiFindingCount === null) {
      aiStatus = 'partial';
      reasons.push('ai-finding-count-unknown');
    } else if (aiReviewCount > 0) {
      aiStatus = 'complete-with-review';
    } else {
      aiStatus = 'complete';
    }
  }

  var axeStatus = 'unavailable';
  var axeReviewCount = 0;
  var axeFindingCount = null;
  if ((axe && axe.executed === false) || !_finite(axe && axe.score)) {
    reasons.push('axe-unavailable');
  } else {
    axeFindingCount = _count(axe && axe.totalViolations);
    var _axeIncomplete = _count(axe.totalIncomplete);
    if (axeFindingCount === null || _axeIncomplete === null) {
      axeStatus = 'partial';
      if (axeFindingCount === null) reasons.push('axe-violation-count-unknown');
      if (_axeIncomplete === null) reasons.push('axe-review-count-unknown');
      if ((_axeIncomplete || 0) > 0) {
        axeReviewCount = _axeIncomplete;
        reasons.push('axe-incomplete:' + _axeIncomplete);
      }
    } else if (_axeIncomplete > 0) {
      axeStatus = 'complete-with-review';
      axeReviewCount = _axeIncomplete;
      reasons.push('axe-incomplete:' + _axeIncomplete);
    } else {
      axeStatus = 'complete';
    }
  }

  var eaStatus = 'unavailable';
  var eaReviewCount = 0;
  var eaFindingCount = null;
  if ((ea && ea.executed === false) || !_finite(ea && ea.score)) {
    reasons.push('equal-access-unavailable');
  } else {
    eaFindingCount = _count(ea && ea.failViolations);
    var _eaPotential = _count(ea.potentialViolations);
    var _eaManual = _count(ea.manualViolations);
    var _eaAggregate = _count(ea.reviewFindingCount);
    var _eaReviewKnown = !((_eaPotential === null || _eaManual === null) && _eaAggregate === null);
    if (_eaReviewKnown) {
      eaReviewCount = _eaAggregate !== null ? Math.max(_eaAggregate, (_eaPotential || 0) + (_eaManual || 0)) : ((_eaPotential || 0) + (_eaManual || 0));
      if ((_eaPotential || 0) > 0) reasons.push('equal-access-potential:' + _eaPotential);
      if ((_eaManual || 0) > 0) reasons.push('equal-access-manual:' + _eaManual);
      if ((_eaPotential === null || _eaManual === null) && _eaAggregate > 0) reasons.push('equal-access-review-findings:' + _eaAggregate);
    }
    if (eaFindingCount === null || !_eaReviewKnown) {
      eaStatus = 'partial';
      if (eaFindingCount === null) reasons.push('equal-access-failure-count-unknown');
      if (!_eaReviewKnown) reasons.push('equal-access-review-count-unknown');
    } else if (eaReviewCount > 0) {
      eaStatus = 'complete-with-review';
    } else {
      eaStatus = 'complete';
    }
  }

  if ((aiFindingCount || 0) > 0) reasons.push('ai-confirmed-issues:' + aiFindingCount);
  if ((axeFindingCount || 0) > 0) reasons.push('axe-confirmed-violations:' + axeFindingCount);
  if ((eaFindingCount || 0) > 0) reasons.push('equal-access-confirmed-failures:' + eaFindingCount);
  _reasonText.forEach(function (reason) {
    reasons.push(reason);
  });
  if (input.languageReviewRequired) {
    var _langReason = _stripCtl(input.languageReviewReason).trim().slice(0, 400);
    reasons.push(_langReason || 'document-language-needs-review');
  }

  // B3 (2026-07-13): extraReasons are CONTEXT (e.g. the static-web scope caveat) —
  // they ride in `reasons` so "Why this status?" names them, but they no longer
  // count as review findings. Counting them made 'complete' unreachable for every
  // web audit (the ==='complete' success branches were dead code) and let a
  // zero-engines-ran result claim 'review-required' over 'unavailable'.
  // languageReviewRequired stays a genuine gate (a human confirms the language).
  var reviewCount = aiReviewCount + axeReviewCount + eaReviewCount + (input.languageReviewRequired ? 1 : 0);
  var allUnavailable = aiStatus === 'unavailable' && axeStatus === 'unavailable' && eaStatus === 'unavailable';
  var engineExecutionComplete = [aiStatus, axeStatus, eaStatus].every(function (status) {
    return status === 'complete' || status === 'complete-with-review';
  });
  var executionState = allUnavailable ? 'unavailable' : (engineExecutionComplete ? 'complete' : 'partial');
  var knownFindingCount = (aiFindingCount || 0) + (axeFindingCount || 0) + (eaFindingCount || 0);
  var hasKnownFailures = knownFindingCount > 0;
  var hasReviewEvidence = reviewCount > 0 || aiStatus === 'complete-with-review' || axeStatus === 'complete-with-review' || eaStatus === 'complete-with-review';
  var wcag22Layout = null;
  var rawWcag22 = (axeStatus !== 'unavailable' && axe && axe.wcag22LayoutChecks && typeof axe.wcag22LayoutChecks === 'object') ? axe.wcag22LayoutChecks : null;
  if (rawWcag22 && rawWcag22.skipped === false) {
    var reflowFailed = rawWcag22.reflow320 && rawWcag22.reflow320.passed === false;
    var spacingFailed = rawWcag22.textSpacing && rawWcag22.textSpacing.passed === false;
    var targetFailed = rawWcag22.targetSize && rawWcag22.targetSize.passed === false;
    var layoutFailureCount = (reflowFailed ? 1 : 0) + (spacingFailed ? 1 : 0) + (targetFailed ? 1 : 0);
    wcag22Layout = {
      reflow320Passed: !reflowFailed,
      textSpacingPassed: !spacingFailed,
      targetSizePassed: !targetFailed,
      failureCount: layoutFailureCount,
    };
    if (layoutFailureCount > 0) {
      if (reflowFailed) reasons.push('wcag22-reflow-320px-overflow');
      if (spacingFailed) reasons.push('wcag22-text-spacing-clipping');
      if (targetFailed) reasons.push('wcag22-target-size-undersized');
    }
  }
  var layoutChecksPassed = !wcag22Layout || wcag22Layout.failureCount === 0;
  // Execution coverage and outcome are deliberately separate. An engine can
  // finish successfully and report barriers; that is a complete execution, not
  // a fully verified success.
  var outcomeState = hasKnownFailures
    ? 'fail'
    : (hasReviewEvidence ? 'review-required' : (engineExecutionComplete ? (layoutChecksPassed ? 'pass' : 'pass-with-layout-caution') : 'unknown'));
  var testedScopeComplete = engineExecutionComplete && !hasKnownFailures && !hasReviewEvidence && layoutChecksPassed;
  var verificationState = allUnavailable
    ? 'unavailable'
    : (!engineExecutionComplete
      ? 'partial'
      : (hasKnownFailures || hasReviewEvidence
        ? 'review-required'
        : (staticSourceScope ? 'complete-for-tested-scope' : 'complete')));
  var coverage = {
    standard: 'WCAG 2.2 AA',
    ai: aiStatus,
    axe: axeStatus,
    equalAccess: eaStatus,
    pdfUaSelfCheck: typeof input.pdfUaSelfCheck === 'string' && input.pdfUaSelfCheck.trim() ? _stripCtl(input.pdfUaSelfCheck).trim().slice(0, 80) : 'not-run'
  };
  var scoreEvidence = {
    ai: aiStatus !== 'unavailable' && _finite(ai && ai.score) ? ai.score : null,
    axe: axeStatus !== 'unavailable' && _finite(axe && axe.score) ? axe.score : null,
    equalAccess: eaStatus !== 'unavailable' && _finite(ea && ea.score) ? ea.score : null
  };
  var knownFindings = {
    aiIssues: aiFindingCount,
    axeViolations: axeFindingCount,
    equalAccessFailures: eaFindingCount,
    total: knownFindingCount
  };
  var fullyVerifiedSuccess = verificationState === 'complete'
    && executionState === 'complete'
    && outcomeState === 'pass'
    && layoutChecksPassed;
  // Build the result in a var (rather than a two-space `return {`) because the
  // pipeline-integrity checker locates the factory export through that token.
  var result = {
    verificationCoverage: coverage,
    coverage: coverage,
    verificationState: verificationState,
    executionState: executionState,
    outcomeState: outcomeState,
    verificationScope: staticSourceScope ? 'static-source' : 'full-output',
    testedScopeComplete: testedScopeComplete,
    engineExecutionComplete: engineExecutionComplete,
    layoutChecksPassed: layoutChecksPassed,
    fullyVerifiedSuccess: fullyVerifiedSuccess,
    success: fullyVerifiedSuccess,
    afterScoreVerified: fullyVerifiedSuccess,
    requiresManualReview: !fullyVerifiedSuccess,
    reviewCount: reviewCount,
    knownFindingCount: knownFindingCount,
    knownFindings: knownFindings,
    scoreEvidence: scoreEvidence,
    reasons: reasons
  };
  if (wcag22Layout) result.wcag22Layout = wcag22Layout;
  return result;
}

function _alloFormatVerificationReason(reason) {
    let rawReason = '';
    if (reason != null && typeof reason !== 'symbol') {
      try { rawReason = String(reason); } catch (_) { rawReason = ''; }
    }
    const value = rawReason.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, 500);
    let match;
    if (!value) return '';
    if (value === 'ai-unavailable') return 'AI semantic verification was unavailable.';
    if (value === 'ai-verification-incomplete' || value === 'ai-partial-audit' || value === 'ai-score-degraded' || value === 'ai-synthesized') return 'AI semantic verification was incomplete.';
    match = value.match(/^ai-manual-review:(\d+)$/);
    if (match) return match[1] + ' AI semantic finding' + (Number(match[1]) === 1 ? ' needs' : 's need') + ' manual review.';
    if (value === 'axe-unavailable') return 'axe-core verification was unavailable.';
    if (value === 'axe-review-count-unknown') return 'axe-core returned findings with an unknown review count.';
    match = value.match(/^axe-incomplete:(\d+)$/);
    if (match) return match[1] + ' axe-core rule' + (Number(match[1]) === 1 ? ' needs' : 's need') + ' manual review.';
    if (value === 'equal-access-unavailable') return 'IBM Equal Access verification was unavailable.';
    if (value === 'equal-access-review-count-unknown') return 'IBM Equal Access returned findings with an unknown review count.';
    match = value.match(/^equal-access-(?:potential|manual|review-findings):(\d+)$/);
    if (match) return match[1] + ' IBM Equal Access item' + (Number(match[1]) === 1 ? ' needs' : 's need') + ' manual review.';
    if (value === 'document-language-needs-review') return 'The document language needs manual confirmation.';
    if (value === 'verification-html-binding-missing-or-stale') return 'The document changed after verification, or its saved verification binding could not be confirmed. Run verification again.';
    if (value === 'verification-html-binding-unavailable') return 'A cryptographic link to the verified document could not be created. Run verification again in a supported browser.';
    if (value === 'verification-html-binding-mismatch') return 'The saved verification evidence does not match this document. Run verification again.';
    if (value === 'ai-finding-count-unknown') return 'AI verification did not report a complete issue count.';
    match = value.match(/^ai-confirmed-issues:(\d+)$/);
    if (match) return match[1] + ' AI-confirmed accessibility issue' + (Number(match[1]) === 1 ? '' : 's') + ' remain.';
    if (value === 'axe-violation-count-unknown') return 'axe-core verification did not report a complete violation count.';
    match = value.match(/^axe-confirmed-violations:(\d+)$/);
    if (match) return match[1] + ' confirmed axe-core violation' + (Number(match[1]) === 1 ? '' : 's') + ' remain.';
    if (value === 'equal-access-failure-count-unknown') return 'IBM Equal Access did not report a complete failure count.';
    match = value.match(/^equal-access-confirmed-failures:(\d+)$/);
    if (match) return match[1] + ' confirmed IBM Equal Access failure' + (Number(match[1]) === 1 ? '' : 's') + ' remain.';
    if (value === 'secondary-action-requires-canonical-verification') return 'This edit needs a fresh three-engine verification before its score can be certified.';
    if (value === 'wcag22-reflow-320px-overflow') return 'Page overflows horizontally at 320px width (WCAG 1.4.10 Reflow).';
    if (value === 'wcag22-text-spacing-clipping') return 'Text is clipped when WCAG 1.4.12 text spacing overrides are applied.';
    if (value === 'wcag22-target-size-undersized') return 'One or more interactive controls are smaller than 24×24 CSS pixels (WCAG 2.5.8 Target Size).';
    if (/^[a-z0-9-]+(?::\d+)?$/i.test(value)) return 'Verification evidence needs manual review.';
    return value;
}

function _alloUnavailableVerificationState(reason) {
  var _sharedEvidence = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.AccessibilityEvidence;
  if (_sharedEvidence && typeof _sharedEvidence.unavailableVerificationState === 'function') {
    return _sharedEvidence.unavailableVerificationState(reason);
  }
  var _rawWhy = 'verification-policy-module-unavailable';
  if (reason != null && typeof reason !== 'symbol') {
    try { _rawWhy = String(reason) || _rawWhy; } catch (_) {}
  }
  var why = _rawWhy.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, 400) || 'verification-policy-module-unavailable';
  var coverage = {
    standard: 'WCAG 2.2 AA',
    ai: 'unavailable',
    axe: 'unavailable',
    equalAccess: 'unavailable',
    pdfUaSelfCheck: 'not-run'
  };
  return {
    verificationCoverage: coverage,
    coverage: coverage,
    verificationState: 'unavailable',
    executionState: 'unavailable',
    outcomeState: 'unknown',
    verificationScope: 'full-output',
    testedScopeComplete: false,
    engineExecutionComplete: false,
    fullyVerifiedSuccess: false,
    success: false,
    afterScoreVerified: false,
    requiresManualReview: true,
    reviewCount: 1,
    knownFindingCount: 0,
    knownFindings: {
      aiIssues: null,
      axeViolations: null,
      equalAccessFailures: null,
      total: 0
    },
    scoreEvidence: { ai: null, axe: null, equalAccess: null },
    reasons: [why]
  };
}

var _verificationPolicyApi = Object.freeze({
  deriveVerificationState: _alloDeriveVerificationState,
  unavailableVerificationState: _alloUnavailableVerificationState,
  formatVerificationReason: _alloFormatVerificationReason,
});
if (typeof module !== 'undefined' && module.exports) {
  module.exports = _verificationPolicyApi;
}
if (typeof window !== 'undefined') {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.VerificationPolicy = _verificationPolicyApi;
  window.AlloModules.VerificationPolicyModule = true;
}
})();
