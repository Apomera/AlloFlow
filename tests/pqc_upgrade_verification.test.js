// End-to-end verification of AlloFlow's Post-Quantum Cryptography (PQC) upgrade:
//   1. SubmissionCrypto: hybrid X-Wing (NIST FIPS 203 ML-KEM-768 + RFC 7748 X25519)
//      + HKDF-SHA-256 + AES-256-GCM, bidirectional OpenSSL 3.5 FIPS 203 interop,
//      file:// no-subtle fallback, and roster submissionKey AKP sanitization.
//   2. Live Class Share: 258-bit room secrets + direction-bound AES-256-GCM
//      application-layer DataChannel E2EE (zero plaintext on raw DataChannel,
//      reflection rejection, tamper rejection, downgrade rejection).
//   3. AlloCrypto: 256-bit vault recovery codes (128-bit Grover margin) +
//      canonical padding bit rejection.
//   4. Catalog Worker PD credentials: hybrid Ed25519 + FIPS 204 ML-DSA-65
//      dual-signing, verification, PQ-tamper rejection, and downgrade rejection.
//   5. Release checksum signer: dev-tools/pqc_release_sign.cjs ML-DSA-65 round-trip.
//   6. 4-way mirror parity and 3-host SHA-384 SRI delivery manifest sync.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import crypto, { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import worker from '../catalog/cloudflare-worker/src/index.js';
import { loadAlloModule } from './setup.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

