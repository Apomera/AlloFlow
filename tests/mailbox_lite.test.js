import { expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { createHmac, randomUUID, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const lite = createRequire(import.meta.url)('../dev-tools/build_mailbox_lite.cjs')();

function deploy(key, now = Date.now) {
  const cache = new Map(), props = new Map();
  const context = {
    Date: { now },
    CacheService: { getScriptCache: () => ({
      get: k => cache.get(k) ?? null, put: (k,v) => cache.set(k,v),
      remove: k => cache.delete(k), removeAll: keys => keys.forEach(k => cache.delete(k)),
      getAll: keys => Object.fromEntries(keys.map(k => [k,cache.get(k)]))
    }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: k => props.get(k) ?? null, setProperty: (k,v) => props.set(k,v),
      getProperties: () => Object.fromEntries(props), deleteProperty: k => props.delete(k)
    }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    Utilities: { getUuid: randomUUID, computeHmacSha256Signature: (s,k) => createHmac('sha256',k).update(s).digest(),
      base64EncodeWebSafe: b => b.toString('base64url') },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ setMimeType: () => JSON.parse(s) }) }
  };
  vm.runInNewContext(lite.replace("PRECONFIGURED_ADMIN_TOKEN = ''", "PRECONFIGURED_ADMIN_TOKEN = '" + key + "'"), context);
  return (a, fields = {}) => context.doPost({ postData: { contents: JSON.stringify({ a, c: 'LITE42', ...fields }) } });
}

it('keeps Drive, identity, outbound services and public enrollment out of Lite', () => {
  expect(lite).not.toMatch(/DriveApp|UrlFetchApp|Session\.|ScriptApp|GmailApp|FormApp|saveTokenNote/);
  const admin = 'lite1_' + 'a'.repeat(64), call = deploy(admin);
  expect(call('hello')).toMatchObject({ lite: true, liteCrypto: 1, delivery: [], activities: [] });
  expect(call('claim')).toMatchObject({ ok: false });
  expect(call('auth', { admin: 'wrong' }).admin).toBe(false);
  expect(call('auth', { admin }).admin).toBe(true);
  for (const a of ['deliver','putpack','putsubmission','fetchpage','getpack']) {
    expect(call(a, { admin }).e).toBe('live-only');
  }
  const rotated = call('rotateadmin', { admin }).admin;
  expect(rotated).toMatch(/^lite1_/);
  expect(call('auth', { admin }).admin).toBe(false);
  expect(call('auth', { admin: rotated }).admin).toBe(true);
});

const source = readFileSync('AlloFlowANTI.txt', 'utf8');
function section(start, end) {
  const i = source.indexOf(start), j = source.indexOf(end, i);
  if (i < 0 || j <= i) throw Error(start);
  return source.slice(i, j);
}
const url = 'https://script.google.com/macros/s/LitePilot/exec', c = 'LITE42';
const k = 'L1.' + 'a3'.repeat(32), admin = 'lite1_' + 'b'.repeat(64);
const codecWindow = {};
new Function('window', readFileSync('mailbox_lite_codec_module.js', 'utf8'))(codecWindow);
const codec = codecWindow.AlloModules.MailboxLiteCodec;
const client = new Function('crypto', 'window',
  section('function _alloBase64UrlEncode(', '// Self-contained homework packs:') +
  section('async function _alloLiteExchange(', 'async function _alloMailboxCallNow(') +
  section('function _alloCleanMailboxUrl(', '\n}') + '\n}' +
  section('function _alloReadMailboxEntryParam(', '// A saved student link') +
  section('function _buildAlloMailboxEntryUrl(', '// Retry transient mailbox') +
  'function _alloGetConfiguredStudentBaseUrl(){return "https://school.example/"} function _alloShareHostIsNotStudentReachable(){return false}' +
  'return { exchange: _alloLiteExchange, make: _buildAlloMailboxEntryUrl, parse: _alloReadMailboxEntryParam };'
);
const { exchange, make, parse } = client(webcrypto, {
  location: { href: 'https://school.example/' },
  __alloEnsureMailboxLiteCodec: async () => codec,
});

