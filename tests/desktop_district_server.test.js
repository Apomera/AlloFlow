// Local District Server Hosting mode tests (desktop/runtime/alloflow-desktop-runtime.cjs).
// Drives real HTTP servers on ephemeral loopback ports (127.0.0.1:0) to verify:
//   - Explicit opt-in & bind-host / RFC1918 / Origin / Host security boundaries
//   - School Box / Live Session integration replacing the former district-planned 409 stub
//   - Full ephemeral room lifecycle (create, join, publish, sync, poll, SSE events, leave, close)
//   - Cryptographic room codes & timing-safe host/participant token & PIN enforcement
//   - FERPA student-data isolation (students never see peers' codenames or submissions)
//   - Payload bounds (400/403/413), room & participant caps (429), per-IP rate limiting (429)
//   - Automatic TTL expiration, zero disk PII / zero student-work logging, and clean shutdown
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const RUNTIME_PATH = path.join(ROOT, 'desktop/runtime/alloflow-desktop-runtime.cjs');
const ENV_KEYS = ['ALLOFLOW_DESKTOP_HOME', 'ALLOFLOW_DESKTOP_CONFIG', 'ALLOFLOW_LIVE_SESSION_MODE'];

let runtime;
let savedEnv;
let testHome;
const activeInstances = [];
const activeHttpServers = [];

function listAllFilesRecursive(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...listAllFilesRecursive(full));
    else results.push(full);
  }
  return results;
}

async function startStandalone(options = {}) {
  const instance = runtime.createDistrictServer({
    bindHost: '127.0.0.1',
    port: 0,
    ...options,
  });
  activeInstances.push(instance);
  const status = await instance.listen();
  return {
    instance,
    status,
    baseUrl: `http://127.0.0.1:${status.port}`,
    hostKey: status.hostProvisioningToken,
  };
}

async function startPrivateRuntime() {
  const server = runtime.createServer();
  activeHttpServers.push(server);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const addr = server.address();
  return { server, baseUrl: `http://127.0.0.1:${addr.port}`, port: addr.port };
}

function rawHttpRequest({ port, method = 'GET', path: reqPath = '/api/district/health', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch (_) {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

async function readSseUntil(reader, predicate, timeoutMs = 4000) {
  const decoder = new TextDecoder();
  let buffer = '';
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (predicate(buffer)) return buffer;
    const remaining = Math.max(10, deadline - Date.now());
    const result = await Promise.race([
      reader.read(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('SSE read timeout; received: ' + buffer)), remaining)),
    ]);
    if (result.done) return buffer;
    buffer += decoder.decode(result.value, { stream: true });
  }
  return buffer;
}

beforeAll(() => {
  savedEnv = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  testHome = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-district-server-test-'));
  process.env.ALLOFLOW_DESKTOP_HOME = testHome;
  delete process.env.ALLOFLOW_DESKTOP_CONFIG;
  delete process.env.ALLOFLOW_LIVE_SESSION_MODE;
  runtime = require(RUNTIME_PATH);
});

afterEach(async () => {
  await runtime.stopDistrictServer().catch(() => {});
  await runtime.stopLanShare().catch(() => {});
  while (activeInstances.length) {
    const inst = activeInstances.pop();
    await inst.close().catch(() => {});
  }
  while (activeHttpServers.length) {
    const srv = activeHttpServers.pop();
    await new Promise((resolve) => srv.close(resolve));
  }
});

afterAll(() => {
  for (const k of ENV_KEYS) {
    if (savedEnv[k] === undefined) delete process.env[k];
    else process.env[k] = savedEnv[k];
  }
  try { fs.rmSync(testHome, { recursive: true, force: true }); } catch (_) {}
});

