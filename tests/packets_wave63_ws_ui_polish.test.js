// @vitest-environment jsdom
// Wave 63: Full Word Sounds UI Optimization across Shell + All 19 Adapters + symbol_runner.js P0 Fixes.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');

delete window.AlloWordSoundsTakeHome;
new Function(read('word_sounds_take_home_loader.js'))();
const TH = window.AlloWordSoundsTakeHome;
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { core, loader } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const verifyCore = require('../packets_verify_core.js');
const manip = require('../packet_manipulative_builder.js');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wav = (tag) => {
  const b = Buffer.alloc(64);
  b.write('RIFF');
  b.write('WAVE', 8);
  b.write(String(tag).slice(0, 12), 44);
  return 'data:audio/wav;base64,' + b.toString('base64');
};
const pngTiny = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

function mountAdapter(adapter, item, opts = {}) {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'https://packet.test/' });
  opened.push(dom.window);
  const doc = dom.window.document;
  const root = doc.getElementById('root');
  let done = false;
  let attempts = 0;
  let keyHandler = null;
  const played = [];
  const supports = [];
  const announced = [];
  const answers = [];
  const L = Object.assign({
    hear_question: 'Hear the question',
    hear_word: 'Hear the word',
    sound_n: 'Sound {n}',
    listen_sound: 'Listen to sound {n}',
    choose_sound: 'Choose sound {n}',
    choose_label: 'Choose {sound}',
    ordinals: ['first', 'second', 'third'],
  }, adapter.labels || {});
  const el = (tag, attrs, children) => {
    const node = doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'text') node.textContent = v;
        else if (k === 'hidden') node.hidden = !!v;
        else if (k === 'on') {
          for (const [ev, fn] of Object.entries(v)) node.addEventListener(ev, fn);
        } else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    if (Array.isArray(children)) {
      for (const ch of children) {
        if (ch == null) continue;
        node.appendChild(typeof ch === 'string' ? doc.createTextNode(ch) : ch);
      }
    }
    return node;
  };
  const fmt = (tpl, vars) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? String(vars[k]) : ''));
  const ctx = {
    root,
    el,
    fmt,
    L,
    showLetters: opts.showLetters !== false,
    check: !!opts.check,
    noFocus: opts.noFocus === true,
    isDone: () => done,
    attempts: () => attempts,
    matches: (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase(),
    ordinal: (i) => ['first', 'second', 'third'][i] || String(i + 1),
    support: (name) => supports.push(name),
    announce: (text) => announced.push(text),
    image: (id) => (opts.images && opts.images[id]) || pngTiny,
    play: (id, rate) => { played.push({ id, rate }); return Promise.resolve(true); },
    playAll: (ids) => { (ids || []).forEach((id) => played.push({ id })); return Promise.resolve(true); },
    stop: () => {},
    keys: (fn) => { keyHandler = fn; },
    practice: () => { done = true; },
    answer: (resp, right, meta) => {
      attempts += 1;
      answers.push({ resp, right, meta });
      if (right) {
        done = true;
        if (handle && typeof handle.reveal === 'function') handle.reveal(true);
        return 'correct';
      }
      if (attempts >= (opts.maxAttempts || 2) || opts.check) {
        done = true;
        if (handle && typeof handle.reveal === 'function') handle.reveal(false);
        return 'missed';
      }
      return 'retry';
    },
  };
  const handle = adapter.render(item, ctx) || {};
  return {
    dom,
    doc,
    win: dom.window,
    root,
    ctx,
    handle,
    played,
    supports,
    announced,
    answers,
    pressKey: (k) => (keyHandler ? keyHandler(k) : false),
  };
}

function bootPacket(html, { holdAudio = false, trackIntervals = false } = {}) {
  const playCalls = [];
  const audioInstances = [];
  const intervals = new Map();
  let nextIid = 1;
  const dom = new JSDOM(html, {
    url: 'https://packet.test/wave63.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      if (trackIntervals) {
        w.setInterval = (fn, ms) => { const id = nextIid++; intervals.set(id, { fn, ms }); return id; };
        w.clearInterval = (id) => { intervals.delete(id); };
      }
      w.Audio = class {
        constructor() {
          this.playbackRate = 1;
          this.defaultPlaybackRate = 1;
          this.paused = true;
          audioInstances.push(this);
        }
        play() {
          this.paused = false;
          playCalls.push({ src: this.src, playbackRate: this.playbackRate });
          if (!holdAudio) {
            setTimeout(() => { this.paused = true; if (this.onended) this.onended(); }, 4);
          }
          return Promise.resolve();
        }
        pause() { this.paused = true; }
      };
    },
  });
  opened.push(dom.window);
  const w = dom.window;
  const d = w.document;
  const start = (name = 'Wave63Student') => {
    const inp = d.getElementById('learner-name');
    if (inp) inp.value = name;
    const btn = d.querySelector('#app button.primary');
    if (btn) btn.click();
  };
  const fireInterval = (ms) => {
    for (const [, entry] of [...intervals.entries()]) {
      if (ms == null || entry.ms === ms) entry.fn();
    }
  };
  return { w, d, start, playCalls, audioInstances, fireInterval };
}

