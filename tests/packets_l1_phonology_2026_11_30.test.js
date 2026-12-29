// 2026-11-30: Deterministic L1-to-English phonological transfer guidance
// (10 languages, true minimal-pair finder, shared-vs.-contrast accuracy & modifiability split,
// irregular-spelling guardrails, Maker minimal-pair loader, and Add up results follow-up bridge).
import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';
import { openMaker } from './helpers/packets_maker_page.js';

const require = createRequire(import.meta.url);
const L1 = require('../packets_l1_phonology.js');
const Followup = require('../packets_followup.js');
const Phonemes = require('../word_sounds_phonemes_en.js');
const Wordlist = require('../word_sounds_wordlist_en.js');

const open = [];
afterEach(() => { while (open.length) { try { open.pop().close(); } catch (_) {} } });

describe('packets_l1_phonology.js: deterministic contrastive phonology core', () => {
  it('covers all 22 documented non-English home languages with valid WordSoundsPhonemes labels and cited sources', () => {
    const langs = L1.listLanguages();
    expect(langs.map((l) => l.code)).toEqual(['es', 'ar', 'so', 'vi', 'ht', 'pt', 'fr', 'sw', 'zh', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl']);
    const validLabels = new Set(Phonemes.labels);
    for (const lang of L1.LANGUAGES) {
      expect(lang.sources.length).toBeGreaterThanOrEqual(2);
      expect(lang.patterns.length).toBeGreaterThanOrEqual(5);
      for (const pat of lang.patterns) {
        if (pat.makerSound) {
          expect(validLabels.has(pat.makerSound), `${lang.code}:${pat.id} sound=${pat.makerSound}`).toBe(true);
        }
      }
    }
    expect(L1.GUARDRAIL).toMatch(/never as a diagnosis/i);
    expect(L1.GUARDRAIL).not.toMatch(/\bnormal\b|\bdeficit|\bbenchmark|\bat[- ]risk/i);
  });

  it('computes shared-sound vs. L1-contrast accuracy, modifiability, and direct substitutions accurately', () => {
    const items = [
      // L1-unfamiliar Arabic contrasts (3 total: 1 first-try, 1 resolved on retry with helpLevel 1, 1 missed)
      { activity: 'isolation', word: 'pat', target: 'p', responses: ['b'], firstTry: false, correct: false, helpLevel: 2 },
      { activity: 'isolation', word: 'van', target: 'v', responses: ['f', 'v'], firstTry: false, correct: true, helpLevel: 1 },
      { activity: 'isolation', word: 'pig', target: 'p', responses: ['p'], firstTry: true, correct: true },
      // Shared sounds (3 total: 2 first-try, 1 missed)
      { activity: 'isolation', word: 'cat', target: 'k', responses: ['k'], firstTry: true, correct: true },
      { activity: 'isolation', word: 'mat', target: 'm', responses: ['m'], firstTry: true, correct: true },
      { activity: 'isolation', word: 'dog', target: 'd', responses: ['m'], firstTry: false, correct: false },
      // Non-Word-Sounds math item (ignored)
      { activity: 'math_rehearsal', word: '7 + 8', target: '15', responses: ['14'], firstTry: false, correct: false },
    ];
    const rep = L1.analyzeItems('ar', items, { lookupPhonemes: (w) => Phonemes.lookup(w) });
    expect(rep.allScoredCount).toBe(6);
    expect(rep.split.sharedTotal).toBe(3);
    expect(rep.split.sharedFirstTry).toBe(2);
    expect(rep.split.sharedPct).toBe(67);
    expect(rep.split.transferTotal).toBe(3);
    expect(rep.split.transferFirstTry).toBe(1);
    expect(rep.split.transferPct).toBe(33);
    expect(rep.split.transferResolvedOnRetry).toBe(1);
    expect(rep.split.transferMissed).toBe(1);
    expect(rep.split.transferAvgHelpLevel).toBe(1.5);
    expect(rep.totalChecked).toBe(3);
    expect(rep.matchedCount).toBe(2);
    expect(rep.directSubstitutionCount).toBe(2);
  });

  it('applies irregular-spelling guardrails when analyzing without a phoneme dictionary', () => {
    expect(L1.cleanOrthography('phone')).toBe('fone');
    expect(L1.cleanOrthography('of')).toBe('ov');
    expect(L1.cleanOrthography('knight')).toBe('night');
    // "phone" has /f/ (not /p/), so Arabic /p/ pattern must NOT fire on it.
    const rep = L1.analyzeItems('ar', [
      { activity: 'blending', word: 'phone', target: 'phone', responses: ['fone'], firstTry: false, correct: false },
    ]);
    expect(rep.byPattern.map((p) => p.id)).not.toContain('ar-p-b');
  });

  it('finds true school-safe minimal pairs from the 32,000+ voiced word bank', () => {
    const voicedRows = Wordlist.rows().filter((r) => r.kokoro || r.shards);
    const esPairs = L1.findMinimalPairs('es', 'es-ee-i', voicedRows, (w) => Phonemes.lookup(w), 4);
    expect(esPairs.length).toBeGreaterThanOrEqual(3);
    expect(esPairs[0]).toEqual(['ship', 'sheep']);
    const arPairs = L1.findMinimalPairs('ar', 'ar-p-b', voicedRows, (w) => Phonemes.lookup(w), 4);
    expect(arPairs.length).toBeGreaterThanOrEqual(3);
    // Verify every pair truly differs by exactly 1 phoneme (p vs b).
    for (const [a, b] of arPairs) {
      const pa = Phonemes.lookup(a)[0];
      const pb = Phonemes.lookup(b)[0];
      expect(pa.length).toBe(pb.length);
      const diffs = pa.map((s, i) => (s === pb[i] ? 0 : 1)).reduce((x, y) => x + y, 0);
      expect(diffs).toBe(1);
    }
  });

  it('stays in parity with packets_followup.js across all 10 languages', () => {
    expect(Followup.listL1Languages().map((l) => l.code)).toEqual(L1.listLanguages().map((l) => l.code));
    const sessions = [{
      mode: 'practice',
      items: [
        { activity: 'isolation', word: 'vat', target: 'v', responses: ['b'], firstTry: false, correct: false },
        { activity: 'isolation', word: 'thin', target: 'th', responses: ['t'], firstTry: false, correct: true },
        { activity: 'isolation', word: 'cat', target: 'k', responses: ['k'], firstTry: true, correct: true },
      ],
    }];
    const rep = Followup.analyzeL1Transfer('es', sessions);
    expect(rep.split.sharedTotal).toBe(1);
    expect(rep.split.sharedFirstTry).toBe(1);
    expect(rep.split.transferTotal).toBe(2);
    expect(rep.split.transferResolvedOnRetry).toBe(1);
    expect(rep.directSubstitutionCount).toBe(2);
  });

  it('sorts Spanish whole-word items by phonemes (not spelling), keeping cat/cup/fast out of Shared sounds', () => {
    const items = [
      // Typical Spanish-transfer whole words: /a/ ("cat"), /u/ ("cup"), /a/ + final cluster ("fast"), voiced /z/ spelled s ("dogs")
      { activity: 'blending', word: 'cat', target: 'cat', responses: ['cot'], firstTry: false, correct: false },
      { activity: 'decoding', word: 'cup', target: 'cup', responses: ['cop'], firstTry: false, correct: false },
      { activity: 'spelling_bee', word: 'fast', target: 'fast', responses: ['fas'], firstTry: false, correct: false },
      { activity: 'decoding', word: 'dogs', target: 'dogs', responses: ['doks'], firstTry: false, correct: false },
      // Shared-sound whole words: "bike" (/b ie k/ must NOT trigger spelling regex for es-ee-i!), "pot" (/p o t/), "moon" (/m oo n/)
      { activity: 'decoding', word: 'bike', target: 'bike', responses: ['bike'], firstTry: true, correct: true },
      { activity: 'decoding', word: 'pot', target: 'pot', responses: ['pot'], firstTry: true, correct: true },
      { activity: 'decoding', word: 'moon', target: 'moon', responses: ['moon'], firstTry: true, correct: true },
      // Single-sound isolation on /k/ in "cat" still classifies by target phoneme /k/ (shared), not vowel /a/
      { activity: 'isolation', word: 'cat', target: 'k', responses: ['k'], firstTry: true, correct: true },
    ];
    const rep = L1.analyzeItems('es', items, { lookupPhonemes: (w) => Phonemes.lookup(w) });
    expect(rep.classificationMode).toBe('phonemes');
    // Shared sounds = bike, pot, moon, isolation(cat->k) -> 4 of 4 (100%), zero Spanish-contrast leakage!
    expect(rep.split.sharedTotal).toBe(4);
    expect(rep.split.sharedFirstTry).toBe(4);
    expect(rep.split.sharedPct).toBe(100);
    // Spanish contrast sounds = cat, cup, fast, dogs -> 0 of 4
    expect(rep.split.transferTotal).toBe(4);
    expect(rep.split.transferMissed).toBe(4);
    const patIds = rep.byPattern.map((p) => p.id);
    expect(patIds).toEqual(expect.arrayContaining(['es-short-a', 'es-short-u', 'es-final-clusters', 'es-z-s']));
    expect(patIds).not.toContain('es-ee-i');
    // Direct substitutions recognized on cat->cot, cup->cop, fast->fas
    expect(rep.directSubstitutionCount).toBe(3);

    // Cluster & digraph precision: "sun" is NOT an initial s-cluster; "fish" is NOT a final cluster.
    const edgeRep = L1.analyzeItems('es', [
      { activity: 'decoding', word: 'sun', target: 'sun', responses: ['son'], firstTry: false, correct: false },
      { activity: 'decoding', word: 'fish', target: 'fish', responses: ['feesh'], firstTry: false, correct: false },
    ], { lookupPhonemes: (w) => Phonemes.lookup(w) });
    const edgeIds = edgeRep.byPattern.map((p) => p.id);
    expect(edgeIds).toContain('es-short-u');
    expect(edgeIds).not.toContain('es-s-clusters');
    expect(edgeIds).not.toContain('es-final-clusters');

    // Followup.analyzeL1Transfer matches the same phoneme-based classification automatically.
    const fRep = Followup.analyzeL1Transfer('es', [{ items }]);
    expect(fRep.classificationMode).toBe('phonemes');
    expect(fRep.split.sharedTotal).toBe(4);
    expect(fRep.split.sharedPct).toBe(100);
    expect(fRep.split.transferTotal).toBe(4);
  });
});

describe('Add up results: optional Home language sound lens card', () => {
  it('shows shared-vs.-contrast split, direct substitutions, guardrail, and launches closed-loop contrast follow-up', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', { virtualConsole: new VirtualConsole() });
    open.push(dom.window);
    const d = dom.window.document;

    expect(Followup.renderL1TransferCard(d, [{
      items: [{ activity: 'isolation', word: 'vat', target: 'v', responses: ['v'], firstTry: true, correct: true }],
    }])).toBeNull();

    const launched = [];
    const card = Followup.renderL1TransferCard(d, [{
      items: [
        { activity: 'isolation', word: 'cat', target: 'k', responses: ['k'], firstTry: true, correct: true },
        { activity: 'isolation', word: 'vat', target: 'v', responses: ['b'], firstTry: false, correct: false },
        { activity: 'blending', word: 'ship', target: 'ship', responses: ['chip'], firstTry: false, correct: true, helpLevel: 1 },
      ],
    }], { onLaunchFollowup: (spec) => launched.push(spec) });

    expect(card).not.toBeNull();
    expect(card.open).toBe(false);
    d.getElementById('host').appendChild(card);

    const sel = card.querySelector('[data-l1-lens-select]');
    sel.value = 'es';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));

    const splitText = card.querySelector('[data-l1-split]').textContent;
    expect(splitText).toContain('Shared sounds: 1 of 1 (100%) first-try');
    expect(splitText).toContain('Spanish contrast sounds: 0 of 2 (0%) first-try (1 resolved on retry, avg help step 1)');

    const followBtn = card.querySelector('[data-l1-followup]');
    expect(followBtn).not.toBeNull();
    followBtn.click();
    expect(launched).toHaveLength(1);
    expect(launched[0].target).toBe('word_sounds');
    expect(launched[0].draft.words).toEqual(expect.arrayContaining(['vat', 'ship']));
  });
});

