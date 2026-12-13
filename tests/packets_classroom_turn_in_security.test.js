import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const CT = require(path.join(ROOT, 'packets_classroom_turn_in.js'));
const QR = require(path.join(ROOT, 'packets_qr_crypto.js'));

const DISTRICT_ORIGIN = 'https://packets.district.edu';
const RESULT_PATH = '/packets-open.html';
const LESSON_PATH = '/packets-open.html';

function makeTakeHomeResult(packetId, sessionId, learner = 'BlueFox', word = 'ship') {
  return {
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    sessionId,
    packet: { id: packetId, version: '2026-12-13', mode: 'practice' },
    lessonId: packetId,
    lessonTitle: 'Digraph Practice',
    learner,
    startedAt: '2026-12-13T10:00:00Z',
    finishedAt: '2026-12-13T10:04:00Z',
    durationMs: 240000,
    summary: { items: 1, done: 1, firstTry: 1, afterRetry: 0, missed: 0, practised: 0 },
    items: [
      {
        n: 1,
        itemId: 'isolation-0',
        activity: 'isolation',
        word,
        target: 'sh',
        responses: ['sh'],
        attempts: 1,
        firstTry: true,
        correct: true,
        done: true,
        ms: 1400,
        supports: {},
        practice: null,
        flag: '',
      },
    ],
  };
}

function makeSealedResultUrl(teacherPubKey, packetId, sessionId, opts = {}) {
  const origin = opts.origin || DISTRICT_ORIGIN;
  const pathname = opts.pathname || RESULT_PATH;
  const result = makeTakeHomeResult(packetId, sessionId, opts.learner || 'BlueFox', opts.word || 'ship');
  const sealed = QR.sealResult(result, teacherPubKey);
  const param = opts.param !== undefined ? opts.param : 'result';
  const encoded = opts.encodeColon ? encodeURIComponent(sealed.code) : sealed.code;
  const fragment = param ? `#${param}=${encoded}` : `#${encoded}`;
  const extraFrag = opts.extraFragment ? `&${opts.extraFragment}` : '';
  return {
    sealedCode: sealed.code,
    fingerprint: sealed.fingerprint,
    resultUrl: `${origin}${pathname}${opts.query || ''}${fragment}${extraFrag}`,
    result,
  };
}

function makeFakeCacheStorage(initialNames) {
  const store = new Set(initialNames);
  const deletedCalls = [];
  return {
    store,
    deletedCalls,
    async keys() {
      return Array.from(store);
    },
    async delete(name) {
      deletedCalls.push(name);
      return store.delete(name);
    },
  };
}

function makeMockIndexedDB() {
  const dbs = new Map();
  return {
    open(name) {
      const req = { result: null, error: null, onupgradeneeded: null, onsuccess: null, onerror: null };
      queueMicrotask(() => {
        let dbState = dbs.get(name);
        const isNew = !dbState;
        if (!dbState) {
          dbState = { stores: new Map() };
          dbs.set(name, dbState);
        }
        const dbHandle = {
          objectStoreNames: {
            contains: (sn) => dbState.stores.has(sn),
          },
          createObjectStore(sn) {
            const table = new Map();
            dbState.stores.set(sn, table);
            return {
              createIndex() {},
            };
          },
          close() {},
          transaction(sn) {
            const tx = { oncomplete: null, onerror: null, onabort: null, error: null, abort() {} };
            const table = dbState.stores.get(sn);
            let pending = 0;
            const settle = () => {
              if (pending === 0 && typeof tx.oncomplete === 'function') tx.oncomplete();
            };
            const wrapOp = (fn) => {
              pending += 1;
              const opReq = { result: undefined, error: null, onsuccess: null, onerror: null };
              queueMicrotask(() => {
                try {
                  opReq.result = fn();
                  if (typeof opReq.onsuccess === 'function') opReq.onsuccess();
                } catch (err) {
                  opReq.error = err;
                  tx.error = err;
                  if (typeof opReq.onerror === 'function') opReq.onerror();
                  if (typeof tx.onerror === 'function') tx.onerror();
                } finally {
                  pending -= 1;
                  settle();
                }
              });
              return opReq;
            };
            tx.objectStore = () => ({
              get: (key) => wrapOp(() => (table.has(key) ? structuredClone(table.get(key)) : undefined)),
              put: (val) => wrapOp(() => { table.set(val.storageKey, structuredClone(val)); return val.storageKey; }),
              delete: (key) => wrapOp(() => { table.delete(key); }),
              getAll: () => wrapOp(() => Array.from(table.values()).map((v) => structuredClone(v))),
              index: () => ({
                getAll: (acctKey) => wrapOp(() => Array.from(table.values())
                  .filter((v) => v && v.accountKey === acctKey)
                  .map((v) => structuredClone(v))),
              }),
            });
            return tx;
          },
        };
        req.result = dbHandle;
        if (isNew && typeof req.onupgradeneeded === 'function') req.onupgradeneeded();
        if (typeof req.onsuccess === 'function') req.onsuccess();
      });
      return req;
    },
  };
}