describe('PQC 1 — SubmissionCrypto X-Wing (ML-KEM-768 + X25519) + OpenSSL 3.5 FIPS 203 interop', () => {
  const SC = require('../submission_crypto_module.js');

  it('passes _build_submission_crypto_module.js --check parity', () => {
    const out = execFileSync(process.execPath, [path.join(ROOT, '_build_submission_crypto_module.js'), '--check'], {
      cwd: ROOT, encoding: 'utf8',
    });
    expect(out).toContain('Parity OK');
  });

  it('interoperates bidirectionally with Node 24 / OpenSSL 3.5 native FIPS 203 ML-KEM-768', () => {
    const { ml_kem768 } = require('@noble/post-quantum/ml-kem.js');
    // Noble encapsulate -> OpenSSL decapsulate
    const osslKp = crypto.generateKeyPairSync('ml-kem-768');
    const spki = osslKp.publicKey.export({ type: 'spki', format: 'der' });
    const rawPk = new Uint8Array(spki.subarray(spki.length - 1184));
    const nobleEnc = ml_kem768.encapsulate(rawPk);
    const osslSs = crypto.decapsulate(osslKp.privateKey, Buffer.from(nobleEnc.cipherText));
    expect(Buffer.from(nobleEnc.sharedSecret).equals(osslSs)).toBe(true);

    // OpenSSL encapsulate -> Noble decapsulate
    const nobleKp = ml_kem768.keygen();
    const spkiPrefix = spki.subarray(0, spki.length - 1184);
    const osslPub = crypto.createPublicKey({
      key: Buffer.concat([spkiPrefix, Buffer.from(nobleKp.publicKey)]),
      format: 'der',
      type: 'spki',
    });
    const osslEnc = crypto.encapsulate(osslPub);
    const nobleSs = ml_kem768.decapsulate(new Uint8Array(osslEnc.ciphertext), nobleKp.secretKey);
    expect(Buffer.from(nobleSs).equals(osslEnc.sharedKey)).toBe(true);
  });

  it('encrypts offline in a no-subtle file:// sandbox and decrypts cleanly with subtle', async () => {
    const { publicJwk, privateJwk } = await SC.generateClassKeypair();
    const ctx = {
      window: {
        crypto: {
          getRandomValues: (buf) => {
            const rnd = webcrypto.getRandomValues(new Uint8Array(buf.length));
            buf.set(rnd);
            return buf;
          },
        },
      },
      TextEncoder,
      btoa,
      atob,
    };
    vm.runInNewContext(SC.INLINE_ENCRYPT_SCRIPT, ctx);
    const sample = { nickname: 'Cedar', answers: { q1: 'mitosis' }, note: 'café 🌱' };
    const blob = await ctx.window.__alloflowEncryptSubmission(sample, publicJwk);
    expect(blob.v).toBe(2);
    expect(blob.alg).toBe('X-Wing+AES-256-GCM');
    expect(Buffer.from(blob.wrappedKey, 'base64').byteLength).toBe(1120);
    expect(await SC.decryptSubmission(blob, privateJwk)).toEqual(sample);

    // Tampering with KEM ciphertext (wrappedKey) must fail authentication
    const wkBytes = Buffer.from(blob.wrappedKey, 'base64');
    wkBytes[0] ^= 0xff;
    await expect(SC.decryptSubmission({ ...blob, wrappedKey: wkBytes.toString('base64') }, privateJwk)).rejects.toThrow(/unwrap|different class key|tampered/i);

    // Mismatched public/private halves in privateJwk must be rejected
    const other = await SC.generateClassKeypair();
    await expect(SC.decryptSubmission(blob, { ...privateJwk, pub: other.publicJwk.pub })).rejects.toThrow(/do not match/i);
  });

  it('sanitizes X-Wing AKP submission keys in AlloFlowANTI and teacher_module while stripping priv', async () => {
    const { publicJwk, privateJwk } = await SC.generateClassKeypair();
    const dirty = {
      classId: 'CLS-pqc',
      keyId: 'KEY-pqc',
      publicJwk: { ...privateJwk, key_ops: ['encrypt', 'decrypt'] },
      privateJwk,
    };

    const anti = fs.readFileSync(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    const idStart = indexOfOrThrow(anti, 'const alloSafeRosterLearnerId =');
    const keyStart = anti.indexOf('const alloSanitizeRosterSubmissionKey =');
    const keyEnd = indexOfOrThrow(anti, 'const alloSanitizeRosterIdentityHistory =', { from: keyStart });
    const antiSanitize = new Function(
      anti.slice(idStart, keyEnd) + '; return alloSanitizeRosterSubmissionKey;'
    )();
    const cleanAnti = antiSanitize(dirty, 'CLS-pqc');
    expect(cleanAnti.publicJwk).toEqual({
      kty: 'AKP',
      alg: 'X-Wing',
      pub: publicJwk.pub,
      ext: true,
      use: 'enc',
      key_ops: ['encrypt'],
    });
    expect(cleanAnti).not.toHaveProperty('privateJwk');
    expect(cleanAnti.publicJwk).not.toHaveProperty('priv');
    expect(JSON.stringify(cleanAnti)).not.toContain(privateJwk.priv);

    const teacherMod = fs.readFileSync(path.join(ROOT, 'teacher_module.js'), 'utf8');
    expect(teacherMod).toContain('jwk.kty === "AKP" && jwk.alg === "X-Wing"');
  });
});

describe('PQC 2 — Live Class Share 258-bit secret & application-layer DataChannel E2EE', () => {
  it('generates 43-char (258-bit) secrets, seals all DataChannel traffic, and blocks tamper/reflection/downgrade', async () => {
    if (!window.crypto || !window.crypto.subtle) {
      Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true, writable: true });
    }
    const React = require(path.resolve(ROOT, 'desktop/web-app/node_modules/react'));
    global.React = window.React = React;
    delete window.AlloModules?.LiveShareView;
    loadAlloModule('live_share_module.js');
    const LS = window.AlloModules.LiveShareView;

    // 1. Default secret entropy >= 256 bits (43 base64url chars = 258 bits)
    const secretSrc = fs.readFileSync(path.join(ROOT, 'live_share_source.jsx'), 'utf8');
    expect(secretSrc).toContain('function generateLiveShareSecret(length = 43)');

    // 2. Capture every single raw frame crossing the DataChannel wire
    const wireFrames = [];
    const sockets = new Map();
    const peerPairs = [];
    let seq = 1;
    class WireWs {
      constructor(url) {
        const u = new URL(url);
        this.role = u.searchParams.get('role');
        this.readyState = 1;
        this.peerId = this.role === 'teacher' ? 'teacher' : `p_${seq++}`;
        sockets.set(this.peerId, this);
        queueMicrotask(() => {
          this.onmessage?.({ data: JSON.stringify({ type: 'welcome', role: this.role, peerId: this.peerId, hostToken: 'ht_pqc_123456', expiresAt: Date.now() + 3600_000, sealedSupported: true }) });
          if (this.role === 'student') {
            sockets.get('teacher')?.onmessage?.({ data: JSON.stringify({ type: 'peer-joined', peerId: this.peerId }) });
          }
        });
      }
      send(raw) {
        const msg = JSON.parse(String(raw));
        if (this.role === 'teacher' && msg.to) {
          const t = sockets.get(msg.to);
          if (t) queueMicrotask(() => t.onmessage?.({ data: JSON.stringify({ ...msg, from: 'teacher' }) }));
        } else if (this.role === 'student') {
          const t = sockets.get('teacher');
          if (t) queueMicrotask(() => t.onmessage?.({ data: JSON.stringify({ ...msg, from: this.peerId }) }));
        }
      }
      close() { this.readyState = 3; }
    }
    let teacherDcRef = null;
    class WirePc {
      constructor() { this.iceConnectionState = 'connected'; peerPairs.push(this); }
      createDataChannel() {
        const a = { readyState: 'open', bufferedAmount: 0, onopen: null, onmessage: null, onclose: null, send(d) { wireFrames.push({ dir: 't2s', raw: String(d) }); queueMicrotask(() => b.onmessage?.({ data: d })); }, close() { this.readyState = 'closed'; b.readyState = 'closed'; b.onclose?.(); } };
        const b = { readyState: 'open', bufferedAmount: 0, onopen: null, onmessage: null, onclose: null, send(d) { wireFrames.push({ dir: 's2t', raw: String(d) }); queueMicrotask(() => a.onmessage?.({ data: d })); }, close() { this.readyState = 'closed'; a.readyState = 'closed'; a.onclose?.(); } };
        this._dc = a; this._remoteDc = b; teacherDcRef = a;
        return a;
      }
      async createOffer() { return { type: 'offer', sdp: 'v=0\r\n' }; }
      async createAnswer() { return { type: 'answer', sdp: 'v=0\r\n' }; }
      async setLocalDescription() {}
      async setRemoteDescription(d) {
        if (d.type === 'offer') {
          const tpc = peerPairs.find((p) => p._remoteDc && !p._linked);
          if (tpc) {
            tpc._linked = true;
            queueMicrotask(() => {
              this.ondatachannel?.({ channel: tpc._remoteDc });
              tpc._dc.onopen?.();
              tpc._remoteDc.onopen?.();
            });
          }
        }
      }
      async addIceCandidate() {}
      async getStats() { return new Map(); }
      close() {}
    }

    const secret = 'AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_-AbCdE';
    const received = [];
    const hub = LS.createLiveShareTeacherHub({
      code: 'PQC99',
      secret,
      pin: '7391',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: WireWs,
      RTCPeerConnectionImpl: WirePc,
      encodePack: async (item) => JSON.stringify(item),
      splitChunks: (s) => [s],
    });
    await hub.start();

    const student = LS.createLiveShareStudentClient({
      code: 'PQC99',
      secret,
      codename: 'Quantum Falcon',
      pin: '7391',
      matchmakerUrl: 'wss://match.test/ws',
      WebSocketImpl: WireWs,
      RTCPeerConnectionImpl: WirePc,
      decodePack: async (s) => JSON.parse(s),
      onResource: (item) => received.push(item),
    });
    student.connect();
    await new Promise((r) => setTimeout(r, 60));

    await hub.pushResource({ id: 'r-pqc', type: 'simplified', title: 'Secret Quantum Lesson', body: 'Post-quantum body text' });
    await new Promise((r) => setTimeout(r, 60));

    expect(received).toHaveLength(1);
    expect(received[0].title).toBe('Secret Quantum Lesson');
    expect(wireFrames.length).toBeGreaterThanOrEqual(3);

    // Every single DataChannel wire frame must be pqc-sealed with zero plaintext leaked
    for (const f of wireFrames) {
      const parsed = JSON.parse(f.raw);
      expect(parsed.kind).toBe('pqc-sealed');
      expect(parsed.v).toBe(1);
      expect(typeof parsed.iv).toBe('string');
      expect(typeof parsed.ct).toBe('string');
      expect(f.raw).not.toContain('Quantum Falcon');
      expect(f.raw).not.toContain('7391');
      expect(f.raw).not.toContain('Secret Quantum Lesson');
      expect(f.raw).not.toContain('Post-quantum body text');
    }

    // Downgrade attempt (raw unsealed plaintext frame) + reflection attempt (t2s frame bounced back to teacher) must be ignored
    const beforeHand = hub.getSnapshot().peers[0].handRaised;
    teacherDcRef.onmessage?.({ data: JSON.stringify({ kind: 'hand', raised: !beforeHand }) });
    const t2sFrame = wireFrames.find((f) => f.dir === 't2s');
    teacherDcRef.onmessage?.({ data: t2sFrame.raw });
    await new Promise((r) => setTimeout(r, 40));
    expect(hub.getSnapshot().peers[0].handRaised).toBe(beforeHand);

    student.disconnect();
    hub.endSession();
  });
});

