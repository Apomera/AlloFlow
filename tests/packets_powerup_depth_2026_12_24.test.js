import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');
const sha256File = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');

const powerUp = require('../packets_pathway_powerup.js');
const miniBooks = require('../packets_pathway_minibooks.js');
const engine = require('../packets_pathway_engine.js');
const bank = require('../packets_pathway_bank.js');

const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const PROMISES = /\b(?:safe|safely|safety|safer|unsafe|secure|securely|security|insecure|guarantee[ds]?|certifi(?:ed|cation)|compliant|compliance|tamper-?proof|trusted|bulletproof)\b/i;
const GRADE_LABEL = /\b(?:grade|gr\.?)\s*\d|\b\d+(?:st|nd|rd|th)\s+grade\b|\bgrades?\s+\d/i;
const UNSAFE_SINK_RE = new RegExp(
  '\\b(' + [
    ['inner', 'HTML'].join(''),
    ['outer', 'HTML'].join(''),
    ['insertAdjacent', 'HTML'].join(''),
    ['document', 'write'].join('\\.'),
    'eval\\s*\\(',
    'new\\s+Function',
  ].join('|') + ')'
);

const LEGACY_POWERUP_IDS = [
  'pu11_morph_1', 'pu11_morph_2', 'pu11_gram_1', 'pu11_gram_2', 'pu11_comp_1', 'pu11_comp_2',
  'pu12_morph_1', 'pu12_morph_2', 'pu12_gram_1', 'pu12_gram_2', 'pu12_comp_1', 'pu12_comp_2',
  'pu13_morph_1', 'pu13_morph_2', 'pu13_gram_1', 'pu13_gram_2', 'pu13_comp_1', 'pu13_comp_2',
  'pu14_morph_1', 'pu14_morph_2', 'pu14_gram_1', 'pu14_gram_2', 'pu14_comp_1', 'pu14_comp_2',
  'pu15_morph_1', 'pu15_morph_2', 'pu15_gram_1', 'pu15_gram_2', 'pu15_comp_1', 'pu15_comp_2',
  'pu16_morph_1', 'pu16_morph_2', 'pu16_gram_1', 'pu16_gram_2', 'pu16_comp_1', 'pu16_comp_2',
];

