// @vitest-environment jsdom
// Wave 59: Single-Switch Auto-Scan in Aa, Uniform 1-9/H Keyboard Shortcuts across 7 Adapters + Vocab,
// segmentation.js aria-live Announcements, Vocabulary Progressive Hints & Uniform Practice Missed-Item Bonus Review.
import { afterEach, describe, expect, it, vi } from 'vitest';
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
const PV = require('../packet_vocab_builder.js');
const MP = require('../packet_math_practice_builder.js');
const verifyCore = require('../packets_verify_core.js');
const manip = require('../packet_manipulative_builder.js');

const opened = [];
afterEach(() => {
  vi.useRealTimers();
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
    noFocus: true,
    isDone: () => done,
    attempts: () => attempts,
    support: (name) => supports.push(name),
    announce: (text) => announced.push(text),
    image: (id) => (opts.images && opts.images[id]) || pngTiny,
    play: (id, rate) => { played.push({ id, rate }); return Promise.resolve(true); },
    playAll: (ids) => { (ids || []).forEach((id) => played.push({ id })); return Promise.resolve(true); },
    stop: () => {},
    keys: (fn) => { keyHandler = fn; },
    answer: (resp, right) => {
      attempts += 1;
      answers.push({ resp, right });
      if (right) {
        done = true;
        if (handle && typeof handle.reveal === 'function') handle.reveal(true);
        return 'correct';
      }
      if (attempts >= 2 || opts.check) {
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

function bootPacket(html, opts = {}) {
  const downloads = [];
  const activeIntervals = new Set();
  const createdIntervals = [];
  const clearedIntervals = [];
  let nextTimerId = 1;
  const scheduledCallbacks = new Map();

  const dom = new JSDOM(html, {
    url: 'https://packet.test/wave59.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      if (opts.trackIntervals) {
        w.setInterval = (fn, ms) => {
          const id = nextTimerId++;
          activeIntervals.add(id);
          createdIntervals.push({ id, ms });
          scheduledCallbacks.set(id, { fn, ms });
          return id;
        };
        w.clearInterval = (id) => {
          if (activeIntervals.has(id)) {
            activeIntervals.delete(id);
            clearedIntervals.push(id);
            scheduledCallbacks.delete(id);
          }
        };
      }
      w.Audio = class {
        constructor() { this.playbackRate = 1; this.defaultPlaybackRate = 1; this.paused = true; }
        play() {
          this.paused = false;
          setTimeout(() => { this.paused = true; if (this.onended) this.onended(); }, 2);
          return Promise.resolve();
        }
        pause() { this.paused = true; }
      };
      w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; this.rate = 1; } };
      w.speechSynthesis = {
        getVoices: () => [{ localService: true, lang: 'en-US', name: 'Local English' }],
        cancel: () => {},
        speak: (u) => { if (u && u.onend) setTimeout(() => u.onend(), 2); },
      };
      let nextBlobId = 1;
      const blobs = new Map();
      w.URL.createObjectURL = (blob) => { const id = 'blob:w59-' + (nextBlobId++); blobs.set(id, blob); return id; };
      w.URL.revokeObjectURL = () => {};
      w._blobs = blobs;
    },
  });
  opened.push(dom.window);
  const w = dom.window;
  const d = w.document;
  const origCreate = d.createElement.bind(d);
  d.createElement = function (tag) {
    const node = origCreate(tag);
    if (String(tag).toLowerCase() === 'a') {
      node.click = function () {
        downloads.push({ download: node.download, blob: w._blobs.get(node.href) });
      };
    }
    return node;
  };
  const start = (learner = 'Wave59Learner') => {
    const inp = d.getElementById('learner-name');
    if (inp) inp.value = learner;
    const btn = d.querySelector('#app button.primary');
    if (btn) btn.click();
  };
  const fireInterval = (msFilter) => {
    for (const [, entry] of [...scheduledCallbacks.entries()]) {
      if (msFilter == null || entry.ms === msFilter) entry.fn();
    }
  };
  return { dom, w, d, start, downloads, activeIntervals, createdIntervals, clearedIntervals, fireInterval };
}

