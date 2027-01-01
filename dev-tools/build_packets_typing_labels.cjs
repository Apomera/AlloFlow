'use strict';

// The standalone page has no language loader. Keep the common Typing Lab
// labels in its already-cached host script, including screen-reader messages.
// Run with --write after editing the engine or language packs, then refresh
// the two Packets worker versions and browser copies as usual.
const fs = require('node:fs');
const path = require('node:path');
const { readLangStemSubtree } = require('./i18n/lang_pack_io.cjs');
const writeGeneratedAtomic = require('./write_generated_atomic.cjs');
const root = path.resolve(__dirname, '..');
const hostFile = path.join(root, 'packets-typing.js');
const engineFile = path.join(root, 'packets_runtime/stem_lab/stem_tool_typingpractice.js');
const englishFile = path.join(root, 'i18n_src/en/stem/typingpractice.json');
const read = file => fs.readFileSync(file, 'utf8');
const packs = ['spanish_latin_america', 'french', 'german'];
const start = '    // BEGIN shared Typing Lab labels';
const end = '    // END shared Typing Lab labels';

function languageInputs() {
  return {
    engine: read(engineFile),
    english: JSON.parse(read(englishFile)).typingpractice,
    translations: packs.map(slug => readLangStemSubtree(slug, 'typingpractice')),
  };
}

function derive(host, { engine, english, translations } = languageInputs()) {
  const first = host.indexOf(start);
  const last = host.indexOf(end);
  if (first < 0 || last <= first || first !== host.lastIndexOf(start) || last !== host.lastIndexOf(end)) {
    throw new Error('Expected one shared label block in packets-typing.js');
  }
  const prefix = host.slice(0, first + start.length);
  const suffix = host.slice(last);
  const from = prefix.indexOf('var TYPING_ES_DICTIONARY');
  if (from < 0 || !prefix.includes('var learnerLabels = {')) throw new Error('Missing Packets translations.');
  const manual = prefix.slice(from);
  // Keep the shorter Packets wording wherever the host already defines it.
  const fixed = new Set(Array.from(manual.matchAll(/^\s*(?:'stem\.typingpractice\.(\w+)'|(\w+)):\s*\[?/gm), match => match[1] || match[2]));
  const referenced = new Set(Array.from(engine.matchAll(/__alloT(?:PT)?\(\s*['"]stem\.typingpractice\.(\w+)['"]/g), match => match[1]));
  const placeholders = s => (s.match(/\{\w+\}/g) || []).sort().join(',');
  const rows = [];
  for (const key of [...referenced].sort()) {
    if (fixed.has(key) || !Object.hasOwn(english, key)) continue;
    const labels = translations.map(table => table[key]);
    if (!labels.every(s => typeof s === 'string' && s.trim())) continue;
    if (!labels.every(s => placeholders(s) === placeholders(english[key]))) {
      throw new Error('Translated fields differ for typingpractice.' + key);
    }
    rows.push('    ' + JSON.stringify(key) + ': ' + JSON.stringify(labels) + ',');
  }
  if (!rows.length) throw new Error('Missing shared Typing Lab labels.');
  return { content: [prefix, ...rows, suffix].join('\n'), count: rows.length };
}

if (require.main === module) {
  const mode = process.argv[2] || '--check';
  if (!['--check', '--write'].includes(mode)) throw new Error('Use --check or --write.');
  const current = read(hostFile);
  const { content, count } = derive(current);
  if (content !== current) {
    if (mode === '--check') throw new Error('Run node dev-tools/build_packets_typing_labels.cjs --write');
    if (read(hostFile) !== current) throw new Error('packets-typing.js changed while reading labels.');
    writeGeneratedAtomic(hostFile, content);
  }
  console.log('Verified ' + count + ' shared Typing Lab labels in Spanish, French and German.');
}

module.exports = { derive, languageInputs };
