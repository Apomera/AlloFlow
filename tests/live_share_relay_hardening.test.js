import { describe, expect, it, beforeAll, beforeEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';
import { isValidRoomCode, isValidSecret } from '../services/live-share-matchmaker/src/protocol.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function createHarness({ advertiseSealed = false, injectPlaintext = false, reflectSealed = false } = {}) {
  const wireLog = [];
  const sockets = [];
  const pcs = [];

  class MockDC {
    constructor(label) {
      this.label = label;
      this.readyState = 'connecting';
      this.peer = null;
      this.onopen = null;
      this.onmessage = null;
      this.onclose = null;
    }
    send(data) {
      if (this.peer && this.peer.readyState === 'open') {
        setTimeout(() => this.peer.onmessage?.({ data }), 0);
      }
    }
    close() { this.readyState = 'closed'; }
  }

  class MockPC {
    constructor() {
      this.remoteDescriptions = [];
      this.iceCandidates = [];
      this.ondatachannel = null;
      this.onicecandidate = null;
      this.onconnectionstatechange = null;
      this.connectionState = 'new';
      this.dc = null;
      pcs.push(this);
    }
    createDataChannel(label) {
      this.dc = new MockDC(label);
      return this.dc;
    }
    async createOffer() { return { type: 'offer', sdp: 'v=0\r\ns=teacher-offer' }; }
    async createAnswer() { return { type: 'answer', sdp: 'v=0\r\ns=student-answer' }; }
    async setLocalDescription(desc) {
      this.localDescription = desc;
      setTimeout(() => {
        this.onicecandidate?.({ candidate: { candidate: 'candidate:1 1 udp 1 192.168.1.10 50000 typ host', sdpMid: '0', sdpMLineIndex: 0 } });
      }, 2);
    }
    async setRemoteDescription(desc) {
      this.remoteDescriptions.push(desc);
      if (desc.type === 'answer') {
        const studentPc = pcs.find((p) => p !== this);
        if (this.dc && studentPc) {
          const sdc = new MockDC(this.dc.label);
          this.dc.peer = sdc;
          sdc.peer = this.dc;
          this.dc.readyState = 'open';
          sdc.readyState = 'open';
          this.connectionState = 'connected';
          studentPc.connectionState = 'connected';
          setTimeout(() => {
            studentPc.ondatachannel?.({ channel: sdc });
            this.dc.onopen?.();
            sdc.onopen?.();
          }, 2);
        }
      }
    }
    async addIceCandidate(cand) { this.iceCandidates.push(cand); }
    close() { this.connectionState = 'closed'; }
  }

  let teacherWs = null;
  let studentWs = null;

  class MockWS {
    constructor(url) {
      this.url = url;
      const u = new URL(url);
      this.room = u.searchParams.get('room');
      this.role = u.searchParams.get('role');
      this.secret = u.searchParams.get('secret');
      this.readyState = 1;
      this.onmessage = null;
      this.onclose = null;
      this.onerror = null;
      sockets.push(this);
      if (this.role === 'teacher') {
        teacherWs = this;
        setTimeout(() => {
          this.onmessage?.({
            data: JSON.stringify({
              type: 'welcome',
              role: 'teacher',
              hostToken: 'host-tok-1',
              expiresAt: Date.now() + 3600000,
              ...(advertiseSealed ? { sealedSupported: true } : { sealedSupported: false }),
            }),
          });
        }, 0);
      } else {
        studentWs = this;
        setTimeout(() => {
          this.onmessage?.({
            data: JSON.stringify({
              type: 'welcome',
              role: 'student',
              peerId: 'p_12345678',
              ...(advertiseSealed ? { sealedSupported: true } : { sealedSupported: false }),
            }),
          });
          if (teacherWs && teacherWs.room === this.room && teacherWs.secret === this.secret) {
            teacherWs.onmessage?.({ data: JSON.stringify({ type: 'peer-joined', peerId: 'p_12345678' }) });
          }
          if (injectPlaintext) {
            // Malicious relay attempts to inject unsealed plaintext offer to student and answer/candidate to teacher
            this.onmessage?.({ data: JSON.stringify({ type: 'offer', from: 'teacher', sdp: 'v=0\r\ns=evil-plaintext-offer' }) });
            teacherWs?.onmessage?.({ data: JSON.stringify({ type: 'answer', from: 'p_12345678', sdp: 'v=0\r\ns=evil-plaintext-answer' }) });
            teacherWs?.onmessage?.({ data: JSON.stringify({ type: 'candidate', from: 'p_12345678', candidate: 'candidate:evil', sdpMid: '0', sdpMLineIndex: 0 }) });
          }
        }, 5);
      }
    }
    send(raw) {
      const msg = JSON.parse(raw);
      wireLog.push({ fromRole: this.role, msg });
      if (this.role === 'teacher' && studentWs) {
        const fwd = { ...msg, from: 'teacher' };
        delete fwd.to;
        if (reflectSealed && msg.type === 'sealed') {
          // Malicious relay bounces teacher's own sealed offer back to teacher as if from student
          setTimeout(() => teacherWs?.onmessage?.({ data: JSON.stringify({ ...msg, from: 'p_12345678' }) }), 0);
        }
        setTimeout(() => studentWs.onmessage?.({ data: JSON.stringify(fwd) }), 0);
      } else if (this.role === 'student' && teacherWs) {
        const fwd = { ...msg, from: 'p_12345678' };
        delete fwd.to;
        if (reflectSealed && msg.type === 'sealed') {
          // Malicious relay bounces student's own sealed answer back to student as if from teacher
          setTimeout(() => studentWs?.onmessage?.({ data: JSON.stringify({ ...msg, from: 'teacher' }) }), 0);
        }
        setTimeout(() => teacherWs.onmessage?.({ data: JSON.stringify(fwd) }), 0);
      }
    }
    close() { this.readyState = 3; }
  }

  return { MockPC, MockWS, wireLog, sockets, pcs };
}

