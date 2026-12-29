import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let VoiceCommandsView;
let StudentJoinPanel;
let StudentSaveAdventurePanel;
let ConfirmDialog;
let TeacherHistoryTab;

const mounted = [];
function mount(el) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  mounted.push({ host, root });
  act(() => root.render(el));
  return { host, root };
}

function key(el, k, extra = {}) {
  const ev = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra });
  act(() => { el.dispatchEvent(ev); });
  return ev;
}

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null, has: () => true });
  loadAlloModule('view_voice_commands_module.js');
  loadAlloModule('view_student_join_panel_module.js');
  loadAlloModule('view_student_save_adventure_module.js');
  loadAlloModule('view_confirm_dialog_module.js');
  loadAlloModule('view_teacher_history_tab_module.js');
  VoiceCommandsView = window.AlloModules.VoiceCommandsView;
  StudentJoinPanel = window.AlloModules.StudentJoinPanel.StudentJoinPanel;
  StudentSaveAdventurePanel = window.AlloModules.StudentSaveAdventurePanel.StudentSaveAdventurePanel;
  ConfirmDialog = window.AlloModules.ConfirmDialog.ConfirmDialog;
  TeacherHistoryTab = window.AlloModules.TeacherHistoryTab.TeacherHistoryTab;
});

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  document.documentElement.dir = '';
  delete window.AlloSpeechPlayer;
  delete window.__alloOpenReadingSettings;
  delete window.__alloReadingSettings;
  vi.restoreAllMocks();
});

