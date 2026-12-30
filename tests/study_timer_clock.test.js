import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const host = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../AlloFlowANTI.txt'), 'utf8').replace(/\r\n/g, '\n');

// Run the same hooks used by both the Study Timer modal and voice commands.
function block(start, end) {
  const from = host.indexOf(start);
  const until = host.indexOf(end, from + 1);
  if (from < 0 || until < 0) throw new Error('Missing timer hook ' + start);
  return host.slice(from, until);
}
const hooks = block('  const [studyClock,', '  const [showUDLGuide,');
const liveHooks = block("  useEffect(() => {\n    const directRoom = !activeSessionCode && p2pLiveAdapter", "  useEffect(() => {\n      if (isTeacherMode || !activeSessionCode) return;");
const commands = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../allo_commands_source.jsx'), 'utf8').replace(/\r\n/g, '\n');
const voiceStart = commands.indexOf('function createHostVoiceControls(');
const voiceEnd = commands.indexOf('\n}\n', voiceStart);
if (voiceStart < 0 || voiceEnd < 0) throw new Error('Missing voice controls');
const voiceControls = new Function('return (' + commands.slice(voiceStart, voiceEnd + 2) + ')')();
const useClock = new Function('React', 'env', [
  'const { useState, useRef, useEffect, useCallback } = React;',
  'const { isTeacherMode, activeSessionCode, liveStudentWorkspaceRef, playSound, updateDoc, setShowTimerConfetti, addToast, mbPeersRef, sessionData, p2pLiveAdapter } = env;',
  'const activeSessionAppId = "class", appId = "school", db = {}, doc = (...args) => env.mailbox ? { __alloMbRef: "session" } : args;',
  'const t = key => key, alloBotRef = { current: null }, _alloMbBridgeState = env.bridge;',
  hooks, block('  const liveTimerRoom =', "  useEffect(() => { const r = typeof window"), liveHooks,
  'return { studyTimeLeft, studyDuration, studyPausedMs, extendStudyTimer, handleSharedTimerAction, studyTaskLabel, customTimerMinutes, setCustomTimerMinutes, isStudyTimerRunning, setStudyTimeLeft, setStudyDuration, setIsStudyTimerRunning, setStudyTaskLabel, activeLiveTimerRef, liveSessionTimer, setLiveSessionTimer, liveTimerNow, dismissedLiveTimerEndsAt, setDismissedLiveTimerEndsAt };'
].join('\n'));

let root, clock, container;
beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.React = window.React = React;
  loadAlloModule('view_study_timer_modal_module.js');
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  container?.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function mount(showModal = false, asTeacher = true) {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-01T09:00:00Z'));
  const send = vi.fn();
  const env = {
    isTeacherMode: asTeacher, activeSessionCode: 'synthetic-class', sessionData: null,
    liveStudentWorkspaceRef: { current: { key: 'first-admission' } },
    playSound: vi.fn(), addToast: vi.fn(), setShowTimerConfetti: vi.fn(), close: vi.fn(),
    updateDoc: vi.fn(async () => {}), mbPeersRef: { current: { local: { dc: { readyState: 'open', send } } } }
  };
  const ref = React.createRef();
  function Timer() {
    clock = useClock(React, env);
    return showModal ? React.createElement(window.AlloModules.StudyTimerModal.StudyTimerModal, {
      ...clock, showStudyTimerModal: true, studyTimerRef: ref, handleSetShowStudyTimerModalToFalse: env.close,
    }) : null;
  }
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  function update(props) {
    Object.assign(env, props);
    act(() => root.render(React.createElement(Timer)));
  }
  update({});
  env.updateDoc.mockClear();
  send.mockClear();
  return { ...env, update, send, last: () => JSON.parse(send.mock.lastCall[0]).timer };
}
function start(seconds) {
  act(() => {
    clock.setStudyDuration(seconds);
    clock.setStudyTimeLeft(seconds);
    clock.setIsStudyTimerRunning(true);
  });
}
function elapse(ms) { act(() => { vi.advanceTimersByTime(ms); }); }
function suspend(ms) { vi.setSystemTime(Date.now() + ms); }