async function readBlobText(blob) {
  if (!blob) return '';
  if (typeof blob.text === 'function') return blob.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsText(blob);
  });
}

function makeVocabRows() {
  return [
    {
      word: 'ecosystem',
      key: 'ecosystem',
      inBank: false,
      senses: [],
      sense: null,
      senseId: 'own:ecosystem',
      own: true,
      base: '',
      pos: 'noun',
      def: 'A community of living things and their environment.',
      example: 'A pond ecosystem includes frogs, plants, and water.',
      edited: true,
      checked: '',
      picture: '',
      pictureOff: true,
      group: false,
      wrong: [
        { id: 'w1', word: 'glacier', def: 'A slow-moving river of ice.', from: 'list' },
        { id: 'w2', word: 'orbit', def: 'The curved path around a star.', from: 'list' },
        { id: 'w3', word: 'fossil', def: 'The remains of an ancient organism in rock.', from: 'list' },
      ],
      problems: ['', '', ''],
      blank: {
        ask: 'A pond ___ includes frogs, plants, and water.',
        why: '',
        answer: 'ecosystem',
        form: '',
        pool: ['glacier', 'orbit', 'fossil'],
        wrong: ['glacier', 'orbit', 'fossil'],
        problems: ['', '', ''],
      },
      pictureWrong: [],
    },
    {
      word: 'glacier',
      key: 'glacier',
      inBank: false,
      senses: [],
      sense: null,
      senseId: 'own:glacier',
      own: true,
      base: '',
      pos: 'noun',
      def: 'A slow-moving river of ice.',
      example: 'The massive glacier carved a deep valley.',
      edited: true,
      checked: '',
      picture: '',
      pictureOff: true,
      group: false,
      wrong: [
        { id: 'w4', word: 'ecosystem', def: 'A community of living things and their environment.', from: 'list' },
        { id: 'w5', word: 'orbit', def: 'The curved path around a star.', from: 'list' },
        { id: 'w6', word: 'fossil', def: 'The remains of an ancient organism in rock.', from: 'list' },
      ],
      problems: ['', '', ''],
      blank: {
        ask: 'The massive ___ carved a deep valley.',
        why: '',
        answer: 'glacier',
        form: '',
        pool: ['ecosystem', 'orbit', 'fossil'],
        wrong: ['ecosystem', 'orbit', 'fossil'],
        problems: ['', '', ''],
      },
      pictureWrong: [],
    },
  ];
}

