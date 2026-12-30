// District relay fallback (TURN): off by default, issued only by a district's own relay, short-lived,
// only for a class that is open, and never asked of AlloFlow's shared relay.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createHmac, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import worker, { LiveShareRoom } from '../services/live-share-matchmaker/src/index.js';

beforeAll(() => { if (!globalThis.crypto?.subtle) vi.stubGlobal('crypto', webcrypto); });
afterAll(() => vi.unstubAllGlobals());

const ORIGIN = 'https://district.example';
const ROOM = 'b_' + 'A'.repeat(32);
const SECRET = 'S'.repeat(43);

function createFakeDoCtx() {
  const sockets = [];
  const forbidden = () => { throw new Error('FORBIDDEN: Matchmaker must NEVER touch storage'); };
  return {
    storage: { put: vi.fn(forbidden), get: vi.fn(forbidden), delete: vi.fn(forbidden), list: vi.fn(forbidden), setAlarm: vi.fn() },
    acceptWebSocket(ws, tags = []) { sockets.push({ ws, tags: [...tags] }); },
    getWebSockets(tag) { return sockets.filter(e => !e.ws.closed && (!tag || e.tags.includes(tag))).map(e => e.ws); }
  };
}

function makeEnv(extra = {}) {
  const rooms = new Map();
  return {
    ALLOWED_ORIGINS: ORIGIN,
    LIVE_SHARE_ROOMS: {
      idFromName: name => name,
      get: id => { if (!rooms.has(id)) rooms.set(id, new LiveShareRoom(createFakeDoCtx(), extra)); return rooms.get(id); }
    },
    ...extra
  };
}

const post = (env, path, body, origin = ORIGIN) => worker.fetch(new Request('https://relay.district.org' + path, {
  method: 'POST', headers: { Origin: origin, 'content-type': 'application/json' }, body: JSON.stringify(body)
}), env);
const openClass = (env, room = ROOM) => post(env, '/signal/open', { room, role: 'teacher', secret: SECRET });
const health = async env => (await worker.fetch(new Request('https://relay.district.org/health', { headers: { Origin: ORIGIN } }), env)).json();

describe('relay worker /ice', () => {
  it('is off by default and says so', async () => {
    const env = makeEnv();
    const r = await post(env, '/ice', { room: ROOM, secret: SECRET });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ turn: false, iceServers: [] });
    expect((await health(env)).features).not.toContain('district-turn');
  });

  it('issues short-lived shared-secret credentials only for an open class with its secret', async () => {
    const env = makeEnv({ TURN_SHARED_SECRET: 'district-secret', TURN_URLS: 'turns:turn.district.org:443?transport=tcp, http://bad' });
    expect((await health(env)).features).toContain('district-turn');
    expect((await post(env, '/ice', { room: ROOM, secret: SECRET })).status).toBe(403);
    const opening = await openClass(env);
    expect(opening.status).toBe(200);
    expect((await opening.json()).districtTurn).toBe(true);
    expect((await post(env, '/ice', { room: ROOM, secret: 'W'.repeat(43) })).status).toBe(403);
    expect((await post(env, '/ice', { room: ROOM, secret: SECRET }, 'https://evil.example')).status).toBe(403);
    const r = await post(env, '/ice', { room: ROOM, secret: SECRET });
    expect(r.status).toBe(200);
    const body = await r.json();
    expect(body.turn).toBe(true);
    const server = body.iceServers[0];
    expect(server.urls).toEqual(['turns:turn.district.org:443?transport=tcp']);
    const expiry = Number(server.username.split(':')[0]);
    expect(Math.abs(expiry - (Date.now() / 1000 + 7200))).toBeLessThan(5);
    expect(server.credential).toBe(createHmac('sha1', 'district-secret').update(server.username).digest('base64'));
  });

  it('does not enable TURN for a shared host, wildcard-only origin, bad ports or unconfigured class', async () => {
    const settings = { TURN_SHARED_SECRET: 'synthetic', TURN_URLS: 'turns:turn.example:443?transport=tcp' };
    const env = makeEnv(settings);
    expect((await (await openClass(makeEnv())).json()).districtTurn).toBeUndefined();
    await openClass(env);
    for (const host of ['signal.alloflow.dev', 'alloflow-live-share-matchmaker.aaron-pomeranz.workers.dev']) {
      const r = await worker.fetch(new Request('https://' + host + '/ice', {
        method: 'POST', headers: { Origin: ORIGIN }, body: JSON.stringify({ room: ROOM, secret: SECRET })
      }), env);
      expect((await r.json()).turn).toBe(false);
    }
    expect((await post({ ...env, ALLOWED_ORIGINS: '*' }, '/ice', { room: ROOM, secret: SECRET })).status).toBe(403);
    const invalid = makeEnv({ ...settings, TURN_URLS: 'turn:bad:053,turn:bad:99999,turn:bad@evil:123,stun:server' });
    expect((await health(invalid)).features).not.toContain('district-turn');
    expect((await post(env, '/ice', { room: ROOM, secret: 'x'.repeat(3000) })).status).toBe(413);
  });

  it('bounds credential issuance for an active room and uses no secret in the internal URL', async () => {
    const env = makeEnv({ TURN_SHARED_SECRET: 'synthetic', TURN_URLS: 'turns:turn.example:443', MAX_ROOM_TTL_MS: 60000, MAX_PEERS_PER_ROOM: 1 });
    await openClass(env);
    const room = env.LIVE_SHARE_ROOMS.get(ROOM);
    const check = vi.spyOn(room, 'fetch');
    for (let i = 0; i < 4; i++) {
      const result = await post(env, '/ice', { room: ROOM, secret: SECRET });
      expect(result.status).toBe(200);
      expect(result.headers.get('cache-control')).toBe('no-store');
      expect((await result.json()).ttl).toBeLessThanOrEqual(60);
    }
    expect((await post(env, '/ice', { room: ROOM, secret: SECRET })).status).toBe(429);
    expect(check.mock.calls.every(([r]) => r.url === 'https://room.internal/ice-check' && r.method === 'POST')).toBe(true);
  });

  it('uses the district Cloudflare TURN key, caps the lifetime and drops port 53', async () => {
    const realFetch = globalThis.fetch;
    const calls = [];
    globalThis.fetch = vi.fn(async (url, init) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ iceServers: [{ urls: ['turn:turn.cloudflare.com:53?transport=udp', 'turns:turn.cloudflare.com:443?transport=tcp'], username: 'u', credential: 'c' }] }), { status: 201 });
    });
    try {
      const env = makeEnv({ TURN_KEY_ID: 'key123', TURN_KEY_API_TOKEN: 'tok', TURN_TTL_SECONDS: '999999' });
      await openClass(env);
      const r = await post(env, '/ice', { room: ROOM, secret: SECRET });
      expect(r.status).toBe(200);
      const body = await r.json();
      expect(calls[0].url).toBe('https://rtc.live.cloudflare.com/v1/turn/keys/key123/credentials/generate-ice-servers');
      expect(calls[0].init.headers.authorization).toBe('Bearer tok');
      expect(JSON.parse(calls[0].init.body).ttl).toBeLessThanOrEqual(21600);
      expect(JSON.parse(calls[0].init.body).ttl).toBeGreaterThan(21590);
      expect(calls[0].init.redirect).toBe('error');
      expect(body.iceServers[0].urls).toEqual(['turns:turn.cloudflare.com:443?transport=tcp']);
    } finally {
      globalThis.fetch = realFetch;
    }
  });
});

