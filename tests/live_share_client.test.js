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
function createSimulatedNetwork(transportKind = 'host', districtTurn = false) {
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
        this.onmessage?.({ data: JSON.stringify({ type: 'welcome', role: this.role, peerId: this.peerId, districtTurn, hostToken: 'hosttok1234567890', expiresAt: Date.now() + 3600_000 }) });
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
    setConfiguration(cfg) { this.cfg = cfg; }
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

  return { FakeWebSocket, FakeRTCPeerConnection, signalLog, sockets, peerPairs };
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
      teacherPublicKey: '', // fec534c0da: optional E2EE teacher key (tk=); none in this link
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

  it.each([
    ['wss://relay.district.example/ws', true, 2],
    ['wss://relay.district.example/ws', false, 0],
    ['wss://signal.alloflow.dev/ws', true, 0]
  ])('negotiates optional TURN on both peers for %s (advertised %s)', async (matchmakerUrl, advertised, calls) => {
    const net = createSimulatedNetwork('host', advertised);
    const extra = { urls: ['turns:district.example:443?transport=tcp'], username: 'synthetic', credential: 'session-only' };
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ turn: true, ttl: 600, iceServers: [extra] })));
    const options = {
      code: 'P7Q2X', secret: 'SecretTokenValue12345678', matchmakerUrl, fetchImpl,
      WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection, registerGlobalAdapter: false
    };
    const hub = LS.createLiveShareTeacherHub(options);
    const student = LS.createLiveShareStudentClient({ ...options, codename: 'Bright Lynx' });
    try {
      await hub.start();
      student.connect();
      await vi.waitFor(() => {
        expect(net.peerPairs).toHaveLength(2);
        expect(net.peerPairs.some(p => p.localDescription?.type === 'answer')).toBe(true);
      }, { timeout: 3000 });
      expect(fetchImpl).toHaveBeenCalledTimes(calls);
      for (const [url, init] of fetchImpl.mock.calls) {
        expect(url).toBe('https://relay.district.example/ice');
        expect(init).toMatchObject({ method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store' });
        expect(Object.keys(JSON.parse(init.body)).sort()).toEqual(['room', 'secret']);
        expect(init.body.includes(options.secret)).toBe(false);
      }
      for (const peer of net.peerPairs) {
        expect(peer.cfg.iceServers.length).toBe(calls ? 2 : 1);
        if (calls) expect(peer.cfg.iceServers[1]).toEqual(extra);
      }
      expect(JSON.stringify(net.signalLog)).not.toContain(extra.credential);
    } finally {
      hub.endSession();
      student.disconnect();
    }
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
    await vi.waitFor(() => expect(badStatus).toBe('pin_rejected'));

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
    await vi.waitFor(() => {
      expect(studentSnap?.status).toBe('connected');
      expect(studentSnap.transport).toBe('direct');
      expect(hub.getSnapshot().peers.some(p => p.codename === 'Solar Otter' && p.verified && p.transport === 'direct')).toBe(true);
    });

    // 3. Push a chunked lesson over P2P
    const pushRes = await hub.pushResource({ id: 'res-1', type: 'simplified', title: 'Photosynthesis (Grade 5)', body: 'Plants make food using sunlight.' });
    expect(pushRes).toEqual({ delivered: 1, failed: 0, total: 1 });
    await vi.waitFor(() => expect(receivedResources).toHaveLength(1));
    expect(receivedResources[0].item.title).toBe('Photosynthesis (Grade 5)');

    // 4. Unified single-channel Session Adapter syncs Live Poll doc over the SAME DataChannel
    const pollSnaps = [];
    const sessRef = student.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'M4N7Q']);
    student.sessionAdapter.onSnapshot(sessRef, (snap) => { if (snap.exists()) pollSnaps.push(snap.data()); });
    const teacherSessRef = hub.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'M4N7Q']);
    await hub.sessionAdapter.setDoc(teacherSessRef, { activePoll: { question: 'What pigment captures light?', options: ['Chlorophyll', 'Water'] } });
    await vi.waitFor(() => expect(pollSnaps[pollSnaps.length - 1]?.activePoll?.question).toBe('What pigment captures light?'));

    // 5. Student raises hand & sends an answer -> lands in teacher RAM only, wiped by clearClassData()
    student.setHandRaised(true);
    student.sendAnswer('res-1', { choice: 'Chlorophyll' });
    await vi.waitFor(() => {
      expect(hub.getSnapshot().peers.find(p => p.codename === 'Solar Otter')?.handRaised).toBe(true);
      expect(hub.getResponses()).toHaveLength(1);
    });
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
    expect(anti).toMatch(/onOpenLiveShare:\s*\(\)\s*=>[\s\S]{0,400}setShowLiveSharePanel\(true\)/);
    expect(anti).toContain('function _applyLiveShareSessionAdapter()');
    expect(anti).toContain('window.__alloActiveLiveShareAdapter');
    expect(anti).toContain('{!hasSelectedRole && hasSelectedMode && !liveShareStudentParams && (');
    expect(anti).toContain('{isBotVisible && !_remediationMode && !liveShareStudentParams && (');
    expect(screens).toContain('data-session-start-live-share');
    // 674ad195a5 folded the "Live, right now" / "Later" sections into one "Other ways" disclosure.
    expect(screens).toContain('data-session-start-other-ways="true"');
    expect(screens).toContain("_alloS2T('session.other_ways_summary', 'Other ways to teach live or share')");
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

  it('uses the selected pack for the classroom check and falls back for untranslated choices', () => {
    loadAlloModule('view_cold_path_screens_module.js');
    const t = key => key === 'session.readiness.test' ? 'اختبار الاتصال' : key;
    act(() => root.render(React.createElement(window.AlloModules.SessionStartOptionsView, {
      checkMailbox: vi.fn(), standardRoute: 'firebase', X: () => null, t, setShowSessionStartOptions: vi.fn()
    })));
    expect(host.querySelector('[data-classroom-check]').textContent).toBe('اختبار الاتصال');
    expect(host.textContent).toContain('Firebase');
    expect(host.textContent).not.toContain('session.guide.');
  });

  it.each(['arabic', 'chinese_traditional', 'french_canadian', 'haitian_creole', 'spanish_latin_america'])('renders classroom setup and relay errors from the shipped %s pack', async slug => {
    loadAlloModule('view_cold_path_screens_module.js');
    const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
    const t = key => key.split('.').reduce((value, part) => value?.[part], pack);
    act(() => root.render(React.createElement(window.AlloModules.SessionStartOptionsView, {
      checkMailbox: vi.fn(), standardRoute: 'firebase', X: () => null, t, setShowSessionStartOptions: vi.fn()
    })));
    expect(host.querySelector('[data-classroom-check]').textContent).toBe(pack.session.readiness.test);
    expect(host.textContent).toContain(pack.session.guide.intro);
    const result = await LS.checkLiveShareRelay('wss://signal.example.org/ws', {
      t, fetchImpl: async () => ({ ok: true, json: async () => ({}) })
    });
    expect(result.summary).toBe(pack.live_share.relay_wrong.replaceAll('{host}', 'signal.example.org'));
    expect(result.summary).toContain('signal.example.org');
  });

  it('preserves repeated host placeholders in translated relay checks', async () => {
    const result = await LS.checkLiveShareRelay('wss://signal.example.org/ws', {
      t: key => key === 'live_share.relay_wrong' ? '{host} ≠ AlloFlow ({host})' : '',
      fetchImpl: async () => ({ ok: true, json: async () => ({}) })
    });
    expect(result.summary).toBe('signal.example.org ≠ AlloFlow (signal.example.org)');
  });

  it('checks first without a room, then verifies a second device in an isolated short-lived room', async () => {
    loadAlloModule('view_cold_path_screens_module.js');
    const net = createSimulatedNetwork('host');
    let hub, invitation, client;
    const checkMailbox = vi.fn(async () => 'lite');
    const prevQr = window.__alloMakeQrSvg;
    const prevAdapter = window.__alloActiveLiveShareAdapter;
    const api = {
      ...LS, runLiveShareSelfTest: async () => ({dataChannelOk:true, verdict:'ready'}),
      getStoredLiveShareMatchmakerUrl: () => 'wss://match.test/ws',
      checkLiveShareRelay: async () => ({status:'ok'}),
      createLiveShareTeacherHub: vi.fn(opts => {
        hub = LS.createLiveShareTeacherHub({ ...opts, WebSocketImpl:net.FakeWebSocket, RTCPeerConnectionImpl:net.FakeRTCPeerConnection });
        return { ...hub, buildJoinUrl: () => hub.buildJoinUrl('https://alloflow.dev/app/') };
      })
    };
    window.AlloModules.LiveShareView = api;
    window.__alloMakeQrSvg = async link => { invitation = link; return '<svg/>'; };
    try {
      act(() => root.render(React.createElement(window.AlloModules.SessionStartOptionsView, {
        checkMailbox, mailboxKind:'lite', standardRoute:'firebase', X:()=>null, t:()=>'', setShowSessionStartOptions:vi.fn()
      })));
      expect(checkMailbox).not.toHaveBeenCalled();
      await act(async () => host.querySelector('[data-classroom-check]').click());
      expect(host.textContent).toContain('teacher key accepted');
      expect(api.createLiveShareTeacherHub).not.toHaveBeenCalled();
      await act(async () => {
        host.querySelector('[data-classroom-trial]').click();
        await vi.waitFor(() => expect(invitation).toBeTruthy(), {interval:10, timeout:2000});
      });
      expect(api.createLiveShareTeacherHub).toHaveBeenCalledWith(expect.objectContaining({persistSession:false, registerGlobalAdapter:false}));
      expect(invitation).toBeTruthy();
      const entry = LS.parseLiveShareParams(new URL(invitation));
      const onResource = vi.fn();
      client = LS.createLiveShareStudentClient({ ...entry, codename:'Test Device', onResource, registerGlobalAdapter:false,
        WebSocketImpl:net.FakeWebSocket, RTCPeerConnectionImpl:net.FakeRTCPeerConnection });
      await act(async () => {
        client.connect();
        await vi.waitFor(() => expect(hub.getSnapshot().status).toBe('ended'), {interval:10, timeout:2000});
      });
      expect(host.textContent).toContain('Test room closed');
      expect(hub.getSnapshot().status).toBe('ended');
      expect(window.__alloActiveLiveShareAdapter).toBe(prevAdapter);
      expect(onResource).not.toHaveBeenCalled();
      expect(host.querySelector('[data-classroom-readiness] img')).toBeNull();
    } finally {
      client?.disconnect();
      if (hub && hub.getSnapshot().status !== 'ended') hub.endSession();
      window.AlloModules.LiveShareView = LS;
      window.__alloMakeQrSvg = prevQr;
    }
  });

  it('closes the test on timeout or unmount and keeps errors free of private connection details', async () => {
    vi.useFakeTimers();
    loadAlloModule('view_cold_path_screens_module.js');
    const endSession = vi.fn();
    const relayCheck = vi.fn(async () => ({status:'ok'}));
    window.AlloModules.LiveShareView = {
      ...LS, runLiveShareSelfTest: async () => ({dataChannelOk:true}),
      getStoredLiveShareMatchmakerUrl: () => 'wss://match.test/ws',
      checkLiveShareRelay: relayCheck,
      createLiveShareTeacherHub: () => ({ start: async () => {}, endSession })
    };
    try {
      act(() => root.render(React.createElement(window.AlloModules.SessionStartOptionsView, {
        checkMailbox:async () => { throw Error('private-test-token'); }, mailboxKind:'lite', X:()=>null, t:()=>'', setShowSessionStartOptions:vi.fn()
      })));
      await act(async () => host.querySelector('[data-classroom-check]').click());
      expect(host.textContent).toContain('Could not confirm the saved mailbox');
      expect(host.textContent).not.toContain('private-test-token');
      await act(async () => host.querySelector('[data-classroom-trial]').click());
      act(() => { vi.advanceTimersByTime(120000); });
      expect(endSession).toHaveBeenCalledOnce();
      expect(host.textContent).toContain('No verified join');
      relayCheck.mockResolvedValueOnce({status:'blocked'});
      await act(async () => host.querySelector('[data-classroom-check]').click());
      expect(host.querySelector('[data-classroom-trial]')).toBeNull();
      await act(async () => host.querySelector('[data-classroom-check]').click());
      await act(async () => host.querySelector('[data-classroom-trial]').click());
      act(() => root.render(null));
      expect(endSession).toHaveBeenCalledTimes(2);
    } finally { window.AlloModules.LiveShareView = LS; }
  });

  it('queues the selected adaptation when the safety projection adds its original first', async () => {
    const original = { id: 'original', type: 'simplified', data: 'Original passage.' };
    const adapted = { id: 'adapted', type: 'simplified', data: 'Shorter passage.' };
    const pushResource = vi.fn(async () => ({ delivered: 1, total: 1 }));
    const snap = { code: 'B4C9D', status: 'live', peers: [], responses: [], groups: [] };
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    act(() => root.render(React.createElement(LS.LiveSharePanel, {
      activeResource: adapted, history: [original, adapted],
      getStudentSafeResources: items => items.length === 1 ? [original, ...items] : items,
      createHub: opts => ({ start: async () => opts.onStateChange(snap), getSnapshot: () => snap,
        endSession: vi.fn(), buildJoinUrl: () => '', pushResource }),
    })));
    await act(async () => host.querySelector('[data-live-share-auto-push]').click());
    await act(async () => host.querySelector('[data-live-share-start]').click());
    expect(pushResource).toHaveBeenCalledWith(adapted, { open: true });
  });

  it('renders Japanese group messages in local word order and keeps mixed-script names literal', async () => {
    const pack = JSON.parse(readFileSync(resolve('lang/japanese.js'), 'utf8'));
    const t = key => key.split('.').reduce((value, part) => value?.[part], pack);
    const group = { id: 'g1', name: 'نور A-3 $& {total}', memberCount: 3 };
    const snap = { code: 'B4C9D', status: 'live', peers: [], responses: [], groups: [group] };
    const pushResourceToGroup = vi.fn()
      .mockResolvedValueOnce({ staged: true })
      .mockResolvedValueOnce({ delivered: 2, total: 3 });
    const createHub = opts => ({
      start: async () => opts.onStateChange(snap), getSnapshot: () => snap,
      endSession: vi.fn(), buildJoinUrl: () => '', pushResourceToGroup
    });
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    act(() => root.render(React.createElement(LS.LiveSharePanel, {
      createHub, t, activeResource: { id: 'r1', title: 'Reading' }
    })));
    await act(async () => host.querySelector('[data-live-share-start]').click());
    const send = host.querySelector('[data-live-share-group-send-quick="g1"]');
    expect(send.getAttribute('aria-label')).toBe('「' + group.name + '」に送信');
    await act(async () => send.click());
    expect(host.textContent).toContain('「' + group.name + '」への配信を予約しました。');
    await act(async () => send.click());
    expect(host.textContent).toContain('「' + group.name + '」に配信しました（2/3）。');
    expect(host.querySelector('[role="status"] bdi')?.textContent).toBe(group.name);
  });

  it('waits for explicit confirmation before ending a stalled room and switching to the mailbox', async () => {
    vi.useFakeTimers();
    const onOpenMailbox = vi.fn(), endSession = vi.fn();
    const snap = { code:'B4C9D', status:'live', peers:[], responses:[], lastError:'' };
    const createHub = opts => ({
      start: async () => opts.onStateChange(snap), getSnapshot: () => snap, endSession,
      buildJoinUrl: () => ''
    });
    localStorage.setItem('alloflow_live_share_matchmaker_url','wss://match.test/ws');
    const t = key => key === 'live_share.recovery_counts' ? '{answers} إجابات · {students} طلاب · {answers}' : '';
    act(() => root.render(React.createElement(LS.LiveSharePanel, {createHub,onOpenMailbox,t})));
    expect(host.querySelector('input[type="url"]').dir).toBe('ltr');
    await act(async () => host.querySelector('[data-live-share-start]').click());
    expect(host.querySelector('[data-recovery-choice]')).toBeNull();
    act(() => { vi.advanceTimersByTime(30000); });
    expect(host.textContent).toContain('An empty roster alone');
    act(() => host.querySelector('[data-recovery-choice="mailbox"]').click());
    expect(host.textContent).toContain('0 إجابات · 0 طلاب · 0');
    act(() => host.querySelector('[data-recovery-cancel]').click());
    expect(endSession).not.toHaveBeenCalled();
    act(() => host.querySelector('[data-recovery-toggle]').click());
    act(() => host.querySelector('[data-recovery-choice="mailbox"]').click());
    expect(onOpenMailbox).not.toHaveBeenCalled();
    act(() => host.querySelector('[data-recovery-confirm]').click());
    expect(endSession).toHaveBeenCalledOnce();
    expect(onOpenMailbox).toHaveBeenCalledOnce();
    expect(endSession.mock.invocationCallOrder[0]).toBeLessThan(onOpenMailbox.mock.invocationCallOrder[0]);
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
    await vi.waitFor(() => expect(hub.getSnapshot().peers.some(p =>
      p.codename === 'Bright Lynx' && p.state === 'open')).toBe(true));

    const pack = [
      { id: 'item-1', type: 'simplified', title: 'Reading', data: 'Plants need water.' },
      { id: 'item-2', type: 'glossary', title: 'Vocabulary' }
    ];
    const packRes = await hub.pushAllResources(pack, { openId: 'item-1' });
    await vi.waitFor(() => expect(firstReceived).toHaveLength(2));
    expect(packRes.itemsSent).toBe(2);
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
    await vi.waitFor(() => expect(lateReceived).toHaveLength(2));
    expect(lateReceived.filter(x => x.flags.open).map(x => x.item)).toEqual([pack[0]]);
    expect(lateReceived.find(x => x.item.id === 'item-2')?.flags.quiet).toBe(true);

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
    await vi.waitFor(() => expect(student.getSnapshot().status).toBe('connected'));

    hub.sendPulsePrompt({ question: 'Ready for the quiz?', options: ['✅ Got it', '⏳ Need a moment'] });
    await vi.waitFor(() => expect(studentSnap.activePulse?.question).toBe('Ready for the quiz?'));

    student.sendPulseReply('✅ Got it');
    await vi.waitFor(() => {
      expect(hub.getSnapshot().activePulse?.counts['✅ Got it']).toBe(1);
      expect(hub.getSnapshot().activePulse?.totalReplies).toBe(1);
    });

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
    await vi.waitFor(() => expect(studentSnap.activePulse).toBeNull());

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

  it.each(['acholi', 'chin_falam', 'chin_hakha', 'karen', 'marshallese', 'french_canadian', 'farsi'])('localizes PIN errors, room locks and disconnects in %s', slug => {
    const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
    const labels = pack.live_share;
    const onExit = vi.fn();
    let emit;
    const snapshot = { code: 'Q7P3T', codename: 'Swift Puffin', status: 'connecting', transport: 'direct' };
    act(() => root.render(React.createElement(LS.LiveShareStudentJoin, {
      params: { code: snapshot.code, secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: true },
      t: key => key.split('.').reduce((value, part) => value?.[part], pack),
      onExit,
      createClient: ({ onStateChange }) => {
        emit = (status, hasConnectedOnce = false) => onStateChange({ ...snapshot, status, hasConnectedOnce });
        return { getSnapshot: () => snapshot, connect: vi.fn(), disconnect: vi.fn() };
      }
    })));
    const pin = host.querySelector('[data-live-share-pin-input]');
    expect(pin.closest('label').textContent).toContain(labels.pin_label);
    const entry = pack.modals.entry;
    expect(host.querySelector('[data-live-share-codename-preview]').previousElementSibling.textContent).toBe(entry.your_codename);
    expect(host.querySelector('[data-live-share-codename-adj]').getAttribute('aria-label')).toBe(entry.select_adjective);
    expect(host.querySelector('[data-live-share-codename-animal]').getAttribute('aria-label')).toBe(entry.select_animal);
    const randomize = host.querySelector('[data-live-share-randomize-codename]');
    expect(randomize.title).toBe(entry.randomize_codename);
    expect(randomize.getAttribute('aria-label')).toBe(entry.randomize_codename);
    expect(pin.dir).toBe('ltr');
    act(() => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(pin, '1234');
      pin.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => host.querySelector('[data-live-share-join-btn]').click());
    expect(host.textContent).toContain(labels.connecting_direct);
    act(() => emit('pin_rejected'));
    expect(host.querySelector('[role="alert"]').textContent).toContain(labels.pin_wrong);
    act(() => emit('room_locked'));
    expect(host.querySelector('[data-live-share-room-locked]').textContent).toContain(labels.room_locked_body);
    expect(host.querySelector('[data-live-share-retry-locked]').textContent).toBe(labels.try_again);
    act(() => emit('connected', true));
    for (const [status, message] of [['reconnecting', labels.student_reconnecting], ['teacher_offline', labels.student_teacher_offline]]) {
      act(() => emit(status, true));
      expect(host.querySelector('[data-live-share-student-bar]').textContent).toContain(message);
      expect(host.querySelector('[data-live-share-reconnect-now]').textContent).toContain(labels.reconnect_now);
    }
    act(() => emit('ended', true));
    expect(host.textContent).toContain(labels.session_ended);
    const back = host.querySelector('[role="status"] button');
    expect(back.textContent).toBe(labels.return_home);
    act(() => back.click());
    expect(onExit).toHaveBeenCalledOnce();
  });

  it.each(['acholi', 'chin_falam', 'chin_hakha', 'karen', 'marshallese', 'arabic'])('keeps student actions localized in both %s bar layouts', slug => {
    const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
    const labels = pack.live_share;
    const find = name => host.querySelector('[data-live-share-' + name + ']');
    const state = {
      code: 'Z9K4M', codename: 'Swift Puffin', status: 'connected', transport: 'direct',
      handRaised: false, hasConnectedOnce: true, myPulseChoice: '',
      activePulse: { id: 'P1', question: '2 + 2?', responseType: 'text', options: [] }
    };
    let emit;
    act(() => root.render(React.createElement(LS.LiveShareStudentJoin, {
      params: { code: state.code, secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: false },
      t: key => key.split('.').reduce((value, part) => value?.[part], pack),
      createClient: ({ onStateChange }) => {
        emit = onStateChange;
        return {
          connect: () => emit(state), disconnect: vi.fn(), getSnapshot: () => state,
          setHandRaised: handRaised => emit({ ...state, handRaised })
        };
      }
    })));
    expect(find('join-btn').textContent).toContain(labels.join_class_btn);
    act(() => find('join-btn').click());
    expect(find('raise-hand').textContent).toContain(labels.raise_hand_btn);
    expect(find('student-pulse').getAttribute('aria-label')).toBe(labels.quick_checkin_aria);
    expect(find('pulse-text-input').placeholder).toBe(labels.short_answer_placeholder);
    expect(find('pulse-text-input').nextElementSibling.textContent).toBe(labels.send_reply);
    expect(find('student-bar-collapse').getAttribute('aria-label')).toBe(labels.collapse_student_bar);
    act(() => find('student-bar-collapse').click());
    expect(find('student-bar-uncollapse').getAttribute('aria-label')).toBe(labels.expand_student_bar);
    act(() => find('raise-hand').click());
    expect(find('raise-hand').getAttribute('aria-label')).toBe(labels.hand_raised_btn);
    act(() => emit({ ...state, handRaised: true, myPulseChoice: '4' }));
    expect(find('pulse-text-input').getAttribute('aria-label')).toBe(labels.short_answer_aria);
    expect(find('pulse-text-input').placeholder).toBe(labels.short_answer_sent_placeholder);
    expect(find('pulse-text-input').nextElementSibling.textContent).toBe(labels.update_reply);
    act(() => find('student-bar-uncollapse').click());
    expect(find('raise-hand').textContent).toContain(labels.hand_raised_btn);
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

  it('syncs teacher lowerHand/lowerAllHands over DTLS without clearing responses, sorts raised hands first, shows Pulse replies, dock Copy link, Enter-to-join PIN, and student bar theme CSS', async () => {
    const net = createSimulatedNetwork('host');
    const hub = LS.createLiveShareTeacherHub({
      code: 'H5K9M',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      persistSession: false
    });
    await hub.start();

    let s1Snap = null;
    const s1 = LS.createLiveShareStudentClient({
      code: 'H5K9M',
      secret: 'SecretTokenValue12345678',
      codename: 'Calm Badger',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      onStateChange: (snap) => { s1Snap = snap; }
    });
    s1.connect();
    await vi.waitFor(() => expect(s1Snap?.status).toBe('connected'));

    // Student raises hand and answers -> teacher lowers hand non-destructively -> hand drops on BOTH ends while response stays!
    s1.setHandRaised(true);
    s1.sendAnswer('r1', { choice: 'B' });
    await vi.waitFor(() => {
      expect(hub.getSnapshot().peers[0]?.handRaised).toBe(true);
      expect(hub.getResponses()).toHaveLength(1);
    });
    const peerId = hub.getSnapshot().peers[0].peerId;
    expect(s1Snap.handRaised).toBe(true);

    hub.lowerHand(peerId);
    await vi.waitFor(() => expect(s1Snap.handRaised).toBe(false));
    expect(hub.getSnapshot().peers[0].handRaised).toBe(false);
    expect(hub.getResponses()).toHaveLength(1);

    // lowerAllHands resets raised hands cleanly too
    s1.setHandRaised(true);
    await vi.waitFor(() => expect(hub.getSnapshot().peers[0].handRaised).toBe(true));
    hub.lowerAllHands();
    await vi.waitFor(() => expect(s1Snap.handRaised).toBe(false));
    expect(hub.getSnapshot().peers[0].handRaised).toBe(false);
    expect(hub.getResponses()).toHaveLength(1);
    hub.endSession();
    s1.disconnect();

    // Teacher panel UI: raised hands sorted first, Lower hand / Lower all hands buttons, Pulse individual replies, dock z-[10040] & Copy link
    const lowerHandSpy = vi.fn();
    const lowerAllSpy = vi.fn();
    let emitPanelState = () => {};
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    act(() => {
      root.render(React.createElement(LS.LiveSharePanel, {
        activeResource: { id: 'r1', title: 'Water Cycle' },
        createHub: (opts) => {
          emitPanelState = opts.onStateChange;
          return {
            start: async () => {
              emitPanelState({
                code: 'H5K9M',
                secret: 'SecretTokenValue12345678',
                pin: '',
                matchmakerUrl: 'wss://match.test/ws',
                status: 'live',
                lastError: '',
                peers: [
                  { peerId: 'p1', codename: 'Quiet Seal', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 },
                  { peerId: 'p2', codename: 'Bright Owl', state: 'open', transport: 'direct', verified: true, handRaised: true, answerCount: 1 }
                ],
                responses: [{ receivedAt: Date.now(), codename: 'Bright Owl', resourceId: 'pulse:Check', payload: { choice: 'A' } }],
                activePulse: {
                  id: 'P1',
                  question: 'Check?',
                  options: ['A', 'B'],
                  counts: { A: 1, B: 0 },
                  totalReplies: 1,
                  replies: [{ peerId: 'p2', codename: 'Bright Owl', choice: 'A', at: Date.now() }]
                }
              });
            },
            lowerHand: lowerHandSpy,
            lowerAllHands: lowerAllSpy,
            removePeer: vi.fn(),
            clearClassData: vi.fn(),
            endSession: vi.fn(),
            getSnapshot: () => ({ code: 'H5K9M', status: 'connecting', peers: [], responses: [], lastError: '' }),
            getResponses: () => [],
            buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=H5K9M&s=SecretTokenValue12345678'
          };
        }
      }));
    });
    await act(async () => {
      host.querySelector('[data-live-share-start]').click();
      await Promise.resolve();
    });

    const rosterPeers = Array.from(host.querySelectorAll('[data-live-share-roster-peer]')).map(el => el.getAttribute('data-live-share-roster-peer'));
    expect(rosterPeers).toEqual(['p2', 'p1']); // Raised hand sorted to top!
    expect(host.querySelector('[data-live-share-pulse-details]').textContent).toContain('Bright Owl');
    act(() => host.querySelector('[data-live-share-lower-hand="p2"]').click());
    expect(lowerHandSpy).toHaveBeenCalledWith('p2');
    act(() => host.querySelector('[data-live-share-lower-all-hands]').click());
    expect(lowerAllSpy).toHaveBeenCalledOnce();

    // Minimized dock sits at z-[10040] (above AlloBot) and exposes Copy link
    act(() => host.querySelector('[data-live-share-minimize]').click());
    const dock = host.querySelector('[data-live-share-dock]');
    expect(dock.className).toContain('z-[10040]');
    expect(host.querySelector('[data-live-share-dock-copy]')).toBeTruthy();

    // StudentJoin: Enter key on PIN input submits joinRoom, received pill appears on push, and Dark/HC student bar CSS exists
    const connectSpy = vi.fn();
    let emitStudentState = () => {};
    let pushStudentItem = () => {};
    act(() => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'H5K9M', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: true },
        createClient: (opts) => {
          emitStudentState = opts.onStateChange;
          pushStudentItem = opts.onResource;
          return {
            connect: () => {
              connectSpy(opts.pin);
              emitStudentState({ code: 'H5K9M', codename: opts.codename, status: 'connected', transport: 'direct', handRaised: false, hasConnectedOnce: true, activePulse: null, myPulseChoice: '' });
            },
            disconnect: vi.fn(),
            getSnapshot: () => ({ code: 'H5K9M', codename: opts.codename, status: 'connecting', transport: 'unknown', handRaised: false, hasConnectedOnce: false, activePulse: null, myPulseChoice: '' })
          };
        }
      }));
    });
    const pinInput = host.querySelector('[data-live-share-pin-input]');
    expect(pinInput.dir).toBe('ltr');
    expect(host.querySelector('bdi[dir="ltr"]').textContent).toBe('H5K9M');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(pinInput, '4821');
      pinInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      pinInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(connectSpy).toHaveBeenCalledWith('4821');

    act(() => {
      pushStudentItem({ id: 'res-9', title: 'Ecosystems Quiz', type: 'quiz' }, { open: true });
    });
    expect(host.querySelector('[data-live-share-received-pill]').textContent).toContain('Ecosystems Quiz');
    const styleTag = host.querySelector('style')?.textContent || '';
    expect(styleTag).toContain('.theme-dark [data-live-share-student-bar] .allo-live-share-student-strip');
    expect(styleTag).toContain('.theme-contrast [data-live-share-student-bar] .allo-live-share-student-strip');
  });

  it('broadcasts Eyes-Up attention pause over DTLS (including late joiners), previews live responses + TTL + Esc minimize, and renders non-destructive student pause overlay', async () => {
    const net = createSimulatedNetwork('host');
    const hub = LS.createLiveShareTeacherHub({
      code: 'E8Y4S',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      persistSession: false
    });
    await hub.start();

    let s1Snap = null;
    const s1 = LS.createLiveShareStudentClient({
      code: 'E8Y4S',
      secret: 'SecretTokenValue12345678',
      codename: 'Lucky Falcon',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      onStateChange: (snap) => { s1Snap = snap; }
    });
    s1.connect();
    await vi.waitFor(() => expect(s1.getSnapshot().status).toBe('connected'));

    // Teacher enables Eyes-Up pause -> student receives immediately over DTLS
    hub.setAttentionPause(true, 'Eyes up — look at the whiteboard');
    await vi.waitFor(() => {
      expect(hub.getSnapshot().attentionPaused).toBe(true);
      expect(s1Snap.attentionPaused).toBe(true);
      expect(s1Snap.attentionMessage).toBe('Eyes up — look at the whiteboard');
    });

    // Late joiner immediately receives active Eyes-Up pause state on connect
    let s2Snap = null;
    const s2 = LS.createLiveShareStudentClient({
      code: 'E8Y4S',
      secret: 'SecretTokenValue12345678',
      codename: 'Rapid Wren',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      onStateChange: (snap) => { s2Snap = snap; }
    });
    s2.connect();
    await vi.waitFor(() => expect(s2Snap.attentionPaused).toBe(true));

    // Privacy invariant: Eyes-Up message NEVER crossed the Matchmaker WebSocket!
    const allSignaling = net.signalLog.map(x => x.raw).join('\n');
    expect(allSignaling).not.toContain('whiteboard');
    expect(allSignaling).not.toContain('attention');

    // Teacher resumes -> both students clear cleanly
    hub.setAttentionPause(false);
    await vi.waitFor(() => {
      expect(s1Snap.attentionPaused).toBe(false);
      expect(s2Snap.attentionPaused).toBe(false);
    });
    hub.endSession();
    s1.disconnect();
    s2.disconnect();

    // Teacher Panel UI: TTL pill, Eyes-Up toggle, collapsible recent responses feed, Esc minimizes to dock with dock Eyes-Up button
    const attentionSpy = vi.fn();
    let emitPanelState = () => {};
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    act(() => {
      root.render(React.createElement(LS.LiveSharePanel, {
        activeResource: { id: 'r1', title: 'Solar System' },
        createHub: (opts) => {
          emitPanelState = opts.onStateChange;
          return {
            start: async () => {
              emitPanelState({
                code: 'E8Y4S',
                secret: 'SecretTokenValue12345678',
                pin: '',
                matchmakerUrl: 'wss://match.test/ws',
                status: 'live',
                lastError: '',
                expiresAt: Date.now() + 2 * 3600_000,
                attentionPaused: false,
                peers: [{ peerId: 'p1', codename: 'Lucky Falcon', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 1 }],
                responses: [{ id: 'a1', receivedAt: Date.now(), codename: 'Lucky Falcon', resourceId: 'r1', payload: { answer: 'Mars is the fourth planet' } }]
              });
            },
            setAttentionPause: attentionSpy,
            removePeer: vi.fn(),
            clearClassData: vi.fn(),
            endSession: vi.fn(),
            getSnapshot: () => ({ code: 'E8Y4S', status: 'connecting', peers: [], responses: [], lastError: '' }),
            getResponses: () => [],
            buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=E8Y4S&s=SecretTokenValue12345678'
          };
        }
      }));
    });
    await act(async () => {
      host.querySelector('[data-live-share-start]').click();
      await Promise.resolve();
    });

    expect(host.querySelector('[data-live-share-ttl-pill]').textContent).toContain('Auto-clears in');
    expect(host.querySelector('[data-live-share-responses-feed]').textContent).toContain('Mars is the fourth planet');
    act(() => host.querySelector('[data-live-share-attention-toggle]').click());
    expect(attentionSpy).toHaveBeenCalledWith(true);

    // Pressing Escape minimizes the live panel into the floating dock (which also has Eyes-Up toggle!)
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(host.querySelector('[data-live-share-dock]')).toBeTruthy();
    expect(host.querySelector('[data-live-share-dock-attention]')).toBeTruthy();

    // Student UI renders non-destructive Eyes-Up overlay when attentionPaused is true
    let emitStudentState = () => {};
    act(() => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'E8Y4S', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: false },
        createClient: (opts) => {
          emitStudentState = opts.onStateChange;
          return {
            connect: () => {
              emitStudentState({
                code: 'E8Y4S',
                codename: 'Lucky Falcon',
                status: 'connected',
                transport: 'direct',
                handRaised: false,
                hasConnectedOnce: true,
                activePulse: null,
                myPulseChoice: '',
                attentionPaused: true,
                attentionMessage: 'Eyes up — look at the whiteboard'
              });
            },
            disconnect: vi.fn(),
            getSnapshot: () => ({ code: 'E8Y4S', codename: 'Lucky Falcon', status: 'connecting', transport: 'unknown', handRaised: false, hasConnectedOnce: false, activePulse: null, myPulseChoice: '', attentionPaused: false })
          };
        }
      }));
    });
    act(() => host.querySelector('[data-live-share-join-btn]').click());
    const overlay = host.querySelector('[data-live-share-attention-overlay]');
    expect(overlay).toBeTruthy();
    expect(overlay.textContent).toContain('Eyes up — look at the whiteboard');
  });

  it('supports private individual UDL push (peerIds), room lock rejecting late strangers, and synchronized DTLS classroom countdown timer', async () => {
    const net = createSimulatedNetwork('host');
    const s1Resources = [];
    const s2Resources = [];
    let s1Snap = null;
    let s2Snap = null;
    let lockedSnap = null;

    const hub = LS.createLiveShareTeacherHub({
      code: 'U7D3L',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      encodePack: async (item) => JSON.stringify(item),
      splitChunks: (s) => [s],
      registerGlobalAdapter: false,
      persistSession: false
    });
    await hub.start();

    const s1 = LS.createLiveShareStudentClient({
      code: 'U7D3L',
      secret: 'SecretTokenValue12345678',
      codename: 'Solar Otter',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
      registerGlobalAdapter: false,
      onStateChange: (snap) => { s1Snap = snap; },
      onResource: (item) => s1Resources.push(item)
    });
    const s2 = LS.createLiveShareStudentClient({
      code: 'U7D3L',
      secret: 'SecretTokenValue12345678',
      codename: 'Bright Owl',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
      registerGlobalAdapter: false,
      onStateChange: (snap) => { s2Snap = snap; },
      onResource: (item) => s2Resources.push(item)
    });
    s1.connect();
    s2.connect();
    await vi.waitFor(() => {
      expect(s1Snap?.status).toBe('connected');
      expect(s2Snap?.status).toBe('connected');
      expect(hub.getSnapshot().peers.filter(p => p.verified)).toHaveLength(2);
    });

    // 1. Private individual UDL push sends 3rd Grade Spanish version ONLY to Solar Otter!
    const otterPeer = hub.getSnapshot().peers.find(p => p.codename === 'Solar Otter');
    expect(otterPeer).toBeTruthy();
    const privRes = await hub.pushResource(
      { id: 'udl-3-es', type: 'simplified', title: 'Reading (3rd · Spanish)' },
      { open: true, peerIds: [otterPeer.peerId] }
    );
    expect(privRes).toEqual({ delivered: 1, failed: 0, total: 1 });
    await vi.waitFor(() => expect(s1Resources.map(x => x.id)).toEqual(['udl-3-es']));
    expect(s2Resources).toHaveLength(0); // Bright Owl never received Solar Otter's private scaffold!

    // 2. Synchronized DTLS classroom timer reaches connected students (zero signaling leakage!)
    const timer = hub.startTimer(120_000, 'Read & highlight');
    expect(timer.endsAt).toBeGreaterThan(Date.now());
    await vi.waitFor(() => {
      expect(s1Snap.activeTimer?.endsAt).toBe(timer.endsAt);
      expect(s2Snap.activeTimer?.endsAt).toBe(timer.endsAt);
    });
    expect(s2Resources).toHaveLength(0);

    const allSignalingBeforeLock = net.signalLog.map(x => x.raw).join('\n');
    expect(allSignalingBeforeLock).not.toContain('Read & highlight');
    expect(allSignalingBeforeLock).not.toContain('udl-3-es');

    hub.clearTimer();
    await vi.waitFor(() => {
      expect(s1Snap.activeTimer).toBeNull();
      expect(s2Snap.activeTimer).toBeNull();
    });

    // 3. Locking room keeps connected students live while rejecting new joiners cleanly with room_locked
    hub.setRoomLocked(true);
    expect(hub.getSnapshot().roomLocked).toBe(true);
    const stranger = LS.createLiveShareStudentClient({
      code: 'U7D3L',
      secret: 'SecretTokenValue12345678',
      codename: 'Late Fox',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      onStateChange: (snap) => { lockedSnap = snap; }
    });
    stranger.connect();
    await vi.waitFor(() => expect(lockedSnap?.status).toBe('room_locked'));
    expect(hub.getSnapshot().peers).toHaveLength(2); // Existing 2 students unaffected!

    hub.endSession();
    s1.disconnect();
    s2.disconnect();
    stranger.disconnect();

    // 4. Teacher Panel UI: per-student Send button, Lock room toggle, 5m timer preset + badge, and Student locked-room screen & timer badge
    const pushSpy = vi.fn(async () => ({ delivered: 1, failed: 0, total: 1 }));
    const lockSpy = vi.fn();
    const timerSpy = vi.fn();
    let emitPanelState = () => {};
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    act(() => {
      root.render(React.createElement(LS.LiveSharePanel, {
        activeResource: { id: 'udl-3-es', title: 'Reading (3rd · Spanish)' },
        createHub: (opts) => {
          emitPanelState = opts.onStateChange;
          return {
            start: async () => {
              emitPanelState({
                code: 'U7D3L',
                secret: 'SecretTokenValue12345678',
                pin: '',
                matchmakerUrl: 'wss://match.test/ws',
                status: 'live',
                lastError: '',
                roomLocked: false,
                activeTimer: { endsAt: Date.now() + 300_000, label: '' },
                peers: [{ peerId: 'p_otter', codename: 'Solar Otter', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 }],
                responses: []
              });
            },
            pushResource: pushSpy,
            setRoomLocked: lockSpy,
            startTimer: timerSpy,
            clearTimer: vi.fn(),
            removePeer: vi.fn(),
            clearClassData: vi.fn(),
            endSession: vi.fn(),
            getSnapshot: () => ({ code: 'U7D3L', status: 'connecting', peers: [], responses: [], lastError: '' }),
            getResponses: () => [],
            buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=U7D3L&s=SecretTokenValue12345678'
          };
        }
      }));
    });
    await act(async () => {
      host.querySelector('[data-live-share-start]').click();
      await Promise.resolve();
    });

    await act(async () => {
      host.querySelector('[data-live-share-send-peer="p_otter"]').click();
    });
    expect(pushSpy).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'udl-3-es' }),
      expect.objectContaining({ open: true, peerIds: ['p_otter'] })
    );
    act(() => host.querySelector('[data-live-share-lock-toggle]').click());
    expect(lockSpy).toHaveBeenCalledWith(true);
    act(() => host.querySelector('[data-live-share-timer-preset="5"]').click());
    expect(timerSpy).toHaveBeenCalledWith(300_000);
    expect(host.querySelector('[data-live-share-timer-badge]')).toBeTruthy();

    // Student locked-room screen and synced student bar timer
    let emitStudent = () => {};
    act(() => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'U7D3L', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: false },
        createClient: (opts) => {
          emitStudent = opts.onStateChange;
          return {
            connect: () => {
              emitStudent({ code: 'U7D3L', codename: 'Late Fox', status: 'room_locked', transport: 'unknown', handRaised: false, hasConnectedOnce: false, activePulse: null, myPulseChoice: '', activeTimer: null });
            },
            disconnect: vi.fn(),
            getSnapshot: () => ({ code: 'U7D3L', codename: 'Late Fox', status: 'connecting', transport: 'unknown', handRaised: false, hasConnectedOnce: false, activePulse: null, myPulseChoice: '', activeTimer: null })
          };
        }
      }));
    });
    act(() => host.querySelector('[data-live-share-join-btn]').click());
    expect(host.querySelector('[data-live-share-room-locked]')).toBeTruthy();

    act(() => {
      emitStudent({ code: 'U7D3L', codename: 'Solar Otter', status: 'connected', transport: 'direct', handRaised: false, hasConnectedOnce: true, activePulse: null, myPulseChoice: '', activeTimer: { endsAt: Date.now() + 90_000, label: '' } });
    });
    expect(host.querySelector('[data-live-share-student-timer]').textContent).toContain('⏱');
    vi.useFakeTimers();
    const now = Date.now();
    const activeTimer = { endsAt: now + 300000 + 60300, clockOffsetMs: 300000, label: 'Read' };
    act(() => emitStudent({ code: 'U7D3L', codename: 'Solar Otter', status: 'connected', transport: 'direct', handRaised: false, hasConnectedOnce: true, activePulse: null, myPulseChoice: '', activeTimer }));
    const studentTimerText = () => host.querySelector('[data-live-share-student-timer]').textContent;
    expect(studentTimerText()).toContain('01:01');
    act(() => vi.advanceTimersByTime(300));
    expect(studentTimerText()).toContain('01:00');
    vi.setSystemTime(now + 59200);
    act(() => window.dispatchEvent(new Event('pageshow')));
    expect(studentTimerText()).toContain('00:02');
    act(() => vi.advanceTimersByTime(1100));
    expect(studentTimerText()).toContain("Time's up");
    act(() => emitStudent({ code: 'U7D3L', codename: 'Solar Otter', status: 'connected', transport: 'direct', handRaised: false, hasConnectedOnce: true, activeTimer: { paused:true, remainingMs: 59400 } }));
    expect(studentTimerText()).toContain('Paused 01:00');
    act(() => vi.advanceTimersByTime(10000));
    expect(studentTimerText()).toContain('Paused 01:00');
  });

  it('supports small-group multi-select UDL push, End-class 2-step safety confirm, True/False Pulse preset + Enter, roster filter (>=6 peers), projector lock warning, and Share Chooser theme CSS', async () => {
    const pushSpy = vi.fn(async () => ({ delivered: 2, failed: 0, total: 2 }));
    const pulseSpy = vi.fn();
    const lockSpy = vi.fn();
    const endSpy = vi.fn();
    let emitState = () => {};

    const sixPeers = [
      { peerId: 'p1', codename: 'Solar Otter', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 },
      { peerId: 'p2', codename: 'Bright Owl', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 },
      { peerId: 'p3', codename: 'Calm Badger', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 },
      { peerId: 'p4', codename: 'Kind Heron', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 },
      { peerId: 'p5', codename: 'Swift Puffin', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 },
      { peerId: 'p6', codename: 'Lucky Falcon', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 }
    ];

    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    act(() => {
      root.render(React.createElement(LS.LiveSharePanel, {
        activeResource: { id: 'es-reading', title: 'Reading (Spanish)' },
        createHub: (opts) => {
          emitState = opts.onStateChange;
          return {
            start: async () => {
              emitState({
                code: 'G4R8P',
                secret: 'SecretTokenValue12345678',
                pin: '',
                matchmakerUrl: 'wss://match.test/ws',
                status: 'live',
                lastError: '',
                roomLocked: true,
                peers: sixPeers,
                responses: [{ id: 'r1', receivedAt: Date.now(), codename: 'Solar Otter', resourceId: 'q1', payload: { choice: 'A' } }]
              });
            },
            pushResource: pushSpy,
            sendPulsePrompt: pulseSpy,
            setRoomLocked: lockSpy,
            removePeer: vi.fn(),
            clearClassData: vi.fn(),
            endSession: endSpy,
            getSnapshot: () => ({ code: 'G4R8P', status: 'connecting', peers: [], responses: [], lastError: '' }),
            getResponses: () => [],
            buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=G4R8P&s=SecretTokenValue12345678'
          };
        }
      }));
    });
    await act(async () => {
      host.querySelector('[data-live-share-start]').click();
      await Promise.resolve();
    });

    // 1. Small-group multi-select UDL push
    act(() => {
      host.querySelector('[data-live-share-select-peer="p1"]').click();
      host.querySelector('[data-live-share-select-peer="p2"]').click();
    });
    const sendSelBtn = host.querySelector('[data-live-share-push-selected]');
    expect(sendSelBtn.textContent).toContain('(2)');
    await act(async () => { sendSelBtn.click(); });
    expect(pushSpy).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'es-reading' }),
      expect.objectContaining({ open: true, peerIds: ['p1', 'p2'] })
    );

    // 2. Roster filter appears at >= 6 students and narrows visible roster rows
    const filterInput = host.querySelector('[data-live-share-roster-filter]');
    expect(filterInput).toBeTruthy();
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(filterInput, 'puffin');
      filterInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelectorAll('[data-live-share-roster-peer]')).toHaveLength(1);

    // 3. True/False Pulse preset & Enter submit
    act(() => host.querySelector('[data-live-share-pulse-tf]').click());
    expect(pulseSpy).toHaveBeenCalledWith(expect.objectContaining({ options: ['👍 True / Agree', '👎 False / Disagree'] }));
    const pulseInput = host.querySelector('[data-live-share-pulse-input]');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(pulseInput, 'Ready to move on?');
      pulseInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      pulseInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(pulseSpy).toHaveBeenCalledWith(expect.objectContaining({ question: 'Ready to move on?' }));

    // 4. Whiteboard Projector warns when room is locked and offers 1-click Unlock
    act(() => host.querySelector('[data-live-share-project-qr]').click());
    expect(host.querySelector('[data-live-share-projector-locked]')).toBeTruthy();
    act(() => host.querySelector('[data-live-share-projector-unlock]').click());
    expect(lockSpy).toHaveBeenCalledWith(false);
    act(() => host.querySelector('[data-live-share-projector-close]').click());

    // 5. End-class 2-step safety confirm protects active responses from accidental 1-click teardown
    act(() => host.querySelector('[data-live-share-end]').click());
    expect(endSpy).not.toHaveBeenCalled();
    expect(host.querySelector('[data-live-share-end-confirm]').textContent).toContain('Export CSV first');
    act(() => host.querySelector('[data-live-share-end-cancel]').click());
    expect(host.querySelector('[data-live-share-end-confirm]')).toBeNull();
    act(() => host.querySelector('[data-live-share-end]').click());
    act(() => host.querySelector('[data-live-share-end-yes]').click());
    expect(endSpy).toHaveBeenCalledOnce();

    // 6. Share Chooser modal includes Dark & High-Contrast CSS rules
    const coldSrc = readFileSync(resolve('view_cold_path_screens_source.jsx'), 'utf8');
    // 07ab565373: the rules are built from shared theme selectors that include .theme-dark / .theme-contrast.
    expect(coldSrc).toContain(`const darkSel = ':is(.dark,.theme-dark,`);
    expect(coldSrc).toContain(`const hcSel = ':is(.theme-contrast,`);
    expect(coldSrc).toContain('html${darkSel} [data-session-start-dialog="true"]{background-color:#0f172a');
    expect(coldSrc).toContain('html${hcSel} [data-session-start-dialog="true"]{background-color:#000000');
  });

  it('supports Short-Answer Exit Ticket Pulse over DTLS + CSV unwrap, prunes stale ghost peers on student refresh, recalls student codename/PIN in sessionStorage, and exposes Copy invite with PIN', async () => {
    sessionStorage.clear();
    const net = createSimulatedNetwork('host');
    const hub = LS.createLiveShareTeacherHub({
      code: 'X4T9K',
      secret: 'SecretTokenValue12345678',
      pin: '7391',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      persistSession: false
    });
    await hub.start();

    let s1Snap = null;
    const s1 = LS.createLiveShareStudentClient({
      code: 'X4T9K',
      secret: 'SecretTokenValue12345678',
      codename: 'Solar Otter',
      pin: '7391',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      onStateChange: (snap) => { s1Snap = snap; }
    });
    s1.connect();
    await vi.waitFor(() => expect(s1.getSnapshot().status).toBe('connected'));

    // 1. Short-Answer Exit Ticket Pulse over DTLS (zero signaling leakage + unwrapped CSV cell!)
    hub.sendPulsePrompt({ question: 'Why do plants need chlorophyll?', responseType: 'text', options: [] });
    await vi.waitFor(() => expect(s1Snap.activePulse?.responseType).toBe('text'));
    s1.sendPulseReply('It absorbs sunlight to make glucose.');
    await vi.waitFor(() => {
      expect(hub.getSnapshot().activePulse?.totalReplies).toBe(1);
      expect(hub.getSnapshot().activePulse?.replies[0].choice).toBe('It absorbs sunlight to make glucose.');
    });

    const csv = LS.formatLiveShareResponsesCsv(hub.getResponses());
    expect(csv).toContain('Solar Otter');
    expect(csv).toContain('It absorbs sunlight to make glucose.');
    expect(csv).not.toContain('{"answer"');

    const allSignaling = net.signalLog.map(x => x.raw).join('\n');
    expect(allSignaling).not.toContain('chlorophyll');
    expect(allSignaling).not.toContain('absorbs sunlight');

    // 2. Student tab closes & refreshes with same codename -> stale ghost peer pruned cleanly (only 1 Solar Otter!)
    s1.disconnect();
    await new Promise(r => setTimeout(r, 20));
    const s1Rejoined = LS.createLiveShareStudentClient({
      code: 'X4T9K',
      secret: 'SecretTokenValue12345678',
      codename: 'Solar Otter',
      pin: '7391',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false
    });
    s1Rejoined.connect();
    await vi.waitFor(() => expect(s1Rejoined.getSnapshot().status).toBe('connected'));
    expect(hub.getSnapshot().peers.filter(p => p.codename === 'Solar Otter')).toHaveLength(1);
    expect(hub.getSnapshot().peers[0].state).toBe('open');

    hub.endSession();
    s1Rejoined.disconnect();

    // 3. Teacher Panel UI: Copy invite (link + PIN) button + Short Answer preset & live text replies display
    const pulseSpy = vi.fn();
    let emitPanel = () => {};
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    act(() => {
      root.render(React.createElement(LS.LiveSharePanel, {
        createHub: (opts) => {
          emitPanel = opts.onStateChange;
          return {
            start: async () => {
              emitPanel({
                code: 'X4T9K',
                secret: 'SecretTokenValue12345678',
                pin: '7391',
                matchmakerUrl: 'wss://match.test/ws',
                status: 'live',
                lastError: '',
                peers: [{ peerId: 'p1', codename: 'Solar Otter', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 1 }],
                responses: [],
                activePulse: null
              });
            },
            sendPulsePrompt: pulseSpy,
            removePeer: vi.fn(),
            clearClassData: vi.fn(),
            endSession: vi.fn(),
            getSnapshot: () => ({ code: 'X4T9K', status: 'connecting', peers: [], responses: [], lastError: '' }),
            getResponses: () => [],
            buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=X4T9K&s=SecretTokenValue12345678&pin=1'
          };
        }
      }));
    });
    await act(async () => {
      host.querySelector('[data-live-share-start]').click();
      await Promise.resolve();
    });
    expect(host.querySelector('[data-live-share-copy-invite]')).toBeTruthy();
    act(() => host.querySelector('[data-live-share-pulse-text]').click());
    expect(pulseSpy).toHaveBeenCalledWith(expect.objectContaining({ responseType: 'text' }));

    act(() => {
      emitPanel({
        code: 'X4T9K',
        secret: 'SecretTokenValue12345678',
        pin: '7391',
        matchmakerUrl: 'wss://match.test/ws',
        status: 'live',
        lastError: '',
        peers: [{ peerId: 'p1', codename: 'Solar Otter', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 1 }],
        responses: [],
        activePulse: { id: 'PT1', question: 'Key takeaway?', responseType: 'text', options: [], counts: {}, totalReplies: 1, replies: [{ peerId: 'p1', codename: 'Solar Otter', choice: 'Plants release oxygen!' }] }
      });
    });
    expect(host.querySelector('[data-live-share-pulse-text-results]').textContent).toContain('Plants release oxygen!');

    // 4. Student UI: tab-scoped sessionStorage recalls codename + PIN on refresh, and Short Answer Pulse input submits on Enter
    sessionStorage.setItem('alloflow_live_share_student_join:X4T9K', JSON.stringify({ codename: 'Solar Otter', pin: '7391', at: Date.now() }));
    const replySpy = vi.fn();
    let emitStudent = () => {};
    act(() => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'X4T9K', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: true },
        createClient: (opts) => {
          emitStudent = opts.onStateChange;
          return {
            connect: () => {
              emitStudent({
                code: 'X4T9K',
                codename: opts.codename,
                status: 'connected',
                transport: 'direct',
                handRaised: false,
                hasConnectedOnce: true,
                activePulse: { id: 'PT1', question: 'Key takeaway?', responseType: 'text', options: [] },
                myPulseChoice: ''
              });
            },
            sendPulseReply: replySpy,
            disconnect: vi.fn(),
            getSnapshot: () => ({ code: 'X4T9K', codename: opts.codename, status: 'connecting', transport: 'unknown', handRaised: false, hasConnectedOnce: false, activePulse: null, myPulseChoice: '' })
          };
        }
      }));
    });
    expect(host.querySelector('[data-live-share-welcome-back]').textContent).toContain('Solar Otter');
    expect(host.querySelector('[data-live-share-pin-input]').value).toBe('7391');

    act(() => host.querySelector('[data-live-share-join-btn]').click());
    const textInput = host.querySelector('[data-live-share-pulse-text-input]');
    expect(textInput).toBeTruthy();
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(textInput, 'Chlorophyll captures sunlight');
      textInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      textInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(replySpy).toHaveBeenCalledWith('Chlorophyll captures sunlight');
    sessionStorage.clear();
  });

  it('tracks per-peer lastResourceTitle, supports anonymous Hide-names Pulse projection, opt-in Auto-send on join, and student waiting-for-page indicator', async () => {
    const net = createSimulatedNetwork('host');
    const hub = LS.createLiveShareTeacherHub({
      code: 'P5N2W',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      encodePack: async (item) => JSON.stringify(item),
      splitChunks: (s) => [s],
      registerGlobalAdapter: false,
      persistSession: false
    });
    await hub.start();

    const s1 = LS.createLiveShareStudentClient({
      code: 'P5N2W',
      secret: 'SecretTokenValue12345678',
      codename: 'Maya',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
      registerGlobalAdapter: false
    });
    s1.connect();
    await vi.waitFor(() => expect(s1.getSnapshot().status).toBe('connected'));

    const peerId = hub.getSnapshot().peers[0].peerId;
    await hub.pushResource({ id: 'r-es', type: 'simplified', title: 'Reading (3rd · Spanish)' }, { open: true, peerIds: [peerId] });
    expect(hub.getSnapshot().peers[0].lastResourceTitle).toBe('Reading (3rd · Spanish)');
    hub.endSession();
    s1.disconnect();

    // Teacher Panel: opt-in Auto-send on join, per-peer lastResourceTitle badge, and Hide/Show names projection toggle
    const pushSpy = vi.fn(async () => ({ delivered: 0, failed: 0, total: 0 }));
    let emitPanel = () => {};
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    act(() => {
      root.render(React.createElement(LS.LiveSharePanel, {
        activeResource: { id: 'r-main', title: 'Photosynthesis Lab' },
        createHub: (opts) => {
          emitPanel = opts.onStateChange;
          return {
            start: async () => {
              emitPanel({
                code: 'P5N2W',
                secret: 'SecretTokenValue12345678',
                pin: '',
                allowFirstNames: true,
                matchmakerUrl: 'wss://match.test/ws',
                status: 'live',
                lastError: '',
                peers: [{ peerId: 'p1', codename: 'Maya', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 1, lastResourceTitle: 'Reading (3rd · Spanish)' }],
                responses: [],
                activePulse: { id: 'PT2', question: 'Main idea?', responseType: 'text', options: [], counts: {}, totalReplies: 1, replies: [{ peerId: 'p1', codename: 'Maya', choice: 'Sunlight fuels glucose.' }] }
              });
            },
            pushResource: pushSpy,
            removePeer: vi.fn(),
            clearClassData: vi.fn(),
            endSession: vi.fn(),
            getSnapshot: () => ({ code: 'P5N2W', status: 'connecting', peers: [], responses: [], lastError: '' }),
            getResponses: () => [],
            buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=P5N2W&s=SecretTokenValue12345678&fn=1'
          };
        }
      }));
    });

    // Enable Allow first names + Auto-send active lesson before starting
    const firstNamesBox = Array.from(host.querySelectorAll('input[type="checkbox"]')).find(el => el.parentElement?.textContent?.includes('Allow first names'));
    act(() => {
      firstNamesBox.click();
      host.querySelector('[data-live-share-auto-push]').click();
    });
    await act(async () => {
      host.querySelector('[data-live-share-start]').click();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(pushSpy).toHaveBeenCalledWith(expect.objectContaining({ id: 'r-main' }), { open: true });
    expect(host.querySelector('[data-live-share-peer-resource="p1"]').textContent).toContain('Reading (3rd · Spanish)');

    // Because Allow first names was enabled, Hide names defaults ON so whiteboard projection stays anonymous!
    const textResults = host.querySelector('[data-live-share-pulse-text-results]');
    expect(textResults.textContent).toContain('Student #1');
    expect(textResults.textContent).not.toContain('Maya');
    // Toggling Show names reveals Maya privately on teacher screen
    act(() => host.querySelector('[data-live-share-toggle-pulse-names]').click());
    expect(host.querySelector('[data-live-share-pulse-text-results]').textContent).toContain('Maya');

    // Student bar: shows waiting indicator before first lesson arrives, hides it once a page is pushed
    let emitStudent = () => {};
    let pushStudent = () => {};
    act(() => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'P5N2W', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: false },
        createClient: (opts) => {
          emitStudent = opts.onStateChange;
          pushStudent = opts.onResource;
          return {
            connect: () => {
              emitStudent({ code: 'P5N2W', codename: 'Kind Heron', status: 'connected', transport: 'direct', handRaised: false, hasConnectedOnce: true, activePulse: null, myPulseChoice: '' });
            },
            disconnect: vi.fn(),
            getSnapshot: () => ({ code: 'P5N2W', codename: 'Kind Heron', status: 'connecting', transport: 'unknown', handRaised: false, hasConnectedOnce: false, activePulse: null, myPulseChoice: '' })
          };
        }
      }));
    });
    act(() => host.querySelector('[data-live-share-join-btn]').click());
    expect(host.querySelector('[data-live-share-student-waiting]')).toBeTruthy();
    act(() => { pushStudent({ id: 'l1', title: 'Photosynthesis Lab', type: 'simplified' }, { open: true }); });
    expect(host.querySelector('[data-live-share-student-waiting]')).toBeNull();
  });

  it('shares one dock timer and keeps targeted sends current when the host projects a fresh copy on each render', async () => {
    const onLiveAdapterChange = vi.fn(), onClassTimerAction = vi.fn(), setClassTimer = vi.fn(), pushResource = vi.fn();
    const state = {
      code: 'T6M1X', secret: 'SecretTokenValue12345678', pin: '', matchmakerUrl: 'wss://match.test/ws',
      status: 'live', lastError: '', activeTimer: { paused: true, remainingMs: 39500 },
      peers: [{peerId:'p1', codename:'Sky', state:'open', transport:'direct', verified:true}], responses:[]
    };
    const createHub = opts => ({
      start: async () => opts.onStateChange(state), setClassTimer, pushResource, endSession:vi.fn(),
      getSnapshot: () => ({ code: state.code, status: 'connecting', peers: [], responses: [] }),
      getResponses: () => [], buildJoinUrl: () => 'https://class.test/app/?liveShare=T6M1X'
    });
    const render = title => act(() => root.render(React.createElement(LS.LiveSharePanel, {
      createHub, onLiveAdapterChange, onClassTimerAction,
      activeResource: title ? {id:'r1', type:'simplified', title} : null
    })));
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    render('Version 1');
    await act(async () => host.querySelector('[data-live-share-start]').click());
    const adapter = onLiveAdapterChange.mock.lastCall[0];
    expect(adapter.code).toBe(state.code);
    adapter.setClassTimer(state.activeTimer);
    expect(setClassTimer).toHaveBeenCalledWith(state.activeTimer);
    expect(host.querySelector('[data-live-share-timer-badge]').textContent).toContain('Paused 00:40');
    const preset = host.querySelector('[data-live-share-timer-preset]');
    act(() => preset.click());
    expect(onClassTimerAction).toHaveBeenLastCalledWith('start', Number(preset.dataset.liveShareTimerPreset) * 60);
    act(() => host.querySelector('[data-live-share-timer-extend]').click());
    expect(onClassTimerAction).toHaveBeenLastCalledWith('extend');
    act(() => host.querySelector('[data-live-share-timer-clear]').click());
    expect(onClassTimerAction).toHaveBeenLastCalledWith('clear');
    onLiveAdapterChange.mockClear();
    // Host state updates recreate the projected object. Emitting an adapter
    // for every copy feeds back into the host and can cause a render loop.
    render('Version 1');
    render('Version 2');
    expect(onLiveAdapterChange).not.toHaveBeenCalled();
    adapter.pushCurrentResource('p1');
    expect(pushResource).toHaveBeenCalledWith(expect.objectContaining({ title:'Version 2' }), { peerIds:['p1'] });
    render(null);
    adapter.pushCurrentResource('p1');
    expect(pushResource).toHaveBeenCalledOnce();
  });

  it.each([-300000, 300000])('matches teacher time for a late joiner with a %d ms device offset, then extends and clears', async shift => {
    // Load a second copy with a separate clock, as on a student's phone.
    const studentWindow = { React, AlloModules: {}, addEventListener: vi.fn(), removeEventListener: vi.fn() };
    const StudentDate = class extends Date { static now() { return Date.now() + shift; } };
    new Function('window', 'Date', readFileSync('live_share_module.js', 'utf8'))(studentWindow, StudentDate);
    const net = createSimulatedNetwork('host');
    const common = {
      code: 'T6M1X', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection, registerGlobalAdapter: false
    };
    const hub = LS.createLiveShareTeacherHub({ ...common, persistSession: false });
    const student = studentWindow.AlloModules.createLiveShareStudentClient({ ...common, codename: 'Golden Lynx' });
    try {
      await hub.start();
      const first = hub.startTimer(65000, 'Read');
      student.connect();
      const check = timer => {
        const received = student.getSnapshot().activeTimer;
        expect(received?.endsAt).toBe(timer.endsAt);
        const studentLeft = received.endsAt - (StudentDate.now() + received.clockOffsetMs);
        expect(Math.abs(studentLeft - (timer.endsAt - Date.now()))).toBeLessThan(250);
      };
      await vi.waitFor(() => check(first));
      const second = hub.extendTimer(60000);
      await vi.waitFor(() => check(second));
      hub.setClassTimer({ remainingMs: 71500, paused: true, running: false, label: 'Read' });
      await vi.waitFor(() => expect(student.getSnapshot().activeTimer).toMatchObject({ paused: true, remainingMs: 71500 }));
      expect(hub.extendTimer().remainingMs).toBe(131500);
      await vi.waitFor(() => expect(student.getSnapshot().activeTimer.remainingMs).toBe(131500));
      const resumed = hub.setClassTimer({ running:true, endsAt: Date.now() + 131500, label:'Read' });
      await vi.waitFor(() => check(resumed));
      hub.clearTimer();
      await vi.waitFor(() => expect(student.getSnapshot().activeTimer).toBeNull());
      expect(net.signalLog.map(m => m.raw).join(' ')).not.toMatch(/timer-probe|timer-clock|Read/);
    } finally {
      hub.endSession();
      student.disconnect();
    }
  });

  it('supports +1m DTLS timer extend, WCAG aria-live="off" timer role, Quick Pulse participation counter, clickable dock hands button, and zero-PII IT self-test report copy', async () => {
    // 1. extendTimer adds 60s cleanly over DTLS to connected students
    const net = createSimulatedNetwork('host');
    const hub = LS.createLiveShareTeacherHub({
      code: 'T6M1X',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      persistSession: false
    });
    await hub.start();

    let sSnap = null;
    const student = LS.createLiveShareStudentClient({
      code: 'T6M1X',
      secret: 'SecretTokenValue12345678',
      codename: 'Golden Lynx',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      onStateChange: (snap) => { sSnap = snap; }
    });
    student.connect();
    await vi.waitFor(() => expect(sSnap?.status).toBe('connected'));

    const t1 = hub.startTimer(60_000);
    await vi.waitFor(() => expect(sSnap.activeTimer?.endsAt).toBe(t1.endsAt));
    const t2 = hub.extendTimer(60_000);
    expect(t2.endsAt - t1.endsAt).toBeGreaterThanOrEqual(59_000);
    await vi.waitFor(() => expect(sSnap.activeTimer?.endsAt).toBe(t2.endsAt));
    hub.endSession();
    student.disconnect();

    // 2. formatLiveShareSelfTestReport generates zero-PII IT ticket summary
    const report = LS.formatLiveShareSelfTestReport(
      { verdict: 'ready', dataChannelOk: true, rttMs: 4, hostCandidate: true, srflxCandidate: true, relayCandidate: false, summary: 'Ready for Live Class Share!' },
      'wss://alloflow-live-share-matchmaker.aaron-pomeranz.workers.dev/ws'
    );
    expect(report).toContain('zero PII / zero IPs');
    expect(report).toContain('DataChannel loopback: OK (4 ms)');
    expect(report).toContain('alloflow-live-share-matchmaker.aaron-pomeranz.workers.dev');

    // 3. Teacher Panel UI: Copy IT report button, WCAG role="timer" aria-live="off", +1m button, participation ratio, clickable dock hand badge
    const extendSpy = vi.fn();
    let emitPanel = () => {};
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    act(() => {
      root.render(React.createElement(LS.LiveSharePanel, {
        selfTestRunner: async () => ({ webrtcAvailable: true, dataChannelOk: true, rttMs: 3, hostCandidate: true, srflxCandidate: true, relayCandidate: false, verdict: 'ready', summary: 'Ready!' }),
        createHub: (opts) => {
          emitPanel = opts.onStateChange;
          return {
            start: async () => {
              emitPanel({
                code: 'T6M1X',
                secret: 'SecretTokenValue12345678',
                pin: '',
                matchmakerUrl: 'wss://match.test/ws',
                status: 'live',
                lastError: '',
                activeTimer: { endsAt: Date.now() + 90_000, label: '' },
                peers: [
                  { peerId: 'p1', codename: 'Golden Lynx', state: 'open', transport: 'direct', verified: true, handRaised: true, answerCount: 1 },
                  { peerId: 'p2', codename: 'Warm Seal', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 }
                ],
                responses: [],
                activePulse: { id: 'P1', question: 'Ready?', responseType: 'choice', options: ['Yes', 'No'], counts: { Yes: 1, No: 0 }, totalReplies: 1, replies: [{ peerId: 'p1', codename: 'Golden Lynx', choice: 'Yes' }] }
              });
            },
            extendTimer: extendSpy,
            clearTimer: vi.fn(),
            removePeer: vi.fn(),
            clearClassData: vi.fn(),
            endSession: vi.fn(),
            getSnapshot: () => ({ code: 'T6M1X', status: 'connecting', peers: [], responses: [], lastError: '' }),
            getResponses: () => [],
            buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=T6M1X&s=SecretTokenValue12345678'
          };
        }
      }));
    });

    await act(async () => {
      host.querySelector('[data-live-share-selftest]').click();
      await Promise.resolve();
    });
    expect(host.querySelector('[data-live-share-copy-selftest]')).toBeTruthy();

    await act(async () => {
      host.querySelector('[data-live-share-start]').click();
      await Promise.resolve();
    });

    const timerBadge = host.querySelector('[data-live-share-timer-badge]');
    expect(timerBadge.getAttribute('role')).toBe('timer');
    expect(timerBadge.getAttribute('aria-live')).toBe('off');
    act(() => host.querySelector('[data-live-share-timer-extend]').click());
    expect(extendSpy).toHaveBeenCalledWith(60_000);
    expect(host.querySelector('[data-live-share-pulse-participation]').textContent).toContain('1 / 2 replied');

    // Minimize -> dock hands badge names raised student in title and expands panel on click!
    act(() => host.querySelector('[data-live-share-minimize]').click());
    const dockHands = host.querySelector('[data-live-share-dock-hands]');
    expect(dockHands).toBeTruthy();
    expect(dockHands.getAttribute('title')).toContain('Golden Lynx');

    // Dock 1-click QR flashes whiteboard projector and Esc returns cleanly back to floating dock!
    act(() => host.querySelector('[data-live-share-dock-qr]').click());
    expect(host.querySelector('[data-live-share-projector]')).toBeTruthy();
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(host.querySelector('[data-live-share-projector]')).toBeNull();
    expect(host.querySelector('[data-live-share-dock]')).toBeTruthy();

    act(() => host.querySelector('[data-live-share-dock-hands]').click());
    expect(host.querySelector('[data-live-share-panel]')).toBeTruthy();
  });

  it('releases student signaling WebSocket after P2P opens (introduce-and-forget), survives teacher signaling hiccups without kicking healthy peers, and removes student immediately on DTLS student-left', async () => {
    const net = createSimulatedNetwork('host');
    const hub = LS.createLiveShareTeacherHub({
      code: 'R7W3Q',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      persistSession: false
    });
    await hub.start();

    const received = [];
    let sSnap = null;
    const student = LS.createLiveShareStudentClient({
      code: 'R7W3Q',
      secret: 'SecretTokenValue12345678',
      codename: 'Steady Otter',
      signalReleaseMs: 25,
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      onStateChange: (snap) => { sSnap = snap; },
      onResource: (item) => received.push(item)
    });
    student.connect();
    await new Promise(r => setTimeout(r, 15));

    const peerId = hub.getSnapshot().peers[0].peerId;
    const studentWs = net.sockets.get(peerId);
    const teacherWs = net.sockets.get('teacher');
    expect(sSnap.status).toBe('connected');

    // 1. Even if a transient teacher_closed signaling bye arrives BEFORE signaling release while DTLS is open, student stays connected!
    studentWs.onmessage?.({ data: JSON.stringify({ type: 'bye', reason: 'teacher_closed' }) });
    await new Promise(r => setTimeout(r, 5));
    expect(sSnap.status).toBe('connected');

    // 2. Even if teacher signaling reconnect replays peer-joined for an already-open peer, existing DTLS channel is NOT replaced or kicked!
    teacherWs.onmessage?.({ data: JSON.stringify({ type: 'peer-joined', peerId }) });
    await new Promise(r => setTimeout(r, 10));
    expect(sSnap.status).toBe('connected');
    expect(hub.getSnapshot().peers).toHaveLength(1);
    expect(hub.getSnapshot().peers[0].state).toBe('open');

    // 3. After signalReleaseMs elapses, student's temporary signaling WebSocket closes cleanly while direct DTLS still delivers lessons!
    await new Promise(r => setTimeout(r, 35));
    expect(studentWs.readyState).toBe(3);
    expect(sSnap.status).toBe('connected');

    const pushRes = await hub.pushResource({ id: 'post-release', title: 'Direct After Signaling Close', type: 'simplified' });
    await new Promise(r => setTimeout(r, 25));
    expect(pushRes.delivered).toBe(1);
    expect(received.map(r => r.id)).toEqual(['post-release']);

    // 4. When student clicks Leave after signaling closed, DTLS student-left immediately removes peer from teacher's roster (no 12s ghost)!
    student.disconnect();
    await new Promise(r => setTimeout(r, 20));
    expect(hub.getSnapshot().peers).toHaveLength(0);
    hub.endSession();
  });

  it('supports zero-bandwidth DTLS focusResource (Bring class here), Quick Pulse starter & recent prompt bank, and unread badges on Student Pack Switcher', async () => {
    // 1. E2E DTLS focusResource brings student to already-pushed resource with zero Matchmaker signaling!
    const net = createSimulatedNetwork('host');
    const hub = LS.createLiveShareTeacherHub({
      code: 'F8C2K',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      persistSession: false
    });
    await hub.start();

    const focusedEvents = [];
    const student = LS.createLiveShareStudentClient({
      code: 'F8C2K',
      secret: 'SecretTokenValue12345678',
      codename: 'Swift Osprey',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false,
      onFocusResource: (rid, title) => focusedEvents.push({ rid, title })
    });
    student.connect();
    await vi.waitFor(() => expect(student.getSnapshot().status).toBe('connected'));

    await hub.pushResource({ id: 'r1', title: 'Reading Passage', type: 'simplified' });
    await hub.pushResource({ id: 'r2', title: 'Vocabulary Cards', type: 'glossary' });
    expect(hub.getSnapshot().sentResourceIds).toEqual(['r1', 'r2']);

    const signalCountBefore = net.signalLog.length;
    const focusRes = hub.focusResource('r1', 'Reading Passage');
    await vi.waitFor(() => {
      expect(focusRes).toEqual({ focused: 1, total: 1 });
      expect(focusedEvents).toEqual([{ rid: 'r1', title: 'Reading Passage' }]);
    });
    expect(net.signalLog.length).toBe(signalCountBefore); // Zero signaling bytes!
    hub.endSession();
    student.disconnect();

    // 2. Teacher Panel UI: Quick Pulse prompt starters + recent custom prompt memory + Panel & Dock Focus here buttons
    const focusSpy = vi.fn(() => ({ focused: 1, total: 1 }));
    const pulseSpy = vi.fn();
    let emitPanel = () => {};
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://match.test/ws');
    act(() => {
      root.render(React.createElement(LS.LiveSharePanel, {
        activeResource: { id: 'r1', title: 'Reading Passage' },
        createHub: (opts) => {
          emitPanel = opts.onStateChange;
          return {
            start: async () => {
              emitPanel({
                code: 'F8C2K',
                secret: 'SecretTokenValue12345678',
                pin: '',
                matchmakerUrl: 'wss://match.test/ws',
                status: 'live',
                lastError: '',
                sentResourceIds: ['r1'],
                peers: [{ peerId: 'p1', codename: 'Swift Osprey', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 }],
                responses: []
              });
            },
            focusResource: focusSpy,
            sendPulsePrompt: pulseSpy,
            clearPulsePrompt: vi.fn(),
            removePeer: vi.fn(),
            clearClassData: vi.fn(),
            endSession: vi.fn(),
            getSnapshot: () => ({ code: 'F8C2K', status: 'connecting', peers: [], responses: [], lastError: '' }),
            getResponses: () => [],
            buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=F8C2K&s=SecretTokenValue12345678'
          };
        }
      }));
    });
    await act(async () => {
      host.querySelector('[data-live-share-start]').click();
      await Promise.resolve();
    });

    // Click Bring class here in panel + tap Quick Pulse starter chip + save custom recent prompt
    act(() => host.querySelector('[data-live-share-focus-here]').click());
    expect(focusSpy).toHaveBeenCalledWith('r1', 'Reading Passage');

    act(() => host.querySelector('[data-live-share-pulse-starter="0"]').click());
    const pulseInput = host.querySelector('[data-live-share-pulse-input]');
    expect(pulseInput.value).toBe('How confident do you feel?');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(pulseInput, 'Which step felt trickiest?');
      pulseInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => host.querySelector('[data-live-share-pulse-status]').click());
    expect(pulseSpy).toHaveBeenCalledWith(expect.objectContaining({ question: 'Which step felt trickiest?' }));
    expect(host.querySelector('[data-live-share-pulse-presets]').textContent).toContain('Which step felt trickiest?');

    // Minimize -> Dock also shows Focus here button when targetResource is already sent!
    act(() => host.querySelector('[data-live-share-minimize]').click());
    const dockFocus = host.querySelector('[data-live-share-dock-focus]');
    expect(dockFocus).toBeTruthy();
    act(() => dockFocus.click());
    expect(focusSpy).toHaveBeenCalledTimes(2);

    // 3. Student Bar: quiet background pack item gets unread badge, cleared when teacher focuses or student clicks
    let emitStudent = () => {};
    let pushStudent = () => {};
    let focusStudent = () => {};
    const opened = [];
    act(() => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'F8C2K', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws', pinRequired: false },
        onResource: (item, flags) => { if (flags?.open !== false) opened.push(item.id); },
        createClient: (opts) => {
          emitStudent = opts.onStateChange;
          pushStudent = opts.onResource;
          focusStudent = opts.onFocusResource;
          return {
            connect: () => {
              emitStudent({ code: 'F8C2K', codename: 'Swift Osprey', status: 'connected', transport: 'direct', handRaised: false, hasConnectedOnce: true, activePulse: null, myPulseChoice: '' });
            },
            disconnect: vi.fn(),
            getSnapshot: () => ({ code: 'F8C2K', codename: 'Swift Osprey', status: 'connecting', transport: 'unknown', handRaised: false, hasConnectedOnce: false, activePulse: null, myPulseChoice: '' })
          };
        }
      }));
    });
    act(() => host.querySelector('[data-live-share-join-btn]').click());
    act(() => {
      pushStudent({ id: 'l1', title: 'Reading', type: 'simplified' }, { open: true, quiet: false });
      pushStudent({ id: 'l2', title: 'Vocab', type: 'glossary' }, { open: false, quiet: true });
    });
    expect(host.querySelector('[data-live-share-student-unread="l2"]')).toBeTruthy();

    // Teacher sends focus-resource('l2') -> student switches to l2 and unread dot clears!
    act(() => { focusStudent('l2', 'Vocab'); });
    expect(host.querySelector('[data-live-share-student-unread="l2"]')).toBeNull();
    expect(opened[opened.length - 1]).toBe('l2');
  });

  it('blocks students from mutating or deleting shared session docs and never leaks student writes to late joiners', async () => {
    const net = createSimulatedNetwork('host');
    const hub = LS.createLiveShareTeacherHub({
      code: 'S9K2P',
      secret: 'SecretTokenValue12345678',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      encodePack: async (item) => JSON.stringify(item),
      splitChunks: (s) => [s],
    });
    await hub.start();

    const teacherSessRef = hub.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'S9K2P']);
    await hub.sessionAdapter.setDoc(teacherSessRef, {
      activePoll: { question: 'Authoritative teacher question', options: ['Yes', 'No'] },
      mode: 'guided'
    });

    const student1 = LS.createLiveShareStudentClient({
      code: 'S9K2P',
      secret: 'SecretTokenValue12345678',
      codename: 'Curious Fox',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
    });
    student1.connect();
    await new Promise(r => setTimeout(r, 40));

    // 1. Malicious student tries to overwrite, merge, and delete the shared root session doc
    const s1SessRef = student1.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'S9K2P']);
    await student1.sessionAdapter.setDoc(s1SessRef, { activePoll: { question: 'TAMPERED BY STUDENT' }, mode: 'hacked' });
    await student1.sessionAdapter.updateDoc(s1SessRef, { mode: 'tampered_merge' });
    await student1.sessionAdapter.deleteDoc(s1SessRef);
    // And tries writing to a wrong room code (both via refFromArgs and by forging a raw DataChannel ref)
    expect(student1.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'OTHER', 'boardAnswers', 'u1'])).toBeNull();
    const forgedForeignRef = { __alloLiveShareRef: true, path: 'sessions/OTHER/boardAnswers/u1', id: 'u1' };
    await student1.sessionAdapter.setDoc(forgedForeignRef, { text: 'wrong room' });
    // And tries writing to a teacher-only subcollection (boardHost)
    const forgedHostRef = student1.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'S9K2P', 'boardHost', 'attempt-1']);
    await student1.sessionAdapter.setDoc(forgedHostRef, { secret: 'tampered host doc' });

    // 2. Legitimate student writes to their own allowed subcollection path
    const s1AnsRef = student1.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'S9K2P', 'boardAnswers', 'fox-1']);
    await student1.sessionAdapter.setDoc(s1AnsRef, { answer: 'My private response' });
    await new Promise(r => setTimeout(r, 40));

    // Teacher's shared session doc is completely untouched!
    const teacherSnap = await hub.sessionAdapter.getDoc(teacherSessRef);
    expect(teacherSnap.exists()).toBe(true);
    expect(teacherSnap.data().activePoll.question).toBe('Authoritative teacher question');
    expect(teacherSnap.data().mode).toBe('guided');
    // Foreign room & teacher-only boardHost writes were rejected
    const teacherForeignSnap = await hub.sessionAdapter.getDoc({ __alloLiveShareRef: true, path: 'sessions/OTHER/boardAnswers/u1', id: 'u1' });
    expect(teacherForeignSnap.exists()).toBe(false);
    const teacherHostSnap = await hub.sessionAdapter.getDoc(hub.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'S9K2P', 'boardHost', 'attempt-1']));
    expect(teacherHostSnap.exists()).toBe(false);
    // Legitimate student subcollection write landed cleanly on teacher side
    const teacherAnsSnap = await hub.sessionAdapter.getDoc(hub.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'S9K2P', 'boardAnswers', 'fox-1']));
    expect(teacherAnsSnap.exists()).toBe(true);
    expect(teacherAnsSnap.data().answer).toBe('My private response');

    // 3. Late-joining student2 receives ONLY the authoritative teacher session doc — never tampered data or student1's private answer!
    const lateSnaps = [];
    const student2 = LS.createLiveShareStudentClient({
      code: 'S9K2P',
      secret: 'SecretTokenValue12345678',
      codename: 'Gentle Owl',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
    });
    student2.sessionAdapter.onSnapshot(
      student2.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'S9K2P']),
      (snap) => { if (snap.exists()) lateSnaps.push(snap.data()); }
    );
    student2.connect();
    await new Promise(r => setTimeout(r, 50));

    expect(lateSnaps.length).toBeGreaterThan(0);
    expect(lateSnaps[lateSnaps.length - 1].activePoll.question).toBe('Authoritative teacher question');
    expect(lateSnaps[lateSnaps.length - 1].mode).toBe('guided');
    const s2SeeS1Ans = await student2.sessionAdapter.getDoc(student2.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'S9K2P', 'boardAnswers', 'fox-1']));
    expect(s2SeeS1Ans.exists()).toBe(false);

    // 4. Student2 cannot overwrite Student1's boardAnswers/fox-1 entry either!
    await student2.sessionAdapter.setDoc(
      student2.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'S9K2P', 'boardAnswers', 'fox-1']),
      { answer: 'OVERWRITTEN BY STUDENT 2' }
    );
    await new Promise(r => setTimeout(r, 40));
    const afterOverwrite = await hub.sessionAdapter.getDoc(hub.sessionAdapter.refFromArgs(['artifacts', 'app1', 'public', 'data', 'sessions', 'S9K2P', 'boardAnswers', 'fox-1']));
    expect(afterOverwrite.data().answer).toBe('My private response');

    hub.endSession();
    student1.disconnect();
    student2.disconnect();
  });

  it('never emits ephemeral Gemini Canvas (scf.usercontent.goog) URLs in student join links', () => {
    const prevConfigured = window._alloGetConfiguredStudentBaseUrl;
    const prevBase = window.__ALLOFLOW_STUDENT_BASE_URL;
    const prevLoc = window.location;
    try {
      delete window._alloGetConfiguredStudentBaseUrl;
      delete window.__ALLOFLOW_STUDENT_BASE_URL;
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: { href: 'https://3frm363gcjzqkzkm224hjoyz0ecefvua0a74mwnz7hd8z6ktuo-h1033611866.scf.usercontent.goog/d4723d0e-742a-4146-94e0-4146-94e0-41c364027944' },
      });
      const url = LS.buildLiveShareUrl({
        code: 'C4NV5',
        secret: 'CanvasSecretToken123456',
        matchmakerUrl: 'wss://alloflow-live-share-matchmaker.aaron-pomeranz.workers.dev/ws',
      });
      expect(url.startsWith('https://alloflow.dev/app/#')).toBe(true);
      expect(new URL(url).search).toBe('');
      expect(url).not.toContain('scf.usercontent.goog');
      expect(url).toContain('liveShare=C4NV5');
    } finally {
      if (prevConfigured !== undefined) window._alloGetConfiguredStudentBaseUrl = prevConfigured;
      if (prevBase !== undefined) window.__ALLOFLOW_STUDENT_BASE_URL = prevBase;
      Object.defineProperty(window, 'location', { configurable: true, value: prevLoc });
    }
  });

  it('falls back seamlessly to HTTPS signaling when WebSocket throws SecurityError (Gemini Canvas)', async () => {
    const net = createSimulatedNetwork();
    // In-memory fake HTTP signaling matchmaker backing /signal/open, /signal/poll, /signal/send
    let teacherQueue = [];
    let teacherWaiter = null;
    const studentQueues = new Map();
    const studentWaiters = new Map();
    let seq = 0;
    const pushToTeacher = (msg) => {
      if (teacherWaiter) { const fn = teacherWaiter; teacherWaiter = null; fn([msg]); }
      else teacherQueue.push(msg);
    };
    const pushToStudent = (pid, msg) => {
      const fn = studentWaiters.get(pid);
      if (fn) { studentWaiters.delete(pid); fn([msg]); }
      else {
        const q = studentQueues.get(pid) || [];
        q.push(msg);
        studentQueues.set(pid, q);
      }
    };
    const fakeFetch = async (urlStr, init = {}) => {
      const u = new URL(urlStr);
      // Privacy hardening: HTTP signaling must not leak room/secret/peerId in query strings!
      expect(u.search).toBe('');
      const parsedBody = init && init.body ? JSON.parse(String(init.body)) : {};
      const role = parsedBody.role || u.searchParams.get('role');
      const pid = parsedBody.peerId || u.searchParams.get('peerId') || '';
      if (u.pathname === '/signal/open') {
        if (role === 'teacher') {
          return { ok: true, status: 200, json: async () => ({ type: 'welcome', role: 'teacher', hostToken: 'h_canvas', expiresAt: Date.now() + 3600000, sealedSupported: true }) };
        }
        const newPid = 'p_http_' + (++seq);
        studentQueues.set(newPid, []);
        pushToTeacher({ type: 'peer-joined', peerId: newPid });
        return { ok: true, status: 200, json: async () => ({ type: 'welcome', role: 'student', peerId: newPid, sealedSupported: true }) };
      }
      if (u.pathname === '/signal/poll') {
        if (role === 'teacher') {
          if (teacherQueue.length) {
            const batch = teacherQueue.splice(0);
            return { ok: true, status: 200, json: async () => ({ messages: batch }) };
          }
          return await new Promise((resolve) => {
            const timer = setTimeout(() => { teacherWaiter = null; resolve({ ok: true, status: 200, json: async () => ({ messages: [] }) }); }, 40);
            teacherWaiter = (msgs) => { clearTimeout(timer); resolve({ ok: true, status: 200, json: async () => ({ messages: msgs }) }); };
            if (init.signal) init.signal.addEventListener('abort', () => { clearTimeout(timer); teacherWaiter = null; resolve({ ok: false, status: 499, json: async () => ({}) }); });
          });
        }
        const q = studentQueues.get(pid) || [];
        if (q.length) {
          const batch = q.splice(0);
          return { ok: true, status: 200, json: async () => ({ messages: batch }) };
        }
        return await new Promise((resolve) => {
          const timer = setTimeout(() => { studentWaiters.delete(pid); resolve({ ok: true, status: 200, json: async () => ({ messages: [] }) }); }, 40);
          studentWaiters.set(pid, (msgs) => { clearTimeout(timer); resolve({ ok: true, status: 200, json: async () => ({ messages: msgs }) }); });
          if (init.signal) init.signal.addEventListener('abort', () => { clearTimeout(timer); studentWaiters.delete(pid); resolve({ ok: false, status: 499, json: async () => ({}) }); });
        });
      }
      if (u.pathname === '/signal/send') {
        const envRaw = parsedBody.envelope !== undefined ? parsedBody.envelope : init.body;
        const body = typeof envRaw === 'string' ? JSON.parse(envRaw) : envRaw;
        if (role === 'teacher' && body.to) pushToStudent(body.to, { ...body, from: 'teacher' });
        if (role === 'student') pushToTeacher({ ...body, from: pid });
        return { ok: true, status: 200, json: async () => ({ ok: true }) };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    };

    function CanvasBlockedWebSocket() {
      const err = new Error("SecurityError: WebSocket connection to 'wss://match.test/ws' is not allowed in Canvas.");
      err.name = 'SecurityError';
      throw err;
    }

    const hub = LS.createLiveShareTeacherHub({
      code: 'C4NV6',
      secret: 'CanvasSecretToken9876543',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: CanvasBlockedWebSocket,
      fetchImpl: fakeFetch,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      encodePack: async (obj) => JSON.stringify(obj),
      persistSession: false
    });
    await hub.start();
    await vi.waitFor(() => {
      expect(hub.getSnapshot().status).toBe('live');
      expect(hub.getSnapshot().signalTransport).toBe('http');
    });

    const received = [];
    const student = LS.createLiveShareStudentClient({
      code: 'C4NV6',
      secret: 'CanvasSecretToken9876543',
      codename: 'Cosmic Falcon',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: CanvasBlockedWebSocket,
      fetchImpl: fakeFetch,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
      onResource: (item) => received.push(item)
    });
    student.connect();
    await vi.waitFor(() => {
      expect(student.getSnapshot().status).toBe('connected');
      expect(student.getSnapshot().signalTransport).toBe('http');
      expect(hub.getSnapshot().peers.some(p => p.codename === 'Cosmic Falcon' && p.verified)).toBe(true);
    });

    const pushRes = await hub.pushResource({ id: 'canvas-res-1', type: 'simplified', title: 'Canvas Push Test', data: { text: 'Works!' } });
    expect(pushRes.delivered).toBe(1);
    await vi.waitFor(() => {
      expect(received).toHaveLength(1);
      expect(received[0].title).toBe('Canvas Push Test');
    });

    hub.endSession();
    student.disconnect();
  });

  it('gives students dual adjective/animal dropdowns, totally collapsible teacher dock & student bar, and Follow Teacher navigation lock', async () => {
    const net = createSimulatedNetwork();
    // 1. LiveShareStudentJoin dual dropdown codename picker + randomize + localized list support
    let capturedClientOpts = null;
    let emitStudent = null;
    const followChanges = [];
    const customT = (key, opts) => {
      if (key === 'codenames.adjectives' && opts?.returnObjects) return ['Alpine', 'Cosmic', 'Solar', 'Zealous'];
      if (key === 'codenames.animals' && opts?.returnObjects) return ['Badger', 'Dolphin', 'Otter', 'Wolf'];
      return '';
    };
    act(() => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        params: { code: 'D2DP9', secret: 'SecretTokenDualDrop12345', matchmakerUrl: 'wss://match.test/ws', pinRequired: false, allowFirstNames: false },
        t: customT,
        onFollowTeacherChange: (v) => followChanges.push(v),
        createClient: (opts) => {
          capturedClientOpts = opts;
          emitStudent = opts.onStateChange;
          return {
            connect: () => opts.onStateChange({
              code: 'D2DP9', codename: opts.codename, status: 'connected', transport: 'direct', signalTransport: 'ws',
              handRaised: false, hasConnectedOnce: true, activePulse: null, myPulseChoice: '',
              attentionPaused: false, attentionMessage: '', followTeacher: false, lockedResourceId: '', activeTimer: null
            }),
            disconnect: () => {},
            setHandRaised: () => {},
            getSnapshot: () => ({
              code: 'D2DP9', codename: opts.codename, status: 'connecting', transport: 'unknown', signalTransport: 'ws',
              handRaised: false, hasConnectedOnce: false, activePulse: null, myPulseChoice: '',
              attentionPaused: false, attentionMessage: '', followTeacher: false, lockedResourceId: '', activeTimer: null
            })
          };
        }
      }));
    });

    const adjSelect = host.querySelector('[data-live-share-codename-adj]');
    const animSelect = host.querySelector('[data-live-share-codename-animal]');
    expect(adjSelect).toBeTruthy();
    expect(animSelect).toBeTruthy();
    expect(adjSelect.querySelectorAll('option')).toHaveLength(4);
    expect(animSelect.querySelectorAll('option')).toHaveLength(4);
    expect(host.querySelector('[data-live-share-randomize-codename]')).toBeTruthy();

    // Select specific adjective + animal via dual dropdowns
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(adjSelect, 'Zealous');
      adjSelect.dispatchEvent(new Event('change', { bubbles: true }));
      setter.call(animSelect, 'Dolphin');
      animSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelector('[data-live-share-codename-preview]').textContent).toBe('Zealous Dolphin');

    // Join with selected dual-dropdown codename
    act(() => host.querySelector('[data-live-share-join-btn]').click());
    expect(capturedClientOpts.codename).toBe('Zealous Dolphin');

    // Deliver 2 resources so pack switcher shows when followTeacher is OFF
    act(() => {
      capturedClientOpts.onResource({ id: 'r1', type: 'simplified', title: 'Reading 1' }, { open: true });
      capturedClientOpts.onResource({ id: 'r2', type: 'quiz', title: 'Quiz 2' }, { open: false });
    });
    expect(host.querySelector('[data-live-share-student-pack-switcher]')).toBeTruthy();

    // Collapsible slim student top bar folds down to compact top-right pill and expands back!
    act(() => host.querySelector('[data-live-share-student-bar-collapse]').click());
    expect(host.querySelector('[data-live-share-student-bar-collapsed="true"]')).toBeTruthy();
    expect(host.querySelector('[data-live-share-raise-hand]')).toBeTruthy();
    act(() => host.querySelector('[data-live-share-student-bar-uncollapse]').click());
    expect(host.querySelector('[data-live-share-student-bar-collapsed="true"]')).toBeNull();

    // Follow Teacher ON hides student pack switcher, shows Following chip, and notifies host!
    act(() => emitStudent({
      code: 'D2DP9', codename: 'Zealous Dolphin', status: 'connected', transport: 'direct', signalTransport: 'ws',
      handRaised: false, hasConnectedOnce: true, activePulse: null, myPulseChoice: '',
      attentionPaused: false, attentionMessage: '', followTeacher: true, lockedResourceId: 'r1', activeTimer: null
    }));
    expect(host.querySelector('[data-live-share-student-pack-switcher]')).toBeNull();
    expect(host.querySelector('[data-live-share-student-following]')).toBeTruthy();
    expect(followChanges[followChanges.length - 1]).toBe(true);

    // 2. Teacher LiveSharePanel: Follow Teacher toggle + totally collapsible bottom-right dock!
    let emitHub = null;
    const setFollowSpy = vi.fn((next) => {
      emitHub({
        code: 'DK77M', secret: 'SecretDockCollapse123456', pin: '', allowFirstNames: false, matchmakerUrl: 'wss://match.test/ws',
        status: 'live', reconnecting: false, lastError: '', expiresAt: Date.now() + 3600000,
        peers: [{ peerId: 'p1', codename: 'Zealous Dolphin', state: 'open', transport: 'direct', verified: true, handRaised: true, answerCount: 0 }],
        responses: [], resourceCount: 1, sentResourceIds: ['r1'], activePulse: null,
        attentionPaused: false, attentionMessage: '', followTeacher: next, roomLocked: false, activeTimer: null
      });
    });
    act(() => {
      root.render(React.createElement(LS.LiveSharePanel, {
        activeResource: { id: 'r1', type: 'simplified', title: 'Reading 1' },
        history: [{ id: 'r1', type: 'simplified', title: 'Reading 1' }],
        createHub: ({ onStateChange }) => {
          emitHub = onStateChange;
          const base = {
            code: 'DK77M', secret: 'SecretDockCollapse123456', pin: '', allowFirstNames: false, matchmakerUrl: 'wss://match.test/ws',
            status: 'live', reconnecting: false, lastError: '', expiresAt: Date.now() + 3600000,
            peers: [{ peerId: 'p1', codename: 'Zealous Dolphin', state: 'open', transport: 'direct', verified: true, handRaised: true, answerCount: 0 }],
            responses: [], resourceCount: 1, sentResourceIds: ['r1'], activePulse: null,
            attentionPaused: false, attentionMessage: '', followTeacher: false, roomLocked: false, activeTimer: null
          };
          return {
            start: async () => { onStateChange(base); return base; },
            getSnapshot: () => base,
            buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=DK77M',
            setFollowTeacher: setFollowSpy,
            focusResource: vi.fn(),
            endSession: vi.fn()
          };
        }
      }));
    });
    await act(async () => { host.querySelector('[data-live-share-start]').click(); });

    // Follow teacher button visible in panel and toggles cleanly
    const followBtn = host.querySelector('[data-live-share-follow-teacher]');
    expect(followBtn).toBeTruthy();
    act(() => followBtn.click());
    expect(setFollowSpy).toHaveBeenCalledWith(true, 'r1');

    // Minimize to floating dock, then totally collapse to tiny corner pill, then uncollapse back!
    act(() => host.querySelector('[data-live-share-minimize]').click());
    expect(host.querySelector('[data-live-share-dock]')).toBeTruthy();
    expect(host.querySelector('[data-live-share-dock-follow]').getAttribute('aria-pressed')).toBe('true');
    act(() => host.querySelector('[data-live-share-dock-collapse]').click());
    expect(host.querySelector('[data-live-share-dock-collapsed="true"]')).toBeTruthy();
    expect(host.querySelector('[data-live-share-dock-hands]').textContent).toContain('1');
    expect(host.querySelector('[data-live-share-dock-push]')).toBeNull();
    act(() => host.querySelector('[data-live-share-dock-uncollapse]').click());
    expect(host.querySelector('[data-live-share-dock-collapsed="true"]')).toBeNull();
    expect(host.querySelector('[data-live-share-dock-push]')).toBeTruthy();

    // 3. Engine-level DTLS Follow Teacher sync (including late joiners!)
    const hub = LS.createLiveShareTeacherHub({
      code: 'FLW22', secret: 'FollowSecretToken1234567', matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      encodePack: async (o) => JSON.stringify(o), persistSession: false
    });
    await hub.start();
    const focusCalls = [];
    const stu = LS.createLiveShareStudentClient({
      code: 'FLW22', secret: 'FollowSecretToken1234567', codename: 'Solar Otter', matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
      onFocusResource: (id) => focusCalls.push(id)
    });
    stu.connect();
    await vi.waitFor(() => expect(stu.getSnapshot().status).toBe('connected'));
    await hub.pushResource({ id: 'page-a', type: 'simplified', title: 'Page A' });
    hub.setFollowTeacher(true);
    await vi.waitFor(() => {
      expect(stu.getSnapshot().followTeacher).toBe(true);
      expect(focusCalls).toContain('page-a');
    });
    hub.setFollowTeacher(false);
    await vi.waitFor(() => expect(stu.getSnapshot().followTeacher).toBe(false));

    hub.endSession();
    stu.disconnect();
  });

  it('guards Student View against stuck floating help ? button and unintended Adventure panel in AlloFlowANTI.txt', () => {
    const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
    // 1. Floating ? button only uses showWizard when QuickStartWizard is actually open (teacher + role selected + not gate)
    expect(anti).toContain('(isHelpMode || (showWizard && hasSelectedRole && isTeacherMode && !isGateOpen) || (isWordSoundsMode && !studentSoundPractice)');
    expect(anti).not.toContain('(isHelpMode || showWizard || isWordSoundsMode');
    // 2. Live Share student entry clears showWizard and passes t + onFollowTeacherChange
    expect(anti).toContain('onFollowTeacherChange: setLiveShareFollowTeacher');
    expect(anti).toContain('const isSyncMode = !isTeacherMode && ((activeSessionCode && sessionData?.mode === \'sync\') || liveShareFollowTeacher);');
    // 3. Adventure panel in Student View requires configured student project, adventure item, saved adventure, or live session
    expect(anti).toContain('const _alloStudentAdventureConfigured = isTeacherMode || hasConfiguredStudentProject || _alloHasAdventureItem || hasSavedAdventureForLesson || !!activeSessionCode;');
    // 4. Student HeaderBar hides "Join Class" when already joined to a Live Class Share room
    expect(anti).toContain("liveShareRoomCode={liveShareStudentParams?.code || ''}");
    const headerSrc = readFileSync('view_header_source.jsx', 'utf8');
    expect(headerSrc).toContain('{!isTeacherMode && !activeSessionCode && !liveShareRoomCode && (');
    expect(headerSrc).toContain(') : liveShareRoomCode ? null : (');
  });

  it('nudges Follow Teacher on unpushed pages and alerts via toast when a new hand rises while dock is minimized/collapsed', async () => {
    let emitHub = null;
    const toasts = [];
    const baseState = (overrides = {}) => ({
      code: 'NDG44', secret: 'SecretNudgeToken12345678', pin: '', allowFirstNames: false, matchmakerUrl: 'wss://match.test/ws',
      status: 'live', reconnecting: false, lastError: '', expiresAt: Date.now() + 3600000,
      peers: [{ peerId: 'p1', codename: 'Solar Otter', state: 'open', transport: 'direct', verified: true, handRaised: false, answerCount: 0 }],
      responses: [], resourceCount: 1, sentResourceIds: ['r1'], activePulse: null,
      attentionPaused: false, attentionMessage: '', followTeacher: true, roomLocked: false, activeTimer: null,
      ...overrides
    });
    const renderPanel = (activeRes) => {
      act(() => {
        root.render(React.createElement(LS.LiveSharePanel, {
          activeResource: activeRes,
          history: [
            { id: 'r1', type: 'simplified', title: 'Sent Reading' },
            { id: 'r2', type: 'quiz', title: 'New Unpushed Quiz' }
          ],
          addToast: (msg, type) => toasts.push({ msg, type }),
          createHub: ({ onStateChange }) => {
            emitHub = onStateChange;
            const s = baseState();
            return {
              start: async () => { onStateChange(s); return s; },
              getSnapshot: () => s,
              buildJoinUrl: () => 'https://alloflow.dev/app/?liveShare=NDG44',
              setFollowTeacher: vi.fn(),
              focusResource: vi.fn(),
              endSession: vi.fn()
            };
          }
        }));
      });
    };
    renderPanel({ id: 'r2', type: 'quiz', title: 'New Unpushed Quiz' });
    await act(async () => { host.querySelector('[data-live-share-start]').click(); });

    // 1. Expanded panel shows Follow-Teacher unpushed note & chime toggle
    expect(host.querySelector('[data-live-share-follow-unpushed-note]')).toBeTruthy();
    const chimeBtn = host.querySelector('[data-live-share-hand-sound-toggle]');
    expect(chimeBtn.getAttribute('aria-pressed')).toBe('true');

    // 2. Minimize to dock -> Push button becomes highlighted "Push to sync" nudge
    act(() => host.querySelector('[data-live-share-minimize]').click());
    const pushBtn = host.querySelector('[data-live-share-dock-push]');
    expect(pushBtn.getAttribute('data-live-share-follow-nudge')).toBe('true');
    expect(pushBtn.textContent).toContain('Push to sync');

    // 3. Collapse dock to corner pill -> shows 📌 nudge indicator AND raises toast alert when new hand rises!
    act(() => host.querySelector('[data-live-share-dock-collapse]').click());
    expect(host.querySelector('[data-live-share-dock-follow-nudge]')).toBeTruthy();
    act(() => emitHub(baseState({
      peers: [{ peerId: 'p1', codename: 'Solar Otter', state: 'open', transport: 'direct', verified: true, handRaised: true, answerCount: 0 }]
    })));
    expect(toasts.some(t => t.msg.includes('Solar Otter') && t.msg.includes('raised a hand'))).toBe(true);
  });

  it('E2EE-seals WebRTC offers/answers when matchmaker advertises sealedSupported=true (zero plaintext SDP on wire)', async () => {
    const net = createSimulatedNetwork();
    class SealedWelcomeWebSocket extends net.FakeWebSocket {
      constructor(url) {
        super(url);
        queueMicrotask(() => {
          this.onmessage?.({
            data: JSON.stringify({
              type: 'welcome',
              role: this.role,
              peerId: this.peerId,
              hostToken: 'hosttok1234567890',
              expiresAt: Date.now() + 3600_000,
              sealedSupported: true
            })
          });
        });
      }
    }

    const hub = LS.createLiveShareTeacherHub({
      code: 'E2EE9',
      secret: 'SealedSignalSecretKey12345',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: SealedWelcomeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      encodePack: async (obj) => JSON.stringify(obj),
      persistSession: false
    });
    await hub.start();
    await new Promise(r => setTimeout(r, 30));

    const received = [];
    const student = LS.createLiveShareStudentClient({
      code: 'E2EE9',
      secret: 'SealedSignalSecretKey12345',
      codename: 'Cipher Lynx',
      matchmakerUrl: 'wss://signal.alloflow.dev/ws',
      WebSocketImpl: SealedWelcomeWebSocket,
      RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      decodePack: async (s) => JSON.parse(s),
      onResource: (item) => received.push(item)
    });
    student.connect();
    await new Promise(r => setTimeout(r, 120));

    expect(student.getSnapshot().status).toBe('connected');
    expect(net.signalLog.length).toBeGreaterThanOrEqual(2);
    const nonBye = net.signalLog.map(entry => JSON.parse(entry.raw)).filter(m => m.type !== 'bye' && m.type !== 'ping');
    expect(nonBye.length).toBeGreaterThanOrEqual(2);
    expect(nonBye.every(m => m.type === 'sealed' && typeof m.ct === 'string' && typeof m.iv === 'string')).toBe(true);
    // Zero plaintext SDP or local IP ever crossed the matchmaker!
    for (const entry of net.signalLog) {
      expect(entry.raw).not.toContain('v=0');
      expect(entry.raw).not.toContain('127.0.0.1');
      expect(entry.raw).not.toContain('Cipher Lynx');
    }

    hub.endSession();
    student.disconnect();
  });

  it('honors ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER policy toggle and renders self-host & privacy disclosure links', () => {
    const prevGlobal = window.__alloDisableDefaultMatchmaker;
    const prevAlloGlobal = window.ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER;
    const prevCustom = window.__alloLiveShareMatchmakerUrl;
    try {
      delete window.__alloDisableDefaultMatchmaker;
      delete window.ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER;
      delete window.__alloLiveShareMatchmakerUrl;
      localStorage.removeItem('alloflow_disable_default_matchmaker');
      localStorage.removeItem('alloflow_live_share_matchmaker_url');

      expect(LS.isDefaultMatchmakerDisabled()).toBe(false);
      expect(LS.getStoredLiveShareMatchmakerUrl()).toBe('wss://signal.alloflow.dev/ws');

      // Legacy personal workers.dev URL cached in localStorage auto-migrates to signal.alloflow.dev
      localStorage.setItem('alloflow_live_share_matchmaker_url', 'wss://alloflow-live-share-matchmaker.aaron-pomeranz.workers.dev/ws');
      expect(LS.getStoredLiveShareMatchmakerUrl()).toBe('wss://signal.alloflow.dev/ws');

      // Enabling district policy strips even a previously cached community URL (both new and legacy)
      window.__alloDisableDefaultMatchmaker = true;
      expect(LS.isDefaultMatchmakerDisabled()).toBe(true);
      expect(LS.getStoredLiveShareMatchmakerUrl()).toBe('');

      // District-owned custom matchmaker URL still works under policy lock
      window.__alloLiveShareMatchmakerUrl = 'wss://signal.mydistrict.org/ws';
      expect(LS.getStoredLiveShareMatchmakerUrl()).toBe('wss://signal.mydistrict.org/ws');

      // UI shows managed policy notice, 1-click deploy link, privacy brief link, and blocks starting without a custom URL
      delete window.__alloLiveShareMatchmakerUrl;
      const toasts = [];
      const createHub = vi.fn();
      act(() => {
        root.render(React.createElement(LS.LiveSharePanel, {
          isOpen: true,
          onClose: () => {},
          addToast: (msg, type) => toasts.push({ msg, type }),
          createHub,
        }));
      });
      expect(host.querySelector('[data-live-share-policy-notice]')).toBeTruthy();
      expect(host.querySelector('[data-live-share-deploy-worker-link]')?.getAttribute('href')).toContain('deploy.workers.cloudflare.com');
      expect(host.querySelector('[data-live-share-privacy-doc-link]')?.getAttribute('href')).toContain('privacy-architecture.html');

      act(() => { host.querySelector('[data-live-share-start]').click(); });
      expect(createHub).not.toHaveBeenCalled();
      expect(toasts.some(t => /district policy disables/i.test(t.msg))).toBe(true);
    } finally {
      if (prevGlobal === undefined) delete window.__alloDisableDefaultMatchmaker;
      else window.__alloDisableDefaultMatchmaker = prevGlobal;
      if (prevAlloGlobal === undefined) delete window.ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER;
      else window.ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER = prevAlloGlobal;
      if (prevCustom === undefined) delete window.__alloLiveShareMatchmakerUrl;
      else window.__alloLiveShareMatchmakerUrl = prevCustom;
      localStorage.removeItem('alloflow_disable_default_matchmaker');
      localStorage.removeItem('alloflow_live_share_matchmaker_url');
    }
  });
});

