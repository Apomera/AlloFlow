import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import worker, { LiveShareRoom } from '../services/live-share-matchmaker/src/index.js';
import {
  MAX_SIGNAL_BYTES,
  isOriginAllowed,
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
});
