// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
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
      this.peerId = this.role === 'teacher' ? 'teacher' : `p_w11_${String(nextPeerSeq++).padStart(4, '0')}`;
      sockets.set(this.peerId, this);
      queueMicrotask(() => {
        this.onmessage?.({
          data: JSON.stringify({
            type: 'welcome',
            role: this.role,
            peerId: this.peerId,
            hostToken: 'hosttok_w11_polish',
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
    const teacherDc = {
      readyState: 'open',
      bufferedAmount: 0,
      onopen: null,
      onmessage: null,
      onclose: null,
      send(d) {
        queueMicrotask(() => studentDc.onmessage?.({ data: d }));
      },
      close() {
        this.readyState = 'closed';
        studentDc.readyState = 'closed';
        studentDc.onclose?.();
      },
    };
    const studentDc = {
      readyState: 'open',
      bufferedAmount: 0,
      onopen: null,
      onmessage: null,
      onclose: null,
      send(d) {
        queueMicrotask(() => teacherDc.onmessage?.({ data: d }));
      },
      close() {
        this.readyState = 'closed';
        teacherDc.readyState = 'closed';
        teacherDc.onclose?.();
      },
    };
    return [teacherDc, studentDc];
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

async function flushTicks(n = 14) {
  for (let i = 0; i < n; i += 1) {
    await new Promise(r => setTimeout(r, 4));
  }
}

function setInputValue(el, value) {
  const proto = el.tagName === 'SELECT'
    ? window.HTMLSelectElement.prototype
    : (el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype);
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
}

function hexContrastRatio(hexA, hexB) {
  const lum = (hex) => {
    const clean = hex.replace('#', '');
    const rgb = [0, 2, 4].map((offset) => {
      const c = parseInt(clean.slice(offset, offset + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const l1 = lum(hexA);
  const l2 = lum(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function dispatchShortcut(target, { key, code, altKey = true, shiftKey = true, ctrlKey = false, metaKey = false }) {
  const ev = new KeyboardEvent('keydown', {
    key,
    code,
    altKey,
    shiftKey,
    ctrlKey,
    metaKey,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(ev);
  return ev;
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

describe('W11-1 WCAG-AA Group Color Swatch Picker', () => {
  it('verifies every LIVE_SHARE_GROUP_COLORS swatch achieves >= 4.5:1 WCAG AA contrast with white checkmarks', () => {
    expect(Array.isArray(LS.LIVE_SHARE_GROUP_COLORS)).toBe(true);
    expect(LS.LIVE_SHARE_GROUP_COLORS.length).toBe(6);
    for (const hex of LS.LIVE_SHARE_GROUP_COLORS) {
      expect(hexContrastRatio(hex, '#ffffff')).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('lets teachers select a color on group creation, edit an existing group color, announce politely, and sync groupColor to students', async () => {
    const net = createSimulatedNetwork();
    let createdHub = null;
    const toasts = [];
    const lesson = { id: 'res-color-1', type: 'reading', title: 'Ecosystems Reading', content: 'Producers and consumers.' };

    await act(async () => {
      root.render(
        React.createElement(LS.LiveSharePanel, {
          activeResource: lesson,
          history: [lesson],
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

    // Connect a live student UI so we verify color syncs across WebRTC to the student badge
    const studentHost = document.createElement('div');
    document.body.appendChild(studentHost);
    const studentRoot = ReactDOMClient.createRoot(studentHost);
    let studentClient = null;
    try {
      await act(async () => {
        studentRoot.render(
          React.createElement(LS.LiveShareStudentJoin, {
            params: {
              code: createdHub.getSnapshot().code,
              secret: createdHub.getSnapshot().secret,
              matchmakerUrl: 'wss://signal.alloflow.dev/ws',
              pinRequired: false,
              allowFirstNames: false,
            },
            createClient: (opts) => {
              studentClient = LS.createLiveShareStudentClient({
                ...opts,
                codename: 'Alpine Owl',
                WebSocketImpl: net.FakeWebSocket,
                RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
                signalReleaseMs: -1,
                registerGlobalAdapter: false,
              });
              return studentClient;
            },
          })
        );
      });

      await act(async () => {
        studentHost.querySelector('[data-live-share-join-btn]').click();
        await flushTicks(20);
      });

      // Pick Teal (#0f766e) swatch before creating group
      const tealBtn = host.querySelector('[data-live-share-new-group-color="#0f766e"]');
      expect(tealBtn).toBeTruthy();
      expect(tealBtn.getAttribute('aria-pressed')).toBe('false');
      expect(tealBtn.getAttribute('aria-label')).toContain('Teal');

      await act(async () => { tealBtn.click(); });
      expect(tealBtn.getAttribute('aria-pressed')).toBe('true');
      expect(tealBtn.textContent).toContain('✓');

      await act(async () => {
        setInputValue(host.querySelector('[data-live-share-group-name-input]'), 'Lab Bench 1');
      });
      await act(async () => {
        host.querySelector('[data-live-share-create-group]').click();
        await flushTicks(12);
      });

      const grp = createdHub.getSnapshot().groups.find(g => g.name === 'Lab Bench 1');
      expect(grp).toBeTruthy();
      expect(grp.color).toBe('#0f766e');

      // Assign student to the Teal group and open Group Workspace -> verify Teal dot renders on student badge & teacher workspace board
      const peer = createdHub.getSnapshot().peers[0];
      await act(async () => {
        createdHub.assignPeerToGroup(peer.peerId, grp.id);
        await flushTicks(16);
      });
      expect(studentHost.querySelector('[data-live-share-student-group-color="#0f766e"]')).toBeTruthy();

      await act(async () => {
        host.querySelector('[data-live-share-workspace-open]').click();
        await flushTicks(16);
      });
      expect(host.querySelector(`[data-live-share-workspace-board="${grp.id}"] [data-live-share-workspace-board-color="#0f766e"]`)).toBeTruthy();
      expect(studentClient.getSnapshot().groupWorkspace?.groupColor).toBe('#0f766e');

      // Edit existing group color to Rose (#be185d) via inline editor
      const editBtn = host.querySelector(`[data-live-share-edit-group-color="${grp.id}"]`);
      expect(editBtn).toBeTruthy();
      expect(editBtn.getAttribute('aria-expanded')).toBe('false');
      await act(async () => { editBtn.click(); });
      expect(editBtn.getAttribute('aria-expanded')).toBe('true');

      const editor = host.querySelector(`[data-live-share-group-color-editor="${grp.id}"]`);
      expect(editor).toBeTruthy();
      const roseBtn = editor.querySelector('[data-live-share-set-group-color="#be185d"]');
      expect(roseBtn.getAttribute('aria-pressed')).toBe('false');
      expect(editor.querySelector('[data-live-share-set-group-color="#0f766e"]').getAttribute('aria-pressed')).toBe('true');
      expect(editor.querySelector('[data-live-share-set-group-color="#0f766e"]').textContent).toContain('✓');

      await act(async () => {
        roseBtn.click();
        await flushTicks(16);
      });

      expect(createdHub.getSnapshot().groups.find(g => g.id === grp.id).color).toBe('#be185d');
      expect(host.querySelector('[data-live-share-target-group-color="#be185d"]')).toBeTruthy();
      expect(host.querySelector(`[data-live-share-workspace-board="${grp.id}"] [data-live-share-workspace-board-color="#be185d"]`)).toBeTruthy();
      expect(studentClient.getSnapshot().groupColor).toBe('#be185d');
      expect(studentClient.getSnapshot().groupWorkspace?.groupColor).toBe('#be185d');
      expect(studentHost.querySelector('[data-live-share-student-group-color="#be185d"]')).toBeTruthy();
      expect(toasts.some(t => t.msg.includes('Lab Bench 1') && t.msg.includes('Rose'))).toBe(true);
      expect(host.querySelector('[data-live-share-live-announce]').textContent).toContain('Rose');

      // Invalid colors are rejected by hub.setGroupColor
      expect(createdHub.setGroupColor(grp.id, '#123456')).toBe(false);
      expect(createdHub.setGroupColor(grp.id, 'javascript:alert(1)')).toBe(false);
      expect(createdHub.getSnapshot().groups.find(g => g.id === grp.id).color).toBe('#be185d');
    } finally {
      await act(async () => {
        studentClient?.disconnect();
        studentRoot.unmount();
      });
      studentHost.remove();
    }
  });
});

describe('W11-1 1-Click Auto-Balance Students into N or Existing Groups', () => {
  it('handles 0, 1, and many students fairly with deterministic round-robin and preserves custom group names/colors when balancing existing groups', async () => {
    const net = createSimulatedNetwork();
    let createdHub = null;
    const toasts = [];
    const lesson = { id: 'res-bal-1', type: 'reading', title: 'Fractions', content: 'Halves and thirds.' };

    await act(async () => {
      root.render(
        React.createElement(LS.LiveSharePanel, {
          activeResource: lesson,
          history: [lesson],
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

    // Edge case: 0 connected students -> creates 3 clean numbered groups without error and announces politely
    const countSelect = host.querySelector('[data-live-share-auto-balance-select]');
    await act(async () => { setInputValue(countSelect, '3'); });
    await act(async () => {
      host.querySelector('[data-live-share-auto-balance-btn]').click();
      await flushTicks(10);
    });
    expect(createdHub.getSnapshot().groups).toHaveLength(3);
    expect(createdHub.getSnapshot().groups.map(g => g.name)).toEqual(['Group 1', 'Group 2', 'Group 3']);
    expect(toasts.at(-1).msg).toContain('No connected students yet');
    expect(host.querySelector('[data-live-share-live-announce]').textContent).toContain('3 groups');

    const students = [];
    const connectStudent = async (codename) => {
      const s = LS.createLiveShareStudentClient({
        code: createdHub.getSnapshot().code,
        secret: createdHub.getSnapshot().secret,
        codename,
        matchmakerUrl: 'wss://signal.alloflow.dev/ws',
        WebSocketImpl: net.FakeWebSocket,
        RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
        signalReleaseMs: -1,
        registerGlobalAdapter: false,
      });
      students.push(s);
      await act(async () => {
        s.connect();
        await flushTicks(16);
      });
    };

    try {
      // Edge case: 1 student -> assigns cleanly [1, 0, 0]
      await connectStudent('Alpine Owl');
      await act(async () => {
        host.querySelector('[data-live-share-auto-balance-existing]').click();
        await flushTicks(10);
      });
      const countsAfter1 = createdHub.getSnapshot().groups.map(g => g.memberCount);
      expect(countsAfter1).toEqual([1, 0, 0]);
      expect(Math.max(...countsAfter1) - Math.min(...countsAfter1)).toBeLessThanOrEqual(1);

      // Connect 6 more students (7 total) -> 3 existing groups get [3, 2, 2]
      for (const name of ['Bright Fox', 'Calm Heron', 'Daring Wolf', 'Eager Panda', 'Fast Otter', 'Gentle Bear']) {
        await connectStudent(name);
      }

      // Replace groups with 2 custom-named & custom-colored groups, dump everyone in first group, then Balance existing!
      for (const g of createdHub.getSnapshot().groups) createdHub.deleteGroup(g.id);
      let gRed, gTeal;
      await act(async () => {
        gRed = createdHub.createGroup('Reading Table', '#be185d');
        gTeal = createdHub.createGroup('Lab Table', '#0f766e');
        for (const p of createdHub.getSnapshot().peers) {
          createdHub.assignPeerToGroup(p.peerId, gRed.id);
        }
        await flushTicks(12);
      });
      expect(createdHub.getSnapshot().groups.map(g => g.memberCount)).toEqual([7, 0]);

      const balanceExistingBtn = host.querySelector('[data-live-share-auto-balance-existing]');
      expect(balanceExistingBtn).toBeTruthy();
      await act(async () => {
        balanceExistingBtn.click();
        await flushTicks(12);
      });

      const afterExisting = createdHub.getSnapshot().groups;
      expect(afterExisting.map(g => ({ name: g.name, color: g.color, count: g.memberCount }))).toEqual([
        { name: 'Reading Table', color: '#be185d', count: 4 },
        { name: 'Lab Table', color: '#0f766e', count: 3 },
      ]);
      expect(toasts.at(-1).msg).toContain('Auto-balanced 7 students across 2 groups');
      expect(host.querySelector('[data-live-share-live-announce]').textContent).toContain('Auto-balanced 7 students across 2 groups');

      // Scale up to 6 groups via select -> preserves the 2 custom groups, adds 4 clean numbered groups, distributes [2, 1, 1, 1, 1, 1]
      await act(async () => { setInputValue(countSelect, '6'); });
      await act(async () => {
        host.querySelector('[data-live-share-auto-balance-btn]').click();
        await flushTicks(12);
      });
      const afterSix = createdHub.getSnapshot().groups;
      expect(afterSix).toHaveLength(6);
      expect(afterSix[0].name).toBe('Reading Table');
      expect(afterSix[0].color).toBe('#be185d');
      expect(afterSix[1].name).toBe('Lab Table');
      expect(afterSix[1].color).toBe('#0f766e');
      const sixCounts = afterSix.map(g => g.memberCount);
      expect(sixCounts.reduce((a, b) => a + b, 0)).toBe(7);
      expect(Math.max(...sixCounts) - Math.min(...sixCounts)).toBeLessThanOrEqual(1);
    } finally {
      await act(async () => {
        students.forEach(s => s.disconnect());
      });
    }
  });
});

describe('W11-1 FERPA-Safe Local-Only Named Period Group Presets', () => {
  it('strictly enforces non-PII allowlist, strips real names/emails/IDs, and recovers cleanly from malformed JSON', () => {
    expect(LS.isLiveShareNonPiiCodename('Alpine Owl')).toBe(true);
    expect(LS.isLiveShareNonPiiCodename('Bright Fox 2')).toBe(true);
    expect(LS.isLiveShareNonPiiCodename('Emma Smith')).toBe(false);
    expect(LS.isLiveShareNonPiiCodename('student@school.edu')).toBe(false);
    expect(LS.isLiveShareNonPiiCodename('STU-987654')).toBe(false);
    expect(LS.isLiveShareNonPiiCodename('Jordan')).toBe(false);
    expect(LS.isLiveShareNonPiiCodename('__proto__')).toBe(false);

    // Malformed JSON & bad types in localStorage never throw
    localStorage.setItem(LS.LIVE_SHARE_GROUP_PRESETS_KEY, '{corrupt json!!!');
    expect(LS.readLiveShareGroupPresets()).toEqual([]);
    localStorage.setItem(LS.LIVE_SHARE_GROUP_PRESETS_KEY, JSON.stringify({ notAnArray: true }));
    expect(LS.readLiveShareGroupPresets()).toEqual([]);
    localStorage.setItem(LS.LIVE_SHARE_GROUP_PRESETS_KEY, '[{"__proto__":{"polluted":true},"name":""}]');
    expect(LS.readLiveShareGroupPresets()).toEqual([]);
    expect(({}).polluted).toBeUndefined();

    // Save attempt with PII mixed into codenameBindings & extra properties -> ONLY non-PII codenames survive!
    const saved = LS.saveLiveShareGroupPreset({
      name: 'Period 2 — Reading Tables',
      groups: [
        { name: 'Table A', color: '#0f766e', secretEmail: 'teacher@school.edu' },
        { name: 'Table B', color: '#INVALID_HEX' },
      ],
      codenameBindings: {
        'Alpine Owl': 0,
        'Emma Johnson': 0,
        'bob@district.org': 1,
        'ID-123456': 1,
        'Bright Fox': 1,
        'Calm Heron': 99, // out-of-range group index dropped
      },
    });
    expect(saved).toBeTruthy();
    const rawStored = localStorage.getItem(LS.LIVE_SHARE_GROUP_PRESETS_KEY);
    expect(rawStored).toContain('Period 2 — Reading Tables');
    expect(rawStored).toContain('alpine owl');
    expect(rawStored).toContain('bright fox');
    expect(rawStored).not.toContain('Emma');
    expect(rawStored).not.toContain('bob@district.org');
    expect(rawStored).not.toContain('ID-123456');
    expect(rawStored).not.toContain('secretEmail');
    expect(rawStored).not.toContain('teacher@school.edu');
    expect(saved.preset.groups[1].color).toBe(LS.LIVE_SHARE_GROUP_COLORS[1]);
    expect(Object.keys(saved.preset.codenameBindings)).toEqual(['alpine owl', 'bright fox']);
  });

  it('saves, loads (remapping matched non-PII codenames and ignoring unmatched ones), and deletes presets in LiveSharePanel, and blocks codename capture when allowFirstNames is enabled', async () => {
    const net = createSimulatedNetwork();
    let createdHub = null;
    const toasts = [];
    const lesson = { id: 'res-pre-1', type: 'reading', title: 'Civics', content: 'Branches of government.' };

    await act(async () => {
      root.render(
        React.createElement(LS.LiveSharePanel, {
          activeResource: lesson,
          history: [lesson],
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

    const s1 = LS.createLiveShareStudentClient({
      code: createdHub.getSnapshot().code,
      secret: createdHub.getSnapshot().secret,
      codename: 'Alpine Owl',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });
    const s2 = LS.createLiveShareStudentClient({
      code: createdHub.getSnapshot().code,
      secret: createdHub.getSnapshot().secret,
      codename: 'Bright Fox',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });

    try {
      await act(async () => {
        s1.connect();
        s2.connect();
        await flushTicks(22);
      });

      const peers = createdHub.getSnapshot().peers;
      const p1 = peers.find(p => p.codename === 'Alpine Owl');
      const p2 = peers.find(p => p.codename === 'Bright Fox');

      await act(async () => {
        const g1 = createdHub.createGroup('Table 1', '#0f766e');
        const g2 = createdHub.createGroup('Table 2', '#b45309');
        createdHub.assignPeerToGroup(p1.peerId, g1.id);
        createdHub.assignPeerToGroup(p2.peerId, g2.id);
        await flushTicks(10);
      });

      // Save named period preset through UI
      await act(async () => {
        setInputValue(host.querySelector('[data-live-share-preset-name-input]'), 'Period 2 — Reading Tables');
      });
      await act(async () => {
        host.querySelector('[data-live-share-preset-save]').click();
        await flushTicks(10);
      });

      const savedList = LS.readLiveShareGroupPresets();
      expect(savedList).toHaveLength(1);
      expect(savedList[0].name).toBe('Period 2 — Reading Tables');
      expect(savedList[0].groups).toEqual([
        { name: 'Table 1', color: '#0f766e' },
        { name: 'Table 2', color: '#b45309' },
      ]);
      expect(savedList[0].codenameBindings).toEqual({ 'alpine owl': 0, 'bright fox': 1 });

      // Disconnect Bright Fox, connect unmatched Calm Heron, delete current groups, then Load preset
      const s3 = LS.createLiveShareStudentClient({
        code: createdHub.getSnapshot().code,
        secret: createdHub.getSnapshot().secret,
        codename: 'Calm Heron',
        matchmakerUrl: 'wss://signal.alloflow.dev/ws',
        WebSocketImpl: net.FakeWebSocket,
        RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
        signalReleaseMs: -1,
        registerGlobalAdapter: false,
      });
      await act(async () => {
        s2.disconnect();
        s3.connect();
        for (const g of createdHub.getSnapshot().groups) createdHub.deleteGroup(g.id);
        await flushTicks(20);
      });
      expect(createdHub.getSnapshot().groups).toHaveLength(0);

      const loadBtn = host.querySelector(`[data-live-share-preset-load="${savedList[0].id}"]`);
      expect(loadBtn).toBeTruthy();
      await act(async () => {
        loadBtn.click();
        await flushTicks(14);
      });

      const restoredGroups = createdHub.getSnapshot().groups;
      expect(restoredGroups.map(g => ({ name: g.name, color: g.color }))).toEqual([
        { name: 'Table 1', color: '#0f766e' },
        { name: 'Table 2', color: '#b45309' },
      ]);
      const p1After = createdHub.getSnapshot().peers.find(p => p.codename === 'Alpine Owl');
      const p3After = createdHub.getSnapshot().peers.find(p => p.codename === 'Calm Heron');
      expect(p1After.groupId).toBe(restoredGroups[0].id);
      expect(p3After.groupId).toBe(''); // unmatched codename cleanly unassigned
      expect(toasts.at(-1).msg).toContain('Period 2 — Reading Tables');
      expect(toasts.at(-1).msg).toContain('1 matched');

      // Delete preset via UI
      await act(async () => {
        host.querySelector(`[data-live-share-preset-delete="${savedList[0].id}"]`).click();
        await flushTicks(8);
      });
      expect(LS.readLiveShareGroupPresets()).toEqual([]);
      expect(host.querySelector('[data-live-share-preset-list]')).toBeNull();
      expect(toasts.at(-1).msg).toContain('Deleted group preset');

      await act(async () => { s3.disconnect(); });
    } finally {
      await act(async () => {
        s1.disconnect();
        s2.disconnect();
      });
    }
  });

  it('disables codename seat capture and stores zero student PII when allowFirstNames is enabled', async () => {
    const net = createSimulatedNetwork();
    let createdHub = null;
    const lesson = { id: 'res-pii-1', type: 'reading', title: 'Reading', content: 'Text.' };

    await act(async () => {
      root.render(
        React.createElement(LS.LiveSharePanel, {
          activeResource: lesson,
          history: [lesson],
          onClose: () => {},
          createHub: (opts) => {
            createdHub = LS.createLiveShareTeacherHub({
              ...opts,
              allowFirstNames: true,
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

    const student = LS.createLiveShareStudentClient({
      code: createdHub.getSnapshot().code,
      secret: createdHub.getSnapshot().secret,
      codename: 'Jordan',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
    });

    try {
      await act(async () => {
        student.connect();
        await flushTicks(18);
      });
      const peer = createdHub.getSnapshot().peers[0];
      await act(async () => {
        const g = createdHub.createGroup('Period 4 — Green', '#0f766e');
        createdHub.assignPeerToGroup(peer.peerId, g.id);
        await flushTicks(10);
      });

      const includeToggle = host.querySelector('[data-live-share-preset-include-codenames]');
      expect(includeToggle.disabled).toBe(true);
      expect(includeToggle.checked).toBe(false);

      await act(async () => {
        setInputValue(host.querySelector('[data-live-share-preset-name-input]'), 'Period 4 — Science');
      });
      await act(async () => {
        host.querySelector('[data-live-share-preset-save]').click();
        await flushTicks(8);
      });

      const raw = localStorage.getItem(LS.LIVE_SHARE_GROUP_PRESETS_KEY) || '';
      expect(raw).toContain('Period 4 — Science');
      expect(raw).not.toContain('Jordan');
      expect(raw).not.toContain('jordan');
      expect(LS.readLiveShareGroupPresets()[0].codenameBindings).toEqual({});
    } finally {
      await act(async () => { student.disconnect(); });
    }
  });
});

describe('W11-1 WCAG 2.1.4 Input-Safe Keyboard Shortcuts + Popover (Teacher & Student)', () => {
  it('handles teacher Alt+Shift+P/F/L/M/Slash respecting pace exclusions, announces via aria-live="polite", and suppresses shortcuts in inputs/textareas/selects/contenteditable', async () => {
    const net = createSimulatedNetwork();
    let createdHub = null;
    const lesson1 = { id: 'res-key-1', type: 'reading', title: 'Solar System', content: 'Eight planets orbit the sun.' };
    const lesson2 = { id: 'res-key-2', type: 'reading', title: 'Moons', content: 'Europa and Titan.' };

    await act(async () => {
      root.render(
        React.createElement(LS.LiveSharePanel, {
          activeResource: lesson1,
          history: [lesson1, lesson2],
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

    const received = { A: [], B: [] };
    const focused = { A: [], B: [] };
    const sA = LS.createLiveShareStudentClient({
      code: createdHub.getSnapshot().code,
      secret: createdHub.getSnapshot().secret,
      codename: 'Alpine Owl',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
      onResource: (item) => received.A.push(item.id),
      onFocusResource: (id) => focused.A.push(id),
    });
    const sB = LS.createLiveShareStudentClient({
      code: createdHub.getSnapshot().code,
      secret: createdHub.getSnapshot().secret,
      codename: 'Bright Fox',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      signalReleaseMs: -1,
      registerGlobalAdapter: false,
      onResource: (item) => received.B.push(item.id),
      onFocusResource: (id) => focused.B.push(id),
    });

    try {
      await act(async () => {
        sA.connect();
        sB.connect();
        await flushTicks(22);
      });

      // Student B marks "Need more time" -> teacher selects "Everyone except needing time"
      await act(async () => {
        sB.setNeedsMoreTime(true);
        await flushTicks(14);
      });
      await act(async () => {
        host.querySelector('[data-live-share-target-except-pace]').click();
      });

      // Alt+Shift+P pushes ONLY to student A (respecting handleUnifiedPush & pace exclusion!)
      await act(async () => {
        dispatchShortcut(window, { key: 'P', code: 'KeyP' });
        await flushTicks(20);
      });
      expect(received.A).toContain('res-key-1');
      expect(received.B).not.toContain('res-key-1');
      expect(host.querySelector('[data-live-share-live-announce]').textContent).toContain('Solar System');

      // Alt+Shift+F brings ONLY targeted student A to already-sent resource via handleUnifiedFocus
      await act(async () => {
        dispatchShortcut(window, { key: 'F', code: 'KeyF' });
        await flushTicks(14);
      });
      expect(focused.A).toContain('res-key-1');
      expect(focused.B).not.toContain('res-key-1');
      expect(host.querySelector('[data-live-share-live-announce]').textContent).toContain('Brought');

      // Alt+Shift+L toggles Follow-Teacher screen lock ON and OFF
      expect(createdHub.getSnapshot().followTeacher).toBe(false);
      await act(async () => {
        dispatchShortcut(window, { key: 'L', code: 'KeyL' });
        await flushTicks(10);
      });
      expect(createdHub.getSnapshot().followTeacher).toBe(true);
      expect(host.querySelector('[data-live-share-live-announce]').textContent).toContain('turned on');

      await act(async () => {
        dispatchShortcut(window, { key: 'L', code: 'KeyL' });
        await flushTicks(10);
      });
      expect(createdHub.getSnapshot().followTeacher).toBe(false);
      expect(host.querySelector('[data-live-share-live-announce]').textContent).toContain('turned off');

      // Alt+Shift+/ opens shortcuts popover; Escape closes popover without minimizing panel
      expect(host.querySelector('[data-live-share-shortcuts-popover]')).toBeNull();
      await act(async () => {
        dispatchShortcut(window, { key: '?', code: 'Slash' });
      });
      expect(host.querySelector('[data-live-share-shortcuts-popover]')).toBeTruthy();

      await act(async () => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(host.querySelector('[data-live-share-shortcuts-popover]')).toBeNull();
      expect(host.querySelector('[data-live-share-panel]')).toBeTruthy();

      // Clicking ? button toggles popover too
      await act(async () => {
        host.querySelector('[data-live-share-shortcuts-btn]').click();
      });
      expect(host.querySelector('[data-live-share-shortcuts-popover]')).toBeTruthy();

      // Alt+Shift+M minimizes to floating dock, and pressing Alt+Shift+M again expands back!
      await act(async () => {
        dispatchShortcut(window, { key: 'M', code: 'KeyM' });
      });
      expect(host.querySelector('[data-live-share-dock]')).toBeTruthy();
      expect(host.querySelector('[data-live-share-live-announce]').textContent).toContain('Minimize');

      await act(async () => {
        dispatchShortcut(window, { key: 'M', code: 'KeyM' });
      });
      expect(host.querySelector('[data-live-share-panel]')).toBeTruthy();

      // STRICT WCAG 2.1.4 guard: suppress ALL shortcuts in <input>, <textarea>, <select>, and [contenteditable] (including nested child)
      const editableContainer = document.createElement('div');
      const inputEl = document.createElement('input');
      const textareaEl = document.createElement('textarea');
      const selectEl = document.createElement('select');
      const ceDiv = document.createElement('div');
      ceDiv.setAttribute('contenteditable', 'true');
      const ceNested = document.createElement('span');
      ceDiv.appendChild(ceNested);
      editableContainer.append(inputEl, textareaEl, selectEl, ceDiv);
      document.body.appendChild(editableContainer);

      try {
        for (const el of [inputEl, textareaEl, selectEl, ceDiv, ceNested]) {
          expect(LS.isLiveShareEditableTarget({ target: el })).toBe(true);
          await act(async () => {
            dispatchShortcut(el, { key: 'L', code: 'KeyL' });
            dispatchShortcut(el, { key: 'M', code: 'KeyM' });
            dispatchShortcut(el, { key: '?', code: 'Slash' });
          });
          expect(createdHub.getSnapshot().followTeacher).toBe(false);
          expect(host.querySelector('[data-live-share-panel]')).toBeTruthy();
          expect(host.querySelector('[data-live-share-shortcuts-popover]')).toBeNull();
        }
        // Also verify document.activeElement focus guard when event dispatches on window
        inputEl.focus();
        await act(async () => {
          dispatchShortcut(window, { key: 'L', code: 'KeyL' });
        });
        expect(createdHub.getSnapshot().followTeacher).toBe(false);
        inputEl.blur();

        // Single character keys without Alt+Shift must NOT fire shortcuts
        await act(async () => {
          dispatchShortcut(window, { key: 'l', code: 'KeyL', altKey: false, shiftKey: false });
          dispatchShortcut(window, { key: '?', code: 'Slash', altKey: false, shiftKey: true });
        });
        expect(createdHub.getSnapshot().followTeacher).toBe(false);
        expect(host.querySelector('[data-live-share-shortcuts-popover]')).toBeNull();
      } finally {
        editableContainer.remove();
      }
    } finally {
      await act(async () => {
        sA.disconnect();
        sB.disconnect();
      });
    }
  });

  it('handles student Alt+Shift+H (raise hand), Alt+Shift+N (need more time), Alt+Shift+B (collapse/expand bar), and suppresses shortcuts inside editable controls', async () => {
    const net = createSimulatedNetwork();
    const teacherHub = LS.createLiveShareTeacherHub({
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      persistSession: false,
      registerGlobalAdapter: false,
    });
    await teacherHub.start();
    await flushTicks(10);

    let studentClient = null;
    try {
      await act(async () => {
        root.render(
          React.createElement(LS.LiveShareStudentJoin, {
            params: {
              code: teacherHub.getSnapshot().code,
              secret: teacherHub.getSnapshot().secret,
              matchmakerUrl: 'wss://signal.alloflow.dev/ws',
              pinRequired: false,
              allowFirstNames: false,
            },
            createClient: (opts) => {
              studentClient = LS.createLiveShareStudentClient({
                ...opts,
                codename: 'Swift Lynx',
                WebSocketImpl: net.FakeWebSocket,
                RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
                signalReleaseMs: -1,
                registerGlobalAdapter: false,
              });
              return studentClient;
            },
          })
        );
      });

      await act(async () => {
        host.querySelector('[data-live-share-join-btn]').click();
        await flushTicks(22);
      });

      // Alt+Shift+H toggles Raise Hand ON -> OFF with aria-live="polite"
      expect(studentClient.getSnapshot().handRaised).toBe(false);
      await act(async () => {
        dispatchShortcut(window, { key: 'H', code: 'KeyH' });
        await flushTicks(12);
      });
      expect(studentClient.getSnapshot().handRaised).toBe(true);
      expect(teacherHub.getSnapshot().peers[0].handRaised).toBe(true);
      expect(host.querySelector('[data-live-share-student-live-announce]').textContent).toContain('Hand raised');

      await act(async () => {
        dispatchShortcut(window, { key: 'H', code: 'KeyH' });
        await flushTicks(12);
      });
      expect(studentClient.getSnapshot().handRaised).toBe(false);
      expect(host.querySelector('[data-live-share-student-live-announce]').textContent).toContain('Hand lowered');

      // Alt+Shift+N toggles private "Need more time" ON -> OFF with aria-live="polite"
      expect(studentClient.getSnapshot().needsMoreTime).toBe(false);
      await act(async () => {
        dispatchShortcut(window, { key: 'N', code: 'KeyN' });
        await flushTicks(12);
      });
      expect(studentClient.getSnapshot().needsMoreTime).toBe(true);
      expect(teacherHub.getSnapshot().peers[0].needsMoreTime).toBe(true);
      expect(host.querySelector('[data-live-share-student-live-announce]').textContent).toContain('turned on');

      await act(async () => {
        dispatchShortcut(window, { key: 'N', code: 'KeyN' });
        await flushTicks(12);
      });
      expect(studentClient.getSnapshot().needsMoreTime).toBe(false);
      expect(host.querySelector('[data-live-share-student-live-announce]').textContent).toContain('cleared');

      // Alt+Shift+B toggles student bar collapse/expand
      expect(host.querySelector('[data-live-share-student-bar-collapsed="true"]')).toBeNull();
      await act(async () => {
        dispatchShortcut(window, { key: 'B', code: 'KeyB' });
      });
      expect(host.querySelector('[data-live-share-student-bar-collapsed="true"]')).toBeTruthy();

      await act(async () => {
        dispatchShortcut(window, { key: 'B', code: 'KeyB' });
      });
      expect(host.querySelector('[data-live-share-student-bar-collapsed="true"]')).toBeNull();

      // Clicking student ? button opens shortcuts popover
      await act(async () => {
        host.querySelector('[data-live-share-student-shortcuts-btn]').click();
      });
      expect(host.querySelector('[data-live-share-student-shortcuts-popover]')).toBeTruthy();

      // Editable guard suppresses student shortcuts while typing
      const studentInput = document.createElement('textarea');
      document.body.appendChild(studentInput);
      try {
        studentInput.focus();
        await act(async () => {
          dispatchShortcut(studentInput, { key: 'H', code: 'KeyH' });
          dispatchShortcut(studentInput, { key: 'N', code: 'KeyN' });
          dispatchShortcut(studentInput, { key: 'B', code: 'KeyB' });
          await flushTicks(10);
        });
        expect(studentClient.getSnapshot().handRaised).toBe(false);
        expect(studentClient.getSnapshot().needsMoreTime).toBe(false);
        expect(host.querySelector('[data-live-share-student-bar-collapsed="true"]')).toBeNull();
      } finally {
        studentInput.remove();
      }
    } finally {
      await act(async () => {
        studentClient?.disconnect();
        teacherHub.endSession();
      });
    }
  });
});

describe('W11-1 LiveLessonRunPanel Group Color & Preset Summary Consistency', () => {
  it('propagates validated group colors in buildLiveLessonAudiences and displays color dots + local preset count without duplicating management UI', async () => {
    LS.saveLiveShareGroupPreset({
      name: 'Period 1 — Lab Tables',
      groups: [
        { name: 'Table A', color: '#0f766e' },
        { name: 'Table B', color: '#b45309' },
      ],
    });

    const groups = {
      g1: { name: 'Table A', color: '#0f766e' },
      g2: { name: 'Table B', color: 'invalid-color' },
    };
    const now = Date.now();
    const roster = {
      u1: { name: 'Alpine Owl', groupId: 'g1', signal: 'stuck', signalAt: now, viewingResourceId: 'r1' },
      u2: { name: 'Bright Fox', groupId: 'g2', viewingResourceId: 'r1' },
      u3: { name: 'Calm Heron', groupId: 'g1', signal: 'slow', signalAt: now, viewingResourceId: 'r1' },
    };
    const audiences = LiveLessonApi.buildLiveLessonAudiences(groups, roster);
    expect(audiences.find(a => a.id === 'g1').color).toBe('#0f766e');
    expect(audiences.find(a => a.id === 'g2').color).toBe('');

    const history = [{ id: 'r1', type: 'reading', title: 'Cell Membrane' }];
    await act(async () => {
      root.render(
        React.createElement(LiveLessonApi.LiveLessonRunPanel, {
          history,
          getStudentSafeResources: (items) => items,
          currentItemId: 'r1',
          groups,
          roster,
          onOpenResource: () => {},
          onSendToGroup: () => {},
        })
      );
    });

    const summary = host.querySelector('[data-live-lesson-group-summary]');
    expect(summary).toBeTruthy();
    expect(summary.textContent).toContain('2 groups active');
    expect(summary.textContent).toContain('1 saved presets');
    expect(host.querySelector('[data-live-lesson-saved-presets-count="1"]')).toBeTruthy();

    // Selecting group g1 shows its color dot badge beside <bdi> name
    const audienceSelect = host.querySelector('select[data-help-key="live_lesson_audience_deliver"]');
    await act(async () => {
      setInputValue(audienceSelect, 'group:g1');
    });
    const groupColorBadge = host.querySelector('[data-live-lesson-audience-group-color="#0f766e"]');
    expect(groupColorBadge).toBeTruthy();
    expect(groupColorBadge.textContent).toContain('Table A');

    // Also confirm Group patterns cohort displays the group's color dot
    const cohortColorDot = host.querySelector('[data-live-lesson-cohort-color="#0f766e"]');
    expect(cohortColorDot).toBeTruthy();
  });

  it('registers all 47 frozen W11 EN keys in ui_strings.js', () => {
    const ui = JSON.parse(fs.readFileSync(path.join(ROOT, 'ui_strings.js'), 'utf8'));
    expect(ui).toBeTruthy();
    const expectedLiveShareKeys = [
      'color_indigo', 'color_teal', 'color_amber', 'color_rose', 'color_blue', 'color_violet',
      'group_color_picker_aria', 'group_color_select_aria', 'edit_group_color_aria', 'group_color_updated',
      'auto_balance_count_aria', 'auto_balance_option', 'auto_balance_btn', 'auto_balance_existing_btn',
      'auto_balance_existing_aria', 'auto_balance_done_toast', 'auto_balance_empty_toast',
      'presets_heading', 'presets_privacy_note', 'preset_name_placeholder', 'preset_name_aria',
      'preset_include_codenames', 'preset_save_btn', 'preset_load_btn', 'preset_load_aria',
      'preset_delete_aria', 'preset_saved_toast', 'preset_loaded_toast', 'preset_deleted_toast',
      'preset_need_groups_toast', 'shortcuts_heading', 'shortcuts_input_guard_note',
      'shortcut_push_desc', 'shortcut_focus_desc', 'shortcut_screen_lock_desc',
      'shortcut_minimize_desc', 'shortcut_help_desc', 'shortcut_student_hand_desc',
      'shortcut_student_pace_desc', 'shortcut_student_bar_desc', 'shortcut_lock_on',
      'shortcut_lock_off', 'shortcut_pace_on', 'shortcut_pace_off', 'shortcut_hand_lowered',
    ];
    for (const k of expectedLiveShareKeys) {
      expect(typeof ui.live_share?.[k]).toBe('string');
      expect(ui.live_share[k].trim().length).toBeGreaterThan(0);
    }
    expect(typeof ui.live_lesson?.ui?.groups_active_summary).toBe('string');
    expect(typeof ui.live_lesson?.ui?.saved_presets_count).toBe('string');
  });
});
