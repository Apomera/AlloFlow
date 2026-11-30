#!/usr/bin/env node
// Answer-SHAPE sweep over the test_prep credential banks: what does a guesser who knows
// nothing score from the look of the options alone?
//
//   node dev-tools/scan_answer_length_bias.cjs            # report
//   node dev-tools/scan_answer_length_bias.cjs --check    # ratchet (exit 1 if a blind rule gains)
//   node dev-tools/scan_answer_length_bias.cjs --update   # rewrite the baseline
//
// WHY THIS EXISTS, given scan_answer_position_bias.cjs already ships.
//
// That scanner asks WHERE the key sits and the credential banks are clean on it:
// every one of the 22 packs is at exactly 25% answer-at-B, because the position
// work already landed. But position is only half of what makes an item guessable.
// The other half is SHAPE, and nothing measured it: across 11,000 shipped items
// 44.1% have the key as the longest of the four options, against 25% by chance.
//
// A learner who knows nothing about audiology and always picks the longest option
// scores 55% on Audiology 5343 and 67% on ParaPro. That is a test-wiseness tell,
// not knowledge, and it is worst in the packs with the most genuine authoring —
// which is the whole trap. A carefully written key gets qualified ("...permits
// pressure release within the nearly incompressible cochlear fluids") while the
// distractors stay curt, so care itself leaks the answer. It cannot be fixed by
// being more careful; it has to be measured.
//
// WHAT IT MEASURES NOW (2026-11-29). Three lessons, each learned by being wrong once:
//
// 1. BOTH DIRECTIONS. The first ratchet read "key-is-longest may fall, never rise". An
//    automated pass met it by appending filler to the wrong choices: key-is-longest fell to
//    15.5%, the gate went green, and "always pick the SHORTEST" scored 50.6%. A rule only
//    counts against a bank once it beats chance, and it is measured in both directions.
//
// 2. THE QUESTION'S WORDS. A separate zero-warning rule ('key-stem-lexical-leakage') forbade
//    the key from holding a question word the other options lack. It was met the same way, by
//    moving the cue: the key now has such a word in 1.3% of original items and a wrong option
//    in 30.9%, so "pick the option sharing the FEWEST words with the question" scores 39%, and
//    48% with shortest as the tie-break (58-67% in eleven banks). Both directions again.
//
// 3. NOT THE PACK AVERAGE. A pack mixes original items with generated guided-review tasks, and
//    their cues point opposite ways: "most question words" is 10.8% on originals and 50.2% on
//    generated items, 28.7% together, which looks fine. So each group is measured on its own:
//    'independent' (what the hub draws exam simulations from) and one 'guided/<task form>' group
//    per generated format. Formats are kept apart for the same reason: when evidence comparison
//    was fixed (its "pick the shortest" went from 3% to 25%), the guided average rose and the
//    gate blamed the fix, while the real cue sat in principle-justification at about 48%.
//
// Reports only, or ratchets. Never edits a pack.
'use strict';

const fs = require('fs');
const path = require('path');
const { tokenSet } = require('./non_eppp_warning_checks.cjs');

const root = path.resolve(__dirname, '..');
const sourceDir = path.join(root, 'test_prep');
const baselinePath = path.join(root, 'tests', 'fixtures', 'test_prep_answer_length_baseline.json');
const CHANCE = 0.25;
const FLAG_RATE = 0.40;
// Packs move by whole items, so a ratchet with no slack turns one reworded
// option into a red gate. One item in 500 is 0.2%; allow half a point, or one
// whole item where the group is small.
const TOLERANCE = 0.005;
const GUIDED_STATUS = 'not-approved-as-independent-exam-item';

// Each rule is "pick the option with the highest score"; a tie is a coin toss among the tied
// options, so a rule with nothing to go on scores exactly chance.
const RULES = [
  ['pickShortest', 'shortest', (item, lengths) => lengths.map((value) => -value)],
  ['pickLongest', 'longest', (item, lengths) => lengths],
  ['pickFewestQuestionWords', 'fewest Q words', (item, lengths, overlap) => overlap.map((value) => -value)],
  ['pickMostQuestionWords', 'most Q words', (item, lengths, overlap) => overlap],
  // The strongest simple combination found on the shipped banks.
  ['fewestQuestionWordsThenShortest', 'fewest+short', (item, lengths, overlap) => overlap.map((value, index) => -value * 100000 - lengths[index])],
];

