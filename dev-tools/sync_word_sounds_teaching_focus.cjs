#!/usr/bin/env node
// Embeds the canonical teaching-focus rule (word_sounds_teaching_focus.js) in the two files that use it, so the main
// app's lesson script and the Packets Teacher script cannot drift apart and neither depends on another file loading.
//   node dev-tools/sync_word_sounds_teaching_focus.cjs          write the embedded copies
//   node dev-tools/sync_word_sounds_teaching_focus.cjs --check  exit 1 when a copy is stale; write nothing
// It writes the root files only. Mirror them afterwards (dev-tools/mirror_deliverables.cjs).
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SOURCE = 'word_sounds_teaching_focus.js';
const TARGETS = ['word_sounds_di_loader.js', 'packets-print-cards.js'];
const BEGIN = '// BEGIN GENERATED WORD SOUNDS TEACHING FOCUS';
const END = '// END GENERATED WORD SOUNDS TEACHING FOCUS';

function ruleText() {
  const source = fs.readFileSync(path.join(ROOT, SOURCE), 'utf8').replace(/\r\n/g, '\n');
  const from = source.indexOf('// BEGIN TEACHING FOCUS RULE\n');
  const to = source.indexOf('// END TEACHING FOCUS RULE');
  if (from < 0 || to < from) throw new Error(SOURCE + ': the rule markers are missing');
  return source.slice(from + '// BEGIN TEACHING FOCUS RULE\n'.length, to).replace(/\s+$/, '');
}

// OneDrive can refuse to open an existing file for writing. Write beside it and swap, keeping the original on failure.
function writeAtomic(file, content) {
  const next = file + '.focus-' + process.pid + '.next', previous = file + '.focus-' + process.pid + '.previous';
  fs.writeFileSync(next, content);
  let moved = false;
  try {
    fs.renameSync(file, previous); moved = true;
    fs.renameSync(next, file);
    fs.unlinkSync(previous);
  } catch (error) {
    if (!fs.existsSync(file) && moved && fs.existsSync(previous)) fs.renameSync(previous, file);
    if (fs.existsSync(next)) fs.unlinkSync(next);
    throw error;
  }
}

function main() {
  const check = process.argv.includes('--check');
  const rule = ruleText();
  const stale = [];
  TARGETS.forEach((name) => {
    const file = path.join(ROOT, name);
    const source = fs.readFileSync(file, 'utf8');
    const eol = source.indexOf('\r\n') >= 0 ? '\r\n' : '\n';
    const from = source.indexOf(BEGIN), to = source.indexOf(END);
    if (from < 0 || to < from || source.indexOf(BEGIN, from + 1) >= 0) throw new Error(name + ': expected one ' + BEGIN + ' ... ' + END + ' block');
    const headEnd = source.indexOf('\n', from);
    const block = source.slice(from, headEnd + 1) + rule.split('\n').join(eol) + eol;
    const next = source.slice(0, from) + block + source.slice(to);
    if (next === source) return;
    stale.push(name);
    if (!check) writeAtomic(file, next);
  });
  if (check && stale.length) {
    console.error('Stale embedded teaching-focus rule: ' + stale.join(', ') + '. Run node dev-tools/sync_word_sounds_teaching_focus.cjs');
    process.exit(1);
  }
  console.log(check ? 'Teaching-focus rule: embedded copies are current.' : (stale.length ? 'Embedded in ' + stale.join(', ') + '.' : 'Nothing to do: embedded copies are current.'));
}

main();