it('shares a cold codec per bridge, blocks failed loads and retries without sending plaintext', async () => {
  let loads = 0;
  const { exchange } = client(webcrypto, {
    async __alloEnsureMailboxLiteCodec() {
      if (++loads === 1) throw Error('offline');
      return codec;
    },
  });
  const bridge = { url, code: c, secret: k }, wire = [];
  const send = () => exchange(url, { a: 'send', c, admin, box: 'down', v: 'private' }, bridge, body => {
    wire.push(body);
    return { ok: true };
  });
  const full = { a: 'send', c, admin: 'full', v: 'legacy' };
  expect(await exchange(url, full, null, p => p)).toEqual(full);
  expect(loads).toBe(0);
  const failures = await Promise.allSettled([send(), send()]);
  expect(failures.map(x => x.reason.message)).toEqual(['offline', 'offline']);
  expect(loads).toBe(1);
  expect(wire).toHaveLength(0);
  await Promise.all([send(), send()]);
  expect(loads).toBe(2);
  expect(wire).toHaveLength(2);
  for (const body of wire) expect(body.v).toMatch(/^E1[.]/);
  expect(JSON.stringify(wire)).not.toContain('private');
});

it('does not transmit a queued Lite request after the host changes sessions', async () => {
  let resume;
  const pending = new Promise(resolve => { resume = resolve; });
  const bridge = { url, code: c, secret: k };
  const runtime = new Function('crypto', 'window', '_alloMbBridgeState', '_alloMailboxFetch',
    section('function _alloBase64UrlEncode(', '// Self-contained homework packs:') +
    section('async function _alloLiteExchange(', 'async function _alloMailboxFetch(') +
    'return { call: _alloMailboxCallNow, leave() { _alloMbBridgeState = null; } };'
  )(webcrypto, { __alloEnsureMailboxLiteCodec: () => pending }, bridge, () => { throw Error('unexpected transport'); });
  const result = runtime.call(url, { a: 'send', c, admin, box: 'down', v: 'private' });
  runtime.leave();
  resume(codec);
  await expect(result).rejects.toThrow('Mailbox Lite session changed.');
});

it('keeps the Lite room key in the fragment and preserves full mailbox links', () => {
  const link = make('allo_mb', { u: url, c, k });
  const qr = new URL(link);
  expect(qr.hash).toBe('#allo_mb=' + k);
  expect(JSON.parse(Buffer.from(qr.searchParams.get('allo_mb'), 'base64url'))).toEqual({ u: url, c, lite: 1 });
  expect(parse('allo_mb', link).k).toBe(k);
  expect(parse('allo_mb', link.split('#')[0])).toBeNull();
  const full = make('allo_mb', { u: url, c, k: 'original' });
  expect(new URL(full).hash).toBe('');
  expect(parse('allo_mb', full).k).toBe('original');
});

it('verifies the returning Lite participant before a new student bridge is active', async () => {
  const server = deploy(admin);
  const send = body => server(body.a, body);
  const teacher = { url, code: c, secret: k };
  await exchange(url, { a: 'open', c, admin, k }, null, send);
  await exchange(url, { a: 'dset', c, admin, p: 's', d: { currentResourceId: 'reader' } }, teacher, send);
  const { uid, pt } = await exchange(url, { a: 'join', c, k }, null, send);
  const reads = [];
  const call = new Function('crypto', 'window', '_alloMbBridgeState', '_alloMailboxFetch',
    section('function _alloBase64UrlEncode(', '// Self-contained homework packs:') +
    section('async function _alloLiteExchange(', 'async function _alloMailboxFetch(') +
    'return _alloMailboxCallNow;'
  )(webcrypto, { __alloEnsureMailboxLiteCodec: async () => codec }, null, (_, body) => {
    reads.push(body);
    return send(body);
  });
  const request = { a: 'dget', c, uid, pt, ps: [{ p: 's' }] };
  const probe = { url, code: c, secret: k, current: () => true };
  const result = await call(url, request, null, probe);
  expect(result.docs[0].d.currentResourceId).toBe('reader');
  expect(reads).toHaveLength(1);
  expect(JSON.stringify(reads)).not.toContain(k);
  await expect(call(url, request)).rejects.toThrow(/Lite session unavailable/);
  expect(reads).toHaveLength(1);
});

