// AlloFlow Live Class Share — Zero-Storage WebRTC Handshake Worker + Durable Object
//
// Privacy & FERPA design invariants:
// 1. ZERO persistent storage: ctx.storage is NEVER called anywhere in this Worker.
//    Ephemeral socket metadata lives only on active WebSockets via serializeAttachment()
//    and disappears the moment sockets close.
// 2. ZERO content or student PII: validateSignalEnvelope() physically rejects anything
//    other than WebRTC offer/answer/candidate/bye/ping envelopes under 16 KB.
// 3. ZERO request logging / analytics: no console.log of IPs, room codes, or messages;
//    observability is disabled in wrangler.jsonc.
// 4. Strict star topology: students can signal ONLY the teacher (never each other).
// 5. Random join secret + 6-hour hard expiry + immediate teardown when teacher ends class.

import {
  DEFAULT_MAX_PEERS_PER_ROOM,
  DEFAULT_MAX_ROOM_TTL_MS,
  constantTimeEqual,
  isOriginAllowed,
  isValidRoomCode,
  isValidSecret,
  randomHex,
  validateSignalEnvelope
} from './protocol.js';

const SECURITY_HEADERS = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
  'strict-transport-security': 'max-age=31536000; includeSubDomains'
};

const HTTP_MAX_BODY_BYTES = 24_576;

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...SECURITY_HEADERS,
      ...extraHeaders
    }
  });
}

async function readBoundedText(request, maxBytes = HTTP_MAX_BODY_BYTES) {
  const rawLen = request.headers && typeof request.headers.get === 'function'
    ? request.headers.get('content-length')
    : null;
  if (rawLen !== null && rawLen !== '') {
    const parsedLen = Number(rawLen);
    if (Number.isFinite(parsedLen) && parsedLen > maxBytes) {
      return { ok: false, tooLarge: true, text: '' };
    }
  }
  try {
    if (request.body && typeof request.body.getReader === 'function') {
      const reader = request.body.getReader();
      const chunks = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const bytes = value instanceof Uint8Array ? value : new Uint8Array(value);
        total += bytes.byteLength;
        if (total > maxBytes) {
          try { await reader.cancel(); } catch (_) {}
          return { ok: false, tooLarge: true, text: '' };
        }
        chunks.push(bytes);
      }
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const c of chunks) {
        merged.set(c, offset);
        offset += c.byteLength;
      }
      return { ok: true, tooLarge: false, text: new TextDecoder().decode(merged) };
    }
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > maxBytes) {
      return { ok: false, tooLarge: true, text: '' };
    }
    return { ok: true, tooLarge: false, text };
  } catch (_) {
    return { ok: true, tooLarge: false, text: '' };
  }
}

function safeSend(ws, obj) {
  try {
    ws.send(JSON.stringify(obj));
    return true;
  } catch (_) {
    return false;
  }
}

function safeClose(ws, code = 1000, reason = 'closed') {
  try {
    ws.close(code, String(reason).slice(0, 120));
  } catch (_) {}
}

const HTTP_IDLE_TIMEOUT_MS = 90_000;
const HTTP_MAX_QUEUE = 128;
const HTTP_MAX_WAIT_MS = 25_000;

