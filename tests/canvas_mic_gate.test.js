// In Gemini Canvas the first microphone grant reloads the app. The host gate sits in front of
// every microphone request (getUserMedia audio and SpeechRecognition.start), from any module:
// it saves the workspace, tells the person about the reload, and waits for their choice.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
const gateStart = indexOfOrThrow(anti, 'function _alloInstallCanvasMicGate(win, isCanvas) {', { file: 'AlloFlowANTI.txt', label: '_alloInstallCanvasMicGate start' });
const gateEnd = indexOfOrThrow(anti, '\nconst GEMINI_MODELS = {', { from: gateStart, file: 'AlloFlowANTI.txt', label: '_alloInstallCanvasMicGate end' });
const gateSrc = sliceBetween(anti, 'function _alloInstallCanvasMicGate(win, isCanvas) {', '\nconst GEMINI_MODELS = {', { file: 'AlloFlowANTI.txt', label: '_alloInstallCanvasMicGate' });
const install = new Function(`${gateSrc}; return _alloInstallCanvasMicGate;`)();

const tick = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms));
const dialog = () => document.querySelector('[data-allo-mic-gate]');
const buttons = () => Array.from(dialog().querySelectorAll('button'));
const statusText = () => dialog().querySelector('[role="status"]').textContent;

function fakeWindow({ permission = 'prompt', save, t } = {}) {
  const target = new EventTarget();
  const calls = { gum: [], start: 0, stop: 0 };
  class FakeRecognition extends EventTarget {
    start() { calls.start += 1; this.dispatchEvent(new Event('start')); }
    stop() { calls.stop += 1; this.dispatchEvent(new Event('end')); }
    abort() { calls.stop += 1; this.dispatchEvent(new Event('end')); }
  }
  const status = { state: permission, onchange: null };
  const nativeGetUserMedia = async (constraints) => { calls.gum.push(constraints); return { id: 'stream' }; };
  const win = {
    document, Event, DOMException,
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    addEventListener: (...a) => target.addEventListener(...a),
    removeEventListener: (...a) => target.removeEventListener(...a),
    dispatchEvent: e => target.dispatchEvent(e),
    navigator: { permissions: { query: async () => status }, mediaDevices: { getUserMedia: nativeGetUserMedia } },
    SpeechRecognition: FakeRecognition,
    webkitSpeechRecognition: FakeRecognition,
  };
  if (save) win.__alloSaveWorkspaceNow = save;
  if (t) win.__alloT = t;
  return { win, calls, status, FakeRecognition, nativeGetUserMedia };
}

afterEach(() => { document.body.innerHTML = ''; });

