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
let LiveLessonApi;
let host;
let root;

function createSimulatedNetwork(options = {}) {
  const sockets = new Map();
  let nextPeerSeq = 1;
  const peerPairs = [];
  const wireLogsByPeer = new Map(); // codename/peerId -> array of raw sent strings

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
            hostToken: 'hosttok_w10_groups',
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

  function makeChannelPair(pairIndex) {
    const t2sLog = [];
    const s2tLog = [];
    wireLogsByPeer.set(pairIndex, { t2s: t2sLog, s2t: s2tLog });
    const teacherDc = {
      readyState: 'open',
      bufferedAmount: 0,
      onopen: null,
      onmessage: null,
      onclose: null,
      send(d) {
        t2sLog.push(String(d));
        if (typeof options.onTeacherSend === 'function') options.onTeacherSend(pairIndex, String(d));
        queueMicrotask(() => studentDc.onmessage?.({ data: d }));
      },
      close() { this.readyState = 'closed'; studentDc.readyState = 'closed'; studentDc.onclose?.(); },
    };
    const studentDc = {
      readyState: 'open',
      bufferedAmount: 0,
      onopen: null,
      onmessage: null,
      onclose: null,
      send(d) {
        s2tLog.push(String(d));
        queueMicrotask(() => teacherDc.onmessage?.({ data: d }));
      },
      close() { this.readyState = 'closed'; teacherDc.readyState = 'closed'; teacherDc.onclose?.(); },
    };
    return [teacherDc, studentDc];
  }

  class FakeRTCPeerConnection {
    constructor() {
      this.iceConnectionState = 'connected';
      this._dc = null;
      this._remoteDc = null;
      this._pairIndex = peerPairs.length;
      peerPairs.push(this);
    }
    createDataChannel() {
      const [teacherDc, studentDc] = makeChannelPair(this._pairIndex);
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

  return { FakeWebSocket, FakeRTCPeerConnection, wireLogsByPeer };
}

async function flushTicks(n = 14) {
  for (let i = 0; i < n; i += 1) {
    await new Promise(r => setTimeout(r, 4));
  }
}

function setInputValue(el, value) {
  const proto = el.tagName === 'SELECT' ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
}

beforeAll(() => {
  React = require(path.resolve(MODULES_DIR, 'react'));
  ReactDOMClient = require(path.resolve(MODULES_DIR, 'react-dom/client'));
  ({ act } = require(path.resolve(MODULES_DIR, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('live_share_module.js');
  loadAlloModule('view_live_lesson_run_module.js');
  LS = window.AlloModules?.LiveShareView;
  LiveLessonApi = window.AlloModules?.LiveLessonRun;
  if (!LS || !LiveLessonApi) throw new Error('Expected LiveShareView and LiveLessonRun modules to load');
});

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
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
});

describe('Unified Recipient & Group Targeting Bar + Bulk Assignment (LiveSharePanel)', () => {
  it('supports whole class toggle, single-group auto-staging, multi-group union, individual student toggle (even at 1 student), and bulk assignment', async () => {
    const net = createSimulatedNetwork();
    let createdHub = null;
    const toasts = [];
    const lesson1 = { id: 'res-read-1', type: 'reading', title: 'Cell Structure Reading', content: 'Cells are basic units of life.' };
    const lesson2 = { id: 'res-hint-2', type: 'simplified', title: 'Cell Scaffold Hints', content: 'Look at the nucleus first.' };

    await act(async () => {
      root.render(
        React.createElement(LS.LiveSharePanel, {
          activeResource: lesson1,
          history: [lesson1, lesson2],
          onClose: () => {},
          addToast: (msg, kind) => toasts.push({ msg, kind }),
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

    const received = { A: [], B: [], C: [], D: [] };
    const makeStudent = (key, codename) => LS.createLiveShareStudentClient({
      code: createdHub.getSnapshot().code,
      secret: createdHub.getSnapshot().secret,
      codename,
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
      onResource: (item) => received[key].push(item.id),
    });

    // Connect 1 student first -> checkbox MUST already be available when verifiedCount === 1!
    const sA = makeStudent('A', 'Alpine Owl');
    await act(async () => {
      sA.connect();
      await flushTicks(18);
    });
    expect(host.querySelectorAll('[data-live-share-select-peer]').length).toBe(1);

    // Connect 3 more students (total 4)
    const sB = makeStudent('B', 'Bright Fox');
    const sC = makeStudent('C', 'Calm Heron');
    const sD = makeStudent('D', 'Swift Lynx');
    await act(async () => {
      sB.connect();
      sC.connect();
      sD.connect();
      await flushTicks(24);
    });

    const peers = createdHub.getSnapshot().peers;
    expect(peers).toHaveLength(4);
    const pA = peers.find(p => p.codename === 'Alpine Owl');
    const pB = peers.find(p => p.codename === 'Bright Fox');
    const pC = peers.find(p => p.codename === 'Calm Heron');
    const pD = peers.find(p => p.codename === 'Swift Lynx');

    // Whole class toggle starts active (aria-pressed="true") and CTA reflects count (4)
    const allBtn = host.querySelector('[data-live-share-target-all]');
    expect(allBtn.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-live-share-push]').textContent).toContain('Push to whole class (4)');

    // Clicking Whole class toggles ALL OFF -> CTA disabled & empty note shown
    await act(async () => { allBtn.click(); });
    expect(allBtn.getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-live-share-push]').disabled).toBe(true);
    expect(host.querySelector('[data-live-share-target-empty-note]')).toBeTruthy();

    // Clicking Whole class again checks all 4 students so 1 click unchecks 1 student ("Whole class minus 1")
    await act(async () => { allBtn.click(); });
    expect(allBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { host.querySelector(`[data-live-share-select-peer="${pD.peerId}"]`).click(); });
    expect(host.querySelector('[data-live-share-push]').textContent).toContain('Push to 3 of 4 students');

    // Reset selection cleanly via Clear selected
    await act(async () => { host.querySelector('[data-live-share-clear-selection]').click(); });
    expect(allBtn.getAttribute('aria-pressed')).toBe('true');

    // "New group from selected": check pA + pB, type "Reading Group A", click + Add group -> immediately assigns pA & pB!
    await act(async () => {
      host.querySelector(`[data-live-share-select-peer="${pA.peerId}"]`).click();
      host.querySelector(`[data-live-share-select-peer="${pB.peerId}"]`).click();
    });
    expect(host.querySelector('[data-live-share-new-group-from-selected]').checked).toBe(true);
    await act(async () => {
      setInputValue(host.querySelector('[data-live-share-group-name-input]'), 'Reading Group A');
    });
    await act(async () => {
      host.querySelector('[data-live-share-create-group]').click();
      await flushTicks(12);
    });
    const grpA = createdHub.getSnapshot().groups.find(g => g.name === 'Reading Group A');
    expect(grpA).toBeTruthy();
    expect(grpA.memberCount).toBe(2);
    expect(toasts.some(t => t.msg.includes('Reading Group A'))).toBe(true);

    // Create empty Group B (uncheck "Include selected" first)
    await act(async () => {
      host.querySelector('[data-live-share-new-group-from-selected]').click();
      setInputValue(host.querySelector('[data-live-share-group-name-input]'), 'Extension Group B');
    });
    await act(async () => {
      host.querySelector('[data-live-share-create-group]').click();
      await flushTicks(10);
    });
    const grpB = createdHub.getSnapshot().groups.find(g => g.name === 'Extension Group B');
    expect(grpB.memberCount).toBe(0);

    // Stage a push for EMPTY Group B via audience bar -> auto-stages via pushResourceToGroup!
    await act(async () => {
      host.querySelector('[data-live-share-clear-selection]').click();
    });
    await act(async () => {
      host.querySelector(`[data-live-share-target-group="${grpB.id}"]`).click();
    });
    expect(host.querySelector('[data-live-share-push]').textContent).toContain('Stage for Extension Group B (0)');
    await act(async () => {
      host.querySelector('[data-live-share-push]').click();
      await flushTicks(16);
    });
    expect(received.C).toEqual([]);

    // Bulk assign pC into Group B via dropdown + Apply button -> pC automatically receives staged lesson1!
    await act(async () => {
      host.querySelector('[data-live-share-group-filter="all"]').click();
      host.querySelector('[data-live-share-audience-reset]').click();
    });
    await act(async () => {
      host.querySelector(`[data-live-share-select-peer="${pC.peerId}"]`).click();
    });
    const bulkSelect = host.querySelector('[data-live-share-bulk-assign-select]');
    expect(bulkSelect).toBeTruthy();
    await act(async () => { setInputValue(bulkSelect, grpB.id); });
    await act(async () => {
      host.querySelector('[data-live-share-bulk-assign-btn]').click();
      await flushTicks(20);
    });
    expect(createdHub.getSnapshot().groups.find(g => g.id === grpB.id).memberCount).toBe(1);
    expect(received.C).toContain('res-read-1');
    expect(received.A).toEqual([]);
    expect(received.D).toEqual([]);

    // Multi-group union: target Group A + Group B together -> pushes to A, B, C ONLY (not unassigned D!)
    await act(async () => {
      host.querySelector('[data-live-share-clear-selection]').click();
      setInputValue(host.querySelector('[data-live-share-resource-select]'), 'res-hint-2');
    });
    await act(async () => {
      host.querySelector(`[data-live-share-target-group="${grpA.id}"]`).click();
    });
    expect(host.querySelector('[data-live-share-push]').textContent).toContain('Push to Reading Group A (2)');
    await act(async () => {
      host.querySelector(`[data-live-share-target-group="${grpB.id}"]`).click();
    });
    expect(host.querySelector('[data-live-share-push]').textContent).toContain('Push to 3 of 4 students');
    await act(async () => {
      host.querySelector('[data-live-share-push]').click();
      await flushTicks(24);
    });
    expect(received.A).toContain('res-hint-2');
    expect(received.B).toContain('res-hint-2');
    expect(received.C).toContain('res-hint-2');
    expect(received.D).not.toContain('res-hint-2');

    // Bulk Clear group removes pC from Group B
    await act(async () => {
      host.querySelector('[data-live-share-clear-selection]').click();
    });
    await act(async () => {
      host.querySelector(`[data-live-share-select-peer="${pC.peerId}"]`).click();
    });
    await act(async () => {
      host.querySelector('[data-live-share-bulk-clear-group]').click();
      await flushTicks(10);
    });
    expect(createdHub.getSnapshot().groups.find(g => g.id === grpB.id).memberCount).toBe(0);

    // Quick 1-click group pill (when <= 5 groups) AND viewing "Unassigned" surfaces bulk assign bar automatically!
    await act(async () => {
      host.querySelector('[data-live-share-clear-selection]').click();
    });
    await act(async () => {
      host.querySelector('[data-live-share-group-filter="unassigned"]').click();
    });
    expect(host.querySelector('[data-live-share-bulk-assign-bar]')).toBeTruthy();
    const quickPillB = host.querySelector(`[data-live-share-bulk-assign-pill="${grpB.id}"]`);
    expect(quickPillB).toBeTruthy();
    await act(async () => {
      quickPillB.click();
      await flushTicks(12);
    });
    // Both unassigned students (pC and pD) are assigned to Group B in 1 click!
    expect(createdHub.getSnapshot().groups.find(g => g.id === grpB.id).memberCount).toBe(2);

    await act(async () => {
      sA.disconnect();
      sB.disconnect();
      sC.disconnect();
      sD.disconnect();
      createdHub.endSession();
      await flushTicks(6);
    });
  });
});

describe('Private "Need more time" Pace Signal, Smart Exclusion Push/Focus & FERPA Isolation', () => {
  it('keeps pace signals strictly private between student and teacher, enables 1-click exclude/only-needing-time push & focus, and clears cleanly', async () => {
    const net = createSimulatedNetwork();
    let createdHub = null;
    const lesson1 = { id: 'res-step-1', type: 'reading', title: 'Step 1 Reading', content: 'Step 1 text' };
    const lesson2 = { id: 'res-step-2', type: 'reading', title: 'Step 2 Practice', content: 'Step 2 text' };
    const scaffold = { id: 'res-scaffold', type: 'simplified', title: 'Step 1 Hint Card', content: 'Extra scaffold' };

    await act(async () => {
      root.render(
        React.createElement(LS.LiveSharePanel, {
          activeResource: lesson1,
          history: [lesson1, lesson2, scaffold],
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

    const received = { A: [], B: [], C: [] };
    const focused = { A: [], B: [], C: [] };
    const makeStudent = (key, codename) => LS.createLiveShareStudentClient({
      code: createdHub.getSnapshot().code,
      secret: createdHub.getSnapshot().secret,
      codename,
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
      onResource: (item) => received[key].push(item.id),
      onFocusResource: (rid) => focused[key].push(rid),
    });

    const sA = makeStudent('A', 'Kind Otter');
    const sB = makeStudent('B', 'Bold Crane');
    const sC = makeStudent('C', 'Wise Panda');
    await act(async () => {
      sA.connect();
      sB.connect();
      sC.connect();
      await flushTicks(24);
    });

    // Push Step 1 to whole class first so Bring here becomes active
    await act(async () => {
      host.querySelector('[data-live-share-push]').click();
      await flushTicks(20);
    });
    expect(received.A).toEqual(['res-step-1']);
    expect(received.B).toEqual(['res-step-1']);
    expect(received.C).toEqual(['res-step-1']);

    // Snapshot wire traffic counts to classmates B & C BEFORE Student A toggles Need more time
    const peerIds = createdHub.getSnapshot().peers;
    const pA = peerIds.find(p => p.codename === 'Kind Otter');
    const logCountsBefore = new Map();
    for (const [idx, logs] of net.wireLogsByPeer.entries()) {
      logCountsBefore.set(idx, logs.t2s.length);
    }

    // Student A privately toggles "Need more time"
    await act(async () => {
      sA.setNeedsMoreTime(true);
      await flushTicks(14);
    });

    // Teacher sees peer.needsMoreTime === true, amber pill, and Smart Pace Chips!
    expect(createdHub.getSnapshot().peers.find(p => p.peerId === pA.peerId).needsMoreTime).toBe(true);
    expect(host.querySelector(`[data-live-share-peer-needs-time="${pA.peerId}"]`)).toBeTruthy();
    const exceptBtn = host.querySelector('[data-live-share-target-except-pace]');
    const onlyPaceBtn = host.querySelector('[data-live-share-target-only-pace]');
    expect(exceptBtn).toBeTruthy();
    expect(exceptBtn.textContent).toContain('Everyone except needing time (2)');
    expect(onlyPaceBtn.textContent).toContain('Only needing time (1)');

    // FERPA / Privacy check: ZERO teacher->student packets were sent to classmates when Student A signaled!
    for (const [idx, logs] of net.wireLogsByPeer.entries()) {
      expect(logs.t2s.length).toBe(logCountsBefore.get(idx));
    }
    expect(sB.getSnapshot().needsMoreTime).toBe(false);
    expect(sC.getSnapshot().needsMoreTime).toBe(false);

    // Teacher clicks "Everyone except needing time (2)" -> CTA reflects exclusion!
    await act(async () => {
      exceptBtn.click();
    });
    expect(exceptBtn.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-live-share-push]').textContent).toContain('Push to 2 of 3 students (excl. 1 needing time)');

    // "Bring 2 here" focuses ONLY B & C — NEVER yanks Student A!
    const focusBtn = host.querySelector('[data-live-share-focus-here]');
    expect(focusBtn.textContent).toContain('Bring 2 here');
    await act(async () => {
      focusBtn.click();
      await flushTicks(14);
    });
    expect(focused.A).toEqual([]);
    expect(focused.B).toEqual(['res-step-1']);
    expect(focused.C).toEqual(['res-step-1']);

    // Pushing Step 2 while "Everyone except needing time" is selected delivers ONLY to B & C!
    await act(async () => {
      setInputValue(host.querySelector('[data-live-share-resource-select]'), 'res-step-2');
    });
    await act(async () => {
      host.querySelector('[data-live-share-push]').click();
      await flushTicks(20);
    });
    expect(received.A).toEqual(['res-step-1']);
    expect(received.B).toContain('res-step-2');
    expect(received.C).toContain('res-step-2');

    // Teacher clicks "Only needing time (1)" and pushes Scaffold Hint Card -> ONLY Student A receives it!
    await act(async () => {
      host.querySelector('[data-live-share-target-only-pace]').click();
      setInputValue(host.querySelector('[data-live-share-resource-select]'), 'res-scaffold');
    });
    await act(async () => {
      host.querySelector('[data-live-share-push]').click();
      await flushTicks(20);
    });
    expect(received.A).toContain('res-scaffold');
    expect(received.B).not.toContain('res-scaffold');
    expect(received.C).not.toContain('res-scaffold');

    // Minimized dock displays pace badge AND honors active exclusion on Push page & Follow Teacher!
    await act(async () => {
      host.querySelector('[data-live-share-target-except-pace]').click();
      setInputValue(host.querySelector('[data-live-share-resource-select]'), 'res-step-2');
    });
    await act(async () => { host.querySelector('[data-live-share-minimize]').click(); });
    expect(host.querySelector('[data-live-share-dock-pace]').textContent).toContain('1 need time');
    const aCountBeforeDockPush = received.A.length;
    const bCountBeforeDockPush = received.B.length;
    const cCountBeforeDockPush = received.C.length;
    await act(async () => {
      host.querySelector('[data-live-share-dock-push]').click();
      await flushTicks(20);
    });
    // Dock Push MUST respect "Everyone except needing time" — never blasts Student A!
    expect(received.A.length).toBe(aCountBeforeDockPush);
    expect(received.B.length).toBe(bCountBeforeDockPush + 1);
    expect(received.C.length).toBe(cCountBeforeDockPush + 1);
    await act(async () => { host.querySelector('[data-live-share-dock-expand]').click(); });

    // Even if ready peers [B, C] happen to match Group B's exact membership, "Everyone except needing time" must NOT hijack into Group B!
    const grpA = createdHub.createGroup('Group A');
    const grpB = createdHub.createGroup('Group B');
    const pB = peerIds.find(p => p.codename === 'Bold Crane');
    const pC = peerIds.find(p => p.codename === 'Wise Panda');
    await act(async () => {
      createdHub.assignPeerToGroup(pA.peerId, grpA.id);
      createdHub.assignPeerToGroup(pB.peerId, grpB.id);
      createdHub.assignPeerToGroup(pC.peerId, grpB.id);
      await flushTicks(12);
    });
    await act(async () => {
      host.querySelector('[data-live-share-target-except-pace]').click();
    });
    const pushBtnAfterGroupMatch = host.querySelector('[data-live-share-push]');
    expect(pushBtnAfterGroupMatch.textContent).toContain('Push to 2 of 3 students (excl. 1 needing time)');
    expect(pushBtnAfterGroupMatch.getAttribute('data-live-share-push-group')).toBeNull();
    // Pushing under "Everyone except needing time" must NOT silently stage onto Group B!
    await act(async () => {
      pushBtnAfterGroupMatch.click();
      await flushTicks(16);
    });
    expect(createdHub.getSnapshot().groups.find(g => g.id === grpB.id).resourceId).toBe('');

    // Follow Teacher auto-focus on resource switch respects "Everyone except needing time" exclusion!
    await act(async () => {
      host.querySelector('[data-live-share-follow-teacher]').click();
      await flushTicks(8);
    });
    const focusedABeforeSwitch = focused.A.length;
    const focusedBBeforeSwitch = focused.B.length;
    const focusedCBeforeSwitch = focused.C.length;
    // Switch activeResource prop to already-sent lesson1 -> B & C focus, A stays undisturbed!
    await act(async () => {
      root.render(
        React.createElement(LS.LiveSharePanel, {
          activeResource: lesson2,
          history: [lesson1, lesson2, scaffold],
          onClose: () => {},
          createHub: () => createdHub,
        })
      );
      await flushTicks(6);
    });
    await act(async () => {
      root.render(
        React.createElement(LS.LiveSharePanel, {
          activeResource: lesson1,
          history: [lesson1, lesson2, scaffold],
          onClose: () => {},
          createHub: () => createdHub,
        })
      );
      await flushTicks(14);
    });
    expect(focused.A.length).toBe(focusedABeforeSwitch);
    expect(focused.B.length).toBeGreaterThan(focusedBBeforeSwitch);
    expect(focused.C.length).toBeGreaterThan(focusedCBeforeSwitch);
    await act(async () => {
      host.querySelector('[data-live-share-follow-teacher]').click();
      await flushTicks(6);
    });

    // Teacher clicks 1-click Clear on Student A's pace pill -> resets on both teacher & Student A!
    await act(async () => {
      host.querySelector(`[data-live-share-clear-pace="${pA.peerId}"]`).click();
      await flushTicks(14);
    });
    expect(createdHub.getSnapshot().peers.find(p => p.peerId === pA.peerId).needsMoreTime).toBe(false);
    expect(sA.getSnapshot().needsMoreTime).toBe(false);
    expect(host.querySelector('[data-live-share-target-except-pace]')).toBeNull();

    // Raised hands chip + Clear all pace signals
    await act(async () => {
      sB.setHandRaised(true);
      sA.setNeedsMoreTime(true);
      sC.setNeedsMoreTime(true);
      await flushTicks(14);
    });
    const handsChip = host.querySelector('[data-live-share-target-hands]');
    expect(handsChip).toBeTruthy();
    expect(handsChip.textContent).toContain('Only raised hands (1)');

    await act(async () => {
      host.querySelector('[data-live-share-clear-all-pace]').click();
      await flushTicks(14);
    });
    expect(sA.getSnapshot().needsMoreTime).toBe(false);
    expect(sC.getSnapshot().needsMoreTime).toBe(false);

    await act(async () => {
      sA.disconnect();
      sB.disconnect();
      sC.disconnect();
      createdHub.endSession();
      await flushTicks(6);
    });
  });

  it('renders accessible "Need more time" toggle button with aria-pressed and min-h-10 on student bar', async () => {
    let emitState = () => {};
    const paceSpy = vi.fn();
    const baseState = {
      code: 'PACE1',
      codename: 'Calm Otter',
      status: 'connected',
      transport: 'direct',
      handRaised: false,
      needsMoreTime: false,
      hasConnectedOnce: true,
    };

    await act(async () => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'PACE1', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: false },
        onResource: () => {},
        createClient: (opts) => {
          emitState = opts.onStateChange;
          return {
            connect: () => emitState({ ...baseState }),
            getSnapshot: () => ({ ...baseState, status: 'connecting' }),
            disconnect: () => {},
            setHandRaised: () => {},
            setNeedsMoreTime: (next) => {
              paceSpy(next);
              emitState({ ...baseState, needsMoreTime: next });
            },
          };
        },
      }));
    });
    await act(async () => {
      host.querySelector('[data-live-share-join-btn]').click();
      await flushTicks(4);
    });

    const btn = host.querySelector('[data-live-share-need-time-btn]');
    expect(btn).toBeTruthy();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.className).toContain('min-h-10');
    expect(btn.textContent).toContain('Need more time');

    await act(async () => { btn.click(); });
    expect(paceSpy).toHaveBeenCalledWith(true);
    expect(host.querySelector('[data-live-share-need-time-btn]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-live-share-need-time-btn]').textContent).toContain('Needing time');

    // Also verify collapsed student bar preserves accessible "Need more time" button with aria-pressed & min-h-10
    await act(async () => { host.querySelector('[data-live-share-student-bar-collapse]').click(); });
    const collapsedBtn = host.querySelector('[data-live-share-need-time-btn]');
    expect(collapsedBtn).toBeTruthy();
    expect(collapsedBtn.getAttribute('aria-pressed')).toBe('true');
    expect(collapsedBtn.className).toContain('min-h-10');
    expect(collapsedBtn.getAttribute('aria-label')).toContain('Needing time');
  });
});

describe('Teacher Panel Quick Poll Preset UI ("⏱ Need more time?") & Teacher-Language Aggregation', () => {
  it('launches pacing preset from data-live-share-pulse-pacing, sends localized keys + fallbacks, and displays teacher-language bars', async () => {
    const net = createSimulatedNetwork();
    let createdHub = null;
    const frDict = {
      'live_share.poll_pacing_preset': '⏱ Besoin de plus de temps ?',
      'live_share.poll_pacing_q': 'Besoin de plus de temps pour cette étape ?',
      'live_share.poll_pacing_ready': '✅ Prêt à continuer',
      'live_share.poll_pacing_more_time': '⏳ Besoin de plus de temps',
      'live_share.poll_pacing_hint': '🛟 Besoin d’un indice',
    };

    await act(async () => {
      root.render(React.createElement(LS.LiveSharePanel, {
        activeResource: { id: 'r1', type: 'reading', title: 'Lesson 1' },
        history: [{ id: 'r1', type: 'reading', title: 'Lesson 1' }],
        onClose: () => {},
        t: (k) => frDict[k] || '',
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
      }));
    });
    await act(async () => {
      host.querySelector('[data-live-share-start]').click();
      await flushTicks(12);
    });

    const s1 = LS.createLiveShareStudentClient({
      code: createdHub.getSnapshot().code,
      secret: createdHub.getSnapshot().secret,
      codename: 'Alpine Fox',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });
    await act(async () => {
      s1.connect();
      await flushTicks(18);
    });

    const pacingBtn = host.querySelector('[data-live-share-pulse-pacing]');
    expect(pacingBtn).toBeTruthy();
    expect(pacingBtn.textContent).toContain('⏱ Besoin de plus de temps ?');

    await act(async () => {
      pacingBtn.click();
      await flushTicks(14);
    });

    // Student receives keys + teacher fallback strings
    const studentPulse = s1.getSnapshot().activePulse;
    expect(studentPulse.presetId).toBe('pacing');
    expect(studentPulse.questionKey).toBe('live_share.poll_pacing_q');
    expect(studentPulse.optionKeys).toEqual([
      'live_share.poll_pacing_ready',
      'live_share.poll_pacing_more_time',
      'live_share.poll_pacing_hint',
    ]);

    // Student responds by index 1 -> teacher results show French label with 1 (100%) AND auto-links needsMoreTime!
    await act(async () => {
      s1.sendPulseReply(1);
      await flushTicks(14);
    });
    const bar1 = host.querySelector('[data-live-share-pulse-bar="1"]');
    expect(bar1.textContent).toContain('⏳ Besoin de plus de temps');
    expect(bar1.textContent).toContain('1 (100%)');
    expect(host.querySelector('[data-live-share-target-only-pace]')).toBeTruthy();

    await act(async () => {
      s1.disconnect();
      createdHub.endSession();
      await flushTicks(6);
    });
  });
});

describe('Student-App-Language Localized Quick Polls & "Need more time?" Preset', () => {
  it('localizes built-in polls in each student app language, aggregates by optionIndex, auto-links needsMoreTime, and preserves verbatim custom questions', async () => {
    const net = createSimulatedNetwork();
    const hub = LS.createLiveShareTeacherHub({
      code: 'POLL1',
      secret: 'PollSecretKey_1234567890abcdef',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      persistSession: false,
      registerGlobalAdapter: false,
    });
    await hub.start();

    const sEs = LS.createLiveShareStudentClient({
      code: 'POLL1',
      secret: 'PollSecretKey_1234567890abcdef',
      codename: 'Solar Fox',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });
    const sAr = LS.createLiveShareStudentClient({
      code: 'POLL1',
      secret: 'PollSecretKey_1234567890abcdef',
      codename: 'Noble Owl',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });
    const sLegacy = LS.createLiveShareStudentClient({
      code: 'POLL1',
      secret: 'PollSecretKey_1234567890abcdef',
      codename: 'Brave Bear',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });

    sEs.connect();
    sAr.connect();
    sLegacy.connect();
    await flushTicks(24);

    // Launch "Need more time?" pacing poll with keys + English fallbacks
    const pulse = hub.sendPulsePrompt({
      presetId: 'pacing',
      question: 'Need more time on this step?',
      questionKey: 'live_share.poll_pacing_q',
      options: ['✅ Ready to move on', '⏳ Need more time', '🛟 Need a hint'],
      optionKeys: [
        'live_share.poll_pacing_ready',
        'live_share.poll_pacing_more_time',
        'live_share.poll_pacing_hint',
      ],
    });
    await flushTicks(16);

    expect(pulse.presetId).toBe('pacing');
    expect(pulse.questionKey).toBe('live_share.poll_pacing_q');
    expect(sEs.getSnapshot().activePulse.questionKey).toBe('live_share.poll_pacing_q');
    expect(sEs.getSnapshot().activePulse.optionKeys).toEqual([
      'live_share.poll_pacing_ready',
      'live_share.poll_pacing_more_time',
      'live_share.poll_pacing_hint',
    ]);

    // Render Student UI in Spanish -> verifies localized question & localized option labels!
    const esDict = {
      'live_share.poll_pacing_q': '¿Necesitas más tiempo en este paso?',
      'live_share.poll_pacing_ready': '✅ Listo para seguir',
      'live_share.poll_pacing_more_time': '⏳ Necesito más tiempo',
      'live_share.poll_pacing_hint': '🛟 Necesito una pista',
    };
    const esReplySpy = vi.fn((opt, idx) => sEs.sendPulseReply(opt, idx));
    await act(async () => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'POLL1', secret: 'PollSecretKey_1234567890abcdef', matchmakerUrl: 'wss://signal.alloflow.dev/ws', pinRequired: false },
        t: (k) => esDict[k] || '',
        onResource: () => {},
        createClient: (opts) => {
          return {
            connect: () => opts.onStateChange(sEs.getSnapshot()),
            getSnapshot: () => sEs.getSnapshot(),
            disconnect: () => {},
            setHandRaised: () => {},
            setNeedsMoreTime: () => {},
            sendPulseReply: esReplySpy,
          };
        },
      }));
    });
    await act(async () => {
      host.querySelector('[data-live-share-join-btn]').click();
      await flushTicks(4);
    });

    const pulseRegion = host.querySelector('[data-live-share-student-pulse]');
    expect(pulseRegion.textContent).toContain('¿Necesitas más tiempo en este paso?');
    expect(host.querySelector('[data-live-share-pulse-index="0"]').textContent).toContain('✅ Listo para seguir');
    expect(host.querySelector('[data-live-share-pulse-index="1"]').textContent).toContain('⏳ Necesito más tiempo');
    expect(host.querySelector('[data-live-share-pulse-index="2"]').textContent).toContain('🛟 Necesito una pista');

    // Spanish student taps option 1 ("Need more time"), Arabic student taps option 0, Legacy client sends fallback string for option 0
    await act(async () => {
      host.querySelector('[data-live-share-pulse-index="1"]').click();
    });
    sAr.sendPulseReply(0);
    sLegacy.sendPulseReply('✅ Ready to move on');
    await flushTicks(16);

    const snap = hub.getSnapshot();
    expect(snap.activePulse.countsByIndex).toEqual([2, 1, 0]);
    expect(snap.activePulse.counts['✅ Ready to move on']).toBe(2);
    expect(snap.activePulse.counts['⏳ Need more time']).toBe(1);
    expect(snap.activePulse.totalReplies).toBe(3);

    // Auto-link verification: Solar Fox (option 1) has needsMoreTime === true on hub AND synced on own client!
    const peerEs = snap.peers.find(p => p.codename === 'Solar Fox');
    const peerAr = snap.peers.find(p => p.codename === 'Noble Owl');
    expect(peerEs.needsMoreTime).toBe(true);
    expect(sEs.getSnapshot().needsMoreTime).toBe(true);
    expect(peerAr.needsMoreTime).toBe(false);
    expect(sAr.getSnapshot().needsMoreTime).toBe(false);

    // When Solar Fox switches answer to option 0 ("Ready to move on"), needsMoreTime auto-clears!
    sEs.sendPulseReply(0);
    await flushTicks(16);
    expect(hub.getSnapshot().peers.find(p => p.codename === 'Solar Fox').needsMoreTime).toBe(false);
    expect(sEs.getSnapshot().needsMoreTime).toBe(false);

    // Custom question: questionKey omitted so custom text shows verbatim, while optionKeys STILL localize!
    hub.sendPulsePrompt({
      presetId: 'pacing',
      question: 'Need 2 more minutes on problem #4?',
      questionKey: '',
      options: ['✅ Ready to move on', '⏳ Need more time', '🛟 Need a hint'],
      optionKeys: [
        'live_share.poll_pacing_ready',
        'live_share.poll_pacing_more_time',
        'live_share.poll_pacing_hint',
      ],
    });
    await flushTicks(14);
    expect(sEs.getSnapshot().activePulse.question).toBe('Need 2 more minutes on problem #4?');
    expect(sEs.getSnapshot().activePulse.questionKey).toBe('');
    expect(sEs.getSnapshot().activePulse.optionKeys).toHaveLength(3);

    // Feeling poll also auto-links option 1 ("Need a moment") -> needsMoreTime = true and option 0 -> false
    hub.sendPulsePrompt({
      presetId: 'feeling',
      question: 'How are you feeling about this?',
      questionKey: 'live_share.poll_feeling',
      options: ['✅ Got it', '⏳ Need a moment', '❓ Question'],
      optionKeys: ['live_share.poll_ok', 'live_share.poll_wait', 'live_share.poll_question'],
    });
    await flushTicks(14);
    sAr.sendPulseReply(1);
    await flushTicks(14);
    expect(hub.getSnapshot().peers.find(p => p.codename === 'Noble Owl').needsMoreTime).toBe(true);
    sAr.sendPulseReply(0);
    await flushTicks(14);
    expect(hub.getSnapshot().peers.find(p => p.codename === 'Noble Owl').needsMoreTime).toBe(false);

    sEs.disconnect();
    sAr.disconnect();
    sLegacy.disconnect();
    hub.endSession();
  });
});

describe('Cohesive Live Lesson Run Pace-Aware Audiences (view_live_lesson_run_source.jsx)', () => {
  it('preserves existing audience keys when no student needs time, and surfaces ready-only & needs-time audiences with accurate delivery summaries when pace signals exist', () => {
    const groups = { g1: { name: 'Explorers' } };
    const calmRoster = {
      s1: { name: 'Ana', groupId: 'g1', viewingResourceId: 'step-2' },
      s2: { name: 'Bo', groupId: 'g1', viewingResourceId: 'step-1' },
    };
    expect(LiveLessonApi.buildLiveLessonAudiences(groups, calmRoster).map(a => a.key))
      .toEqual(['class', 'group:g1', 'student:s1', 'student:s2']);

    const pacedRoster = {
      s1: { name: 'Ana', groupId: 'g1', viewingResourceId: 'step-2', needsMoreTime: false },
      s2: { name: 'Bo', groupId: 'g1', viewingResourceId: 'step-1', needsMoreTime: true },
      s3: { name: 'Cy', viewingResourceId: 'step-2', paceSignal: 'needs-more-time' },
      s4: { name: 'Di', viewingResourceId: 'step-2' },
    };
    const audiences = LiveLessonApi.buildLiveLessonAudiences(groups, pacedRoster);
    expect(audiences.map(a => a.key)).toEqual([
      'class',
      'ready-only',
      'needs-time',
      'group:g1',
      'student:s1',
      'student:s2',
      'student:s3',
      'student:s4',
    ]);
    const readyAud = audiences.find(a => a.key === 'ready-only');
    const paceAud = audiences.find(a => a.key === 'needs-time');
    expect(readyAud.memberCount).toBe(2);
    expect(readyAud.uids).toEqual(['s1', 's4']);
    expect(readyAud.excludedCount).toBe(2);
    expect(paceAud.memberCount).toBe(2);
    expect(paceAud.uids).toEqual(['s2', 's3']);

    // Also supports explicit options.excludeUids / needsMoreTimeUids on a plain roster
    const optAudiences = LiveLessonApi.buildLiveLessonAudiences(groups, calmRoster, {}, { excludeUids: ['s2'] });
    expect(optAudiences.find(a => a.key === 'ready-only')?.uids).toEqual(['s1']);
    expect(optAudiences.find(a => a.key === 'needs-time')?.uids).toEqual(['s2']);

    // summarizeLiveLessonDelivery honors both ready-only and needs-time scopes
    expect(LiveLessonApi.summarizeLiveLessonDelivery('step-2', readyAud, pacedRoster)).toEqual({ total: 2, viewing: 2 });
    expect(LiveLessonApi.summarizeLiveLessonDelivery('step-2', paceAud, pacedRoster)).toEqual({ total: 2, viewing: 1 });
    expect(LiveLessonApi.summarizeLiveLessonDelivery('step-2', { kind: 'ready-only' }, pacedRoster)).toEqual({ total: 2, viewing: 2 });
    expect(LiveLessonApi.summarizeLiveLessonDelivery('step-2', { kind: 'needs-time' }, pacedRoster)).toEqual({ total: 2, viewing: 1 });
  });

  it('wires ready-only and needs-time audience choices cleanly into LiveLessonRunPanel delivery UI', async () => {
    const onSendToStudents = vi.fn();
    const onOpenResource = vi.fn();
    const history = [
      { id: 'step-1', type: 'simplified', title: 'Warm-up Reading' },
      { id: 'step-2', type: 'quiz', title: 'Quick Check' },
    ];
    const roster = {
      s1: { name: 'Ana', viewingResourceId: 'step-1' },
      s2: { name: 'Bo', viewingResourceId: 'step-1', needsMoreTime: true },
      s3: { name: 'Cy', viewingResourceId: 'step-1' },
    };

    await act(async () => {
      root.render(React.createElement(LiveLessonApi.LiveLessonRunPanel, {
        history,
        getStudentSafeResources: items => items,
        currentItemId: 'step-1',
        currentResourceId: 'step-1',
        sessionMode: 'sync',
        groups: {},
        roster,
        getTitle: item => item.title,
        getIcon: () => null,
        onOpenResource,
        onSendToStudents,
        t: () => '',
      }));
    });

    const select = host.querySelector('select[data-help-key="live_lesson_audience_deliver"]');
    expect(select).toBeTruthy();
    const optValues = Array.from(select.querySelectorAll('option')).map(o => o.value);
    expect(optValues).toContain('ready-only');
    expect(optValues).toContain('needs-time');

    // Select "Everyone except needing time" -> button sends ONLY to ['s1', 's3']!
    await act(async () => { setInputValue(select, 'ready-only'); });
    const deliverBtn = host.querySelector('button[data-help-key="live_lesson_audience_deliver"]');
    expect(deliverBtn.textContent).toContain('Send to ready students (2)');
    await act(async () => { deliverBtn.click(); });
    expect(onSendToStudents).toHaveBeenCalledWith(['s1', 's3'], history[0]);
    expect(onOpenResource).not.toHaveBeenCalled();

    // Select "Only students needing more time" -> button sends ONLY to ['s2']!
    await act(async () => { setInputValue(select, 'needs-time'); });
    expect(host.querySelector('button[data-help-key="live_lesson_audience_deliver"]').textContent).toContain('Send to students needing time (1)');
    await act(async () => { host.querySelector('button[data-help-key="live_lesson_audience_deliver"]').click(); });
    expect(onSendToStudents).toHaveBeenLastCalledWith(['s2'], history[0]);
  });
});

describe('Wave 10 Live Session English i18n Key Registration', () => {
  it('registers all 41 new live_share.* and live_lesson.ui.* keys cleanly in ui_strings.js', () => {
    const ui = JSON.parse(fs.readFileSync(path.join(ROOT, 'ui_strings.js'), 'utf8'));
    const expectedLiveShare = [
      'target_heading', 'target_aria', 'target_whole_class', 'target_except_pace',
      'target_only_pace', 'target_only_hands', 'target_none_selected',
      'push_cta_whole_class', 'push_cta_group', 'push_cta_subset', 'push_cta_excl_pace',
      'push_cta_stage_group', 'bring_target_here', 'bring_target_title',
      'target_group_toggle_aria', 'bulk_assign_heading', 'bulk_assign_select_aria',
      'bulk_assign_apply', 'bulk_assign_clear', 'bulk_assigned_toast',
      'bulk_cleared_toast', 'new_group_from_selected', 'new_group_from_selected_aria',
      'need_more_time_btn', 'need_more_time_active', 'need_more_time_aria',
      'needs_more_time_badge', 'clear_pace_aria', 'clear_all_pace', 'pace_dock_badge',
      'poll_pacing_preset', 'poll_pacing_q', 'poll_pacing_ready',
      'poll_pacing_more_time', 'poll_pacing_hint', 'poll_multilingual_hint',
    ];
    for (const k of expectedLiveShare) {
      expect(typeof ui.live_share[k]).toBe('string');
      expect(ui.live_share[k].trim().length).toBeGreaterThan(0);
    }
    const expectedLiveLessonUi = [
      'pace_filters_group', 'ready_only', 'needs_more_time_only',
      'send_ready_only', 'send_needs_time',
    ];
    for (const k of expectedLiveLessonUi) {
      expect(typeof ui.live_lesson.ui[k]).toBe('string');
      expect(ui.live_lesson.ui[k].trim().length).toBeGreaterThan(0);
    }
  });
});
