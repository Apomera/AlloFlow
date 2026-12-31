// Video-reference visual descriptions: canonical-source runtime contract.
// The test compiles JSX in memory; it never updates generated deploy modules.

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const { buildVideoRefPlayerModule } = require('../_build_view_video_ref_player_module.js');
const { vsBuildZip, vsReadZip } = require(resolve(process.cwd(), 'video_studio_module.js'));

let React;
let ReactDOMClient;
let act;
let Overlay;
let root;
let container;
let zipEntries;
let toasts;
let createdBlobs;
let nextUrl;
let createDescriptor;
let revokeDescriptor;

const encode = value => new TextEncoder().encode(value);
const packFile = () => ({
  name: 'reviewed-lesson.allopack',
  arrayBuffer: async () => new Uint8Array([80, 75, 3, 4]).buffer,
});
const blobText = blob => new Promise((resolveText, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolveText(String(reader.result || ''));
  reader.onerror = () => reject(reader.error);
  reader.readAsText(blob);
});
const flush = async () => {
  await act(async () => {
    await Promise.resolve();
    await new Promise(resolveWait => window.setTimeout(resolveWait, 0));
  });
};
const render = async ({ strict = false } = {}) => {
  await act(async () => {
    const player = React.createElement(Overlay, {
      item: { title: 'Fractions video', data: { title: 'Fractions video', durationSec: 30 } },
      onClose: vi.fn(),
      addToast: (message, kind) => toasts.push({ message, kind }),
      t: () => '',
    });
    root.render(strict ? React.createElement(React.StrictMode, null, player) : player);
  });
};
const attachPack = async (file = packFile()) => {
  const input = container.querySelector('input[type=file]');
  Object.defineProperty(input, 'files', { configurable: true, value: [file] });
  await act(async () => {
    input.dispatchEvent(new window.Event('change', { bubbles: true }));
  });
  await flush();
};

beforeAll(() => {
  React = require(resolve(MODULES_DIR, 'react'));
  ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  createDescriptor = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
  revokeDescriptor = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
  window.AlloModules = {
    VideoStudio: { vsReadZip: () => zipEntries },
  };
  const source = readFileSync(require.resolve('../view_video_ref_player_source.jsx'), 'utf8');
  new Function(buildVideoRefPlayerModule(source))();
  Overlay = window.AlloModules.VideoRefPlayer.VideoRefPlayerOverlay;
});

describe('VideoRef invalid description data', () => {
  it('opens the video but fails closed when description JSON is malformed', async () => {
    zipEntries = [
      { name: 'lesson.webm', data: new Uint8Array([9, 8, 7]) },
      { name: 'visual_descriptions.json', data: encode('{not valid json') },
    ];

    await render();
    const fileInput = container.querySelector('input[type=file]');
    // A real <button> opens the picker, so the keyboard works without extra code.
    // The drop zone around it must not be a button too (nested controls).
    const picker = container.querySelector('[data-video-ref-choose-file]');
    expect(picker.tagName).toBe('BUTTON');
    expect(picker.contains(fileInput)).toBe(false);
    expect(fileInput.parentElement.hasAttribute('role')).toBe(false);
    const inputClick = vi.spyOn(fileInput, 'click').mockImplementation(() => {});
    picker.click();
    expect(inputClick).toHaveBeenCalledOnce();
    inputClick.mockRestore();
    await attachPack();

    expect(container.querySelector('video')).toBeTruthy();
    expect(container.querySelector('track[kind=descriptions]')).toBeNull();
    expect(container.textContent).not.toContain('Reviewed visual descriptions');
    expect(toasts).toEqual([
      expect.objectContaining({
        kind: 'warning',
        message: expect.stringContaining('visual descriptions were ignored'),
      }),
    ]);
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
  });
});

