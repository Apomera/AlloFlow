import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const ReactDOMClient = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const acorn = require('acorn');
const axe = require('axe-core');

const ROOT = process.cwd();
const MIRRORS = presentCopies([
  '',
  path.join('desktop', 'web-app', 'public'),
  path.join('desktop', 'web-app', 'build'),
  path.join('desktop', 'app-build'),
]);

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertFourWayParity(filename) {
  const hashes = MIRRORS.map((dir) => sha256(path.join(ROOT, dir, filename)));
  expect(new Set(hashes).size).toBe(1);
}

function countTypeProps(arg) {
  if (!arg) return 0;
  if (arg.type === 'ObjectExpression') {
    return arg.properties.filter(
      (p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'type'),
    ).length;
  }
  if (arg.type === 'CallExpression' && arg.callee && arg.callee.name === '_extends') {
    return arg.arguments.reduce((acc, a) => acc + countTypeProps(a), 0);
  }
  return 0;
}

function auditModuleAst(filename) {
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' });
  let reactBtnTotal = 0;
  let reactBtnUntyped = 0;
  let reactBtnDupType = 0;

  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (
      node.type === 'CallExpression' &&
      node.callee &&
      node.callee.type === 'MemberExpression' &&
      node.callee.object &&
      node.callee.object.name === 'React' &&
      node.callee.property &&
      node.callee.property.name === 'createElement' &&
      node.arguments[0] &&
      node.arguments[0].type === 'Literal' &&
      node.arguments[0].value === 'button'
    ) {
      reactBtnTotal += 1;
      const tc = countTypeProps(node.arguments[1]);
      if (tc === 0) reactBtnUntyped += 1;
      if (tc > 1) reactBtnDupType += 1;
    }
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (Array.isArray(val)) val.forEach(walk);
      else if (val && typeof val.type === 'string') walk(val);
    }
  }
  walk(ast);
  return { code, reactBtnTotal, reactBtnUntyped, reactBtnDupType };
}

function loadModule(filename) {
  globalThis.React = window.React = React;
  window.AlloIcons = window.AlloIcons || new Proxy({}, { get: () => () => null });
  window.AlloModules = window.AlloModules || {};
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'React', code)(window, document, React);
}

async function runAxe(node) {
  let violations = [];
  await act(async () => {
    const result = await axe.run(node, {
      iframes: false,
      rules: {
        'color-contrast': { enabled: false },
        region: { enabled: false },
      },
    });
    violations = result.violations;
  });
  return violations;
}

const activeRoots = [];