describe('packets_classroom_turn_in.js — module hygiene, zero-network, UMD, and mirror parity', () => {
  it('maintains 4-way SHA-256 parity across root and present desktop mirrors', () => {
    const copies = presentCopies([
      'packets_classroom_turn_in.js',
      'desktop/web-app/public/packets_classroom_turn_in.js',
      'desktop/web-app/build/packets_classroom_turn_in.js',
      'desktop/app-build/packets_classroom_turn_in.js',
    ]);
    expect(copies.length).toBeGreaterThanOrEqual(2);
    const hashes = copies.map((rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex'));
    for (const h of hashes) {
      expect(h).toBe(hashes[0]);
    }
  });

  it('exports cleanly in browser global mode (UMD) with zero network primitives and zero live public page activation', () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets_classroom_turn_in.js'), 'utf8');
    expect(src).not.toMatch(/\bfetch\s*\(/);
    expect(src).not.toMatch(/\bXMLHttpRequest\b/);
    expect(src).not.toMatch(/\bsendBeacon\b/);
    expect(src).not.toMatch(/\bWebSocket\b/);
    expect(src).not.toMatch(/\bgoogle\.accounts\b/);
    expect(src).not.toMatch(/\bgapi\b/);

    const win = { crypto: globalThis.crypto };
    new Function('window', 'module', src)(win, undefined);
    expect(win.AlloPacketClassroomTurnIn).toBeTruthy();
    expect(Object.keys(win.AlloPacketClassroomTurnIn).sort()).toEqual(Object.keys(CT).sort());

    // Confirm public pages do NOT load packets_classroom_turn_in.js or activate Classroom student OAuth.
    for (const page of ['index.html', 'packets-open.html', 'packets-make.html', 'packets-rti.html']) {
      const abs = path.join(ROOT, page);
      if (!fs.existsSync(abs)) continue;
      const html = fs.readFileSync(abs, 'utf8');
      expect(html).not.toContain('packets_classroom_turn_in.js');
    }
  });
});

describe('Blocker 1 — per-submission isolation, account scoping, and OAuth token rejection', () => {
  const teacher = QR.generateKeyPair('Ms. Rivera');

  it('keeps two different results for the same course, coursework, and packet as separate entries without overwrite', async () => {
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacher.publicKey,
      qrCrypto: QR,
    });

    const first = makeSealedResultUrl(teacher.publicKey, 'PK-lesson-1', 'sess-001', { word: 'ship' });
    const second = makeSealedResultUrl(teacher.publicKey, 'PK-lesson-1', 'sess-002', { word: 'chat' });

    const r1 = await queue.enqueue('acct-student-a', {
      submissionId: 'sub-attempt-1',
      courseId: 'course-101',
      courseWorkId: 'cw-501',
      packetId: 'PK-lesson-1',
      resultUrl: first.resultUrl,
    });
    const r2 = await queue.enqueue('acct-student-a', {
      submissionId: 'sub-attempt-2',
      courseId: 'course-101',
      courseWorkId: 'cw-501',
      packetId: 'PK-lesson-1',
      resultUrl: second.resultUrl,
    });
    // Also verify auto-generated submissionIds keep separate entries.
    const third = makeSealedResultUrl(teacher.publicKey, 'PK-lesson-1', 'sess-003', { word: 'thin' });
    const r3 = await queue.enqueue('acct-student-a', {
      courseId: 'course-101',
      courseWorkId: 'cw-501',
      packetId: 'PK-lesson-1',
      resultUrl: third.resultUrl,
    });

    expect(r1.ok).toBe(true);
    expect(r2.ok).toBe(true);
    expect(r3.ok).toBe(true);
    expect(r3.entry.submissionId).toMatch(/^SUB-/);

    const listed = await queue.listForAccount('acct-student-a');
    expect(listed.ok).toBe(true);
    expect(listed.entries).toHaveLength(3);
    expect(listed.entries.map((e) => e.resultUrl)).toEqual([first.resultUrl, second.resultUrl, third.resultUrl]);

    // Attempting to overwrite sub-attempt-1 with a different result fails closed.
    const overwrite = await queue.enqueue('acct-student-a', {
      submissionId: 'sub-attempt-1',
      courseId: 'course-101',
      courseWorkId: 'cw-501',
      packetId: 'PK-lesson-1',
      resultUrl: second.resultUrl,
    });
    expect(overwrite.ok).toBe(false);
    expect(overwrite.code).toBe('DUPLICATE_SUBMISSION_ID');
    expect((await queue.getEntry('acct-student-a', 'sub-attempt-1')).resultUrl).toBe(first.resultUrl);

    // Exact same submissionId + identical payload deduplicates cleanly without error.
    const dup = await queue.enqueue('acct-student-a', {
      submissionId: 'sub-attempt-1',
      courseId: 'course-101',
      courseWorkId: 'cw-501',
      packetId: 'PK-lesson-1',
      resultUrl: first.resultUrl,
    });
    expect(dup.ok).toBe(true);
    expect(dup.deduplicated).toBe(true);
    expect((await queue.listForAccount('acct-student-a')).entries).toHaveLength(3);
  });

  it('strictly isolates shared-device accounts and never leaks or sends a previous user’s queued work', async () => {
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacher.publicKey,
    });

    const aRes = makeSealedResultUrl(teacher.publicKey, 'PK-shared-device', 'sess-a');
    const enqA = await queue.enqueue('acct-alice', {
      submissionId: 'sub-alice-1',
      courseId: 'course-101',
      courseWorkId: 'cw-101',
      packetId: 'PK-shared-device',
      resultUrl: aRes.resultUrl,
    });
    expect(enqA.ok).toBe(true);

    // Bob signs in on the same Chromebook.
    expect((await queue.listForAccount('acct-bob')).entries).toEqual([]);
    expect(await queue.getEntry('acct-bob', 'sub-alice-1')).toBeNull();

    let adapterCalls = 0;
    const fakeAdapter = {
      async readSubmission() { adapterCalls += 1; return { id: 'gs-1', state: 'CREATED', attachments: [] }; },
      async attachResult() { adapterCalls += 1; return { ok: true }; },
      async turnIn() { adapterCalls += 1; return { confirmed: true, state: 'TURNED_IN', classroomSubmissionId: 'gs-1' }; },
    };

    const crossTurnIn = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-bob',
      submissionId: 'sub-alice-1',
      userInitiated: true,
      adapter: fakeAdapter,
    });
    expect(crossTurnIn.ok).toBe(false);
    expect(crossTurnIn.code).toBe('ENTRY_NOT_FOUND_OR_WRONG_ACCOUNT');
    expect(adapterCalls).toBe(0);

    // Defense-in-depth: even if an underlying store is compromised and returns Alice's row for Bob,
    // queue reads & turn-in still fail closed.
    const leakyStore = {
      async get() { return enqA.entry; },
      async put(_, r) { return r; },
      async delete() { return false; },
      async listByAccount() { return [enqA.entry]; },
      async clearAccount() { return 0; },
    };
    const leakyQueue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      store: leakyStore,
    });
    expect(await leakyQueue.getEntry('acct-bob', 'sub-alice-1')).toBeNull();
    expect((await leakyQueue.listForAccount('acct-bob')).entries).toEqual([]);
    const stateChange = await leakyQueue.updateState('acct-bob', 'sub-alice-1', CT.TURN_IN_STATES.SUBMITTING, { userInitiated: true });
    expect(stateChange.ok).toBe(false);
    expect(stateChange.code).toBe('ACCOUNT_MISMATCH');
  });

  it('explicitly rejects and strips OAuth access tokens, Bearer headers, JWTs, and teacher secret keys (forbidTokenFields)', async () => {
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacher.publicKey,
    });
    const valid = makeSealedResultUrl(teacher.publicKey, 'PK-tok-1', 'sess-tok-1');

    const badInputs = [
      { accessToken: 'ya29.a0AfB_byFakeToken1234567890' },
      { access_token: 'abc' },
      { refresh_token: '1//0gFakeRefreshToken' },
      { id_token: 'header.payload.sig' },
      { authorization: 'Bearer some-token-value' },
      { meta: { nestedToken: 'ya29.a0AfB_byNestedToken9999999' } },
      { note: 'Bearer abcdefghijklmnop123456' },
      { note: 'eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signatureValue12345' },
      { secret: teacher.secretKey },
    ];

    for (const bad of badInputs) {
      expect(CT.forbidTokenFields(bad).ok).toBe(false);
      expect(CT.forbidTokenFields(bad).code).toBe('FORBIDDEN_TOKEN_FIELD');

      const res = await queue.enqueue('acct-token-test', {
        courseId: 'course-1',
        courseWorkId: 'cw-1',
        packetId: 'PK-tok-1',
        resultUrl: valid.resultUrl,
        ...bad,
      });
      expect(res.ok).toBe(false);
      expect(res.code).toBe('FORBIDDEN_TOKEN_FIELD');
    }

    // Non-enumerable hidden token field must also be rejected.
    const hidden = {
      courseId: 'course-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-tok-1',
      resultUrl: valid.resultUrl,
    };
    Object.defineProperty(hidden, 'access_token', { value: 'ya29.a0HiddenNonEnumToken12345', enumerable: false });
    const hiddenRes = await queue.enqueue('acct-token-test', hidden);
    expect(hiddenRes.ok).toBe(false);
    expect(hiddenRes.code).toBe('FORBIDDEN_TOKEN_FIELD');

    // URL carrying #access_token=... is also rejected.
    const urlWithToken = `${valid.resultUrl}&access_token=ya29.a0UrlFragmentToken12345`;
    const urlRes = await queue.enqueue('acct-token-test', {
      courseId: 'course-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-tok-1',
      resultUrl: urlWithToken,
    });
    expect(urlRes.ok).toBe(false);
    expect(urlRes.code).toBe('FORBIDDEN_TOKEN_FIELD');

    // Queue stayed completely empty.
    expect((await queue.listForAccount('acct-token-test')).entries).toEqual([]);

    // stripTokenFields removes forbidden fields and values cleanly while preserving safe fields.
    const stripped = CT.stripTokenFields({
      courseId: 'course-1',
      access_token: 'ya29.a0ShouldBeStripped12345',
      nested: { bearer: 'Bearer topsecretvalue12345', ok: 'safe' },
    });
    expect(stripped.value.courseId).toBe('course-1');
    expect(stripped.value.access_token).toBeUndefined();
    expect(stripped.value.nested.bearer).toBeUndefined();
    expect(stripped.value.nested.ok).toBe('safe');
    expect(stripped.stripped.length).toBeGreaterThanOrEqual(2);
  });

  it('supports account-scoped IndexedDB transactions via createIndexedDbStore', async () => {
    const store = CT.createIndexedDbStore({ indexedDB: makeMockIndexedDB() });
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacher.publicKey,
      store,
    });

    const rA = makeSealedResultUrl(teacher.publicKey, 'PK-idb-1', 'sess-idb-a');
    const rB = makeSealedResultUrl(teacher.publicKey, 'PK-idb-1', 'sess-idb-b');

    const eA = await queue.enqueue('acct-idb-a', {
      submissionId: 'sub-1',
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-idb-1',
      resultUrl: rA.resultUrl,
    });
    const eB = await queue.enqueue('acct-idb-b', {
      submissionId: 'sub-1',
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-idb-1',
      resultUrl: rB.resultUrl,
    });

    expect(eA.ok).toBe(true);
    expect(eB.ok).toBe(true);
    expect((await queue.listForAccount('acct-idb-a')).entries).toHaveLength(1);
    expect((await queue.listForAccount('acct-idb-b')).entries).toHaveLength(1);
    expect((await queue.getEntry('acct-idb-a', 'sub-1')).resultUrl).toBe(rA.resultUrl);
    expect((await queue.getEntry('acct-idb-b', 'sub-1')).resultUrl).toBe(rB.resultUrl);

    await queue.clearAccount('acct-idb-a');
    expect((await queue.listForAccount('acct-idb-a')).entries).toEqual([]);
    expect((await queue.listForAccount('acct-idb-b')).entries).toHaveLength(1);
  });
});