describe('Word Sounds Maker: Home language sound focus + minimal-pair loader', () => {
  it('applies sound filter and loads true voiced minimal pairs into Your words in one click', async () => {
    const page = await openMaker();
    open.push(page.w);
    const { w, d } = page;
    page.$('next-1').click();

    const sel = d.getElementById('f-l1-lang');
    sel.value = 'es';
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));

    const eeBtn = d.querySelector('[data-l1-pattern="es-ee-i"]');
    expect(eeBtn).not.toBeNull();
    eeBtn.click();
    expect(d.getElementById('f-sound').value).toBe('i');

    const mpBtn = d.querySelector('[data-l1-minimal-pairs="es-ee-i"]');
    expect(mpBtn).not.toBeNull();
    expect(mpBtn.textContent).toContain('ship/sheep');
    mpBtn.click();

    expect(d.getElementById('f-own').value).toContain('ship, sheep');
    expect(d.getElementById('l1-sound-status').textContent).toMatch(/Loaded \d+ minimal pairs/);
  }, 60000);

  it('keeps final-e pattern detection honest and avoids Benchmark Probe Results in Word Sounds', () => {
    const fs = require('node:fs');
    expect(Followup.detectWordSoundsPattern(['girl', 'house', 'make', 'came'])).toBe('');
    expect(Followup.detectWordSoundsPattern(['come', 'have', 'give', 'love'])).toBe('');
    expect(Followup.detectWordSoundsPattern(['make', 'cake', 'bike'])).toBe('final e');
    const ws = fs.readFileSync('word_sounds_module.js', 'utf8');
    expect(ws).toContain('ts("word_sounds.check_results") || "Word Sounds Check Results"');
    expect(ws).not.toContain('t("common.benchmark_probe_results")');
    const ui = JSON.parse(fs.readFileSync('ui_strings.js', 'utf8'));
    expect(ui.word_sounds.check_results).toBe('Word Sounds Check Results');
  });
});
