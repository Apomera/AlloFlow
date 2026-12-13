// 2026-12-12 (Wave 4): Direct Instruction flow enhancements across:
// 1) Closed-loop Vocabulary teaching responsiveness in Add up results
// 2) One-click Results -> Teacher script (&script=1 / openScript) handoffs for Vocab, Quick Naming, and Maze
// 3) Practice-only graduated scaffolds in Read & Match (decoding), Sound Mapping (mapping), and Missing Letter (missing_letter)
// 4) Opt-in Guided-tier Direct Instruction warm-ups in Make for my class
// 5) Unit Playlist Direct Instruction Teacher Launch Guide + Classroom Bundle + Together/Device surfacing
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextEncoder, TextDecoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const reader = require('../packets_results_reader.js');
const cards = require('../packets-print-cards.js');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { loader } = tool.loadParts();
const decodingAdapter = require('../word_sounds_take_home/adapters/decoding.js');
const mappingAdapter = require('../word_sounds_take_home/adapters/mapping.js');
const missingLetterAdapter = require('../word_sounds_take_home/adapters/missing_letter.js');

const read = (rel) => readFileSync(rel, 'utf8');
const wait = (ms = 20) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(pred, timeoutMs = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = pred();
    if (val) return val;
    await wait(25);
  }
  return pred();
}
const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

function makeAdapterCtx(dom, opts = {}) {
  const doc = dom.window.document;
  const root = doc.createElement('div');
  doc.body.appendChild(root);
  let tries = 0;
  let done = false;
  const supports = [];
  const played = [];
  const announcements = [];
  const el = (tag, attrs, children) => {
    const node = doc.createElement(tag);
    if (attrs && typeof attrs === 'object') {
      Object.keys(attrs).forEach((k) => {
        const v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'text') node.textContent = String(v);
        else if (k === 'on') Object.keys(v).forEach((ev) => node.addEventListener(ev, v[ev]));
        else if (v === true) node.setAttribute(k, '');
        else node.setAttribute(k, String(v));
      });
    }
    if (Array.isArray(children)) {
      children.forEach((c) => {
        if (c == null) return;
        node.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
      });
    }
    return node;
  };
  const fmt = (tpl, vars) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? String(vars[k]) : ''));
  const ctx = {
    root,
    el,
    fmt,
    L: Object.assign({ hear_question: 'Hear the question', hear_word: 'Hear the word' }, opts.labels || {}),
    check: !!opts.check,
    helpPlan: opts.helpPlan || null,
    noFocus: true,
    isDone: () => done,
    attempts: () => tries,
    image: (id) => 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>').toString('base64') + '#' + id,
    play: (clip, rate) => { played.push({ clip, rate: rate == null ? 1 : rate }); return Promise.resolve(true); },
    playAll: (clips) => { played.push({ clips, rate: 1 }); return Promise.resolve(true); },
    support: (name) => { supports.push(name); },
    announce: (msg) => { announcements.push(msg); },
    answer: (_val, right) => {
      tries += 1;
      if (right) { done = true; return 'correct'; }
      if (opts.check || tries >= 2) { done = true; return 'missed'; }
      return 'retry';
    },
  };
  return { ctx, root, supports, played, announcements };
}