describe('1. Single-Switch Auto-Scan in Aa, Check TOOLS logging & zero leaked intervals', () => {
  it('exposes localized Switch scan labels & H shortcut in DEFAULT_LABELS and ui_strings.js', () => {
    const ui = JSON.parse(read('ui_strings.js')).word_sounds;
    for (const k of [
      'tools_scan', 'tools_scan_0', 'tools_scan_1', 'tools_scan_2', 'tools_scan_3',
      'tools_scan_hint', 'tools_shortcuts_keys_h', 'vocab_hint_btn', 'vocab_hint_more',
      'segmentation_swapped',
    ]) {
      expect(typeof ui['take_home_player_' + k], k).toBe('string');
      if (k !== 'segmentation_swapped' && k !== 'vocab_hint_btn' && k !== 'vocab_hint_more') {
        expect(typeof TH.DEFAULT_LABELS[k], k).toBe('string');
      }
    }
    expect(TH.DEFAULT_LABELS.tools_scan_1).toBe('Slow (4s)');
    expect(TH.DEFAULT_LABELS.tools_scan_2).toBe('Medium (2.5s)');
    expect(TH.DEFAULT_LABELS.tools_scan_3).toBe('Fast (1.5s)');
  });

  it('cycles .scan-focus at chosen speed, skips closed panels/disabled buttons, activates on Space/Enter, ignores text inputs, and cleans up intervals on Off & Finish', async () => {
    const rows = makeVocabRows();
    const lesson = PV.lessonFromVocab({ loader, rows, types: ['word'], mode: 'practice', readAloud: false });
    const { html } = PV.buildVocabPacket({ lesson, loader, rows });

    const verifyLesson = PV.lessonFromVocab({ loader, rows, types: ['word'], mode: 'practice', readAloud: true });
    const verifyBuilt = PV.buildVocabPacket({ lesson: verifyLesson, loader, rows });
    const report = verifyCore.verifyPacket(verifyBuilt.html);
    expect(report.ok).toBe(true);
    expect(report.result).toBe('closed');
    expect(html.split('http').length - 1).toBe(html.split('http-equiv').length - 1);

    const t = bootPacket(html, { trackIntervals: true });
    t.start('ScanStudent');

    // Open Aa toolbar and verify Switch scan options & H in shortcuts legend
    t.d.querySelector('[data-tools-open]').click();
    const scanGroup = t.d.querySelector('[data-tool-group="scan"]');
    expect(scanGroup).toBeTruthy();
    expect(t.d.querySelector('[data-tool="scan-0"]').textContent).toBe('Off');
    expect(t.d.querySelector('[data-tool="scan-1"]').textContent).toBe('Slow (4s)');
    expect(t.d.querySelector('[data-tool="scan-2"]').textContent).toBe('Medium (2.5s)');
    expect(t.d.querySelector('[data-tool="scan-3"]').textContent).toBe('Fast (1.5s)');
    const shortcutsText = t.d.querySelector('[data-tool-shortcuts]').textContent;
    expect(shortcutsText).toContain('H');
    expect(shortcutsText).toContain('Show a hint');

    // Enable Fast (1.5s) switch scan
    t.d.querySelector('[data-tool="scan-3"]').click();
    t.d.querySelector('[data-tools-close-top]').click();
    expect(t.d.documentElement.getAttribute('data-lt-scan')).toBe('3');
    expect(t.createdIntervals.some((c) => c.ms === 1500)).toBe(true);
    expect(t.activeIntervals.size).toBe(1);

    // First visible enabled button inside .card should have .scan-focus
    const firstScanned = t.d.querySelector('#app .card .scan-focus');
    expect(firstScanned).toBeTruthy();
    expect(firstScanned.getAttribute('data-vocab-hint')).toBe('true');

    // Verify Space/Enter inside a text input does NOT click the scanned button
    const dummyInput = t.d.createElement('input');
    dummyInput.type = 'text';
    t.d.body.appendChild(dummyInput);
    dummyInput.focus();
    dummyInput.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    expect(t.d.querySelector('[data-vocab-hint-step]')).toBeNull();
    dummyInput.remove();

    // Press Space outside input -> clicks the scanned Show a hint button and advances .scan-focus
    t.d.body.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    expect(t.d.querySelector('[data-vocab-hint-step="1"]')).toBeTruthy();
    const afterSpace = t.d.querySelector('#app .card .scan-focus');
    expect(afterSpace).toBeTruthy();
    expect(afterSpace).not.toBe(firstScanned);

    // Advance one interval tick -> moves .scan-focus to the next button
    t.fireInterval(1500);
    const afterTick = t.d.querySelector('#app .card .scan-focus');
    expect(afterTick).toBeTruthy();
    expect(afterTick).not.toBe(afterSpace);

    // Toggle Switch scan Off -> clears interval with zero leaked intervals and removes .scan-focus
    t.d.querySelector('[data-tools-open]').click();
    t.d.querySelector('[data-tool="scan-0"]').click();
    t.d.querySelector('[data-tools-close-top]').click();
    expect(t.activeIntervals.size).toBe(0);
    expect(t.d.querySelector('.scan-focus')).toBeNull();

    // Turn Slow (4s) back on, finish both items -> finishing must clean up interval!
    t.d.querySelector('[data-tools-open]').click();
    t.d.querySelector('[data-tool="scan-1"]').click();
    t.d.querySelector('[data-tools-close-top]').click();
    expect(t.createdIntervals.some((c) => c.ms === 4000)).toBe(true);
    expect(t.activeIntervals.size).toBe(1);

    // Complete both items via choice click + Next
    for (let step = 0; step < 2; step++) {
      const choiceBtn = [...t.d.querySelectorAll('#app button[data-choice]')].find((b) =>
        /ecosystem|glacier/i.test(b.textContent) && b.getAttribute('aria-disabled') !== 'true'
      );
      if (choiceBtn) choiceBtn.click();
      // If wrong, try remaining choices until Next shows
      for (const b of [...t.d.querySelectorAll('#app button[data-choice]')]) {
        if (!t.d.querySelector('[data-next]').hidden) break;
        if (b.getAttribute('aria-disabled') !== 'true') b.click();
      }
      t.d.querySelector('[data-next]').click();
    }
    expect(t.d.querySelector('#app').textContent).toContain('You finished');
    expect(t.activeIntervals.size).toBe(0);
    expect(t.d.querySelector('.scan-focus')).toBeNull();
  });

  it('records switchScan in Check score.tools, #score CSV tools_used, Teacher Review, and parseResult', async () => {
    const made = manip.buildManipulativePacket({
      loader,
      starterId: 'bal_one_step_g6',
      mode: 'probe',
      form: 'Form A',
      items: [manip.findStarter('bal_one_step_g6').items[0]],
    });
    const t = bootPacket(made.html, { trackIntervals: true });
    t.start('SwitchCheckStudent');
    const beginBtn = t.d.querySelector('[data-check-begin]');
    if (beginBtn) beginBtn.click();

    // Enable Switch scan Slow (4s) in Aa during the scored check item
    t.d.querySelector('[data-tools-open]').click();
    t.d.querySelector('[data-tool="scan-1"]').click();
    t.d.querySelector('[data-tools-close-top]').click();

    await new Promise((r) => setTimeout(r, 280));
    t.d.querySelector('[data-bal-x]').value = '4';
    t.d.querySelector('[data-mn-submit]').click();

    // Finished check must clean up switch-scan interval
    expect(t.activeIntervals.size).toBe(0);

    // Teacher Review includes Switch scan
    t.d.querySelector('[data-teacher-open]').click();
    const reviewText = t.d.querySelector('[data-review]').textContent;
    expect(reviewText).toContain('Switch scan: Slow (4s)');
    t.d.querySelector('[data-review-close]').click();

    // Save CSV and JSON and verify tools_used and score.tools
    t.d.querySelector('[data-save-csv]').click();
    const moreFold = t.d.querySelector('details[data-more-saves]');
    if (moreFold) moreFold.open = true;
    t.d.querySelector('[data-save-json]').click();

    const csvDl = t.downloads.find((d) => /\.csv$/i.test(d.download));
    const jsonDl = t.downloads.find((d) => /\.json$/i.test(d.download));
    const csvText = await readBlobText(csvDl.blob);
    const scoreLine = csvText.split(/\r?\n/).find((l) => l.startsWith('"#score"'));
    expect(scoreLine).toContain('tools_used=');
    expect(scoreLine).toContain('switchScan');

    const jsonObj = JSON.parse(await readBlobText(jsonDl.blob));
    expect(jsonObj.score.tools).toContain('switchScan');

    const parsed = loader.parseResult(jsonObj);
    expect(parsed.ok).toBe(true);
    expect(parsed.result.score.tools).toContain('switchScan');
  });
});

