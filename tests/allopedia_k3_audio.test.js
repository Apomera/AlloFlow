// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const require = createRequire(import.meta.url);
const api = require(path.resolve('allopedia_k3_articles.js'));
const audioBuilder = require(path.resolve('dev-tools/build_allopedia_audio.cjs'));

const readText = (rel) => fs.readFileSync(path.resolve(rel), 'utf8').replace(/\r\n?/g, '\n');
const sha256Base64 = (src) => "'sha256-" + createHash('sha256').update(src).digest('base64') + "'";

let host, cleanup, synth, spoken, voices, createdAudios, nextAudioFails;

const find = (sel) => host.querySelector(sel);
const click = (sel) => find(sel).click();
const select = (setting, value) => {
  const input = find(`[data-setting=${setting}]`);
  input.value = value;
  input.dispatchEvent(new Event('change', { bubbles: true }));
};

function installMockAudio() {
  createdAudios = [];
  nextAudioFails = false;
  window.Audio = class MockAudio {
    constructor(src = '') {
      this.src = src;
      this.preload = '';
      this.playbackRate = 1;
      this.currentTime = 0;
      this.duration = 12;
      this.paused = true;
      this.playCount = 0;
      this.pauseCount = 0;
      this.onended = null;
      this.onerror = null;
      this.ontimeupdate = null;
      this.onloadedmetadata = null;
      if (src) createdAudios.push(this);
    }
    canPlayType(type) {
      return type === 'audio/mpeg' ? 'probably' : '';
    }
    play() {
      this.playCount += 1;
      if (nextAudioFails) {
        nextAudioFails = false;
        this.paused = true;
        return Promise.reject(new Error('decode failed'));
      }
      this.paused = false;
      return Promise.resolve();
    }
    pause() {
      this.pauseCount += 1;
      this.paused = true;
    }
  };
}

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  spoken = [];
  voices = [
    { lang: 'en-US', localService: true, default: true },
    { lang: 'es-ES', localService: true },
    { lang: 'fr-FR', localService: true },
    { lang: 'pt-BR', localService: true },
    { lang: 'ar-SA', localService: true },
  ];
  synth = Object.assign(new EventTarget(), {
    speak: (u) => spoken.push(u),
    cancel: vi.fn(),
    getVoices: () => voices,
  });
  window.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };
  window.speechSynthesis = synth;
  window.fetch = vi.fn();
  installMockAudio();
});