describe('1. Shared Player Shell & CSS optimizations', () => {
  it.each(['segmentation', 'mapping', 'word_scramble'])('keeps the %s controls with the sound board in an exported lesson', (activity) => {
    const parts = ['k', 'a', 't'];
    const row = {
      word: 'cat', targetWord: 'cat', phonemes: parts, phonemeCount: parts.length,
      _ttsAssets: { cat: wav('cat') },
      activityItems: {
        segmentation: { chips: ['m', 't', 'k', 'a'].map(phoneme => ({ phoneme })) },
        mapping: { graphemes: ['c', 'a', 't'] },
      },
    };
    const made = loader.lessonFromPack([row], { core, banks: BANKS, activities: [activity], title: 'Sound practice', fewerWords: true });
    const html = loader.buildHtml(made.lesson, { core });
    const t = bootPacket(html, { holdAudio: true });
    expect(t.d.querySelector('[data-sound-board]')).toBeNull();
    if (activity === 'segmentation') {
      t.d.querySelector('[data-tools-open]').click();
      const quiet = t.d.querySelector('[data-tool-sr-quiet]');
      quiet.click();
      expect(quiet.getAttribute('aria-pressed')).toBe('true');
    }
    t.start();
    t.d.querySelector('[data-name-prompt-skip]')?.click();
    const board = t.d.querySelector('[data-question-card] > [data-sound-board]');
    expect(board).toBeTruthy();
    expect(t.d.querySelector('[data-question] #app > h2 + .lt-bar [data-tools-open]')).toBeTruthy();
    expect(t.d.querySelector('[data-progress-host]')).toBeTruthy();
    const tray = board.querySelector('[data-seg-tray],[data-map-tray],[data-ws-tray]');
    expect(tray.querySelectorAll('button').length).toBeGreaterThanOrEqual(3);
    expect(board.querySelector('.letters').compareDocumentPosition(tray) & t.w.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(t.w.getComputedStyle(tray).justifyContent).toBe('center');
    const hear = board.querySelector('[data-hear-row]');
    if (activity === 'segmentation') {
      expect(hear.querySelector('[data-hear-all]')).toBeTruthy();
      expect(t.playCalls).toHaveLength(0);
      tray.querySelector('[data-seg-tile]').click();
      expect(t.playCalls).toHaveLength(1);
      expect(tray.querySelector('[data-seg-tile]').getAttribute('aria-pressed')).toBe('true');
    }
    if (hear) expect(t.w.getComputedStyle(hear).justifyContent).toBe('center');
    const next = t.d.querySelector('[data-next]');
    expect(next.hidden).toBe(true);
    expect(t.w.getComputedStyle(next).display).toBe('none');
  });

  it.each([
    ['missing_letter', { letters: ['c', '', 't'], hiddenIndex: 1, options: ['o', 'a', 'u'], target: 'a' }, true],
    ['syllable_counting', { count: 1, target: '1' }, true],
    ['read_sentence', { before: 'I see a ', after: '.', answer: 'cat', target: 'cat', options: ['hat', 'cat', 'cup'] }, false],
  ])('aligns controls to the task without changing reading order in %s', (activity, item, short) => {
    const row = { word: 'cat', targetWord: 'cat', _ttsAssets: { cat: wav('cat') }, activityItems: { spelling_bee: {} } };
    const { lesson } = loader.lessonFromPack([row], { core, banks: BANKS, activities: ['spelling_bee'], title: 'One word' });
    const source = lesson.blocks[0].items[0];
    const current = { word: 'cat', id: activity + '-0', wordAudio: source.wordAudio, prompt: source.promptAudio, promptAudio: source.promptAudio, ...item };
    lesson.blocks = [{ activity, items: [current] }];
    const t = bootPacket(loader.buildHtml(lesson, { core }), { holdAudio: true });
    t.start();
    t.d.querySelector('[data-name-prompt-skip]')?.click();
    const card = t.d.querySelector('[data-question-card]');
    expect(card).toBeTruthy();
    expect(card.querySelector('[data-sound-board]')?.getAttribute('data-sound-board')).toBe(short ? activity : undefined);
    if (activity === 'missing_letter') {
      const buttons = Array.from(card.querySelectorAll('li.choice button'));
      expect(buttons.map(b => b.textContent.trim().toLowerCase())).toEqual(item.options);
    }
    const passage = card.querySelector('[data-reading-board]');
    if (short) {
      expect(passage).toBeNull();
    } else {
      expect(passage.getAttribute('data-reading-board')).toBe(activity);
      expect(passage.querySelector('[data-read][dir="ltr"]').textContent).toContain(item.before.trim());
      const options = Array.from(passage.querySelectorAll('li.choice button'));
      const cue = passage.querySelector('[data-di-retry-cue]');
      expect(cue.hidden).toBe(true);
      options[0].click();
      expect(cue.hidden).toBe(false);
      options[1].click();
      expect(cue.hidden).toBe(true);
      expect(card.querySelector('[data-next]').hidden).toBe(false);
      expect(card.querySelector('[data-feedback]').classList.contains('ok')).toBe(true);
    }
  });

  it('removes phone layout jump CSS, adds 44px Reading Tools targets, large-text 1fr phone collapse, and visible 0.75x bar toggle + [data-playing="true"]', () => {
    const row = {
      word: 'cat', targetWord: 'cat',
      _ttsAssets: { cat: wav('cat') },
      activityItems: { spelling_bee: {} },
    };
    const made = loader.lessonFromPack([row], { core, banks: BANKS, activities: ['spelling_bee'], title: 'Shell Polish', lessonId: 'L-w63-shell' });
    const html = loader.buildHtml(made.lesson, { core });

    const report = verifyCore.verifyPacket(html);
    expect(report.counts.notExpected).toBe(0);
    expect(html.split('http').length - 1).toBe(html.split('http-equiv').length - 1);

    const t = bootPacket(html, { holdAudio: true });
    const css = t.d.querySelector('style').textContent;

    // Keep Stop audio compact, and wrap before Aa or the focus ring is pushed offscreen.
    expect(css).not.toContain('[data-player-stop-audio]{flex-basis:100%}');
    expect(css).toContain('[data-step] .lt-bar{min-height:48px;margin:0 0 8px;gap:6px;flex-wrap:wrap;justify-content:center}');
    expect(css).toContain('[data-step] .lt-bar>.lt-slow{padding-inline:6px;min-width:44px}');
    expect(css).toContain('[data-player-stop-audio]{flex:0 1 auto;max-width:100%');
    // 44px touch targets in Reading Tools
    expect(css).toContain('.lt-ruler-sub button{min-height:44px;min-width:44px');
    expect(css).toContain('.lt-custom-colors input[type=color]{width:44px;height:44px;min-height:44px');
    expect(css).toContain('.lt-custom-size input[type=range]{width:140px;min-height:44px');
    // Large-text phone 1fr collapse + phone mapping CSS variables
    expect(css).toContain('[data-lt-size="2"] .choices:not([style]):has(>.choice:nth-child(4)),[data-lt-size="3"] .choices:not([style]):has(>.choice:nth-child(4)){grid-template-columns:1fr}');
    expect(css).toContain('--map-box:64px;--map-span:126px;--map-span-box:136px');

    t.start();

    // The label, input and on-screen letter keys share the answer area.
    const spelling = t.d.querySelector('[data-sound-board="spelling_bee"]');
    expect(spelling.querySelector('input + [role="group"]')).toBeTruthy();
    // Visible inline 0.75x bar pill synced with Aa audioSpeed
    const barSlow = t.d.querySelector('.lt-bar [data-bar-audio-speed="0.75"]');
    expect(barSlow).toBeTruthy();
    expect(barSlow.hidden).toBe(false);
    expect(barSlow.getAttribute('aria-pressed')).toBe('false');
    barSlow.click();
    expect(barSlow.getAttribute('aria-pressed')).toBe('true');
    expect(t.d.documentElement.getAttribute('data-audio-speed')).toBe('0.75');
    expect(t.d.querySelector('[data-tool-audio-speed]').getAttribute('aria-pressed')).toBe('true');

    // Toggle back OFF -> spelling_bee "Hear it slowly" uses unified 0.75x!
    barSlow.click();
    expect(barSlow.getAttribute('aria-pressed')).toBe('false');
    t.playCalls.length = 0;
    const slowWordBtn = [...t.d.querySelectorAll('#app button')].find((b) => b.textContent === 'Hear it slowly');
    slowWordBtn.click();
    expect(t.playCalls[t.playCalls.length - 1].playbackRate).toBe(0.75);
    // Active Play button receives [data-playing="true"] while audio is playing, then clears on Stop
    expect(slowWordBtn.getAttribute('data-playing')).toBe('true');
    t.d.querySelector('[data-player-stop-audio]').click();
    expect(slowWordBtn.getAttribute('data-playing')).toBeNull();
  });

  it('supports global H on [data-ws-hint], Alt+R always replaying even with active "r" tile, and ArrowLeft/ArrowRight roving focus', () => {
    const row = {
      word: 'rat', targetWord: 'rat',
      _ttsAssets: { rat: wav('rat') },
      activityItems: { word_scramble: { letters: ['t', 'r', 'a'] } },
    };
    const made = loader.lessonFromPack([row], { core, banks: BANKS, activities: ['word_scramble'], title: 'Shortcuts Test', lessonId: 'L-w63-keys' });
    const html = loader.buildHtml(made.lesson, { core });
    const t = bootPacket(html);
    t.start();

    // ArrowRight moves roving focus across word_scramble tray tiles
    const tile0 = t.d.querySelector('[data-ws-tile="0"]');
    const tile1 = t.d.querySelector('[data-ws-tile="1"]');
    tile0.focus();
    tile0.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(t.d.activeElement).toBe(tile1);

    // Alt+R replays audio WITHOUT placing the active 'r' tile
    t.playCalls.length = 0;
    t.d.body.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'r', altKey: true, bubbles: true, cancelable: true }));
    expect(t.playCalls.length).toBeGreaterThan(0);
    expect(t.d.querySelector('[data-ws-box="0"]').textContent).toBe('');

    // Plain 'r' still places the 'r' tile when active!
    t.d.body.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    expect(t.d.querySelector('[data-ws-box="0"]').textContent).toBe('r');

    // Submit wrong order ('r', 't', 'a') -> unlocks Show word ([data-ws-hint="true"]), and keeps matched 'r'!
    t.d.body.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 't', bubbles: true, cancelable: true }));
    t.d.body.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
    [...t.d.querySelectorAll('#app button')].find((b) => b.textContent === 'Check').click();

    expect(t.d.querySelector('[data-ws-box="0"]').textContent).toBe('r');
    expect(t.d.querySelector('[data-ws-box="0"]').getAttribute('data-ws-matched')).toBe('true');
    expect(t.d.querySelector('[data-ws-box="0"]').getAttribute('aria-label')).toContain('right spot');
    expect(t.d.querySelector('[data-di-retry-cue]').textContent).toContain('check mark');
    expect(t.d.querySelector('[data-ws-box="1"]').textContent).toBe('');

    // Now press global H -> clicks [data-ws-hint="true"] (Show word) and reveals the word!
    const showWordBtn = t.d.querySelector('[data-ws-hint="true"]');
    expect(showWordBtn && !showWordBtn.hidden).toBe(true);
    t.d.body.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
    expect(showWordBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('includes [data-stop], [data-stop-confirm] buttons, and [data-player-stop-audio] in Switch Scan without skipping button #1 on rebuild', () => {
    const made = manip.buildManipulativePacket({
      loader,
      starterId: 'bal_one_step_g6',
      mode: 'probe',
      form: 'Form A',
      items: [manip.findStarter('bal_one_step_g6').items[0]],
    });
    const t = bootPacket(made.html, { trackIntervals: true });
    t.start('ScanCheck');
    const beginBtn = t.d.querySelector('[data-check-begin]');
    if (beginBtn) beginBtn.click();

    // Turn on Switch scan
    t.d.querySelector('[data-tools-open]').click();
    t.d.querySelector('[data-tool="scan-3"]').click();
    t.d.querySelector('[data-tools-close-top]').click();

    // Open Check "Stop the check" -> card hides, stopBox opens, and Switch Scan reaches stopBox buttons!
    const stopCheckBtn = t.d.querySelector('[data-stop]');
    expect(stopCheckBtn).toBeTruthy();
    stopCheckBtn.click();
    const stopYes = t.d.querySelector('[data-stop-yes]');
    const stopNo = t.d.querySelector('[data-stop-no]');
    expect(stopYes && stopNo).toBeTruthy();
    // Advance Switch Scan via interval ticks and confirm it visits stopCheckBtn, stopNo, and stopYes
    const visited = new Set();
    for (let i = 0; i < 6; i++) {
      t.fireInterval(1500);
      const focused = t.d.querySelector('.scan-focus');
      if (focused) visited.add(focused);
    }
    expect(visited.has(stopCheckBtn)).toBe(true);
    expect(visited.has(stopNo)).toBe(true);
    expect(visited.has(stopYes)).toBe(true);
  });

  it('registers all Wave 63 localized labels in ui_strings.js', () => {
    const ui = JSON.parse(read('ui_strings.js')).word_sounds;
    for (const k of [
      'isolation_answer_mark', 'mapping_play_spellings', 'sentence_match_clear',
      'sentence_match_put_back', 'sentence_match_put_back_label', 'sentence_match_selected',
      'orthography_letters_correct', 'letter_tracing_trace_step',
      'read_passage_syllable_dots', 'read_sentence_syllable_dots',
      'symbol_runner_retry_prompt', 'symbol_runner_stroop_note',
    ]) {
      expect(typeof ui['take_home_player_' + k], k).toBe('string');
    }
  });
});

