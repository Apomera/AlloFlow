import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';

// Same real Code.gs + in-memory Google services as the main inbox tests.
const gs = readFileSync('apps_script/session_mailbox/Code.gs', 'utf8');
const fixture = readFileSync('tests/class_mailbox_submission_pickup.test.js', 'utf8');
const from = fixture.indexOf('function makeSandbox('), to = fixture.indexOf('const PACK = ', from);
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

  it('rejects malformed addresses, lite mailboxes, unowned connections and old scripts', async () => {
    const box = setup();
    for (const invalid of [url + '?token=1', url + '/more', url.replace('google.com', 'google.com.invalid'), 'http:' + url.slice(6)]) {
      await expect(box.api.connect(invalid, box.admin)).rejects.toThrow('address');
    }
    await expect(box.api.connect(url, 'lite1_' + box.admin)).rejects.toThrow('token');
    expect(box.calls).toHaveLength(0);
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
    expect(box.calls).toHaveLength(2);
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
});
