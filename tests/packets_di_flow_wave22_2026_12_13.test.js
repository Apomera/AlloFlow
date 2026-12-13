// Wave 22 Direct Instruction flow enhancements (2026-12-13):
// 1) Single-student Results cards gain direct Teacher Script, Word-Card DI drill, and Teach & blend
//    links across Quick Naming ([data-qn-rehearsal-script="1"]), Vocabulary ([data-vocab-teaching-cards="1"],
//    [data-vocab-teaching-blend="1"]), and Decoding & Spelling Scaffolds ([data-literacy-scaffolds-blend="1"]).
// 2) Unit Playlist Teacher DI Script (packets-print-cards.js) attaches 1-click safe stage DI script
//    launch links ([data-di-item-launch="1"]) to Practice stages only (never Check stages).
// 3) Student File Opener (packets-open.js) surfaces Word-Card DI drill (#open-word-cards-drill) and
//    Teach & blend words (#open-blend-words) for Practice Phonics/Vocab files, hidden on Check files.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const cards = require(path.join(ROOT, 'packets-print-cards.js'));

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, timeout = 8000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const v = fn();
    if (v) return v;
    await wait(25);
  }
  return fn();
}

describe('Wave 22 DI Flow Enhancements (2026-12-13)', () => {
  it('adds Quick Naming script, Vocab Word-Card + Blend, and Scaffolds Blend links to Single-Student Results cards', async () => {
    const dom = new JSDOM(read('packets-results.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-results.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    const docs = [
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w22-qn-1',
        packetId: 'w22-qn-pack',
        packetVersion: '1',
        learner: 'BlueFox',
        title: 'Quick Naming Rehearsal',
        mode: 'practice',
        startedAt: '2026-12-10T10:00:00Z',
        finishedAt: '2026-12-10T10:03:00Z',
        durationS: 180,
        items: [
          { itemId: 'sr-1-new', activity: 'symbol_runner', activityTitle: 'Quick Naming', scored: true, word: 'b', target: 'b', responses: ['d'], correct: false, firstTry: false, tries: 2, timeMs: 2800 },
          { itemId: 'sr-2-known', activity: 'symbol_runner', activityTitle: 'Quick Naming', scored: true, word: 's', target: 's', responses: ['s'], correct: true, firstTry: true, tries: 1, timeMs: 1200 },
        ],
      },
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w22-voc-1',
        packetId: 'w22-voc-pack',
        packetVersion: '1',
        learner: 'BlueFox',
        title: 'Forest Vocab',
        mode: 'practice',
        startedAt: '2026-12-10T11:00:00Z',
        finishedAt: '2026-12-10T11:05:00Z',
        durationS: 300,
        items: [
          { itemId: 'vm-1', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'habitat', target: 'natural home', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3500, supports: { taughtWord: 1, afterTeaching: 1 } },
          { itemId: 'vm-2', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'rain forest', target: 'thick wet forest', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3600, supports: { taughtWord: 1, afterTeaching: 1 } },
        ],
      },
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w22-scaf-1',
        packetId: 'w22-scaf-pack',
        packetVersion: '1',
        learner: 'BlueFox',
        title: 'Decoding Practice',
        mode: 'practice',
        startedAt: '2026-12-10T12:00:00Z',
        finishedAt: '2026-12-10T12:05:00Z',
        durationS: 300,
        items: [
          { itemId: 'map-1', activity: 'mapping', activityTitle: 'Sound Mapping', scored: true, word: 'frog', target: 'f r o g', responses: ['f o r g'], correct: false, firstTry: false, tries: 2, timeMs: 4200, supports: { firstSoundHint: 1 } },
        ],
      },
    ];

    const fileInput = d.getElementById('files');
    const makeFile = (name, obj) => {
      const json = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(json);
      return { name, size: bytes.byteLength, _bytes: bytes, text: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(bytes.buffer) };
    };
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: docs.map((one) => makeFile(one.sessionId + '.json', one)),
    });
    fileInput.dispatchEvent(new w.Event('change'));
    await waitUntil(() => {
      const selEl = d.getElementById('pick-learner');
      return selEl && [...selEl.options].some((o) => o.textContent.startsWith('BlueFox'));
    }, 8000);
    if (d.getElementById('state-check') && !d.getElementById('state-check').hidden) {
      d.getElementById('show-results').click();
    }
    const radio = d.querySelector('input[name="view"][value="learner"]');
    radio.checked = true;
    radio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const sel = d.getElementById('pick-learner');
    sel.value = [...sel.options].find((o) => o.textContent.startsWith('BlueFox')).value;
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(40);

    // 1) Quick Naming card -> Open Quick Naming Teacher script
    const qnScript = d.querySelector('[data-qn-rehearsal-card="1"] [data-qn-rehearsal-script="1"]');
    expect(qnScript && qnScript.getAttribute('href')).toBe('packets-symbol-runner.html#rehearse=b&script=1');

    // 2) Vocab card -> Word-Card drill + single-word Blend link
    const vtCards = d.querySelector('[data-vocab-teaching-summary="1"] [data-vocab-teaching-cards="1"]');
    const vtBlend = d.querySelector('[data-vocab-teaching-summary="1"] [data-vocab-teaching-blend="1"]');
    expect(vtCards && vtCards.getAttribute('href')).toBe('packets-present-export.html#words=habitat%2Crain%20forest&script=1');
    expect(vtBlend && vtBlend.getAttribute('href')).toBe('packets-make.html#rehearse=habitat&teach=words');

    // 3) Decoding & Spelling Scaffolds card -> Teach & blend words link
    const lsBlend = d.querySelector('[data-literacy-scaffolds="1"] [data-literacy-scaffolds-blend="1"]');
    expect(lsBlend && lsBlend.getAttribute('href')).toBe('packets-make.html#rehearse=frog&teach=words');
  }, 45000);

  it('attaches 1-click safe stage DI script launch links to Practice Playlist stages only (never Check stages)', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-playlist.html' });
    const w = dom.window, d = w.document;
    opened.push(w);
    const pc = cards.create(d, w);

    pc.openPlaylistDiScript({
      title: 'Literacy Intervention Unit',
      stages: [
        { index: 1, label: 'Word Blending Warm-Up', activity: 'decoding', domain: 'Phonics', mode: 'practice', itemCount: 6 },
        { index: 2, label: 'Science Vocabulary', activity: 'vocab_meaning', domain: 'Vocabulary', mode: 'practice', itemCount: 8 },
        { index: 3, label: 'Pond Story Read-Along', activity: 'read_along', domain: 'Reading', mode: 'practice', itemCount: 4 },
        { index: 4, label: '3-Minute Maze Check', activity: 'maze_reading', domain: 'Reading', mode: 'probe', itemCount: 15 },
      ],
    });

    const launches = [...d.querySelectorAll('#print-di-script-view [data-di-item-launch="1"]')];
    expect(launches.length).toBe(3);
    expect(launches.map((a) => a.getAttribute('href'))).toEqual([
      'packets-make.html#activities=decoding&script=1',
      'packets-vocab.html#practice-mode&script=1',
      'packets-read-along.html#practice-mode&script=1',
    ]);
    launches.forEach((a) => {
      expect(a.textContent).toBe('Open stage script');
      expect(a.classList.contains('no-print')).toBe(true);
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toBe('noopener');
    });
  });

  it('mounts Word-Card DI drill and Teach & blend words in File Opener for Practice Phonics/Vocab files and hides them on Check files', async () => {
    const lender = { crypto: webcrypto };
    lender.window = lender;
    new Function('window', read('word_sounds_take_home_loader.js')).call(lender, lender);
    const loader = lender.AlloWordSoundsTakeHome;
    const core = { soundAnswerMatches: (a, b) => String(a) === String(b) };

    const mkPacketBytes = (opts) => {
      const lesson = {
        schema: 'alloflow-take-home-lesson/v2',
        id: opts.id,
        title: opts.title,
        mode: opts.mode,
        helpPlan: opts.helpPlan || undefined,
        blocks: [{ activity: opts.activity, title: opts.title, items: opts.words.map((w, i) => ({ itemId: 'it-' + i, word: w, target: w, choices: opts.words })) }],
      };
      const manifest = {
        schema: 'alloflow-packet-manifest/1',
        packet: { id: opts.id, title: opts.title, mode: opts.helpPlan ? opts.helpPlan.mode : opts.mode },
        words: { used: opts.words },
        items: { total: opts.words.length },
      };
      const html = loader.buildHtml(lesson, { manifest, core });
      return new TextEncoder().encode(html).buffer;
    };

    const practicePhonicsBuf = mkPacketBytes({ id: 'ws-p-1', title: 'Digraph Practice', mode: 'practice', activity: 'decoding', words: ['ship', 'chat'] });
    const practiceVocabBuf = mkPacketBytes({ id: 'voc-p-1', title: 'Forest Vocab', mode: 'practice', activity: 'vocab_meaning', words: ['habitat', 'canopy'] });
    const checkPhonicsBuf = mkPacketBytes({ id: 'ws-c-1', title: 'Digraph Check', mode: 'practice', helpPlan: { mode: 'check' }, activity: 'decoding', words: ['ship', 'chat'] });

    const dom = new JSDOM(read('packets-open.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-open.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(25);

    const openFile = async (name, buf) => {
      const input = d.getElementById('file');
      const f = { name, size: buf.byteLength, arrayBuffer: async () => buf };
      Object.defineProperty(input, 'files', { value: [f], configurable: true });
      input.dispatchEvent(new w.Event('change'));
      await wait(80);
    };

    // 1) Practice Phonics -> both Word-Card DI drill & Teach & blend words visible
    await openFile('digraph-practice.html', practicePhonicsBuf);
    const wcBtn = d.getElementById('open-word-cards-drill');
    const blBtn = d.getElementById('open-blend-words');
    expect(wcBtn && !wcBtn.hidden).toBe(true);
    expect(wcBtn.getAttribute('href')).toBe('packets-present-export.html#words=ship%2Cchat&script=1');
    expect(blBtn && !blBtn.hidden).toBe(true);
    expect(blBtn.getAttribute('href')).toBe('packets-make.html#rehearse=ship%2Cchat&teach=words');

    // 2) Practice Vocab -> Word-Card DI drill visible; Phonics blend hidden
    await openFile('forest-vocab.html', practiceVocabBuf);
    expect(wcBtn && !wcBtn.hidden).toBe(true);
    expect(wcBtn.getAttribute('href')).toBe('packets-present-export.html#words=habitat%2Ccanopy&script=1');
    expect(blBtn.hidden).toBe(true);

    // 3) Check Phonics -> ALL DI drill/script buttons hidden!
    await openFile('digraph-check.html', checkPhonicsBuf);
    expect(d.getElementById('open-teacher-script').hidden).toBe(true);
    expect(wcBtn.hidden).toBe(true);
    expect(blBtn.hidden).toBe(true);
  }, 45000);

  it('maintains static hygiene (no regex lookbehind in Wave 22 additions)', () => {
    for (const f of ['packets-results.js', 'packets-print-cards.js', 'packets-open.js']) {
      expect(read(f)).not.toContain('(?<=');
    }
  });
});
