// Wave 56 tests: UDL Reading Tools Bar, synced WebVTT karaoke player, and hardened Gemini TTS.

import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const {
  sanitizeMediaHref,
  parseWebVttCues,
  injectUdlReaderToolbar,
  injectSyncedReadAlongPlayer,
} = require('../desktop/mcp/remediation_udl_reader_bar.cjs');
const {
  GEMINI_TTS_MODELS,
  DEFAULT_GEMINI_TTS_MODEL,
  wrapPcm16MonoToWav,
  extractPcm16FromWav,
  synthesizeGeminiTtsWav,
  synthesizeGeminiDialogueWav,
} = require('../desktop/mcp/remediation_gemini_tts.cjs');

describe('Wave 56: AlloFlow UDL Reading Tools Bar & Synced WebVTT Karaoke', () => {
  const baseHtml = [
    '<!DOCTYPE html><html lang="en"><head><title>Brief</title></head><body>',
    '<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main">Skip to content</a></nav>',
    '<main id="main"><h1>Executive Summary</h1><p>Accessible document body text.</p></main>',
    '</body></html>',
  ].join('\n');

  const sampleVtt = [
    'WEBVTT',
    '',
    'NOTE ignored comment',
    '',
    '1',
    '00:00.000 --> 00:03.500 align:start',
    '<v Amy>Welcome to the <b>AlloFlow</b> brief.</v>',
    '',
    '00:00:03.500 --> 00:00:08.000',
    'All checks passed with zero blockers &amp; warnings.',
  ].join('\n');

  it('has zero .innerHTML or inline on*= in remediation_udl_reader_bar.cjs and builds non-nested <nav>', () => {
    const src = fs.readFileSync(path.resolve('desktop/mcp/remediation_udl_reader_bar.cjs'), 'utf8');
    expect(src).not.toMatch(/\.innerHTML\b/);
    expect(src).not.toMatch(/\.outerHTML\b/);

    const once = injectUdlReaderToolbar(baseHtml);
    const twice = injectUdlReaderToolbar(once);
    expect(once).toBe(twice);
    expect(once).toContain('data-allo-udl-bar="1"');
    expect(once).toContain('Warm Sepia');
    expect(once).toContain('Yellow on Black');
    expect(once).toContain('White on Black');
    expect(once).toContain('125%');
    expect(once).toContain('200% XL');
    expect(once).toContain('Wide Spacing');
    expect(once).toContain('Reading Ruler');
    expect(once).toContain('@media print');
    expect(once).toContain('prefers-reduced-motion');
    expect(once).toMatch(/<\/nav>\s*<nav class="allo-udl-bar"/i);
    expect(once).not.toMatch(/\bon[a-z]+\s*=/i);

    const sc = once.match(/<script\b[^>]*data-allo-udl-js="1"[^>]*>([\s\S]*?)<\/script>/i);
    expect(sc).toBeTruthy();
    expect(() => new vm.Script(sc[1])).not.toThrow();
  });

  it('drives text size, contrast themes, wide spacing, and Esc-dismissible reading ruler cleanly in jsdom', () => {
    const { JSDOM } = require('jsdom');
    const html = injectUdlReaderToolbar(baseHtml);
    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.local/doc.html' });
    const doc = dom.window.document;

    doc.querySelector('[data-udl-size="150%"]').click();
    expect(doc.documentElement.style.fontSize).toBe('150%');
    expect(doc.querySelector('[data-udl-size="150%"]').getAttribute('aria-pressed')).toBe('true');

    doc.querySelector('[data-udl-theme="sepia"]').click();
    expect(doc.body.classList.contains('allo-theme-sepia')).toBe(true);
    doc.querySelector('[data-udl-theme="yob"]').click();
    expect(doc.body.classList.contains('allo-theme-sepia')).toBe(false);
    expect(doc.body.classList.contains('allo-theme-yob')).toBe(true);

    doc.querySelector('[data-udl-wide="1"]').click();
    expect(doc.body.classList.contains('allo-udl-wide')).toBe(true);

    const mask = doc.getElementById('allo-udl-mask');
    expect(mask.hasAttribute('hidden')).toBe(true);
    doc.querySelector('[data-udl-ruler="1"]').click();
    expect(mask.hasAttribute('hidden')).toBe(false);
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape' }));
    expect(mask.hasAttribute('hidden')).toBe(true);
    expect(doc.querySelector('[data-udl-ruler="1"]').getAttribute('aria-pressed')).toBe('false');
    dom.window.close();
  });

  it('parses WebVTT cues safely, blocks unsafe media URLs, and runs synced karaoke seek/highlight/speed in jsdom', () => {
    expect(sanitizeMediaHref('javascript:alert(1)')).toBe('');
    expect(sanitizeMediaHref('../secret.mp3')).toBe('');
    expect(sanitizeMediaHref('data:text/html,<script>1</script>')).toBe('');
    expect(sanitizeMediaHref('00_EXECUTIVE_AUDIO_BRIEF.mp3')).toBe('00_EXECUTIVE_AUDIO_BRIEF.mp3');

    const cues = parseWebVttCues(sampleVtt);
    expect(cues).toHaveLength(2);
    expect(cues[0]).toMatchObject({ start: 0, end: 3.5, text: 'Welcome to the AlloFlow brief.' });
    expect(cues[1]).toMatchObject({ start: 3.5, end: 8, text: 'All checks passed with zero blockers & warnings.' });

    expect(() => injectSyncedReadAlongPlayer(baseHtml, { audioSrc: 'javascript:alert(1)', vttText: sampleVtt })).toThrow();

    const once = injectSyncedReadAlongPlayer(baseHtml, {
      audioSrc: '00_EXECUTIVE_AUDIO_BRIEF.mp3',
      vttSrc: '00_EXECUTIVE_AUDIO_BRIEF.vtt',
      vttText: sampleVtt,
      label: 'Executive Audio Brief',
    });
    const twice = injectSyncedReadAlongPlayer(once, { audioSrc: '00_EXECUTIVE_AUDIO_BRIEF.mp3', vttText: sampleVtt });
    expect(once).toBe(twice);
    expect(once).not.toMatch(/\.innerHTML\b/);
    expect(once).not.toMatch(/\bon[a-z]+\s*=/i);

    const { JSDOM } = require('jsdom');
    const dom = new JSDOM(once, { runScripts: 'dangerously', url: 'https://example.local/doc.html' });
    const doc = dom.window.document;
    const audio = doc.querySelector('audio');
    const cueBtns = doc.querySelectorAll('.allo-karaoke-cue');
    expect(cueBtns).toHaveLength(2);

    // Click cue 2 -> seeks to 3.5s and marks aria-current="true"
    cueBtns[1].click();
    expect(audio.currentTime).toBe(3.5);
    expect(cueBtns[1].getAttribute('aria-current')).toBe('true');

    // timeupdate at 1.2s -> switches active cue to cue 1
    Object.defineProperty(audio, 'currentTime', { value: 1.2, configurable: true, writable: true });
    audio.dispatchEvent(new dom.window.Event('timeupdate'));
    expect(cueBtns[0].getAttribute('aria-current')).toBe('true');
    expect(cueBtns[1].hasAttribute('aria-current')).toBe(false);

    // Speed control 1.25×
    doc.querySelector('[data-k-rate="1.25"]').click();
    expect(audio.playbackRate).toBe(1.25);
    expect(doc.querySelector('[data-k-rate="1.25"]').getAttribute('aria-pressed')).toBe('true');
    dom.window.close();
  });
});