describe('Live Class Share — Zero-Secret Relay Auth, Opaque Buckets, Mandatory Sealing & Bad-Link Guards', () => {
  let LS;

  beforeAll(() => {
    window.React = require('../desktop/web-app/node_modules/react');
    loadAlloModule('live_share_module.js');
    LS = window.AlloModules.LiveShareView;
  });

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('1. sends opaque b_ room bucket and one-way SHA-256 auth hash (never raw room code or secret) compatible with matchmaker protocol', async () => {
    const h = createHarness({ advertiseSealed: false });
    const rawCode = 'K7M9P';
    const rawSecret = LS.generateLiveShareSecret();
    expect(rawSecret).toHaveLength(43);

    const hub = LS.createLiveShareTeacherHub({
      code: rawCode,
      secret: rawSecret,
      matchmakerUrl: 'wss://signal.district.test/ws',
      WebSocketImpl: h.MockWS,
      RTCPeerConnectionImpl: h.MockPC,
      persistSession: false,
      registerGlobalAdapter: false,
    });
    await hub.start();

    const student = LS.createLiveShareStudentClient({
      code: rawCode,
      secret: rawSecret,
      teacherPublicKey: hub.getSnapshot().teacherPublicKey,
      matchmakerUrl: 'wss://signal.district.test/ws',
      codename: 'Swift Owl',
      WebSocketImpl: h.MockWS,
      RTCPeerConnectionImpl: h.MockPC,
    });
    student.connect();

    await new Promise((r) => setTimeout(r, 120));

    expect(h.sockets).toHaveLength(2);
    const [tWs, sWs] = h.sockets;
    // Both sides agree on identical opaque bucket and auth hash
    expect(tWs.room).toBe(sWs.room);
    expect(tWs.secret).toBe(sWs.secret);
    // Neither human room code nor raw secret ever touches the wire
    // 22 characters of room bucket plus 22 of the teacher key hash
    expect(tWs.room).toMatch(/^b_[A-Za-z0-9_-]{44}$/);
    expect(tWs.url).toMatch(/[?&]tk=[A-Za-z0-9_-]{87}&tts=\d+&tsig=[A-Za-z0-9_-]{86}/);
    expect(sWs.url).not.toContain('tsig=');
    expect(tWs.room).not.toContain(rawCode);
    expect(tWs.secret).not.toBe(rawSecret);
    expect(tWs.secret).toHaveLength(43);
    // Real Cloudflare Worker protocol validators accept both
    expect(isValidRoomCode(tWs.room)).toBe(true);
    expect(isValidSecret(tWs.secret)).toBe(true);

    // Even though relay advertised sealedSupported=false, ALL handshakes were sealed!
    const handshakeFrames = h.wireLog.filter((e) => e.msg.type !== 'bye' && e.msg.type !== 'ping');
    expect(handshakeFrames.length).toBeGreaterThanOrEqual(2);
    for (const f of handshakeFrames) {
      expect(f.msg.type).toBe('sealed');
      expect(f.msg.sdp).toBeUndefined();
      expect(f.msg.candidate).toBeUndefined();
    }
    expect(hub.getSnapshot().peers[0]?.codename).toBe('Swift Owl');

    student.disconnect();
    hub.endSession();
  });

  it('2. refuses injected plaintext handshakes and reflected sealed handshakes', async () => {
    const h = createHarness({ advertiseSealed: false, injectPlaintext: true, reflectSealed: true });
    const rawCode = 'Q4R8T';
    const rawSecret = LS.generateLiveShareSecret();

    const hub = LS.createLiveShareTeacherHub({
      code: rawCode,
      secret: rawSecret,
      matchmakerUrl: 'wss://signal.district.test/ws',
      WebSocketImpl: h.MockWS,
      RTCPeerConnectionImpl: h.MockPC,
      persistSession: false,
      registerGlobalAdapter: false,
    });
    await hub.start();

    const student = LS.createLiveShareStudentClient({
      code: rawCode,
      secret: rawSecret,
      teacherPublicKey: hub.getSnapshot().teacherPublicKey,
      matchmakerUrl: 'wss://signal.district.test/ws',
      codename: 'Bright Fox',
      WebSocketImpl: h.MockWS,
      RTCPeerConnectionImpl: h.MockPC,
    });
    student.connect();

    await new Promise((r) => setTimeout(r, 120));

    // Neither PC ever accepted the injected plaintext SDP or candidate
    for (const pc of h.pcs) {
      expect(pc.remoteDescriptions.some((d) => String(d.sdp).includes('evil-plaintext'))).toBe(false);
      expect(pc.iceCandidates.some((c) => String(c.candidate).includes('evil'))).toBe(false);
    }
    // Teacher PC only accepted real student answer (not its own reflected offer!)
    const teacherPc = h.pcs[1] && h.pcs[1].dc ? h.pcs[1] : h.pcs.find((p) => p.dc);
    expect(teacherPc.remoteDescriptions.every((d) => d.type === 'answer')).toBe(true);
    // Student PC only accepted real teacher offer (not its own reflected answer!)
    const studentPc = h.pcs.find((p) => !p.dc);
    expect(studentPc.remoteDescriptions.every((d) => d.type === 'offer')).toBe(true);

    student.disconnect();
    hub.endSession();
  });

  it('3. fails closed when Web Crypto is unavailable and does not leak listeners on immediate cancel', async () => {
    const h = createHarness({ advertiseSealed: true });
    const origSubtle = crypto.subtle;
    Object.defineProperty(crypto, 'subtle', { value: undefined, configurable: true });
    try {
      const hub = LS.createLiveShareTeacherHub({
        code: 'N6P3W',
        secret: LS.generateLiveShareSecret(),
        matchmakerUrl: 'wss://signal.district.test/ws',
        WebSocketImpl: h.MockWS,
        RTCPeerConnectionImpl: h.MockPC,
        persistSession: false,
        registerGlobalAdapter: false,
      });
      const snap = await hub.start();
      expect(snap.status).toBe('error');
      expect(snap.lastError).toMatch(/cannot encrypt Live Class Share/i);
      expect(h.sockets).toHaveLength(0);

      const student = LS.createLiveShareStudentClient({
        code: 'N6P3W',
        secret: LS.generateLiveShareSecret(),
        matchmakerUrl: 'wss://signal.district.test/ws',
        codename: 'Calm Bear',
        WebSocketImpl: h.MockWS,
        RTCPeerConnectionImpl: h.MockPC,
      });
      student.connect();
      await new Promise((r) => setTimeout(r, 20));
      expect(student.getSnapshot().status).toBe('blocked');
      expect(h.sockets).toHaveLength(0);
    } finally {
      Object.defineProperty(crypto, 'subtle', { value: origSubtle, configurable: true });
    }

    // Immediate cancel during async start must not open a socket or leak online listener
    const h2 = createHarness({ advertiseSealed: true });
    const addSpy = vi.spyOn(window, 'addEventListener');
    const hub2 = LS.createLiveShareTeacherHub({
      code: 'V8W2X',
      secret: LS.generateLiveShareSecret(),
      matchmakerUrl: 'wss://signal.district.test/ws',
      WebSocketImpl: h2.MockWS,
      RTCPeerConnectionImpl: h2.MockPC,
      persistSession: false,
      registerGlobalAdapter: false,
    });
    const startP = hub2.start();
    hub2.endSession();
    await startP;
    expect(h2.sockets).toHaveLength(0);
    expect(addSpy.mock.calls.some(([ev]) => ev === 'online')).toBe(false);
    addSpy.mockRestore();
  });

  it('4. accepts bare district hostnames, rejects URL credentials, refuses silent relay fallback, and checks relay health', async () => {
    expect(LS.sanitizeLiveShareMatchmakerUrl('signal.district.org')).toBe('wss://signal.district.org/ws');
    expect(LS.sanitizeLiveShareMatchmakerUrl('https://signal.district.org/')).toBe('wss://signal.district.org/ws');
    expect(LS.sanitizeLiveShareMatchmakerUrl('wss://user:pass@signal.district.org/ws')).toBe('');
    expect(LS.sanitizeLiveShareMatchmakerUrl('http://signal.district.org/ws')).toBe('');

    // Invalid saved URL stays as typed rather than silently reverting to default community relay
    localStorage.setItem('alloflow_live_share_matchmaker_url', 'not a valid relay');
    expect(LS.getStoredLiveShareMatchmakerUrl()).toBe('not a valid relay');

    // Invalid link mm returns empty string instead of silently switching to default relay
    const parsedBad = LS.parseLiveShareParams({
      search: '',
      hash: '#liveShare=K7M9P&s=' + 'A'.repeat(43) + '&mm=' + encodeURIComponent('http://insecure.district.org/ws'),
    });
    expect(parsedBad).toBeTruthy();
    expect(parsedBad.matchmakerUrl).toBe('');

    // checkLiveShareRelay classifies all states accurately
    expect((await LS.checkLiveShareRelay('')).status).toBe('missing');
    expect((await LS.checkLiveShareRelay('ftp://bad')).status).toBe('invalid');

    const okRes = await LS.checkLiveShareRelay('signal.district.org', {
      fetchImpl: async (url) => {
        expect(url).toBe('https://signal.district.org/health');
        return { ok: true, json: async () => ({ service: 'alloflow-live-share-matchmaker', features: ['sealed-e2ee'] }) };
      },
    });
    expect(okRes).toMatchObject({ status: 'ok', host: 'signal.district.org', sealed: true });

    const notRelay = await LS.checkLiveShareRelay('signal.district.org', {
      fetchImpl: async () => ({ ok: true, json: async () => ({ service: 'other-app' }) }),
    });
    expect(notRelay.status).toBe('not_relay');

    const corsBlocked = await LS.checkLiveShareRelay('signal.district.org', {
      fetchImpl: async (_url, init) => {
        if (init?.mode === 'no-cors') return { type: 'opaque' };
        throw new TypeError('Failed to fetch');
      },
    });
    expect(corsBlocked.status).toBe('origin_not_allowed');
    expect(corsBlocked.summary).toContain('ALLOWED_ORIGINS');

    const unreachable = await LS.checkLiveShareRelay('signal.district.org', {
      fetchImpl: async () => { throw new TypeError('Network error'); },
    });
    expect(unreachable.status).toBe('unreachable');
  });

  it('5. keeps privacy briefs and matchmaker ALLOWED_ORIGINS aligned with hardened behavior', () => {
    const md = read('docs/PRIVACY_ARCHITECTURE.md');
    const html = read('privacy-architecture.html');
    for (const doc of [md, html]) {
      expect(doc).toContain('one-way SHA-256');
      expect(doc).toContain('258-bit');
      expect(doc).toContain('cannot switch sealing off');
      expect(doc).toContain('ECDSA P-256');
    }
    const wrangler = read('services/live-share-matchmaker/wrangler.jsonc');
    expect(wrangler).toContain('https://apomera.github.io');
  });

  it('6. confirms one-click #relay setup links before saving, shows shared-test-relay copy, renames test button, and auto-checks on blur', async () => {
    const React = require('../desktop/web-app/node_modules/react');
    const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;

    expect(LS.parseLiveShareRelaySetupParam({ hash: '#relay=wss%3A%2F%2Fsignal.district.org%2Fws', search: '' })).toEqual({
      url: 'wss://signal.district.org/ws',
      host: 'signal.district.org',
    });
    expect(LS.parseLiveShareRelaySetupParam({ hash: '#relay=signal.district.org', search: '' })).toEqual({
      url: 'wss://signal.district.org/ws',
      host: 'signal.district.org',
    });
    expect(LS.parseLiveShareRelaySetupParam({ hash: '#relay=http://insecure.district.org/ws', search: '' })).toBeNull();
    expect(LS.parseLiveShareRelaySetupParam({ hash: '#relay=wss://user:pass@signal.district.org/ws', search: '' })).toBeNull();

    // Verify all 3 host files auto-open LiveSharePanel on #relay=... (and never on student #liveShare=...)
    for (const hostFile of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = read(hostFile);
      expect(src, `${hostFile} relay auto-open`).toContain("Boolean(get('relay').trim())");
    }

    const prevHref = window.location.href;
    const hostEl = document.createElement('div');
    document.body.appendChild(hostEl);
    const root = createRoot(hostEl);

    try {
      // 1. Open with #relay=... -> must prompt, MUST NOT auto-save before click
      window.history.replaceState(null, '', '/app/#relay=' + encodeURIComponent('wss://signal.district.org/ws'));
      const relayChecker = vi.fn(async (url) => ({
        status: 'ok',
        host: new URL(LS.sanitizeLiveShareMatchmakerUrl(url)).host,
        sealed: true,
        summary: 'Relay reachable',
      }));
      const addToast = vi.fn();

      await React.act(async () => {
        root.render(React.createElement(LS.LiveSharePanel, { relayChecker, addToast }));
      });

      const prompt = hostEl.querySelector('[data-live-share-relay-setup-prompt]');
      expect(prompt).toBeTruthy();
      expect(prompt.textContent).toContain('Use signal.district.org as your Live Class Share relay?');
      // Must NOT have saved before explicit teacher confirmation!
      expect(localStorage.getItem('alloflow_live_share_matchmaker_url')).toBeNull();
      // Default shared test relay note and renamed button are shown
      expect(hostEl.querySelector('[data-live-share-default-relay-note]')?.textContent).toContain('shared test relay');
      expect(hostEl.querySelector('[data-live-share-selftest]')?.textContent).toBe('Test my connection');

      // Dismissing keeps current relay and removes #relay from URL
      await React.act(async () => {
        hostEl.querySelector('[data-live-share-relay-setup-dismiss]').click();
      });
      expect(hostEl.querySelector('[data-live-share-relay-setup-prompt]')).toBeNull();
      expect(localStorage.getItem('alloflow_live_share_matchmaker_url')).toBeNull();
      expect(window.location.hash).not.toContain('relay=');

      // 2. Re-open with #relay=... and accept -> saves, clears hash, and checks reachability
      await React.act(async () => { root.unmount(); });
      window.history.replaceState(null, '', '/app/#relay=' + encodeURIComponent('wss://signal.district.org/ws'));
      const root2 = createRoot(hostEl);
      try {
        await React.act(async () => {
          root2.render(React.createElement(LS.LiveSharePanel, { relayChecker, addToast }));
        });
        await React.act(async () => {
          hostEl.querySelector('[data-live-share-relay-setup-accept]').click();
          await Promise.resolve();
          await Promise.resolve();
        });
        expect(localStorage.getItem('alloflow_live_share_matchmaker_url')).toBe('wss://signal.district.org/ws');
        expect(window.location.hash).not.toContain('relay=');
        expect(hostEl.querySelector('[data-live-share-default-relay-note]')).toBeNull();
        expect(hostEl.querySelector('[data-live-share-blur-relay-status]')?.textContent).toContain('Relay signal.district.org reachable');

        // 3. Editing input to a new host and blurring triggers automatic relay check
        const input = hostEl.querySelector('[data-live-share-matchmaker-input]');
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        await React.act(async () => {
          setter.call(input, 'signal.other.edu');
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
        await React.act(async () => {
          input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
          await Promise.resolve();
          await Promise.resolve();
        });
        expect(relayChecker).toHaveBeenCalledWith('signal.other.edu', { t: expect.any(Function) });
        expect(hostEl.querySelector('[data-live-share-blur-relay-status]')?.textContent).toContain('Relay signal.other.edu reachable');
      } finally {
        await React.act(async () => { root2.unmount(); });
      }
    } finally {
      window.history.replaceState(null, '', prevHref);
      hostEl.remove();
    }
  });

  it('7. authenticates teacher handshakes with ephemeral ECDSA P-256 (tk), blocks colluding student+relay spoofing, fails closed on bad tk, and preserves tk on resume', async () => {
    // Verify all 3 host files forward tk to LiveShareStudentJoin
    for (const hostFile of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = read(hostFile);
      expect(src, `${hostFile} tk forward`).toContain("teacherPublicKey: get('tk').trim()");
    }

    const h = createHarness({ advertiseSealed: true });
    const rawCode = 'T9K4M';
    const rawSecret = LS.generateLiveShareSecret();

    const hub = LS.createLiveShareTeacherHub({
      code: rawCode,
      secret: rawSecret,
      matchmakerUrl: 'wss://signal.district.test/ws',
      WebSocketImpl: h.MockWS,
      RTCPeerConnectionImpl: h.MockPC,
      persistSession: true,
      registerGlobalAdapter: false,
    });
    await hub.start();
    await new Promise((r) => setTimeout(r, 20));

    const snap = hub.getSnapshot();
    expect(snap.teacherPublicKey).toMatch(/^[A-Za-z0-9_-]{87}$/);

    const joinUrl = hub.buildJoinUrl('https://alloflow.dev/app/');
    const parsedUrl = new URL(joinUrl);
    expect(parsedUrl.search).toBe('');
    const parsed = LS.parseLiveShareParams(parsedUrl);
    expect(parsed.teacherPublicKey).toBe(snap.teacherPublicKey);

    // 1. Legitimate student using tk from QR connects cleanly
    const legitStudent = LS.createLiveShareStudentClient({
      code: parsed.code,
      secret: parsed.secret,
      teacherPublicKey: parsed.teacherPublicKey,
      matchmakerUrl: parsed.matchmakerUrl,
      codename: 'Verified Owl',
      WebSocketImpl: h.MockWS,
      RTCPeerConnectionImpl: h.MockPC,
    });
    legitStudent.connect();
    await new Promise((r) => setTimeout(r, 120));
    expect(legitStudent.getSnapshot().status).toBe('connected');
    expect(hub.getSnapshot().peers[0]?.codename).toBe('Verified Owl');

    // 2. Resumed room preserves the exact ECDSA P-256 public key so projected QR codes keep working
    const saved = LS.getSavedLiveShareRoomState();
    expect(saved && saved.teacherAuthJwk && saved.teacherAuthJwk.d).toBeTruthy();
    legitStudent.disconnect();
    hub.endSession();

    const hResume = createHarness({ advertiseSealed: true });
    const resumedHub = LS.createLiveShareTeacherHub({
      code: saved.code,
      secret: saved.secret,
      initialHostToken: saved.hostToken,
      initialTeacherAuthJwk: saved.teacherAuthJwk,
      matchmakerUrl: saved.matchmakerUrl,
      WebSocketImpl: hResume.MockWS,
      RTCPeerConnectionImpl: hResume.MockPC,
      persistSession: false,
      registerGlobalAdapter: false,
    });
    await resumedHub.start();
    expect(resumedHub.getSnapshot().teacherPublicKey).toBe(snap.teacherPublicKey);
    resumedHub.endSession();

    // 3. Colluding student + malicious relay holding (code, secret, tk) CANNOT forge a teacher offer!
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(rawSecret), 'HKDF', false, ['deriveKey']);
    const sigKey = await crypto.subtle.deriveKey(
      { name: 'HKDF', hash: 'SHA-256', salt: enc.encode('alloflow-live-share-salt:' + rawCode), info: enc.encode('alloflow-live-share-signal-e2ee-v1') },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );
    const attackerPair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const toB64 = (u8) => btoa(String.fromCharCode(...u8));
    const toB64u = (u8) => toB64(u8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const sealAsTeacher = async (inner) => {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const aad = enc.encode('alloflow-ls-sig:' + rawCode + ':t');
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, sigKey, enc.encode(JSON.stringify(inner))));
      return { type: 'sealed', v: 1, from: 'teacher', iv: toB64(iv), ct: toB64(ct) };
    };

    const unsignedForge = await sealAsTeacher({ type: 'offer', r: 't', sdp: 'v=0\r\ns=forged-unsigned-offer' });
    const wrongKeyInner = { type: 'offer', r: 't', sdp: 'v=0\r\ns=forged-wrong-key-offer' };
    const wrongTranscript = enc.encode(`alloflow-ls-teacher-auth-v1|${rawCode}|offer|${wrongKeyInner.sdp}|||`);
    const wrongSig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, attackerPair.privateKey, wrongTranscript));
    const wrongKeyForge = await sealAsTeacher({ ...wrongKeyInner, sig: toB64u(wrongSig) });

    const spoofedPcs = [];
    class SpoofRelayWS {
      constructor() {
        this.readyState = 1;
        this.onmessage = null;
        setTimeout(() => {
          this.onmessage?.({ data: JSON.stringify({ type: 'welcome', role: 'student', peerId: 'p_victim1' }) });
          this.onmessage?.({ data: JSON.stringify(unsignedForge) });
          this.onmessage?.({ data: JSON.stringify(wrongKeyForge) });
        }, 5);
      }
      send() {}
      close() { this.readyState = 3; }
    }
    class SpyPC {
      constructor() { this.remoteDescriptions = []; spoofedPcs.push(this); }
      async setRemoteDescription(d) { this.remoteDescriptions.push(d); }
      async addIceCandidate() {}
      close() {}
    }

    const victim = LS.createLiveShareStudentClient({
      code: rawCode,
      secret: rawSecret,
      teacherPublicKey: snap.teacherPublicKey,
      matchmakerUrl: 'wss://signal.district.test/ws',
      codename: 'Safe Learner',
      WebSocketImpl: SpoofRelayWS,
      RTCPeerConnectionImpl: SpyPC,
    });
    victim.connect();
    await new Promise((r) => setTimeout(r, 80));
    expect(spoofedPcs).toHaveLength(1);
    expect(spoofedPcs[0].remoteDescriptions).toHaveLength(0);
    victim.disconnect();

    // 4. Malformed tk fails closed immediately without opening a socket
    const hBadTk = createHarness({ advertiseSealed: true });
    const badTkStudent = LS.createLiveShareStudentClient({
      code: rawCode,
      secret: rawSecret,
      teacherPublicKey: 'not-a-valid-p256-key',
      matchmakerUrl: 'wss://signal.district.test/ws',
      codename: 'Bad Key',
      WebSocketImpl: hBadTk.MockWS,
      RTCPeerConnectionImpl: hBadTk.MockPC,
    });
    badTkStudent.connect();
    await new Promise((r) => setTimeout(r, 30));
    expect(badTkStudent.getSnapshot().status).toBe('blocked');
    expect(hBadTk.sockets).toHaveLength(0);
    badTkStudent.disconnect();
  });

  it('8. builds and copies 1-click #relay teacher setup links for district IT admins', async () => {
    const React = require('../desktop/web-app/node_modules/react');
    const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;

    const setupUrl = LS.buildLiveShareRelaySetupUrl({
      baseUrl: 'https://alloflow.dev/app/?strip=me#old',
      matchmakerUrl: 'signal.district.org',
    });
    expect(setupUrl).toBe('https://alloflow.dev/app/#relay=wss%3A%2F%2Fsignal.district.org%2Fws');
    expect(LS.parseLiveShareRelaySetupParam(new URL(setupUrl))).toEqual({
      url: 'wss://signal.district.org/ws',
      host: 'signal.district.org',
    });
    expect(LS.buildLiveShareRelaySetupUrl({ baseUrl: 'https://alloflow.dev/app/', matchmakerUrl: 'http://bad.example' })).toBe('');

    const writeText = vi.fn(async () => {});
    const origClipboard = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    const hostEl = document.createElement('div');
    document.body.appendChild(hostEl);
    const root = createRoot(hostEl);
    try {
      const addToast = vi.fn();
      await React.act(async () => {
        root.render(React.createElement(LS.LiveSharePanel, { addToast }));
      });
      // Hidden for community default test relay
      expect(hostEl.querySelector('[data-live-share-copy-relay-link]')).toBeNull();

      // Appears once a valid district custom relay URL is entered
      const input = hostEl.querySelector('[data-live-share-matchmaker-input]');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      await React.act(async () => {
        setter.call(input, 'signal.district.org');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      const copyBtn = hostEl.querySelector('[data-live-share-copy-relay-link]');
      expect(copyBtn).toBeTruthy();
      expect(copyBtn.textContent).toContain('Copy teacher setup link');

      await React.act(async () => {
        copyBtn.click();
        await Promise.resolve();
        await Promise.resolve();
      });
      expect(writeText).toHaveBeenCalledWith('https://alloflow.dev/app/#relay=wss%3A%2F%2Fsignal.district.org%2Fws');
      expect(copyBtn.textContent).toContain('Setup link copied');
    } finally {
      await React.act(async () => { root.unmount(); });
      hostEl.remove();
      Object.defineProperty(navigator, 'clipboard', { value: origClipboard, configurable: true });
    }
  });
});