// EPPP was excluded here until 2026-08-17, which made the largest single bank in
// the product the one nothing measured. It is included and ratcheted like everything else.
function packFiles() {
  return fs.readdirSync(sourceDir)
    .filter((name) => name.endsWith('_pack.json'))
    .sort();
}

function scoreRule(scores, answerIndex) {
  const best = Math.max(...scores);
  return scores[answerIndex] === best ? 1 / scores.filter((value) => value === best).length : 0;
}

function measureItems(items) {
  const usable = (items || []).filter((item) =>
    Array.isArray(item.choices) && item.choices.length === 4 && Number.isInteger(item.answerIndex));
  const totals = Object.fromEntries(RULES.map(([name]) => [name, 0]));
  for (const item of usable) {
    const lengths = item.choices.map((choice) => String(choice || '').length);
    const question = tokenSet(item.prompt);
    const overlap = item.choices.map((choice) => [...tokenSet(choice)].filter((token) => question.has(token)).length);
    for (const [name, , score] of RULES) totals[name] += scoreRule(score(item, lengths, overlap), item.answerIndex);
  }
  const count = usable.length;
  const rates = Object.fromEntries(RULES.map(([name]) => [name, count ? totals[name] / count : 0]));
  return { items: count, rates };
}

// Group name for an item: 'independent', or 'guided/<task form>' for a generated review task.
function groupOf(item) {
  return item.examItemStatus === GUIDED_STATUS ? 'guided/' + (item.taskForm || 'unknown') : 'independent';
}

function measurePack(pack) {
  const groups = new Map([['independent', []]]);
  for (const item of pack.items || []) {
    const name = groupOf(item);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(item);
  }
  return Object.fromEntries([...groups.entries()].sort(([a], [b]) => (a === 'independent' ? -1 : b === 'independent' ? 1 : a.localeCompare(b)))
    .map(([name, items]) => [name, measureItems(items)]));
}

function collect() {
  return packFiles().map((file) => {
    const pack = JSON.parse(fs.readFileSync(path.join(sourceDir, file), 'utf8'));
    return { pack: file.replace('_pack.json', ''), groups: measurePack(pack) };
  });
}

const round = (value) => Number(value.toFixed(4));
function baselinePayload(rows) {
  const group = (measured) => Object.assign({ items: measured.items }, Object.fromEntries(RULES.map(([name]) => [name, round(measured.rates[name])])));
  return {
    note: 'Answer-shape ratchet. Each number is what a guesser scores with one blind rule (ties split); chance is 0.25. '
      + '"independent" items feed exam simulations; each "guided/<task form>" group is one generated review format. A rate '
      + 'may fall, and may rise only while it stays at or below chance. Regenerate with '
      + 'dev-tools/scan_answer_length_bias.cjs --update after deliberate item work.',
    chance: CHANCE,
    rules: RULES.map(([name]) => name),
    packs: Object.fromEntries(rows.map((row) => [row.pack, Object.fromEntries(Object.entries(row.groups)
      .filter(([, measured]) => measured.items).map(([name, measured]) => [name, group(measured)]))])),
  };
}

// Rising toward chance is not a regression; beating chance by more than before is.
function findRegressions(baseline, rows) {
  const out = [];
  for (const row of rows) {
    const previous = baseline.packs && baseline.packs[row.pack];
    if (previous === undefined) { out.push(row.pack + ': not in baseline (new pack — run --update deliberately)'); continue; }
    if (typeof previous !== 'object' || previous === null || !previous.independent || typeof previous.independent !== 'object') {
      out.push(row.pack + ': baseline is in an older format — run --update deliberately'); continue;
    }
    for (const [groupName, measured] of Object.entries(row.groups)) {
      if (!measured.items) continue;
      const was = previous[groupName];
      if (!was) { out.push(row.pack + ' ' + groupName + ': not in baseline (new item group — run --update deliberately)'); continue; }
      const slack = Math.max(TOLERANCE, 1 / measured.items);
      for (const [name, label] of RULES) {
        const before = Number(was[name]);
        if (!Number.isFinite(before)) { out.push(row.pack + ' ' + groupName + ': baseline has no ' + name + ' — run --update deliberately'); continue; }
        const allowed = Math.max(before, CHANCE) + slack;
        if (measured.rates[name] > allowed) {
          out.push(row.pack + ' ' + groupName + ': "' + label + '" ' + (100 * before).toFixed(1) + '% -> ' + (100 * measured.rates[name]).toFixed(1) + '%');
        }
      }
    }
  }
  return out;
}

