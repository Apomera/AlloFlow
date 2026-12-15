import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');

describe('Filtered-school language fallback and stem shard retry hardening (2026-11-29)', () => {
  const hosts = [
    'AlloFlowANTI.txt',
    'desktop/web-app/src/AlloFlowANTI.txt',
    'desktop/web-app/src/App.jsx',
  ];

  it('keeps all three host copies in parity with __alloSetGlobalMute and language fallback guards', () => {
    for (const host of hosts) {
      const src = read(host);
      expect(src, host).toContain('window.__alloSetGlobalMute = setGlobalMute;');
      expect(src, host).toContain('if (hadNetworkOrServerError || matchedKnownPack || notFoundCount < PACK_URLS.length)');
      expect(src, host).toContain('skipping live generation fallback');
      expect(src, host).toContain('if (!apiKey) {');
      // The loader now fetches only the missing shards, so one successful
      // request can still leave the saved language pack incomplete.
      expect(src, host).toContain('const complete = loadedStemShards.size >= shardCount;');
      expect(src, host).toContain('partial: !complete');
      expect(src, host).toContain('const missing = desired.filter(i => !loadedStemShards.has(i));');
      expect(src, host).toContain('if (inFlightStemShards.get(i) === job) inFlightStemShards.delete(i);');
    }
  });

  it('shows a visible inline retry notice in ui_language_selector_source.jsx when a pack fails to download', () => {
    const src = read('ui_language_selector_source.jsx');
    expect(src).toContain('data-ui-lang-status-notice=""');
    expect(src).toContain('data-ui-lang-retry=""');
    expect(src).toContain('onClick={() => regenerateLanguage()}');
  });
});

describe('Immersive Reader muted-Play feedback and 1-click Unmute (2026-11-29)', () => {
  it('surfaces a muted notice and Unmute & play button in immersive_reader_source.jsx', () => {
    const src = read('immersive_reader_source.jsx');
    // 2026-12-14: cf737513fd stores the notice as a cue (key + fallback) and translates it when it
    // is shown, so a language switch re-words a notice that is already on screen.
    expect(src).toContain("setPlaybackFallbackNotice(readerCue('immersive.global_muted_play_notice', 'App sound is muted. Unmute to hear read-aloud.'));");
    expect(src).toContain('const readerCue = (key, fallback, params) => ({ key, fallback, params });');
    expect(src).toContain('return safeT(t, cue.key, cue.fallback, cue.params);');
    expect(src).toContain('readerCueText(t, playbackFallbackNotice)');
    expect(src).toContain('data-karaoke-unmute="true"');
    expect(src).toContain('window.__alloSetGlobalMute(false)');
    expect(src).toContain("window.addEventListener('alloflow-mute-changed', onMuteChange)");
    expect(src).toContain('if (isGloballyMutedNow()) {');
  });
});
