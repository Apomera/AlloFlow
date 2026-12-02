import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React, ReactDOMClient, act, LS;
let host, root;

beforeAll(() => {
  React = require(resolve(MODULES_DIR, 'react'));
  ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
  ({ act } = require(resolve(MODULES_DIR, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('live_share_module.js');
  LS = window.AlloModules?.LiveShareView;
  if (!LS) throw new Error('LiveShareView did not register on window.AlloModules');
});

beforeEach(() => {
  localStorage.clear();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
});

afterEach(() => {
  try { act(() => root.unmount()); } catch (_) {}
  host.remove();
  vi.useRealTimers();
});

// In-memory simulated Matchmaker WebSocket + WebRTC PeerConnection pair so we can verify
// the full Teacher <-> Student P2P protocol end-to-end and assert ZERO PII crosses signaling!
function createSimulatedNetwork(transportKind = 'host') {
  const signalLog = [];
  const sockets = new Map(); // role/peerId -> ws
  let nextPeerSeq = 1;
  const peerPairs = [];

  class FakeWebSocket {
    constructor(url) {
      this.url = url;
      this.readyState = 1;
      const u = new URL(url);
      this.role = u.searchParams.get('role');
      this.room = u.searchParams.get('room');
      this.secret = u.searchParams.get('secret');
      this.peerId = this.role === 'teacher' ? 'teacher' : `p_0000000${nextPeerSeq++}`;
      sockets.set(this.peerId, this);
      queueMicrotask(() => {
        this.onmessage?.({ data: JSON.stringify({ type: 'welcome', role: this.role, peerId: this.peerId, hostToken: 'hosttok1234567890', expiresAt: Date.now() + 3600_000 }) });
        if (this.role === 'student') {
          sockets.get('teacher')?.onmessage?.({ data: JSON.stringify({ type: 'peer-joined', peerId: this.peerId }) });
        }
      });
    }
    send(raw) {
      signalLog.push({ from: this.peerId, raw: String(raw) });
      const msg = JSON.parse(String(raw));
      if (this.role === 'teacher' && msg.to) {
        const target = sockets.get(msg.to);
        if (target) {
          queueMicrotask(() => target.onmessage?.({ data: JSON.stringify({ ...msg, from: 'teacher' }) }));
        }
      } else if (this.role === 'student') {
        const teacher = sockets.get('teacher');
        if (teacher) {
          queueMicrotask(() => teacher.onmessage?.({ data: JSON.stringify({ ...msg, from: this.peerId }) }));
        }
      }
    }
    close() { this.readyState = 3; }
  }

  function makeChannelPair() {
    const a = { readyState: 'open', bufferedAmount: 0, onopen: null, onmessage: null, onclose: null, send(d) { queueMicrotask(() => b.onmessage?.({ data: d })); }, close() { this.readyState = 'closed'; b.readyState = 'closed'; b.onclose?.(); } };
    const b = { readyState: 'open', bufferedAmount: 0, onopen: null, onmessage: null, onclose: null, send(d) { queueMicrotask(() => a.onmessage?.({ data: d })); }, close() { this.readyState = 'closed'; a.readyState = 'closed'; a.onclose?.(); } };
    return [a, b];
  }

  class FakeRTCPeerConnection {
    constructor(cfg) {
      this.cfg = cfg;
      this.iceConnectionState = 'connected';
      this._dc = null;
      this._remoteDc = null;
      peerPairs.push(this);
    }
    createDataChannel(label) {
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
        // Attach the matching teacher's remote data channel to this student PC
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
        ['lc1', { id: 'lc1', type: 'local-candidate', candidateType: transportKind }],
        ['rc1', { id: 'rc1', type: 'remote-candidate', candidateType: transportKind }]
      ]);
    }
    close() { this.iceConnectionState = 'closed'; }
  }

  return { FakeWebSocket, FakeRTCPeerConnection, signalLog };
}

describe('Live Class Share — URL privacy, STUN default, and district TURN', () => {
  it('strips Firebase handoff and mailbox params from Live Share QR URLs', () => {
    const url = LS.buildLiveShareUrl({
      baseUrl: 'https://alloflow.dev/app/?fb=secret_firebase_blob&mb=https://script.google.com/macros/s/abc/exec#apiKey=123',
      code: 'K7M4P',
      secret: 'AbCdEfGhIjKlMnOpQrSt1234',
      matchmakerUrl: 'https://match.school.edu',
      pinRequired: true
    });
    expect(url).toContain('liveShare=K7M4P');
    expect(url).toContain('s=AbCdEfGhIjKlMnOpQrSt1234');
    expect(url).toContain('pin=1');
    expect(url).toContain('mm=wss%3A%2F%2Fmatch.school.edu%2Fws');
    expect(url).not.toContain('fb=');
    expect(url).not.toContain('mb=');
    expect(url).not.toContain('apiKey');

    const parsed = LS.parseLiveShareParams(new URL(url));
    expect(parsed).toEqual({
      code: 'K7M4P',
      secret: 'AbCdEfGhIjKlMnOpQrSt1234',
      matchmakerUrl: 'wss://match.school.edu/ws',
      pinRequired: true,
      allowFirstNames: false
    });

    const withFirstNames = LS.buildLiveShareUrl({
      baseUrl: 'https://alloflow.dev/app/',
      code: 'K7M4P',
      secret: 'AbCdEfGhIjKlMnOpQrSt1234',
      matchmakerUrl: 'wss://match.school.edu/ws',
      allowFirstNames: true
    });
    expect(withFirstNames).toContain('fn=1');
    expect(LS.parseLiveShareParams(new URL(withFirstNames))?.allowFirstNames).toBe(true);
  });

  it('defaults to Cloudflare STUN only (no AlloFlow TURN) and merges optional district TURN', () => {
    const defaultCfg = LS.getLiveShareRtcConfig();
    expect(defaultCfg.iceServers).toEqual([{ urls: ['stun:stun.cloudflare.com:3478'] }]);

    const withTurn = LS.getLiveShareRtcConfig(JSON.stringify({
      urls: 'turns:turn.district.edu:443',
      username: 'district-user',
      credential: 'temp-cred'
    }));
    expect(withTurn.iceServers).toHaveLength(2);
    expect(withTurn.iceServers[1].urls).toBe('turns:turn.district.edu:443');
  });
});

describe('Live Class Share — Teacher Hub <-> Student Client P2P end-to-end', () => {
  it('connects P2P with PIN, sends codename ONLY over DataChannel, pushes chunked lesson, syncs docs & answers, and clears class data', async () => {
    const net = createSimulatedNetwork('host');
    const teacherUpdates = [];
    const receivedResources = [];

    const hub = LS.createLiveShareTeacherHub({
      code: 'M4N7Q',
      secret: 'SecretTokenValue12345678',
      pin: '4821',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      encodePack: async (item) => JSON.stringify(item),
      splitChunks: (s) => [s.slice(0, 20), s.slice(20)],
      onStateChange: (snap) => teacherUpdates.push(snap)
    });
    await hub.start();

    // 1. Student with wrong PIN is rejected over P2P
    let badStatus = '';
    const badStudent = LS.createLiveShareStudentClient({
      code: 'M4N7Q',
      secret: 'SecretTokenValue12345678',
      codename: 'Sneaky Badger',
      pin: '0000',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
      onStateChange: (snap) => { badStatus = snap.status; }
    });
    badStudent.connect();
    await new Promise(r => setTimeout(r, 30));
    expect(badStatus).toBe('pin_rejected');

    // 2. Legitimate student joins with correct PIN
    let studentSnap = null;
    const student = LS.createLiveShareStudentClient({
      code: 'M4N7Q',
      secret: 'SecretTokenValue12345678',
      codename: 'Solar Otter',
      pin: '4821',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
      onStateChange: (snap) => { studentSnap = snap; },
      onResource: (item, flags) => receivedResources.push({ item, flags })
    });
    student.connect();
    await new Promise(r => setTimeout(r, 40));

    expect(studentSnap.status).toBe('connected');
    expect(studentSnap.transport).toBe('direct');
    expect(hub.getSnapshot().peers.some(p => p.codename === 'Solar Otter' && p.verified && p.transport === 'direct')).toBe(true);

    // 3. Push a chunked lesson over P2P
    const pushRes = await hub.pushResource({ id: 'res-1', type: 'simplified', title: 'Photosynthesis (Grade 5)', body: 'Plants make food using sunlight.' });
    await new Promise(r => setTimeout(r, 30));
    expect(pushRes).toEqual({ delivered: 1, failed: 0, total: 1 });
    expect(receivedResources).toHaveLength(1);
    expect(receivedResources[0].item.title).toBe('Photosynthesis (Grade 5)');

    // 4. Unified single-channel Session Adapter syncs Live Poll doc over the SAME DataChannel
    const pollSnaps = [];
    const sessRef = student.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'M4N7Q']);
    student.sessionAdapter.onSnapshot(sessRef, (snap) => { if (snap.exists()) pollSnaps.push(snap.data()); });
    const teacherSessRef = hub.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'M4N7Q']);
    await hub.sessionAdapter.setDoc(teacherSessRef, { activePoll: { question: 'What pigment captures light?', options: ['Chlorophyll', 'Water'] } });
    await new Promise(r => setTimeout(r, 30));
    expect(pollSnaps[pollSnaps.length - 1]?.activePoll?.question).toBe('What pigment captures light?');

    // 5. Student raises hand & sends an answer -> lands in teacher RAM only, wiped by clearClassData()
    student.setHandRaised(true);
    student.sendAnswer('res-1', { choice: 'Chlorophyll' });
    await new Promise(r => setTimeout(r, 30));
    expect(hub.getSnapshot().peers.find(p => p.codename === 'Solar Otter')?.handRaised).toBe(true);
    expect(hub.getResponses()).toHaveLength(1);
    expect(hub.getResponses()[0].payload).toEqual({ choice: 'Chlorophyll' });

    hub.clearClassData();
    expect(hub.getResponses()).toHaveLength(0);
    expect(hub.getSnapshot().peers.find(p => p.codename === 'Solar Otter')?.handRaised).toBe(false);

    // 6. PRIVACY INVARIANT: ZERO codenames, PINs, lesson text, or answers ever touched the Matchmaker WebSocket!
    const allSignalingText = net.signalLog.map(x => x.raw).join('\n');
    expect(allSignalingText).not.toContain('Solar Otter');
    expect(allSignalingText).not.toContain('Sneaky Badger');
    expect(allSignalingText).not.toContain('4821');
    expect(allSignalingText).not.toContain('Photosynthesis');
    expect(allSignalingText).not.toContain('Chlorophyll');

    hub.endSession();
    student.disconnect();
  });

  it('shows blocked-network Lesson File fallback in LiveShareStudentJoin when direct connection times out', () => {
    vi.useFakeTimers();
    const onOpenLessonFileFallback = vi.fn();

    act(() => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'R5T8W', secret: 'SecretTokenValue12345678', matchmakerUrl: '', pinRequired: false },
        onOpenLessonFileFallback
      }));
    });

    // Clicking Join with no matchmaker/network immediately enters blocked fallback state
    act(() => host.querySelector('[data-live-share-join-btn]').click());
    expect(host.querySelector('[data-live-share-blocked]')).toBeTruthy();
    act(() => host.querySelector('[data-live-share-get-file]').click());
    expect(onOpenLessonFileFallback).toHaveBeenCalledOnce();
  });

  it('wires LiveSharePanel, LiveShareStudentJoin, lazy loader, session bridge, and SessionStartOptionsView in host', () => {
    const anti = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    const screens = readFileSync(resolve('view_cold_path_screens_source.jsx'), 'utf8');
    expect(anti).toContain('window.__alloLazyLiveShareView');
    expect(anti).toContain('moduleKey="LiveSharePanel"');
    expect(anti).toContain('moduleKey="LiveShareStudentJoin"');
    expect(anti).toContain('onOpenLiveShare: () => setShowLiveSharePanel(true)');
    expect(anti).toContain('function _applyLiveShareSessionAdapter()');
    expect(anti).toContain('window.__alloActiveLiveShareAdapter');
    expect(anti).toContain('{!hasSelectedRole && hasSelectedMode && !liveShareStudentParams && (');
    expect(anti).toContain('{isBotVisible && !_remediationMode && !liveShareStudentParams && (');
    expect(screens).toContain('data-session-start-live-share');
    expect(screens).toContain('Live, right now');
    expect(screens).toContain('Later, on their own');
  });

  it('formats CSV response exports cleanly and neutralizes spreadsheet formula injection', () => {
    const csv = LS.formatLiveShareResponsesCsv([
      { receivedAt: Date.UTC(2026, 11, 1, 15, 0, 0), codename: 'Solar Otter', resourceId: 'res-1', payload: { choice: 'Chlorophyll' } },
      { receivedAt: Date.UTC(2026, 11, 1, 15, 1, 0), codename: '=CMD()', resourceId: 'res-2', payload: '+1+1, "quoted"' }
    ]);
    const lines = csv.split('\r\n');
    expect(lines[0]).toBe('timestamp,codename,resourceId,answer');
    expect(lines[1]).toContain('Solar Otter,res-1,Chlorophyll');
    expect(lines[2]).toContain("'=CMD()");
    expect(lines[2]).toContain('"\'+1+1, ""quoted"""');
  });

  it('runs the zero-server in-browser WebRTC self-test and classifies DataChannel + STUN candidates', async () => {
    const net = createSimulatedNetwork('host');
    class ProbeRTCPeerConnection extends net.FakeRTCPeerConnection {
      async setLocalDescription(d) {
        await super.setLocalDescription(d);
        if (this.cfg && Array.isArray(this.cfg.iceServers) && this.cfg.iceServers.length > 0) {
          queueMicrotask(() => {
            this.onicecandidate?.({ candidate: { candidate: 'candidate:1 1 udp 2122260223 192.168.1.5 54321 typ host' } });
            this.onicecandidate?.({ candidate: { candidate: 'candidate:2 1 udp 1686052607 203.0.113.5 54321 typ srflx raddr 192.168.1.5 rport 54321' } });
            this.onicecandidate?.({ candidate: null });
          });
        }
      }
    }

    const res = await LS.runLiveShareSelfTest({
      RTCPeerConnectionImpl: ProbeRTCPeerConnection,
      timeoutMs: 1000
    });
    expect(res.webrtcAvailable).toBe(true);
    expect(res.dataChannelOk).toBe(true);
    expect(res.hostCandidate).toBe(true);
    expect(res.srflxCandidate).toBe(true);
    expect(res.verdict).toBe('ready');
    expect(res.summary).toContain('Ready for Live Class Share');
  });

  it('supports pushAllResources for multi-item lesson packs and syncs all pushed items to late joiners', async () => {
    const net = createSimulatedNetwork('host');
    const firstReceived = [];
    const lateReceived = [];

    const hub = LS.createLiveShareTeacherHub({
      code: 'P7Q2X',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      encodePack: async (item) => JSON.stringify(item),
      splitChunks: (s) => [s],
      registerGlobalAdapter: false
    });
    await hub.start();

    const s1 = LS.createLiveShareStudentClient({
      code: 'P7Q2X',
      secret: 'SecretTokenValue12345678',
      codename: 'Bright Lynx',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
      registerGlobalAdapter: false,
      onResource: (item, flags) => firstReceived.push({ item, flags })
    });
    s1.connect();
    await new Promise(r => setTimeout(r, 35));

    const pack = [
      { id: 'item-1', type: 'simplified', title: 'Reading' },
      { id: 'item-2', type: 'glossary', title: 'Vocabulary' }
    ];
    const packRes = await hub.pushAllResources(pack, { openId: 'item-1' });
    await new Promise(r => setTimeout(r, 35));
    expect(packRes.itemsSent).toBe(2);
    expect(firstReceived).toHaveLength(2);
    expect(firstReceived.find(x => x.item.id === 'item-1')?.flags.open).toBe(true);
    expect(firstReceived.find(x => x.item.id === 'item-2')?.flags.quiet).toBe(true);

    // Late joiner automatically receives both pushed items
    const s2 = LS.createLiveShareStudentClient({
      code: 'P7Q2X',
      secret: 'SecretTokenValue12345678',
      codename: 'Kind Heron',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
      registerGlobalAdapter: false,
      onResource: (item, flags) => lateReceived.push({ item, flags })
    });
    s2.connect();
    await new Promise(r => setTimeout(r, 45));
    expect(lateReceived).toHaveLength(2);

    hub.endSession();
    s1.disconnect();
    s2.disconnect();
  });

  it('renders SVG QR, minimizes LiveSharePanel into a non-blocking dock without ending class, and gates first-name input in StudentJoin', async () => {
    const endSpy = vi.fn();
    const pushSpy = vi.fn(async () => ({ delivered: 1, failed: 0, total: 1 }));
    let emitState = () => {};
    const fakeHub = {
      start: async () => {
        emitState({
          code: 'B4C9D',
          secret: 'SecretTokenValue12345678',
          pin: '',
          allowFirstNames: false,
          matchmakerUrl: 'wss://match.test/ws',
          status: 'live',
          lastError: '',
          expiresAt: Date.now() + 3600_000,
          peers: [{ peerId: 'p_1', codename: 'Wise Owl', state: 'open', transport: 'direct', verified: true, handRaised: true, answerCount: 1 }],
          responses: [{ receivedAt: Date.now(), codename: 'Wise Owl', resourceId: 'r1', payload: { choice: 'A' } }]
        });
      },
      pushResource: pushSpy,
      pushAllResources: async () => ({ itemsSent: 2, delivered: 2, failed: 0, total: 1 }),
      removePeer: vi.fn(),
      clearClassData: vi.fn(),
      endSession: endSpy,
      getSnapshot: () => ({ code: 'B4C9D', status: 'connecting', peers: [], responses: [], lastError: '' }),
      getResponses: () => [{ receivedAt: Date.now(), codename: 'Wise Owl', resourceId: 'r1', payload: { choice: 'A' } }],
      buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=B4C9D&s=SecretTokenValue12345678'
    };

    const prevQr = window.__alloMakeQrSvg;
    window.__alloMakeQrSvg = async () => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>';

    try {
      localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
      const onClose = vi.fn();
      act(() => {
        root.render(React.createElement(LS.LiveSharePanel, {
          onClose,
          activeResource: { id: 'r1', title: 'Cell Biology' },
          history: [{ id: 'r1', title: 'Cell Biology' }, { id: 'r2', title: 'Cell Glossary' }],
          createHub: (opts) => { emitState = opts.onStateChange; return fakeHub; }
        }));
      });

      await act(async () => {
        host.querySelector('[data-live-share-start]').click();
        await Promise.resolve();
      });
      expect(host.querySelector('[data-live-share-qr-img]')?.getAttribute('src')).toContain('data:image/svg+xml');
      expect(host.querySelector('[data-live-share-push-all]')).toBeTruthy();

      // Open projector mode and close it cleanly
      act(() => host.querySelector('[data-live-share-project-qr]').click());
      expect(host.querySelector('[data-live-share-projector]')).toBeTruthy();
      act(() => host.querySelector('[data-live-share-projector-close]').click());
      expect(host.querySelector('[data-live-share-projector]')).toBeNull();

      // Minimizing while live switches to floating dock WITHOUT closing or ending the WebRTC session!
      act(() => host.querySelector('[data-live-share-minimize]').click());
      expect(host.querySelector('[data-live-share-dock]')).toBeTruthy();
      expect(onClose).not.toHaveBeenCalled();
      expect(endSpy).not.toHaveBeenCalled();

      // Can push directly from the floating dock!
      await act(async () => {
        host.querySelector('[data-live-share-dock-push]').click();
      });
      expect(pushSpy).toHaveBeenCalledOnce();

      // Expand back and verify codename-only vs allowFirstNames gating in StudentJoin
      act(() => host.querySelector('[data-live-share-dock-expand]').click());
      expect(host.querySelector('[data-live-share-panel]')).toBeTruthy();

      // StudentJoin hides first-name field by default
      act(() => {
        root.render(React.createElement(LS.LiveShareStudentJoin, {
          params: { code: 'B4C9D', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: false, allowFirstNames: false }
        }));
      });
      expect(host.querySelector('[data-live-share-first-name-input]')).toBeNull();

      // StudentJoin reveals optional first-name field ONLY when teacher enabled allowFirstNames
      act(() => {
        root.render(React.createElement(LS.LiveShareStudentJoin, {
          params: { code: 'B4C9D', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: false, allowFirstNames: true }
        }));
      });
      expect(host.querySelector('[data-live-share-first-name-input]')).toBeTruthy();
    } finally {
      window.__alloMakeQrSvg = prevQr;
    }
  });

  it('preserves SVGs and small images 100% lossless and only optimizes oversized raster data URIs when savings >= 20%', async () => {
    const transcodeCalls = [];
    const svgUri = 'data:image/svg+xml;base64,' + 'A'.repeat(400_000);
    const smallPng = 'data:image/png;base64,' + 'B'.repeat(50_000);
    const hugePng = 'data:image/png;base64,' + 'C'.repeat(400_000);
    const marginalPng = 'data:image/png;base64,' + 'D'.repeat(400_000);

    const optimized = await LS.optimizePackMediaForP2P(
      { id: 'img-pack', svgUri, smallPng, hugePng, marginalPng },
      {
        transcodeImage: async (uri, opts) => {
          transcodeCalls.push({ len: uri.length, opts });
          if (uri === hugePng) return 'data:image/webp;base64,' + 'W'.repeat(120_000); // 70% smaller -> accepted
          return 'data:image/webp;base64,' + 'M'.repeat(390_000); // <20% savings -> rejected, keep original!
        }
      }
    );

    expect(optimized.svgUri).toBe(svgUri);
    expect(optimized.smallPng).toBe(smallPng);
    expect(optimized.hugePng.startsWith('data:image/webp;base64,')).toBe(true);
    expect(optimized.marginalPng).toBe(marginalPng);
    expect(transcodeCalls).toHaveLength(2);
    expect(transcodeCalls[0].opts).toEqual({ maxDim: 1440, quality: 0.86 });
  });

  it('runs Quick Pulse check-in over DTLS, updates live tallies, populates CSV timestamps, and wipes replies on clearClassData', async () => {
    const net = createSimulatedNetwork('host');
    const hub = LS.createLiveShareTeacherHub({
      code: 'Q8R3V',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      persistSession: false
    });
    await hub.start();

    let studentSnap = null;
    const student = LS.createLiveShareStudentClient({
      code: 'Q8R3V',
      secret: 'SecretTokenValue12345678',
      codename: 'Gentle Robin',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      onStateChange: (snap) => { studentSnap = snap; }
    });
    student.connect();
    await new Promise(r => setTimeout(r, 35));

    hub.sendPulsePrompt({ question: 'Ready for the quiz?', options: ['✅ Got it', '⏳ Need a moment'] });
    await new Promise(r => setTimeout(r, 25));
    expect(studentSnap.activePulse?.question).toBe('Ready for the quiz?');

    student.sendPulseReply('✅ Got it');
    await new Promise(r => setTimeout(r, 25));
    expect(hub.getSnapshot().activePulse?.counts['✅ Got it']).toBe(1);
    expect(hub.getSnapshot().activePulse?.totalReplies).toBe(1);

    const csv = LS.formatLiveShareResponsesCsv(hub.getResponses());
    expect(csv).toContain('Gentle Robin');
    expect(csv).toContain('✅ Got it');
    expect(csv).toMatch(/\d{4}-\d{2}-\d{2}T/); // Real ISO timestamp populated

    // Privacy check: pulse prompt & reply never crossed signaling WebSocket
    const allSignaling = net.signalLog.map(x => x.raw).join('\n');
    expect(allSignaling).not.toContain('Ready for the quiz');
    expect(allSignaling).not.toContain('Gentle Robin');

    hub.clearClassData();
    expect(hub.getSnapshot().activePulse?.totalReplies).toBe(0);
    expect(hub.getResponses()).toHaveLength(0);

    hub.clearPulsePrompt();
    await new Promise(r => setTimeout(r, 25));
    expect(studentSnap.activePulse).toBeNull();

    hub.endSession();
    student.disconnect();
  });

  it('auto-reconnects Teacher signaling WebSocket with hostToken after a Wi-Fi drop without disconnecting existing students', async () => {
    const openedUrls = [];
    const createdSockets = [];
    class DropSocket {
      constructor(url) {
        this.url = url;
        this.readyState = 1;
        openedUrls.push(url);
        createdSockets.push(this);
        queueMicrotask(() => {
          this.onmessage?.({ data: JSON.stringify({ type: 'welcome', role: 'teacher', peerId: 'teacher', hostToken: 'hosttok_reclaim_1234', expiresAt: Date.now() + 3600_000 }) });
        });
      }
      send() {}
      close() { this.readyState = 3; }
    }

    const hub = LS.createLiveShareTeacherHub({
      code: 'W2X5Y',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: DropSocket,
      reconnectBaseMs: 20,
      registerGlobalAdapter: false,
      persistSession: false
    });
    await hub.start();
    await new Promise(r => setTimeout(r, 20));
    expect(hub.getSnapshot().status).toBe('live');

    // Simulate sudden Wi-Fi socket drop
    createdSockets[0].readyState = 3;
    createdSockets[0].onclose?.();
    expect(hub.getSnapshot().reconnecting).toBe(true);

    // Backoff timer opens replacement socket WITH hostToken to reclaim room
    await new Promise(r => setTimeout(r, 500));
    expect(openedUrls.length).toBeGreaterThanOrEqual(2);
    expect(openedUrls[1]).toContain('hostToken=hosttok_reclaim_1234');
    expect(hub.getSnapshot().reconnecting).toBe(false);
    expect(hub.getSnapshot().status).toBe('live');

    hub.endSession();
  });

  it('renders student multi-lesson pack switcher chips, inline Quick Pulse bar, and non-blocking reconnect banner without hiding open work', async () => {
    let emitState = () => {};
    let pushToStudent = () => {};
    const opened = [];
    const replySpy = vi.fn();
    const reconnectSpy = vi.fn();

    act(() => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'Z9K4M', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: false },
        onResource: (item) => opened.push(item.id),
        createClient: (opts) => {
          emitState = opts.onStateChange;
          pushToStudent = opts.onResource;
          return {
            connect: () => {
              emitState({
                code: 'Z9K4M',
                codename: 'Swift Puffin',
                status: 'connected',
                transport: 'direct',
                handRaised: false,
                hasConnectedOnce: true,
                activePulse: { id: 'P1', question: 'Make sense?', options: ['✅ Got it', '❓ Question'] },
                myPulseChoice: ''
              });
            },
            reconnectNow: reconnectSpy,
            setHandRaised: vi.fn(),
            sendPulseReply: replySpy,
            disconnect: vi.fn(),
            getSnapshot: () => ({ code: 'Z9K4M', codename: 'Swift Puffin', status: 'connecting', transport: 'unknown', handRaised: false, hasConnectedOnce: false, activePulse: null, myPulseChoice: '' })
          };
        }
      }));
    });

    act(() => host.querySelector('[data-live-share-join-btn]').click());
    expect(host.querySelector('[data-live-share-student-bar]')).toBeTruthy();
    expect(host.querySelector('[data-live-share-student-pulse]')).toBeTruthy();

    // Tap a Quick Pulse choice
    act(() => host.querySelector('[data-live-share-pulse-choice="✅ Got it"]').click());
    expect(replySpy).toHaveBeenCalledWith('✅ Got it');

    // Receive 2 lessons -> multi-lesson pack switcher chips appear on the sticky bar
    act(() => {
      pushToStudent({ id: 'l1', title: 'Reading Passage', type: 'simplified' }, { open: true });
      pushToStudent({ id: 'l2', title: 'Vocabulary Cards', type: 'glossary' }, { open: false, quiet: true });
    });
    expect(host.querySelector('[data-live-share-student-pack-switcher]')).toBeTruthy();
    act(() => host.querySelector('[data-live-share-student-pack-chip="l2"]').click());
    expect(opened[opened.length - 1]).toBe('l2');

    // Drop into reconnecting state -> stays in non-blocking sticky bar (NOT blocking full-screen modal!)
    act(() => {
      emitState({
        code: 'Z9K4M',
        codename: 'Swift Puffin',
        status: 'reconnecting',
        transport: 'direct',
        handRaised: false,
        hasConnectedOnce: true,
        activePulse: null,
        myPulseChoice: ''
      });
    });
    expect(host.querySelector('[data-live-share-student-bar]')).toBeTruthy();
    expect(host.querySelector('[data-live-share-student-join]')).toBeNull();
    act(() => host.querySelector('[data-live-share-reconnect-now]').click());
    expect(reconnectSpy).toHaveBeenCalledOnce();
  });
});
