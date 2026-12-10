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

function collectTargetedWarnings(items) {
  const counts = {};
  for (const item of items) {
    for (const code of warningCodes(item)) {
      counts[code] = (counts[code] || 0) + 1;
    }
  }
  return counts;
}

// Items added by 7a763f7390 never went through the quality overhaul. Owner-
// approved 2026-12-09: the original items keep the full limits, and the added
// items are held to today's exact counts as a ceiling that may only go down.
// Follow-up: a content quality pass on the 620 AP expansion items (Calc,
// Gov, Stats). A count that rises fails; a count that falls also fails, asking
// for the ceiling to be lowered so the improvement is locked in.
function expansionCeilingProblems(label, items, ceiling) {
  const stats = summarizeChoiceLengths(items);
  const actual = { total: stats.total, severe: stats.severe, keyLonger: stats.strict, tied: stats.tied, ...collectTargetedWarnings(items) };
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

describe('AP U.S. Government and AP Statistics quality overhaul', () => {
  it('keeps AP U.S. Government items and library checks balanced and free of targeted tells', () => {
    const pack = loadJson('test_prep/ap_us_government_foundation_pilot.json');
    const lib = loadJson('test_prep/ap_us_government_foundation_pilot_learning_library.json');

    expect(pack.items).toHaveLength(480); // 7a763f7390 grew the pack 260 -> 480
    const original = pack.items.slice(0, 260);
    const itemStats = summarizeChoiceLengths(original);
    expect(itemStats.total).toBe(260);
    expect(itemStats.severe).toBe(0);
    expect(itemStats.tied / itemStats.total).toBeLessThan(0.15);

    const warnings = collectTargetedWarnings(original);
    expect(warnings).toEqual({});

    // Items 261-480; tied 111/220 = 50.5% share.
    expect(expansionCeilingProblems('AP U.S. Government items 261-480', pack.items.slice(260), {
      total: 220,
      severe: 0,
      keyLonger: 95,
      tied: 111,
      'key-stem-lexical-leakage': 91,
      'asymmetric-extreme-distractors': 18,
    })).toEqual([]);

    const checks = lib.chapters.flatMap((ch) => ch.knowledgeChecks || []);
    expect(checks).toHaveLength(15);
    expect(new Set(checks.map((ck) => ck.prompt)).size).toBe(15);
    const checkStats = summarizeChoiceLengths(checks);
    expect(checkStats.severe).toBe(0);
    expect(checkStats.tied / checkStats.total).toBeLessThanOrEqual(0.25);
    const answerIndices = new Set(checks.map((ck) => ck.answerIndex));
    expect(answerIndices.size).toBe(4);
  });

  it('keeps AP Statistics items and library checks balanced and free of targeted tells', () => {
    const pack = loadJson('test_prep/ap_statistics_foundation_pilot.json');
    const lib = loadJson('test_prep/ap_statistics_foundation_pilot_learning_library.json');

    expect(pack.items).toHaveLength(460); // 7a763f7390 grew the pack 240 -> 460
    const original = pack.items.slice(0, 240);
    const itemStats = summarizeChoiceLengths(original);
    expect(itemStats.total).toBe(240);
    expect(itemStats.severe).toBe(0);
    expect(itemStats.tied / itemStats.total).toBeLessThan(0.2);
    expect(itemStats.strict).toBeLessThanOrEqual(5);

    const warnings = collectTargetedWarnings(original);
    expect(warnings).toEqual({});

    // Items 241-460; tied 113/220 = 51.4% share.
    expect(expansionCeilingProblems('AP Statistics items 241-460', pack.items.slice(240), {
      total: 220,
      severe: 0,
      keyLonger: 82,
      tied: 113,
      'key-stem-lexical-leakage': 58,
      'asymmetric-extreme-distractors': 11,
    })).toEqual([]);

    const checks = lib.chapters.flatMap((ch) => ch.knowledgeChecks || []);
    expect(checks).toHaveLength(30);
    expect(new Set(checks.map((ck) => ck.prompt)).size).toBe(30);
    const checkStats = summarizeChoiceLengths(checks);
    expect(checkStats.severe).toBe(0);
    expect(checkStats.tied / checkStats.total).toBeLessThanOrEqual(0.3);
    const answerIndices = new Set(checks.map((ck) => ck.answerIndex));
    expect(answerIndices.size).toBe(4);
  });
});