describe('Wave 56: Hardened Gemini TTS (FERPA guard, models, languageHint, 2-speaker dialogue)', () => {
  it('exports GEMINI_TTS_MODELS and hard-blocks student records before any fetch', async () => {
    expect(GEMINI_TTS_MODELS).toEqual(['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']);
    expect(DEFAULT_GEMINI_TTS_MODEL).toBe('gemini-3.8-flash-tts');

    let called = false;
    await expect(synthesizeGeminiTtsWav({
      text: 'Confidential IEP note',
      apiKey: 'fake-key',
      containsStudentRecords: true,
      fetchImpl: async () => { called = true; throw new Error('must not run'); },
    })).rejects.toMatchObject({ code: 'FERPA_CLOUD_TTS_BLOCKED' });

    await expect(synthesizeGeminiDialogueWav(
      [{ speaker: 'A', text: 'One' }, { speaker: 'B', text: 'Two' }],
      { apiKey: 'fake-key', containsStudentRecords: true, fetchImpl: async () => { called = true; throw new Error('must not run'); } }
    )).rejects.toMatchObject({ code: 'FERPA_CLOUD_TTS_BLOCKED' });
    expect(called).toBe(false);
  });

  it('passes languageHint metadata and stitches 2-speaker executive Q&A dialogue WAV with pause', async () => {
    const seenPayloads = [];
    const mockFetch = async (_url, init) => {
      const body = JSON.parse(init.body);
      seenPayloads.push(body);
      // 2400 samples (0.1s at 24kHz) of PCM16
      const pcm = Buffer.alloc(2400 * 2, seenPayloads.length);
      const wav = wrapPcm16MonoToWav(pcm, 24000);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          output_audio: { data: wav.toString('base64'), mime_type: 'audio/wav' },
        }),
      };
    };

    const single = await synthesizeGeminiTtsWav({
      text: 'Ku soo dhowow boggayaga.',
      apiKey: 'test-key-123',
      model: 'gemini-3.8-flash-lite-tts',
      languageHint: 'so',
      style: 'warm and clear',
      fetchImpl: mockFetch,
    });
    expect(single.languageHint).toBe('so');
    expect(seenPayloads[0].input[0].content[0].annotations).toEqual([
      { type: 'speech_metadata', style: 'warm and clear; spoken clearly in Somali' },
    ]);

    const dlg = await synthesizeGeminiDialogueWav(
      [
        { speaker: 'Superintendent', text: 'What is our readiness?' },
        { speaker: 'Accessibility Lead', text: '969 of 990 drafts are ready for human QA.' },
      ],
      {
        apiKey: 'test-key-123',
        model: 'gemini-3.8-flash-tts',
        pauseMs: 200,
        fetchImpl: mockFetch,
      }
    );
    expect(dlg.mode).toBe('dialogue');
    expect(dlg.turnCount).toBe(2);
    expect(dlg.speakers).toEqual([
      { name: 'Superintendent', voice: 'Kore' },
      { name: 'Accessibility Lead', voice: 'Charon' },
    ]);
    // 0.1s + 0.2s pause + 0.1s = 0.4s
    expect(dlg.durationSec).toBeCloseTo(0.4, 2);
    const { pcmData, sampleRate } = extractPcm16FromWav(dlg.bytes);
    expect(sampleRate).toBe(24000);
    expect(pcmData.length).toBe((2400 + 4800 + 2400) * 2);
  });
});