describe('1. Closed-loop Vocabulary teaching responsiveness in Add up results', () => {
  it('aggregates taughtWord and afterTeaching into Held, Partly, Not yet, and Taught not checked (Practice only)', () => {
    const sessions = [
      {
        mode: 'practice',
        learner: 'Maya',
        items: [
          // habitat: taught, then right on first try -> Held
          { activity: 'vocab_word', word: 'habitat', target: 'habitat', correct: false, firstTry: false, supports: { taughtWord: 1 } },
          { activity: 'vocab_meaning', word: 'habitat', target: 'natural home of an animal', correct: true, firstTry: true, supports: { afterTeaching: 1 } },
          // predator: taught, then right on retry -> Partly
          { activity: 'vocab_word', word: 'predator', target: 'predator', correct: false, firstTry: false, supports: { taughtWord: 1 } },
          { activity: 'vocab_meaning', word: 'predator', target: 'animal that hunts', correct: true, firstTry: false, supports: { afterTeaching: 1 } },
          // adapt: taught, then missed again -> Not yet
          { activity: 'vocab_word', word: 'adapt', target: 'adapt', correct: false, firstTry: false, supports: { taughtWord: 1 } },
          { activity: 'vocab_blank', word: 'adapt', target: 'adapt', correct: false, firstTry: false, supports: { afterTeaching: 1 } },
          // migrate: taught, no later item -> Taught, not checked
          { activity: 'vocab_meaning', word: 'migrate', target: 'move to another region', correct: false, firstTry: false, supports: { taughtWord: 1 } },
        ],
      },
      {
        // Check mode sessions must be ignored completely.
        mode: 'probe',
        learner: 'Maya',
        items: [
          { activity: 'vocab_meaning', word: 'fossil', target: 'remains in rock', correct: false, firstTry: false, supports: { taughtWord: 1 } },
        ],
      },
    ];

    const rep = reader.vocabTeachingResponsiveness(sessions);
    expect(rep.hasData).toBe(true);
    expect(rep.disclaimer).toContain('Classroom practice counts only');
    expect(rep.taughtWords.map((r) => [r.word, r.verdict])).toEqual([
      ['adapt', 'Not yet'],
      ['predator', 'Partly'],
      ['migrate', 'Taught, not checked'],
      ['habitat', 'Held'],
    ]);
    expect(rep.taughtWords.some((r) => r.word === 'fossil')).toBe(false);
    expect(rep.wordsToWorkOn).toEqual(['adapt', 'predator']);
    expect(rep.anyNotChecked).toBe(true);
    expect(rep.note).toContain('At the end, go over the missed questions once more');
    expect(rep.summaryLine).toContain('Words taught on screen: 4');

    const csv = reader.vocabTeachingCsv(sessions, 'Maya');
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"student","word","times_taught","after_first_try","after_right_with_help","after_missed","after_total","outcome","notes"');
    expect(csv).toContain('"Maya","adapt","1","0","0","1","1","Not yet"');
    expect(csv).toContain('"Maya","habitat","1","1","0","0","1","Held"');
  });

  it('renders Response to vocabulary teaching card and sibling Teacher script links in packets-results.js', async () => {
    const html = read('packets-results.html');
    const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://site.test/packets-results.html' });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:test';
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(20);

    const payload = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'voc-w4-1',
      packetId: 'vocab-w4-practice',
      packetVersion: '1',
      mode: 'practice',
      learner: 'Maya',
      startedAt: '2026-12-12T10:00:00Z',
      finishedAt: '2026-12-12T10:03:00Z',
      durationS: 180,
      items: [
        { itemId: 'vocab_word-01', activity: 'vocab_word', activityTitle: 'Meaning to word', scored: true, word: 'adapt', target: 'adapt', responses: ['prey', 'habitat'], correct: false, firstTry: false, tries: 2, timeMs: 4200, supports: { taughtWord: 1 } },
        { itemId: 'vocab_meaning-01', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'adapt', target: 'change to fit', responses: ['hunt', 'move'], correct: false, firstTry: false, tries: 2, timeMs: 4100, supports: { afterTeaching: 1 } },
        { itemId: 'vocab_word-02', activity: 'vocab_word', activityTitle: 'Meaning to word', scored: true, word: 'habitat', target: 'habitat', responses: ['adapt', 'prey'], correct: false, firstTry: false, tries: 2, timeMs: 3900, supports: { taughtWord: 1 } },
        { itemId: 'vocab_meaning-02', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'habitat', target: 'natural home', responses: ['natural home'], correct: true, firstTry: true, tries: 1, timeMs: 2500, supports: { afterTeaching: 1 } },
      ],
    };
    const makeFile = (name, obj) => {
      const bytes = new TextEncoder().encode(JSON.stringify(obj));
      return { name, size: bytes.byteLength, _bytes: bytes };
    };
    const payloadSam = Object.assign({}, payload, { sessionId: 'voc-w4-2', learner: 'Sam' });
    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', { value: [makeFile('maya-vocab.json', payload), makeFile('sam-vocab.json', payloadSam)], configurable: true });
    fileInput.dispatchEvent(new w.Event('change'));
    await wait(80);

    // Group view: sibling Teacher script link for missed vocab
    const groupVocScript = d.querySelector('#view-group [data-vocab-script="1"]');
    expect(groupVocScript).toBeTruthy();
    expect(groupVocScript.getAttribute('href')).toContain('packets-vocab.html#rehearse=');
    expect(groupVocScript.getAttribute('href')).toContain('&script=1');

    // Switch to One student view
    const oneStudentRadio = d.querySelector('input[name="view"][value="learner"]');
    expect(oneStudentRadio).toBeTruthy();
    oneStudentRadio.checked = true;
    oneStudentRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    await waitUntil(() => d.querySelector('[data-vocab-teaching-summary="1"]'), 2000);

    const card = d.querySelector('[data-vocab-teaching-summary="1"]');
    expect(card).toBeTruthy();
    expect(card.textContent).toContain('Response to vocabulary teaching');
    expect(card.textContent).toContain('Classroom practice counts only');
    expect(card.textContent).toContain('adapt');
    expect(card.textContent).toContain('Not yet');
    expect(card.textContent).toContain('habitat');
    expect(card.textContent).toContain('Held');
    const scriptLink = card.querySelector('[data-vocab-teaching-script="1"]');
    expect(scriptLink).toBeTruthy();
    expect(scriptLink.getAttribute('href')).toBe('packets-vocab.html#rehearse=adapt&script=1');
    expect(card.querySelector('[data-vocab-teaching-csv]')).toBeTruthy();
    const learnerVocScript = d.querySelector('#view-learner [data-vocab-script="1"]');
    expect(learnerVocScript).toBeTruthy();
  });
});

