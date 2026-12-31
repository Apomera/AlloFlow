import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { playerBlock } from './helpers/speech_player.js';

const heart = 'af_heart_fast';
const sentence = 'Plants need water.';
const request = { voice: 'Kore', language: 'English' };
let modal, root, container, engine, modelCache, show, speech, audio, api;

beforeAll(() => {
  window.React = React;
  for (const name of ['text_pipeline_helpers', 'phase_k_helpers', 'tts', 'view_kokoro_offer_modal']) {
    loadAlloModule(name + '_module.js');
  }
  window.AlloModules.TextPipelineHelpers = window.AlloModules.createTextPipelineHelpers();
});

function voiceApi() {
  return window.AlloModules.createTTS({
    state: { queue: [], botQueue: [], urlCache: new Map(), rateLimitedUntil: 0 },
    AVAILABLE_VOICES: ['Kore'], GEMINI_MODELS: {}, isGlobalMuted: () => false,
    getAiUserConfig: () => ({ ttsProvider: 'auto' }), getAi: () => null,
    languageToTTSCode: () => 'en', getLeveledTextLanguage: () => 'English', getCurrentUiLanguage: () => 'English',
    warnLog: vi.fn(), debugLog: vi.fn(), setShowKokoroOfferModal: show,
  });
}

beforeEach(() => {
  modal = null;
  show = vi.fn(next => { modal = typeof next === 'function' ? next(modal) : next; });
  engine = { ready: true, isVoiceReady: id => id === heart, speak: vi.fn(async () => 'blob:student-voice') };
  modelCache = { policy: () => 'ask', hasUrlLike: vi.fn(async () => false), hasKokoroFast: vi.fn(async () => false) };
  window.AlloModules.AlloCommands = { modelCache };
  speech = vi.fn();
  audio = [];
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('__alloStudentAiDisabled', true);
  vi.stubGlobal('__alloLearnerRoleActive', true);
  vi.stubGlobal('__alloSelectVoice', vi.fn());
  vi.stubGlobal('__alloCreateVerifiedWorker', vi.fn());
  vi.stubGlobal('Worker', class {});
  vi.stubGlobal('fetch', vi.fn(() => { throw new Error('Unexpected network'); }));
  vi.stubGlobal('__loadKokoroFastTTS', vi.fn(async () => { window._kokoroFastTTS = engine; return true; }));
  vi.stubGlobal('__loadKokoroTTS', vi.fn());
  vi.stubGlobal('speechSynthesis', { cancel: vi.fn(), speak: speech, getVoices: () => [] });
  vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
  vi.stubGlobal('Audio', class {
    constructor(src) { this.src = src; this.play = vi.fn(async () => {}); audio.push(this); }
    pause() {} load() {} addEventListener() {} removeEventListener() {}
  });
  api = voiceApi();
  vi.stubGlobal('__alloPrepareStudentReadAloud', vi.fn(api.prepareStudentReadAloud));
});

