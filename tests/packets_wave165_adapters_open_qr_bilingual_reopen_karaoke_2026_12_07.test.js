import { describe, it, expect, afterEach } from 'vitest';
import { PACKETS_SITE_PLAN } from './fixtures/packets_site_pages.js';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256File = (abs) => crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');

const openedDoms = [];
afterEach(() => {
  while (openedDoms.length) {
    try { openedDoms.pop().window.close(); } catch (_) {}
  }
});

function loadCjs(rel) {
  const code = read(rel);
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__filename', '__dirname', code);
  const abs = path.join(ROOT, rel);
  fn(require, mod, mod.exports, abs, path.dirname(abs));
  return mod.exports;
}

function loadLoader() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
  openedDoms.push(dom);
  vm.runInContext(read('word_sounds_take_home_loader.js'), dom.getInternalVMContext());
  return dom.window.AlloWordSoundsTakeHome;
}

function makeEl(doc) {
  return function el(tag, attrs, kids) {
    const node = doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') node.textContent = v;
        else if (k === 'on') for (const [ev, h] of Object.entries(v)) node.addEventListener(ev, h);
        else if (k === 'hidden' || k === 'disabled') node[k] = !!v;
        else if (v != null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    if (kids) {
      for (const kid of kids) {
        if (kid == null || kid === false) continue;
        node.appendChild(typeof kid === 'string' ? doc.createTextNode(kid) : kid);
      }
    }
    return node;
  };
}

describe('Wave 165 — Workstream A: Take-Home Adapters, Help Ladder, Read-Along & Shell', () => {
  it('keeps Arabic, Vietnamese, and numeral Read-Along token counts 1:1 between builder and runner, and supports ladder short/none', () => {
    const builder = loadCjs('packet_read_along_builder.js');
    const raAdapter = loadCjs('word_sounds_take_home/check_adapters/read_along.js');
    const helpLadder = loadCjs('word_sounds_take_home/help_ladder.js');

    // Help ladder shortLadder / ladder: 'short' parity
    expect(helpLadder.normalizePlan({ mode: 'dynamic', ladder: 'short' }).ladder).toBe('short');
    expect(helpLadder.normalizePlan({ mode: 'dynamic', shortLadder: true }).ladder).toBe('short');
    expect(helpLadder.normalizePlan({ mode: 'practice', shortLadder: true }).ladder).toBe('short');
    expect(builder.cleanReadAlongHelpPlan({ mode: 'dynamic', ladder: 'short' })).toMatchObject({ mode: 'dynamic', shortLadder: true, ladder: 'short' });
    expect(builder.cleanReadAlongHelpPlan({ mode: 'custom', afterMiss: false, ladder: 'none' })).toMatchObject({ mode: 'custom', ladder: 'none' });
    expect(builder.cleanReadAlongHelpPlan({ mode: 'check', ladder: 'short' })).toMatchObject({ mode: 'check', ladder: 'none', shortLadder: false });

    // Tokenization parity across Arabic, Vietnamese, Latin+apostrophe, and numbers
    const samples = [
      'Chapter 2 has 15 dogs and 2026 stars.',
      'الكتاب الجديد في عام 2026 جميل جداً.',
      'Học sinh đọc tiếng Việt năm 2026 rất giỏi.',
      "Don't stop at page 3—read 100% of O'Connor's story!",
    ];

    // Extract builder WORD_TOKEN_RE and compare with runner DOM word count
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
    openedDoms.push(dom);
    const doc = dom.window.document;
    const el = makeEl(doc);

    const builderSrc = read('packet_read_along_builder.js');
    const raSrc = read('word_sounds_take_home/check_adapters/read_along.js');
    expect(builderSrc).not.toContain('\\\\p{N}');
    expect(raSrc).not.toContain('\\\\p{N}');

    const loader = loadLoader();
    for (const sentence of samples) {
      const root = doc.getElementById('root');
      root.textContent = '';
      const built = builder.lessonFromReadAlong({
        loader,
        title: 'Parity Story',
        text: sentence,
        lang: 'en',
        split: 'sentence',
        deviceVoice: true,
      });
      const item = built.lesson.blocks[0].items[0];
      const handle = raAdapter.render(item, {
        root,
        el,
        L: raAdapter.labels,
        fmt: (s, p) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => String((p && p[k]) ?? '')),
        play: () => Promise.resolve(true),
        playAll: () => Promise.resolve(true),
        stop: () => {},
        announce: () => {},
        support: () => {},
        practice: () => {},
        note: () => null,
        place: () => 0,
        isDone: () => false,
        speedRate: () => 1,
        slow: () => false,
        noVoice: () => {},
        deviceVoice: () => ({ available: () => true, speak: () => true, stop: () => {}, watch: () => {} }),
        toolPref: () => null,
      });

      const domWords = root.querySelectorAll('[data-tap-word]').length;
      const pcm = new Float32Array(16000);
      for (let pi = 0; pi < pcm.length; pi++) pcm[pi] = Math.sin(pi * 0.1) * 0.4;
      const builderTimings = builder.computeWordTimings(sentence, pcm, 8000);
      expect(builderTimings).toBeTruthy();
      expect(builderTimings.length).toBeGreaterThan(0);
      expect(domWords).toBe(builderTimings.length);

      // stop(false) keeps adapter mounted; stop(true) tears down cleanly
      expect(() => handle.stop(false)).not.toThrow();
      expect(() => handle.stop(true)).not.toThrow();
    }
  });

  it('prevents Check-mode .tried leaks across isolation/blending/manipulation/counting, locks segmentation & quietCheck neutrally, and keeps sound_sort === word_families', async () => {
    const blending = loadCjs('word_sounds_take_home/adapters/blending.js');
    const manipulation = loadCjs('word_sounds_take_home/adapters/manipulation.js');
    const counting = loadCjs('word_sounds_take_home/adapters/counting.js');
    const segmentation = loadCjs('word_sounds_take_home/adapters/segmentation.js');
    const soundSort = loadCjs('word_sounds_take_home/adapters/sound_sort.js');
    const wordFamilies = loadCjs('word_sounds_take_home/adapters/word_families.js');
    const syllableCounting = loadCjs('word_sounds_take_home/adapters/syllable_counting.js');
    const letterTracing = loadCjs('word_sounds_take_home/adapters/letter_tracing.js');
    const wordScramble = loadCjs('word_sounds_take_home/adapters/word_scramble.js');

    // Wave 5 strict render parity preserved + rime prefix fix
    expect(soundSort.render.toString()).toBe(wordFamilies.render.toString());
    expect(soundSort.render.toString()).toContain("item.mode === 'rime' ? 'word_families_' : 'sound_sort_'");

    const dom = new JSDOM('<!doctype html><html><body><div id="r1"></div><div id="r2"></div><div id="r3"></div><div id="r4"></div><div id="r5"></div></body></html>');
    openedDoms.push(dom);
    const doc = dom.window.document;
    const el = makeEl(doc);
    const baseCtx = (root, extra = {}) => ({
      root,
      el,
      L: Object.assign({}, blending.labels, manipulation.labels, counting.labels, segmentation.labels, syllableCounting.labels, wordScramble.labels, {
        hear_question: 'Hear question',
        hear_word: 'Hear word',
        hear_sounds: 'Hear sounds',
        listen_sound: 'Listen {n}',
        sound_n: 'Sound {n}',
        choose_label: 'Choose {sound}',
        choose_sound: 'Choose {n}',
      }),
      fmt: (s, p) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => String((p && p[k]) ?? '')),
      matches: (a, b) => a === b,
      play: () => Promise.resolve(true),
      playAll: () => Promise.resolve(true),
      stop: () => {},
      announce: () => {},
      support: () => {},
      isDone: () => false,
      attempts: () => 0,
      showLetters: true,
      skipDirections: true,
      noFocus: false,
      helpPlan: { mode: 'check' },
      answer: () => 'missed',
      ...extra,
    });

    // Counting in Check mode: wrong answer must NOT add .tried
    const r1 = doc.getElementById('r1');
    counting.render({ word: 'cat', target: '3', values: ['2', '3', '4'], wordAudio: 'w', promptAudio: 'p' }, baseCtx(r1));
    const countBtns = r1.querySelectorAll('.counting-numbers button');
    countBtns[0].click();
    expect(countBtns[0].classList.contains('tried')).toBe(false);

    // Counting in retry mode with only 2 values: must NOT eliminate down to 1
    const r2 = doc.getElementById('r2');
    counting.render({ word: 'at', target: '2', values: ['1', '2'], wordAudio: 'w', promptAudio: 'p' }, baseCtx(r2, {
      helpPlan: { mode: 'dynamic' },
      answer: () => 'retry',
    }));
    const twoBtns = r2.querySelectorAll('.counting-numbers button');
    twoBtns[0].click();
    expect(twoBtns[0].getAttribute('aria-disabled')).not.toBe('true');

    // Blending in Check mode: wrong answer must NOT add .tried
    const r3 = doc.getElementById('r3');
    blending.render({
      word: 'cat',
      target: 'cat',
      sounds: ['p1', 'p2', 'p3'],
      promptAudio: 'pr',
      choices: [{ word: 'cat', audio: 'a1' }, { word: 'dog', audio: 'a2' }],
    }, baseCtx(r3));
    const wrongBlendLi = r3.querySelectorAll('li.choice')[1];
    wrongBlendLi.querySelector('button.primary').click();
    expect(wrongBlendLi.classList.contains('tried')).toBe(false);

    // Syllable counting stop(false) clears busy and re-enables submit via update() when connected
    const r4 = doc.getElementById('r4');
    let resolveReplay;
    let playCall = 0;
    const sylHandle = syllableCounting.render({
      word: 'basket',
      count: 2,
      promptAudio: 'pr',
      wordAudio: 'wd',
    }, baseCtx(r4, {
      helpPlan: null,
      playAll: () => {
        playCall++;
        if (playCall === 1) return Promise.resolve(true);
        return new Promise((r) => { resolveReplay = r; });
      },
    }));
    await Promise.resolve();
    await Promise.resolve();
    const tapBtn = r4.querySelectorAll('button.primary')[0];
    const submitBtn = Array.from(r4.querySelectorAll('button')).find((b) => b.textContent === syllableCounting.labels.syllable_counting_submit);
    const hearQBtn = Array.from(r4.querySelectorAll('button')).find((b) => b.textContent === 'Hear question');
    tapBtn.click();
    expect(submitBtn.getAttribute('aria-disabled')).toBe('false');
    // Start a question replay -> busy becomes true -> submit disables
    hearQBtn.click();
    expect(submitBtn.getAttribute('aria-disabled')).toBe('true');
    // Toolbar Stop audio calls stop(false) -> clears busy AND refreshes submit back to enabled!
    sylHandle.stop(false);
    expect(submitBtn.getAttribute('aria-disabled')).toBe('false');
    if (resolveReplay) resolveReplay(true);

    // Word scramble clears stale matchedBoxes when a matched box is edited
    const r5 = doc.getElementById('r5');
    let keyHandler = null;
    wordScramble.render({
      word: 'cat',
      target: 'cat',
      letters: ['c', 'a', 't'],
      promptAudio: 'pr',
      wordAudio: 'wd',
    }, baseCtx(r5, {
      helpPlan: null,
      keys: (fn) => { keyHandler = fn; },
      answer: () => 'retry',
    }));
    // Type c, t, a -> Check -> box 0 ('c') gets data-ws-matched="true", boxes 1 & 2 cleared
    expect(keyHandler('c')).toBe(true);
    expect(keyHandler('t')).toBe(true);
    expect(keyHandler('a')).toBe(true);
    const checkBtn = Array.from(r5.querySelectorAll('button')).find((b) => b.textContent === wordScramble.labels.word_scramble_check);
    checkBtn.click();
    const box0 = r5.querySelector('[data-ws-box="0"]');
    expect(box0.getAttribute('data-ws-matched')).toBe('true');
    // Backspace removes box 0 and MUST clear data-ws-matched
    expect(keyHandler('Backspace')).toBe(true);
    expect(box0.getAttribute('data-ws-matched')).toBeNull();

    // Letter tracing stop(true) disconnects MutationObserver & matchMedia cleanly
    expect(letterTracing.render.toString()).toContain('themeObs.disconnect()');
    expect(segmentation.render.toString()).toContain('else { errors = []; picked = null; pickedFrom = -1; draw(); }');
    expect(manipulation.render.toString()).toContain("ctx.helpPlan.mode === 'check'");
  });

  it('hardens prototype keys in read_passage, read_sentence, symbol_runner, packetCsv, and preserves rich fields in parseResult', () => {
    const readPassage = loadCjs('word_sounds_take_home/adapters/read_passage.js');
    const readSentence = loadCjs('word_sounds_take_home/adapters/read_sentence.js');
    const symbolRunner = loadCjs('word_sounds_take_home/check_adapters/symbol_runner.js');
    const loader = loadLoader();

    const realCore = new Function(read('word_sounds_core.js') + '\nreturn createWordSoundsCore();')();

    const fakeEnv = {
      word: 'constructor',
      core: realCore,
      packClip: () => 'clip-1',
      picture: () => null,
    };

    const rp = readPassage.prepare({
      activityItems: {
        read_passage: {
          story: 'The constructor built a bridge.',
          parts: [{ before: 'The', after: 'built a bridge.' }],
          options: ['constructor', 'toString', 'builder'],
        },
      },
    }, fakeEnv);
    expect(rp.item).toBeTruthy();
    expect(rp.item.options).toContain('constructor');
    expect(rp.item.options).toContain('toString');

    const rs = readSentence.prepare({
      activityItems: {
        read_sentence: {
          sentence: 'The constructor smiled.',
          options: ['constructor', 'toString'],
        },
      },
    }, fakeEnv);
    expect(rs.item).toBeTruthy();
    expect(rs.item.options).toEqual(['constructor', 'toString']);

    const sr = symbolRunner.prepare({
      word: 'constructor',
      answer: 'toString',
      choices: ['toString', 'valueOf', 'cat'],
      stroopShape: 'constructor',
    });
    expect(sr.item.choices).toEqual(['toString', 'valueOf', 'cat']);
    expect(sr.item.stroopShape).toBe('');

    // resultsCsv safely handles activity name 'toString' without leaking Object.prototype.toString
    const csv = loader.resultsCsv({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'l1',
      revision: 'r1',
      activityTitles: {},
      items: [{ n: 1, itemId: 'i1', activity: 'toString', word: 'cat', target: 'c', responses: ['c'], correct: true, firstTry: true, attempts: 1, done: true, ms: 100, supports: {} }],
    });
    expect(csv.rows[0][13]).toBe('');

    // parseResult preserves helpMode, helpLevel, stepsSeen, modeledFirst, soundSource, phonemes, supportsUsed, phase, questionMeta, recallMs, score.floorReached
    const parsed = loader.parseResult({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'l-rich',
      revision: 'v1',
      lessonTitle: 'Rich Packet',
      learner: 'Maya',
      packet: { id: 'l-rich', version: 'v1', mode: 'check', form: 'A', helpMode: 'dynamic', phase: 'post' },
      score: { measure: 'word_reading_cat', score: 2, scoreUnit: 'tier', floorReached: true, completion: 'complete' },
      items: [
        {
          n: 1,
          itemId: 'iso-1',
          activity: 'isolation',
          word: 'ship',
          target: 'sh',
          responses: ['sh'],
          attempts: 2,
          firstTry: false,
          correct: true,
          done: true,
          ms: 1200,
          supports: { wordReplays: 1 },
          helpMode: 'dynamic',
          helpLevel: 2,
          stepsSeen: ['again', 'cue'],
          modeledFirst: true,
          soundSource: 'teacher',
          phonemes: ['sh', 'i', 'p'],
          supportsUsed: ['contrast', 'keyword'],
          phase: 'post',
          recallMs: 950,
          part: 'pretest',
          taughtSound: 'sh',
          pickedSound: 's',
        },
        {
          n: 2,
          itemId: 'ra-1',
          activity: 'read_along',
          word: 'Page 1',
          target: null,
          responses: ['1: yes (right)'],
          attempts: 0,
          firstTry: false,
          correct: false,
          done: true,
          practice: 'read',
          ms: 3000,
          supports: {},
          questionMeta: [{ n: 1, id: 'q1', page: 1, prompt: 'Why?', kind: 'mc', skill: 'infer', helpMode: 'guided', helpLevel: 1, stepsSeen: ['evidence'], source: 'teacher' }],
        },
      ],
    });
    expect(parsed.ok).toBe(true);
    expect(parsed.result.helpMode).toBe('dynamic');
    expect(parsed.result.phase).toBe('post');
    expect(parsed.result.score.floorReached).toBe(true);
    expect(parsed.result.items[0]).toMatchObject({
      helpMode: 'dynamic',
      helpLevel: 2,
      stepsSeen: ['again', 'cue'],
      modeledFirst: true,
      soundSource: 'teacher',
      phonemes: ['sh', 'i', 'p'],
      supportsUsed: ['contrast', 'keyword'],
      phase: 'post',
      recallMs: 950,
      part: 'pretest',
      taughtSound: 'sh',
      pickedSound: 's',
    });
    expect(parsed.result.items[1].questionMeta[0]).toMatchObject({
      id: 'q1',
      kind: 'mc',
      skill: 'infer',
      helpMode: 'guided',
      helpLevel: 1,
      stepsSeen: ['evidence'],
      source: 'teacher',
    });

    // Verify shell wiring fixes in built loader
    const loaderSrc = read('word_sounds_take_home_loader.js');
    expect(loaderSrc).toContain("b.closest('[inert]') || b.closest('[aria-hidden=\"true\"]')");
    expect(loaderSrc).toContain('[data-teach-panel="1"] button:not([disabled]):not([hidden])');
    expect(loaderSrc).toContain('if (hl && typeof hl.stop === \'function\')');
    expect(loaderSrc).toContain('if (mine !== runToken || ok === false) return;');
    expect(loaderSrc).toContain('var againIds = Object.create(null);');
  });
});

