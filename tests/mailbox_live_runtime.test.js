import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loadMailboxLive } from './helpers/mailbox_live.js';

let win, live, deps, stop;
beforeEach(() => {
  vi.useFakeTimers();
  win = new EventTarget();
  live = loadMailboxLive(win);
  deps = {
    mbStudent: { code: 'test', url: 'fixture', uid: 'student' },
    mbStudentConnectedRef: { current: true }, mbStudentCursorRef: { current: 0 },
    mbNicknameRef: { current: 'test' }, mbHandRef: { current: false },
    mbAnnounceRef: {}, mbRtcRef: {}, mbPollNowRef: {},
    _alloMbStallTracker: () => ({ ok: () => null, fail: () => null }),
    _alloMailboxCallWithRetry: vi.fn(async () => ({})),
    _alloMbRecvDocPs: () => [], _alloMbSetNudgeSender: vi.fn(),
    setMbStudentStalled: vi.fn(), _alloMbSetRtcOpen: vi.fn(),
    _alloMbReadDelay: () => 0, _alloNextPollDelay: () => 3000,
    applyMbDownPayload: vi.fn(), warnLog: vi.fn(),
  };
});
afterEach(() => {
  stop?.();
  stop = null;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('delivers in order, coalesces reconnects and stops polling after exit', async () => {
  let release;
  const first = new Promise(resolve => { release = resolve; });
  deps._alloMailboxCall = vi.fn().mockResolvedValueOnce({
    b: { down: { n: 2, m: [[1, { v: 'one' }], [2, { v: 'two' }]] } },
  }).mockResolvedValue({});
  deps.applyMbDownPayload.mockReturnValueOnce(first);
  stop = live.pollStudent(deps);
  await vi.advanceTimersByTimeAsync(0);
  expect(deps.applyMbDownPayload.mock.calls).toEqual([['one']]);
  win.dispatchEvent(new Event('online'));
  win.dispatchEvent(new Event('online'));
  release();
  await vi.advanceTimersByTimeAsync(51);
  expect(deps.applyMbDownPayload.mock.calls).toEqual([['one'], ['two']]);
  expect(deps._alloMailboxCall).toHaveBeenCalledTimes(2);
  expect(deps._alloMailboxCall.mock.calls[1][1].since).toBe('2');
  stop();
  stop = null;
  win.dispatchEvent(new Event('online'));
  await vi.advanceTimersByTimeAsync(60000);
  expect(deps._alloMailboxCall).toHaveBeenCalledTimes(2);
  expect(deps.mbPollNowRef.current).toBeNull();
});

it('announces the connection without telling a student to wait over an incoming lesson', async () => {
  deps.mbStudentConnectedRef.current = false;
  deps.addToast = vi.fn();
  deps._alloMailboxCall = vi.fn(async () => ({
    b: { down: { n: 1, m: [[1, { v: { kind: 'res' } }]] } },
  }));
  stop = live.pollStudent(deps);
  await vi.advanceTimersByTimeAsync(0);
  expect(deps.addToast).toHaveBeenCalledWith('Connected to class test.', 'success');
  expect(deps.applyMbDownPayload).toHaveBeenCalledWith({ kind: 'res' });
});

it('discards an outstanding response after the session closes', async () => {
  deps._alloMailboxCall = vi.fn(async () => ({ b: { down: { n: 1, m: [[1, { v: 'late' }]] } } }));
  live.pollStudent(deps)();
  await vi.advanceTimersByTimeAsync(0);
  expect(deps.applyMbDownPayload).not.toHaveBeenCalled();
  expect(deps.mbStudentCursorRef.current).toBe(0);
});

it('closes the owned peer and ignores an offer that resolves after teardown', async () => {
  const channel = { close: vi.fn() };
  const pc = { createDataChannel: () => channel, createOffer: async () => ({}),
    setLocalDescription: vi.fn(), close: vi.fn() };
  vi.stubGlobal('RTCPeerConnection', class { constructor() { return pc; } });
  deps._alloMailboxRtcConfig = () => ({});
  const dispose = live.connectStudent(deps);
  expect(deps.mbRtcRef.current.dc).toBe(channel);
  dispose();
  await vi.advanceTimersByTimeAsync(0);
  expect(channel.close).toHaveBeenCalledOnce();
  expect(pc.close).toHaveBeenCalledOnce();
  expect(pc.setLocalDescription).not.toHaveBeenCalled();
  expect(deps._alloMailboxCallWithRetry).not.toHaveBeenCalled();
  expect(deps.mbRtcRef.current).toBeNull();
});

it('updates the student timer on receipt, estimates clock skew and does not echo a clock reply', async () => {
  const dc = { readyState: 'open', send: vi.fn(), close: vi.fn() };
  const pc = { createDataChannel: () => dc, createOffer: async () => ({}), setLocalDescription: vi.fn(), close: vi.fn() };
  vi.stubGlobal('RTCPeerConnection', class { constructor() { return pc; } });
  deps._alloMailboxRtcConfig = () => ({});
  deps._alloWaitIceComplete = async () => {};
  const setLiveSessionTimer = vi.fn();
  deps.applyMbDownPayload = msg => live.applyDownPayload({ setLiveSessionTimer }, msg);
  stop = live.connectStudent(deps);
  dc.onopen();
  const probes = () => dc.send.mock.calls.map(([raw]) => JSON.parse(raw)).filter(v => v.kind === 'live_timer_probe');
  expect(probes()).toEqual([{ kind: 'live_timer_probe', at: Date.now() }]);
  const at = Date.now() - 300000, sentAt = at + 10;
  const timer = { running: true, endsAt: at + 60000 };
  const send = data => dc.onmessage({ data: JSON.stringify({ kind: 'live_timer', timer, at, sentAt, ...data }) });
  send({});
  expect(probes()).toHaveLength(2);
  const echo = Date.now();
  send({ echo });
  expect(setLiveSessionTimer).toHaveBeenLastCalledWith(timer, { at, sentAt, echo });
  expect(probes()).toHaveLength(2);
  win.dispatchEvent(new Event('online'));
  expect(probes()).toHaveLength(3);
  stop();
  stop = null;
  send({ timer: null });
  expect(setLiveSessionTimer).toHaveBeenCalledTimes(2);
});

it('greets a late join with a paused teacher timer and returns one current clock sample', async () => {
  const channel = { readyState: 'open', send: vi.fn() };
  const pc = { setRemoteDescription: vi.fn(), createAnswer: async () => ({}), setLocalDescription: vi.fn(), close: vi.fn() };
  vi.stubGlobal('RTCPeerConnection', class { constructor() { return pc; } });
  const timer = { paused: true, running: false, remainingMs: 39750 };
  const at = Date.now() - 30000;
  const offer = { kind: 'rtc', uid: 'u', sdp: { type: 'offer' } };
  const call = vi.fn(async () => ({ b: { up: { n: 1, m: [[1, { v: offer }]] } } }));
  stop = live.pollTeacher({
    ...deps, mbLive: { code: 'test' }, mbConfig: { url: 'fixture' },
    mbPeersRef: { current: {} }, mbUpCursorRef: { current: 0 }, mbPackItemsRef: { current: [] },
    liveAdventureSceneImageRef: {}, p2pAdventureBallotRef: {}, _alloMailboxRtcConfig: () => ({}),
    _alloWaitIceComplete: async () => {}, _alloMailboxCall: call, _mbCloseTeacherPeers: vi.fn(),
    setMbNow: vi.fn(), setMbRoster: vi.fn(), getActiveLiveTimer: () => timer, getLiveTimerVersion: () => at,
  });
  await vi.advanceTimersByTimeAsync(0);
  pc.ondatachannel({ channel });
  channel.onopen();
  const last = () => JSON.parse(channel.send.mock.lastCall[0]);
  expect(last()).toMatchObject({ kind: 'live_timer', timer, at, sentAt: Date.now() });
  const probe = { data: JSON.stringify({ kind: 'live_timer_probe', at: Date.now() + 90000 }) };
  channel.onmessage(probe);
  channel.onmessage(probe);
  expect(channel.send).toHaveBeenCalledTimes(2);
  expect(last()).toMatchObject({ kind: 'live_timer', timer, at, sentAt: Date.now(), echo: Date.now() + 90000 });
  expect(call).toHaveBeenCalledOnce();
});

it('ends the session before replaying any following item from a terminal poll', async () => {
  const onEndedFromSession = vi.fn();
  const setMbStudent = vi.fn(), setHistory = vi.fn();
  deps._alloMailboxCall = vi.fn(async () => ({
    b: { down: { n: 2, m: [[1, { v: {kind:'end'} }], [2, { v: {kind:'res-remove', ids:['saved']} }]] } },
  }));
  deps.applyMbDownPayload = vi.fn(msg => live.applyDownPayload({
    onEndedFromSession, setMbStudent, setHistory, addToast:vi.fn(), t:() => ''
  }, msg));
  stop = live.pollStudent(deps);
  await vi.advanceTimersByTimeAsync(60000);
  expect(onEndedFromSession).toHaveBeenCalledOnce();
  expect(setMbStudent).not.toHaveBeenCalled();
  expect(deps.applyMbDownPayload).toHaveBeenCalledOnce();
  expect(setHistory).not.toHaveBeenCalled();
  expect(deps._alloMailboxCall).toHaveBeenCalledOnce();
});

it('detaches the whole session on a terminal mailbox denial', async () => {
  const onEndedFromSession = vi.fn();
  deps._alloMailboxCall = vi.fn().mockRejectedValue(Object.assign(new Error('closed'), { code:'no-session' }));
  stop = live.pollStudent({ ...deps, onEndedFromSession, addToast:vi.fn(), t:() => '',
    setMbStudent:vi.fn(), setMbJoinError: vi.fn(), setMbJoinRetryable:vi.fn() });
  await vi.advanceTimersByTimeAsync(1000);
  expect(onEndedFromSession).toHaveBeenCalledOnce();
});

it('updates the teacher roster and removes reconnect listeners and peers on exit', async () => {
  let roster = {};
  const call = vi.fn(async () => ({
    b: { up: { n: 1, m: [[1, { v: { kind: 'student', uid: 'u', name: 'Fixture', hand: true } }]] } },
  }));
  const closePeers = vi.fn();
  stop = live.pollTeacher({
    ...deps, mbLive: { code: 'test' }, mbConfig: { url: 'fixture' },
    mbPeersRef: { current: {} }, mbUpCursorRef: { current: 0 },
    _alloMailboxCall: call, _mbCloseTeacherPeers: closePeers,
    setMbNow: vi.fn(), setMbRoster: update => { roster = update(roster); },
  });
  await vi.advanceTimersByTimeAsync(0);
  expect(roster.u).toMatchObject({ name: 'Fixture', hand: true, rtc: false });
  win.dispatchEvent(new Event('online'));
  await vi.advanceTimersByTimeAsync(301);
  expect(call.mock.calls[1][1]).toMatchObject({ box: 'up', since: '1' });
  stop();
  stop = null;
  win.dispatchEvent(new Event('online'));
  await vi.advanceTimersByTimeAsync(60000);
  expect(closePeers).toHaveBeenCalledOnce();
  expect(call).toHaveBeenCalledTimes(2);
});
