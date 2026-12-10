import { beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MODULES_DIR = path.resolve(ROOT, 'desktop/web-app/node_modules');

let LS;
let SubmissionInbox;

beforeAll(() => {
  const React = require(path.resolve(MODULES_DIR, 'react'));
  global.React = window.React = React;
  loadAlloModule('live_share_module.js');
  loadAlloModule('view_submission_inbox_module.js');
  LS = window.AlloModules?.LiveShareView;
  SubmissionInbox = window.AlloModules?.SubmissionInbox;
  if (!LS) throw new Error('LiveShareView did not register on window.AlloModules');
  if (!SubmissionInbox) throw new Error('SubmissionInbox did not register on window.AlloModules');
});

describe('Wave 20: Untrusted JSON.parse prototype-pollution & deflate-bomb hardening', () => {
  it('strips __proto__, constructor, and prototype keys in LiveShareView.decodeLiveSharePack (plain JSON & LSZ1 deflate-raw)', async () => {
    const poisoned = '{"__proto__":{"w20LsPolluted":true},"constructor":{"prototype":{"w20LsPolluted2":true}},"prototype":{"w20LsPolluted3":true},"title":"Safe Pack","nested":{"__proto__":{"w20Nested":true},"ok":42}}';

    // 1. Plain JSON path
    const plain = await LS.decodeLiveSharePack(poisoned);
    expect(plain.title).toBe('Safe Pack');
    expect(plain.nested.ok).toBe(42);
    expect(Object.prototype.hasOwnProperty.call(plain, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(plain, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(plain, 'prototype')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(plain.nested, '__proto__')).toBe(false);
    expect(({}).w20LsPolluted).toBeUndefined();
    expect(({}).w20LsPolluted2).toBeUndefined();
    expect(({}).w20LsPolluted3).toBeUndefined();
    expect(({}).w20Nested).toBeUndefined();

    // 2. Compressed LSZ1: deflate-raw path
    const deflated = zlib.deflateRawSync(Buffer.from(poisoned, 'utf8'));
    const lsz1 = 'LSZ1:' + deflated.toString('base64');
    const decoded = await LS.decodeLiveSharePack(lsz1);
    expect(decoded.title).toBe('Safe Pack');
    expect(decoded.nested.ok).toBe(42);
    expect(Object.prototype.hasOwnProperty.call(decoded, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(decoded, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(decoded, 'prototype')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(decoded.nested, '__proto__')).toBe(false);
    expect(({}).w20LsPolluted).toBeUndefined();
  });

  it('aborts oversized LSZ1 deflate-bomb and oversized plain JSON payloads before exhausting memory', async () => {
    // 256 KB of repeated 'A' compresses to ~280 bytes in deflate-raw
    const hugeJson = JSON.stringify({ pad: 'A'.repeat(256 * 1024) });
    const compressed = zlib.deflateRawSync(Buffer.from(hugeJson, 'utf8'));
    expect(compressed.length).toBeLessThan(1024);
    const bomb = 'LSZ1:' + compressed.toString('base64');

    await expect(LS.decodeLiveSharePack(bomb, 4096)).rejects.toThrow(/maximum decoded size/i);
    await expect(LS.decodeLiveSharePack('"' + 'x'.repeat(5000) + '"', 4096)).rejects.toThrow(/maximum decoded size/i);
  });

  it('rejects malformed P2P pack-chunk bounds (of <= 0, huge of, out-of-range part) without throwing or delivering', async () => {
    const received = [];
    let studentDc = null;

    class FakeWS {
      constructor() { this.readyState = 1; }
      send() {}
      close() { this.readyState = 3; }
    }
    class FakePC {
      constructor() {
        setTimeout(() => {
          const dc = {
            readyState: 'open',
            send() {},
            close() { this.readyState = 'closed'; },
          };
          studentDc = dc;
          if (this.ondatachannel) this.ondatachannel({ channel: dc });
          if (dc.onopen) dc.onopen();
        }, 0);
      }
      addEventListener() {}
      close() {}
    }

    const client = LS.createLiveShareStudentClient({
      code: 'ABCD',
      secret: 'secret1234',
      matchmakerUrl: 'wss://example.test/ws',
      codename: 'Fox',
      WebSocketImpl: FakeWS,
      RTCPeerConnectionImpl: FakePC,
      connectTimeoutMs: 5000,
      signalReleaseMs: -1,
      onResource: (item) => received.push(item),
    });
    client.connect();

    await new Promise((r) => setTimeout(r, 15));
    expect(studentDc).toBeTruthy();

    // 674ad195a5: with a session secret the student only accepts AES-GCM 'pqc-sealed' frames
    // (teacher-to-student direction 't2s'); unsealed frames are dropped before the chunk code runs.
    // Seal every frame the way the teacher hub does, so the bounds checks below are really reached.
    const subtle = globalThis.crypto.subtle;
    const te = new TextEncoder();
    const baseKey = await subtle.importKey('raw', te.encode('secret1234'), 'HKDF', false, ['deriveKey']);
    const dataKey = await subtle.deriveKey(
      { name: 'HKDF', hash: 'SHA-256', salt: te.encode('alloflow-live-share-dc-salt:ABCD'), info: te.encode('alloflow-live-share-dc-e2ee-v1') },
      baseKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    const b64 = (bytes) => Buffer.from(bytes).toString('base64');
    const seal = async (obj) => {
      const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
      const ct = await subtle.encrypt(
        { name: 'AES-GCM', iv, tagLength: 128, additionalData: te.encode('AlloFlow|live-share-dc|v1|ABCD|t2s') },
        dataKey, te.encode(JSON.stringify(obj)));
      return JSON.stringify({ kind: 'pqc-sealed', v: 1, iv: b64(iv), ct: b64(new Uint8Array(ct)) });
    };

    // Malformed / hostile chunk metadata must be silently dropped without throwing RangeError or allocating
    const hostileFrames = [
      { kind: 'res', rid: 'bad1', part: 1, of: -5, data: '{}' },
      { kind: 'res', rid: 'bad2', part: 1, of: 99999999, data: '{}' },
      { kind: 'res', rid: 'bad3', part: 0, of: 2, data: '{}' },
      { kind: 'res', rid: 'bad4', part: 3, of: 2, data: '{}' },
      { kind: 'res', rid: 'bad5', part: 1.5, of: 2, data: '{}' },
      { kind: 'res', rid: 'bad6', part: 1, of: 2.5, data: '{}' },
    ];
    for (const frame of hostileFrames) {
      const sealed = await seal(frame);
      expect(() => studentDc.onmessage({ data: sealed })).not.toThrow();
    }
    await new Promise((r) => setTimeout(r, 10));
    expect(received).toHaveLength(0);

    // Valid 2-chunk payload with prototype pollution keys must deliver sanitized object
    const fullPayload = '{"__proto__":{"w20ChunkPolluted":true},"title":"Chunked OK"}';
    const mid = Math.floor(fullPayload.length / 2);
    studentDc.onmessage({ data: await seal({ kind: 'res', rid: 'good1', part: 1, of: 2, data: fullPayload.slice(0, mid) }) });
    studentDc.onmessage({ data: await seal({ kind: 'res', rid: 'good1', part: 2, of: 2, data: fullPayload.slice(mid) }) });
    await new Promise((r) => setTimeout(r, 15));

    expect(received).toHaveLength(1);
    expect(received[0].title).toBe('Chunked OK');
    expect(Object.prototype.hasOwnProperty.call(received[0], '__proto__')).toBe(false);
    expect(({}).w20ChunkPolluted).toBeUndefined();

    client.disconnect();
  });

  it('hardens SubmissionInbox untrusted offline response parsers against prototype pollution', () => {
    const meta = SubmissionInbox._meta;
    expect(typeof meta.responseEntryModels).toBe('function');
    expect(typeof meta.formatAssessmentSnapshotText).toBe('function');

    const poisonedSnapshot = JSON.stringify({
      kind: 'alloflow-assessment-responses',
      items: [{ number: 1, question: 'What process?', response: 'Photosynthesis' }],
    }).replace('{', '{"__proto__":{"w20SiPolluted":true},"constructor":{"prototype":{"w20SiPolluted2":true}},');

    const formatted = meta.formatAssessmentSnapshotText(poisonedSnapshot);
    expect(formatted).toContain('Photosynthesis');
    expect(({}).w20SiPolluted).toBeUndefined();
    expect(({}).w20SiPolluted2).toBeUndefined();

    const models = meta.responseEntryModels({
      responses: {
        'q1:multi': '["optA","optB"]',
        'q2:snap': poisonedSnapshot,
      },
    });
    expect(models.length).toBe(2);
    expect(models[0].displayValue).toBe('optA, optB');
    expect(models[1].displayValue).toContain('Photosynthesis');

    // Verify compiled view_submission_inbox_module.js has zero bare JSON.parse calls outside siSafeJsonParse
    const compiled = fs.readFileSync(path.join(ROOT, 'view_submission_inbox_module.js'), 'utf8');
    const bareCalls = [];
    for (const m of compiled.matchAll(/JSON\.parse\s*\(([^)]*)\)/g)) {
      const snippet = compiled.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40);
      if (!/siSafeJsonReviver|safeJsonReviver|__proto__/.test(snippet)) {
        bareCalls.push(m[0]);
      }
    }
    expect(bareCalls).toEqual([]);
  });

  it('strips __proto__/constructor/prototype in compiled view_video_ref_player_module.js visual descriptions parser', () => {
    const compiled = fs.readFileSync(path.join(ROOT, 'view_video_ref_player_module.js'), 'utf8');
    const startIdx = compiled.indexOf('function videoRefSanitizeVisualDescriptions(');
    const endIdx = compiled.indexOf('function videoRefBuildDescriptionsVtt(');
    expect(startIdx).toBeGreaterThan(-1);
    expect(endIdx).toBeGreaterThan(startIdx);

    const helperCode = [
      'var VIDEO_REF_MAX_DESCRIPTION_BYTES = 128 * 1024;',
      'var VIDEO_REF_MAX_DURATION_SEC = 1800;',
      'var VIDEO_REF_MAX_DESCRIPTION_COUNT = 200;',
      'var VIDEO_REF_MAX_DESCRIPTION_LENGTH = 400;',
      compiled.slice(startIdx, endIdx),
      'videoRefParseVisualDescriptions;',
    ].join('\n');

    const parseFn = vm.runInNewContext(helperCode, { TextDecoder });
    const malicious = '{"__proto__":{"w20VidPolluted":true},"descriptions":[{"start":1,"end":4,"checked":true,"description":"Diagram zooms in","__proto__":{"w20CuePolluted":true}}]}';
    const result = parseFn({ data: new TextEncoder().encode(malicious) }, 30);
    expect(result.invalid).toBe(false);
    expect(result.descriptions).toHaveLength(1);
    expect(result.descriptions[0].description).toBe('Diagram zooms in');
    expect(({}).w20VidPolluted).toBeUndefined();
    expect(({}).w20CuePolluted).toBeUndefined();
  });

  it('verifies compiled annotation_suite_module.js and view_export_preview_module.js wire prototype-pollution revivers', () => {
    const annCompiled = fs.readFileSync(path.join(ROOT, 'annotation_suite_module.js'), 'utf8');
    const annIdx = annCompiled.indexOf('file.text()');
    expect(annIdx).toBeGreaterThan(-1);
    const annWindow = annCompiled.slice(Math.max(0, annIdx - 40), annIdx + 220);
    expect(annWindow).toMatch(/__proto__/);
    expect(annWindow).toMatch(/constructor/);
    expect(annWindow).toMatch(/prototype/);

    const epCompiled = fs.readFileSync(path.join(ROOT, 'view_export_preview_module.js'), 'utf8');
    expect(epCompiled).toMatch(/JSON\.parse\(\s*node\.textContent\s*,\s*_epSafeJsonReviver\s*\)/);
    expect(epCompiled).toMatch(/JSON\.parse\(\s*store\.textContent\s*\|\|\s*["']\[\]["']\s*,\s*_epSafeJsonReviver\s*\)/);
    expect(epCompiled).toMatch(/JSON\.parse\(\s*serialized\s*,\s*_epSafeJsonReviver\s*\)/);
    expect(epCompiled).toMatch(/JSON\.parse\(\s*block\.getAttribute\(["']data-allo-tab-stops["']\)\s*\|\|\s*["']\[\]["']\s*,\s*_epSafeJsonReviver\s*\)/);
    expect(epCompiled).toMatch(/JSON\.parse\([^\n]*data-allo-comment-thread[^\n]*_epSafeJsonReviver/);
  });

  it('workspace gate: enforces zero unguarded file-import, WebSocket ev.data, or DecompressionStream JSON.parse across *_source.jsx', () => {
    const files = fs.readdirSync(ROOT).filter((f) =>
      /_source\.jsx$/.test(f) &&
      f !== 'doc_pipeline_source.jsx' &&
      f !== 'view_pdf_audit_source.jsx' &&
      f !== 'word_sounds_setup_source.jsx'
    );
    const unsafe = [];
    for (const f of files) {
      const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!/JSON\.parse\s*\(/.test(line)) continue;
        const ctx = lines.slice(Math.max(0, i - 6), Math.min(lines.length, i + 4)).join('\n');
        if (/__proto__|safeJson|SafeJson|Reviver/i.test(ctx)) continue;
        if (/(file\.text\(|readAsText|TextDecoder|ev\.data|event\.data|DecompressionStream|data-allo-citation-store|data-allo-tab-stops|data-allo-comment-thread)/i.test(ctx)) {
          unsafe.push(`${f}:${i + 1}: ${line.trim()}`);
        }
      }
    }
    expect(unsafe).toEqual([]);
  });
});