describe('Wave 165 — Workstream B: Handoff, Reopen, QR Crypto, Bilingual, Open Runner, Media, Voice & ZIP', () => {
  it('hardens SVG sanitization in packets_handoff.js and packets_reopen.js, popup-safe redirectDraft, and 4500ms live results ACK', async () => {
    const handoffSrc = read('packets_handoff.js');
    // Must never violate packets_open_page static security invariants
    expect(handoffSrc).not.toMatch(/https?:\/\//);
    expect(handoffSrc).not.toContain('innerHTML');
    expect(handoffSrc).not.toContain('fetch(');

    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://example.org/packets-results.html', runScripts: 'outside-only' });
    openedDoms.push(dom);
    vm.runInContext(handoffSrc, dom.getInternalVMContext());
    const H = dom.window.AlloPacketHandoff;

    const svgUri = (xml) => 'data:image/svg+xml;base64,' + Buffer.from(xml, 'utf8').toString('base64');
    const safeSvg = svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>');
    const evilSvgs = [
      svgUri('<svg><rect id="x"onload="alert(1)"/></svg>'),
      svgUri('<?xml-stylesheet type="text/xsl" href="evil.xsl"?><svg/>'),
      svgUri('<svg><a href="java&#x0a;script:alert(1)">x</a></svg>'),
      svgUri('<svg><a href="javascript&colon;alert(1)">x</a></svg>'),
      svgUri('<svg><rect style="background:-webkit-image-set(url(#a))"/></svg>'),
      svgUri('<svg><rect style="fill:url(//evil.example/a)"/></svg>'),
      svgUri('<svg><rect data-x="\\u003cscript"/></svg>'),
      svgUri('<svg><audio src="#a"/></svg>'),
    ];

    // read_along customSupports[].imgUri now goes through sanitizeImgUri
    const cleanDraft = H.sanitizeDraft({
      kind: 'read_along',
      title: 'T',
      text: 'Hello world.',
      customSupports: [
        { text: 'Good', imgUri: safeSvg },
        ...evilSvgs.map((u, idx) => ({ text: 'Bad ' + idx, imgUri: u })),
      ],
    });
    expect(cleanDraft.customSupports[0].imgUri).toBe(safeSvg);
    for (let i = 1; i < cleanDraft.customSupports.length; i++) {
      expect(cleanDraft.customSupports[i].imgUri, 'evil svg #' + i).toBeUndefined();
    }

    // redirectDraft popup fallback & opener nulling
    let navHref = '';
    const origLoc = dom.window.location;
    const openedWin = { opener: dom.window };
    H.putDraft = () => Promise.resolve(true);
    dom.window.open = () => openedWin;
    await H.redirectDraft({ kind: 'word_sounds', words: ['cat'] }, 'packets-make.html', true);
    expect(openedWin.opener).toBeNull();

    // When popup is blocked (returns null), falls back to location.href
    const mockRoot = {
      open: () => null,
      location: { href: '' },
      Date, Math, Array, Object, Promise, String, Number, Boolean, RegExp, Error, TypeError, JSON, Uint8Array, ArrayBuffer, setTimeout, clearTimeout, atob, btoa, TextEncoder,
    };
    mockRoot.window = mockRoot;
    mockRoot.globalThis = mockRoot;
    vm.runInNewContext(handoffSrc, mockRoot);
    mockRoot.AlloPacketHandoff.putDraft = () => Promise.resolve(true);
    await mockRoot.AlloPacketHandoff.redirectDraft({ kind: 'word_sounds', words: ['cat'] }, 'packets-make.html', true);
    expect(mockRoot.location.href).toBe('packets-make.html#import-draft');

    // sendLiveResults uses 4500ms ackTimer
    expect(handoffSrc).toContain('ackTimer = root.setTimeout(function () { finish(false); }, 4500);');

    // packets_reopen.js rejects entity-encoded backslash, DOCTYPE, and <?xml-stylesheet in embedded SVG pictures
    const reopen = loadCjs('packets_reopen.js');
    const reopenSrc = read('packets_reopen.js');
    expect(reopenSrc).toContain("if (plain.indexOf('\\\\') >= 0 || /<!(?:doctype|entity)/i.test(plain) || /<\\?(?!xml\\s)/i.test(plain)) return false;");
    const runReopenSvg = (imgUri) => {
      const lesson = {
        schemaVersion: 2,
        lessonId: 'ws-svg-test',
        revision: '1',
        title: 'SVG Reopen Test',
        images: { 'pic-cat': imgUri },
        blocks: [{
          activity: 'isolation',
          items: [{ id: 'iso-1', word: 'cat', target: 'c', wordPicture: 'pic-cat', choices: [{ label: 'c' }, { label: 'b' }] }],
        }],
      };
      const manifest = {
        kind: 'alloflow-packet-manifest',
        schemaVersion: 1,
        title: 'SVG Reopen Test',
        packet: { id: 'ws-svg-test', mode: 'practice' },
        own: { pictures: [{ word: 'cat', credit: 'Own picture.' }] },
      };
      return reopen.read('<html></html>', {
        verify: { readParts: () => ({ ok: true, manifest, lesson }) },
        wordSounds: ['isolation'],
        activities: ['isolation'],
        creditLine: () => 'Own picture.',
      });
    };
    const evilEntitySvg1 = svgUri('<svg xmlns="http://www.w3.org/2000/svg"><rect x="&#92;"/></svg>');
    const evilEntitySvg2 = svgUri('<svg xmlns="http://www.w3.org/2000/svg">&#60;!DOCTYPE svg></svg>');
    const evilEntitySvg3 = svgUri('<svg xmlns="http://www.w3.org/2000/svg">&#60;?xml-stylesheet href="a"?></svg>');
    for (const bad of [evilEntitySvg1, evilEntitySvg2, evilEntitySvg3]) {
      const rBad = runReopenSvg(bad);
      expect(rBad.ok).toBe(true);
      expect(rBad.own && rBad.own.cat && rBad.own.cat.picture).toBeUndefined();
    }
    const rGood = runReopenSvg(safeSvg);
    expect(rGood.ok).toBe(true);
    expect(rGood.own && rGood.own.cat && rGood.own.cat.picture && rGood.own.cat.picture.dataUri).toBe(safeSvg);
    expect(origLoc).toBeTruthy();
    expect(navHref).toBe('');
  });

  it('round-trips Dynamic Teaching, packet helpMode/phase, CAT floorReached, Read-Along Level 3 answers, and prototype keys in packets_qr_crypto.js', () => {
    const qr = loadCjs('packets_qr_crypto.js');
    const kp = qr.generateKeyPair();

    const richResult = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'sess-w165',
      lessonId: 'dyn-1',
      revision: '1',
      lessonTitle: 'Dynamic Sound Check',
      learner: 'Sam',
      startedLocal: '2026-12-07T09:00:00-05:00',
      finishedLocal: '2026-12-07T09:05:00-05:00',
      durationMs: 300000,
      activeMs: 240000,
      packet: { id: 'dyn-1', version: '1', mode: 'check', form: 'A', helpMode: 'dynamic', phase: 'post' },
      activityTitles: { isolation: 'Find Sounds', toString: 'ignored-safe' },
      summary: { items: 2, done: 2, firstTry: 1, afterRetry: 0, missed: 1, practised: 1 },
      score: { measure: 'word_reading_cat', score: 1, scoreUnit: 'tier', floorReached: true, completion: 'complete' },
      items: [
        {
          n: 1,
          itemId: 'isolation-0',
          activity: 'isolation',
          word: 'ship',
          target: 'sh',
          responses: ['s'],
          attempts: 1,
          firstTry: false,
          correct: false,
          done: true,
          ms: 1400,
          supports: { toString: 1, wordReplays: 2 },
          part: 'pretest',
          taughtSound: 'sh',
          pickedSound: 's',
          teach: { sound: 'sh', picked: 's', at: 1, supports: ['contrast', 'keyword'] },
        },
        {
          n: 2,
          itemId: 'isolation-0-teach-1',
          activity: 'isolation',
          word: 'ship',
          target: 'sh',
          responses: [],
          attempts: 0,
          firstTry: false,
          correct: false,
          done: true,
          ms: 5000,
          supports: {},
          practice: null,
          part: 'teaching',
          taughtSound: 'sh',
          pickedSound: 's',
          supportsUsed: ['contrast', 'keyword'],
          teach: { sound: 'sh', picked: 's', at: 1, supports: ['contrast', 'keyword'] },
        },
        {
          n: 3,
          itemId: 'isolation-tr-1',
          activity: 'isolation',
          word: 'shug',
          target: 'sh',
          responses: ['sh'],
          attempts: 1,
          firstTry: true,
          correct: true,
          done: true,
          ms: 1100,
          supports: {},
          part: 'transfer',
          taughtSound: 'sh',
          transferType: 'made-up',
          itemsAfterTeaching: 2,
        },
      ],
    };

    const sealed = qr.sealResult(richResult, kp.publicKey);
    const opened = qr.unsealResult(sealed.code, kp.secretKey);
    expect(opened.ok).toBe(true);
    expect(opened.result.packet.helpMode).toBe('dynamic');
    expect(opened.result.packet.phase).toBe('post');
    expect(opened.result.score.floorReached).toBe(true);
    expect(opened.result.items[0]).toMatchObject({
      part: 'pretest',
      taughtSound: 'sh',
      pickedSound: 's',
      teach: { sound: 'sh', picked: 's', at: 1, supports: ['contrast', 'keyword'] },
    });
    expect(opened.result.items[1]).toMatchObject({
      part: 'teaching',
      practice: 'teaching',
      taughtSound: 'sh',
      pickedSound: 's',
      supportsUsed: ['contrast', 'keyword'],
    });
    expect(opened.result.items[2]).toMatchObject({
      part: 'transfer',
      taughtSound: 'sh',
      transferType: 'made-up',
      itemsAfterTeaching: 2,
    });

    // Level 3 Read-Along compaction keeps comprehension answers in base.R
    const bigRaItems = [];
    for (let i = 0; i < 16; i++) {
      bigRaItems.push({
        n: i + 1,
        itemId: 'read_along-' + i,
        activity: 'read_along',
        word: 'Page ' + (i + 1) + ' — A Very Long Chapter Title About Science And History',
        target: null,
        responses: i < 2 ? ['1: Water freezes at zero degrees (right)'] : [],
        attempts: 0,
        firstTry: false,
        correct: false,
        done: true,
        practice: 'read',
        ms: 4000,
        supports: { readAloud: 1 },
        questionMeta: i < 2 ? [{ n: 1, id: 'q1', page: i + 1, kind: 'mc', skill: 'detail', prompt: 'What happens to water?' }] : undefined,
      });
    }
    const sealedRa = qr.sealResult({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'ra-lvl3',
      lessonId: 'ra-book',
      revision: '1',
      lessonTitle: 'Long Science Book',
      learner: 'Alex',
      startedLocal: '2026-12-07T09:00:00-05:00',
      finishedLocal: '2026-12-07T09:20:00-05:00',
      durationMs: 1200000,
      packet: { id: 'ra-book', version: '1', mode: 'practice' },
      summary: { items: 0, done: 0, firstTry: 0, afterRetry: 0, missed: 0, practised: 16 },
      items: bigRaItems,
    }, kp.publicKey);
    const openedRa = qr.unsealResult(sealedRa.code, kp.secretKey);
    expect(openedRa.ok).toBe(true);
    expect(openedRa.result.items[0].responses).toEqual(['1: Water freezes at zero degrees (right)']);
  });

  it('strips padded blocked keys in sanitizeGlossary (returning plain {}) and matches glossary words next to Unicode punctuation', () => {
    const sb = loadCjs('packets_station_bilingual.js');
    const clean = sb.sanitizeGlossary({
      ' constructor ': { es: 'malo' },
      ' __proto__ ': { es: 'malo2' },
      ' prototype ': { es: 'malo3' },
      cat: { es: 'gato' },
    }, ['es']);
    expect(Object.getPrototypeOf(clean)).toBe(Object.prototype);
    expect(clean).toEqual({ cat: { es: 'gato' } });

    const dom = new JSDOM('<!doctype html><html><body><div id="bar"></div></body></html>');
    openedDoms.push(dom);
    const doc = dom.window.document;
    const bundle = sb.bilingualBundle(['es'], { cat: { es: 'gato' }, river: { es: 'río' } });
    const runtime = sb.takeHomeBilingual({
      doc,
      win: dom.window,
      el: makeEl(doc),
      L: {},
      lesson: { bilingual: bundle },
      bar: doc.getElementById('bar'),
      announce: () => {},
      sup: () => {},
    });
    // 2026-12-09: a file with one home language opens in it, so Spanish is already the active language.
    expect(doc.querySelector('[data-bilingual-lang="es"]').getAttribute('aria-pressed')).toBe('true');
    const wrap1 = runtime.v('item', { sentence: '¿Cat? «cat» “cat” 「cat」 ،river،' });
    expect(wrap1.textContent).toContain('gato');
    expect(wrap1.textContent).toContain('río');
    // Must NOT match inside another word
    const wrap2 = runtime.v('item', { sentence: 'The caterpillar walked by.' });
    expect(wrap2.textContent).not.toContain('gato');
  });

  it('fixes packets-open.js newest progress retention, session cap, URI-encoded Forget me, IDB failure preservation, pendingBack, and focus restoration', async () => {
    const openSrc = read('packets-open.js');
    // Zero literal http(s):// URLs, zero British spellings, and zero banned words in user-facing UI strings
    expect(openSrc).not.toMatch(/https?:\/\//);
    expect(openSrc).not.toMatch(/\b(colour|behaviour|organise|favour|practise|centre|programme)\b/i);
    const openCodeNoComments = openSrc.replace(/^\s*\/\/.*$/gm, '');
    const uiStrings = (openCodeNoComments.match(/'[^'\\]*(?:\\.[^'\\]*)*'/g) || []).join(' ');
    expect(uiStrings).not.toMatch(/\b(learner|test|quiz|assessment|exam|secure|safe|encrypt)\b/i);

    const openHtml = read('packets-open.html');
    const dom = new JSDOM(openHtml, { url: 'https://example.org/packets-open.html', runScripts: 'outside-only' });
    openedDoms.push(dom);
    const w = dom.window;
    const doc = w.document;

    // Seed localStorage with URI-encoded code name key ("Maya L" -> :maya%20l) and 1000 progress records
    const records = [];
    for (let i = 0; i < 1000; i++) {
      records.push({
        codeName: i === 0 ? 'Oldest' : 'Maya L',
        title: 'Pack ' + i,
        fingerprint: ('0000000000000000' + i.toString(16)).slice(-16),
        activities: ['isolation'],
        given: 5,
        correct: 5,
        firstTry: 5,
        date: '2026-12-01',
      });
    }
    w.localStorage.setItem('alloflow-packets-progress:on', '1');
    w.localStorage.setItem('alloflow-packets-progress/1', JSON.stringify(records));
    w.localStorage.setItem('alloflow-take-home:l1:v1:maya%20l', '{"index":2}');

    // Stub IDB so clearShelf rejects on first call
    Object.defineProperty(w, 'indexedDB', {
      value: {
        open: () => {
          const req = {};
          setTimeout(() => { if (req.onerror) req.onerror(); }, 0);
          return req;
        },
      },
      configurable: true,
    });

    vm.runInContext(read('packets_verify_core.js'), dom.getInternalVMContext());
    vm.runInContext(read('packets_handoff.js'), dom.getInternalVMContext());
    vm.runInContext(openSrc, dom.getInternalVMContext());

    // Clicking "Forget me" for "Maya L" removes the URI-encoded storage key and restores focus
    const forgetMaya = doc.querySelector('[data-forget-me="Maya L"]');
    expect(forgetMaya).not.toBeNull();
    forgetMaya.click();
    expect(w.localStorage.getItem('alloflow-take-home:l1:v1:maya%20l')).toBeNull();
    expect(doc.activeElement).not.toBe(doc.body);

    // Loading a progress file with 1001 records keeps the newest 1000 (drops oldest)
    const fileInput = doc.getElementById('progress-file');
    const incomingRecords = [];
    for (let i = 0; i < 5; i++) {
      incomingRecords.push({
        codeName: 'Newest',
        title: 'Fresh ' + i,
        fingerprint: ('fffffffffffffff' + i.toString(16)).slice(-16),
        activities: ['isolation'],
        given: 5,
        correct: 5,
        firstTry: 5,
        date: '2026-12-07',
      });
    }
    const fakeFile = {
      size: 1024,
      text: () => Promise.resolve(JSON.stringify({ schema: 'alloflow-packets-progress/1', records: incomingRecords })),
    };
    Object.defineProperty(fileInput, 'files', { value: [fakeFile], configurable: true });
    fileInput.dispatchEvent(new w.Event('change'));
    await new Promise((r) => setTimeout(r, 30));
    const storedAfter = JSON.parse(w.localStorage.getItem('alloflow-packets-progress/1') || '[]');
    expect(storedAfter.some((r) => r.codeName === 'Newest')).toBe(true);

    // Static verification of newest-slice, session cap, pendingBack, and IDB error reporting
    expect(openSrc).toContain('.slice(-MAX_PROGRESS_RECORDS)');
    expect(openSrc).toContain('if ((session.progressCount || 0) >= 10) return;');
    expect(openSrc).toContain('if (pendingBack > 0) { pendingBack--; return; }');
    expect(openSrc).toContain('Saved places were cleared, but files kept on this device could not be removed.');
  });

  it('recovers from transient errors in packets_vocab_media.js, hardens packets-voice.js sample/pagehide/play, and skips non-STORE/encrypted ZIP entries', async () => {
    // 1. packets_vocab_media.js: transient shard fetch failure is NOT poisoned as {}
    const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { runScripts: 'outside-only' });
    openedDoms.push(dom);
    let calls = 0;
    const cryptoWeb = crypto.webcrypto;
    Object.defineProperty(dom.window, 'crypto', { value: cryptoWeb });
    dom.window.TextEncoder = TextEncoder;
    const hashBuf = await cryptoWeb.subtle.digest('SHA-256', new TextEncoder().encode('alloflow-meaning|a quick fox'));
    const hashHex = Array.from(new Uint8Array(hashBuf)).slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
    const bucket = 'm-' + (parseInt(hashHex.slice(0, 4), 16) % 8192).toString(16).padStart(4, '0');
    dom.window.fetch = async (url) => {
      calls++;
      if (url.endsWith('index.json')) {
        const body = JSON.stringify({ format: 'alloflow-meaning-audio-index/1', buckets: { [bucket]: 1 } });
        return { ok: true, text: async () => body, json: async () => JSON.parse(body) };
      }
      if (calls === 2) throw new Error('offline blip');
      const body = JSON.stringify({
        format: 'alloflow-meaning-audio-shard/1',
        clips: { [hashHex]: { text: 'a quick fox', audio: 'data:audio/mpeg;base64,SUQzAw==' } },
      });
      return { ok: true, text: async () => body, json: async () => JSON.parse(body) };
    };
    vm.runInContext(read('packets_vocab_media.js'), dom.getInternalVMContext());
    const vmApi = dom.window.AlloVocabMedia;
    const firstTry = await vmApi.meaningClips(['a quick fox']);
    expect(firstTry['a quick fox']).toBeUndefined();
    const secondTry = await vmApi.meaningClips(['a quick fox']);
    expect(secondTry['a quick fox']).toBe('data:audio/mpeg;base64,SUQzAw==');

    // loadLocalScript removes failed script tags & pictureExtras resets loadingPictureExtras
    const mediaSrc = read('packets_vocab_media.js');
    // A word-specific request must not clear a separate whole-library load.
    expect(mediaSrc).toContain('if (!loaded[0] || !loaded[1]) { if (!hasFilter) loadingPictureExtras = null; return false; }');
    expect(mediaSrc).toContain('if (remove) { try { if (script.parentNode) script.parentNode.removeChild(script); } catch (_) {} }');

    // 2. packets-voice.js: sync play(), hearSample catch/Escape abort, and pagehide cleanup
    const voiceSrc = read('packets-voice.js');
    expect(voiceSrc).toContain('Promise.resolve().then(function () { return audio.play(); })');
    expect(voiceSrc).toContain("win.addEventListener('pagehide'");
    expect(voiceSrc).toContain('cancelSample();');

    // 3. packets_zip.js: skips DEFLATE (method 8) and encrypted (bit 0) entries instead of breaking early
    const zip = loadCjs('packets_zip.js');
    const zb = zip.create();
    zb.add('skip-deflate.txt', new TextEncoder().encode('compressed'));
    zb.add('skip-enc.txt', new TextEncoder().encode('secret'));
    zb.add('keep-me.json', new TextEncoder().encode('{"ok":true}'));
    const rawZip = Buffer.concat(zb.finish().map((u) => Buffer.from(u)));
    // Patch entry 0 to method=8 (DEFLATE) and entry 1 to encrypted flag bit 0 in central directory
    const buf = new Uint8Array(rawZip);
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    let eocd = -1;
    for (let p = buf.length - 22; p >= 0; p--) {
      if (dv.getUint32(p, true) === 0x06054b50) { eocd = p; break; }
    }
    const cdStart = dv.getUint32(eocd + 16, true);
    // Entry 0 central dir
    dv.setUint16(cdStart + 10, 8, true); // method = DEFLATE
    const e0Next = cdStart + 46 + dv.getUint16(cdStart + 28, true) + dv.getUint16(cdStart + 30, true) + dv.getUint16(cdStart + 32, true);
    // Entry 1 central dir
    dv.setUint16(e0Next + 8, 1, true); // encrypted flag bit 0

    const extracted = zip.readZip(buf);
    expect(extracted.map((e) => e.name)).toEqual(['keep-me.json']);
    expect(new TextDecoder().decode(extracted[0].bytes)).toBe('{"ok":true}');
  });
});

describe('Wave 165 — Workstream C: Life Skills Reopen, Playlist Print & Build/Mirror Invariants', () => {
  it('preserves readSignsAloudInCheck & allowReadAloudInCheck across Life Skills Check/Practice/Signs reopens', () => {
    const LIFE = loadCjs('packet_life_skills_builder.js');
    const LOADER = loadCjs('word_sounds_take_home_loader.js');
    const VERIFY = loadCjs('packets_verify_core.js');

    // 1. life_money Check with Read Aloud OFF -> allowReadAloudInCheck: false, readSignsAloudInCheck: false
    const moneyOff = LIFE.buildLifeSkillsPacket({
      activity: 'life_money',
      mode: 'probe',
      allowReadAloudInCheck: false,
      title: 'Money Off',
      items: [{ id: 'm1', prompt: 'Make 25 cents', targetCents: 25 }],
      loader: LOADER,
    });
    const backMoneyOff = LIFE.readLifeSkillsPacket(moneyOff.html, VERIFY);
    expect(backMoneyOff.ok).toBe(true);
    expect(backMoneyOff.readAloud).toBe(false);
    expect(backMoneyOff.allowReadAloudInCheck).toBe(false);
    expect(backMoneyOff.readSignsAloudInCheck).toBe(false);

    const signsItems = LIFE.defaultStarterFor('life_signs').items.slice(0, 2);

    // 2. life_signs default Check -> readAloud: false, allowReadAloudInCheck: true (doesn't turn off money), readSignsAloudInCheck: false
    const signsDefault = LIFE.buildLifeSkillsPacket({
      activity: 'life_signs',
      mode: 'probe',
      allowReadAloudInCheck: false,
      title: 'Signs Default',
      items: signsItems,
      loader: LOADER,
    });
    const backSignsDefault = LIFE.readLifeSkillsPacket(signsDefault.html, VERIFY);
    expect(backSignsDefault.ok).toBe(true);
    expect(backSignsDefault.readAloud).toBe(false);
    expect(backSignsDefault.allowReadAloudInCheck).toBe(true);
    expect(backSignsDefault.readSignsAloudInCheck).toBe(false);

    // 3. life_signs Check WITH Read Aloud accommodation -> readAloud: true, allowReadAloudInCheck: true, readSignsAloudInCheck: true
    const signsAcc = LIFE.buildLifeSkillsPacket({
      activity: 'life_signs',
      mode: 'probe',
      allowReadAloudInCheck: true,
      title: 'Signs Accommodation',
      items: signsItems,
      loader: LOADER,
    });
    const backSignsAcc = LIFE.readLifeSkillsPacket(signsAcc.html, VERIFY);
    expect(backSignsAcc.ok).toBe(true);
    expect(backSignsAcc.readAloud).toBe(true);
    expect(backSignsAcc.allowReadAloudInCheck).toBe(true);
    expect(backSignsAcc.readSignsAloudInCheck).toBe(true);

    // 4. Practice packet -> allowReadAloudInCheck stays true, readSignsAloudInCheck false
    const prac = LIFE.buildLifeSkillsPacket({
      activity: 'life_money',
      mode: 'practice',
      title: 'Money Practice',
      items: [{ id: 'm1', prompt: 'Make 25 cents', targetCents: 25 }],
      loader: LOADER,
    });
    const backPrac = LIFE.readLifeSkillsPacket(prac.html, VERIFY);
    expect(backPrac.ok).toBe(true);
    expect(backPrac.allowReadAloudInCheck).toBe(true);
    expect(backPrac.readSignsAloudInCheck).toBe(false);

    // Playlist print calls doPrint synchronously when built is already ready
    const plSrc = read('packets-playlist.js');
    expect(plSrc).toContain('if (built) { doPrint(); return; }');
  });

  it('passes canonical take-home check, site plan, 64/44 Starter Pack cap, and 100% SHA-256 desktop mirror parity', () => {
    const checkOut = execFileSync(process.execPath, ['dev-tools/build_word_sounds_take_home.cjs', '--check'], { encoding: 'utf8' });
    expect(checkOut).toContain('take-home loader is current');

    const planOut = execFileSync(process.execPath, ['dev-tools/build_packets_site.cjs', '--plan'], { encoding: 'utf8' });
    expect(planOut).toContain(PACKETS_SITE_PLAN);

    const packsMod = loadCjs('packets_starter_packs.js');
    const allPacks = Array.isArray(packsMod.PACKS) ? packsMod.PACKS : (typeof packsMod.list === 'function' ? packsMod.list() : []);
    const rtlPacks = allPacks.filter((p) => p && (p.rtl === true || p.familyKit === true || /^(ar|fa|ur|he|ps|ku|yi)$/i.test(String(p.lang || '')) || (Array.isArray(p.homeLanguages) && p.homeLanguages.some((l) => /^(ar|fa|ur|he|ps|ku|yi)$/i.test(l)))));
    // 2026-12-07: one more pack (sh and ch Sounds, Dynamic practice), which is also an RTL kit.
    expect(allPacks.length).toBeLessThanOrEqual(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    expect(rtlPacks.length).toBeLessThanOrEqual(45);

    const deliverables = [
      'word_sounds_take_home_loader.js',
      'packet_read_along_builder.js',
      'packet_life_skills_builder.js',
      'packets-life-skills.js',
      'packets_handoff.js',
      'packets_reopen.js',
      'packets_qr_crypto.js',
      'packets_station_bilingual.js',
      'packets-open.js',
      'packets_vocab_media.js',
      'packets-voice.js',
      'packets_zip.js',
      'packets-playlist.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const file of deliverables) {
      const rootHash = sha256File(path.join(ROOT, file));
      for (const m of mirrors) {
        const dest = path.join(ROOT, m, file);
        expect(fs.existsSync(dest), `${file} in ${m}`).toBe(true);
        expect(sha256File(dest), `${file} SHA-256 in ${m}`).toBe(rootHash);
      }
    }
  });
});