describe('Canvas microphone gate', () => {
  it('is not installed outside Canvas', () => {
    const { win, nativeGetUserMedia, FakeRecognition } = fakeWindow();
    const nativeStart = FakeRecognition.prototype.start;
    install(win, false);
    expect(win.__alloMicGate).toBeUndefined();
    expect(win.navigator.mediaDevices.getUserMedia).toBe(nativeGetUserMedia);
    expect(FakeRecognition.prototype.start).toBe(nativeStart);
  });

  it('holds a getUserMedia audio request until the work is saved and the person confirms', async () => {
    let finishSave;
    const { win, calls } = fakeWindow({ save: () => new Promise(resolve => { finishSave = resolve; }) });
    install(win, true);
    const request = win.navigator.mediaDevices.getUserMedia({ audio: true });
    await tick();
    expect(dialog()).not.toBeNull();
    expect(dialog().querySelector('[role="alertdialog"]').getAttribute('aria-modal')).toBe('true');
    expect(calls.gum).toEqual([]);
    const [cancel, go] = buttons();
    expect(document.activeElement).toBe(cancel);
    expect(go.disabled).toBe(true);
    expect(statusText()).toBe('Saving your work now...');
    finishSave({ ok: true, reason: 'saved' });
    await tick();
    expect(go.disabled).toBe(false);
    expect(go.textContent).toBe('Turn on microphone');
    expect(statusText()).toContain('Your work is saved on this device');
    expect(calls.gum).toEqual([]);
    go.click();
    await expect(request).resolves.toEqual({ id: 'stream' });
    expect(calls.gum).toEqual([{ audio: true }]);
    expect(dialog()).toBeNull();
  });

  it('rejects like a denied permission when the person chooses Not now, and never opens the microphone', async () => {
    const { win, calls } = fakeWindow({ save: async () => ({ ok: true, reason: 'saved' }) });
    install(win, true);
    const request = win.navigator.mediaDevices.getUserMedia({ audio: true });
    await tick();
    buttons()[0].click();
    // "Not now" is the person's choice, so every tool can tell it from a blocked microphone.
    await expect(request).rejects.toMatchObject({ name: 'NotAllowedError', alloMicLeftOff: true, message: 'The microphone was left off.' });
    expect(calls.gum).toEqual([]);
    expect(dialog()).toBeNull();
  });

  it('does not ask again after Not now until the person acts again', async () => {
    const { win } = fakeWindow();
    install(win, true);
    const first = win.navigator.mediaDevices.getUserMedia({ audio: true });
    await tick();
    buttons()[0].click();
    await expect(first).rejects.toMatchObject({ name: 'NotAllowedError' });
    await tick();
    await expect(win.navigator.mediaDevices.getUserMedia({ audio: true })).rejects.toMatchObject({ name: 'NotAllowedError' });
    expect(dialog()).toBeNull();
    win.dispatchEvent(new Event('pointerdown'));
    const third = win.navigator.mediaDevices.getUserMedia({ audio: true });
    await tick();
    expect(dialog()).not.toBeNull();
    buttons()[0].click();
    await expect(third).rejects.toMatchObject({ name: 'NotAllowedError' });
  });

  it('says so plainly when the work could not be saved, and still lets the person decide', async () => {
    const cases = [
      [{ ok: false, reason: 'storage' }, 'Your work could not be saved on this device'],
      [{ ok: false, reason: 'student' }, 'Work in this activity is not saved on this device'],
      [{ ok: true, reason: 'partial' }, 'large media did not fit on this device'],
    ];
    for (const [result, expected] of cases) {
      const { win, calls } = fakeWindow({ save: async () => result });
      install(win, true);
      const request = win.navigator.mediaDevices.getUserMedia({ audio: true });
      await tick();
      const [, go] = buttons();
      expect(statusText()).toContain(expected);
      expect(go.textContent).toBe('Turn on anyway');
      expect(go.disabled).toBe(false);
      go.click();
      await request;
      expect(calls.gum.length).toBe(1);
    }
  });

  it('treats a save hook that throws as a failed save', async () => {
    const { win } = fakeWindow({ save: () => { throw new Error('boom'); } });
    install(win, true);
    const request = win.navigator.mediaDevices.getUserMedia({ audio: true });
    await tick();
    expect(statusText()).toContain('Your work could not be saved on this device');
    buttons()[0].click();
    await expect(request).rejects.toMatchObject({ name: 'NotAllowedError' });
  });

  it('reports nothing to save before the app has mounted a save hook', async () => {
    const { win } = fakeWindow();
    install(win, true);
    const request = win.navigator.mediaDevices.getUserMedia({ audio: true });
    await tick();
    expect(statusText()).toBe('There is no lesson work to save yet.');
    buttons()[1].click();
    await request;
  });

  it('stays out of the way once microphone permission is granted', async () => {
    const { win, calls } = fakeWindow({ permission: 'granted' });
    install(win, true);
    await tick();
    await win.navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new win.SpeechRecognition();
    rec.start();
    expect(calls.start).toBe(1);
    expect(dialog()).toBeNull();
  });

  it('asks again if permission is taken away', async () => {
    const { win, status } = fakeWindow({ permission: 'granted' });
    install(win, true);
    await tick();
    status.state = 'denied';
    status.onchange();
    const request = win.navigator.mediaDevices.getUserMedia({ audio: true });
    await tick();
    expect(dialog()).not.toBeNull();
    buttons()[0].click();
    await expect(request).rejects.toMatchObject({ name: 'NotAllowedError' });
  });

  it('stays out of the way once a microphone has opened in this page load', async () => {
    const { win, calls } = fakeWindow();
    install(win, true);
    win.dispatchEvent(new CustomEvent('alloflow:mic-activity', { detail: { active: true } }));
    await win.navigator.mediaDevices.getUserMedia({ audio: true });
    expect(calls.gum.length).toBe(1);
    expect(dialog()).toBeNull();
  });

  it('lets camera-only and audio-free requests through untouched', async () => {
    const { win, calls } = fakeWindow();
    install(win, true);
    await win.navigator.mediaDevices.getUserMedia({ video: true });
    expect(calls.gum).toEqual([{ video: true }]);
    expect(dialog()).toBeNull();
  });

  it('shows one dialog for requests that arrive together, and follow-up requests ride on the approval', async () => {
    const { win, calls } = fakeWindow();
    install(win, true);
    const a = win.navigator.mediaDevices.getUserMedia({ audio: true });
    const b = win.navigator.mediaDevices.getUserMedia({ audio: true, video: true });
    await tick();
    expect(document.querySelectorAll('[data-allo-mic-gate]').length).toBe(1);
    buttons()[1].click();
    await Promise.all([a, b]);
    await win.navigator.mediaDevices.getUserMedia({ audio: true });
    expect(calls.gum.length).toBe(3);
    expect(dialog()).toBeNull();
  });

  it('defers SpeechRecognition.start() and starts it after confirmation', async () => {
    const { win, calls } = fakeWindow();
    install(win, true);
    const rec = new win.webkitSpeechRecognition();
    const seen = [];
    rec.onstart = () => seen.push('start');
    rec.addEventListener('start', () => seen.push('start'));
    rec.start();
    rec.start();
    expect(calls.start).toBe(0);
    await tick();
    expect(document.querySelectorAll('[data-allo-mic-gate]').length).toBe(1);
    buttons()[1].click();
    await tick();
    expect(calls.start).toBe(1);
    expect(seen).toEqual(['start']);
  });

  it('reports not-allowed then end on a recognizer when the person chooses Not now', async () => {
    const { win, calls } = fakeWindow();
    install(win, true);
    const rec = new win.SpeechRecognition();
    const seen = [];
    rec.addEventListener('error', e => seen.push(`error:${e.error}`, e.alloMicLeftOff, e.message));
    rec.addEventListener('end', () => seen.push('end'));
    rec.start();
    await tick();
    buttons()[0].click();
    await tick();
    expect(calls.start).toBe(0);
    expect(seen).toEqual(['error:not-allowed', true, 'The microphone was left off.', 'end']);
  });

  it('never starts a recognizer that was stopped while the dialog was open', async () => {
    const { win, calls } = fakeWindow();
    install(win, true);
    const rec = new win.SpeechRecognition();
    const seen = [];
    rec.addEventListener('end', () => seen.push('end'));
    rec.start();
    await tick();
    rec.stop();
    await tick();
    expect(seen).toEqual(['end']);
    expect(calls.stop).toBe(0);
    buttons()[1].click();
    await tick();
    expect(calls.start).toBe(0);
  });

  it('is a real modal: Escape cancels, Tab stays inside, the page behind is inert, focus returns', async () => {
    const opener = document.createElement('button');
    const page = document.createElement('main');
    document.body.append(page, opener);
    opener.focus();
    const { win } = fakeWindow({ save: async () => ({ ok: true, reason: 'saved' }) });
    install(win, true);
    const request = win.navigator.mediaDevices.getUserMedia({ audio: true });
    await tick();
    const [cancel, go] = buttons();
    expect(page.inert).toBe(true);
    expect(opener.inert).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(go);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(cancel);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await expect(request).rejects.toMatchObject({ name: 'NotAllowedError' });
    expect(dialog()).toBeNull();
    expect(page.inert).toBe(false);
    expect(opener.inert).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  // Several tools open their own <dialog>.showModal(). Only a later native modal sits above
  // those and stays clickable, so the gate uses one wherever the browser has it.
  it('opens as a native top-layer modal where the browser supports it, and its cancel event counts as Not now', async () => {
    const proto = window.HTMLDialogElement.prototype;
    const had = Object.prototype.hasOwnProperty.call(proto, 'showModal');
    const original = proto.showModal;
    let shown = 0;
    proto.showModal = function () { shown += 1; this.setAttribute('open', ''); };
    try {
      const { win, calls } = fakeWindow();
      win.HTMLDialogElement = window.HTMLDialogElement;
      install(win, true);
      const request = win.navigator.mediaDevices.getUserMedia({ audio: true });
      await tick();
      expect(dialog().tagName).toBe('DIALOG');
      expect(dialog().getAttribute('role')).toBe('alertdialog');
      expect(dialog().querySelectorAll('[role="alertdialog"]').length).toBe(0);
      expect(shown).toBe(1);
      dialog().dispatchEvent(new Event('cancel', { cancelable: true }));
      await expect(request).rejects.toMatchObject({ name: 'NotAllowedError' });
      expect(calls.gum).toEqual([]);
      expect(dialog()).toBeNull();
    } finally {
      if (had) proto.showModal = original; else delete proto.showModal;
    }
  });

  it('uses the app translation when one exists and English otherwise', async () => {
    const { win } = fakeWindow({ t: key => (key === 'launch_pad.mic_gate_title' ? 'Activer le micro ?' : key) });
    install(win, true);
    const request = win.navigator.mediaDevices.getUserMedia({ audio: true });
    await tick();
    expect(dialog().querySelector('h2').textContent).toBe('Activer le micro ?');
    expect(buttons()[0].textContent).toBe('Not now');
    buttons()[1].click();
    await request;
  });
});

describe('workspace save hook (AlloFlowANTI.txt)', () => {
  const hookStart = indexOfOrThrow(anti, 'const saveNow = () => new Promise((resolve) => {', { file: 'AlloFlowANTI.txt', label: 'saveNow start' });
  const hookEnd = indexOfOrThrow(anti, 'window.__alloSaveWorkspaceNow = saveNow;', { from: hookStart, file: 'AlloFlowANTI.txt', label: 'saveNow end' });
  const hookSrc = sliceBetween(anti, 'const saveNow = () => new Promise((resolve) => {', 'window.__alloSaveWorkspaceNow = saveNow;', { file: 'AlloFlowANTI.txt', label: 'saveNow' });
  const makeSaveNow = new Function(
    'canvasRecoveryFlushRef', 'canvasRecoveryImmediateSaveRef', 'canvasRecoveryMutationInProgressRef', 'setCanvasRecoveryRevision',
    'canvasRecoveryStoreRef', 'canvasRecoveryCurrentIdRef',
    `${hookSrc}; return saveNow;`
  );
  const iso = (offsetMs = 0) => new Date(Date.now() + offsetMs).toISOString();

  // reason '' means autosave will run; anything else is why it will not.
  function host(reason = '') {
    const flush = { failedAt: 0, reason: () => reason };
    const immediate = { current: false };
    const mutation = { current: false };
    const store = { current: { snapshots: [] } };
    let bumps = 0;
    const saveNow = makeSaveNow({ current: flush }, immediate, mutation, () => { bumps += 1; }, store, { current: 'ws-1' });
    return { flush, immediate, mutation, store, saveNow, bumps: () => bumps };
  }

  it('is sliced from the host', () => {
    expect(hookStart).toBeGreaterThan(0);
    expect(hookEnd).toBeGreaterThan(hookStart);
  });

  it('asks for an immediate save and resolves once this workspace is in the store, saved after the request', async () => {
    const { immediate, store, saveNow, bumps } = host();
    const pending = saveNow();
    expect(immediate.current).toBe(true);
    expect(bumps()).toBe(1);
    await tick(120);
    store.current = { snapshots: [{ id: 'ws-1', savedAt: iso() }] };
    await expect(pending).resolves.toEqual({ ok: true, reason: 'saved' });
  });

  it('is not satisfied by an older copy of this workspace or by another workspace', async () => {
    const { store, saveNow } = host();
    store.current = { snapshots: [{ id: 'ws-1', savedAt: iso(-60000) }, { id: 'ws-2', savedAt: iso(60000) }] };
    const pending = saveNow();
    let settled = false;
    pending.then(() => { settled = true; });
    await tick(250);
    expect(settled).toBe(false);
    store.current = { snapshots: [{ id: 'ws-1', savedAt: iso() }, { id: 'ws-2', savedAt: iso(60000) }] };
    await expect(pending).resolves.toEqual({ ok: true, reason: 'saved' });
  });

  it('reports a save that had to drop large media for space', async () => {
    const { store, saveNow } = host();
    const pending = saveNow();
    store.current = { snapshots: [{ id: 'ws-1', savedAt: iso(5), omittedAssetManifest: [{ path: 'x', reason: 'device-quota' }] }] };
    await expect(pending).resolves.toEqual({ ok: true, reason: 'partial' });
  });

  it('does not call a session-only omission a partial save', async () => {
    const { store, saveNow } = host();
    const pending = saveNow();
    store.current = { snapshots: [{ id: 'ws-1', savedAt: iso(5), omittedAssetManifest: [{ path: 'x', reason: 'session-only-url' }] }] };
    await expect(pending).resolves.toEqual({ ok: true, reason: 'saved' });
  });

  it('reports a failed save', async () => {
    const { flush, saveNow } = host();
    const pending = saveNow();
    flush.failedAt = Date.now();
    await expect(pending).resolves.toEqual({ ok: false, reason: 'error' });
  });

  it('ignores a failure from before the request', async () => {
    const { flush, store, saveNow } = host();
    flush.failedAt = Date.now() - 1000;
    const pending = saveNow();
    let settled = false;
    pending.then(() => { settled = true; });
    await tick(200);
    expect(settled).toBe(false);
    store.current = { snapshots: [{ id: 'ws-1', savedAt: iso() }] };
    await expect(pending).resolves.toEqual({ ok: true, reason: 'saved' });
  });

  it('explains why autosave will not run, and only an empty workspace counts as safe', async () => {
    for (const [reason, ok] of [['empty', true], ['storage', false], ['locked', false], ['student', false]]) {
      const { saveNow } = host(reason);
      await expect(saveNow()).resolves.toEqual({ ok, reason });
    }
  });

  it('waits out a recovery mutation instead of reporting a skip', async () => {
    const { mutation, saveNow } = host('empty');
    mutation.current = true;
    const pending = saveNow();
    let settled = false;
    pending.then(() => { settled = true; });
    await tick(250);
    expect(settled).toBe(false);
    mutation.current = false;
    await expect(pending).resolves.toEqual({ ok: true, reason: 'empty' });
  });
});

describe('host wiring and copy', () => {
  it('installs the gate before the local-speech swap and the mic tracker can hide the native recognizer', () => {
    const call = anti.indexOf('_alloInstallCanvasMicGate(window, _isCanvasEnv);');
    expect(call).toBeGreaterThan(gateEnd);
    expect(anti.indexOf('window.SpeechRecognition = AlloLocalOnlySpeechRecognition;')).toBeGreaterThan(call);
    expect(anti.indexOf("if (typeof window !== 'undefined') _alloInstallMicActivityTracker(window);")).toBeGreaterThan(call);
  });

  it('adds no comments to the host', () => {
    expect(gateSrc).not.toMatch(/(^|\s)\/\/|\/\*/);
  });

  it('works with the mic tracker in host order: a microphone that opens through the gate ends the asking', async () => {
    const trackerSrc = sliceBetween(anti, 'function _alloInstallMicActivityTracker(win) {', "if (typeof window !== 'undefined') _alloInstallMicActivityTracker(window);", { file: 'AlloFlowANTI.txt', label: '_alloInstallMicActivityTracker' });
    const installTracker = new Function(`${trackerSrc}; return _alloInstallMicActivityTracker;`)();
    const { win, calls } = fakeWindow();
    win.CustomEvent = CustomEvent;
    win.navigator.mediaDevices.getUserMedia = async (constraints) => {
      calls.gum.push(constraints);
      const track = new EventTarget();
      track.stop = () => {};
      return { getAudioTracks: () => [track] };
    };
    install(win, true);
    installTracker(win);
    const first = win.navigator.mediaDevices.getUserMedia({ audio: true });
    await tick();
    expect(win.__alloMicActive).toBe(false);
    buttons()[1].click();
    await first;
    expect(win.__alloMicActive).toBe(true);
    expect(win.__alloMicGate.state().proven).toBe(true);
    await win.navigator.mediaDevices.getUserMedia({ audio: true });
    expect(calls.gum.length).toBe(2);
    expect(dialog()).toBeNull();
  });

  // A fresh {} here on every render restarted the Canvas autosave effect before its 1.5s
  // debounce could fire, so the workspace was never saved while the app kept re-rendering.
  it('keeps the autosave dependency phonemeMastery stable between renders', () => {
    expect(anti).toContain('const phonemeMastery = useMemo(() => phonemeMasteryStore.scopes?.[wordSoundsMasteryScopeKey] || {}, [phonemeMasteryStore, wordSoundsMasteryScopeKey]);');
    expect(anti).not.toContain('const phonemeMastery = phonemeMasteryStore.scopes?.[wordSoundsMasteryScopeKey] || {};');
  });

  // The hook decides "will autosave run?" outside the autosave effect, which other suites slice
  // by exact text. These two rules are therefore written twice and must not drift apart.
  it('uses the same student-entry and has-work rules as the autosave effect', () => {
    const norm = text => text.replace(/\s+/g, ' ').trim();
    const between = (source, from, to) => sliceBetween(source, from, to, { file: 'AlloFlowANTI.txt' }).slice(from.length);
    const effectStart = indexOfOrThrow(anti, '  useEffect(() => {\n      if (!isCanvas || !canvasRecoveryDecisionMade || !isHistoryLoaded || isStorageDisabled', { file: 'AlloFlowANTI.txt', label: 'autosave effect' });
    const effect = sliceBetween(anti, '  useEffect(() => {\n      if (!isCanvas || !canvasRecoveryDecisionMade || !isHistoryLoaded || isStorageDisabled', '  const getSkippedResources', { file: 'AlloFlowANTI.txt', label: 'autosave effect' });
    const reason = norm(between(anti, 'canvasRecoveryFlushRef.current.reason = () => (', '\n  );'));
    expect(effectStart).toBeGreaterThan(0);
    expect(effect).not.toContain('canvasRecoveryFlushRef');
    expect(reason).toContain(`(${norm(between(effect, 'const liveStudentEntry = ', ';'))}) ? 'student'`);
    expect(reason).toContain(`(${norm(between(effect, 'const hasMeaningfulWorkspace = ', ';'))}) ? '' : 'empty'`);
    expect(reason).toContain("(canvasRecoveryVaultState.enabled && canvasRecoveryVaultState.locked) ? 'locked'");
    expect(reason).toContain("isStorageDisabled ? 'storage'");
  });

  it('records a failed save when the recovery status turns to error', () => {
    expect(anti).toContain("if (canvasRecoverySaveStatus === 'error') canvasRecoveryFlushRef.current.failedAt = Date.now();");
  });

  it('ships every gate string, in the source and the boot file, with no em or en dashes', () => {
    const keys = ['title', 'body', 'saving', 'saved', 'partial', 'empty', 'failed', 'student', 'cancel', 'confirm', 'anyway', 'left_off'];
    for (const file of ['ui_strings.js', 'ui_strings_core.js']) {
      const strings = JSON.parse(readFileSync(file, 'utf8')).launch_pad;
      for (const key of keys) {
        const value = strings[`mic_gate_${key}`];
        expect(typeof value, `${file} mic_gate_${key}`).toBe('string');
        expect(value).not.toMatch(/[–—]/);
        expect(gateSrc).toContain(`'${value}'`);
      }
    }
  });
});