describe('Round 28: Final 5 view modules (VoiceCommands, StudentJoin, StudentSave, Confirm, TeacherHistory)', () => {
  it('VoiceCommandsView: Help modal focus trap, Tab wrap, Escape, focus restore, and RTL chip arrow roving', () => {
    const opener = document.createElement('button');
    opener.textContent = 'Open commands';
    document.body.appendChild(opener);
    opener.focus();

    const setOpen = vi.fn();
    const { host, root } = mount(React.createElement(VoiceCommandsView, {
      showVoiceHelpModal: true,
      setShowVoiceHelpModal: setOpen,
      screenActions: ['Read dialog', 'Confirm', 'Cancel'],
      handleVoiceQuickCommand: vi.fn(),
      reviewKind: 'confirm',
      showDock: true,
      voiceInterimText: '',
      alloVoiceSessionStatus: { state: 'listening' },
      disableAnimations: true,
      lastVoiceNarration: '',
      hasSelectedMode: true,
      t: () => '',
      stopAudio: null,
      stopVoice: vi.fn(),
    }));

    // Initial focus enters close button inside [role="dialog"]
    const closeBtn = host.querySelector('[data-voice-help-close="true"]');
    expect(document.activeElement).toBe(closeBtn);

    // Tab wraps backward from first focusable to last focusable
    const dialog = host.querySelector('[role="dialog"]');
    const allBtns = [...dialog.querySelectorAll('button:not([disabled])')];
    key(closeBtn, 'Tab', { shiftKey: true });
    expect(document.activeElement).toBe(allBtns[allBtns.length - 1]);

    // RTL horizontal roving inside screen action group
    document.documentElement.dir = 'rtl';
    const screenGroup = host.querySelector('[data-voice-help-group="screen"]');
    const sBtns = [...screenGroup.querySelectorAll('button')];
    sBtns[0].focus();
    key(sBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(sBtns[1]);
    key(sBtns[1], 'End');
    expect(document.activeElement).toBe(sBtns[2]);

    // RTL roving on global Voice Access dock
    const dockActions = host.querySelector('[data-voice-dock-actions="true"]');
    const dBtns = [...dockActions.querySelectorAll('button')];
    dBtns[0].focus();
    key(dBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(dBtns[1]);
    document.documentElement.dir = 'ltr';

    // Escape calls setShowVoiceHelpModal(false) and unmount restores opener focus
    key(dialog, 'Escape');
    expect(setOpen).toHaveBeenCalledWith(false);
    act(() => root.unmount());
    host.remove();
    mounted.pop();
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it('StudentJoinPanel: layered Escape for speech and advanced host details, RTL logical classes & header arrows', () => {
    const stopSpeech = vi.fn();
    window.AlloSpeechPlayer = { speak: vi.fn(() => new Promise(() => {})), stop: stopSpeech };
    const collapse = vi.fn();
    const { host } = mount(React.createElement(StudentJoinPanel, {
      appId: 'app-1',
      handleSetIsJoinPanelExpandedToFalse: collapse,
      handleSetIsJoinPanelExpandedToTrue: vi.fn(),
      isJoinPanelExpanded: true,
      joinAppIdInput: '',
      joinClassSession: vi.fn(),
      joinCodeInput: 'AB',
      setJoinAppIdInput: vi.fn(),
      setJoinCodeInput: vi.fn(),
      t: () => '',
    }));

    // RTL header arrow roving between Listen and Minimize
    document.documentElement.dir = 'rtl';
    const headerBar = host.querySelector('[data-student-join-header-actions="true"]');
    const hBtns = [...headerBar.querySelectorAll('button')];
    expect(hBtns).toHaveLength(2);
    hBtns[0].focus();
    key(hBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(hBtns[1]);
    document.documentElement.dir = 'ltr';

    // Open advanced host <details>, press Escape -> collapses <details> and focuses summary
    const details = host.querySelector('details[data-help-key="student_join_host_id"]');
    details.open = true;
    const hostInput = details.querySelector('#student-join-host-id');
    hostInput.focus();
    key(hostInput, 'Escape');
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(details.querySelector('summary'));
    expect(collapse).not.toHaveBeenCalled();

    // Start speech -> Escape stops speech without collapsing
    const listenBtn = host.querySelector('[data-student-join-listen="true"]');
    act(() => listenBtn.click());
    key(listenBtn, 'Escape');
    expect(stopSpeech).toHaveBeenCalled();
    expect(collapse).not.toHaveBeenCalled();

    const src = readFileSync('view_student_join_panel_source.jsx', 'utf8');
    expect(src).toContain('end-1.5');
    expect(src).not.toContain('right-1.5');
    expect(src).toContain('rtl:rotate-180');
  });

  it('StudentSaveAdventurePanel, ConfirmDialog, and TeacherHistoryTab: RTL arrow roving & speech/logical polish', () => {
    const stopSpeech = vi.fn();
    window.AlloSpeechPlayer = { speak: vi.fn(() => new Promise(() => {})), stop: stopSpeech };
    const saveMount = mount(React.createElement(StudentSaveAdventurePanel, {
      activeSessionCode: null,
      globalPoints: 100,
      handleResumeAdventure: vi.fn(),
      handleSetShowSubmitModalToTrue: vi.fn(),
      handleStartAdventure: vi.fn(),
      hasSavedAdventure: true,
      hasSaveableWork: true,
      initiateSaveStudentProject: vi.fn(),
      isResumingAdventure: false,
      isSaveActionPulsing: false,
      projectFileInputRef: { current: null },
      sessionData: null,
      studentProjectSettings: { adventureUnlockXP: 50 },
      t: () => '',
    }));
    const saveActions = saveMount.host.querySelector('[data-student-save-actions="true"]');
    const sBtns = [...saveActions.querySelectorAll('button:not([disabled])')];
    document.documentElement.dir = 'rtl';
    sBtns[0].focus();
    key(sBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(sBtns[1]);
    // Speech Escape
    const listenBtn = saveMount.host.querySelector('[data-student-save-listen="true"]');
    act(() => listenBtn.click());
    key(listenBtn, 'Escape');
    expect(stopSpeech).toHaveBeenCalled();

    // ConfirmDialog RTL arrow roving
    const confirmMount = mount(React.createElement(ConfirmDialog, {
      confirmDialog: { message: 'Delete item?', onConfirm: vi.fn(), onCancel: vi.fn() },
      setConfirmDialog: vi.fn(),
      t: () => '',
    }));
    const cBtns = [...confirmMount.host.querySelectorAll('[data-confirm-actions="true"] button')];
    expect(cBtns).toHaveLength(2);
    cBtns[0].focus();
    key(cBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(cBtns[1]);

    // TeacherHistoryTab RTL group pill roving
    const rosterMount = mount(React.createElement(TeacherHistoryTab, {
      handleApplyRosterGroup: vi.fn(),
      hasSourceOrAnalysis: true,
      rosterKey: {
        classId: 'c1',
        groups: {
          g1: { name: 'Group A', color: '#4f46e5' },
          g2: { name: 'Group B', color: '#059669' },
        },
      },
      setIsRosterKeyOpen: vi.fn(),
      onDifferentiateByGroup: vi.fn(),
      t: () => '',
    }));
    const pills = [...rosterMount.host.querySelectorAll('[data-roster-group-pills="true"] button')];
    expect(pills).toHaveLength(2);
    pills[0].focus();
    key(pills[0], 'ArrowLeft');
    expect(document.activeElement).toBe(pills[1]);
    document.documentElement.dir = 'ltr';

    const saveSrc = readFileSync('view_student_save_adventure_source.jsx', 'utf8');
    expect(saveSrc).toContain('inline me-1');
    expect(saveSrc).not.toContain('inline mr-1');
  });
});