describe('1. Opt-in, bind-host validation & SchoolBox / LiveSession integration', () => {
  it('defaults to disabled, loopback-only, memory-only, and zero cloud egress', async () => {
    expect(runtime.DEFAULT_CONFIG.liveSession.district.enabled).toBe(false);
    expect(runtime.DEFAULT_CONFIG.liveSession.district.bindHost).toBe('127.0.0.1');
    expect(runtime.DEFAULT_CONFIG.liveSession.district.allowLanBind).toBe(false);

    // Explicit opt-in is required to start managed District Server.
    await expect(
      runtime.startDistrictServer({ liveSession: { mode: 'schoolbox-lan', district: { enabled: false } }, schoolBox: { mode: 'desktop-host' } })
    ).rejects.toMatchObject({ statusCode: 403, code: 'district-server-disabled' });

    const liveStatus = await runtime.getLiveSessionStatus({ liveSession: { mode: 'district-server' } });
    expect(liveStatus.mode).toBe('district-server');
    expect(liveStatus.future).toBe(false);
    expect(liveStatus.cloudSessionAllowed).toBe(false);
    expect(liveStatus.firestoreAllowed).toBe(false);
    expect(liveStatus.districtServer.storage).toBe('memory-only');
    expect(liveStatus.districtServer.externalEgress).toBe(false);
    expect(liveStatus.districtServer.hostProvisioningToken).toBeUndefined();

    // Public LAN view redacts internal bind host and local URL.
    const publicLive = await runtime.getLiveSessionStatus({ liveSession: { mode: 'district-server' } }, 'http://127.0.0.1:32170', { publicLan: true });
    expect(publicLive.districtServer.bindHost).toBeUndefined();
    expect(publicLive.districtServer.localUrl).toBeUndefined();
    expect(publicLive.districtServer.hostProvisioningToken).toBeUndefined();
  });

  it('enforces loopback-by-default and RFC1918/private LAN bind rules', () => {
    expect(runtime.validateDistrictBindHost('127.0.0.1', false)).toEqual({ host: '127.0.0.1', scope: 'loopback', lanReachable: false });
    expect(runtime.validateDistrictBindHost('localhost', false)).toEqual({ host: '127.0.0.1', scope: 'loopback', lanReachable: false });
    expect(runtime.validateDistrictBindHost('::1', false)).toEqual({ host: '::1', scope: 'loopback', lanReachable: false });

    // Non-loopback LAN bind is rejected without explicit allowLanBind opt-in.
    for (const host of ['0.0.0.0', '::', '192.168.1.50', '10.0.0.8', '172.16.10.2', 'fd12:3456:789a::1']) {
      expect(() => runtime.validateDistrictBindHost(host, false), host).toThrow(/allowLanBind/);
      const ok = runtime.validateDistrictBindHost(host, true);
      expect(ok.lanReachable).toBe(true);
    }

    // Public internet & cloud-metadata addresses are ALWAYS rejected, even with allowLanBind: true.
    for (const badHost of ['8.8.8.8', '1.1.1.1', '169.254.169.254', '172.32.0.1', '100.64.0.1', 'evil.example']) {
      expect(() => runtime.validateDistrictBindHost(badHost, true), badHost).toThrow(/loopback|RFC1918/);
    }
  });

  it('validates liveSession.district patches through sanitizeConfigPatch', () => {
    const clean = runtime.sanitizeConfigPatch({
      liveSession: {
        mode: 'district-server',
        district: {
          enabled: true,
          bindHost: '192.168.10.5',
          allowLanBind: true,
          port: 0,
          ttlMinutes: 120,
          maxRooms: 32,
          maxParticipantsPerRoom: 45,
          maxPayloadBytes: 65536,
          allowedOrigins: ['https://class.school.local', 'http://10.0.0.5:32177'],
          allowPrivateNetworkOrigins: true,
          requirePrivateClientIp: true,
          requireJoinPin: false,
        },
      },
    });
    expect(clean.liveSession.district.bindHost).toBe('192.168.10.5');
    expect(clean.liveSession.district.allowedOrigins).toEqual(['https://class.school.local', 'http://10.0.0.5:32177']);

    expect(() => runtime.sanitizeConfigPatch({ liveSession: { district: { bindHost: '192.168.1.10' } } })).toThrow(/allowLanBind/);
    expect(() => runtime.sanitizeConfigPatch({ liveSession: { district: { bindHost: '8.8.8.8', allowLanBind: true } } })).toThrow();
    expect(() => runtime.sanitizeConfigPatch({ liveSession: { district: { port: 80 } } })).toThrow(/port/);
    expect(() => runtime.sanitizeConfigPatch({ liveSession: { district: { unknownField: true } } })).toThrow(/Unsupported/);
    expect(() => runtime.sanitizeConfigPatch({ liveSession: { district: { allowedOrigins: ['http://user:pass@10.0.0.1'] } } })).toThrow();
  });

  it('replaces the district-planned HTTP 409 stub on /api/schoolbox/* and exposes /api/district-server/* only on private runtime', async () => {
    const priv = await startPrivateRuntime();
    runtime.writeConfig({
      liveSession: { mode: 'district-server', district: { enabled: true, bindHost: '127.0.0.1', port: 0 } },
      schoolBox: { mode: 'district-server' },
    });

    // Status is no longer 'district-planned'
    const initialBox = await fetch(priv.baseUrl + '/api/schoolbox/status').then((r) => r.json());
    expect(initialBox.status).toBe('ready');
    expect(initialBox.status).not.toBe('district-planned');
    expect(initialBox.districtServer.active).toBe(false);
    expect(initialBox.districtServer.hostProvisioningToken).toBeUndefined();

    // Setup succeeds with 200 (no 409 stub!)
    const setupRes = await fetch(priv.baseUrl + '/api/schoolbox/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    expect(setupRes.status).toBe(200);
    const setupBody = await setupRes.json();
    expect(setupBody.prepared.mode).toBe('district-server');
    expect(setupBody.prepared.inMemoryOnly).toBe(true);
    expect(setupBody.prepared.externalEgress).toBe(false);

    // Start via /api/schoolbox/start spins up real server on ephemeral port 0
    const startRes = await fetch(priv.baseUrl + '/api/schoolbox/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ port: 0 }),
    });
    expect(startRes.status).toBe(200);
    const startBody = await startRes.json();
    expect(startBody.started).toBe(true);
    expect(startBody.status.status).toBe('running');
    expect(startBody.districtServer.active).toBe(true);
    expect(startBody.districtServer.port).toBeGreaterThan(0);
    expect(startBody.districtServer.hostProvisioningToken).toBeTruthy();

    // Verify the live district server responds on its bound loopback port
    const healthRes = await fetch(`http://127.0.0.1:${startBody.districtServer.port}/api/district/health`);
    expect(healthRes.status).toBe(200);
    const health = await healthRes.json();
    expect(health.status).toBe('ok');
    expect(health.storage).toBe('memory-only');
    expect(health.externalEgress).toBe(false);

    // Private diagnostics never leak hostProvisioningToken
    const diag = await fetch(priv.baseUrl + '/api/district-server/diagnostics').then((r) => r.json());
    expect(diag.districtServer.active).toBe(true);
    expect(diag.districtServer.hostProvisioningToken).toBeUndefined();

    // Diagnostics bundle never leaks hostProvisioningToken
    const fullDiag = await fetch(priv.baseUrl + '/api/diagnostics').then((r) => r.json());
    expect(JSON.stringify(fullDiag)).not.toContain(startBody.districtServer.hostProvisioningToken);

    // Public LAN share server MUST NOT expose private /api/district-server/* control routes
    const lanShareServer = runtime.createLanShareServer();
    activeHttpServers.push(lanShareServer);
    await new Promise((resolve) => lanShareServer.listen(0, '127.0.0.1', resolve));
    const lanPort = lanShareServer.address().port;
    const lanControlRes = await fetch(`http://127.0.0.1:${lanPort}/api/district-server/status`);
    expect(lanControlRes.status).toBe(404);

    // Stop via /api/schoolbox/stop cleanly shuts down the district server
    const stopRes = await fetch(priv.baseUrl + '/api/schoolbox/stop', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    expect(stopRes.status).toBe(200);
    const stopBody = await stopRes.json();
    expect(stopBody.stopped).toBe(true);
    expect(stopBody.districtServer.active).toBe(false);
    expect(stopBody.status.status).toBe('ready');
  });
});

describe('2. Origin, CORS & Host header boundaries', () => {
  it('enforces RFC1918/loopback/configured Origin and Host checks and never uses wildcard CORS', async () => {
    const { status, baseUrl } = await startStandalone({
      allowedOrigins: ['https://classroom.school.local'],
      allowPrivateNetworkOrigins: true,
    });

    // Reject public/external Origin and null Origin
    for (const badOrigin of ['https://evil.example', 'http://8.8.8.8:3000', 'http://169.254.169.254', 'null']) {
      const res = await fetch(baseUrl + '/api/district/health', { headers: { Origin: badOrigin } });
      expect(res.status, badOrigin).toBe(403);
      expect(res.headers.get('access-control-allow-origin')).toBeNull();
      const body = await res.json();
      expect(body.code).toBe('origin-forbidden');
    }

    // Reject DNS-rebinding Host header
    const rebind = await rawHttpRequest({ port: status.port, path: '/api/district/health', headers: { Host: 'attacker.example' } });
    expect(rebind.status).toBe(403);
    expect(rebind.json.code).toBe('host-forbidden');

    // Allow loopback, RFC1918, ULA IPv6, and explicitly configured origin with exact CORS echo
    for (const goodOrigin of [
      'http://127.0.0.1:3000',
      'http://192.168.1.42:32177',
      'http://10.12.34.56:8080',
      'http://172.20.1.9:3000',
      'http://[fd12:3456:789a::1]:32177',
      'https://classroom.school.local',
    ]) {
      const res = await fetch(baseUrl + '/api/district/health', { headers: { Origin: goodOrigin } });
      expect(res.status, goodOrigin).toBe(200);
      expect(res.headers.get('access-control-allow-origin')).toBe(goodOrigin);
      expect(res.headers.get('access-control-allow-origin')).not.toBe('*');
      expect(res.headers.get('vary')).toBe('Origin');
    }

    // OPTIONS preflight succeeds for allowed origin and rejects disallowed origin
    const preflightOk = await fetch(baseUrl + '/api/district/rooms', {
      method: 'OPTIONS',
      headers: { Origin: 'https://classroom.school.local' },
    });
    expect(preflightOk.status).toBe(204);
    expect(preflightOk.headers.get('access-control-allow-origin')).toBe('https://classroom.school.local');

    const preflightBad = await fetch(baseUrl + '/api/district/rooms', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example' },
    });
    expect(preflightBad.status).toBe(403);
  });

  it('blocks RFC1918 origins when allowPrivateNetworkOrigins is false unless explicitly allowlisted', async () => {
    const { baseUrl } = await startStandalone({
      allowPrivateNetworkOrigins: false,
      allowedOrigins: ['http://10.0.0.5:32177'],
    });
    const blocked = await fetch(baseUrl + '/api/district/health', { headers: { Origin: 'http://192.168.1.5:32177' } });
    expect(blocked.status).toBe(403);
    const allowed = await fetch(baseUrl + '/api/district/health', { headers: { Origin: 'http://10.0.0.5:32177' } });
    expect(allowed.status).toBe(200);
  });
});

