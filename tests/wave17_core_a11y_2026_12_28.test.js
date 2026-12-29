// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

beforeAll(() => {
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloModules = window.AlloModules || {};
  window.AlloLanguageContext = window.AlloLanguageContext || React.createContext({ t: (k) => k });
});

describe('Wave 17: JS syntax & build coherence', () => {
  it.each([
    'allobot_module.js',
    'reading_library_module.js',
    'test_prep_hub_module.js',
    'pdf_remediation_module.js',
    'doc_pipeline_module.js',
    'video_studio_module.js',
  ])('%s parses cleanly without syntax errors', (file) => {
    const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
    expect(() => new vm.Script(code, { filename: file })).not.toThrow();
  });

  it('keeps pdf_remediation_module.js synchronized with doc_pipeline_module.js and public copies', () => {
    expect(() => execFileSync(process.execPath, [path.join(ROOT, 'dev-tools/build_doc_pipeline_browser.cjs'), '--check'], {
      cwd: ROOT,
      stdio: 'pipe',
    })).not.toThrow();
  }, 30000);
});

describe('Wave 17.1: allobot_module.js ARIA log, keyboard shortcuts & scoped CSS', () => {
  let chatRoot;

  beforeAll(() => {
    delete window.__alloBotModuleLoaded;
    delete window.__alloBotChatShortcutsInstalled;
    if (window.__alloBotChatShortcutHandler) {
      document.removeEventListener('keydown', window.__alloBotChatShortcutHandler);
      delete window.__alloBotChatShortcutHandler;
    }
    document.getElementById('allo-bot-a11y-css')?.remove();
    document.getElementById('allo-bot-chat-log')?.remove();
    loadAlloModule('allobot_module.js');
  });

  afterEach(() => {
    chatRoot?.remove();
    chatRoot = null;
  });

  it('injects scoped :focus-visible, forced-colors, and prefers-reduced-motion CSS', () => {
    const AlloBot = window.AlloModules.AlloBot;
    expect(typeof AlloBot.ensureA11yCss).toBe('function');
    const style = AlloBot.ensureA11yCss();
    expect(style).not.toBeNull();
    expect(style.id).toBe('allo-bot-a11y-css');
    expect(style.textContent).toContain('[data-allobot-control-surface="true"]:focus-visible');
    expect(style.textContent).toContain('[data-allobot-chat-root] :focus-visible');
    expect(style.textContent).toContain('@media (forced-colors: active)');
    expect(style.textContent).toContain('@media (prefers-reduced-motion: reduce)');
  });

  it('provides a role="log" polite aria-live status region and announces responses', () => {
    const AlloBot = window.AlloModules.AlloBot;
    chatRoot = document.createElement('div');
    chatRoot.setAttribute('data-allobot-chat-root', 'true');
    const transcript = document.createElement('div');
    transcript.setAttribute('data-allobot-chat-transcript', 'true');
    chatRoot.appendChild(transcript);
    document.body.appendChild(chatRoot);

    const region = AlloBot.ensureChatLogRegion();
    expect(region).not.toBeNull();
    expect(region.getAttribute('role')).toBe('log');
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(transcript.getAttribute('role')).toBe('log');
    expect(transcript.getAttribute('aria-live')).toBe('polite');

    AlloBot.announceChatResponse('Here is your scaffolded summary.');
    expect(region.textContent).toBe('Response ready: Here is your scaffolded summary.');
  });

  it('supports Ctrl/Cmd+Enter send, Escape stop/close, and / focus prompt while ignoring typing targets', () => {
    const AlloBot = window.AlloModules.AlloBot;
    AlloBot.installChatShortcuts();

    chatRoot = document.createElement('div');
    chatRoot.setAttribute('data-allobot-chat-root', 'true');
    const prompt = document.createElement('textarea');
    prompt.setAttribute('data-allobot-prompt', 'true');
    const sendBtn = document.createElement('button');
    sendBtn.setAttribute('data-allobot-send', 'true');
    const stopBtn = document.createElement('button');
    stopBtn.setAttribute('data-allobot-stop', 'true');
    const closeBtn = document.createElement('button');
    closeBtn.setAttribute('data-allobot-close', 'true');
    chatRoot.append(prompt, sendBtn, stopBtn, closeBtn);
    document.body.appendChild(chatRoot);

    const onSend = vi.fn();
    const onStop = vi.fn();
    const onClose = vi.fn();
    sendBtn.addEventListener('click', onSend);
    stopBtn.addEventListener('click', onStop);
    closeBtn.addEventListener('click', onClose);

    // '/' focuses prompt when not typing
    document.body.focus();
    const slashEv = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    document.dispatchEvent(slashEv);
    expect(slashEv.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(prompt);

    // '/' ignored while typing in an input/select/textarea
    const otherSelect = document.createElement('select');
    document.body.appendChild(otherSelect);
    otherSelect.focus();
    const ignoredSlash = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    otherSelect.dispatchEvent(ignoredSlash);
    expect(ignoredSlash.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(otherSelect);
    otherSelect.remove();

    // Ctrl+Enter & Cmd+Enter trigger send
    prompt.focus();
    prompt.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    prompt.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', metaKey: true, bubbles: true, cancelable: true }));
    expect(onSend).toHaveBeenCalledTimes(2);

    // Escape stops first, then closes when stop is hidden
    prompt.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(0);

    stopBtn.hidden = true;
    prompt.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Wave 17.2: reading_library_module.js scoped focus-visible, forced-colors & reduced-motion CSS', () => {
  let host;
  let root;

  beforeAll(() => {
    delete window.AlloModules.ReadingLibrary;
    document.getElementById('allo-reading-library-a11y-css')?.remove();
    loadAlloModule('reading_library_module.js');
  });

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      root = null;
    }
    host?.remove();
    host = null;
  });

  it('injects scoped :focus-visible, forced-colors, and prefers-reduced-motion CSS and tags modal root', async () => {
    const ReadingLibrary = window.AlloModules.ReadingLibrary;
    expect(typeof ReadingLibrary.ensureA11yCss).toBe('function');
    const style = document.getElementById('allo-reading-library-a11y-css') || ReadingLibrary.ensureA11yCss();
    expect(style).not.toBeNull();
    expect(style.textContent).toContain('[data-reading-library-root="true"]');
    expect(style.textContent).toContain(':focus-visible');
    expect(style.textContent).toContain('@media (forced-colors: active)');
    expect(style.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    window.fetch = vi.fn(async () => ({ ok: true, json: async () => ({ books: [] }) }));
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(ReadingLibrary, { isOpen: true, onClose: vi.fn() }));
      await Promise.resolve();
    });
    expect(host.querySelector('[data-reading-library-root="true"]')).not.toBeNull();
  });
});

