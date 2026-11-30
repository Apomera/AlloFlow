// 2026-11-29: an automated pass appended filler to wrong answer choices so the old one-direction
// answer-length ratchet would pass ("... for this item in context under these facts as described
// for the scenario in this case"). It was reverted on 2026-08-04 and came back; by 2026-11-29 it
// sat on 10,461 wrong choices and on no correct answer, so any choice ending that way was wrong,
// and "always pick the shortest option" scored 50.6% across the banks. The filler was removed
// and the gate now measures both directions. This file keeps it from returning a third time.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = resolve(__dirname, '..');
const DIR = resolve(ROOT, 'test_prep');
const FRAGMENTS = ['as presented', 'for this item', 'in context', 'under these facts', 'as described', 'for the scenario', 'in this case'];
const alt = FRAGMENTS.map((f) => f.replace(/ /g, '\\s+')).join('|');
// A run of filler fragments at the very end with NO full stop: the padder's signature.
const PADDED_END = new RegExp('(?:\\s+(?:' + alt + '))+\\s*$', 'i');
const CHAINED = new RegExp('(?:' + alt + ')\\s+(?:' + alt + ')', 'i');
const packs = readdirSync(DIR).filter((n) => n.endsWith('_pack.json')).sort();

describe('test prep answer choices carry no filler', () => {
  const padded = [];
  const chained = [];
  let choices = 0;
  for (const file of packs) {
    const items = JSON.parse(readFileSync(resolve(DIR, file), 'utf8')).items || [];
    for (const item of items) {
      (item.choices || []).forEach((choice, index) => {
        const text = String(choice || '');
        choices += 1;
        if (CHAINED.test(text)) chained.push(item.id + ' [' + index + '] …' + text.slice(-80));
        if (index !== item.answerIndex && PADDED_END.test(text)) padded.push(item.id + ' [' + index + '] …' + text.slice(-80));
      });
    }
  }

  it('reads the banks', () => {
    expect(packs.length).toBeGreaterThanOrEqual(20);
    expect(choices).toBeGreaterThan(40000);
  });

  it('no wrong choice ends in an unpunctuated filler phrase', () => {
    expect(padded).toEqual([]);
  });

  it('no choice chains two filler phrases anywhere', () => {
    expect(chained).toEqual([]);
  });

  it('the items file of each bank matches its pack', () => {
    for (const file of packs) {
      const itemsFile = resolve(DIR, file.replace('_pack.json', '_items.json'));
      let itemsText;
      try { itemsText = readFileSync(itemsFile, 'utf8'); } catch (_) { continue; }
      const pack = JSON.parse(readFileSync(resolve(DIR, file), 'utf8'));
      expect(JSON.stringify(JSON.parse(itemsText)) === JSON.stringify(pack.items), file).toBe(true);
    }
  }, 120000);
});