describe('3. Full host/student room lifecycle, auth enforcement & FERPA isolation', () => {
  it('runs create -> join -> publish -> sync -> poll/SSE -> lock -> leave -> close with strict role & student isolation', async () => {
    const { baseUrl, hostKey } = await startStandalone();

    // Unauthenticated room creation rejected (401)
    const noAuthCreate = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Unauthorized' }),
    });
    expect(noAuthCreate.status).toBe(401);

    // Host creates room with PIN and initial state
    const createRes = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Period 2 Science',
        joinPin: 'LAB-42',
        initialState: { slide: 1, prompt: 'What is evaporation?' },
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    const roomCode = created.room.code;
    const hostToken = created.hostToken;
    expect(roomCode).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    expect(hostToken.length).toBeGreaterThanOrEqual(40);
    expect(created.room.pinRequired).toBe(true);
    expect(created.room.state.slide).toBe(1);

    // Wrong PIN is rejected (401)
    const badPinRes = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codename: 'BlueJay', pin: 'WRONG' }),
    });
    expect(badPinRes.status).toBe(401);
    expect((await badPinRes.json()).pinRequired).toBe(true);

    // Student A and Student B join with valid PIN
    const joinA = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codename: 'BlueJay', pin: 'LAB-42' }),
    }).then((r) => r.json());
    const joinB = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codename: 'RedFox', pin: 'LAB-42' }),
    }).then((r) => r.json());

    expect(joinA.participantId).toMatch(/^dst-p-[a-f0-9]{16}$/);
    expect(joinB.participantId).toMatch(/^dst-p-[a-f0-9]{16}$/);
    expect(joinA.participantId).not.toBe(joinB.participantId);
    expect(joinA.participantToken).not.toBe(joinB.participantToken);

    // Open SSE stream for Student B (using ?token= query param) and Host (using Bearer header)
    const sseBRes = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/events?token=${encodeURIComponent(joinB.participantToken)}`);
    expect(sseBRes.status).toBe(200);
    expect(sseBRes.headers.get('content-type')).toContain('text/event-stream');
    const readerB = sseBRes.body.getReader();
    const initialSseB = await readSseUntil(readerB, (buf) => buf.includes('event: snapshot') && buf.includes('\n\n'));
    expect(initialSseB).toContain('RedFox');
    expect(initialSseB).not.toContain('BlueJay');

    // Participant cannot publish host state (403) or close room (403)
    const studentPub = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${joinA.participantToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: { slide: 99 } }),
    });
    expect(studentPub.status).toBe(403);

    const studentClose = await fetch(`${baseUrl}/api/district/rooms/${roomCode}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${joinA.participantToken}` },
    });
    expect(studentClose.status).toBe(403);

    // Host publishes updated state -> Student B receives it via SSE and poll
    const pubRes = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: { slide: 2, prompt: 'Draw condensation.' }, merge: true }),
    });
    expect(pubRes.status).toBe(200);
    const pubData = await pubRes.json();
    expect(pubData.version).toBe(2);

    const sseAfterPub = await readSseUntil(readerB, (buf) => buf.includes('Draw condensation.'));
    expect(sseAfterPub).toContain('event: update');
    expect(sseAfterPub).toContain('Draw condensation.');

    // Student A cannot spoof Student B's participantId on sync (403)
    const spoofSync = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${joinA.participantToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ participantId: joinB.participantId, submission: { answer: 'spoofed' } }),
    });
    expect(spoofSync.status).toBe(403);

    // Student A submits their own answer & signal
    const syncARes = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${joinA.participantToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ signal: 'ready', submission: { answer: 'Water vapor cools into droplets.' } }),
    });
    expect(syncARes.status).toBe(200);

    // Host sees Student A's submission in room snapshot & poll
    const hostPoll = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/poll?since=0`, {
      headers: { Authorization: `Bearer ${hostToken}` },
    }).then((r) => r.json());
    expect(hostPoll.role).toBe('host');
    expect(hostPoll.room.participants.find((p) => p.participantId === joinA.participantId).submission.answer)
      .toBe('Water vapor cools into droplets.');
    expect(hostPoll.events.some((ev) => ev.type === 'participant-sync' && ev.data.participantId === joinA.participantId)).toBe(true);

    // FERPA isolation: Student B's GET and poll NEVER see Student A's submission or codename!
    const studentBRead = await fetch(`${baseUrl}/api/district/rooms/${roomCode}`, {
      headers: { Authorization: `Bearer ${joinB.participantToken}` },
    }).then((r) => r.json());
    expect(studentBRead.role).toBe('participant');
    expect(studentBRead.room.participants).toBeUndefined();
    expect(studentBRead.room.self.participantId).toBe(joinB.participantId);
    expect(JSON.stringify(studentBRead)).not.toContain('Water vapor cools into droplets.');
    expect(JSON.stringify(studentBRead)).not.toContain('BlueJay');

    const studentBPoll = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/poll?since=0`, {
      headers: { Authorization: `Bearer ${joinB.participantToken}` },
    }).then((r) => r.json());
    expect(JSON.stringify(studentBPoll)).not.toContain('Water vapor cools into droplets.');
    expect(JSON.stringify(studentBPoll)).not.toContain('BlueJay');
    expect(studentBPoll.events.some((ev) => ev.type === 'state-updated')).toBe(true);

    // Host locks room -> new join rejected with 403
    const lockRes = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ locked: true }),
    });
    expect(lockRes.status).toBe(200);
    const lockedJoin = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codename: 'LateOwl', pin: 'LAB-42' }),
    });
    expect(lockedJoin.status).toBe(403);
    expect((await lockedJoin.json()).code).toBe('room-locked');

    // Cross-room token isolation: host of Room 2 cannot read Room 1
    const room2 = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Room 2' }),
    }).then((r) => r.json());
    const crossRead = await fetch(`${baseUrl}/api/district/rooms/${roomCode}`, {
      headers: { Authorization: `Bearer ${room2.hostToken}` },
    });
    expect(crossRead.status).toBe(401);

    // Student A leaves -> token immediately revoked
    const leaveA = await fetch(`${baseUrl}/api/district/rooms/${roomCode}/leave`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${joinA.participantToken}`, 'Content-Type': 'application/json' },
      body: '{}',
    });
    expect(leaveA.status).toBe(200);
    const afterLeaveRead = await fetch(`${baseUrl}/api/district/rooms/${roomCode}`, {
      headers: { Authorization: `Bearer ${joinA.participantToken}` },
    });
    expect(afterLeaveRead.status).toBe(401);

    // Host closes room -> Student B SSE receives closed event, subsequent access returns 404
    const closeRes = await fetch(`${baseUrl}/api/district/rooms/${roomCode}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${hostToken}` },
    });
    expect(closeRes.status).toBe(200);
    expect((await closeRes.json()).closed).toBe(true);

    const sseClosed = await readSseUntil(readerB, (buf) => buf.includes('event: closed'));
    expect(sseClosed).toContain('host-closed');
    await readerB.cancel().catch(() => {});

    const goneRes = await fetch(`${baseUrl}/api/district/rooms/${roomCode}`, {
      headers: { Authorization: `Bearer ${hostToken}` },
    });
    expect(goneRes.status).toBe(404);
  });
});