afterEach(async () => {
  while (activeRoots.length) {
    const { root, host } = activeRoots.pop();
    await act(async () => {
      root.unmount();
    });
    host.remove();
  }
  for (const id of [
    'allo-socratic-chat-a11y-css',
    'allo-hints-modal-a11y-css',
    'allo-study-timer-a11y-css',
    'allo-video-library-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
  if (window.__alloFocusTrapStack) window.__alloFocusTrapStack.length = 0;
  if (window.__alloScrollLockState) {
    window.__alloScrollLockState.count = 0;
    document.body.style.overflow = '';
  }
});

describe('Wave 107 polish — SocraticChat, HintsModal, StudyTimerModal, VideoLibraryOverlay', () => {
  it('polishes view_socratic_chat_module.js with scoped a11y CSS, modifier-safe Escape, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_socratic_chat_module.js');
    const ast = auditModuleAst('view_socratic_chat_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(8);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_socratic_chat_module.js');
      const { SocraticChat } = window.AlloModules.SocraticChat;
      const closeChat = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(SocraticChat, {
          t: (k) => ({
            'socratic.title': 'Socratic Tutor',
            'socratic.placeholder': 'Ask a question about this lesson',
            'socratic.auto_read': 'Auto-read replies',
            'socratic.auto_send': 'Auto-send dictation',
            'socratic.expand_tooltip': 'Expand chat',
            'socratic.collapse_tooltip': 'Collapse chat',
            'socratic.mic_tooltip': 'Dictate message',
            'common.close': 'Close chat',
            'common.enter_socratic_input': 'Type your question',
            'common.socratic_submit': 'Send message',
          }[k] || k),
          handleSetShowSocraticChatToFalse: closeChat,
          handleSocraticSubmit: () => {},
          handleToggleIsSocraticExpanded: () => {},
          handleToggleSocraticAutoRead: () => {},
          handleToggleSocraticAutoSend: () => {},
          isSocraticDictating: false,
          isSocraticDragging: false,
          isSocraticExpanded: false,
          isSocraticThinking: false,
          recognitionRef: { current: null },
          renderFormattedText: (text) => text,
          setIsSocraticDictating: () => {},
          setIsSocraticDragging: () => {},
          setSocraticInput: () => {},
          socraticAutoRead: false,
          socraticAutoSend: false,
          socraticChatRef: React.createRef(),
          socraticDragOffset: { current: { x: 0, y: 0 } },
          socraticInput: '',
          socraticLivePos: { current: { x: 0, y: 0 } },
          socraticMessages: [{ role: 'model', text: 'What do you notice about the pattern?' }],
          socraticPosition: { x: null, y: null },
          socraticScrollRef: React.createRef(),
        }));
      });

      const styleEl = document.getElementById('allo-socratic-chat-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      const dialog = host.querySelector('[data-socratic-chat="true"][role="dialog"]');
      expect(dialog).toBeTruthy();

      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(closeChat).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(closeChat).toHaveBeenCalledTimes(1);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_hints_modal_module.js with scoped a11y CSS, modifier-safe Escape/Tab guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_hints_modal_module.js');
    const ast = auditModuleAst('view_hints_modal_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(9);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_hints_modal_module.js');
      const { HintsModal } = window.AlloModules.HintsModal;
      const closeModal = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(HintsModal, {
          t: (k) => ({
            'common.close': 'Close hints',
            'hints.title': 'Teaching hints',
            'hints.synthesizing': 'Generating ideas',
            'hints.empty_state': 'No hints yet',
            'hints.save_to_history': 'Save to history',
            'hints.apply_brainstorm': 'Apply brainstorm',
            'hints.apply_brainstorm_tooltip': 'Apply brainstorm hint',
            'hints.generate_extensions': 'Generate lesson ideas',
          }[k] || k),
          handleApplyHint: () => {},
          handleGenerateLessonIdeas: () => {},
          handleSaveExtensionToHistory: () => {},
          handleSetShowHintsModalToFalse: closeModal,
          hintHistory: [{ id: 'h1', isExtension: false, tool: 'Brainstorm', text: 'Try think-pair-share.', timestamp: Date.now() }],
          history: [{ id: 'doc1' }],
          isGeneratingExtension: false,
          renderFormattedText: (text) => text,
        }));
      });

      const styleEl = document.getElementById('allo-hints-modal-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-hints-modal="true"]')).toBeTruthy();

      // Ctrl+Escape and Ctrl+Tab must NOT close or hijack focus
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(closeModal).not.toHaveBeenCalled();

      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(closeModal).toHaveBeenCalledTimes(1);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_study_timer_modal_module.js with scoped a11y CSS, modifier-safe Tab/Escape guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_study_timer_modal_module.js');
    const ast = auditModuleAst('view_study_timer_modal_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(9);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_study_timer_modal_module.js');
      const { StudyTimerModal } = window.AlloModules.StudyTimerModal;
      const closeModal = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(StudyTimerModal, {
          t: (k) => ({
            'timer.title': 'Study Timer',
            'timer.label_task': 'Focus goal',
            'timer.placeholder': 'What are you working on?',
            'timer.start': 'Start',
            'timer.pause': 'Pause',
            'timer.reset': 'Reset',
            'timer.set_btn': 'Set',
            'common.close_study_timer': 'Close study timer',
            'common.progress': 'Progress',
            'common.enter_custom_timer_minutes': 'Custom minutes',
            'common.placeholder_custom_min': 'Min',
          }[k] || k),
          handleSetShowStudyTimerModalToFalse: closeModal,
          isStudyTimerRunning: false,
          studyDuration: 1500,
          studyTimeLeft: 900,
          studyTaskLabel: 'Reading chapter 3',
          customTimerMinutes: '',
          setCustomTimerMinutes: () => {},
          setIsStudyTimerRunning: () => {},
          setStudyDuration: () => {},
          setStudyTaskLabel: () => {},
          setStudyTimeLeft: () => {},
          showTimerConfetti: false,
          studyTimerRef: React.createRef(),
        }));
      });

      const styleEl = document.getElementById('allo-study-timer-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-study-timer-modal="true"]')).toBeTruthy();

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(closeModal).not.toHaveBeenCalled();

      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(closeModal).toHaveBeenCalledTimes(1);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_video_library_module.js with scoped a11y CSS, modifier-safe Escape/Tab guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_video_library_module.js');
    const ast = auditModuleAst('view_video_library_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(8);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_video_library_module.js');
      const { VideoLibraryOverlay } = window.AlloModules.VideoLibrary;
      const onClose = vi.fn();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(VideoLibraryOverlay, {
          onClose,
          t: () => undefined,
        }));
      });

      const styleEl = document.getElementById('allo-video-library-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-video-library="true"]')).toBeTruthy();

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(onClose).not.toHaveBeenCalled();

      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onClose).toHaveBeenCalledTimes(1);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
