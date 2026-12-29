// Wave 17 Direct Instruction flow enhancements (2026-12-13):
// 1) Phonics maker (#rehearse=...&script=1) now advances to step 3 and auto-opens the Teacher DI Script
//    (including offline fallback when sound banks are unreachable), while plain #rehearse=... stays on step 2
//    and Check mode (#help=check&script=1) blocks the script.
// 2) Results exported Word Progress Reports (.docx) & Copy Student Note (teachingLinesFor) now include
//    Vocabulary teaching, Decoding & Spelling scaffolds, Quick Naming Incremental Rehearsal, and
//    Read-Along Comprehension DI focus alongside Phonics 3-beat teaching lines.
// 3) Flexible hash parameter order (with Check-mode protection) in packets-vocab.js and packets-symbol-runner.js.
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
const DOCX = require(path.join(ROOT, 'packets_docx.js'));
const ZIP = require(path.join(ROOT, 'packets_zip.js'));

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, timeout = 12000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const val = fn();
    if (val) return val;
    await wait(25);
  }
  return fn();
}

function docXml(docxRes) {
  return new TextDecoder('utf-8').decode(ZIP.readZip(docxRes.bytes).find((e) => e.name === 'word/document.xml').bytes);
}

function mountPhonicsMaker(hash) {
  const html = read('packets-make.html');
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-make.html' + (hash || ''),
  });
  const w = dom.window;
  const d = w.document;
  opened.push(w);
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.URL.createObjectURL = () => 'blob:w17-make';
  w.URL.revokeObjectURL = () => {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  // Simulate offline classroom (no audio banks downloadable) to verify DI script still opens cleanly.
  w.fetch = async () => ({ ok: false, status: 404, headers: { get: () => null }, text: async () => '' });
  const scripts = [...d.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
  for (const src of scripts.filter((s) => s !== 'packets-make.js')) w.eval(read(src));
  w.eval(read('packets-make.js'));
  const $ = (id) => d.getElementById(id);
  return {
    w,
    d,
    $,
    ready: () => waitUntil(() => $('loading') && $('loading').hidden, 12000),
  };
}

describe('Wave 17 DI Flow Enhancements (2026-12-13)', () => {
  it('auto-opens Phonics Teacher DI script on #rehearse=...&script=1, keeps plain #rehearse on step 2, and blocks Check mode', async () => {
    const pOpen = mountPhonicsMaker('#rehearse=ship,chat,thin,shop&activities=decoding,mapping&script=1');
    await pOpen.ready();
    expect(pOpen.$('step-3').hidden).toBe(false);
    expect(pOpen.$('reopen-list').textContent).toContain('The Teacher script opens when the file is made (step 3).');
    const modal = await waitUntil(() => {
      const el = pOpen.d.getElementById('print-di-script-view');
      return el && !el.hidden ? el : null;
    }, 10000);
    expect(modal).toBeTruthy();
    const modalText = modal.textContent.toLowerCase();
    expect(modalText).toContain('ship');
    expect(modalText).toContain('chat');
    expect(modalText).toContain('thin');
    expect(modalText).toContain('shop');

    // Plain #rehearse=... without &script=1 stays on step 2 and does not open the script.
    const pPlain = mountPhonicsMaker('#rehearse=ship,chat');
    await pPlain.ready();
    await wait(80);
    expect(pPlain.$('step-2').hidden).toBe(false);
    expect(pPlain.d.getElementById('print-di-script-view')).toBeNull();

    // Check mode with #rehearse=...&help=check&script=1 blocks the script and stays on step 2.
    const pCheck = mountPhonicsMaker('#rehearse=ship,chat&help=check&script=1');
    await pCheck.ready();
    await wait(80);
    expect(pCheck.$('step-2').hidden).toBe(false);
    expect(pCheck.$('reopen-list').textContent).toContain('There is no Teacher script with Check.');
    expect(pCheck.d.getElementById('print-di-script-view')).toBeNull();
  }, 60000);

  it('includes Vocabulary, Decoding/Spelling scaffolds, Quick Naming rehearsal, and Read-Along comprehension DI focus in Word Progress Reports and Copy Student Note', async () => {
    const dom = new JSDOM(read('packets-results.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-results.html',
    });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    let copiedNote = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (txt) => { copiedNote = String(txt || ''); } },
    });
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    const docs = [
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w17-voc-1',
        packetId: 'w17-voc-pack',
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
          { itemId: 'vm-3', activity: 'vocab_meaning', activityTitle: 'Word to meaning', scored: true, word: 'canopy', target: 'top tree layer', responses: ['top tree layer'], correct: true, firstTry: true, tries: 1, timeMs: 2100 },
        ],
      },
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w17-scaf-1',
        packetId: 'w17-scaf-pack',
        packetVersion: '1',
        learner: 'BlueFox',
        title: 'Decoding Practice',
        mode: 'practice',
        startedAt: '2026-12-10T11:00:00Z',
        finishedAt: '2026-12-10T11:05:00Z',
        durationS: 300,
        items: [
          { itemId: 'mapping-01', activity: 'mapping', activityTitle: 'Sound Mapping', scored: true, word: 'frog', target: 'f r o g', responses: ['f o r g'], correct: false, firstTry: false, tries: 2, timeMs: 4200, supports: { firstSoundHint: 1 } },
          { itemId: 'decoding-02', activity: 'decoding', activityTitle: 'Read & Match', scored: true, word: 'ship', target: 'ship', responses: ['shop', 'ship'], correct: true, firstTry: false, tries: 2, timeMs: 3200, supports: { decodingScaffold: 1 } },
        ],
      },
      {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'w17-qn-1',
        packetId: 'w17-qn-pack',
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
        sessionId: 'w17-ra-1',
        packetId: 'w17-ra-pack',
        packetVersion: '1',
        learner: 'BlueFox',
        title: 'Pond Story',
        mode: 'practice',
        startedAt: '2026-12-10T13:00:00Z',
        finishedAt: '2026-12-10T13:05:00Z',
        durationS: 300,
        items: [
          {
            itemId: 'read_along-01',
            activity: 'read_along',
            activityTitle: 'Read Along',
            scored: false,
            word: 'Page 1',
            responses: ['read', '1: Clouds are heavy (not right, 3 tries)'],
            questionMeta: [
              { n: 1, id: 'q1', page: 1, kind: 'mc', skill: 'inference', prompt: 'Why did the plants droop?', helpLevel: 4 },
            ],
            timeMs: 11000,
          },
        ],
      },
    ];

    const fileInput = d.getElementById('files');
    const makeFile = (name, obj) => {
      const json = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(json);
      return {
        name,
        size: bytes.byteLength,
        _bytes: bytes,
        text: () => Promise.resolve(json),
        arrayBuffer: () => Promise.resolve(bytes.buffer),
      };
    };
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: docs.map((one) => makeFile(one.sessionId + '.json', one)),
    });
    fileInput.dispatchEvent(new w.Event('change'));
    await waitUntil(() => {
      const selEl = d.getElementById('pick-learner');
      return selEl && [...selEl.options].some((o) => o.textContent.startsWith('BlueFox'));
    }, 12000);
    if (d.getElementById('state-check') && !d.getElementById('state-check').hidden) {
      d.getElementById('show-results').click();
    }

    const radio = d.querySelector('input[name="view"][value="learner"]');
    radio.checked = true;
    radio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const sel = d.getElementById('pick-learner');
    const opt = [...sel.options].find((o) => o.textContent.startsWith('BlueFox'));
    expect(opt).toBeTruthy();
    sel.value = opt.value;
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(50);

    const model = JSON.parse(JSON.stringify(w.AlloPacketResultsUi.buildProgressReportModel()));
    const focus = model.studentFocus.find((sf) => sf.learner === 'BlueFox');
    expect(focus).toBeTruthy();
    expect(Array.isArray(focus.teaching)).toBe(true);
    const joined = focus.teaching.join('\n');
    expect(joined).toContain('Vocabulary teaching:');
    expect(joined).toContain('Vocabulary words to reteach live: habitat.');
    expect(joined).toContain('Decoding & spelling scaffolds:');
    expect(joined).toContain('Decoding & spelling words to reteach: frog');
    expect(joined).toContain('Quick Naming rehearsal:');
    expect(joined).toContain('Quick Naming symbols to rehearse: b.');
    expect(joined).toContain('Read-Along comprehension focus:');
    expect(focus.teaching[focus.teaching.length - 1]).toContain('Classroom practice counts only');

    // Word .docx output includes the Response to teaching section with these literacy DI lines
    const xml = docXml(DOCX.buildProgressReportDocx(model, {}));
    expect(xml).toContain('Response to teaching');
    expect(xml).toContain('Vocabulary words to reteach live: habitat.');
    expect(xml).toContain('Quick Naming symbols to rehearse: b.');

    // Copy student note button includes the same literacy DI lines
    const copyBtn = d.getElementById('copy-learner-summary');
    expect(copyBtn).toBeTruthy();
    copyBtn.click();
    await wait(30);
    expect(copiedNote).toContain('Response to teaching:');
    expect(copiedNote).toContain('Vocabulary words to reteach live: habitat.');
    expect(copiedNote).toContain('Decoding & spelling words to reteach: frog');
    expect(copiedNote).toContain('Quick Naming symbols to rehearse: b.');
  }, 60000);

  it('supports flexible hash parameter order (and Check-mode blocks) in Vocabulary and Quick Naming makers', async () => {
    // 1) Vocabulary: #practice-mode&rehearse=...&script=1
    const vDom1 = new JSDOM(read('packets-vocab.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-vocab.html#practice-mode&rehearse=habitat,predator,prey,adapt&script=1',
    });
    opened.push(vDom1.window);
    const vw1 = vDom1.window, vd1 = vw1.document;
    vw1.TextEncoder = TextEncoder; vw1.TextDecoder = TextDecoder;
    vw1.URL.createObjectURL = () => 'blob:v1'; vw1.URL.revokeObjectURL = () => {};
    let openedVocab1 = null;
    for (const s of [...vd1.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets-vocab.js') {
        vw1.eval(read('packets-print-cards.js'));
        if (vw1.AlloPacketPrintCards) {
          const orig = vw1.AlloPacketPrintCards.openVocabDiScript;
          vw1.AlloPacketPrintCards.openVocabDiScript = (st) => { openedVocab1 = st; return orig(st); };
        }
      }
      if (src === 'packets_vocab_bank_en.js') vw1.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else vw1.eval(read(src));
    }
    await waitUntil(() => openedVocab1, 5000);
    expect(openedVocab1).toBeTruthy();
    expect(openedVocab1.mode).toBe('practice');
    expect(openedVocab1.entries.map((e) => e.word)).toEqual(['habitat', 'predator', 'prey', 'adapt']);

    // 2) Vocabulary: #check-mode&rehearse=...&script=1 must block script!
    const vDom2 = new JSDOM(read('packets-vocab.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-vocab.html#check-mode&rehearse=habitat,predator,prey,adapt&script=1',
    });
    opened.push(vDom2.window);
    const vw2 = vDom2.window, vd2 = vw2.document;
    vw2.TextEncoder = TextEncoder; vw2.TextDecoder = TextDecoder;
    vw2.URL.createObjectURL = () => 'blob:v2'; vw2.URL.revokeObjectURL = () => {};
    let openedVocab2 = null;
    for (const s of [...vd2.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets-vocab.js') {
        vw2.eval(read('packets-print-cards.js'));
        if (vw2.AlloPacketPrintCards) {
          const orig = vw2.AlloPacketPrintCards.openVocabDiScript;
          vw2.AlloPacketPrintCards.openVocabDiScript = (st) => { openedVocab2 = st; return orig(st); };
        }
      }
      if (src === 'packets_vocab_bank_en.js') vw2.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else vw2.eval(read(src));
    }
    await wait(120);
    expect(openedVocab2).toBeNull();
    expect(vd2.getElementById('f-words').value).toContain('habitat');

    // 3) Quick Naming: #practice-mode&rehearse=b,d&script=1
    const srDom1 = new JSDOM(read('packets-symbol-runner.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-symbol-runner.html#practice-mode&rehearse=b,d&script=1',
    });
    opened.push(srDom1.window);
    const srw1 = srDom1.window, srd1 = srw1.document;
    srw1.TextEncoder = TextEncoder; srw1.TextDecoder = TextDecoder;
    srw1.URL.createObjectURL = () => 'blob:sr1'; srw1.URL.revokeObjectURL = () => {};
    let openedSr1 = null;
    srw1.AlloPacketPrintCards = Object.assign({}, cards.create(srd1, srw1), {
      openSymbolRunnerDiScript: (st) => { openedSr1 = st; },
    });
    for (const s of [...srd1.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) srw1.eval(read(src));
    }
    await wait(80);
    expect(openedSr1).toBeTruthy();
    expect(openedSr1.mode).toBe('practice');
    expect(openedSr1.rehearsal).toBe(true);

    // 4) Quick Naming: #check-mode&rehearse=b,d&script=1 must block script!
    const srDom2 = new JSDOM(read('packets-symbol-runner.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-symbol-runner.html#check-mode&rehearse=b,d&script=1',
    });
    opened.push(srDom2.window);
    const srw2 = srDom2.window, srd2 = srw2.document;
    srw2.TextEncoder = TextEncoder; srw2.TextDecoder = TextDecoder;
    srw2.URL.createObjectURL = () => 'blob:sr2'; srw2.URL.revokeObjectURL = () => {};
    let openedSr2 = null;
    srw2.AlloPacketPrintCards = Object.assign({}, cards.create(srd2, srw2), {
      openSymbolRunnerDiScript: (st) => { openedSr2 = st; },
    });
    for (const s of [...srd2.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) srw2.eval(read(src));
    }
    await wait(80);
    expect(openedSr2).toBeNull();
    expect(srd2.querySelector('input[name="sr-packet-mode"][value="check"]').checked).toBe(true);

    // 5) Quick Naming: #symbols=b,d,p,q&script=1 strips &script=1 cleanly and opens script!
    const srDom3 = new JSDOM(read('packets-symbol-runner.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-symbol-runner.html#symbols=b,d,p,q&script=1',
    });
    opened.push(srDom3.window);
    const srw3 = srDom3.window, srd3 = srw3.document;
    srw3.TextEncoder = TextEncoder; srw3.TextDecoder = TextDecoder;
    srw3.URL.createObjectURL = () => 'blob:sr3'; srw3.URL.revokeObjectURL = () => {};
    let openedSr3 = null;
    srw3.AlloPacketPrintCards = Object.assign({}, cards.create(srd3, srw3), {
      openSymbolRunnerDiScript: (st) => { openedSr3 = st; },
    });
    for (const s of [...srd3.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) srw3.eval(read(src));
    }
    await wait(80);
    expect(openedSr3).toBeTruthy();
    expect(openedSr3.mode).toBe('practice');
    expect(srd3.getElementById('sr-custom').value).toBe('b, d, p, q');
  }, 45000);

  it('maintains static hygiene (no regex lookbehind and clean non-overselling wording in Wave 17 additions)', () => {
    const resSrc = read('packets-results.js');
    const w17Start = resSrc.indexOf('2026-12-13 (Wave 17)');
    const w17End = resSrc.indexOf('function drawLearner()', w17Start);
    expect(w17Start).toBeGreaterThan(-1);
    const snippet = resSrc.slice(w17Start, w17End);
    expect(snippet).not.toContain('(?<=');
    expect(snippet).not.toMatch(/\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*|learners?)\b/i);

    for (const f of ['packets-vocab.js', 'packets-symbol-runner.js']) {
      const src = read(f);
      const start = src.indexOf(f === 'packets-vocab.js' ? 'function parseVocabHashParts' : 'function parseSrHashParts');
      expect(start).toBeGreaterThan(-1);
      expect(src.slice(start, start + 3500)).not.toContain('(?<=');
    }
  });
});