describe('PowerUp Steps 11-16 Depth Expansion & Minibooks/Dictation/Clause Assembly', () => {
  it('provides >= 120 authored PowerUp items with >= 20 per step, balanced strands, intact legacy IDs, and strict schema integrity', () => {
    expect(powerUp.POWERUP_MILESTONES).toHaveLength(6);
    expect(powerUp.POWERUP_ITEMS.length).toBeGreaterThanOrEqual(120);

    const idSet = new Set();
    const byStep = new Map();
    const strandsByStep = new Map();
    const validStrands = new Set(['structural', 'fluency', 'vocabulary', 'comprehension']);

    for (const item of powerUp.POWERUP_ITEMS) {
      expect(typeof item.id).toBe('string');
      expect(item.id.trim().length).toBeGreaterThan(0);
      expect(idSet.has(item.id), 'duplicate PowerUp ID: ' + item.id).toBe(false);
      idSet.add(item.id);

      expect(item.step).toBeGreaterThanOrEqual(11);
      expect(item.step).toBeLessThanOrEqual(16);
      expect(validStrands.has(item.strand), item.id + ' strand ' + item.strand).toBe(true);
      expect(typeof item.skillCode).toBe('string');
      expect(item.skillCode.trim().length).toBeGreaterThan(2);
      expect(typeof item.skillName).toBe('string');
      expect(item.skillName.trim().length).toBeGreaterThan(2);
      expect(typeof item.targetWord).toBe('string');
      expect(item.targetWord.trim().length).toBeGreaterThan(0);
      expect(typeof item.prompt).toBe('string');
      expect(item.prompt.trim().length).toBeGreaterThan(10);
      expect(typeof item.stimulus).toBe('string');
      expect(item.stimulus.trim().length).toBeGreaterThan(3);

      // 4 distinct non-empty standard choices & in-bounds answer
      expect(Array.isArray(item.choices), item.id).toBe(true);
      expect(item.choices, item.id).toHaveLength(4);
      const normChoices = item.choices.map((c) => String(c || '').trim());
      expect(normChoices.every((c) => c.length > 0), item.id + ' empty choice').toBe(true);
      expect(new Set(normChoices).size, item.id + ' duplicate choices').toBe(4);
      expect(Number.isInteger(item.answer), item.id).toBe(true);
      expect(item.answer, item.id).toBeGreaterThanOrEqual(0);
      expect(item.answer, item.id).toBeLessThan(4);

      // 2 distinct non-empty guided choices & in-bounds guidedAnswer matching standard answer
      expect(Array.isArray(item.guidedChoices), item.id).toBe(true);
      expect(item.guidedChoices, item.id).toHaveLength(2);
      const normGuided = item.guidedChoices.map((c) => String(c || '').trim());
      expect(normGuided.every((c) => c.length > 0), item.id + ' empty guidedChoice').toBe(true);
      expect(new Set(normGuided).size, item.id + ' duplicate guidedChoices').toBe(2);
      expect(Number.isInteger(item.guidedAnswer), item.id).toBe(true);
      expect(item.guidedAnswer, item.id).toBeGreaterThanOrEqual(0);
      expect(item.guidedAnswer, item.id).toBeLessThan(2);
      expect(item.guidedChoices[item.guidedAnswer], item.id + ' guided answer mismatch').toBe(item.choices[item.answer]);

      // Scaffolding & micro-lesson completeness
      expect(typeof item.visualCue).toBe('string');
      expect(item.visualCue.trim().length).toBeGreaterThan(3);
      expect(typeof item.guidedHint).toBe('string');
      expect(item.guidedHint.trim().length).toBeGreaterThan(8);
      expect(item.microLesson && typeof item.microLesson).toBe('object');
      expect(item.microLesson.ruleTitle.trim().length).toBeGreaterThan(3);
      expect(item.microLesson.ruleBody.trim().length).toBeGreaterThan(10);
      expect(Array.isArray(item.microLesson.workedExamples)).toBe(true);
      expect(item.microLesson.workedExamples.length).toBeGreaterThanOrEqual(1);
      expect(item.microLesson.checkPrompt.trim().length).toBeGreaterThan(8);
      expect(Array.isArray(item.microLesson.checkChoices)).toBe(true);
      expect(item.microLesson.checkChoices).toHaveLength(2);
      expect(new Set(item.microLesson.checkChoices.map((c) => String(c || '').trim())).size, item.id + ' checkChoices').toBe(2);
      expect(Number.isInteger(item.microLesson.checkAnswer)).toBe(true);
      expect(item.microLesson.checkAnswer).toBeGreaterThanOrEqual(0);
      expect(item.microLesson.checkAnswer).toBeLessThan(2);
      expect(item.microLesson.checkChoices[item.microLesson.checkAnswer].trim().length, item.id + ' check answer').toBeGreaterThan(0);
      if (item.microLesson.fresh) {
        expect(item.microLesson.checkChoices[item.microLesson.checkAnswer], item.id + ' fresh transfer check').not.toBe(item.choices[item.answer]);
      }

      if (item.itemType === 'sentence_cloze') {
        expect((item.sentenceBefore + item.sentenceAfter).trim().length, item.id + ' cloze frame').toBeGreaterThan(10);
      }

      byStep.set(item.step, (byStep.get(item.step) || 0) + 1);
      if (!strandsByStep.has(item.step)) strandsByStep.set(item.step, new Map());
      const sm = strandsByStep.get(item.step);
      sm.set(item.strand, (sm.get(item.strand) || 0) + 1);
    }

    // Preserve 100% of the 36 legacy PowerUp item IDs
    for (const legacyId of LEGACY_POWERUP_IDS) {
      expect(idSet.has(legacyId), 'missing legacy ID: ' + legacyId).toBe(true);
    }

    // >= 20 authored items on EVERY PowerUp step 11-16 + all 4 required strands strongly represented
    for (let s = 11; s <= 16; s += 1) {
      expect(byStep.get(s), 'Step ' + s + ' item count').toBeGreaterThanOrEqual(20);
      const sm = strandsByStep.get(s);
      for (const st of validStrands) {
        expect(sm.get(st) || 0, `Step ${s} strand ${st}`).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it('enriches PowerUp capstones with Form B alternates while keeping Form A getPowerUpCapstone(step) intact', () => {
    for (let s = 11; s <= 16; s += 1) {
      const formA = powerUp.getPowerUpCapstone(s);
      expect(formA, 'Form A step ' + s).toBeTruthy();
      expect(formA.form).toBe('A');
      expect(formA.step).toBe(s);
      expect(formA.sentences.length).toBeGreaterThanOrEqual(3);
      expect(formA.passage).toBe(formA.sentences.join(' '));

      const both = powerUp.getPowerUpCapstonesForStep(s);
      expect(both, 'Capstones step ' + s).toHaveLength(2);
      const formB = powerUp.getPowerUpCapstone(s, 1);
      expect(formB, 'Form B step ' + s).toBeTruthy();
      expect(formB.form).toBe('B');
      expect(formB.step).toBe(s);
      expect(formB.sentences.length).toBeGreaterThanOrEqual(4);
      expect(formB.passage).toBe(formB.sentences.join(' '));

      for (const cap of both) {
        expect(cap.questions.some((q) => q.kind === 'evidence_click')).toBe(true);
        for (const q of cap.questions) {
          if (q.kind === 'evidence_click') {
            expect(q.evidenceIndex).toBeGreaterThanOrEqual(0);
            expect(q.evidenceIndex).toBeLessThan(cap.sentences.length);
          } else {
            expect(q.choices.length).toBeGreaterThanOrEqual(3);
            expect(new Set(q.choices).size).toBe(q.choices.length);
            expect(q.answer).toBeGreaterThanOrEqual(0);
            expect(q.answer).toBeLessThan(q.choices.length);
          }
        }
      }
    }
  });

  it('enforces clean US English, zero overclaiming promises, zero grade labels, zero product-name leaks, and zero unsafe DOM sinks', () => {
    const powerUpSrc = read('packets_pathway_powerup.js');
    const miniBooksSrc = read('packets_pathway_minibooks.js');

    for (const [name, src] of [
      ['packets_pathway_powerup.js', powerUpSrc],
      ['packets_pathway_minibooks.js', miniBooksSrc],
    ]) {
      expect(src, name + ' unsafe DOM sink').not.toMatch(UNSAFE_SINK_RE);
      expect(src, name + ' product name leak').not.toContain('AlloFlow Packets');
    }

    const powerUpCopy = JSON.stringify({
      milestones: powerUp.POWERUP_MILESTONES,
      items: powerUp.POWERUP_ITEMS,
      capstones: powerUp.POWERUP_CAPSTONES,
      altCapstones: powerUp.POWERUP_ALT_CAPSTONES,
    });
    expect(powerUpCopy, 'PowerUp Britishisms').not.toMatch(BRITISH);
    expect(powerUpCopy, 'PowerUp promises').not.toMatch(PROMISES);
    expect(powerUpCopy, 'PowerUp grade labels').not.toMatch(GRADE_LABEL);

    const miniBooksCopy = JSON.stringify({
      books: miniBooks.MINI_BOOKS,
      dictation: miniBooks.DICTATION_ITEMS,
      clauses: miniBooks.CLAUSE_ASSEMBLY_ITEMS,
    });
    expect(miniBooksCopy, 'MiniBooks Britishisms').not.toMatch(BRITISH);
    expect(miniBooksCopy, 'MiniBooks promises').not.toMatch(PROMISES);
    expect(miniBooksCopy, 'MiniBooks grade labels').not.toMatch(GRADE_LABEL);
  });

  it('doubles Dictation and Clause Assembly depth across Steps 7-16 while preserving all 16 Mini-Books and legacy items', () => {
    expect(Object.keys(miniBooks.MINI_BOOKS)).toHaveLength(16);
    for (let s = 1; s <= 16; s += 1) {
      expect(miniBooks.getMiniBook(s).pages).toHaveLength(4);
    }

    // Dictation doubled: 30 -> >= 60, covering Steps 2-16
    expect(miniBooks.DICTATION_ITEMS.length).toBeGreaterThanOrEqual(60);
    const dictIds = new Set();
    for (const d of miniBooks.DICTATION_ITEMS) {
      expect(dictIds.has(d.id), 'duplicate dictation ID: ' + d.id).toBe(false);
      dictIds.add(d.id);
      expect(d.itemType).toBe('audio_dictation_spell');
      expect(d.graphemes.join('').toLowerCase(), d.id + ' grapheme sum').toBe(d.targetWord.toLowerCase());
      expect(d.tileBank.length, d.id + ' tileBank').toBeGreaterThan(d.graphemes.length);
      for (const g of d.graphemes) {
        expect(d.tileBank, d.id + ' missing tile ' + g).toContain(g);
      }
      expect(d.microLesson.checkChoices).toHaveLength(2);
      expect(new Set(d.microLesson.checkChoices).size, d.id + ' checkChoices distinct').toBe(2);
      expect(d.microLesson.checkAnswer).toBe(0);
    }
    // Every step 7-16 has meaningful dictation depth
    for (let s = 7; s <= 10; s += 1) {
      expect(miniBooks.getDictationItemsForStep(s).length, 'Dictation step ' + s).toBeGreaterThanOrEqual(6);
    }
    for (let s = 11; s <= 16; s += 1) {
      expect(miniBooks.getDictationItemsForStep(s).length, 'PowerUp dictation step ' + s).toBeGreaterThanOrEqual(3);
    }

    // Clause Assembly doubled: 18 -> >= 36, with >= 6 items per step across Steps 11-16
    expect(miniBooks.CLAUSE_ASSEMBLY_ITEMS.length).toBeGreaterThanOrEqual(36);
    const clauseIds = new Set();
    for (const c of miniBooks.CLAUSE_ASSEMBLY_ITEMS) {
      expect(clauseIds.has(c.id), 'duplicate clause ID: ' + c.id).toBe(false);
      clauseIds.add(c.id);
      expect(c.itemType).toBe('clause_assemble');
      expect(c.step).toBeGreaterThanOrEqual(11);
      expect(c.step).toBeLessThanOrEqual(16);
      expect(c.expectedChunks.length).toBeGreaterThanOrEqual(3);
      expect(new Set(c.expectedChunks).size, c.id + ' duplicate chunks').toBe(c.expectedChunks.length);
      expect(c.shuffledChunks).toHaveLength(c.expectedChunks.length);
      expect(c.shuffledChunks.join('|'), c.id + ' shuffled not scrambled').not.toBe(c.expectedChunks.join('|'));
      expect([...c.shuffledChunks].sort()).toEqual([...c.expectedChunks].sort());
      expect(c.microLesson.checkChoices).toHaveLength(2);
      expect(c.microLesson.checkAnswer).toBe(0);
    }
    for (let s = 11; s <= 16; s += 1) {
      expect(miniBooks.getClauseItemsForStep(s).length, 'Clause step ' + s).toBeGreaterThanOrEqual(6);
    }
  });

  it('runs packets_pathway_engine.js sessions & 3-step branching cleanly across all PowerUp Steps 11-16 plus Dictation & Clause items', () => {
    expect(engine.getAllMilestones(bank)).toHaveLength(16);

    for (let s = 11; s <= 16; s += 1) {
      const profile = engine.createProfile({ learnerCode: 'PowerTester' + s, startStep: s });
      expect(profile.currentStep).toBe(s);
      expect(profile.skin).toBe('cards');

      const stepItems = powerUp.POWERUP_ITEMS.filter((it) => it.step === s);
      expect(stepItems.length).toBeGreaterThanOrEqual(20);

      // 1. First-try mastery path on a fresh expanded item
      const itemMaster = stepItems[stepItems.length - 1];
      const br1 = engine.createBranchState(itemMaster, 0);
      const res1 = engine.submitBranchChoice(br1, itemMaster, itemMaster.answer);
      expect(res1.outcome).toBe('mastered');
      engine.recordOutcome(profile, itemMaster, res1);

      // 2. Full 3-step branching path: Standard miss -> Guided miss -> Micro-lesson pass
      const itemBranch = stepItems[stepItems.length - 2];
      const br2 = engine.createBranchState(itemBranch, 0);
      const stepGuided = engine.submitBranchChoice(br2, itemBranch, (itemBranch.answer + 1) % 4);
      expect(stepGuided.phase).toBe('guided');
      expect(stepGuided.choices).toHaveLength(2);
      const stepLesson = engine.submitBranchChoice(br2, itemBranch, (itemBranch.guidedAnswer + 1) % 2);
      expect(stepLesson.phase).toBe('micro_lesson');
      const stepPass = engine.submitBranchChoice(br2, itemBranch, itemBranch.microLesson.checkAnswer);
      expect(stepPass.outcome).toBe('completed_after_lesson');
      engine.recordOutcome(profile, itemBranch, stepPass);

      // 3. Verify selectNextItem surfaces uncompleted expanded items cleanly across strands
      const picked = engine.selectNextItem(profile, { step: s, balanceStrands: true });
      expect(picked).toBeTruthy();
      expect(picked.step).toBe(s);
      expect(picked.id).not.toBe(itemMaster.id);
      expect(picked.id).not.toBe(itemBranch.id);

      // 4. Verify expanded Dictation & Clause Assembly items evaluate cleanly through the engine
      const dictItem = miniBooks.getDictationItemsForStep(s)[0];
      const brDict = engine.createBranchState(dictItem, 0);
      expect(engine.submitBranchChoice(brDict, dictItem, { tileValues: dictItem.graphemes }).outcome).toBe('mastered');

      const clauseItem = miniBooks.getClauseItemsForStep(s).slice(-1)[0];
      const brClause = engine.createBranchState(clauseItem, 0);
      expect(engine.submitBranchChoice(brClause, clauseItem, { chunks: clauseItem.expectedChunks }).outcome).toBe('mastered');
    }
  });

  it('maintains byte-for-byte SHA-256 mirror parity with desktop/web-app/public/ for both expanded deliverables', () => {
    for (const rel of ['packets_pathway_powerup.js', 'packets_pathway_minibooks.js']) {
      const mirror = 'desktop/web-app/public/' + rel;
      expect(existsSync(rel), rel).toBe(true);
      expect(existsSync(mirror), mirror).toBe(true);
      expect(sha256File(mirror), rel + ' SHA-256 parity').toBe(sha256File(rel));
    }
  });
});