beforeEach(() => {
  zipEntries = [];
  toasts = [];
  createdBlobs = [];
  nextUrl = 0;
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn(blob => {
      createdBlobs.push(blob);
      nextUrl += 1;
      return 'blob:video-ref-' + nextUrl;
    }),
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    value: vi.fn(),
  });
  container = document.createElement('div');
  document.body.appendChild(container);
  root = ReactDOMClient.createRoot(container);
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  root = null;
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

afterAll(() => {
  if (createDescriptor) Object.defineProperty(URL, 'createObjectURL', createDescriptor);
  else delete URL.createObjectURL;
  if (revokeDescriptor) Object.defineProperty(URL, 'revokeObjectURL', revokeDescriptor);
  else delete URL.revokeObjectURL;
});

describe('VideoRef reviewed visual descriptions', () => {
  it('recognizes a Video Studio caption file when the lesson title contains Visual', async () => {
    const captions = 'WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nThere are two halves.';
    const bytes = vsBuildZip([
      { name: 'Visual_Fractions.webm', data: new Uint8Array([2, 4, 6]) },
      { name: 'Visual_Fractions.vtt', data: encode(captions) },
      { name: 'visual_descriptions.json', data: encode(JSON.stringify([
        { start: 1, end: 3, description: 'A circle in two parts.', checked: true },
      ])) },
    ]);
    vi.spyOn(window.AlloModules.VideoStudio, 'vsReadZip').mockImplementationOnce(vsReadZip);
    await render();
    await attachPack({ ...packFile(), arrayBuffer: async () => bytes.buffer });
    const video = container.querySelector('video');
    expect(video.querySelector('track[kind=captions]')).toBeTruthy();
    expect(video.querySelector('track[kind=descriptions]')).toBeTruthy();
    expect(await blobText(createdBlobs[1])).toBe(captions);
    expect(await blobText(createdBlobs[2])).toContain('A circle in two parts.');
  });

  it('prioritizes the selected video’s own captions over other files in the bundle', async () => {
    zipEntries = [
      { name: 'clips/lesson.mp4', data: new Uint8Array([1, 2, 3]) },
      { name: 'clips/preview.webm', data: new Uint8Array([1]) },
      { name: 'preview-captions.vtt', data: encode('Preview only') },
      { name: 'clips/lesson.VTT', data: encode('Main lesson') },
    ];
    await render();
    await attachPack();
    expect(await blobText(createdBlobs[1])).toBe('Main lesson');
  });

  it('does not turn a separate visual descriptions track into captions', async () => {
    zipEntries = [
      { name: 'lesson.webm', data: new Uint8Array([1, 2, 3]) },
      { name: 'captions/visual_descriptions.vtt', data: encode('Description only') },
    ];
    await render();
    await attachPack();
    expect(container.querySelector('video')).toBeTruthy();
    expect(container.querySelector('track[kind=captions]')).toBeNull();
  });

  it('keeps descriptions separate from captions and exposes timed keyboard controls', async () => {
    zipEntries = [
      { name: 'lesson.webm', data: new Uint8Array([1, 2, 3, 4]) },
      { name: 'lesson.vtt', data: encode('WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nCaption') },
      {
        name: 'visual_descriptions.json',
        data: encode(JSON.stringify([
          { start: 2, end: 4, description: 'A <chart>\n rises --> now.', checked: true },
          { start: 5, end: 7, description: 'Unreviewed private draft', checked: false },
          { start: '', end: 9, description: 'Missing timestamp', checked: true },
        ])),
      },
    ];

    await render();
    await attachPack();

    const video = container.querySelector('video');
    expect(video).toBeTruthy();
    expect(video.querySelector('track[kind=captions]')).toBeTruthy();
    expect(video.querySelector('track[kind=descriptions]')).toBeTruthy();
    expect(video.getAttribute('aria-describedby')).toBe('video-ref-description-summary');
    expect(container.textContent).toContain('Reviewed visual descriptions');
    expect(container.textContent).toContain('A <chart> rises --> now.');
    expect(container.textContent).not.toContain('Unreviewed private draft');
    expect(container.textContent).not.toContain('Missing timestamp');

    const descriptionVtt = await blobText(createdBlobs[2]);
    expect(descriptionVtt).toContain('WEBVTT');
    expect(descriptionVtt).toContain('00:00:02.000 --> 00:00:04.000');
    expect(descriptionVtt).toContain('A &lt;chart&gt; rises --&gt; now.');

    const seekButton = Array.from(container.querySelectorAll('button'))
      .find(button => button.textContent.includes('A <chart> rises'));
    await act(async () => {
      seekButton.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    });
    expect(video.currentTime).toBe(2);
    expect(document.activeElement).toBe(video);

    await act(async () => {
      video.currentTime = 2.5;
      video.dispatchEvent(new window.Event('timeupdate'));
    });
    const status = container.querySelector('[role=status]');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toContain('Current visual description');

    await act(async () => root.unmount());
    root = null;
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(3);
  });
});