function printReport(rows) {
  const pct = (value) => (100 * value).toFixed(1) + '%';
  const worst = (measured) => (measured.items ? Math.max(...RULES.map(([name]) => measured.rates[name])) : 0);
  const cells = (measured) => RULES.map(([name]) => pct(measured.rates[name]).padStart(16)).join('');
  const head = 'pack'.padEnd(50) + 'items'.padStart(6) + RULES.map(([, label]) => label.padStart(16)).join('') + '  flag';
  const groupNames = [...new Set(rows.flatMap((row) => Object.keys(row.groups)))]
    .sort((a, b) => (a === 'independent' ? -1 : b === 'independent' ? 1 : a.localeCompare(b)));
  for (const groupName of groupNames) {
    const title = groupName === 'independent' ? 'INDEPENDENT ITEMS (exam simulations draw from these)'
      : 'GUIDED REVIEW: ' + groupName.slice('guided/'.length) + ' (generated tasks)';
    const of = (row) => row.groups[groupName];
    const group = rows.filter((row) => of(row) && of(row).items).sort((a, b) => worst(of(b)) - worst(of(a)));
    if (!group.length) continue;
    console.log('\n' + title);
    console.log(head);
    console.log('-'.repeat(head.length + 18));
    for (const row of group) {
      console.log(row.pack.padEnd(50) + String(of(row).items).padStart(6) + cells(of(row))
        + (worst(of(row)) >= FLAG_RATE ? '  *** GUESSABLE ***' : ''));
    }
    const items = group.reduce((sum, row) => sum + of(row).items, 0);
    const corpus = { items, rates: Object.fromEntries(RULES.map(([name]) => [name, items ? group.reduce((sum, row) => sum + of(row).rates[name] * of(row).items, 0) / items : 0])) };
    console.log('ALL'.padEnd(50) + String(items).padStart(6) + cells(corpus));
    console.log(group.filter((row) => worst(of(row)) >= FLAG_RATE).length + ' of ' + group.length + ' packs let one blind rule score '
      + (100 * FLAG_RATE).toFixed(0) + '% or more (chance ' + (100 * CHANCE).toFixed(0) + '%).');
  }
}

function main(args) {
  const rows = collect();
  if (args.includes('--update')) {
    fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
    fs.writeFileSync(baselinePath, JSON.stringify(baselinePayload(rows), null, 2) + '\n', 'utf8');
    console.log('Wrote answer-shape baseline for ' + rows.length + ' packs.');
    return 0;
  }
  printReport(rows);
  if (!args.includes('--check')) return 0;
  if (!fs.existsSync(baselinePath)) {
    console.error('\nNo baseline. Run with --update once to record the current state.');
    return 1;
  }
  const regressions = findRegressions(JSON.parse(fs.readFileSync(baselinePath, 'utf8')), rows);
  if (regressions.length) {
    console.error('\nA blind guessing rule got STRONGER in ' + regressions.length + ' case(s):');
    for (const entry of regressions) console.error('  ' + entry);
    console.error('\nA guesser must not gain from the shape of the options or from the question\'s wording. Write '
      + 'distractors that match the key in length, specificity and vocabulary; never pad, trim or reword '
      + 'options only to move these numbers.');
    return 1;
  }
  console.log('\nRatchet OK: no blind rule gained.');
  return 0;
}

module.exports = { RULES, CHANCE, GUIDED_STATUS, groupOf, scoreRule, measureItems, measurePack, baselinePayload, findRegressions };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
