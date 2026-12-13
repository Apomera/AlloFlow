// Wave 23 Direct Instruction flow enhancements (2026-12-13):
// 1) Class Hub Review Progress (packets_class_planning.js & packets_class_review_ui.js) adds 1-click
//    Direct Instruction teaching handoffs (Phonics/Vocab/Read-Along Teacher scripts, Word-Card DI
//    drill, and Teach & blend words with student L1 carryover) in Weekly Practice-Together groups,
//    Completed Reading summaries, and per-student evidence cards, while keeping Math untouched.
// 2) Word Reading CAT (packets-cat.js) keeps missed-words Word-Card DI drill & Copy buttons visible
//    even when all lower steps are solid, adds Vocabulary & Maze Teacher DI script links for fluent
//    readers, hides all teacher DI controls in student mode, and embeds the tier-specific 3-beat DI
//    routine inside the downloaded Word conference handout (.docx).
// 3) Group Results cards (packets-results.js) achieve full action parity with Single-Student cards
//    by adding single-word "Teach & blend group words" links on Decoding & Spelling Scaffolds and
//    Vocabulary Teaching group cards.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const ZIP = require(path.join(ROOT, 'packets_zip.js'));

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

describe('Wave 23 DI Flow Enhancements (2026-12-13)', () => {
  it('mounts literacy DI handoffs in Class Hub Review Progress groups, reading summaries, and student cards (omitting Math)', () => {
    const dom = new JSDOM(read('packets-class.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-class.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.requestAnimationFrame = (cb) => { cb(); return 0; };

    for (const rel of [
      'word_sounds_take_home_loader.js',
      'packets_class_levels.js',
      'packets_class.js',
      'packets_class_review.js',
      'packets_class_planning.js',
      'packets_class_review_ui.js',
    ]) {
      w.eval(read(rel));
    }

    // 1. Direct helper checks
    const planning = w.AlloPacketClassPlanning;
    expect(typeof planning.literacyDiLinks).toBe('function');

    const phonicsLinks = planning.literacyDiLinks('blending', ['ship', 'chin', 'rain cloud'], { lang: 'es' });
    expect(phonicsLinks.map((x) => x.kind)).toEqual(['script', 'cards', 'blend']);
    expect(phonicsLinks[0].href).toContain('packets-make.html#rehearse=');
    expect(phonicsLinks[0].href).toContain('activities=blending');
    expect(phonicsLinks[0].href).toContain('l1=es');
    expect(phonicsLinks[0].href).toContain('&script=1');
    expect(phonicsLinks[1].href).toContain('packets-present-export.html#words=');
    expect(phonicsLinks[1].href).toContain('&script=1');
    expect(phonicsLinks[2].href).toBe('packets-make.html#rehearse=ship%2Cchin&l1=es&teach=words');

    const vocabLinks = planning.literacyDiLinks('vocab_meaning', ['habitat', 'water cycle']);
    expect(vocabLinks.map((x) => x.kind)).toEqual(['script', 'cards', 'blend']);
    expect(vocabLinks[0].href).toContain('packets-vocab.html#rehearse=');
    expect(vocabLinks[0].href).toContain('&script=1');
    expect(vocabLinks[2].href).toBe('packets-make.html#rehearse=habitat&teach=words');

    const raLinks = planning.literacyDiLinks('read_along', []);
    expect(raLinks).toHaveLength(1);
    expect(raLinks[0].href).toBe('packets-read-along.html#practice-mode&script=1');

    expect(planning.literacyDiLinks('math_ccc', ['4 + 5'])).toEqual([]);
    expect(planning.literacyDiLinks('math_rehearsal', ['7 × 3'])).toEqual([]);

    // 2. Full mounted Review Progress DOM check
    const kit = w.AlloPacketClass;
    const levels = w.AlloPacketClassLevels;
    const sha = (focus, diff) => 'v-p' + w.AlloWordSoundsTakeHome.sha256(focus + '|' + levels.effective(focus, diff)).hex.slice(0, 8);
    const now = Date.now();
    const daysAgo = (n) => now - n * 86400000;

    const cls = kit.roster({
      kind: kit.kind,
      version: 1,
      defaults: { focus: 'blending', difficulty: 'medium', count: 8, language: 'en' },
      students: [
        { code: 'BlueFox', profile: { focus: 'blending', difficulty: 'medium', language: 'es' } },
        { code: 'RedOwl', profile: { focus: 'blending', difficulty: 'medium', language: 'en' } },
        { code: 'GreenElk', profile: { focus: 'read_along', difficulty: 'medium', language: 'en' } },
        { code: 'GoldBear', profile: { focus: 'math_ccc', difficulty: 'medium', language: 'en' } },
      ],
    });

    const makePhonicsSession = (learner, dAgo, sid) => ({
      learner,
      sessionId: sid,
      mode: 'practice',
      integrity: 'ok',
      packetVersion: sha('blending', 'medium'),
      start: daysAgo(dAgo),
      finishedLocal: new Date(daysAgo(dAgo) + 60000).toISOString(),
      items: [
        { word: 'ship', activity: 'blending', correct: true, attempted: true, firstTry: false },
        { word: 'chin', activity: 'blending', correct: true, attempted: true, firstTry: false },
        { word: 'cat', activity: 'blending', correct: true, attempted: true, firstTry: true },
        { word: 'sun', activity: 'blending', correct: true, attempted: true, firstTry: true },
      ],
    });

    const sessions = [
      makePhonicsSession('BlueFox', 2, 'bf-1'),
      makePhonicsSession('BlueFox', 1, 'bf-2'),
      makePhonicsSession('RedOwl', 2, 'ro-1'),
      makePhonicsSession('RedOwl', 1, 'ro-2'),
      {
        learner: 'GreenElk',
        sessionId: 'ge-ra-1',
        mode: 'practice',
        integrity: 'ok',
        packetVersion: sha('read_along', 'medium'),
        start: daysAgo(1),
        finishedLocal: new Date(daysAgo(1) + 90000).toISOString(),
        items: [
          { word: 'S1', activity: 'read_along', practice: true, helpLevel: 1, attempted: true, correct: true, firstTry: true },
          { word: 'S2', activity: 'read_along', practice: true, helpLevel: 1, attempted: true, correct: true, firstTry: true },
        ],
      },
      {
        learner: 'GoldBear',
        sessionId: 'gb-m-1',
        mode: 'practice',
        integrity: 'ok',
        packetVersion: sha('math_ccc', 'medium'),
        start: daysAgo(1),
        finishedLocal: new Date(daysAgo(1) + 60000).toISOString(),
        items: [
          { word: '4 + 5', activity: 'math_ccc', correct: true, attempted: true, firstTry: false },
          { word: '6 + 3', activity: 'math_ccc', correct: true, attempted: true, firstTry: false },
          { word: '2 + 2', activity: 'math_ccc', correct: true, attempted: true, firstTry: true },
          { word: '3 + 3', activity: 'math_ccc', correct: true, attempted: true, firstTry: true },
        ],
      },
    ];

    const $ = (id) => d.getElementById(id);
    const add = (parent, tag, text, cls) => {
      const n = d.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      parent.appendChild(n);
      return n;
    };
    const button = (parent, text, fn) => {
      const b = add(parent, 'button', text);
      b.type = 'button';
      b.onclick = fn;
      return b;
    };
    const many = (n, one, plural) => n + ' ' + (n === 1 ? one : (plural || one + 's'));

    const ui = w.AlloPacketClassReviewUI.mount({
      $,
      add,
      button,
      many,
      focuses: (sel) => { Object.entries(kit.focus).forEach(([k, v]) => sel.add(new w.Option(v, k))); },
      levelOptions: (sel, f, cur) => { sel.length = 0; sel.add(new w.Option('Standard', cur || 'medium')); },
      task: (fn) => fn(),
      save: () => {},
      go: () => {},
      openFile: () => {},
      renderClass: () => {},
      getClass: () => cls,
      saveClass: () => {},
      followup: () => {},
      nextLesson: () => {},
      preparePersonal: () => {},
      onReturns: () => {},
      differentList: () => {},
    });

    ui.open('class', sessions, false, null);

    // Practice-together group picker has Phonics DI links
    const groupBar = d.querySelector('[data-class-group-di="1"]');
    expect(groupBar).not.toBeNull();
    const grpScript = groupBar.querySelector('[data-class-di-script="1"]');
    const grpCards = groupBar.querySelector('[data-class-di-cards="1"]');
    const grpBlend = groupBar.querySelector('[data-class-di-blend="1"]');
    expect(grpScript.getAttribute('href')).toContain('packets-make.html#rehearse=');
    expect(grpScript.getAttribute('href')).toContain('activities=blending');
    expect(grpScript.getAttribute('href')).toContain('&script=1');
    expect(grpCards.getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(grpBlend.getAttribute('href')).toContain('&teach=words');

    // Weekly Completed Reading has Read-Along DI link
    const readingBar = d.querySelector('[data-class-reading-di="1"]');
    expect(readingBar).not.toBeNull();
    expect(readingBar.querySelector('[data-class-di-script="1"]').getAttribute('href')).toBe('packets-read-along.html#practice-mode&script=1');

    // Individual Spanish Phonics student carries l1=es into DI links
    const bfCard = d.querySelector('.progress-card[data-code="BlueFox"]');
    expect(bfCard).not.toBeNull();
    const bfBar = bfCard.querySelector('[data-class-student-di="1"]');
    expect(bfBar).not.toBeNull();
    expect(bfBar.querySelector('[data-class-di-script="1"]').getAttribute('href')).toContain('&l1=es&script=1');
    expect(bfBar.querySelector('[data-class-di-blend="1"]').getAttribute('href')).toContain('&l1=es&teach=words');

    // Individual Read-Along student gets Read-Along Teacher script link
    const geCard = d.querySelector('.progress-card[data-code="GreenElk"]');
    expect(geCard).not.toBeNull();
    const geBar = geCard.querySelector('[data-class-student-di="1"]');
    expect(geBar).not.toBeNull();
    expect(geBar.querySelector('[data-class-di-script="1"]').getAttribute('href')).toBe('packets-read-along.html#practice-mode&script=1');

    // Individual Math student gets ZERO literacy DI links
    const gbCard = d.querySelector('.progress-card[data-code="GoldBear"]');
    expect(gbCard).not.toBeNull();
    expect(gbCard.querySelector('[data-class-student-di="1"]')).toBeNull();
  });

  it('upgrades CAT summary DI links (teachNext, solid-with-misses, student hide) and embeds 3-beat DI routine in Word .docx', async () => {
    const dom = new JSDOM(read('packets-cat.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-cat.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};

    const indexJson = read('packets_cat_pools/index.json');
    const poolRaw = JSON.parse(read('packets_cat_pools/pool-01.json'));
    // Strip heavy base64 audio in test pool so JSDOM stays snappy
    poolRaw.items.forEach((it) => { it.audio = ''; });
    const poolJson = JSON.stringify(poolRaw);

    w.fetch = async (url) => {
      const u = String(url || '');
      const body = u.includes('index.json') ? indexJson : poolJson;
      return { ok: true, status: 200, json: async () => JSON.parse(body), text: async () => body };
    };
    w.Audio = class MockAudio {
      play() { return Promise.resolve(); }
      pause() {}
      addEventListener() {}
      removeEventListener() {}
    };

    const capturedDownloads = [];
    w.URL.createObjectURL = (blob) => {
      capturedDownloads.push(blob);
      return 'blob:cat-test-' + capturedDownloads.length;
    };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};

    // Preload packets_docx.js alongside the page scripts so #cat-download-docx runs offline in JSDOM
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    w.eval(read('packets_docx.js'));

    await waitUntil(() => d.getElementById('cat-begin') && !d.getElementById('cat-begin').disabled);

    // Select code name (must be valid entries from ADJ / ANI) and Adult mode
    d.getElementById('cat-adj').value = 'Alpine';
    d.getElementById('cat-animal').value = 'Fox';
    const adultRadio = d.querySelector('input[name="cat-mode"][value="adult"]');
    adultRadio.checked = true;
    adultRadio.dispatchEvent(new w.Event('change', { bubbles: true }));

    // Scenario A: Adult-led check with misses -> teachNext set + .docx contains 3-beat DI cue
    d.getElementById('cat-begin').click();
    await waitUntil(() => !d.getElementById('cat-run').hidden);
    for (let i = 0; i < 6; i++) {
      if (!d.getElementById('cat-done').hidden) break;
      d.getElementById('cat-btn-missed').click();
    }
    if (d.getElementById('cat-done').hidden) d.getElementById('cat-stop').click();
    await waitUntil(() => !d.getElementById('cat-done').hidden);

    expect(d.querySelector('[data-cat-di-cue="1"]')).not.toBeNull();
    const wcBtnA = d.querySelector('[data-cat-word-cards-script="1"]');
    expect(wcBtnA).not.toBeNull();
    expect(wcBtnA.getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(wcBtnA.getAttribute('href')).toContain('&script=1');
    expect(d.querySelector('[data-cat-copy-missed="1"]')).not.toBeNull();

    // Download Word conference report (.docx) and inspect word/document.xml
    const beforeDl = capturedDownloads.length;
    d.getElementById('cat-download-docx').click();
    await waitUntil(() => capturedDownloads.length > beforeDl);
    const docxBlob = capturedDownloads[capturedDownloads.length - 1];
    const buf = new Uint8Array(await docxBlob.arrayBuffer());
    const entries = ZIP.readZip(buf);
    const docEntry = entries.find((e) => e.name === 'word/document.xml');
    expect(docEntry).toBeTruthy();
    const docXml = new TextDecoder('utf-8').decode(docEntry.bytes);
    expect(docXml).toContain('Direct Instruction (I do, we do, you do):');

    // Scenario B: Adult-led check starting at Step 8, all quick answers -> solid & quick (teachNext === null)
    // Start fresh check
    d.getElementById('cat-restart').click();
    if (!d.getElementById('cat-done').hidden) d.getElementById('cat-restart').click();
    await waitUntil(() => !d.getElementById('cat-setup').hidden);
    d.getElementById('cat-adj').value = 'Bold';
    d.getElementById('cat-animal').value = 'Owl';
    d.getElementById('cat-start').value = '8';
    adultRadio.checked = true;
    d.getElementById('cat-begin').click();
    await waitUntil(() => !d.getElementById('cat-run').hidden);

    for (let i = 0; i < 20; i++) {
      if (!d.getElementById('cat-done').hidden) break;
      d.getElementById('cat-btn-quick').click();
    }
    if (d.getElementById('cat-done').hidden) d.getElementById('cat-stop').click();
    await waitUntil(() => !d.getElementById('cat-done').hidden);

    const vocabAdv = d.querySelector('[data-cat-vocab-script="1"]');
    const mazeAdv = d.querySelector('[data-cat-maze-script="1"]');
    expect(vocabAdv).not.toBeNull();
    expect(vocabAdv.getAttribute('href')).toBe('packets-vocab.html#practice-mode&script=1');
    expect(mazeAdv).not.toBeNull();
    expect(mazeAdv.getAttribute('href')).toBe('packets-maze.html#practice-mode&script=1');
    // Zero misses -> missed-word buttons are omitted cleanly
    expect(d.querySelector('[data-cat-word-cards-script="1"]')).toBeNull();
    expect(d.querySelector('[data-cat-copy-missed="1"]')).toBeNull();

    // Scenario C: Student self-tap mode hides all teacher DI links (even with misses)
    d.getElementById('cat-restart').click();
    if (!d.getElementById('cat-done').hidden) d.getElementById('cat-restart').click();
    await waitUntil(() => !d.getElementById('cat-setup').hidden);
    d.getElementById('cat-adj').value = 'Calm';
    d.getElementById('cat-animal').value = 'Deer';
    const stuRadio = d.querySelector('input[name="cat-mode"][value="student"]');
    stuRadio.checked = true;
    d.getElementById('cat-begin').click();
    await waitUntil(() => !d.getElementById('cat-run').hidden);
    if (d.getElementById('cat-skip-warm') && !d.getElementById('cat-skip-warm').hidden) {
      d.getElementById('cat-skip-warm').click();
    }
    // End student check via double stop (with pause > STOP_DOUBLE_TAP_MS = 700ms)
    d.getElementById('cat-stop').click();
    await wait(750);
    d.getElementById('cat-stop').click();
    await waitUntil(() => !d.getElementById('cat-done').hidden);

    expect(d.querySelector('[data-cat-word-cards-script="1"]')).toBeNull();
    expect(d.querySelector('[data-cat-copy-missed="1"]')).toBeNull();
    expect(d.querySelector('[data-cat-vocab-script="1"]')).toBeNull();
    expect(d.querySelector('[data-cat-maze-script="1"]')).toBeNull();
  });

  it('adds single-word Teach & blend group words links on Group Decoding Scaffolds and Group Vocab Teaching cards', async () => {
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

    const mkDocs = (learner, suffix) => [
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w23-voc-' + suffix,
        packetId: 'w23-voc-pack',
        packetVersion: '1',
        learner,
        title: 'Ecosystem Vocab',
        mode: 'practice',
        startedAt: '2026-12-10T10:00:00Z',
        finishedAt: '2026-12-10T10:05:00Z',
        durationS: 300,
        items: [
          { itemId: 'vm-1', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'habitat', target: 'natural home', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3200, supports: { taughtWord: 1, afterTeaching: 1 } },
          { itemId: 'vm-2', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'water cycle', target: 'movement of water', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3400, supports: { taughtWord: 1, afterTeaching: 1 } },
        ],
      },
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w23-dec-' + suffix,
        packetId: 'w23-dec-pack',
        packetVersion: '1',
        learner,
        title: 'Phonics Decoding & Spelling',
        mode: 'practice',
        startedAt: '2026-12-10T11:00:00Z',
        finishedAt: '2026-12-10T11:05:00Z',
        durationS: 300,
        items: [
          { itemId: 'map-1', activity: 'mapping', activityTitle: 'Sound Mapping', scored: true, word: 'ship', target: 'sh i p', responses: ['s i p'], correct: false, firstTry: false, tries: 2, timeMs: 3100, supports: { firstSoundHint: 1 } },
          { itemId: 'map-2', activity: 'mapping', activityTitle: 'Sound Mapping', scored: true, word: 'rain cloud', target: 'r ai n', responses: ['r a n'], correct: false, firstTry: false, tries: 2, timeMs: 3300, supports: { firstSoundHint: 1 } },
        ],
      },
    ];

    const docs = [...mkDocs('BlueFox', 'a'), ...mkDocs('RedOwl', 'b')];
    const makeFile = (name, obj) => {
      const json = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(json);
      return { name, size: bytes.byteLength, _bytes: bytes, text: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(bytes.buffer) };
    };
    const input = d.getElementById('files');
    Object.defineProperty(input, 'files', { configurable: true, value: docs.map((doc, idx) => makeFile(`w23-${idx}.json`, doc)) });
    input.dispatchEvent(new w.Event('change'));

    await waitUntil(() => {
      const selEl = d.getElementById('pick-learner');
      return selEl && [...selEl.options].some((o) => o.textContent.startsWith('BlueFox'));
    }, 8000);
    if (d.getElementById('state-check') && !d.getElementById('state-check').hidden) {
      d.getElementById('show-results').click();
    }
    const groupRadio = d.querySelector('input[name="view"][value="group"]');
    if (groupRadio) {
      groupRadio.checked = true;
      groupRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    }
    const grpSc = await waitUntil(() => d.querySelector('[data-group-literacy-scaffolds="1"]'));
    expect(grpSc).not.toBeNull();
    const grpScBlend = grpSc.querySelector('[data-group-literacy-scaffolds-blend="1"]');
    expect(grpScBlend).not.toBeNull();
    expect(grpScBlend.getAttribute('href')).toBe('packets-make.html#rehearse=ship&teach=words');

    const grpVoc = d.querySelector('[data-group-vocab-teaching="1"]');
    expect(grpVoc).not.toBeNull();
    const grpVocBlend = grpVoc.querySelector('[data-group-vocab-teaching-blend="1"]');
    expect(grpVocBlend).not.toBeNull();
    expect(grpVocBlend.getAttribute('href')).toBe('packets-make.html#rehearse=habitat&teach=words');
  });

  it('preserves zero-AI and browser-safe regex invariants across Wave 23 touched files', () => {
    for (const rel of ['packets_class_planning.js', 'packets_class_review_ui.js', 'packets-cat.js']) {
      const src = read(rel);
      expect(src).not.toMatch(/\(\?<=/);
    }
    const planSrc = read('packets_class_planning.js');
    const revSrc = read('packets_class_review_ui.js');
    expect(planSrc).not.toMatch(/\bAI\b/);
    expect(revSrc).not.toMatch(/\bAI\b/);
    expect(read('packets-results.js')).toContain('data-group-literacy-scaffolds-blend');
    expect(read('packets-results.js')).toContain('data-group-vocab-teaching-blend');
  });
});