describe('2. All 19 Word Sounds Adapters UI & Accessibility Refinements', () => {
  it('blending & counting: remove duplicate inline [data-stop-audio], unify [data-hearing], and transfer retry focus', () => {
    const mBlend = mountAdapter(TH.ADAPTERS.blending, {
      target: 'cat', instruction: null, question: 'q', sounds: ['p1', 'p2'],
      choices: [{ text: 'dog', audio: 'a1' }, { text: 'cat', audio: 'a2' }, { text: 'sun', audio: 'a3' }],
    });
    expect(mBlend.root.querySelector('[data-stop-audio]')).toBeNull();
    const blendChooses = [...mBlend.root.querySelectorAll('li.choice button.primary')];
    blendChooses[0].focus();
    blendChooses[0].click(); // wrong -> retry focuses next untried choice!
    expect(mBlend.doc.activeElement).toBe(blendChooses[1]);

    const mCount = mountAdapter(TH.ADAPTERS.counting, {
      target: '3', values: ['2', '3', '4'], wordAudio: 'w', promptAudio: 'p',
    });
    expect(mCount.root.querySelector('[data-stop-audio]')).toBeNull();
    const countBtns = [...mCount.root.querySelectorAll('li.choice button')];
    countBtns[0].focus();
    countBtns[0].click(); // wrong ('2') -> retry focuses '3'!
    expect(mCount.doc.activeElement).toBe(countBtns[1]);
  });

  it('isolation: transfers focus on retry and appends (the answer) SR mark on reveal()', () => {
    const mIso = mountAdapter(TH.ADAPTERS.isolation, {
      position: 0, target: 'k', wordAudio: 'w', promptAudio: 'p',
      choices: [{ label: 's', audio: 'ps' }, { label: 'k', audio: 'pk' }, { label: 't', audio: 'pt' }],
    });
    const chooses = [...mIso.root.querySelectorAll('li.choice button.primary')];
    chooses[0].focus();
    chooses[0].click(); // wrong -> focuses next untried choice
    expect(mIso.doc.activeElement).toBe(chooses[1]);
    chooses[1].click(); // correct -> reveal adds (the answer)
    expect(chooses[1].getAttribute('aria-label')).toContain('(the answer)');
  });

  it('syllable_counting: fixes P0 retry dead-end trap, renders clap pips (●), and returns stop()', async () => {
    const mSc = mountAdapter(TH.ADAPTERS.syllable_counting, {
      word: 'rabbit', count: 2, target: '2', wordAudio: 'w', promptAudio: 'p',
    });
    await Promise.resolve();
    const tapBtn = [...mSc.root.querySelectorAll('button')].find((b) => b.textContent.includes('Tap to count'));
    const checkBtn = [...mSc.root.querySelectorAll('button')].find((b) => b.textContent === 'Check');
    const pips = mSc.root.querySelector('[data-clap-pips]');
    expect(pips).toBeTruthy();

    // Tap once (wrong) -> Check -> retry must NOT trap Check behind delivered = false!
    tapBtn.click();
    expect(pips.textContent).toBe('●');
    checkBtn.click();
    expect(mSc.answers).toHaveLength(1);
    expect(mSc.answers[0].right).toBe(false);

    // Re-clap twice and Check immediately WITHOUT replaying wordAudio!
    tapBtn.click();
    tapBtn.click();
    expect(pips.textContent).toBe('●●');
    expect(checkBtn.getAttribute('aria-disabled')).toBe('false');
    checkBtn.click();
    expect(mSc.answers).toHaveLength(2);
    expect(mSc.answers[1].right).toBe(true);
    expect(typeof mSc.handle.stop).toBe('function');
  });

  it('segmentation: eliminates duplicate ctx.announce (uses aria-live on [data-seg-say]) and returns stop()', () => {
    const mSeg = mountAdapter(TH.ADAPTERS.segmentation, {
      target: 'c a t', sounds: ['c', 'a', 't'],
      chips: [{ label: 'c', audio: 'pc' }, { label: 'a', audio: 'pa' }, { label: 't', audio: 'pt' }],
      wordAudio: 'w', promptAudio: 'p',
    });
    expect(typeof mSeg.handle.stop).toBe('function');
    mSeg.root.querySelector('[data-seg-tile="0"]').click();
    expect(mSeg.root.querySelector('[data-seg-say]').textContent).toContain('/c/ picked up');
    expect(mSeg.announced).toHaveLength(0);
  });

  it('mapping: adds tray lift transform, visible [data-map-say], retry focus to first error slot, and Play my spellings', () => {
    const prep = TH.ADAPTERS.mapping.prepare(
      { phonemes: ['c', 'a', 't'], activityItems: { mapping: { graphemes: ['c', 'a', 't'], chipOrder: [{ id: 2, text: 't' }, { id: 0, text: 'c' }, { id: 1, text: 'a' }] } } },
      { word: 'cat', label: (p) => String(p), wordClip: () => 'w_cat', bankClip: () => 'p_map', phonemeClip: (g) => 'ph_' + g },
    );
    const m = mountAdapter(TH.ADAPTERS.mapping, Object.assign({ word: 'cat' }, prep.item));
    const t0 = m.root.querySelector('[data-map-tile="0"]');
    t0.click();
    expect(t0.style.transform).toContain('translateY(-6px)');
    expect(m.root.querySelector('[data-map-say]').textContent).toContain('t picked up');
    // Place wrong order: t, c, a -> retry focuses first error slot (slot 0)
    m.root.querySelector('[data-map-slot="0"]').click();
    m.root.querySelector('[data-map-tile="1"]').click();
    m.root.querySelector('[data-map-slot="1"]').click();
    m.root.querySelector('[data-map-tile="2"]').click();
    m.root.querySelector('[data-map-slot="2"]').click();
    expect(m.doc.activeElement).toBe(m.root.querySelector('[data-map-slot="0"]'));
    // Play my spellings button exists & plays placed chips
    const playBtn = m.root.querySelector('[data-map-play-spellings]');
    expect(playBtn).toBeTruthy();
    m.played.length = 0;
    playBtn.click();
    expect(m.played.length).toBeGreaterThan(0);
    expect(typeof m.handle.stop).toBe('function');
    m.handle.stop();
  });

  it('sentence_match & decoding: <ol> with → cues, tap-lift/swap/Put back, visible Clear, persistent retryMarks, and background:#fff on <img> only', () => {
    const mDec = mountAdapter(TH.ADAPTERS.decoding, {
      target: 'cat', printed: 'cat', prompt: 'p',
      choices: [{ text: 'dog', image: 'i1' }, { text: 'cat', image: 'i2' }, { text: 'sun', image: 'i3' }],
    });
    const decBtns = [...mDec.root.querySelectorAll('ul.choices button')];
    expect(decBtns[0].getAttribute('style')).not.toContain('background:#fff');
    expect(decBtns[0].querySelector('img').getAttribute('style')).toContain('background:#fff');
    decBtns[0].focus();
    decBtns[0].click(); // wrong -> retry focuses choice 2
    expect(mDec.doc.activeElement).toBe(decBtns[1]);

    const mSm = mountAdapter(TH.ADAPTERS.sentence_match, {
      target: 'cat dog', sentence: 'A cat saw a dog.', sequence: ['cat', 'dog'], prompt: 'p',
      tiles: [{ text: 'dog', image: 'i1' }, { text: 'cat', image: 'i2' }, { text: 'sun', image: 'i3' }],
    });
    expect(mSm.root.querySelector('ol.slots')).toBeTruthy();
    const smArrow = mSm.root.querySelector('[data-sm-arrow]');
    expect(smArrow.textContent).toBe('→');
    expect(smArrow.closest('li').querySelector('button.slot')).toBeTruthy();
    expect(mSm.root.querySelectorAll('ol.slots > li').length).toBe(2);
    expect(mSm.root.querySelector('[data-sm-clear]')).toBeTruthy();
    const smTiles = [...mSm.root.querySelectorAll('ul.choices button')];
    expect(smTiles[0].getAttribute('style')).not.toContain('background:#fff');
    expect(smTiles[0].querySelector('img').getAttribute('style')).toContain('background:#fff');

    // Place dog in slot 0 -> lift slot 0 -> move to slot 1 -> Put back!
    smTiles[0].click();
    const smSlots = [...mSm.root.querySelectorAll('ol.slots button.slot')];
    smSlots[0].click(); // lifts slot 0
    expect(smSlots[0].getAttribute('aria-pressed')).toBe('true');
    expect(mSm.root.querySelector('[data-sm-put-back]').hidden).toBe(false);
    smSlots[1].click(); // moves from slot 0 to slot 1
    expect(smSlots[0].getAttribute('aria-label')).toContain('empty');
    expect(smSlots[1].getAttribute('aria-label')).toContain('Picture 1');
    smSlots[1].click(); // lift slot 1
    const putBack = mSm.root.querySelector('[data-sm-put-back]');
    putBack.focus();
    putBack.click(); // returns to tray and restores focus to returned tile
    expect(smSlots[1].getAttribute('aria-label')).toContain('empty');
    expect(mSm.doc.activeElement).toBe(smTiles[0]);

    smTiles[1].click();
    smTiles[2].click();
    const cue = mSm.root.querySelector('[data-di-retry-cue]');
    expect(cue.hidden).toBe(false);
    expect(cue.textContent).toContain('question mark');
    expect(mSm.doc.activeElement).toBe(smTiles[0]);
    expect(smSlots[0].getAttribute('aria-label')).toContain('Picture 2. Right spot');
    expect(smSlots[1].getAttribute('aria-label')).toContain('Picture 3. Check this spot');
    expect(smSlots[1].getAttribute('aria-label')).not.toContain('dog');
    smTiles[1].click();
    expect(cue.hidden).toBe(true);
    expect(mSm.root.querySelector('[data-retry-mark]')).toBeNull();
    const clearBtn = mSm.root.querySelector('[data-sm-clear]');
    clearBtn.focus();
    clearBtn.click();
    expect(mSm.doc.activeElement).toBe(smTiles[0]);
    smTiles[1].click();
    mSm.handle.reveal(true);
    expect(smSlots[1].getAttribute('aria-label')).toBe('Slot 2: dog.');
  });

  it('orthography & spelling_bee: 0.75x slow rate, per-letter diff in orthography, demoted Hear the word & empty aria-disabled Check in spelling_bee', () => {
    const mO = mountAdapter(TH.ADAPTERS.orthography, {
      id: 'orthography-1', target: 'cat', extraTiles: [], wordAudio: 'w_cat', promptAudio: 'p',
    });
    const slowO = [...mO.root.querySelectorAll('button')].find((b) => b.textContent === 'Hear it slowly');
    slowO.click();
    expect(mO.played[0].rate).toBe(0.75);
    const oInp = mO.root.querySelector('input');
    oInp.value = 'cot';
    oInp.dispatchEvent(new mO.win.Event('input', { bubbles: true }));
    [...mO.root.querySelectorAll('button')].find((b) => b.textContent === 'Check spelling').click();
    expect(mO.root.querySelector('[data-ortho-diff]').hidden).toBe(false);
    const cells = [...mO.root.querySelectorAll('[data-ortho-match]')];
    expect(cells.map((c) => c.getAttribute('data-ortho-match'))).toEqual(['ok', 'warn', 'ok']);
    expect(mO.root.querySelector('[data-ortho-count]').textContent).toContain('2/3');

    const mSb = mountAdapter(TH.ADAPTERS.spelling_bee, {
      id: 'spelling_bee-1', target: 'cat', wordAudio: 'w_cat', promptAudio: 'p',
    });
    const hearWord = [...mSb.root.querySelectorAll('button')].find((b) => b.textContent === 'Hear the word');
    const checkBtn = [...mSb.root.querySelectorAll('button')].find((b) => b.textContent === 'Check spelling');
    expect(hearWord.classList.contains('primary')).toBe(false);
    expect(checkBtn.classList.contains('primary')).toBe(true);
    expect(checkBtn.getAttribute('aria-disabled')).toBe('true');
    const remove = mSb.root.querySelector('[aria-label="Delete the last letter"]');
    expect(remove.style.minWidth).toBe('44px');
    expect(remove.style.minHeight).toBe('44px');
    expect(remove.style.paddingInline).toBe('2px');
    const slowSb = [...mSb.root.querySelectorAll('button')].find((b) => b.textContent === 'Hear it slowly');
    slowSb.click();
    expect(mSb.played[0].rate).toBe(0.75);
    expect(mSb.root.querySelector('[role="status"][aria-live="polite"]')).toBeTruthy();
  });

  it('sound_sort & word_families: suppress .right checkmark & praise audio in Check mode and render sticky aria-live counter', () => {
    const item = {
      id: 'sound_sort-1', mode: 'first', sound: 'k', wordAudio: 'w', instruction: ['p'],
      chips: [
        { text: 'cat', audio: 'ac', member: true },
        { text: 'cup', audio: 'au', member: true },
        { text: 'dog', audio: 'ad', member: false },
      ],
    };
    const mChk = mountAdapter(TH.ADAPTERS.sound_sort, item, { check: true });
    const counter = mChk.root.querySelector('[data-sort-counter]');
    expect(counter.getAttribute('aria-live')).toBe('polite');
    expect(counter.style.position).toBe('sticky');
    mChk.played.length = 0;
    const catBtn = [...mChk.root.querySelectorAll('li.choice button.primary')][0];
    catBtn.click();
    expect(catBtn.closest('li.choice').classList.contains('right')).toBe(false);
    expect(catBtn.closest('li.choice').getAttribute('data-picked')).toBe('true');
    expect(mChk.played).toHaveLength(0);
    expect(mChk.announced).toHaveLength(0);
  });

  it('letter_tracing: preserves focus when Undo hides, supports Trace next stroke & keyboard shortcuts, and returns stop()', () => {
    const prep = TH.ADAPTERS.letter_tracing.prepare(
      { word: 'top', activityItems: { letter_tracing: { letter: 't', cases: 'lowercase' } } },
      { word: 'top', wordClip: () => 'w', bankClip: () => 'p' },
    );
    const m = mountAdapter(TH.ADAPTERS.letter_tracing, Object.assign({ word: 'top' }, prep.item));
    expect(typeof m.handle.stop).toBe('function');
    expect(m.root.querySelector('[data-trace-demo]').getAttribute('data-ws-hint')).toBe('true');

    // Step-through keyboard assist traces stroke 1 via 'n'
    expect(m.pressKey('n')).toBe(true);
    const undoBtn = m.root.querySelector('[data-trace-undo]');
    expect(undoBtn.hidden).toBe(false);
    undoBtn.focus();
    undoBtn.click(); // hides undoBtn -> must move focus off hidden button (NOT drop to <body>)!
    expect(undoBtn.hidden).toBe(true);
    expect(m.doc.activeElement).not.toBe(m.doc.body);
  });

  it('syllable_blending, missing_letter, read_passage & read_sentence: locked-tap announce, aria-live srWord, syllable-dot toggle, and R read-back after isDone()', () => {
    const mSb = mountAdapter(TH.ADAPTERS.syllable_blending, {
      target: 'sunset', syllables: ['sun', 'set'], units: ['u1', 'u2'], promptAudio: 'p',
      choices: [{ text: 'cupcake', audio: 'c1' }, { text: 'sunset', audio: 'c2' }],
    });
    // Tap choice while still locked before delivery completes
    mSb.root.querySelector('li.choice button.primary').click();
    expect(mSb.announced.some((a) => /Listen to all the syllables first/i.test(a))).toBe(true);

    const mMl = mountAdapter(TH.ADAPTERS.missing_letter, {
      letters: ['c', '', 't'], hiddenIndex: 1, options: ['o', 'a', 'u'], target: 'a',
      wordAudio: 'w', promptAudio: 'p',
    });
    expect(mMl.root.querySelector('p.sr').getAttribute('aria-live')).toBe('polite');
    expect(mMl.root.querySelector('[data-ws-hint="true"]')).toBeTruthy();

    const mRs = mountAdapter(TH.ADAPTERS.read_sentence, {
      target: 'sun', before: 'The yellow ', after: ' is shining today.', answer: 'sun',
      options: ['hat', 'sun', 'cup'], picture: null, prompt: 'p', sentenceAudio: 's_audio',
    });
    const sylBtn = mRs.root.querySelector('[data-syllable-dots]');
    expect(sylBtn).toBeTruthy();
    sylBtn.click();
    expect(mRs.root.querySelector('[data-read]').textContent).toContain('·');
    sylBtn.click();
    expect(mRs.root.querySelector('[data-read]').textContent).not.toContain('·');
    // Answer correctly -> replay() now plays sentenceAudio!
    mRs.root.querySelectorAll('li.choice button.primary')[1].click();
    mRs.played.length = 0;
    mRs.handle.replay();
    expect(mRs.played.map((p) => p.id)).toContain('s_audio');
  });
});