it('uses the production teacher start, preflight and QR with a fresh key and refuses old deployments', async () => {
  const handlers = readFileSync('host_handlers_source.jsx', 'utf8');
  const start = handlers.slice(handlers.indexOf('const startMailboxLiveSession ='), handlers.indexOf('const resumeMailboxLiveSession ='));
  const empty = new Function('user', 'studentAiPolicyForShare', 'studentProjectSettings', 'stripUndefined',
    section('const _mbEmptySessionShape =', '\n  };') + '\n}; return _mbEmptySessionShape;')({uid:'test-host'}, 'off', {}, x=>x);
  const server = deploy(admin), sent = [];
  let live, status, outdated = true;
  const noop = () => {};
  const deps = {
    mbConfig: { url, admin, v: 34 }, setMbBusy: noop, setMbStatus: msg => {status = msg;},
    setMbLive: value => { live = value; }, setMbMode: noop, setMbRoster: noop, warnLog: noop,
    setActiveSessionCode: noop, setShowSessionModal: noop, mbUpCursorRef: {}, mbSentPacksRef: {}, mbPackItemsRef: {},
    generateSessionCode: () => c, doc: noop, _mbEmptySessionShape: empty, _buildAlloMailboxEntryUrl: make,
    _alloMbInstallBridge: cfg => { deps._alloMbBridgeState = cfg; },
    _alloMbTeardownBridge: () => { deps._alloMbBridgeState = null; },
    _alloMailboxCall: (u, req) => exchange(u, req, deps._alloMbBridgeState, body => {
      sent.push(JSON.stringify(body));
      return outdated ? {ok:true} : server(body.a, body);
    }),
    setDoc: async (_, d) => {
      const bridge = deps._alloMbBridgeState;
      await deps._alloMailboxCall(url, { a:'open', c, admin, k:bridge.secret });
      bridge.code = c;
      await deps._alloMailboxCall(url, { a:'dset', p:'s', c, admin, d });
    }
  };
  const run = new Function('__d','window','localStorage', start + '\nreturn startMailboxLiveSession;')(deps,{crypto:webcrypto},{setItem:noop});
  await run();
  expect(status).toContain('Update your Lite');
  expect(live).toBeUndefined();
  outdated = false;
  await run();
  expect(status).toBe('');
  const first = parse('allo_mb',live.joinUrl);
  expect(first.k).toMatch(/^L1\.[0-9a-f]{64}$/);
  expect(sent.join('')).not.toContain(first.k);
  expect(sent.join('')).not.toContain('The Knowledge Keeper');
  await run();
  expect(parse('allo_mb',live.joinUrl).k).not.toBe(first.k);
});

it('keeps device-side validation of encrypted roster fields and quiz receipts aligned with the full script', () => {
  const full = readFileSync('apps_script/session_mailbox/Code.gs','utf8').replace(/\r\n/g,'\n');
  for (const [start,end] of [['validWsMetricNumber','validLiveHostPresenceValue'],['validParticipantReadingTheme','validQuizTeam']]) {
    const validators = full.slice(full.indexOf('function ' + start + '('),full.indexOf('function ' + end + '(')).trim();
    expect(readFileSync('mailbox_lite_codec_source.js', 'utf8').replace(/\r\n/g,'\n').replace(/^    /gm,'')).toContain(validators);
  }
});