describe('Live timers on student devices', () => {
  it.each([-300000, 300000])('corrects a %d ms clock difference and half a round trip without replaying a stale poll', skew => {
    const env = mount(false, false);
    const now = Date.now(), teacher = now - skew;
    const timer = { endsAt: teacher + 59500, label: 'Read', running: true };
    act(() => clock.setLiveSessionTimer(timer, { at: teacher - 500, echo: now - 120, sentAt: teacher - 60 }));
    expect(clock.liveSessionTimer.endsAt).toBe(now + 59500);
    expect(clock.liveSessionTimer.displayId).toBe(timer.endsAt);
    env.update({ sessionData: { liveTimer: null, liveTimerAt: teacher - 1000 } });
    expect(clock.liveSessionTimer.endsAt).toBe(now + 59500);
    elapse(1500);
    expect(clock.liveSessionTimer.endsAt - clock.liveTimerNow).toBe(58000);
    const pause = { remainingMs: 57990, paused: true, running: false };
    act(() => clock.setLiveSessionTimer(pause, { at: teacher + 1510 }));
    env.update({ sessionData: { liveTimer: timer, liveTimerAt: teacher - 500 } });
    elapse(60000);
    expect(clock.liveSessionTimer).toMatchObject({ paused: true, remainingMs: 57990 });
    expect(env.playSound).not.toHaveBeenCalled();
    act(() => clock.setLiveSessionTimer(null, { at: teacher + 62000 }));
    env.update({ sessionData: { liveTimer: pause, liveTimerAt: teacher + 1510 } });
    expect(clock.liveSessionTimer).toBeNull();
  });

  it('corrects skew on a new heartbeat without resetting a late join to the original duration', () => {
    const env = mount(false, false);
    const teacher = Date.now() - 300000;
    const liveTimer = { endsAt: teacher + 72000, running: true, duration: 120 };
    const send = beat => env.update({ sessionData: { liveTimer, liveTimerAt: teacher - 48000, hostPresence: { heartbeatAt: beat } } });
    send(teacher - 4000);
    expect(clock.liveSessionTimer).toBeNull();
    elapse(16000);
    send(teacher + 16000);
    expect(clock.liveSessionTimer.endsAt - clock.liveTimerNow).toBe(56000);
    elapse(20500);
    send(teacher + 36000);
    expect(clock.liveSessionTimer.endsAt - clock.liveTimerNow).toBe(35500);
    expect(clock.liveSessionTimer.displayId).toBe(liveTimer.endsAt);
    elapse(35500);
    expect(env.playSound).toHaveBeenCalledExactlyOnceWith('bell');
  });

  it('uses a fresh class update but keeps a delayed initial snapshot on its original deadline', () => {
    const env = mount(false, false);
    const now = Date.now(), teacher = now + 120000;
    env.update({ sessionData: { liveTimer: { endsAt: now + 8000 }, liveTimerAt: now - 52000 } });
    expect(clock.liveSessionTimer.endsAt).toBe(now + 8000);
    env.update({ sessionData: { liveTimer: { endsAt: teacher + 20000 }, liveTimerAt: teacher } });
    expect(clock.liveSessionTimer.endsAt).toBe(now + 20000);
    env.update({ activeSessionCode: 'different', sessionData: { liveTimer: { endsAt: now + 5000 }, liveTimerAt: now } });
    expect(clock.liveSessionTimer.endsAt).toBe(now + 5000);
    expect(env.updateDoc).not.toHaveBeenCalled();
  });

  it('uses the mailbox clock for a late join without a direct channel, until a more precise sample arrives', () => {
    const env = mount(false, false);
    const now = Date.now(), teacher = now - 175000;
    const liveTimer = { endsAt: teacher + 9670, mailboxClockMs: -55000, running: true };
    const bridge = {code: env.activeSessionCode, timerClock: {offset: 120000}};
    env.update({ bridge, sessionData: {liveTimer, liveTimerAt: teacher - 50330} });
    expect(clock.liveSessionTimer.endsAt).toBe(now + 9670);
    act(() => clock.setLiveSessionTimer(liveTimer, { at: teacher - 50330, sentAt: teacher - 200, echo: now - 60 }));
    expect(clock.liveSessionTimer.endsAt).toBe(now + 9840);
    env.update({ sessionData: {liveTimer: {...liveTimer}, liveTimerAt: teacher - 50330} });
    expect(clock.liveSessionTimer.endsAt).toBe(now + 9840);
  });

  it('shares a mailbox clock sample only for its own class', () => {
    const env = mount();
    env.update({ bridge: { isTeacher: true, code: env.activeSessionCode, timerClock: {offset: -80000} } });
    start(60);
    expect(env.updateDoc.mock.lastCall[1].liveTimer.mailboxClockMs).toBe(-80000);
    env.update({ activeSessionCode: 'other' });
    expect(env.updateDoc.mock.lastCall[1].liveTimer).not.toHaveProperty('mailboxClockMs');
  });

  it('keeps the deadline and dismissal stable on duplicate packets and a delayed clock reply', () => {
    mount(false, false);
    const now = Date.now(), timer = { endsAt: now + 60000, running: true };
    act(() => clock.setLiveSessionTimer(timer, { at: now, sentAt: now, echo: now }));
    act(() => clock.setDismissedLiveTimerEndsAt(clock.liveSessionTimer.displayId));
    elapse(5000);
    act(() => clock.setLiveSessionTimer(timer, { at: now, sentAt: now + 10, echo: now }));
    expect(clock.liveSessionTimer.endsAt).toBe(now + 60000);
    expect(clock.dismissedLiveTimerEndsAt).toBe(clock.liveSessionTimer.displayId);
  });

  it('retires the old deadline and clock sample when a new class uses the same code', () => {
    const env = mount(false, false);
    const now = Date.now();
    act(() => clock.setLiveSessionTimer({ endsAt: now + 360000, label: 'Earlier' },
      { at: now + 300000, sentAt: now + 300000, echo: now }));
    expect(clock.liveSessionTimer.endsAt).toBe(now + 60000);
    act(() => clock.setDismissedLiveTimerEndsAt(clock.liveSessionTimer.displayId));
    env.update({ liveStudentWorkspaceRef: { current: { key: 'first-admission' } } });
    expect(clock.dismissedLiveTimerEndsAt).toBe(now + 360000);

    env.update({ liveStudentWorkspaceRef: { current: { key: 'new-admission' } }, sessionData: null });
    expect(clock.liveSessionTimer).toBeNull();
    expect(clock.dismissedLiveTimerEndsAt).toBe(0);
    env.update({ sessionData: { liveTimer: { endsAt: now + 45000 }, liveTimerAt: now } });
    expect(clock.liveSessionTimer.endsAt).toBe(now + 45000);
  });

  it('ignores the previous class timer even if an unrelated session update made a shallow copy', () => {
    const env = mount(false, false);
    const liveTimer = { endsAt: Date.now() + 2000, label: 'Class A' };
    env.update({ sessionData: { liveTimer } });
    expect(clock.liveSessionTimer.label).toBe('Class A');
    env.update({ sessionData: { liveTimer, revision: 2 } });
    env.update({ activeSessionCode: 'other-class' });
    expect(clock.liveSessionTimer).toBeNull();
    elapse(3000);
    expect(env.playSound).not.toHaveBeenCalled();
    env.update({ sessionData: { liveTimer: { endsAt: Date.now() + 5000, label: 'Class B' } } });
    expect(clock.liveSessionTimer.label).toBe('Class B');
  });

  it('rejects invalid deadlines and ignores labels that cannot be rendered as text', () => {
    const env = mount(false, false);
    env.update({ sessionData: { liveTimer: { endsAt: Date.now() + 5000, label: { text: 'oops' } } } });
    expect(clock.liveSessionTimer.label).toBe('');
    for (const endsAt of [NaN, Infinity, null, 'today']) {
      env.update({ sessionData: { liveTimer: { endsAt } } });
      expect(clock.liveSessionTimer).toBeNull();
    }
    elapse(6000);
    expect(env.playSound).not.toHaveBeenCalled();
  });

  it('does not replay an expired timer or a stale bell from a class snapshot', () => {
    const env = mount(false, false);
    env.update({ sessionData: { liveTimer: { endsAt: Date.now() - 120_000, label: 'Old lesson' } } });
    elapse(1500);
    expect(env.playSound).not.toHaveBeenCalled();
    expect(clock.liveSessionTimer).toBeNull();
  });

  it('clears the previous class timer and dismissal when a new class has no timer', () => {
    const env = mount(false, false);
    const timer = { endsAt: Date.now() + 5000, label: 'Class A' };
    act(() => clock.setLiveSessionTimer(timer));
    act(() => clock.setDismissedLiveTimerEndsAt(timer.endsAt));
    env.update({ activeSessionCode: 'other-class', sessionData: {} });
    expect(clock.liveSessionTimer).toBeNull();
    expect(clock.dismissedLiveTimerEndsAt).toBe(0);
    elapse(6000);
    expect(env.playSound).not.toHaveBeenCalled();
  });

  it('aligns a late join to the teacher deadline, chimes once and clears the completed banner', () => {
    const env = mount(false, false);
    const timer = { endsAt: Date.now() + 1250, label: 'Read' };
    env.update({ sessionData: { liveTimer: timer } });
    elapse(1249);
    expect(env.playSound).not.toHaveBeenCalled();
    elapse(1);
    expect(env.playSound).toHaveBeenCalledExactlyOnceWith('bell');
    expect(clock.liveTimerNow).toBe(timer.endsAt);
    act(() => clock.setLiveSessionTimer({ ...timer }));
    elapse(15_000);
    expect(clock.liveSessionTimer).toBeNull();
    expect(env.playSound).toHaveBeenCalledTimes(1);
    expect(env.send).not.toHaveBeenCalled();
    expect(env.updateDoc).not.toHaveBeenCalled();
  });

  it('does not ring a long-expired bell after a suspended tab returns', () => {
    const env = mount(false, false);
    act(() => clock.setLiveSessionTimer({ endsAt: Date.now() + 5000 }));
    suspend(120_000);
    act(() => { window.dispatchEvent(new Event('pageshow')); });
    expect(clock.liveSessionTimer).toBeNull();
    elapse(2000);
    expect(env.playSound).not.toHaveBeenCalled();
  });
});

