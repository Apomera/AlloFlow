// Voice must open the mic even when the on-device probe never answers.
//
// The default engine pref is "auto", so start() routes through
// modelCache.hasWhisper(), which awaits _deviceStorage(). That loader sets
// script onload/onerror but had NO timeout, so if the script neither loaded nor
// errored (offline, a CSP block, a stalled CDN, or a test environment that does
// not fetch external scripts) the promise never settled, beginWebSpeech was
// never reached, and the mic never opened. start() had ALREADY returned true,
// so the UI showed voice as ON while nothing was listening.
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { loadAlloModule } from './setup.js';
import { installDesktopSpeechRecognition } from '../desktop/web-app/src/localSpeechRecognition.js';

let AC;
beforeAll(() => {
  const noop = () => {};
  vi.stubGlobal('React', {
    createElement: noop,
    useState: () => [undefined, noop],
    useEffect: noop,
    useRef: () => ({ current: null }),
    useMemo: noop,
    useCallback: (f) => f,
  });
  loadAlloModule('allo_commands_module.js');
  AC = window.AlloModules.AlloCommands;
  if (!AC) throw new Error('AlloCommands failed to register');
});

afterEach(() => { vi.useRealTimers(); delete window.__alloConfigureTrustedScript; delete window.__alloDeviceStoragePromise; });

function fakeRecognition() {
  const instances = [];
  class FakeSpeechRecognition {
    constructor() { this.start = vi.fn(); this.stop = vi.fn(); instances.push(this); }
  }
  const prev = window.SpeechRecognition;
  window.SpeechRecognition = FakeSpeechRecognition;
  // Leave the engine pref UNSET so this exercises the real "auto" path that
  // probes for the on-device model first.
  try { localStorage.removeItem('allo_voice_engine'); } catch (_) {}
  return { instances, restore: () => { window.SpeechRecognition = prev; } };
}

describe('a hanging on-device probe cannot leave the mic closed', () => {
  beforeEach(() => {
    // Each case starts with an unanswered probe, independent of cached script failure.
    delete window.__alloDeviceStoragePromise;
    delete window.alloDeviceStorage;
    const bytes = readFileSync('allo_device_storage_module.js');
    const createPolicy = new Function(readFileSync('browser_delivery_policy.js', 'utf8') + '\nreturn _alloCreateBrowserDeliveryPolicy;')();
    const policy = createPolicy({ schemaVersion: 1, releaseId: '0'.repeat(64), fallbackCommit: null, allowDesktopRemoteFallback: false, assets: {
      'allo_device_storage_module.js': { bytes: bytes.length, integrity: 'sha384-' + createHash('sha384').update(bytes).digest('base64') }
    } }, { baseUrl: 'https://alloflow-cdn.pages.dev/' });
    window.__alloConfigureTrustedScript = (script, url) => policy.configureScript(script, url);
  });
  it('falls back to browser speech instead of waiting forever', async () => {
    vi.useFakeTimers();
    const fake = fakeRecognition();
    try {
      const addToast = vi.fn();
      const loop = AC.createVoiceLoop(() => ({ t: (k, fb) => fb, addToast, setVoiceActive: vi.fn() }));

      expect(loop.start(), 'start() reports success to the caller').toBe(true);
      // Nothing is listening yet: the probe owns the decision at this point.
      expect(fake.instances.length, 'no recognizer while probing').toBe(0);

      // jsdom does not fetch the device-storage script, so onload/onerror never
      // fire. This is exactly the stalled-CDN case.
      await vi.advanceTimersByTimeAsync(3000);

      expect(fake.instances.length, 'mic opened on browser speech').toBeGreaterThan(0);
      expect(loop.isActive(), 'loop still active').toBe(true);
      loop.stop();
    } finally { fake.restore(); }
  });

  it('says which engine it settled on rather than failing silently', async () => {
    vi.useFakeTimers();
    const fake = fakeRecognition();
    try {
      const addToast = vi.fn();
      const loop = AC.createVoiceLoop(() => ({ t: (k, fb) => fb, addToast, setVoiceActive: vi.fn() }));
      loop.start();
      await vi.advanceTimersByTimeAsync(3000);
      const said = addToast.mock.calls.map((c) => String(c[0])).join(' | ');
      expect(said, 'the fallback is announced').toMatch(/browser speech/i);
      loop.stop();
    } finally { fake.restore(); }
  });

  it('does not open a second recognizer if the probe answers late', async () => {
    // A late resolution must not restart or double-announce over the engine the
    // timeout already chose.
    vi.useFakeTimers();
    const fake = fakeRecognition();
    try {
      const loop = AC.createVoiceLoop(() => ({ t: (k, fb) => fb, addToast: vi.fn(), setVoiceActive: vi.fn() }));
      loop.start();
      await vi.advanceTimersByTimeAsync(3000);
      const afterTimeout = fake.instances.length;
      // Let the 15s device-storage timeout fire and the probe reject.
      await vi.advanceTimersByTimeAsync(20000);
      expect(fake.instances.length, 'no duplicate recognizer').toBe(afterTimeout);
      loop.stop();
    } finally { fake.restore(); }
  });
});

