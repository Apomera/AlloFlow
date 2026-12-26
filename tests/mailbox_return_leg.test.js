// Mailbox return leg (2026-08-23): the encrypted offline worksheet's Save
// button posts its envelope straight to the teacher-owned Class Mailbox via
// the EXISTING putsubmission homework auth (pack id+k capability) - no Apps
// Script change, no admin token in the page - with the encrypted file
// download as the never-removed fallback. Behavior was verified end-to-end
// in a real browser (scratchpad mailbox_leg_e2e.mjs): healthy mailbox ->
// chunked POST + receipt + no download; mailbox 500 -> warning + fallback
// download; no target tag -> legacy path byte-for-byte.

import { describe, it, beforeAll, expect } from 'vitest';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadAlloModule } from './setup.js';

const root = process.cwd();
const appSource = fs.readFileSync(path.join(root, 'AlloFlowANTI.txt'), 'utf8');
const pipeSource = fs.readFileSync(path.join(root, 'doc_pipeline_source.jsx'), 'utf8');
const inboxSource = fs.readFileSync(path.join(root, 'view_submission_inbox_source.jsx'), 'utf8');

let SC;
beforeAll(() => {
  if (!window.crypto || !window.crypto.subtle) {
    Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true, writable: true });
  }
  loadAlloModule('submission_crypto_module.js');
  SC = window.AlloModules.SubmissionCrypto;
});

describe('actual preview return routing', () => {
  function preview({ isWorksheet = false, rosterKey = null, target = null, draft = null, busy = false, teacher = true } = {}) {
    const slice = (start, end) => {
      const from = appSource.indexOf(start), to = appSource.indexOf(end, from + 1);
      if (from < 0 || to <= from) throw Error('Missing routing boundary ' + start);
      return appSource.slice(from, to);
    };
    const items = [{ id: 'a' }], connection = { driveVerified: true, url: 'example', admin: 'private-admin' };
    const env = {
      React: { useRef: current => ({ current }) }, rosterKey, recentQrShares: [], isTeacherMode: teacher,
      mbBusy: busy, isIndependentMode: false, isParentMode: false, mbConfig: connection,
      exportPreviewSource: 'history', _builderDraftRestoreRef: { current: false }, _getBuilderHistorySignature: () => 'same',
      builderResourceIds: null, exportPreviewMode: isWorksheet ? 'worksheet' : 'html', sourceTopic: 'Math', generatedContent: null,
      getBuilderExportableHistory: () => items, studentResponses: {}, stickersMapRef: { current: {} }, stickers: [], activeResponseId: null,
      exportConfig: { mailboxSubmitTarget: { url: 'STALE' }, classPublicJwk: { stale: true }, assignmentId: 'old', classId: 'wrong', theme: 'keep' },
      generateFullPackHTML: (_items, _title, _paper, _answers, cfg) => cfg, window: { __alloBuilderEditedPack: draft },
      _alloMatchExportMailbox: (resources, classId, assignmentId, state) => {
        expect(resources).toBe(items); expect(classId).toBe('class-A'); expect(assignmentId).toMatch(/^ASG-/);
        return state.connection === connection ? target : null;
      },
    };
    return new Function(...Object.keys(env),
      slice('const alloSafeRosterLearnerId =', 'const alloSanitizeRosterIdentityHistory =') +
      slice('const alloStableAssignmentId =', 'const _alloMailboxReturnBinding =') +
      slice('  const _exportReturnRef =', '  const getSlidesPreviewHTML =') + '\nreturn getExportPreviewHTML();')(...Object.values(env));
  }
  const rosterKey = { classId: 'class-A', submissionKey: { publicJwk: { kty: 'AKP', alg: 'X-Wing', pub: 'Q'.repeat(1622) } } };
  const target = { url: 'verified', id: 'current', k: 'capability' };

  it('replaces stale preferences with the matched target and public key only', () => {
    const result = preview({ rosterKey, target });
    expect(result).toMatchObject({ mailboxSubmitTarget: target, classPublicJwk: rosterKey.submissionKey.publicJwk, classId: 'class-A', theme: 'keep' });
    expect(result.assignmentId).toMatch(/^ASG-/);
    expect(JSON.stringify(result)).not.toMatch(/STALE|private-admin/);
  });

  it('keeps encrypted file downloads without an eligible return and omits routing from paper and plain copies', () => {
    for (const args of [{ rosterKey }, { rosterKey, target, busy: true }, { rosterKey, target, teacher: false }]) {
      const result = preview(args);
      expect(result).not.toHaveProperty('mailboxSubmitTarget');
      expect(result.classPublicJwk).toEqual(rosterKey.submissionKey.publicJwk);
    }
    for (const args of [{ target }, { rosterKey, target, isWorksheet: true }]) {
      const result = preview(args);
      expect(result).not.toHaveProperty('mailboxSubmitTarget'); expect(result).not.toHaveProperty('classPublicJwk');
    }
    expect(preview({ target })).not.toHaveProperty('classId');
  });

  it('preserves draft edits but removes stale capabilities when the delivery module is unavailable', () => {
    const draft = { source: 'history', historySignature: 'same', html: '<html><body><p>Teacher edit</p><script id="alloflow-mailbox-target" type="application/json">{"k":"stale-secret"}</script><div id="alloflow-save-cta"><p data-allo-file-description="Save a file">Send online</p></div></body></html>' };
    const result = preview({ rosterKey, target, draft });
    expect(result).toContain('Teacher edit'); expect(result).toContain('>Save a file<');
    expect(result).not.toMatch(/stale-secret|Send online|id="alloflow-mailbox-target"/);
  });
});

