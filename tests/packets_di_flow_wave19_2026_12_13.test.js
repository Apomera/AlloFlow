// Wave 19 Direct Instruction flow enhancements (2026-12-13):
// 1) 1-click safe station launch links ([data-di-item-launch="1"]) inside live Small-Group & 1-on-1 DI Huddle
//    modals (packets-print-cards.js + packets-results.js), rejecting unsafe/external/traversal hrefs.
// 2) Warm, jargon-free English-only home carryover hints for Vocabulary, Decoding/Spelling, and Quick Naming
//    practice moments in Copy family message (packets-results.js), preserving reviewed non-English translations.
// 3) Order-independent hash handling & Check-mode protection in Choice, Sort & Write (packets-choice.js).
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

describe('Wave 19 DI Flow Enhancements (2026-12-13)', () => {
  it('renders safe 1-click station launch links in custom DI huddle modals and rejects unsafe URLs', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-results.html' });
    const w = dom.window, d = w.document;
    opened.push(w);
    const pc = cards.create(d, w);

    pc.openCustomDiScript({
      scriptTitle: 'Small-group DI huddle script',
      packetTitle: 'Test Huddle',
      items: [
        { primary: 'Vocabulary: habitat', secondary: 'Targets: habitat', href: 'packets-vocab.html#rehearse=habitat&script=1', hrefLabel: 'Open station' },
        { primary: 'Unsafe JS', secondary: 'blocked', href: 'javascript:alert(1)' },
        { primary: 'Unsafe External', secondary: 'blocked', href: 'https://evil.test/x.html' },
        { primary: 'Unsafe Traversal', secondary: 'blocked', href: '../packets-vocab.html#script=1' },
      ],
    });

    const links = [...d.querySelectorAll('#print-di-script-view [data-di-item-launch="1"]')];
    expect(links.length).toBe(1);
    expect(links[0].textContent).toBe('Open station');
    expect(links[0].getAttribute('href')).toBe('packets-vocab.html#rehearse=habitat&script=1');
    expect(links[0].classList.contains('no-print')).toBe(true);
    expect(links[0].getAttribute('target')).toBe('_blank');
    expect(links[0].getAttribute('rel')).toBe('noopener');
  });

  it('wires 1-click station links in live Group & 1-on-1 Huddle modals and adds English-only literacy home hints in Copy family message', async () => {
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
    w.AlloPacketPrintCards = cards.create(d, w);
    let copiedText = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (txt) => { copiedText = String(txt || ''); } },
    });
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    const docs = [
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w19-voc-1',
        packetId: 'w19-voc-pack',
        packetVersion: '1',
        learner: 'BlueFox',
        title: 'Science Vocab',
        mode: 'practice',
        startedAt: '2026-12-10T10:00:00Z',
        finishedAt: '2026-12-10T10:05:00Z',
        durationS: 300,
        items: [
          { itemId: 'vm-1', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'habitat', target: 'natural home', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3500, supports: { taughtWord: 1, afterTeaching: 1 } },
          { itemId: 'vm-2', activity: 'vocab_word', activityTitle: 'Meaning to word', scored: true, word: 'habitat', target: 'habitat', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3100 },
        ],
      },
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w19-scaf-1',
        packetId: 'w19-scaf-pack',
        packetVersion: '1',
        learner: 'BlueFox',
        title: 'Decoding Practice',
        mode: 'practice',
        startedAt: '2026-12-10T11:00:00Z',
        finishedAt: '2026-12-10T11:05:00Z',
        durationS: 300,
        items: [
          { itemId: 'mapping-01', activity: 'mapping', activityTitle: 'Sound Mapping', scored: true, word: 'frog', target: 'f r o g', responses: ['f o r g'], correct: false, firstTry: false, tries: 2, timeMs: 4200, supports: { firstSoundHint: 1 } },
        ],
      },
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w19-qn-1',
        packetId: 'w19-qn-pack',
        packetVersion: '1',
        learner: 'BlueFox',
        title: 'Quick Naming Rehearsal',
        mode: 'practice',
        startedAt: '2026-12-10T12:00:00Z',
        finishedAt: '2026-12-10T12:03:00Z',
        durationS: 180,
        items: [
          { itemId: 'sr-1-new', activity: 'symbol_runner', activityTitle: 'Quick Naming', scored: true, word: 'b', target: 'b', responses: ['d'], correct: false, firstTry: false, tries: 2, timeMs: 2800 },
          { itemId: 'sr-2-known', activity: 'symbol_runner', activityTitle: 'Quick Naming', scored: true, word: 's', target: 's', responses: ['s'], correct: true, firstTry: true, tries: 1, timeMs: 1200 },
        ],
      },
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w19-voc-2',
        packetId: 'w19-voc-pack',
        packetVersion: '1',
        learner: 'RedOwl',
        title: 'Science Vocab',
        mode: 'practice',
        startedAt: '2026-12-10T10:15:00Z',
        finishedAt: '2026-12-10T10:20:00Z',
        durationS: 300,
        items: [
          { itemId: 'vm-1', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'habitat', target: 'natural home', responses: ['wrong'], correct: false, firstTry: false, tries: 2, timeMs: 3500, supports: { taughtWord: 1, afterTeaching: 1 } },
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
    }, 10000);
    if (d.getElementById('state-check') && !d.getElementById('state-check').hidden) {
      d.getElementById('show-results').click();
    }
    const grpRadio = d.querySelector('input[name="view"][value="group"]');
    if (grpRadio) {
      grpRadio.checked = true;
      grpRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    }
    await waitUntil(() => d.querySelector('[data-group-di-huddle="1"]'), 6000);

    // 1) Group Huddle modal shows clickable station launch links
    d.querySelector('[data-group-di-huddle="1"]').click();
    await wait(30);
    const groupLaunches = [...d.querySelectorAll('#print-di-script-view [data-di-item-launch="1"]')].map((a) => a.getAttribute('href'));
    expect(groupLaunches).toContain('packets-vocab.html#rehearse=habitat&script=1');
    expect(groupLaunches).toContain('packets-make.html#rehearse=frog&script=1');
    expect(groupLaunches).toContain('packets-symbol-runner.html#rehearse=b&script=1');

    // Close modal and switch to single-student view
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const radio = d.querySelector('input[name="view"][value="learner"]');
    radio.checked = true;
    radio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const sel = d.getElementById('pick-learner');
    const opt = [...sel.options].find((o) => o.textContent.startsWith('BlueFox'));
    sel.value = opt.value;
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(40);

    // 2) 1-on-1 DI Reteach Script modal also shows clickable station launch links
    d.querySelector('[data-learner-di-script="1"]').click();
    await wait(30);
    const learnerLaunches = [...d.querySelectorAll('#print-di-script-view [data-di-item-launch="1"]')].map((a) => a.getAttribute('href'));
    expect(learnerLaunches).toContain('packets-vocab.html#rehearse=habitat&script=1');
    expect(learnerLaunches).toContain('packets-make.html#rehearse=frog&script=1');
    expect(learnerLaunches).toContain('packets-symbol-runner.html#rehearse=b&script=1');

    // 3) Copy family message (English) includes warm home carryover lines with zero technical verdicts
    d.getElementById('copy-family-note').click();
    await wait(30);
    expect(copiedText).toContain('A word we practiced with a short teaching moment: habitat.');
    expect(copiedText).toContain('A reading and spelling word we practiced step by step: frog.');
    expect(copiedText).toContain('A letter or number we practiced together: b.');
    expect(copiedText).not.toMatch(/\d of \d|Held|Partly|Not yet|right alone/);

    // 4) Switch to Spanish: reviewed translation must NOT include unreviewed English carryover lines
    const langSel = d.getElementById('f-report-lang');
    langSel.value = 'es';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    copiedText = '';
    d.getElementById('copy-family-note').click();
    await wait(30);
    expect(copiedText).not.toContain('short teaching moment');
    expect(copiedText).not.toContain('step by step');
    expect(copiedText).not.toContain('letter or number we practiced');
  }, 60000);

  it('supports order-independent hashes and Check-mode protection in Choice, Sort & Write (packets-choice.js)', async () => {
    const bootChoice = (hash) => {
      const dom = new JSDOM(read('packets-choice.html'), {
        runScripts: 'outside-only',
        pretendToBeVisual: true,
        url: 'https://packets.test/packets-choice.html' + hash,
      });
      const w = dom.window, d = w.document;
      opened.push(w);
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      w.URL.createObjectURL = () => 'blob:ch-w19';
      w.URL.revokeObjectURL = () => {};
      w.HTMLElement.prototype.scrollIntoView = function () {};
      let openedSpec = null;
      w.AlloPacketPrintCards = Object.assign({}, cards.create(d, w), {
        openChoiceDiScript: (st) => { openedSpec = st; },
      });
      for (const s of [...d.querySelectorAll('script[src]')]) {
        const src = s.getAttribute('src');
        if (src) w.eval(read(src));
      }
      return { w, d, getOpened: () => openedSpec };
    };

    // 1) #script=1&practice-mode -> auto-opens Choice Teacher DI script in practice mode
    const c1 = bootChoice('#script=1&practice-mode');
    await waitUntil(() => c1.getOpened(), 4000);
    expect(c1.getOpened()).toBeTruthy();
    expect(c1.getOpened().mode).toBe('practice');

    // 2) #activity=sequence_order&script=1 -> switches to sequence_order and opens script
    const c2 = bootChoice('#activity=sequence_order&script=1');
    await waitUntil(() => c2.getOpened(), 4000);
    expect(c2.getOpened()).toBeTruthy();
    expect(c2.getOpened().activity).toBe('sequence_order');

    // 3) #script=1&check-mode -> sets probe/check mode and blocks script!
    const c3 = bootChoice('#script=1&check-mode');
    await wait(80);
    expect(c3.getOpened()).toBeNull();
    const probeRadio = c3.d.querySelector('input[name="mode"][value="probe"]');
    expect(probeRadio && probeRadio.checked).toBe(true);
  }, 45000);

  it('maintains static hygiene (no regex lookbehind and clean family-message wording in Wave 19 additions)', () => {
    const resSrc = read('packets-results.js');
    const w19Start = resSrc.indexOf('2026-12-13 (Wave 19)');
    expect(w19Start).toBeGreaterThan(-1);
    const snippet = resSrc.slice(w19Start, w19Start + 2600);
    expect(snippet).not.toContain('(?<=');
    expect(snippet).not.toMatch(/\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*)\b/i);

    expect(read('packets-choice.js')).not.toContain('(?<=');
    expect(read('packets-print-cards.js')).not.toContain('(?<=');
  });
});
