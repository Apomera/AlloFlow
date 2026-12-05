import { describe, it, expect, vi, beforeAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let UDLGuideModal;

beforeAll(() => {
  React = require(path.resolve(modulesDir, 'react'));
  ReactDOMClient = require(path.resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(path.resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, {
    get: (_t, name) => (props) => React.createElement('svg', {
      'data-icon': String(name),
      className: props && props.className,
    }),
  });
  loadAlloModule('view_misc_modals_module.js');
  UDLGuideModal = window.AlloModules.UDLGuideModal;
});

describe('AlloBot Send button UX, guided-flow bypass, and deferred module promotion', () => {
  it('UDLGuideModal Send button exposes aria-label + title, forwards clean zero-arg send, and shows spinner while processing', async () => {
    expect(typeof UDLGuideModal).toBe('function');

    const handleSendUDLMessage = vi.fn();
    const baseProps = {
      showUDLGuide: true,
      isTeacherMode: true,
      isIndependentMode: true,
      isAutoFillMode: true,
      isShowMeMode: false,
      isChatProcessing: false,
      udlInput: 'Mesopotamia, invention of plumbing',
      udlMessages: [{ role: 'model', text: 'Welcome!' }],
      suggestedStandards: [],
      chatStyles: { container: '', header: '', inputArea: '', input: '', button: '', secondaryButton: '', text: '', subText: '' },
      theme: 'dark',
      t: (k) => k,
      handleSendUDLMessage,
      handleAutoFillToggle: vi.fn(),
      handleSetShowUDLGuideToFalse: vi.fn(),
      handleToggleIsUDLGuideExpanded: vi.fn(),
      handleToggleIsShowMeMode: vi.fn(),
      setUdlInput: vi.fn(),
      setUdlMessages: vi.fn(),
      setIsDictationMode: vi.fn(),
      setIsConversationMode: vi.fn(),
      setIsBotVisible: vi.fn(),
      renderFormattedText: (s) => s,
    };

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    try {
      await act(async () => {
        root.render(React.createElement(UDLGuideModal, baseProps));
      });
      const sendBtn = host.querySelector('[data-help-key="chat_send"]');
      expect(sendBtn).toBeTruthy();
      expect(sendBtn.getAttribute('aria-label')).toBe('Send message');
      expect(sendBtn.getAttribute('title')).toBe('Send message');
      expect(sendBtn.disabled).toBe(false);

      await act(async () => { sendBtn.click(); });
      expect(handleSendUDLMessage).toHaveBeenCalledTimes(1);
      expect(handleSendUDLMessage.mock.calls[0].length).toBe(0);

      // Show Me mode updates both aria-label and title
      await act(async () => {
        root.render(React.createElement(UDLGuideModal, { ...baseProps, isShowMeMode: true }));
      });
      expect(sendBtn.getAttribute('aria-label')).toBe('Show me where this is on screen');
      expect(sendBtn.getAttribute('title')).toBe('Show me where this is on screen');

      // Processing state disables button, sets aria-busy, and renders spinner animation class
      await act(async () => {
        root.render(React.createElement(UDLGuideModal, { ...baseProps, isChatProcessing: true }));
      });
      expect(sendBtn.disabled).toBe(true);
      expect(sendBtn.getAttribute('aria-busy')).toBe('true');
      expect(sendBtn.innerHTML).toContain('animate-spin');
    } finally {
      await act(async () => { root.unmount(); });
      host.remove();
    }
  });

  it('planAndSendUdlMessage skips AI command pre-routing during active guided-flow stages and toggles busy state during command routing', async () => {
    const sandbox = {
      window: { AlloModules: {}, location: { href: 'https://alloflow.dev/app/', protocol: 'https:', search: '', hostname: 'alloflow.dev' } },
      document: { querySelectorAll: () => [], getElementById: () => null },
      console,
      navigator: { userAgent: 'Chrome' },
      URL, URLSearchParams, AbortController, AbortSignal,
      setTimeout, clearTimeout, Promise, Map, Set, WeakMap, JSON, Math, Date, RegExp, Object, Array, String, Number, Boolean, Error, TypeError,
    };
    sandbox.globalThis = sandbox;
    sandbox.window.window = sandbox.window;
    sandbox.self = sandbox.window;
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'udl_chat_module.js'), 'utf8'), sandbox);

    const routeUtterance = vi.fn(async () => null);
    sandbox.window.AlloModules.AlloCommands = {
      routeUtterance,
      getCommandSuggestions: () => [],
      getCommandClarification: () => null,
    };

    const UC = sandbox.window.AlloModules.UdlChat;
    const busyTrace = [];
    const sendToChat = vi.fn(async () => ({ ok: true }));
    const makeDeps = (extra = {}) => ({
      _alloCmdCtx: () => ({ isTeacherMode: true, isIndependentMode: true, t: (k) => k }),
      captureIntentSnapshot: () => {},
      restoreIntentSnapshot: () => {},
      inputText: '',
      setInputText: () => {},
      setIsChatProcessing: (v) => busyTrace.push(v),
      answerUdlQuestion: vi.fn(),
      _botCommandPlanningRef: { current: { controller: null, serial: 0 } },
      _pendingBotCmdRef: { current: null },
      _pendingBotPlanRef: { current: null },
      _planRunRef: { current: { running: false, stop: false } },
      _planUndoRef: { current: null },
      lastIntentSnapshotRef: { current: null },
      setActiveView: () => {},
      setGeneratedContent: () => {},
      setHistory: () => {},
      setUdlInput: () => {},
      setUdlMessages: () => {},
      udlInput: 'Mesopotamia, invention of plumbing',
      udlMessages: [{ role: 'model', text: "I see we're starting from scratch!" }],
      _sendUdlToChat: sendToChat,
      activeView: 'input',
      generatedContent: null,
      history: [],
      t: (k) => k,
      ...extra,
    });

    // 1. Active guided stage ('source') bypasses command pre-routing completely
    await UC.planAndSendUdlMessage(null, makeDeps({
      isAutoFillMode: true,
      guidedFlowState: { isFlowActive: true, currentStage: 'source' },
      activeBlueprint: null,
    }));
    expect(routeUtterance).not.toHaveBeenCalled();
    expect(sendToChat).toHaveBeenCalledTimes(1);

    // 2. Normal chat (not in guided stage) runs command pre-routing WITH busy feedback true -> false
    busyTrace.length = 0;
    sendToChat.mockClear();
    await UC.planAndSendUdlMessage(null, makeDeps({
      isAutoFillMode: false,
      guidedFlowState: { isFlowActive: false, currentStage: null },
    }));
    expect(routeUtterance).toHaveBeenCalled();
    expect(busyTrace[0]).toBe(true);
    expect(busyTrace[busyTrace.length - 1]).toBe(false);
    expect(sendToChat).toHaveBeenCalledTimes(1);
  });

  it('all 3 host files promote MiscModals + UdlChatModule when opening AI Guide and pass guided-flow state to planAndSendUdlMessage', () => {
    for (const rel of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(src).toContain("if (showUDLGuide) { ask('UDLGuideModal', 'MiscModals'); ask('UdlChat', 'UdlChatModule'); }");
      expect(src).toContain('data-testid="udl-guide-loading-pill"');
      expect(src).toContain("window.__alloPromoteModule('MiscModals'); window.__alloPromoteModule('UdlChatModule');");
      expect(src).toMatch(/planAndSendUdlMessage\(manualText,\s*\{[\s\S]{0,1200}guidedFlowState,[\s\S]{0,200}isAutoFillMode,/);
    }
  });
});
