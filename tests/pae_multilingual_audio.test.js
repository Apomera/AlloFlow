import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { paeWorker } from './pae_worker_harness.js';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const {
  buildClipCatalog,
  EXPECTED_LANG_COUNT,
  EXPECTED_PHRASE_COUNT,
  EXPECTED_CLIP_COUNT,
  MODEL,
  BITRATE,
} = require(resolve(root, 'dev-tools/build_pae_multilingual_audio.cjs'));

const pageHtml = readFileSync(resolve(root, 'pae-library.html'), 'utf8');
const manifestPath = resolve(root, 'pae_multilingual_audio/manifest.json');
const audioManifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const engManifest = JSON.parse(readFileSync(resolve(root, 'pae_audio/manifest.json'), 'utf8'));

const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);
const sessions = [];

function isValidMp3Buffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length <= 1024) return false;
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3') return true;
  return false;
}

function openPaeWithAudioMock({ url = 'https://alloflow.example/pae-library.html', failAudio = false, voices = [] } = {}) {
  const createdAudios = [];
  const spokenUtterances = [];
  const { window: win } = new JSDOM(pageHtml, {
    url,
    runScripts: 'dangerously',
    beforeParse(w) {
      w.scrollTo = vi.fn();
      w.print = vi.fn();
      w.SpeechSynthesisUtterance = class MockUtterance {
        constructor(text) {
          this.text = text;
          this.voice = null;
          this.lang = '';
          this.rate = 1;
          this.onend = null;
          this.onerror = null;
        }
      };
      w.speechSynthesis = {
        getVoices: () => voices,
        speak: (u) => { spokenUtterances.push(u); },
        cancel: vi.fn(),
        addEventListener: vi.fn(),
      };
      w.Audio = class MockAudio {
        constructor(src = '') {
          this.src = src;
          this.playbackRate = 1;
          this.paused = true;
          this.onerror = null;
          this.onended = null;
          if (src) createdAudios.push(this);
        }
        canPlayType(type) {
          return type === 'audio/mpeg' ? 'probably' : '';
        }
        play() {
          if (failAudio) {
            return Promise.reject(new Error('offline or missing'));
          }
          this.paused = false;
          return Promise.resolve();
        }
        pause() {
          this.paused = true;
        }
        removeAttribute(attr) {
          if (attr === 'src') this.src = '';
        }
      };
    },
  });
  sessions.push(win);
  const $ = (id) => win.document.getElementById(id);
  return { win, $, createdAudios, spokenUtterances };
}

afterEach(() => {
  for (const win of sessions.splice(0)) win.close();
  vi.restoreAllMocks();
});

