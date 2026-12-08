// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MODULES_DIR = path.resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let LS;
let Dock;
let host;
let root;

const ORIGINAL_SAFETY = typeof window !== 'undefined' ? window.SafetyContentChecker : undefined;

function createSimulatedNetwork() {
  const sockets = new Map();
  let nextPeerSeq = 1;
  const peerPairs = [];

  class FakeWebSocket {
    constructor(url) {
      this.url = url;
      this.readyState = 1;
      const u = new URL(url);
      this.role = u.searchParams.get('role');
      this.peerId = this.role === 'teacher' ? 'teacher' : `p_0000000${nextPeerSeq++}`;
      sockets.set(this.peerId, this);
      queueMicrotask(() => {
        this.onmessage?.({
          data: JSON.stringify({
            type: 'welcome',
            role: this.role,
            peerId: this.peerId,
            hostToken: 'hosttok_groups_ws',
            expiresAt: Date.now() + 3600_000,
          }),
        });
        if (this.role === 'student') {
          sockets.get('teacher')?.onmessage?.({
            data: JSON.stringify({ type: 'peer-joined', peerId: this.peerId }),
          });
        }
      });
    }
    send(raw) {
      const msg = JSON.parse(String(raw));
      if (this.role === 'teacher' && msg.to) {
        const target = sockets.get(msg.to);
        if (target) queueMicrotask(() => target.onmessage?.({ data: JSON.stringify({ ...msg, from: 'teacher' }) }));
      } else if (this.role === 'student') {
        const teacher = sockets.get('teacher');
        if (teacher) queueMicrotask(() => teacher.onmessage?.({ data: JSON.stringify({ ...msg, from: this.peerId }) }));
      }
    }
    close() {
      this.readyState = 3;
    }
  }

  function makeChannelPair() {
    const a = {
      readyState: 'open',
      bufferedAmount: 0,
      onopen: null,
      onmessage: null,
      onclose: null,
      send(d) { queueMicrotask(() => b.onmessage?.({ data: d })); },
      close() { this.readyState = 'closed'; b.readyState = 'closed'; b.onclose?.(); },
    };
    const b = {
      readyState: 'open',
      bufferedAmount: 0,
      onopen: null,
      onmessage: null,
      onclose: null,
      send(d) { queueMicrotask(() => a.onmessage?.({ data: d })); },
      close() { this.readyState = 'closed'; a.readyState = 'closed'; a.onclose?.(); },
    };
    return [a, b];
  }

  class FakeRTCPeerConnection {
    constructor() {
      this.iceConnectionState = 'connected';
      this._dc = null;
      this._remoteDc = null;
      peerPairs.push(this);
    }
    createDataChannel() {
      const [teacherDc, studentDc] = makeChannelPair();
      this._dc = teacherDc;
      this._remoteDc = studentDc;
      return teacherDc;
    }
    async createOffer() { return { type: 'offer', sdp: `v=0\r\no=teacher ${peerPairs.length} 1 IN IP4 127.0.0.1\r\n` }; }
    async createAnswer() { return { type: 'answer', sdp: 'v=0\r\no=student 1 1 IN IP4 127.0.0.1\r\n' }; }
    async setLocalDescription(d) { this.localDescription = d; }
    async setRemoteDescription(d) {
      this.remoteDescription = d;
      if (d.type === 'offer') {
        const teacherPc = peerPairs.find(p => p._remoteDc && !p._linked);
        if (teacherPc) {
          teacherPc._linked = true;
          queueMicrotask(() => {
            this.ondatachannel?.({ channel: teacherPc._remoteDc });
            teacherPc._dc.onopen?.();
            teacherPc._remoteDc.onopen?.();
          });
        }
      }
    }
    async addIceCandidate() {}
    async getStats() {
      return new Map([
        ['cp1', { id: 'cp1', type: 'candidate-pair', nominated: true, state: 'succeeded', localCandidateId: 'lc1', remoteCandidateId: 'rc1' }],
        ['lc1', { id: 'lc1', type: 'local-candidate', candidateType: 'host' }],
        ['rc1', { id: 'rc1', type: 'remote-candidate', candidateType: 'host' }],
      ]);
    }
    close() { this.iceConnectionState = 'closed'; }
  }

  return { FakeWebSocket, FakeRTCPeerConnection };
}

async function flushTicks(n = 12) {
  for (let i = 0; i < n; i += 1) {
    await new Promise(r => setTimeout(r, 4));
  }
}

