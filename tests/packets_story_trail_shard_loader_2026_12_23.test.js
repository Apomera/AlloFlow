import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

describe('Story Trail shard loader & R2 dry-run tooling', () => {
  it('loads delta script first and lazily fetches only matching word shards with prototype safety', async () => {
    const html = readFileSync(resolve(ROOT, 'packets-story-trail.html'), 'utf8');
    expect(html).toContain('packets_story_trail_shard_loader.js');
    expect(html).toContain("connect-src 'self'");
    expect(html).not.toContain('src="packets_story_trail_words_1.js"');

    const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
      url: 'https://apomera.github.io/AlloFlow/packets-story-trail.html',
      runScripts: 'dangerously',
    });
    const { window } = dom;
    const validUri = 'data:audio/webm;base64,AAAA';
    const fetchedUrls = [];
    window.fetch = vi.fn(async (url) => {
      fetchedUrls.push(String(url));
      if (String(url).endsWith('word_audio_shards/index.json')) {
        return {
          ok: true,
          text: async () => JSON.stringify({
            words: { ship: 's1', bad: 'evil', words: 'w20', woody: 'w20' },
            shards: { s1: { file: 's-01.json' }, evil: { file: '../secret.json' }, w20: { file: 'w-20.json' } },
          }),
        };
      }
      if (String(url).endsWith('word_audio_shards/s-01.json')) {
        return {
          ok: true,
          text: async () => '{"words":{"ship":"' + validUri + '","__proto__":{"polluted":true}}}',
        };
      }
      if (String(url).endsWith('word_audio_shards/w-20.json')) {
        return { ok: true, text: async () => JSON.stringify({ words: validUri, woody: validUri, woods: validUri }) };
      }
      return { ok: false, text: async () => '' };
    });

    const loaderSrc = readFileSync(resolve(ROOT, 'packets_story_trail_shard_loader.js'), 'utf8');
    window.eval(loaderSrc);
    const bank = { packRevision: '4665a1f94df3e3', words: Object.create(null) };

    // Simulate delta script loading and injecting one clip without network fetch
    const origAppend = window.document.head.appendChild.bind(window.document.head);
    window.document.head.appendChild = (el) => {
      if (el.tagName === 'SCRIPT' && /packets_story_trail_words_delta\.js/.test(el.src)) {
        bank.words.annoy = validUri;
        queueMicrotask(() => el.dispatchEvent(new window.Event('load')));
        return el;
      }
      return origAppend(el);
    };

    const ok = await window.__stLoadWordClips(['annoy', 'ship', 'bad', '__proto__'], bank, window.document, window);
    expect(ok).toBe(false); // 'bad' had unsafe traversal shard path so it must stay rejected
    expect(bank.words.annoy).toBe(validUri);
    expect(bank.words.ship).toBe(validUri);
    expect(bank.words.bad).toBeUndefined();
    expect(({}).polluted).toBeUndefined();
    expect(fetchedUrls).toEqual(['word_audio_shards/index.json', 'word_audio_shards/s-01.json']);
    // The production flat shard also contains a clip keyed by "words".
    expect(await window.__stLoadWordClips(['woody'], bank, window.document, window)).toBe(true);
    expect(bank.words.woody).toBe(validUri);
    expect(bank.words.words).toBeUndefined();
    expect(await window.__stLoadWordClips(['words'], bank, window.document, window)).toBe(true);
    expect(bank.words.words).toBe(validUri);
    expect(bank.words.woods).toBeUndefined();
    expect(fetchedUrls.slice(2)).toEqual(['word_audio_shards/w-20.json']);
  });

  it('keeps sync_media_to_r2.cjs safe by default with valid CORS policy output', () => {
    const mod = require(resolve(ROOT, 'dev-tools/sync_media_to_r2.cjs'));
    expect(mod.encodeObjectKey('word_audio_shards/a b/c.json')).toBe('word_audio_shards/a%20b/c.json');
    const policy = mod.buildCorsPolicy(['https://apomera.github.io']);
    expect(policy.rules[0].allowed.methods).toEqual(['GET', 'HEAD']);
    expect(() => mod.buildCorsPolicy(['http://insecure.example'])).toThrow();
    expect(() => mod.parseArgs(['--concurrency', '99'])).toThrow();
    expect(() => mod.parseArgs(['--prefix', '../escape'])).toThrow();
  });

  it('uses Listen-First on phonics clueWord trials, reveals prompt on Show words or 2 misses, and shows post-answer minimal-pair contrast', () => {
    const engine = require(resolve(ROOT, 'packets_story_trail.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'https://packets.test/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    const ctrl = engine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', title: 'Digraphs', words: ['ship', 'chip', 'chin', 'shin'], seed: 'listen-first-7', story: 'tessa', route: 'brook-crates' },
      defaultUdl: { sound: true },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    const clueBtn = host.querySelector('[data-st-read-clue="1"]');
    const toggleBtn = host.querySelector('[data-st-toggle-prompt="1"]');
    const promptEl = host.querySelector('.st-prompt');
    const listenNote = host.querySelector('[data-st-listen-first="1"]');
    const stepBtns = [...host.querySelectorAll('[data-st-swap-clue-step]')];
    expect(clueBtn).toBeTruthy();
    expect(clueBtn.textContent).toBe('Hear clue');
    expect(toggleBtn).toBeTruthy();
    expect(promptEl.hidden).toBe(true);
    expect(listenNote.textContent).toBe('Listen to the word. Change one sound.');
    expect(stepBtns.map((b) => b.getAttribute('data-st-swap-clue-step'))).toEqual(['start', 'from', 'to']);

    // Verify Hear clue plays structured "Listen to the word [word] / Change [old] / to [new]" and NEVER di_chain_swap
    const makeUri = (tag) => 'data:audio/webm;base64,' + Buffer.from(tag).toString('base64');
    const audioEvents = [];
    const run0 = ctrl.getCurrentRun();
    const t0 = run0.scenes[0].trials[0];
    dom.window.AlloPacketStoryTrailVoices = {
      version: 2,
      words: { [t0.clueWord]: makeUri('word:' + t0.clueWord) },
      phonemes: {
        sh: makeUri('ph:sh'), ch: makeUri('ph:ch'), i: makeUri('ph:i'),
        p: makeUri('ph:p'), n: makeUri('ph:n'), c: makeUri('ph:c'),
        k: makeUri('ph:k'), s: makeUri('ph:s'), h: makeUri('ph:h')
      },
      cues: { di_chain_swap: makeUri('cue:di_chain_swap') }
    };
    dom.window.Audio = function (src) {
      this.src = src;
      this._listeners = {};
      this.pause = () => {};
      this.addEventListener = (ev, fn) => { this._listeners[ev] = fn; };
      this.play = () => {
        audioEvents.push('audio:' + Buffer.from(src.split(',')[1], 'base64').toString('utf8'));
        if (this._listeners.ended) this._listeners.ended();
        return Promise.resolve();
      };
    };
    dom.window.setTimeout = (fn) => { fn(); return 1; };
    dom.window.__stSpeakFallback = (text, _rate, onDone) => {
      audioEvents.push('tts:' + text);
      if (onDone) onDone();
      return true;
    };
    clueBtn.click();
    expect(audioEvents).not.toContain('audio:cue:di_chain_swap');
    expect(audioEvents[0]).toBe('tts:Listen to the word');
    expect(audioEvents[1]).toBe('audio:word:' + t0.clueWord);
    expect(audioEvents[2]).toMatch(/^tts:Change/);
    expect(audioEvents[4]).toBe('tts:to');

    // Verify Hear direction on Vocab Train speaks the actual prompt + definition instead of mismatched di_vocab_context
    const vHost = dom.window.document.createElement('div');
    dom.window.document.body.appendChild(vHost);
    const vSpoken = [];
    const vCtrl = engine.mountStoryTrail(vHost, {
      initialConfig: { subject: 'vocab', stop1: 'train', stop2: 'garden', words: engine.DEFAULT_VOCAB_ENTRIES, seed: 'dir-vocab-1' },
      speakFallback: (text, _rate, onDone) => { vSpoken.push(text); if (onDone) onDone(); return true; }
    });
    vCtrl.startTrail();
    const vDirBtn = vHost.querySelector('[data-st-read-clue="1"]');
    expect(vDirBtn).toBeTruthy();
    vDirBtn.click();
    expect(vSpoken.length).toBe(1);
    expect(vSpoken[0]).toContain(vCtrl.getCurrentRun().scenes[0].trials[0].prompt);
    expect(vSpoken[0]).toContain(vCtrl.getCurrentRun().scenes[0].trials[0].masked);

    // Toggle Show words -> visible, then Hide words -> hidden
    toggleBtn.click();
    expect(promptEl.hidden).toBe(false);
    expect(toggleBtn.textContent).toBe('Hide words');
    toggleBtn.click();
    expect(promptEl.hidden).toBe(true);

    // 2 wrong attempts automatically reveal the written prompt
    const run = ctrl.getCurrentRun();
    const target = run.scenes[0].trials[0].target;
    const wrongBtns = [...host.querySelectorAll('[data-st-choice]')].filter((b) => b.getAttribute('data-st-choice') !== target);
    wrongBtns[0].click();
    expect(promptEl.hidden).toBe(true);
    wrongBtns[1].click();
    expect(promptEl.hidden).toBe(false);

    // Answering correctly shows post-answer minimal-pair contrast + Hear clue -> word button
    const rightBtn = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === target);
    rightBtn.click();
    const pair = host.querySelector('[data-st-post-swap-pair="1"]');
    expect(pair).toBeTruthy();
    expect(pair.querySelector('[data-st-swap-word="from"]')).toBeTruthy();
    expect(pair.querySelector('[data-st-swap-word="to"]')).toBeTruthy();
    expect(pair.querySelector('.st-changed-sound')).toBeTruthy();
    expect(pair.querySelector('button[data-st-swap-tile="1"]')).toBeTruthy();
    expect(host.querySelector('[data-st-play-swap-pair="1"]')).toBeTruthy();
  });

  it('Wave 1 hotfixes: playPhonemeTile args & foil fallback, buildMathStrategyTip strings, Storybook karaoke timeline, practiceRoom onLeave/silence, workshop single-H, roving arrows, and M96/M152 SVG hooks', async () => {
    const engine = require(resolve(ROOT, 'packets_story_trail.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'https://packets.test/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const makeUri = (tag) => 'data:audio/webm;base64,' + Buffer.from(tag).toString('base64');
    const playedTags = [];
    const activeClips = [];

    window.Audio = function (src) {
      this.src = src;
      this.currentTime = 0;
      this.paused = false;
      this._listeners = {};
      this.pause = () => { this.paused = true; };
      this.addEventListener = (ev, fn) => {
        if (!this._listeners[ev]) this._listeners[ev] = [];
        this._listeners[ev].push(fn);
      };
      this.emit = (ev) => { (this._listeners[ev] || []).forEach((fn) => fn()); };
      this.play = () => {
        playedTags.push(Buffer.from(src.split(',')[1], 'base64').toString('utf8'));
        activeClips.push(this);
        return Promise.resolve();
      };
    };

    const orenLine0 = engine.TRAIL_BOOKS.oren[0].lines[0];
    const orenWordCount = (orenLine0.match(/[A-Za-z0-9'-]+/g) || []).length;
    window.AlloPacketStoryTrailVoices = {
      version: 2,
      words: { ship: makeUri('w:ship'), chip: makeUri('w:chip'), chin: makeUri('w:chin'), shin: makeUri('w:shin') },
      letters: { s: makeUri('lt:s'), h: makeUri('lt:h'), i: makeUri('lt:i'), p: makeUri('lt:p'), c: makeUri('lt:c') },
      phonemes: {
        sh: makeUri('ph:sh'), ch: makeUri('ph:ch'), th: makeUri('ph:th'), wh: makeUri('ph:wh'),
        i: makeUri('ph:i'), p: makeUri('ph:p'), n: makeUri('ph:n'), t: makeUri('ph:t'),
        m: makeUri('ph:m'), s: makeUri('ph:s'), b: makeUri('ph:b'), a: makeUri('ph:a'),
        k: makeUri('ph:k'), r: makeUri('ph:r'), f: makeUri('ph:f'), l: makeUri('ph:l')
      },
      books: { [orenLine0]: makeUri('book:oren0') },
      booksAt: { [orenLine0]: Array.from({ length: orenWordCount }, (_, idx) => idx * 350) },
      cues: {}
    };

    // 1a. Bridge Plank Builder sound tiles + foil fallback (arg order: g, btn, wholeWord, tileIdx)
    const host = doc.getElementById('host');
    const ctrl = engine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', title: 'Digraphs', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w1-bridge', stop1: 'bridge', stop2: 'crates' },
      defaultUdl: { sound: true }
    });
    ctrl.startTrail();
    const plankBtns = [...host.querySelectorAll('.st-plank-tile')];
    expect(plankBtns.length).toBeGreaterThanOrEqual(3);
    const plankText = (b) => b.textContent.replace(/^[0-9]+|-/g, '').trim().toLowerCase();
    const trial0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const foilBtn = plankBtns.find((b) => !trial0.word.includes(plankText(b)));
    const targetBtn = plankBtns.find((b) => trial0.word.startsWith(plankText(b)));
    expect(targetBtn).toBeTruthy();
    playedTags.length = 0;
    targetBtn.click();
    expect(playedTags[playedTags.length - 1]).toMatch(/^ph:/);
    expect(targetBtn.classList.contains('st-audio-playing')).toBe(true);
    if (foilBtn) {
      playedTags.length = 0;
      foilBtn.click();
      // Fast taps queue the next sound until the current one ends.
      expect(playedTags).toEqual([]);
      activeClips.at(-1).emit('ended');
      await vi.waitFor(() => expect(playedTags).toHaveLength(1));
      expect(playedTags[playedTags.length - 1]).toMatch(/^ph:/);
      expect(foilBtn.classList.contains('st-audio-playing')).toBe(true);
    }

    // 1b. Word Wall Spell & Build passes wholeWord (plays phoneme, not letter name)
    ctrl.destroy();
    const mHost = doc.createElement('div');
    doc.body.appendChild(mHost);
    const mCtrl = engine.mountStoryTrail(mHost, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'w1-ww' },
      defaultUdl: { sound: true }
    });
    mHost.querySelector('[data-st-action="open-word-wall"]').click();
    mHost.querySelector('[data-st-ww-mode="build"]').click();
    const shTile = [...mHost.querySelectorAll('[data-st-ww-tile]')].find((b) => b.getAttribute('data-st-ww-tile-text') === 'sh');
    expect(shTile).toBeTruthy();
    playedTags.length = 0;
    shTile.click();
    expect(playedTags).toContain('ph:sh');
    mHost.querySelector('[data-st-practice="close"]').click();

    // 2. buildMathStrategyTip string callers: adaptive micro-model, Word Wall Flip & Quiz, and Printable Flashcards
    const mm = engine.buildAdaptiveMicroModelInfo({ word: '8 + 5' }, 'math', '12');
    expect(mm.stepTip).toMatch(/Bridge to 10/i);
    const fcHtml = engine.buildPrintableFlashcardsHtml(['8 + 5'], doc, { subject: 'math' });
    expect(fcHtml).toMatch(/Bridge to 10/i);

    const mathHost = doc.createElement('div');
    doc.body.appendChild(mathHost);
    const mathCtrl = engine.mountStoryTrail(mathHost, {
      initialConfig: { subject: 'math', words: ['8 + 5', '9 + 6'], seed: 'w1-math-ww' }
    });
    mathHost.querySelector('[data-st-action="open-word-wall"]').click();
    mathHost.querySelector('[data-st-ww-flip="1"]').click();
    expect(mathHost.querySelector('.st-flashcard-back').textContent).toMatch(/Bridge to 10/i);
    mathHost.querySelector('[data-st-ww-mode="quiz"]').click();
    const wrongQuizOpt = [...mathHost.querySelectorAll('[data-st-ww-quiz-opt]')].find((b) => b.getAttribute('data-st-ww-quiz-opt') !== '13');
    wrongQuizOpt.click();
    expect(mathHost.querySelector('.st-ww-quiz-feedback').textContent).toMatch(/Bridge to 10/i);
    const rightQuizOpt = [...mathHost.querySelectorAll('[data-st-ww-quiz-opt]')].find((b) => b.getAttribute('data-st-ww-quiz-opt') === '13');
    rightQuizOpt.click();
    expect(mathHost.querySelector('.st-ww-quiz-feedback').textContent).toMatch(/Bridge to 10/i);
    mathHost.querySelector('[data-st-practice="close"]').click();
    mathCtrl.destroy();

    // 3. Storybook playSingleStoryLine karaoke advances on timeupdate (timeline + followWords)
    mHost.querySelector('[data-st-action="bookshelf"]').click();
    mHost.querySelector('[data-st-book="oren"]').click();
    activeClips.length = 0;
    const sentAudioBtn = mHost.querySelector('[data-st-story-line-audio="0"]');
    expect(sentAudioBtn).toBeTruthy();
    sentAudioBtn.click();
    const bookClip = activeClips[activeClips.length - 1];
    expect(bookClip).toBeTruthy();
    const lineWords = [...mHost.querySelectorAll('[data-st-story-line="0"] .st-line-word')];
    expect(lineWords[0].classList.contains('st-line-spoken')).toBe(true);
    bookClip.currentTime = 0.8;
    bookClip.emit('timeupdate');
    expect(lineWords[2].classList.contains('st-line-spoken')).toBe(true);
    expect(lineWords[0].classList.contains('st-line-spoken')).toBe(false);
    mHost.querySelector('[data-st-practice="close"]').click();

    // 4a. practiceRoom.silence() in Sound Story does NOT destroy Word Help or detach W shortcut
    mHost.querySelector('[data-st-action="sound-stories"]').click();
    mHost.querySelector('[data-st-sound-book="pup"]').click();
    const ssDialog = mHost.querySelector('dialog.st-workshop');
    const ssWordHelp = ssDialog.querySelector('[data-st-practice="word-help"]');
    expect(ssWordHelp).toBeTruthy();
    ssWordHelp.click();
    expect(ssWordHelp.getAttribute('aria-pressed')).toBe('true');
    ssDialog.querySelector('[data-st-practice="hear-question"]').click();
    expect(ssWordHelp.getAttribute('aria-pressed')).toBe('true');
    ssDialog.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'w', bubbles: true }));
    expect(ssWordHelp.getAttribute('aria-pressed')).toBe('false');
    ssDialog.querySelector('[data-st-practice="close"]').click();

    // 4b. Listening Room -> Echo -> Whole passage preserves Word Help & Smooth Stars
    mHost.querySelector('[data-st-action="listen-library"]').click();
    const lDialog = mHost.querySelector('dialog.st-workshop');
    lDialog.querySelector('[data-st-practice="listen-echo"]').click();
    lDialog.querySelector('[data-st-practice="echo-passage"]').click();
    const whAfterEcho = lDialog.querySelector('[data-st-practice="word-help"]');
    expect(whAfterEcho).toBeTruthy();
    whAfterEcho.click();
    expect(whAfterEcho.getAttribute('aria-pressed')).toBe('true');
    expect(lDialog.querySelector('[data-st-smooth-stars="1"]')).toBeTruthy();
    lDialog.querySelector('[data-st-practice="close"]').click();

    // 5. Lantern Workshop (openWorkshop) fires Hear word ONCE on single 'h' keypress
    const shelf = mHost.querySelector('[data-st-sound-shelf="1"]');
    shelf.open = true;
    shelf.dispatchEvent(new window.Event('toggle'));
    const shelfSearch = shelf.querySelector('.st-sound-search');
    shelfSearch.value = 'ship';
    shelfSearch.dispatchEvent(new window.Event('input', { bubbles: true }));
    const shipChip = mHost.querySelector('[data-st-study="ship"]');
    expect(shipChip).toBeTruthy();
    shipChip.click();
    const buildOpen = mHost.querySelector('[data-st-build="ship"]');
    expect(buildOpen).toBeTruthy();
    buildOpen.click();
    const wsDialog = mHost.querySelector('dialog.st-workshop');
    playedTags.length = 0;
    wsDialog.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'h', bubbles: true }));
    expect(playedTags.filter((t) => t === 'w:ship')).toHaveLength(1);
    wsDialog.querySelector('[data-st-practice="close"]').click();

    // 6. wireRovingArrowKeys skips buttons inside collapsed <details.st-hud-more> and reaches Keys
    const moreDetails = mHost.querySelector('details.st-hud-more');
    moreDetails.open = false;
    const moreSummary = moreDetails.querySelector('summary.st-toggle-btn');
    const keysBtn = mHost.querySelector('[data-st-action="shortcuts-help"]');
    expect(moreSummary && keysBtn).toBeTruthy();
    moreSummary.focus();
    moreSummary.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(keysBtn);

    // 7. M96 & M152 SVG hooks: 6 rain / 8 snow cottage weather accents + unique porch clipPath IDs
    const rainy = engine.WEATHER_MOODS.find((m) => m.id === 'rainy-window');
    const snowy = engine.WEATHER_MOODS.find((m) => m.id === 'snowy-evening');
    const rainCot = engine.buildCottageSvg(doc, rainy, {}, '', {}, 'parchment');
    const snowCot = engine.buildCottageSvg(doc, snowy, {}, '', {}, 'parchment');
    expect(rainCot.querySelector('[data-st-window-weather="rainy-window"]')).toBeTruthy();
    expect(rainCot.querySelectorAll('[data-st-weather-accent="rain"]')).toHaveLength(6);
    expect(snowCot.querySelector('[data-st-window-weather="snowy-evening"]')).toBeTruthy();
    expect(snowCot.querySelectorAll('[data-st-weather-accent="snow"]')).toHaveLength(8);
    const defsIds = [];
    engine.WEATHER_MOODS.forEach((m) => {
      const pSvg = engine.buildPorchSvg(doc, m, {}, '', {});
      pSvg.querySelectorAll('defs [id]').forEach((el) => defsIds.push(el.id));
    });
    expect(new Set(defsIds).size).toBe(defsIds.length);

    mCtrl.destroy();
  });
});