describe('Blocker 2 — exact origin, exact result path, sealed payload, and lesson/recipient validation', () => {
  const teacherA = QR.generateKeyPair('Teacher A');
  const teacherB = QR.generateKeyPair('Teacher B');

  it('rejects plain strings, wrong origins, wrong paths, traversal tricks, query-leaked payloads, and unsealed payloads', async () => {
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
      qrCrypto: QR,
    });
    const valid = makeSealedResultUrl(teacherA.publicKey, 'PK-v-1', 'sess-v-1');

    const cases = [
      ['plain string instead of sealed result link', 'plain-string-not-a-url', 'INVALID_RESULT_URL'],
      ['bare AFQR1 code without school URL', valid.sealedCode, 'INVALID_RESULT_URL'],
      ['javascript URL', 'javascript:alert(1)', 'INVALID_RESULT_URL'],
      ['data URL', 'data:text/plain;base64,QUZRUjE6', 'INVALID_RESULT_URL'],
      ['wrong origin', `${'https://evil.example'}${RESULT_PATH}#result=${valid.sealedCode}`, 'ORIGIN_MISMATCH'],
      ['subdomain spoof origin', `https://packets.district.edu.evil.example${RESULT_PATH}#result=${valid.sealedCode}`, 'ORIGIN_MISMATCH'],
      ['non-HTTPS downgrade', `http://packets.district.edu${RESULT_PATH}#result=${valid.sealedCode}`, 'ORIGIN_MISMATCH'],
      ['userinfo spoofing', `https://packets.district.edu@evil.example${RESULT_PATH}#result=${valid.sealedCode}`, 'INVALID_RESULT_URL'],
      ['wrong path', `${DISTRICT_ORIGIN}/wrong-player.html#result=${valid.sealedCode}`, 'PATH_MISMATCH'],
      ['path traversal normalization bypass', `${DISTRICT_ORIGIN}/sub/..${RESULT_PATH}#result=${valid.sealedCode}`, 'PATH_MISMATCH'],
      ['sealed payload in query string (server log leak)', `${DISTRICT_ORIGIN}${RESULT_PATH}?result=${valid.sealedCode}#ok=1`, 'SEALED_PAYLOAD_IN_QUERY'],
      ['missing fragment payload', `${DISTRICT_ORIGIN}${RESULT_PATH}`, 'MISSING_SEALED_PAYLOAD'],
      ['unsealed JSON in fragment', `${DISTRICT_ORIGIN}${RESULT_PATH}#result={"score":100}`, 'INVALID_SEALED_PAYLOAD'],
      ['truncated AFQR1 wire', `${DISTRICT_ORIGIN}${RESULT_PATH}#result=AFQR1:AEBAGBAFAYDQQ`, 'DAMAGED_SEALED_PAYLOAD'],
      ['wrong teacher recipient key', makeSealedResultUrl(teacherB.publicKey, 'PK-v-1', 'sess-b').resultUrl, 'RECIPIENT_MISMATCH'],
    ];

    for (const [, badUrl, expectedCode] of cases) {
      const res = await queue.enqueue('acct-val', {
        courseId: 'c-1',
        courseWorkId: 'cw-1',
        packetId: 'PK-v-1',
        resultUrl: badUrl,
      });
      expect(res.ok).toBe(false);
      expect(res.code).toBe(expectedCode);
    }

    // All-zero ephemeral X25519 key envelope must also be rejected.
    const badWire = new Uint8Array(70);
    badWire[0] = 1;
    for (let i = 0; i < 4; i++) badWire[1 + i] = parseInt(teacherA.fingerprint.slice(i * 2, i * 2 + 2), 16);
    // bytes 5..36 stay all zeros (ephemeral pubkey)
    const zeroEphCode = 'AFQR1:' + QR.toBase32(badWire);
    const zeroRes = CT.validateSealedEnvelope(zeroEphCode, { teacherPublicKey: teacherA.publicKey });
    expect(zeroRes.ok).toBe(false);
    expect(zeroRes.code).toBe('INVALID_SEALED_PAYLOAD');

    // Storage must still have 0 items.
    expect((await queue.listForAccount('acct-val')).entries).toEqual([]);
  });

  it('accepts real AFQR1 (v1 & v2 password key) URLs and verifies lesson & recipient binding on teacher open', async () => {
    const valid = makeSealedResultUrl(teacherA.publicKey, 'PK-bind-42', 'sess-bind-42', { encodeColon: true });
    const check = CT.validateSealedResultUrl(valid.resultUrl, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
      expectedPacketId: 'PK-bind-42',
      qrCrypto: QR,
    });
    expect(check.ok).toBe(true);
    expect(check.fingerprint).toBe(teacherA.fingerprint);
    expect(check.wireVersion).toBe(1);

    // Teacher-side unseal + lesson & recipient binding check.
    const opened = CT.verifyOpenedSealedResult(valid.resultUrl, teacherA.secretKey, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      expectedRecipientFingerprint: teacherA.fingerprint,
      expectedPacketId: 'PK-bind-42',
      expectedSessionId: 'sess-bind-42',
    }, QR);
    expect(opened.ok).toBe(true);
    expect(opened.result.lessonId).toBe('PK-bind-42');
    expect(opened.result.packet.id).toBe('PK-bind-42');

    // Wrong intended lesson fails closed even with valid signature/AEAD.
    const wrongLesson = CT.verifyOpenedSealedResult(valid.resultUrl, teacherA.secretKey, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      expectedPacketId: 'PK-different-lesson',
    }, QR);
    expect(wrongLesson.ok).toBe(false);
    expect(wrongLesson.code).toBe('LESSON_BINDING_MISMATCH');

    // Wrong teacher secret key fails closed.
    const wrongKey = CT.verifyOpenedSealedResult(valid.resultUrl, teacherB.secretKey, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
    }, QR);
    expect(wrongKey.ok).toBe(false);
    expect(wrongKey.code).toBe('UNSEAL_FAILED');

    // Second recipient requires explicit district approval.
    const multiBlocked = CT.validateSealedEnvelope(valid.sealedCode, {
      recipients: [teacherA.publicKey, teacherB.publicKey],
    });
    expect(multiBlocked.ok).toBe(false);
    expect(multiBlocked.code).toBe('MULTI_RECIPIENT_NOT_APPROVED');

    const multiApproved = CT.validateSealedEnvelope(valid.sealedCode, {
      recipients: [teacherA.publicKey, teacherB.publicKey],
      districtMultiRecipientApproved: true,
    });
    expect(multiApproved.ok).toBe(true);

    // Wire v2 (password-derived AFPK2 key) envelope validation also works.
    const pwKey = await QR.keyFromPassword('maple river lantern', { salt: new Uint8Array(16).fill(7) });
    const v2Valid = makeSealedResultUrl(pwKey.publicKey, 'PK-v2-1', 'sess-v2-1', { param: '' });
    const v2Check = CT.validateSealedResultUrl(v2Valid.resultUrl, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: pwKey.publicKey,
      qrCrypto: QR,
    });
    expect(v2Check.ok).toBe(true);
    expect(v2Check.wireVersion).toBe(2);
    expect(v2Check.passwordKey).toBe(true);
  });

  it('enforces practice-only lesson allowlist and bounds streaming decompression size', async () => {
    const goodLesson = {
      schema: 'alloflow-take-home-lesson/v2',
      mode: 'practice',
      classCode: 'BlueFox',
      lessonId: 'PK-prac-1',
      blocks: [{ activity: 'isolation', items: [{ word: 'ship' }] }],
    };
    expect(CT.validatePracticeLesson(goodLesson).ok).toBe(true);

    expect(CT.validatePracticeLesson({ ...goodLesson, roster: ['Ada'] }).code).toBe('FORBIDDEN_LESSON_FIELD');
    expect(CT.validatePracticeLesson({ ...goodLesson, students: [{ name: 'Ada' }] }).code).toBe('FORBIDDEN_LESSON_FIELD');
    expect(CT.validatePracticeLesson({ ...goodLesson, staffSettings: { pin: '1234' } }).code).toBe('FORBIDDEN_LESSON_FIELD');
    expect(CT.validatePracticeLesson({ ...goodLesson, mode: 'check' }).code).toBe('NON_PRACTICE_MODE');
    expect(CT.validatePracticeLesson({ ...goodLesson, helpPlan: { mode: 'check' } }).code).toBe('NON_PRACTICE_MODE');
    expect(CT.validatePracticeLesson({ ...goodLesson, unknownExtraField: true }).code).toBe('DISALLOWED_LESSON_FIELD');

    // Bounded stream stops immediately mid-stream before full payload is read.
    let chunksPulled = 0;
    let cancelled = false;
    const stream = {
      getReader() {
        return {
          async read() {
            chunksPulled += 1;
            if (chunksPulled > 10) return { done: true, value: undefined };
            return { done: false, value: new Uint8Array(40) };
          },
          async cancel() { cancelled = true; },
          releaseLock() {},
        };
      },
    };
    const bounded = await CT.readBoundedStream(stream, { maxBytes: 100 });
    expect(bounded.ok).toBe(false);
    expect(bounded.code).toBe('PAYLOAD_TOO_LARGE');
    expect(chunksPulled).toBe(3); // 40 + 40 + 40 = 120 > 100, aborted immediately
    expect(cancelled).toBe(true);

    const okStream = await CT.readBoundedStream([new Uint8Array([1, 2]), new Uint8Array([3, 4])], { maxBytes: 10 });
    expect(okStream.ok).toBe(true);
    expect(okStream.byteLength).toBe(4);
  });

  it('keeps queue-pinned teacher key and security policy authoritative against undefined clobbering, per-item overrides, and tampered store rows', async () => {
    const urlForA = makeSealedResultUrl(teacherA.publicKey, 'PK-pin-1', 'sess-pin-a');
    const urlForB = makeSealedResultUrl(teacherB.publicKey, 'PK-pin-1', 'sess-pin-b');

    const pinnedQueue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
      qrCrypto: QR,
    });

    // 1. validateResultUrl must NOT clobber queue-pinned teacherPublicKey when extraCfg contains undefined.
    const undefExtra = pinnedQueue.validateResultUrl(urlForB.resultUrl, {
      expectedPacketId: 'PK-pin-1',
      teacherPublicKey: undefined,
      expectedRecipientFingerprint: undefined,
    });
    expect(undefExtra.ok).toBe(false);
    expect(undefExtra.code).toBe('RECIPIENT_MISMATCH');

    // 2. validateResultUrl must refuse overriding locked queue-level districtOrigin, resultPath, allowLoopbackHttp, or multi-recipient approval.
    expect(pinnedQueue.validateResultUrl(urlForA.resultUrl, { districtOrigin: 'https://evil.example' }).code).toBe('ORIGIN_MISMATCH');
    expect(pinnedQueue.validateResultUrl(urlForA.resultUrl, { resultPath: '/other.html' }).code).toBe('PATH_MISMATCH');
    expect(pinnedQueue.validateResultUrl(urlForA.resultUrl, { allowLoopbackHttp: true }).code).toBe('INVALID_DISTRICT_ORIGIN');
    expect(pinnedQueue.validateResultUrl(urlForA.resultUrl, { districtMultiRecipientApproved: true }).code).toBe('MULTI_RECIPIENT_NOT_APPROVED');
    expect(pinnedQueue.validateResultUrl(urlForB.resultUrl, { teacherPublicKey: teacherB.publicKey }).code).toBe('RECIPIENT_MISMATCH');

    // 3. Per-item enqueue input must NOT override queue-pinned teacherPublicKey/fingerprint or self-approve multi-recipient policy.
    const overrideKey = await pinnedQueue.enqueue('acct-pin', {
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-pin-1',
      teacherPublicKey: teacherB.publicKey,
      resultUrl: urlForB.resultUrl,
    });
    expect(overrideKey.ok).toBe(false);
    expect(overrideKey.code).toBe('RECIPIENT_MISMATCH');

    const overrideFp = await pinnedQueue.enqueue('acct-pin', {
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-pin-1',
      expectedRecipientFingerprint: teacherB.fingerprint,
      resultUrl: urlForB.resultUrl,
    });
    expect(overrideFp.ok).toBe(false);
    expect(overrideFp.code).toBe('RECIPIENT_MISMATCH');

    const selfApproveMulti = await pinnedQueue.enqueue('acct-pin', {
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-pin-1',
      recipients: [teacherA.publicKey, teacherB.publicKey],
      districtMultiRecipientApproved: true,
      resultUrl: urlForA.resultUrl,
    });
    expect(selfApproveMulti.ok).toBe(false);
    expect(selfApproveMulti.code).toBe('MULTI_RECIPIENT_NOT_APPROVED');
    expect((await pinnedQueue.listForAccount('acct-pin')).entries).toEqual([]);

    // 4. Tampered store row sealed for teacherB must fail closed BEFORE adapter.readSubmission is ever called in runUserInitiatedTurnIn.
    const tamperedRow = {
      accountKey: 'acct-pin',
      submissionId: 'sub-tampered',
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-pin-1',
      resultUrl: urlForB.resultUrl,
      sealedCode: urlForB.sealedCode,
      fingerprint: urlForB.fingerprint,
      wireVersion: 1,
      state: 'saved-offline',
      attempts: 0,
      createdAt: '2026-12-13T10:00:00Z',
      updatedAt: '2026-12-13T10:00:00Z',
      lastErrorCode: null,
      classroomSubmissionId: null,
      turnedInAt: null,
    };
    const tamperedStore = {
      async get() { return tamperedRow; },
      async put(_, r) { return r; },
      async delete() { return false; },
      async listByAccount() { return [tamperedRow]; },
      async clearAccount() { return 0; },
    };
    const queueWithTamperedStore = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
      store: tamperedStore,
    });
    let adapterCalled = 0;
    const spyAdapter = {
      async readSubmission() { adapterCalled += 1; return { id: 'gs-1', state: 'CREATED', attachments: [] }; },
      async attachResult() { adapterCalled += 1; return { ok: true }; },
      async turnIn() { adapterCalled += 1; return { confirmed: true, state: 'TURNED_IN', classroomSubmissionId: 'gs-1' }; },
    };
    const turnInBlocked = await CT.runUserInitiatedTurnIn({
      queue: queueWithTamperedStore,
      activeAccountKey: 'acct-pin',
      submissionId: 'sub-tampered',
      userInitiated: true,
      adapter: spyAdapter,
    });
    expect(turnInBlocked.ok).toBe(false);
    expect(turnInBlocked.code).toBe('RECIPIENT_MISMATCH');
    expect(adapterCalled).toBe(0);

    // 5. Tampered metadata mismatching a valid teacherA resultUrl fails closed with TAMPERED_QUEUE_ENTRY.
    const metaTamperedRow = {
      ...tamperedRow,
      resultUrl: urlForA.resultUrl,
      sealedCode: urlForA.sealedCode,
      fingerprint: teacherB.fingerprint, // out of sync with urlForA
    };
    const queueWithMetaTamper = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
      store: { ...tamperedStore, async get() { return metaTamperedRow; } },
    });
    const metaBlocked = await CT.runUserInitiatedTurnIn({
      queue: queueWithMetaTamper,
      activeAccountKey: 'acct-pin',
      submissionId: 'sub-tampered',
      userInitiated: true,
      adapter: spyAdapter,
    });
    expect(metaBlocked.ok).toBe(false);
    expect(metaBlocked.code).toBe('TAMPERED_QUEUE_ENTRY');
    expect(adapterCalled).toBe(0);

    // 6. Unpinned queue still permits per-item recipient pinning cleanly.
    const unpinnedQueue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
    });
    const perItemOk = await unpinnedQueue.enqueue('acct-unpinned', {
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-pin-1',
      teacherPublicKey: teacherA.publicKey,
      resultUrl: urlForA.resultUrl,
    });
    expect(perItemOk.ok).toBe(true);
    const perItemMismatch = await unpinnedQueue.enqueue('acct-unpinned', {
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-pin-1',
      teacherPublicKey: teacherA.publicKey,
      resultUrl: urlForB.resultUrl,
    });
    expect(perItemMismatch.ok).toBe(false);
    expect(perItemMismatch.code).toBe('RECIPIENT_MISMATCH');
  });
});

