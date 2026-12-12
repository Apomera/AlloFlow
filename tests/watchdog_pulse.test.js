// Fix A (2026-06-21): the dead-man watchdog resets only on 'alloflow:pipeline-warn', which _pipeLog
// fires on call start/done/step events. The [Retry]/[GeminiGate] throttle events are plain warnLog and
// never pulsed it — so under a sustained Canvas 401 throttle, every call stuck retrying for >8 min with
// no _pipeLog event read as "silence" and the watchdog cleared a slow-but-progressing run (the false
// "premature bail"). A retry is activity → it must pulse the watchdog.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sliceBetween } from './helpers/anchored_slice.js';

const pipe =readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
const monitorSource = readFileSync('remediation_modules/pipeline/07_pdf_repair_monitor.js', 'utf8');

const misc = readFileSync(resolve(process.cwd(), 'misc_handlers_source.jsx'), 'utf8');

const gateStart = pipe.indexOf('var _GEMINI_MAX_CONCURRENT = 3;');
const gateEnd = pipe.indexOf('var _pulsePipelineWatchdog');
const gateBlock = pipe.slice(gateStart, gateEnd);

function makeQueuedHeartbeatGate() {
  let now = 1000;
  let nextTimerId = 1;
  const timers = new Map();
  const pulses = [];
  const fakeSetTimeout = (fn, delay) => {
    const id = nextTimerId++;
    timers.set(id, { fn, dueAt: now + Math.max(0, Number(delay) || 0) });
    return id;
  };
  const fakeClearTimeout = (id) => { timers.delete(id); };
  const advance = (ms) => {
    const target = now + ms;
    while (true) {
      let selectedId = null;
      let selected = null;
      for (const [id, timer] of timers) {
        if (timer.dueAt <= target && (!selected || timer.dueAt < selected.dueAt)) {
          selectedId = id;
          selected = timer;
        }
      }
      if (!selected) break;
      now = selected.dueAt;
      timers.delete(selectedId);
      selected.fn();
    }
    now = target;
  };
  const factory = new Function(
    'warnLog', '_pipelineStats', '_pipeLog', 'setTimeout', 'clearTimeout', 'Date',
    '_usesLocalTextBackend', '_pulsePipelineWatchdog',
    gateBlock +
      '\nreturn {' +
      ' acquire: _acquireGeminiSlot, release: _releaseGeminiSlot,' +
      ' state: function () { return { inFlight: _geminiInFlight, waiters: _geminiWaiters.length }; }' +
      ' };'
  );
  const api = factory(
    () => {}, {}, () => {}, fakeSetTimeout, fakeClearTimeout, { now: () => now }, () => false,
    (owner) => pulses.push({ owner, at: now }),
  );
  return { api, pulses, advance, pendingTimers: () => timers.size };
}

const flush = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };

describe('the retry path pulses the dead-man watchdog (fix A)', () => {
  it('defines _pulsePipelineWatchdog that dispatches alloflow:pipeline-warn', () => {
    // f5b045fc9 (2026-09-20) added an optional queued-wait state argument for the heartbeat.
    expect(pipe).toMatch(/var _pulsePipelineWatchdog = function \(owner(?:, waitState)?\) \{/);
    // The body grew (queue/pacing/recovery wording), so check the dispatch inside the function itself.
    const body = sliceBetween(pipe, 'var _pulsePipelineWatchdog = function', '\n  };', { file: 'doc_pipeline_source.jsx', label: '_pulsePipelineWatchdog body' });
    expect(body.includes("window.dispatchEvent(new CustomEvent('alloflow:pipeline-warn'"), 'pulse dispatches the heartbeat').toBe(true);
  });
  it('is called on BOTH the canvas-auth retry and the generic transient retry', () => {
    // canvas-auth retry branch (before the backoff sleep)
    expect(pipe).toMatch(/_pulsePipelineWatchdog\(owner\);[\s\S]{0,300}setTimeout\(r, _backoff\)/);
    // generic transient retry branch
    expect(pipe).toMatch(/_pulsePipelineWatchdog\(owner\); \/\/ a retry is activity \(fix A\)/);
  });
  it('the watchdog still re-arms on alloflow:pipeline-warn (the heartbeat it listens to)', () => {
    expect(monitorSource).toMatch(/addEventListener\('alloflow:pipeline-warn', onActivity\)/);
    expect(monitorSource).toContain('const dueAt = Math.max(lastAcceptedActivityAt + IDLE_LIMIT, wakeGraceUntil);');
  });
});

describe('queued Gemini calls keep their owning remediation lease alive', () => {
  it('BEHAVIORAL: a call queued behind foreign owners for more than eight minutes emits only owner-matching pulses', async () => {
    const g = makeQueuedHeartbeatGate();
    const foreignOwners = [1, 2, 3].map((n) => ({ runId: 'foreign-' + n, documentEpoch: 7 }));
    const owner = { runId: 'target-run', documentEpoch: 7 };
    for (const foreignOwner of foreignOwners) g.api.acquire(null, 'foreign call', foreignOwner);
    const queued = g.api.acquire(null, 'target call', owner);
    expect(g.api.state()).toEqual({ inFlight: 3, waiters: 1 });

    g.advance(9 * 60 * 1000);
    const accepted = g.pulses.filter((pulse) =>
      pulse.owner && pulse.owner.runId === owner.runId && pulse.owner.documentEpoch === owner.documentEpoch
    );
    expect(accepted.length).toBeGreaterThan(8);
    expect(accepted.every((pulse) => pulse.owner === owner)).toBe(true);
    for (let i = 1; i < accepted.length; i++) {
      expect(accepted[i].at - accepted[i - 1].at).toBeLessThanOrEqual(30000);
    }

    g.api.release();
    await queued;
    await flush();
    const countAfterStart = g.pulses.filter((pulse) => pulse.owner === owner).length;
    g.advance(2 * 60 * 1000);
    expect(g.pulses.filter((pulse) => pulse.owner === owner)).toHaveLength(countAfterStart);
    expect(g.pendingTimers()).toBe(0);
  });

  it('BEHAVIORAL: aborting a queued owner rejects immediately and clears its heartbeat timer', async () => {
    const g = makeQueuedHeartbeatGate();
    for (let i = 0; i < 3; i++) g.api.acquire(null, 'foreign-' + i, { runId: 'foreign-' + i, documentEpoch: 4 });
    const owner = { runId: 'cancelled-run', documentEpoch: 4 };
    const controller = new AbortController();
    let error = null;
    const queued = g.api.acquire(controller.signal, 'cancel me', owner).catch((err) => { error = err; });
    expect(g.api.state().waiters).toBe(1);
    expect(g.pendingTimers()).toBe(1);
    controller.abort();
    await queued;
    await flush();
    expect(error && error.name).toBe('AbortError');
    expect(g.api.state().waiters).toBe(0);
    expect(g.pendingTimers()).toBe(0);
    const pulseCount = g.pulses.filter((pulse) => pulse.owner === owner).length;
    g.advance(2 * 60 * 1000);
    expect(g.pulses.filter((pulse) => pulse.owner === owner)).toHaveLength(pulseCount);
  });

  it('BEHAVIORAL: a call the pump admits at once, or within the grace period, never pulses; a long wait pulses first at 5s (2026-09-06)', async () => {
    // Pulsing at enqueue stamped every healthy call 'throttled' for a moment (and for the whole
    // stagger gap), so the view's amber "Waiting safely: Rate-limit cooldown in progress" box
    // flashed before every request of a run that was not throttled at all.
    const g = makeQueuedHeartbeatGate();
    const owner = { runId: 'prompt-run', documentEpoch: 9 };
    const admitted = g.api.acquire(null, 'admitted at once', owner);
    await admitted;
    await flush();
    g.advance(60 * 1000);
    expect(g.pulses.filter((pulse) => pulse.owner === owner)).toHaveLength(0);
    expect(g.pendingTimers()).toBe(0);
    g.api.release();

    for (let i = 0; i < 3; i++) g.api.acquire(null, 'foreign-' + i, { runId: 'foreign-' + i, documentEpoch: 9 });
    const brief = { runId: 'brief-wait', documentEpoch: 9 };
    const briefly = g.api.acquire(null, 'queued 2s', brief);
    g.advance(2000);
    g.api.release();
    await briefly;
    await flush();
    g.advance(60 * 1000);
    expect(g.pulses.filter((pulse) => pulse.owner === brief)).toHaveLength(0);

    const long = { runId: 'long-wait', documentEpoch: 9 };
    g.api.acquire(null, 'queued 70s', long);
    g.advance(4999);
    expect(g.pulses.filter((pulse) => pulse.owner === long)).toHaveLength(0);
    g.advance(1);
    expect(g.pulses.filter((pulse) => pulse.owner === long)).toHaveLength(1);
    g.advance(65 * 1000);
    expect(g.pulses.filter((pulse) => pulse.owner === long)).toHaveLength(3);
  });

  it('threads ownership through real calls, probes, and the auto-continue calm wait', () => {
    expect(pipe).toMatch(/_sig, 'gemini-probe', o\.owner \|\| null/);
    expect(pipe).toMatch(/_gateSignal, label, owner \|\| null/);
    expect(misc).toContain('signal: _abortCtrl.signal, owner: _loopOwner, onTick: (w) => {');
  });
});

describe('watchdogs tolerate browser suspension before destructive reset', () => {
  it('pauses while hidden and grants a pageshow/visibility wake grace in both watchdogs', () => {
    expect((monitorSource.match(/addEventListener\('visibilitychange', onVisibilityOrPageShow\)/g) || [])).toHaveLength(2);
    expect((monitorSource.match(/addEventListener\('pageshow', onVisibilityOrPageShow\)/g) || [])).toHaveLength(2);
    expect(monitorSource).toContain('firedAt - timerDueAt > LATE_TIMER_GRACE_THRESHOLD_MS');
    expect(monitorSource).toContain('firedAt - timerDueAt > AUTO_LATE_TIMER_GRACE_THRESHOLD_MS');
    expect(monitorSource).toContain('firedAt + WAKE_GRACE_MS');
    expect(monitorSource).toContain('firedAt + AUTO_WAKE_GRACE_MS');
  });
});