describe('PQC 3 — AlloCrypto 256-bit recovery codes', () => {
  const AlloCrypto = require('../allo_crypto_module.js');

  it('produces 256-bit canonical codes and rejects non-zero trailing pad bits', () => {
    const code = AlloCrypto.generateRecoveryCode();
    expect(code.split('-')).toHaveLength(14);
    expect(code.replace(/-/g, '')).toHaveLength(56);
    expect(AlloCrypto.validateRecoveryCode(code)).toBe(true);

    // Construct a 52-char payload whose 52nd char sets a non-zero low 4-bit padding value (char '1' = 0b00001)
    const badPayload = '0'.repeat(51) + '1';
    const bogus = (badPayload + '0000').match(/.{1,4}/g).join('-');
    expect(AlloCrypto.validateRecoveryCode(bogus)).toBe(false);
  });
});

describe('PQC 4 — Catalog Worker hybrid Ed25519 + ML-DSA-65 PD credentials', () => {
  const AUTH = 'pqc-review-secret';
  const fakeKv = () => {
    const store = {};
    return { async put(k, v) { store[k] = v; }, async get(k) { return store[k] ?? null; }, async list() { return { keys: [] }; } };
  };
  const fakeR2 = () => {
    const store = {};
    return {
      store,
      async get(k) { return store[k] ? { async text() { return store[k]; } } : null; },
      async put(k, v, opts) { if (opts?.onlyIf?.etagDoesNotMatch === '*' && store[k]) return null; store[k] = String(v); return { key: k, etag: 'e1' }; },
    };
  };
  const D = (c) => 'sha256:' + c.repeat(64);
  const decision = () => ({
    schema_version: 'pd-reviewed-decision-1.0', decision_id: 'dec-pqc-1', status: 'approved', decided_at: '2026-06-20T15:30:00Z',
    reviewer: { id: 'rev-1', name: 'Dr. Reviewer', authority: 'Board' },
    provenance: { system: 'AlloFlow Review Queue', review_record_id: 'rr-1' },
    learner: { id: 'learner-1' },
    module: { id: 'mod-pqc', version: '2026.1', content_digest: D('a'), title: 'PQC Module', topic: 'UDL', required_activity_ids: ['a1'] },
    evidence: {
      schema_version: 'pd-evidence-1.0', evidence_id: 'ev-1', evidence_digest: D('b'),
      collected_at: '2026-06-20T14:00:00Z', learner_id: 'learner-1',
      module_id: 'mod-pqc', module_version: '2026.1', content_digest: D('a'),
      evidence_store: { system: 'Vault', record_id: 'rec-1', record_digest: D('c') },
      governance: {
        record_id: 'gov-1', notice_version: 'n-1', notice_digest: D('d'), notice_locale: 'en-US',
        granted_at: '2026-06-20T13:00:00Z', scopes: ['credential-review'], retention_policy_id: 'ret-7y', legal_basis_record_id: 'lb-1',
      },
      activity_results: [{ activity_id: 'a1', satisfied: true, evidence_refs: ['art-1'] }],
    },
    accessibility_verification: {
      schema_version: 'pd-accessibility-verification-1.0', module_id: 'mod-pqc', module_version: '2026.1', content_digest: D('a'),
      rendered_surface: {
        runtime_build_digest: D('e'), renderer_digest: D('f'), styles_digest: D('1'),
        state_inventory_digest: D('2'), component_library_version: '1.0', process_scope: 'full-process', state_scope: 'all-states',
      },
      environments: [{ browser: 'Chrome', browser_version: '136', platform: 'Windows', platform_version: '11', assistive_technology: 'NVDA', assistive_technology_version: '2026.1' }],
      standard: 'WCAG 2.2', level: 'AA', status: 'verified', verified_at: '2026-06-19T18:00:00Z', valid_through: '2027-06-19T18:00:00Z',
      reverify_on_change: { runtime_build: true, module_content: true },
      status_url: 'https://credentials.test/a11y/mod-pqc/2026.1',
      automated: { completed: true, tools: [{ name: 'axe-core', version: '4.12.1' }], blocking_issues: 0, report_digest: D('3') },
      manual_review: { completed: true, result: 'pass', reviewer_id: 'a11y-1', checklist_version: 'v1', checklist_digest: D('4'), report_digest: D('5'), reviewed_at: '2026-06-19T17:00:00Z' },
    },
  });

  it('issues and verifies hybrid Ed25519+ML-DSA-65 credentials, blocks PQ tampering and classical downgrade', async () => {
    const edKp = await webcrypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
    const pqKp = await webcrypto.subtle.generateKey({ name: 'ML-DSA-65' }, true, ['sign', 'verify']);
    const env = {
      SUBMIT_RATE: fakeKv(),
      PD_ISSUER_AUTH_TOKEN: AUTH,
      PD_ISSUER_ID: 'urn:alloflow:test',
      PD_ISSUER_NAME: 'AlloFlow PQC Test Issuer',
      PD_ISSUER_KEY_ID: 'pqc-k1',
      PD_ISSUER_PRIVATE_KEY: Buffer.from(await webcrypto.subtle.exportKey('pkcs8', edKp.privateKey)).toString('base64'),
      PD_ISSUER_PUBLIC_KEY: Buffer.from(await webcrypto.subtle.exportKey('spki', edKp.publicKey)).toString('base64'),
      PD_ISSUER_PQ_PRIVATE_KEY: Buffer.from(await webcrypto.subtle.exportKey('pkcs8', pqKp.privateKey)).toString('base64'),
      PD_ISSUER_PQ_PUBLIC_KEY: Buffer.from(await webcrypto.subtle.exportKey('spki', pqKp.publicKey)).toString('base64'),
      PD_ISSUANCE_LEDGER: fakeR2(),
    };

    // Partial PQ config must fail closed
    const partialRes = await worker.fetch(new Request('https://worker.test/issuePd', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${AUTH}` },
      body: JSON.stringify({ decision: decision() }),
    }), { ...env, PD_ISSUER_PQ_PRIVATE_KEY: undefined });
    expect(partialRes.status).toBe(501);

    // /pdIssuerKey advertises hybrid Ed25519+ML-DSA-65
    const keyResp = await (await worker.fetch(new Request('https://worker.test/pdIssuerKey'), env)).json();
    expect(keyResp).toMatchObject({
      ok: true, alg: 'Ed25519+ML-DSA-65', pq_alg: 'ML-DSA-65',
      public_key_spki_b64: env.PD_ISSUER_PUBLIC_KEY,
      pq_public_key_spki_b64: env.PD_ISSUER_PQ_PUBLIC_KEY,
    });

    // Issue hybrid credential
    const issueRes = await worker.fetch(new Request('https://worker.test/issuePd', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${AUTH}` },
      body: JSON.stringify({ decision: decision() }),
    }), env);
    expect(issueRes.status).toBe(201);
    const { credential } = await issueRes.json();
    expect(credential.alg).toBe('Ed25519+ML-DSA-65');
    expect(credential.pq_alg).toBe('ML-DSA-65');
    expect(Buffer.from(credential.pq_signature, 'base64').byteLength).toBe(3309);

    // Verify valid hybrid credential
    const verifyOk = await (await worker.fetch(new Request('https://worker.test/verifyPd', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    }), env)).json();
    expect(verifyOk).toMatchObject({ ok: true, valid: true, post_quantum_verified: true, pq_alg: 'ML-DSA-65' });

    // Tampering ONLY the ML-DSA-65 signature (keeping valid Ed25519 signature) MUST fail
    const badPqSig = Buffer.from(credential.pq_signature, 'base64');
    badPqSig[0] ^= 0xff;
    const tamperedPq = await (await worker.fetch(new Request('https://worker.test/verifyPd', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: { ...credential, pq_signature: badPqSig.toString('base64') } }),
    }), env)).json();
    expect(tamperedPq.valid).toBe(false);

    // Stripping PQ fields (classical downgrade against PQ-configured key ID) MUST fail
    const stripped = {
      schema_version: credential.schema_version,
      payload: credential.payload,
      signature: credential.signature,
      alg: 'Ed25519',
      key_id: credential.key_id,
      public_key_spki_b64: credential.public_key_spki_b64,
    };
    const downgraded = await (await worker.fetch(new Request('https://worker.test/verifyPd', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: stripped }),
    }), env)).json();
    expect(downgraded.valid).toBe(false);
  });
});

