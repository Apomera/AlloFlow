import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto, createHash } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM, VirtualConsole } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

// "Open a practice file" (packets-open.html, packets-open.js, packets-open.css, packets_handoff.js), 2026-11-12: a
// practice file or a check run on a phone or a tablet. Part 1 reads the page as text, by the rules
// tests/packets_site_pages.test.js applies to the other pages. Part 2 runs it in jsdom with real built files: what it
// says about a file, the sandboxed frame it runs the file in, the place it keeps for the file (and refuses to give to
// another file), the results file it saves for it, and "Change this file". The file's side of the place and the
// results is in tests/packets_open_bridge.test.js; a real Chromium and WebKit pass is described in the report of
// 2026-11-12 (C:\tmp\packets_build_1111\open_page).
const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const PAGE = 'packets-open.html';
const SCRIPT = 'packets-open.js';
// 2026-12-13 (47369aed58): the page also loads its live turn-in part, packets_mailbox_lite_turnin.js (same site, deferred).
const STYLES = ['packets.css', 'packets-open.css', 'packets-guided-reader.css'];
const SCRIPTS = ['packets-page.js', 'packets_guided_reader.js', 'packets_studio_helpers.js', 'packets_verify_core.js', 'packets_handoff.js', 'packets_mailbox_lite_turnin.js', SCRIPT];
const RULE = "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src data: blob:; font-src data:; "
  + "frame-src blob:; form-action 'none'; base-uri 'none'; connect-src https://script.google.com https://script.googleusercontent.com";
