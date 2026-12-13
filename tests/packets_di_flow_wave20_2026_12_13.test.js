// Wave 20 Direct Instruction flow enhancements (2026-12-13):
// 1) 1-click live "Open Comprehension DI script" button on both Group and Single-Student Read-Along
//    Comprehension focus cards in packets-results.js (with missed prompts + Read-Along station link).
// 2) Vocabulary follow-up drafts (packets_followup.js + packets-vocab.js) auto-enable Practice DI defaults
//    (mode: 'practice', teachMissed: true, repeatMissed: true, previewWords: true) and honor openScript
//    (always blocked in Check mode).
// 3) Complete Check-mode hash guard in packets-compile.js (#script=1&check-mode blocked; #script=1&practice-mode
//    opens script) + Vocabulary measure routing in packets-rti.js.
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
const reader = require(path.join(ROOT, 'packets_results_reader.js'));
const followup = require(path.join(ROOT, 'packets_followup.js'));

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

describe('Wave 20 DI Flow Enhancements (2026-12-13)', () => {
  it('opens a live Comprehension DI script from both Group and Student Read-Along focus cards in Results', async () => {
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
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    const mkRa = (sid, learner) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: sid,
      packetId: 'ra-w20-pack',
      packetVersion: '1',
      mode: 'practice',
      learner,
      startedAt: '2026-12-13T09:00:00Z',
      finishedAt: '2026-12-13T09:05:00Z',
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
    });

    const fileInput = d.getElementById('files');
    const makeFile = (name, obj) => {
      const json = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(json);
      return { name, size: bytes.byteLength, _bytes: bytes, text: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(bytes.buffer) };
    };
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [makeFile('bluefox.json', mkRa('ra-w20-1', 'BlueFox')), makeFile('redowl.json', mkRa('ra-w20-2', 'RedOwl'))],
    });
    fileInput.dispatchEvent(new w.Event('change'));
    await waitUntil(() => d.querySelector('[data-group-comp-di-script="1"]'), 8000);

    // 1) Group Comprehension DI script button opens live script with focus skill + missed prompt + Read-Along link
    const grpBtn = d.querySelector('[data-group-comp-di-script="1"]');
    expect(grpBtn).toBeTruthy();
    expect(d.querySelector('[data-group-comp-di-link="1"]')).toBeTruthy();
    grpBtn.click();
    await wait(30);
    const modal = d.getElementById('print-di-script-view');
    expect(modal && !modal.hidden).toBe(true);
    expect(modal.textContent).toContain('Group Comprehension Focus');
    expect(modal.textContent).toContain('Inference');
    expect(modal.textContent).toContain('Why did the plants droop?');
    const launch = modal.querySelector('[data-di-item-launch="1"]');
    expect(launch && launch.getAttribute('href')).toBe('packets-read-along.html#practice-mode&script=1');

    // Close modal and switch to BlueFox student view
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const radio = d.querySelector('input[name="view"][value="learner"]');
    radio.checked = true;
    radio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const sel = d.getElementById('pick-learner');
    const opt = [...sel.options].find((o) => o.textContent.startsWith('BlueFox'));
    sel.value = opt.value;
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    await waitUntil(() => d.querySelector('[data-comp-di-script="1"]'), 5000);

    // 2) Student Comprehension DI script button opens BlueFox-specific script
    const stBtn = d.querySelector('[data-comp-di-script="1"]');
    expect(stBtn).toBeTruthy();
    expect(d.querySelector('[data-comp-di-link="1"]')).toBeTruthy();
    stBtn.click();
    await wait(30);
    expect(modal && !modal.hidden).toBe(true);
    expect(modal.textContent).toContain('Comprehension Focus: BlueFox');
    expect(modal.textContent).toContain('Why did the plants droop?');
  }, 45000);

  it('auto-enables Practice DI defaults on Vocabulary follow-up drafts and honors openScript (while blocking Check mode)', async () => {
    const sess = {
      sessionId: 'voc-fu-1',
      mode: 'practice',
      learner: 'BlueFox',
      items: [
        { itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'natural home', attempted: true, correct: false, firstTry: false },
        { itemId: 'v2', activity: 'vocab_meaning', word: 'canopy', target: 'top tree layer', attempted: true, correct: false, firstTry: false },
        { itemId: 'v3', activity: 'vocab_meaning', word: 'predator', target: 'hunter', attempted: true, correct: true, firstTry: true },
        { itemId: 'v4', activity: 'vocab_meaning', word: 'prey', target: 'hunted', attempted: true, correct: true, firstTry: true },
      ],
    };
    const out = followup.analyzeFollowup({ scope: 'student', learner: { key: 'bluefox', label: 'BlueFox', sessions: [sess] } }, { reader });
    expect(out.targets.vocab).toBeTruthy();
    const draft = out.targets.vocab.draft;
    expect(draft.mode).toBe('practice');
    expect(draft.teachMissed).toBe(true);
    expect(draft.repeatMissed).toBe(true);
    expect(draft.previewWords).toBe(true);

    // Boot packets-vocab.html#import-draft with practice draft + openScript: true
    const bootVocabDraft = async (draftObj) => {
      const dom = new JSDOM(read('packets-vocab.html'), {
        runScripts: 'outside-only',
        pretendToBeVisual: true,
        url: 'https://packets.test/packets-vocab.html#import-draft',
      });
      const w = dom.window, d = w.document;
      opened.push(w);
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      w.URL.createObjectURL = () => 'blob:voc-w20';
      w.URL.revokeObjectURL = () => {};
      let openedScript = null;
      for (const s of [...d.querySelectorAll('script[src]')]) {
        const src = s.getAttribute('src');
        if (!src) continue;
        if (src === 'packets_vocab_bank_en.js') w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
        else w.eval(read(src));
        if (src === 'packets_handoff.js' && w.AlloPacketHandoff) {
          w.AlloPacketHandoff.takeDraft = () => Promise.resolve(draftObj);
        }
        if (src === 'packets-print-cards.js' && w.AlloPacketPrintCards) {
          const orig = w.AlloPacketPrintCards.openVocabDiScript;
          w.AlloPacketPrintCards.openVocabDiScript = (st) => { openedScript = st; return orig(st); };
        }
      }
      return { w, d, getOpened: () => openedScript };
    };

    const pVoc = await bootVocabDraft(Object.assign({}, draft, { openScript: true }));
    await waitUntil(() => pVoc.getOpened(), 5000);
    expect(pVoc.getOpened()).toBeTruthy();
    expect(pVoc.d.getElementById('f-repeat-missed').checked).toBe(true);
    expect(pVoc.d.getElementById('f-preview-words').checked).toBe(true);
    expect(pVoc.d.getElementById('f-teach-missed').checked).toBe(true);

    // Check draft with openScript: true must NEVER open script and disables practice DI toggles
    const cVoc = await bootVocabDraft(Object.assign({}, draft, { mode: 'check', openScript: true }));
    await wait(120);
    expect(cVoc.getOpened()).toBeNull();
    expect(cVoc.d.getElementById('f-repeat-missed').disabled).toBe(true);
    expect(cVoc.d.getElementById('f-preview-words').disabled).toBe(true);
  }, 45000);

  it('enforces Check-mode hash guards in Activity Compiler and routes Vocabulary measures in RTI tracker', async () => {
    const bootCompile = (hash) => {
      const dom = new JSDOM(read('packets-compile.html'), {
        runScripts: 'outside-only',
        pretendToBeVisual: true,
        url: 'https://packets.test/packets-compile.html' + hash,
      });
      const w = dom.window, d = w.document;
      opened.push(w);
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      w.URL.createObjectURL = () => 'blob:cmp-w20';
      w.URL.revokeObjectURL = () => {};
      w.HTMLElement.prototype.scrollIntoView = function () {};
      let openedCompile = null;
      w.AlloPacketPrintCards = Object.assign({}, cards.create(d, w), {
        openCompileDiScript: (st) => { openedCompile = st; },
      });
      for (const s of [...d.querySelectorAll('script[src]')]) {
        const src = s.getAttribute('src');
        if (src) w.eval(read(src));
      }
      return { w, d, getOpened: () => openedCompile };
    };

    // #script=1&check-mode must NEVER open the compile DI script
    const cmpCheck = bootCompile('#script=1&check-mode');
    await wait(80);
    expect(cmpCheck.getOpened()).toBeNull();
    const probeR = cmpCheck.d.querySelector('input[name="mode"][value="probe"]');
    expect(probeR && probeR.checked).toBe(true);

    // #script=1&practice-mode opens compile DI script cleanly
    const cmpPractice = bootCompile('#script=1&practice-mode');
    await waitUntil(() => cmpPractice.getOpened(), 4000);
    expect(cmpPractice.getOpened()).toBeTruthy();

    // RTI tracker Vocabulary measure routing
    const rtiSrc = read('packets-rti.js');
    expect(rtiSrc).toContain(": /vocab/.test(mId) ? 'packets-vocab.html#practice-mode&script=1'");
    expect(rtiSrc).toContain("teachLink.href = /vocab/.test(mId) ? 'packets-present-export.html#script=1'");
  }, 45000);

  it('maintains static hygiene (no regex lookbehind in Wave 20 additions)', () => {
    for (const f of ['packets-results.js', 'packets_followup.js', 'packets-vocab.js', 'packets-compile.js', 'packets-rti.js']) {
      expect(read(f)).not.toContain('(?<=');
    }
  });
});