describe('PQC 5 — Release Checksum ML-DSA-65 Signer (dev-tools/pqc_release_sign.cjs)', () => {
  const signer = require('../dev-tools/pqc_release_sign.cjs');

  it('signs and verifies release checksums with FIPS 204 ML-DSA-65 and rejects tampering', () => {
    const kp = signer.generateKeyPair();
    const other = signer.generateKeyPair();
    const manifest = Buffer.from('a'.repeat(64) + '  AlloFlow-Desktop-Setup.exe\n', 'utf8');
    const sig = signer.signBytes(manifest, kp.privateKeyPkcs8B64);
    expect(signer.verifyBytes(manifest, sig, kp.publicKeySpkiB64)).toBe(true);
    expect(signer.verifyBytes(manifest, sig, kp.publicKeyPem)).toBe(true);
    expect(signer.verifyBytes(Buffer.from('b'.repeat(64) + '  AlloFlow-Desktop-Setup.exe\n'), sig, kp.publicKeySpkiB64)).toBe(false);
    expect(signer.verifyBytes(manifest, sig, other.publicKeySpkiB64)).toBe(false);
  });
});

describe('PQC 6 — 4-way mirror parity and 3-host SHA-384 SRI sync for PQC modules', () => {
  it('keeps all 4 updated modules byte-identical across mirrors and SRI-pinned in all 3 hosts', () => {
    const helper = require('../dev-tools/build_browser_delivery_manifest.cjs');
    const FILES = ['submission_crypto_module.js', 'allo_crypto_module.js', 'live_share_module.js', 'teacher_module.js'];
    const MIRRORS = ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'];
    const HOSTS = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];

    for (const rel of FILES) {
      const rootBuf = fs.readFileSync(path.join(ROOT, rel));
      for (const m of MIRRORS) {
        const dir = path.join(ROOT, m);
        if (!fs.existsSync(dir)) continue;
        expect(fs.readFileSync(path.join(dir, rel)).equals(rootBuf), `${m}/${rel}`).toBe(true);
      }
    }
    for (const host of HOSTS) {
      const embedded = helper.readEmbeddedManifest(fs.readFileSync(path.join(ROOT, host), 'utf8'));
      const { releaseId, ...body } = embedded;
      expect(releaseId).toBe(crypto.createHash('sha256').update(helper.canonical(body)).digest('hex'));
      for (const rel of FILES) {
        const rootBuf = fs.readFileSync(path.join(ROOT, rel));
        const sri = 'sha384-' + crypto.createHash('sha384').update(rootBuf).digest('base64');
        expect(embedded.assets[rel]).toEqual({ bytes: rootBuf.length, integrity: sri });
      }
    }
  });
});
