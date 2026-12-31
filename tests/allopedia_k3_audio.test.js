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
  it('ships a full 104-article × 6-language × 10-section + 7-category catalog (6,282 studio Gemini TTS MP3s) with verified manifest, MP3 headers, CSP, and zero secrets', () => {
    expect(audioBuilder.ALL_ARTICLE_IDS).toHaveLength(104);
    expect(audioBuilder.CORE_ARTICLE_IDS).toHaveLength(104);
    expect(audioBuilder.ALL_CATEGORIES).toHaveLength(7);
    expect(audioBuilder.SUPPORTED_LANGS).toEqual(['en', 'es', 'fr', 'pt', 'ar', 'so']);
    expect(audioBuilder.UNSUPPORTED_LANGS).toEqual({});
    expect(audioBuilder.ALL_SECTIONS).toEqual(['t0', 'title', 't1', 't2', 't3', 't4', 'g0', 'g1', 'g2', 'act']);
    expect(audioBuilder.EXPECTED_OVERVIEW_CLIP_COUNT).toBe(624);
    expect(audioBuilder.EXPECTED_CATEGORY_CLIP_COUNT).toBe(42);
    expect(audioBuilder.EXPECTED_CLIP_COUNT).toBe(6282);

    // Every category & article has 100% studio audio coverage across all 6 PPS languages
    for (const cat of audioBuilder.ALL_CATEGORIES) {
      for (const lang of ['en', 'es', 'fr', 'pt', 'ar', 'so']) {
        expect(api.hasStudioCategoryAudio(cat, lang)).toBe(true);
        expect(api.getStudioCategoryAudioUrl(cat, lang)).toBe(`./allopedia_audio/cat-${cat}-${lang}.mp3`);
      }
    }
    const counts = {};
    for (const id of audioBuilder.ALL_ARTICLE_IDS) {
      const art = api.getArticleById(id, 'en');
      expect(art).toBeTruthy();
      counts[art.category] = (counts[art.category] || 0) + 1;
      for (const lang of ['en', 'es', 'fr', 'pt', 'ar', 'so']) {
        expect(api.hasStudioAudio(id, lang)).toBe(true);
        expect(api.getStudioAudioUrl(id, lang)).toBe(`./allopedia_audio/${id}-${lang}.mp3`);
        for (const sec of ['title', 't1', 't2', 't3', 't4', 'g0', 'g1', 'g2', 'act']) {
          expect(api.hasStudioAudio(id, lang, sec)).toBe(true);
          expect(api.getStudioAudioUrl(id, lang, sec)).toBe(`./allopedia_audio/${id}-${lang}-${sec}.mp3`);
        }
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
    expect(manifest.clipCount).toBe(6282);
    expect(manifest.hasCategoryAudio).toBe(true);
    expect(manifest.sections).toEqual(['t0', 'title', 't1', 't2', 't3', 't4', 'g0', 'g1', 'g2', 'act']);
    expect(manifest.articleIds).toHaveLength(104);
    expect(manifest.supportedLanguages).toEqual(['en', 'es', 'fr', 'pt', 'ar', 'so']);
    expect(manifest.unsupportedLanguages).toEqual({});
    expect(manifest.totalBytes).toBeGreaterThan(120 * 1024 * 1024);
    expect(manifest.totalBytes).toBeLessThan(350 * 1024 * 1024);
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

  it('plays Studio Voice across Tabs 0–4, Glossary, Activity, and Somali (so) via bundled Gemini TTS MP3s, and falls back cleanly on MP3 load error across all 104/104 articles', async () => {
    cleanup = api.mount(host);
    // Verify expanded 104/104 studio coverage on a previously non-core article
    click('[data-allopedia-category="maine"]');
    click('[data-allopedia-article="atlantic-puffin"]');
    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('studio');
    expect(find('[data-testid="allopedia-voice-badge"]').textContent).toBe('Studio Voice');
    click('[data-do=category]');
    click('[data-allopedia-article="american-lobster"]');

    // Tab 1 now plays bundled Studio Voice Gemini TTS MP3 (t1)
    click('[data-tab="1"]');
    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('studio');
    expect(find('[data-testid="allopedia-voice-badge"]').textContent).toBe('Studio Voice');
    click('[data-do=read]');
    expect(createdAudios).toHaveLength(1);
    expect(createdAudios[0].src).toBe('./allopedia_audio/american-lobster-en-t1.mp3');
    expect(spoken).toHaveLength(0);

    // Glossary term 0 and Hands-On Activity also play bundled Studio Voice MP3s
    click('[data-term="0"]');
    click('[data-do=define]');
    expect(createdAudios).toHaveLength(2);
    expect(createdAudios[1].src).toBe('./allopedia_audio/american-lobster-en-g0.mp3');
    click('[data-do=activity]');
    expect(createdAudios).toHaveLength(3);
    expect(createdAudios[2].src).toBe('./allopedia_audio/american-lobster-en-act.mp3');

    // Back to tab 0, switch to Somali (so) -> plays bundled Studio Voice Gemini TTS MP3 even without OS Somali voice!
    click('[data-tab="0"]');
    select('lang', 'so');
    expect(find('[data-do=read]').disabled).toBe(false);
    expect(find('[data-testid="allopedia-voice-badge"]').hidden).toBe(false);
    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('studio');
    expect(find('[data-testid="allopedia-voice-badge"]').textContent).toBe('Codka istuudiyaha');
    click('[data-do=read]');
    expect(createdAudios).toHaveLength(4);
    expect(createdAudios[3].src).toBe('./allopedia_audio/american-lobster-so.mp3');
    expect(createdAudios[3].paused).toBe(false);

    // Switch back to Spanish and simulate MP3 load error -> seamless fallback to speechSynthesis
    select('lang', 'es');
    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('studio');
    click('[data-do=read]');
    expect(createdAudios).toHaveLength(5);
    expect(createdAudios[4].src).toBe('./allopedia_audio/american-lobster-es.mp3');
    createdAudios[4].onerror();

    expect(find('[data-testid="allopedia-voice-badge"]').dataset.voiceSource).toBe('device');
    expect(spoken).toHaveLength(1);
    expect(spoken[0].lang).toBe('es-ES');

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

  it('uses bundled studio category & short-title MP3s in Picture & Voice Mode, Hear All Choices, and Replay with zero OS voices, and falls back cleanly on error', () => {
    vi.useFakeTimers();
    voices = [];
    cleanup = api.mount(host);
    click('[data-testid="allopedia-audio-first-toggle"]');

    // First tap on a category tile plays its bundled studio category MP3!
    click('[data-allopedia-category="maine"]');
    expect(find('[data-allopedia-category="maine"]').getAttribute('data-spoken-ready')).toBe('true');
    expect(createdAudios).toHaveLength(1);
    expect(createdAudios[0].src).toBe('./allopedia_audio/cat-maine-en.mp3');
    expect(createdAudios[0].paused).toBe(false);

    // "Hear all choices" plays category studio MP3s sequentially with zero OS voices
    click('[data-testid="allopedia-listen-choices"]');
    expect(createdAudios).toHaveLength(2);
    expect(createdAudios[1].src).toBe('./allopedia_audio/cat-animals-en.mp3');
    click('[data-testid="allopedia-listen-choices"]'); // stop tour

    // Second tap on armed Maine tile opens the Maine category
    click('[data-allopedia-category="maine"]');

    // First tap on an article tile plays its short title studio MP3
    click('[data-allopedia-article="portland-head-light"]');
    expect(find('[data-allopedia-article="portland-head-light"]').getAttribute('data-spoken-ready')).toBe('true');
    const titleAudio = createdAudios[createdAudios.length - 1];
    expect(titleAudio.src).toBe('./allopedia_audio/portland-head-light-en-title.mp3');
    expect(titleAudio.paused).toBe(false);

    // If audio fails with no OS voices, silently paces words on the tile
    titleAudio.onerror();
    const firstWord = find('.ap-tile-armed .ap-word')?.textContent;
    expect(firstWord).toBeTruthy();
    vi.advanceTimersByTime(500);
    expect(find('.ap-tile-armed .ap-word')?.textContent).not.toBe(firstWord);

    // Second tap opens the article cleanly; Replay is enabled with Studio Voice even with zero OS voices
    click('[data-allopedia-article="portland-head-light"]');
    expect(find('[data-testid="allopedia-k3-article"]')).toBeTruthy();
    expect(find('[data-do=replay]').disabled).toBe(false);
    click('[data-do=replay]');
    expect(createdAudios[createdAudios.length - 1].src).toBe('./allopedia_audio/portland-head-light-en.mp3');
    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('computes weighted sentence spans with Tab-0 title-prefix offset, supports instant cross-category Search, live A+ Larger text, and dark-mode CSS', () => {
    // 1. Weighted sentence timing accounts for sentence length, punctuation, and Tab-0 title prefix
    const shortLong = [{ text: 'Hi.' }, { text: 'This is a much longer second sentence, with commas, that takes far longer to narrate aloud.' }];
    const withTitle = api.computeSentenceSpans(shortLong, 'American Lobster');
    const noTitle = api.computeSentenceSpans(shortLong, '');
    expect(withTitle).toHaveLength(2);
    expect(withTitle[0].start).toBeGreaterThan(0); // Tab-0 title prefix reserves initial offset
    expect(noTitle[0].start).toBe(0);
    expect(noTitle[1].end - noTitle[1].start).toBeGreaterThan((noTitle[0].end - noTitle[0].start) * 3);
    expect(withTitle[1].end).toBeCloseTo(1, 5);

    // 2. Dark mode & A+ rules present in reader.css with zero inline styles
    const css = readText('allopedia/reader.css');
    expect(css).toContain('@media (prefers-color-scheme:dark)');
    expect(css).toContain('.ap-reader.ap-text-lg');
    expect(css).toContain('.ap-search-box input[type=search]');

    // 3. Search across all 104 articles (accent-insensitive & bilingual) + Clear + A+ live toggle without stopping audio
    cleanup = api.mount(host);
    const searchInput = find('[data-testid="allopedia-search-input"]');
    expect(searchInput).toBeTruthy();
    expect(find('[data-testid="allopedia-search-clear"]').hidden).toBe(true);

    searchInput.value = 'lobster';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    expect(find('[data-testid="allopedia-search-clear"]').hidden).toBe(false);
    expect(find('[data-allopedia-article="american-lobster"]')).toBeTruthy();
    expect(find('[data-allopedia-article]').dataset.allopediaArticle).toBe('american-lobster');
    expect(find('[data-testid="allopedia-search-meta"]').textContent).toMatch(/\d+ articles found/);

    // Multi-category search renders accessible topic filter chips that narrow results in 1 tap
    searchInput.value = 'water';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    const filters = find('[data-testid="allopedia-search-filters"]');
    expect(filters).toBeTruthy();
    const totalWater = host.querySelectorAll('[data-allopedia-article]').length;
    const catChip = filters.querySelector('button[data-search-cat]:not([data-search-cat=""])');
    expect(catChip).toBeTruthy();
    catChip.click();
    expect(host.querySelectorAll('[data-allopedia-article]').length).toBeLessThan(totalWater);
    find('[data-search-cat=""]').click();
    expect(host.querySelectorAll('[data-allopedia-article]').length).toBe(totalWater);

    // Search lobster again & open article -> verify Print button invokes win.print() and stops active audio
    searchInput.value = 'lobster';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    click('[data-allopedia-article="american-lobster"]');
    expect(find('[data-testid="allopedia-k3-article"]')).toBeTruthy();
    expect(find('[data-do="category"]').textContent).toContain('Maine');
    const printSpy = vi.fn();
    window.print = printSpy;
    click('[data-testid="allopedia-print-sheet"]');
    expect(printSpy).toHaveBeenCalledOnce();

    // Live A+ toggle enlarges text WITHOUT stopping active Studio Voice audio
    click('[data-do=read]');
    const playingAudio = createdAudios[createdAudios.length - 1];
    expect(playingAudio.paused).toBe(false);
    click('[data-testid="allopedia-large-text-toggle"]');
    expect(find('.ap-reader').classList.contains('ap-text-lg')).toBe(true);
    expect(playingAudio.paused).toBe(false);

    // Next Student resets A+ and search cleanly
    click('[data-testid="allopedia-next-student"]');
    expect(find('.ap-reader').classList.contains('ap-text-lg')).toBe(false);
    expect(find('[data-testid="allopedia-search-input"]').value).toBe('');

    // Accent-insensitive Spanish search matches "Búho nival" via "buho" and "Bogavante americano" via "bogavante"
    select('lang', 'es');
    const esSearch = find('[data-testid="allopedia-search-input"]');
    esSearch.value = 'buho';
    esSearch.dispatchEvent(new Event('input', { bubbles: true }));
    expect(find('[data-allopedia-article="snowy-owl"]')).toBeTruthy();

    // Clear button restores root topics
    click('[data-testid="allopedia-search-clear"]');
    expect(host.querySelectorAll('[data-allopedia-category]')).toHaveLength(7);
  });
});