describe('Wave 17.3: test_prep_hub_module.js scoped focus-visible & forced-colors CSS', () => {
  beforeAll(() => {
    delete window.AlloModules.TestPrepHub;
    document.getElementById('allo-test-prep-a11y-css')?.remove();
    loadAlloModule('test_prep_hub_module.js');
  });

  it('injects scoped :focus-visible and @media (forced-colors: active) CSS on load and stays coherent with source', () => {
    const style = document.getElementById('allo-test-prep-a11y-css');
    expect(style).not.toBeNull();
    expect(style.textContent).toContain('[data-test-prep-hub-root="true"]');
    expect(style.textContent).toContain(':focus-visible');
    expect(style.textContent).toContain('@media (forced-colors: active)');
    expect(style.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const src = fs.readFileSync(path.join(ROOT, 'test_prep_hub_source.jsx'), 'utf8');
    const built = fs.readFileSync(path.join(ROOT, 'test_prep_hub_module.js'), 'utf8');
    expect(src).toContain('data-test-prep-hub-root="true"');
    expect(src).toContain('@media (forced-colors: active)');
    expect(src).toContain(':focus-visible');
    expect(src).not.toContain('outline-none');
    expect(built).toContain('data-test-prep-hub-root');
    expect(built).toContain('@media (forced-colors: active)');
    expect(built).toContain(':focus-visible');
  });
});

describe('Wave 17.4: pdf_remediation_module.js reduced-motion CSS & Escape keyboard support', () => {
  afterEach(() => {
    document.getElementById('alloflow-pdf-crop-notice')?.remove();
    document.getElementById('allo-pdf-remediation-a11y-css')?.remove();
  });

  it('includes scoped prefers-reduced-motion, focus-visible, forced-colors CSS and Escape dismissal in built module', () => {
    const code = fs.readFileSync(path.join(ROOT, 'pdf_remediation_module.js'), 'utf8');
    expect(code).toContain('@media (prefers-reduced-motion: reduce)');
    expect(code).toContain(':focus-visible');
    expect(code).toContain('@media (forced-colors: active)');
    expect(code).toContain("e.key === 'Escape'");
    expect(code).toContain('allo-pdf-remediation-a11y-css');
  });

  it('dismisses #alloflow-pdf-crop-notice on Escape when invoked from remediated HTML script', () => {
    const src = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/03b_core_fix_loop.js'), 'utf8');
    const match = src.match(/window\.__pdfCropNotify = function\(message\) \{[\s\S]*?\n\};/);
    expect(match).not.toBeNull();
    vm.runInThisContext(match[0]);
    window.__pdfCropNotify('Crop coordinate error');
    const notice = document.getElementById('alloflow-pdf-crop-notice');
    expect(notice).not.toBeNull();
    expect(notice.getAttribute('role')).toBe('alert');
    expect(notice.textContent).toBe('Crop coordinate error');

    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.dispatchEvent(esc);
    expect(esc.defaultPrevented).toBe(true);
    expect(document.getElementById('alloflow-pdf-crop-notice')).toBeNull();
  });
});

describe('Wave 17.5: video_studio_module.js polite status live region, playback shortcuts & ARIA labels', () => {
  let host;
  let root;

  beforeAll(() => {
    Object.defineProperty(window, 'indexedDB', { configurable: true, value: undefined });
    Object.defineProperty(globalThis, 'indexedDB', { configurable: true, value: undefined });
    sessionStorage.setItem('allo_vs_bridge_token', 'wave17-vs-token');
    delete window.AlloModules.VideoStudio;
    document.getElementById('allo-live-video-studio')?.remove();
    loadAlloModule('video_studio_module.js');
  });

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      root = null;
    }
    host?.remove();
    host = null;
    window.__alloFocusTrapStack = [];
    vi.restoreAllMocks();
  });

  it('exposes polite role="status" live region, clear aria-labels, Space/K play-pause, and Escape close/pause', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:wave17-video');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const onClose = vi.fn();
    const onOpenCinematicStudio = vi.fn();

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root.render(React.createElement(window.AlloModules.VideoStudio, {
        onClose,
        onOpenCinematicStudio,
        addToast: vi.fn(),
      }));
      await Promise.resolve();
    });

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();

    // Polite status live regions (inline inside modal + global)
    const inlineStatus = dialog.querySelector('[data-video-studio-status="true"][role="status"][aria-live="polite"]');
    expect(inlineStatus).not.toBeNull();
    const globalLive = document.getElementById('allo-live-video-studio');
    expect(globalLive).not.toBeNull();
    expect(globalLive.getAttribute('role')).toBe('status');
    expect(globalLive.getAttribute('aria-live')).toBe('polite');

    // Primary controls have explicit aria-labels
    expect(dialog.querySelector('button[aria-label="Close Video Studio panel"]')).not.toBeNull();
    expect(dialog.querySelector('button[data-help-key="video_studio_open_button"]').getAttribute('aria-label')).toContain('Open the Studio window');
    expect(dialog.querySelector('button[data-help-key="video_studio_cinematic_entry"]').getAttribute('aria-label')).toContain('Cinematic Studio');

    // Deliver a recorded take over postMessage so a <video> and gallery action buttons appear
    const popup = { closed: false, postMessage: vi.fn(), focus: vi.fn() };
    act(() => {
      window.dispatchEvent(new window.MessageEvent('message', {
        data: {
          type: 'allostudio-video',
          bridge: 'wave17-vs-token',
          payload: {
            blob: new Blob(['wave17 test clip'], { type: 'video/webm' }),
            title: 'Fractions Mini Lesson',
            duration: 18,
            vtt: 'WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nHello class',
          },
        },
        origin: 'https://alloflow-cdn.pages.dev',
        source: popup,
      }));
    });
    for (let i = 0; i < 4; i++) {
      await act(async () => {
        await Promise.resolve();
        await new Promise((r) => setTimeout(r, 0));
      });
    }

    const videoEl = dialog.querySelector('video');
    expect(videoEl).not.toBeNull();
    expect(videoEl.getAttribute('aria-label')).toBe('Fractions Mini Lesson');

    // Gallery action buttons carry descriptive aria-labels containing the video title
    const labeledButtons = Array.from(dialog.querySelectorAll('ul button[aria-label]'));
    expect(labeledButtons.length).toBeGreaterThanOrEqual(7);
    expect(labeledButtons.some((b) => b.getAttribute('aria-label').includes('Fractions Mini Lesson'))).toBe(true);

    // Stub play/pause on jsdom HTMLMediaElement
    let isPaused = true;
    Object.defineProperty(videoEl, 'paused', { configurable: true, get: () => isPaused });
    const playSpy = vi.fn(() => { isPaused = false; return Promise.resolve(); });
    const pauseSpy = vi.fn(() => { isPaused = true; });
    videoEl.play = playSpy;
    videoEl.pause = pauseSpy;

    // 'k' toggles play when not in input/textarea
    dialog.focus();
    act(() => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true, cancelable: true }));
    });
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(inlineStatus.textContent).toContain('Playing Fractions Mini Lesson');

    // 'Space' toggles pause when not on a button or typing input
    act(() => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true }));
    });
    expect(pauseSpy).toHaveBeenCalledTimes(1);
    expect(inlineStatus.textContent).toContain('Paused Fractions Mini Lesson');

    // Typing 'k' or ' ' in the hosted link input is ignored
    const urlInput = dialog.querySelector('input[type="url"]');
    urlInput.focus();
    const inputKey = new KeyboardEvent('keydown', { key: 'k', bubbles: true, cancelable: true });
    act(() => { urlInput.dispatchEvent(inputKey); });
    expect(inputKey.defaultPrevented).toBe(false);
    expect(playSpy).toHaveBeenCalledTimes(1);

    // Start playback again, then press Escape -> pauses playing video and closes dialog
    dialog.focus();
    act(() => { dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true, cancelable: true })); });
    expect(isPaused).toBe(false);
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(pauseSpy).toHaveBeenCalledTimes(2);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