describe('4. Security & DoS bounds: invalid/oversized payloads, caps & rate limiting', () => {
  it('rejects malformed, prototype-polluting, non-JSON, and oversized payloads (400 / 403 / 413)', async () => {
    const { baseUrl, hostKey } = await startStandalone({ maxPayloadBytes: 2048 });

    // Malformed JSON -> 400
    const badJson = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: '{"title": broken',
    });
    expect(badJson.status).toBe(400);
    expect((await badJson.json()).code).toBe('invalid-json');

    // Non-object JSON -> 400
    const arrJson = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: '[1,2,3]',
    });
    expect(arrJson.status).toBe(400);

    // Non-JSON content-type (blocks CORS simple-request CSRF) -> 400
    const textCt = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'text/plain' },
      body: '{}',
    });
    expect(textCt.status).toBe(400);

    // Unknown field -> 400
    const unknownField = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ evilExtraField: true }),
    });
    expect(unknownField.status).toBe(400);

    // Malformed room code -> 400
    const badCode = await fetch(`${baseUrl}/api/district/rooms/bad!code/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    expect(badCode.status).toBe(400);

    // Prototype-pollution payload -> 403 and Object.prototype untouched
    const protoRes = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: '{"initialState":{"__proto__":{"pollutedDistrictW4":true}}}',
    });
    expect(protoRes.status).toBe(403);
    expect(({}).pollutedDistrictW4).toBeUndefined();

    // Oversized payload on room create -> 413
    const hugeRes = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ initialState: { blob: 'X'.repeat(4096) } }),
    });
    expect(hugeRes.status).toBe(413);
    expect((await hugeRes.json()).code).toBe('payload-too-large');

    // Create valid room, join student, then test oversized publish & oversized participant sync -> 413
    const created = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Bounded Room' }),
    }).then((r) => r.json());
    const joined = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codename: 'TestStudent' }),
    }).then((r) => r.json());

    const bigPublish = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${created.hostToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: { huge: 'Y'.repeat(4096) } }),
    });
    expect(bigPublish.status).toBe(413);

    const bigSync = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}/sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${joined.participantToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ submission: { essay: 'Z'.repeat(4096) } }),
    });
    expect(bigSync.status).toBe(413);

    // Invalid since query parameter -> 400
    const badSince = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}/poll?since=-5`, {
      headers: { Authorization: `Bearer ${created.hostToken}` },
    });
    expect(badSince.status).toBe(400);
  });

  it('enforces max room cap, max participants cap, per-IP rate limiting, and PIN brute-force throttling (429)', async () => {
    const { baseUrl, hostKey } = await startStandalone({
      maxRooms: 2,
      maxParticipantsPerRoom: 2,
      pinFailureLimit: 3,
      readRatePerMinute: 4,
    });

    // Room cap: 2 succeed, 3rd returns 429
    const r1 = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'R1', joinPin: '9988' }),
    });
    expect(r1.status).toBe(201);
    const room1 = await r1.json();

    const r2 = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'R2' }),
    });
    expect(r2.status).toBe(201);

    const r3 = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'R3' }),
    });
    expect(r3.status).toBe(429);
    expect((await r3.json()).code).toBe('max-rooms-reached');

    // Participant cap: 2 succeed, 3rd returns 429
    const p1 = await fetch(`${baseUrl}/api/district/rooms/${room1.room.code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codename: 'P1', pin: '9988' }),
    });
    expect(p1.status).toBe(201);
    const p2 = await fetch(`${baseUrl}/api/district/rooms/${room1.room.code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codename: 'P2', pin: '9988' }),
    });
    expect(p2.status).toBe(201);
    const p3 = await fetch(`${baseUrl}/api/district/rooms/${room1.room.code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codename: 'P3', pin: '9988' }),
    });
    expect(p3.status).toBe(429);
    expect((await p3.json()).code).toBe('room-full');

    // PIN brute-force throttling on room1 (limit=3 wrong attempts -> 429 with Retry-After)
    let pinStatus = 0;
    let pinRetryAfter = null;
    for (let i = 0; i < 3; i += 1) {
      const attempt = await fetch(`${baseUrl}/api/district/rooms/${room1.room.code}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codename: 'Guesser', pin: 'BAD-' + i }),
      });
      pinStatus = attempt.status;
      pinRetryAfter = attempt.headers.get('retry-after');
    }
    expect(pinStatus).toBe(429);
    expect(Number(pinRetryAfter)).toBeGreaterThanOrEqual(1);

    // Per-IP read rate limit (limit=4 -> 5th returns 429 with Retry-After)
    for (let i = 0; i < 4; i += 1) {
      const ok = await fetch(baseUrl + '/api/district/health');
      expect(ok.status).toBe(200);
    }
    const limited = await fetch(baseUrl + '/api/district/health');
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get('retry-after'))).toBeGreaterThanOrEqual(1);
    expect((await limited.json()).code).toBe('rate-limited');
  });
});

