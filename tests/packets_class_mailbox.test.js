import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

// Same real Code.gs + in-memory Google services as the main inbox tests.
const gs = readFileSync('apps_script/session_mailbox/Code.gs', 'utf8');
const fixture = readFileSync('tests/class_mailbox_submission_pickup.test.js', 'utf8');
const from = indexOfOrThrow(fixture, 'function makeSandbox('), to = indexOfOrThrow(fixture, 'const PACK = ', { from: from });
if (from < 0 || to < from) throw new Error('Mailbox test fixture moved');
const makeSandbox = new Function('gsSource', 'expect', fixture.slice(from, to) + '; return makeSandbox;')(gs, expect);
const clientCode = readFileSync('packets_class_mailbox.js', 'utf8');
const url = 'https://script.google.com/a/macros/example.test/s/synthetic-id_11/exec';
const expiry = () => new Date(Date.now() + 86400000).toISOString();
const lesson = {
  schema: 'alloflow-take-home-lesson/v2', classCode: 'BlueFox', lessonId: 'original', mode: 'practice',
  blocks: [{ activity: 'isolation', items: [{ word: 'fish' }] }], submit: null, homeLanguages: ['fr'],
  defaultTools: { size: 2 }, classCredits: ['École 🦊']
};

function setup(modify = (_, reply) => reply) {
  const box = makeSandbox(), calls = [];
  const window = {
    crypto: webcrypto,
    async fetch(target, init) {
      expect(target).toBe(url);
      expect(init).toMatchObject({ method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer' });
      expect(init.signal).toBeTruthy();
      const payload = JSON.parse(init.body);
      calls.push(payload);
      const reply = modify(payload, box.call(payload));
      return { ok: true, json: async () => reply };
    }
  };
  new Function('window', 'module', clientCode)(window, undefined);
  expect(calls).toEqual([]);
  const api = window.AlloPacketClassMailbox;
  return { ...box, calls, api, connect: () => api.connect(url, box.admin) };
}

function submit(box, target, label, override = {}) {
  const id = target.packId;
  const data = JSON.stringify({
    kind: 'alloflow-take-home-submission', assignmentId: id, studentName: label,
    takeHomeResult: {
      kind: 'alloflow-take-home-result', lessonId: id, packet: { id }, finishedAt: new Date().toISOString(),
      testPadding: 'x'.repeat(180000)
    }, ...override
  });
  const sid = 'SUB-' + webcrypto.randomUUID();
  let receipt;
  for (let i = 0; i < data.length; i += 60000) {
    receipt = box.call({ a: 'putsubmission', id, k: target.secret, sid, part: i / 60000 + 1,
      of: Math.ceil(data.length / 60000), data: data.slice(i, i + 60000) });
  }
  expect(receipt.ok).toBe(true);
  return receipt.filename;
}
const decode = f => Buffer.from(f.slice('#practice='.length), 'base64url').toString();
const encode = arr => '#practice=' + Buffer.from(JSON.stringify(arr)).toString('base64url');

describe('Packets class practice via Class Mailbox', () => {
  it('tests Drive after teacher authentication, and stops on a failed check', async () => {
    const box = setup((p, r) => p.a === 'checkdrive' ? { ok: false, e: 'drive-migration' } : r);
    await expect(box.connect()).rejects.toThrow('mailbox_folder_id');
    expect(box.calls.map(q => q.a)).toEqual(['hello', 'auth', 'checkdrive']);
    expect([...box.driveFiles.keys()]).toEqual([]);
  });

  it('finds an old return behind 300 unrelated files and follows additional matching pages only', async () => {
    const box = setup(), client = await box.connect();
    const one = await client.publish(lesson, expiry());
    const target = (await box.api.open(one.fragment)).submit;
    const old = submit(box, target, 'BlueFox');
    const index = box.driveFiles.get('submissions-index.json');
    const data = JSON.parse(index.content);
    const extra = Array.from({length: 300}, (_, i) => ({ n: 'submission-Other-' + i + '.json',
      kind: 'homework', src: 'PK-' + webcrypto.randomUUID(), at: Date.now() + i }));
    data.scannedAt = Date.now();
    data.items.push(...extra);
    index.content = JSON.stringify(data);
    expect((await client.collect([one.packId])).map(r => r.name)).toEqual([old]);
    expect(box.calls.filter(c => c.a === 'getsubmission').every(c => c.n === old)).toBe(true);
    extra.forEach(row => { row.src = one.packId; });
    index.content = JSON.stringify(data);
    const rows = await client.collect([one.packId], extra.map(row => row.n));
    expect(rows.map(r => r.name)).toEqual([old]);
    expect(rows.incomplete).toBe(false);
    expect(box.calls.filter(c => c.a === 'listsubmissions').at(-1).before).toBe(extra[0].n);
  });

  it('publishes individual, expiring data links, opens them without the owner token and revokes just one', async () => {
    expect(Object.keys(createRequire(import.meta.url)('../packets_class_mailbox.js'))).toEqual(['connect', 'open']);
    const box = setup(), client = await box.connect();
    const input = { ...lesson, audio: { fish: 'a'.repeat(350000) } };
    const when = expiry();
    const one = await client.publish(input, when);
    const two = await client.publish({ ...lesson, classCode: 'Otter' }, when);
    expect(one.packId).not.toBe(two.packId);
    expect(one.fragment).toMatch(/^#practice=[a-zA-Z0-9_-]+$/);
    expect(decode(one.fragment)).not.toContain(box.admin);
    expect(decode(one.fragment)).not.toContain('BlueFox');
    const uploads = box.calls.filter(c => c.a === 'putpack' && c.id === one.packId);
    expect(uploads.length).toBeGreaterThan(3);
    for (const p of uploads) {
      expect(p.title).not.toContain('BlueFox');
      expect(p.data).not.toContain(box.admin);
      expect(Buffer.byteLength(p.data, 'utf8')).toBeLessThanOrEqual(90 * 1024);
    }
    const opened = await box.api.open(one.fragment);
    expect(opened.lesson).toEqual({ ...input, lessonId: one.packId });
    expect(opened.submit).toMatchObject({ packId: one.packId, auto: true, url, expiresAt: when });
    expect(box.calls.filter(c => c.a === 'getpack').every(c => !c.admin)).toBe(true);
    expect(input.lessonId).toBe('original');
    await client.revoke(one.packId);
    await expect(box.api.open(one.fragment)).rejects.toThrow('closed');
    expect((await box.api.open(two.fragment)).lesson.classCode).toBe('Otter');
  });

  it('retrieves only matching submissions, checks server receipts, skips prior files and never marks them read', async () => {
    const box = setup(), client = await box.connect();
    const one = await client.publish(lesson, expiry());
    const two = await client.publish({ ...lesson, classCode: 'Otter' }, expiry());
    const a = (await box.api.open(one.fragment)).submit, b = (await box.api.open(two.fragment)).submit;
    const wanted = submit(box, a, 'BlueFox');
    const other = submit(box, b, 'Otter', { assignmentId: a.packId });
    submit(box, a, 'BlueFox', { assignmentId: b.packId });
    const badReceipt = submit(box, a, 'BlueFox');
    const entry = box.driveFiles.get(badReceipt);
    const badData = JSON.parse(entry.content);
    badData.mailboxReceipt.sourceId = b.packId;
    entry.content = JSON.stringify(badData);
    const rows = await client.collect([one.packId], []);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: wanted, packId: one.packId, submission: { studentName: 'BlueFox' } });
    expect(rows.incomplete).toBe(true);
    expect(box.calls.filter(c => c.a === 'getsubmission' && c.n === wanted)).toHaveLength(2);
    expect(box.calls.some(c => c.n === other || c.a === 'marksubmissions')).toBe(false);
    expect(await client.collect([one.packId], [wanted, badReceipt])).toHaveLength(0);
    expect(box.calls.filter(c => c.a === 'getsubmission' && c.n === wanted)).toHaveLength(2);
    expect(box.call({ a: 'listsubmissions', admin: box.admin }).items).toHaveLength(4);
    box.driveFiles.delete(badReceipt);
    const afterMove = await client.collect([one.packId]);
    expect(afterMove.map(r => r.name)).toEqual([wanted]);
    expect(afterMove.incomplete).toBe(true);
  });

  it('rejects malformed addresses, mismatched lite tokens on full mailboxes, unowned connections and old scripts', async () => {
    const box = setup();
    for (const invalid of [url + '?token=1', url + '/more', url.replace('google.com', 'google.com.invalid'), 'http:' + url.slice(6)]) {
      await expect(box.api.connect(invalid, box.admin)).rejects.toThrow('address');
    }
    await expect(box.api.connect(url, 'lite1_' + box.admin)).rejects.toThrow('token');
    expect(box.calls.map(c => c.a)).toEqual(['hello']);
    box.calls.length = 0;
    await expect(box.api.connect(url, 'z'.repeat(40))).rejects.toThrow('token');
    expect(box.calls.map(c => c.a)).toEqual(['hello', 'auth']);
    const old = setup(() => ({ ok: true, v: 28 }));
    await expect(old.connect()).rejects.toThrow('29');
    expect(old.calls).toEqual([{ a: 'hello' }]);
  });

  it('checks size, expiry, isolation and practice mode before upload, and rejects malformed links before fetching', async () => {
    const box = setup(), client = await box.connect();
    for (const fields of [{ classCode: '' }, { mode: 'probe' }, { helpPlan: { mode: 'check' } }, { students: ['Otter'] },
      { blocks: [] }, { submit: { url } }, { classCode: '<img>' }, { profile: {} }, { admin: box.admin }]) {
      await expect(client.publish({ ...lesson, ...fields }, expiry())).rejects.toThrow('practice');
    }
    await expect(client.publish(lesson, '2020-01-01')).rejects.toThrow('future');
    await expect(client.publish({ ...lesson, audio: 'x'.repeat(8 * 1024 * 1024) }, expiry())).rejects.toThrow('large');
    expect(box.calls.map(c => c.a)).toEqual(['hello', 'auth', 'checkdrive']);
    const one = await client.publish(lesson, expiry());
    const link = JSON.parse(decode(one.fragment));
    for (const [i, value] of [[0, 'https://example.test/'], [1, 'PK-short'], [2, 'x'], [3, new Date(0).toISOString()], [4, 'tampered']]) {
      const changed = link.slice();
      changed[i] = value;
      await expect(box.api.open(encode(changed))).rejects.toThrow();
    }
    expect(box.calls.some(c => c.a === 'getpack')).toBe(false);
    link[4] = '0'.repeat(64);
    await expect(box.api.open(encode(link))).rejects.toThrow('incomplete');
  });

  it('checks chunk receipts and recovers a lost final reply by reading back the exact uploaded data', async () => {
    const truncated = setup((c, r) => c.a === 'putpack' ? { ...r, part: 8 } : r);
    const client = await truncated.connect();
    await expect(client.publish({ ...lesson, audio: 'a'.repeat(100000) }, expiry())).rejects.toThrow('incomplete');
    expect(truncated.calls.filter(c => c.a === 'putpack')).toHaveLength(1);
    const disconnected = setup((c, r) => {
      if (c.a === 'putpack' && c.part === c.of) throw new Error('connection interrupted');
      return r;
    });
    const other = await disconnected.connect();
    const saved = await other.publish(lesson, expiry());
    expect(disconnected.calls.filter(c => c.a === 'putpack')).toHaveLength(1);
    expect((await disconnected.api.open(saved.fragment)).lesson.classCode).toBe('BlueFox');
    const broken = setup((c, r) => c.a === 'getpack' ? { ...r, data: r.data.slice(1) } : r);
    const fresh = await (await broken.connect()).publish(lesson, expiry());
    await expect(broken.api.open(fresh.fragment)).rejects.toThrow('incomplete');
  });

  async function liteFixture() {
    const vm = await import('node:vm');
    const { createHmac, randomUUID } = await import('node:crypto');
    const liteSource = createRequire(import.meta.url)('../dev-tools/build_mailbox_lite.cjs')();
    const liteAdmin = 'lite1_' + 'a'.repeat(64);
    const cache = new Map(), props = new Map(), deadlines = new Map();
    let time = Date.now();
    class Clock extends Date { static now() { return time; } }
    const get = k => deadlines.get(k) <= time ? null : cache.get(k) ?? null;
    const ctx = {
      Date: Clock,
      CacheService: { getScriptCache: () => ({
        get, put: (k, v, ttl) => { cache.set(k, v); deadlines.set(k, time + ttl * 1000); },
        remove: k => cache.delete(k), removeAll: keys => keys.forEach(k => cache.delete(k)),
        getAll: keys => Object.fromEntries(keys.map(k => [k, get(k)]))
      }) },
      PropertiesService: { getScriptProperties: () => ({
        getProperty: k => props.get(k) ?? null, setProperty: (k, v) => props.set(k, v),
        getProperties: () => Object.fromEntries(props), deleteProperty: k => props.delete(k)
      }) },
      LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
      Utilities: { getUuid: randomUUID, computeHmacSha256Signature: (s, k) => createHmac('sha256', k).update(s).digest(),
        base64EncodeWebSafe: b => b.toString('base64url') },
      ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ setMimeType: () => JSON.parse(s) }) }
    };
    vm.runInNewContext(liteSource.replace("PRECONFIGURED_ADMIN_TOKEN = ''", "PRECONFIGURED_ADMIN_TOKEN = '" + liteAdmin + "'"), ctx);
    const calls = [];
    const liteWindow = {
      crypto: webcrypto,
      async fetch(target, init) {
        expect(target).toBe(url);
        const payload = JSON.parse(init.body);
        calls.push(payload);
        const reply = ctx.doPost({ postData: { contents: init.body } });
        return { ok: true, json: async () => reply };
      }
    };
    new Function('window', 'module', 'Date', clientCode)(liteWindow, undefined, Clock);
    const api = liteWindow.AlloPacketClassMailbox;
    const client = await api.connect(url, liteAdmin);
    return { client, api, calls, cache, deadlines, props, now: Clock.now,
      advance: minutes => { time += minutes * 60000; } };
  }

  it('retains encrypted parts and returns past 45 minutes, catches a racing send and detects eviction', async () => {
    const { client, api, calls, cache, props, deadlines, now, advance } = await liteFixture();
    const end = new Date(now() + 4 * 3600000).toISOString();
    const one = await client.publish({ ...lesson, practiceNotes: '"'.repeat(82000) }, end);
    const code = calls.find(c => c.a === 'open').c;
    const opened = await api.open(one.fragment);
    const text = JSON.stringify({ kind: 'alloflow-take-home-submission', assignmentId: one.packId,
      takeHomeResult: { kind: 'alloflow-take-home-result', lessonId: one.packId, packet: { id: one.packId },
        finishedAt: new Date().toISOString(), answer: '学'.repeat(65000) } });
    await opened.submitLite('SUB-early', text);
    expect(deadlines.get('d:' + code + ':s')).toBe(Date.parse(end));
    expect(deadlines.get('m:' + code + ':up:1')).toBe(Date.parse(end));
    expect(JSON.stringify([...props])).not.toContain('学');
    advance(196);
    expect((await api.open(one.fragment)).lesson.practiceNotes).toHaveLength(82000);
    expect(await client.collect([one.packId])).toHaveLength(1);
    await opened.submitLite('SUB-late', text);
    await expect(client.revoke(one.packId)).rejects.toThrow(/New work arrived/);
    expect(await client.collect([one.packId])).toHaveLength(2);
    cache.delete('m:' + code + ':up:1');
    cache.delete('n:' + code + ':up');
    const partial = await client.collect([one.packId]);
    expect(partial.incomplete).toBe(true);
    expect(partial.map(r => r.name)).toEqual(['lite-SUB-late.json']);
    cache.delete('m:' + code + ':down:1');
    await expect(api.open(one.fragment)).rejects.toThrow(/parts/);
    advance(44);
    await expect(api.open(one.fragment)).rejects.toThrow(/closed/);
    expect((await client.collect([one.packId])).incomplete).toBe(true);
  });

  it('runs an encrypted same-day publish, open, return and collect loop over Mailbox Lite without Drive scopes', async () => {
    const { client, api, calls } = await liteFixture();
    expect(client.mode).toBe('lite');
    expect(client.maxHours).toBe(6);

    const soon = new Date(Date.now() + 2 * 3600000).toISOString();
    await expect(client.publish(lesson, new Date(Date.now() + 24 * 3600000).toISOString())).rejects.toThrow('6 hours');
    await expect(client.publish({ ...lesson, audio: 'x'.repeat(260000) }, soon)).rejects.toThrow('too large for Mailbox Lite');

    const one = await client.publish(lesson, soon);
    expect(one.mode).toBe('lite');
    expect(one.fragment).toMatch(/^#practice_lite=[A-Za-z0-9_-]+$/);
    const wireAfterPublish = JSON.stringify(calls);
    expect(wireAfterPublish).not.toContain('BlueFox');
    expect(wireAfterPublish).not.toContain('fish');

    const opened = await api.open(one.fragment);
    expect(opened.lesson).toEqual({ ...lesson, lessonId: one.packId });
    expect(opened.submit).toMatchObject({ packId: one.packId, auto: true, lite: true, url, expiresAt: soon });
    expect(typeof opened.submitLite).toBe('function');

    const submissionJson = JSON.stringify({
      kind: 'alloflow-take-home-submission',
      schemaVersion: 1,
      studentName: 'BlueFox',
      assignmentId: one.packId,
      takeHomeResult: {
        kind: 'alloflow-take-home-result',
        lessonId: one.packId,
        packet: { id: one.packId },
        finishedAt: new Date().toISOString(),
        summary: { correct: 1, total: 1 }
      }
    });
    const receipt = await opened.submitLite('SUB-lite-1', submissionJson);
    expect(receipt).toEqual({ ok: true, filename: 'lite-SUB-lite-1.json' });
    expect(JSON.stringify(calls.filter(c => c.a === 'send'))).not.toContain('BlueFox');

    const rows = await client.collect([one.packId], []);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      name: 'lite-SUB-lite-1.json',
      packId: one.packId,
      submission: {
        studentName: 'BlueFox',
        mailboxReceipt: { sourceKind: 'homework', sourceId: one.packId }
      }
    });
    expect(await client.collect([one.packId], ['lite-SUB-lite-1.json'])).toHaveLength(0);

    const two = await client.publish({ ...lesson, classCode: 'Otter' }, soon);
    const roster = await client.publishClassRoster([
      { code: 'BlueFox', fragment: one.fragment },
      { code: 'Otter', fragment: two.fragment }
    ], soon, { pin: '4829' });
    expect(roster.fragment).toMatch(/^#practice_class=[A-Za-z0-9_-]+$/);
    expect(roster.count).toBe(2);
    expect(JSON.stringify(calls)).not.toContain('4829');
    expect(JSON.stringify(calls)).not.toContain('Otter');

    const picked = await api.open(roster.fragment);
    expect(picked.kind).toBe('class-roster');
    expect(picked.pin).toBe('4829');
    expect(picked.entries.map(e => e.code)).toEqual(['BlueFox', 'Otter']);
    const otterLesson = await api.open(picked.entries[1].fragment);
    expect(otterLesson.lesson.classCode).toBe('Otter');

    await client.revokeClassRoster();
    await expect(api.open(roster.fragment)).rejects.toThrow('closed');

    await client.revoke(one.packId);
    await expect(api.open(one.fragment)).rejects.toThrow('closed');
  });
});
