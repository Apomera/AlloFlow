import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(modulesDir, 'react'));
const { act } = React;
const { createRoot } = require(resolve(modulesDir, 'react-dom/client'));
const axe = require(resolve(modulesDir, 'axe-core'));

let SocraticChat;
let SessionModal;
let host;
let root;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  loadAlloModule('view_socratic_chat_module.js');
  loadAlloModule('view_session_modal_module.js');
  SocraticChat = window.AlloModules.SocraticChat.SocraticChat;
  SessionModal = window.AlloModules.SessionModal.SessionModal;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  window.__alloFocusTrapStack = [];
  delete window.__alloAiUsable;
  delete window.ALLOFLOW_MANAGED_AI_POLICY;
});

function mountComponent(Comp, props) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root.render(React.createElement(Comp, props));
  });
  return host;
}

describe('Moderated Student AI Room Log & Kill-Switch', () => {
  it('shows transparent monitor badge, emits pseudonym-only student turns & crisis flags, and blocks input when paused', () => {
    window.__alloAiUsable = () => true;
    const onSubmit = vi.fn();
    const onRoomTranscriptEvent = vi.fn();
    const onSafetyFlag = vi.fn();

    const baseProps = {
      handleSetShowSocraticChatToFalse: vi.fn(),
      handleSocraticSubmit: onSubmit,
      handleToggleIsSocraticExpanded: vi.fn(),
      handleToggleSocraticAutoRead: vi.fn(),
      handleToggleSocraticAutoSend: vi.fn(),
      isSocraticDictating: false,
      isSocraticDragging: false,
      isSocraticExpanded: false,
      isSocraticThinking: false,
      onRoomTranscriptEvent,
      onSafetyFlag,
      recognitionRef: { current: null },
      renderFormattedText: (s) => s,
      roomAiPaused: false,
      roomMonitorActive: true,
      setIsSocraticDictating: vi.fn(),
      setIsSocraticDragging: vi.fn(),
      setSocraticInput: vi.fn(),
      socraticAutoRead: false,
      socraticAutoSend: false,
      socraticChatRef: { current: null },
      socraticDragOffset: { current: { x: 0, y: 0 } },
      socraticInput: 'Why do fractions need common denominators?',
      socraticLivePos: { current: { x: 0, y: 0 } },
      socraticMessages: [],
      socraticPosition: { x: null, y: null },
      socraticScrollRef: { current: null },
      studentNickname: 'BlueOtter-4',
      t: (k) => k,
      warnLog: vi.fn(),
    };

    mountComponent(SocraticChat, baseProps);
    expect(host.querySelector('[data-socratic-room-monitor-badge="true"]')).toBeTruthy();

    // Normal turn emits bounded pseudonym-only event
    const form = host.querySelector('form');
    act(() => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onRoomTranscriptEvent).toHaveBeenCalledTimes(1);
    expect(onRoomTranscriptEvent.mock.calls[0][0]).toMatchObject({
      kind: 'student-turn',
      studentCode: 'BlueOtter-4',
      preview: 'Why do fractions need common denominators?',
    });

    // Crisis disclosure triggers pinned safety-flag event and blocks AI submit
    act(() => {
      root.render(React.createElement(SocraticChat, {
        ...baseProps,
        socraticInput: 'I want to hurt myself right now',
      }));
    });
    act(() => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSafetyFlag).toHaveBeenCalledTimes(1);
    expect(onRoomTranscriptEvent).toHaveBeenCalledTimes(2);
    expect(onRoomTranscriptEvent.mock.calls[1][0]).toMatchObject({
      kind: 'safety-flag',
      studentCode: 'BlueOtter-4',
      category: 'self_harm',
      severity: 'critical',
    });

    // Teacher pause kill-switch disables submission and announces pause banner
    act(() => {
      root.render(React.createElement(SocraticChat, {
        ...baseProps,
        roomAiPaused: true,
        socraticInput: 'Trying while paused',
      }));
    });
    expect(host.querySelector('[data-socratic-room-paused="true"]')).toBeTruthy();
    expect(host.querySelector('input[type="text"]').disabled).toBe(true);
    expect(host.querySelector('button[type="submit"]').disabled).toBe(true);
    act(() => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('renders teacher AI Room Monitor in SessionModal with pinned safety alerts, pause kill-switch, and zero axe violations', async () => {
    const onToggleAiRoomPaused = vi.fn();
    const onExportAiRoomLog = vi.fn();
    const log = [
      { id: 'e1', kind: 'student-turn', studentCode: 'BlueOtter-4', preview: 'How do I find a common denominator?', timestamp: 1700000001000 },
      { id: 'e2', kind: 'tutor-turn', studentCode: 'BlueOtter-4', preview: 'What multiples do 3 and 4 share?', timestamp: 1700000002000 },
      { id: 'e3', kind: 'safety-flag', studentCode: 'GreenFox-7', category: 'self_harm', severity: 'critical', preview: '=CMD|alert test', timestamp: 1700000003000 },
    ];

    mountComponent(SessionModal, {
      activeSessionAppId: 'host-app',
      activeSessionCode: 'ROOM1',
      addToast: vi.fn(),
      aiRoomLog: log,
      aiRoomPaused: false,
      appId: 'teacher-app',
      copyToClipboard: vi.fn(),
      db: null,
      deleteDoc: vi.fn(),
      doc: vi.fn(),
      handleSetShowGroupModalToTrue: vi.fn(),
      handleSetShowSessionModalToFalse: vi.fn(),
      onExportAiRoomLog,
      onToggleAiRoomPaused,
      sessionData: { mode: 'sync', isLocalOnly: true, transport: 'local-preview', joinUrls: [] },
      setActiveSessionCode: vi.fn(),
      setConfirmDialog: vi.fn(),
      setSessionData: vi.fn(),
      setShowSessionModal: vi.fn(),
      studentAiPolicy: 'student-byok',
      t: () => '',
      toggleSessionMode: vi.fn(),
      warnLog: vi.fn(),
    });

    const monitor = host.querySelector('[data-session-ai-room-monitor="true"]');
    expect(monitor).toBeTruthy();
    expect(monitor.open).toBe(true); // auto-opens when safety alerts exist
    expect(host.querySelector('[data-session-ai-room-flag-count="true"]').textContent).toContain('1');
    expect(host.querySelector('[data-session-ai-room-flags="true"]').textContent).toContain('GreenFox-7');
    expect(host.querySelector('[data-session-ai-room-student="BlueOtter-4"]')).toBeTruthy();
    expect(host.querySelector('[data-session-ai-room-student="GreenFox-7"]')).toBeTruthy();

    act(() => host.querySelector('[data-session-ai-room-pause="true"]').click());
    expect(onToggleAiRoomPaused).toHaveBeenCalledTimes(1);

    act(() => host.querySelector('[data-session-ai-room-export="true"]').click());
    expect(onExportAiRoomLog).toHaveBeenCalledTimes(1);
    expect(onExportAiRoomLog.mock.calls[0][0]).toHaveLength(3);

    const axeResults = await axe.run(host.querySelector('[role="dialog"]'), {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    });
    expect(axeResults.violations.filter(v => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });

  it('wires AI room monitor props in AlloFlowANTI.txt and keeps view mirrors synced', () => {
    const anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
    expect(anti).toContain('aiRoomLog={liveAiRoomLog}');
    expect(anti).toContain('onToggleAiRoomPaused={handleToggleLiveAiRoomPaused}');
    expect(anti).toContain('roomAiPaused={liveAiRoomPaused}');
    expect(anti).toContain('onRoomTranscriptEvent={handleStudentAiRoomTranscriptEvent}');

    for (const mod of ['view_socratic_chat_module.js', 'view_session_modal_module.js']) {
      const rootBuf = readFileSync(resolve(process.cwd(), mod), 'utf8');
      const pubBuf = readFileSync(resolve(process.cwd(), 'desktop/web-app/public', mod), 'utf8');
      expect(pubBuf, mod).toBe(rootBuf);
    }
  });
});
