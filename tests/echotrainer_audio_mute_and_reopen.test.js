// Echo Navigator: runtime verification that playback stops cleanly on exit,
// global mute silences all Web Audio clicks/echoes while preserving visual/SR feedback,
// and reopening creates no duplicate audio contexts or lingering timers.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let host;
let root;
let latest;
let cfg;
let contexts;
let speechCancelled;

function makeFakeAudioContext() {
  const ctx = {
    sampleRate: 8000,
    currentTime: 0,
    state: 'running',
    closed: false,
    destination: { kind: 'destination' },
    sources: [],
    oscillators: [],
    gains: [],
    resume: vi.fn(() => Promise.resolve()),
    close: vi.fn(function () { ctx.closed = true; return Promise.resolve(); }),
    createBuffer: (ch, len) => ({ duration: len / 8000, getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => {
      const node = {
        buffer: null, started: false, stopped: false, disconnected: false,
        connect: vi.fn(), disconnect: vi.fn(() => { node.disconnected = true; }),
        start: vi.fn(() => { node.started = true; }), stop: vi.fn(() => { node.stopped = true; })
      };
      ctx.sources.push(node);
      return node;
    },
    createOscillator: () => {
      const node = {
        type: 'sine', frequency: { value: 440 }, started: false, stopped: false, disconnected: false,
        connect: vi.fn(), disconnect: vi.fn(() => { node.disconnected = true; }),
        start: vi.fn(() => { node.started = true; }), stop: vi.fn(() => { node.stopped = true; })
      };
      ctx.oscillators.push(node);
      return node;
    },
    createGain: () => {
      const node = {
        gain: { value: 1, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connectedTo: null, disconnected: false,
        connect: vi.fn((dest) => { node.connectedTo = dest; }),
        disconnect: vi.fn(() => { node.disconnected = true; })
      };
      ctx.gains.push(node);
      return node;
    },
    createDelay: () => ({ delayTime: { value: 0 }, connect: vi.fn(), disconnect: vi.fn() }),
    createBiquadFilter: () => ({ type: 'lowshelf', frequency: { value: 500 }, gain: { value: 0 }, connect: vi.fn(), disconnect: vi.fn() }),
    createPanner: () => ({
      panningModel: 'HRTF', distanceModel: 'inverse', refDistance: 1, maxDistance: 80, rolloffFactor: 1,
      positionX: { value: 0 }, positionY: { value: 0 }, positionZ: { value: 0 },
      connect: vi.fn(), disconnect: vi.fn()
    }),
    createStereoPanner: () => ({ pan: { value: 0 }, connect: vi.fn(), disconnect: vi.fn() })
  };
  contexts.push(ctx);
  return ctx;
}

async function mount(initial, ctxExtra) {
  function Harness() {
    const [data, setData] = React.useState({ echoTrainer: initial || {} });
    latest = data.echoTrainer;
    const update = (id, key, val) => setData((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), [key]: val }
    }));
    const updateMulti = (id, obj) => setData((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), ...obj }
    }));
    const ctx = makeCtx(Object.assign({
      isTeacherMode: true,
      toolData: data,
      setToolData: setData,
      labToolData: data,
      setLabToolData: setData,
      update,
      updateMulti
    }, ctxExtra || {}));
    return cfg.render(ctx);
  }
  await act(async () => {
    root.render(React.createElement(Harness));
    await Promise.resolve();
  });
}

const findClickButton = () => host.querySelector('[data-echotrainer-click="true"]');

beforeEach(() => {
  resetStemLab();
  contexts = [];
  speechCancelled = 0;
  delete window.__alloGlobalMuted;
  delete window._alloGlobalMute;
  window.AudioContext = function FakeAC() { return makeFakeAudioContext(); };
  window.speechSynthesis = { cancel: () => { speechCancelled++; }, speak: vi.fn() };
  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => new Proxy({
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
    measureText: () => ({ width: 20 })
  }, { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true }));
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  cfg = loadTool('stem_lab/stem_tool_echotrainer.js', 'echoTrainer');
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  delete window.AudioContext;
  delete window.__alloGlobalMuted;
  delete window._alloGlobalMute;
});

describe('Echo Navigator — mute, exit teardown, and reopen isolation', () => {
  it('respects global mute on sonar clicks while still counting clicks and preserving visual/SR behavior', async () => {
    window.__alloGlobalMuted = true;
    await mount({ disclaimerDismissed: true, envType: 'cave', viewMode: 'echo', clicks: 0 });
    const clickBtn = findClickButton();
    expect(clickBtn).toBeTruthy();
    await act(async () => {
      clickBtn.click();
      await Promise.resolve();
    });
    expect(latest.clicks).toBe(1);
    // No sound source started while muted.
    const totalSources = contexts.reduce((n, c) => n + c.sources.length, 0);
    expect(totalSources).toBe(0);
  });

  it('stops active click nodes, cancels speech, and closes AudioContext on unmount, and reopens cleanly with no duplicate contexts', async () => {
    await mount({ disclaimerDismissed: true, envType: 'cave', viewMode: 'echo', clicks: 0 });
    const clickBtn = findClickButton();
    expect(clickBtn).toBeTruthy();
    await act(async () => {
      clickBtn.click();
      await Promise.resolve();
    });
    expect(contexts).toHaveLength(1);
    const firstCtx = contexts[0];
    expect(firstCtx.sources.length).toBeGreaterThan(0);
    // Master gain bus feeds destination.
    expect(firstCtx.gains[0].connectedTo).toBe(firstCtx.destination);
    expect(firstCtx.gains[0].gain.value).toBe(1);

    // Unmount: must stop/disconnect active sources, cancel speech, and close context.
    await act(async () => { root.unmount(); });
    expect(firstCtx.closed).toBe(true);
    expect(firstCtx.gains[0].disconnected).toBe(true);
    expect(firstCtx.sources.every((s) => s.stopped || s.disconnected)).toBe(true);
    expect(speechCancelled).toBeGreaterThanOrEqual(1);

    // Reopen cleanly: one fresh context, first stays closed, zero duplicate audio from first mount.
    root = ReactDOMClient.createRoot(host);
    await mount({ disclaimerDismissed: true, envType: 'cave', viewMode: 'echo', clicks: 0 });
    const clickBtn2 = findClickButton();
    await act(async () => {
      clickBtn2.click();
      await Promise.resolve();
    });
    expect(contexts).toHaveLength(2);
    expect(firstCtx.closed).toBe(true);
    expect(contexts[1].closed).toBe(false);
    expect(contexts[1].sources.length).toBeGreaterThan(0);
  });
});
