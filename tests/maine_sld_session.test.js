// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const dependencies = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(dependencies, 'react'));
const { createRoot } = require(resolve(dependencies, 'react-dom/client'));
const { act } = React;
let panel, data, core, root, host;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = {};
  new Function(readFileSync(require.resolve('../maine_sld_practice_module.js'), 'utf8'))();
  panel = window.AlloModules.MaineSldPractice.MaineSldPracticePanel;
  ({ data, Core: core } = window.AlloModules.MaineSldPractice._testing);
});

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  vi.unstubAllGlobals();
  sessionStorage.removeItem(core.SESSION_KEY);
});

async function open({ strict = false, ...props } = {}) {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  const element = React.createElement(panel, { onClose: vi.fn(), ...props });
  await act(async () => root.render(strict ? React.createElement(React.StrictMode, null, element) : element));
}

const click = element => act(async () => { element.click(); });
const listen = () => host.querySelector('[data-msld-listen]');
const confirm = () => host.querySelector('[data-confirm-dialog] .msld-primary');
const feedback = () => host.querySelector('[data-testid="session-feedback"]').textContent;
const worksheet = activeCase => JSON.stringify(core.exportWorksheet({ ...core.createState(data), activeCase }, data));
const choose = async text => {
  const input = host.querySelector('input[aria-label="Restore downloaded Case Lab worksheet"]');
  Object.defineProperty(input, 'files', { configurable: true, value: [{ size: 1500, text }] });
  await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })); });
};

describe('Case Lab worksheet ownership', () => {
  it('offers confirmation after StrictMode remount and restores only on confirmation', async () => {
    const announceToSR = vi.fn();
    await open({ strict: true, announceToSR });
    await choose(async () => worksheet('taylor'));
    expect(confirm()?.textContent).toBe('Restore worksheet');
    expect(core.loadSession(sessionStorage, data).activeCase).not.toBe('taylor');
    await click(confirm());
    expect(core.loadSession(sessionStorage, data).activeCase).toBe('taylor');
    expect(announceToSR).toHaveBeenCalledWith('Worksheet restored.');
    expect(feedback()).toBe('Worksheet restored.');
  });

  it('honors the latest selection if the first file finishes reading last', async () => {
    await open();
    let finish;
    await choose(() => new Promise(resolve => { finish = resolve; }));
    await choose(async () => worksheet('jordan'));
    await act(async () => { finish(worksheet('taylor')); });
    await click(confirm());
    expect(core.loadSession(sessionStorage, data).activeCase).toBe('jordan');
  });

  it('does not reopen a discarded restore when an earlier file finishes reading', async () => {
    await open();
    let finish;
    await choose(() => new Promise(resolve => { finish = resolve; }));
    await choose(async () => worksheet('marisol'));
    await click(host.querySelector('[data-confirm-dialog] button'));
    await act(async () => { finish(worksheet('jordan')); });
    expect(confirm()).toBeNull();
  });

  it('leaves the active reset question in place if a pending worksheet finishes', async () => {
    await open();
    await click(host.querySelector('[aria-controls="msld-worksheet-tools"]'));
    let finish;
    await choose(() => new Promise(resolve => { finish = resolve; }));
    await click(host.querySelector('[data-testid=reset-reflection]'));
    expect(confirm().textContent).toBe('Reset this case');
    await act(async () => { finish(worksheet('jordan')); });
    expect(confirm().textContent).toBe('Reset this case');
  });

  it('can report invalid files under StrictMode and recover on a later valid file', async () => {
    await open({ strict: true });
    await choose(async () => '{');
    expect(feedback()).not.toBe('');
    expect(confirm()).toBeNull();
    await choose(async () => worksheet('jordan'));
    expect(confirm()).toBeTruthy();
  });
});

describe('Case Lab read-aloud controls', () => {
  it('keeps the stop button available throughout shared playback', async () => {
    const stop = vi.fn();
    vi.stubGlobal('AlloSpeechPlayer', { speak: async () => 23, getCurrentId: () => 23, stop });
    await open();
    await click(listen());
    expect(listen().getAttribute('aria-pressed')).toBe('true');
    await click(listen());
    expect(stop).toHaveBeenCalledOnce();
    expect(listen().getAttribute('aria-pressed')).toBe('false');
  });

  it('clears the button on playback completion after StrictMode remount', async () => {
    vi.stubGlobal('AlloSpeechPlayer', { speak: () => new Promise(() => {}), getCurrentId: () => 62 });
    await open({ strict: true });
    await click(listen());
    await act(async () => { window.dispatchEvent(new CustomEvent('allo-speech-state', { detail: { status: 'idle', isPlaying: false } })); });
    expect(listen().getAttribute('aria-pressed')).toBe('false');
  });

  it('does not interrupt another tool when closing an idle panel', async () => {
    const stop = vi.fn(), cancel = vi.fn(), onClose = vi.fn();
    vi.stubGlobal('AlloSpeechPlayer', { stop });
    vi.stubGlobal('speechSynthesis', { cancel });
    await open({ onClose });
    await click(host.querySelector('button[aria-label*="Close Maine"]'));
    expect(onClose).toHaveBeenCalledOnce();
    expect(stop).not.toHaveBeenCalled();
    expect(cancel).not.toHaveBeenCalled();
  });

  it('ignores an older speech callback during a new reading', async () => {
    const speak = vi.fn();
    vi.stubGlobal('AlloSpeechPlayer', { speak, stop: vi.fn() });
    await open();
    await click(listen());
    await click(listen());
    await click(listen());
    await act(async () => { speak.mock.calls[0][1].onEnd(); });
    expect(listen().getAttribute('aria-pressed')).toBe('true');
    await act(async () => { speak.mock.calls[1][1].onEnd(); });
    expect(listen().getAttribute('aria-pressed')).toBe('false');
  });
});