describe('generated page: submit path (doc_pipeline template)', () => {
  it('injects a validated target tag alongside the key and identity tags', () => {
    expect(pipeSource).toContain('id="alloflow-mailbox-target"');
    expect(pipeSource).toContain("/^PK-[0-9a-f-]{36}$/i.test(String(cfg.mailboxSubmitTarget.id || ''))");
    expect(pipeSource).toContain('${_mailboxTargetJson}');
  });

  it('tries the mailbox first and keeps the download as the wrapped fallback', () => {
    expect(pipeSource).toContain("a: 'putsubmission', id: mailboxTarget.id, k: mailboxTarget.k, sid: sid");
    expect(pipeSource).toContain('if (!mailboxDelivered) {');
    // Client-side expiry check mirrors the server's, so a closed window falls
    // straight to the file instead of burning a doomed request.
    expect(pipeSource).toContain('(mailboxTarget.expiresAt && Date.parse(mailboxTarget.expiresAt) <= Date.now())');
    // Without secure random the sid would collide across students; the guard
    // routes those browsers to the download path.
    expect(pipeSource).toContain("if (!window.crypto || typeof window.crypto.getRandomValues !== 'function') throw new Error('secure random unavailable');");
    // Chunking matches the mailbox limits (60k chars, 200 parts).
    expect(pipeSource).toContain('var chunkSize = 60000;');
    expect(pipeSource).toContain("if (totalParts > 200) throw new Error('work file too large for the mailbox');");
  });

  it('ships the ENCRYPTED envelope - never plaintext responses - and posts as text/plain', () => {
    const start = pipeSource.indexOf('var submissionEnvelope = JSON.stringify({');
    expect(start).toBeGreaterThan(-1);
    const envelope = pipeSource.slice(start, pipeSource.indexOf('});', start));
    expect(envelope).toContain("kind: 'encrypted-worksheet'");
    expect(envelope).toContain('wrappedKey: encrypted.wrappedKey');
    expect(envelope).toContain('ciphertext: encrypted.ciphertext');
    expect(envelope).toContain('documentId: payload.documentId');
    expect(envelope).not.toContain('responses');
    expect(pipeSource).toContain("headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: partBody");
  });
});

