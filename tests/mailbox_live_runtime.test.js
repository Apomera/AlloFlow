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