describe('Blocker 3 — hard per-account queue cap before 51-item silent FIFO eviction', () => {
  const teacher = QR.generateKeyPair('Ms. Cap');

  it('refuses the 51st unsent entry with QUEUE_FULL + file/QR recovery and never evicts entry #1', async () => {
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacher.publicKey,
    });

    const firstUrl = makeSealedResultUrl(teacher.publicKey, 'PK-cap-0', 'sess-cap-0').resultUrl;
    const firstEnq = await queue.enqueue('acct-cap-a', {
      submissionId: 'sub-0',
      courseId: 'course-cap',
      courseWorkId: 'cw-cap',
      packetId: 'PK-cap-0',
      resultUrl: firstUrl,
    });
    expect(firstEnq.ok).toBe(true);

    for (let i = 1; i < 50; i++) {
      const u = makeSealedResultUrl(teacher.publicKey, `PK-cap-${i}`, `sess-cap-${i}`).resultUrl;
      const r = await queue.enqueue('acct-cap-a', {
        submissionId: `sub-${i}`,
        courseId: 'course-cap',
        courseWorkId: 'cw-cap',
        packetId: `PK-cap-${i}`,
        resultUrl: u,
      });
      expect(r.ok).toBe(true);
    }

    // 51st unsent entry MUST fail closed without evicting any earlier work.
    const url51 = makeSealedResultUrl(teacher.publicKey, 'PK-cap-50', 'sess-cap-50').resultUrl;
    const r51 = await queue.enqueue('acct-cap-a', {
      submissionId: 'sub-50',
      courseId: 'course-cap',
      courseWorkId: 'cw-cap',
      packetId: 'PK-cap-50',
      resultUrl: url51,
    });

    expect(r51.ok).toBe(false);
    expect(r51.code).toBe('QUEUE_FULL');
    expect(r51.unsentCount).toBe(50);
    expect(r51.maxUnsent).toBe(50);
    expect(r51.evicted).toBe(false);
    expect(r51.recovery).toEqual(['download-file', 'show-qr']);

    // Oldest entry (sub-0) and all 50 earlier entries are completely intact.
    const listedA = await queue.listForAccount('acct-cap-a');
    expect(listedA.entries).toHaveLength(50);
    expect(listedA.entries[0].submissionId).toBe('sub-0');
    expect(listedA.entries[0].resultUrl).toBe(firstUrl);
    expect(await queue.getEntry('acct-cap-a', 'sub-50')).toBeNull();

    // Another account on the same shared device is unaffected by Account A hitting the cap.
    const otherRes = await queue.enqueue('acct-cap-b', {
      submissionId: 'sub-b-0',
      courseId: 'course-cap',
      courseWorkId: 'cw-cap',
      packetId: 'PK-cap-50',
      resultUrl: url51,
    });
    expect(otherRes.ok).toBe(true);
    expect(otherRes.unsentCount).toBe(1);

    // Once one of Account A's entries is explicitly confirmed turned-in, a new unsent item fits again.
    await queue.updateState('acct-cap-a', 'sub-0', CT.TURN_IN_STATES.SUBMITTING, { userInitiated: true });
    await queue.updateState('acct-cap-a', 'sub-0', CT.TURN_IN_STATES.TURNED_IN, {
      classroomConfirmation: { confirmed: true, state: 'TURNED_IN', classroomSubmissionId: 'gs-0' },
    });
    const retry51 = await queue.enqueue('acct-cap-a', {
      submissionId: 'sub-50',
      courseId: 'course-cap',
      courseWorkId: 'cw-cap',
      packetId: 'PK-cap-50',
      resultUrl: url51,
    });
    expect(retry51.ok).toBe(true);
    expect(retry51.unsentCount).toBe(50);
  });
});

describe('Blocker 4 — Classroom coursework ID + course + district origin + path + packet ID binding', () => {
  const sharedPacketId = 'PK-shared-999';
  const evilMaterial = { link: { url: `https://evil.example${LESSON_PATH}#packet=${sharedPacketId}` } };
  const districtMaterial = { link: { url: `${DISTRICT_ORIGIN}${LESSON_PATH}#packet=${sharedPacketId}` } };
  const wrongPathMaterial = { link: { url: `${DISTRICT_ORIGIN}/wrong-player.html#packet=${sharedPacketId}` } };

  it('refuses matching without explicit courseWorkId, rejects foreign origins, and fails closed on ambiguous two-origin collisions', () => {
    const courseWorkItems = [
      { id: 'cw-evil-first', courseId: 'course-7', materials: [evilMaterial] },
      { id: 'cw-district-second', courseId: 'course-7', materials: [districtMaterial] },
    ];

    // 1. Omitting courseWorkId fails closed (never guesses first match!).
    const noCwId = CT.resolveCourseWorkMaterial({
      courseId: 'course-7',
      packetId: sharedPacketId,
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWorkItems,
    });
    expect(noCwId.ok).toBe(false);
    expect(noCwId.code).toBe('MISSING_COURSEWORK_ID');

    // 2. Binding to the coursework pointing at evil.example fails closed with ORIGIN_MISMATCH.
    const foreignBound = CT.resolveCourseWorkMaterial({
      courseId: 'course-7',
      courseWorkId: 'cw-evil-first',
      packetId: sharedPacketId,
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWorkItems,
    });
    expect(foreignBound.ok).toBe(false);
    expect(foreignBound.code).toBe('ORIGIN_MISMATCH');

    // 3. Same coursework containing materials from TWO origins sharing the same packet ID fails closed with AMBIGUOUS_MATERIAL_MATCH.
    const mixedCourseWork = {
      id: 'cw-mixed',
      courseId: 'course-7',
      materials: [evilMaterial, districtMaterial],
    };
    const ambiguousOrigins = CT.resolveCourseWorkMaterial({
      courseId: 'course-7',
      courseWorkId: 'cw-mixed',
      packetId: sharedPacketId,
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWork: mixedCourseWork,
    });
    expect(ambiguousOrigins.ok).toBe(false);
    expect(ambiguousOrigins.code).toBe('AMBIGUOUS_MATERIAL_MATCH');
    expect(ambiguousOrigins.reason).toBe('cross_origin_collision');

    // 4. Duplicate materials on the same district origin also fail closed as AMBIGUOUS_MATERIAL_MATCH.
    const dupMaterials = CT.resolveCourseWorkMaterial({
      courseId: 'course-7',
      courseWorkId: 'cw-dup',
      packetId: sharedPacketId,
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWork: { id: 'cw-dup', courseId: 'course-7', materials: [districtMaterial, districtMaterial] },
    });
    expect(dupMaterials.ok).toBe(false);
    expect(dupMaterials.code).toBe('AMBIGUOUS_MATERIAL_MATCH');

    // 5. Wrong courseId fails closed.
    const wrongCourse = CT.resolveCourseWorkMaterial({
      courseId: 'course-999',
      courseWorkId: 'cw-district-second',
      packetId: sharedPacketId,
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWorkItems,
    });
    expect(wrongCourse.ok).toBe(false);
    expect(wrongCourse.code).toBe('COURSE_MISMATCH');

    // 6. Wrong path fails closed.
    const wrongPath = CT.resolveCourseWorkMaterial({
      courseId: 'course-7',
      courseWorkId: 'cw-wrong-path',
      packetId: sharedPacketId,
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWork: { id: 'cw-wrong-path', courseId: 'course-7', materials: [wrongPathMaterial] },
    });
    expect(wrongPath.ok).toBe(false);
    expect(wrongPath.code).toBe('PATH_MISMATCH');

    // 7. Strict cross-coursework collision guard rejects when another coursework shares the same packetId on a foreign origin.
    const strictCollision = CT.resolveCourseWorkMaterial({
      courseId: 'course-7',
      courseWorkId: 'cw-district-second',
      packetId: sharedPacketId,
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWorkItems,
      rejectCrossCourseworkCollisions: true,
    });
    expect(strictCollision.ok).toBe(false);
    expect(strictCollision.code).toBe('AMBIGUOUS_MATERIAL_MATCH');
    expect(strictCollision.reason).toBe('cross_coursework_origin_collision');

    // 8. Explicit bound courseWorkId + courseId + exact district origin + path + packetId resolves cleanly (ignoring earlier foreign cw).
    const resolved = CT.resolveCourseWorkMaterial({
      courseId: 'course-7',
      courseWorkId: 'cw-district-second',
      packetId: sharedPacketId,
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWorkItems,
    });
    expect(resolved.ok).toBe(true);
    expect(resolved.courseWorkId).toBe('cw-district-second');
    expect(resolved.origin).toBe(DISTRICT_ORIGIN);
    expect(resolved.pathname).toBe(LESSON_PATH);
    expect(resolved.packetId).toBe(sharedPacketId);

    // 9. Also extracts packetId cleanly from #practice=<base64url([url, packId, ...])> links.
    const practiceToken = Buffer.from(JSON.stringify([
      'https://script.google.com/a/macros/district.edu/s/demo/exec',
      sharedPacketId,
      '0'.repeat(48),
      '2027-01-01T00:00:00.000Z',
      'a'.repeat(64),
    ])).toString('base64url');
    const practiceResolved = CT.resolveCourseWorkMaterial({
      courseId: 'course-7',
      courseWorkId: 'cw-practice',
      packetId: sharedPacketId,
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWork: {
        id: 'cw-practice',
        courseId: 'course-7',
        materials: [{ link: { url: `${DISTRICT_ORIGIN}${LESSON_PATH}#practice=${practiceToken}` } }],
      },
    });
    expect(practiceResolved.ok).toBe(true);
    expect(practiceResolved.packetId).toBe(sharedPacketId);
  });
});