describe('2. One-click Results -> Teacher script (&script=1 / openScript) handoffs', () => {
  it('opens Vocabulary Teacher script automatically on #rehearse=...&script=1 in Practice mode', async () => {
    const html = read('packets-vocab.html');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-vocab.html#rehearse=habitat,predator,prey,adapt&script=1',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:vocab-test';
    w.URL.revokeObjectURL = () => {};
    let openedState = null;
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else w.eval(read(src));
      if (src === 'packets-print-cards.js' && w.AlloPacketPrintCards) {
        const orig = w.AlloPacketPrintCards.openVocabDiScript;
        w.AlloPacketPrintCards.openVocabDiScript = (st) => { openedState = st; return orig(st); };
      }
    }
    await waitUntil(() => openedState, 4000);

    expect(openedState).toBeTruthy();
    expect(openedState.mode).toBe('practice');
    expect(openedState.entries.map((e) => e.word)).toEqual(['habitat', 'predator', 'prey', 'adapt']);
  });

  it('opens Quick Naming Teacher script automatically on #rehearse=b,d&script=1 with Incremental Rehearsal', async () => {
    const html = read('packets-symbol-runner.html');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-symbol-runner.html#rehearse=b,d&script=1',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:sr-test';
    w.URL.revokeObjectURL = () => {};
    let openedSr = null;
    w.AlloPacketPrintCards = Object.assign({}, cards.create(d, w), {
      openSymbolRunnerDiScript: (st) => { openedSr = st; },
    });
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(60);

    expect(openedSr).toBeTruthy();
    expect(openedSr.mode).toBe('practice');
    expect(openedSr.rehearsal).toBe(true);
    expect(openedSr.knownSymbols.length).toBeGreaterThanOrEqual(3);
  });

  it('opens Maze Teacher script automatically on Practice draft with openScript:true, and blocks Check drafts', async () => {
    const html = read('packets-maze.html');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-maze.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:maze-test';
    w.URL.revokeObjectURL = () => {};
    let openedMaze = null;
    w.AlloPacketPrintCards = Object.assign({}, cards.create(d, w), {
      openMazeDiScript: (st) => { openedMaze = st; },
    });
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(30);

    // Check-mode draft must NOT open script
    w.AlloMazePrint.applyDraft({ kind: 'cbm_maze', recommendedForm: 'B', mode: 'probe', openScript: true });
    await wait(40);
    expect(openedMaze).toBeNull();

    // Practice-mode draft with openScript:true opens script once
    w.AlloMazePrint.applyDraft({ kind: 'cbm_maze', recommendedForm: 'B', mode: 'practice', openScript: true });
    await wait(40);
    expect(openedMaze).toBeTruthy();
    expect(openedMaze.mode).toBe('practice');
  });
});

