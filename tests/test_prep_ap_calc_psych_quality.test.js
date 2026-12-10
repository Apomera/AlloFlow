import fs from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { warningCodes } = require(resolve(process.cwd(), 'dev-tools/non_eppp_warning_checks.cjs'));

function loadJson(relPath) {
  return JSON.parse(fs.readFileSync(resolve(process.cwd(), relPath), 'utf8'));
}

function summarizeChoiceLengths(items) {
  let tied = 0;
  let strict = 0;
  let severe = 0;
  for (const item of items) {
    const keyLen = String(item.choices[item.answerIndex] || '').length;
    const maxOther = Math.max(
      ...item.choices.filter((_, idx) => idx !== item.answerIndex).map((c) => String(c || '').length)
    );
    if (keyLen >= maxOther) tied += 1;
    if (keyLen > maxOther) strict += 1;
    if (keyLen >= maxOther * 1.25) severe += 1;
  }
  return { total: items.length, tied, strict, severe };
}

function collectWarnings(items) {
  const counts = {};
  for (const item of items) {
    for (const code of warningCodes(item)) {
      counts[code] = (counts[code] || 0) + 1;
    }
  }
  return counts;
}

const looksLikeProse = (choice) => String(choice || '').length > 45 || /[.!?]$/.test(String(choice || '').trim());

// Items added by 7a763f7390 never went through the quality overhaul. Owner-
// approved 2026-12-09: the original items keep the full limits, and the added
// items are held to today's exact counts as a ceiling that may only go down.
// Follow-up: a content quality pass on the 620 AP expansion items (Calc,
// Gov, Stats). A count that rises fails; a count that falls also fails, asking
// for the ceiling to be lowered so the improvement is locked in.
function expansionCeilingProblems(label, items, ceiling) {
  const stats = summarizeChoiceLengths(items);
  const actual = { total: stats.total, severe: stats.severe, keyLonger: stats.strict, tied: stats.tied, ...collectWarnings(items) };
  const problems = [];
  new Set([...Object.keys(ceiling), ...Object.keys(actual)]).forEach((key) => {
    const now = actual[key] || 0;
    const cap = ceiling[key] || 0;
    if (key === 'total' && now !== cap) problems.push(label + ' total: ' + now + ' items, ceiling was recorded for ' + cap);
    else if (now > cap) problems.push(label + ' ' + key + ' rose to ' + now + ' (ceiling ' + cap + ')');
    else if (now < cap) problems.push(label + ' ' + key + ' improved to ' + now + ': lower its ceiling in this test from ' + cap + ' to ' + now);
  });
  return problems;
}

describe('AP Calculus AB and AP Psychology quality overhaul', () => {
  it('keeps AP Calculus AB free of short prompts, extreme distractors, and prose key-length cues', () => {
    const pack = loadJson('test_prep/ap_calculus_ab_foundation_pilot.json');
    expect(pack.items).toHaveLength(400); // 7a763f7390 grew the pack 160 -> 400
    const original = pack.items.slice(0, 160);
    const itemStats = summarizeChoiceLengths(original);
    expect(itemStats.total).toBe(160);
    expect(itemStats.severe).toBe(0);
    expect(itemStats.strict).toBeLessThanOrEqual(6);

    const warnings = collectWarnings(original);
    expect(warnings).toEqual({});

    // Items 161-400; tied 115/240 = 47.9% share.
    expect(expansionCeilingProblems('AP Calculus AB items 161-400', pack.items.slice(160), {
      total: 240,
      severe: 0,
      keyLonger: 13,
      tied: 115,
      'asymmetric-extreme-distractors': 6,
      'key-stem-lexical-leakage': 3,
      'short-prompt': 2,
    })).toEqual([]);

    // Every item must have 4 distinct choiceRationales (no copy-pasted or
    // substring-mismatched distractor feedback within an item).
    const dupChoiceRationales = [];
    for (const item of pack.items) {
      const normalized = (item.choiceRationales || []).map((c) =>
        String(c || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
      );
      if (new Set(normalized).size !== 4) dupChoiceRationales.push(item.id);
    }
    expect(dupChoiceRationales).toEqual([]);
  });

  it('keeps AP Psychology items and library checks free of restatement, key-echo, detail, and extreme-qualifier tells', () => {
    const pack = loadJson('test_prep/ap_psychology_pilot.json');
    const lib = loadJson('test_prep/ap_psychology_pilot_learning_library.json');

    expect(pack.items).toHaveLength(500);
    const proseLongest = pack.items.filter((item) => {
      if (!item.choices.some(looksLikeProse)) return false;
      const keyLen = String(item.choices[item.answerIndex] || '').length;
      const maxOther = Math.max(
        ...item.choices.filter((_, idx) => idx !== item.answerIndex).map((c) => String(c || '').length)
      );
      return keyLen >= maxOther;
    });
    // Only pinned seed item ap-psych-u1-005 remains prose key>=maxD.
    expect(proseLongest.length).toBeLessThanOrEqual(1);

    const warnings = collectWarnings(pack.items);
    expect(warnings).toEqual({});

    // Every item must have 4 distinct choiceRationales (no copy-pasted or
    // substring-mismatched distractor feedback within an item).
    const dupChoiceRationales = [];
    for (const item of pack.items) {
      const normalized = (item.choiceRationales || []).map((c) =>
        String(c || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
      );
      if (new Set(normalized).size !== 4) dupChoiceRationales.push(item.id);
    }
    expect(dupChoiceRationales).toEqual([]);
    const p2p3UniqueDistractors = new Set(
      pack.items
        .filter((item) => item.practiceId === 'P2' || item.practiceId === 'P3')
        .flatMap((item) => item.choiceRationales.filter((_, idx) => idx !== item.answerIndex))
    );
    expect(p2p3UniqueDistractors.size).toBeGreaterThanOrEqual(450);

    const p1UniqueDistractors = new Set(
      pack.items
        .filter((item) => item.practiceId === 'P1')
        .flatMap((item) => item.choiceRationales.filter((_, idx) => idx !== item.answerIndex))
    );
    expect(p1UniqueDistractors.size).toBeGreaterThanOrEqual(950);
    expect(
      pack.items.some((item) =>
        /defining pattern is the defining pattern|which differs from the scenario's defining pattern/i.test(
          `${item.rationale} ${(item.choiceRationales || []).join(' ')}`
        )
      )
    ).toBe(false);

    const checks = lib.chapters.flatMap((ch) => ch.knowledgeChecks || []);
    expect(checks).toHaveLength(25);
    const checkStats = summarizeChoiceLengths(checks);
    expect(checkStats.severe).toBe(0);
    expect(checkStats.strict).toBeLessThanOrEqual(2);
    expect(checkStats.tied / checkStats.total).toBeLessThanOrEqual(0.2);
    expect(new Set(checks.map((ck) => ck.answerIndex)).size).toBe(4);
  });
});