export class LiveShareRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env || {};
    // Pure in-memory sliding-window join rate limiter + optional HTTP long-poll fallback
    // sessions for hosts that block WebSockets (e.g., Gemini Canvas sandbox or strict firewalls).
    // Nothing here is ever persisted.
    this._recentJoins = [];
    this._httpTeacher = null;
    this._httpStudents = new Map();
  }

  _maxTtlMs() {
    const n = Number(this.env.MAX_ROOM_TTL_MS);
    return Number.isFinite(n) && n >= 60_000 && n <= DEFAULT_MAX_ROOM_TTL_MS
      ? n
      : DEFAULT_MAX_ROOM_TTL_MS;
  }

  _maxPeers() {
    const n = Number(this.env.MAX_PEERS_PER_ROOM);
    return Number.isFinite(n) && n >= 1 && n <= 120
      ? Math.floor(n)
      : DEFAULT_MAX_PEERS_PER_ROOM;
  }

  _getTeacherSocket() {
    const list = this.ctx.getWebSockets('teacher');
    return list.length ? list[list.length - 1] : null;
  }

  _getStudentSockets() {
    return this.ctx.getWebSockets('student');
  }

  _readAttachment(ws) {
    try {
      return ws && typeof ws.deserializeAttachment === 'function'
        ? ws.deserializeAttachment()
        : null;
    } catch (_) {
      return null;
    }
  }

  _wakeHttpSession(session) {
    if (!session || !Array.isArray(session.waiters) || !session.waiters.length) return;
    const waiters = session.waiters.splice(0, session.waiters.length);
    for (const resolve of waiters) {
      try { resolve(); } catch (_) {}
    }
  }

  _pushHttp(session, obj) {
    if (!session) return false;
    if (session.queue.length >= HTTP_MAX_QUEUE) session.queue.shift();
    session.queue.push(obj);
    this._wakeHttpSession(session);
    return true;
  }

  _pruneIdleHttpSessions(now = Date.now()) {
    if (this._httpTeacher && now - this._httpTeacher.lastSeen > HTTP_IDLE_TIMEOUT_MS) {
      const dead = this._httpTeacher;
      this._httpTeacher = null;
      dead.closed = true;
      this._wakeHttpSession(dead);
      if (!this._getTeacherSocket()) {
        this._teardownRoom('teacher_closed');
        return;
      }
    }
    for (const [peerId, session] of this._httpStudents.entries()) {
      if (now - session.lastSeen > HTTP_IDLE_TIMEOUT_MS) {
        this._httpStudents.delete(peerId);
        session.closed = true;
        this._wakeHttpSession(session);
        this._deliverToTeacher({ type: 'peer-left', peerId });
      }
    }
  }

  _getActiveTeacher(now = Date.now()) {
    const ws = this._getTeacherSocket();
    if (ws) {
      const att = this._readAttachment(ws);
      if (att && typeof att.expiresAt === 'number' && now <= att.expiresAt) {
        return { kind: 'ws', ws, att };
      }
    }
    if (this._httpTeacher && !this._httpTeacher.closed) {
      if (now <= this._httpTeacher.expiresAt && now - this._httpTeacher.lastSeen <= HTTP_IDLE_TIMEOUT_MS) {
        return { kind: 'http', session: this._httpTeacher, att: this._httpTeacher };
      }
    }
    return null;
  }

  _deliverToTeacher(obj) {
    const ws = this._getTeacherSocket();
    if (ws) return safeSend(ws, obj);
    if (this._httpTeacher && !this._httpTeacher.closed) {
      return this._pushHttp(this._httpTeacher, obj);
    }
    return false;
  }

  _deliverToStudent(peerId, obj, closeReason = '') {
    let delivered = false;
    const targets = this.ctx.getWebSockets(peerId);
    for (const targetWs of targets) {
      if (safeSend(targetWs, obj)) delivered = true;
      if (closeReason) safeClose(targetWs, 1000, closeReason);
    }
    const httpStudent = this._httpStudents.get(peerId);
    if (httpStudent && !httpStudent.closed) {
      if (this._pushHttp(httpStudent, obj)) delivered = true;
      if (closeReason) {
        httpStudent.closed = true;
        this._wakeHttpSession(httpStudent);
        this._httpStudents.delete(peerId);
      }
    }
    return delivered;
  }

  _allStudentPeerIds() {
    const ids = new Set();
    for (const studentWs of this._getStudentSockets()) {
      const sAtt = this._readAttachment(studentWs);
      if (sAtt && sAtt.peerId) ids.add(sAtt.peerId);
    }
    for (const peerId of this._httpStudents.keys()) {
      ids.add(peerId);
    }
    return Array.from(ids);
  }

  _teardownRoom(reason = 'session_ended') {
    for (const studentWs of this._getStudentSockets()) {
      safeSend(studentWs, { type: 'bye', from: 'teacher', reason });
      safeClose(studentWs, 1000, reason);
    }
    for (const teacherWs of this.ctx.getWebSockets('teacher')) {
      safeClose(teacherWs, 1000, reason);
    }
    for (const [peerId, session] of this._httpStudents.entries()) {
      this._pushHttp(session, { type: 'bye', from: 'teacher', reason });
      session.closed = true;
      this._wakeHttpSession(session);
      this._httpStudents.delete(peerId);
    }
    if (this._httpTeacher) {
      const t = this._httpTeacher;
      this._httpTeacher = null;
      this._pushHttp(t, { type: 'bye', from: 'teacher', reason });
      t.closed = true;
      this._wakeHttpSession(t);
    }
    this._recentJoins = [];
  }

  _checkExpiry(now = Date.now()) {
    this._pruneIdleHttpSessions(now);
    const active = this._getActiveTeacher(now);
    if (!active) {
      if (this._getTeacherSocket() || this._httpTeacher) {
        this._teardownRoom('room_expired');
      }
      return true;
    }
    return false;
  }

  _allowJoinRate(now = Date.now()) {
    const cutoff = now - 60_000;
    this._recentJoins = this._recentJoins.filter(ts => ts > cutoff);
    if (this._recentJoins.length >= 120) return false;
    this._recentJoins.push(now);
    return true;
  }

  async _handleHttpSignal(request, url) {
    const pathname = url.pathname;
    let bodyObj = null;
    let rawBody = '';
    if (request.method === 'POST') {
      const bodyRes = await readBoundedText(request, HTTP_MAX_BODY_BYTES);
      if (bodyRes.tooLarge) {
        return jsonResponse({ error: 'payload_too_large' }, 413);
      }
      rawBody = bodyRes.text;
      try {
        if (rawBody && rawBody.trim().startsWith('{')) {
          const parsed = JSON.parse(rawBody, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            bodyObj = parsed;
          }
        }
      } catch (_) {}
    }
    const getParam = (key) => {
      if (bodyObj && typeof bodyObj[key] === 'string' && bodyObj[key]) return bodyObj[key];
      return url.searchParams.get(key) || '';
    };
    const role = getParam('role');
    const secret = getParam('secret');
    const hostToken = getParam('hostToken');
    const peerIdParam = getParam('peerId');
    const now = Date.now();

    if (!isValidSecret(secret)) {
      return jsonResponse({ error: 'invalid_secret' }, 400);
    }
    if (role !== 'teacher' && role !== 'student') {
      return jsonResponse({ error: 'invalid_role' }, 400);
    }

    this._pruneIdleHttpSessions(now);

    if (pathname === '/signal/open') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'method_not_allowed' }, 405);
      }
      if (role === 'teacher') {
        const existing = this._getActiveTeacher(now);
        let createdAt = now;
        let expiresAt = now + this._maxTtlMs();
        let activeHostToken = isValidSecret(hostToken) ? hostToken : randomHex(16);

        if (existing) {
          const sameSecret = constantTimeEqual(secret, existing.att.secret || '');
          const sameHost = Boolean(hostToken) && constantTimeEqual(hostToken, existing.att.hostToken || '');
          if (!sameSecret || !sameHost) {
            return jsonResponse({ error: 'room_in_use' }, 403);
          }
          createdAt = existing.att.createdAt || now;
          expiresAt = existing.att.expiresAt;
          activeHostToken = existing.att.hostToken;
          if (existing.kind === 'ws') {
            safeClose(existing.ws, 1000, 'replaced_by_reconnect');
          } else if (existing.kind === 'http') {
            existing.session.closed = true;
            this._wakeHttpSession(existing.session);
          }
        } else if (this._getTeacherSocket() || this._httpTeacher) {
          this._teardownRoom('room_expired');
        }

        const session = {
          role: 'teacher',
          peerId: 'teacher',
          secret,
          hostToken: activeHostToken,
          createdAt,
          expiresAt,
          lastSeen: now,
          closed: false,
          queue: [],
          waiters: []
        };
        this._httpTeacher = session;

        // Notify any already-connected students on teacher reconnect.
        for (const existingPeerId of this._allStudentPeerIds()) {
          this._pushHttp(session, { type: 'peer-joined', peerId: existingPeerId });
          this._deliverToStudent(existingPeerId, { type: 'teacher-ready' });
        }

        return jsonResponse({
          type: 'welcome',
          role: 'teacher',
          peerId: 'teacher',
          hostToken: activeHostToken,
          expiresAt,
          sealedSupported: true
        }, 200);
      }

      // Student HTTP open
      if (this._checkExpiry(now)) {
        return jsonResponse({ error: 'room_not_found' }, 404);
      }
      const teacher = this._getActiveTeacher(now);
      if (!teacher) {
        return jsonResponse({ error: 'room_not_found' }, 404);
      }
      if (!constantTimeEqual(secret, teacher.att.secret || '')) {
        return jsonResponse({ error: 'forbidden' }, 403);
      }
      if (!this._allowJoinRate(now)) {
        return jsonResponse({ error: 'rate_limited' }, 429);
      }
      if (this._allStudentPeerIds().length >= this._maxPeers()) {
        return jsonResponse({ error: 'room_full' }, 429);
      }

      const peerId = `p_${randomHex(8)}`;
      this._httpStudents.set(peerId, {
        role: 'student',
        peerId,
        joinedAt: now,
        lastSeen: now,
        closed: false,
        queue: [],
        waiters: []
      });
      this._deliverToTeacher({ type: 'peer-joined', peerId });
      return jsonResponse({
        type: 'welcome',
        role: 'student',
        peerId,
        expiresAt: teacher.att.expiresAt,
        sealedSupported: true
      }, 200);
    }

    // Authenticate existing HTTP session for /signal/poll and /signal/send
    let session = null;
    if (role === 'teacher') {
      if (!this._httpTeacher || this._httpTeacher.closed) {
        return jsonResponse({ error: 'room_not_found' }, 404);
      }
      if (!constantTimeEqual(secret, this._httpTeacher.secret || '') ||
          !hostToken || !constantTimeEqual(hostToken, this._httpTeacher.hostToken || '')) {
        return jsonResponse({ error: 'forbidden' }, 403);
      }
      if (now > this._httpTeacher.expiresAt) {
        this._teardownRoom('room_expired');
        return jsonResponse({ error: 'room_expired' }, 410);
      }
      session = this._httpTeacher;
      session.lastSeen = now;
    } else {
      const teacher = this._getActiveTeacher(now);
      if (!teacher) {
        return jsonResponse({
          messages: [{ type: 'bye', from: 'teacher', reason: 'teacher_offline' }],
          closed: true
        }, 200);
      }
      if (!constantTimeEqual(secret, teacher.att.secret || '')) {
        return jsonResponse({ error: 'forbidden' }, 403);
      }
      session = this._httpStudents.get(peerIdParam) || null;
      if (!session) {
        return jsonResponse({
          messages: [{ type: 'bye', from: 'teacher', reason: 'session_ended' }],
          closed: true
        }, 200);
      }
      session.lastSeen = now;
    }

    if (pathname === '/signal/poll') {
      if (request.method !== 'GET' && request.method !== 'POST') {
        return jsonResponse({ error: 'method_not_allowed' }, 405);
      }
      if (session.queue.length > 0 || session.closed) {
        const messages = session.queue.splice(0, session.queue.length);
        return jsonResponse({ messages, closed: Boolean(session.closed) }, 200);
      }
      const reqWait = Number((bodyObj && bodyObj.waitMs !== undefined) ? bodyObj.waitMs : url.searchParams.get('waitMs'));
      const waitMs = Number.isFinite(reqWait)
        ? Math.max(0, Math.min(HTTP_MAX_WAIT_MS, Math.floor(reqWait)))
        : 20_000;
      if (waitMs > 0) {
        await new Promise((resolve) => {
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            const idx = session.waiters.indexOf(finish);
            if (idx >= 0) session.waiters.splice(idx, 1);
            resolve();
          };
          const timer = setTimeout(finish, waitMs);
          session.waiters.push(finish);
        });
      }
      session.lastSeen = Date.now();
      const messages = session.queue.splice(0, session.queue.length);
      return jsonResponse({ messages, closed: Boolean(session.closed) }, 200);
    }

    if (pathname === '/signal/send') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'method_not_allowed' }, 405);
      }
      const raw = (bodyObj && bodyObj.envelope !== undefined)
        ? (typeof bodyObj.envelope === 'string' ? bodyObj.envelope : JSON.stringify(bodyObj.envelope))
        : rawBody;
      const checked = validateSignalEnvelope(raw);
      if (!checked.ok) {
        return jsonResponse({ error: checked.error }, 400);
      }
      const msg = checked.value;
      if (msg.type === 'ping') {
        return jsonResponse({ ok: true, type: 'pong' }, 200);
      }
      if (role === 'teacher') {
        if (msg.type === 'bye' && !msg.to) {
          this._teardownRoom(msg.reason || 'session_ended');
          return jsonResponse({ ok: true }, 200);
        }
        if (!msg.to || msg.to === 'teacher') {
          return jsonResponse({ error: 'missing_target' }, 400);
        }
        const forwarded = { ...msg, from: 'teacher' };
        delete forwarded.to;
        const ok = this._deliverToStudent(msg.to, forwarded, msg.type === 'bye' ? (msg.reason || 'removed_by_teacher') : '');
        if (!ok) {
          this._pushHttp(session, { type: 'peer-left', peerId: msg.to });
        }
        return jsonResponse({ ok: true }, 200);
      }
      // Student -> Teacher only (never student -> student)
      const forwarded = { ...msg, from: session.peerId };
      delete forwarded.to;
      const delivered = this._deliverToTeacher(forwarded);
      if (!delivered) {
        return jsonResponse({ error: 'teacher_offline' }, 404);
      }
      if (msg.type === 'bye') {
        session.closed = true;
        this._wakeHttpSession(session);
        this._httpStudents.delete(session.peerId);
      }
      return jsonResponse({ ok: true }, 200);
    }

    return jsonResponse({ error: 'not_found' }, 404);
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/signal/')) {
      return this._handleHttpSignal(request, url);
    }
    const role = url.searchParams.get('role');
    const secret = url.searchParams.get('secret') || '';
    const hostToken = url.searchParams.get('hostToken') || '';
    const upgradeHeader = request.headers.get('Upgrade') || '';

    if (upgradeHeader.toLowerCase() !== 'websocket') {
      return jsonResponse({ error: 'upgrade_required' }, 426);
    }
    if (!isValidSecret(secret)) {
      return jsonResponse({ error: 'invalid_secret' }, 400);
    }
    if (role !== 'teacher' && role !== 'student') {
      return jsonResponse({ error: 'invalid_role' }, 400);
    }

    const now = Date.now();
    this._pruneIdleHttpSessions(now);

    if (role === 'teacher') {
      const existing = this._getActiveTeacher(now);
      let createdAt = now;
      let expiresAt = now + this._maxTtlMs();
      let activeHostToken = isValidSecret(hostToken) ? hostToken : randomHex(16);

      if (existing) {
        const sameSecret = constantTimeEqual(secret, existing.att.secret || '');
        const sameHost = Boolean(hostToken) && constantTimeEqual(hostToken, existing.att.hostToken || '');
        if (!sameSecret || !sameHost) {
          return jsonResponse({ error: 'room_in_use' }, 403);
        }
        createdAt = existing.att.createdAt || now;
        expiresAt = existing.att.expiresAt;
        activeHostToken = existing.att.hostToken;
        if (existing.kind === 'ws') {
          safeClose(existing.ws, 1000, 'replaced_by_reconnect');
        } else if (existing.kind === 'http') {
          existing.session.closed = true;
          this._wakeHttpSession(existing.session);
          this._httpTeacher = null;
        }
      } else if (this._getTeacherSocket() || this._httpTeacher) {
        this._teardownRoom('room_expired');
      }

      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server, ['teacher']);
      server.serializeAttachment({
        role: 'teacher',
        peerId: 'teacher',
        secret,
        hostToken: activeHostToken,
        createdAt,
        expiresAt
      });

      safeSend(server, {
        type: 'welcome',
        role: 'teacher',
        peerId: 'teacher',
        hostToken: activeHostToken,
        expiresAt,
        sealedSupported: true
      });

      // Inform any already-waiting students (WS or HTTP) on teacher reconnect.
      for (const existingPeerId of this._allStudentPeerIds()) {
        safeSend(server, { type: 'peer-joined', peerId: existingPeerId });
        this._deliverToStudent(existingPeerId, { type: 'teacher-ready' });
      }

      return new Response(null, { status: 101, webSocket: client });
    }

    // Student join path (WebSocket — works with both WS and HTTP teacher!)
    if (this._checkExpiry(now)) {
      return jsonResponse({ error: 'room_not_found' }, 404);
    }
    const teacher = this._getActiveTeacher(now);
    if (!teacher) {
      return jsonResponse({ error: 'room_not_found' }, 404);
    }
    if (!constantTimeEqual(secret, teacher.att.secret || '')) {
      return jsonResponse({ error: 'forbidden' }, 403);
    }
    if (!this._allowJoinRate(now)) {
      return jsonResponse({ error: 'rate_limited' }, 429);
    }
    if (this._allStudentPeerIds().length >= this._maxPeers()) {
      return jsonResponse({ error: 'room_full' }, 429);
    }

    const peerId = `p_${randomHex(8)}`;
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server, ['student', peerId]);
    server.serializeAttachment({
      role: 'student',
      peerId,
      joinedAt: now
    });

    safeSend(server, {
      type: 'welcome',
      role: 'student',
      peerId,
      expiresAt: teacher.att.expiresAt,
      sealedSupported: true
    });
    this._deliverToTeacher({ type: 'peer-joined', peerId });

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    const att = this._readAttachment(ws);
    if (!att || !att.role) {
      safeClose(ws, 1008, 'unauthenticated');
      return;
    }

    if (this._checkExpiry(Date.now())) {
      return;
    }

    const checked = validateSignalEnvelope(message);
    if (!checked.ok) {
      safeSend(ws, { type: 'error', code: checked.error });
      return;
    }

    const msg = checked.value;
    if (msg.type === 'ping') {
      safeSend(ws, { type: 'pong' });
      return;
    }

    if (att.role === 'teacher') {
      if (msg.type === 'bye' && !msg.to) {
        this._teardownRoom(msg.reason || 'session_ended');
        return;
      }
      if (!msg.to || msg.to === 'teacher') {
        safeSend(ws, { type: 'error', code: 'missing_target' });
        return;
      }
      const forwarded = { ...msg, from: 'teacher' };
      delete forwarded.to;
      const delivered = this._deliverToStudent(
        msg.to,
        forwarded,
        msg.type === 'bye' ? (msg.reason || 'removed_by_teacher') : ''
      );
      if (!delivered) {
        safeSend(ws, { type: 'peer-left', peerId: msg.to });
      }
      return;
    }

    // Student -> Teacher only (never student -> student)
    const forwarded = { ...msg, from: att.peerId };
    delete forwarded.to;
    if (!this._deliverToTeacher(forwarded)) {
      safeSend(ws, { type: 'bye', from: 'teacher', reason: 'teacher_offline' });
      safeClose(ws, 1000, 'teacher_offline');
      return;
    }
    if (msg.type === 'bye') {
      safeClose(ws, 1000, 'student_left');
    }
  }

  async webSocketClose(ws, code, reason) {
    const att = this._readAttachment(ws);
    if (!att) return;
    if (att.role === 'teacher') {
      // If teacher replaced their own socket during a reconnect, leave students open.
      if (reason === 'replaced_by_reconnect') return;
      // Only tear down if no newer teacher socket or HTTP teacher is active.
      const active = this._getActiveTeacher(Date.now());
      if (!active || (active.kind === 'ws' && active.ws === ws)) {
        this._teardownRoom(reason || 'teacher_closed');
      }
      return;
    }
    if (att.role === 'student' && att.peerId) {
      this._deliverToTeacher({ type: 'peer-left', peerId: att.peerId });
    }
  }

  async webSocketError(ws) {
    const att = this._readAttachment(ws);
    safeClose(ws, 1011, 'socket_error');
    if (att && att.role === 'student' && att.peerId) {
      this._deliverToTeacher({ type: 'peer-left', peerId: att.peerId });
    }
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowCanvas = String(env?.ALLOW_CANVAS_ORIGINS ?? 'true') !== 'false';
    const corsOrigin = origin && isOriginAllowed(origin, env?.ALLOWED_ORIGINS || '', allowCanvas)
      ? origin
      : '';
    const corsHeaders = corsOrigin
      ? { 'access-control-allow-origin': corsOrigin, 'vary': 'Origin' }
      : {};

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          ...SECURITY_HEADERS,
          ...corsHeaders,
          'access-control-allow-methods': 'GET, POST, OPTIONS',
          'access-control-allow-headers': 'content-type',
          'access-control-max-age': '3600'
        }
      });
    }

    if (url.pathname === '/health') {
      return jsonResponse({
        ok: true,
        service: 'alloflow-live-share-matchmaker',
        storage: 'none',
        logging: false,
        protocolVersion: 2,
        features: ['sealed-e2ee', 'post-body-signal', 'opaque-bucket'],
        transports: ['ws', 'http'],
        maxRoomTtlMs: Number(env?.MAX_ROOM_TTL_MS) || DEFAULT_MAX_ROOM_TTL_MS
      }, 200, corsHeaders);
    }

    if (url.pathname === '/ws' || url.pathname === '/signal/open' || url.pathname === '/signal/poll' || url.pathname === '/signal/send') {
      if (origin && !corsOrigin) {
        return jsonResponse({ error: 'origin_not_allowed' }, 403);
      }
      let roomRaw = url.searchParams.get('room') || '';
      let forwardReq = request;
      if (!roomRaw && request.method === 'POST' && url.pathname.startsWith('/signal/')) {
        const bodyRes = await readBoundedText(request, HTTP_MAX_BODY_BYTES);
        if (bodyRes.tooLarge) {
          return jsonResponse({ error: 'payload_too_large' }, 413, corsHeaders);
        }
        const rawBody = bodyRes.text;
        try {
          const parsed = JSON.parse(rawBody || '{}', (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
          if (parsed && typeof parsed.room === 'string') roomRaw = parsed.room;
        } catch (_) {}
        forwardReq = new Request(request.url, {
          method: request.method,
          headers: request.headers,
          body: rawBody
        });
      }
      const room = roomRaw.startsWith('b_') ? roomRaw : roomRaw.toUpperCase();
      if (!isValidRoomCode(room)) {
        return jsonResponse({ error: 'invalid_room_code' }, 400, corsHeaders);
      }
      if (!env?.LIVE_SHARE_ROOMS) {
        return jsonResponse({ error: 'binding_unavailable' }, 503, corsHeaders);
      }
      const id = env.LIVE_SHARE_ROOMS.idFromName(room);
      const stub = env.LIVE_SHARE_ROOMS.get(id);
      const resp = await stub.fetch(forwardReq);
      if (url.pathname === '/ws' || resp.status === 101 || !Object.keys(corsHeaders).length) {
        return resp;
      }
      const merged = new Headers(resp.headers);
      for (const [k, v] of Object.entries(corsHeaders)) merged.set(k, v);
      return new Response(resp.body, { status: resp.status, headers: merged });
    }

    return jsonResponse({ error: 'not_found' }, 404, corsHeaders);
  }
};
