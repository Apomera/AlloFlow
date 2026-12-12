import fs from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { playerBlock, playerSource, ttsScript } from './helpers/speech_player.js';

const HOST_FILES = [
  'AlloFlowANTI.txt',
  'desktop/web-app/src/AlloFlowANTI.txt',
  'desktop/web-app/src/App.jsx',
];

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

async function flush(count = 6) {
  for (let i = 0; i < count; i++) await Promise.resolve();
}

function installPlayer({ callTTS, AudioClass, synthesis, muted = false, connection, onLine = true, cold = false }) {
  const fakeWindow = new window.EventTarget();
  fakeWindow.speechSynthesis = synthesis;
  fakeWindow.__alloInvalidateTtsUrl = vi.fn();
  fakeWindow.__alloAddToast = vi.fn();
  const events = [];
  fakeWindow.navigator = { onLine, connection };
  fakeWindow.addEventListener('allo-speech-state', (event) => events.push(event.detail));

  class FakeUtterance {
    constructor(text) {
      this.text = text;
      this.rate = 1;
      this.pitch = 1;
      this.lang = '';
      this.onstart = null;
      this.onend = null;
      this.onerror = null;
    }
  }

  const factory = new Function(
    'window',
    'CustomEvent',
    'Audio',
    'SpeechSynthesisUtterance',
    'AbortController',
    'isGlobalMuted',
    'callTTS',
    (cold ? playerBlock() : playerSource) + '\nreturn window.AlloSpeechPlayer;'
  );
  const player = factory(
    fakeWindow,
    window.CustomEvent,
    AudioClass || class {},
    FakeUtterance,
    AbortController,
    () => muted,
    callTTS
  );
  return { player, fakeWindow, events };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('shared AlloSpeechPlayer source contract', () => {
  it('keeps all three host copies identical and continuous read ignores error states', () => {
    const canonical = playerBlock();
    for (const file of HOST_FILES.slice(1)) expect(playerBlock(file), file).toBe(canonical);
    for (const file of ['reading_library_module.js', 'desktop/web-app/public/reading_library_module.js']) {
      const source = fs.readFileSync(file, 'utf8');
      expect(source, file).toContain("(st.status && st.status !== 'idle')");
    }
  });
});

describe('shared AlloSpeechPlayer event ordering', () => {
  it('keeps browser speech and stop available before TTS registers without replaying the first request', async () => {
    const callTTS = vi.fn(async () => 'blob:local');
    const synthesis = { speak: vi.fn(u => u.onstart()), cancel: vi.fn() };
    const { player, fakeWindow } = installPlayer({ callTTS, synthesis, cold: true });
    const warm = player.prefetch('Before');
    warm.cancel();
    await expect(warm.promise).resolves.toBeNull();
    await expect(player.speak('Before')).resolves.toBe(1);
    expect(synthesis.speak).toHaveBeenCalledOnce();
    const pause = vi.fn();
    class AudioStub { play() { return Promise.resolve(); } pause() { pause(); } }
    new Function('window', 'Audio', ttsScript)(fakeWindow, AudioStub);
    expect(fakeWindow.AlloSpeechPlayer).toBe(player);
    expect(callTTS).not.toHaveBeenCalled();
    expect(player.getCurrentId()).toBe(1);
    await expect(player.speak('After')).resolves.toBe(2);
    expect(synthesis.cancel).toHaveBeenCalledOnce();
    expect(callTTS).toHaveBeenCalledOnce();
    fakeWindow.dispatchEvent(new CustomEvent('alloflow-mute-changed', { detail: { muted: true } }));
    expect(pause).toHaveBeenCalledOnce();
    expect(player.getState().status).toBe('idle');
    expect(synthesis.cancel).toHaveBeenCalledOnce();
  });

  it('ignores a late TTS result after stop', async () => {
    const gate = deferred();
    const callTTS = vi.fn(() => gate.promise);
    const synthesis = { speak: vi.fn(), cancel: vi.fn() };
    const audio = vi.fn();
    const { player } = installPlayer({ callTTS, synthesis, AudioClass: audio });
    const pending = player.speak('First');
    const signal = callTTS.mock.calls[0][3].signal;
    player.stop();
    expect(signal.aborted).toBe(true);
    gate.resolve('blob:stale');
    await expect(pending).resolves.toBeNull();
    expect(audio).not.toHaveBeenCalled();
    expect(synthesis.speak).not.toHaveBeenCalled();
    expect(player.getState().status).toBe('idle');
  });

  it('prefetches silently, shares identical work with playback, and honors Save-Data', async () => {
    const gate = deferred();
    const callTTS = vi.fn(() => gate.promise);
    const audioInstances = [];
    class ControlledAudio {
      constructor(url) {
        this.url = url;
        this.play = vi.fn(async () => {});
        this.pause = vi.fn();
        audioInstances.push(this);
      }
    }
    const synthesis = { speak: vi.fn(), cancel: vi.fn() };
    const harness = installPlayer({ callTTS, AudioClass: ControlledAudio, synthesis });
    const options = { language: 'French', locale: 'fr-CA', dialect: 'Quebec French', reason: 'lingua-prewarm' };

    const warm = harness.player.prefetch('Bonjour', options);
    await flush();
    expect(callTTS).toHaveBeenCalledTimes(1);
    expect(callTTS.mock.calls[0][3]).toMatchObject({
      language: 'French', locale: 'fr-CA', dialect: 'Quebec French', priority: 'low', maxRetries: 0,
    });
    expect(harness.events).toEqual([]);
    expect(audioInstances).toEqual([]);

    const speaking = harness.player.speak('Bonjour', options);
    expect(callTTS).toHaveBeenCalledTimes(1);
    gate.resolve('blob:warm');
    await flush();
    expect(audioInstances).toHaveLength(1);
    audioInstances[0].onplaying();
    await expect(speaking).resolves.toBe(1);
    expect(await warm.promise).toBe('blob:warm');

    const saveData = installPlayer({
      callTTS: vi.fn(), synthesis, connection: { saveData: true },
    });
    await expect(saveData.player.prefetch('Salut').promise).resolves.toBeNull();
    expect(saveData.player.getState().status).toBe('idle');
  });

  it('aborts an unowned prefetch without emitting playback state', async () => {
    const callTTS = vi.fn(() => new Promise(() => {}));
    const harness = installPlayer({ callTTS, synthesis: { speak: vi.fn(), cancel: vi.fn() } });
    const warm = harness.player.prefetch('Au revoir', { language: 'French' });
    await flush();
    const signal = callTTS.mock.calls[0][3].signal;
    warm.cancel();
    await expect(warm.promise).resolves.toBeNull();
    expect(signal.aborted).toBe(true);
    expect(harness.events).toEqual([]);
  });

  it('keeps browser fallback generating and resolves only after utterance start', async () => {
    vi.useFakeTimers();
    let utterance;
    const synthesis = {
      speak: vi.fn((value) => { utterance = value; }),
      cancel: vi.fn(),
    };
    const { player } = installPlayer({
      callTTS: vi.fn(async () => null),
      synthesis,
    });

    let resolved = false;
    const pending = player.speak('bonjour', { locale: 'fr-CA' }).then((value) => {
      resolved = true;
      return value;
    });
    await flush();

    expect(synthesis.speak).toHaveBeenCalledTimes(1);
    expect(player.getState()).toMatchObject({ status: 'generating', currentText: 'bonjour' });
    expect(utterance.lang).toBe('fr-CA');
    expect(resolved).toBe(false);

    utterance.onstart();
    await expect(pending).resolves.toBe(1);
    expect(player.getState().status).toBe('playing');
    player.stop();
  });

  it('handles duplicate media failure callbacks once and preserves cache on NotAllowedError', async () => {
    vi.useFakeTimers();
    const playGate = deferred();
    let audio;
    class ControlledAudio {
      constructor(url) {
        this.url = url;
        this.playbackRate = 1;
        this.pause = vi.fn();
        this.play = vi.fn(() => playGate.promise);
        this.onended = null;
        this.onerror = null;
        this.onplaying = null;
        audio = this;
      }
    }
    let utterance;
    const synthesis = {
      speak: vi.fn((value) => { utterance = value; }),
      cancel: vi.fn(),
    };
    const { player, fakeWindow } = installPlayer({
      callTTS: vi.fn(async () => 'blob:cached'),
      AudioClass: ControlledAudio,
      synthesis,
    });

    const pending = player.speak('salut', { locale: 'fr-CA' });
    await flush();
    const lateError = audio.onerror;
    const blocked = new Error('playback requires a user gesture');
    blocked.name = 'NotAllowedError';
    playGate.reject(blocked);
    await flush();

    expect(synthesis.speak).toHaveBeenCalledTimes(1);
    expect(fakeWindow.__alloInvalidateTtsUrl).not.toHaveBeenCalled();

    lateError(new window.Event('error'));
    await flush();
    expect(synthesis.speak).toHaveBeenCalledTimes(1);
    expect(fakeWindow.__alloInvalidateTtsUrl).not.toHaveBeenCalled();

    utterance.onstart();
    await expect(pending).resolves.toBe(1);
    player.stop();
  });

  it('detaches a stopped media attempt so late callbacks cannot invalidate or fall back', async () => {
    vi.useFakeTimers();
    const playGate = deferred();
    let audio;
    class ControlledAudio {
      constructor() {
        this.playbackRate = 1;
        this.pause = vi.fn();
        this.play = vi.fn(() => playGate.promise);
        this.onended = null;
        this.onerror = null;
        this.onplaying = null;
        audio = this;
      }
    }
    const synthesis = { speak: vi.fn(), cancel: vi.fn() };
    const { player, fakeWindow } = installPlayer({
      callTTS: vi.fn(async () => 'blob:cached'),
      AudioClass: ControlledAudio,
      synthesis,
    });

    const pending = player.speak('hola');
    await flush();
    const lateError = audio.onerror;
    player.stop();

    lateError(new window.Event('error'));
    const aborted = new Error('stopped');
    aborted.name = 'AbortError';
    playGate.reject(aborted);
    await flush();

    await expect(pending).resolves.toBeNull();
    expect(fakeWindow.__alloInvalidateTtsUrl).not.toHaveBeenCalled();
    expect(synthesis.speak).not.toHaveBeenCalled();
  });

  it('emits playing once and does not emit another false event when clearing an error', async () => {
    vi.useFakeTimers();
    const playGate = deferred();
    let audio;
    class ControlledAudio {
      constructor() {
        this.playbackRate = 1;
        this.pause = vi.fn();
        this.play = vi.fn(() => playGate.promise);
        this.onended = null;
        this.onerror = null;
        this.onplaying = null;
        audio = this;
      }
    }
    const synthesis = { speak: vi.fn(), cancel: vi.fn() };
    const harness = installPlayer({
      callTTS: vi.fn(async () => 'blob:cached'),
      AudioClass: ControlledAudio,
      synthesis,
    });

    const pending = harness.player.speak('ciao');
    await flush();
    const onPlaying = audio.onplaying;
    onPlaying();
    playGate.resolve();
    await expect(pending).resolves.toBe(1);
    await flush();

    expect(harness.events.filter((state) => state.status === 'playing')).toHaveLength(1);

    const onError = audio.onerror;
    onError(new window.Event('error'));
    await flush();
    expect(synthesis.speak).toHaveBeenCalledTimes(1);
    const utterance = synthesis.speak.mock.calls[0][0];
    utterance.onstart();
    utterance.onerror();
    const eventCount = harness.events.length;
    expect(harness.player.getState().status).toBe('error');

    harness.player.stop();
    expect(harness.events).toHaveLength(eventCount);
    expect(harness.player.getState().status).toBe('idle');
  });
});
