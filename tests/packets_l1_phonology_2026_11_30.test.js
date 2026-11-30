// 2026-11-30: Deterministic L1-to-English phonological transfer guidance
// (Word Sounds Maker planning focus + Add up results optional non-diagnostic lens).
import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';
import { openMaker } from './helpers/packets_maker_page.js';

const require = createRequire(import.meta.url);
const L1 = require('../packets_l1_phonology.js');
const Followup = require('../packets_followup.js');
const Phonemes = require('../word_sounds_phonemes_en.js');

const open = [];
afterEach(() => { while (open.length) { try { open.pop().close(); } catch (_) {} } });

describe('packets_l1_phonology.js: deterministic contrastive phonology core', () => {
  it('covers all 6 core pilot languages with valid WordSoundsPhonemes labels and cited sources', () => {
    const langs = L1.listLanguages();
    expect(langs.map((l) => l.code)).toEqual(['es', 'ar', 'so', 'vi', 'ht', 'pt']);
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

  it('deterministically identifies missed/retried L1 transfer items and direct predicted substitutions', () => {
    const items = [
      // Missed Arabic /p/ -> /b/ substitution
      { activity: 'isolation', word: 'pat', target: 'p', responses: ['b'], firstTry: false, correct: false },
      // Retried Arabic /v/ -> /f/ substitution
      { activity: 'isolation', word: 'van', target: 'v', responses: ['f', 'v'], firstTry: false, correct: true },
      // Clean first-try-correct item (must be ignored)
      { activity: 'isolation', word: 'pig', target: 'p', responses: ['p'], firstTry: true, correct: true },
      // Unrelated missed item (dog / d)
      { activity: 'isolation', word: 'dog', target: 'd', responses: ['m'], firstTry: false, correct: false },
      // Non-Word-Sounds math item (must be ignored)
      { activity: 'math_rehearsal', word: '7 + 8', target: '15', responses: ['14'], firstTry: false, correct: false },
    ];
    const rep = L1.analyzeItems('ar', items, { lookupPhonemes: (w) => Phonemes.lookup(w) });
    expect(rep.totalChecked).toBe(3);
    expect(rep.matchedCount).toBe(2);
    expect(rep.directSubstitutionCount).toBe(2);
    expect(rep.byPattern.map((p) => p.id)).toContain('ar-p-b');
    expect(rep.byPattern.map((p) => p.id)).toContain('ar-v-f');
  });

  it('stays in parity with packets_followup.js L1 transfer lens', () => {
    expect(Followup.listL1Languages().map((l) => l.code)).toEqual(L1.listLanguages().map((l) => l.code));
    const sessions = [{
      mode: 'practice',
      items: [
        { activity: 'isolation', word: 'vat', target: 'v', responses: ['b'], firstTry: false, correct: false },
        { activity: 'isolation', word: 'thin', target: 'th', responses: ['t'], firstTry: false, correct: false },
      ],
    }];
    const rep = Followup.analyzeL1Transfer('es', sessions);
    expect(rep.totalChecked).toBe(2);
    expect(rep.matchedCount).toBe(2);
    expect(rep.directSubstitutionCount).toBe(2);
  });
});

describe('Add up results: optional Home language sound lens card', () => {
  it('stays hidden when all Word Sounds items are first-try correct, and renders collapsed with live analysis when misses exist', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', { virtualConsole: new VirtualConsole() });
    open.push(dom.window);
    const d = dom.window.document;

    // No misses -> returns null
    expect(Followup.renderL1TransferCard(d, [{
      items: [{ activity: 'isolation', word: 'vat', target: 'v', responses: ['v'], firstTry: true, correct: true }],
    }])).toBeNull();

    // With misses -> collapsed <details>, updates on select change
    const card = Followup.renderL1TransferCard(d, [{
      items: [
        { activity: 'isolation', word: 'vat', target: 'v', responses: ['b'], firstTry: false, correct: false },
        { activity: 'blending', word: 'ship', target: 'ship', responses: ['chip'], firstTry: false, correct: false },
      ],
    }]);
    expect(card).not.toBeNull();
    expect(card.open).toBe(false);
    d.getElementById('host').appendChild(card);

    const sel = card.querySelector('[data-l1-lens-select]');
    sel.value = 'es';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    const text = card.querySelector('[data-l1-lens-output]').textContent;
    expect(text).toContain('2 of 2 missed or retried Word Sounds items');
    expect(text).toContain('Spanish');
    expect(text).toContain('/v/ and /b/ contrast');
    expect(text).toContain('never as a diagnosis');
  });
});

describe('Word Sounds Maker: optional Home language sound focus', () => {
  it('surfaces documented contrasts for the selected language and applies sound filter when clicked', async () => {
    const page = await openMaker();
    open.push(page.w);
    const { w, d } = page;
    page.$('next-1').click();

    const sel = d.getElementById('f-l1-lang');
    expect(sel).not.toBeNull();
    sel.value = 'es';
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));

    const panel = d.getElementById('l1-sound-panel');
    expect(panel.hidden).toBe(false);
    const vBtn = d.querySelector('[data-l1-pattern="es-v-b"]');
    expect(vBtn).not.toBeNull();
    vBtn.click();

    expect(d.getElementById('f-sound').value).toBe('v');
    expect(d.getElementById('l1-sound-status').textContent).toContain('/v/ and /b/ contrast');
  }, 60000);
});