describe('5. TTL automatic expiration, zero disk PII/logging & clean shutdown', () => {
  it('automatically expires rooms after TTL and notifies active SSE streams', async () => {
    const { instance, baseUrl, hostKey } = await startStandalone({ reaperIntervalMs: 50 });

    const created = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Short TTL Room', ttlMs: 140 }),
    }).then((r) => r.json());

    const sseRes = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}/events`, {
      headers: { Authorization: `Bearer ${created.hostToken}` },
    });
    const reader = sseRes.body.getReader();
    await readSseUntil(reader, (buf) => buf.includes('event: snapshot'));

    // Wait for TTL reaper to fire
    const closedChunk = await readSseUntil(reader, (buf) => buf.includes('event: closed'), 2500);
    expect(closedChunk).toContain('expired');
    await reader.cancel().catch(() => {});

    expect(instance.getStatus().activeRooms).toBe(0);
    const afterExpiry = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}`, {
      headers: { Authorization: `Bearer ${created.hostToken}` },
    });
    expect(afterExpiry.status).toBe(404);
  });

  it('persists ZERO student PII or room state to disk and logs ZERO student work', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const filesBefore = new Set(listAllFilesRecursive(testHome));

    const SENTINELS = [
      'STUDENT_PII_ADA_LOVELACE_987',
      'STUDENT_ANSWER_SECRET_FRACTION_555',
      'PRIVATE_PIN_73915',
    ];

    try {
      const started = await runtime.startDistrictServer(
        { liveSession: { mode: 'district-server', district: { enabled: true, bindHost: '127.0.0.1', port: 0 } } }
      );
      const baseUrl = `http://127.0.0.1:${started.port}`;

      const created = await fetch(baseUrl + '/api/district/rooms', {
        method: 'POST',
        headers: { Authorization: `Bearer ${started.hostProvisioningToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'FERPA Zero-Disk Check',
          joinPin: SENTINELS[2],
          initialState: { question: 'Show your steps' },
        }),
      }).then((r) => r.json());
      SENTINELS.push(created.room.code, created.hostToken);

      const joined = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codename: SENTINELS[0], pin: SENTINELS[2] }),
      }).then((r) => r.json());
      SENTINELS.push(joined.participantToken);

      await fetch(`${baseUrl}/api/district/rooms/${created.room.code}/sync`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${joined.participantToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ submission: { text: SENTINELS[1] } }),
      });

      await fetch(`${baseUrl}/api/district/rooms/${created.room.code}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${created.hostToken}` },
      });
      await runtime.stopDistrictServer();

      // 1. No new files created in ALLOFLOW_DESKTOP_HOME
      const filesAfter = listAllFilesRecursive(testHome);
      const newFiles = filesAfter.filter((f) => !filesBefore.has(f));
      expect(newFiles).toEqual([]);

      // 2. No sentinel appears in ANY existing file on disk under ALLOFLOW_DESKTOP_HOME
      for (const filePath of filesAfter) {
        const content = fs.readFileSync(filePath, 'utf8');
        for (const s of SENTINELS) {
          expect(content, `${filePath} leaked ${s}`).not.toContain(s);
        }
      }

      // 3. No sentinel appears in console output or School Box logs
      const allConsole = [...logSpy.mock.calls, ...warnSpy.mock.calls, ...errorSpy.mock.calls].flat().map(String).join('\n');
      const allBoxLogs = JSON.stringify(runtime.getSchoolBoxLogs());
      for (const s of SENTINELS) {
        expect(allConsole).not.toContain(s);
        expect(allBoxLogs).not.toContain(s);
      }
    } finally {
      logSpy.mockRestore();
      warnSpy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  it('cleanly shuts down active SSE streams, wipes memory, and releases its TCP port', async () => {
    const { instance, status, baseUrl, hostKey } = await startStandalone({ reaperIntervalMs: 100 });
    const boundPort = status.port;

    const created = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Shutdown Test' }),
    }).then((r) => r.json());

    const sseRes = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}/events`, {
      headers: { Authorization: `Bearer ${created.hostToken}` },
    });
    const reader = sseRes.body.getReader();
    await readSseUntil(reader, (buf) => buf.includes('event: snapshot'));
    expect(instance.getStatus().activeSubscribers).toBe(1);

    const stoppedStatus = await instance.close();
    expect(stoppedStatus.active).toBe(false);
    expect(stoppedStatus.activeRooms).toBe(0);
    expect(stoppedStatus.activeSubscribers).toBe(0);

    const endBuf = await readSseUntil(reader, (buf) => buf.includes('server-stopping'), 2000);
    expect(endBuf).toContain('server-stopping');
    await reader.cancel().catch(() => {});

    // Verify TCP port was cleanly released by binding a fresh listener to the exact same port.
    const probeServer = net.createServer();
    await new Promise((resolve, reject) => {
      probeServer.once('error', reject);
      probeServer.listen(boundPort, '127.0.0.1', resolve);
    });
    await new Promise((resolve) => probeServer.close(resolve));
  });
});

