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

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extraHeaders
    }
  });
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

export class LiveShareRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env || {};
    // Pure in-memory sliding-window join rate limiter (never persisted).
    this._recentJoins = [];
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

  _teardownRoom(reason = 'session_ended') {
    for (const studentWs of this._getStudentSockets()) {
      safeSend(studentWs, { type: 'bye', from: 'teacher', reason });
      safeClose(studentWs, 1000, reason);
    }
    for (const teacherWs of this.ctx.getWebSockets('teacher')) {
      safeClose(teacherWs, 1000, reason);
    }
    this._recentJoins = [];
  }

  _checkExpiry(now = Date.now()) {
    const teacherWs = this._getTeacherSocket();
    if (!teacherWs) return true;
    const att = this._readAttachment(teacherWs);
    if (!att || typeof att.expiresAt !== 'number' || now > att.expiresAt) {
      this._teardownRoom('room_expired');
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

  async fetch(request) {
    const url = new URL(request.url);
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

    if (role === 'teacher') {
      const existingTeacher = this._getTeacherSocket();
      let createdAt = now;
      let expiresAt = now + this._maxTtlMs();
      let activeHostToken = isValidSecret(hostToken) ? hostToken : randomHex(16);

      if (existingTeacher) {
        const prevAtt = this._readAttachment(existingTeacher);
        if (prevAtt && typeof prevAtt.expiresAt === 'number' && now <= prevAtt.expiresAt) {
          // Only allow reconnect by the legitimate host holding the same secret + hostToken.
          const sameSecret = constantTimeEqual(secret, prevAtt.secret || '');
          const sameHost = Boolean(hostToken) && constantTimeEqual(hostToken, prevAtt.hostToken || '');
          if (!sameSecret || !sameHost) {
            return jsonResponse({ error: 'room_in_use' }, 403);
          }
          createdAt = prevAtt.createdAt || now;
          expiresAt = prevAtt.expiresAt;
          activeHostToken = prevAtt.hostToken;
          safeClose(existingTeacher, 1000, 'replaced_by_reconnect');
        } else {
          this._teardownRoom('room_expired');
        }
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
        expiresAt
      });

      // Inform any already-waiting students on teacher reconnect.
      for (const studentWs of this._getStudentSockets()) {
        const sAtt = this._readAttachment(studentWs);
        if (sAtt && sAtt.peerId) {
          safeSend(server, { type: 'peer-joined', peerId: sAtt.peerId });
          safeSend(studentWs, { type: 'teacher-ready' });
        }
      }

      return new Response(null, { status: 101, webSocket: client });
    }

    // Student join path
    if (this._checkExpiry(now)) {
      return jsonResponse({ error: 'room_not_found' }, 404);
    }
    const teacherWs = this._getTeacherSocket();
    const teacherAtt = this._readAttachment(teacherWs);
    if (!teacherWs || !teacherAtt) {
      return jsonResponse({ error: 'room_not_found' }, 404);
    }
    if (!constantTimeEqual(secret, teacherAtt.secret || '')) {
      return jsonResponse({ error: 'forbidden' }, 403);
    }
    if (!this._allowJoinRate(now)) {
      return jsonResponse({ error: 'rate_limited' }, 429);
    }
    if (this._getStudentSockets().length >= this._maxPeers()) {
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
      expiresAt: teacherAtt.expiresAt
    });
    safeSend(teacherWs, { type: 'peer-joined', peerId });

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
      const targets = this.ctx.getWebSockets(msg.to);
      if (!targets.length) {
        safeSend(ws, { type: 'peer-left', peerId: msg.to });
        return;
      }
      const forwarded = { ...msg, from: 'teacher' };
      delete forwarded.to;
      for (const targetWs of targets) {
        safeSend(targetWs, forwarded);
        if (msg.type === 'bye') {
          safeClose(targetWs, 1000, msg.reason || 'removed_by_teacher');
        }
      }
      return;
    }

    // Student -> Teacher only (never student -> student)
    const teacherWs = this._getTeacherSocket();
    if (!teacherWs) {
      safeSend(ws, { type: 'bye', from: 'teacher', reason: 'teacher_offline' });
      safeClose(ws, 1000, 'teacher_offline');
      return;
    }
    const forwarded = { ...msg, from: att.peerId };
    delete forwarded.to;
    safeSend(teacherWs, forwarded);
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
      // Only tear down if no newer teacher socket is active.
      const active = this._getTeacherSocket();
      if (!active || active === ws) {
        this._teardownRoom(reason || 'teacher_closed');
      }
      return;
    }
    if (att.role === 'student' && att.peerId) {
      const teacherWs = this._getTeacherSocket();
      if (teacherWs) {
        safeSend(teacherWs, { type: 'peer-left', peerId: att.peerId });
      }
    }
  }

  async webSocketError(ws) {
    const att = this._readAttachment(ws);
    safeClose(ws, 1011, 'socket_error');
    if (att && att.role === 'student' && att.peerId) {
      const teacherWs = this._getTeacherSocket();
      if (teacherWs) {
        safeSend(teacherWs, { type: 'peer-left', peerId: att.peerId });
      }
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
          ...corsHeaders,
          'access-control-allow-methods': 'GET, OPTIONS',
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
        maxRoomTtlMs: Number(env?.MAX_ROOM_TTL_MS) || DEFAULT_MAX_ROOM_TTL_MS
      }, 200, corsHeaders);
    }

    if (url.pathname === '/ws') {
      if (origin && !corsOrigin) {
        return jsonResponse({ error: 'origin_not_allowed' }, 403);
      }
      const room = (url.searchParams.get('room') || '').toUpperCase();
      if (!isValidRoomCode(room)) {
        return jsonResponse({ error: 'invalid_room_code' }, 400, corsHeaders);
      }
      if (!env?.LIVE_SHARE_ROOMS) {
        return jsonResponse({ error: 'binding_unavailable' }, 503, corsHeaders);
      }
      const id = env.LIVE_SHARE_ROOMS.idFromName(room);
      const stub = env.LIVE_SHARE_ROOMS.get(id);
      return stub.fetch(request);
    }

    return jsonResponse({ error: 'not_found' }, 404, corsHeaders);
  }
};