describe('3. symbol_runner.js P0 fixes', () => {
  it('does NOT spoil answers on Attempt-1 retry for math facts, subitizing, flanker, or Stroop, while preserving rehearsal modeling', () => {
    const SR = TH.CHECK_ADAPTERS.symbol_runner;
    const cases = [
      { label: 'math', item: SR.prepare({ word: '3 + 4', answer: '7', choices: ['6', '7', '8'], mode: 'math_facts' }).item, wrong: '6' },
      { label: 'subitizing', item: SR.prepare({ word: '5', answer: '5', dots: 5, choices: ['4', '5', '6'], mode: 'subitizing' }).item, wrong: '4' },
      { label: 'flanker', item: SR.prepare({ word: 'hhshh', answer: 's', flankerCenter: 2, choices: ['h', 's'], mode: 'flanker_letters' }).item, wrong: 'h' },
      { label: 'stroop', item: SR.prepare({ word: 'RED', answer: 'blue', stroopInk: '#1d4ed8', choices: ['red', 'blue', 'green', 'gold'], mode: 'color_word_stroop' }).item, wrong: 'red' },
    ];
    for (const c of cases) {
      const m = mountAdapter(SR, c.item);
      const wrongBtn = [...m.root.querySelectorAll('[data-sr-choice]')].find((b) => b.getAttribute('data-sr-choice') === c.wrong);
      wrongBtn.click();
      expect(m.answers[0].meta.retryText, c.label + ' must not spoil answer').toBe('Not quite. Look closely and try once more.');
      expect(m.answers[0].meta.retryText, c.label).not.toMatch(/try .+ once more/i);
    }

    // Rehearsal mode still provides errorless answer modeling on Attempt-1 retry
    const reh = SR.prepare({ word: 'b', answer: 'b', choices: ['b', 'd'], role: 'new', mode: 'rehearsal_letters' }).item;
    const mReh = mountAdapter(SR, reh);
    [...mReh.root.querySelectorAll('[data-sr-choice]')].find((b) => b.getAttribute('data-sr-choice') === 'd').click();
    expect(mReh.answers[0].meta.retryText).toContain('try b once more');
  });

  it('removes mismatched ●▲■★ shapes from Stroop choice buttons and displays clean colorblind note', () => {
    const SR = TH.CHECK_ADAPTERS.symbol_runner;
    const item = SR.prepare({ word: 'RED', answer: 'blue', stroopInk: '#1d4ed8', choices: ['red', 'blue', 'green', 'gold'], mode: 'color_word_stroop' }).item;
    const m = mountAdapter(SR, item);
    const texts = [...m.root.querySelectorAll('[data-sr-choice]')].map((b) => b.textContent);
    expect(texts).toEqual(['red', 'blue', 'green', 'gold']);
    for (const txt of texts) expect(txt).not.toMatch(/[●▲■★]/);
    const note = m.root.querySelector('[data-sr-color-note]');
    expect(note).toBeTruthy();
    expect(note.textContent).toMatch(/color-vision/i);
  });
});