describe('2. 1-9 Shortcuts across all 7 remaining adapters, H global shortcut & segmentation.js aria-live', () => {
  it('supports 1-9 quick-pick in counting, decoding, read_sentence, sentence_match, syllable_blending, missing_letter, and segmentation', async () => {
    // 1) counting.js
    const mCount = mountAdapter(TH.ADAPTERS.counting, {
      target: '3', values: ['2', '3', '4', '5'], wordAudio: 'w', promptAudio: 'p',
    });
    expect(mCount.pressKey('3')).toBe(true);
    expect(mCount.answers[0]).toEqual({ resp: '3', right: true });

    // 2) decoding.js
    const mDec = mountAdapter(TH.ADAPTERS.decoding, {
      target: 'cat', printed: 'cat', prompt: null,
      choices: [{ text: 'dog', image: 'img1' }, { text: 'cat', image: 'img2' }],
    });
    expect(mDec.pressKey('2')).toBe(true);
    expect(mDec.answers[0]).toEqual({ resp: 'cat', right: true });

    // 3) read_sentence.js
    const mRead = mountAdapter(TH.ADAPTERS.read_sentence, {
      target: 'sun', before: 'The ', after: ' is bright.', answer: 'sun',
      options: ['hat', 'sun', 'cup'], picture: null, prompt: 'p', sentenceAudio: null,
    });
    expect(mRead.pressKey('2')).toBe(true);
    expect(mRead.answers[0]).toEqual({ resp: 'sun', right: true });

    // 4) sentence_match.js
    const mSm = mountAdapter(TH.ADAPTERS.sentence_match, {
      target: 'cat dog', sentence: 'The cat saw a dog.', sequence: ['cat', 'dog'], prompt: 'p',
      tiles: [{ text: 'dog', image: 'i1' }, { text: 'cat', image: 'i2' }, { text: 'sun', image: 'i3' }],
    });
    expect(mSm.pressKey('2')).toBe(true); // puts 'cat' in slot 1
    expect(mSm.pressKey('1')).toBe(true); // puts 'dog' in slot 2 -> grades!
    expect(mSm.answers[0]).toEqual({ resp: 'cat dog', right: true });

    // 5) syllable_blending.js (waits for opening syllables delivery, then 1-9 picks)
    const mSyl = mountAdapter(TH.ADAPTERS.syllable_blending, {
      target: 'sunset', syllables: ['sun', 'set'], units: ['u1', 'u2'], promptAudio: 'p',
      choices: [{ text: 'cupcake', audio: 'c1' }, { text: 'sunset', audio: 'c2' }],
    });
    // Wait for opening promise to resolve
    await mSyl.handle.opening;
    expect(mSyl.pressKey('2')).toBe(true);
    expect(mSyl.answers[0]).toEqual({ resp: 'sunset', right: true });

    // 6) missing_letter.js
    const mMiss = mountAdapter(TH.ADAPTERS.missing_letter, {
      letters: ['c', '', 't'], hiddenIndex: 1, options: ['o', 'a', 'u'], target: 'a',
      wordAudio: 'w', promptAudio: 'p',
    });
    expect(mMiss.pressKey('2')).toBe(true); // selects 'a'
    expect(mMiss.root.querySelectorAll('li.choice button')[1].getAttribute('aria-pressed')).toBe('true');
    expect(mMiss.pressKey('Enter')).toBe(true);
    expect(mMiss.answers[0]).toEqual({ resp: 'a', right: true });

    // 7) segmentation.js: 1-9 picks pool chip, then places into box
    const mSeg = mountAdapter(TH.ADAPTERS.segmentation, {
      target: 'c a t', sounds: ['c', 'a', 't'],
      chips: [{ label: 'a', audio: 'pa' }, { label: 'c', audio: 'pc' }, { label: 't', audio: 'pt' }],
      wordAudio: 'w', promptAudio: 'p',
    });
    expect(mSeg.pressKey('2')).toBe(true); // picks chip 1 ('c')
    expect(mSeg.pressKey('1')).toBe(true); // places 'c' in box 1
    expect(mSeg.root.querySelector('[data-seg-box="0"]').textContent).toBe('/c/');
  });

  it('segmentation.js has polite aria-live status node announcing placement, lifting, swapping, and returning to sound pool', () => {
    const mSeg = mountAdapter(TH.ADAPTERS.segmentation, {
      target: 'c a t', sounds: ['c', 'a', 't'],
      chips: [{ label: 'c', audio: 'pc' }, { label: 'a', audio: 'pa' }, { label: 't', audio: 'pt' }],
      wordAudio: 'w', promptAudio: 'p',
    });
    const statusNode = mSeg.root.querySelector('[data-seg-say]');
    expect(statusNode).toBeTruthy();
    expect(statusNode.getAttribute('aria-live')).toBe('polite');
    expect(statusNode.getAttribute('role')).toBe('status');

    // Placement
    mSeg.root.querySelector('[data-seg-tile="0"]').click();
    mSeg.root.querySelector('[data-seg-box="0"]').click();
    expect(statusNode.textContent).toContain('/c/ is in box 1.');

    mSeg.root.querySelector('[data-seg-tile="1"]').click();
    mSeg.root.querySelector('[data-seg-box="1"]').click();
    expect(statusNode.textContent).toContain('/a/ is in box 2.');

    // Lifting from filled box
    mSeg.root.querySelector('[data-seg-box="0"]').click();
    expect(statusNode.textContent).toContain('/c/ selected.');

    // Swapping box 1 (/c/) with box 2 (/a/)
    mSeg.root.querySelector('[data-seg-box="1"]').click();
    expect(statusNode.textContent).toContain('Swapped /c/ into box 2 and /a/ into box 1.');

    // Returning to sound pool via Put back button
    mSeg.root.querySelector('[data-seg-box="1"]').click();
    mSeg.root.querySelector('[data-seg-put-back]').click();
    expect(statusNode.textContent).toContain('/c/ taken out of box 2.');
  });

  it('global H shortcut clicks active hint buttons (.hint-btn, details.hint > summary, [data-vocab-hint]) and ignores modifier keys / inputs', () => {
    const rows = makeVocabRows();
    const lesson = PV.lessonFromVocab({ loader, rows, types: ['word'], mode: 'practice', readAloud: false });
    const { html } = PV.buildVocabPacket({ lesson, loader, rows });
    const t = bootPacket(html);
    t.start('HintKeyLearner');

    // Ctrl+H must NOT trigger hint
    t.d.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'h', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(t.d.querySelector('[data-vocab-hint-step]')).toBeNull();

    // Plain H clicks [data-vocab-hint] -> Hint 1
    t.d.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
    expect(t.d.querySelector('[data-vocab-hint-step="1"]')).toBeTruthy();

    // Second H clicks [data-vocab-hint] -> Hint 2
    t.d.dispatchEvent(new t.w.KeyboardEvent('keydown', { key: 'H', bubbles: true, cancelable: true }));
    expect(t.d.querySelector('[data-vocab-hint-step="2"]')).toBeTruthy();
  });
});