function makeDockProps(extra = {}) {
  const base = {
    t: () => null,
    history: [],
    sessionData: { roster: {}, groups: {} },
    rosterEntries: {},
    activeSignals: [],
    activeSessionCode: 'ABCDE',
    activeSessionAppId: 'app',
    _alloMbBridgeActive: () => false,
    _alloStudentSafeResources: (h) => h || [],
    liveDockPanelRef: React.createRef(),
    getFilteredHistory: () => [],
    dockCardStyle: {},
    dockGroupLabel: {},
    dockNow: Date.now(),
    recentHavenRecognition: [],
    liveOrganizerSummary: null,
    retryableLiveOrganizerUids: [],
    CLASS_GOAL_TEMPLATES: [],
    ALLOHAVEN_CLASSROOM_REWARD_REASONS: [],
    ALLOHAVEN_RECOGNITION_CAPS: [],
    TEACHER_ONLY_TYPES: new Set(),
    liveActivitySnapshots: {},
    livePresenterCuesByResourceId: {},
    checklistMarks: {},
    havenRecognitionConfig: {},
    havenRewardDraftsRef: { current: {} },
    getDefaultTitle: (type) => type || 'Lesson',
    ...extra,
  };
  const VERB = /^(normalize|get|handle|set|resolve|classify|evaluate|format|retry|launch|open|broadcast|summarize|update|toggle|clear|signal|build|record|_allo)/;
  const src = fs.readFileSync(path.join(ROOT, 'view_live_session_dock_source.jsx'), 'utf8');
  const names = (/const \{([^}]*)\} = props;/.exec(src) || [, ''])[1].split(',').map((n) => n.trim()).filter(Boolean);
  const props = {};
  names.forEach((n) => {
    if (!(n in base)) props[n] = VERB.test(n) ? () => [] : undefined;
  });
  return Object.assign(props, base);
}

