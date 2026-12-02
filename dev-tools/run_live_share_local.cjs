#!/usr/bin/env node
'use strict';

// Zero-dependency localhost dev runner for services/live-share-matchmaker.
// Lets developers and teachers test real 2-tab Teacher <-> Student WebRTC P2P
// sessions on ws://127.0.0.1:8787/ws before deploying to Cloudflare Workers.
// Enforces the exact same zero-storage, strict-whitelist signaling protocol.

const http = require('node:http');
const crypto = require('node:crypto');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const HOST = '127.0.0.1';
const PORT = Number(process.env.LIVE_SHARE_LOCAL_PORT || 8787);
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function encodeWsFrame(opcode, payloadBuf) {
  const len = payloadBuf.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payloadBuf]);
}

function attachWsClient(socket, onMessage, onClose) {
  let buf = Buffer.alloc(0);
  let closed = false;

  const client = {
    sendJson(obj) {
      if (closed || socket.destroyed) return;
      try {
        socket.write(encodeWsFrame(0x1, Buffer.from(JSON.stringify(obj), 'utf8')));
      } catch (_) {}
    },
    close(code = 1000, reason = '') {
      if (closed) return;
      closed = true;
      try {
        const reasonBuf = Buffer.from(String(reason || ''), 'utf8');
        const payload = Buffer.alloc(2 + reasonBuf.length);
        payload.writeUInt16BE(code, 0);
        reasonBuf.copy(payload, 2);
        socket.write(encodeWsFrame(0x8, payload));
      } catch (_) {}
      try { socket.end(); } catch (_) {}
    }
  };

  socket.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const b0 = buf[0];
      const b1 = buf[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;
      if (payloadLen === 126) {
        if (buf.length < 4) return;
        payloadLen = buf.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buf.length < 10) return;
        payloadLen = Number(buf.readBigUInt64BE(2));
        offset = 10;
      }
      if (payloadLen > 32768) {
        client.close(1009, 'message_too_large');
        return;
      }
      const totalLen = offset + (masked ? 4 : 0) + payloadLen;
      if (buf.length < totalLen) return;
      let maskKey = null;
      if (masked) {
        maskKey = buf.subarray(offset, offset + 4);
        offset += 4;
      }
      const data = Buffer.from(buf.subarray(offset, offset + payloadLen));
      buf = buf.subarray(totalLen);
      if (maskKey) {
        for (let i = 0; i < data.length; i += 1) data[i] ^= maskKey[i & 3];
      }
      if (opcode === 0x8) {
        closed = true;
        try { socket.end(); } catch (_) {}
        onClose();
        return;
      }
      if (opcode === 0x9) {
        try { socket.write(encodeWsFrame(0xa, data)); } catch (_) {}
        continue;
      }
      if (opcode === 0x1) {
        onMessage(data.toString('utf8'));
      }
    }
  });

  socket.on('close', () => {
    if (!closed) { closed = true; onClose(); }
    else onClose();
  });
  socket.on('error', () => {
    if (!closed) { closed = true; onClose(); }
  });

  return client;
}