// 2026-12-07: a phone showed "This network blocked direct class connection" and then connected.
// The first connect deadline called a join "blocked" while its direct link was still forming.
describe('Live Class Share — a join that is still forming is not called blocked', () => {
  // Student-side connection whose DataChannel opens late (delayMs) or never (null).
  function slowLink(Base, delayMs) {
    return class extends Base {
      async setRemoteDescription(d) {
        if (d.type !== 'offer') return super.setRemoteDescription(d);
        this.remoteDescription = d;
        this.iceConnectionState = 'checking';
        if (delayMs === null) return undefined;
        const finish = () => { this.iceConnectionState = 'connected'; return super.setRemoteDescription(d); };
        setTimeout(finish, delayMs);
        return undefined;
      }
    };
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ROOM = { code: 'K7P3T', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws' };

  async function startRoom(net) {
    const hub = LS.createLiveShareTeacherHub({ ...ROOM, WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection, registerGlobalAdapter: false, persistSession: false });
    await hub.start();
    return hub;
  }
  function joinStudent(net, StudentPc, extra = {}) {
    const seen = [];
    const student = LS.createLiveShareStudentClient({
      ...ROOM, codename: 'Quick Deer', WebSocketImpl: net.FakeWebSocket, RTCPeerConnectionImpl: StudentPc,
      registerGlobalAdapter: false, signalReleaseMs: -1, connectTimeoutMs: 40, connectGraceMs: 300,
      onStateChange: (snap) => { if (seen[seen.length - 1] !== snap.status) seen.push(snap.status); },
      ...extra
    });
    student.connect();
    return { student, seen };
  }
  const studentSocket = (net) => Array.from(net.sockets.values()).find((ws) => ws.role === 'student');

  it('stays "connecting" past the first deadline while the link forms, then connects', async () => {
    const net = createSimulatedNetwork('host');
    const hub = await startRoom(net);
    const { student, seen } = joinStudent(net, slowLink(net.FakeRTCPeerConnection, 130));
    await wait(90); // past the 40 ms first deadline, before the link opens
    expect(student.getSnapshot().status).toBe('connecting');
    await wait(140);
    expect(student.getSnapshot().status).toBe('connected');
    expect(seen).not.toContain('blocked');
    student.disconnect();
    hub.endSession();
  });

  it('still says blocked at the first deadline when no teacher offer ever arrived', async () => {
    const net = createSimulatedNetwork('host'); // no teacher in the room
    const { student, seen } = joinStudent(net, slowLink(net.FakeRTCPeerConnection, 130));
    await wait(90);
    expect(student.getSnapshot().status).toBe('blocked');
    expect(seen).toEqual(['connecting', 'blocked']);
    student.disconnect();
  });

  it('says blocked at the longer deadline when the link never opens', async () => {
    const net = createSimulatedNetwork('host');
    const hub = await startRoom(net);
    const { student } = joinStudent(net, slowLink(net.FakeRTCPeerConnection, null), { connectGraceMs: 120 });
    await wait(90);
    expect(student.getSnapshot().status).toBe('connecting');
    await wait(130); // 40 + 120 ms have passed
    expect(student.getSnapshot().status).toBe('blocked');
    student.disconnect();
    hub.endSession();
  });

  it('says blocked at once when the link fails during the extra wait', async () => {
    const net = createSimulatedNetwork('host');
    const hub = await startRoom(net);
    let studentPc = null;
    const Slow = slowLink(net.FakeRTCPeerConnection, null);
    class Tracked extends Slow { constructor(cfg) { super(cfg); studentPc = this; } }
    const { student } = joinStudent(net, Tracked);
    await wait(90);
    expect(student.getSnapshot().status).toBe('connecting');
    studentPc.iceConnectionState = 'failed';
    await studentPc.oniceconnectionstatechange();
    expect(student.getSnapshot().status).toBe('blocked');
    student.disconnect();
    hub.endSession();
  });

  it('a relay socket error after the offer is applied does not call the join blocked', async () => {
    const net = createSimulatedNetwork('host');
    const hub = await startRoom(net);
    const { student, seen } = joinStudent(net, slowLink(net.FakeRTCPeerConnection, 110), { fetchImpl: null });
    await wait(25); // offer applied, link still forming
    studentSocket(net).onerror();
    expect(student.getSnapshot().status).toBe('connecting');
    await wait(160);
    expect(student.getSnapshot().status).toBe('connected');
    expect(seen).not.toContain('blocked');
    student.disconnect();
    hub.endSession();
  });

  it('a relay socket error before any offer still calls the join blocked', async () => {
    const net = createSimulatedNetwork('host'); // no teacher, so no offer
    const { student } = joinStudent(net, slowLink(net.FakeRTCPeerConnection, 110), { fetchImpl: null });
    await wait(15);
    studentSocket(net).onerror();
    expect(student.getSnapshot().status).toBe('blocked');
    student.disconnect();
  });

  it('keeps the old single deadline when the extra wait is turned off', async () => {
    const net = createSimulatedNetwork('host');
    const hub = await startRoom(net);
    const { student } = joinStudent(net, slowLink(net.FakeRTCPeerConnection, 130), { connectGraceMs: 0 });
    await wait(90);
    expect(student.getSnapshot().status).toBe('blocked');
    student.disconnect();
    hub.endSession();
  });

  it('defaults: 12 s first deadline and an 18 s extra wait', () => {
    const src = readFileSync(resolve(process.cwd(), 'live_share_source.jsx'), 'utf8');
    expect(src).toContain('connectTimeoutMs = 12000,');
    expect(src).toContain('connectGraceMs = Math.round(connectTimeoutMs * 1.5),');
  });
});

// 2026-12-08: a join that the relay refuses ("no such class": ended, old code, or the two devices
// run different app versions) used to show the blocked-network message. It has its own status.
describe('Live Class Share — a class the relay cannot find is not called a blocked network', () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ROOM = { code: 'K7P3T', secret: 'SecretTokenValue12345678', matchmakerUrl: 'wss://match.test/ws' };
  // A relay socket that never opens: the browser reports only "error" for a refused upgrade.
  class RefusedSocket {
    constructor() { this.readyState = 0; queueMicrotask(() => { this.readyState = 3; this.onerror?.(); }); }
    send() {}
    close() { this.readyState = 3; }
  }
  const relayAnswers = (status) => {
    const calls = [];
    const fetchImpl = async (url) => { calls.push(String(url)); return { ok: false, status, json: async () => ({ error: 'room_not_found' }) }; };
    return { fetchImpl, calls };
  };
  function join(net, extra) {
    const seen = [];
    const student = LS.createLiveShareStudentClient({
      ...ROOM, codename: 'Quick Deer', WebSocketImpl: RefusedSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection,
      registerGlobalAdapter: false, signalReleaseMs: -1, connectTimeoutMs: 400, connectGraceMs: 0,
      onStateChange: (snap) => { if (seen[seen.length - 1] !== snap.status) seen.push(snap.status); },
      ...extra
    });
    student.connect();
    return { student, seen };
  }

  it('says "not_found" when the relay answers 404 for the class', async () => {
    const net = createSimulatedNetwork('host');
    const relay = relayAnswers(404);
    const { student, seen } = join(net, { fetchImpl: relay.fetchImpl });
    await wait(40);
    expect(relay.calls.some((u) => u.endsWith('/signal/open'))).toBe(true);
    expect(student.getSnapshot().status).toBe('not_found');
    expect(seen).toEqual(['connecting', 'not_found']);
    await wait(420); // the connect deadline must not turn it into "blocked" afterwards
    expect(student.getSnapshot().status).toBe('not_found');
    student.disconnect();
  });

  it('treats a refused key (403) and a closed room (410) the same way', async () => {
    for (const code of [403, 410]) {
      const net = createSimulatedNetwork('host');
      const { student } = join(net, { fetchImpl: relayAnswers(code).fetchImpl });
      await wait(40);
      expect(student.getSnapshot().status).toBe('not_found');
      student.disconnect();
    }
  });

  it('still says "blocked" when the relay cannot be reached at all', async () => {
    const net = createSimulatedNetwork('host');
    const { student } = join(net, { fetchImpl: async () => { throw new TypeError('Failed to fetch'); } });
    await wait(40);
    expect(student.getSnapshot().status).toBe('blocked');
    student.disconnect();
  });

  it('still says "blocked" for a relay fault (503) and when there is no HTTPS fallback', async () => {
    const net = createSimulatedNetwork('host');
    const a = join(net, { fetchImpl: relayAnswers(503).fetchImpl });
    const b = join(net, { fetchImpl: null });
    await wait(40);
    expect(a.student.getSnapshot().status).toBe('blocked');
    expect(b.student.getSnapshot().status).toBe('blocked');
    a.student.disconnect();
    b.student.disconnect();
  });

  it.each(['en', 'arabic', 'french_canadian', 'acholi', 'karen'])('shows the missing class alert and retries in %s without a blocked-network warning', async slug => {
    const pack = slug === 'en' ? null : JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
    const expected = JSON.parse(readFileSync(resolve('translations/pending', 'classroom-' + slug + '.json'), 'utf8'));
    const net = createSimulatedNetwork('host');
    const relay = relayAnswers(404);
    await act(async () => {
      root.render(React.createElement(LS.LiveShareStudentJoin, {
        t: pack ? key => key.split('.').reduce((value, part) => value?.[part], pack) : null,
        params: { ...ROOM, pinRequired: false },
        onOpenLessonFileFallback: () => {},
        createClient: (opts) => LS.createLiveShareStudentClient({ ...opts, WebSocketImpl: RefusedSocket, RTCPeerConnectionImpl: net.FakeRTCPeerConnection, fetchImpl: relay.fetchImpl, registerGlobalAdapter: false })
      }));
    });
    await act(async () => { host.querySelector('[data-live-share-join-btn]').click(); });
    await act(async () => { await wait(40); });
    const box = host.querySelector('[data-live-share-not-found]');
    expect(box).toBeTruthy();
    expect(box.getAttribute('role')).toBe('alert');
    expect(box.querySelector('strong').textContent).toBe(expected['live_share.not_found_title'] ?? 'We could not find this class');
    expect(box.querySelector('p').textContent).toContain(expected['live_share.not_found_body'] ?? 'The class may have ended');
    expect(box.querySelector('[data-live-share-retry-not-found]').textContent).toBe(expected['live_share.try_again']);
    expect(host.querySelector('[data-live-share-blocked]')).toBeNull();
    expect(host.querySelector('[data-live-share-get-file]')).toBeNull();
    const before = relay.calls.length;
    await act(async () => { box.querySelector('[data-live-share-retry-not-found]').click(); });
    await act(async () => { await wait(40); });
    expect(relay.calls.length).toBeGreaterThan(before);
    expect(host.querySelector('[data-live-share-not-found]')).toBeTruthy();
  });

  it('registers both new strings', () => {
    const strings = readFileSync(resolve(process.cwd(), 'ui_strings.js'), 'utf8');
    expect(strings.includes('"not_found_title": "We could not find this class"')).toBe(true);
    expect(strings.includes('"not_found_body": "The class may have ended')).toBe(true);
  });
});