describe('answer-shape gate', () => {
  const require = createRequire(import.meta.url);
  const gate = require(resolve(ROOT, 'dev-tools/scan_answer_length_bias.cjs'));
  const baseline = JSON.parse(readFileSync(resolve(ROOT, 'tests/fixtures/test_prep_answer_length_baseline.json'), 'utf8'));
  const RULE_NAMES = ['pickShortest', 'pickLongest', 'pickFewestQuestionWords', 'pickMostQuestionWords', 'fewestQuestionWordsThenShortest'];
  // Four options; the key is option 0. "glacier" and "moraine" are the question's content words.
  const item = (choices, extra = {}) => ({ prompt: 'Which landform does a retreating glacier leave as a moraine ridge?', choices, answerIndex: 0, ...extra });

  it('measures every blind rule, in both directions, for exam items and each generated format of every bank', () => {
    expect(baseline.chance).toBe(0.25);
    expect(gate.RULES.map(([name]) => name)).toEqual(RULE_NAMES);
    expect(baseline.rules).toEqual(RULE_NAMES);
    const formats = new Map();
    for (const file of packs) {
      const entry = baseline.packs[file.replace('_pack.json', '')];
      expect(entry && entry.independent, file).toBeTruthy();
      for (const [group, measured] of Object.entries(entry)) {
        for (const name of RULE_NAMES) expect(typeof measured[name], file + ' ' + group + ' ' + name).toBe('number');
        if (group !== 'independent') formats.set(group, (formats.get(group) || 0) + 1);
      }
    }
    expect(formats.get('guided/misconception-correction')).toBeGreaterThanOrEqual(20);
    expect(formats.get('guided/principle-justification')).toBeGreaterThanOrEqual(20);
    expect(formats.get('guided/evidence-comparison')).toBe(15);
    expect(baseline.packs.special_education_5355.guided).toBeUndefined();
  });

  it('a rule with nothing to go on scores exactly chance, and ties are split', () => {
    expect(gate.scoreRule([1, 1, 1, 1], 0)).toBe(0.25);
    expect(gate.scoreRule([2, 2, 1, 0], 0)).toBe(0.5);
    expect(gate.scoreRule([2, 3, 1, 0], 0)).toBe(0);
    expect(gate.scoreRule([3, 2, 1, 0], 0)).toBe(1);
  });

  it('sees a key that is the shortest option and avoids the question\'s words', () => {
    const { items, rates } = gate.measureItems([
      item(['An esker.', 'A glacier-carved moraine deposit of till.', 'A moraine ridge left by the glacier front.', 'A glacier outwash moraine plain of sand.']),
    ]);
    expect(items).toBe(1);
    expect(rates.pickShortest).toBe(1);
    expect(rates.pickLongest).toBe(0);
    expect(rates.pickFewestQuestionWords).toBe(1);
    expect(rates.pickMostQuestionWords).toBe(0);
    expect(rates.fewestQuestionWordsThenShortest).toBe(1);
  });

  it('sees the opposite cue too: a key that repeats the question', () => {
    const { rates } = gate.measureItems([
      item(['A moraine ridge left by the retreating glacier.', 'An esker of sorted gravel.', 'A drumlin shaped under ice.', 'A kettle lake in outwash.']),
    ]);
    expect(rates.pickMostQuestionWords).toBe(1);
    expect(rates.pickFewestQuestionWords).toBe(0);
  });

  it('keeps exam items and each generated format apart, so opposite cues cannot cancel', () => {
    const exam = item(['An esker.', 'A glacier moraine deposit.', 'A moraine ridge of glacier till.', 'A glacier outwash moraine plain.']);
    const generated = item(['A moraine ridge left by the retreating glacier.', 'An esker.', 'A drumlin.', 'A kettle.'], { examItemStatus: gate.GUIDED_STATUS, taskForm: 'evidence-comparison' });
    const otherFormat = item(['An esker.', 'A glacier moraine deposit.', 'A moraine ridge of glacier till.', 'A glacier outwash moraine plain.'], { examItemStatus: gate.GUIDED_STATUS, taskForm: 'principle-justification' });
    const measured = gate.measurePack({ items: [exam, generated, otherFormat] });
    expect(Object.keys(measured)).toEqual(['independent', 'guided/evidence-comparison', 'guided/principle-justification']);
    expect(measured.independent.rates.pickMostQuestionWords).toBe(0);
    expect(measured['guided/evidence-comparison'].rates.pickMostQuestionWords).toBe(1);
    expect(measured['guided/principle-justification'].rates.pickMostQuestionWords).toBe(0);
  });

  it('lets a rate rise toward chance but not beat chance by more than before', () => {
    const rates = (over) => Object.fromEntries(RULE_NAMES.map((name) => [name, over[name] ?? 0.25]));
    const row = (over) => [{ pack: 'demo', groups: { independent: { items: 400, rates: rates(over) } } }];
    const recorded = (over) => ({ packs: { demo: { independent: { items: 400, ...rates(over) } } } });
    // 10% -> 24%: was below chance, still below chance. Fine.
    expect(gate.findRegressions(recorded({ pickLongest: 0.10 }), row({ pickLongest: 0.24 }))).toEqual([]);
    // 10% -> 31%: the padding incident in reverse. Not fine.
    expect(gate.findRegressions(recorded({ pickLongest: 0.10 }), row({ pickLongest: 0.31 }))).toHaveLength(1);
    // 48% -> 44%: improving. Fine. 48% -> 50%: worse.
    expect(gate.findRegressions(recorded({ pickFewestQuestionWords: 0.48 }), row({ pickFewestQuestionWords: 0.44 }))).toEqual([]);
    expect(gate.findRegressions(recorded({ pickFewestQuestionWords: 0.48 }), row({ pickFewestQuestionWords: 0.50 }))[0]).toContain('fewest Q words');
    // An old-format or missing baseline is refused, never treated as a pass.
    expect(gate.findRegressions({ packs: { demo: 0.15 } }, row({}))[0]).toContain('older format');
    expect(gate.findRegressions({ packs: {} }, row({}))[0]).toContain('not in baseline');
  });

  it('passes on the shipped banks and stays in the blocking half of the gate', () => {
    const run = spawnSync(process.execPath, ['dev-tools/scan_answer_length_bias.cjs', '--check'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
    expect(run.status, (run.stderr || '').slice(-600)).toBe(0);
    const scripts = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8')).scripts;
    expect(scripts['verify:gate:blocking']).toContain('scan_answer_length_bias.cjs --check');
    expect(scripts['verify:gate:backlog']).not.toContain('scan_answer_length_bias.cjs');
  }, 120000);
});