describe('3. Practice-only graduated scaffolds in decoding, mapping, and missing_letter', () => {
  it('decoding.js shows visual-only sound chunks on Try-1 miss in Practice, never speaks word, and stays absent in Check mode', () => {
    const env = {
      word: 'ship',
      packClip: () => null,
      packImage: (w) => 'data:image/png;base64,AA==' + w,
      image: (uri) => 'img-' + uri.slice(-4),
    };
    const prep = decodingAdapter.prepare({
      word: 'ship',
      activityItems: {
        decoding: { choices: ['ship', 'cat', 'dog'] },
        mapping: { graphemes: ['sh', 'i', 'p'] },
      },
    }, env);
    expect(prep.item.chunks).toEqual(['sh', 'i', 'p']);
    expect(prep.item.answerAudio).toEqual([]);

    // Practice mode
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom.window);
    const { ctx, root, supports, played } = makeAdapterCtx(dom, { labels: decodingAdapter.labels, check: false });
    decodingAdapter.render(prep.item, ctx);
    const scaffold = root.querySelector('[data-decoding-scaffold="1"]');
    expect(scaffold).toBeTruthy();
    expect(scaffold.hidden).toBe(true);
    const buttons = [...root.querySelectorAll('ul.choices button')];
    buttons[1].click(); // wrong pick ('cat')
    expect(scaffold.hidden).toBe(false);
    expect(supports).toContain('decodingScaffold');
    expect(played).toEqual([]); // visual-only: NEVER speaks the word
    const dots = [...scaffold.querySelectorAll('.decode-chunk-dot')].map((n) => n.textContent);
    expect(dots).toEqual(['\u2014', '\u2022', '\u2022']);

    // Check mode: completely absent
    const domC = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(domC.window);
    const checkRun = makeAdapterCtx(domC, { labels: decodingAdapter.labels, check: true, helpPlan: { mode: 'check' } });
    decodingAdapter.render(prep.item, checkRun.ctx);
    expect(checkRun.root.querySelector('[data-decoding-scaffold="1"]')).toBeNull();
  });

  it('mapping.js shows per-slot ok/check status and Hint: first sound after Try-1 miss in Practice only', () => {
    const item = {
      word: 'cat',
      target: 'c a t',
      graphemes: ['c', 'a', 't'],
      chips: [
        { text: 'a', audio: 'clip_a' },
        { text: 'c', audio: 'clip_c' },
        { text: 't', audio: 'clip_t' },
      ],
      wordAudio: 'clip_word',
      promptAudio: 'clip_prompt',
    };

    // Practice mode: place c (right), t (wrong), a (wrong)
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom.window);
    const { ctx, root, supports, played } = makeAdapterCtx(dom, { labels: mappingAdapter.labels, check: false });
    mappingAdapter.render(item, ctx);
    const hintBtn = root.querySelector('[data-mapping-hint="1"]');
    expect(hintBtn).toBeTruthy();
    expect(hintBtn.hidden).toBe(true);

    const tile = (i) => root.querySelector('[data-map-tile="' + i + '"]');
    const slot = (i) => root.querySelector('[data-map-slot="' + i + '"]');
    tile(1).click(); slot(0).click(); // c -> slot 0 (right)
    tile(2).click(); slot(1).click(); // t -> slot 1 (wrong)
    tile(0).click(); slot(2).click(); // a -> slot 2 (wrong)

    expect(slot(0).getAttribute('data-slot-status')).toBe('ok');
    expect(slot(0).textContent).toBe('c'); // textContent untouched
    expect(slot(1).getAttribute('data-slot-status')).toBe('check');
    expect(slot(2).getAttribute('data-slot-status')).toBe('check');
    expect(hintBtn.hidden).toBe(false);

    played.length = 0;
    hintBtn.click();
    expect(supports).toContain('firstSoundHint');
    expect(slot(0).getAttribute('data-slot-hint')).toBe('1');
    expect(played.some((p) => p.clip === 'clip_c')).toBe(true);

    // Check mode: absent
    const domC = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(domC.window);
    const checkRun = makeAdapterCtx(domC, { labels: mappingAdapter.labels, check: true, helpPlan: { mode: 'check' } });
    mappingAdapter.render(item, checkRun.ctx);
    expect(checkRun.root.querySelector('[data-mapping-hint="1"]')).toBeNull();
    checkRun.root.querySelector('[data-map-tile="1"]').click(); checkRun.root.querySelector('[data-map-slot="0"]').click();
    checkRun.root.querySelector('[data-map-tile="2"]').click(); checkRun.root.querySelector('[data-map-slot="1"]').click();
    checkRun.root.querySelector('[data-map-tile="0"]').click(); checkRun.root.querySelector('[data-map-slot="2"]').click();
    expect(checkRun.root.querySelector('[data-slot-status]')).toBeNull();
  });

  it('missing_letter.js unlocks Hear it slowly and position cue after Try-1 miss in Practice only', () => {
    const item = {
      letters: ['c', '', 't'],
      hiddenIndex: 1,
      options: ['a', 'e', 'i'],
      target: 'a',
      wordAudio: 'clip_cat',
      promptAudio: 'clip_prompt',
    };

    // Practice mode
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom.window);
    const { ctx, root, supports, played } = makeAdapterCtx(dom, { labels: missingLetterAdapter.labels, check: false });
    missingLetterAdapter.render(item, ctx);
    const cueBox = root.querySelector('[data-missing-letter-cue="1"]');
    const slowBtn = root.querySelector('[data-missing-letter-slow="1"]');
    expect(cueBox).toBeTruthy();
    expect(cueBox.hidden).toBe(true);
    expect(cueBox.textContent).toContain('middle sound');

    // Wrong pick 'e' + Check answer
    const choiceBtns = [...root.querySelectorAll('ul.row button')];
    choiceBtns[1].click();
    root.querySelector('button.primary').click();
    expect(cueBox.hidden).toBe(false);
    slowBtn.click();
    expect(supports).toContain('slowWordCue');
    expect(played).toContainEqual({ clip: 'clip_cat', rate: 0.75 });

    // Check mode: absent
    const domC = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(domC.window);
    const checkRun = makeAdapterCtx(domC, { labels: missingLetterAdapter.labels, check: true, helpPlan: { mode: 'check' } });
    missingLetterAdapter.render(item, checkRun.ctx);
    expect(checkRun.root.querySelector('[data-missing-letter-cue="1"]')).toBeNull();
    expect(checkRun.root.querySelector('[data-missing-letter-slow="1"]')).toBeNull();
  });
});