describe('Blocker 5 — scoped Service Worker cache cleanup & player scope guard', () => {
  it('deletes ONLY older caches strictly starting with ownedPrefix and NEVER touches sibling app caches', async () => {
    const caches = makeFakeCacheStorage([
      'alloflow-packets-player-v1',
      'alloflow-packets-player-v2',
      'alloflow-packets-player-v3',
      'alloflow-main-app-v14',
      'sibling-app-cache-v1',
      'workbox-precache-v2',
      'my-alloflow-packets-player-v1',
    ]);

    const res = await CT.pruneOwnedPlayerCaches(caches, 'alloflow-packets-player-v3', 'alloflow-packets-player-');
    expect(res.ok).toBe(true);
    expect(res.deleted).toEqual(['alloflow-packets-player-v1', 'alloflow-packets-player-v2']);
    expect(caches.deletedCalls).toEqual(['alloflow-packets-player-v1', 'alloflow-packets-player-v2']);
    expect(caches.store.has('alloflow-packets-player-v3')).toBe(true);
    expect(caches.store.has('alloflow-main-app-v14')).toBe(true);
    expect(caches.store.has('sibling-app-cache-v1')).toBe(true);
    expect(caches.store.has('workbox-precache-v2')).toBe(true);
    expect(caches.store.has('my-alloflow-packets-player-v1')).toBe(true);
    expect(res.foreignUntouched).toEqual([
      'alloflow-main-app-v14',
      'sibling-app-cache-v1',
      'workbox-precache-v2',
      'my-alloflow-packets-player-v1',
    ]);
  });

  it('fails closed on unsafe prefix or active cache outside ownedPrefix without deleting anything', async () => {
    const caches = makeFakeCacheStorage(['alloflow-packets-player-v1', 'sibling-app-v1']);

    const emptyPrefix = await CT.pruneOwnedPlayerCaches(caches, 'alloflow-packets-player-v2', '');
    expect(emptyPrefix.ok).toBe(false);
    expect(emptyPrefix.code).toBe('INVALID_CACHE_PREFIX');

    const undelimitedPrefix = await CT.pruneOwnedPlayerCaches(caches, 'alloflow-packets-player-v2', 'alloflow');
    expect(undelimitedPrefix.ok).toBe(false);
    expect(undelimitedPrefix.code).toBe('INVALID_CACHE_PREFIX');

    const outsideActive = await CT.pruneOwnedPlayerCaches(caches, 'other-app-v2', 'alloflow-packets-player-');
    expect(outsideActive.ok).toBe(false);
    expect(outsideActive.code).toBe('ACTIVE_CACHE_OUTSIDE_PREFIX');

    const noSuffixActive = await CT.pruneOwnedPlayerCaches(caches, 'alloflow-packets-player-', 'alloflow-packets-player-');
    expect(noSuffixActive.ok).toBe(false);
    expect(noSuffixActive.code).toBe('ACTIVE_CACHE_OUTSIDE_PREFIX');

    expect(caches.deletedCalls).toEqual([]);
    expect(caches.store.size).toBe(2);
  });

  it('rejects root "/" or foreign service worker scopes and allows dedicated player subdirectory scope', () => {
    const cfg = { districtOrigin: DISTRICT_ORIGIN, playerScopePath: '/packets-player/' };
    expect(CT.validatePlayerServiceWorkerScope(`${DISTRICT_ORIGIN}/packets-player/`, cfg).ok).toBe(true);
    expect(CT.validatePlayerServiceWorkerScope(`${DISTRICT_ORIGIN}/`, cfg).code).toBe('SCOPE_TOO_BROAD');
    expect(CT.validatePlayerServiceWorkerScope(`${DISTRICT_ORIGIN}/sibling-app/`, cfg).code).toBe('SCOPE_MISMATCH');
    expect(CT.validatePlayerServiceWorkerScope('https://evil.example/packets-player/', cfg).code).toBe('ORIGIN_MISMATCH');
  });
});

describe('Prototype pollution & Wave 35 reviver hardening', () => {
  it('strips __proto__/constructor/prototype in safeJsonParse and blocks pollution across queue & identifier APIs', async () => {
    const parsed = CT.safeJsonParse('{"__proto__":{"polluted":true},"constructor":{"prototype":{"pwned":1}},"safe":42}');
    expect(parsed.safe).toBe(42);
    expect(({}).polluted).toBeUndefined();
    expect(({}).pwned).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);

    const teacher = QR.generateKeyPair('Ms. Proto');
    const valid = makeSealedResultUrl(teacher.publicKey, 'PK-proto-1', 'sess-proto-1');
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacher.publicKey,
    });

    const payloadWithProto = JSON.parse(JSON.stringify({
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-proto-1',
      resultUrl: valid.resultUrl,
    }));
    Object.defineProperty(payloadWithProto, '__proto__', {
      value: { polluted: true },
      enumerable: true,
      configurable: true,
    });

    const blocked = await queue.enqueue('acct-proto', payloadWithProto);
    expect(blocked.ok).toBe(false);
    expect(blocked.code).toBe('PROTOTYPE_POLLUTION_BLOCKED');
    expect(({}).polluted).toBeUndefined();

    // Dangerous identifiers are rejected.
    for (const badId of ['__proto__', 'constructor', 'prototype']) {
      const rAcct = await queue.enqueue(badId, {
        courseId: 'c-1',
        courseWorkId: 'cw-1',
        packetId: 'PK-proto-1',
        resultUrl: valid.resultUrl,
      });
      expect(rAcct.ok).toBe(false);
      expect(rAcct.code).toBe('INVALID_ACCOUNT_KEY');

      const rSub = await queue.enqueue('acct-safe', {
        submissionId: badId,
        courseId: 'c-1',
        courseWorkId: 'cw-1',
        packetId: 'PK-proto-1',
        resultUrl: valid.resultUrl,
      });
      expect(rSub.ok).toBe(false);
      expect(rSub.code).toBe('INVALID_SUBMISSION_ID');
    }
  });
});

describe('User-initiated retry state machine, dedupe before retry, and confirmation-only turned-in status', () => {
  const teacher = QR.generateKeyPair('Mr. Retry');

  it('requires user action, transitions to needs-user-signin on token expiry, dedupes interrupted attachments, and shows turned-in ONLY after confirmation', async () => {
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacher.publicKey,
    });
    const sealed = makeSealedResultUrl(teacher.publicKey, 'PK-retry-1', 'sess-retry-1');
    const enq = await queue.enqueue('acct-student-1', {
      submissionId: 'sub-retry-1',
      courseId: 'course-9',
      courseWorkId: 'cw-9',
      packetId: 'PK-retry-1',
      resultUrl: sealed.resultUrl,
    });
    expect(enq.ok).toBe(true);
    expect(enq.entry.state).toBe('saved-offline');
    expect(CT.getTurnInDisplayStatus(enq.entry.state).showTurnedIn).toBe(false);

    // Direct jump to turned-in is forbidden.
    expect(CT.transitionTurnInState('saved-offline', 'turned-in', {
      classroomConfirmation: { confirmed: true, state: 'TURNED_IN', classroomSubmissionId: 'gs-9' },
    }).code).toBe('INVALID_TRANSITION');

    // Background / automatic retry without userInitiated: true is forbidden.
    const bgAttempt = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-student-1',
      submissionId: 'sub-retry-1',
      userInitiated: false,
      adapter: { readSubmission: async () => ({}), attachResult: async () => ({}), turnIn: async () => ({}) },
    });
    expect(bgAttempt.ok).toBe(false);
    expect(bgAttempt.code).toBe('USER_ACTION_REQUIRED');

    // Passing a token directly in options is forbidden.
    const tokOpt = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-student-1',
      submissionId: 'sub-retry-1',
      userInitiated: true,
      accessToken: 'ya29.a0ShouldNeverBePassedHere',
      adapter: { readSubmission: async () => ({}), attachResult: async () => ({}), turnIn: async () => ({}) },
    });
    expect(tokOpt.ok).toBe(false);
    expect(tokOpt.code).toBe('FORBIDDEN_TOKEN_FIELD');

    // Simulate Classroom server state across an interrupted attempt + token expiry + user retry.
    const remoteState = { id: 'gs-sub-9', state: 'CREATED', attachments: [] };
    let readCalls = 0;
    let attachCalls = 0;
    let turnInCalls = 0;
    let failTurnInMode = 'network';

    const adapter = {
      async readSubmission() {
        readCalls += 1;
        return structuredClone(remoteState);
      },
      async attachResult({ resultUrl }) {
        attachCalls += 1;
        remoteState.attachments.push({ link: { url: resultUrl } });
        return { ok: true };
      },
      async turnIn() {
        turnInCalls += 1;
        if (failTurnInMode === 'network') {
          throw new Error('Network disconnected right after attach');
        }
        if (failTurnInMode === 'auth') {
          throw Object.assign(new Error('Token expired'), { status: 401, code: 'AUTH_EXPIRED' });
        }
        if (failTurnInMode === 'unconfirmed') {
          return { confirmed: false, state: 'CREATED', classroomSubmissionId: remoteState.id };
        }
        remoteState.state = 'TURNED_IN';
        return {
          confirmed: true,
          state: 'TURNED_IN',
          classroomSubmissionId: remoteState.id,
          courseId: 'course-9',
          courseWorkId: 'cw-9',
          confirmedAt: '2026-12-13T10:15:00Z',
        };
      },
    };

    // Attempt 1: attachment succeeds remotely, then network drops during turnIn -> stays saved-offline (NOT turned-in!).
    const try1 = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-student-1',
      submissionId: 'sub-retry-1',
      userInitiated: true,
      adapter,
    });
    expect(try1.ok).toBe(false);
    expect(try1.code).toBe('RETRY_LATER');
    expect(try1.state).toBe('saved-offline');
    expect(try1.display.showTurnedIn).toBe(false);
    expect(attachCalls).toBe(1);

    // Attempt 2: token expires during turnIn -> transitions to needs-user-signin; dedupes attachment (still 1 attach call!).
    failTurnInMode = 'auth';
    const try2 = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-student-1',
      submissionId: 'sub-retry-1',
      userInitiated: true,
      adapter,
    });
    expect(try2.ok).toBe(false);
    expect(try2.code).toBe('NEEDS_USER_SIGNIN');
    expect(try2.state).toBe('needs-user-signin');
    expect(try2.actionLabel).toBe('Turn in my saved work');
    expect(try2.display.showTurnedIn).toBe(false);
    expect(attachCalls).toBe(1); // Deduped because readSubmission saw existing attachment!

    // Retrying from needs-user-signin without fresh sign-in confirmation fails closed.
    const staleRetry = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-student-1',
      submissionId: 'sub-retry-1',
      userInitiated: true,
      adapter,
    });
    expect(staleRetry.ok).toBe(false);
    expect(staleRetry.code).toBe('NEEDS_USER_SIGNIN');

    // Attempt 3: fresh sign-in, but Classroom does NOT confirm TURNED_IN -> refuses to display "Turned in".
    failTurnInMode = 'unconfirmed';
    const try3 = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-student-1',
      submissionId: 'sub-retry-1',
      userInitiated: true,
      hasValidSession: true,
      freshTokenAcquired: true,
      adapter,
    });
    expect(try3.ok).toBe(false);
    expect(try3.code).toBe('TURN_IN_UNCONFIRMED');
    expect(try3.state).toBe('saved-offline');
    expect(try3.display.showTurnedIn).toBe(false);
    expect(attachCalls).toBe(1);

    // Attempt 4: Classroom explicitly confirms TURNED_IN -> marks 'turned-in', still only 1 attach call!
    failTurnInMode = 'ok';
    const try4 = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-student-1',
      submissionId: 'sub-retry-1',
      userInitiated: true,
      hasValidSession: true,
      adapter,
    });
    expect(try4.ok).toBe(true);
    expect(try4.state).toBe('turned-in');
    expect(try4.dedupedAttachment).toBe(true);
    expect(try4.display.showTurnedIn).toBe(true);
    expect(try4.display.label).toBe('Turned in');
    expect(attachCalls).toBe(1);
    expect(readCalls).toBe(4);
    expect(turnInCalls).toBe(4);

    // Attempt 5 (idempotency): retrying an already turned-in entry does ZERO extra Classroom calls.
    const try5 = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-student-1',
      submissionId: 'sub-retry-1',
      userInitiated: true,
      adapter,
    });
    expect(try5.ok).toBe(true);
    expect(try5.alreadyTurnedIn).toBe(true);
    expect(try5.deduped).toBe(true);
    expect(readCalls).toBe(4);
    expect(attachCalls).toBe(1);
    expect(turnInCalls).toBe(4);
  });

  it('keeps an existing first turn-in intact unless teacher and student explicitly override, and dedupes remote already-turned-in work', async () => {
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacher.publicKey,
    });
    const first = makeSealedResultUrl(teacher.publicKey, 'PK-keep-1', 'sess-first');
    const second = makeSealedResultUrl(teacher.publicKey, 'PK-keep-1', 'sess-second');

    await queue.enqueue('acct-s', {
      submissionId: 'sub-second',
      courseId: 'course-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-keep-1',
      resultUrl: second.resultUrl,
    });

    let attachCalled = 0;
    let turnInCalled = 0;
    const priorTurnInAdapter = {
      async readSubmission() {
        return { id: 'gs-prior', state: 'TURNED_IN', attachments: [{ link: { url: first.resultUrl } }] };
      },
      async attachResult() { attachCalled += 1; return { ok: true }; },
      async turnIn() { turnInCalled += 1; return { confirmed: true, state: 'TURNED_IN', classroomSubmissionId: 'gs-prior' }; },
    };

    const blocked = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-s',
      submissionId: 'sub-second',
      userInitiated: true,
      adapter: priorTurnInAdapter,
    });
    expect(blocked.ok).toBe(false);
    expect(blocked.code).toBe('PRIOR_TURN_IN_EXISTS');
    expect(blocked.recovery).toEqual(['download-file', 'show-qr']);
    expect(attachCalled).toBe(0);
    expect(turnInCalled).toBe(0);

    // If remote Classroom already has THIS exact sealed URL turned in (e.g. lost confirmation response),
    // retry confirms 'turned-in' cleanly with 0 extra attach or turnIn calls.
    await queue.enqueue('acct-s', {
      submissionId: 'sub-first',
      courseId: 'course-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-keep-1',
      resultUrl: first.resultUrl,
    });
    const reconciled = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-s',
      submissionId: 'sub-first',
      userInitiated: true,
      adapter: priorTurnInAdapter,
    });
    expect(reconciled.ok).toBe(true);
    expect(reconciled.deduped).toBe(true);
    expect(reconciled.alreadyTurnedIn).toBe(true);
    expect(reconciled.state).toBe('turned-in');
    expect(attachCalled).toBe(0);
    expect(turnInCalled).toBe(0);
  });
});

