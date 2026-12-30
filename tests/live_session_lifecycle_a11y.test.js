// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let SessionModal;
let LiveSessionDockView;
let EndSessionPreview;
let root;
let host;
let opener;

beforeAll(() => {
  React = require(path.resolve(modulesDir, 'react'));
  ReactDOMClient = require(path.resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(path.resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_session_modal_module.js');
  loadAlloModule('view_live_session_dock_module.js');
  loadAlloModule('view_end_session_preview_module.js');
  SessionModal = window.AlloModules.SessionModal.SessionModal;
  LiveSessionDockView = window.AlloModules.LiveSessionDockView;
  EndSessionPreview = window.AlloModules.EndSessionPreview.EndSessionPreview;
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  if (host) { host.remove(); host = null; }
  if (opener) { opener.remove(); opener = null; }
  document.documentElement.removeAttribute('dir');
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '', overflow: '' };
  delete window._isCanvasEnv;
  delete window.__alloBuildShareUrl;
  vi.restoreAllMocks();
});

function makeDockBaseProps(extra = {}) {
  const src = fs.readFileSync(path.join(ROOT, 'view_live_session_dock_source.jsx'), 'utf8');
  const names = (/const \{([^}]*)\} = props;/.exec(src) || [, ''])[1]
    .split(',')
    .map(n => n.trim())
    .filter(Boolean);
  const VERB = /^(normalize|get|handle|set|resolve|classify|evaluate|format|retry|launch|open|broadcast|summarize|update|toggle|clear|signal|build|record|_allo)/;
  const props = {};
  names.forEach(n => { props[n] = VERB.test(n) ? () => [] : undefined; });
  return Object.assign(props, {
    t: () => null,
    history: [],
    sessionData: { roster: {}, groups: {} },
    rosterEntries: {},
    activeSignals: [],
    activeSessionCode: 'ABCDE',
    activeSessionAppId: 'app-1',
    _alloMbBridgeActive: () => false,
    _alloStudentSafeResources: h => h || [],
    getFilteredHistory: () => [],
    dockCardStyle: {},
    dockGroupLabel: {},
    dockNow: Date.now(),
    recentHavenRecognition: [],
    liveOrganizerSummary: { total: 0 },
    retryableLiveOrganizerUids: [],
    CLASS_GOAL_TEMPLATES: [{ id: 'transition_smooth', label: 'Smooth transition' }],
    ALLOHAVEN_CLASSROOM_REWARD_REASONS: [{ id: 'effort', label: 'Effort' }],
    ALLOHAVEN_RECOGNITION_CAPS: [3, 5],
    TEACHER_ONLY_TYPES: new Set(),
    liveActivitySnapshots: {},
    livePresenterCuesByResourceId: {},
    checklistMarks: {},
    havenRecognitionConfig: { enabled: true, perStudentTokenCap: 5 },
    havenRewardAmount: 1,
    havenRewardDraftsRef: { current: {} },
    getAlloHavenSessionRecognitionTokens: () => 0,
    resolveLiveStudentResourceTarget: () => ({}),
    classifyLiveRosterPresence: ({ entry }) => ({ status: entry?.presence || 'connected' }),
    resolveWordSoundsAudioDeliveryState: () => ({ status: 'ok', needsAttention: false }),
    normalizeLiveOrganizerProgress: () => null,
    normalizeClassGoals: raw => (Array.isArray(raw) ? raw : []),
    resolveClassGoalTeamUids: (_goal, roster) => Object.keys(roster || {}),
    evaluateClassGoalProgress: () => null,
    ...extra,
  });
}