describe('4. Guided-tier Direct Instruction warm-up option in Make for my class', () => {
  it('defaults unchecked in packets-class.html and wires previewWords / fadeAfter:2 only when guidedDi:true on Guided tier', async () => {
    const html = read('packets-class.html');
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://site.test/packets-class.html' });
    opened.push(dom.window);
    const w = dom.window, d = w.document;
    const cb = d.getElementById('guided-di-warmups');
    expect(cb).toBeTruthy();
    expect(cb.checked).toBe(false);
    expect(d.getElementById('guided-di-wrap').hidden).toBe(true);

    // Load build dependencies to test packets_class_build.js directly
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.AlloWordSoundsTakeHome = loader;
    w.eval(read('packets_station_bilingual.js'));
    w.eval(read('packets_class_levels.js'));
    w.eval(read('packets_class.js'));
    w.eval(read('packet_vocab_builder.js'));
    w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
    if (w.AlloVocabBank && !w.AlloVocabBank.ensureForWords) w.AlloVocabBank.ensureForWords = async () => {};
    w.AlloPacketAudioKit = { getMp3: () => Promise.resolve(), wavUriToMp3Uri: (u) => Promise.resolve(u) };
    let capturedWsOpts = null;
    w.AlloPacketBuilder = {
      buildPacket: async (opts) => {
        capturedWsOpts = opts;
        const lesson = {
          schema: loader.LESSON_SCHEMA || 1,
          player: loader.PLAYER || 'word-sounds-take-home',
          lessonId: 'ws-test',
          revision: '1',
          language: 'en',
          title: opts.title || 'Blend Sounds',
          mode: 'practice',
          activityTitles: { [opts.activities[0]]: opts.title || 'Blend Sounds' },
          blocks: [{
            activity: opts.activities[0],
            items: opts.words.map((wd) => ({ id: wd, word: wd, target: wd, sounds: [], choices: [{ text: wd }] })),
          }],
          feedback: { correct: [], retry: null },
          audio: {},
          images: {},
          helpPlan: opts.helpPlan || undefined,
        };
        const builtHtml = opts.loader.buildHtml(lesson, { core: tool.loadParts().core });
        return { html: builtHtml, lesson };
      },
      withCodeName: (h) => h,
    };
    w.AlloModules = { WordSoundsPhonemes: {}, WordSoundsPronunciations: {}, WordSoundsWordlist: {} };
    w.createWordSoundsCore = () => ({ trimChoices: ({ options }) => options, soundCloseness: () => 0, wordCloseness: () => 0 });
    w.fetch = async () => ({ ok: true, json: async () => ({}) });
    w.AlloVocabMedia = { clips: async () => ({}) };
    w.eval(read('packets_class_build.js'));

    // Vocabulary Guided tier: off vs on
    const vocOff = await w.AlloPacketClassBuild.make(
      { focus: 'vocab_meaning', difficulty: 'guided', count: 4, language: 'en' },
      { words: 'habitat, predator, prey, adapt', guidedDi: false },
      'pkt-voc-off'
    );
    expect(vocOff.guidedDiWarmup).toBe('');
    expect(vocOff.lesson.previewWords).toBeUndefined();

    const vocOn = await w.AlloPacketClassBuild.make(
      { focus: 'vocab_meaning', difficulty: 'guided', count: 4, language: 'en' },
      { words: 'habitat, predator, prey, adapt', guidedDi: true },
      'pkt-voc-on'
    );
    expect(vocOn.guidedDiWarmup).toBe('preview');
    expect(vocOn.lesson.previewWords && vocOn.lesson.previewWords.rows.length).toBe(4);

    // Non-guided Vocabulary must NOT get preview even if guidedDi:true
    const vocCore = await w.AlloPacketClassBuild.make(
      { focus: 'vocab_meaning', difficulty: 'core', count: 4, language: 'en' },
      { words: 'habitat, predator, prey, adapt', guidedDi: true },
      'pkt-voc-core'
    );
    expect(vocCore.guidedDiWarmup).toBe('');
    expect(vocCore.lesson.previewWords).toBeUndefined();

    // Sound skill Guided tier: blending gets fadeAfter: 2 only when guidedDi:true
    capturedWsOpts = null;
    const sndOff = await w.AlloPacketClassBuild.make(
      { focus: 'blending', difficulty: 'guided', count: 4, language: 'en' },
      { words: 'cat, hat, bat, mat', guidedDi: false },
      'pkt-snd-off'
    );
    expect(sndOff.guidedDiWarmup).toBe('');
    expect(capturedWsOpts.helpPlan).toBeUndefined();

    capturedWsOpts = null;
    const sndOn = await w.AlloPacketClassBuild.make(
      { focus: 'blending', difficulty: 'guided', count: 4, language: 'en' },
      { words: 'cat, hat, bat, mat', guidedDi: true },
      'pkt-snd-on'
    );
    expect(sndOn.guidedDiWarmup).toBe('fade2');
    expect(capturedWsOpts.helpPlan).toEqual({ mode: 'practice', fadeAfter: 2 });
  });
});