async function main() {
  const protoUrl = pathToFileURL(path.resolve(__dirname, '..', 'services', 'live-share-matchmaker', 'src', 'protocol.js')).href;
  const proto = await import(protoUrl);
  const rooms = new Map(); // code -> { secret, hostToken, expiresAt, teacher, students: Map<peerId, client> }

  const server = http.createServer((req, res) => {
    const u = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (u.pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, mode: 'local-zero-storage', rooms: rooms.size }));
      return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
  });

  server.on('upgrade', (req, socket) => {
    const u = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    if (u.pathname !== '/ws') {
      socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
      socket.destroy();
      return;
    }
    const key = req.headers['sec-websocket-key'];
    const roomCode = String(u.searchParams.get('room') || '').toUpperCase().trim();
    const role = String(u.searchParams.get('role') || '').trim();
    const secret = String(u.searchParams.get('secret') || '').trim();
    const hostTokenParam = String(u.searchParams.get('hostToken') || '').trim();

    if (!key || !proto.isValidRoomCode(roomCode) || !proto.isValidSecret(secret) || (role !== 'teacher' && role !== 'student')) {
      socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
      socket.destroy();
      return;
    }

    let room = rooms.get(roomCode);
    if (room && Date.now() > room.expiresAt) {
      rooms.delete(roomCode);
      room = null;
    }

    if (role === 'teacher') {
      if (room) {
        if (!proto.constantTimeEqual(room.secret, secret) || !proto.constantTimeEqual(room.hostToken, hostTokenParam)) {
          socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
          socket.destroy();
          return;
        }
      } else {
        room = {
          secret,
          hostToken: 'h_' + proto.randomHex(16),
          expiresAt: Date.now() + proto.DEFAULT_MAX_ROOM_TTL_MS,
          teacher: null,
          students: new Map()
        };
        rooms.set(roomCode, room);
      }
    } else {
      if (!room || !proto.constantTimeEqual(room.secret, secret) || room.students.size >= proto.DEFAULT_MAX_PEERS_PER_ROOM) {
        socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
        socket.destroy();
        return;
      }
    }

    const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
    socket.write([
      'HTTP/1.1 101 Switching Protocols',
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Accept: ${accept}`,
      '',
      ''
    ].join('\r\n'));

    const peerId = role === 'teacher' ? 'teacher' : ('p_' + proto.randomHex(6));
    let detached = false;

    const client = attachWsClient(
      socket,
      (raw) => {
        const res = proto.validateSignalEnvelope(raw);
        if (!res.ok) {
          client.sendJson({ type: 'error', code: res.error });
          return;
        }
        const msg = res.value;
        if (msg.type === 'ping') {
          client.sendJson({ type: 'pong' });
          return;
        }
        if (role === 'teacher') {
          if (msg.type === 'bye' && !msg.to) {
            for (const s of room.students.values()) {
              s.sendJson({ type: 'bye', from: 'teacher', reason: msg.reason || 'session_ended' });
              s.close(1000, 'session_ended');
            }
            room.students.clear();
            rooms.delete(roomCode);
            client.close(1000, 'session_ended');
            return;
          }
          const target = msg.to ? room.students.get(msg.to) : null;
          if (!target) {
            client.sendJson({ type: 'error', code: 'peer_not_found' });
            return;
          }
          target.sendJson({ ...msg, from: 'teacher' });
        } else {
          if (room.teacher) {
            room.teacher.sendJson({ ...msg, from: peerId });
          }
        }
      },
      () => {
        if (detached) return;
        detached = true;
        if (role === 'teacher') {
          if (room.teacher === client) room.teacher = null;
        } else {
          room.students.delete(peerId);
          if (room.teacher) room.teacher.sendJson({ type: 'peer-left', peerId });
        }
      }
    );

    if (role === 'teacher') {
      if (room.teacher) room.teacher.close(1000, 'replaced_by_host');
      room.teacher = client;
      client.sendJson({ type: 'welcome', role: 'teacher', peerId: 'teacher', hostToken: room.hostToken, expiresAt: room.expiresAt });
      // Notify reclaimed host of any already-connected students
      for (const existingPeerId of room.students.keys()) {
        client.sendJson({ type: 'peer-joined', peerId: existingPeerId });
      }
    } else {
      room.students.set(peerId, client);
      client.sendJson({ type: 'welcome', role: 'student', peerId, expiresAt: room.expiresAt });
      if (room.teacher) room.teacher.sendJson({ type: 'peer-joined', peerId });
    }
  });

  server.listen(PORT, HOST, () => {
    console.log(`AlloFlow Live Share local matchmaker listening on ws://${HOST}:${PORT}/ws (zero-storage, localhost-only)`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