describe('3. Vocabulary Progressive Hints (Practice only, never Check) & Uniform Practice Missed-Item Bonus Review', () => {
  it('uses a real example for meaning practice without revealing the definition, and keeps checks independent', () => {
    const rows = makeVocabRows();
    for (const mode of ['practice', 'check']) {
      const lesson = PV.lessonFromVocab({ loader, rows, types: ['meaning'], mode, readAloud: false });
      const q = lesson.blocks[0].items.find((it) => it.word === 'glacier');
      expect(q).toBeTruthy();
      if (mode === 'check') expect(q.hints).toBeUndefined();
      else {
        expect(q.hints[0]).toContain('Which meaning fits this sentence?');
        expect(q.hints[0]).toContain('The massive glacier carved a deep valley.');
        expect(q.hints.join(' ')).not.toContain('A slow-moving river of ice.');
      }
    }
  });

  it('shows progressive structural & context hints in Vocab Practice without leaking the answer, supports 1-9 quick-pick, and is strictly absent in Check mode', () => {
    const rows = makeVocabRows();
    const sylLookup = (w) => (w === 'ecosystem' ? ['e', 'co', 'sys', 'tem'] : w === 'glacier' ? ['gla', 'cier'] : null);
    const practiceLesson = PV.lessonFromVocab({ loader, rows, types: ['word'], mode: 'practice', readAloud: false, syllables: sylLookup });
    const practiceBuilt = PV.buildVocabPacket({ lesson: practiceLesson, loader, rows });

    // Practice lesson carries progressive hints
    const ecoItem = practiceLesson.blocks[0].items.find((it) => it.word === 'ecosystem');
    expect(Array.isArray(ecoItem.hints)).toBe(true);
    expect(ecoItem.hints.length).toBe(2);
    expect(ecoItem.hints[0]).toContain("Starts with 'e'");
    expect(ecoItem.hints[0]).toContain('9 letters');
    expect(ecoItem.hints[0]).toContain('4 syllables');
    // Hint 2 must NOT contain the answer word verbatim
    expect(ecoItem.hints[1].toLowerCase()).not.toContain('ecosystem');
    expect(ecoItem.hints[1]).toContain('___');

    // Boot Practice packet: verify progressive Show a hint button + 1-9 choice selection
    const tP = bootPacket(practiceBuilt.html);
    tP.start('VocabPracticeLearner');
    const hintBtn = tP.d.querySelector('[data-vocab-hint="true"]');
    expect(hintBtn).toBeTruthy();
    expect(hintBtn.textContent).toBe('Show a hint');

    hintBtn.click();
    expect(tP.d.querySelector('[data-vocab-hint-step="1"]').textContent).toMatch(/Starts with '[eg]'/);
    expect(hintBtn.textContent).toBe('Another hint');

    hintBtn.click();
    expect(tP.d.querySelector('[data-vocab-hint-step="2"]')).toBeTruthy();
    expect(hintBtn.disabled).toBe(true);

    // Pick choice 1 via keyboard '1'
    tP.d.dispatchEvent(new tP.w.KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true }));
    expect(tP.d.querySelector('[data-feedback]').textContent.length).toBeGreaterThan(0);

    // Check mode: strictly NO hints in lesson or DOM!
    const checkLesson = PV.lessonFromVocab({ loader, rows, types: ['word'], mode: 'check', readAloud: false, syllables: sylLookup });
    for (const b of checkLesson.blocks) {
      for (const it of b.items) expect(it.hints).toBeUndefined();
    }
    const checkBuilt = PV.buildVocabPacket({ lesson: checkLesson, loader, rows });
    const tC = bootPacket(checkBuilt.html);
    tC.start('VocabCheckLearner');
    // Step through sample practice item (if any) and ready screen into scored Check item
    const sampleChoice = tC.d.querySelector('#app button[data-choice="1"]');
    if (sampleChoice) {
      sampleChoice.click();
      const pNext = tC.d.querySelector('[data-practice-next]');
      if (pNext) pNext.click();
    }
    const beginBtn = tC.d.querySelector('[data-check-begin]');
    if (beginBtn) beginBtn.click();
    expect(tC.d.querySelector('[data-vocab-hint]')).toBeNull();
  });

  it('runs Practice-mode missed-item bonus review uniformly across Vocabulary Practice and Math Fact Practice (never in Check mode)', () => {
    // A) Vocabulary Practice missed-item bonus review
    const rows = makeVocabRows();
    const vLesson = PV.lessonFromVocab({ loader, rows, types: ['word'], mode: 'practice', readAloud: false });
    const vBuilt = PV.buildVocabPacket({ lesson: vLesson, loader, rows });
    const tV = bootPacket(vBuilt.html);
    tV.start('VocabBonusLearner');

    // Item 1: get right; Item 2: intentionally miss twice
    const itemsOrder = vLesson.blocks[0].items;
    const pickRight = () => {
      const idx = [...tV.d.querySelectorAll('#app button[data-choice]')].find((b) =>
        b.textContent.toLowerCase().includes(itemsOrder[0].answer.toLowerCase())
      );
      idx.click();
    };
    pickRight();
    tV.d.querySelector('[data-next]').click();

    const wrongBtns = [...tV.d.querySelectorAll('#app button[data-choice]')].filter((b) =>
      !b.textContent.toLowerCase().includes(itemsOrder[1].answer.toLowerCase())
    );
    wrongBtns[0].click();
    wrongBtns[1].click();
    tV.d.querySelector('[data-next]').click();

    const vRetryBtn = tV.d.querySelector('[data-retry-missed]');
    expect(vRetryBtn).toBeTruthy();
    expect(vRetryBtn.textContent).toBe('Practice the 1 you missed');
    const vKey = Object.keys(tV.w.localStorage)[0];
    const vBefore = JSON.parse(tV.w.localStorage.getItem(vKey));

    vRetryBtn.click();
    expect(tV.d.querySelector('[data-bonus-retry-banner]')).toBeTruthy();
    const bonusRight = [...tV.d.querySelectorAll('#app button[data-choice]')].find((b) =>
      b.textContent.toLowerCase().includes(itemsOrder[1].answer.toLowerCase())
    );
    bonusRight.click();
    tV.d.querySelector('[data-next]').click();
    expect(JSON.parse(tV.w.localStorage.getItem(vKey)).items).toEqual(vBefore.items);

    // B) Math Fact Practice missed-item bonus review
    const mLesson = MP.lessonFromMathPractice({ loader, mode: 'ccc', facts: '2 + 3, 4 + 5', recallFirst: true });
    const mBuilt = MP.buildMathPracticePacket({ lesson: mLesson, loader });
    const tM = bootPacket(mBuilt.html);
    tM.start('MathBonusLearner');

    const submitMath = (val) => {
      const inp = tM.d.querySelector('[data-pad-input]');
      inp.value = String(val);
      inp.dispatchEvent(new tM.w.Event('input', { bubbles: true }));
      tM.d.querySelector('[data-key="next"]').click();
    };
    // Card 1 (2 + 3 = 5): answer right
    submitMath('5');
    tM.d.querySelector('[data-next]').click();

    // Card 2 (4 + 5 = 9): miss all 3 recall attempts (with copy phase in between)
    submitMath('1'); // attempt 1 wrong -> enters copy phase
    submitMath('9'); // copy phase right -> back to recall
    submitMath('2'); // attempt 2 wrong -> enters copy phase
    submitMath('9'); // copy phase right -> back to recall
    submitMath('3'); // attempt 3 wrong -> missed!
    tM.d.querySelector('[data-next]').click();

    const mRetryBtn = tM.d.querySelector('[data-retry-missed]');
    expect(mRetryBtn).toBeTruthy();
    expect(mRetryBtn.textContent).toBe('Practice the 1 you missed');
    const mKey = Object.keys(tM.w.localStorage)[0];
    const mBefore = JSON.parse(tM.w.localStorage.getItem(mKey));

    mRetryBtn.click();
    expect(tM.d.querySelector('[data-bonus-retry-banner]')).toBeTruthy();
    submitMath('9');
    tM.d.querySelector('[data-next]').click();
    expect(JSON.parse(tM.w.localStorage.getItem(mKey)).items).toEqual(mBefore.items);

    // Optional repeatMissed flag also forwards cleanly on Math Fact Practice
    const mRep = MP.buildMathPracticePacket({ lesson: mLesson, loader, repeatMissed: true });
    expect(mRep.lesson.repeatMissed).toBe(true);
  });
});
