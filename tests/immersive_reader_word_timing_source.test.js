import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sliceBetween } from './helpers/anchored_slice.js';

const simplifiedSource = readFileSync(resolve(process.cwd(), 'view_simplified_source.jsx'), 'utf8');
const immersiveSource = readFileSync(resolve(process.cwd(), 'immersive_reader_source.jsx'), 'utf8');
const hostSources = [
  'AlloFlowANTI.txt',
  'desktop/web-app/src/App.jsx',
  'desktop/web-app/src/AlloFlowANTI.txt',
].map((file) => ({ file, source: readFileSync(resolve(process.cwd(), file), 'utf8') }));

describe('Immersive Reader word-level read-along regressions', () => {
  it('turns the host sentence sweep into a per-word visual fill', () => {
    expect(simplifiedSource).toContain('Number(chunkReaderSweepPct)');
    expect(simplifiedSource).toContain('data-read-along-state={readAlongWordState || undefined}');
    expect(simplifiedSource).toContain('data-read-along-progress={readAlongWordProgress == null ? undefined : Math.round(readAlongWordProgress)}');
    expect(simplifiedSource).toContain('linear-gradient(to right');
    expect(simplifiedSource).toContain('readAlongWordProgress}%');
    expect(simplifiedSource).toContain('!chunkReaderReadAlong || readAlongWordProgress > 0');
  });

  // Atomic word taps are exercised against the rendered reader in reader_render_cost.test.js.

  it('runs foreground Read Along on an abortable interactive request in every host', () => {
    for (const entry of hostSources) {
      // Exercise the foreground request itself. Background prefetch has a
      // different retry budget and can live in a separately loaded module.
      const source = sliceBetween(entry.source,
        'const speechLanguage = sentenceSegments[chunkReaderIdx]', '};', { includeEnd: true, label: entry.file });
      const request = new Function('sentenceSegments', 'chunkReaderIdx', '_syncedStepper',
        'getSavedResourceLanguage', 'generatedContent', 'selectedVoice', 'voiceSpeed',
        'occurrence', 'requestController', source + '\nreturn resolveOpts;');
      const controller = new AbortController();
      for (const [segment, stepper, expected] of [
        ['Arabic', 'French', 'Arabic'], [null, 'French', 'French'], [null, null, 'Japanese']
      ]) {
        const options = request([{ language: segment }], 0, { language: stepper },
          content => content.language, { language: 'Japanese' }, 'Kore', 1, 0, controller);
        expect(options, entry.file).toMatchObject({
          reason: 'immersive-read-along', priority: 'interactive', maxRetries: 1,
          language: expected, profile: { language: expected }
        });
        expect(options.signal, entry.file).toBe(controller.signal);
      }
      expect(entry.source, entry.file).toContain('window.__alloResolveReadAloudAudio(sentenceText, resolveOpts)');
      expect(entry.source, entry.file).toContain('requestController && requestController.abort()');
      expect(entry.source, entry.file).toContain('requestAnimationFrame(updateAudioSweep)');
      expect(entry.source, entry.file).toContain('audio.playbackRate = Math.max(0.5, Math.min(2, Number(voiceSpeed) || 1))');
      expect(entry.source, entry.file).toContain('const fallbackRate = Math.max(0.5, Math.min(2, 0.95 * (Number(voiceSpeed) || 1)))');
      // Saved text owns its speech language even when the app/default changes.
      expect(entry.source, entry.file).toContain('selectedVoice, voiceSpeed, getSavedResourceLanguage(generatedContent)]');
      // fec534c0da: a synced Immersive stepper's own sentence language sits between segment and saved language.
      expect(entry.source, entry.file).toContain('const speechLanguage = sentenceSegments[chunkReaderIdx]?.language || _syncedStepper?.language || getSavedResourceLanguage(generatedContent);');
      expect(entry.source, entry.file).toContain('language: speechLanguage,');
    }
  });
});

describe('Karaoke sweep clock regressions', () => {
  it('samples generated audio on animation frames', () => {
    expect(immersiveSource).toContain('const tickGeneratedSweep = () => {');
    expect(immersiveSource).toContain('requestAnimationFrame(tickGeneratedSweep)');
    expect(immersiveSource).toMatch(/addEventListener\('playing', startGeneratedSweepClock\)/);
    expect(immersiveSource).not.toMatch(/addEventListener\('timeupdate', updateSweep\)/);
  });

  it('starts browser estimates when speech actually starts', () => {
    expect(immersiveSource).toContain('let startTs = null;');
    const fallbackStart = immersiveSource.indexOf('const u = new SpeechSynthesisUtterance(sentenceText);');
    const onStart = immersiveSource.indexOf('u.onstart = () => {', fallbackStart);
    const clockStart = immersiveSource.indexOf('startTs = performance.now();', onStart);
    const speak = immersiveSource.indexOf('window.speechSynthesis.speak(u);', clockStart);
    expect(onStart).toBeGreaterThan(fallbackStart);
    expect(clockStart).toBeGreaterThan(onStart);
    expect(speak).toBeGreaterThan(clockStart);
  });

  it('does not let sentence-only boundaries freeze the estimate', () => {
    expect(immersiveSource).toMatch(/boundaryKind && boundaryKind !== 'word'/);
    expect(immersiveSource).toContain('(now - lastWordBoundaryAt) > 750');
  });
});