describe('VideoRef file replacement cleanup', () => {
  it('can wait for the Studio module to finish loading and attach its video', async () => {
    const studio = window.AlloModules.VideoStudio;
    vi.stubGlobal('AlloModules', { ...window.AlloModules, VideoStudio: null });
    zipEntries = [{ name: 'lesson.webm', data: new Uint8Array([2]) }];
    await render();
    await attachPack();
    expect(container.textContent).toContain('Opening the file');
    window.AlloModules.VideoStudio = studio;
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 250)); });
    expect(container.querySelector('video')).toBeTruthy();
    expect(container.querySelector('[data-video-ref-choose-file]').disabled).toBe(false);
    expect(toasts).toEqual([]);
  });

  it('releases its pending helper poll on close without reporting an error', async () => {
    vi.stubGlobal('AlloModules', { ...window.AlloModules, VideoStudio: null });
    await render();
    const timer = vi.spyOn(globalThis, 'setInterval');
    const clear = vi.spyOn(globalThis, 'clearInterval');
    await attachPack();
    const index = timer.mock.calls.findIndex(([, delay]) => delay === 200);
    expect(index).toBeGreaterThanOrEqual(0);
    await act(async () => root.unmount());
    root = null;
    expect(clear).toHaveBeenCalledWith(timer.mock.results[index].value);
    expect(toasts).toEqual([]);
  });

  it('attaches after the desktop StrictMode setup and cleanup cycle', async () => {
    zipEntries = [{ name: 'lesson.webm', data: new Uint8Array([1, 2]) }];
    await render({ strict: true });
    await attachPack();
    expect(container.querySelector('video')?.getAttribute('src')).toBe('blob:video-ref-1');
    expect(container.textContent).not.toContain('Opening the file');
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
  });

  it('allows a retry after a failed attachment and keeps the previous video', async () => {
    zipEntries = [{ name: 'lesson.webm', data: new Uint8Array([1]) }];
    await render();
    await attachPack();
    let rejectRead;
    await attachPack({ name: 'second.webm', arrayBuffer: () => new Promise((_, reject) => { rejectRead = reject; }) });
    const choose = container.querySelector('[data-video-ref-choose-file]');
    expect(choose.disabled).toBe(true);
    await act(async () => { rejectRead(new Error('Cannot read file')); });
    expect(toasts).toEqual([expect.objectContaining({ kind: 'error' })]);
    expect(choose.disabled).toBe(false);
    expect(container.querySelector('video').getAttribute('src')).toBe('blob:video-ref-1');
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    await attachPack();
    expect(container.querySelector('video').getAttribute('src')).toBe('blob:video-ref-2');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:video-ref-1');
  });

  it('rejects a non-video drop before reading it, without discarding the open video', async () => {
    zipEntries = [{ name: 'lesson.webm', data: new Uint8Array([1]) }];
    await render();
    await attachPack();
    const file = { name: 'notes.txt', type: 'text/plain', arrayBuffer: vi.fn(async () => encode('notes').buffer) };
    const drop = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(drop, 'dataTransfer', { value: { files: [file] } });
    await act(async () => { container.querySelector('[data-video-ref-choose-file]').parentElement.dispatchEvent(drop); });
    expect(drop.defaultPrevented).toBe(true);
    expect(file.arrayBuffer).not.toHaveBeenCalled();
    expect(toasts).toEqual([expect.objectContaining({ kind: 'error' })]);
    expect(container.querySelector('video').getAttribute('src')).toBe('blob:video-ref-1');
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
  });

  it('keeps empty videos out of the player and accepts a later video in its own format', async () => {
    await render();
    await attachPack({ name: 'empty.mp4', arrayBuffer: async () => new ArrayBuffer(0) });
    zipEntries = [{ name: 'empty.webm', data: new Uint8Array() }];
    await attachPack();
    expect(toasts.map(t => t.kind)).toEqual(['error', 'error']);
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expect(container.querySelector('[data-video-ref-choose-file]').disabled).toBe(false);
    await attachPack({ name: 'lesson.ogv', type: 'video/ogg', arrayBuffer: async () => new Uint8Array([2, 3]).buffer });
    expect(createdBlobs[0].type).toBe('video/ogg');
    expect(container.querySelector('video')).toBeTruthy();
  });

  it('does not load studio helpers or decode a file once the player closes', async () => {
    const lazy = vi.fn();
    vi.stubGlobal('__alloLazyVideoStudio', lazy);
    const readZip = vi.spyOn(window.AlloModules.VideoStudio, 'vsReadZip');
    let finishRead;
    await render();
    await attachPack({ ...packFile(), arrayBuffer: () => new Promise(resolve => { finishRead = resolve; }) });
    await act(async () => root.unmount());
    root = null;
    await act(async () => { finishRead(new Uint8Array([1, 2]).buffer); });
    expect(lazy).not.toHaveBeenCalled();
    expect(readZip).not.toHaveBeenCalled();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expect(toasts).toEqual([]);
  });

  it('revokes old URLs and clears stale description semantics', async () => {
    zipEntries = [
      { name: 'first.webm', data: new Uint8Array([1]) },
      {
        name: 'visual_descriptions.json',
        data: encode(JSON.stringify([
          { start: 1, end: 2, description: 'A reviewed diagram.', checked: true },
        ])),
      },
    ];
    await render();
    await attachPack();
    expect(container.querySelector('track[kind=descriptions]')).toBeTruthy();

    zipEntries = [{ name: 'second.webm', data: new Uint8Array([2]) }];
    await attachPack();

    const video = container.querySelector('video');
    expect(video.querySelector('track[kind=descriptions]')).toBeNull();
    expect(video.hasAttribute('aria-describedby')).toBe(false);
    expect(container.textContent).not.toContain('A reviewed diagram.');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:video-ref-1');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:video-ref-2');
  });
});

