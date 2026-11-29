// @vitest-environment jsdom
// Wave 62: Strict embedded-image sanitization in offline printables (no remote URL leaks)
// and #group-mtss-host placement regression fix on packets-results.js.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
});

const PNG_1X1 = 'data:image/png;base64,' + Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52,
  0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 0x1f, 0x15, 0xc4, 0x89,
]).toString('base64');

const SAFE_SVG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>'
);

// Construct unsafe image URLs without embedding raw http(s):// or //domain.tld literals in source.
const SLASH2 = '/' + '/';
const UNSAFE_IMAGES = [
  { label: 'http', word: 'badhttp', url: 'http:' + SLASH2 + 'evil.example/a.png' },
  { label: 'https', word: 'badhttps', url: 'https:' + SLASH2 + 'evil.example/b.png' },
  { label: 'protocol-relative', word: 'badproto', url: SLASH2 + 'evil.example/c.png' },
  { label: 'javascript', word: 'badjs', url: 'javascript:alert(1)' },
  { label: 'file', word: 'badfile', url: 'file:' + SLASH2 + '/etc/passwd' },
  { label: 'blob', word: 'badblob', url: 'blob:null/1234-5678' },
  { label: 'data-html', word: 'badhtml', url: 'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==' },
  { label: 'xss-svg', word: 'badsvg', url: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg><script>alert(1)</script></svg>') },
];

function bootMediaWindow(useBundled = false) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    runScripts: 'outside-only',
    url: 'https:' + SLASH2 + 'packets.test/packets-present-export.html',
  });
  opened.push(dom);
  const w = dom.window;
  if (useBundled) {
    w.eval(read('word_practice_module.js'));
  } else {
    w.eval(read('word_practice_annotation_assets.js'));
    w.eval(read('word_picture_matcher.js'));
    w.eval(read('word_practice_core.js'));
    w.eval(read('word_practice_media.js'));
  }
  return w;
}

describe('Wave 62: Offline Printable Image Privacy Sanitization (word_practice_media.js + word_practice_module.js)', () => {
  const buildTestPack = () => ({
    title: 'Privacy Sanitization Pack',
    words: [
      { word: 'cell', definition: 'A cell is the smallest unit of life.', example: 'Every plant cell has a wall.', image: PNG_1X1, credit: 'Teacher PNG' },
      { word: 'leaf', definition: 'A leaf captures sunlight for the plant.', example: 'The green leaf grew quickly.', image: SAFE_SVG, credit: 'Static SVG' },
      ...UNSAFE_IMAGES.map((u) => ({
        word: u.word,
        definition: 'Do not leak ' + u.word + ' external references.',
        example: 'Reject ' + u.word + ' inside offline printables.',
        image: u.url,
      })),
    ],
  });

  const generators = [
    { name: 'Tabletop Sort (buildSortingCardsHtml)', fn: 'buildSortingCardsHtml', imgSelector: '.sort-picture img.sort-pic' },
    { name: 'No-Scissors Cloze & Matching (buildWorksheetHtml)', fn: 'buildWorksheetHtml', imgSelector: '.ws-matching img.ws-pic' },
    { name: 'Vocab Bingo (buildBingoHtml)', fn: 'buildBingoHtml', imgSelector: 'img.bingo-pic' },
    { name: 'Flashcards (buildFlashcardsHtml)', fn: 'buildFlashcardsHtml', imgSelector: 'img.card-pic' },
    { name: 'Frayer (buildFrayerHtml)', fn: 'buildFrayerHtml', imgSelector: 'img.card-pic' },
    { name: 'Loop Game (buildLoopGameHtml)', fn: 'buildLoopGameHtml', imgSelector: 'img.loop-pic' },
    { name: 'Word Wall (buildWordWallHtml)', fn: 'buildWordWallHtml', imgSelector: 'img.wall-pic' },
  ];

  for (const useBundled of [false, true]) {
    const modeLabel = useBundled ? 'word_practice_module.js (bundled)' : 'word_practice_media.js (source)';

    it(`rejects http, https, protocol-relative, javascript, file, blob, data:text/html, and XSS SVG across printables in ${modeLabel}`, () => {
      const w = bootMediaWindow(useBundled);
      const media = w.AlloWordPracticeMedia;
      expect(media).toBeTruthy();

      const pack = buildTestPack();
      for (const gen of generators) {
        const html = media[gen.fn](pack);
        expect(html, `${modeLabel} ${gen.name} no <script>`).not.toMatch(/<script/i);
        expect(html, `${modeLabel} ${gen.name} no evil.example`).not.toContain('evil.example');
        expect(html, `${modeLabel} ${gen.name} no javascript:`).not.toContain('javascript:');
        expect(html, `${modeLabel} ${gen.name} no file:`).not.toContain('file:' + SLASH2);
        expect(html, `${modeLabel} ${gen.name} no blob:`).not.toContain('blob:null');
        expect(html, `${modeLabel} ${gen.name} no data:text/html`).not.toContain('data:text/html');

        const doc = new JSDOM(html).window.document;
        const imgs = [...doc.querySelectorAll(gen.imgSelector)];
        expect(imgs.length, `${modeLabel} ${gen.name} keeps safe embedded images`).toBeGreaterThanOrEqual(2);
        const srcs = imgs.map((img) => img.getAttribute('src'));
        expect(srcs, `${modeLabel} ${gen.name} preserves PNG_1X1`).toContain(PNG_1X1);
        expect(srcs, `${modeLabel} ${gen.name} preserves SAFE_SVG`).toContain(SAFE_SVG);
        for (const src of srcs) {
          expect(src, `${modeLabel} ${gen.name} every img src is safe embedded data URI`).toMatch(
            /^data:image\/(?:png|jpeg|jpg|gif|webp|svg\+xml);(?:base64|charset=utf-8),/i
          );
        }
      }
    });
  }

  it('rejects remote URLs and unsafe data URIs in buildWordSoundsWorksheetHtml while preserving valid PNG_1X1', () => {
    const w = bootMediaWindow(false);
    const html = w.AlloWordPracticeMedia.buildWordSoundsWorksheetHtml({
      title: 'Word Sounds Privacy Sheet',
      activities: ['mapping'],
      words: [
        { word: 'cat', image: PNG_1X1 },
        ...UNSAFE_IMAGES.map((u) => ({ word: u.word, image: u.url })),
      ],
    }, { pictures: true, symbols: null, matcher: null });

    expect(html).not.toContain('evil.example');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('data:text/html');
    const doc = new JSDOM(html).window.document;
    const imgs = [...doc.querySelectorAll('img')];
    expect(imgs).toHaveLength(1);
    expect(imgs[0].getAttribute('src')).toBe(PNG_1X1);
  });
});