describe('Round 20 — Live Session Lifecycle Accessibility', () => {
  it('SessionModal layers Escape for troubleshooting details and Projection Mode before closing', async () => {
    window._isCanvasEnv = true;
    window.__alloBuildShareUrl = () => 'https://alloflow.example/join?allo_join=ABCDE';

    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    const onClose = vi.fn();

    function CanvasHarness() {
      const [open, setOpen] = React.useState(true);
      return open ? React.createElement(SessionModal, {
        activeSessionAppId: 'host-app',
        activeSessionCode: 'ABCDE',
        addToast: vi.fn(),
        appId: 'teacher-device',
        copyToClipboard: vi.fn(),
        handleSetShowGroupModalToTrue: vi.fn(),
        handleSetShowSessionModalToFalse: () => { onClose(); setOpen(false); },
        sessionData: { mode: 'sync', joinUrls: [] },
        t: (k) => k,
        toggleSessionMode: vi.fn(),
      }) : null;
    }

    await act(async () => {
      root.render(React.createElement(CanvasHarness));
      await Promise.resolve();
    });

    const details = host.querySelector('[data-session-connection-help="true"]');
    expect(details).toBeTruthy();
    const summary = details.querySelector(':scope > summary');
    expect(summary.className).toContain('min-h-11');
    const switchBtn = host.querySelector('button[role="switch"]');
    expect(switchBtn.className).toContain('min-h-11');

    // Open troubleshooting <details> and press Escape -> collapses <details>, keeps modal open
    details.open = true;
    summary.focus();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(summary);
    expect(onClose).not.toHaveBeenCalled();

    // Unmount Canvas harness and verify Projection Mode Escape layering
    await act(async () => { root.unmount(); });
    window._isCanvasEnv = false;
    window.__alloFocusTrapStack = [];
    root = ReactDOMClient.createRoot(host);

    const onCloseProj = vi.fn();
    function ProjectionHarness() {
      const [open, setOpen] = React.useState(true);
      return open ? React.createElement(SessionModal, {
        activeSessionAppId: 'host-app',
        activeSessionCode: 'ABCDE',
        addToast: vi.fn(),
        appId: 'teacher-device',
        copyToClipboard: vi.fn(),
        handleSetShowGroupModalToTrue: vi.fn(),
        handleSetShowSessionModalToFalse: () => { onCloseProj(); setOpen(false); },
        sessionData: { mode: 'sync', joinUrls: [] },
        t: (k) => k,
        toggleSessionMode: vi.fn(),
      }) : null;
    }

    await act(async () => {
      root.render(React.createElement(ProjectionHarness));
      await Promise.resolve();
    });

    const projToggle = host.querySelector('[data-session-projection-toggle="true"]');
    expect(projToggle).toBeTruthy();
    expect(projToggle.getAttribute('aria-pressed')).toBe('false');
    await act(async () => { projToggle.click(); });
    expect(projToggle.getAttribute('aria-pressed')).toBe('true');

    // First Escape exits Projection Mode without closing the modal
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(projToggle.getAttribute('aria-pressed')).toBe('false');
    expect(document.activeElement).toBe(projToggle);
    expect(onCloseProj).not.toHaveBeenCalled();

    // Second Escape closes the modal
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await Promise.resolve();
    });
    expect(onCloseProj).toHaveBeenCalledOnce();
    expect(host.querySelector('[role="dialog"]')).toBeNull();
  });

  it('LiveSessionDockView supports layered Escape, RTL chip arrows, search-to-roster ArrowDown, and reset focus restore', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    const onCloseDock = vi.fn();
    const createdGroups = [];

    function DockHarness() {
      const [classGoalDraft, setClassGoalDraft] = React.useState(null);
      const [openChecklistGoalId, setOpenChecklistGoalId] = React.useState(null);
      const [checklistMarks, setChecklistMarks] = React.useState({});
      const [showHavenRewardAudit, setShowHavenRewardAudit] = React.useState(false);
      const [rosterKey, setRosterKey] = React.useState({
        groups: { g1: { name: 'Alpha' }, g2: { name: 'Beta' } },
        classGoals: [{
          id: 'goal-1',
          label: 'Complete check-in',
          mode: 'independent',
          team: 'class',
          tokens: 1,
          allowance: 0,
          active: true,
        }],
      });
      const dockRef = React.useRef(null);
      const rosterEntries = {
        u1: { name: 'Azure Fox', groupId: 'g1', presence: 'connected' },
        u2: { name: 'Blue Heron', groupId: 'g2', presence: 'quiet' },
        u3: { name: 'Coral Finch', groupId: 'g1', presence: 'connected' },
        u4: { name: 'Dusk Otter', presence: 'connected' },
      };
      return React.createElement(LiveSessionDockView, makeDockBaseProps({
        liveDockPanelRef: dockRef,
        sessionData: {
          mode: 'sync',
          roster: rosterEntries,
          groups: { g1: { name: 'Alpha' }, g2: { name: 'Beta' } },
        },
        rosterEntries,
        rosterKey,
        setRosterKey,
        classGoalDraft,
        setClassGoalDraft,
        openChecklistGoalId,
        setOpenChecklistGoalId,
        checklistMarks,
        setChecklistMarks,
        showHavenRewardAudit,
        setShowHavenRewardAudit,
        recentHavenRecognition: [{ id: 'ev1', studentName: 'Azure Fox', reasonLabel: 'Effort', amount: 1, at: Date.now() }],
        liveOrganizer: { resourceId: 'res-1', structureType: 'Venn', type: 'venn' },
        liveOrganizerSummary: { total: 2, complete: 1, working: 1 },
        interactiveOrganizerSync: { status: 'idle', error: '' },
        broadcastInteractiveOrganizer: vi.fn(),
        handleCreateGroup: (name) => createdGroups.push(name),
        setShowLiveDock: onCloseDock,
      }));
    }

    await act(async () => {
      root.render(React.createElement(DockHarness));
      await Promise.resolve();
    });

    // 1. Quick group input: Escape clears text without closing dock; clicking Add restores focus to input
    const quickInput = host.querySelector('[data-live-dock-quick-group-input="true"]');
    const quickAdd = host.querySelector('[data-live-dock-quick-group-add="true"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => {
      setter.call(quickInput, 'Gamma');
      quickInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    quickInput.focus();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(quickInput.value).toBe('');
    expect(onCloseDock).not.toHaveBeenCalled();

    await act(async () => {
      setter.call(quickInput, 'Gamma');
      quickInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    quickAdd.focus();
    await act(async () => {
      quickAdd.click();
      await Promise.resolve();
    });
    expect(createdGroups).toEqual(['Gamma']);
    expect(document.activeElement).toBe(quickInput);

    // 2. Armed Stop Organizer button: Escape disarms without closing dock
    const stopBtn = host.querySelector('[data-live-dock-stop-organizer="true"]');
    await act(async () => { stopBtn.click(); });
    expect(stopBtn.textContent).toContain('Confirm stop');
    stopBtn.focus();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(stopBtn.textContent).toContain('Stop for students');
    expect(onCloseDock).not.toHaveBeenCalled();

    // 3. Class Goal draft form: Escape cancels draft and restores focus to Add Class Goal button
    const addGoalBtn = host.querySelector('[data-live-dock-add-class-goal="true"]');
    await act(async () => { addGoalBtn.click(); });
    const draftBox = host.querySelector('[data-live-dock-class-goal-draft="true"]');
    expect(draftBox).toBeTruthy();
    const draftInput = draftBox.querySelector('input[type="text"]');
    draftInput.focus();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await Promise.resolve();
    });
    expect(host.querySelector('[data-live-dock-class-goal-draft="true"]')).toBeNull();
    expect(document.activeElement).toBe(host.querySelector('[data-live-dock-add-class-goal="true"]'));
    expect(onCloseDock).not.toHaveBeenCalled();

    // 4. Independent goal checklist: RTL arrow nav + Escape closes checklist & restores focus to toggle
    document.documentElement.dir = 'rtl';
    const checklistToggle = host.querySelector('[data-live-dock-goal-checklist-toggle="goal-1"]');
    await act(async () => { checklistToggle.click(); });
    const checkItems = Array.from(host.querySelectorAll('[data-live-dock-goal-checklist-items="true"] button[role="checkbox"]'));
    expect(checkItems.length).toBe(4);
    checkItems[0].focus();
    await act(async () => {
      checkItems[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(document.activeElement).toBe(checkItems[1]);
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await Promise.resolve();
    });
    expect(host.querySelector('[data-live-dock-goal-checklist="goal-1"]')).toBeNull();
    expect(document.activeElement).toBe(host.querySelector('[data-live-dock-goal-checklist-toggle="goal-1"]'));
    expect(onCloseDock).not.toHaveBeenCalled();

    // 5. RTL group chip arrows
    const groupChips = Array.from(host.querySelectorAll('[data-live-dock-group-chips="true"] button'));
    expect(groupChips.length).toBeGreaterThanOrEqual(3);
    groupChips[0].focus();
    await act(async () => {
      groupChips[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(document.activeElement).toBe(groupChips[1]);
    await act(async () => {
      groupChips[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    });
    expect(document.activeElement).toBe(groupChips[groupChips.length - 1]);
    document.documentElement.removeAttribute('dir');

    // 6. Roster search ArrowDown jumps into roster list; empty-state reset restores focus to search
    const searchInput = host.querySelector('[data-live-dock-roster-search="true"]');
    expect(searchInput).toBeTruthy();
    searchInput.focus();
    await act(async () => {
      searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    const firstListControl = host.querySelector('[data-live-dock-roster-list="true"] button:not([disabled]), [data-live-dock-roster-list="true"] select:not([disabled])');
    expect(document.activeElement).toBe(firstListControl);

    await act(async () => {
      setter.call(searchInput, 'NO_SUCH_STUDENT');
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const resetBtn = host.querySelector('[data-live-dock-roster-reset="true"]');
    expect(resetBtn).toBeTruthy();
    resetBtn.focus();
    await act(async () => {
      resetBtn.click();
      await Promise.resolve();
    });
    expect(document.activeElement).toBe(host.querySelector('[data-live-dock-roster-search="true"]'));

    // 7. Plain Escape now closes the dock cleanly
    host.querySelector('[data-live-session-dock="true"]').focus();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onCloseDock).toHaveBeenCalledWith(false);
  });

  it('EndSessionPreview layers Escape on open details (blocking host trap), supports RTL note-chip arrows, and inserts starters at caret', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    const onKeepOpen = vi.fn();
    const hostTrapEscape = vi.fn();

    function PreviewHarness() {
      const [note, setNote] = React.useState('Hello world');
      const dialogRef = React.useRef(null);
      React.useEffect(() => {
        const onDocKey = (e) => { if (e.key === 'Escape') hostTrapEscape(); };
        document.addEventListener('keydown', onDocKey);
        return () => document.removeEventListener('keydown', onDocKey);
      }, []);
      return React.createElement(EndSessionPreview, {
        dialogRef,
        note,
        onNoteChange: setNote,
        onKeepOpen,
        onComplete: vi.fn(),
        canSaveSummary: true,
        copyToClipboard: vi.fn(),
        getConnectedCount: () => 2,
        preview: {
          summary: {
            participants: { 'Azure Fox': {} },
            absentCodenames: [],
            unmatchedCodenames: [],
            insightBrief: {
              activityCount: 1,
              submissions: 1,
              revisions: 0,
              followUpCodenames: ['Azure Fox'],
              byKind: [],
              evidenceCohorts: [{
                code: 'support',
                label: 'Support',
                count: 1,
                intent: 'support',
                recommendedAction: 'Review fractions.',
                codenames: ['Azure Fox'],
              }],
              groups: [],
              nextMoves: [],
            },
          },
          busy: false,
          followUpBusy: '',
          followUpResourceId: 'r1',
          followUpResources: [{ id: 'r1', title: 'Fractions' }],
          followUpStatus: '',
          deliveryGuard: false,
          deliverySummary: null,
        },
      });
    }

    await act(async () => {
      root.render(React.createElement(PreviewHarness));
    });
    await act(async () => {
      await new Promise(resolveTimer => setTimeout(resolveTimer, 10));
    });

    // 1. Layered Escape on <details> collapses it, focuses <summary>, and stops host trap
    const detailsList = Array.from(host.querySelectorAll('details'));
    expect(detailsList.length).toBeGreaterThanOrEqual(2);
    const savedDetails = detailsList[detailsList.length - 1];
    const savedSummary = savedDetails.querySelector(':scope > summary');
    savedDetails.open = true;
    savedSummary.focus();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(savedDetails.open).toBe(false);
    expect(document.activeElement).toBe(savedSummary);
    expect(onKeepOpen).not.toHaveBeenCalled();
    expect(hostTrapEscape).not.toHaveBeenCalled();

    // 2. RTL arrow nav on note starter chips
    document.documentElement.dir = 'rtl';
    const chips = Array.from(host.querySelectorAll('[data-end-session-note-chips="true"] button'));
    expect(chips.length).toBe(3);
    chips[0].focus();
    await act(async () => {
      chips[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(document.activeElement).toBe(chips[1]);
    await act(async () => {
      chips[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    });
    expect(document.activeElement).toBe(chips[0]);
    document.documentElement.removeAttribute('dir');

    // 3. Caret/selection-aware starter insertion into #end-session-note
    const noteBox = host.querySelector('#end-session-note');
    noteBox.focus();
    noteBox.setSelectionRange(6, 11); // replaces "world"
    await act(async () => {
      noteBox.dispatchEvent(new Event('select', { bubbles: true }));
    });
    await act(async () => {
      chips[0].click();
      await Promise.resolve();
    });
    expect(noteBox.value).toBe('Hello Plan small-group follow-up for: ');
    expect(document.activeElement).toBe(noteBox);
    expect(noteBox.selectionStart).toBe(noteBox.value.length);

    // 4. Plain Escape now triggers onKeepOpen
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onKeepOpen).toHaveBeenCalledOnce();
  });
});