afterEach(() => {
  window.dispatchEvent(new Event('alloflow:playback-stopped'));
  if (root) { act(() => root.unmount()); root = null; container.remove(); }
  delete window.AlloModules.AlloCommands;
  delete window._kokoroFastTTS;
  delete window.__kokoroFastTTSDownloading;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function listen(overrides = {}, contentId = 'simplified-main') {
  const ref = (current = null) => ({ current });
  const deps = {
    selectedVoice: 'Kore', voiceSpeed: 1, voiceVolume: 1, currentUiLanguage: 'English',
    leveledTextLanguage: 'English', generatedContent: { type: 'simplified', id: 'adapted', data: sentence },
    playbackSessionRef: ref(7), audioRef: ref(), playbackRateRef: ref(1), audioBufferRef: ref({}),
    lastHandleSpeakRef: ref(), recognitionRef: ref(), isPlayingRef: ref(), isSystemAudioActiveRef: ref(),
    alloBotRef: ref(), playbackTimeoutRef: ref(), stopPlayback: vi.fn(), addToast: vi.fn(),
    setIsPlaying: vi.fn(), setIsPaused: vi.fn(), setIsGeneratingAudio: vi.fn(), setPlayingContentId: vi.fn(),
    setPlaybackState: vi.fn(), splitTextToSentences: text => [text], getSideBySideContent: () => null,
    callTTS: api.callTTS, addBlobUrl: vi.fn(), releaseBlob: vi.fn(), warnLog: vi.fn(), debugLog: vi.fn(),
    _ttsState: {}, t: () => '', ...overrides,
  };
  deps.playSequence = window.AlloModules.PhaseKHelpers.playSequence;
  return window.AlloModules.PhaseKHelpers.handleSpeak(sentence, contentId, 0, deps);
}

function mountChoice() {
  const Component = window.AlloModules.KokoroOfferModal.KokoroOfferModal;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = ReactDOMClient.createRoot(container);
  act(() => root.render(React.createElement(Component, { ...modal, setShowKokoroOfferModal: show })));
  return container.querySelector('[role="dialog"]');
}

describe('student Listen with no matching teacher audio', () => {
  it('waits for a deliberate download and reads the original click without cloud synthesis', async () => {
    await listen();
    await vi.waitFor(() => expect(modal?.studentChoice).toBeTypeOf('function'));
    const dialog = mountChoice();
    expect(dialog.textContent).toMatch(/Heart Fast/);
    expect(dialog.textContent).toContain('2.3 MB');
    expect(dialog.textContent).toContain('27 MB');
    expect(dialog.textContent).not.toMatch(/Cloud Voice Unavailable|88 ?MB/);
    expect(window.__loadKokoroFastTTS).not.toHaveBeenCalled();
    expect(speech).not.toHaveBeenCalled();
    act(() => dialog.querySelector('[data-help-key="kokoro_offer_download"]').click());
    await vi.waitFor(() => expect(audio.at(-1)?.src).toBe('blob:student-voice'));
    expect(window.__loadKokoroFastTTS).toHaveBeenCalledExactlyOnceWith(null, heart, { studentHeart: 'download' });
    expect(engine.speak.mock.calls[0].slice(0, 2)).toEqual([sentence, heart]);
    expect(window.__loadKokoroTTS).not.toHaveBeenCalled();
    expect(window.fetch).not.toHaveBeenCalled();
    expect(window.__alloStudentAiDisabled).toBe(true);
    expect(modal).toBeFalsy();
  });

  it.each(['simplified-main', 'def-0'])('keeps the first %s tap while QR startup is still loading speech', async id => {
    let finish;
    const placeholder = vi.fn(async () => null);
    const promote = vi.fn();
    vi.stubGlobal('__alloPrepareStudentReadAloud', undefined);
    vi.stubGlobal('__alloPromoteModule', promote);
    vi.stubGlobal('__alloEnsureLazyModule', vi.fn((name, load, key) => {
      if (name !== 'TTS' || key !== 'createTTS') throw new Error('Unexpected module');
      load();
      return new Promise(resolve => { finish = resolve; });
    }));
    const pending = listen({ callTTS: placeholder, glossaryAudioCache: { current: new Map() } }, id);
    await vi.waitFor(() => expect(promote).toHaveBeenCalledWith('TTS'));
    expect(show).not.toHaveBeenCalled();
    vi.stubGlobal('__alloPrepareStudentReadAloud', api.prepareStudentReadAloud);
    vi.stubGlobal('callTTS', api.callTTS);
    finish();
    await vi.waitFor(() => expect(modal?.studentChoice).toBeTypeOf('function'));
    modal.studentChoice(true);
    await pending;
    await vi.waitFor(() => expect(audio.at(-1)?.src).toBe('blob:student-voice'));
    expect(placeholder).not.toHaveBeenCalled();
    expect(engine.speak).toHaveBeenCalledOnce();
    expect(speech).not.toHaveBeenCalled();
  });

  it('does not reopen the voice dialog when Stop wins a cold startup', async () => {
    let finish;
    vi.stubGlobal('__alloPrepareStudentReadAloud', undefined);
    vi.stubGlobal('__alloEnsureLazyModule', () => new Promise(resolve => { finish = resolve; }));
    const pending = listen();
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'));
    window.dispatchEvent(new Event('alloflow:playback-stopped'));
    vi.stubGlobal('__alloPrepareStudentReadAloud', api.prepareStudentReadAloud);
    finish();
    await pending;
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(show).not.toHaveBeenCalled();
    expect(window.__loadKokoroFastTTS).not.toHaveBeenCalled();
    expect(speech).not.toHaveBeenCalled();
  });

  it('uses a teacher clip without a prompt, model load or cache lookup', async () => {
    vi.stubGlobal('__alloInspectReadAloudAudio', () => ({ status: 'ready', storedUrl: 'blob:teacher' }));
    await listen();
    await vi.waitFor(() => expect(audio.at(-1)?.src).toBe('blob:teacher'));
    expect(window.__alloPrepareStudentReadAloud).not.toHaveBeenCalled();
    expect(modelCache.hasUrlLike).not.toHaveBeenCalled();
    expect(show).not.toHaveBeenCalled();
  });

  it.each(['button', 'escape', 'backdrop'])('uses device speech after %s and does not ask every time', async way => {
    await listen({ selectedVoice: heart });
    await vi.waitFor(() => expect(modal?.studentChoice).toBeTypeOf('function'));
    const dialog = mountChoice();
    act(() => {
      if (way === 'escape') document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      else if (way === 'backdrop') dialog.parentElement.click();
      else {
        const button = Array.from(dialog.querySelectorAll('button')).find(btn => /device voice/i.test(btn.textContent));
        button.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        button.click();
      }
    });
    await vi.waitFor(() => expect(speech).toHaveBeenCalledOnce());
    expect(speech.mock.calls[0][0].text).toBe(sentence);
    expect(modal).toBeFalsy();
    await listen();
    await vi.waitFor(() => expect(speech).toHaveBeenCalledTimes(2));
    expect(show.mock.calls.filter(([value]) => value?.studentChoice)).toHaveLength(1);
    expect(window.__loadKokoroFastTTS).not.toHaveBeenCalled();
  });

  it('finds the exact cached model on a fresh student link with deferred storage', async () => {
    delete window.AlloModules.AlloCommands;
    modelCache.hasUrlLike.mockImplementation(async parts => parts.includes('heart_v2g_noint8.onnx'));
    vi.stubGlobal('__alloPromoteModule', vi.fn(() => { window.AlloModules.AlloCommands = { modelCache }; }));
    vi.stubGlobal('__alloEnsureLazyModule', async (_name, load, key) => { load(); return window.AlloModules[key]; });
    await listen();
    await vi.waitFor(() => expect(audio.at(-1)?.src).toBe('blob:student-voice'));
    expect(window.__alloPromoteModule).toHaveBeenCalledWith('AlloCommands');
    expect(window.__loadKokoroFastTTS).toHaveBeenCalledWith(null, heart, { studentHeart: 'cached' });
    expect(show).not.toHaveBeenCalled();
  });

  it('does not treat a different Fast voice as permission to fetch Heart Fast', async () => {
    modelCache.hasKokoroFast.mockResolvedValue(true);
    window._kokoroFastTTS = { ready: true, isVoiceReady: id => id === 'af_wren_fast', speak: vi.fn() };
    expect(await api.callTTS(sentence, 'Kore', 1, { reason: 'read-aloud-preload' })).toBeNull();
    expect(show).not.toHaveBeenCalled();
    expect(window._kokoroFastTTS.speak).not.toHaveBeenCalled();
    expect(window.__loadKokoroFastTTS).not.toHaveBeenCalled();
  });

  it('keeps the device voice available if the approved model fails', async () => {
    window.__loadKokoroFastTTS.mockRejectedValue(new Error('unavailable'));
    await listen({ selectedVoice: heart });
    await vi.waitFor(() => expect(modal?.studentChoice).toBeTypeOf('function'));
    modal.studentChoice(true);
    await vi.waitFor(() => expect(speech).toHaveBeenCalledOnce());
    expect(window.__alloSelectVoice).not.toHaveBeenCalled();
    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('cancels the dialog on Stop and ignores a late acceptance', async () => {
    await listen();
    await vi.waitFor(() => expect(modal?.studentChoice).toBeTypeOf('function'));
    const late = modal.studentChoice;
    window.dispatchEvent(new Event('alloflow:playback-stopped'));
    late(true);
    await Promise.resolve();
    expect(modal).toBeFalsy();
    expect(window.__loadKokoroFastTTS).not.toHaveBeenCalled();
    expect(speech).not.toHaveBeenCalled();
  });

  it('waits for a student using Auto even when cloud speech is possible, and honors a device choice', async () => {
    window.__alloStudentAiDisabled = false;
    await listen();
    await vi.waitFor(() => expect(modal?.studentChoice).toBeTypeOf('function'));
    expect(window.fetch).not.toHaveBeenCalled();
    modal.studentChoice(false);
    await vi.waitFor(() => expect(speech).toHaveBeenCalledOnce());
    expect(window.fetch).not.toHaveBeenCalled();
    expect(window.__loadKokoroFastTTS).not.toHaveBeenCalled();
  });

  it('uses the device directly for a glossary definition when the student declines', async () => {
    window.__alloStudentAiDisabled = false;
    const callTTS = vi.fn();
    const reading = listen({ callTTS, glossaryAudioCache: { current: new Map() },
      generatedContent: { type: 'glossary', id: 'terms' } }, 'def-0');
    await vi.waitFor(() => expect(modal?.studentChoice).toBeTypeOf('function'));
    modal.studentChoice(false);
    await reading;
    await vi.waitFor(() => expect(speech).toHaveBeenCalledOnce());
    expect(callTTS).not.toHaveBeenCalled();
    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('does not play a stale sentence or change the voice if Stop interrupts preparation', async () => {
    let finish;
    window.__loadKokoroFastTTS.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    await listen();
    await vi.waitFor(() => expect(modal?.studentChoice).toBeTypeOf('function'));
    modal.studentChoice(true);
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'));
    window.dispatchEvent(new Event('alloflow:playback-stopped'));
    window._kokoroFastTTS = engine;
    finish(true);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(engine.speak).not.toHaveBeenCalled();
    expect(window.__alloSelectVoice).not.toHaveBeenCalled();
    expect(speech).not.toHaveBeenCalled();
  });

  it('falls back if the optional dialog cannot load', async () => {
    const dialog = window.AlloModules.KokoroOfferModal;
    delete window.AlloModules.KokoroOfferModal;
    vi.stubGlobal('__alloEnsureLazyModule', vi.fn(async () => { throw new Error('unavailable'); }));
    try {
      await listen();
      await vi.waitFor(() => expect(speech).toHaveBeenCalledOnce());
      expect(window.__loadKokoroFastTTS).not.toHaveBeenCalled();
    } finally { window.AlloModules.KokoroOfferModal = dialog; }
  });

  it('checks for voice consent on an explicit shared Listen action and skips automatic narration', async () => {
    const callTTS = vi.fn(async () => null);
    const playback = window.AlloModules.createSpeechPlayback({ callTTS, isCurrent: () => true, isGlobalMuted: () => false });
    const signal = new AbortController().signal;
    const input = { ...request, text: sentence };
    await playback.play(input, {}, 1, signal);
    expect(show).not.toHaveBeenCalled();
    const foreground = playback.play(input, { userInitiated: true }, 2, signal);
    await vi.waitFor(() => expect(modal?.studentChoice).toBeTypeOf('function'));
    modal.studentChoice(false);
    expect(await foreground).toBeNull();
    expect(callTTS).toHaveBeenCalledOnce();
    expect(window.__loadKokoroFastTTS).not.toHaveBeenCalled();
  });

  it('rechecks the download setting after the student reads the dialog', async () => {
    const pending = api.prepareStudentReadAloud(request);
    await vi.waitFor(() => expect(modal?.studentChoice).toBeTypeOf('function'));
    modelCache.policy = () => 'off';
    modal.studentChoice(true);
    expect(await pending).toBe('browser');
    expect(window.__loadKokoroFastTTS).not.toHaveBeenCalled();
  });

  it.each(['teacher', 'browser', 'Spanish', 'off', 'offline', 'iOS Canvas', 'muted'])('does not offer a model for %s', async condition => {
    const opts = { ...request };
    if (condition === 'teacher') window.__alloLearnerRoleActive = false;
    if (condition === 'browser') opts.voice = 'browser';
    if (condition === 'Spanish') opts.language = 'Spanish';
    if (condition === 'off') modelCache.policy = () => 'off';
    if (condition === 'offline') vi.stubGlobal('__alloOfflineOnly', true);
    if (condition === 'iOS Canvas') vi.stubGlobal('_isIOSCanvasEnv', true);
    if (condition === 'muted') vi.stubGlobal('__alloIsGlobalMuted', () => true);
    await api.prepareStudentReadAloud(opts);
    expect(show).not.toHaveBeenCalled();
    expect(window.__loadKokoroFastTTS).not.toHaveBeenCalled();
  });
});

describe('a card speaker on a fresh student link', () => {
  function coldPlayer() {
    const scope = new window.EventTarget();
    const play = vi.fn(async () => true);
    const device = vi.fn(u => u.onstart());
    let ready;
    scope.speechSynthesis = { speak: device, cancel: vi.fn() };
    scope.__alloLearnerRoleActive = true;
    scope.__alloPromoteModule = vi.fn();
    scope.__alloEnsureLazyModule = vi.fn((name, load) => {
      load();
      return new Promise(resolve => {
        ready = () => {
          scope.AlloModules = { createSpeechPlayback: () => ({ play, stop: vi.fn() }) };
          resolve();
        };
      });
    });
    const register = new Function('window', 'CustomEvent', 'SpeechSynthesisUtterance',
      'AbortController', 'isGlobalMuted', 'callTTS',
      playerBlock(process.env.ALLO_LIVE_HOST_CANDIDATE || 'AlloFlowANTI.txt'));
    register(scope, window.CustomEvent, window.SpeechSynthesisUtterance, AbortController, () => false, vi.fn());
    return { scope, player: scope.AlloSpeechPlayer, ready: () => ready(), device, play };
  }

  it('keeps the first deliberate tap while speech is starting and forwards it exactly once', async () => {
    const { player, scope, ready, device, play } = coldPlayer();
    const pending = player.speak(sentence, { userInitiated: true });
    expect(scope.__alloPromoteModule).toHaveBeenCalledWith('TTS');
    expect(device).not.toHaveBeenCalled();
    ready();
    expect(await pending).toBe(1);
    expect(play).toHaveBeenCalledOnce();
    expect(play.mock.calls[0][0].text).toBe(sentence);
    expect(play.mock.calls[0][1].userInitiated).toBe(true);
    player.stop();
  });

  it('abandons a pending tap immediately when stopped', async () => {
    const { player, ready, device, play } = coldPlayer();
    const pending = player.speak(sentence, { userInitiated: true });
    player.stop();
    expect(await pending).toBeNull();
    ready();
    await Promise.resolve();
    expect(play).not.toHaveBeenCalled();
    expect(device).not.toHaveBeenCalled();
  });

  it('uses the device once if speech tools stall, even if the tools arrive later', async () => {
    vi.useFakeTimers();
    try {
      const { player, ready, device, play } = coldPlayer();
      const pending = player.speak(sentence, { userInitiated: true });
      await vi.advanceTimersByTimeAsync(6001);
      expect(await pending).toBe(1);
      ready();
      await Promise.resolve();
      expect(device).toHaveBeenCalledOnce();
      expect(play).not.toHaveBeenCalled();
      player.stop();
    } finally { vi.useRealTimers(); }
  });

  it.each([{}, { userInitiated: true, voice: 'browser' }, { userInitiated: true, language: 'Spanish' }])(
    'keeps automatic or ineligible requests on the existing path with %o', async options => {
      const { player, scope, device } = coldPlayer();
      await player.speak(sentence, options);
      expect(device).toHaveBeenCalledOnce();
      expect(scope.__alloPromoteModule).not.toHaveBeenCalled();
      player.stop();
    });
});
