var _alloE2PropT = null;
function _alloE2T(key, fallback, params) {
  var fn = (typeof _alloE2PropT === 'function' ? _alloE2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try { val = params !== undefined ? fn(key, params) : fn(key); } catch (_) { val = null; }
  }
  var out = (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
  }
  return out;
}
/**
 * AlloFlow — Research Hub Educator Dashboard (V2)
 *
 * Self-registers via window.ResearchHub.registerEducatorView(...) on load.
 * READ-ONLY by contract: the Hub does not pass setJournal in ctx, so a teacher
 * cannot accidentally mutate a student's session through this view.
 *
 * Implements docs/research_hub_educator_dashboard_spec.md. Grades INQUIRY
 * TRAJECTORIES, not surface artifact polish:
 *   1. Did the model / position / design get narrower under pressure?
 *      (versioned artifacts + revision logs)
 *   2. Did the student loop back when evidence demanded it?
 *      (loopBacks[] count + whyChipId distribution)
 *   3. Did sources fail SIFT or get tier-downgraded?
 *      (sources[].sift.tierHistory[]) — downgrades are GOOD data
 *   4. Did AI usage stay scaffolding-shaped?
 *      (aiHistory[] gate_reasons + per-touchpoint distribution)
 *
 * Renders only what the active lane has data for; empty states explain what
 * the trajectory would show once the student has done work.
 */
