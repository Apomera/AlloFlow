// 2026-11-29: evidence-comparison guided items (1,500 across 15 Praxis banks) gave their answer
// away: the question always quoted the correct response first (pick it: 99.6%), only the key
// named a second quoted response, and two distractors named responses the question never
// mentioned. v2 builds all four evaluations from the same four pieces, so only matching each
// piece of evidence to the response it describes separates them.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = resolve(__dirname, '..');
const core = require(resolve(ROOT, 'dev-tools/test_prep_guided_expansion_core.cjs'));
const { tokenSet, warningCodes } = require(resolve(ROOT, 'dev-tools/non_eppp_warning_checks.cjs'));
const gate = require(resolve(ROOT, 'dev-tools/scan_answer_length_bias.cjs'));

const source = (id, answerIndex = 2) => ({
  id,
  domainId: 'demo',
  prompt: 'A team must always decide how to respond when a student only shows a skill in one setting. What is the best next step?',
  choices: [
    'Record the skill as mastered because it only needs to appear in one setting.',
    'Wait until the annual review before collecting any further evidence.',
    'Gather evidence across settings before deciding whether the skill has generalized.',
    'Remove the support that produced the skill so its true level only shows.',
  ],
  answerIndex,
  rationale: 'Generalization is judged across settings, people and materials, so the team gathers evidence in more than one setting before deciding.',
  choiceRationales: [
    'One setting cannot show generalization; mastery claims need evidence from several settings, people and materials before the team decides.',
    'Waiting for the annual review delays a decision that classroom data could inform within weeks, leaving the student without adjusted instruction.',
    'Correct. Generalization is judged across settings, people and materials, so the team gathers evidence in more than one setting before deciding.',
    'Removing the support confuses the support with the skill; the question is whether the skill transfers, which needs evidence across settings.',
  ],
});
const evidence = (item) => core.deriveGuidedReviewItems([item]).find((it) => it.taskForm === 'evidence-comparison');

describe('evidence comparison v2 (generator)', () => {
  const item = evidence(source('demo-b1-001'));

  it('is marked v2 and keeps the source answer position', () => {
    expect(item.taskFormVersion).toBe('evidence-comparison-parallel-v2');
    expect(item.answerIndex).toBe(2);
    expect(item.answerDerivation).toMatch(/^source-evidence-comparison-v2:2:0$/);
  });

  it('states both criteria in the question', () => {
    expect(item.prompt).toContain('Which evaluation both reaches the better-supported verdict and pairs each piece of evidence with the response it describes?');
  });

  it('builds every choice from the same pieces: same length, same words', () => {
    const lengths = item.choices.map((c) => c.length);
    expect(new Set(lengths).size).toBe(1);
    const words = item.choices.map((c) => [...tokenSet(c)].sort().join(' '));
    expect(new Set(words).size).toBe(1);
    expect(new Set(item.choices).size).toBe(4);
  });

  it('does not soften words in the wrong choices only', () => {
    // The source key contains no absolute word, but the paired wrong response (the first wrong
    // choice) says "only"; every choice quotes both responses, so every choice must still say it.
    for (const choice of item.choices) expect(choice).toContain('only needs to appear');
  });

  it('gives each distractor its own explanation and raises no quality warning', () => {
    const wrong = item.choiceRationales.filter((_, i) => i !== item.answerIndex);
    expect(new Set(wrong).size).toBe(3);
    expect(wrong[0]).toContain('reaches the wrong verdict');
    expect(wrong[1]).toContain('right verdict but pairs the evidence with the wrong responses');
    expect(wrong[2]).toContain('draws the wrong verdict');
    expect(warningCodes(item)).toEqual([]);
  });

  it('quotes the correct response first in about half the items, fixed per item', () => {
    const ids = Array.from({ length: 400 }, (_, i) => 'demo-b1-' + String(i + 1).padStart(3, '0'));
    const keyFirst = ids.filter((id) => {
      const it = evidence(source(id));
      return it.prompt.indexOf('"Gather evidence across settings') < it.prompt.indexOf('"Record the skill');
    }).length;
    expect(keyFirst).toBeGreaterThan(160);
    expect(keyFirst).toBeLessThan(240);
    expect(evidence(source('demo-b1-007')).prompt).toBe(evidence(source('demo-b1-007')).prompt);
  });

  it('leaves every blind rule at chance', () => {
    const items = Array.from({ length: 40 }, (_, i) => evidence(source('demo-b1-' + String(i + 1).padStart(3, '0'), i % 4)));
    const { rates } = gate.measureItems(items);
    for (const [name] of gate.RULES) expect(rates[name], name).toBeCloseTo(0.25, 5);
  });
});

describe('misconception correction lists every answer option', () => {
  // 2026-11-29: with only the selected answer quoted, the right feedback was the one choice
  // echoing the question: "pick the choice sharing the most question words" scored 55.5%.
  // Listing all four options took it to 30.5% and every bank's strongest rule fell.
  it('the generator lists the options before the selection', () => {
    const item = core.deriveGuidedReviewItems([source('demo-b1-001')]).find((it) => it.taskForm === 'misconception-correction');
    expect(item.prompt).toContain('The answer options are "Record the skill as mastered because it only needs to appear in one setting", ');
    expect(item.prompt).toContain(', and "Remove the support that produced the skill so its true level only shows". A candidate selects "Record the skill');
  });

  it('shipped banks list them too', () => {
    // These quote a selection that was edited after generation (four School Librarian items).
    const EXEMPT = new Set(['sl5312-b1-044-exp3', 'sl5312-b1-045-exp3', 'sl5312-b1-046-exp3', 'sl5312-b1-047-exp3']);
    const PENDING_BANKS = new Set();
    const missing = [];
    const DIR = resolve(ROOT, 'test_prep');
    for (const f of readdirSync(DIR).filter((n) => n.endsWith('_pack.json'))) {
      if (PENDING_BANKS.has(f.replace('_pack.json', ''))) continue;
      for (const it of JSON.parse(readFileSync(resolve(DIR, f), 'utf8')).items || []) {
        if (it.taskForm === 'misconception-correction' && !EXEMPT.has(it.id) && !it.prompt.includes(' The answer options are "')) missing.push(it.id);
      }
    }
    expect(missing).toEqual([]);
  }, 120000);
});

describe('evidence comparison v2 (shipped banks)', () => {
  const DIR = resolve(ROOT, 'test_prep');
  const banks = readdirSync(DIR).filter((n) => n.endsWith('_pack.json')).sort();
  const PENDING = new Set();

  it('every bank ships only v2 evidence comparisons', () => {
    let count = 0;
    const v1 = [];
    for (const f of banks) {
      const name = f.replace('_pack.json', '');
      for (const it of JSON.parse(readFileSync(resolve(DIR, f), 'utf8')).items || []) {
        if (it.taskForm !== 'evidence-comparison') continue;
        count += 1;
        if (it.taskFormVersion !== 'evidence-comparison-parallel-v2' && !PENDING.has(name)) v1.push(name + ' ' + it.id);
      }
    }
    expect(count).toBe(1500);
    expect(v1).toEqual([]);
  }, 120000);
});