describe('Save my work in the generated student HTML', () => {
  let deliver;
  beforeAll(() => {
    loadAlloModule('doc_pipeline_module.js');
    const pipeline = window.AlloModules.createDocPipeline({
      callGemini: async () => '{}', callGeminiVision: async () => '{}', callImagen: async () => null,
      addToast: () => {}, t: k => k, isRtlLang: () => false, updateExportPreview: () => {}, getDefaultTitle: () => 'Practice', state: {},
    });
    const page = pipeline.generateFullPackHTML([{ id: 'pond', title: 'Pond', type: 'simplified', data: 'A short reading.' }],
      'Pond', false, {}, { classPublicJwk: { kty: 'AKP', alg: 'X-Wing', pub: 'Q'.repeat(1622) } });
    const parsed = new DOMParser().parseFromString(page, 'text/html');
    const source = [...parsed.scripts].map(s => s.textContent).find(s => s.includes('var mailboxDelivered = false;'));
    // Validate the complete generated script, including quotes inside the saved file.
    expect(() => new Function(source)).not.toThrow();
    const start = source.indexOf('var mailboxDelivered = false;');
    const end = source.indexOf('} catch (e) {', source.indexOf('if (!mailboxDelivered)', start));
    expect(end).toBeGreaterThan(start);
    deliver = new Function('d', 'const {window,document,URL,Blob,btn,payload,identity,encrypted,fileJson,nickname,mailboxTarget,fetch,_esc,setTimeout,clearTimeout}=d;return (async()=>{'
      + source.slice(start, end) + '\nreturn mailboxDelivered;})();');
  });
  it.each([
    ['file receipt', true, { ok: true, filename: 'submission-demo.json' }, true],
    ['part acknowledgement only', true, { ok: true, part: 2 }, false],
    ['empty filename', true, { ok: true, filename: '  ' }, false],
    ['HTTP error with a success body', false, { ok: true, filename: 'submission-demo.json' }, false],
    ['rejected upload', true, { ok: false, e: 'expired' }, false],
  ])('handles %s and downloads the encrypted file when unconfirmed', async (_label, httpOK, response, delivered) => {
    const posts = [], notices = [], downloads = [];
    let savedFile;
    const encrypted = { wrappedKey: 'wrapped', iv: 'nonce', ciphertext: 'x'.repeat(61000) };
    const sent = await deliver({
      window: { crypto: webcrypto, __alloflowText: (_, fallback) => fallback, __alloflowNotify: (_, kind) => notices.push(kind) },
      document: { documentElement: { lang: 'en' }, body: { appendChild() {} }, createElement: () => ({ click() { downloads.push(this.download); } }) },
      Blob: class { constructor(parts) { savedFile = parts.join(''); } },
      URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} }, btn: {}, _esc: String, setTimeout: () => 1, clearTimeout() {},
      payload: { nickname: 'Demo', timestamp: '2026-01-01', docTitle: 'Pond', documentId: 'sample', responses: { text: 'PRIVATE_RESPONSE' } },
      identity: { classId: 'pond-class' }, nickname: 'Demo', encrypted, fileJson: encrypted,
      mailboxTarget: { url: 'https://mailbox.example.invalid', id: 'PK-11111111-1111-4111-8111-111111111111', k: 'fixture' },
      fetch: async (_url, options) => {
        const post = JSON.parse(options.body); posts.push(post);
        return post.part < post.of ? { ok: true, json: async () => ({ ok: true, part: post.part }) }
          : { ok: httpOK, json: async () => response };
      },
    });
    expect(posts.map(p => p.part)).toEqual([1, 2]);
    expect(posts[0].sid).toBe(posts[1].sid);
    expect(posts.map(p => p.data).join('')).not.toContain('PRIVATE_RESPONSE');
    expect(sent).toBe(delivered);
    expect(notices).toEqual([delivered ? 'success' : 'warning']);
    expect(downloads).toHaveLength(delivered ? 0 : 1);
    if (delivered) expect(savedFile).toBeUndefined();
    else {
      expect(downloads[0]).toMatch(/\.alloflow\.html$/);
      const fallback = new DOMParser().parseFromString(savedFile, 'text/html');
      const policy = fallback.querySelector('meta[http-equiv="Content-Security-Policy"]').content;
      expect(policy).toBe("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';");
      expect(JSON.parse(fallback.getElementById('alloflow-submission').textContent)).toEqual(encrypted);
      expect(savedFile).not.toContain('PRIVATE_RESPONSE');
    }
  });
});

describe('inbox side: mailbox JSON joins the decrypt queue', () => {
  it('recognizes the encrypted-worksheet kind as a pending encrypted row', () => {
    expect(inboxSource).toContain("if (p && p.kind === 'encrypted-worksheet' && p.ciphertext && p.wrappedKey && p.iv) {");
    const branch = inboxSource.slice(inboxSource.indexOf("p.kind === 'encrypted-worksheet'"),
      inboxSource.indexOf('continue;', inboxSource.indexOf("p.kind === 'encrypted-worksheet'")));
    expect(branch).toContain('encryptedBlob: p');
    expect(branch).toContain("status: 'pending'");
    expect(branch).toContain('mailboxReceipt');
  });

  it('decryptSubmission tolerates the mailbox envelope’s extra metadata fields', async () => {
    const { publicJwk, privateJwk } = await SC.generateClassKeypair();
    const payload = { nickname: 'Ada', docTitle: 'Engines', timestamp: '2026-08-23T12:00:00.000Z', responses: { 'allo-ta:doc1:q1': 'weaves algebraic patterns' }, schemaVersion: 2 };
    const encrypted = await SC.encryptSubmission(payload, publicJwk);
    // What putsubmission stores in Drive: envelope + plaintext routing metadata.
    const mailboxFile = {
      schemaVersion: 2,
      kind: 'encrypted-worksheet',
      studentName: 'Ada',
      nickname: 'Ada',
      docTitle: 'Engines',
      timestamp: payload.timestamp,
      wrappedKey: encrypted.wrappedKey,
      iv: encrypted.iv,
      ciphertext: encrypted.ciphertext,
      classId: 'class-1',
      assignmentId: 'assign-1',
      mailboxReceipt: { sourceKind: 'homework', sourceId: 'PK-x', receivedAt: '2026-08-23T12:00:05.000Z' },
    };
    const decrypted = await SC.decryptSubmission(mailboxFile, privateJwk);
    expect(decrypted.responses['allo-ta:doc1:q1']).toBe('weaves algebraic patterns');
    expect(decrypted.nickname).toBe('Ada');
  });
});