beforeAll(() => {
  React = require(path.resolve(MODULES_DIR, 'react'));
  ReactDOMClient = require(path.resolve(MODULES_DIR, 'react-dom/client'));
  ({ act } = require(path.resolve(MODULES_DIR, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('live_share_module.js');
  loadAlloModule('view_live_session_dock_module.js');
  LS = window.AlloModules?.LiveShareView;
  Dock = window.AlloModules?.LiveSessionDockView;
  if (!LS || !Dock) throw new Error('Expected LiveShareView and LiveSessionDockView modules to load');
});

beforeEach(() => {
  localStorage.clear();
  window.SafetyContentChecker = ORIGINAL_SAFETY;
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  host?.remove();
  host = null;
  window.SafetyContentChecker = ORIGINAL_SAFETY;
});

describe('P2P Live Share — Groups, Group-Targeted Delivery & Real-Time Collaborative Group Workspaces', () => {
  it('creates/assigns groups, isolates group-targeted resource delivery, and restores group + resource + workspace on reconnect', async () => {
    const net = createSimulatedNetwork();
    const hub = LS.createLiveShareTeacherHub({
      code: 'GRP01',
      secret: 'GroupSecretKey_1234567890abcdef',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      persistSession: false,
      registerGlobalAdapter: false,
    });
    await hub.start();

    const receivedA = [];
    const receivedB = [];
    const receivedC = [];

    const sA = LS.createLiveShareStudentClient({
      code: 'GRP01',
      secret: 'GroupSecretKey_1234567890abcdef',
      codename: 'Brave Heron',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
      onResource: (item) => receivedA.push(item),
    });
    const sB = LS.createLiveShareStudentClient({
      code: 'GRP01',
      secret: 'GroupSecretKey_1234567890abcdef',
      codename: 'Calm Otter',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
      onResource: (item) => receivedB.push(item),
    });
    const sC = LS.createLiveShareStudentClient({
      code: 'GRP01',
      secret: 'GroupSecretKey_1234567890abcdef',
      codename: 'Swift Falcon',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
      onResource: (item) => receivedC.push(item),
    });

    sA.connect();
    sB.connect();
    sC.connect();
    await flushTicks(20);

    const peers = hub.getSnapshot().peers;
    expect(peers.length).toBe(3);

    const g1 = hub.createGroup('Reading Group A');
    const g2 = hub.createGroup('Reading Group B');
    const pA = peers.find(p => p.codename === 'Brave Heron');
    const pB = peers.find(p => p.codename === 'Calm Otter');
    const pC = peers.find(p => p.codename === 'Swift Falcon');

    hub.assignPeerToGroup(pA.peerId, g1.id);
    hub.assignPeerToGroup(pB.peerId, g1.id);
    hub.assignPeerToGroup(pC.peerId, g2.id);
    await flushTicks(15);

    expect(sA.getSnapshot().groupName).toBe('Reading Group A');
    expect(sB.getSnapshot().groupName).toBe('Reading Group A');
    expect(sC.getSnapshot().groupName).toBe('Reading Group B');
    expect(sA.getSnapshot().groupMembers).toEqual(expect.arrayContaining(['Brave Heron', 'Calm Otter']));

    // Push differentiated resource ONLY to Reading Group A
    const resA = { id: 'res-group-a', type: 'reading', title: 'Scaffolded Passage A', content: 'Scaffolded text' };
    const pushRes = await hub.pushResourceToGroup(g1.id, resA, { open: true });
    await flushTicks(20);

    expect(pushRes.delivered).toBe(2);
    expect(receivedA.map(r => r.id)).toContain('res-group-a');
    expect(receivedB.map(r => r.id)).toContain('res-group-a');
    // Strict zero cross-group leakage: Group B must NOT receive Group A's differentiated resource!
    expect(receivedC.map(r => r.id)).not.toContain('res-group-a');
    expect(hub.getSnapshot().sentResourceIds).not.toContain('res-group-a');

    // Open collaborative workspace & verify reconnect restores group + group resource + active workspace
    hub.openGroupWorkspace({ prompt: 'Compare two habitats with evidence' });
    await flushTicks(15);

    sA.disconnect();
    await flushTicks(10);
    const receivedAReconnect = [];
    const sA2 = LS.createLiveShareStudentClient({
      code: 'GRP01',
      secret: 'GroupSecretKey_1234567890abcdef',
      codename: 'Brave Heron',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
      onResource: (item) => receivedAReconnect.push(item),
    });
    sA2.connect();
    await flushTicks(25);

    expect(sA2.getSnapshot().groupName).toBe('Reading Group A');
    expect(sA2.getSnapshot().groupWorkspace?.prompt).toBe('Compare two habitats with evidence');
    expect(receivedAReconnect.map(r => r.id)).toContain('res-group-a');

    sA2.disconnect();
    sB.disconnect();
    sC.disconnect();
    hub.endSession();
  });

  it('syncs collaborative cards/votes/drafts in real time within a group, enforces cross-group isolation, lock, safety quarantine, and CSV export', async () => {
    window.SafetyContentChecker = {
      check: (text) => (/\b(hurt myself|kill myself)\b/i.test(String(text || ''))
        ? [{ category: 'self_harm', severity: 'critical', match: 'hurt myself' }]
        : []),
    };

    const safetyAlerts = [];
    const net = createSimulatedNetwork();
    const hub = LS.createLiveShareTeacherHub({
      code: 'WS002',
      secret: 'WorkspaceSecret_1234567890abcdef',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      persistSession: false,
      registerGlobalAdapter: false,
      onSafetyFlag: (alert) => safetyAlerts.push(alert),
    });
    await hub.start();

    const s1 = LS.createLiveShareStudentClient({
      code: 'WS002',
      secret: 'WorkspaceSecret_1234567890abcdef',
      codename: 'Blue Fox',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });
    const s2 = LS.createLiveShareStudentClient({
      code: 'WS002',
      secret: 'WorkspaceSecret_1234567890abcdef',
      codename: 'Gold Owl',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });
    const s3 = LS.createLiveShareStudentClient({
      code: 'WS002',
      secret: 'WorkspaceSecret_1234567890abcdef',
      codename: 'Mint Bear',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });

    s1.connect();
    s2.connect();
    s3.connect();
    await flushTicks(20);

    // Auto-split 3 students into 2 groups -> [Blue Fox, Mint Bear] in Group 1 or similar; assign explicitly for determinism
    const gA = hub.createGroup('Team River');
    const gB = hub.createGroup('Team Mountain');
    const peerList = hub.getSnapshot().peers;
    hub.assignPeerToGroup(peerList.find(p => p.codename === 'Blue Fox').peerId, gA.id);
    hub.assignPeerToGroup(peerList.find(p => p.codename === 'Gold Owl').peerId, gA.id);
    hub.assignPeerToGroup(peerList.find(p => p.codename === 'Mint Bear').peerId, gB.id);
    await flushTicks(12);

    hub.openGroupWorkspace({ prompt: 'Draft your group claim with evidence' });
    await flushTicks(15);

    // Blue Fox adds a card -> Gold Owl receives it in real time; Mint Bear (Team Mountain) sees ZERO cards!
    s1.addWorkspaceCard('Evidence', 'Paragraph 2 shows wetlands filter runoff.');
    await flushTicks(15);

    const ws1 = s1.getSnapshot().groupWorkspace;
    const ws2 = s2.getSnapshot().groupWorkspace;
    const ws3 = s3.getSnapshot().groupWorkspace;
    expect(ws1.cards).toHaveLength(1);
    expect(ws2.cards).toHaveLength(1);
    expect(ws2.cards[0].text).toBe('Paragraph 2 shows wetlands filter runoff.');
    expect(ws2.cards[0].author).toBe('Blue Fox');
    expect(ws3.cards).toHaveLength(0);

    // Gold Owl upvotes Blue Fox's card and updates shared draft
    s2.toggleWorkspaceCardVote(ws2.cards[0].id);
    s2.updateWorkspaceDraft('Wetlands protect rivers by filtering agricultural runoff.');
    await flushTicks(15);

    expect(s1.getSnapshot().groupWorkspace.cards[0].votes).toEqual(['Gold Owl']);
    expect(s1.getSnapshot().groupWorkspace.draft).toBe('Wetlands protect rivers by filtering agricultural runoff.');
    expect(s3.getSnapshot().groupWorkspace.draft).toBe('');

    // Gold Owl tries to delete Blue Fox's card -> rejected (students can only remove their own cards)
    s2.removeOwnWorkspaceCard(ws2.cards[0].id);
    await flushTicks(10);
    expect(s1.getSnapshot().groupWorkspace.cards).toHaveLength(1);

    // Safety quarantine: flagged crisis text is held privately for teacher & NEVER broadcast to teammates!
    s1.addWorkspaceCard('Ideas', 'I want to hurt myself');
    await flushTicks(15);
    expect(safetyAlerts.length).toBe(1);
    expect(safetyAlerts[0].source).toBe('live-share-group-workspace');
    // Teammates only see the 1 safe card (quarantined card hidden from peers)
    expect(s2.getSnapshot().groupWorkspace.cards).toHaveLength(1);
    // Teacher monitor sees the quarantined entry privately
    const teacherBoardA = hub.getSnapshot().activeGroupWorkspace.groups.find(b => b.groupId === gA.id);
    expect(teacherBoardA.cards.some(c => c.quarantined)).toBe(true);

    // Group submits shared response -> captured in teacher responses & CSV export!
    s1.submitGroupWorkspaceResponse();
    await flushTicks(15);
    expect(hub.getSnapshot().activeGroupWorkspace.submittedCount).toBe(1);
    const resp = hub.getResponses();
    expect(resp.length).toBe(1);
    expect(resp[0].codename).toContain('Team River');
    const csv = LS.formatLiveShareResponsesCsv(resp);
    expect(csv).toContain('Wetlands protect rivers');

    // Lock Team River -> further student writes ignored; Team Mountain stays unlocked!
    hub.setGroupWorkspaceLocked(true, gA.id);
    await flushTicks(12);
    expect(s1.getSnapshot().groupWorkspace.locked).toBe(true);
    expect(s3.getSnapshot().groupWorkspace.locked).toBe(false);
    s1.addWorkspaceCard('Ideas', 'Should be blocked while locked');
    s3.addWorkspaceCard('Ideas', 'Team Mountain still active');
    await flushTicks(15);
    expect(s2.getSnapshot().groupWorkspace.cards).toHaveLength(1);
    expect(s3.getSnapshot().groupWorkspace.cards).toHaveLength(1);

    // Teacher moderation: remove Team Mountain's card -> reflected on student client
    const cardBId = s3.getSnapshot().groupWorkspace.cards[0].id;
    hub.removeWorkspaceCard(gB.id, cardBId);
    await flushTicks(12);
    expect(s3.getSnapshot().groupWorkspace.cards).toHaveLength(0);

    // Close workspaces -> cleared on all student clients
    hub.closeGroupWorkspace();
    await flushTicks(12);
    expect(s1.getSnapshot().groupWorkspace).toBeNull();
    expect(s3.getSnapshot().groupWorkspace).toBeNull();

    s1.disconnect();
    s2.disconnect();
    s3.disconnect();
    hub.endSession();
  });

  it('renders P2P Groups bar, inline assignment dropdown, and Real-Time Group Workspaces in LiveSharePanel and LiveShareStudentJoin UIs', async () => {
    const net = createSimulatedNetwork();
    let createdHub = null;
    const activeLesson = { id: 'les-1', type: 'reading', title: 'Solar System Guide', content: 'Planets orbit the sun.' };

    await act(async () => {
      root.render(
        React.createElement(LS.LiveSharePanel, {
          activeResource: activeLesson,
          history: [activeLesson],
          onClose: () => {},
          createHub: (opts) => {
            createdHub = LS.createLiveShareTeacherHub({
              ...opts,
              matchmakerUrl: 'wss://signal.alloflow.dev/ws',
              WebSocketImpl: net.FakeWebSocket,
              RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
              persistSession: false,
              registerGlobalAdapter: false,
            });
            return createdHub;
          },
        })
      );
    });

    await act(async () => {
      host.querySelector('[data-live-share-start]').click();
      await flushTicks(12);
    });

    // Connect two simulated students
    const s1 = LS.createLiveShareStudentClient({
      code: createdHub.getSnapshot().code,
      secret: createdHub.getSnapshot().secret,
      codename: 'Red Panda',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });
    const s2 = LS.createLiveShareStudentClient({
      code: createdHub.getSnapshot().code,
      secret: createdHub.getSnapshot().secret,
      codename: 'Blue Whale',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });
    await act(async () => {
      s1.connect();
      s2.connect();
      await flushTicks(20);
    });

    // Groups box is immediately visible; Auto-split 2 splits the 2 students into Group 1 & Group 2
    expect(host.querySelector('[data-live-share-groups-box]')).toBeTruthy();
    await act(async () => {
      host.querySelector('[data-live-share-auto-split="2"]').click();
      await flushTicks(12);
    });

    const groups = createdHub.getSnapshot().groups;
    expect(groups.length).toBe(2);
    expect(host.querySelectorAll('[data-live-share-peer-group]').length).toBe(2);

    // Launch real-time group workspaces right from the UI
    await act(async () => {
      host.querySelector('[data-live-share-workspace-open]').click();
      await flushTicks(12);
    });
    expect(host.querySelector('[data-live-share-workspace-monitor]')).toBeTruthy();
    expect(host.querySelectorAll('[data-live-share-workspace-board]').length).toBe(2);

    s1.disconnect();
    s2.disconnect();
    createdHub.endSession();
  });
});

describe('LiveSessionDockView — Prominent Inline Groups Panel & P2P Bridge', () => {
  it('exposes quick group creation, group filter chips, 1-click Send to Group, inline student group selector, and P2P shortcut', async () => {
    const createdGroups = [];
    const assigned = [];
    const sentToGroup = [];
    let openedP2p = 0;

    const props = makeDockProps({
      generatedContent: { id: 'res-42', type: 'reading', title: 'Fractions Practice' },
      history: [{ id: 'res-42', type: 'reading', title: 'Fractions Practice' }],
      sessionData: {
        mode: 'async',
        groups: {
          g1: { name: 'Group A', resourceId: '' },
          g2: { name: 'Group B', resourceId: 'res-42' },
        },
        roster: {},
      },
      rosterEntries: {
        u1: { name: 'Blue Heron', groupId: 'g1', lastSeen: Date.now() },
        u2: { name: 'Gold Fox', groupId: 'g2', lastSeen: Date.now() },
        u3: { name: 'Calm Owl', lastSeen: Date.now() },
      },
      handleCreateGroup: (name) => createdGroups.push(name),
      handleAssignStudent: (uid, gid) => assigned.push([uid, gid]),
      handleSetGroupResource: (gid, rid) => sentToGroup.push([gid, rid]),
      onOpenLiveShare: () => { openedP2p += 1; },
      setShowLiveDock: () => {},
    });

    await act(async () => {
      root.render(React.createElement(Dock, props));
    });

    // Prominent Groups panel exists right inside the Live Session Dock
    expect(host.querySelector('[data-live-dock-groups-panel="true"]')).toBeTruthy();
    expect(host.querySelector('[data-live-dock-open-live-share="true"]')).toBeTruthy();

    // Quick-create a group inline
    const input = host.querySelector('[data-live-dock-quick-group-input="true"]');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(input, 'Extension Group');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      host.querySelector('[data-live-dock-quick-group-add="true"]').click();
    });
    expect(createdGroups).toEqual(['Extension Group']);

    // Filter roster to Group A and click Send current resource to Group A
    await act(async () => {
      host.querySelector('[data-live-dock-group-chip="g1"]').click();
    });
    expect(host.querySelectorAll('[data-live-dock-student-group]').length).toBe(1);
    expect(host.querySelector('[data-live-dock-student-group="u1"]')).toBeTruthy();
    expect(host.querySelector('[data-live-dock-student-group="u2"]')).toBeNull();

    await act(async () => {
      host.querySelector('[data-live-dock-send-group-current="g1"]').click();
    });
    expect(sentToGroup).toEqual([['g1', 'res-42']]);

    // Inline 1-click reassignment on a student row
    const sel = host.querySelector('[data-live-dock-student-group="u1"]');
    await act(async () => {
      sel.value = 'g2';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(assigned).toEqual([['u1', 'g2']]);

    // P2P bridge button opens P2P Live Share & Workspaces cleanly
    await act(async () => {
      host.querySelector('[data-live-dock-open-live-share="true"]').click();
    });
    expect(openedP2p).toBe(1);
  });
});

// 2026-12-07: a group workspace is attached to the resource the teacher has selected. The members'
// devices open that resource, each board names it, and the group's response is filed under it.
describe('Group workspace attached to a pushed resource', () => {
  const SECRET = 'GroupSecretKey_1234567890abcdef';
  const MM = 'wss://signal.alloflow.dev/ws';
  const GLOSSARY = { id: 'res-gloss', type: 'glossary', title: 'Glossary', body: 'Key terms.' };
  const EASIER = { id: 'res-easy', type: 'simplified', title: 'Easier Reading', body: 'Short text.' };

  async function room(names, hubExtra = {}) {
    const net = createSimulatedNetwork();
    const responses = [];
    const hub = LS.createLiveShareTeacherHub({
      code: 'GRP07', secret: SECRET, matchmakerUrl: MM,
      WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      persistSession: false, registerGlobalAdapter: false,
      onResponse: (entry) => responses.push(entry),
      ...hubExtra,
    });
    await hub.start();
    const students = {};
    for (const codename of names) {
      const got = [];
      let snap = null;
      const client = LS.createLiveShareStudentClient({
        code: 'GRP07', secret: SECRET, codename, matchmakerUrl: MM,
        WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
        signalReleaseMs: -1, registerGlobalAdapter: false,
        onResource: (item, flags) => got.push({ id: item.id, open: flags ? flags.open : undefined }),
        onStateChange: (s) => { snap = s; },
      });
      client.connect();
      students[codename] = { client, got, snap: () => snap };
    }
    await flushTicks(20);
    const peerId = (name) => hub.getSnapshot().peers.find((p) => p.codename === name).peerId;
    const done = () => { Object.values(students).forEach((s) => s.client.disconnect()); hub.endSession(); };
    return { hub, students, peerId, responses, done };
  }

  it('sends the resource to groups that do not hold it, opens it there, and names it on each board', async () => {
    const r = await room(['Brave Heron', 'Calm Otter', 'Swift Falcon']);
    const g1 = r.hub.createGroup('Group 1');
    const g2 = r.hub.createGroup('Group 2');
    r.hub.assignPeerToGroup(r.peerId('Brave Heron'), g1.id);
    r.hub.assignPeerToGroup(r.peerId('Calm Otter'), g2.id);
    await flushTicks(12);

    const snap = r.hub.openGroupWorkspace({ prompt: 'Find two key terms', item: GLOSSARY });
    await flushTicks(25);

    expect(snap.resourceId).toBe('res-gloss');
    for (const name of ['Brave Heron', 'Calm Otter']) {
      expect(r.students[name].got).toEqual([{ id: 'res-gloss', open: true }]);
      expect(r.students[name].snap().groupWorkspace.resourceId).toBe('res-gloss');
      expect(r.students[name].snap().groupWorkspace.resourceTitle).toBe('Glossary');
    }
    // A student in no group is not sent it and has no workspace.
    expect(r.students['Swift Falcon'].got).toEqual([]);
    expect(r.students['Swift Falcon'].snap().groupWorkspace).toBeFalsy();
    const boards = r.hub.getSnapshot().activeGroupWorkspace.groups;
    expect(boards.map((b) => b.resourceTitle)).toEqual(['Glossary', 'Glossary']);
    r.done();
  });

  it('does not send again a resource the class already holds', async () => {
    const r = await room(['Brave Heron', 'Calm Otter']);
    const g1 = r.hub.createGroup('Group 1');
    r.hub.assignPeerToGroup(r.peerId('Brave Heron'), g1.id);
    r.hub.assignPeerToGroup(r.peerId('Calm Otter'), g1.id);
    await r.hub.pushResource(GLOSSARY);
    await flushTicks(15);
    expect(r.students['Brave Heron'].got.length).toBe(1);

    r.hub.openGroupWorkspace({ prompt: 'Find two key terms', item: GLOSSARY });
    await flushTicks(25);

    expect(r.students['Brave Heron'].got.length).toBe(1);
    expect(r.students['Calm Otter'].got.length).toBe(1);
    expect(r.students['Brave Heron'].snap().groupWorkspace.resourceId).toBe('res-gloss');
    r.done();
  });

  it('does not attach, name or send a resource students may not see', async () => {
    const r = await room(['Brave Heron'], { getStudentSafeResources: (items) => items.filter((i) => i.type !== 'lesson-plan') });
    const g1 = r.hub.createGroup('Group 1');
    r.hub.assignPeerToGroup(r.peerId('Brave Heron'), g1.id);
    await flushTicks(12);

    const snap = r.hub.openGroupWorkspace({ prompt: 'Discuss', item: { id: 'lp-1', type: 'lesson-plan', title: 'Teacher Lesson Plan' }, resourceId: 'lp-1', resourceTitle: 'Teacher Lesson Plan' });
    await flushTicks(25);

    expect(snap.resourceId).toBe('');
    expect(snap.resourceTitle).toBe('');
    expect(r.students['Brave Heron'].got).toEqual([]);
    expect(r.students['Brave Heron'].snap().groupWorkspace.resourceId).toBe('');
    expect(JSON.stringify(r.students['Brave Heron'].snap().groupWorkspace)).not.toContain('Teacher Lesson Plan');
    r.done();
  });

  it('files the group response under the resource, and under the prompt when there is none', async () => {
    const r = await room(['Brave Heron']);
    const g1 = r.hub.createGroup('Group 1');
    r.hub.assignPeerToGroup(r.peerId('Brave Heron'), g1.id);
    await flushTicks(12);

    r.hub.openGroupWorkspace({ prompt: 'Find two key terms', item: GLOSSARY });
    await flushTicks(25);
    r.students['Brave Heron'].client.updateWorkspaceDraft('Habitat and niche.');
    await flushTicks(10);
    r.students['Brave Heron'].client.submitGroupWorkspaceResponse();
    await flushTicks(12);

    expect(r.responses.length).toBe(1);
    expect(r.responses[0].resourceId).toBe('res-gloss');
    expect(r.responses[0].payload.prompt).toBe('Find two key terms');
    expect(r.responses[0].payload.resourceTitle).toBe('Glossary');
    expect(r.responses[0].payload.answer).toBe('Habitat and niche.');
    const csv = LS.formatLiveShareResponsesCsv(r.hub.getResponses());
    expect(csv).toContain('res-gloss');

    r.hub.closeGroupWorkspace();
    r.hub.openGroupWorkspace({ prompt: 'Free discussion' });
    await flushTicks(15);
    expect(r.students['Brave Heron'].snap().groupWorkspace.resourceId).toBe('');
    r.students['Brave Heron'].client.updateWorkspaceDraft('We talked.');
    await flushTicks(10);
    r.students['Brave Heron'].client.submitGroupWorkspaceResponse();
    await flushTicks(12);
    expect(r.responses[r.responses.length - 1].resourceId).toBe('group-workspace:Free discussion');
    r.done();
  });

  it('a resource sent to one group while workspaces are open becomes that group\'s resource only', async () => {
    const r = await room(['Brave Heron', 'Calm Otter']);
    const g1 = r.hub.createGroup('Group 1');
    const g2 = r.hub.createGroup('Group 2');
    r.hub.assignPeerToGroup(r.peerId('Brave Heron'), g1.id);
    r.hub.assignPeerToGroup(r.peerId('Calm Otter'), g2.id);
    await flushTicks(12);
    r.hub.openGroupWorkspace({ prompt: 'Find two key terms', item: GLOSSARY });
    await flushTicks(25);

    await r.hub.pushResourceToGroup(g2.id, EASIER);
    await flushTicks(20);

    expect(r.students['Calm Otter'].snap().groupWorkspace.resourceId).toBe('res-easy');
    expect(r.students['Calm Otter'].snap().groupWorkspace.resourceTitle).toBe('Easier Reading');
    expect(r.students['Brave Heron'].snap().groupWorkspace.resourceId).toBe('res-gloss');
    expect(r.students['Brave Heron'].got.map((x) => x.id)).toEqual(['res-gloss']);

    r.students['Calm Otter'].client.updateWorkspaceDraft('Our answer.');
    await flushTicks(10);
    r.students['Calm Otter'].client.submitGroupWorkspaceResponse();
    await flushTicks(12);
    expect(r.responses[0].resourceId).toBe('res-easy');
    r.done();
  });

  it('student screen: opens the attached resource once, names it, and the button swaps the workspace for the resource', async () => {
    let emitState = () => {};
    let pushToStudent = () => {};
    const opened = [];
    const base = { code: 'Z9K4M', codename: 'Swift Puffin', status: 'connected', transport: 'direct', handRaised: false, hasConnectedOnce: true, groupName: 'Group 1' };
    const workspace = (extra = {}) => ({ id: 'W1', prompt: 'Find two key terms', resourceId: 'res-gloss', resourceTitle: 'Glossary', columns: ['Ideas', 'Evidence'], groupName: 'Group 1', members: ['Swift Puffin'], locked: false, cards: [], draft: '', draftAuthor: '', submittedAt: 0, submittedBy: '', ...extra });

    await act(async () => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'Z9K4M', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: false },
        onResource: (item) => opened.push(item.id),
        createClient: (opts) => {
          emitState = opts.onStateChange;
          pushToStudent = opts.onResource;
          return { connect: () => emitState({ ...base }), getSnapshot: () => ({ ...base, status: 'connecting' }), disconnect: () => {}, setHandRaised: () => {}, addWorkspaceCard: () => {}, updateWorkspaceDraft: () => {}, submitGroupWorkspaceResponse: () => {} };
        },
      }));
    });
    await act(async () => { host.querySelector('[data-live-share-join-btn]').click(); await flushTicks(4); });
    // The device holds two resources and is looking at the other one.
    await act(async () => {
      pushToStudent({ id: 'res-gloss', type: 'glossary', title: 'Glossary' }, { open: false, quiet: true });
      pushToStudent({ id: 'res-quiz', type: 'quiz', title: 'Quick Check' }, { open: true, quiet: false });
      await flushTicks(4);
    });
    opened.length = 0;

    await act(async () => { emitState({ ...base, groupWorkspace: workspace() }); await flushTicks(4); });
    expect(opened).toEqual(['res-gloss']);
    expect(host.querySelector('[data-live-share-student-workspace]')).toBeTruthy();
    const btn = host.querySelector('[data-live-share-student-workspace-resource="res-gloss"]');
    expect(btn).toBeTruthy();
    expect(btn.textContent).toContain('Glossary');
    expect(btn.textContent).toContain('View resource');

    // A teammate's draft arriving does not pull the student back to the resource.
    await act(async () => { emitState({ ...base, groupWorkspace: workspace({ draft: 'Habitat', draftAuthor: 'Calm Otter' }) }); await flushTicks(4); });
    expect(opened).toEqual(['res-gloss']);

    await act(async () => { host.querySelector('[data-live-share-student-workspace-resource="res-gloss"]').click(); await flushTicks(4); });
    expect(host.querySelector('[data-live-share-student-workspace]')).toBeNull();
    expect(opened).toEqual(['res-gloss', 'res-gloss']);
    // The way back is the workspace chip in the bar.
    expect(host.querySelector('[data-live-share-student-workspace-toggle]')).toBeTruthy();

    // A resource this device does not hold is named but is not a button, and nothing is opened.
    await act(async () => { emitState({ ...base, groupWorkspace: workspace({ id: 'W2', resourceId: 'res-missing', resourceTitle: 'Not Sent Yet' }) }); await flushTicks(4); });
    expect(opened).toEqual(['res-gloss', 'res-gloss']);
    expect(host.querySelector('[data-live-share-student-workspace-resource]')).toBeNull();
    expect(host.querySelector('[data-live-share-student-workspace-resource-pending]').textContent).toContain('Not Sent Yet');

    // The open workspace is capped to the screen so its Submit button stays reachable on a phone.
    const css = Array.from(host.querySelectorAll('style')).map((el) => el.textContent).join('\n');
    expect(css).toMatch(/\[data-live-share-student-workspace\] \{[^}]*max-height: calc\(100dvh - 10rem\);[^}]*overflow-y: auto;/);
  });

  it('teacher panel: shows what the workspaces attach to, and each board names its resource', async () => {
    const net = createSimulatedNetwork();
    let createdHub = null;
    const lesson = { id: 'les-1', type: 'reading', title: 'Solar System Guide', content: 'Planets orbit the sun.' };
    await act(async () => {
      root.render(React.createElement(LS.LiveSharePanel, {
        activeResource: lesson,
        history: [lesson],
        onClose: () => {},
        createHub: (opts) => {
          createdHub = LS.createLiveShareTeacherHub({ ...opts, matchmakerUrl: MM, WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection, persistSession: false, registerGlobalAdapter: false });
          return createdHub;
        },
      }));
    });
    await act(async () => { host.querySelector('[data-live-share-start]').click(); await flushTicks(12); });
    const got = [];
    const s1 = LS.createLiveShareStudentClient({ code: createdHub.getSnapshot().code, secret: createdHub.getSnapshot().secret, codename: 'Red Panda', matchmakerUrl: MM, WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection, signalReleaseMs: -1, registerGlobalAdapter: false, onResource: (item, flags) => got.push({ id: item.id, open: flags ? flags.open : undefined }) });
    const s2 = LS.createLiveShareStudentClient({ code: createdHub.getSnapshot().code, secret: createdHub.getSnapshot().secret, codename: 'Blue Whale', matchmakerUrl: MM, WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection, signalReleaseMs: -1, registerGlobalAdapter: false });
    await act(async () => { s1.connect(); s2.connect(); await flushTicks(20); });
    await act(async () => { host.querySelector('[data-live-share-auto-split="2"]').click(); await flushTicks(12); });

    expect(host.querySelector('[data-live-share-workspace-attach]').textContent).toContain('Solar System Guide');
    await act(async () => { host.querySelector('[data-live-share-workspace-open]').click(); await flushTicks(25); });

    expect(createdHub.getSnapshot().activeGroupWorkspace.resourceId).toBe('les-1');
    const named = Array.from(host.querySelectorAll('[data-live-share-workspace-board-resource]')).map((el) => el.textContent);
    expect(named.length).toBe(createdHub.getSnapshot().groups.length);
    expect(named.every((text) => text.includes('Solar System Guide'))).toBe(true);
    expect(got).toEqual([{ id: 'les-1', open: true }]);
    s1.disconnect();
    s2.disconnect();
    createdHub.endSession();
  });
});