describe('Live Share client relay fallback', () => {
  const src = readFileSync('live_share_source.jsx', 'utf8').split(/\r?\n/);
  const from = (prefix) => src.findIndex(l => l.startsWith(prefix));
  const sanStart = from('function sanitizeLiveShareMatchmakerUrl');
  const sanEnd = sanStart + src.slice(sanStart).indexOf('}'); // allow-raw-slice: array of lines
  const code = [
    src[from('const LIVE_SHARE_DEFAULT_MATCHMAKER_URL')],
    src[from('const LIVE_SHARE_LEGACY_DEFAULT_MATCHMAKER_URL')],
    src.slice(sanStart, sanEnd + 1).join('\n'),
    src.slice(from('const _LS_DISTRICT_ICE_OFF'), from('function _lsIsUnreachableStudentHost')).join('\n'),
    'globalThis.H = { _lsDistrictIceUrl, _lsCleanIceServers, _lsFetchDistrictIce, _lsWithDistrictIce };'
  ].join('\n');
  const ctx = vm.createContext({ URL, AbortController, TextDecoder, setTimeout, clearTimeout });
  vm.runInContext(code, ctx);
  const H = ctx.H;
  const plain = (x) => JSON.parse(JSON.stringify(x));

  it('never asks the shared relay, and asks a district relay at /ice', async () => {
    expect(H._lsDistrictIceUrl('wss://signal.alloflow.dev/ws')).toBe('');
    expect(H._lsDistrictIceUrl('wss://alloflow-live-share-matchmaker.aaron-pomeranz.workers.dev/ws')).toBe('');
    expect(H._lsDistrictIceUrl('wss://signal.alloflow.dev.:8443/my/ws')).toBe('');
    expect(H._lsDistrictIceUrl('ws://localhost/ws')).toBe('');
    expect(H._lsDistrictIceUrl('relay.district.org')).toBe('https://relay.district.org/ice');
    const spy = vi.fn();
    expect(plain(await H._lsFetchDistrictIce('wss://signal.alloflow.dev/ws', ROOM, SECRET, spy))).toEqual({ servers: [], final: true });
    expect(spy).not.toHaveBeenCalled();
  });

  it('keeps only TURN servers with credentials and adds them after the usual servers', async () => {
    const rejected = { urls: ['stun:other', 'turn:t:53', 'turn:t:0', 'turns:t:443?transport=udp'], username: 'test', credential: 'test' };
    const cleaned = plain(H._lsCleanIceServers([rejected, { urls: 'https://evil' }, { urls: 'turn:x:3478' }, { urls: 'turns:t:443', username: 'u', credential: 'c' }]));
    expect(cleaned).toEqual([{ urls: ['turns:t:443'], username: 'u', credential: 'c' }]);
    const base = { iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] };
    const merged = await H._lsWithDistrictIce(base, Promise.resolve({ servers: cleaned, final: true }));
    expect(plain(merged.iceServers)).toEqual([{ urls: 'stun:stun.cloudflare.com:3478' }, ...cleaned]);
    expect(await H._lsWithDistrictIce(base, new Promise(() => {}), 20)).toBe(base);
  });

  it('gets working credentials from the real worker once the class is open', async () => {
    const env = makeEnv({ TURN_SHARED_SECRET: 'k', TURN_URLS: 'turns:turn.district.org:443?transport=tcp' });
    const viaWorker = (url, init) => worker.fetch(new Request(url, { ...init, headers: { ...init.headers, Origin: ORIGIN } }), env);
    expect(plain(await H._lsFetchDistrictIce('relay.district.org', ROOM, SECRET, viaWorker))).toEqual({ servers: [], final: false });
    await openClass(env);
    const got = plain(await H._lsFetchDistrictIce('relay.district.org', ROOM, SECRET, viaWorker));
    expect(got.final).toBe(true);
    expect(got.servers[0].urls).toEqual(['turns:turn.district.org:443?transport=tcp']);
  });
});
