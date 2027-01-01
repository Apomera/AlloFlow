import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

function bootEngine(url = 'https://packets.test/packets-story-trail.html') {
  const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
    url,
    runScripts: 'outside-only',
  });
  dom.window.eval(read('packets_story_trail.js'));
  return { dom, window: dom.window, doc: dom.window.document, api: dom.window.AlloPacketStoryTrail };
}

describe('Story Trail Wave 3 Leg A: audio bus, monotonic progression, bilingual retryMath, and a11y', () => {
  it('enforces M15 zero-speechSynthesis invariant and M98 global pace preservation across slow toggles', () => {
    const src = read('packets_story_trail.js');
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(src)).toBe(false);
    expect((src.match(/__stDefaultAudioRate\) \|\| 1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });

  it('cancels prior voice & applies playbackRate in playHeartFastAudioUrl, passes AbortSignal to _kokoroFastTTS.speak, and clears playSwapClue highlights on interruption', async () => {
    const { window, doc, api } = bootEngine();
    const makeUri = (tag) => 'data:audio/webm;base64,' + Buffer.from(tag).toString('base64');
    const createdClips = [];
    window.Audio = function (src) {
      this.src = src;
      this.playbackRate = 1;
      this.preservesPitch = false;
      this.paused = false;
      this._listeners = {};
      this.pause = () => { this.paused = true; };
      this.addEventListener = (ev, fn) => {
        if (!this._listeners[ev]) this._listeners[ev] = [];
        this._listeners[ev].push(fn);
      };
      this.emit = (ev) => { (this._listeners[ev] || []).forEach((fn) => fn()); };
      this.play = () => Promise.resolve();
      createdClips.push(this);
    };

    // 1. AbortController signal passed to _kokoroFastTTS.speak and aborted by stop/new speech
    const signals = [];
    let resolvePending = null;
    window._kokoroFastTTS = {
      speak: (_text, _voice, _rate, opts) => {
        signals.push(opts && opts.signal);
        return new Promise((res) => { resolvePending = res; });
      },
      stop: () => {},
    };

    const host = doc.getElementById('host');
    const ctrl = api.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w3-audio', stop1: 'brook', stop2: 'crates' },
      defaultUdl: { sound: true, readAloud: true, audioRate: 0.75 },
    });

    // Trigger companion greeting -> calls speakWithHeartFast -> _kokoroFastTTS.speak with AbortSignal
    host.querySelector('[data-st-companion-greet="1"]').click();
    expect(signals.length).toBe(1);
    expect(signals[0]).toBeTruthy();
    expect(signals[0].aborted).toBe(false);

    // Starting trail calls stopKokoroVoice -> aborts in-flight TTS signal
    ctrl.startTrail();
    expect(signals[0].aborted).toBe(true);

    // Late resolution after abort must NOT create a playing clip
    const beforeLate = createdClips.length;
    if (resolvePending) resolvePending(makeUri('late-clip'));
    await new Promise((r) => setTimeout(r, 10));
    expect(createdClips.length).toBe(beforeLate);

    // Now test playHeartFastAudioUrl rate + stopping prior clip
    let firstClip = null;
    window._kokoroFastTTS = {
      speak: (_text, _voice, _rate, opts) => {
        signals.push(opts && opts.signal);
        return Promise.resolve(makeUri('hf-audio'));
      },
      stop: () => {},
    };
    window.__stActiveVoice = { paused: false, pause() { this.paused = true; }, __stFinish() {} };
    const priorVoice = window.__stActiveVoice;

    // Trigger Heart Fast via Hear direction or swap clue
    window.AlloPacketStoryTrailVoices = {
      version: 2,
      words: { ship: makeUri('w:ship'), chip: makeUri('w:chip'), chin: makeUri('w:chin'), shin: makeUri('w:shin') },
      phonemes: {
        sh: makeUri('ph:sh'), ch: makeUri('ph:ch'), i: makeUri('ph:i'),
        p: makeUri('ph:p'), n: makeUri('ph:n'), s: makeUri('ph:s'), h: makeUri('ph:h'),
      },
      cues: {},
    };

    // Mock multi-clip phoneme swap interruption: clueBtn + swapStepBtns must clear .st-audio-playing when interrupted
    const clueBtn = host.querySelector('[data-st-read-clue="1"]');
    expect(clueBtn).toBeTruthy();
    clueBtn.click();
    await new Promise((r) => setTimeout(r, 15));
    expect(priorVoice.paused).toBe(true);
    firstClip = createdClips[createdClips.length - 1];
    if (firstClip) {
      expect(firstClip.playbackRate).toBe(0.75);
      expect(firstClip.preservesPitch).toBe(true);
    }

    // Interrupt active swap clue via clicking a choice button (calls stopKokoroVoice)
    const anyChoice = host.querySelector('[data-st-choice]');
    expect(anyChoice).toBeTruthy();
    anyChoice.click();
    expect(clueBtn.classList.contains('st-audio-playing')).toBe(false);
    host.querySelectorAll('[data-st-swap-clue-step]').forEach((sb) => {
      expect(sb.classList.contains('st-audio-playing')).toBe(false);
    });

    ctrl.destroy();
  });

  it('propagates resolveAudioRate across Listening Room, One-Line Reader, and Lantern Workshop', () => {
    const { window, doc, api } = bootEngine();
    const makeUri = (tag) => 'data:audio/webm;base64,' + Buffer.from(tag).toString('base64');
    const createdClips = [];
    window.Audio = function (src) {
      this.src = src;
      this.playbackRate = 1;
      this.preservesPitch = false;
      this.paused = false;
      this.pause = () => { this.paused = true; };
      this.addEventListener = () => {};
      this.play = () => Promise.resolve();
      createdClips.push(this);
    };
    window.AlloPacketStoryTrailVoices = {
      version: 2,
      words: { ship: makeUri('w:ship'), chip: makeUri('w:chip') },
      phonemes: { sh: makeUri('ph:sh'), ch: makeUri('ph:ch'), i: makeUri('ph:i'), p: makeUri('ph:p') },
      listening: { read1: makeUri('l:read1') },
      books: { [api.TRAIL_BOOKS.oren[0].lines[0]]: makeUri('b:oren0') },
      cues: {},
    };

    const host = doc.getElementById('host');
    const ctrl = api.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'w3-rate' },
      defaultUdl: { sound: true, audioRate: 1.15 },
    });

    // Listening Room play() uses 1.15 (not hardcoded 1)
    host.querySelector('[data-st-action="listen-library"]').click();
    const lDialog = host.querySelector('dialog.st-workshop');
    createdClips.length = 0;
    lDialog.querySelector('[data-st-practice="listen-read1"]').click();
    expect(createdClips.length).toBeGreaterThanOrEqual(1);
    expect(createdClips[createdClips.length - 1].playbackRate).toBe(1.15);
    // Toggle Slower on -> 0.8, off -> back to global 1.15
    const listenSlowBtn = lDialog.querySelector('[data-st-practice="listen-slow"]');
    listenSlowBtn.click();
    expect(window.__stActiveVoice.playbackRate).toBe(0.8);
    listenSlowBtn.click();
    expect(window.__stActiveVoice.playbackRate).toBe(1.15);
    lDialog.querySelector('[data-st-practice="close"]').click();

    // Lantern Workshop play() propagates 1.15
    const shelf = host.querySelector('[data-st-sound-shelf="1"]');
    shelf.open = true;
    shelf.dispatchEvent(new window.Event('toggle'));
    const search = shelf.querySelector('.st-sound-search');
    search.value = 'ship';
    search.dispatchEvent(new window.Event('input', { bubbles: true }));
    host.querySelector('[data-st-study="ship"]').click();
    createdClips.length = 0;
    host.querySelector('[data-st-build="ship"]').click();
    expect(createdClips[createdClips.length - 1].playbackRate).toBe(1.15);
    host.querySelector('[data-st-practice="close"]').click();

    ctrl.destroy();
  });

  it('persists permanent unlockedRooms, monotonic lifetime stats across MAX_JOURNAL rollover, and honors preferredItemId in importResultJson', () => {
    const { window, doc, api } = bootEngine();

    // 1. Permanent unlockedRooms survives storing all indoor pieces (empty placed)
    const threeIndoor = api.CRAFT_ITEMS.filter((it) => it.room === 'cottage').slice(0, 3).map((it) => it.id);
    const sixTotal = api.CRAFT_ITEMS.slice(0, 6).map((it) => it.id);
    const porchBackup = api.exportCottageBackup({
      placed: {},
      unlockedIds: threeIndoor,
      unlockedRooms: { porch: true, observatory: false },
      day: 4,
    });
    const porchRestored = api.importCottageBackup(porchBackup);
    expect(porchRestored.ok).toBe(true);
    expect(porchRestored.cottage.unlockedRooms.porch).toBe(true);
    expect(porchRestored.cottage.unlockedRooms.observatory).toBe(false);

    // createStoryRun honors unlockedRooms.porch even if unlockedIds has < 3 indoor items
    const runWithPorch = api.createStoryRun({
      subject: 'phonics',
      words: ['ship', 'chip'],
      seed: 'w3-porch',
      unlockedIds: threeIndoor,
      unlockedRooms: { porch: true, observatory: false },
    });
    expect(runWithPorch.reward).toBeTruthy();

    // 2. Monotonic lifetime stats survive > 20 log rollover & backup/restore
    const oldMastered = ['ship', 'chip', 'chin', 'shin', 'frog', 'lamp', 'star', 'horn', 'boat', 'rain', 'cloud', 'stone'];
    const rolledLog = Array.from({ length: 20 }, (_, i) => ({
      day: 25 - i,
      date: '2026-12-20',
      title: 'Phonics Day ' + (25 - i),
      subject: 'phonics',
      firstTryPct: 100,
      itemName: 'Tea Kettle',
      seed: 's-' + i,
      visitorId: 'oren',
    }));
    const rawMonotonic = {
      placed: {},
      unlockedIds: sixTotal,
      unlockedRooms: { porch: true, observatory: true },
      lifetimeMasteredWords: oldMastered,
      lifetimeSubjects: ['phonics', 'math', 'vocab'],
      lifetimeVisitors: ['oren', 'mina', 'bram', 'tessa'],
      earnedBadgeIds: ['word-collector', 'subject-explorer', 'full-valley-circle', 'porch-builder', 'star-gazer'],
      day: 26,
      log: rolledLog,
    };
    const backed = api.exportCottageBackup(rawMonotonic);
    const imported = api.importCottageBackup(backed);
    expect(imported.ok).toBe(true);
    expect(imported.cottage.unlockedRooms).toEqual({ porch: true, observatory: true });
    expect(imported.cottage.lifetimeMasteredWords).toHaveLength(12);
    expect(imported.cottage.lifetimeSubjects).toEqual(['phonics', 'math', 'vocab']);
    expect(imported.cottage.lifetimeVisitors).toEqual(['oren', 'mina', 'bram', 'tessa']);
    const badges = api.getEarnedStoryBadges(imported.cottage).map((b) => b.id);
    expect(badges).toEqual(expect.arrayContaining(['word-collector', 'subject-explorer', 'full-valley-circle', 'porch-builder', 'star-gazer']));

    // 3. importResultJson honors valid preferredItemId and ignores invalid preferredItemId
    const host = doc.getElementById('host');
    const ctrl = api.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'w3-import' },
    });
    const wantedItem = api.CRAFT_ITEMS[4];
    const resPref = ctrl.importResultJson({
      kind: 'alloflow-take-home-result',
      lessonTitle: 'Reading Haven Souvenir',
      sessionId: 'haven-pref-1',
      preferredItemId: wantedItem.id,
      items: [{ word: 'ship', firstTry: true }],
    });
    expect(resPref.ok).toBe(true);
    expect(resPref.item.id).toBe(wantedItem.id);

    const resBadPref = ctrl.importResultJson({
      kind: 'alloflow-take-home-result',
      lessonTitle: 'Invalid Souvenir Fallback',
      sessionId: 'haven-pref-2',
      preferredItemId: 'nonexistent-item-xyz',
      items: [{ word: 'chip', firstTry: true }],
    });
    expect(resBadPref.ok).toBe(true);
    expect(api.CRAFT_ITEMS.some((it) => it.id === resBadPref.item.id)).toBe(true);
    ctrl.destroy();
  });

  it('uses retryMath on Math retries across all 9 core languages, returns focus after ? modal, and omits redundant aria-pressed on journal/album', () => {
    const { window, doc, api } = bootEngine();
    const coreLangs = ['es', 'fr', 'ar', 'zh', 'vi', 'pt', 'so', 'uk', 'hi'];
    coreLangs.forEach((lg) => {
      const pack = api.HOME_ENCOURAGEMENT[lg];
      expect(pack, lg).toBeTruthy();
      expect(typeof pack.retryMath).toBe('string');
      expect(pack.retryMath.length).toBeGreaterThan(4);
      expect(pack.retryMath).not.toBe(pack.retry);
    });

    const host = doc.getElementById('host');
    const ctrl = api.mountStoryTrail(host, {
      initialConfig: { subject: 'math', words: ['8 + 5', '9 + 6'], seed: 'w3-bi-math', homeLang: 'es' },
    });

    // toggle-journal & toggle-album use aria-expanded without redundant aria-pressed
    const jBtn = host.querySelector('[data-st-action="toggle-journal"]');
    const aBtn = host.querySelector('[data-st-action="toggle-album"]');
    expect(jBtn.getAttribute('aria-expanded')).toBe('false');
    expect(jBtn.getAttribute('aria-pressed')).toBeNull();
    expect(aBtn.getAttribute('aria-expanded')).toBe('false');
    expect(aBtn.getAttribute('aria-pressed')).toBeNull();

    // Pressing '?' from a focused button restores focus to THAT button when closing Keys modal
    jBtn.focus();
    expect(doc.activeElement).toBe(jBtn);
    jBtn.dispatchEvent(new window.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    const keysDlg = host.querySelector('[data-st-shortcuts-dialog="1"]');
    expect(keysDlg).toBeTruthy();
    keysDlg.querySelector('[data-st-practice="close"]').click();
    expect(doc.activeElement).toBe(jBtn);

    // Wrong answer on Math trail renders Spanish retryMath (números), NOT retry (letras)
    ctrl.startTrail();
    const target = ctrl.getCurrentRun().scenes[0].trials[0].target;
    const wrongBtn = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== target);
    wrongBtn.click();
    const biLine = host.querySelector('.st-feedback-bi [data-st-bilingual="es"]');
    expect(biLine).toBeTruthy();
    expect(biLine.textContent).toBe(api.HOME_ENCOURAGEMENT.es.retryMath);

    ctrl.destroy();
  });
});

