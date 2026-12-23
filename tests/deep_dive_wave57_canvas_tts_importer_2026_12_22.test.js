'use strict';

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const Importer = require('../dev-tools/import_canvas_tts_pack.cjs');
const Narration = require('../desktop/mcp/remediation_narration.cjs');
const { parseWebVttCues } = require('../desktop/mcp/remediation_udl_reader_bar.cjs');

function makeToneWav(durationMs, freqHz = 440, sampleRate = 24000) {
  const samples = Math.max(1, Math.round((sampleRate * durationMs) / 1000));
  const dataBytes = samples * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < samples; i += 1) {
    const s = Math.round(Math.sin((2 * Math.PI * freqHz * i) / sampleRate) * 12000);
    buf.writeInt16LE(s, 44 + i * 2);
  }
  return buf;
}

describe('Wave 57 Canvas TTS Pack Importer', () => {
  it('validates RIFF/WAVE headers strictly and rejects malformed buffers', () => {
    const wav = makeToneWav(350);
    const info = Importer.parseWavBuffer(wav);
    expect(info.sampleRate).toBe(24000);
    expect(info.channels).toBe(1);
    expect(info.bitsPerSample).toBe(16);
    expect(info.durationSec).toBeCloseTo(0.35, 3);

    expect(() => Importer.parseWavBuffer(Buffer.from('not a wav'))).toThrow();
    expect(() => Importer.parseWavBuffer(Buffer.alloc(44))).toThrow(/RIFF\/WAVE/i);
    const truncated = Buffer.from(wav.subarray(0, 60));
    expect(() => Importer.parseWavBuffer(truncated)).toThrow(/Truncated/i);
  });

  it('formats WebVTT timestamps and exact cues deterministically', () => {
    expect(Importer.formatVttTimestamp(0)).toBe('00:00:00.000');
    expect(Importer.formatVttTimestamp(65.432)).toBe('00:01:05.432');
    const vtt = Importer.buildExactWebVtt([
      { start: 0, end: 0.4, text: 'Heading one.' },
      { start: 0.49, end: 1.09, text: 'Body sentence.' },
    ]);
    const cues = parseWebVttCues(vtt);
    expect(cues).toHaveLength(2);
    expect(cues[0].start).toBeCloseTo(0, 3);
    expect(cues[0].end).toBeCloseTo(0.4, 3);
    expect(cues[1].start).toBeCloseTo(0.49, 3);
    expect(cues[1].text).toBe('Body sentence.');
  });

  it('imports shared clips into v5 cache and stitches dual-mode MP3+VTT round-trip (idempotent)', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w57-canvas-imp-'));
    try {
      const stateDir = path.join(tmp, 'state');
      const outDir = path.join(tmp, 'out');
      const h1Wav = makeToneWav(300, 330);
      const bodyWav = makeToneWav(500, 440);
      const pack = {
        schema: Importer.PACK_SCHEMA,
        model: 'gemini-3.8-flash-tts',
        voice: 'Kore',
        clips: [
          { clipId: 'cue_h1', text: 'Heading level 1.', language: 'en', structural: true, wavBase64: h1Wav.toString('base64') },
          { clipId: 'body_1', text: 'Welcome to Portland school schedule notice.', language: 'en', structural: false, wavBase64: bodyWav.toString('base64') },
        ],
        jobs: [
          { jobId: 'doc_nat', title: 'Doc Natural', language: 'en', mode: 'natural', outRel: 'docs/sample_natural', clipRefs: ['body_1'] },
          { jobId: 'doc_acc', title: 'Doc Accessible', language: 'en', mode: 'accessible', outRel: 'docs/sample_accessible', clipRefs: ['cue_h1', 'body_1'] },
          { jobId: 'bad_rel', title: 'Traversal', language: 'en', mode: 'natural', outRel: '../escape', clipRefs: ['body_1'] },
          { jobId: 'incomplete', title: 'Missing clip', language: 'en', mode: 'natural', outRel: 'docs/missing', clipRefs: ['body_1', 'does_not_exist'] },
        ],
      };

      const rep1 = Importer.importCanvasTtsPack({ packData: pack, stateDir, outDir, runtimeHash: 'test-hash-1', interClipPauseMs: 90, loudnorm: true });
      expect(rep1.ok).toBe(true);
      expect(rep1.clipsImported).toBe(2);
      expect(rep1.clipsReused).toBe(0);
      expect(rep1.clipsInvalid).toHaveLength(0);
      expect(rep1.jobsRendered).toBe(2);
      expect(rep1.jobsSkipped.map((s) => s.reason)).toEqual(expect.arrayContaining(['unsafe-outRel', 'incomplete-clips']));

      // Verify Wave 57 mode-independent v5 cache hit across BOTH natural and accessible modes!
      const route = { provider: 'gemini', model: 'gemini-3.8-flash-tts', language: 'en', voice: 'Kore', style: null };
      const natStem = Narration.clipCachePath(stateDir, 'test-hash-1', 'natural', { text: 'Welcome to Portland school schedule notice.' }, route);
      const accStem = Narration.clipCachePath(stateDir, 'test-hash-1', 'accessible', { text: 'Welcome to Portland school schedule notice.' }, route);
      expect(natStem).toBe(accStem);
      expect(Narration.readClipCache(natStem)).not.toBeNull();
      expect(Narration.readClipCache(accStem)).not.toBeNull();

      // Verify dual-mode outputs & exact cue timing
      const natOut = rep1.outputs.find((o) => o.jobId === 'doc_nat');
      const accOut = rep1.outputs.find((o) => o.jobId === 'doc_acc');
      expect(fs.statSync(natOut.mp3Path).size).toBeGreaterThan(500);
      expect(fs.statSync(accOut.mp3Path).size).toBeGreaterThan(fs.statSync(natOut.mp3Path).size);
      expect(natOut.durationSec).toBeCloseTo(0.5, 2);
      expect(accOut.durationSec).toBeCloseTo(0.89, 2); // 0.3 + 0.09 + 0.5

      const natCues = parseWebVttCues(fs.readFileSync(natOut.vttPath, 'utf8'));
      const accCues = parseWebVttCues(fs.readFileSync(accOut.vttPath, 'utf8'));
      expect(natCues).toHaveLength(1);
      expect(accCues).toHaveLength(2);
      expect(accCues[0].text).toBe('[Heading level 1.]');
      expect(accCues[1].start).toBeCloseTo(0.39, 2);
      expect(accCues[1].text).toBe('Welcome to Portland school schedule notice.');

      // Idempotent second import reuses 100% of cached clips
      const rep2 = Importer.importCanvasTtsPack({ packData: pack, stateDir, outDir, runtimeHash: 'test-hash-1', interClipPauseMs: 90, loudnorm: false });
      expect(rep2.clipsImported).toBe(0);
      expect(rep2.clipsReused).toBe(2);
      expect(rep2.jobsRendered).toBe(2);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('rejects invalid pack schema cleanly', () => {
    expect(() => Importer.importCanvasTtsPack({ packData: { schema: 'wrong.v0', clips: [], jobs: [] } })).toThrow(/Unsupported pack schema/i);
  });

  it('verifies generated AlloFlow_Canvas_TTS_Studio.jsx contract, dedup stats & safety', () => {
    const jsxPath = 'C:\\Users\\cabba\\OneDrive\\Desktop\\AlloFlow_Canvas_TTS_Studio.jsx';
    expect(fs.existsSync(jsxPath)).toBe(true);
    const jsx = fs.readFileSync(jsxPath, 'utf8');
    expect(jsx).toContain('gemini-3.8-flash-tts');
    expect(jsx).toContain('gemini-3.8-flash-lite-tts');
    expect(jsx).toContain("responseModalities: ['AUDIO']");
    expect(jsx).toContain('indexedDB');
    expect(jsx).toContain('FERPA');
    expect(jsx).not.toMatch(/\.innerHTML\s*=|dangerouslySetInnerHTML|\beval\(/);

    const m = jsx.match(/const STARTER_PACK = (\{[\s\S]*?\});\n\nfunction openDb/);
    expect(m).not.toBeNull();
    const pack = JSON.parse(m[1]);
    expect(pack.schema).toBe(Importer.PACK_SCHEMA);
    expect(pack.stats.sharedBodyRefsReused).toBeGreaterThan(50);
    expect(pack.clips.length).toBeLessThan(pack.stats.totalJobClipRefsWithoutDedup);
    const jobIds = pack.jobs.map((j) => j.jobId);
    for (const reqId of ['brief_pps', 'brief_usm', 'brief_binghamton', 'brief_maine_hub', 'brief_federal']) {
      expect(jobIds).toContain(reqId);
    }
    for (const doc of ['314', '415', '462']) {
      for (const lang of ['en', 'so', 'km', 'es', 'ar']) {
        expect(jobIds).toContain(`pps_${doc}_${lang}_natural`);
        expect(jobIds).toContain(`pps_${doc}_${lang}_accessible`);
      }
    }
  });
});
