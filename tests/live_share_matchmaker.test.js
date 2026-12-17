import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import worker, { LiveShareRoom } from '../services/live-share-matchmaker/src/index.js';
import {
  MAX_SIGNAL_BYTES,
  isOriginAllowed,
  isValidRoomCode,
  validateSignalEnvelope
} from '../services/live-share-matchmaker/src/protocol.js';

function createFakeSocket() {
  let attachment = null;
  return {
    sent: [],
    closed: null,
    send(data) { this.sent.push(JSON.parse(String(data))); },
    close(code = 1000, reason = '') { this.closed = { code, reason }; },
    serializeAttachment(obj) { attachment = structuredClone(obj); },
    deserializeAttachment() { return attachment ? structuredClone(attachment) : null; }
  };
}

function createFakeDoCtx() {
  const sockets = [];
  const storageSpy = {
    put: vi.fn(() => { throw new Error('FORBIDDEN: Matchmaker must NEVER write to storage'); }),
    get: vi.fn(() => { throw new Error('FORBIDDEN: Matchmaker must NEVER read storage'); }),
    delete: vi.fn(() => { throw new Error('FORBIDDEN: Matchmaker must NEVER touch storage'); }),
    list: vi.fn(() => { throw new Error('FORBIDDEN: Matchmaker must NEVER touch storage'); }),
    setAlarm: vi.fn()
  };
  return {
    storage: storageSpy,
    acceptWebSocket(ws, tags = []) {
      sockets.push({ ws, tags: [...tags] });
    },
    getWebSockets(tag) {
      return sockets
        .filter(entry => !entry.ws.closed && (!tag || entry.tags.includes(tag)))
        .map(entry => entry.ws);
    },
    _all() { return sockets; }
  };
}

describe('Live Share Matchmaker — strict signaling-only protocol & privacy guards', () => {
  it('accepts valid SDP offer/answer, ICE candidate, bye, and ping envelopes', () => {
    expect(validateSignalEnvelope(JSON.stringify({ type: 'ping' })).ok).toBe(true);
    expect(validateSignalEnvelope(JSON.stringify({ type: 'offer', to: 'p_1234abcd', sdp: 'v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\n' })).ok).toBe(true);
    expect(validateSignalEnvelope(JSON.stringify({ type: 'answer', to: 'teacher', sdp: 'v=0\r\ns=-\r\n' })).ok).toBe(true);
    expect(validateSignalEnvelope(JSON.stringify({ type: 'candidate', to: 'p_1234abcd', candidate: 'candidate:1 1 UDP 2122252543 192.168.1.5 5000 typ host', sdpMid: '0', sdpMLineIndex: 0 })).ok).toBe(true);
    expect(validateSignalEnvelope(JSON.stringify({ type: 'bye', reason: 'session_ended' })).ok).toBe(true);
  });

  it('physically rejects student names, codenames, answers, lesson content, and >16 KB payloads', () => {
    expect(validateSignalEnvelope(JSON.stringify({ type: 'offer', sdp: 'v=0\r\n', nickname: 'BlueFox' }))).toEqual({ ok: false, error: 'disallowed_field' });
    expect(validateSignalEnvelope(JSON.stringify({ type: 'offer', sdp: 'v=0\r\n', studentName: 'Maya' }))).toEqual({ ok: false, error: 'disallowed_field' });
    expect(validateSignalEnvelope(JSON.stringify({ type: 'answer', sdp: 'v=0\r\n', answers: { q1: 'A' } }))).toEqual({ ok: false, error: 'disallowed_field' });
    expect(validateSignalEnvelope(JSON.stringify({ type: 'lesson', content: 'Photosynthesis' }))).toEqual({ ok: false, error: 'disallowed_field' });
    expect(validateSignalEnvelope(JSON.stringify({ type: 'chat' }))).toEqual({ ok: false, error: 'disallowed_type' });
    expect(validateSignalEnvelope('x'.repeat(MAX_SIGNAL_BYTES + 1))).toEqual({ ok: false, error: 'payload_too_large' });
    expect(validateSignalEnvelope(new Uint8Array([1, 2, 3]))).toEqual({ ok: false, error: 'binary_not_allowed' });
  });

  it('enforces origin allowlist while supporting Gemini Canvas and Cloudflare Pages previews', () => {
    const allowed = 'https://alloflow.dev,http://localhost:3000';
    expect(isOriginAllowed('https://alloflow.dev', allowed, true)).toBe(true);
    expect(isOriginAllowed('http://localhost:3000', allowed, true)).toBe(true);
    expect(isOriginAllowed('https://abc123.googleusercontent.com', allowed, true)).toBe(true);
    expect(isOriginAllowed('https://staging.alloflow-cdn.pages.dev', allowed, true)).toBe(true);
    expect(isOriginAllowed('https://evil.example.com', allowed, true)).toBe(false);
    expect(isOriginAllowed('https://abc123.googleusercontent.com', allowed, false)).toBe(false);
  });

  it('keeps observability disabled and makes zero ctx.storage calls in source', () => {
    const wrangler = readFileSync('services/live-share-matchmaker/wrangler.jsonc', 'utf8');
    const src = readFileSync('services/live-share-matchmaker/src/index.js', 'utf8');
    const codeOnly = src.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(wrangler).toContain('"enabled": false');
    expect(codeOnly).not.toMatch(/\.storage\b/);
    expect(codeOnly).not.toMatch(/console\.(log|info|debug|warn|error)/);
  });
});