describe('Study Timer read-aloud', () => {
  const listen = () => container.querySelector('[data-study-timer-listen]');
  const clickListen = () => act(() => listen().click());
  const emit = detail => window.dispatchEvent(new CustomEvent('allo-speech-state', { detail }));

  it('can stop a reading that interrupted another shared-player session', () => {
    // AlloSpeechPlayer.speak synchronously ends the previous clip before starting ours.
    let currentId = 1;
    const player = {
      getCurrentId: () => currentId,
      speak: vi.fn(() => {
        emit({ isPlaying: false, status: 'idle', currentId: null });
        currentId++;
        emit({ isPlaying: true, status: 'generating', currentId });
        return Promise.resolve(currentId);
      }),
      stop: vi.fn()
    };
    vi.stubGlobal('AlloSpeechPlayer', player);
    mount(true);
    clickListen();
    expect(listen().getAttribute('aria-pressed')).toBe('true');
    clickListen();
    expect(player.stop).toHaveBeenCalledTimes(1);
    expect(player.speak).toHaveBeenCalledTimes(1);
    expect(listen().getAttribute('aria-pressed')).toBe('false');
  });

  it('returns to Listen when the player declines playback without an event', async () => {
    vi.stubGlobal('AlloSpeechPlayer', { speak: () => Promise.resolve(null), stop: vi.fn() });
    mount(true);
    await act(async () => listen().click());
    expect(listen().getAttribute('aria-pressed')).toBe('false');
  });

  it('ignores a late failure after stopping and starting again', async () => {
    let fail;
    const player = { speak: vi.fn().mockImplementationOnce(() => new Promise((_, reject) => { fail = reject; }))
      .mockResolvedValue(2), stop: vi.fn() };
    vi.stubGlobal('AlloSpeechPlayer', player);
    mount(true);
    clickListen();
    clickListen();
    clickListen();
    await act(async () => fail(new Error('Cancelled')));
    expect(listen().getAttribute('aria-pressed')).toBe('true');
    act(() => { emit({ status: 'idle', isPlaying: false }); });
    expect(listen().getAttribute('aria-pressed')).toBe('false');
  });

  it('leaves another reader playing if it takes over before the timer closes', () => {
    let id = 1;
    const player = { getCurrentId: () => id, speak: () => Promise.resolve(id), stop: vi.fn() };
    vi.stubGlobal('AlloSpeechPlayer', player);
    mount(true);
    clickListen();
    id++;
    act(() => root.unmount());
    root = null;
    expect(player.stop).not.toHaveBeenCalled();
  });

  it('ignores a cancelled browser utterance ending after a new one begins', () => {
    const synth = { speak: vi.fn(), cancel: vi.fn() };
    vi.stubGlobal('AlloSpeechPlayer', undefined);
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal('SpeechSynthesisUtterance', class Utterance {});
    mount(true);
    clickListen();
    clickListen();
    clickListen();
    expect(synth.speak).toHaveBeenCalledTimes(2);
    act(() => synth.speak.mock.calls[0][0].onend());
    expect(listen().getAttribute('aria-pressed')).toBe('true');
    act(() => synth.speak.mock.calls[1][0].onend());
    expect(listen().getAttribute('aria-pressed')).toBe('false');
  });
});

