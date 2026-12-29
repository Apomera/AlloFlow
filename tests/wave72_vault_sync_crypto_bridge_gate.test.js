/**
 * Wave 72 Gate Suite:
 * 72A — Cross-origin storage bridge & crash-wipe FERPA closure
 * 72B — Fail-closed FirestoreSync shims, live-session filtering, stringified data stripping & sequence-sense fallback shuffle
 * 72C — Device Vault requireUnlocked & locked auto-compaction deferral, Access Code setCode replace block,
 *       Learner-role session AI key fence, AlloCrypto destroyed-DEK rejection, Revision-0 CAS deadlock fix,
 *       Lesson File Envelope fail-closed verification & student-evidence stripping.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { sliceBetween, indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

beforeAll(() => {
  const React = require(resolve(ROOT, 'desktop/web-app/node_modules/react'));
  global.React = window.React = React;
  try {
    Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true });
    Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  } catch (_) {}
  loadAlloModule('allo_crypto_module.js');
  loadAlloModule('allo_device_vault_module.js');
  loadAlloModule('allo_recovery_vault_integration_module.js');
  loadAlloModule('device_access_code_module.js');
  loadAlloModule('firestore_sync_module.js');
  loadAlloModule('live_aac_module.js');
  loadAlloModule('lesson_file_envelope_module.js');
});

describe('Wave 72A — Storage bridge FERPA exclusion & crash-wipe clinical preservation', () => {
  it('excludes all 10 clinical vault prefixes and 9 private classroom/teacher keys from ls_prefs/all', async () => {
    const utilsSrc = read('utils_pure_source.jsx');
    const prefsBlock = sliceBetween(
      utilsSrc,
      'const _isPrivateClassroomStorageKey =',
      'const storageDB =',
      { file: 'utils_pure_source.jsx' }
    );
    const values = new Map(Object.entries({
      allo_theme: 'dark',
      allo_educator_evaluation_v1: 'eval-secret',
      allo_sped_cases_v1: 'sped-secret',
      allo_mtss_groups_v1: 'mtss-secret',
      allo_meetdocs_iep_v1: 'iep-secret',
      alloflow_teacher_private_labels: 'real-student-names',
      alloflow_offline_grades: 'decrypted-grades',
      alloflow_inbox_session: 'calibration-anchors',
      allo_teacher_comments: 'teacher-notes',
      allo_teacher_adv_overrides_v1: 'adv-overrides',
      allo_teacher_learning_reviews_v1: 'learning-reviews',
      allo_cico_cards_v1: 'cico-behavior',
    }));
    const storage = {
      get length() { return values.size; },
      key: (i) => [...values.keys()][i] ?? null,
      getItem: (k) => values.get(k) ?? null,
      setItem: (k, v) => values.set(k, String(v)),
      removeItem: (k) => values.delete(k),
    };
    let savedRecord = null;
    let snapHandler = null;
    const ds = {
      status: () => ({ backend: 'bridge-iframe', connected: true }),
      get: async () => savedRecord ? JSON.parse(JSON.stringify(savedRecord)) : null,
      compareAndSwap: async (_ns, _k, _exp, next) => {
        savedRecord = { ...JSON.parse(JSON.stringify(next)), revision: (savedRecord?.revision || 0) + 1 };
        return { applied: true, value: savedRecord, revision: savedRecord.revision };
      },
    };
    const fakeWin = { addEventListener: () => {}, dispatchEvent: () => {} };
    const fakeDoc = { visibilityState: 'visible', addEventListener: () => {} };
    new Function('window', 'document', 'localStorage', '_dsBridgeWanted', '_dsBridge', 'setInterval', 'CustomEvent', prefsBlock)(
      fakeWin, fakeDoc, storage, true, async () => ds, (fn) => { snapHandler = fn; }, function (t, o) { this.type = t; this.detail = o?.detail; }
    );
    await fakeWin.__alloRetryPrefsHydration();
    await snapHandler();

    expect(savedRecord).toBeTruthy();
    expect(savedRecord.allo_theme).toBe('dark');
    for (const blocked of [
      'allo_educator_evaluation_v1', 'allo_sped_cases_v1', 'allo_mtss_groups_v1', 'allo_meetdocs_iep_v1',
      'alloflow_teacher_private_labels', 'alloflow_offline_grades', 'alloflow_inbox_session',
      'allo_teacher_comments', 'allo_teacher_adv_overrides_v1', 'allo_cico_cards_v1',
      'allo_teacher_learning_reviews_v1',
    ]) {
      expect(savedRecord).not.toHaveProperty(blocked);
    }
  });

  it('preserves allo_meetdocs_ in ALLO_WIPE_KEEP_RE on crash-screen cache clear', () => {
    const anti = read('AlloFlowANTI.txt');
    const match = anti.match(/var ALLO_WIPE_KEEP_RE = (\/[^;]+\/);/);
    expect(match).toBeTruthy();
    const re = new Function('return ' + match[1])();
    expect(re.test('allo_meetdocs_v1')).toBe(true);
    expect(re.test('allo_educator_evaluation_v1')).toBe(true);
    expect(re.test('allo_sped_cases_v1')).toBe(true);
    expect(re.test('allo_mtss_v1')).toBe(true);
  });
});

describe('Wave 72B — Fail-closed FirestoreSync shims, live-session filters & sequence-sense shuffle', () => {
  it('makes pre-load sanitizeHistoryForCloud & prepareSessionResourcesForWrite shims fail closed and gates writers', () => {
    const anti = read('AlloFlowANTI.txt');
    const shimBlock = sliceBetween(
      anti,
      'let stripUndefined =',
      'function _upgradeFirestoreSync()',
      { file: 'AlloFlowANTI.txt' }
    );
    const shims = new Function(shimBlock + '; return { sanitizeHistoryForCloud, prepareSessionResourcesForWrite };')();
    expect(() => shims.sanitizeHistoryForCloud([{ type: 'persona-transcript' }])).toThrow(/FirestoreSync/);
    expect(() => shims.prepareSessionResourcesForWrite([{ type: 'quiz' }])).toThrow(/FirestoreSync/);
    expect(anti).toContain('writeToSession: FirestoreSync security module not loaded');
    expect(anti).toContain('window.AlloModules.FirestoreSync === true');
  });

  it('blocks persona-session, fluency-record, socratic-checkin, *-submission, submissionCopy, and stringified teacher/practice data', () => {
    const cloud = window.sanitizeHistoryForCloud([
      { id: 'ps1', type: 'persona-session', data: { transcript: 'private' } },
      { id: 'ma1', type: 'memory-aid', data: JSON.stringify({ cards: [{ term: 'Cell', practiceAttempts: [{ ok: true }], retrievalAttempts: [1] }] }) },
      { id: 'ok1', type: 'glossary', data: [{ term: 'Osmosis' }] },
    ]);
    expect(cloud.map(x => x.id)).toEqual(['ma1', 'ok1']);
    expect(cloud[0].data.cards[0]).not.toHaveProperty('practiceAttempts');
    expect(cloud[0].data.cards[0]).not.toHaveProperty('retrievalAttempts');

    const live = window.prepareSessionResourcesForWrite([
      { id: 'fl1', type: 'fluency-record', data: { metrics: { wcpm: 95 } } },
      { id: 'sc1', type: 'socratic-checkin', data: { reply: 'private' } },
      { id: 'sub1', type: 'storyforge-submission', data: { title: 'My Story' } },
      { id: 'sub2', type: 'quiz', data: JSON.stringify({ submissionCopy: true, title: 'Student Copy' }) },
      { id: 'ps2', type: 'persona-session', data: { messages: [] } },
      { id: 'ma2', type: 'memory-aid', data: JSON.stringify({ cards: [{ term: 'DNA', factCheck: 'Teacher check', visualCheck: 'Critique', practiceAttempts: [1] }] }) },
      { id: 'gl1', type: 'glossary', data: JSON.stringify({ terms: ['Mitochondria'], teacherNotes: 'Secret teacher cue', facilitationNotes: 'Ask this' }) },
    ]);
    expect(live.resources.map(x => x.id)).toEqual(['ma2', 'gl1']);
    expect(live.resources[0].data.cards[0]).not.toHaveProperty('factCheck');
    expect(live.resources[0].data.cards[0]).not.toHaveProperty('visualCheck');
    expect(live.resources[0].data.cards[0]).not.toHaveProperty('practiceAttempts');
    expect(live.resources[1].data).not.toHaveProperty('teacherNotes');
    expect(live.resources[1].data).not.toHaveProperty('facilitationNotes');
  });

  it('deterministically permutes graded sequence-sense items when presentedOrder is missing or invalid', () => {
    const canonicalItems = ['Step 1', 'Step 2', 'Step 3', 'Step 4'];
    const quiz = {
      id: 'q-seq-1',
      type: 'quiz',
      data: {
        deliverySettings: { feedbackTiming: 'teacher-graded' },
        questions: [
          { id: 'seq-missing', type: 'sequence-sense', question: 'Put the steps in order.', items: canonicalItems },
          { id: 'seq-corrupt', type: 'sequence-sense', question: 'Bad order.', items: canonicalItems, presentedOrder: [0, 0, 1, 2] },
          { id: 'seq-valid', type: 'sequence-sense', question: 'Valid order.', items: canonicalItems, presentedOrder: [0, 2, 1, 3] },
        ],
      },
    };

    const liveQuiz = window.prepareSessionResourcesForWrite([quiz]).resources[0];
    const [qMissing, qCorrupt, qValid] = liveQuiz.data.questions;
    expect(qMissing.itemsInDisplayOrder).toBe(true);
    expect(qMissing.items).not.toEqual(canonicalItems);
    expect([...qMissing.items].sort()).toEqual([...canonicalItems].sort());
    expect(qMissing.presentedOrder).toEqual([0, 1, 2, 3]);

    expect(qCorrupt.itemsInDisplayOrder).toBe(true);
    expect(qCorrupt.items).not.toEqual(canonicalItems);
    expect([...qCorrupt.items].sort()).toEqual([...canonicalItems].sort());

    expect(qValid.items).toEqual(['Step 1', 'Step 3', 'Step 2', 'Step 4']);

    const packed = window.AlloModules.LiveAac.serializeResourceForStudentPack(quiz, {
      sanitizeHistoryForCloud: window.sanitizeHistoryForCloud,
      stripUndefined: window.stripUndefined,
    });
    expect(packed.data.questions[0].items).toEqual(qMissing.items);
    expect(packed.data.questions[1].items).toEqual(qCorrupt.items);
    expect(packed.data.questions[2].items).toEqual(qValid.items);
  });
});

describe('Wave 72C — Device Vault, Access Code, Crypto, Recovery Integration & Lesson Envelope hardening', () => {
  it('enforces requireUnlocked on locked Device Vault mutations and defers auto-compaction in HostHandlers', async () => {
    let rev = 1;
    let store = Object.assign(window.AlloModules.AlloDeviceVault.emptyPlainStore(), {
      snapshots: [{ id: 's1', title: 'Secret', savedAt: '2026-08-12T10:00:00.000Z', payload: { a: 1 } }],
    });
    const repo = {
      async read() { return { revision: rev, store: JSON.parse(JSON.stringify(store)) }; },
      async compareAndSwap(expected, next) {
        if (expected !== rev) return false;
        rev += 1;
        store = JSON.parse(JSON.stringify(next));
        return true;
      },
    };
    const vault = window.AlloModules.AlloDeviceVault.createRecoveryVaultController({
      repository: repo,
      crypto: window.AlloModules.AlloCrypto,
      iterations: 10000,
    });
    await vault.enableProtection('StrongPass!123');
    vault.lock();

    await expect(vault.setPinned('s1', true, { requireUnlocked: true })).rejects.toMatchObject({ code: 'VAULT_LOCKED' });
    await expect(vault.deleteSnapshot('s1', { requireUnlocked: true })).rejects.toMatchObject({ code: 'VAULT_LOCKED' });
    await expect(vault.setPolicy('compact', 'compact', { requireUnlocked: true })).rejects.toMatchObject({ code: 'VAULT_LOCKED' });

    const hostSrc = read('host_handlers_source.jsx');
    const pressureStart = indexOfOrThrow(hostSrc, 'if (__d.canvasRecoveryVaultState.enabled) {', { file: 'host_handlers_source.jsx' });
    const pressureSlice = hostSrc.slice(pressureStart, pressureStart + 600);
    expect(pressureSlice).toContain('if (__d.canvasRecoveryVaultState.locked)');
    expect(pressureSlice.indexOf('if (__d.canvasRecoveryVaultState.locked)')).toBeLessThan(
      pressureSlice.indexOf("controller.setPolicy('automatic'")
    );
  });

  it('rejects public setCode({ replace: true }) when a code is already configured, and fences learner AI config on Canvas', async () => {
    localStorage.clear();
    sessionStorage.clear();
    const dac = window.AlloModules.DeviceAccessCode;
    await dac.setCode('Teacher-Code-1', { iterations: 10000 });
    await expect(dac.setCode('Attacker-Code-2', { replace: true, iterations: 10000 }))
      .rejects.toMatchObject({ code: 'allo/access-code-already-set' });
    expect((await dac.verify('Teacher-Code-1', { iterations: 10000 })).ok).toBe(true);

    const anti = read('AlloFlowANTI.txt');
    const grabFn = (mark) => sliceBetween(anti, mark, '\n}', { file: 'AlloFlowANTI.txt', includeEnd: true });
    const grabLine = (mark) => sliceBetween(anti, mark, '\n', { file: 'AlloFlowANTI.txt' });
    const runStored = (learner) => new Function([
      'const _isCanvasEnv = true;',
      'const _alloHasAnyStudentEntry = () => false;',
      `const localStorage = { getItem: () => ${JSON.stringify(JSON.stringify({ backend: 'gemini', apiKey: 'plain-k', models: { default: 'm' } }))} };`,
      `const window = { sessionStorage: { getItem: () => ${JSON.stringify(JSON.stringify({ apiKey: 'session-k', geminiApiKey: 'gem-k' }))} }, __alloLearnerRoleActive: ${JSON.stringify(learner)} };`,
      grabFn('function _alloPastedAiKeyFenceActive()'),
      grabLine('const _ALLO_AI_SECRET_FIELD = '),
      grabLine('const _ALLO_KEYLESS_AI_BACKENDS = '),
      grabFn('function _alloAiCredentialDestination(config)'),
      grabFn('function _alloStripAiSecrets(config)'),
      grabFn('function _alloStoredAiConfig()'),
      'return _alloStoredAiConfig();',
    ].join('\n'))();

    expect(runStored(false).apiKey).toBe('session-k');
    expect(runStored(true).apiKey).toBeUndefined();
    expect(runStored(true).geminiApiKey).toBeUndefined();
  });

  it('rejects destroyed DEKs in AlloCrypto encryptRecord/decryptRecord and avoids revision-0 CAS deadlock', async () => {
    const cryptoApi = window.AlloModules.AlloCrypto;
    const dek = await cryptoApi.createVaultKey();
    const env = await cryptoApi.encryptRecord({ hello: 'world' }, dek, 'aad-1');
    expect(await cryptoApi.decryptRecord(env, dek, 'aad-1')).toEqual({ hello: 'world' });
    expect(cryptoApi.destroyVaultKey(dek)).toBe(true);
    await expect(cryptoApi.encryptRecord({ hello: 'after' }, dek, 'aad-1')).rejects.toThrow(/destroyed/i);
    await expect(cryptoApi.decryptRecord(env, dek, 'aad-1')).rejects.toThrow(/destroyed/i);

    let stored = { version: 2, revision: 0, snapshots: [] };
    const repo = window.AlloModules.AlloRecoveryVaultIntegration.createDeviceRepository({
      async get() { return JSON.parse(JSON.stringify(stored)); },
      async compareAndSwap(_ns, _k, expected, next) {
        if (!expected || expected.mode !== 'value') return { applied: false };
        stored = { ...JSON.parse(JSON.stringify(next)), revision: 1 };
        return { applied: true, revision: 1 };
      },
    });
    const head = await repo.read();
    expect(head.revision).toEqual({ mode: 'value', value: stored });
    await expect(repo.compareAndSwap(head.revision, { version: 1, snapshots: [] })).resolves.toBe(true);
  });

  it('fails closed in _extractLessonFromHtml without crypto.subtle and strips socratic/persona/memory-aid evidence in lesson files', async () => {
    const LFE = window.AlloModules.LessonFileEnvelope;

    const sanitized = LFE.sanitizeHistoryForLessonFile([
      { id: 'sc1', type: 'socratic-checkin', data: { messages: ['secret'] } },
      { id: 'p1', type: 'persona', data: { name: 'Marie Curie', chatHistory: ['hi'], savedDialogue: ['log'] } },
      { id: 'p2', type: 'persona', data: [{ name: 'Galileo', chatHistory: ['hi'], savedDialogue: ['log'] }] },
      { id: 'ma1', type: 'memory-aid', data: { practiceAttempts: [1], retrievalAttempts: [2], cards: [{ term: 'Atom', practiceAttempts: [3], retrievalAttempts: [4] }] } },
    ]);
    expect(sanitized.map(x => x.id)).toEqual(['p1', 'p2', 'ma1']);
    expect(sanitized[0].data).not.toHaveProperty('chatHistory');
    expect(sanitized[0].data).not.toHaveProperty('savedDialogue');
    expect(sanitized[1].data[0]).not.toHaveProperty('chatHistory');
    expect(sanitized[1].data[0]).not.toHaveProperty('savedDialogue');
    expect(sanitized[2].data).not.toHaveProperty('practiceAttempts');
    expect(sanitized[2].data).not.toHaveProperty('retrievalAttempts');
    expect(sanitized[2].data.cards[0]).not.toHaveProperty('practiceAttempts');
    expect(sanitized[2].data.cards[0]).not.toHaveProperty('retrievalAttempts');

    const miscSrc = read('misc_handlers_source.jsx');
    const extractSrc = sliceBetween(miscSrc, 'const _miscUtf8ByteLength =', 'const handleLoadProject =', { file: 'misc_handlers_source.jsx' });
    const _miscIsBlockedKey = (k) => k === '__proto__' || k === 'constructor' || k === 'prototype';
    const extractFn = new Function('window', 'globalThis', 'DOMParser', '_miscIsBlockedKey', extractSrc + '; return _extractLessonFromHtml;')(
      {},
      { crypto: null },
      window.DOMParser,
      _miscIsBlockedKey
    );
    const payload = JSON.stringify({ allopack: { spec: '1.0' }, history: [] });
    const fakeHtml = '<!doctype html><html><head><meta name="alloflow-lesson-file" content="1"></head><body>'
      + '<script id="alloflow-lesson-meta" type="application/json">'
      + JSON.stringify({ format: 'alloflow-lesson-file', v: 1, bytes: Buffer.byteLength(payload, 'utf8'), sha256: 'a'.repeat(64) })
      + '</script><script id="alloflow-lesson" type="application/json">' + payload + '</script></body></html>';
    const res = await extractFn(fakeHtml);
    expect(res.ok).toBe(false);
    expect(res.code).toBe('verify-unavailable');

    const phaseKSrc = read('phase_k_helpers_source.jsx');
    expect(phaseKSrc).toContain("'socratic-checkin'");
    expect(phaseKSrc).toContain('delete cc.practiceAttempts; delete cc.retrievalAttempts;');
    expect(phaseKSrc).toContain('delete cleanData.chatHistory;');
  });
});
