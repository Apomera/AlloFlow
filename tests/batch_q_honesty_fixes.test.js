import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Batch Q (2026-07-13): quick honesty wins from the 7/12 verification-wave review.
// C3 silent no-op downloads, C4 "null issue(s)", C5 web results hijack, C6 audit-only
// axe wipe, A3 futile refresh skip, B4 batch popup split, A1/A2/B2 residuals.

const read = (name) => readFileSync(resolve(process.cwd(), name), 'utf8');
const pipe = read('doc_pipeline_source.jsx');
const view = read('view_pdf_audit_source.jsx');
const host = read('AlloFlowANTI.txt') + read('misc_handlers_source.jsx'); // 2026-07-20: runAutoFixLoop lives in MiscHandlers
const hostMirror = read('desktop/web-app/src/AlloFlowANTI.txt') + read('misc_handlers_source.jsx'); // 2026-07-20: runAutoFixLoop lives in MiscHandlers
const module_ = read('doc_pipeline_module.js');
const occurrences = (text, needle) => text.split(needle).length - 1;

const trustedScriptStart = pipe.indexOf('  function _configureTrustedDocumentScript(');
const trustedScriptEnd = pipe.indexOf('  const _waitForGlobal =', trustedScriptStart);
if (trustedScriptStart < 0 || trustedScriptEnd <= trustedScriptStart) throw new Error('Trusted script helper missing');
const trustedScriptSource = pipe.slice(trustedScriptStart, trustedScriptEnd);
const runtimeManifest = JSON.parse(readFileSync(resolve(process.cwd(), 'document_runtime_integrity.json'), 'utf8'));
const approvedScriptUrls = new Set(Object.values(runtimeManifest.assets).filter(r => r.kind === 'script').flatMap(r => [...(r.mirrors || []).map(m => m.url), ...(r.aliases || [])]));
const configureTrustedScript = (script, url) => {
  if (!approvedScriptUrls.has(url)) throw new Error('Unapproved fixture script: ' + url);
  script.integrity = 'sha384-reviewed-fixture'; script.crossOrigin = 'anonymous'; script.src = url;
};