describe('LiveShareRoom Durable Object — zero-storage room lifecycle & star signaling', () => {
  const origWebSocketPair = globalThis.WebSocketPair;
  const origResponse = globalThis.Response;
  let createdPairs;

  beforeEach(() => {
    createdPairs = [];
    globalThis.WebSocketPair = function FakeWebSocketPair() {
      const client = createFakeSocket();
      const server = createFakeSocket();
      createdPairs.push({ client, server });
      return { 0: client, 1: server };
    };
    // Node's native Response rejects status 101; wrap for DO unit tests only.
    globalThis.Response = class MockWorkerResponse {
      constructor(body, init = {}) {
        this.body = body;
        this.status = init.status ?? 200;
        this.headers = new Headers(init.headers || {});
        this.webSocket = init.webSocket || null;
      }
      async json() { return JSON.parse(this.body); }
    };
  });

  afterEach(() => {
    globalThis.WebSocketPair = origWebSocketPair;
    globalThis.Response = origResponse;
    vi.useRealTimers();
  });

  it('connects teacher + student with valid secret, relays SDP/ICE star-only, rejects wrong secret & PII, and tears down on teacher end', async () => {
    const ctx = createFakeDoCtx();
    const room = new LiveShareRoom(ctx, { MAX_ROOM_TTL_MS: '21600000', MAX_PEERS_PER_ROOM: '60' });
    const secret = 'AbCdEfGhIjKlMnOpQrSt1234';

    // 1. Student cannot join before teacher opens room
    const earlyRes = await room.fetch(new Request(`https://match.test/ws?room=ABC23&role=student&secret=${secret}`, { headers: { Upgrade: 'websocket' } }));
    expect(earlyRes.status).toBe(404);

    // 2. Teacher opens room
    const tRes = await room.fetch(new Request(`https://match.test/ws?room=ABC23&role=teacher&secret=${secret}`, { headers: { Upgrade: 'websocket' } }));
    expect(tRes.status).toBe(101);
    const teacherServer = createdPairs[0].server;
    expect(teacherServer.sent[0].type).toBe('welcome');
    expect(teacherServer.sent[0].role).toBe('teacher');
    const hostToken = teacherServer.sent[0].hostToken;
    expect(hostToken).toBeTruthy();

    // 3. Stranger with wrong secret is rejected (403)
    const badRes = await room.fetch(new Request('https://match.test/ws?room=ABC23&role=student&secret=WrongSecretValue12345678', { headers: { Upgrade: 'websocket' } }));
    expect(badRes.status).toBe(403);

    // 4. Legitimate student joins with QR secret
    const sRes = await room.fetch(new Request(`https://match.test/ws?room=ABC23&role=student&secret=${secret}`, { headers: { Upgrade: 'websocket' } }));
    expect(sRes.status).toBe(101);
    const studentServer = createdPairs[1].server;
    const studentPeerId = studentServer.sent[0].peerId;
    expect(studentPeerId).toMatch(/^p_[a-f0-9]{16}$/);
    expect(teacherServer.sent[1]).toEqual({ type: 'peer-joined', peerId: studentPeerId });

    // 5. Teacher sends SDP offer -> forwarded only to that student
    await room.webSocketMessage(teacherServer, JSON.stringify({ type: 'offer', to: studentPeerId, sdp: 'v=0\r\no=teacher 1 1 IN IP4 0.0.0.0\r\n' }));
    expect(studentServer.sent[1]).toEqual({ type: 'offer', from: 'teacher', sdp: 'v=0\r\no=teacher 1 1 IN IP4 0.0.0.0\r\n' });

    // 6. Student tries to slip nickname in answer -> blocked, never forwarded to teacher
    const teacherCountBefore = teacherServer.sent.length;
    await room.webSocketMessage(studentServer, JSON.stringify({ type: 'answer', sdp: 'v=0\r\n', nickname: 'RealName' }));
    expect(teacherServer.sent.length).toBe(teacherCountBefore);
    expect(studentServer.sent[studentServer.sent.length - 1]).toEqual({ type: 'error', code: 'disallowed_field' });

    // 7. Student sends clean SDP answer -> forwarded only to teacher (with opaque peerId, zero PII)
    await room.webSocketMessage(studentServer, JSON.stringify({ type: 'answer', sdp: 'v=0\r\no=student 1 1 IN IP4 0.0.0.0\r\n' }));
    expect(teacherServer.sent[teacherServer.sent.length - 1]).toEqual({ type: 'answer', from: studentPeerId, sdp: 'v=0\r\no=student 1 1 IN IP4 0.0.0.0\r\n' });

    // 8. Teacher ends session -> closes all student sockets cleanly
    await room.webSocketMessage(teacherServer, JSON.stringify({ type: 'bye', reason: 'class_over' }));
    expect(studentServer.closed).toEqual({ code: 1000, reason: 'class_over' });
    expect(teacherServer.closed).toEqual({ code: 1000, reason: 'class_over' });

    // 9. Zero storage calls ever occurred
    expect(ctx.storage.put).not.toHaveBeenCalled();
    expect(ctx.storage.get).not.toHaveBeenCalled();
  });

  it('hard-expires rooms after 6 hours and enforces Worker health endpoint', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T14:00:00Z'));

    const health = await worker.fetch(new Request('https://match.test/health'), {});
    expect(health.status).toBe(200);
    const body = await health.json();
    expect(body).toMatchObject({ ok: true, storage: 'none', logging: false });

    const ctx = createFakeDoCtx();
    const room = new LiveShareRoom(ctx, { MAX_ROOM_TTL_MS: String(6 * 60 * 60 * 1000) });
    const secret = 'AbCdEfGhIjKlMnOpQrSt1234';
    await room.fetch(new Request(`https://match.test/ws?room=XYZ78&role=teacher&secret=${secret}`, { headers: { Upgrade: 'websocket' } }));

    // Advance 6 hours + 1 second -> student join fails with 404 and teacher is torn down
    vi.advanceTimersByTime(6 * 60 * 60 * 1000 + 1000);
    const expiredJoin = await room.fetch(new Request(`https://match.test/ws?room=XYZ78&role=student&secret=${secret}`, { headers: { Upgrade: 'websocket' } }));
    expect(expiredJoin.status).toBe(404);
    expect(createdPairs[0].server.closed).toEqual({ code: 1000, reason: 'room_expired' });
  });

  it('allows Gemini Canvas *.scf.usercontent.goog origins and supports zero-storage HTTPS signaling interop', async () => {
    const allowed = 'https://alloflow.dev';
    const canvasOrigin = 'https://3frm363gcjzqkzkm224hjoyz0ecefvua0a74mwnz7hd8z6ktuo-h1033611866.scf.usercontent.goog';
    expect(isOriginAllowed(canvasOrigin, allowed, true)).toBe(true);
    expect(isOriginAllowed(canvasOrigin, allowed, false)).toBe(false);

    // Health endpoint advertises both transports and echoes Canvas CORS origin
    const health = await worker.fetch(new Request('https://match.test/health', { headers: { Origin: canvasOrigin } }), {
      ALLOWED_ORIGINS: allowed,
      ALLOW_CANVAS_ORIGINS: 'true'
    });
    expect(health.status).toBe(200);
    expect(health.headers.get('access-control-allow-origin')).toBe(canvasOrigin);
    const healthBody = await health.json();
    expect(healthBody.transports).toEqual(['ws', 'http']);

    // Preflight OPTIONS for POST /signal/send succeeds for Canvas origin
    const preflight = await worker.fetch(new Request('https://match.test/signal/send', {
      method: 'OPTIONS',
      headers: { Origin: canvasOrigin }
    }), { ALLOWED_ORIGINS: allowed, ALLOW_CANVAS_ORIGINS: 'true' });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('access-control-allow-origin')).toBe(canvasOrigin);

    const ctx = createFakeDoCtx();
    const room = new LiveShareRoom(ctx, { MAX_PEERS_PER_ROOM: '10' });
    const secret = 'CanvasHttpSecretToken1234';

    // 1. Teacher opens room via HTTPS /signal/open (no WebSocket allowed in Canvas!)
    const openResp = await room.fetch(new Request(
      `https://match.test/signal/open?room=CNV42&role=teacher&secret=${secret}`,
      { method: 'POST', headers: { Origin: canvasOrigin } }
    ));
    expect(openResp.status).toBe(200);
    const welcome = await openResp.json();
    expect(welcome.type).toBe('welcome');
    expect(welcome.role).toBe('teacher');
    expect(welcome.hostToken).toMatch(/^[0-9a-f]{24,}$/);

    // 2. Student connects via regular WebSocket -> teacher's HTTP poll receives peer-joined!
    const wsStudentResp = await room.fetch(new Request(
      `https://match.test/ws?room=CNV42&role=student&secret=${secret}`,
      { headers: { Upgrade: 'websocket' } }
    ));
    expect(wsStudentResp.status).toBe(101);
    const studentServer = createdPairs[0].server;
    const studentId = studentServer.sent[0].peerId;

    const teacherPoll1 = await room.fetch(new Request(
      `https://match.test/signal/poll?room=CNV42&role=teacher&secret=${secret}&hostToken=${welcome.hostToken}&waitMs=0`
    ));
    const pollBody1 = await teacherPoll1.json();
    expect(pollBody1.messages).toEqual([{ type: 'peer-joined', peerId: studentId }]);

    // 3. Teacher sends WebRTC offer via HTTPS /signal/send -> arrives on student WebSocket
    const offerResp = await room.fetch(new Request(
      `https://match.test/signal/send?room=CNV42&role=teacher&secret=${secret}&hostToken=${welcome.hostToken}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'offer', to: studentId, sdp: 'v=0\r\ns=canvas-offer\r\n' })
      }
    ));
    expect(offerResp.status).toBe(200);
    expect(studentServer.sent[1]).toEqual({ type: 'offer', from: 'teacher', sdp: 'v=0\r\ns=canvas-offer\r\n' });

    // 4. Student sends answer over WebSocket -> teacher receives via HTTP /signal/poll
    await room.webSocketMessage(studentServer, JSON.stringify({ type: 'answer', to: 'teacher', sdp: 'v=0\r\ns=ws-answer\r\n' }));
    const teacherPoll2 = await room.fetch(new Request(
      `https://match.test/signal/poll?room=CNV42&role=teacher&secret=${secret}&hostToken=${welcome.hostToken}&waitMs=0`
    ));
    expect((await teacherPoll2.json()).messages).toEqual([
      { type: 'answer', from: studentId, sdp: 'v=0\r\ns=ws-answer\r\n' }
    ]);

    // 5. Second student joins via HTTPS fallback too & PII on /signal/send is physically rejected (400)
    const httpStuOpen = await room.fetch(new Request(
      `https://match.test/signal/open?room=CNV42&role=student&secret=${secret}`,
      { method: 'POST' }
    ));
    expect(httpStuOpen.status).toBe(200);
    const httpStuWelcome = await httpStuOpen.json();
    expect(httpStuWelcome.peerId).toMatch(/^p_/);

    const badPii = await room.fetch(new Request(
      `https://match.test/signal/send?room=CNV42&role=student&secret=${secret}&peerId=${httpStuWelcome.peerId}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'answer', sdp: 'v=0\r\n', studentName: 'Maya' })
      }
    ));
    expect(badPii.status).toBe(400);

    // 6. Teacher ends room via HTTP bye -> closes both WS & HTTP students cleanly, zero storage used
    const byeResp = await room.fetch(new Request(
      `https://match.test/signal/send?room=CNV42&role=teacher&secret=${secret}&hostToken=${welcome.hostToken}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'bye', reason: 'session_ended' })
      }
    ));
    expect(byeResp.status).toBe(200);
    expect(studentServer.closed).toEqual({ code: 1000, reason: 'session_ended' });
    const httpStuPoll = await room.fetch(new Request(
      `https://match.test/signal/poll?room=CNV42&role=student&secret=${secret}&peerId=${httpStuWelcome.peerId}&waitMs=0`
    ));
    expect(httpStuPoll.status).toBe(200);
    const closedBody = await httpStuPoll.json();
    expect(closedBody.closed).toBe(true);
    expect(closedBody.messages[0]?.type).toBe('bye');
    expect(ctx.storage.put).not.toHaveBeenCalled();
    expect(ctx.storage.get).not.toHaveBeenCalled();
  });

  it('supports v2 sealed E2EE envelopes, opaque room buckets, and zero-query-string POST HTTP signaling', async () => {
    const sealedOk = validateSignalEnvelope(JSON.stringify({
      type: 'sealed',
      v: 1,
      to: 'p_abcdef12',
      iv: 'MTIzNDU2Nzg5MDEy',
      ct: 'YWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXo='
    }));
    expect(sealedOk.ok).toBe(true);
    expect(sealedOk.value.type).toBe('sealed');

    expect(validateSignalEnvelope(JSON.stringify({ type: 'sealed', iv: 'bad!iv', ct: 'YWJjZGVmZ2hpamtsbW5vcA==' })).ok).toBe(false);
    expect(isValidRoomCode('b_AbCdEfGhIjKlMnOpQrStUvWxYz01')).toBe(true);

    const ctx = createFakeDoCtx();
    const room = new LiveShareRoom(ctx, { MAX_PEERS_PER_ROOM: '10' });
    const secret = 'PostBodyOnlySecretToken9876';

    // Open teacher session with ZERO query parameters in the URL!
    const openResp = await room.fetch(new Request('https://signal.alloflow.dev/signal/open', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ room: 'PST99', role: 'teacher', secret })
    }));
    expect(openResp.status).toBe(200);
    const welcome = await openResp.json();
    expect(welcome.sealedSupported).toBe(true);

    // Open student session with ZERO query parameters in the URL!
    const stuOpen = await room.fetch(new Request('https://signal.alloflow.dev/signal/open', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ room: 'PST99', role: 'student', secret })
    }));
    expect(stuOpen.status).toBe(200);
    const stuWelcome = await stuOpen.json();
    expect(stuWelcome.sealedSupported).toBe(true);

    // Send sealed E2EE envelope via queryless POST /signal/send and receive via queryless POST /signal/poll!
    const sendResp = await room.fetch(new Request('https://signal.alloflow.dev/signal/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        room: 'PST99',
        role: 'teacher',
        secret,
        hostToken: welcome.hostToken,
        envelope: { type: 'sealed', v: 1, to: stuWelcome.peerId, iv: 'MTIzNDU2Nzg5MDEy', ct: 'YWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXo=' }
      })
    }));
    expect(sendResp.status).toBe(200);

    const pollResp = await room.fetch(new Request('https://signal.alloflow.dev/signal/poll', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ room: 'PST99', role: 'student', secret, peerId: stuWelcome.peerId, waitMs: 0 })
    }));
    expect(pollResp.status).toBe(200);
    const polled = await pollResp.json();
    expect(polled.messages).toEqual([{
      type: 'sealed',
      v: 1,
      from: 'teacher',
      iv: 'MTIzNDU2Nzg5MDEy',
      ct: 'YWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXo='
    }]);
    expect(ctx.storage.put).not.toHaveBeenCalled();
  });

  it('gives the teacher slot of a key-bound room only to the holder of the teacher key, even after the slot lapses', async () => {
    const b64u = (bytes) => Buffer.from(bytes).toString('base64url');
    const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const rawKey = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
    const keyHash = b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', rawKey))).slice(0, 22);
    const boundRoom = 'b_' + 'AbCdEfGhIjKlMnOpQrStUv' + keyHash;
    expect(isValidRoomCode(boundRoom)).toBe(true);
    const proofFor = async (privateKey, roomName, at) => ({
      tk: b64u(rawKey),
      tts: String(at),
      tsig: b64u(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privateKey,
        new TextEncoder().encode('alloflow-ls-relay-teacher-v1|' + roomName + '|' + at))))
    });
    const secret = 'KeyBoundRoomJoinTokenHash123';
    let now = 1_800_000_000_000;
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const room = new LiveShareRoom(createFakeDoCtx(), {});
    const open = (body, query = '') => room.fetch(new Request('https://match.test/signal/open' + query, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
    }));

    // A join-token holder cannot open the teacher slot without the key.
    expect((await open({ room: boundRoom, role: 'teacher', secret })).status).toBe(403);
    // Nor by pointing the body at a legacy-format room while the URL routes to the bound one.
    expect((await open({ room: 'ABCDE', role: 'teacher', secret }, '?room=' + boundRoom)).status).toBe(403);
    // Nor with another key, a proof for another room, or a stale proof.
    const other = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    expect((await open({ room: boundRoom, role: 'teacher', secret, ...(await proofFor(other.privateKey, boundRoom, now)) })).status).toBe(403);
    expect((await open({ room: boundRoom, role: 'teacher', secret, ...(await proofFor(pair.privateKey, 'b_' + 'x'.repeat(22) + keyHash, now)) })).status).toBe(403);
    expect((await open({ room: boundRoom, role: 'teacher', secret, ...(await proofFor(pair.privateKey, boundRoom, now - 13 * 60 * 60 * 1000)) })).status).toBe(403);

    const first = await open({ room: boundRoom, role: 'teacher', secret, ...(await proofFor(pair.privateKey, boundRoom, now)) });
    expect(first.status).toBe(200);
    const { hostToken } = await first.json();
    expect((await open({ room: boundRoom, role: 'student', secret })).status).toBe(200);

    // After the teacher's HTTP session lapses the slot is still not claimable with the join token alone.
    now += 91_000;
    vi.setSystemTime(now);
    expect((await open({ room: boundRoom, role: 'teacher', secret })).status).toBe(403);
    const back = await open({ room: boundRoom, role: 'teacher', secret, hostToken, ...(await proofFor(pair.privateKey, boundRoom, now)) });
    expect(back.status).toBe(200);

    // The WebSocket path applies the same rule.
    const ws = (query) => room.fetch(new Request('https://match.test/ws?room=' + boundRoom + '&role=teacher&secret=' + secret + query, { headers: { Upgrade: 'websocket' } }));
    now += 91_000;
    vi.setSystemTime(now);
    expect((await ws('')).status).toBe(403);
    const proof = await proofFor(pair.privateKey, boundRoom, now);
    expect((await ws('&tk=' + proof.tk + '&tts=' + proof.tts + '&tsig=' + proof.tsig)).status).toBe(101);

    // Legacy-format rooms keep working without a proof.
    const legacy = new LiveShareRoom(createFakeDoCtx(), {});
    expect((await legacy.fetch(new Request('https://match.test/signal/open', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ room: 'b_AbCdEfGhIjKlMnOpQrStUvWxYz012345', role: 'teacher', secret })
    }))).status).toBe(200);
  });

  it('emits strict API security headers and rejects >24 KB POST bodies with 413 payload_too_large', async () => {
    const health = await worker.fetch(new Request('https://match.test/health'), {});
    expect(health.status).toBe(200);
    expect(health.headers.get('content-security-policy')).toBe("default-src 'none'; frame-ancestors 'none'");
    expect(health.headers.get('referrer-policy')).toBe('no-referrer');
    expect(health.headers.get('x-frame-options')).toBe('DENY');
    expect(health.headers.get('strict-transport-security')).toContain('max-age=31536000');
    expect(health.headers.get('x-content-type-options')).toBe('nosniff');
    expect(health.headers.get('cache-control')).toBe('no-store');

    const preflight = await worker.fetch(new Request('https://match.test/signal/send', {
      method: 'OPTIONS',
      headers: { Origin: 'https://alloflow.dev' }
    }), { ALLOWED_ORIGINS: 'https://alloflow.dev' });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('x-frame-options')).toBe('DENY');
    expect(preflight.headers.get('strict-transport-security')).toContain('max-age=31536000');

    // Top-level Worker rejects oversized queryless POST BEFORE invoking the Durable Object binding
    const idFromName = vi.fn();
    const hugeBody = JSON.stringify({ room: 'BIG99', role: 'teacher', secret: 'ValidSecretToken1234567890', pad: 'x'.repeat(26000) });
    const worker413 = await worker.fetch(new Request('https://match.test/signal/open', {
      method: 'POST',
      headers: { 'content-type': 'application/json', Origin: 'https://alloflow.dev' },
      body: hugeBody
    }), {
      ALLOWED_ORIGINS: 'https://alloflow.dev',
      LIVE_SHARE_ROOMS: { idFromName, get: vi.fn() }
    });
    expect(worker413.status).toBe(413);
    expect(await worker413.json()).toEqual({ error: 'payload_too_large' });
    expect(idFromName).not.toHaveBeenCalled();

    // Direct Durable Object handler also enforces 413 on oversized query-routed POSTs
    const ctx = createFakeDoCtx();
    const room = new LiveShareRoom(ctx, {});
    const do413 = await room.fetch(new Request('https://match.test/signal/send?room=BIG99&role=teacher&secret=ValidSecretToken1234567890', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: hugeBody
    }));
    expect(do413.status).toBe(413);
    expect(await do413.json()).toEqual({ error: 'payload_too_large' });
  });
});