function rawTcpExchange(port, payload, { waitMs = 1500, halfClose = false } = {}) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: '127.0.0.1', port });
    const chunks = [];
    let settled = false;
    const finish = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { socket.destroy(); } catch (_) {}
      if (err) reject(err);
      else resolve(Buffer.concat(chunks).toString('utf8'));
    };
    const timer = setTimeout(() => finish(null), waitMs);
    socket.on('connect', () => {
      socket.write(payload);
      if (halfClose) socket.end();
    });
    socket.on('data', (chunk) => chunks.push(chunk));
    socket.on('end', () => finish(null));
    socket.on('close', () => finish(null));
    socket.on('error', (err) => {
      if (chunks.length > 0 || err.code === 'ECONNRESET') finish(null);
      else finish(err);
    });
  });
}

describe('6. Adversarial security & resilience hardening (W7-4)', () => {
  it('canonicalizes IPv4-mapped IPv6 (dotted & hex) and expanded IPv6 across loopback, private LAN, and public/reserved IPs', () => {
    // Loopback forms (all allowed without allowLanBind)
    for (const lo of [
      '::ffff:127.0.0.1',
      '::ffff:7f00:1',
      '0:0:0:0:0:ffff:127.0.0.1',
      '0:0:0:0:0:ffff:7f00:0001',
      '0000:0000:0000:0000:0000:0000:0000:0001',
      '::0:1',
      '[::ffff:7f00:1]',
    ]) {
      expect(runtime.isDistrictLoopbackIp(lo), lo).toBe(true);
      expect(runtime.isDistrictPrivateLanIp(lo), lo).toBe(false);
      expect(runtime.isDistrictPrivateOrLoopbackIp(lo), lo).toBe(true);
      const bound = runtime.validateDistrictBindHost(lo, false);
      expect(bound.scope, lo).toBe('loopback');
      expect(bound.lanReachable, lo).toBe(false);
    }

    // Private RFC1918 / ULA forms (rejected without allowLanBind, accepted with allowLanBind)
    for (const priv of [
      '::ffff:192.168.1.50',
      '::ffff:c0a8:132',
      '0:0:0:0:0:ffff:c0a8:0132',
      '::ffff:10.0.0.8',
      '::ffff:a00:8',
      '::ffff:172.16.0.9',
      '::ffff:ac10:9',
      '0:0:0:0:0:0:0:0',
    ]) {
      if (priv !== '0:0:0:0:0:0:0:0') {
        expect(runtime.isDistrictPrivateLanIp(priv), priv).toBe(true);
        expect(runtime.isDistrictLoopbackIp(priv), priv).toBe(false);
        expect(runtime.isDistrictPrivateOrLoopbackIp(priv), priv).toBe(true);
      }
      expect(() => runtime.validateDistrictBindHost(priv, false), priv).toThrow(/allowLanBind/);
      const bound = runtime.validateDistrictBindHost(priv, true);
      expect(bound.lanReachable, priv).toBe(true);
    }

    // Public, link-local, metadata, and CGNAT IPv4-mapped IPv6 are ALWAYS rejected
    for (const pub of [
      '::ffff:8.8.8.8',
      '::ffff:808:808',
      '::ffff:169.254.169.254',
      '::ffff:a9fe:a9fe',
      '::ffff:100.64.0.1',
      '::ffff:6440:1',
      'fe80::1',
      '2001:db8::1',
      '2606:4700:4700::1111',
    ]) {
      expect(runtime.isDistrictLoopbackIp(pub), pub).toBe(false);
      expect(runtime.isDistrictPrivateLanIp(pub), pub).toBe(false);
      expect(runtime.isDistrictPrivateOrLoopbackIp(pub), pub).toBe(false);
      expect(() => runtime.validateDistrictBindHost(pub, true), pub).toThrow(/loopback|RFC1918/);
    }

    // URL-normalized IPv4-mapped IPv6 origins work for loopback/private and fail for public IPs
    expect(runtime.isAllowedDistrictOrigin('http://[::ffff:127.0.0.1]:3000')).toBe(true);
    expect(runtime.isAllowedDistrictOrigin('http://[::ffff:192.168.1.5]:32177', { allowPrivateNetworkOrigins: true })).toBe(true);
    expect(runtime.isAllowedDistrictOrigin('http://[::ffff:192.168.1.5]:32177', { allowPrivateNetworkOrigins: false })).toBe(false);
    expect(runtime.isAllowedDistrictOrigin('http://[::ffff:8.8.8.8]:32177', { allowPrivateNetworkOrigins: true })).toBe(false);
    expect(runtime.isAllowedDistrictOrigin('http://[::ffff:169.254.169.254]', { allowPrivateNetworkOrigins: true })).toBe(false);
  });

  it('blocks scheme-downgraded Origins, loopback-only private Host spoofing, malformed Host/Origin, and Origin-less Sec-Fetch-Site: cross-site', async () => {
    const { status } = await startStandalone({
      allowedOrigins: ['https://classroom.school.local'],
      allowPrivateNetworkOrigins: false,
    });

    // Scheme downgrade: Host matches allowedOrigins hostname, but Origin downgrades https -> http
    const downgrade = await rawHttpRequest({
      port: status.port,
      path: '/api/district/health',
      headers: {
        Host: 'classroom.school.local',
        Origin: 'http://classroom.school.local',
      },
    });
    expect(downgrade.status).toBe(403);
    expect(downgrade.json.code).toBe('origin-forbidden');

    // RFC1918 Host header rejected on a loopback-only (lanReachable=false) district server
    const privateHostOnLoopback = await rawHttpRequest({
      port: status.port,
      path: '/api/district/health',
      headers: { Host: `192.168.1.50:${status.port}` },
    });
    expect(privateHostOnLoopback.status).toBe(403);
    expect(privateHostOnLoopback.json.code).toBe('host-forbidden');

    // Malformed bracketed IPv6 & trailing-dot DNS-rebinding Host headers rejected
    for (const badHost of ['[:::::]:32177', 'classroom.school.local.', '..']) {
      const res = await rawHttpRequest({
        port: status.port,
        path: '/api/district/health',
        headers: { Host: badHost },
      });
      expect(res.status, badHost).toBe(403);
      expect(res.json.code).toBe('host-forbidden');
    }

    // Origin header with path/query/fragment rejected
    const dirtyOrigin = await rawHttpRequest({
      port: status.port,
      path: '/api/district/health',
      headers: {
        Host: `127.0.0.1:${status.port}`,
        Origin: 'http://127.0.0.1:3000/evil?x=1',
      },
    });
    expect(dirtyOrigin.status).toBe(403);
    expect(dirtyOrigin.json.code).toBe('origin-forbidden');

    // Origin-less cross-site request (e.g. <img>/<script>/no-cors probe) rejected
    const crossSiteNoOrigin = await rawHttpRequest({
      port: status.port,
      path: '/api/district/health',
      headers: {
        Host: `127.0.0.1:${status.port}`,
        'Sec-Fetch-Site': 'cross-site',
      },
    });
    expect(crossSiteNoOrigin.status).toBe(403);
    expect(crossSiteNoOrigin.json.code).toBe('origin-forbidden');

    // Cross-site request WITH explicitly allowlisted Origin succeeds with exact CORS echo
    const crossSiteAllowed = await rawHttpRequest({
      port: status.port,
      path: '/api/district/health',
      headers: {
        Host: `127.0.0.1:${status.port}`,
        'Sec-Fetch-Site': 'cross-site',
        Origin: 'https://classroom.school.local',
      },
    });
    expect(crossSiteAllowed.status).toBe(200);
    expect(crossSiteAllowed.headers['access-control-allow-origin']).toBe('https://classroom.school.local');
  });

  it('blocks static path traversal, null-byte, backslash, NTFS ADS colon, hidden dotfile, and symlink escape attacks', async () => {
    const prevShards = process.env.ALLOFLOW_WORD_AUDIO_SHARDS_DIR;
    const fxRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-static-sec-'));
    const servedDir = path.join(fxRoot, 'shards');
    fs.mkdirSync(servedDir, { recursive: true });
    fs.writeFileSync(path.join(servedDir, 'ok.json'), JSON.stringify({ ok: true }));
    fs.writeFileSync(path.join(servedDir, '.secret'), 'DOTFILE_SECRET_DO_NOT_SERVE');
    const outsideSecret = path.join(fxRoot, 'outside-secret.txt');
    fs.writeFileSync(outsideSecret, 'OUTSIDE_SYMLINK_SECRET_DO_NOT_SERVE');

    let symlinkCreated = false;
    try {
      fs.symlinkSync(outsideSecret, path.join(servedDir, 'escape.txt'));
      symlinkCreated = true;
    } catch (_) {
      // Unprivileged Windows environments without Developer Mode may forbid symlinks.
    }

    process.env.ALLOFLOW_WORD_AUDIO_SHARDS_DIR = servedDir;
    try {
      const priv = await startPrivateRuntime();
      const okRes = await rawHttpRequest({ port: priv.port, path: '/app/word_audio_shards/ok.json', headers: { Host: `127.0.0.1:${priv.port}` } });
      expect(okRes.status).toBe(200);
      expect(okRes.json).toEqual({ ok: true });

      const attacks = [
        ['/app/word_audio_shards/%2e%2e/outside-secret.txt', [403]],
        ['/app/word_audio_shards/%2e%2e%2foutside-secret.txt', [403]],
        ['/app/word_audio_shards/%5c..%5coutside-secret.txt', [403]],
        ['/app/word_audio_shards/ok.json%00.txt', [400]],
        ['/app/word_audio_shards/ok.json::$DATA', [403]],
        ['/app/word_audio_shards/.secret', [403]],
        ['/app/word_audio_shards/ok.json.', [403]],
        ['/app/word_audio_shards/ok.json%20', [403]],
      ];
      for (const [reqPath, allowedStatuses] of attacks) {
        const res = await rawHttpRequest({ port: priv.port, path: reqPath, headers: { Host: `127.0.0.1:${priv.port}` } });
        expect(allowedStatuses, reqPath).toContain(res.status);
        expect(res.text).not.toContain('OUTSIDE_SYMLINK_SECRET_DO_NOT_SERVE');
        expect(res.text).not.toContain('DOTFILE_SECRET_DO_NOT_SERVE');
      }

      if (symlinkCreated) {
        const symRes = await rawHttpRequest({
          port: priv.port,
          path: '/app/word_audio_shards/escape.txt',
          headers: { Host: `127.0.0.1:${priv.port}` },
        });
        expect(symRes.status).toBe(403);
        expect(symRes.text).not.toContain('OUTSIDE_SYMLINK_SECRET_DO_NOT_SERVE');
      }

      // Static command-center dir also rejects non-GET/HEAD methods cleanly
      const badMethod = await rawHttpRequest({
        port: priv.port,
        method: 'DELETE',
        path: '/styles.css',
        headers: { Host: `127.0.0.1:${priv.port}` },
      });
      expect(badMethod.status).toBe(405);
    } finally {
      if (prevShards === undefined) delete process.env.ALLOFLOW_WORD_AUDIO_SHARDS_DIR;
      else process.env.ALLOFLOW_WORD_AUDIO_SHARDS_DIR = prevShards;
      try { fs.rmSync(fxRoot, { recursive: true, force: true }); } catch (_) {}
    }
  });

  it('defends against slowloris body timeouts, compressed body bombs, deep/wide JSON DoS, and oversized/null-byte URLs', async () => {
    const { status, baseUrl, hostKey } = await startStandalone({ bodyTimeoutMs: 120 });

    // Unsupported Content-Encoding rejected with 415
    const gzipRes = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${hostKey}`,
        'Content-Type': 'application/json',
        'Content-Encoding': 'gzip',
      },
      body: '{}',
    });
    expect(gzipRes.status).toBe(415);
    expect((await gzipRes.json()).code).toBe('unsupported-encoding');

    // Deep JSON nesting bomb caught BEFORE V8 JSON.parse stack exhaustion
    const deepJson = '{"initialState":' + '{"a":'.repeat(4000) + '1' + '}'.repeat(4001);
    const deepRes = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: deepJson,
    });
    expect(deepRes.status).toBe(400);
    expect((await deepRes.json()).code).toBe('payload-too-deep');

    // Wide JSON node-count bomb rejected with 400 payload-too-complex
    const wideJson = '{"initialState":{"arr":[' + '0,'.repeat(11000) + '0]}}';
    const wideRes = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: wideJson,
    });
    expect(wideRes.status).toBe(400);
    expect((await wideRes.json()).code).toBe('payload-too-complex');

    // Oversized URL -> 414; null-byte URL -> 400
    const longUrl = await rawHttpRequest({
      port: status.port,
      path: '/api/district/health?' + 'a'.repeat(4200),
      headers: { Host: `127.0.0.1:${status.port}` },
    });
    expect(longUrl.status).toBe(414);
    expect(longUrl.json.code).toBe('uri-too-long');

    const nullUrl = await rawHttpRequest({
      port: status.port,
      path: '/api/district/rooms/ABCD1234%00',
      headers: { Host: `127.0.0.1:${status.port}` },
    });
    expect(nullUrl.status).toBe(400);
    expect(nullUrl.json.code).toBe('invalid-url');

    // Slowloris: advertise 100 bytes, send only 5 bytes and stall -> 408 body-timeout
    const slowResp = await rawTcpExchange(
      status.port,
      `POST /api/district/rooms HTTP/1.1\r\nHost: 127.0.0.1:${status.port}\r\nAuthorization: Bearer ${hostKey}\r\nContent-Type: application/json\r\nContent-Length: 100\r\n\r\n{"ti`,
      { waitMs: 1500 }
    );
    expect(slowResp).toContain('408');
    expect(slowResp).toContain('body-timeout');
  });

  it('rate-limits missing room lookups (anti-enumeration), blocks query tokens on non-SSE routes, and rejects non-string PINs', async () => {
    const { baseUrl, hostKey } = await startStandalone({ readRatePerMinute: 3 });

    const created = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Enum Guard', joinPin: 'PIN-77' }),
    }).then((r) => r.json());

    // Non-string PIN (array coercion attack) rejected with 400 instead of coercing ['PIN-77'] -> 'PIN-77'
    const arrayPin = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codename: 'Sneaky', pin: ['PIN-77'] }),
    });
    expect(arrayPin.status).toBe(400);
    expect((await arrayPin.json()).code).toBe('invalid-pin');

    // Query ?token= MUST NOT authenticate non-SSE routes (GET room or /poll)
    const queryRoom = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}?token=${encodeURIComponent(created.hostToken)}`);
    expect(queryRoom.status).toBe(401);
    const queryPoll = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}/poll?since=0&token=${encodeURIComponent(created.hostToken)}`);
    expect(queryPoll.status).toBe(401);

    // Oversized Bearer token rejected cleanly with 401
    const hugeToken = await fetch(`${baseUrl}/api/district/rooms/${created.room.code}`, {
      headers: { Authorization: 'Bearer ' + 'A'.repeat(1024) },
    });
    expect(hugeToken.status).toBe(401);

    // 4th read hits rate limit even when probing non-existent room codes (prevents room-code enumeration)
    const probe4 = await fetch(`${baseUrl}/api/district/rooms/NOPE9999`);
    expect(probe4.status).toBe(429);
    expect((await probe4.json()).code).toBe('rate-limited');
  });

  it('rejects WebSocket Upgrade / CONNECT / malformed HTTP frames cleanly and cleans up abruptly reset SSE sockets', async () => {
    const { instance, status, baseUrl, hostKey } = await startStandalone();

    // 1. WebSocket upgrade + trailing malformed binary frames -> 426 Upgrade Required
    const wsUpgradeResp = await rawTcpExchange(
      status.port,
      `GET /api/district/rooms/ABCD1234/events HTTP/1.1\r\nHost: 127.0.0.1:${status.port}\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n\x81\xfe\xff\xffBADFRAME`,
      { waitMs: 1200 }
    );
    expect(wsUpgradeResp).toContain('426 Upgrade Required');
    expect(wsUpgradeResp).toContain('upgrade-not-supported');

    // 2. Malformed raw HTTP garbage -> 400 Bad Request, server stays alive
    const garbageResp = await rawTcpExchange(status.port, 'NOT_HTTP \x00\xff GARBAGE\r\n\r\n', { waitMs: 1200 });
    expect(garbageResp).toContain('400 Bad Request');

    // 3. HTTP CONNECT tunnel probe -> 405 Method Not Allowed
    const connectResp = await rawTcpExchange(status.port, 'CONNECT evil.example:443 HTTP/1.1\r\nHost: evil.example:443\r\n\r\n', { waitMs: 1200 });
    expect(connectResp).toContain('405 Method Not Allowed');

    // 4. Server remains completely healthy and cleans up abruptly reset SSE connections
    const created = await fetch(baseUrl + '/api/district/rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${hostKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Resilience Room' }),
    }).then((r) => r.json());

    await new Promise((resolve, reject) => {
      const sock = net.createConnection({ host: '127.0.0.1', port: status.port }, () => {
        sock.write(
          `GET /api/district/rooms/${created.room.code}/events HTTP/1.1\r\nHost: 127.0.0.1:${status.port}\r\nAuthorization: Bearer ${created.hostToken}\r\n\r\n`
        );
      });
      sock.once('data', () => {
        expect(instance.getStatus().activeSubscribers).toBe(1);
        sock.destroy();
        setTimeout(resolve, 60);
      });
      sock.on('error', reject);
    });
    expect(instance.getStatus().activeSubscribers).toBe(0);
  });
});