it('exchanges encrypted polling messages, session docs, votes and participant-specific receipts', async () => {
  const server = deploy(admin), wire = [];
  const teacher = { url, code: c, secret: k }, student = { ...teacher };
  const call = (state, request) => exchange(url, { c, ...request }, state, body => {
    const reply = server(body.a, body);
    wire.push(JSON.stringify([body,reply]));
    return reply;
  });
  const host = (a, fields = {}) => call(teacher, { a, admin, ...fields });
  expect(server('open', { admin, k }).ok).toBe(false);
  expect((await host('open', { k })).ok).toBe(true);
  expect(server('join', { k: 'wrong' }).ok).toBe(false);
  const { uid, pt } = await call(null, { a: 'join', k });
  const other = await call(null, { a: 'join', k });
  const guest = (a, fields = {}) => call(student, { a, uid, pt, ...fields });
  const d = { democracy: { phase: 'voting', isActive: true, activeOptions: ['whale','seal'] },
    quizState: { questions: ['Test prompt'] }, roster: {}, lesson: { text: 'Read aloud' } };
  expect((await host('dset', { p: 's', d })).ok).toBe(true);
  const res = { kind: 'res', data: 'My secret lesson' };
  expect((await host('send', { box: 'down', v: res })).ok).toBe(true);
  const poll = await guest('recv', { box: 'down', ps: [{ p: 's' }] });
  expect(poll.b.down.m[0][1].v).toEqual(res);
  expect(poll.docs[0].d.lesson.text).toBe(d.lesson.text);
  expect(poll.docs[0].d.democracy.activeOptions).toEqual(d.democracy.activeOptions);
  const receipt = { activityId: 'q', questionIndex: 0, submittedAt: Date.now(), flow: 'assessment' };
  const patch = id => guest('dpatch', { p: 's', u: {
    ['democracy.votes.' + id]: 'whale', ['quizState.responseReceipts.' + id]: receipt,
    ['roster.' + id]: { uid: id, name: 'PineFox', xp: 750 }
  } });
  expect((await patch(other.uid)).ok).toBe(false);
  expect((await patch(uid)).ok).toBe(true);
  const read = async credentials => (await call(teacher, { a: 'dget', ...credentials, ps: [{ p: 's' }] })).docs[0].d;
  const snapshot = await read({admin});
  expect(snapshot.democracy.votes[uid]).toBe('whale');
  expect(snapshot.roster[uid].name).toBe('PineFox');
  expect(snapshot.quizState.responseReceipts[uid]).toEqual(receipt);
  expect((await read({uid: other.uid, pt: other.pt})).quizState.responseReceipts[uid]).toBeUndefined();
  await guest('send', { box: 'up', v: { kind: 'student', name: 'PineFox', uid: other.uid, hand: true } });
  expect((await host('recv', { box: 'up' })).b.up.m[0][1].v).toEqual({ kind: 'student', name: 'PineFox', uid, hand: true });
  for (const secret of [k, 'My secret lesson', 'PineFox', 'whale', 'Test prompt', 'Read aloud']) expect(wire.join('')).not.toContain(secret);
  expect((await guest('end')).ok).toBe(false);
  expect((await host('end')).ok).toBe(true);
  expect(server('join', { k }).ok).toBe(false);
});

// The Apps Script lock serializes commits here. This exercises the encrypted
// protocol and size limits, not Google's execution quotas or internet latency.
it.each([10, 20, 30])('keeps all %i synthetic voters and receipts during a polling burst', async size => {
  let time = Date.now();
  const server = deploy(admin, () => time);
  const teacher = { url, code:c, secret:k };
  const call = (state, req) => exchange(url, { c, ...req }, state, p => server(p.a, p));
  const host = req => call(teacher, {admin, ...req});
  await host({a:'open', k});
  const d = { roster:{}, quizState:{}, democracy:{ phase:'voting', isActive:true, activeOptions:['A','B'] } };
  expect((await host({a:'dset', p:'s', d})).ok).toBe(true);
  const students = await Promise.all(Array.from({length:size}, async () => {
    const state = {url, code:c, secret:k};
    const {uid, pt} = await call(null, {a:'join', k});
    const send = req => call(state, {uid, pt, ...req});
    await send({a:'dget', ps:[{p:'s'}]});
    return {uid, send};
  }));
  const results = await Promise.all(students.map(({uid,send}, i) => send({a:'dpatch', p:'s', u:{
    ['roster.' + uid]: {uid, name:'Test ' + i, joinedAt:'2026-01-01', status:'active', xp:i},
    ['democracy.votes.' + uid]: i % 2 ? 'B' : 'A',
    ['quizState.responseReceipts.' + uid]: {activityId:'sample',questionIndex:i,submittedAt:time,flow:'assessment'}
  }})));
  expect(results.map(r => r.ok)).toEqual(Array(size).fill(true));
  const doc = (await host({a:'dget', ps:[{p:'s'}]})).docs[0].d;
  expect(Object.keys(doc.roster)).toHaveLength(size);
  for (const [i,{uid}] of students.entries()) {
    expect(doc.democracy.votes[uid]).toBe(i % 2 ? 'B' : 'A');
    expect(doc.quizState.responseReceipts[uid].questionIndex).toBe(i);
  }
  const image = 'data:image/png;base64,' + 'abcdef01'.repeat(18000);
  const parts = image.match(/.{1,60000}/g);
  for (const [i,data] of parts.entries()) {
    const message = {kind:'res', rid:'image', data, part:i+1, of:parts.length};
    expect((await host({a:'send',box:'down',v:message})).ok).toBe(true);
  }
  // A retried poll after missing all three pushes recovers the complete resource.
  const recovered = await students[0].send({a:'recv',box:'down',since:'0',ps:[{p:'s'}]});
  expect(recovered.b.down.m.map(([,msg])=>msg.v.data).join('')).toBe(image);
  expect(Object.keys(recovered.docs[0].d.roster)).toEqual([students[0].uid]);
  time += 6 * 3600000 + 1;
  expect((await students[0].send({a:'recv',box:'down'})).e).toBe('no-session');
  const fresh = 'L1.' + '2'.repeat(64);
  expect((await host({a:'open',k:fresh})).ok).toBe(true);
  expect((await students[0].send({a:'dget',ps:[{p:'s'}]})).ok).toBe(false);
  expect((await call(null,{a:'join',k}).catch(()=>null))).toBeNull();
});