describe('Study timer and live class clock', () => {
  it.each(['mouse', 'keyboard'])('closes with a %s activation of the close button', method => {
    const env = mount(true);
    const close = container.querySelector('[data-help-key="timer_close_btn"]');
    act(() => {
      close.focus();
      if (method === 'mouse') close.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      close.click();
    });
    expect(env.close).toHaveBeenCalledTimes(1);
  });

  it('closes on the backdrop only if the pointer also started on the backdrop', () => {
    const env = mount(true);
    const panel = container.querySelector('[data-help-key="study_timer_modal"]');
    const backdrop = container.querySelector('[data-study-timer-modal]');
    const press = node => node.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    act(() => { press(panel); backdrop.click(); });
    expect(env.close).not.toHaveBeenCalled();
    act(() => { press(backdrop); backdrop.click(); });
    expect(env.close).toHaveBeenCalledTimes(1);
  });

  it('extends by voice from the actual deadline, including between ticks or after suspension', () => {
    const env = mount();
    start(300);
    const original = env.last().endsAt;
    elapse(1750);
    suspend(12_000);
    act(() => { voiceControls(clock).studyTimer.invoke('extend', { minutes: 1 }); });
    expect(env.last().endsAt).toBe(original + 60_000);
    expect(clock.studyTimeLeft).toBe(347);
    expect(clock.studyDuration).toBe(360);
    expect(host).toMatch(/setStudyTimeLeft, extendStudyTimer, setIsStudyTimerRunning, setCustomTimerMinutes/);
  });

  it('keeps the extension action compatible with a host that has only second-based setters', () => {
    const setStudyTimeLeft = vi.fn(), setStudyDuration = vi.fn();
    const controls = voiceControls({ studyTimeLeft: 20, studyDuration: 90, setStudyTimeLeft, setStudyDuration });
    expect(controls.studyTimer.invoke('extend', { minutes: 2 })).toBe(true);
    expect(setStudyTimeLeft).toHaveBeenCalledWith(140);
    expect(setStudyDuration).toHaveBeenCalledWith(210);
  });

  it.each(['visibilitychange', 'pageshow'])('resynchronizes on %s and drops old callbacks after reset', event => {
    const env = mount();
    start(120);
    suspend(65_000);
    act(() => { (event === 'pageshow' ? window : document).dispatchEvent(new Event(event)); });
    expect(clock.studyTimeLeft).toBe(55);
    expect(env.send).toHaveBeenCalledTimes(1);
    act(() => {
      clock.setIsStudyTimerRunning(false);
      clock.setStudyTimeLeft(0);
      clock.setStudyDuration(0);
    });
    elapse(65_000);
    expect(clock.studyTimeLeft).toBe(0);
    expect(env.playSound).not.toHaveBeenCalled();
    expect(env.last()).toBeNull();
  });

  it('distinguishes a paused class timer from a new preset, including pauses before the first tick', () => {
    mount(true);
    const button = container.querySelector('[data-help-key="study_timer_start_pause"]');
    const preset = container.querySelector('[data-help-key="timer_duration_btn"]');
    const click = el => act(() => el.click());
    const check = label => {
      expect(button.getAttribute('aria-label')).toBe(label);
      expect(button.textContent).toContain(label);
    };
    click(preset);
    check('Start');
    click(button);
    check('Pause');
    click(button);
    check('Resume');
    click(container.querySelector('[data-timer-extend="1"]'));
    check('Resume');
    click(button);
    check('Pause');
    expect(container.querySelector('[role="status"]').textContent).toContain('Resume');
    click(button);
    click(preset);
    check('Start');
    click(container.querySelector('[data-help-key="timer_reset_btn"]'));
    check('Start');
  });

  it('publishes the Mailbox clock when a student can join before the first timer, without an extra write', async () => {
    const env = mount();
    const bridge = { code: 'new-class', isTeacher: true, timerClock: { offset: -7000 } };
    env.update({ mailbox: true, bridge, activeSessionCode: bridge.code });
    expect(env.updateDoc).toHaveBeenCalledTimes(1);
    expect(env.updateDoc.mock.lastCall[1]).toMatchObject({ liveTimer: null, liveTimerClockMs: -7000 });
    expect(env.last()).toBeNull();

    start(90);
    await act(async () => {});
    expect(env.updateDoc.mock.lastCall[1].liveTimer).toMatchObject({ mailboxClockMs: -7000 });
    act(() => clock.setStudyTimeLeft(0));
    await act(async () => {});
    expect(env.updateDoc.mock.lastCall[1]).toMatchObject({ liveTimer: null, liveTimerClockMs: -7000 });
    env.update({ activeSessionCode: 'other-class' });
    await act(async () => {});
    expect(env.updateDoc.mock.lastCall[1].liveTimerClockMs).toBeNull();
    env.update({ mailbox: false, activeSessionCode: 'unrelated' });
    await act(async () => {});
    expect(env.updateDoc.mock.lastCall[1]).not.toHaveProperty('liveTimerClockMs');
  });

  it('restarts the selected preset after completion and uses the default only after Reset', () => {
    const env = mount(true);
    const click = selector => act(() => container.querySelector(selector).click());
    click('[data-help-key="timer_duration_btn"]');
    click('[data-help-key="study_timer_start_pause"]');
    expect(clock.studyTimeLeft).toBe(300);
    suspend(299_000);
    elapse(1000);
    expect(env.playSound).toHaveBeenCalledTimes(1);
    click('[data-help-key="study_timer_start_pause"]');
    expect(clock.studyDuration).toBe(300);
    expect(clock.studyTimeLeft).toBe(300);
    expect(env.setShowTimerConfetti).toHaveBeenLastCalledWith(false);
    expect(env.last().endsAt).toBe(Date.now() + 300_000);
    click('button[aria-label="Reset"]');
    expect(clock.studyTimeLeft).toBe(0);
    click('[data-help-key="study_timer_start_pause"]');
    expect(clock.studyTimeLeft).toBe(1500);
  });

  it('extends from the exact deadline between ticks, even across a pause', () => {
    const env = mount(true);
    start(300);
    const firstDeadline = env.last().endsAt;
    const addOne = () => act(() => container.querySelector('[data-timer-extend="1"]').click());
    elapse(1750);
    addOne();
    expect(env.last().endsAt).toBe(firstDeadline + 60_000);
    act(() => clock.setIsStudyTimerRunning(false));
    elapse(15_000);
    addOne();
    expect(env.last()).toMatchObject({ paused: true, running: false, remainingMs: 418250 });
    act(() => clock.setIsStudyTimerRunning(true));
    expect(env.last().endsAt).toBe(firstDeadline + 135_000);
  });

  it('catches up after browser throttling and completes once for a delayed callback', () => {
    const env = mount();
    start(60);
    suspend(43_000);
    elapse(1000);
    expect(clock.studyTimeLeft).toBe(16);
    expect(env.send).toHaveBeenCalledTimes(1);
    suspend(30_000);
    elapse(1000);
    expect(clock.studyTimeLeft).toBe(0);
    expect(clock.isStudyTimerRunning).toBe(false);
    expect(env.last()).toBeNull();
    expect(clock.activeLiveTimerRef.current).toBeNull();
    elapse(10_000);
    expect(env.playSound).toHaveBeenCalledExactlyOnceWith('bell');
    expect(env.addToast).toHaveBeenCalledTimes(1);
    expect(env.send).toHaveBeenCalledTimes(2);
  });

  it('keeps the original deadline on label edits and broadcasts an explicit same-length restart', () => {
    const env = mount();
    const original = Date.now() + 60_000;
    start(60);
    expect(env.last().endsAt).toBe(original);
    elapse(1500);
    act(() => clock.setStudyTaskLabel('Read'));
    expect(env.last()).toMatchObject({ endsAt: original, label: 'Read' });
    start(60);
    expect(env.last().endsAt).toBe(Date.now() + 60_000);
    expect(env.updateDoc.mock.lastCall[1].liveTimer).toEqual(env.last());
    expect(clock.activeLiveTimerRef.current).toEqual(env.last());
  });

  it('shares the same class clock between the direct room presets, teacher controls and the student display', () => {
    const env = mount(true);
    const setClassTimer = vi.fn();
    const adapter = { code: 'direct', setClassTimer };
    env.update({ activeSessionCode: null, p2pLiveAdapter: adapter });
    env.updateDoc.mockClear();
    env.send.mockClear();
    const last = () => setClassTimer.mock.lastCall[0];
    act(() => clock.handleSharedTimerAction('start', 60));
    expect(clock.studyTimeLeft).toBe(60);
    expect(last()).toMatchObject({ running: true, endsAt: Date.now() + 60000 });
    const calls = setClassTimer.mock.calls.length;
    env.update({ p2pLiveAdapter: { ...adapter, peers: [{}] } });
    elapse(1250);
    expect(setClassTimer.mock.calls.length).toBe(calls);
    act(() => container.querySelector('[data-help-key="study_timer_start_pause"]').click());
    expect(last()).toMatchObject({ paused:true, remainingMs:58750 });
    act(() => clock.handleSharedTimerAction('extend'));
    expect(last()).toMatchObject({ paused:true, remainingMs:118750 });
    expect(clock.studyTimeLeft).toBe(119);
    elapse(10000);
    act(() => container.querySelector('[data-help-key="study_timer_start_pause"]').click());
    expect(last().endsAt).toBe(Date.now() + 118750);
    act(() => clock.handleSharedTimerAction('clear'));
    expect(last()).toBeNull();
    expect(clock.studyTimeLeft).toBe(0);
    expect(env.updateDoc).not.toHaveBeenCalled();
    expect(env.send).not.toHaveBeenCalled();
    expect(env.addToast).not.toHaveBeenCalled();
  });

  it('orders pending Mailbox changes so a slow start cannot overwrite the last reset', async () => {
    const env = mount();
    env.update({ mailbox: true });
    let resolveWrite;
    env.updateDoc.mockImplementationOnce(() => new Promise(resolve => { resolveWrite = resolve; }));
    start(60);
    const first = env.updateDoc.mock.lastCall[1];
    act(() => clock.setIsStudyTimerRunning(false));
    const pausePacket = JSON.parse(env.send.mock.lastCall[0]);
    expect(pausePacket.at).toBeGreaterThan(first.liveTimerAt);
    expect(pausePacket.timer).toMatchObject({ remainingMs: 60000, paused: true });
    act(() => clock.setStudyTimeLeft(0));
    expect(env.updateDoc).toHaveBeenCalledTimes(1);
    const reset = JSON.parse(env.send.mock.lastCall[0]);
    expect(reset.at).toBeGreaterThan(pausePacket.at);
    await act(async () => resolveWrite());
    expect(env.updateDoc).toHaveBeenCalledTimes(2);
    expect(env.updateDoc.mock.lastCall[1]).toMatchObject({ liveTimer: null, liveTimerAt: reset.at });
  });

  it('alerts the teacher if the current countdown fails to reach the class document', async () => {
    const env = mount();
    env.updateDoc.mockRejectedValueOnce(new Error('disconnected'));
    start(15);
    await act(async () => {});
    expect(env.addToast).toHaveBeenCalledWith('session.timer_sync_failed', 'warning');
    expect(env.last().endsAt).toBe(Date.now() + 15000);
  });

  it('preserves partial seconds on pause, resume and extension', () => {
    const env = mount();
    start(60);
    elapse(750);
    act(() => clock.setIsStudyTimerRunning(false));
    expect(env.last()).toMatchObject({ paused: true, running: false, remainingMs: 59250 });
    elapse(15_000);
    act(() => clock.setIsStudyTimerRunning(true));
    const resumed = Date.now() + 59_250;
    expect(env.last().endsAt).toBe(resumed);
    elapse(250);
    expect(clock.studyTimeLeft).toBe(59);
    act(() => {
      clock.setStudyDuration(120);
      clock.setStudyTimeLeft(clock.studyTimeLeft + 60);
    });
    expect(env.last()).toMatchObject({ endsAt: resumed + 60_000, duration: 120 });
    expect(clock.studyTimeLeft).toBe(119);
  });

  it('never sends a negative countdown or repeated notifications if callbacks are batched', () => {
    const env = mount();
    start(3);
    elapse(7000);
    expect(clock.studyTimeLeft).toBe(0);
    expect(clock.isStudyTimerRunning).toBe(false);
    expect(env.playSound).toHaveBeenCalledTimes(1);
    expect(env.last()).toBeNull();
  });
});