describe('C3 — stale-download withholding is disclosed, never silent', () => {
  it('all three tagged/typeset stale-HTML guards toast before returning', () => {
    expect(occurrences(view, 'The document changed while this download was being prepared')).toBe(3);
    // The ticket-staleness guard stays SILENT (a newer download of the same kind
    // is in flight and will deliver) — only the html-changed case may toast.
    expect(view).not.toMatch(/_taggedArtifactTicketIsCurrent\([^)]*\)\s*\|\|\s*String\(\(pdfFixResultRef/);
  });
});

describe('C4 — deterministic-only re-audit never renders "null issue(s)"', () => {
  it('toast branches on Number.isFinite(res.issues)', () => {
    // 0a7ad5f051: both branches wrapped in __t()
    expect(view).toContain('Number.isFinite(res.issues) ? (res.issues + (" " + __t("pdf_audit.ui.issue_s_remaining", "issue(s) remaining"))) : __t("pdf_audit.ui.issue_recount_unavailable_ai_audit_throttled", "issue recount unavailable');
    expect(view).not.toContain("res.score + '/100 · ' + res.issues + ' issue(s) remaining'");
  });
});

describe('C5 — web audit-unavailable screen cannot hide remediation results', () => {
  it('the no-score branch yields to pdfFixResult', () => {
    expect(view).toContain("pdfAuditResult._isWebAudit && pdfAuditResult.score == null && !pdfFixResult ?");
  });
});

describe('C6 — audit-only refresh inherits prior deterministic evidence on unchanged bytes', () => {
  it('the inherit rule lives in the canonical reducer; the host delegates the round merge to it (#6-full)', () => {
    // 2026-07-16: the validity-gate + audit-only inheritance moved VERBATIM into
    // finalizeRemediationRound (doc_pipeline) — the host passes raw audits + auditOnly.
    expect(pipe).toContain('((auditOnly && _scored(cur.axeAudit)) ? cur.axeAudit : null)');
    expect(pipe).toContain('((auditOnly && _scored(cur.secondEngineAudit)) ? cur.secondEngineAudit : null)');
    expect(module_).toContain('((auditOnly && _scored(cur.axeAudit)) ? cur.axeAudit : null)');
    for (const src of [host, hostMirror]) {
      expect(src).toContain('auditOnly: !!result._auditOnly,');
      expect(src).toContain('_mergedRound = await _finalizeRound(cur, {');
    }
  });
  it('behavioral mirror: failed refresh no longer nulls det for audit-only rounds', () => {
    const mk = (raw, auditOnly, prior) => {
      const _freshAxeRaw = raw;
      const result = { _auditOnly: auditOnly };
      const cur = { axeAudit: prior };
      return _freshAxeRaw || ((result._auditOnly && cur.axeAudit && typeof cur.axeAudit.score === 'number' && Number.isFinite(cur.axeAudit.score)) ? cur.axeAudit : null);
    };
    expect(mk(null, true, { score: 88 })).toEqual({ score: 88 });   // inherit: same bytes
    expect(mk(null, false, { score: 88 })).toBeNull();              // rewrite round: replace-not-inherit
    expect(mk({ score: 91 }, true, { score: 88 })).toEqual({ score: 91 }); // fresh wins when present
  });
});

describe('A3 — futile verification refresh is skipped when EA is environmentally dead', () => {
  it('pipeline exports equalAccessUnavailable and tracks a load-failure streak', async () => {
    expect(pipe).toContain('equalAccessUnavailable: _equalAccessUnavailable');
    expect(pipe).toContain('const _equalAccessUnavailable = () => _eaEngineLoadFailStreak >= 2;');
    expect(module_).toContain('equalAccessUnavailable: _equalAccessUnavailable');
    // Streak increments on BOTH terminal load-failure shapes and resets on success. Since
    // ed897988b (2026-09-07) a load without the engine falls through to the next mirror, so both
    // shapes reach the one exhausted-mirrors increment. Drive the real loader through each.
    expect(occurrences(pipe, '_eaEngineLoadFailStreak++')).toBe(1);
    expect(pipe).toContain('_eaEngineLoadFailStreak = 0; resolve();');
    const start = pipe.indexOf('  const _ACE_CDN_URLS = [');
    const end = pipe.indexOf('  const runEqualAccessAudit = async (htmlContent) => {', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    let outcome = 'error';
    const fakeWindow = { __alloConfigureTrustedScript: configureTrustedScript };
    const fakeDocument = {
      createElement: () => ({ setAttribute() {}, remove() {} }),
      head: { appendChild: (s) => queueMicrotask(() => {
        if (outcome === 'error') s.onerror();
        else { if (outcome === 'ok') fakeWindow.ace = { Checker: function () {} }; s.onload(); }
      }) },
    };
    const loader = new Function('window', 'document', trustedScriptSource + '\n' + pipe.slice(start, end) + '\nreturn { _ensureAce, _equalAccessUnavailable, streak: () => _eaEngineLoadFailStreak };')(fakeWindow, fakeDocument);
    await expect(loader._ensureAce()).rejects.toThrow(/CDN mirrors/);
    expect(loader.streak()).toBe(1);
    expect(loader._equalAccessUnavailable()).toBe(false);
    outcome = 'html-without-engine';
    await expect(loader._ensureAce()).rejects.toThrow(/CDN mirrors/);
    expect(loader.streak()).toBe(2);
    expect(loader._equalAccessUnavailable()).toBe(true);
    outcome = 'ok';
    await expect(loader._ensureAce()).resolves.toBeUndefined();
    expect(loader.streak()).toBe(0);
  });
  it('host skips the refresh only when EA is the sole blocker', () => {
    for (const src of [host, hostMirror]) {
      expect(src).toContain("_eaDead && _covA3.ai === 'complete' && _covA3.axe === 'complete' && _covA3.equalAccess !== 'complete'");
      expect(src).toContain('verification refresh skipped: the Equal Access engine cannot load');
    }
  });
});

describe('B4 — batch HTML dashboard popup tells the verification truth', () => {
  it('cards carry the processed/fully-verified split and a verification section renders the states map', () => {
    expect(view).toContain('${done.length}</div><div class="card-sub">');
    expect(view).toContain('${summary?.fullyVerified ?? 0} fully verified · ${failed.length} failed · ${Math.max(0, queue.length - done.length - failed.length)} pending');
    expect(view).toContain("summary && summary.verificationStates ? '<div class=\"section\"><h2>WCAG Verification");
    // 2026-12-14: 311a3ff572 added the 'complete-for-tested-scope' state to the map; its tile
    // is shown only when at least one document landed in it. The four original states stay.
    expect(view).toContain("['complete', 'complete-for-tested-scope', 'review-required', 'partial', 'unavailable'].filter((k) => k !== 'complete-for-tested-scope' || (summary.verificationStates[k] || 0) > 0).map");
    expect(view).toContain('${summary?.reviewRequired ?? 0} verification review');
  });
  it('the details table has a per-document Verification column and an honest gain cell', () => {
    // Header cells now carry scope="col".
    expect(view).toContain('<th scope="col">Verification</th><th scope="col">Status</th>');
    expect(view).toContain("esc((r && r.verificationState) || '—')");
    expect(view).not.toContain("'</td><td>+' + (r ? (r.afterScore - r.beforeScore) : '—')");
  });
});

describe('A1 residual — history CSV carries the verification column', () => {
  it('head and rows include verification, and history rows produce it', () => {
    // A `source` column was added after `file`; the rest of the header is
    // unchanged. Pinned as "these columns, in this order" rather than as one
    // literal prefix, so an added column does not read as a removed one.
    expect(view).toMatch(/date,file,source,outcome,verification,fail_stage,fail_reason,before,after,gain/);
    expect(view).toContain('_csv(r.verificationState || \'\')');
    expect(host).toContain("verificationState: cur.verificationState || 'unavailable'");
  });
});

// Use the actual canonical policy when extracting the verdict's shared dependency.
const policyWindow = { AlloModules: {} };
for (const name of ['accessibility_evidence_module.js', 'verification_policy_module.js']) {
  new Function('window', readFileSync(resolve(process.cwd(), name), 'utf8'))(policyWindow);
}
const deriveStart = pipe.indexOf('function _alloDeriveVerificationState(input) {');
const deriveSource = pipe.slice(deriveStart, pipe.indexOf('\n}', deriveStart) + 2);
if (deriveStart < 0 || !deriveSource.endsWith('}')) throw new Error('Verification helper extraction failed');

describe('A2 residual — verdict bullet renders a sentence, not a machine token', () => {
  const fnStart = pipe.indexOf('function _alloDistributionVerdict');
  const fnEnd = pipe.indexOf('\n}', fnStart) + 2;
  // The verdict now reads the shared PIPELINE_DEFAULTS.targetScore.
  const distributionVerdict = new Function('window', 'PIPELINE_DEFAULTS', deriveSource + '\n' + pipe.slice(fnStart, fnEnd) + '\nreturn _alloDistributionVerdict;')(policyWindow, { targetScore: 95 });
  it('maps each expertReviewReason token to teacher-readable text', () => {
    const base = { afterScore: 97, needsExpertReview: true };
    const a = distributionVerdict({ ...base, expertReviewReason: 'accessibility' }, {});
    expect(a.level).toBe('review');
    expect(a.review.join(' ')).toContain('expert pass');
    expect(a.review).not.toContain('accessibility');
    const c = distributionVerdict({ ...base, expertReviewReason: 'content-fidelity' }, {});
    expect(c.review.join(' ')).toContain('human check');
    const b = distributionVerdict({ ...base, expertReviewReason: 'both' }, {});
    expect(b.review.join(' ')).toContain('both need human review');
    // Unknown token still falls back to something visible.
    const u = distributionVerdict({ ...base, expertReviewReason: 'weird-token' }, {});
    expect(u.review.join(' ')).toContain('weird-token');
  });
});

describe('B2 residual — _finalAuditRetryAvailable has a reader', () => {
  it('the verification panel explains the retry when the last audit failed', () => {
    expect(view).toContain("pdfFixResult._finalAuditRetryAvailable && state !== 'complete'");
    expect(view).toContain('The last verification audit could not finish');
  });
});

describe('C7 — "+null" batch average can no longer render', () => {
  it('in-app summary and popup guard avgImprovement with Number.isFinite', () => {
    expect(view).toContain("Number.isFinite(pdfBatchSummary.avgImprovement) ? ((pdfBatchSummary.avgImprovement >= 0 ? '+' : '') + pdfBatchSummary.avgImprovement) : 'n/a'");
    expect(view).toContain("summary && Number.isFinite(summary.avgImprovement) ? ((summary.avgImprovement >= 0 ? '+' : '') + summary.avgImprovement) : 'n/a'");
  });
});