it('checks only the saved deployment and avoids Full Mailbox Drive writes', async () => {
  const code = section('async function _alloCheckClassroomMailbox(', 'function _alloCleanMailboxUrl(');
  const check = new Function('mbConfig','_alloMailboxCall','window',
    section('function _alloCleanMailboxUrl(', '\n}') + '\n}\n' + code + 'return () => _alloCheckClassroomMailbox(mbConfig);');
  const requests = [];
  const liteServer = deploy(admin);
  const call = (u,p) => { requests.push(p.a); return liteServer(p.a,p); };
  expect(await check({url,admin}, call, {crypto:webcrypto})()).toBe('lite');
  expect(requests).toEqual(['hello','auth']);
  expect(await check({url,admin:'lite1_wrong'}, call, {crypto:webcrypto})()).toBe('auth');
  expect(await check({url,admin}, () => ({lite:true}), {})()).toBe('update');
  expect(await check({url,admin:'full'}, (u,p) => {
    expect(p).toEqual({a:'hello'});
    return {v:34};
  }, {})()).toBe('full');
  expect(await check({url:'https://example.org/exec',admin}, () => {throw Error('untrusted');}, {})()).toBe('none');
});

it('rejects missing keys, tampering, cross-field substitution and unsupported uploads', async () => {
  const state = { url, code: c, secret: k };
  let raw;
  const set = () => exchange(url, { a: 'dset', c, admin, p: 's', d: { title: 'same' } }, state, p => {raw = p.d.title; return {};});
  await set();
  const first = raw;
  await set();
  expect(raw).not.toBe(first);
  const read = (d, bridge = state) => exchange(url, { a: 'dget', c, admin }, bridge, () => ({ docs: [{ p: 's', d }] }));
  await expect(read({ title: raw }, { url, code: c, secret: 'L1.' + '9'.repeat(64) })).rejects.toThrow();
  await expect(read({ title: 'plain' })).rejects.toThrow();
  await expect(read({ other: raw })).rejects.toThrow();
  await expect(read({ title: raw.slice(0, -4) + 'abcd' })).rejects.toThrow();
  for (const a of ['send','putsubmission']) {
    await expect(exchange(url, { a, c, pt: 'lp1_invalid', data: 'private' }, null, () => null)).rejects.toThrow();
  }
  await expect(exchange(url, { a: 'putsubmission', c, pt: 'lp1_invalid' }, state, () => null)).rejects.toThrow();
  const full = { a: 'send', c, admin: 'full', v: 'legacy' };
  expect(await exchange(url, full, null, p => p)).toEqual(full);
});