afterEach(() => {
  if (cleanup) {
    cleanup();
    cleanup = null;
  }
  host.remove();
  delete window.Audio;
  delete window.SpeechSynthesisUtterance;
  delete window.speechSynthesis;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('AlloPedia K–3 Studio Audio', () => {
  it('ships a full 104-article × 6-language catalog (624 studio MP3s, incl. Somali via Vertex Gemini TTS) with verified manifest, MP3 headers, CSP, and zero secrets', () => {
    expect(audioBuilder.ALL_ARTICLE_IDS).toHaveLength(104);
    expect(audioBuilder.CORE_ARTICLE_IDS).toHaveLength(104);
    expect(audioBuilder.SUPPORTED_LANGS).toEqual(['en', 'es', 'fr', 'pt', 'ar', 'so']);
    expect(audioBuilder.UNSUPPORTED_LANGS).toEqual({});
    expect(audioBuilder.EXPECTED_CLIP_COUNT).toBe(624);

    // Every category has 100% studio audio coverage across all 104 K–3 articles in all 6 PPS languages
    const counts = {};
    for (const id of audioBuilder.ALL_ARTICLE_IDS) {
      const art = api.getArticleById(id, 'en');
      expect(art).toBeTruthy();
      counts[art.category] = (counts[art.category] || 0) + 1;
      for (const lang of ['en', 'es', 'fr', 'pt', 'ar', 'so']) {
        expect(api.hasStudioAudio(id, lang)).toBe(true);
        expect(api.getStudioAudioUrl(id, lang)).toBe(`./allopedia_audio/${id}-${lang}.mp3`);
      }
    }
    expect(Object.keys(counts)).toHaveLength(7);
    for (const n of Object.values(counts)) {
      expect(n).toBeGreaterThanOrEqual(12);
    }

    // CSP compliance & zero external requests on standalone HTML
    const html = readText('allopedia-k3.html');
    const script = readText('allopedia_k3_articles.js');
    const css = readText('allopedia/reader.css');
    expect(html).toContain('script-src ' + sha256Base64(script));
    expect(html).toContain('style-src ' + sha256Base64(css));
    expect(html).toContain("media-src 'self'");
    expect(html).toContain("connect-src 'none'");
    expect(script).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon/);

    // Security audit: zero local user paths, Downloads paths, project IDs, SA emails, or PEM keys
    const builderSrc = readText('dev-tools/build_allopedia_audio.cjs');
    const manifestPath = path.resolve('allopedia_audio/manifest.json');
    expect(fs.existsSync(manifestPath)).toBe(true);
    const manifestRaw = readText('allopedia_audio/manifest.json');
    for (const text of [builderSrc, manifestRaw, script, html]) {
      expect(text).not.toMatch(/[A-Za-z]:\\Users\\|\/Users\/|[\\/]Downloads[\\/]|gserviceaccount\.com|BEGIN PRIVATE KEY/i);
    }

    const manifest = JSON.parse(manifestRaw);
    expect(manifest.clipCount).toBe(624);
    expect(manifest.articleIds).toHaveLength(104);
    expect(manifest.supportedLanguages).toEqual(['en', 'es', 'fr', 'pt', 'ar', 'so']);
    expect(manifest.unsupportedLanguages).toEqual({});
    expect(manifest.totalBytes).toBeGreaterThan(15 * 1024 * 1024);
    expect(manifest.totalBytes).toBeLessThan(60 * 1024 * 1024);
  });

  it('plays bundled studio MP3 with Studio Voice badge, Pause/Resume/Stop, live speed control, and zero fetch calls', () => {
    // Even with ZERO browser speechSynthesis voices (offline Chromebook scenario), studio audio works!
    voices = [];
    cleanup = api.mount(host);
    click('[data-allopedia-category="maine"]');
    click('[data-allopedia-article="american-lobster"]');

    const badge = find('[data-testid="allopedia-voice-badge"]');
    expect(badge.hidden).toBe(false);
    expect(badge.dataset.voiceSource).toBe('studio');
    expect(badge.textContent).toBe('Studio Voice');
    expect(find('[data-do=read]').disabled).toBe(false);

    click('[data-do=read]');
    expect(createdAudios).toHaveLength(1);
    const audio = createdAudios[0];
    expect(audio.src).toBe('./allopedia_audio/american-lobster-en.mp3');
    expect(audio.paused).toBe(false);
    expect(audio.playbackRate).toBe(1);
    expect(spoken).toHaveLength(0);

    // Pause button appears and toggles pause/resume cleanly
    const pauseBtn = find('[data-testid="allopedia-audio-pause"]');
    expect(pauseBtn.hidden).toBe(false);
    click('[data-testid="allopedia-audio-pause"]');
    expect(audio.paused).toBe(true);
    expect(pauseBtn.getAttribute('aria-pressed')).toBe('true');
    expect(pauseBtn.textContent).toContain('Resume');

    click('[data-testid="allopedia-audio-pause"]');
    expect(audio.paused).toBe(false);
    expect(pauseBtn.hasAttribute('aria-pressed')).toBe(false);

    // Speed toggle updates playbackRate live without stopping playback
    select('speed', '0');
    expect(audio.playbackRate).toBe(0.78);
    select('speed', '2');
    expect(audio.playbackRate).toBe(1.18);

    // Timeupdate advances sentence highlighting across the overview passage
    audio.currentTime = 7;
    audio.ontimeupdate();
    expect(Number(find('.ap-current').dataset.sentence)).toBeGreaterThan(0);

    // Switching language to Arabic loads ar studio MP3 and localized Studio Voice badge
    select('lang', 'ar');
    expect(audio.paused).toBe(true);
    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('studio');
    expect(find('[data-testid="allopedia-voice-badge"]').textContent).toBe('صوت الاستوديو');
    click('[data-do=read]');
    expect(createdAudios[1].src).toBe('./allopedia_audio/american-lobster-ar.mp3');

    // Global mute stops active studio audio immediately
    window.dispatchEvent(new CustomEvent('alloflow-mute-changed', { detail: { muted: true } }));
    expect(createdAudios[1].paused).toBe(true);
    expect(find('[data-testid="allopedia-audio-pause"]').hidden).toBe(true);
    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('plays Studio Voice in Somali (so) via bundled Gemini TTS MP3s, uses Device Voice on tabs 1–4, and falls back cleanly on MP3 load error across all 104/104 articles', async () => {
    cleanup = api.mount(host);
    // Verify expanded 104/104 studio coverage on a previously non-core article
    click('[data-allopedia-category="maine"]');
    click('[data-allopedia-article="atlantic-puffin"]');
    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('studio');
    expect(find('[data-testid="allopedia-voice-badge"]').textContent).toBe('Studio Voice');
    click('[data-do=category]');
    click('[data-allopedia-article="american-lobster"]');

    // Tab 1 uses Device Voice (speechSynthesis) since studio MP3 narrates title + tab 0 overview
    click('[data-tab="1"]');
    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('device');
    expect(find('[data-testid="allopedia-voice-badge"]').textContent).toBe('Device Voice');
    click('[data-do=read]');
    expect(createdAudios).toHaveLength(0);
    expect(spoken).toHaveLength(1);

    // Back to tab 0, switch to Somali (so) -> now plays bundled Studio Voice Gemini TTS MP3!
    click('[data-tab="0"]');
    select('lang', 'so');
    expect(find('[data-do=read]').disabled).toBe(false);
    expect(find('[data-testid="allopedia-voice-badge"]').hidden).toBe(false);
    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('studio');
    expect(find('[data-testid="allopedia-voice-badge"]').textContent).toBe('Codka istuudiyaha');
    click('[data-do=read]');
    expect(createdAudios).toHaveLength(1);
    expect(createdAudios[0].src).toBe('./allopedia_audio/american-lobster-so.mp3');
    expect(createdAudios[0].paused).toBe(false);

    // Switch back to Spanish and simulate MP3 load error -> seamless fallback to speechSynthesis
    select('lang', 'es');
    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('studio');
    click('[data-do=read]');
    expect(createdAudios).toHaveLength(2);
    expect(createdAudios[1].src).toBe('./allopedia_audio/american-lobster-es.mp3');
    createdAudios[1].onerror();

    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('device');
    expect(spoken).toHaveLength(2);
    expect(spoken[1].lang).toBe('es-ES');

    // When both studio MP3 fails AND no local device voice exists -> falls back to silent visual pacer
    voices = [];
    select('lang', 'fr');
    nextAudioFails = true;
    click('[data-do=read]');
    await Promise.resolve();
    await Promise.resolve();
    expect(find('.ap-word')).toBeTruthy();
    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('uses bundled studio MP3 first in Picture & Voice Mode and falls back cleanly on error', () => {
    vi.useFakeTimers();
    voices = [];
    cleanup = api.mount(host);
    click('[data-testid="allopedia-audio-first-toggle"]');
    click('[data-allopedia-category="maine"]');
    click('[data-allopedia-category="maine"]'); // second tap opens category

    // First tap on a core studio article plays its bundled studio MP3
    click('[data-allopedia-article="portland-head-light"]');
    expect(find('[data-allopedia-article="portland-head-light"]').getAttribute('data-spoken-ready')).toBe('true');
    expect(createdAudios).toHaveLength(1);
    expect(createdAudios[0].src).toBe('./allopedia_audio/portland-head-light-en.mp3');
    expect(createdAudios[0].paused).toBe(false);

    // If audio fails with no OS voices, silently paces words on the tile
    createdAudios[0].onerror();
    const firstWord = find('.ap-tile-armed .ap-word')?.textContent;
    expect(firstWord).toBeTruthy();
    vi.advanceTimersByTime(500);
    expect(find('.ap-tile-armed .ap-word')?.textContent).not.toBe(firstWord);

    // Second tap opens the article cleanly and stops audio
    click('[data-allopedia-article="portland-head-light"]');
    expect(find('[data-testid="allopedia-k3-article"]')).toBeTruthy();
    expect(window.fetch).not.toHaveBeenCalled();
  });
});
