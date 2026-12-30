import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { act, React, ReactDOMClient } from './helpers/games_live_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const file = process.env.ALLO_LIVE_HOST_CANDIDATE || 'AlloFlowANTI.txt';
const host = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const part = (start, end) => sliceBetween(host, start, end, { file });
const hook = part('const _alloUseOnDemandModule = ', 'const WordSoundsGenerator = React.memo');
const readiness = part('const needsMailboxLive = ', '  useEffect(() => {');
function publicationEffect(marker) {
  const point = host.indexOf(marker);
  const begin = host.lastIndexOf('  useEffect(() => {', point);
  const end = host.indexOf('\n  useEffect(() => {', point);
  if (point < 0 || begin < 0 || end <= point) throw new Error('Could not find effect for ' + marker);
  return host.slice(begin, end);
}
const effects = publicationEffect('return mbLiveRuntime.syncPack({')
  + '\n' + publicationEffect('const syncResourcesToSession = async () => {');

let root, container, previous;
afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove();
  root = null;
  window.AlloModules = previous;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

// Hold the delivery helpers past the normal retry window. The lesson reference
// never changes. Registration alone must start publication for the current class.
function restoredClass(mailbox, teacher = true) {
  vi.useFakeTimers();
  previous = window.AlloModules;
  window.AlloModules = {};
  const promote = vi.fn();
  vi.stubGlobal('__alloPromoteModule', promote);
  const publish = vi.fn(async () => ({ publishedIds: ['selected'] }));
  const history = [{ id: 'selected', type: 'simplified', data: 'Trees use light.' }];
  const mbLive = mailbox ? { code: 'TEST' } : null;
  const deps = {
    React, mbStudent: null, mbLive, mbConfig: { url: 'fixture' }, history, activeSessionAppId: 'app', appId: 'app',
    studentAiPolicyForShare: 'off', mbLiveRuntime: { syncPack: vi.fn(d => { publish(d.history); }) },
    firebasePublishedResourcesRef: { current: { sessionKey: mailbox ? '' : 'firebase|app|TEST' } },
    firebaseResourcePublishQueuesRef: { current: {} }, enqueueLiveSessionResourcePublish: job => job.publish(),
    _alloWithoutTeacherReviewCopies: items => items, _alloStudentSafeResources: items => items,
    buildPublishedResourceFingerprintMap: () => ({}), TEACHER_ONLY_TYPES: [], warnLog: vi.fn(), debugLog: vi.fn(),
    _alloProjectStudentActivityResource: null, _alloSessionSyncTrace: vi.fn(), db: {},
  };
  const unused = ['createLiveSessionRetryController', 'mailboxResourcePublishQueuesRef', 'prepareMailboxResourceImages',
    'mbPackItemsRef', 'mbSentPacksRef', '_alloQuickHash', '_alloSerializeResourceForStudentPack', '_mbPushOneResource',
    '_alloMailboxCallWithRetry', 'mbHostedPackFpRef', 'mbLivePackRef', 'generateUUID', '_alloRandomToken',
    '_alloEncodeAlloPack', '_alloSplitPackChunks'];
  for (const name of unused) deps[name] = null;
  const View = new Function(...Object.keys(deps), `
    const {useEffect} = React;
    ${hook}
    return function Preview({isTeacherMode, activeSessionCode}) {
      ${readiness}
      ${effects}
      return null;
    };`)(...Object.values(deps));
  container = document.createElement('div');
  document.body.appendChild(container);
  root = ReactDOMClient.createRoot(container);
  const render = (role, code) => act(() => root.render(React.createElement(View, { isTeacherMode: role, activeSessionCode: code })));
  render(teacher, 'TEST');
  const ready = values => act(() => {
    Object.assign(window.AlloModules, values);
    window.dispatchEvent(new Event('alloflow:module-registry-changed'));
  });
  const transport = { createFirebaseTransport: () => ({ publishResources: publish }) };
  return { render, promote, publish, history, transport, ready, warnings: deps.warnLog };
}

describe('restoring the teacher’s live lesson on a fresh load', () => {
  it.each(['mailbox', 'standard'])('publishes once when the late %s transport and sanitizers register', async channel => {
    const { promote, publish, history, transport, ready, warnings } = restoredClass(channel === 'mailbox');
    expect(promote).toHaveBeenCalledWith('SessionTransportModule');
    expect(promote).toHaveBeenCalledWith('FirestoreSync');
    await act(async () => vi.advanceTimersByTimeAsync(30000));
    ready({ SessionTransport: transport });
    await act(async () => vi.advanceTimersByTimeAsync(2000));
    expect(publish).not.toHaveBeenCalled();
    ready({ FirestoreSync: true });
    await act(async () => vi.advanceTimersByTimeAsync(2000));
    ready({ other: true });
    await act(async () => vi.advanceTimersByTimeAsync(2000));
    expect(publish).toHaveBeenCalledExactlyOnceWith(history);
    expect(warnings).not.toHaveBeenCalled();
  });

  it('refreshes an early Mailbox pack when the reading tools arrive without holding back other materials', async () => {
    const { promote, ready, transport, publish } = restoredClass(true);
    expect(promote).toHaveBeenCalledWith('InstructionalContext');
    ready({ SessionTransport: transport, FirestoreSync: true });
    expect(publish).toHaveBeenCalledOnce();
    ready({ InstructionalContext: {} });
    expect(publish).toHaveBeenCalledTimes(2);
    ready({ anotherModule: true });
    expect(publish).toHaveBeenCalledTimes(2);
  });

  it('reprepares an early adapted item once, keeping cached diagrams and completed readings', async () => {
    const { ready, history } = restoredClass(true);
    const item = history[0], diagram = { id: 'diagram', type: 'outline' };
    const prepareMailboxResource = vi.fn(async entry => ({
      resource: { id: entry.id, validated: !!window.AlloModules.InstructionalContext },
      report: { resized: 0, omitted: 0 },
    }));
    const prepare = new Function('_alloLiveAacModule', 'mbPreparedImagesRef', 'sanitizeHistoryForCloud', 'stripUndefined',
      part('const prepareMailboxResourceImages = async (item) => {', 'const describeSavedFollowUpLiveFailure')
      + 'return prepareMailboxResourceImages;')(
      () => ({ prepareMailboxResource }), { current: new WeakMap() }, x => x, x => x);
    const early = await prepare(item), previousDiagram = await prepare(diagram);
    ready({ InstructionalContext: {} });
    const refreshed = await prepare(item);
    expect(early.validated).toBe(false);
    expect(refreshed.validated).toBe(true);
    expect(await prepare(item)).toBe(refreshed);
    expect(await prepare(diagram)).toBe(previousDiagram);
    expect(prepareMailboxResource).toHaveBeenCalledTimes(3);
  });

  it('does not publish to a classroom the teacher left during loading', async () => {
    const { render, ready, publish, transport } = restoredClass(true);
    render(false, null);
    ready({ SessionTransport: transport, FirestoreSync: true });
    await act(async () => vi.advanceTimersByTimeAsync(30000));
    expect(publish).not.toHaveBeenCalled();
  });

  it('does not request teacher publication helpers on a student link', async () => {
    const { promote, publish } = restoredClass(false, false);
    await act(async () => vi.advanceTimersByTimeAsync(30000));
    expect(promote).not.toHaveBeenCalled();
    expect(publish).not.toHaveBeenCalled();
  });
});