describe('PAE 12-Language Phrasebook Gemini TTS Audio Bank', () => {
  it('verifies all 720 MP3s across all 12 PAE languages, manifest SHA-256 hashes, sourceHash freshness, and 3-way mirror parity', () => {
    const catalogData = buildClipCatalog();
    expect(catalogData.languages).toHaveLength(EXPECTED_LANG_COUNT);
    expect(catalogData.phraseCount).toBe(EXPECTED_PHRASE_COUNT);
    expect(catalogData.clips).toHaveLength(EXPECTED_CLIP_COUNT);

    expect(audioManifest.provider).toBe('vertex-gemini');
    expect(audioManifest.model).toBe(MODEL);
    expect(audioManifest.audioFormat).toMatchObject({
      codec: 'mp3',
      bitrate: BITRATE,
      channels: 1,
      sampleRateHz: 24000,
    });
    expect(audioManifest.languages).toEqual(catalogData.languages);
    expect(audioManifest.phraseCount).toBe(EXPECTED_PHRASE_COUNT);
    expect(audioManifest.clipCount).toBe(EXPECTED_CLIP_COUNT);
    expect(Object.keys(audioManifest.clips)).toHaveLength(EXPECTED_CLIP_COUNT);

    let totalBytes = 0;
    for (const lang of catalogData.languages) {
      expect(audioManifest.languageStats[lang].clipCount).toBe(EXPECTED_PHRASE_COUNT);
      expect(audioManifest.languageStats[lang].bytes).toBeGreaterThan(60 * 1024);
    }

    for (const clip of catalogData.clips) {
      const mp3Path = resolve(root, 'pae_multilingual_audio', clip.file);
      expect(existsSync(mp3Path), clip.file).toBe(true);
      const buf = readFileSync(mp3Path);
      expect(isValidMp3Buffer(buf), `valid MP3: ${clip.file}`).toBe(true);
      totalBytes += buf.length;

      const entry = audioManifest.clips[clip.clipKey];
      expect(entry, clip.clipKey).toBeDefined();
      expect(entry.file).toBe(clip.file);
      expect(entry.lang).toBe(clip.lang);
      expect(entry.phraseId).toBe(clip.phraseId);
      expect(entry.bytes).toBe(buf.length);
      expect(entry.sha256).toBe(sha256(buf));
      expect(entry.sourceHash).toBe(clip.sourceHash);
    }
    expect(audioManifest.totalBytes).toBe(totalBytes);

    // Mirror parity across all existing desktop mirror roots
    const mirrorRoots = ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']
      .filter((dir) => existsSync(resolve(root, dir)));
    expect(mirrorRoots.length).toBeGreaterThanOrEqual(2);

    const rootManifestBytes = readFileSync(manifestPath);
    for (const dir of mirrorRoots) {
      const mDest = resolve(root, dir, 'pae_multilingual_audio/manifest.json');
      expect(existsSync(mDest), mDest).toBe(true);
      expect(readFileSync(mDest).equals(rootManifestBytes), mDest).toBe(true);

      // Verify first + last phrase of every language in each mirror
      for (const lang of catalogData.languages) {
        for (const id of ['pb-lab-01', 'pb-pol-12']) {
          const src = resolve(root, 'pae_multilingual_audio', lang, `${id}.mp3`);
          const dst = resolve(root, dir, 'pae_multilingual_audio', lang, `${id}.mp3`);
          expect(existsSync(dst), dst).toBe(true);
          expect(readFileSync(dst).equals(readFileSync(src)), dst).toBe(true);
        }
      }
    }
  });

  it('plays on-demand MP3s in English (1.0x & 0.75x) and all 11 home languages with zero eager loading and clean Stop control', () => {
    const { win, $, createdAudios } = openPaeWithAudioMock();
    // Zero eager MP3 requests on page load!
    expect(createdAudios).toHaveLength(0);

    // Click Play English (1.0x) and Slow (0.75x) on first phrase
    const enBtn = $('pb-grid').querySelector('[data-pb-listen-id="pb-lab-01"][data-pb-listen-lang="en"][data-pb-listen-rate="1"]');
    const enSlowBtn = $('pb-grid').querySelector('[data-pb-listen-id="pb-lab-01"][data-pb-listen-lang="en"][data-pb-listen-rate="0.75"]');
    expect(enBtn).not.toBeNull();
    expect(enSlowBtn).not.toBeNull();

    enBtn.click();
    expect(createdAudios).toHaveLength(1);
    expect(createdAudios[0].src).toBe('./pae_multilingual_audio/en/pb-lab-01.mp3');
    expect(createdAudios[0].playbackRate).toBe(1);
    expect($('pb-audio-stop').hidden).toBe(false);

    enSlowBtn.click();
    expect(createdAudios).toHaveLength(2);
    expect(createdAudios[1].src).toBe('./pae_multilingual_audio/en/pb-lab-01.mp3');
    expect(createdAudios[1].playbackRate).toBe(0.75);
    expect(createdAudios[0].paused).toBe(true);

    // Switch across every non-English phrasebook language and verify lazy on-demand playback
    const nonEnLangs = audioManifest.languages.filter((l) => l !== 'en');
    for (const lang of nonEnLangs) {
      const beforeCount = createdAudios.length;
      $('pb-lang-select').value = lang;
      $('pb-lang-select').dispatchEvent(new win.Event('change'));
      // Switching language must NOT eagerly download any audio!
      expect(createdAudios.length, `no eager load on switching to ${lang}`).toBe(beforeCount);

      const firstHome = $('pb-grid').querySelector('.pb-home');
      expect(firstHome.getAttribute('lang')).toBe(lang);
      expect(firstHome.getAttribute('dir')).toBe(lang === 'ar' ? 'rtl' : 'ltr');

      const listenBtn = $('pb-grid').querySelector(`[data-pb-listen-id="pb-lab-01"][data-pb-listen-lang="${lang}"]`);
      expect(listenBtn, `listen button for ${lang}`).not.toBeNull();
      listenBtn.click();

      expect(createdAudios.length, `1 audio created for ${lang}`).toBe(beforeCount + 1);
      expect(createdAudios[createdAudios.length - 1].src).toBe(`./pae_multilingual_audio/${lang}/pb-lab-01.mp3`);
      expect($('pb-audio-stop').hidden).toBe(false);
    }

    // Stop button stops playback and hides itself
    $('pb-audio-stop').click();
    expect(createdAudios[createdAudios.length - 1].paused).toBe(true);
    expect($('pb-audio-stop').hidden).toBe(true);
  });

  it('gracefully falls back to local speechSynthesis or readable status note when MP3 audio fails or is offline', async () => {
    // Case 1: Local voice available -> falls back to speechSynthesis
    const withVoice = openPaeWithAudioMock({
      failAudio: true,
      voices: [
        { lang: 'en-US', localService: true, name: 'Local English' },
        { lang: 'es-US', localService: true, name: 'Local Spanish' },
      ],
    });
    withVoice.$('pb-lang-select').value = 'es';
    withVoice.$('pb-lang-select').dispatchEvent(new withVoice.win.Event('change'));
    const esBtn = withVoice.$('pb-grid').querySelector('[data-pb-listen-id="pb-lab-01"][data-pb-listen-lang="es"]');
    esBtn.click();
    await vi.waitFor(() => expect(withVoice.spokenUtterances).toHaveLength(1));
    expect(withVoice.spokenUtterances[0].lang).toBe('es-US');
    expect(withVoice.spokenUtterances[0].text).toContain('ESOL');

    // Case 2: No local voice installed for Somali -> shows clear non-crashing message in #pb-audio-note
    const noVoice = openPaeWithAudioMock({ failAudio: true, voices: [] });
    noVoice.$('pb-lang-select').value = 'so';
    noVoice.$('pb-lang-select').dispatchEvent(new noVoice.win.Event('change'));
    const soBtn = noVoice.$('pb-grid').querySelector('[data-pb-listen-id="pb-lab-01"][data-pb-listen-lang="so"]');
    soBtn.click();
    await vi.waitFor(() => expect(noVoice.$('pb-audio-note').textContent).toContain('no local voice'));
    expect(noVoice.$('pb-audio-stop').hidden).toBe(true);
  });

  it('saves English and the requested phrase bank with one welcome preview for each other recorded language', async () => {
    const h = paeWorker();
    const msgs = await h.message({ type: 'CACHE_PAE_OFFLINE', homeLang: 'so' });
    expect(msgs.at(-1)).toMatchObject({ type: 'PAE_OFFLINE_READY', lang: 'so', libraryReady: true });
    const phrases = h.requests.filter(url => url.startsWith('pae_multilingual_audio/'));
    for (const lang of ['en', 'so']) expect(phrases.filter(url => url.includes('/' + lang + '/'))).toHaveLength(60);
    const previews = phrases.filter(url => !/\/(?:en|so)\//.test(url));
    expect(previews).toHaveLength(10);
    expect(previews.every(url => url.endsWith('/pb-pol-09.mp3'))).toBe(true);
    h.requests.length = 0;
    h.offline();
    const clip = 'pae_multilingual_audio/so/pb-lab-01.mp3';
    const hit = await h.fetch(clip);
    expect(sha256(Buffer.from(await hit.arrayBuffer()))).toBe(sha256(readFileSync(resolve(root, clip))));
    expect(h.fetch(clip + '?x=1')).toBeUndefined();
    expect(h.requests).toEqual([]);
  });

  it('enforces zero sensitive strings, strict CSP, and SHA-256 integrity across builder, manifest, and built PAE files', () => {
    const forbiddenPatterns = [
      new RegExp(['allo', '518703'].join('-'), 'i'),
      new RegExp(['gserviceaccount', 'com'].join('\\.'), 'i'),
      new RegExp('C:' + '\\\\Users\\\\', 'i'),
      new RegExp(['BEGIN', 'PRIVATE', 'KEY'].join(' ')),
    ];
    const filesToScan = [
      'dev-tools/build_pae_multilingual_audio.cjs',
      'dev-tools/pae-study/study.js',
      'pae-study.html',
      'pae-library.html',
      'pae-offline-sw.js',
      'pae_multilingual_audio/manifest.json',
    ];
    for (const rel of filesToScan) {
      const content = readFileSync(resolve(root, rel), 'utf8');
      for (const re of forbiddenPatterns) {
        expect(re.test(content), `${rel} matched forbidden pattern ${re}`).toBe(false);
      }
    }

    // Strict CSP & zero forbidden APIs preserved in pae-library.html
    expect(pageHtml).toContain("connect-src 'none'");
    expect(pageHtml).toContain("media-src 'self' blob:");
    expect(pageHtml).toContain("worker-src 'self'");
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|\bfetch\(/i.test(pageHtml)).toBe(false);
  });
});