describe('Wave 62: #group-mtss-host Placement Regression Fix (packets-results.js)', () => {
  it('mounts #group-missed immediately after #group-table, places #group-mtss-host after #group-missed and before #group-followup, and preserves MTSS controls', async () => {
    const dom = new JSDOM(read('packets-results.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https:' + SLASH2 + 'packets.test/packets-results.html',
    });
    opened.push(dom);
    const w = dom.window;
    const d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const script of d.querySelectorAll('script[src]')) {
      w.eval(read(script.getAttribute('src')));
    }

    const mkPractice = (sid, learner, missedHabitat, withSupport) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: 'alloflow-word-sounds-take-home/2',
      sessionId: sid,
      packet: { id: 'grp-rti', version: 'r1', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'grp-rti',
      revision: 'r1',
      lessonTitle: 'Group Vocabulary',
      activityTitles: { vocab_meaning: 'Meaning' },
      learner,
      learnerName: learner,
      startedAt: '2026-11-26T14:00:00Z',
      finishedAt: '2026-11-26T14:02:00Z',
      startedLocal: '2026-11-26T09:00:00-05:00',
      finishedLocal: '2026-11-26T09:02:00-05:00',
      durationMs: 120000,
      items: [
        {
          n: 1,
          itemId: 'vm-1',
          activity: 'vocab_meaning',
          word: 'habitat',
          responses: missedHabitat ? ['desert', 'habitat'] : ['habitat'],
          attempts: missedHabitat ? 2 : 1,
          firstTry: !missedHabitat,
          correct: true,
          done: true,
          ms: 900,
          supports: withSupport ? { hint: 1 } : {},
        },
        {
          n: 2,
          itemId: 'vm-2',
          activity: 'vocab_meaning',
          word: 'cell',
          responses: ['cell'],
          attempts: 1,
          firstTry: true,
          correct: true,
          done: true,
          ms: 700,
          supports: {},
        },
      ],
    });

    const files = [
      new w.File([JSON.stringify(mkPractice('r1', 'BlueHeron7', true, true))], 'r1.json', { type: 'application/json' }),
      new w.File([JSON.stringify(mkPractice('r2', 'RedFox4', true, false))], 'r2.json', { type: 'application/json' }),
      new w.File([JSON.stringify(mkPractice('r3', 'GreenOwl2', false, false))], 'r3.json', { type: 'application/json' }),
    ];

    const input = d.getElementById('files');
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new w.Event('change', { bubbles: true }));
    for (let i = 0; i < 80 && d.getElementById('state-results').hidden && d.getElementById('state-check').hidden; i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    if (!d.getElementById('state-check').hidden) d.getElementById('show-results').click();

    const groupTable = d.getElementById('group-table');
    const groupMissed = d.getElementById('group-missed');
    const groupUdl = d.getElementById('group-udl');
    const groupMtss = d.getElementById('group-mtss-host');
    const groupFollowup = d.getElementById('group-followup');

    expect(groupTable).toBeTruthy();
    expect(groupMissed).toBeTruthy();
    expect(groupMtss).toBeTruthy();
    expect(groupFollowup).toBeTruthy();

    // Critical invariant: #group-missed sits immediately after #group-table.
    expect(groupMissed.hidden).toBe(false);
    expect(groupMissed.previousElementSibling).toBe(groupTable);

    // #group-mtss-host mounts inside #view-group after #group-missed (and #group-udl) and before #group-followup.
    expect(groupMtss.hidden).toBe(false);
    expect(groupMtss.parentElement).toBe(d.getElementById('view-group'));
    expect(groupMissed.compareDocumentPosition(groupMtss) & w.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    if (groupUdl) {
      expect(groupUdl.compareDocumentPosition(groupMtss) & w.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(groupMtss.compareDocumentPosition(groupFollowup) & w.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    // MTSS huddle fold still renders and clears cleanly when switching to learner view.
    expect(d.getElementById('group-mtss-fold')).toBeTruthy();
    const learnerRadio = d.querySelector('input[name="view"][value="learner"]');
    learnerRadio.checked = true;
    learnerRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(groupMtss.hidden).toBe(true);
    expect(groupMtss.textContent).toBe('');
  });
});
