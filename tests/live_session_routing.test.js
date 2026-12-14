import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { routingSource } from './helpers/live_session_routing.js';
import { createCoordinator } from './helpers/live_hydration_harness.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const script = readFileSync('live_session_routing_module.js', 'utf8');

function register(window) {
  new Function('window', script)(window);
  return window.AlloModules.LiveSessionRouting;
}

it('routes confidence-wrapped and peer answers once per learner across channels', () => {
  const routing = register({});
  const deps = {
    question: { options: ['A', 'B'] }, qIdx: 0, routedQuizRef: { current: {} },
    rules: [{ when: { value: 'B' }, then: { groupId: 'g', hiddenResourceIds: ['x', 'x', null] } }],
    quizMergedSessionData: { quizState: { responses: { a: { optionIdx: 1 }, b: 0 } } },
    quizMergedAllResponses: { a: [{ answer: 1 }], c: [{ answer: { optionIdx: 1 } }] },
    publish: vi.fn(),
  };
  routing.routeQuiz(deps);
  routing.routeQuiz(deps);
  expect(deps.publish.mock.calls).toEqual(['a', 'c'].map(uid => [{
    ['roster.' + uid + '.groupId']: 'g',
    ['roster.' + uid + '.hiddenResourceIds']: ['x'],
  }]));
});

// Execute the raw listener's loader and dependency handoff, including its
// snapshot guard. Unused UI callbacks are stubbed for this individual push.
function listener() {
  const start = indexOfOrThrow(host, 'let routing = window.AlloModules?.LiveSessionRouting;', { file: 'AlloFlowANTI.txt' });
  const routeAt = indexOfOrThrow(host, 'return routing.routeStudent({', { from: start, file: 'AlloFlowANTI.txt' });
  const end = indexOfOrThrow(host, '\n                  });', { from: routeAt, file: 'AlloFlowANTI.txt' });
  expect(start).toBeGreaterThan(0);
  expect(end).toBeGreaterThan(start);
  const body = host.slice(start, end) + '\n});';
  const attemptsRef = { current: {} };
  const hydrationCoordinator = createCoordinator({ attemptsRef });
  const window = { AlloModules: {}, __alloEnsureLiveSessionRouting: vi.fn() };
  const values = {
    window, hydrationCoordinator, liveResourceHydrationAttemptsRef: attemptsRef,
    activeSessionCode: 'demo', user: { uid: 'learner' }, _alloMbBridgeActive: () => true,
    hydratedHistoryRef: { current: ['old', 'new'].map(id => ({ id, type: 'text', title: id })) },
    currentGenContentIdRef: {}, lastIndividualPushKeyRef: {}, audioRef: {},
    setGeneratedContent: vi.fn(), scheduleHydrationRetry: vi.fn(), setLiveResourceLoadState: vi.fn(),
  };
  const names = routingSource.split('const {')[1].split('} = deps;')[0].match(/\w+/g);
  for (const name of names) {
    if (!['data', 'isCurrentSnapshot'].includes(name)) values[name] ??= () => {};
  }
  values._alloMbBridgeState = {};
  const run = new Function(...Object.keys(values), 'return async (data,isCurrentSnapshot)=>{' + body + '}')(...Object.values(values));
  const receive = resourceId => run({ roster: { learner: { resourceId } } }, hydrationCoordinator.beginSnapshot());
  return { ...values, receive };
}

it('shares a cold download and delivers only the latest mailbox push', async () => {
  const l = listener();
  l.window.__alloEnsureLiveSessionRouting.mockImplementation(async () => register(l.window));
  await Promise.all([l.receive('old'), l.receive('new')]);
  await l.receive('new');
  expect(l.window.__alloEnsureLiveSessionRouting).toHaveBeenCalledTimes(1);
  expect(l.setGeneratedContent).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: 'new' }));
});

it('uses the session retry controller on failure and ignores a download after teardown', async () => {
  const l = listener();
  l.window.__alloEnsureLiveSessionRouting.mockRejectedValueOnce(new Error('offline'));
  await l.receive('old');
  expect(l.scheduleHydrationRetry).toHaveBeenCalledExactlyOnceWith(1);
  l.window.__alloEnsureLiveSessionRouting.mockImplementation(async () => {
    l.hydrationCoordinator.dispose();
    return register(l.window);
  });
  await l.receive('new');
  expect(l.setGeneratedContent).not.toHaveBeenCalled();
  expect(l.scheduleHydrationRetry).toHaveBeenCalledTimes(1);
});

it('drops a translation completed after the session ends', async () => {
  const { routeStudent } = register({});
  const hydrationCoordinator = createCoordinator({ attemptsRef: { current: {} } });
  let finish;
  const callGemini = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  const setBridgeMessage = vi.fn();
  await routeStudent({
    data: { bridgePayload: { timestamp: Date.now(), targetGroup: 'all', text: 'Hello', mode: 'translate' } },
    isCurrentSnapshot: hydrationCoordinator.beginSnapshot(), hydrationCoordinator,
    BRIDGE_MESSAGE_FRESH_MS: 60000, lastBridgeTimestampRef: { current: 0 },
    _alloMbBridgeActive: () => false, debugLog: vi.fn(), _alloDeclareAiSupport: vi.fn(),
    setVisualSupportsPayload: vi.fn(), getLiveOrganizerResourceRevision: vi.fn(),
    callGemini, setBridgeMessage,
  });
  expect(callGemini).toHaveBeenCalledOnce();
  hydrationCoordinator.dispose();
  finish('{"translated":"Bonjour"}');
  await Promise.resolve();
  expect(setBridgeMessage).not.toHaveBeenCalled();
});

it('cancels a pending quiz retry when leaving the question', async () => {
  vi.useFakeTimers();
  try {
    const start = indexOfOrThrow(host, 'const qIdx = sessionData.quizState.currentQuestionIndex;', { file: 'AlloFlowANTI.txt' });
    const end = indexOfOrThrow(host, '\n  }, [isTeacherMode, activeSessionCode, activeSessionAppId,', { from: start, file: 'AlloFlowANTI.txt' });
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const window = {
      __alloWriteToSession: vi.fn(),
      __alloEnsureLiveSessionRouting: vi.fn().mockRejectedValue(new Error('offline')),
    };
    const effect = new Function('window', 'sessionData', 'generatedContent', 'warnLog', host.slice(start, end));
    const cleanup = effect(window, { quizState: { currentQuestionIndex: 0 } },
      { data: { questions: [{ routingRules: [{ when: { value: 'test' } }] }] } }, vi.fn());
    await vi.advanceTimersByTimeAsync(2000);
    expect(window.__alloEnsureLiveSessionRouting).toHaveBeenCalledTimes(2);
    cleanup();
    await vi.advanceTimersByTimeAsync(40000);
    expect(window.__alloEnsureLiveSessionRouting).toHaveBeenCalledTimes(2);
    expect(window.__alloWriteToSession).not.toHaveBeenCalled();
  } finally {
    vi.useRealTimers();
  }
});