describe('Video reference playback and read-aloud', () => {
  const listen = () => container.querySelector('[data-video-ref-listen]');
  const clickListen = () => act(async () => { listen().click(); });
  const signal = detail => act(async () => {
    window.dispatchEvent(new CustomEvent('allo-speech-state', { detail }));
  });
  const attachVideo = async () => {
    zipEntries = [{ name: 'lesson.webm', data: new Uint8Array([1, 2]) }];
    await render();
    await attachPack();
    const video = container.querySelector('video');
    vi.spyOn(video, 'pause').mockImplementation(() => {});
    return video;
  };

  it('stops descriptions only when a replacement file actually opens', async () => {
    const stop = vi.fn();
    vi.stubGlobal('AlloSpeechPlayer', { speak: () => new Promise(() => {}), stop });
    await attachVideo();
    await clickListen();
    zipEntries = [];
    await attachPack();
    expect(stop).not.toHaveBeenCalled();
    expect(listen().textContent).toBe('Stop');
    zipEntries = [{ name: 'next.webm', data: new Uint8Array([3]) }];
    await attachPack();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(listen().textContent).toBe('Listen');
  });

  it('keeps Stop active when the speech player returns a playback ID, until the actual end', async () => {
    const stop = vi.fn();
    vi.stubGlobal('AlloSpeechPlayer', { speak: async () => 9, getCurrentId: () => 9, stop });
    await render();
    await clickListen();
    expect(listen().getAttribute('aria-pressed')).toBe('true');
    await signal({ currentId: 9, isPlaying: true, status: 'playing' });
    expect(listen().textContent).toBe('Stop');
    await signal({ currentId: null, isPlaying: false, status: 'idle' });
    expect(listen().textContent).toBe('Listen');
    expect(stop).not.toHaveBeenCalled();
  });

  it('ignores old read failures after a quick stop and restart', async () => {
    let rejectFirst;
    const first = new Promise((_, reject) => { rejectFirst = reject; });
    const speak = vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(new Promise(() => {}));
    const stop = vi.fn();
    vi.stubGlobal('AlloSpeechPlayer', { speak, stop });
    await render();
    await clickListen();
    await clickListen();
    await clickListen();
    await act(async () => { rejectFirst(new Error('Cancelled')); });
    expect(listen().textContent).toBe('Stop');
    await clickListen();
    expect(stop).toHaveBeenCalledTimes(2);
    expect(speak).toHaveBeenCalledTimes(2);
  });

  it('stops the current description on Play but leaves later speech from another tool alone', async () => {
    let id = 1;
    const stop = vi.fn();
    vi.stubGlobal('AlloSpeechPlayer', { speak: () => new Promise(() => {}), getCurrentId: () => id, stop });
    const video = await attachVideo();
    await clickListen();
    expect(video.pause).toHaveBeenCalled();
    await act(async () => { video.dispatchEvent(new Event('play')); });
    expect(stop).toHaveBeenCalledTimes(1);
    await clickListen();
    id++;
    await signal({ isPlaying: true, currentId: id });
    expect(listen().textContent).toBe('Listen');
    await act(async () => { container.querySelector('[data-alloflow-close-on-escape]').click(); });
    expect(stop).toHaveBeenCalledTimes(1);
  });

  it('does not stop another reader when closing an idle card or resuming unrelated video', async () => {
    const stop = vi.fn(), cancel = vi.fn();
    vi.stubGlobal('AlloSpeechPlayer', { stop });
    vi.stubGlobal('speechSynthesis', { cancel });
    const video = await attachVideo();
    await act(async () => { video.dispatchEvent(new Event('play')); });
    await act(async () => { container.querySelector('[data-alloflow-close-on-escape]').click(); });
    expect(stop).not.toHaveBeenCalled();
    expect(cancel).not.toHaveBeenCalled();
  });

  it('keeps a newer native utterance active if the cancelled one finishes late', async () => {
    const speak = vi.fn();
    vi.stubGlobal('AlloSpeechPlayer', undefined);
    vi.stubGlobal('speechSynthesis', { speak, cancel: vi.fn() });
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
    await render();
    await clickListen();
    await clickListen();
    await clickListen();
    expect(speak).toHaveBeenCalledTimes(2);
    await act(async () => { speak.mock.calls[0][0].onend(); });
    expect(listen().textContent).toBe('Stop');
    await act(async () => { speak.mock.calls[1][0].onend(); });
    expect(listen().textContent).toBe('Listen');
  });

  it('restores sound on global unmute unless the learner already muted this video', async () => {
    const video = await attachVideo();
    const mute = async value => {
      vi.stubGlobal('__alloMuted', value);
      await act(async () => { window.dispatchEvent(new CustomEvent('alloflow-mute-changed', { detail: { muted: value } })); });
    };
    await mute(true);
    expect(video.muted).toBe(true);
    await mute(false);
    expect(video.muted).toBe(false);
    video.muted = true;
    await mute(true);
    await mute(false);
    expect(video.muted).toBe(true);
  });
});
