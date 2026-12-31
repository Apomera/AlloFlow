import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 15 — Leg 1 (Sound-Swap Slot Spotlight & 51 Morpheme Audio Lines Contract)', () => {
  it('toggles Sound-Swap Slot Spotlight on Brook sound-swap trials with zero answer leak', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w15-swap-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    const cur0 = ctrl.getCurrentRun().scenes[0].trials[0];
    expect(cur0.swapFrom && cur0.swapTo).toBeTruthy();

    const cmpBtn = host.querySelector('.st-swap-compare-btn[data-st-swap-compare="1"]');
    const cmpNote = host.querySelector('.st-swap-compare-note[data-st-swap-compare-note="1"]');
    expect(cmpBtn).toBeTruthy();
    expect(cmpNote).toBeTruthy();
    expect(cmpBtn.getAttribute('aria-pressed')).toBe('false');
    expect(cmpNote.hidden).toBe(true);

    // Toggle ON -> spotlights changing slot tile & shows conceptual contrast without leaking answer word
    cmpBtn.click();
    expect(cmpBtn.getAttribute('aria-pressed')).toBe('true');
    expect(cmpNote.hidden).toBe(false);
    expect(cmpNote.textContent).toMatch(/^Sound slot \d+ changes: \/.+\/ \u2192 \/.+\/$/);
    expect(cmpNote.textContent.toLowerCase()).not.toContain(cur0.word.toLowerCase());
    expect(host.querySelector('[data-st-swap-slot-focus="1"]')).toBeTruthy();

    // Toggle OFF -> clears spotlight & hides note
    cmpBtn.click();
    expect(cmpBtn.getAttribute('aria-pressed')).toBe('false');
    expect(cmpNote.hidden).toBe(true);
    expect(host.querySelector('[data-st-swap-slot-focus="1"]')).toBeNull();
  });

  it('exports all 51 MORPHEME_AUDIO_LINES with clean hyphen-free TTS phrasing, getMorphemeAudioKey, and audio-key hook', () => {
    const glosses = trailEngine.MORPHEME_GLOSSES;
    const audioMap = trailEngine.MORPHEME_AUDIO_LINES;
    expect(audioMap && typeof audioMap === 'object').toBe(true);
    const glossKeys = Object.keys(glosses);
    const audioKeys = Object.keys(audioMap);
    expect(audioKeys.length).toBe(glossKeys.length);
    expect(audioKeys.length).toBe(51);

    glossKeys.forEach((part) => {
      const k = `morph:${part}`;
      const spoken = audioMap[k];
      expect(typeof spoken).toBe('string');
      expect(spoken.length).toBeGreaterThan(12);
      expect(/[.!?]$/.test(spoken)).toBe(true);
      expect(spoken).not.toContain('..');
      // Never leave awkward leading/trailing hyphens for TTS to read as "minus"
      expect(spoken).not.toMatch(/(?:^|\s)-|-(?:\s|$)/);
      if (part.endsWith('-')) expect(spoken.startsWith('Prefix ')).toBe(true);
      if (part.startsWith('-')) expect(spoken.startsWith('Suffix ')).toBe(true);
      expect(trailEngine.getMorphemeAudioKey(part)).toBe(k);
    });

    expect(audioMap['morph:un-']).toBe('Prefix un means not or the opposite.');
    expect(audioMap['morph:-ful']).toBe('Suffix ful means full of.');
    expect(audioMap['morph:port']).toBe('Port is a root meaning to carry.');
    expect(trailEngine.getMorphemeAudioKey('-FUL')).toBe('morph:-ful');
    expect(trailEngine.getMorphemeAudioKey('unknown_part_xyz')).toBe('');
    expect(trailEngine.getMorphemeAudioKey('__proto__')).toBe('');

    // Verify buildInteractiveMorphPartsEl sets data-st-morph-audio-key and calls appendHearBtn hook
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = dom.window.document;
    const hookCalls = [];
    const el = trailEngine.buildInteractiveMorphPartsEl(doc, ['un-', 'happy'], {
      appendHearBtn: (meaningEl, part, audioKey, glossTxt) => {
        hookCalls.push({ part, audioKey, glossTxt });
      },
    });
    const chip0 = el.querySelector('[data-st-morph-part="un-"]');
    const meaning = el.querySelector('[data-st-morph-meaning="1"]');
    chip0.click();
    expect(meaning.getAttribute('data-st-morph-audio-key')).toBe('morph:un-');
    expect(hookCalls.length).toBe(1);
    expect(hookCalls[0].audioKey).toBe('morph:un-');

    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 15 — Leg 2 (Display & Pace Test Voice & Pace Button & Valley Weather Picker)', () => {
  it('exports VALLEY_WEATHER_CHOICES & getEffectiveValleyWeather and validates/persists/exports cottage.weatherPref', () => {
    expect(Array.isArray(trailEngine.VALLEY_WEATHER_CHOICES)).toBe(true);
    expect(trailEngine.VALLEY_WEATHER_CHOICES.map((w) => w.id)).toEqual([
      'auto',
      'sunny',
      'rainy',
      'snowy',
      'starry',
    ]);

    const fallbackMood = trailEngine.WEATHER_MOODS[2]; // misty-morning
    expect(trailEngine.getEffectiveValleyWeather({}, fallbackMood).id).toBe(fallbackMood.id);
    expect(trailEngine.getEffectiveValleyWeather({ weatherPref: 'auto' }, fallbackMood).id).toBe(fallbackMood.id);
    expect(trailEngine.getEffectiveValleyWeather({ weatherPref: 'rainy' }, fallbackMood)).toMatchObject({
      id: 'rainy',
      label: 'Cozy Rain',
      moodId: 'rainy-window',
    });
    expect(trailEngine.getEffectiveValleyWeather({ weatherPref: 'starry' }, fallbackMood)).toMatchObject({
      id: 'starry',
      label: 'Starry Dusk',
      moodId: 'golden-hour',
    });
    // Legacy WEATHER_MOODS IDs remain supported
    expect(trailEngine.getEffectiveValleyWeather({ weatherPref: 'snowy-evening' }, fallbackMood).id).toBe('snowy-evening');

    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });

    // 'auto' omitted from saved & exported payloads
    expect(trailEngine.saveCottageState(dom.window, { day: 2, weatherPref: 'auto' })).toBe(true);
    const rawAuto = JSON.parse(dom.window.localStorage.getItem(trailEngine.STORE_KEY));
    expect('weatherPref' in rawAuto).toBe(false);
    expect('weatherPref' in trailEngine.exportCottageBackup({ day: 2 }).cottage).toBe(false);

    // Invalid value normalized safely back to 'auto'
    expect(trailEngine.saveCottageState(dom.window, { day: 2, weatherPref: '__proto__' })).toBe(true);
    expect(trailEngine.loadCottageState(dom.window).weatherPref).toBe('auto');

    // Valid Wave 15 weatherPref persists across save/load and backup export/import
    expect(trailEngine.saveCottageState(dom.window, { day: 3, weatherPref: 'snowy' })).toBe(true);
    const loaded = trailEngine.loadCottageState(dom.window);
    expect(loaded.weatherPref).toBe('snowy');

    const exported = trailEngine.exportCottageBackup(loaded);
    expect(exported.cottage.weatherPref).toBe('snowy');
    const imported = trailEngine.importCottageBackup(JSON.stringify(exported));
    expect(imported.ok).toBe(true);
    expect(imported.cottage.weatherPref).toBe('snowy');
  });

  it('plays Aoede sample at active audioRate via Test voice & pace and toggles live Valley Weather Picker chips', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;

    // Seed pre-recorded Aoede companion clip & capture Audio playback rates
    const played = [];
    const sampleUri = 'data:audio/mpeg;base64,SUQzAwAAAAAA';
    win.AlloPacketStoryTrailVoices = {
      words: {},
      letters: {},
      phonemes: {},
      cues: { fb_nice: sampleUri },
      companion: { 'greet:pip:0': sampleUri },
    };
    win.Audio = class MockAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
        this.paused = false;
      }
      play() {
        played.push({ src: this.src, rate: this.playbackRate });
        if (typeof this.onended === 'function') this.onended();
        return Promise.resolve();
      }
      pause() { this.paused = true; }
    };

    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w15-hud-live' },
    });

    // Test voice & pace button inside Display & pace popover
    const testBtn = host.querySelector('.st-voice-test-btn[data-st-voice-test="1"]');
    const testStatus = host.querySelector('.st-voice-test-status[data-st-voice-test-status="1"]');
    expect(testBtn).toBeTruthy();
    expect(testStatus).toBeTruthy();

    testBtn.click();
    expect(testStatus.textContent).toBe('Playing sample at 1.0\u00d7 pace');
    expect(played[0]).toEqual({ src: sampleUri, rate: 1 });

    // Switch pace to 0.75x and test again
    host.querySelector('[data-st-rate="0.75"]').click();
    testBtn.click();
    expect(testStatus.textContent).toBe('Playing sample at 0.75\u00d7 pace');
    expect(played[1]).toEqual({ src: sampleUri, rate: 0.75 });

    // Valley Weather Picker chips update live weather pill & persist weatherPref
    const weatherStrip = host.querySelector('.st-weather-strip[data-st-weather-strip="1"]');
    expect(weatherStrip).toBeTruthy();
    const chips = [...weatherStrip.querySelectorAll('.st-weather-chip[data-st-weather-pref]')];
    expect(chips.length).toBe(5);
    expect(weatherStrip.querySelector('[data-st-weather-pref="auto"]').getAttribute('aria-pressed')).toBe('true');

    weatherStrip.querySelector('[data-st-weather-pref="rainy"]').click();
    expect(host.querySelector('[data-st-weather-pref="rainy"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-st-weather-pill="1"]').textContent).toBe('Cozy Rain');
    expect(trailEngine.loadCottageState(win).weatherPref).toBe('rainy');

    // Switching back to 'auto' clears explicit weatherPref from saved storage
    host.querySelector('[data-st-weather-pref="auto"]').click();
    expect(host.querySelector('[data-st-weather-pref="auto"]').getAttribute('aria-pressed')).toBe('true');
    const savedRaw = JSON.parse(win.localStorage.getItem(trailEngine.STORE_KEY));
    expect('weatherPref' in savedRaw).toBe(false);

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 15 — Phase 2 (51 Gemini Aoede Morpheme Clips in glossary.js, Hear part Button & Standalone Subsetting)', () => {
  it('merges all 51 morph:* Aoede clips into packets_story_trail_glossary.js (< 8 MiB) matching MORPHEME_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_glossary.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const glossaryPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.MORPHEME_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(51);

    expectedKeys.forEach((k) => {
      expect(glossaryPack.glossary[k], 'missing glossary pack clip ' + k).toMatch(audioRe);
      expect(kokoroBank.glossary[k], 'missing kokoroBank glossary clip ' + k).toMatch(audioRe);
    });
    // Preserves all 195 gl:* + 51 morph:* + 35 extended mouth:* + 18 syltype/fam:* clips = 299 total
    expect(Object.keys(glossaryPack.glossary || {})).toHaveLength(299);
  });

  it('renders Hear part button inside buildInteractiveMorphPartsEl, plays pre-recorded morph:* Aoede audio, subsets ONLY active morph:* clips in standalone HTML, and syncs Wave 15 CSS', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const played = [];
    window.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
        this.currentTime = 0;
      }
      play() {
        played.push({ src: this.src, rate: this.playbackRate });
        if (typeof this.onended === 'function') this.onended();
        return Promise.resolve();
      }
      pause() {}
    };
    window.AlloPacketStoryTrailVoices = kokoroBank;

    // 1. Direct buildInteractiveMorphPartsEl renders Hear part button & plays morph:un- clip
    const mpEl = trailEngine.buildInteractiveMorphPartsEl(doc, ['un-', 'happy']);
    doc.body.appendChild(mpEl);
    const chipUn = mpEl.querySelector('[data-st-morph-part="un-"]');
    expect(chipUn).toBeTruthy();
    chipUn.click();
    const hearPartBtn = mpEl.querySelector('.st-morph-hear-btn[data-st-read-morph="1"]');
    expect(hearPartBtn).toBeTruthy();
    expect(hearPartBtn.getAttribute('data-st-morph-audio-key')).toBe('morph:un-');
    played.length = 0;
    hearPartBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.glossary['morph:un-']);

    // 2. Standalone offline HTML subsets ONLY active morph:* clips for lesson words, zero speechSynthesis, and syncs Wave 15 CSS
    const standalone = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'vocab',
      words: 'unhappy, renewable, careful, transportation',
      seed: 'w15-sa-morph',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    expect(standalone).toContain('.st-morph-hear-btn');
    expect(standalone).toContain('.st-swap-compare-btn');
    expect(standalone).toContain('.st-voice-test-btn');
    expect(standalone).toContain('.st-weather-strip');

    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    expect(emb.glossary).toBeTruthy();
    expect(emb.glossary['morph:un-']).toBe(kokoroBank.glossary['morph:un-']);
    expect(emb.glossary['morph:re-']).toBe(kokoroBank.glossary['morph:re-']);
    expect(emb.glossary['morph:-ful']).toBe(kokoroBank.glossary['morph:-ful']);
    expect(emb.glossary['morph:port']).toBe(kokoroBank.glossary['morph:port']);
    const embMorphKeys = Object.keys(emb.glossary).filter((k) => k.startsWith('morph:'));
    expect(embMorphKeys.length).toBeGreaterThanOrEqual(4);
    expect(embMorphKeys.length).toBeLessThan(20);
  });
});