const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const NAME = 'AlloFlow Packets';
const parse = (file) => new JSDOM(read(file)).window.document;
// The code without its comments (the comments say what the code does, in plain words, and may name what it never does).
const code = (file) => read(file).split(/\r?\n/).filter((line) => !/^\s*\/\//.test(line)).join(' ');

// Files made with the real loader and builders.
const g = { crypto: webcrypto }; g.window = g;
new Function('window', read('word_sounds_take_home_loader.js')).call(g, g);
const TH = g.AlloWordSoundsTakeHome;
const PC = require('../packet_check_builder.js');
const MP = require('../packet_math_practice_builder.js');
const V = require('../packet_vocab_builder.js');
const bank = require('./fixtures/packets_vocab_bank_fixture.js');
const core = new Function(read('word_sounds_core.js') + ';return createWordSoundsCore();')();
const wav = (tag) => { const b = Buffer.alloc(64); b.write('RIFF'); b.write('WAVE', 8); b.write(String(tag).slice(0, 8), 44); return b.toString('base64'); };
const uri = (tag) => 'data:audio/wav;base64,' + wav(tag);
const BANKS = { isolation: { '1st': uri('q1'), '2nd': uri('q2'), '3rd': uri('q3') }, phonemes: { k: uri('k'), a: uri('a'), t: uri('t'), m: uri('m'), p: uri('p'), s: uri('s') },
  instructions: { fb_great_job: uri('gj'), fb_try_again_listen: uri('ta') } };
const word = (w, position, correct, options) => ({ word: w, targetWord: w, term: w, _ttsAssets: { [w]: { mime: 'audio/wav', base64: wav(w) } }, activityItems: { isolation: { position, correctSound: correct, options } } });
const WORDS_FILE = TH.buildHtml(TH.lessonFromPack([word('cat', 0, 'k', ['k', 'a', 't', 'm']), word('map', 2, 'p', ['m', 'a', 'p', 's'])], { core, banks: BANKS, title: 'Short a', lessonId: 'L-open-page' }).lesson, { core });
const CHECK_FILE = PC.buildCheckPacket({ lesson: PC.lessonFromMathProblems({ title: 'Facts to 20', problems: PC.parseProblems('7+8,12-5,3+4'), timeLimitS: 60 }), loader: TH }).html;
const MATH_FILE = MP.buildMathPracticePacket({ lesson: MP.lessonFromMathPractice({ loader: TH, mode: 'ccc', factSet: 'mul-7' }), loader: TH }).html;
await bank.load();
const vocabRows = V.draftRows({ words: V.parseWords('habitat, predator, prey, cell').words, bank });
const VOCAB_FILE = V.buildVocabPacket({ lesson: V.lessonFromVocab({ loader: TH, rows: vocabRows, types: ['meaning'], mode: 'practice' }), loader: TH, rows: vocabRows, bank }).html;
// A file made before the place could be kept on this page: the same file without the code that reads the data block.
// 2026-11-13: its rule names its script's hash, as a file made then does (the page calls a file whose script its rule
// does not name damaged: tests/packets_robustness_2026_11_13.test.js).
const reseal = (html) => { const at = indexOfOrThrow(html, '<script>') + 8; const s = html.slice(at, indexOfOrThrow(html, '</script>', { from: at })); return html.replace(/'sha256-[A-Za-z0-9+/=]+'/g, "'sha256-" + createHash('sha256').update(s, 'utf8').digest('base64') + "'"); };
const OLDER_FILE = reseal(WORDS_FILE.split("getElementById('packet-store-snapshot')").join("getElementById('x')"));
const KEY = 'alloflow-take-home:L-open-page:' + JSON.parse(/var lesson=(.*);\nvar labels=/.exec(WORDS_FILE)[1]).revision;
const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

// ---------------------------------------------------------------------------
// 1. The page as a file
// ---------------------------------------------------------------------------
describe('the page as a file', () => {
  const doc = parse(PAGE);
  it('carries its rule before anything is loaded, loads only its own files, and has no inline code', () => {
    const meta = doc.querySelector('meta[http-equiv="Content-Security-Policy"]');
    expect(meta.getAttribute('content')).toBe(RULE);
    const head = [...doc.head.children];
    expect(head.slice(0, head.indexOf(meta)).every((node) => node.tagName === 'META')).toBe(true); // allow-raw-slice: array index lookup
    expect([...doc.querySelectorAll('script')].map((s) => s.getAttribute('src'))).toEqual(SCRIPTS);
    expect([...doc.querySelectorAll('script')].every((s) => s.defer && !s.textContent.trim())).toBe(true);
    expect([...doc.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.getAttribute('href'))).toEqual(STYLES);
    expect([...doc.querySelectorAll('link[rel=icon]')].map((l) => l.getAttribute('href'))).toEqual(['packets-mark.svg']);
    expect(doc.querySelectorAll('style, [style]')).toHaveLength(0);
    for (const node of doc.querySelectorAll('*')) for (const a of node.attributes) expect(/^on/i.test(a.name), node.tagName + ' ' + a.name).toBe(false);
    // The two addresses are the class mailbox's, in the rule only; the page's own code fetches nothing.
    expect((read(PAGE).match(/https?:\/\/[^\s"';]+/g) || [])).toEqual(['https://script.google.com', 'https://script.googleusercontent.com']);
    for (const file of [SCRIPT, 'packets_handoff.js', 'packets-open.css']) expect(read(file), file).not.toMatch(/https?:\/\/|\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|innerHTML|document\.write|\beval\s*\(|new Function|\.cookie\b/);
    // The frame: scripts and downloads, never the site's origin.
    expect(read(SCRIPT)).toContain("frame.setAttribute('sandbox', 'allow-scripts allow-downloads');");
    expect(code(SCRIPT) + read(PAGE).replace(/<!--[\s\S]*?-->/g, '')).not.toContain('allow-same-origin');
    expect(read(SCRIPT)).not.toMatch(/allow-(?:popups|top-navigation|forms|modals)/);
  });

  it('has one h1, headings in order, a name for every control, landmarks, and the product name once', () => {
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
    // 2026-11-14 (T1): packets-open.html is named "Open a practice file or check" because it runs checks too.
    expect(doc.querySelector('h1').textContent).toBe('Open a practice file or check');
    expect(read(PAGE).split(NAME).length - 1).toBe(1);
    expect(doc.getElementById('product-name').textContent).toBe(NAME);
    const levels = [...doc.querySelectorAll('h1, h2, h3')].map((n) => Number(n.tagName[1]));
    expect(levels[0]).toBe(1);
    levels.forEach((level, i) => { if (i) expect(level - levels[i - 1]).toBeLessThanOrEqual(1); });
    for (const node of doc.querySelectorAll('input, button')) {
      const named = node.getAttribute('aria-label') || node.textContent.trim();
      expect(!!named, node.outerHTML.slice(0, 80)).toBe(true);
      if (node.tagName === 'BUTTON') expect(node.getAttribute('type')).toBe('button');
    }
    for (const node of doc.querySelectorAll('[aria-describedby], [aria-labelledby]')) {
      for (const id of (node.getAttribute('aria-describedby') || node.getAttribute('aria-labelledby')).split(/\s+/)) expect(doc.getElementById(id), id).toBeTruthy();
    }
    expect(doc.getElementById('file').getAttribute('accept')).toBe('.html,.htm,text/html');
    expect(doc.querySelector('a.skip').getAttribute('href')).toBe('#main');
    expect(doc.querySelector('header') && doc.querySelector('main#main') && doc.querySelector('footer')).toBeTruthy();
    expect(doc.documentElement.getAttribute('lang')).toBe('en');
    expect(doc.querySelector('meta[name="viewport"]').getAttribute('content')).not.toMatch(/user-scalable|maximum-scale/);
    expect(new Set([...doc.querySelectorAll('[id]')].map((n) => n.id)).size).toBe(doc.querySelectorAll('[id]').length);
    expect([...doc.querySelectorAll('link[rel="icon"]')].map((l) => l.getAttribute('href'))).toEqual(['packets-mark.svg']);
    // The running file: a dialog with a name and a Close button.
    const run = doc.getElementById('run');
    expect([run.getAttribute('role'), run.getAttribute('aria-modal'), run.hidden]).toEqual(['dialog', 'true', true]);
    expect(doc.getElementById('run-close').textContent).toBe('Close');
    expect(doc.getElementById('run-said').getAttribute('role')).toBe('status');
  });

  it('speaks plainly: American spelling, "student" and "check", AI only to say there is none, and only what is true', () => {
    for (const file of [PAGE, SCRIPT, 'packets-open.css', 'packets_handoff.js']) expect(BRITISH.exec(read(file)), file).toBeNull();
    const visible = doc.body.textContent + ' ' + doc.title + ' ' + doc.querySelector('meta[name="description"]').getAttribute('content');
    const said = [...code(SCRIPT).matchAll(/'([^'\\]*(?:\\.[^'\\]*)*)'/g)].map((m) => m[1]).join(' ');
    for (const text of [visible, said]) expect(text).not.toMatch(/\blearners?\b|\btests?\b|\bquiz|\bassessment|\bexam\b|\bsecure\b|\bsafe\b|\bencrypt/i);
    const sentences = (text) => text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/).filter((s) => /\bAI\b/.test(s));
    // The one sentence, in the line under the header (it follows the product name in the text of the page).
    expect(sentences(visible).map((s) => s.replace(/^.*?(?=This page)/, ''))).toEqual(['This page runs without AI.']);
    for (const line of read(SCRIPT).split('\n')) if (/\bAI\b/.test(line)) expect(line.trim().startsWith('//')).toBe(true);
    // The list of files it loads is the list of files it loads.
    const loads = [...doc.querySelectorAll('details.proof li')].find((li) => li.textContent.startsWith('This page loads')).textContent;
    // This checkout includes the guided reader. Count the page and tab icon too.
    expect(2 + STYLES.length + SCRIPTS.length).toBe(12);
    expect(loads).toContain('twelve files');
    expect(loads).toContain('three stylesheets');
    expect(loads).toContain('seven scripts');
    for (const file of [...SCRIPTS, ...STYLES]) expect(loads, file).toContain(file);
  });
});

// ---------------------------------------------------------------------------
// 2. The page, run in jsdom
// ---------------------------------------------------------------------------
// IndexedDB, as small as the handoff needs: stores with a key path, values kept as they are (an ArrayBuffer too).
function tinyIndexedDB() {
  const dbs = new Map();
  return {
    dbs,
    open(name) {
      const request = {};
      queueMicrotask(() => {
        let fresh = false;
        if (!dbs.has(name)) { dbs.set(name, new Map()); fresh = true; }
        const stores = dbs.get(name);
        const db = {
          objectStoreNames: { contains: (s) => stores.has(s) },
          createObjectStore(s, o) { stores.set(s, { keyPath: o.keyPath, rows: new Map() }); },
          close() {},
          transaction(s) {
            const store = stores.get(s), tx = {};
            let pending = 0;
            const done = () => queueMicrotask(() => { if (!pending && tx.oncomplete) tx.oncomplete(); });
            const ask = (run) => { const r = {}; pending++; queueMicrotask(() => { r.result = run(); if (r.onsuccess) r.onsuccess(); pending--; done(); }); return r; };
            tx.objectStore = () => ({ put: (v) => ask(() => { store.rows.set(v[store.keyPath], v); }), get: (k) => ask(() => store.rows.get(k)), delete: (k) => ask(() => { store.rows.delete(k); }) });
            return tx;
          },
        };
        request.result = db;
        if (fresh && request.onupgradeneeded) request.onupgradeneeded();
        request.onsuccess();
      });
      return request;
    },
  };
}

const opened = [];
afterAll(() => opened.forEach((w) => { try { w.close(); } catch (_) {} }));
const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));
async function openPage({ storage = null, activation = null, idb = true } = {}) {
  const saved = [], said = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (error) => said.push(String(error.message)));
  const dom = new JSDOM(read(PAGE), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://site.test/packets-open.html', virtualConsole });
  const w = dom.window, d = w.document;
  opened.push(w);
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  if (idb) Object.defineProperty(w, 'indexedDB', { configurable: true, value: tinyIndexedDB() });
  if (activation) Object.defineProperty(w.navigator, 'userActivation', { configurable: true, value: activation });
  w.URL.createObjectURL = (blob) => { saved.push({ blob }); return 'blob:file-' + saved.length; };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { saved[saved.length - 1].name = this.getAttribute('download'); };
  if (storage) for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
  for (const src of SCRIPTS) w.eval(read(src));
  const $ = (id) => d.getElementById(id);
  const page = {
    w, d, $, saved, said,
    choose: async (text, name = 'file.html') => {
      const input = $('file');
      Object.defineProperty(input, 'files', { configurable: true, value: [new w.File([text], name, { type: 'text/html' })] });
      input.dispatchEvent(new w.Event('change', { bubbles: true }));
      for (let i = 0; i < 100 && $('found').hidden && $('problem').hidden; i++) await wait(10);
    },
    frame: () => d.querySelector('#run-host iframe'),
    // A message from the running file (or from somewhere else).
    post: (data, { source, origin = 'null' } = {}) => w.dispatchEvent(new w.MessageEvent('message', { data, origin, source: source === undefined ? page.frame().contentWindow : source })),
    kept: () => Object.fromEntries(Object.keys(w.localStorage).map((k) => [k, w.localStorage.getItem(k)])),
  };
  return page;
}
const snapshotOf = (srcdoc) => {
  const m = /<script type="application\/json" id="packet-store-snapshot">(.*?)<\/script><\/head>/.exec(srcdoc);
  return m ? JSON.parse(m[1]) : null;
};

describe('choosing a file', () => {
  it('says what each kind of file is, in plain words, and offers Start', async () => {
    const cases = [
      [WORDS_FILE, 'Phonics and sound practice', 'Short a', '2 questions.'], // 2026-12-09: plain wording (owner)
      [CHECK_FILE, 'A check', 'Facts to 20', '3 questions.'],
      [MATH_FILE, 'Math fact practice', null, null],
      [VOCAB_FILE, 'Vocabulary practice', null, '4 questions.'],
    ];
    for (const [html, kind, title, line] of cases) {
      const p = await openPage();
      await p.choose(html);
      expect(p.$('found').hidden, kind).toBe(false);
      expect(p.$('found-kind').textContent).toBe(kind);
      if (title) expect(p.$('found-title').textContent).toBe(title);
      if (line) expect(p.$('found-line').textContent).toBe(line);
      expect(p.$('older-note').hidden).toBe(true);
      expect(p.$('drop').hidden).toBe(true);
      expect(p.d.activeElement).toBe(p.$('found'));
    }
    // A file made for one student says so.
    const made = WORDS_FILE.replace('"kind":"alloflow-packet-manifest",', '"kind":"alloflow-packet-manifest","learner":"BlueHeron7",');
    const p = await openPage();
    await p.choose(made);
    expect(p.$('found-line').textContent).toBe('2 questions. Made for BlueHeron7.');
  });

  it('a results file, another page, an empty file: a plain message, and nothing to start', async () => {
    const p = await openPage();
    await p.choose('\uFEFF"format","session_id"\r\n"alloflow-packet-result/1","S-1"\r\n', 'results.csv');
    expect(p.$('problem-line').textContent).toBe('This is a results file, not a practice file. A teacher adds it up on Add up results.');
    expect(p.$('problem-link').getAttribute('href')).toBe('packets-results.html');
    expect(p.$('found').hidden).toBe(true);
    expect(p.d.activeElement).toBe(p.$('problem'));
    const other = await openPage();
    await other.choose('<!doctype html><html><head><title>x</title></head><body><script>var lesson=1;</script></body></html>');
    expect(other.$('problem-line').textContent).toBe('This is not a practice file or a check. Choose the .html file your teacher sent.');
    expect(other.$('problem-more').hidden).toBe(true);
    const empty = await openPage();
    await empty.choose('');
    expect(empty.$('problem-line').textContent).toBe('This file is empty. Ask your teacher to send it again.');
  });

  it('a file made before this page could keep a place runs, and the page says the place is lost on Close', async () => {
    const p = await openPage();
    await p.choose(OLDER_FILE);
    expect(p.$('older-note').hidden).toBe(false);
    expect(p.$('older-note').textContent).toBe("This file was made before this page could keep a student's place, so the place is lost when you close it. Finish it in one go, or ask your teacher for a new copy.");
    p.$('start').click();
    expect(snapshotOf(p.frame().srcdoc)).toBeNull();
    expect(p.frame().srcdoc).toBe(OLDER_FILE);
  });
});

describe('running the file', () => {
  it('requires a fresh reading score choice, never keeps a place and releases the previous download on clear', async () => {
    const a = require('../packet_hs_placement_builder.js').buildHtml({ loader: TH });
    const lesson = a.lesson;
    const key = 'alloflow-take-home:' + lesson.lessonId + ':' + lesson.revision;
    const previous = JSON.stringify({ name: 'EARLIER7' });
    const p = await openPage({ storage: { [key]: previous } });
    p.$('progress-opt-in').click();
    await p.choose(a.html);
    expect(p.$('found-line').textContent).toContain('24 questions.');
    expect(p.$('place-line').textContent).toContain('pause file');
    expect(p.$('reading-score-option').hidden).toBe(false);
    expect(p.$('reading-score').checked).toBe(false);
    p.$('start').click();
    expect(snapshotOf(p.frame().srcdoc)).toEqual({ kind: 'alloflow-packet-store', items: {}, udlSlow: false, playbackRate: 1, readingTurn: true, keepReadingScore: false });
    const summary = (name) => ({ kind: 'alloflow-packet-progress', summary: { codeName: name,
      title: 'Reading', given: 24, correct: 8, firstTry: 8, activities: ['hs_placement_item'], date: '2026-12-14' } });
    p.post(summary('SUN9'));
    p.post({ kind: 'alloflow-packet-store', key, value: '{"name":"SUN9"}' });
    expect(p.kept()[key]).toBe(previous);
    expect(JSON.stringify(p.kept())).not.toContain('SUN9');
    p.post({ kind: 'alloflow-packet-save', name: 'reading-SUN9.json', type: 'application/json', text: '{}' });
    expect(p.$('run-again').hidden).toBe(false);
    p.post({ kind: 'alloflow-packet-store', key, value: null, clearReading: true });
    expect(p.$('run-again').hidden).toBe(true);
    expect(p.$('run-share').hidden).toBe(true);
    expect(p.$('run-said').textContent).not.toContain('SUN9');
    const n = p.saved.length;
    p.$('run-again').click();
    expect(p.saved).toHaveLength(n);
    p.$('run-close').click();
    expect(p.$('run-said').textContent).toContain('pause file');
    p.$('run-close').click();
    expect(p.$('reading-score').checked).toBe(false);
    p.$('reading-score').click();
    p.$('start').click();
    expect(snapshotOf(p.frame().srcdoc).keepReadingScore).toBe(true);
    p.post(summary('SUN8'));
    expect(JSON.stringify(p.kept())).toContain('SUN8');
    p.post({ kind: 'alloflow-packet-store', key, value: null, clearReading: true });
    p.post(summary('SUN7'));
    expect(JSON.stringify(p.kept())).not.toContain('SUN7');
    expect(p.kept()[key]).toBe(previous);
    expect(p.said).toEqual([]);
  });

  it('in a sandboxed frame that takes the screen, with the data block in its head; Close puts the page back', async () => {
    const p = await openPage();
    await p.choose(WORDS_FILE);
    p.$('start').click();
    const frame = p.frame();
    expect(frame.getAttribute('sandbox')).toBe('allow-scripts allow-downloads');
    expect(frame.getAttribute('allow')).toBe('autoplay; clipboard-write');
    expect(frame.title).toBe('Short a');
    expect(p.$('run').hidden).toBe(false);
    expect(p.$('run-title').textContent).toBe('Short a');
    expect(p.d.body.classList.contains('is-running')).toBe(true);
    expect(snapshotOf(frame.srcdoc)).toEqual({ kind: 'alloflow-packet-store', items: {}, udlSlow: false, playbackRate: 1 });
    // The file is otherwise the file: the block is the only change, and the file's own rule and script are as they were.
    expect(frame.srcdoc.replace(/<script type="application\/json" id="packet-store-snapshot">.*?<\/script>/, '')).toBe(WORDS_FILE);
    p.$('start').click();
    expect(p.d.querySelectorAll('#run-host iframe')).toHaveLength(1);
    // Unfinished file: first tap asks "Tap again to close", second tap closes cleanly.
    p.$('run-close').click();
    expect(p.$('run-close').textContent).toBe('Tap again to close');
    expect(p.frame()).toBeTruthy();
    p.$('run-close').click();
    expect(p.frame()).toBeNull();
    expect(p.$('run').hidden).toBe(true);
    expect(p.$('run-close').textContent).toBe('Close');
    expect(p.d.body.classList.contains('is-running')).toBe(false);
    expect(p.d.activeElement).toBe(p.$('start'));
  });

  it('keeps the place the file sends, under its own name, and gives it back to the same file only', async () => {
    const p = await openPage();
    await p.choose(WORDS_FILE);
    p.$('start').click();
    const place = JSON.stringify({ name: 'Ana', index: 1, items: [] });
    p.post({ kind: 'alloflow-packet-store', key: KEY, value: place });
    p.post({ kind: 'alloflow-packet-store', key: KEY + ':blueheron7', value: place });
    expect(p.kept()[KEY]).toBe(place);
    expect(JSON.parse(p.kept()['alloflow-packets-open:owners'])).toEqual({ [KEY]: sha(WORDS_FILE), [KEY + ':blueheron7']: sha(WORDS_FILE) });
    // Refused: another frame, another origin, another name, not JSON, not an object, too large.
    const before = JSON.stringify(p.kept());
    p.post({ kind: 'alloflow-packet-store', key: KEY, value: '{"x":1}' }, { source: p.w });
    p.post({ kind: 'alloflow-packet-store', key: KEY, value: '{"x":1}' }, { origin: 'https://site.test' });
    for (const bad of [{ key: 'alloflow-packets-vocab/1', value: '{}' }, { key: 'alloflow-take-home:other:r1', value: '{}' }, { key: KEY + 'x', value: '{}' },
      { key: KEY, value: 'not json' }, { key: KEY, value: '[1]' }, { key: KEY, value: 7 }, { key: KEY, value: JSON.stringify({ big: 'x'.repeat(600 * 1024) }) }]) {
      p.post({ kind: 'alloflow-packet-store', ...bad });
    }
    p.post('alloflow-packet-store');
    expect(JSON.stringify(p.kept())).toBe(before);
    p.$('run-close').click();
    p.$('run-close').click();
    expect(p.$('place-line').hidden).toBe(false);
    expect(p.$('place-line').textContent).toBe('Your place in this file is kept on this device. Start goes on from there.');
    // Started again: the place is in the data block.
    p.$('start').click();
    expect(snapshotOf(p.frame().srcdoc).items).toEqual({ [KEY]: place, [KEY + ':blueheron7']: place });
    // A removal (Start over) removes it.
    p.post({ kind: 'alloflow-packet-store', key: KEY + ':blueheron7', value: null });
    expect(p.kept()[KEY + ':blueheron7']).toBeUndefined();
    p.$('run-close').click();
    p.$('run-close').click();
    // Another file that says it is this lesson gets nothing, and cannot overwrite the place.
    const impostor = WORDS_FILE.replace('<title>Short a</title>', '<title>Short a!</title>');
    const q = await openPage({ storage: p.kept() });
    await q.choose(impostor);
    expect(q.$('place-line').hidden).toBe(true);
    q.$('start').click();
    expect(snapshotOf(q.frame().srcdoc).items).toEqual({});
    q.post({ kind: 'alloflow-packet-store', key: KEY, value: '{"name":"Eve"}' });
    expect(q.kept()[KEY]).toBe(place);
    // The same file on that device gets it back.
    const same = await openPage({ storage: p.kept() });
    await same.choose(WORDS_FILE);
    expect(same.$('place-line').hidden).toBe(false);
    // Forget the places: first tap asks to confirm, second tap forgets all of them.
    same.$('forget').click();
    expect(same.$('forget').textContent).toBe('Tap again to forget 1 saved place');
    expect(Object.keys(same.kept()).length).toBeGreaterThan(0);
    same.$('forget').click();
    expect(Object.keys(same.kept())).toEqual([]);
    expect(same.$('forget-said').textContent).toBe('Done. No places are kept on this device now.');
    expect(same.$('forget').disabled).toBe(true);
    expect(same.$('place-line').hidden).toBe(true);
  });

  it('a file keeps at most 12 names', async () => {
    const p = await openPage();
    await p.choose(WORDS_FILE);
    p.$('start').click();
    for (let i = 0; i < 20; i++) p.post({ kind: 'alloflow-packet-store', key: KEY + ':s' + i, value: '{}' });
    expect(Object.keys(p.kept()).filter((k) => k.startsWith(KEY))).toHaveLength(12);
  });

  it('queues a second save, retains a retry ID after closing, and starts the next activity with a clean banner', async () => {
    const p = await openPage();
    const lite = p.w.AlloPacketMailboxLiteTurnIn;
    p.w.location.hash = new URL(lite.buildStudentTurnInUrl('https://site.test/packets-open.html', {
      endpoint: 'https://script.google.com/macros/s/TestClassroom/exec', roomKey: lite.generateRoomKey(), code: 'AB1234'
    })).hash;
    await wait(10);
    const sends = [];
    let release;
    lite.sendStudentResult = async (opts) => {
      sends.push(opts);
      if (sends.length === 1) return new Promise(resolve => { release = resolve; });
      if (sends.length === 2) throw new Error('Try again');
      return { ok: true, seq: 2 };
    };
    await p.choose(WORDS_FILE);
    p.$('start').click();
    let now = p.w.Date.now();
    p.w.Date.now = () => now;
    const save = name => p.post({ kind: 'alloflow-packet-save', name, type: 'application/json', text: JSON.stringify({ name }) });
    save('first.json');
    now += 1000;
    save('second.json');
    expect(sends).toHaveLength(1);
    release({ ok: true, seq: 1 });
    await wait(5);
    expect(sends.map(s => s.file.name)).toEqual(['first.json', 'second.json']);
    expect(p.$('run-retry-turnin').hidden).toBe(false);
    p.$('run-close').click();
    p.$('lite-turnin-retry').click();
    await wait(10);
    expect(sends).toHaveLength(3);
    expect(sends[2].submissionId).toBe(sends[1].submissionId);
    expect(sends[1].submissionId).not.toBe(sends[0].submissionId);
    expect(p.$('lite-turnin-text').textContent).toContain('Sent to Room AB1234');
    expect(p.$('lite-turnin-retry').hidden).toBe(true);
    p.$('start').click();
    expect(p.$('lite-turnin-text').textContent).not.toContain('Sent to Room');
  });

  it('saves the results file the file sends: a plain name, its own type, after a press in the file', async () => {
    const p = await openPage();
    await p.choose(WORDS_FILE);
    p.$('start').click();
    const csv = '\uFEFF"format"\r\n';
    p.post({ kind: 'alloflow-packet-save', name: 'Short-a__Ana__2026-11-12.csv', type: 'text/csv;charset=utf-8', text: csv });
    expect(p.saved.map((s) => [s.name, s.blob.type])).toEqual([['Short-a__Ana__2026-11-12.csv', 'text/csv;charset=utf-8']]);
    expect(Buffer.from(await p.saved[0].blob.arrayBuffer()).toString('utf8')).toBe(csv);
    // 2026-11-13 (engine fixes): the page cannot see a download finish either.
    expect(p.$('run-said').textContent).toBe('Your browser is saving Short-a__Ana__2026-11-12.csv. If nothing appears, press Save it again.');
    expect(p.$('run-again').hidden).toBe(false);
    p.$('run-again').click();
    expect(p.saved).toHaveLength(2);
    // Too soon after the last one, or not a results file: nothing is saved.
    await wait(900);
    for (const bad of [{ name: 'a.html', type: 'text/html', text: 'x' }, { name: '../a.csv', type: 'text/csv;charset=utf-8', text: 'x' }, { name: 'a.csv', type: 'text/html', text: 'x' },
      { name: 'a.json', type: 'application/json', text: 7 }, { name: 'a\nb.csv', type: 'text/csv;charset=utf-8', text: 'x' }, { name: 'a.csv', type: 'text/csv;charset=utf-8', text: 'x' }]) {
      p.post({ kind: 'alloflow-packet-save', ...bad }, bad.name === 'a.csv' && bad.type === 'text/csv;charset=utf-8' ? { origin: 'https://elsewhere.test' } : {});
    }
    expect(p.saved).toHaveLength(2);
    p.post({ kind: 'alloflow-packet-save', name: 'Short-a__Ana__2026-11-12.json', type: 'application/json', text: '{}' });
    expect(p.saved).toHaveLength(3);
    // With no press in the file (the browser says so), the page waits for Save it again.
    const q = await openPage({ activation: { isActive: false } });
    await q.choose(WORDS_FILE);
    q.$('start').click();
    q.post({ kind: 'alloflow-packet-save', name: 'Short-a__Ana__2026-11-12.csv', type: 'text/csv;charset=utf-8', text: csv });
    expect(q.saved).toHaveLength(0);
    expect(q.$('run-said').textContent).toBe('Press Save it again to save Short-a__Ana__2026-11-12.csv.');
    q.$('run-again').click();
    expect(q.saved.map((s) => s.name)).toEqual(['Short-a__Ana__2026-11-12.csv']);
  });
});

describe('Change this file', () => {
  // 2026-11-14 (T1/makers2): all four makers (Word Sounds, vocabulary, math check, and math fact practice) can now reopen
  // a saved file, so Change this file hands any of the four to its maker in this tab.
  it('hands a Word Sounds, vocabulary, check or math fact practice file to its maker in this tab; the maker takes it once', async () => {
    for (const [html, href] of [
      [WORDS_FILE, 'packets-make.html'],
      [VOCAB_FILE, 'packets-vocab.html'],
      [CHECK_FILE, 'packets-check.html'],
      [MATH_FILE, 'packets-math-practice.html'],
    ]) {
      const p = await openPage();
      await p.choose(html, 'mine.html');
      p.$('change').click();
      // jsdom does not leave the page: it says it would have.
      for (let i = 0; i < 50 && !p.said.some((m) => /navigation/.test(m)); i++) await wait(10);
      expect(p.said.some((m) => /navigation/.test(m)), href).toBe(true);
      expect(p.$('change-link').getAttribute('href')).toBe(href);
      const back = await p.w.AlloPacketHandoff.take();
      expect(back.name).toBe('mine.html');
      expect(new TextDecoder().decode(back.bytes)).toBe(html);
      expect(await p.w.AlloPacketHandoff.take()).toBeNull();
    }
  });

  it('a browser with no IndexedDB: the page says how to do it by hand', async () => {
    const p = await openPage({ idb: false });
    await p.choose(WORDS_FILE);
    p.$('change').click();
    for (let i = 0; i < 50 && p.$('change-note').hidden; i++) await wait(10);
    expect(p.$('change-line').textContent).toBe('This browser could not hand the file over. Open Make phonics and sound practice, then press Open a file I made there and choose this file.');
  });

  it('a waiting file older than ten minutes is not given', async () => {
    const H = require('../packets_handoff.js');
    expect(H.LIFETIME_MS).toBe(10 * 60 * 1000);
    expect(H.HASH).toBe('#open-file');
    const p = await openPage();
    await p.w.AlloPacketHandoff.put({ name: 'a.html', bytes: new TextEncoder().encode('x').buffer });
    const realNow = p.w.Date.now;
    p.w.Date.now = () => realNow() + 11 * 60 * 1000;
    expect(await p.w.AlloPacketHandoff.take()).toBeNull();
    p.w.Date.now = realNow;
  });
});

describe('where people are pointed to it', () => {
  it('the four makers, one shared file shortcut and the offline instructions point to the launcher', () => {
    // 2026-11-14 (T1): packets-open.html is named "Open a practice file or check", and all four makers take handed files.
    // 2026-11-17 (review D14 and 2.9): any device that will not open the file, and the address is filled in by the page it is on.
    const LINE = 'If the file does not open on a device (a phone, a tablet, or a school computer that will not open downloaded files), a student opens it on Open a practice file or check: apomera.github.io/AlloFlow/packets-open.html.';
    for (const file of ['packets-make.html', 'packets-check.html', 'packets-vocab.html', 'packets-math-practice.html']) {
      const after = parse(file).getElementById('after-save');
      const p = after.querySelector('p.after-phone');
      expect(p.textContent, file).toBe(LINE);
      expect(p.querySelector('a').getAttribute('href')).toBe('packets-open.html');
      expect(p.previousElementSibling.tagName).toBe('OL');
    }
    const door = parse('packets.html');
    // 2026-11-16: also a card of its own, so a student finds it on the first screens (it was only a link 3,215 px down a phone page).
    // 2026-11-18 (owner): the student's way in now leads the section, a button in its own box above the cards.
    const openLinks = [...door.querySelectorAll('a[href="packets-open.html"]')];
    expect(openLinks.map(a => a.textContent)).toEqual(['Open a saved file (.html)', 'Open a practice file or check']);
    expect(openLinks[0].closest('#practice-files')).toBeTruthy();
    expect(openLinks[0].closest('[hidden], details')).toBeNull();
    expect(openLinks[1].closest('#what')).toBeTruthy();
    expect(door.getElementById('what').textContent).toContain('On a phone or tablet, visit Open a practice file or check while connected. If available, choose Save this launcher for offline use and wait for confirmation.');
    // All four makers can open a file again and take the handed file.
    for (const file of ['packets-make.html', 'packets-vocab.html', 'packets-check.html', 'packets-math-practice.html']) {
      expect([...parse(file).querySelectorAll('script')].map((s) => s.getAttribute('src')), file).toContain('packets_handoff.js');
    }
    expect(read('packets-make.js')).toContain('window.location.hash === handoff.HASH');
    expect(read('packets-vocab.js')).toContain('window.location.hash !== handoff.HASH');
    // 2026-12-01: packets-check.js accepts both #import-draft and #open-file (hash === handoff.HASH).
    expect(read('packets-check.js')).toContain('hash === handoff.HASH');
    expect(read('packets-math-practice.js')).toContain('window.location.hash !== handoff.HASH');
  });

  it('Wave 2B/3B: reopens read-along files, shows optional Share results file only when canShare({ files }) is true, and hands off results files in 1 click', async () => {
    const readAlongHtml = reseal(WORDS_FILE.replace('"activity":"isolation"', '"activity":"read_along"'));
    const pRa = await openPage();
    await pRa.choose(readAlongHtml, 'story.html');
    expect(pRa.$('found').hidden).toBe(false);
    expect(pRa.$('found-teacher').hidden).toBe(false);
    pRa.$('change').click();
    for (let i = 0; i < 50 && !pRa.said.some((m) => /navigation/.test(m)); i++) await wait(10);
    expect(pRa.$('change-link').getAttribute('href')).toBe('packets-read-along.html');
    const raBack = await pRa.w.AlloPacketHandoff.take();
    expect(raBack && raBack.name).toBe('story.html');

    // Without navigator.share / canShare, #run-share stays hidden.
    const pPlain = await openPage();
    await pPlain.choose(WORDS_FILE, 'words.html');
    pPlain.$('start').click();
    pPlain.post({ kind: 'alloflow-packet-save', name: 'Short-a__Ana__2026-11-19.csv', type: 'text/csv;charset=utf-8', text: '\uFEFF"format"\r\n' });
    expect(pPlain.$('run-share').hidden).toBe(true);

    // With navigator.share + canShare({ files }) === true, #run-share appears alongside Save it again and shares the saved file on press.
    const shared = [];
    const pShare = await openPage();
    pShare.w.navigator.canShare = (arg) => !!(arg && Array.isArray(arg.files) && arg.files.length === 1);
    pShare.w.navigator.share = async (arg) => { shared.push(arg); };
    await pShare.choose(WORDS_FILE, 'words.html');
    pShare.$('start').click();
    pShare.post({ kind: 'alloflow-packet-save', name: 'Short-a__Ana__2026-11-19.csv', type: 'text/csv;charset=utf-8', text: '\uFEFF"format"\r\n' });
    expect(pShare.$('run-share').hidden).toBe(false);
    expect(pShare.$('run-said').textContent).toBe('Your browser is saving Short-a__Ana__2026-11-19.csv. If nothing appears, press Save it again.');
    pShare.$('run-share').click();
    await wait(20);
    expect(shared).toHaveLength(1);
    expect(shared[0].files[0].name).toBe('Short-a__Ana__2026-11-19.csv');

    // Dropping a results CSV and clicking #problem-link stores it for packets-results.html#import-results.
    const pRes = await openPage();
    const csv = '\uFEFF"format","session_id"\r\n"alloflow-packet-result/1","S-1"\r\n';
    await pRes.choose(csv, 'student-res.csv');
    expect(pRes.$('problem-link').getAttribute('href')).toBe('packets-results.html');
    pRes.$('problem-link').dispatchEvent(new pRes.w.MouseEvent('click', { bubbles: true, cancelable: true }));
    for (let i = 0; i < 50 && !pRes.said.some((m) => /navigation/.test(m)); i++) await wait(10);
    const taken = await pRes.w.AlloPacketHandoff.take();
    expect(taken).toBeTruthy();
    expect(taken.name).toBe('student-res.csv');
    expect(new TextDecoder('utf-8', { ignoreBOM: true }).decode(taken.bytes)).toBe(csv);

    // Wave 4B: dropping a .zip archive or results-all bundle explains clearly and offers 1-click Add up results handoff.
    const pZip = await openPage();
    const zipBytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]);
    await pZip.choose(zipBytes, 'class-results.zip');
    expect(pZip.$('problem-line').textContent).toContain('.zip folder');
    expect(pZip.$('problem-link').getAttribute('href')).toBe('packets-results.html');
    pZip.$('problem-link').dispatchEvent(new pZip.w.MouseEvent('click', { bubbles: true, cancelable: true }));
    for (let i = 0; i < 50 && !pZip.said.some((m) => /navigation/.test(m)); i++) await wait(10);
    const takenZip = await pZip.w.AlloPacketHandoff.take();
    expect(takenZip && takenZip.name).toBe('class-results.zip');

    const pBundle = await openPage();
    await pBundle.choose(JSON.stringify({ kind: 'alloflow-packet-results-bundle', version: 1, sessions: [] }), 'results-all__2026-11-19.json');
    expect(pBundle.$('problem-line').textContent).toBe('This is a results file, not a practice file. A teacher adds it up on Add up results.');
    expect(pBundle.$('problem-link').getAttribute('href')).toBe('packets-results.html');
  });

  it('Wave 7B: sets background inert/aria-hidden while #run is active, ignores drops during a session, rejects corrupt manifest JSON, and guards rapid file selection races', async () => {
    const p = await openPage();
    await p.choose(WORDS_FILE, 'words.html');
    expect(p.$('found').hidden).toBe(false);

    // Start sets inert + aria-hidden on background landmarks; Close restores them.
    p.$('start').click();
    expect(p.$('run').hidden).toBe(false);
    expect(p.$('main').hasAttribute('inert')).toBe(true);
    expect(p.$('main').getAttribute('aria-hidden')).toBe('true');
    expect(p.d.querySelector('header.top').getAttribute('aria-hidden')).toBe('true');
    expect(p.$('run').hasAttribute('inert')).toBe(false);

    // Dropping a file onto #main while running is ignored and leaves the active session untouched.
    const dropEv = new p.w.Event('drop', { bubbles: true, cancelable: true });
    dropEv.dataTransfer = { types: ['Files'], files: [new p.w.File(['bad'], 'other.html', { type: 'text/html' })] };
    p.$('main').dispatchEvent(dropEv);
    await wait(30);
    expect(p.$('run').hidden).toBe(false);
    expect(p.$('problem').hidden).toBe(true);

    p.$('run-close').click();
    p.$('run-close').click();
    expect(p.$('run').hidden).toBe(true);
    expect(p.$('main').hasAttribute('inert')).toBe(false);
    expect(p.$('main').hasAttribute('aria-hidden')).toBe(false);

    // Corrupted #packet-manifest JSON is rejected as damaged instead of running with lost metadata.
    const pBad = await openPage();
    const badManifest = WORDS_FILE.replace(/<script type="application\/json" id="packet-manifest">[\s\S]*?<\/script>/, '<script type="application/json" id="packet-manifest">{bad json</script>');
    await pBad.choose(badManifest, 'broken-manifest.html');
    expect(pBad.$('found').hidden).toBe(true);
    expect(pBad.$('problem').hidden).toBe(false);
    expect(pBad.$('problem-line').textContent).toContain('This file is damaged');

    // Race guard: picking a fast second file while a slow first file is still reading ensures the second file wins.
    const pRace = await openPage();
    let resolveSlow;
    const slowFile = {
      name: 'slow-first.html',
      arrayBuffer: () => new Promise((res) => { resolveSlow = () => res(new TextEncoder().encode(WORDS_FILE).buffer); }),
    };
    const fastHtml = reseal(WORDS_FILE.replace('"title":"Short a"', '"title":"Fast Second File"'));
    const fastFile = {
      name: 'fast-second.html',
      arrayBuffer: () => Promise.resolve(new TextEncoder().encode(fastHtml).buffer),
    };
    const drop1 = new pRace.w.Event('drop', { bubbles: true, cancelable: true });
    drop1.dataTransfer = { types: ['Files'], files: [slowFile] };
    pRace.$('main').dispatchEvent(drop1);
    const drop2 = new pRace.w.Event('drop', { bubbles: true, cancelable: true });
    drop2.dataTransfer = { types: ['Files'], files: [fastFile] };
    pRace.$('main').dispatchEvent(drop2);
    for (let i = 0; i < 40 && pRace.$('found').hidden; i++) await wait(10);
    expect(pRace.$('found-title').textContent).toBe('Fast Second File');
    resolveSlow();
    await wait(40);
    expect(pRace.$('found-title').textContent).toBe('Fast Second File');
  });
});