describe('4. Mobile audio focus & scroll-bounce stability (Blend these sounds)', () => {
  it('prevents .lt-bar, playing-button bolding, hear-all row jump, and scroll-yanking focus during audio playback', () => {
    const row = {
      word: 'cat', targetWord: 'cat', phonemes: ['k', 'a', 't'],
      _ttsAssets: { cat: wav('cat'), bat: wav('bat'), hat: wav('hat'), mat: wav('mat') },
      activityItems: {
        blending: {
          word: 'cat', target: 'cat', phonemes: ['k', 'a', 't'],
          options: ['cat', 'bat', 'hat', 'mat'], answer: 'cat',
        },
      },
    };
    const made = loader.lessonFromPack([row], { core, banks: BANKS, activities: ['blending'], showLetters: true, title: 'Blend Stability', lessonId: 'L-mobile-audio-stable' });
    const html = loader.buildHtml(made.lesson, { core });

    const report = verifyCore.verifyPacket(html);
    expect(report.counts.notExpected).toBe(0);
    expect(report.counts.look).toBe(0);

    const t = bootPacket(html, { holdAudio: true });
    const css = t.d.querySelector('style').textContent;

    // 1. Playing state must NOT add font-weight:700 (prevents 1-line -> 2-line button wrap jump on phones)
    const playingRule = css.match(/button\[data-playing="true"\]\{[^}]+\}/);
    expect(playingRule).toBeTruthy();
    expect(playingRule[0]).not.toContain('font-weight');

    // 2. .hear-now reserves its own full-width row; .lt-bar prevents vertical/horizontal bounce and scroll anchoring
    expect(css).toContain('.hear-now{flex:1 0 100%;min-height:1.5em;margin:0}');
    expect(css).toContain('.lt-bar{min-height:48px;overflow-anchor:none}.lt-bar>button{white-space:nowrap;flex-shrink:0}');
    expect(css).toContain('.lt-bar{max-width:100%;flex-wrap:wrap}');
    expect(css).not.toMatch(/\.lt-bar\s*\{[^}]*overflow-x:(?:hidden|auto)/);

    t.start();

    // 3. During natural end of clip 0 (entering inter-phoneme gap), Stop audio stays visible (debounced) without blinking
    const stopBtn = t.d.querySelector('[data-player-stop-audio]');
    expect(stopBtn.hidden).toBe(false);
    const a = t.audioInstances[0];
    expect(a).toBeTruthy();
    if (a.onended) a.onended();
    expect(stopBtn.hidden).toBe(false);

    // A stopped question keeps its space at high zoom. Stop leaves the tab order.
    expect(stopBtn.disabled).toBe(false);
    const toolsBtn = t.d.querySelector('[data-tools-open]');
    const focusOpts = [];
    const origFocus = toolsBtn.focus.bind(toolsBtn);
    toolsBtn.focus = (opts) => { focusOpts.push(opts); origFocus(opts); };
    stopBtn.focus();
    stopBtn.click();
    expect(stopBtn.disabled).toBe(true);
    expect(stopBtn.hidden).toBe(false);
    stopBtn.focus();
    expect(t.d.activeElement).toBe(toolsBtn);
    expect(focusOpts.length).toBeGreaterThan(0);
    expect(focusOpts[focusOpts.length - 1]).toEqual({ preventScroll: true });

    // 4. Play all words locks button minWidth while active so "■ Stop" does not jump up a flex row, then clears on halt
    const hearBtn = t.d.querySelector('[data-hear-all]');
    expect(hearBtn).toBeTruthy();
    hearBtn.getBoundingClientRect = () => ({ width: 184.2, height: 48, top: 0, left: 0, right: 184.2, bottom: 48 });
    hearBtn.click();
    expect(stopBtn.disabled).toBe(false);
    expect(hearBtn.style.minWidth).toBe('185px');
    hearBtn.click();
    expect(hearBtn.style.minWidth).toBe('');

    // 5. Wrong-choice retry in blending moves focus to next open choice with preventScroll: true
    const chooses = [...t.d.querySelectorAll('li.choice button.primary')];
    const wrongIdx = chooses.findIndex((b) => b.textContent.trim().toLowerCase() !== 'cat');
    const nextIdx = wrongIdx === 0 ? 1 : 0;
    const retryFocusOpts = [];
    const origNextFocus = chooses[nextIdx].focus.bind(chooses[nextIdx]);
    chooses[nextIdx].focus = (opts) => { retryFocusOpts.push(opts); origNextFocus(opts); };
    chooses[wrongIdx].click();
    expect(retryFocusOpts.length).toBeGreaterThan(0);
    expect(retryFocusOpts[0]).toEqual({ preventScroll: true });

    // 6. Slow-speed bar button stays LTR in RTL layouts, and enlarged phone titles wrap cleanly
    const slowBtn = t.d.querySelector('[data-bar-audio-speed="0.75"]');
    expect(slowBtn).toBeTruthy();
    expect(slowBtn.getAttribute('dir')).toBe('ltr');
    const styleText = [...t.d.querySelectorAll('style')].map((s) => s.textContent).join('\n');
    expect(styleText).toContain('direction:ltr;unicode-bidi:isolate');
    expect(styleText).toContain(':root:is([data-lt-size="2"],[data-lt-size="3"]) [data-step] h1{white-space:normal;overflow:visible;text-overflow:clip}');
  });
});
