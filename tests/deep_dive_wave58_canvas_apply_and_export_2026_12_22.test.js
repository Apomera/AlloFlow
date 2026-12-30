'use strict';

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const Exporter = require('../dev-tools/export_canvas_tts_pack.cjs');
const Applicator = require('../dev-tools/apply_canvas_tts_pack.cjs');
const Staleness = require('../dev-tools/tts_staleness_tracker.cjs');
const ReaderBar = require('../desktop/mcp/remediation_udl_reader_bar.cjs');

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

describe('Wave 58 Canvas TTS Pack Exporter & Showcase Applicator', () => {
  it('splits complete sentences cleanly without orphaning years or decimals', () => {
    const raw = 'Welcome to the AlloFlow Executive Audio Brief for Portland Public Schools, Version 9, December 2026. '
      + 'Automated checks passed 36.32 million assertions under AGPL-3.0. '
      + 'See Dr. Smith under § 35.201 for details. Thank you for listening.';
    const sents = Exporter.splitIntoSentences(raw);
    expect(sents).toEqual([
      'Welcome to the AlloFlow Executive Audio Brief for Portland Public Schools, Version 9, December 2026.',
      'Automated checks passed 36.32 million assertions under AGPL-3.0.',
      'See Dr. Smith under § 35.201 for details.',
      'Thank you for listening.',
    ]);
  });

  it('exports deduped brief + 12-language dual-mode packs and applies them to temp showcase roots with SHA256SUMS refresh', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w58-canvas-apply-'));
    try {
      const showcaseDir = path.join(tmp, 'Demo-Showcase');
      const mlSlugDir = path.join(showcaseDir, 'multilingual', '314_demo');
      fs.mkdirSync(mlSlugDir, { recursive: true });

      const initHtml = [
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Demo</title></head><body><main><h1>Demo</h1>',
        '<section id="exec-karaoke" class="allo-karaoke" data-allo-karaoke="1" role="group" aria-label="Brief">',
        '<div><strong>Demo Executive Audio Brief (1:00)</strong> (local Piper TTS <code>en_US-amy-medium</code>, 100.0 KiB)</div>',
        '<audio src="00_EXECUTIVE_AUDIO_BRIEF.mp3"></audio>',
        '<div class="allo-karaoke-cues" role="group" aria-label="Cues"><button class="allo-karaoke-cue" data-start="0" data-end="1">Old</button></div>',
        '</section></main></body></html>',
      ].join('\n');
      fs.writeFileSync(path.join(showcaseDir, 'index.html'), initHtml, 'utf8');
      fs.writeFileSync(path.join(showcaseDir, 'SHA256SUMS.txt'), '', 'utf8');
      fs.writeFileSync(
        path.join(mlSlugDir, 'accessible_es.html'),
        '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Horario</title></head><body><main><h1>Horario escolar</h1><p>Las clases comienzan a las ocho.</p></main></body></html>',
        'utf8'
      );

      const exported = Exporter.exportCanvasTtsPack({
        packName: 'Unit Test Pack',
        briefs: [{ jobId: 'brief_demo', title: 'Demo Brief', outRel: 'briefs/demo', text: 'First complete sentence. Thank you for listening.' }],
        multilingualDir: path.join(showcaseDir, 'multilingual'),
        docs: [{ slug: '314_demo', short: '314', title: 'Demo 314' }],
        langs: ['es'],
      });
      expect(exported.schema).toBe(Exporter.PACK_SCHEMA);
      expect(exported.jobs.map((j) => j.jobId)).toEqual(['brief_demo', 'pps_314_es_natural', 'pps_314_es_accessible']);
      expect(exported.stats.sharedBodyRefsReused).toBe(2);

      // Attach synthetic WAVs for every clip to simulate Canvas export
      const wavB64 = makeToneWav(280).toString('base64');
      const completedPack = {
        ...exported,
        model: 'gemini-2.5-flash-preview-tts',
        voice: 'Kore',
        clips: exported.clips.map((c) => ({ ...c, wavBase64: wavB64 })),
      };

      const rep = Applicator.applyCanvasTtsPack({
        packData: completedPack,
        desktopDir: tmp,
        targets: { brief_demo: showcaseDir, brief_pps: showcaseDir },
        ppsMultilingualDir: path.join(showcaseDir, 'multilingual'),
        stateDir: path.join(tmp, 'state'),
        loudnorm: false,
      });

      expect(rep.ok).toBe(true);
      expect(rep.briefsApplied).toHaveLength(1);
      expect(rep.briefsApplied[0].htmlUpdated).toContain('index.html');
      expect(rep.multilingualApplied).toHaveLength(1);
      expect(rep.multilingualApplied[0].modes).toEqual(['natural', 'accessible']);
      expect(rep.multilingualApplied[0].htmlInjected).toBe(true);
      expect(rep.shaUpdated).toHaveLength(1);

      // Check updated showcase index.html + multilingual accessible_es.html + SHA256SUMS.txt
      const updatedIndex = fs.readFileSync(path.join(showcaseDir, 'index.html'), 'utf8');
      expect(updatedIndex).toContain('First complete sentence.');
      expect(updatedIndex).toContain('Gemini TTS <code>gemini-2.5-flash-preview-tts</code> (Kore)');
      const updatedEs = fs.readFileSync(path.join(mlSlugDir, 'accessible_es.html'), 'utf8');
      expect(updatedEs).toContain('data-allo-karaoke="1"');
      expect(updatedEs).toContain('audio_es_natural.mp3');
      expect(updatedEs).toContain('audio_es_accessible.mp3');
      const sums = fs.readFileSync(path.join(showcaseDir, 'SHA256SUMS.txt'), 'utf8');
      expect(sums).toContain('00_EXECUTIVE_AUDIO_BRIEF.mp3');
      expect(sums).toContain('multilingual/314_demo/audio_es_accessible.vtt');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('detects stale audio both in-browser (jsdom) and sentence-by-sentence in CLI after editing 1 word', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w58-stale-'));
    try {
      const htmlPath = path.join(tmp, 'accessible_en.html');
      const manifestPath = path.join(tmp, 'audio_en.tts_manifest.json');
      const baseHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Bell</title></head><body><main><h1>Bell Schedule</h1><p>Classes start at 8:00 AM. Dismissal is at 2:30 PM.</p></main></body></html>';

      const fp = Staleness.computeHtmlProseFingerprint(baseHtml);
      const withPlayer = ReaderBar.injectSyncedReadAlongPlayer(baseHtml, {
        id: 'allo-gemini-karaoke-en',
        label: 'Read Along',
        audioSrc: 'audio_en_natural.mp3',
        vttSrc: 'audio_en_natural.vtt',
        vttText: 'WEBVTT\n\n00:00.000 --> 00:02.000\nBell Schedule\n',
        sourceTextFingerprint: fp,
      });
      fs.writeFileSync(htmlPath, withPlayer, 'utf8');

      const sents = Staleness.extractSentencePlan(withPlayer, { language: 'en' });
      const manifest = Staleness.buildTtsProvenanceManifest({
        sourceHtmlPath: htmlPath,
        sourceHtml: withPlayer,
        language: 'en',
        sentences: sents,
      });
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      // 1. Untouched -> FRESH in CLI AND hidden stale banner in browser
      const freshAudit = Staleness.auditDocumentFreshness({ htmlPath, manifestPath, language: 'en' });
      expect(freshAudit.status).toBe('FRESH');
      expect(freshAudit.changedSentences).toBe(0);

      const { JSDOM } = require('jsdom');
      const domFresh = new JSDOM(withPlayer, { runScripts: 'dangerously', url: 'https://example.local/doc.html' });
      expect(domFresh.window.document.querySelector('.allo-karaoke-stale').hasAttribute('hidden')).toBe(true);
      domFresh.window.close();

      // 2. Translator/remediator edits 1 sentence (8:00 AM -> 8:15 AM)
      const editedHtml = withPlayer.replace('8:00 AM', '8:15 AM');
      fs.writeFileSync(htmlPath, editedHtml, 'utf8');

      const staleAudit = Staleness.auditDocumentFreshness({ htmlPath, manifestPath, language: 'en' });
      expect(staleAudit.status).toBe('STALE');
      expect(staleAudit.totalSentences).toBe(3);
      expect(staleAudit.changedSentences).toBe(1);
      expect(staleAudit.reusableSentences).toBe(2);
      expect(staleAudit.changes[0].newText).toContain('8:15 AM');

      // Browser automatically un-hides the amber stale alert without any server!
      const domStale = new JSDOM(editedHtml, { runScripts: 'dangerously', url: 'https://example.local/doc.html' });
      expect(domStale.window.document.querySelector('.allo-karaoke-stale').hasAttribute('hidden')).toBe(false);
      domStale.window.close();
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