describe('shared recognizer startup unwinds honestly', () => {
  const makeVoiceService = (recognizerFactory) => {
    const release = vi.fn(() => true);
    return {
      release,
      service: {
        acquireVoiceSession: vi.fn(() => ({
          update: vi.fn(() => true),
          isActive: vi.fn(() => true),
          release,
        })),
        createHandsFreeRecognizer: vi.fn(recognizerFactory),
      },
    };
  };

  it.each([
    ['returns false', () => ({ start: vi.fn(() => false) })],
    ['returns no recognizer', () => null],
  ])('clears active UI and releases its lease when the provider %s', (_label, factory) => {
    const setVoiceActive = vi.fn();
    const { service, release } = makeVoiceService(factory);
    const loop = AC.createVoiceLoop(
      () => ({ t: (key, fallback) => fallback, addToast: vi.fn(), setVoiceActive }),
      { voiceService: service },
    );

    expect(loop.start()).toBe(false);
    expect(loop.isActive()).toBe(false);
    expect(loop.getState().speaking).toBe(false);
    expect(setVoiceActive).toHaveBeenLastCalledWith(false);
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('contains a provider exception and remains restartable', () => {
    const setVoiceActive = vi.fn();
    let attempt = 0;
    const recognizer = { start: vi.fn(() => true), abort: vi.fn() };
    const { service, release } = makeVoiceService(() => {
      attempt += 1;
      if (attempt === 1) throw new Error('provider exploded');
      return recognizer;
    });
    const loop = AC.createVoiceLoop(
      () => ({ t: (key, fallback) => fallback, addToast: vi.fn(), setVoiceActive }),
      { voiceService: service },
    );

    expect(() => loop.start()).not.toThrow();
    expect(loop.isActive()).toBe(false);
    expect(release).toHaveBeenCalledTimes(1);
    expect(loop.start(), 'a failed optimistic start cannot poison the next attempt').toBe(true);
    expect(loop.isActive()).toBe(true);
    loop.stop();
  });

  it('does not create an orphan spoken acknowledgement after full teardown', () => {
    const previousSpeech = window.speechSynthesis;
    const previousUtterance = window.SpeechSynthesisUtterance;
    const speak = vi.fn();
    window.speechSynthesis = { speak, cancel: vi.fn(), getVoices: vi.fn(() => []) };
    window.SpeechSynthesisUtterance = function FakeUtterance(text) { this.text = text; };
    const { service } = makeVoiceService(() => ({ start: vi.fn(() => true), abort: vi.fn() }));
    const loop = AC.createVoiceLoop(
      () => ({ t: (key, fallback) => fallback, addToast: vi.fn(), setVoiceActive: vi.fn() }),
      { voiceService: service },
    );
    try {
      expect(loop.start()).toBe(true);
      speak.mockClear();
      loop.stop();
      expect(speak, 'the stopped loop no longer owns a skippable audio surface').not.toHaveBeenCalled();
      expect(loop.getState()).toMatchObject({ active: false, speaking: false });
    } finally {
      window.speechSynthesis = previousSpeech;
      window.SpeechSynthesisUtterance = previousUtterance;
    }
  });
});

describe('desktop Whisper continuous-turn parity', () => {
  it('installs before the first render only on desktop without native recognition', () => {
    const entry = readFileSync('desktop/web-app/src/index.js', 'utf8');
    const install = entry.indexOf('installDesktopSpeechRecognition(window)');
    expect(install).toBeGreaterThan(entry.indexOf("import App from './App'"));
    expect(install).toBeLessThan(entry.indexOf('root.render('));
    const native = class {};
    for (const win of [{}, { _isDesktopBundledApp: true, SpeechRecognition: native },
                       { _isDesktopBundledApp: true, webkitSpeechRecognition: native }]) {
      const before = { ...win };
      installDesktopSpeechRecognition(win);
      expect(win).toEqual(before);
    }
    const desktop = { _isDesktopBundledApp: true };
    installDesktopSpeechRecognition(desktop);
    expect(desktop.__alloLocalSRShim).toBe(true);
    const recognition = new desktop.SpeechRecognition();
    expect(recognition.start).toBeTypeOf('function');
    expect(recognition._stream).toBeNull();
  });

  it('stops exactly once after speech and 750 ms of silence without opening a real mic', () => {
    vi.useFakeTimers();
    const desktop = { _isDesktopBundledApp: true };
    installDesktopSpeechRecognition(desktop);
    const recognition = new desktop.SpeechRecognition();
    const events = [];
    let level = 0.05;
    const previous = window.AudioContext;
    window.AudioContext = class {
      createAnalyser() { return { getFloatTimeDomainData: samples => samples.fill(level), disconnect() {} }; }
      createMediaStreamSource() { return { connect() {} }; }
      close() {}
    };
    try {
      recognition._stream = { getTracks: () => [] };
      recognition._rec = { state: 'recording', stop: () => events.push('stop') };
      recognition.onspeechstart = () => events.push('speech');
      recognition.onspeechend = () => events.push('pause');
      recognition._startTurnDetection();
      vi.advanceTimersByTime(300);
      level = 0;
      vi.advanceTimersByTime(749);
      expect(events).toEqual(['speech']);
      vi.advanceTimersByTime(1);
      expect(events).toEqual(['speech', 'pause', 'stop']);
      vi.advanceTimersByTime(1000);
      expect(events).toHaveLength(3);
    } finally {
      recognition._teardown();
      if (previous === undefined) delete window.AudioContext;
      else window.AudioContext = previous;
    }
  });

  it('keeps turn detection and uncalibrated transcript handling in the desktop module', () => {
    const shim = readFileSync('desktop/web-app/src/localSpeechRecognition.js', 'utf8');
    expect(shim).toContain('_startTurnDetection()');
    expect(shim).toContain('now - this._lastVoiceAt >= 750');
    expect(shim).toContain('this.onspeechstart');
    expect(shim).toContain('this.onspeechend');
    expect(shim).toContain('if (naturalPause || turnLimit)');
    expect(shim).not.toContain('confidence: 0.9');
  });
});

describe('AlloBot output state matches audible playback', () => {
  it('waits for actual generated or browser playback before notifying the host', () => {
    const source = readFileSync('allobot_source.jsx', 'utf8');
    const speak = source.slice(source.indexOf('const speak = useCallback'), source.indexOf('const handleTypingState'));
    expect(speak).toContain('audio.onplaying = () =>');
    expect(speak).toContain('utter.onstart = () =>');
    expect(speak).toContain('if (onSpeechStart) onSpeechStart();');
    expect(speak.indexOf('if (onSpeechStart) onSpeechStart();')).toBeGreaterThan(speak.indexOf('const markSpeechStarted'));
    expect(speak).toContain('if (speechStarted && onSpeechEnd) onSpeechEnd();');
  });

  it('recovers from zero volume and accepted playback that never starts', () => {
    const source = readFileSync('allobot_source.jsx', 'utf8');
    const speak = source.slice(source.indexOf('const speak = useCallback'), source.indexOf('const handleTypingState'));
    expect(speak).toContain('configuredVolume <= 0');
    expect(speak).toContain('voice volume is set to zero');
    expect(speak).toContain("AlloBot's device voice did not start");
    expect(speak).toContain("Generated AlloBot audio accepted play() but never started");
    expect(speak).toContain('cancelOwnedBrowserSpeech();');
  });
});
