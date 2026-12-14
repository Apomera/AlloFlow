import { withLiveRouting } from './helpers/live_session_routing.js';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { readHostSource, readFileSync as readSourceFile } from './helpers/host_source.js';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const read = file => readSourceFile(path.join(process.cwd(), file), 'utf8');
// Organizer live handlers moved to host_handlers_source.jsx (09-13); read them inlined at their shims.
const host = withLiveRouting(readHostSource('AlloFlowANTI.txt'));
// Live Session dock was extracted from ANTI into its own CDN view module; pins follow the code.
const liveDock = read('view_live_session_dock_source.jsx');
const renderer = read('view_renderers_source.jsx');
const rules = read('firestore.rules');
const mailbox = read('apps_script/session_mailbox/Code.gs');

describe('visual organizer live activity contract', () => {
  it('binds every arm to one activity and exact organizer resource', () => {
    expect(host).toContain('let interactiveOrganizer = type ? { type, activityId, resourceId, resourceRevision, structureType, armedAt } : null;');
    // 1d424a800 (09-20) releases the stall watch (`&& _stallWatchOff()`) on every not-this-resource guard, and
    // 75455e10f (09-17) compares the arm with the RENDERED (normalized) structure type.
    expect(host).toContain("if (remote.resourceId && String(generatedContent?.id || '') !== String(remote.resourceId) && _stallWatchOff()) return;");
    expect(host).toContain("const renderedStructureType = window.AlloModules?.ViewRenderers?.normalizeVisualOrganizerData?.(generatedContent?.data)?.structureType || generatedContent?.data?.structureType;");
    expect(host).toContain("if (remote.structureType && String(renderedStructureType || '') !== String(remote.structureType) && _stallWatchOff()) return;");
    expect(host).toContain("if (remote.resourceRevision && getLiveOrganizerResourceRevision(generatedContent) !== String(remote.resourceRevision) && _stallWatchOff()) return;");
    expect(host).toContain("const organizerResourceId = String(data.interactiveOrganizer?.resourceId || '');");
    expect(host).toContain('else if (data.mode === \'sync\' && data.currentResourceId)');
  });

  it('rejects stale same-id resources and organizer/activity type mismatches', () => {
    expect(host).toContain('const LIVE_ORGANIZER_STRUCTURE_TYPES = Object.freeze({');
    for (const type of ['venn', 'tchart', 'cesort', 'pipeline', 'conceptmap', 'outline', 'fishbone', 'problemsolution', 'frayer', 'seethinkwonder', 'storymap', 'strandchallenge3d', 'conceptrecall3d', 'palacerecall']) {
      expect(host).toContain(`${type}: new Set(`);
    }
    expect(host).toContain('const getLiveOrganizerResourceRevision = (resource) => {');
    expect(host).toContain('const getLiveOrganizerReadiness = (type, resource) => {');
    expect(host).toContain("throw new Error('The latest organizer changes are still syncing. Wait a moment and try again.')");
    expect(host).toContain('currentGenContentRevisionRef.current !== organizerResourceRevision');
    expect(host).toContain('const organizerResourceIsCurrent = !!organizerResource');
  });

  it('keeps malformed arms retryable until their resource and game data are ready', () => {
    const readinessAt = host.indexOf('if (!getLiveOrganizerReadiness(remote.type, generatedContent).ok && _stallWatchOff()) return;');
    const vennReadyAt = host.indexOf('if (!isPlayableInteractiveVennData(syncedGameData)) return;', readinessAt);
    const consumedAt = host.indexOf('lastSeenInteractiveArmRef.current = remote.armedAt;', readinessAt);
    expect(readinessAt).toBeGreaterThan(0);
    expect(vennReadyAt).toBeGreaterThan(readinessAt);
    expect(consumedAt).toBeGreaterThan(vennReadyAt);
  });

  it('does not claim a launch or stop until the shared write succeeds', () => {
    expect(host).toContain("setInteractiveOrganizerSync({ status: type ? 'starting' : 'stopping'");
    expect(host).toContain("await window.__alloWriteToSession(sessionRef, { interactiveOrganizer });");
    expect(host).toContain("setInteractiveOrganizerSync({ status: 'live', type, activityId, error: null });");
    expect(host).toContain('The activity could not be stopped and remains live. Please try again.');
    expect(renderer).not.toMatch(/setIsInteractive[A-Za-z]+\(true\);[^\n]{0,120}_broadcastInteractiveOrganizer\('/);
  });

  it('reports privacy-safe loading, ready, failed, and completion receipts to the teacher dock', () => {
    expect(host).toContain("writeInteractiveOrganizerLaunchStatus('loading')");
    expect(host).toContain("writeInteractiveOrganizerLaunchStatus('ready')");
    expect(host).toContain("writeInteractiveOrganizerLaunchStatus('failed')");
    expect(host).toContain("[`roster.${user.uid}.organizerProgress`]: receipt");
    expect(host).toContain("status: isAttempt ? 'attempted' : 'complete'");
    expect(liveDock).toContain("'Organizer ready'");
    expect(liveDock).toContain("'Organizer failed to open'");
    expect(liveDock).toContain("'Organizer working'");
    expect(host).toContain("'organizerProgress',");
  });

  it('keeps launch receipts monotonic and times out unresolved resource delivery', () => {
    const statusAt = indexOfOrThrow(host, 'writeInteractiveOrganizerLaunchStatus', { file: 'AlloFlowANTI.txt' });
    const effectAt = indexOfOrThrow(host, 'if (!remote || !remote.type) {', { from: statusAt, file: 'AlloFlowANTI.txt' });
    const alreadyOpenedAt = indexOfOrThrow(host, 'if (remote.armedAt === lastSeenInteractiveArmRef.current && !isTargetedRetry) return;', { from: effectAt, file: 'AlloFlowANTI.txt' });
    const loadingAt = indexOfOrThrow(host, "writeInteractiveOrganizerLaunchStatus('loading');", { from: effectAt, file: 'AlloFlowANTI.txt' });
    const resourceCheckAt = indexOfOrThrow(host, "if (remote.resourceId && String(generatedContent?.id || '') !== String(remote.resourceId) && _stallWatchOff()) return;", { from: effectAt, file: 'AlloFlowANTI.txt' });
    expect(alreadyOpenedAt).toBeGreaterThan(effectAt);
    expect(loadingAt).toBeGreaterThan(alreadyOpenedAt);
    expect(resourceCheckAt).toBeGreaterThan(loadingAt);
    // 1d424a800: the deadline now names the activity it fails.
    expect(host.slice(loadingAt, resourceCheckAt)).toContain('timeout: setTimeout(() => handleInteractiveOrganizerFailed(remote.activityId), 16000)');
  });

  it('uses the session envelope as the only teacher live-state authority', () => {
    expect(host).toContain('const _setOnlyInteractiveOrganizer = (type = null) => {');
    expect(host).toContain('_setOnlyInteractiveOrganizer(remote.type);');
    expect(host).toContain('_setOnlyInteractiveOrganizer(null);');
    // The status chip is a plain render helper now (not a component), still with its Stop control.
    expect(renderer).toContain('const renderLiveOrganizerStatus = (type) => {');
    expect(renderer).toContain("<button type=\"button\" onClick={() => _broadcastInteractiveOrganizer(null)}");
    expect(renderer).toContain('Stop for students');
    expect(host).toContain('Teacher preview closed. The activity is still live for students');
  });

  it('keeps the running organizer observable and stoppable from the global live dashboard', () => {
    expect(host).toContain('const summarizeLiveOrganizerProgress = ({ roster, interactiveOrganizer } = {}) => {');
    expect(host).toContain('const liveOrganizerSummary = summarizeLiveOrganizerProgress({ roster: rosterEntries, interactiveOrganizer: liveOrganizer });');
    expect(liveDock).toContain('Live organizer activity');
    expect(liveDock).toContain('Student activity launch summary');
    expect(liveDock).toContain('handleRestoreView(organizerResource, { suppressLiveFollow: true });');
    // Stop now asks for a second press before it ends the activity for everyone.
    expect(liveDock).toContain("if (!confirmStopOrganizer) { setConfirmStopOrganizer(true); return; }\n                                setConfirmStopOrganizer(false);\n                                broadcastInteractiveOrganizer(null);");
    for (const status of ['complete', 'attempted', 'ready', 'working', 'loading', 'failed', 'pending']) {
      expect(liveDock).toContain(`{ key: '${status}'`);
    }
  });

  it('aggregates only current-activity receipts and treats stale or missing receipts as waiting', () => {
    const extractConstFunction = (name, nextName) => sliceBetween(host, `const ${name} =`, `const ${nextName} =`, { file: 'AlloFlowANTI.txt', label: name });
    const normalizeSource = extractConstFunction('normalizeLiveOrganizerProgress', 'summarizeLiveOrganizerProgress');
    const summarizeSource = extractConstFunction('summarizeLiveOrganizerProgress', 'mergeLiveQuizEvidenceResponse');
    const summarize = new Function(
      'LIVE_ORGANIZER_TYPES',
      'LIVE_ORGANIZER_GAME_TYPES',
      `${normalizeSource}\n${summarizeSource}\nreturn summarizeLiveOrganizerProgress;`,
    )(new Set(['tchart']), { tchart: new Set(['tchartSort']) });
    const activityId = 'organizer:test:tchart:current';
    const receipt = status => ({ activityId, type: 'tchart', gameType: null, status, score: 0, correct: 0, total: 0, attempts: 0, at: 10 });
    expect(summarize({
      interactiveOrganizer: { activityId },
      roster: {
        ready: { organizerProgress: receipt('ready') },
        complete: { organizerProgress: receipt('complete') },
        failed: { organizerProgress: receipt('failed') },
        stale: { organizerProgress: { ...receipt('ready'), activityId: 'organizer:test:tchart:old' } },
        missing: {},
      },
    })).toEqual({ total: 5, pending: 2, loading: 0, ready: 1, failed: 1, working: 0, attempted: 0, complete: 1 });
  });

  it('requires semantically playable organizer sections rather than only a global card count', () => {
    const start = indexOfOrThrow(host, 'const getLiveOrganizerReadiness =', { file: 'AlloFlowANTI.txt' });
    const readinessSrc = sliceBetween(host, 'const getLiveOrganizerReadiness =', 'const normalizeLiveOrganizerProgress =', { file: 'AlloFlowANTI.txt' });
    // The refusal messages go through the host's module-level t() shim (window.__alloT once the
    // app has rendered, else the string fallback or undefined), declared earlier in the file.
    const shimStart = indexOfOrThrow(host, 'function t(key, paramsOrFallback, maybeParams) {', { file: 'AlloFlowANTI.txt' });
    const shimSrc = sliceBetween(host, 'function t(key, paramsOrFallback, maybeParams) {', '\nfunction _upgradeAIBackend() {', { file: 'AlloFlowANTI.txt' });
    expect(shimStart).toBeLessThan(start);
    const readiness = new Function(
      'LIVE_ORGANIZER_TYPES',
      'LIVE_ORGANIZER_STRUCTURE_TYPES',
      '_liveOrganizerText',
      `${shimSrc}\n${readinessSrc}\nreturn getLiveOrganizerReadiness;`,
    )(
      new Set(['tchart', 'cesort', 'frayer', 'conceptrecall3d']),
      {
        tchart: new Set(['T-Chart']),
        cesort: new Set(['Cause and Effect']),
        frayer: new Set(['Frayer Model']),
        conceptrecall3d: new Set(['3D Concept Space']),
      },
      value => String(typeof value === 'object' && value ? value.text || value.label || '' : value || '').trim(),
    );
    const resource = (structureType, branches, extra = {}) => ({ type: 'outline', data: { structureType, branches, ...extra } });
    expect(readiness('tchart', resource('T-Chart', [
      { items: ['A', 'B', 'C', 'D'] }, { items: [] },
    ])).ok).toBe(false);
    expect(readiness('tchart', resource('T-Chart', [
      { items: ['A', 'B'] }, { items: ['C', 'D'] },
    ])).ok).toBe(true);
    expect(readiness('cesort', resource('Cause and Effect', [
      { role: 'cause', items: ['A', 'B', 'C', 'D'] }, { role: 'effect', items: [] },
    ])).ok).toBe(false);
    expect(readiness('frayer', resource('Frayer Model', [
      { items: ['A'] }, { items: ['B'] }, { items: ['C'] }, { items: [] },
    ])).ok).toBe(false);
    const conceptSpace = resource('3D Concept Space', [{ items: ['one', 'two'] }], {
      conceptArt: { root: {}, b0: {}, b0_i0: {}, orphan: {} },
    });
    expect(readiness('conceptrecall3d', conceptSpace).ok).toBe(true);
    expect(readiness('conceptrecall3d', { ...conceptSpace, data: { ...conceptSpace.data, conceptArt: { root: {}, orphan1: {}, orphan2: {} } } }).ok).toBe(false);
  });

  it('retries only waiting or failed students without cycling the live activity', () => {
    expect(host).toContain('const getRetryableLiveOrganizerUids = ({ roster, interactiveOrganizer } = {}) => {');
    expect(host).toContain('interactiveOrganizer: { ...remote, retryAt, retryUids }');
    // 0a7ad5f051 wrapped the dock and renderer labels.
    expect(liveDock).toContain('_alloW2T("live_dock.ui.retry_waiting_failed", "Retry waiting/failed ({v1})", { v1: retryableLiveOrganizerUids.length })');
    expect(host).toContain('if (remote.armedAt === lastSeenInteractiveArmRef.current && !isTargetedRetry) return;');
    expect(host).toContain('if (isTargetedRetry) lastSeenInteractiveRetryRef.current = retryToken;');
    const retrySrc = sliceBetween(host, 'const normalizeLiveOrganizerProgress =', 'const mergeLiveQuizEvidenceResponse =', { file: 'AlloFlowANTI.txt' });
    const retryable = new Function(
      'LIVE_ORGANIZER_TYPES',
      'LIVE_ORGANIZER_GAME_TYPES',
      `${retrySrc}\nreturn getRetryableLiveOrganizerUids;`,
    )(new Set(['tchart']), { tchart: new Set(['tchartSort']) });
    const activityId = 'organizer:test:tchart:current';
    const receipt = status => ({ activityId, type: 'tchart', gameType: null, status, score: 0, correct: 0, total: 0, attempts: 0, at: 10 });
    expect(retryable({
      interactiveOrganizer: { activityId },
      roster: {
        waiting: {}, failed: { organizerProgress: receipt('failed') }, ready: { organizerProgress: receipt('ready') },
        working: { organizerProgress: receipt('working') }, complete: { organizerProgress: receipt('complete') },
      },
    })).toEqual(['waiting', 'failed']);
  });

  it('remotely arms 3D Concept Recall separately from Strand Challenge', () => {
    expect(host).toContain("conceptrecall3d: new Set(['conceptRecall', 'conceptRecallAttempt'])");
    expect(host).toContain('conceptrecall3d: setIsInteractiveConceptRecall3d');
    expect(renderer).toContain("_broadcastInteractiveOrganizer('conceptrecall3d')");
    expect(renderer).toContain('recallArmed={!!isInteractiveConceptRecall3d}');
    expect(renderer).toContain('if (recallArmed && !isTeacherMode && !recall');
  });

  it('uses the authoritative readiness contract in Memory Palace and both 3D Concept Space launches', () => {
    expect(host).toContain('getLiveOrganizerReadiness,\n        handleInteractiveOrganizerReady');
    // 75455e10f (09-17): launches read readiness through _readinessFor, bound to the resolved organizer resource.
    expect(renderer).toContain('const _readinessFor = (activityType) => _liveReadinessFor(activityType, organizerResource);');
    expect(renderer).toContain("liveRecallReadiness={_readinessFor('palacerecall')}");
    expect(renderer).toContain("challengeLiveReadiness={_readinessFor('strandchallenge3d')}");
    expect(renderer).toContain("recallLiveReadiness={_readinessFor('conceptrecall3d')}");
    expect(renderer).toContain('challengeLiveReadiness?.ok === false');
    expect(renderer).toContain('recallLiveReadiness?.ok === false');
    expect(renderer).toContain('liveRecallReadiness?.ok === false');
    expect(renderer).toContain('{_alloW2T("renderers.ui.strand_challenge", "Strand Challenge:")} {challengeLiveReadiness.message}');
    expect(renderer).toContain('{_alloW2T("renderers.ui.concept_recall", "Concept Recall:")} {recallLiveReadiness.message}');
    expect(renderer).toContain('{_alloW2T("renderers.ui.recall_walk", "Recall walk:")} {liveRecallReadiness.message}');
  });

  it('uses the authoritative readiness contract for every 2D organizer launch control', () => {
    expect(renderer).toContain('const activityTypeByStructure = {');
    expect(renderer).toContain('const organizerLaunchReadiness = organizerActivityType ? _readinessFor(organizerActivityType) : { ok: true };');
    // f5b045fc9 (09-20): the launch awaits the live broadcast (preview opens only after delivery succeeds) and two
    // more controls (local practice + one more launch button) share the readiness gate: 11 -> 13.
    expect(renderer).toContain('const _startOrganizerGame = async (activityType, startLocal, activityConfig = null) => {');
    expect(renderer).toContain('id="game-btn-readiness" role="status"');
    expect(renderer.match(/disabled=\{!organizerLaunchReadiness\.ok\}/g)).toHaveLength(13);
    for (const type of ['pipeline', 'tchart', 'fishbone', 'problemsolution', 'conceptmap', 'frayer', 'seethinkwonder', 'storymap', 'outline']) {
      expect(renderer).toContain(`_startOrganizerGame('${type}'`);
      expect(renderer).not.toContain(`_broadcastInteractiveOrganizer('${type}')`);
    }
    expect(renderer.match(/_startOrganizerGame\('cesort'/g)).toHaveLength(2);
    expect(renderer).not.toContain("_broadcastInteractiveOrganizer('cesort')");
  });

  it('shape-validates receipts on Firebase and Class Mailbox paths', () => {
    expect(rules).toContain('function validOrganizerProgress(progress)');
    expect(rules).toContain("'organizerProgress' in next");
    expect(rules).toContain('validOrganizerProgress(next.organizerProgress)');
    expect(rules).toContain('boundedMetric(next.organizerProgress.at, 999999999999999)');
    expect(mailbox).toContain('function validOrganizerProgressValue(value)');
    expect(mailbox).toContain("if (field === 'organizerProgress') return validOrganizerProgressValue(value);");
    expect(mailbox).toContain('organizerProgress: 1');
  });
});
