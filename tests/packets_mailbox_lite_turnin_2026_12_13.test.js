import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const lite = require('../packets_mailbox_lite_turnin.js');

const SAMPLE_URL = 'https://script.google.com/macros/s/AKfycbx1234567890abcdef/exec';
const DOMAIN_URL = 'https://script.google.com/a/macros/portlandschools.org/s/AKfycbx1234567890abcdef/exec';
const ADMIN_TOKEN = 'lite1_0123456789abcdef0123456789abcdef';

describe('Mailbox Lite live turn-in for Packets & local folder storage', () => {
  it('generates valid room codes, 256-bit room keys, and lh1_ join proofs matching Mailbox Lite', async () => {
    const code = lite.generateRoomCode();
    const key = lite.generateRoomKey();
    expect(code).toMatch(/^[A-Z0-9]{6}$/);
    expect(key).toMatch(/^L1\.[a-f0-9]{64}$/);
    const proof = await lite.deriveJoinProof(code, key);
    expect(proof).toMatch(/^lh1_[A-Za-z0-9_-]{43}$/);
    const proof2 = await lite.deriveJoinProof(code, key);
    expect(proof2).toBe(proof);
  });

  it('encrypts and decrypts E1 AES-256-GCM boxes and rejects tampered or wrong-key boxes', async () => {
    const key1 = lite.generateRoomKey();
    const key2 = lite.generateRoomKey();
    const payload = {
      kind: 'packets-lite-return/1',
      id: 'sub-001',
      name: 'blue-fox-reading.json',
      type: 'application/json',
      text: JSON.stringify({ learner: 'Blue Fox', correct: 7, total: 8 }),
      sentAt: 1734144000000
    };
    const box = await lite.encryptBox(key1, payload);
    expect(box).toMatch(/^E1\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{23,}$/);
    expect(box).not.toContain('Blue Fox');
    expect(box).not.toContain('blue-fox-reading');

    const decoded = await lite.decryptBox(key1, box);
    expect(decoded).toEqual(payload);

    // Wrong key fails closed
    expect(await lite.decryptBox(key2, box)).toBeNull();
    // Tampered ciphertext fails closed
    const tampered = box.slice(0, -4) + (box.endsWith('AAAA') ? 'BBBB' : 'AAAA');
    expect(await lite.decryptBox(key1, tampered)).toBeNull();
  });

  it('validates Apps Script endpoints and enforces optional district domain locks', () => {
    expect(lite.validateEndpoint(SAMPLE_URL).ok).toBe(true);
    expect(lite.validateEndpoint(DOMAIN_URL).ok).toBe(true);
    expect(lite.validateEndpoint(DOMAIN_URL, 'portlandschools.org').ok).toBe(true);
    expect(lite.validateEndpoint(SAMPLE_URL, 'portlandschools.org').ok).toBe(false);
    expect(lite.validateEndpoint('https://evil.example.com/exec').ok).toBe(false);
  });

  it('builds and parses student turn-in links with the encryption key strictly in the URL #fragment', () => {
    const key = lite.generateRoomKey();
    const urlStr = lite.buildStudentTurnInUrl('https://packets.portlandschools.org/packets-open.html', {
      endpoint: DOMAIN_URL,
      code: 'K7M4P2',
      roomKey: key
    });
    const parsedUrl = new URL(urlStr);
    expect(parsedUrl.search).toBe('');
    expect(parsedUrl.hash.startsWith('#lite-turnin=')).toBe(true);

    const parsed = lite.parseStudentTurnInHash(parsedUrl.hash);
    expect(parsed).toEqual({ endpoint: DOMAIN_URL, code: 'K7M4P2', roomKey: key });
    expect(lite.parseStudentTurnInHash('#other=123')).toBeNull();
  });

  it('runs a full end-to-end encrypted open -> join -> send -> recv -> end cycle without exposing plaintext', async () => {
    const serverState = { sessions: {}, boxes: {}, seq: 0, seenBodies: [] };
    const mockFetch = async (_url, opts) => {
      const body = JSON.parse(opts.body);
      serverState.seenBodies.push(opts.body);
      const reply = (obj) => ({ ok: true, status: 200, text: async () => JSON.stringify(obj) });
      if (body.a === 'hello') return reply({ ok: true, v: 35, lite: true, liteCrypto: 1 });
      if (body.a === 'auth') return reply({ ok: true, admin: body.admin === ADMIN_TOKEN });
      if (body.a === 'open') {
        if (body.admin !== ADMIN_TOKEN) return reply({ ok: false, e: 'not-admin' });
        serverState.sessions[body.c] = { k: body.k };
        serverState.boxes[body.c] = [];
        return reply({ ok: true, t: Date.now() });
      }
      if (body.a === 'join') {
        const s = serverState.sessions[body.c];
        if (!s) return reply({ ok: false, e: 'no-session' });
        if (s.k !== body.k) return reply({ ok: false, e: 'denied' });
        return reply({ ok: true, uid: 'mb-student12345678', pt: 'lp1_validparticipanttoken123456', t: Date.now() });
      }
      if (body.a === 'send') {
        if (!serverState.sessions[body.c]) return reply({ ok: false, e: 'no-session' });
        serverState.seq++;
        serverState.boxes[body.c].push([serverState.seq, { i: serverState.seq, f: body.uid, t: Date.now(), v: body.v }]);
        return reply({ ok: true, i: serverState.seq });
      }
      if (body.a === 'recv') {
        const since = parseInt(body.since, 10) || 0;
        const msgs = (serverState.boxes[body.c] || []).filter(m => m[0] > since);
        const latest = serverState.seq;
        return reply({ ok: true, b: { up: { n: latest, m: msgs, latest } }, t: Date.now() });
      }
      if (body.a === 'end') {
        delete serverState.sessions[body.c];
        delete serverState.boxes[body.c];
        return reply({ ok: true });
      }
      return reply({ ok: false, e: 'live-only' });
    };

    const opened = await lite.openSession({ endpoint: SAMPLE_URL, adminToken: ADMIN_TOKEN, fetch: mockFetch });
    const resultJson = JSON.stringify({ learner: 'Cedar-14', activity: 'maze', correct: 9, total: 10 });

    const sent = await lite.sendStudentResult({
      endpoint: opened.endpoint,
      code: opened.code,
      roomKey: opened.roomKey,
      file: { name: 'Cedar-14-week1.json', type: 'application/json', text: resultJson },
      fetch: mockFetch
    });
    expect(sent.ok).toBe(true);

    // Server never saw plaintext student code name or result content
    const allWireTraffic = serverState.seenBodies.join('\n');
    expect(allWireTraffic).not.toContain('Cedar-14');
    expect(allWireTraffic).not.toContain('week1');

    const polled = await lite.pollReturns({
      endpoint: opened.endpoint,
      adminToken: ADMIN_TOKEN,
      code: opened.code,
      roomKey: opened.roomKey,
      since: 0,
      fetch: mockFetch
    });
    expect(polled.items).toHaveLength(1);
    expect(polled.items[0].codeName).toBe('Cedar-14');
    expect(polled.items[0].text).toBe(resultJson);
    expect(polled.nextSince).toBe(1);

    const closed = await lite.closeSession({
      endpoint: opened.endpoint,
      adminToken: ADMIN_TOKEN,
      code: opened.code,
      fetch: mockFetch
    });
    expect(closed).toBe(true);
  });

  it('saves and reloads collected student results in a designated local folder across sessions', async () => {
    const store = new Map();
    const mockDirHandle = {
      name: 'PHS-Pilot-Returns',
      async getFileHandle(name) {
        return {
          kind: 'file',
          name,
          async createWritable() {
            let buf = '';
            return {
              async write(chunk) { buf += String(chunk); },
              async close() { store.set(name, buf); }
            };
          }
        };
      },
      async *values() {
        for (const [name, content] of store.entries()) {
          yield {
            kind: 'file',
            name,
            async getFile() {
              return { lastModified: 1734144000000, async text() { return content; } };
            }
          };
        }
      }
    };

    const item = {
      id: 'sub-99aa11bb',
      codeName: 'Maple 04 / ESL',
      name: 'maple04.json',
      ext: 'json',
      text: JSON.stringify({ learner: 'Maple 04', score: 8 }),
      sentAt: Date.UTC(2026, 11, 13, 15, 0, 0)
    };
    const savedName = await lite.saveResultToFolder(mockDirHandle, item);
    expect(savedName).toMatch(/^2026-12-13_Maple-04-ESL_99aa11bb\.json$/);

    const loaded = await lite.loadSavedResultsFromFolder(mockDirHandle);
    expect(loaded).toHaveLength(1);
    expect(loaded[0].name).toBe(savedName);
    expect(loaded[0].text).toBe(item.text);
  });
});
