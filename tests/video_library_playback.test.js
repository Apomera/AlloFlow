import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

let root, host, video, listen, player, synth, current;
const dispatch = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));
const idle = () => dispatch('allo-speech-state', { isPlaying: false, status: 'idle', currentId: null });
const playing = id => dispatch('allo-speech-state', { isPlaying: true, status: 'playing', currentId: id });
const press = async () => { await act(async () => { listen.click(); }); };
const pressed = () => listen.getAttribute('aria-pressed') === 'true';
const setMute = muted => act(() => {
  window._alloGlobalMute = muted;
  dispatch('alloflow-mute-changed', { muted });
});

beforeAll(() => {
  window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloModules = window.AlloModules || {};
  delete window.AlloModules.VideoLibrary;
  new Function(readFileSync(resolve(__dirname, '../view_video_library_module.js'), 'utf8'))();
});

beforeEach(() => {
  current = 17;
  // The host emits idle for an earlier reader, then assigns a session ID
  // synchronously. Its promise resolves when playback starts.
  player = {
    speak: vi.fn(async () => { idle(); playing(++current); return current; }),
    getCurrentId: () => current,
    stop: vi.fn(() => { current = null; idle(); }),
  };
  synth = { cancel: vi.fn(), speak: vi.fn() };
  vi.stubGlobal('AlloSpeechPlayer', player);
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
  vi.stubGlobal('_alloGlobalMute', false);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

function open() {
  const { VideoLibraryOverlay } = window.AlloModules.VideoLibrary;
  act(() => root.render(React.createElement(React.StrictMode, null,
    React.createElement(VideoLibraryOverlay, { t: () => '', onClose: () => {} }))));
  video = host.querySelector('video');
  host.querySelector('details').open = true;
  listen = host.querySelector('[data-video-library-listen]');
}
function close() {
  act(() => root.unmount());
  root = null;
}
afterEach(() => {
  if (root) close();
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Video Library transcript and tutorial playback', () => {
  it('never cancels another reader while opening or closing an unused library', () => {
    open();
    close();
    expect(player.stop).not.toHaveBeenCalled();
    expect(synth.cancel).not.toHaveBeenCalled();
  });

  it('keeps Stop available after the playback ID arrives and stops only that player', async () => {
    open();
    await press();
    expect(pressed()).toBe(true);
    expect(player.speak).toHaveBeenCalledTimes(1);
    expect(listen.textContent).toContain('Stop');
    await press();
    expect(pressed()).toBe(false);
    close();
    expect(player.stop).toHaveBeenCalledTimes(1);
    expect(synth.cancel).not.toHaveBeenCalled();
  });

  it('releases the button on completion and leaves a later reader alone', async () => {
    open();
    await press();
    act(() => idle());
    expect(pressed()).toBe(false);
    await press();
    act(() => playing(++current));
    expect(pressed()).toBe(false);
    close();
    expect(player.stop).not.toHaveBeenCalled();
  });

  it('checks the actual session at cleanup even without a playback event', async () => {
    open();
    await press();
    current++;
    close();
    expect(player.stop).not.toHaveBeenCalled();
  });

  it('does not let a stale start failure clear the next reading', async () => {
    let fail;
    player.speak.mockImplementationOnce(() => new Promise((_, reject) => { fail = reject; }));
    open();
    await press();
    await press();
    await press();
    await act(async () => { fail(new Error('late')); });
    expect(pressed()).toBe(true);
    close();
    expect(player.stop).toHaveBeenCalledTimes(2);
  });

  it('can retry after a declined or rejected start', async () => {
    player.speak.mockResolvedValueOnce(null).mockRejectedValueOnce(new Error('unavailable'));
    open();
    await press();
    expect(pressed()).toBe(false);
    await press();
    expect(pressed()).toBe(false);
    await press();
    expect(pressed()).toBe(true);
  });

  it('pauses a playing tutorial to narrate, and stops narration when the tutorial starts', async () => {
    open();
    vi.spyOn(video, 'paused', 'get').mockReturnValue(false);
    video.pause.mockClear();
    await press();
    expect(video.pause).toHaveBeenCalledTimes(1);
    act(() => video.dispatchEvent(new Event('play')));
    expect(player.stop).toHaveBeenCalledTimes(1);
    expect(pressed()).toBe(false);
  });

  it('stops a reading when the transcript is closed and its Stop button disappears', async () => {
    open();
    await press();
    const panel = listen.closest('details');
    act(() => { panel.open = false; panel.dispatchEvent(new Event('toggle')); });
    expect(pressed()).toBe(false);
    expect(player.stop).toHaveBeenCalledTimes(1);
  });

  it('keeps an independently muted video quiet when global mute clears', () => {
    open();
    video.muted = true;
    setMute(true);
    setMute(false);
    expect(video.muted).toBe(true);
  });

  it('enforces global mute, stops the active transcript, and only restores app-muted audio', async () => {
    open();
    await press();
    setMute(true);
    expect(pressed()).toBe(false);
    expect(player.stop).toHaveBeenCalledTimes(1);
    expect(video.muted).toBe(true);
    act(() => { video.muted = false; video.dispatchEvent(new Event('volumechange')); });
    expect(video.muted).toBe(true);
    await press();
    expect(player.speak).toHaveBeenCalledTimes(1);
    setMute(false);
    expect(video.muted).toBe(false);
  });

  it('ignores unrelated player events during device speech, and ignores endings of older utterances', async () => {
    vi.stubGlobal('AlloSpeechPlayer', undefined);
    open();
    await press();
    const first = synth.speak.mock.calls[0][0];
    act(() => idle());
    expect(pressed()).toBe(true);
    await press();
    await press();
    const second = synth.speak.mock.calls[1][0];
    act(() => first.onend());
    expect(pressed()).toBe(true);
    act(() => second.onerror());
    expect(pressed()).toBe(false);
    synth.cancel.mockClear();
    close();
    expect(synth.cancel).not.toHaveBeenCalled();
  });

  it('does not initiate a second clipboard write when an earlier fallback returns after close', async () => {
    let reply;
    vi.stubGlobal('alloCopyText', () => new Promise(resolveCopy => { reply = resolveCopy; }));
    const writeText = vi.fn().mockResolvedValue(undefined);
    const clipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    try {
      open();
      act(() => host.querySelector('[data-video-library-copy]').click());
      close();
      await act(async () => { reply(false); });
      expect(writeText).not.toHaveBeenCalled();
    } finally {
      if (clipboard) Object.defineProperty(navigator, 'clipboard', clipboard);
      else delete navigator.clipboard;
    }
  });
});