(function initResearchHubEducator(retriesLeft) {
  'use strict';
  if (window.AlloModules && window.AlloModules.ResearchHubEducator && window.AlloModules.ResearchHubEducator.__tier >= 2) {
    console.log('[CDN] ResearchHubEducator already loaded, skipping');
    return;
  }
  // Loader visibility: stamp a key immediately (the real { __tier: 2 } lands
  // at registration) so a legitimate defer isn't misread by loadModule() as a
  // failed load — which used to trigger a pointless GitHub-raw double-fetch.
  window.AlloModules = window.AlloModules || {};
  if (!window.AlloModules.ResearchHubEducator) window.AlloModules.ResearchHubEducator = { __pending: true };
  if (!window.ResearchHub || typeof window.ResearchHub.registerEducatorView !== 'function') {
    // The hub and its plugins load concurrently, so completion order is
    // network-dependent. NOTE: this branch used `arguments.callee`, which
    // THROWS in the strict-mode build the moment this file beats the hub —
    // recurse via the named IIFE instead, bounded so a permanently missing
    // hub can't spin forever.
    if (retriesLeft === undefined) retriesLeft = 50; // ≈10s at 200ms
    if (retriesLeft <= 0) {
      console.error('[ResearchHubEducator] window.ResearchHub never became available — giving up');
      return;
    }
    console.warn('[ResearchHubEducator] window.ResearchHub.registerEducatorView not yet available — deferring');
    setTimeout(function () { initResearchHubEducator(retriesLeft - 1); }, 200);
    return;
  }

  var React = window.React;
  if (!React) { console.error('[ResearchHubEducator] React not found'); return; }
  var useState = React.useState;
  var useMemo = React.useMemo;
  function useEducatorBionic() {
    var hookRef = useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : function () { return false; });
    var on = false;
    try { on = !!hookRef.current(); } catch (_) { on = false; }
    return function (s) {
      return (on && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s;
    };
  }
  var useRef = React.useRef;
  var useEffect = React.useEffect;

  function buildInquirySummaryText(j) {
    var snaps = (j.modelSnapshots || []).length;
    var builds = (j.buildLog || []).length;
    var failLoops = (j.failureLog || []).length;
    var links = (j.claimEvidenceLinks || []).length;
    var sources = (j.sources || []).length;
    var loops = (j.loopBacks || []).length;
    var aiHist = j.aiHistory || [];
    var aiBlocked = aiHist.filter(function (h) { return h && h.blocked; }).length;
    var aiDone = aiHist.length - aiBlocked;
    var lines = [
      'Inquiry Health Summary (Read-Only Trajectory)',
      'Question: ' + (j.questionTitle ? clip(j.questionTitle, 120) : '(not authored yet)'),
      'Lane: ' + laneLabel(j.activeLane) + ' | Approach: ' + methodPackLabel(j.activeMethodPack) + (j.activeStage ? ' | Stage: ' + j.activeStage : ''),
      'Loop-backs: ' + loops + ' | Model snapshots: ' + snaps + ' | Builds: ' + builds + ' (' + failLoops + ' failure loops)',
      'Sources: ' + sources + ' | Claim-evidence links: ' + links + ' | Approved tool artifacts: ' + (j.capturedArtifacts || []).length,
      'AI scaffolding: ' + aiDone + ' completed, ' + aiBlocked + ' gated (student-first)',
      'Note: Grade inquiry trajectories (revisions, loop-backs, and source vetting), not surface polish.'
    ];
    return lines.join('\n');
  }

  function copyTextSafely(text) {
    var value = String(text || '');
    if (!value) return Promise.resolve(false);
    if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      try { return Promise.resolve(window.alloCopyText(value)).then(function (ok) { return !!ok; }, function () { return false; }); } catch (_) {}
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(value).then(function () { return true; }, function () {
        try {
          var ta = document.createElement('textarea');
          ta.value = value;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.setAttribute('aria-label', 'Clipboard copy helper');
          ta.style.cssText = 'position:fixed;left:-9999px;top:0';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          return !!ok;
        } catch (_) { return false; }
      });
    }
    try {
      var ta2 = document.createElement('textarea');
      ta2.value = value;
      ta2.setAttribute('readonly', '');
      ta2.setAttribute('aria-hidden', 'true');
      ta2.setAttribute('aria-label', 'Clipboard copy helper');
      ta2.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta2);
      ta2.select();
      var ok2 = document.execCommand('copy');
      document.body.removeChild(ta2);
      return Promise.resolve(!!ok2);
    } catch (_) { return Promise.resolve(false); }
  }

  // ───────────────────────────────────────────────────────────────────────
  // Small helpers
  // ───────────────────────────────────────────────────────────────────────
  function fmtTime(ts) {
    if (!ts) return '?';
    try { return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    catch (_) { return '?'; }
  }
  function fmtDuration(ms) {
    if (!ms || ms < 0) return '0 min';
    var min = Math.round(ms / 60000);
    if (min < 60) return min + ' min';
    return Math.floor(min / 60) + 'h ' + (min % 60) + 'm';
  }
  function laneLabel(id) {
    if (id === 'scientific') return 'Scientific Inquiry';
    if (id === 'engineering') return 'Engineering Design';
    if (id === 'humanities') return 'Humanities & Social Research';
    return id || 'no active lane';
  }
  function methodPackLabel(id) {
    var labels = {
      scientific_investigation: 'Scientific Investigation',
      engineering_design: 'Engineering Design',
      humanistic_interpretation: 'Humanistic Interpretation',
      community_qualitative: 'Community & Qualitative Inquiry',
      civic_policy: 'Civic & Policy Inquiry',
      creative_cultural: 'Creative & Cultural Inquiry',
    };
    return (typeof id === 'string' && Object.prototype.hasOwnProperty.call(labels, id) ? labels[id] : id) || 'no approach selected';
  }  function clip(s, n) { if (!s || typeof s !== 'string') return ''; return s.length <= n ? s : s.slice(0, n) + '…'; }

  // ───────────────────────────────────────────────────────────────────────
  // Header — student / question / lane / active time / loop-back count
  // ───────────────────────────────────────────────────────────────────────
  function DashboardHeader(props) {
    var j = props.journal;
    var startMs = j.sessionStartedAt || j.createdAt || Date.now();
    var elapsed = Date.now() - startMs;
    return (
      <div style={{
        padding: '14px 16px', borderRadius: '14px',
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        color: '#fff',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        gap: '12px', flexWrap: 'wrap',
      }}>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <div style={{ fontSize: '12px', color: '#e2e8f0', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{_alloE2T("research_hub_ed.ui.inquiry_health", "Inquiry Health")}</div>
          <div style={{ fontSize: '15px', fontWeight: 800, marginTop: '2px' }}>
            {j.questionTitle ? clip(j.questionTitle, 80) : <em style={{ color: '#e2e8f0' }}>{_alloE2T("research_hub_ed.ui.no_question_authored_yet", "(no question authored yet)")}</em>}
          </div>
          <div style={{ fontSize: '12px', color: '#f1f5f9', marginTop: '4px' }}>{_alloE2T("research_hub_ed.ui.lane", "Lane:")} <strong>{laneLabel(j.activeLane)}</strong>
            <span> {_alloE2T("research_hub_ed.ui.approach", "· Approach:")} <strong>{methodPackLabel(j.activeMethodPack)}</strong></span>
            {j.activeStage && (<span> {_alloE2T("research_hub_ed.ui.stage", "· Stage:")} <strong>{j.activeStage}</strong></span>)}
            <span> {_alloE2T("research_hub_ed.ui.active", "· Active:")} <strong>{fmtDuration(elapsed)}</strong></span>
            <span> {_alloE2T("research_hub_ed.ui.loop_backs", "· Loop-backs:")} <strong>{(j.loopBacks || []).length}</strong></span>
          </div>
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Grading principle banner — anchors every other panel
  // ───────────────────────────────────────────────────────────────────────
  function GradingPrincipleBanner() {
    var bt = useEducatorBionic();
    return (
      <div data-help-key="research_hub_educator_grading_principle" style={{
        padding: '12px 14px', borderRadius: '12px',
        background: '#ecfdf5', border: '1px solid #6ee7b7',
        fontSize: '13px', color: '#065f46', lineHeight: 1.55,
      }}>
        <strong>
          <span aria-hidden="true">{'\u{1F3AF} '}</span>{_alloE2T("research_hub_ed.ui.grade_from_the_trajectories_below", "Grade FROM the trajectories below.")}</strong>{' '}{bt(_alloE2T("research_hub_ed.ui.a_clean_walk_through_every_stage", "A clean walk through every stage with zero loop-backs is"))}{' '}
        <strong>{_alloE2T("research_hub_ed.ui.worse", "worse")}</strong> {bt(_alloE2T("research_hub_ed.ui.inquiry_than_three_failure_loops_with", "inquiry than three failure-loops with measured revisions. Polish is not rigor. Loop-backs, qualifier contractions, and source tier downgrades are evidence of real thinking — never penalize them."))}</div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Scientific lane — model trajectory
  // ───────────────────────────────────────────────────────────────────────
  function ModelTrajectoryPanel(props) {
    var j = props.journal;
    var snaps = j.modelSnapshots || [];
    var claims = j.claims || [];
    if (snaps.length === 0) {
      return EmptyTrajectory('Model trajectory', 'No model snapshots yet. The student has not saved a model yet.');
    }
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.model_trajectory", "Model trajectory")} subtitle={snaps.length + (" " + _alloE2T("research_hub_ed.ui.snapshot_s", "snapshot(s)"))}>
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px' }}>
          {snaps.map(function (s, i) {
            var prior = i > 0 ? snaps[i - 1] : null;
            var hasLoopOrigin = !!(s.loopBackOrigin && s.loopBackOrigin.fromStage);
            var confDelta = prior && prior.confidence !== s.confidence ?
              (prior.confidence + ' → ' + s.confidence) : null;
            return (
              <div key={i} style={{
                flexShrink: 0, padding: '8px 10px', borderRadius: '10px',
                background: '#fff', border: '1px solid ' + (hasLoopOrigin ? '#a855f7' : '#cbd5e1'),
                minWidth: '160px', maxWidth: '240px',
              }}>
                <div style={{ fontSize: '12px', color: '#7c3aed', fontWeight: 800 }}>
                  v{s.v}{hasLoopOrigin && <span aria-hidden="true" style={{ marginLeft: '4px' }}>{'\u{1F501}'}</span>}
                  <span style={{ color: '#475569', fontWeight: 400, marginLeft: '6px' }}>· {fmtTime(s.ts)}</span>
                </div>
                <div style={{ marginTop: '4px', fontSize: '12px', color: '#1e293b', lineHeight: 1.4,
                  display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {s.text || ''}
                </div>
                <div style={{ marginTop: '4px', fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.confidence", "confidence:")} {s.confidence || '?'}
                  {confDelta && <span style={{ marginLeft: '6px', color: '#7c3aed', fontStyle: 'italic' }}>({confDelta})</span>}
                </div>
                {s.knownUnknowns && (
                  <div style={{ marginTop: '4px', fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{_alloE2T("research_hub_ed.ui.unknowns", "unknowns:")} {clip(s.knownUnknowns, 60)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {claims.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.final_claims", "Final claims (")}{claims.length}):</strong>
            <ul style={{ margin: '4px 0 0', paddingLeft: '20px', fontSize: '12px', color: '#1e293b' }}>
              {claims.map(function (c, i) {
                return (
                  <li key={i}>
                    {clip(c.text, 100)}
                    {c.label && (<span style={{ marginLeft: '6px', color: c.staleLabel ? '#92400e' : '#166534', fontWeight: 700 }}>
                      [{c.label}{c.staleLabel ? (" " + _alloE2T("research_hub_ed.ui.stale", "— STALE")) : ''}]
                    </span>)}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <Note>{_alloE2T("research_hub_ed.ui.v_1_vs_v_n_delta", "v:1 vs v:N delta is the artifact — not v:N alone. Confidence movement (high→medium IS revision) and")} {'\u{1F501}'} {_alloE2T("research_hub_ed.ui.loop_origin_badges_show_real_thinking", "loop-origin badges show real thinking.")}</Note>
      </Panel>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Engineering lane — build × failure trajectory
  // ───────────────────────────────────────────────────────────────────────
  function BuildTestTrajectoryPanel(props) {
    var j = props.journal;
    var builds = j.buildLog || [];
    var runs = j.testRun || [];
    var failureLog = j.failureLog || [];
    var criteriaWeightLog = j.criteriaWeightLog || [];
    var designClaims = j.designClaims || [];
    if (builds.length === 0) {
      return EmptyTrajectory('Build × failure trajectory', 'No build logs yet. The student has not logged a build yet.');
    }
    var weightGameFlag = criteriaWeightLog.some(function (e) { return e.afterMatrixFilled; });
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.build_failure_trajectory", "Build × failure trajectory")} subtitle={builds.length + (" " + _alloE2T("research_hub_ed.ui.build_s", "build(s),") + " ") + failureLog.length + (" " + _alloE2T("research_hub_ed.ui.failure_loop_s", "failure-loop(s)"))}>
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px' }}>
          {builds.map(function (b) {
            var bRuns = runs.filter(function (r) { return r.buildLogV === b.v; });
            var passes = bRuns.filter(function (r) { return r.passed === true; }).length;
            var fails = bRuns.filter(function (r) { return r.passed === false; }).length;
            var hasLoopOrigin = !!(b.loopBackOrigin && b.loopBackOrigin.fromStage);
            var linkedFail = failureLog.filter(function (f) {
              return bRuns.some(function (r) { return r.id === f.fromTestRunId; });
            }).length;
            return (
              <div key={b.v} style={{
                flexShrink: 0, padding: '8px 10px', borderRadius: '10px',
                background: '#fff', border: '1px solid ' + (hasLoopOrigin ? '#b45309' : '#cbd5e1'),
                minWidth: '160px', maxWidth: '220px',
              }}>
                <div style={{ fontSize: '12px', color: '#b45309', fontWeight: 800 }}>
                  v{b.v}{hasLoopOrigin && <span aria-hidden="true" style={{ marginLeft: '4px' }}>{'\u{1F501}'}</span>}
                  <span style={{ color: '#475569', fontWeight: 400, marginLeft: '6px' }}>· {fmtTime(b.ts)}</span>
                </div>
                <div style={{ marginTop: '4px', fontSize: '12px', color: '#1e293b', lineHeight: 1.4,
                  display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {b.buildText || ''}
                </div>
                <div style={{ marginTop: '4px', display: 'flex', gap: '6px', fontSize: '12px' }}>
                  {passes > 0 && (<span style={{ color: '#166534', fontWeight: 700 }}>{passes} {_alloE2T("research_hub_ed.ui.pass", "pass")}</span>)}
                  {fails > 0 && (<span style={{ color: '#991b1b', fontWeight: 700 }}>{fails} {_alloE2T("research_hub_ed.ui.fail", "fail")}</span>)}
                  {linkedFail > 0 && (<span style={{ color: '#92400e', fontWeight: 700 }}>{'\u{1F501} ' + linkedFail}</span>)}
                </div>
              </div>
            );
          })}
        </div>
        {failureLog.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.failure_loops", "Failure loops (")}{failureLog.length}):</strong>
            <ul style={{ margin: '4px 0 0', paddingLeft: '20px', fontSize: '12px', color: '#1e293b' }}>
              {failureLog.map(function (f, i) {
                var src = (j.testRun || []).filter(function (r) { return r.id === f.fromTestRunId; })[0];
                var retest = f.retestRunId ? (j.testRun || []).filter(function (r) { return r.id === f.retestRunId; })[0] : null;
                var deltaText = '';
                if (src && retest && Number.isFinite(src.measured) && Number.isFinite(retest.measured) && src.measured !== 0) {
                  var rel = (retest.measured - src.measured) / Math.abs(src.measured);
                  deltaText = ' · Δ ' + (rel * 100).toFixed(1) + '%';
                }
                return (
                  <li key={i}>
                    <em>{clip(f.modeText, 60)}</em>{deltaText}
                    {f.predictionVsRealityRadio && (
                      <span style={{ marginLeft: '6px',
                        color: f.predictionVsRealityRadio === 'confirmed' ? '#166534' :
                               f.predictionVsRealityRadio === 'refuted' ? '#991b1b' : '#92400e',
                        fontWeight: 700 }}>
                        [{f.predictionVsRealityRadio}]
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {weightGameFlag && (
          <div role="status" style={{ marginTop: '8px', padding: '8px 10px', borderRadius: '8px',
            background: '#fef3c7', border: '1px solid #fbbf24',
            fontSize: '12px', color: '#92400e' }}>
            <strong>{'\u{26A0}\u{FE0F} '}{_alloE2T("research_hub_ed.ui.criteriaweightlog_flag", "Criteria weights changed:")}</strong> {_alloE2T("research_hub_ed.ui.at_least_one_weight_changed_after", "at least one weight changed AFTER the decision matrix was filled (potential weight-gaming pattern; ask student to walk through why).")}</div>
        )}
        {designClaims.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.final_design_claims", "Final design claims (")}{designClaims.length}):</strong>
            <ul style={{ margin: '4px 0 0', paddingLeft: '20px', fontSize: '12px', color: '#1e293b' }}>
              {designClaims.map(function (c, i) {
                return (
                  <li key={i}>
                    {clip(c.text, 100)}
                    {c.label && (<span style={{ marginLeft: '6px', color: c.staleLabel ? '#92400e' : '#166534', fontWeight: 700 }}>
                      [{c.label}{c.staleLabel ? (" " + _alloE2T("research_hub_ed.ui.stale", "— STALE")) : ''}]
                    </span>)}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <Note>{_alloE2T("research_hub_ed.ui.failure_loops_with_predictionvsrealityradio", "Failure loops with predictions marked refuted or partially confirmed are honest reconciliations. A clean v:1-meets-all-criteria session is usually the under-iterated submission.")}</Note>
      </Panel>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Humanities lane — warrant trajectory (THE assessment artifact)
  // ───────────────────────────────────────────────────────────────────────
  function WarrantTrajectoryPanel(props) {
    var j = props.journal;
    var links = j.claimEvidenceLinks || [];
    var sources = j.sources || [];
    var probes = j.framingProbes || [];
    var positionalitySnapshots = j.positionalitySnapshots || [];
    var compositions = j.compositions || [];
    if (links.length === 0 && sources.length === 0) {
      return EmptyTrajectory('Warrant trajectory', 'No claim-evidence links or sources yet — student has not started the humanities lane.');
    }
    // Per-link metrics
    var qualifierContractionsTotal = 0;
    var warrantRevisionsTotal = 0;
    links.forEach(function (l) {
      qualifierContractionsTotal += (l.qualifierRevisionLog || []).length;
      warrantRevisionsTotal += (l.warrantRevisionLog || []).length;
    });
    // Source tier movement
    var tierDowngrades = 0, tierPromotions = 0, failedSIFT = 0;
    sources.forEach(function (s) {
      var hist = (s.sift && s.sift.tierHistory) || [];
      hist.forEach(function (h) {
        var fromRank = ['unvetted','secondary_uncorroborated','opinion_disclosed','secondary_corroborated','primary_corroborated'].indexOf(h.fromTier || 'unvetted');
        var toRank = ['unvetted','secondary_uncorroborated','opinion_disclosed','secondary_corroborated','primary_corroborated'].indexOf(h.toTier || 'unvetted');
        if (h.toTier === 'failed_SIFT') failedSIFT++;
        else if (toRank > fromRank) tierPromotions++;
        else if (toRank < fromRank && fromRank >= 0) tierDowngrades++;
      });
    });
    // Framing probe distribution
    var byVerdict = { warrant_survives: 0, warrant_contracts: 0, warrant_fails: 0 };
    probes.forEach(function (p) { if (byVerdict.hasOwnProperty(p.verdict)) byVerdict[p.verdict]++; });
    var allSurvivesFlag = probes.length > 0 && probes.every(function (p) { return p.verdict === 'warrant_survives'; }) &&
      !probes.some(function (p) { return p.allSurvivesJustification && p.allSurvivesJustification.length >= 120; });

    return (
      <Panel title={_alloE2T("research_hub_ed.ui.warrant_trajectory", "Warrant trajectory")} subtitle={
        qualifierContractionsTotal + (" " + _alloE2T("research_hub_ed.ui.qualifier_contraction_s", "qualifier contraction(s),") + " ") +
        warrantRevisionsTotal + (" " + _alloE2T("research_hub_ed.ui.warrant_revision_s", "warrant revision(s),") + " ") +
        positionalitySnapshots.length + (" " + _alloE2T("research_hub_ed.ui.positionality_snapshot_s", "positionality snapshot(s)"))}>
        <div data-humanities-source-context-health="true" style={{ marginBottom: '9px', padding: '7px 9px', borderRadius: '8px', background: '#faf5ff', border: '1px solid #d8b4fe', fontSize: '12px', color: '#6b21a8' }}>
          <strong>{_alloE2T("research_hub_ed.ui.humanistic_source_context", "Humanistic source context:")}</strong> {sources.filter(function (s) { var c = s.humanitiesContext || {}; return c.relationshipType && c.historicalContext; }).length}/{sources.length} {_alloE2T("research_hub_ed.ui.sources_identify_their_relationship_and_hist", "sources identify their relationship and historical/material context;")} {sources.filter(function (s) { var r = (s.humanitiesContext || {}).inquiryRelationship; return r === 'challenges' || r === 'complicates'; }).length} {_alloE2T("research_hub_ed.ui.challenge_or_complicate_the_current_position", "challenge or complicate the current position.")}</div>        {/* Source tier movement */}
        <div style={{ marginBottom: '10px' }}>
          <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.source_tier_movement", "Source tier movement:")}</strong>
          <div style={{ marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            <Pill color="#166534" label={tierPromotions + (" " + _alloE2T("research_hub_ed.ui.promotion_s", "promotion(s)"))} />
            <Pill color="#92400e" label={tierDowngrades + (" " + _alloE2T("research_hub_ed.ui.downgrade_s_good_data", "downgrade(s) — good data"))} />
            <Pill color="#991b1b" label={failedSIFT + (" " + _alloE2T("research_hub_ed.ui.failed_sift", "failed SIFT"))} />
          </div>
          <Note small>{_alloE2T("research_hub_ed.ui.downgrades_and_failed_sift_entries_are", "Downgrades and failed-SIFT entries are the lateral reading working as intended. Never penalize them.")}</Note>
        </div>
        {/* Per-link trajectory */}
        {links.map(function (l) {
          var qLog = l.qualifierRevisionLog || [];
          var wLog = l.warrantRevisionLog || [];
          var linkProbes = probes.filter(function (p) { return p.linkId === l.id; });
          return (
            <div key={l.id} style={{ marginBottom: '8px', padding: '8px 10px',
              borderRadius: '8px', background: '#fdf2f8', border: '1px solid #fbcfe8' }}>
              <div style={{ fontSize: '12px', color: '#9d174d', fontWeight: 700 }}>{_alloE2T("research_hub_ed.ui.link_warrant", "Link · warrant:")} {clip(l.warrant, 80)}
              </div>
              <div style={{ marginTop: '4px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {qLog.map(function (q, qi) {
                  return <Pill key={'q' + qi} color="#92400e"
                    label={_alloE2T("research_hub_ed.ui.qual_v", "qual v") + (qi + 2) + (typeof q.deltaJaccard === 'number' && Number.isFinite(q.deltaJaccard) ? (' Δ' + (q.deltaJaccard).toFixed(2)) : '')} />;
                })}
                {wLog.map(function (w, wi) {
                  return <Pill key={'w' + wi} color="#6b21a8"
                    label={_alloE2T("research_hub_ed.ui.warrant_v", "warrant v") + (wi + 2)} />;
                })}
                {linkProbes.map(function (p, pi) {
                  var color = p.verdict === 'warrant_survives' ? '#166534' :
                              p.verdict === 'warrant_contracts' ? '#92400e' : '#991b1b';
                  return <Pill key={'p' + pi} color={color}
                    label={String(p.verdict || '').replace('warrant_', '')} />;
                })}
              </div>
            </div>
          );
        })}
        {/* Framing probe distribution */}
        {probes.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.framing_probes", "Framing probes (")}{probes.length}):</strong>
            <div style={{ marginTop: '4px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              <Pill color="#166534" label={byVerdict.warrant_survives + (" " + _alloE2T("research_hub_ed.ui.survives", "survives"))} />
              <Pill color="#92400e" label={byVerdict.warrant_contracts + (" " + _alloE2T("research_hub_ed.ui.contracts", "contracts"))} />
              <Pill color="#991b1b" label={byVerdict.warrant_fails + (" " + _alloE2T("research_hub_ed.ui.fails", "fails"))} />
            </div>
            {allSurvivesFlag && (
              <div role="status" style={{ marginTop: '6px', padding: '6px 8px', borderRadius: '6px',
                background: '#fef3c7', border: '1px solid #fbbf24',
                fontSize: '12px', color: '#92400e' }}>
                <strong>{'\u{26A0}\u{FE0F} '}{_alloE2T("research_hub_ed.ui.all_survives_without_justification", "All-survives without justification:")}</strong> {_alloE2T("research_hub_ed.ui.every_framing_probe_verdict_is_warrant", "Every framing probe verdict is \"warrant survives\" without a written explanation (120+ characters). Frameworks usually contract under at least one alternative — ask the student why theirs did not.")}</div>
            )}
          </div>
        )}
        {/* Foreclosure Coda completeness */}
        {compositions.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.composition_foreclosure_coda", "Composition + Foreclosure Coda:")}</strong>
            <ul style={{ margin: '4px 0 0', paddingLeft: '20px', fontSize: '12px', color: '#1e293b' }}>
              {compositions.map(function (c, i) {
                var av = j.absentVoices || [];
                var coda = String(c.foreclosureCodaText || '');
                var avMissing = av.filter(function (a) { return a && typeof a.whoseVoiceText === 'string' && a.whoseVoiceText && coda.indexOf(a.whoseVoiceText.slice(0, 20)) === -1; }).length;
                return (
                  <li key={i}>
                    v{c.v} {_alloE2T("research_hub_ed.ui.genre", "· genre:")} {c.genreChoice} ·{' '}
                    <span style={{ color: avMissing > 0 ? '#991b1b' : '#166534' }}>{_alloE2T("research_hub_ed.ui.foreclosure_coda", "Foreclosure Coda")} {avMissing > 0 ? 'missing ' + avMissing + (" " + _alloE2T("research_hub_ed.ui.absent_voice_s", "absent voice(s)")) : 'complete'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <Note>{_alloE2T("research_hub_ed.ui.qualifierrevisionlog_is_the_assessment_artif", "Qualifier revisions are the key assessment evidence for humanities. Multiple contractions under framing pressure show real warrant work. Source tier downgrades are good data; never penalize.")}</Note>
      </Panel>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Cross-lane — loop-back density + AI usage shape
  // ───────────────────────────────────────────────────────────────────────
  function LoopBackPanel(props) {
    var j = props.journal;
    var loops = j.loopBacks || [];
    if (loops.length === 0) {
      return EmptyTrajectory('Loop-back trajectory', 'No loop-backs yet. Loop-backs are how rigor accumulates — encourage student to revise when evidence demands it.');
    }
    // Distribution by whyChipId
    var dist = Object.create(null);
    loops.forEach(function (l) {
      var c = l.whyChipId || 'unspecified';
      dist[c] = (dist[c] || 0) + 1;
    });
    var returnedCount = loops.filter(function (l) { return l.returnedToOrigin; }).length;
    var chips = Object.keys(dist).sort(function (a, b) { return dist[b] - dist[a]; });
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.loop_back_trajectory", "Loop-back trajectory")} subtitle={loops.length + (" " + _alloE2T("research_hub_ed.ui.loop_back_s", "loop-back(s),") + " ") + returnedCount + ' returned-to-origin'}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {chips.map(function (c) {
            return <Pill key={c} color="#7c3aed" label={c + ' × ' + dist[c]} />;
          })}
        </div>
        <Note>{_alloE2T("research_hub_ed.ui.returnedtoorigin_shows_the_student_came_back", "Returned-to-origin entries show the student came back with revised work and completed the loop. Frequent reasons reveal coaching opportunities.")}</Note>
      </Panel>
    );
  }

  function AiUsagePanel(props) {
    var j = props.journal;
    var hist = j.aiHistory || [];
    if (hist.length === 0) {
      return EmptyTrajectory('AI usage trajectory', 'No AI calls yet. Per-session cap is 8. Students who use 0 calls are not worse than students who use 8.');
    }
    var blocked = hist.filter(function (h) { return h.blocked; }).length;
    var ok = hist.length - blocked;
    // Per-touchpoint distribution
    var byTp = Object.create(null);
    hist.forEach(function (h) {
      var k = h.touchpoint || 'unknown';
      byTp[k] = (byTp[k] || { ok: 0, blocked: 0 });
      if (h.blocked) byTp[k].blocked++; else byTp[k].ok++;
    });
    // Top bypass signals
    var bypassDist = Object.create(null);
    hist.forEach(function (h) {
      (h.bypass_signals || []).forEach(function (b) {
        bypassDist[b] = (bypassDist[b] || 0) + 1;
      });
    });
    var topBypass = Object.keys(bypassDist).sort(function (a, b) { return bypassDist[b] - bypassDist[a]; }).slice(0, 4);
    var qFmtRej = hist.reduce(function (sum, h) { return sum + (h.qFormatRejected || 0); }, 0);
    var pasteEvents = (j.authorshipLog || []).length;
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.ai_usage_trajectory", "AI usage trajectory")} subtitle={ok + (" " + _alloE2T("research_hub_ed.ui.completed", "completed,") + " ") + blocked + ' blocked-by-gate'}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
          {Object.keys(byTp).sort().map(function (k) {
            var v = byTp[k];
            return (
              <Pill key={k} color="#475569"
                label={k + ': ' + v.ok + (v.blocked > 0 ? '/' + v.blocked + (" " + _alloE2T("research_hub_ed.ui.blk", "blk")) : '')} />
            );
          })}
        </div>
        {topBypass.length > 0 && (
          <div style={{ marginTop: '6px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.top_bypass_signals_gate_reasons", "Top bypass signals (gate-reasons):")}</strong>
            <div style={{ marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {topBypass.map(function (b) {
                return <Pill key={b} color="#92400e" label={b + ' × ' + bypassDist[b]} />;
              })}
            </div>
          </div>
        )}
        {qFmtRej > 0 && (
          <div style={{ marginTop: '6px', fontSize: '12px', color: '#475569' }}>
            <strong>{_alloE2T("research_hub_ed.ui.qformatrejected_count", "Question-format checks caught:")}</strong> {qFmtRej} {_alloE2T("research_hub_ed.ui.substrate_level_question_format_validator_ca", "— substrate-level question-format validator caught AI output drift. Healthy.")}</div>
        )}
        {pasteEvents > 0 && (
          <div role="status" style={{ marginTop: '8px', padding: '6px 8px', borderRadius: '6px',
            background: '#fef3c7', border: '1px solid #fbbf24',
            fontSize: '12px', color: '#92400e' }}>
            <strong>{_alloE2T("research_hub_ed.ui.authorshiplog", "Paste log:")} {pasteEvents} {_alloE2T("research_hub_ed.ui.paste_event_s", "paste event(s).")}</strong> {_alloE2T("research_hub_ed.ui.worth_discussing_with_student_where_did", "Worth discussing with student — where did pasted content come from?")}</div>
        )}
        <Note>{_alloE2T("research_hub_ed.ui.blocked_calls_are_not_a_problem", "Blocked calls are not a problem — the student-first gates worked as intended. Compare students by trajectory, not AI question count.")}</Note>
      </Panel>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Anti-patterns reminder banner
  // ───────────────────────────────────────────────────────────────────────
  function AntiPatternsBanner() {
    var bt = useEducatorBionic();
    return (
      <details data-help-key="research_hub_educator_anti_patterns" style={{ padding: '10px 12px', borderRadius: '10px',
        background: '#fef2f2', border: '1px solid #fecaca' }}>
        <summary className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 rounded" style={{ cursor: 'pointer', fontSize: '12px', fontWeight: 800, color: '#991b1b', minHeight: '44px', display: 'flex', alignItems: 'center' }}>
          <span aria-hidden="true">{'\u{1F6AB} '}</span>{_alloE2T("research_hub_ed.ui.what_not_to_grade_on_click", "What NOT to grade on (click to expand)")}</summary>
        <ul style={{ margin: '8px 0 0', paddingLeft: '20px', fontSize: '12px', color: '#7f1d1d', lineHeight: 1.6 }}>
          <li>{_alloE2T("research_hub_ed.ui.how_polished_is_the_op_ed", "\"How polished is the op-ed / model / design\" — all three lanes are designed so polish does not require thinking")}</li>
          <li>{_alloE2T("research_hub_ed.ui.mark_down_loop_backs_they_are", "Mark down loop-backs — they are")} <em>{_alloE2T("research_hub_ed.ui.the", "the")}</em> {_alloE2T("research_hub_ed.ui.signal_of_real_revision", "signal of real revision")}</li>
          <li>{_alloE2T("research_hub_ed.ui.count_source_tier_downgrades_as_failure", "Count source tier downgrades as failure — downgrades = lateral reading working as intended")}</li>
          <li>{_alloE2T("research_hub_ed.ui.treat_blocked_ai_calls_as_student", "Treat blocked AI calls as student failure — means the student-first gate enforced thinking-first")}</li>
          <li>{_alloE2T("research_hub_ed.ui.read_bodytext_alone_the_humanities_artifact", "Read draft text alone — the humanities artifact is draft text + Foreclosure Coda + warrant trajectory + standpoint snapshots")} <em>{_alloE2T("research_hub_ed.ui.together", "together")}</em></li>
          <li>{_alloE2T("research_hub_ed.ui.compare_students_by_aicallcount_the_cap", "Compare students by AI question count — the cap is per-session; usage is not a quality signal")}</li>
        </ul>
      </details>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Reusable presentational primitives
  // ───────────────────────────────────────────────────────────────────────
  function Panel(props) {
    return (
      <div data-help-key={props.helpKey || undefined} style={{ padding: '12px 14px', borderRadius: '12px',
        background: '#fff', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
          <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: '#1e293b' }}>
            {props.title}
          </h4>
          {props.subtitle && (<span style={{ fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{props.subtitle}</span>)}
        </div>
        <div style={{ marginTop: '8px' }}>{props.children}</div>
      </div>
    );
  }
  function Pill(props) {
    return (
      <span style={{ padding: '2px 9px', borderRadius: '999px',
        background: props.color + '22', color: props.color, border: '1px solid ' + props.color,
        fontSize: '12px', fontWeight: 700 }}>
        {props.label}
      </span>
    );
  }
  function Note(props) {
    var bt = useEducatorBionic();
    return (
      <p style={{ margin: '6px 0 0', fontSize: '12px',
        color: '#475569', fontStyle: 'italic', lineHeight: 1.5 }}>
        {typeof props.children === 'string' ? bt(props.children) : props.children}
      </p>
    );
  }
  function EmptyTrajectory(title, body) {
    return (
      <Panel title={title}>
        <p style={{ margin: 0, fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{body}</p>
      </Panel>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Root — picks panels per active lane
  // ───────────────────────────────────────────────────────────────────────
  function MethodProvenancePanel(props) {
    var j = props.journal;
    var episodes = j.inquiryEpisodes || [];
    var artifacts = j.capturedArtifacts || [];
    var frame = (j.stageNotes || {}).frame_question || {};
    var qualitative = frame.qualitativeMethod || null;
    var creative = frame.creativeMethod || null;
    return (
      <Panel helpKey="research_hub_educator_provenance" title={_alloE2T("research_hub_ed.ui.method_episodes_and_tool_provenance", "Method, episodes, and tool provenance")}>
        <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.55 }}>
          <strong>{_alloE2T("research_hub_ed.ui.current_approach", "Current approach:")}</strong> {methodPackLabel(j.activeMethodPack)}
          <span> {_alloE2T("research_hub_ed.ui.episodes", "· Episodes:")} <strong>{episodes.length}</strong></span>
          <span> {_alloE2T("research_hub_ed.ui.approved_tool_artifacts", "· Approved tool artifacts:")} <strong>{artifacts.length}</strong></span>
        </div>
        {episodes.length > 0 && (
          <ol style={{ margin: '9px 0 0', paddingLeft: '20px', fontSize: '12px', color: '#475569' }}>
            {episodes.slice(-8).map(function (episode) {
              return <li key={episode.id}><strong>{methodPackLabel(episode.methodPackId)}</strong> · {fmtTime(episode.startedAt)}{episode.questionAtStart ? ' · “' + clip(episode.questionAtStart, 70) + '”' : ''}</li>;
            })}
          </ol>
        )}
        {artifacts.length > 0 && (
          <div style={{ marginTop: '10px', display: 'grid', gap: '6px' }}>
            {artifacts.slice(-6).map(function (artifact) {
              return (
                <div key={artifact.id} style={{ padding: '8px', borderRadius: '9px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#1e293b' }}>{artifact.title}</div>
                  <div style={{ fontSize: '12px', color: '#475569' }}>{artifact.sourceToolName || artifact.sourceToolId} · {methodPackLabel(artifact.methodPackId)}</div>
                  {artifact.learnerNote && <div style={{ marginTop: '3px', fontSize: '12px', color: '#334155' }}><strong>{_alloE2T("research_hub_ed.ui.learner_interpretation", "Learner interpretation:")}</strong> {clip(artifact.learnerNote, 220)}</div>}
                  {artifact.uncertaintyNote && <div style={{ marginTop: '3px', fontSize: '12px', color: '#92400e' }}><strong>{_alloE2T("research_hub_ed.ui.uncertainty", "Uncertainty:")}</strong> {clip(artifact.uncertaintyNote, 220)}</div>}
                </div>
              );
            })}
          </div>
        )}
        {qualitative && <div style={{ marginTop: '9px', padding: '8px', borderRadius: '9px', background: '#fdf2f8', fontSize: '12px', color: '#831843' }}><strong>{_alloE2T("research_hub_ed.ui.qualitative_plan", "Qualitative plan:")}</strong> {_alloE2T("research_hub_ed.ui.boundary", "boundary")} {qualitative.evidenceBoundary || _alloE2T("research_hub_ed.ui.not_selected", "not selected")}{_alloE2T("research_hub_ed.ui.safeguarding", "; safeguarding")} {qualitative.safeguardingAcknowledged ? 'acknowledged' : _alloE2T("research_hub_ed.ui.not_yet_acknowledged", "not yet acknowledged")}{_alloE2T("research_hub_ed.ui.selection_rationale", "; selection rationale")} {qualitative.selectionRationale ? 'present' : 'missing'}{_alloE2T("research_hub_ed.ui.discrepant_case_plan", "; discrepant-case plan")} {qualitative.discrepantCasePlan ? 'present' : 'missing'}.</div>}
        {creative && <div style={{ marginTop: '9px', padding: '8px', borderRadius: '9px', background: '#fff7ed', fontSize: '12px', color: '#9a3412' }}><strong>{_alloE2T("research_hub_ed.ui.creative_cultural_plan", "Creative/cultural plan:")}</strong> {_alloE2T("research_hub_ed.ui.mode", "mode")} {creative.inquiryMode || _alloE2T("research_hub_ed.ui.not_selected", "not selected")}{_alloE2T("research_hub_ed.ui.attribution_plan", "; attribution plan")} {creative.attributionPlan ? 'present' : 'missing'}{_alloE2T("research_hub_ed.ui.critique_plan", "; critique plan")} {creative.critiquePlan ? 'present' : 'missing'}.</div>}
        {!episodes.length && !artifacts.length && !qualitative && !creative && <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{_alloE2T("research_hub_ed.ui.no_method_episode_or_cross_tool", "No method episode or cross-tool provenance has been recorded yet.")}</p>}
      </Panel>
    );
  }
  function PortfolioStoragePanel(props) {
    var helper = window.ResearchHub && window.ResearchHub.helpers && window.ResearchHub.helpers.researchStorageHealth;
    if (typeof helper !== 'function') return null;
    var health = helper(props.journal);
    var color = health.status === 'healthy' ? '#1d4ed8' : health.status === 'warning' ? '#92400e' : '#991b1b';
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.local_portfolio_storage", "Local portfolio storage")} subtitle={health.percent + _alloE2T("research_hub_ed.ui.of_4_mb_safety_budget", "% of 4 MB safety budget")}>
        <div data-educator-storage-health="true" role="progressbar" aria-label={_alloE2T("research_hub_ed.ui.local_portfolio_storage", "Local portfolio storage")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, health.percent)} style={{ height: '7px', borderRadius: '999px', overflow: 'hidden', background: '#e2e8f0' }}><div style={{ height: '100%', width: Math.min(100, health.percent) + '%', background: color }} /></div>
        <div style={{ marginTop: '6px', fontSize: '12px', color: health.status === 'healthy' ? '#475569' : color }}>{health.status === 'healthy' ? _alloE2T("research_hub_ed.ui.storage_is_within_the_local_safety", "Storage is within the local safety budget.") : _alloE2T("research_hub_ed.ui.recommend_portfolio_export_or_artifact_archi", "Recommend portfolio export or artifact archiving before additional audio or tool captures.")}</div>
      </Panel>
    );
  }
  function IntegrationHealthPanel(props) {
    var artifacts = props.journal.capturedArtifacts || [];
    var helper = window.ResearchHub && window.ResearchHub.helpers && window.ResearchHub.helpers.assessResearchArtifactIntegration;
    if (!artifacts.length) return EmptyTrajectory('Open-source integration health', 'No approved tool artifacts yet. Contract, license, citation, and reproducibility checks appear here after capture.');
    var rows = artifacts.map(function (artifact) {
      var health = typeof helper === 'function' ? helper(artifact) : (artifact.integrationHealth || { status: 'needs_review', issues: [] });
      return { artifact: artifact, health: health };
    });
    var healthy = rows.filter(function (row) { return row.health.status === 'healthy'; }).length;
    var review = rows.filter(function (row) { return row.health.status === 'needs_review'; }).length;
    var action = rows.filter(function (row) { return row.health.status === 'action_needed'; }).length;
    return (
      <Panel helpKey="research_hub_educator_integration_health" title={_alloE2T("research_hub_ed.ui.open_source_integration_health", "Open-source integration health")} subtitle={healthy + (" " + _alloE2T("research_hub_ed.ui.healthy", "healthy ·") + " ") + review + (" " + _alloE2T("research_hub_ed.ui.review", "review ·") + " ") + action + (" " + _alloE2T("research_hub_ed.ui.action_needed", "action needed"))}>
        <div data-educator-integration-health="true" style={{ display: 'grid', gap: '7px' }}>
          {rows.slice(-10).map(function (row) {
            var artifact = row.artifact;
            var contract = artifact.integrationContract || {};
            var receipt = artifact.reproducibilityReceipt || {};
            var color = row.health.status === 'healthy' ? '#166534' : row.health.status === 'action_needed' ? '#991b1b' : '#92400e';
            return (
              <div key={artifact.id} style={{ padding: '8px 10px', borderRadius: '9px', border: '1px solid ' + color, background: color + '0d' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '12px', color: '#1e293b' }}>{artifact.sourceToolName || artifact.sourceToolId} · {artifact.sourceToolVersion || _alloE2T("research_hub_ed.ui.version_unknown", "version unknown")}</strong>
                  <span style={{ fontSize: '12px', fontWeight: 900, color: color }}>{String((row.health && row.health.status) || '').replace('_', ' ')}</span>
                </div>
                <div style={{ marginTop: '3px', fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.contract_v", "Contract v")}{contract.schemaVersion || '?'} {_alloE2T("research_hub_ed.ui.license", "· license:")} {(contract.license && (contract.license.spdx || contract.license.name)) || 'missing'} {_alloE2T("research_hub_ed.ui.citation", "· citation:")} {contract.citation && contract.citation.text ? 'declared' : 'missing'} {_alloE2T("research_hub_ed.ui.reproducibility", "· reproducibility:")} {receipt.status || 'missing'}
                  <span> {_alloE2T("research_hub_ed.ui.review_after", "· review after:")} {contract.reviewAfter || 'unknown'}</span>
                </div>
                {receipt.missingFields && receipt.missingFields.length > 0 && <div style={{ marginTop: '3px', fontSize: '12px', color: '#92400e' }}><strong>{_alloE2T("research_hub_ed.ui.receipt_gaps", "Receipt gaps:")}</strong> {receipt.missingFields.join(', ')}</div>}
                {artifact.privacyFindings && artifact.privacyFindings.length > 0 && <div style={{ marginTop: '3px', fontSize: '12px', color: '#5b21b6' }}><strong>{_alloE2T("research_hub_ed.ui.privacy_controls", "Privacy controls:")}</strong> {artifact.privacyFindings.map(function (finding) { return finding.code; }).join(', ')}</div>}
                {artifact.legacyProvenance && <div style={{ marginTop: '3px', fontSize: '12px', color: '#92400e' }}><strong>{_alloE2T("research_hub_ed.ui.legacy_metadata", "Legacy metadata:")}</strong> {artifact.legacyProvenance.reason}{artifact.legacyContextNote ? (" " + _alloE2T("research_hub_ed.ui.learner_context_attached", "Learner context attached.")) : ''}</div>}
                {row.health.issues && row.health.issues.length > 0 && <ul style={{ margin: '4px 0 0', paddingLeft: '17px', fontSize: '12px', color: '#475569' }}>{row.health.issues.map(function (issue) { return <li key={issue.code}>{issue.message}</li>; })}</ul>}
              </div>
            );
          })}
        </div>
        <Note>{_alloE2T("research_hub_ed.ui.health_reflects_declared_metadata_and_portfo", "Health reflects declared metadata and portfolio completeness; it does not independently certify a tool’s scientific validity or security.")}</Note>
      </Panel>
    );
  }
  var _RESEARCH_HUB_EDUCATOR_A11Y_CSS = `
[data-research-hub-educator="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-research-hub-educator="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
.theme-dark [data-research-hub-educator="true"],
.theme-dark [data-research-hub-educator="true"] > div,
.theme-dark [data-research-hub-educator="true"] details {
  color: #f1f5f9 !important;
}
.theme-dark [data-research-hub-educator="true"] > div:not(:first-child),
.theme-dark [data-research-hub-educator="true"] details,
.theme-dark [data-research-hub-educator="true"] [data-educator-scorecard="true"] > div,
.theme-dark [data-research-hub-educator="true"] [data-educator-integration-health="true"] > div {
  background: #1e293b !important;
  border-color: #475569 !important;
  color: #f1f5f9 !important;
}
.theme-dark [data-research-hub-educator="true"] :is(h4, p, div, span, strong, li, summary):not(button):not(button *) {
  color: #e2e8f0 !important;
}
.theme-dark [data-research-hub-educator="true"] button {
  background: #1e293b !important;
  color: #f8fafc !important;
  border-color: #64748b !important;
}
.theme-contrast [data-research-hub-educator="true"] > div,
.theme-contrast [data-research-hub-educator="true"] details,
.theme-contrast [data-research-hub-educator="true"] [data-educator-scorecard="true"] > div,
.theme-contrast [data-research-hub-educator="true"] [data-educator-integration-health="true"] > div {
  background: #000000 !important;
  background-image: none !important;
  border-color: #ffff00 !important;
  color: #ffff00 !important;
}
.theme-contrast [data-research-hub-educator="true"] :is(h4, p, div, span, strong, li, summary):not(button):not(button *) {
  color: #ffff00 !important;
}
.theme-contrast [data-research-hub-educator="true"] button {
  background: #000000 !important;
  color: #00ff00 !important;
  border: 2px solid #00ff00 !important;
}
.theme-contrast [data-research-hub-educator="true"] :focus-visible,
[data-research-hub-educator="true"][data-reading-theme="highContrast"] :focus-visible {
  outline: 3px solid #ffff00 !important;
  outline-offset: 2px !important;
}
[data-research-hub-educator="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) > div:not(:first-child),
[data-research-hub-educator="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) details,
[data-research-hub-educator="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-educator-scorecard="true"] > div,
[data-research-hub-educator="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-educator-integration-health="true"] > div {
  background: var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important;
  border-color: var(--allo-rt-border, #cbd5e1) !important;
  color: var(--allo-rt-fg, #0f172a) !important;
}
[data-research-hub-educator="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) > div:not(:first-child) :is(h4, p, div, span, strong, li, summary):not(button):not(button *),
[data-research-hub-educator="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) details :is(p, li, summary, em) {
  color: var(--allo-rt-fg, #0f172a) !important;
}
[data-research-hub-educator="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) button {
  background: var(--allo-rt-surface-raised, var(--allo-rt-surface, #f8fafc)) !important;
  color: var(--allo-rt-fg, #0f172a) !important;
  border-color: var(--allo-rt-border, #94a3b8) !important;
}
@media (forced-colors: active) {
  [data-research-hub-educator="true"] [role="progressbar"] {
    border: 1px solid CanvasText !important;
    forced-color-adjust: none;
  }
  [data-research-hub-educator="true"] [role="progressbar"] > div {
    background: Highlight !important;
  }
  [data-research-hub-educator="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-research-hub-educator="true"],
  [data-research-hub-educator="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;
  function _ensureResearchHubEducatorA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-research-hub-educator-a11y-css')) return;
    var s = document.createElement('style');
    s.id = 'allo-research-hub-educator-a11y-css';
    s.textContent = _RESEARCH_HUB_EDUCATOR_A11Y_CSS;
    document.head.appendChild(s);
  }

  function DashboardRoot(props) {
    var ctx = props.ctx;
    var t = ctx.t;
    var j = ctx.journal;
    var onExit = ctx.onExit;
    var lane = j.activeLane;
    var bt = useEducatorBionic();
    var _rt = useState(function () {
      try {
        if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
          return (window.__alloReadingSettings.get() || {}).readingTheme || 'default';
        }
      } catch (_) {}
      return 'default';
    });
    var readingTheme = _rt[0]; var setReadingTheme = _rt[1];
    var _copied = useState(false);
    var copiedSummary = _copied[0];
    var setCopiedSummary = _copied[1];
    var mountedRef = useRef(true);
    var copyTimerRef = useRef(null);
    useEffect(function () {
      _ensureResearchHubEducatorA11yCss();
      mountedRef.current = true;
      var syncRt = function () {
        try {
          if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
            setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || 'default');
          }
        } catch (_) {}
      };
      syncRt();
      if (typeof window !== 'undefined') {
        window.addEventListener('alloflow:reading-settings-changed', syncRt);
        window.addEventListener('alloflow:module-registry-changed', syncRt);
      }
      return function () {
        mountedRef.current = false;
        if (typeof window !== 'undefined') {
          window.removeEventListener('alloflow:reading-settings-changed', syncRt);
          window.removeEventListener('alloflow:module-registry-changed', syncRt);
        }
        if (copyTimerRef.current) { clearTimeout(copyTimerRef.current); copyTimerRef.current = null; }
      };
    }, []);

    var scorecard = useMemo(function () {
      var loopCount = (j.loopBacks || []).length;
      var revisionCount = (j.modelSnapshots || []).length + (j.buildLog || []).length + (j.failureLog || []).length;
      (j.claimEvidenceLinks || []).forEach(function (l) {
        revisionCount += (l.qualifierRevisionLog || []).length + (l.warrantRevisionLog || []).length;
      });
      var evidenceCount = (j.sources || []).length + (j.capturedArtifacts || []).length + (j.claimEvidenceLinks || []).length;
      var aiHist = j.aiHistory || [];
      var aiBlocked = aiHist.filter(function (h) { return h && h.blocked; }).length;
      return {
        loopCount: loopCount,
        revisionCount: revisionCount,
        evidenceCount: evidenceCount,
        aiDone: aiHist.length - aiBlocked,
        aiBlocked: aiBlocked,
      };
    }, [j]);

    var handleCopySummary = function () {
      copyTextSafely(buildInquirySummaryText(j)).then(function (ok) {
        if (!ok || !mountedRef.current) return;
        setCopiedSummary(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(function () {
          copyTimerRef.current = null;
          if (mountedRef.current) setCopiedSummary(false);
        }, 2200);
      });
    };

    return (
      <div data-research-hub-educator="true" data-help-key="research_hub_educator_dashboard" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <DashboardHeader journal={j} />
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <button type="button" onClick={onExit}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 transition-colors motion-reduce:transition-none"
            style={{
              minHeight: '44px', display: 'inline-flex', alignItems: 'center',
              padding: '8px 16px', borderRadius: '999px',
              background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1',
              fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
            {'\u{2190} '}{t('research_hub.educator_view_exit') || 'Return to student view'}
          </button>
          <button type="button" onClick={handleCopySummary}
            data-educator-copy-summary="true"
            data-help-key="research_hub_educator_copy_summary"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 transition-colors motion-reduce:transition-none"
            style={{
              minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '8px 16px', borderRadius: '999px',
              background: copiedSummary ? '#ecfdf5' : '#ffffff',
              color: copiedSummary ? '#065f46' : '#1e293b',
              border: '1px solid ' + (copiedSummary ? '#34d399' : '#cbd5e1'),
              fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
            {copiedSummary ? _alloE2T("research_hub_ed.ui.copied_summary", "✓ Copied summary") : _alloE2T("research_hub_ed.ui.copy_inquiry_summary", "📋 Copy inquiry summary")}
          </button>
        </div>

        <div data-educator-scorecard="true" data-help-key="research_hub_educator_scorecard" role="group" aria-label={_alloE2T("research_hub_ed.ui.inquiry_health_snapshot", "Inquiry health snapshot")} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#5b21b6' }}>{scorecard.loopCount}</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#4c1d95' }}>{_alloE2T("research_hub_ed.ui.loop_backs_2", "Loop-backs")}</div>
          </div>
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#ecfeff', border: '1px solid #a5f3fc' }}>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#155e75' }}>{scorecard.revisionCount}</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#164e63' }}>{_alloE2T("research_hub_ed.ui.revisions_builds", "Revisions & builds")}</div>
          </div>
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#166534' }}>{scorecard.evidenceCount}</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#14532d' }}>{_alloE2T("research_hub_ed.ui.sources_artifacts", "Sources & artifacts")}</div>
          </div>
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #cbd5e1' }}>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#1e293b' }}>{scorecard.aiDone}{scorecard.aiBlocked > 0 ? ' / ' + scorecard.aiBlocked + ' gated' : ''}</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>{_alloE2T("research_hub_ed.ui.ai_scaffolding", "AI scaffolding")}</div>
          </div>
        </div>

        <GradingPrincipleBanner />
        <MethodProvenancePanel journal={j} />
        <PortfolioStoragePanel journal={j} />
        <IntegrationHealthPanel journal={j} />

        {/* Lane-specific trajectory */}
        {lane === 'scientific' && <ModelTrajectoryPanel journal={j} />}
        {lane === 'engineering' && <BuildTestTrajectoryPanel journal={j} />}
        {lane === 'humanities' && <WarrantTrajectoryPanel journal={j} />}
        {!lane && (
          <div style={{ padding: '12px', borderRadius: '12px',
            background: '#f8fafc', border: '1px solid #cbd5e1',
            fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{bt(_alloE2T("research_hub_ed.ui.no_active_lane_cross_lane_panels", "No active lane. Cross-lane panels below still show loop-back density and AI usage shape across whichever lanes the student has worked in."))}</div>
        )}

        {/* Cross-lane panels (always shown) */}
        <LoopBackPanel journal={j} />
        <AiUsagePanel journal={j} />

        {/* If the student worked in multiple lanes, also show the others' headlines */}
        {lane !== 'scientific' && (j.modelSnapshots || []).length > 0 && (
          <ModelTrajectoryPanel journal={j} />
        )}
        {lane !== 'engineering' && (j.buildLog || []).length > 0 && (
          <BuildTestTrajectoryPanel journal={j} />
        )}
        {lane !== 'humanities' && ((j.claimEvidenceLinks || []).length > 0 || (j.sources || []).length > 0) && (
          <WarrantTrajectoryPanel journal={j} />
        )}

        <AntiPatternsBanner />
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Register
  // ───────────────────────────────────────────────────────────────────────
  window.ResearchHub.registerEducatorView({
    label: _alloE2T("research_hub_ed.ui.inquiry_health_dashboard", "Inquiry Health Dashboard"),
    render: function (ctx) {
      return <DashboardRoot ctx={ctx} />;
    },
    __tier: 2,
  });

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.ResearchHubEducator = { __tier: 2 };

  console.log('[CDN] ResearchHubEducator loaded (Tier 2)');
})();