describe('5. Unit Playlist Direct Instruction Teacher Launch Guide', () => {
  it('builds a 4-section Unit Playlist script with Check-stage boundaries, strict CSP HTML, and blocks all-Check playlists', () => {
    const mixed = cards.buildPlaylistDiScriptModel({
      title: 'Week 4 Ecosystems Unit',
      stages: [
        { index: 1, label: 'Blend Sounds', activity: 'blending', domain: 'Phonics', mode: 'practice', itemCount: 6 },
        { index: 2, label: 'Vocabulary Practice', activity: 'vocab_meaning', domain: 'Vocabulary', mode: 'practice', itemCount: 8 },
        { index: 3, label: 'CBM-Maze Check', activity: 'maze', domain: 'Reading', mode: 'probe', itemCount: 15 },
      ],
      adaptiveScaffold: true,
      homeLanguages: ['es'],
      stationMode: true,
    });
    expect(mixed.empty).toBe(false);
    expect(mixed.sections).toHaveLength(4);
    const stageItems = mixed.sections[1].items;
    expect(stageItems[0].tally).toBe(true);
    expect(stageItems[1].tally).toBe(true);
    expect(stageItems[2].tally).toBe(false); // Check stage has no tally
    expect(stageItems[2].secondary).toContain('neutral directions only');

    const text = cards.playlistDiScriptToText(mixed);
    expect(text).toContain('LAUNCH THE UNIT ARC');
    expect(text).toContain('STAGE-BY-STAGE DIRECT INSTRUCTION CUES');
    expect(text).toContain('Stage 1: Blend Sounds');
    expect(text).toContain('Stage 3: CBM-Maze Check');
    // Check stage row must NOT carry [+][-] tally boxes in plain text
    const stage3Line = text.split('\n').find((l) => l.includes('Stage 3: CBM-Maze Check'));
    expect(stage3Line).toBeTruthy();
    expect(stage3Line).not.toContain('[ + ]');
    const stage1Line = text.split('\n').find((l) => l.includes('Stage 1: Blend Sounds'));
    expect(stage1Line).toContain('[ + ]');

    const html = cards.buildPlaylistDiScriptHtml(mixed);
    expect(html).toContain("default-src 'none'");
    expect(html).toContain('Week 4 Ecosystems Unit');

    const allCheck = cards.buildPlaylistDiScriptModel({
      title: 'Benchmark Battery',
      stages: [
        { index: 1, label: 'CBM-Maze Check', activity: 'maze', mode: 'probe', itemCount: 15 },
      ],
    });
    expect(allCheck.empty).toBe(true);
    expect(allCheck.isCheckMode).toBe(true);
    expect(allCheck.sections).toEqual([]);
  });

  it('keeps packets-playlist.html #file-count untouched (lazy-loaded print-cards), wires Teacher script in Together mode, and bundles 04-Unit-Teacher-Script.html', () => {
    const html = read('packets-playlist.html');
    expect(html).toContain('id="print-pl-di-script"');
    expect(html).not.toMatch(/<script[^>]+packets-print-cards\.js/i);
    expect(html).not.toMatch(/<link[^>]+packets-print-cards\.css/i);
    expect(read('packets-page.js')).toContain('#print-pl-di-script');
    expect(read('packets-playlist.js')).toContain('04-Unit-Teacher-Script.html');
  });
});

describe('6. Wave 4 static hygiene (zero banned words, zero //word.word, zero AI mentions)', () => {
  const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

  it('keeps Wave 4 scripts and models free of British/banned wording and accidental URL comments', () => {
    const plText = cards.playlistDiScriptToText({
      title: 'Literacy Unit',
      stages: [
        { index: 1, label: 'Read-Along', activity: 'read_along', domain: 'Reading', mode: 'practice', itemCount: 10 },
      ],
    });
    expect(plText).not.toMatch(BRITISH);
    expect(plText).not.toMatch(/\bAI\b/);

    for (const file of [
      'word_sounds_take_home/adapters/decoding.js',
      'word_sounds_take_home/adapters/mapping.js',
      'word_sounds_take_home/adapters/missing_letter.js',
      'packets_results_reader.js',
      'packets_class_build.js',
      'packets-playlist.js',
      'packets-page.js',
    ]) {
      const src = read(file);
      expect(src, file + ' should not contain //word.word').not.toMatch(/\/\/[a-z]+\.[a-z]+/i);
    }
  });
});
