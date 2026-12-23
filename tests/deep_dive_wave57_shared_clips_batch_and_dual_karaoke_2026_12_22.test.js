// Wave 57 tests: shared-clip mode-independent TTS cache, Gemini Batch JSONL (FERPA fail-closed),
// and dual-mode synced karaoke with exact boundary handling + role="group".

import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const {
  clipCachePath,
  legacyClipCachePath,
  resolveClipCacheHit,
  mp3DurationFromBytes,
} = require('../desktop/mcp/remediation_narration.cjs');
const {
  wrapPcm16MonoToWav,
  extractPcm16FromWav,
  buildGeminiTtsBatchJsonl,
  parseGeminiTtsBatchOutput,
} = require('../desktop/mcp/remediation_gemini_tts.cjs');
const {
  injectSyncedReadAlongPlayer,
} = require('../desktop/mcp/remediation_udl_reader_bar.cjs');

describe('Wave 57: Shared-clip mode-independent TTS cache', () => {
  it('reuses identical clip cache paths across natural and accessible modes and distinguishes model/style', () => {
    const seg = { text: 'Family enrollment closes April 26, 2027.' };
    const route = { provider: 'gemini', model: 'gemini-3.8-flash-tts', language: 'en', voice: 'Kore', style: 'calm' };
    const natStem = clipCachePath('/tmp/state', 'rt-abc', 'natural', seg, route);
    const accStem = clipCachePath('/tmp/state', 'rt-abc', 'accessible', seg, route);
    expect(natStem).toBe(accStem);

    // Editing one word changes only that segment's hash
    const editedStem = clipCachePath('/tmp/state', 'rt-abc', 'natural', { text: 'Family enrollment closes May 1, 2027.' }, route);
    expect(editedStem).not.toBe(natStem);

    // Model & style changes bust the cache cleanly
    const liteStem = clipCachePath('/tmp/state', 'rt-abc', 'natural', seg, { ...route, model: 'gemini-3.8-flash-lite-tts' });
    const styleStem = clipCachePath('/tmp/state', 'rt-abc', 'natural', seg, { ...route, style: 'upbeat' });
    expect(liteStem).not.toBe(natStem);
    expect(styleStem).not.toBe(natStem);

    // Legacy v4 remains mode-scoped and distinct from v5
    const legNat = legacyClipCachePath('/tmp/state', 'rt-abc', 'natural', seg, route);
    const legAcc = legacyClipCachePath('/tmp/state', 'rt-abc', 'accessible', seg, route);
    expect(legNat).not.toBe(legAcc);
    expect(legNat).not.toBe(natStem);
  });

  it('falls back read-only to legacy v4 clips when no shared v5 entry exists yet', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-clip-w57-'));
    try {
      const seg = { text: 'Legacy cached paragraph.' };
      const route = { provider: 'kokoro', language: 'en', voice: 'af_heart' };
      const legStem = legacyClipCachePath(tmp, 'rt-1', 'accessible', seg, route);
      fs.mkdirSync(path.dirname(legStem), { recursive: true });
      const wav = wrapPcm16MonoToWav(Buffer.alloc(2400 * 2, 0), 24000);
      // Minimal valid MPEG1 Layer III frame repeated twice so mp3DurationFromBytes > 0
      const frame = Buffer.alloc(417, 0);
      frame[0] = 0xff; frame[1] = 0xfb; frame[2] = 0x90; frame[3] = 0x00;
      const mp3 = Buffer.concat([frame, frame]);
      expect(mp3DurationFromBytes(mp3)).toBeGreaterThan(0);
      const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
      fs.writeFileSync(`${legStem}.wav`, wav);
      fs.writeFileSync(`${legStem}.mp3`, mp3);
      fs.writeFileSync(`${legStem}.json`, JSON.stringify({ wav: sha(wav), mp3: sha(mp3) }));

      const hit = resolveClipCacheHit(tmp, 'rt-1', 'accessible', seg, route);
      expect(hit).toBeTruthy();
      expect(hit.legacyFallback).toBe(true);
      expect(hit.stem).toBe(legStem);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('Wave 57: Gemini Batch API JSONL builder & parser (FERPA fail-closed)', () => {
  it('blocks student records on batch options OR any individual row', () => {
    expect(() => buildGeminiTtsBatchJsonl(
      [{ key: 'p1', text: 'Hello' }],
      { containsStudentRecords: true }
    )).toThrow(/FERPA/i);

    expect(() => buildGeminiTtsBatchJsonl([
      { key: 'p1', text: 'Public header' },
      { key: 'p2', text: 'Student IEP record', containsStudentRecords: true },
    ])).toThrow(/FERPA/i);
  });

  it('builds 50%-discount batch JSONL for flash/flash-lite and parses WAV/PCM/error responses safely', () => {
    const built = buildGeminiTtsBatchJsonl([
      { key: 'seg-1', text: 'Welcome to AlloFlow.', voice: 'Kore', style: 'warm', languageHint: 'en' },
      { key: 'seg-2', text: 'Ku soo dhowow.', model: 'gemini-3.8-flash-lite-tts', voice: 'Charon', languageHint: 'so' },
    ]);
    expect(built.lineCount).toBe(2);
    expect(built.estimatedDiscountPct).toBe(50);
    expect(built.containsStudentRecords).toBe(false);
    const rows = built.jsonl.trim().split('\n').map((l) => JSON.parse(l));
    expect(rows[0].request.model).toBe('gemini-3.8-flash-tts');
    expect(rows[0].request.input[0].content[0].annotations).toEqual([
      { type: 'speech_metadata', style: 'warm; spoken clearly in English' },
    ]);
    expect(rows[1].request.model).toBe('gemini-3.8-flash-lite-tts');
    expect(rows[1].request.generation_config.speech_config).toEqual([{ voice: 'Charon' }]);

    const pcm = Buffer.alloc(1200 * 2, 7);
    const wav = wrapPcm16MonoToWav(pcm, 24000);
    const outputJsonl = [
      JSON.stringify({ key: 'seg-1', response: { output_audio: { data: wav.toString('base64'), mime_type: 'audio/wav' } } }),
      JSON.stringify({ key: 'seg-2', response: { outputs: [{ type: 'audio', data: pcm.toString('base64'), mime_type: 'audio/L16;rate=24000' }] } }),
      JSON.stringify({ key: 'seg-3', error: { message: 'Quota exceeded' } }),
      '{bad json',
    ].join('\n');
    const parsed = parseGeminiTtsBatchOutput(outputJsonl);
    expect(parsed.total).toBe(4);
    expect(parsed.okCount).toBe(2);
    expect(parsed.errorCount).toBe(2);
    expect(extractPcm16FromWav(parsed.items[0].bytes).pcmData.length).toBe(pcm.length);
    expect(parsed.items[1].mimeType).toBe('audio/wav');
    expect(extractPcm16FromWav(parsed.items[1].bytes).pcmData.length).toBe(pcm.length);
    expect(parsed.items[2].error).toContain('Quota exceeded');
  });
});

describe('Wave 57: Dual-mode synced karaoke player (role="group", < e boundary, zero innerHTML)', () => {
  it('switches tracks cleanly preserving playbackRate, fixes cue boundary snap, and keeps zero innerHTML', () => {
    const base = '<!DOCTYPE html><html lang="en"><head><title>Dual</title></head><body><main id="main"><h1>Dual Track</h1></main></body></html>';
    const natVtt = 'WEBVTT\n\n00:00.000 --> 00:05.000\nNatural cue 1.\n\n00:05.000 --> 00:10.000\nNatural cue 2.\n';
    const accVtt = 'WEBVTT\n\n00:00.000 --> 00:04.000\nAccessible table walkthrough </script><b>safe</b>.\n';
    const html = injectSyncedReadAlongPlayer(base, {
      id: 'exec-karaoke',
      label: 'Dual-Mode Brief',
      tracks: [
        { id: 'natural', label: 'Natural Read-Along', audioSrc: 'natural.mp3', vttSrc: 'natural.vtt', vttText: natVtt },
        { id: 'accessible', label: 'Screen-Reader Walkthrough', audioSrc: 'accessible.mp3', vttSrc: 'accessible.vtt', vttText: accVtt },
      ],
    });
    expect(html).not.toMatch(/\.innerHTML\b/);
    expect(html).toContain('id="exec-karaoke" class="allo-karaoke" data-allo-karaoke="1" role="group"');
    expect(html).not.toContain('</script><b>');

    const { JSDOM } = require('jsdom');
    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.local/doc.html' });
    const doc = dom.window.document;
    const audio = doc.querySelector('audio');

    // Exact boundary t = 5.000 MUST select cue 2 (index 1), not snap back to cue 1!
    Object.defineProperty(audio, 'currentTime', { value: 5.0, configurable: true, writable: true });
    audio.dispatchEvent(new dom.window.Event('timeupdate'));
    const natCues = doc.querySelectorAll('.allo-karaoke-cue');
    expect(natCues[0].hasAttribute('aria-current')).toBe(false);
    expect(natCues[1].getAttribute('aria-current')).toBe('true');

    // Exact final cue end t = 10.000 still matches last cue
    Object.defineProperty(audio, 'currentTime', { value: 10.0, configurable: true, writable: true });
    audio.dispatchEvent(new dom.window.Event('timeupdate'));
    expect(natCues[1].getAttribute('aria-current')).toBe('true');

    // Change playback speed to 1.5×, then switch track -> preserves speed & rebuilds cues via pure DOM
    doc.querySelector('[data-k-rate="1.5"]').click();
    expect(audio.playbackRate).toBe(1.5);
    doc.querySelector('[data-k-track="accessible"]').click();
    expect(audio.getAttribute('src')).toBe('accessible.mp3');
    expect(audio.playbackRate).toBe(1.5);
    expect(doc.querySelector('[data-k-track="accessible"]').getAttribute('aria-pressed')).toBe('true');
    const accCues = doc.querySelectorAll('.allo-karaoke-cue');
    expect(accCues).toHaveLength(1);
    expect(accCues[0].textContent).toContain('Accessible table walkthrough safe.');
    dom.window.close();
  });
});