describe('Story Trail Wave 3 Phase 2: 139 Gemini Aoede static clips, offline bridges, directions, companion pack & vocab parity', () => {
  it('ships all 139 new Gemini Aoede clips across kokoro_bank cues (47), companion pack (74), and examples vocab (39+39)', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const kokoroBank = require(resolve(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const companionPack = require(resolve(ROOT, 'packets_story_trail_companion.js'));

    // 30 original cues + 7 bridges + 10 stop directions = 47
    expect(Object.keys(kokoroBank.cues)).toHaveLength(47);
    const requiredBridges = [
      'st_bridge_listen', 'st_bridge_change', 'st_bridge_change_first',
      'st_bridge_change_last', 'st_bridge_to', 'st_bridge_add_silent_e', 'st_bridge_remove_silent_e',
    ];
    const requiredDirs = [
      'st_dir_missing_letter', 'st_dir_star_spell', 'st_dir_orthography',
      'st_dir_math_rehearsal', 'st_dir_math_missing',
      'st_dir_vocab_word', 'st_dir_vocab_blank', 'st_dir_vocab_apply', 'st_dir_vocab_build', 'st_dir_vocab_context',
    ];
    requiredBridges.concat(requiredDirs).forEach((k) => {
      expect(kokoroBank.cues[k], 'missing cue ' + k).toMatch(audioRe);
      expect(kokoroBank.cueVoices[k]).toBe('Gemini Aoede');
    });

    // 74 companion/weather/visitor tip clips + 32 biome notes + 24 Wave 6 + 38 Wave 7 + 30 Wave 14 = 198 in lazy pack
    expect(Object.keys(companionPack.companion || {})).toHaveLength(198);
    expect(Object.keys(kokoroBank.companion || {})).toHaveLength(198);
    ['quip:pip:0', 'quip:barnaby:7', 'weather:pip:sunny-meadow', 'weather:clover:snowy-evening', 'tip:oren:phonics', 'tip:cora:math'].forEach((k) => {
      expect(kokoroBank.companion[k], 'missing companion clip ' + k).toMatch(audioRe);
    });

    // 39 starter vocab defs + 39 examples
    expect(Object.keys(kokoroBank.vocabDefs || {})).toHaveLength(39);
    expect(Object.keys(kokoroBank.vocabExamples || {})).toHaveLength(39);
    ['predator', 'unhappy', 'microscope', 'unpredictable', 'contradict'].forEach((w) => {
      expect(kokoroBank.vocabDefs[w], 'missing vocabDef ' + w).toMatch(audioRe);
      expect(kokoroBank.vocabExamples[w], 'missing vocabExample ' + w).toMatch(audioRe);
    });
  });

  it('stitches pre-recorded st_bridge_* clips with word shards & phonemes in playSwapClue without speechSynthesis or speakFallback', () => {
    const kokoroBank = require(resolve(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const { window, doc, api } = bootEngine();
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    const clips = [];
    window.Audio = function (src) {
      this.src = src;
      this.playbackRate = 1;
      this.pause = () => {};
      this.addEventListener = (ev, fn) => { if (ev === 'ended') this._end = fn; };
      this.play = () => { played.push(src); return Promise.resolve(); };
      clips.push(this);
    };

    const host = doc.getElementById('host');
    const ctrl = api.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', stop1: 'brook', stop2: 'crates', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w3-bridge-test' },
      offlineStudent: true,
    });
    ctrl.startTrail();
    const tr = ctrl.getCurrentRun().scenes[0].trials[0];
    expect(tr.swapFrom && tr.swapTo).toBeTruthy();

    host.querySelector('[data-st-read-clue="1"]').click();
    // Step 0: st_bridge_listen -> clueWord
    expect(played[0]).toBe(kokoroBank.cues.st_bridge_listen);
    clips[clips.length - 1]._end();
    expect(played[1]).toBe(kokoroBank.words[tr.clueWord]);

    ctrl.destroy();
  });

  it('plays pre-recorded companion quips, weather quips, visitor tips, and subject-accurate st_dir_* cues and subsets standalone HTML cleanly', () => {
    const kokoroBank = require(resolve(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const { window, doc, api } = bootEngine();
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    window.Audio = function (src) {
      this.src = src;
      this.playbackRate = 1;
      this.pause = () => {};
      this.addEventListener = () => {};
      this.play = () => { played.push(src); return Promise.resolve(); };
    };

    const host = doc.getElementById('host');
    const ctrl = api.mountStoryTrail(host, {
      initialConfig: { subject: 'vocab', stop1: 'bridge', stop2: 'meadow', words: api.MORPH_VOCAB_ENTRIES, seed: 'w3-comp-dir' },
      defaultUdl: { sound: true, readAloud: true },
    });

    // Greeting companion plays pre-recorded weather clip first, then quip:pip:0 second
    host.querySelector('[data-st-companion-greet="1"]').click();
    expect(played[played.length - 1]).toMatch(/^data:audio\/mpeg;base64,/);
    const weatherValues = Object.entries(kokoroBank.companion).filter(([k]) => k.startsWith('weather:pip:')).map(([, v]) => v);
    expect(weatherValues).toContain(played[played.length - 1]);

    host.querySelector('[data-st-companion-greet="1"]').click();
    expect(played[played.length - 1]).toBe(kokoroBank.companion['quip:pip:0']);

    // Visitor tip button plays pre-recorded tip:<visitor>:vocab clip
    const visitorId = ctrl.getCurrentRun().visitor.id;
    host.querySelector('[data-st-visitor-greet="1"]').click();
    expect(played[played.length - 1]).toBe(kokoroBank.companion['tip:' + visitorId + ':vocab']);

    // Vocab Bridge (vocab_build) Hear direction plays st_dir_vocab_build
    ctrl.startTrail();
    const dirBtn = host.querySelector('[data-st-read-clue="1"]');
    expect(dirBtn).toBeTruthy();
    dirBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.cues.st_dir_vocab_build);

    // Companions and weather can change offline. Keep every greeting but
    // scope the visitor tip, direction cues and definitions to this lesson.
    const standalone = api.buildStandaloneStoryTrailHtml({ subject: 'vocab', words: 'unhappy, microscope', seed: 'w3-sa-sub' });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    const companionKeys = Object.keys(emb.companion);
    expect(companionKeys).toHaveLength(70);
    const greetings = Object.values(api.COMPANION_LINE_KEYS).filter(k => !k.startsWith('tip:'));
    expect(greetings).toHaveLength(56);
    for (const key of greetings) expect(emb.companion[key], key).toBe(kokoroBank.companion[key]);
    expect(companionKeys.filter(k => k.startsWith('tip:'))).toEqual([expect.stringMatching(/^tip:\w+:vocab$/)]);
    expect(emb.cues.st_dir_vocab_word).toBeTruthy();
    expect(emb.cues.st_bridge_listen).toBeUndefined();
    expect(emb.cues.st_dir_math_missing).toBeUndefined();
    expect(Object.keys(emb.vocabDefs).sort()).toEqual(['microscope', 'unhappy']);
    expect(Object.keys(emb.vocabExamples).sort()).toEqual(['microscope', 'unhappy']);

    ctrl.destroy();
  });
});