describe('Adversarial hardening (W7-4) — prototype pollution, oversized/malformed cipher, clock-skew/expiry, cross-class key confusion, replay/nonce resistance, quota overflow, strict zero-plaintext', () => {
  const teacherA = QR.generateKeyPair('Ms. Alpha');
  const teacherB = QR.generateKeyPair('Mr. Beta');

  it('blocks prototype pollution in imported coursework manifests, transition contexts, adapter responses, and deep nested inputs', async () => {
    const pollutedCw = JSON.parse(
      `{"id":"cw-p","courseId":"c-p","__proto__":{"pollutedW7":true},"materials":[{"link":{"url":"${DISTRICT_ORIGIN}${LESSON_PATH}#packet=PK-p"}}]}`
    );
    const resManifest = CT.resolveCourseWorkMaterial({
      courseId: 'c-p',
      courseWorkId: 'cw-p',
      packetId: 'PK-p',
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWork: pollutedCw,
    });
    expect(resManifest.ok).toBe(false);
    expect(resManifest.code).toBe('PROTOTYPE_POLLUTION_BLOCKED');
    expect(({}).pollutedW7).toBeUndefined();

    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
    });
    const valid = makeSealedResultUrl(teacherA.publicKey, 'PK-p-1', 'sess-p-1');
    const enq = await queue.enqueue('acct-p', {
      submissionId: 'sub-p-1',
      courseId: 'c-p',
      courseWorkId: 'cw-p',
      packetId: 'PK-p-1',
      resultUrl: valid.resultUrl,
    });
    expect(enq.ok).toBe(true);

    // Polluted or token-bearing updateState context fails closed cleanly.
    const pollutedCtx = JSON.parse('{"userInitiated":true,"constructor":{"prototype":{"pollutedW7Ctx":1}}}');
    const badCtx = await queue.updateState('acct-p', 'sub-p-1', CT.TURN_IN_STATES.SUBMITTING, pollutedCtx);
    expect(badCtx.ok).toBe(false);
    expect(badCtx.code).toBe('PROTOTYPE_POLLUTION_BLOCKED');
    expect(({}).pollutedW7Ctx).toBeUndefined();

    const tokenCtx = await queue.updateState('acct-p', 'sub-p-1', CT.TURN_IN_STATES.SUBMITTING, {
      userInitiated: true,
      accessToken: 'ya29.a0ShouldNeverBeInContext12345',
    });
    expect(tokenCtx.ok).toBe(false);
    expect(tokenCtx.code).toBe('FORBIDDEN_TOKEN_FIELD');

    // Polluted remote Classroom response fails closed before attach/turnIn.
    const pollutedRemote = JSON.parse('{"id":"gs-1","state":"CREATED","__proto__":{"pollutedRemote":1},"attachments":[]}');
    let attachCalled = 0;
    const badRemoteRun = await CT.runUserInitiatedTurnIn({
      queue,
      activeAccountKey: 'acct-p',
      submissionId: 'sub-p-1',
      userInitiated: true,
      adapter: {
        async readSubmission() { return pollutedRemote; },
        async attachResult() { attachCalled += 1; return { ok: true }; },
        async turnIn() { return { confirmed: true, state: 'TURNED_IN', classroomSubmissionId: 'gs-1' }; },
      },
    });
    expect(badRemoteRun.ok).toBe(false);
    expect(badRemoteRun.code).toBe('INVALID_REMOTE_SUBMISSION');
    expect(attachCalled).toBe(0);

    // Deeply nested object (> 32 levels) fails closed cleanly without RangeError.
    let deepObj = { leaf: 1 };
    for (let i = 0; i < 45; i++) deepObj = { nested: deepObj };
    const deepRes = await queue.enqueue('acct-p', {
      courseId: 'c-p',
      courseWorkId: 'cw-p',
      packetId: 'PK-p-1',
      resultUrl: valid.resultUrl,
      extra: deepObj,
    });
    expect(deepRes.ok).toBe(false);
    expect(deepRes.code).toBe('PROTOTYPE_POLLUTION_BLOCKED');
  });

  it('rejects oversized/malformed base32/base64 cipher payloads, all RFC 7748 low-order X25519 points, and all-zero AEAD nonces', () => {
    // Oversized AFQR1 envelope rejected before Base32 decoding.
    const hugeSealed = 'AFQR1:' + 'A'.repeat(CT.DEFAULT_MAX_SEALED_CODE_LENGTH + 64);
    const hugeRes = CT.validateSealedEnvelope(hugeSealed);
    expect(hugeRes.ok).toBe(false);
    expect(hugeRes.code).toBe('SEALED_PAYLOAD_TOO_LARGE');

    // Oversized AFPK1 teacher public key rejected in O(1).
    expect(CT.parseTeacherPublicKey('AFPK1.' + 'A'.repeat(200))).toBeNull();

    // All RFC 7748 low-order X25519 points (with and without bit-255 set) rejected in both teacher key and ephemeral wire key.
    const lowOrderHexes = [
      '0000000000000000000000000000000000000000000000000000000000000000',
      '0100000000000000000000000000000000000000000000000000000000000000',
      'e0eb7a7c3b41b8ae1656e3faf19fc46ada098deb9c32b1fd866205165f49b800',
      '5f9c95bca3508c24b1d0b1559c83ef5b04445cc4581c8e86d8224eddd09f1157',
      'ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f',
      'edffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f',
      'eeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f',
      '0000000000000000000000000000000000000000000000000000000000000080',
      'edffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
    ];
    for (const hex of lowOrderHexes) {
      const ptBytes = Uint8Array.from(Buffer.from(hex, 'hex'));
      const badTeacherKey = 'AFPK1.' + QR.toBase64Url(ptBytes);
      expect(CT.parseTeacherPublicKey(badTeacherKey), `teacher key ${hex}`).toBeNull();

      const wire = new Uint8Array(72);
      wire[0] = 1;
      for (let i = 0; i < 4; i++) wire[1 + i] = parseInt(teacherA.fingerprint.slice(i * 2, i * 2 + 2), 16);
      wire.set(ptBytes, 5);
      wire.fill(9, 37, 49); // non-zero nonce
      wire.fill(7, 49); // tag/ct
      const envRes = CT.validateSealedEnvelope('AFQR1:' + QR.toBase32(wire), { teacherPublicKey: teacherA.publicKey });
      expect(envRes.ok, `wire eph ${hex}`).toBe(false);
      expect(envRes.reason, `wire eph ${hex}`).toBe('low_order_ephemeral_key');
    }

    // All-zero 12-byte AEAD nonce rejected.
    const zeroNonceWire = new Uint8Array(72);
    zeroNonceWire[0] = 1;
    for (let i = 0; i < 4; i++) zeroNonceWire[1 + i] = parseInt(teacherA.fingerprint.slice(i * 2, i * 2 + 2), 16);
    zeroNonceWire.fill(5, 5, 37); // valid non-low-order bytes
    // bytes 37..48 stay all zero (nonce)
    zeroNonceWire.fill(7, 49);
    const zeroNonceRes = CT.validateSealedEnvelope('AFQR1:' + QR.toBase32(zeroNonceWire));
    expect(zeroNonceRes.ok).toBe(false);
    expect(zeroNonceRes.reason).toBe('zero_nonce');

    // Non-canonical trailing bits in Base32 rejected.
    const valid = makeSealedResultUrl(teacherA.publicKey, 'PK-b32', 'sess-b32');
    const badPad = valid.sealedCode + 'B'; // invalid trailing length / non-zero pad bits
    expect(CT.validateSealedEnvelope(badPad).ok).toBe(false);

    // Oversized #practice= base64url token in Classroom coursework material rejected cleanly.
    const hugePractice = CT.resolveCourseWorkMaterial({
      courseId: 'c-1',
      courseWorkId: 'cw-huge',
      packetId: 'PK-huge',
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWork: {
        id: 'cw-huge',
        courseId: 'c-1',
        materials: [{ link: { url: `${DISTRICT_ORIGIN}${LESSON_PATH}#practice=${'A'.repeat(9000)}` } }],
      },
    });
    expect(hugePractice.ok).toBe(false);
    expect(hugePractice.code).toBe('AMBIGUOUS_MATERIAL_MATCH');
  });

  it('enforces clock-skew and expiry boundaries across teacher verification, queued submissions, and #practice= coursework links', async () => {
    const sealed = makeSealedResultUrl(teacherA.publicKey, 'PK-clock-1', 'sess-clock-1');
    // Result finishedAt is 2026-12-13T10:04:00Z.
    const finishedMs = Date.parse('2026-12-13T10:04:00Z');

    // Exact maxAgeMs boundary succeeds; 1 ms past maxAgeMs fails with RESULT_EXPIRED.
    const atBoundary = CT.verifyOpenedSealedResult(sealed.resultUrl, teacherA.secretKey, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      expectedPacketId: 'PK-clock-1',
      maxAgeMs: 60 * 60 * 1000,
      now: finishedMs + 60 * 60 * 1000,
    }, QR);
    expect(atBoundary.ok).toBe(true);

    const pastExpiry = CT.verifyOpenedSealedResult(sealed.resultUrl, teacherA.secretKey, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      expectedPacketId: 'PK-clock-1',
      maxAgeMs: 60 * 60 * 1000,
      now: finishedMs + 60 * 60 * 1000 + 1,
    }, QR);
    expect(pastExpiry.ok).toBe(false);
    expect(pastExpiry.code).toBe('RESULT_EXPIRED');

    // Future clock skew within tolerance succeeds; 1 ms beyond maxFutureSkewMs fails with CLOCK_SKEW_REJECTED.
    const withinSkew = CT.verifyOpenedSealedResult(sealed.resultUrl, teacherA.secretKey, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      expectedPacketId: 'PK-clock-1',
      maxFutureSkewMs: 300000,
      now: finishedMs - 300000,
    }, QR);
    expect(withinSkew.ok).toBe(true);

    const beyondSkew = CT.verifyOpenedSealedResult(sealed.resultUrl, teacherA.secretKey, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      expectedPacketId: 'PK-clock-1',
      maxFutureSkewMs: 300000,
      now: finishedMs - 300001,
    }, QR);
    expect(beyondSkew.ok).toBe(false);
    expect(beyondSkew.code).toBe('CLOCK_SKEW_REJECTED');

    // Queue entry expiry and future clock-skew guard in runUserInitiatedTurnIn.
    let clockIso = '2026-12-13T10:00:00.000Z';
    const timedQueue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
      maxEntryAgeMs: 60 * 1000,
      maxClockSkewMs: 5000,
      now: () => clockIso,
    });
    const enq = await timedQueue.enqueue('acct-clk', {
      submissionId: 'sub-clk-1',
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-clock-1',
      resultUrl: sealed.resultUrl,
    });
    expect(enq.ok).toBe(true);

    let adapterCalls = 0;
    const spyAdapter = {
      async readSubmission() { adapterCalls += 1; return { id: 'gs-1', state: 'CREATED', attachments: [] }; },
      async attachResult() { adapterCalls += 1; return { ok: true }; },
      async turnIn() { adapterCalls += 1; return { confirmed: true, state: 'TURNED_IN', classroomSubmissionId: 'gs-1' }; },
    };

    // Clock jumps backwards beyond maxClockSkewMs -> CLOCK_SKEW_FUTURE.
    clockIso = '2026-12-13T09:59:50.000Z';
    const futureRes = await CT.runUserInitiatedTurnIn({
      queue: timedQueue,
      activeAccountKey: 'acct-clk',
      submissionId: 'sub-clk-1',
      userInitiated: true,
      adapter: spyAdapter,
    });
    expect(futureRes.ok).toBe(false);
    expect(futureRes.code).toBe('CLOCK_SKEW_FUTURE');
    expect(futureRes.recovery).toEqual(['download-file', 'show-qr']);

    // Clock advances past maxEntryAgeMs -> SUBMISSION_EXPIRED with file/QR recovery.
    clockIso = '2026-12-13T10:01:00.001Z';
    const expiredRes = await CT.runUserInitiatedTurnIn({
      queue: timedQueue,
      activeAccountKey: 'acct-clk',
      submissionId: 'sub-clk-1',
      userInitiated: true,
      adapter: spyAdapter,
    });
    expect(expiredRes.ok).toBe(false);
    expect(expiredRes.code).toBe('SUBMISSION_EXPIRED');
    expect(expiredRes.recovery).toEqual(['download-file', 'show-qr']);
    expect(adapterCalls).toBe(0);

    // #practice= coursework link expiry enforcement.
    const expPracticeToken = Buffer.from(JSON.stringify([
      'https://script.google.com/a/macros/district.edu/s/demo/exec',
      'PK-exp-link',
      '0'.repeat(48),
      '2026-12-13T12:00:00.000Z',
      'a'.repeat(64),
    ])).toString('base64url');
    const cwObj = {
      id: 'cw-exp',
      courseId: 'c-1',
      materials: [{ link: { url: `${DISTRICT_ORIGIN}${LESSON_PATH}#practice=${expPracticeToken}` } }],
    };
    expect(CT.resolveCourseWorkMaterial({
      courseId: 'c-1',
      courseWorkId: 'cw-exp',
      packetId: 'PK-exp-link',
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWork: cwObj,
      enforcePracticeExpiry: true,
      now: '2026-12-13T12:00:00.000Z',
    }).ok).toBe(true);
    const linkExpired = CT.resolveCourseWorkMaterial({
      courseId: 'c-1',
      courseWorkId: 'cw-exp',
      packetId: 'PK-exp-link',
      districtOrigin: DISTRICT_ORIGIN,
      lessonPath: LESSON_PATH,
      courseWork: cwObj,
      enforcePracticeExpiry: true,
      now: '2026-12-13T12:00:00.001Z',
    });
    expect(linkExpired.ok).toBe(false);
    expect(linkExpired.code).toBe('PRACTICE_LINK_EXPIRED');
  });

  it('prevents cross-class and cross-teacher key confusion (per-course key pins, v1/v2 KDF mismatch, and turn-in course binding)', async () => {
    const multiClassQueue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      courseRecipientKeys: {
        'course-math': teacherA.publicKey,
        'course-ela': teacherB.publicKey,
      },
      qrCrypto: QR,
    });

    const mathWorkForA = makeSealedResultUrl(teacherA.publicKey, 'PK-math-1', 'sess-math-1');
    const mathWorkForB = makeSealedResultUrl(teacherB.publicKey, 'PK-math-1', 'sess-math-b');

    // Submitting Teacher B's sealed result to Teacher A's math course fails closed.
    const wrongTeacherForCourse = await multiClassQueue.enqueue('acct-stu', {
      submissionId: 'sub-wrong-class',
      courseId: 'course-math',
      courseWorkId: 'cw-math-1',
      packetId: 'PK-math-1',
      resultUrl: mathWorkForB.resultUrl,
    });
    expect(wrongTeacherForCourse.ok).toBe(false);
    expect(wrongTeacherForCourse.code).toBe('RECIPIENT_MISMATCH');

    // Per-item teacherPublicKey cannot override the course-pinned key.
    const overrideCoursePin = await multiClassQueue.enqueue('acct-stu', {
      submissionId: 'sub-override-class',
      courseId: 'course-math',
      courseWorkId: 'cw-math-1',
      packetId: 'PK-math-1',
      teacherPublicKey: teacherB.publicKey,
      resultUrl: mathWorkForB.resultUrl,
    });
    expect(overrideCoursePin.ok).toBe(false);
    expect(overrideCoursePin.code).toBe('RECIPIENT_MISMATCH');

    // Matching teacher key for course-math succeeds.
    const okMath = await multiClassQueue.enqueue('acct-stu', {
      submissionId: 'sub-math-1',
      courseId: 'course-math',
      courseWorkId: 'cw-math-1',
      packetId: 'PK-math-1',
      resultUrl: mathWorkForA.resultUrl,
    });
    expect(okMath.ok).toBe(true);

    // runUserInitiatedTurnIn rejects cross-class expectedCourseId / expectedCourseWorkId / expectedPacketId mismatch before adapter runs.
    let called = 0;
    const adapter = {
      async readSubmission() { called += 1; return { id: 'gs-1', state: 'CREATED', attachments: [] }; },
      async attachResult() { called += 1; return { ok: true }; },
      async turnIn() { called += 1; return { confirmed: true, state: 'TURNED_IN', classroomSubmissionId: 'gs-1' }; },
    };
    expect((await CT.runUserInitiatedTurnIn({
      queue: multiClassQueue, activeAccountKey: 'acct-stu', submissionId: 'sub-math-1',
      expectedCourseId: 'course-ela', userInitiated: true, adapter,
    })).code).toBe('COURSE_MISMATCH');
    expect((await CT.runUserInitiatedTurnIn({
      queue: multiClassQueue, activeAccountKey: 'acct-stu', submissionId: 'sub-math-1',
      expectedCourseWorkId: 'cw-other', userInitiated: true, adapter,
    })).code).toBe('COURSEWORK_MISMATCH');
    expect((await CT.runUserInitiatedTurnIn({
      queue: multiClassQueue, activeAccountKey: 'acct-stu', submissionId: 'sub-math-1',
      expectedPacketId: 'PK-other', userInitiated: true, adapter,
    })).code).toBe('PACKET_ID_MISMATCH');
    expect(called).toBe(0);

    // Wire v2 password key with different KDF salt (or v1 vs v2 mismatch) fails closed even if fingerprint were forced.
    const pwKey1 = await QR.keyFromPassword('river stone cedar', { salt: new Uint8Array(16).fill(1) });
    const v2Sealed = makeSealedResultUrl(pwKey1.publicKey, 'PK-v2-kdf', 'sess-v2-kdf');
    // Tamper the KDF salt byte inside the wire while keeping version=2 and same 4-byte fingerprint.
    const v2Wire = QR.fromBase32(v2Sealed.sealedCode.slice('AFQR1:'.length));
    const tamperedKdfWire = new Uint8Array(v2Wire);
    tamperedKdfWire[6] ^= 0xff; // flip salt byte
    const tamperedKdfCode = 'AFQR1:' + QR.toBase32(tamperedKdfWire);
    const kdfMismatch = CT.validateSealedEnvelope(tamperedKdfCode, { teacherPublicKey: pwKey1.publicKey });
    expect(kdfMismatch.ok).toBe(false);
    expect(kdfMismatch.code).toBe('RECIPIENT_MISMATCH');
  });

  it('resists duplicate-nonce and exact-envelope replays both in the student queue and on teacher unseal without cache poisoning', async () => {
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
    });
    const first = makeSealedResultUrl(teacherA.publicKey, 'PK-rep-1', 'sess-rep-1');

    const enq1 = await queue.enqueue('acct-rep', {
      submissionId: 'sub-rep-1',
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-rep-1',
      resultUrl: first.resultUrl,
    });
    expect(enq1.ok).toBe(true);

    // 1. Replaying the exact same sealed payload under a different submissionId fails closed.
    const replayExact = await queue.enqueue('acct-rep', {
      submissionId: 'sub-rep-2',
      courseId: 'c-1',
      courseWorkId: 'cw-2',
      packetId: 'PK-rep-1',
      resultUrl: first.resultUrl,
    });
    expect(replayExact.ok).toBe(false);
    expect(replayExact.code).toBe('REPLAYED_SEALED_PAYLOAD');
    expect(replayExact.existingSubmissionId).toBe('sub-rep-1');

    // 2. Crafting a distinct ciphertext that reuses the same AEAD nonce + fingerprint fails closed with DUPLICATE_ENVELOPE_NONCE.
    const rawWire = QR.fromBase32(first.sealedCode.slice('AFQR1:'.length));
    const reusedNonceWire = new Uint8Array(rawWire);
    reusedNonceWire[reusedNonceWire.length - 1] ^= 0x01; // mutate ciphertext/tag, keep same fp + ephPk + nonce
    const reusedNonceCode = 'AFQR1:' + QR.toBase32(reusedNonceWire);
    const reusedNonceUrl = `${DISTRICT_ORIGIN}${RESULT_PATH}#result=${reusedNonceCode}`;
    const replayNonce = await queue.enqueue('acct-rep', {
      submissionId: 'sub-rep-3',
      courseId: 'c-1',
      courseWorkId: 'cw-2',
      packetId: 'PK-rep-1',
      resultUrl: reusedNonceUrl,
    });
    expect(replayNonce.ok).toBe(false);
    expect(replayNonce.code).toBe('DUPLICATE_ENVELOPE_NONCE');

    // 3. Teacher-side seenNonces replay guard: forged envelope must NOT poison the guard; genuine envelope accepted once only.
    const seenNonces = new Set();
    const forgedAttempt = CT.verifyOpenedSealedResult(reusedNonceUrl, teacherA.secretKey, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      seenNonces,
    }, QR);
    expect(forgedAttempt.ok).toBe(false);
    expect(forgedAttempt.code).toBe('UNSEAL_FAILED');
    expect(seenNonces.size).toBe(0); // Guard was NOT poisoned by unauthenticated forgery!

    const genuine1 = CT.verifyOpenedSealedResult(first.resultUrl, teacherA.secretKey, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      expectedPacketId: 'PK-rep-1',
      seenNonces,
    }, QR);
    expect(genuine1.ok).toBe(true);
    expect(seenNonces.size).toBeGreaterThan(0);

    const genuineReplay = CT.verifyOpenedSealedResult(first.resultUrl, teacherA.secretKey, {
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      expectedPacketId: 'PK-rep-1',
      seenNonces,
    }, QR);
    expect(genuineReplay.ok).toBe(false);
    expect(genuineReplay.code).toBe('DUPLICATE_ENVELOPE_NONCE');
  });

  it('handles storage quota overflow gracefully with file/QR recovery and zero eviction of earlier entries', async () => {
    const first = makeSealedResultUrl(teacherA.publicKey, 'PK-q-1', 'sess-q-1');
    const second = makeSealedResultUrl(teacherA.publicKey, 'PK-q-2', 'sess-q-2');

    // Tight byte cap on createMemoryStore allows entry #1, overflows cleanly on entry #2.
    const probeQueue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
    });
    const probeRes = await probeQueue.enqueue('acct-q', {
      submissionId: 'sub-q-1',
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-q-1',
      resultUrl: first.resultUrl,
    });
    const singleEntryBytes = Buffer.byteLength(JSON.stringify(probeRes.entry), 'utf8');
    const tinyStore = CT.createMemoryStore({ maxBytes: singleEntryBytes + 128 });
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
      store: tinyStore,
    });

    const r1 = await queue.enqueue('acct-q', {
      submissionId: 'sub-q-1',
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-q-1',
      resultUrl: first.resultUrl,
    });
    expect(r1.ok).toBe(true);

    const r2 = await queue.enqueue('acct-q', {
      submissionId: 'sub-q-2',
      courseId: 'c-1',
      courseWorkId: 'cw-2',
      packetId: 'PK-q-2',
      resultUrl: second.resultUrl,
    });
    expect(r2.ok).toBe(false);
    expect(r2.code).toBe('STORAGE_QUOTA_EXCEEDED');
    expect(r2.evicted).toBe(false);
    expect(r2.recovery).toEqual(['download-file', 'show-qr']);

    // Entry #1 remains completely intact.
    expect((await queue.listForAccount('acct-q')).entries).toHaveLength(1);
    expect((await queue.getEntry('acct-q', 'sub-q-1')).resultUrl).toBe(first.resultUrl);

    // IndexedDB DOMException QuotaExceededError during updateState also fails gracefully without throwing.
    const quotaOnPutStore = {
      async get() { return r1.entry; },
      async put() {
        const err = new Error('The quota has been exceeded.');
        err.name = 'QuotaExceededError';
        throw err;
      },
      async delete() { return false; },
      async listByAccount() { return [r1.entry]; },
      async clearAccount() { return 0; },
    };
    const q2 = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
      store: quotaOnPutStore,
    });
    const upd = await q2.updateState('acct-q', 'sub-q-1', CT.TURN_IN_STATES.SUBMITTING, { userInitiated: true });
    expect(upd.ok).toBe(false);
    expect(upd.code).toBe('STORAGE_QUOTA_EXCEEDED');
    expect(upd.evicted).toBe(false);
    expect(upd.recovery).toEqual(['download-file', 'show-qr']);
  });

  it('enforces strict zero-plaintext persistence on shared devices across queue and direct storage writes', async () => {
    const valid = makeSealedResultUrl(teacherA.publicKey, 'PK-zp-1', 'sess-zp-1', {
      learner: 'PLAINTEXT_STUDENT_NAME_ADA',
      word: 'PLAINTEXT_ANSWER_SECRET',
    });
    const memStore = CT.createMemoryStore();
    const idbStore = CT.createIndexedDbStore({ indexedDB: makeMockIndexedDB() });
    const queue = CT.createTurnInQueue({
      districtOrigin: DISTRICT_ORIGIN,
      resultPath: RESULT_PATH,
      teacherPublicKey: teacherA.publicKey,
      store: memStore,
    });

    // 1. Enqueue rejects inputs carrying plaintext student fields.
    for (const badField of [
      { learner: 'Ada Lovelace' },
      { studentName: 'Ada' },
      { responses: ['sh'] },
      { answers: { q1: 'ship' } },
      { score: 95 },
      { plaintextResult: { items: [] } },
    ]) {
      const blocked = await queue.enqueue('acct-zp', {
        courseId: 'c-1',
        courseWorkId: 'cw-1',
        packetId: 'PK-zp-1',
        resultUrl: valid.resultUrl,
        ...badField,
      });
      expect(blocked.ok).toBe(false);
      expect(blocked.code).toBe('PLAINTEXT_PERSISTENCE_BLOCKED');
    }

    // 2. Direct store.put() calls on BOTH memoryStore and indexedDbStore refuse unsealed/plaintext payloads.
    const plaintextRow = {
      accountKey: 'acct-zp',
      submissionId: 'sub-plain',
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-zp-1',
      resultUrl: `${DISTRICT_ORIGIN}${RESULT_PATH}#result={"learner":"Ada","score":100}`,
      sealedCode: '{"learner":"Ada","score":100}',
      fingerprint: teacherA.fingerprint,
      wireVersion: 1,
      state: 'saved-offline',
      attempts: 0,
      createdAt: '2026-12-13T10:00:00Z',
      updatedAt: '2026-12-13T10:00:00Z',
      lastErrorCode: null,
      classroomSubmissionId: null,
      turnedInAt: null,
    };
    await expect(memStore.put('acct-zp', plaintextRow)).rejects.toMatchObject({ code: 'PLAINTEXT_PERSISTENCE_BLOCKED' });
    await expect(idbStore.put('acct-zp', plaintextRow)).rejects.toMatchObject({ code: 'PLAINTEXT_PERSISTENCE_BLOCKED' });

    // 3. Valid sealed enqueue stores ZERO plaintext learner names or responses.
    const okEnq = await queue.enqueue('acct-zp', {
      submissionId: 'sub-sealed-ok',
      courseId: 'c-1',
      courseWorkId: 'cw-1',
      packetId: 'PK-zp-1',
      resultUrl: valid.resultUrl,
    });
    expect(okEnq.ok).toBe(true);
    const persistedJson = JSON.stringify((await queue.listForAccount('acct-zp')).entries);
    expect(persistedJson).not.toContain('PLAINTEXT_STUDENT_NAME_ADA');
    expect(persistedJson).not.toContain('PLAINTEXT_ANSWER_SECRET');

    // 4. Bare Google refresh tokens, Basic auth headers, and AFSK2 keys are caught even in ordinary fields.
    expect(CT.forbidTokenFields({ note: '1//0gFakeRefreshTokenValue123456' }).code).toBe('FORBIDDEN_TOKEN_FIELD');
    expect(CT.forbidTokenFields({ header: 'Basic dXNlcjpwYXNzMTIzNA==' }).code).toBe('FORBIDDEN_TOKEN_FIELD');
    expect(CT.forbidTokenFields({ k: 'AFSK2.secretKeyMaterial123456' }).code).toBe('FORBIDDEN_TOKEN_FIELD');
  });
});
